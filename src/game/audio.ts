/** Procedural cinematic audio engine: music, ambience, spatial SFX and PANIC's voice. */

type Mood = 'lounge' | 'electronic' | 'orchestral' | 'industrial' | 'ambient' | 'euphoric';

export type LevelAudio = {
  scale: number[];
  root: number;
  tempo: number;
  mood: Mood;
  pad?: 'warm' | 'cold' | 'airy' | 'dark';
};

const NOTE = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

class AudioEngine {
  cloneBuffer: AudioBuffer | null = null;
  cloneUrl: string | null = null;

  async setClone(blob: Blob) {
    try {
      const ctx = this.ctx;
      if (!ctx) return false;
      const buf = await blob.arrayBuffer();
      this.cloneBuffer = await ctx.decodeAudioData(buf.slice(0));
      if (this.cloneUrl) URL.revokeObjectURL(this.cloneUrl);
      this.cloneUrl = URL.createObjectURL(blob);
      return true;
    } catch {
      return false;
    }
  }

  playClone(rate = 0.62) {
    const ctx = this.ctx;
    if (!ctx || !this.cloneBuffer) return false;
    const src = ctx.createBufferSource();
    src.buffer = this.cloneBuffer;
    src.playbackRate.value = rate;
    const gain = ctx.createGain();
    gain.gain.value = 0.55;
    src.connect(gain);
    gain.connect(this.master ?? ctx.destination);
    src.start();
    return true;
  }

  ctx: AudioContext | null = null;
  master!: GainNode;
  musicBus!: GainNode;
  sfxBus!: GainNode;
  ambientBus!: GainNode;
  voiceBus!: GainNode;
  noiseBuffer: AudioBuffer | null = null;
  started = false;

  private musicTimer: number | null = null;
  private step = 0;
  private nextNote = 0;
  private musicCfg: LevelAudio | null = null;
  private ambienceNodes: AudioNode[] = [];
  private ambienceTimer: number | null = null;
  private currentVolumes = { master: 0.85, music: 0.5, sfx: 0.75, dialogue: 1, ambient: 0.55 };
  private speaking = false;

  get available() {
    return typeof window !== 'undefined' && (window.AudioContext || (window as any).webkitAudioContext);
  }

  ready() {
    return this.started && this.ctx?.state === 'running';
  }

  async init(): Promise<boolean> {
    if (this.started && this.ctx) {
      if (this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch {
          /* ignored */
        }
      }
      return this.ctx.state === 'running';
    }
    if (!this.available) return false;
    try {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new Ctor({ latencyHint: 'interactive' });
      const ctx = this.ctx;
      this.master = ctx.createGain();
      this.master.connect(ctx.destination);
      this.musicBus = ctx.createGain();
      this.sfxBus = ctx.createGain();
      this.ambientBus = ctx.createGain();
      this.voiceBus = ctx.createGain();
      this.musicBus.connect(this.master);
      this.sfxBus.connect(this.master);
      this.ambientBus.connect(this.master);
      this.voiceBus.connect(this.master);
      this.noiseBuffer = this.makeNoise(ctx);
      this.started = true;
      this.applyVolumes(this.currentVolumes);
      if (ctx.state === 'suspended') await ctx.resume();
      return ctx.state === 'running';
    } catch {
      this.started = false;
      return false;
    }
  }

  setVolumes(v: { master: number; music: number; sfx: number; dialogue: number; ambient: number }) {
    this.currentVolumes = v;
    this.applyVolumes(v);
  }

  private applyVolumes(v: { master: number; music: number; sfx: number; dialogue: number; ambient: number }) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(v.master, t, 0.05);
    this.musicBus.gain.setTargetAtTime(v.music * (this.speaking ? 0.35 : 1), t, 0.2);
    this.sfxBus.gain.setTargetAtTime(v.sfx, t, 0.05);
    this.ambientBus.gain.setTargetAtTime(v.ambient, t, 0.3);
    this.voiceBus.gain.setTargetAtTime(v.dialogue, t, 0.05);
  }

  private makeNoise(ctx: AudioContext) {
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  private noiseSource(loop = false) {
    if (!this.ctx || !this.noiseBuffer) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = loop;
    return src;
  }

  /* ------------------------------- SFX ---------------------------------- */

  sfx(name: string, opts: { gain?: number; rate?: number } = {}) {
    if (!this.ready() || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = opts.gain ?? 1;
    out.connect(this.sfxBus);

    const blip = (freq: number, dur: number, type: OscillatorType, when = 0, vol = 0.5, slide?: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, now + when);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), now + when + dur);
      g.gain.setValueAtTime(0.0001, now + when);
      g.gain.exponentialRampToValueAtTime(vol, now + when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + when + dur);
      o.connect(g).connect(out);
      o.start(now + when);
      o.stop(now + when + dur + 0.05);
    };

    const noiseHit = (dur: number, freq: number, q: number, vol = 0.5, when = 0, type: BiquadFilterType = 'bandpass') => {
      const src = this.noiseSource();
      if (!src) return;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, now + when);
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, now + when);
      g.gain.exponentialRampToValueAtTime(0.0001, now + when + dur);
      src.connect(f).connect(g).connect(out);
      src.start(now + when);
      src.stop(now + when + dur + 0.05);
    };

    switch (name) {
      case 'ui':
        blip(660, 0.09, 'sine', 0, 0.22, 880);
        break;
      case 'uiBack':
        blip(520, 0.1, 'sine', 0, 0.2, 360);
        break;
      case 'pickup':
        blip(523, 0.12, 'triangle', 0, 0.3, 784);
        blip(1046, 0.18, 'sine', 0.06, 0.14);
        break;
      case 'drop':
        noiseHit(0.16, 500, 1.4, 0.16);
        blip(180, 0.12, 'triangle', 0, 0.12, 120);
        break;
      case 'paper':
        noiseHit(0.3, 3200, 0.7, 0.14, 0, 'highpass');
        noiseHit(0.18, 1800, 0.8, 0.1, 0.08, 'highpass');
        break;
      case 'glass':
        blip(1800, 0.4, 'sine', 0, 0.16, 2600);
        blip(2810, 0.5, 'sine', 0.02, 0.1);
        break;
      case 'door':
        noiseHit(0.7, 260, 0.9, 0.22, 0, 'lowpass');
        blip(72, 0.55, 'sine', 0, 0.22, 46);
        break;
      case 'unlock':
        blip(440, 0.1, 'square', 0, 0.1);
        blip(660, 0.1, 'square', 0.08, 0.1);
        blip(990, 0.25, 'triangle', 0.16, 0.2);
        noiseHit(0.25, 2200, 2, 0.12, 0.05);
        break;
      case 'fail':
        blip(220, 0.3, 'sawtooth', 0, 0.16, 110);
        blip(207, 0.32, 'sawtooth', 0.02, 0.14, 98);
        break;
      case 'success':
        [0, 4, 7, 12].forEach((s, i) => blip(392 * Math.pow(2, s / 12), 0.6, 'triangle', i * 0.09, 0.16));
        noiseHit(0.5, 5200, 0.6, 0.07, 0.02, 'highpass');
        break;
      case 'puzzle':
        blip(330, 0.18, 'sine', 0, 0.16, 440);
        blip(440, 0.2, 'sine', 0.1, 0.1);
        break;
      case 'energy':
        blip(110, 1.2, 'sawtooth', 0, 0.1, 880);
        noiseHit(1.0, 900, 0.6, 0.14, 0, 'highpass');
        blip(1568, 0.8, 'sine', 0.1, 0.07, 2093);
        break;
      case 'glitch':
        for (let i = 0; i < 4; i++) noiseHit(0.06, 300 + Math.random() * 3000, 3, 0.16, i * 0.07);
        break;
      case 'portal':
        blip(60, 2.2, 'sawtooth', 0, 0.12, 480);
        noiseHit(2.3, 700, 0.5, 0.12, 0, 'bandpass');
        [0, 7, 12, 19, 24].forEach((s, i) => blip(196 * Math.pow(2, s / 12), 1.4, 'sine', i * 0.12, 0.08));
        break;
      case 'step':
        noiseHit(0.08, opts.rate ?? 900, 1.1, 0.12);
        blip(90, 0.06, 'sine', 0, 0.05, 60);
        break;
      case 'type':
        noiseHit(0.03, 2400, 1.5, 0.09);
        break;
      case 'hint':
        blip(880, 0.12, 'triangle', 0, 0.1);
        blip(1174, 0.2, 'triangle', 0.09, 0.08);
        break;
      default:
        blip(440, 0.1, 'sine', 0, 0.12);
    }
  }

  tone(freq: number, dur = 0.4, type: OscillatorType = 'sine', gain = 0.16) {
    if (!this.ready() || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g).connect(this.sfxBus);
    o.start(now);
    o.stop(now + dur + 0.05);
  }

  footstep(surface: string) {
    const map: Record<string, number> = { carpet: 320, wood: 780, concrete: 520, metal: 1600, tile: 2100 };
    const freq = (map[surface] ?? 700) * (0.85 + Math.random() * 0.3);
    this.sfx('step', { rate: freq, gain: surface === 'carpet' ? 0.55 : 0.9 });
  }

  /** Positional one-shot for environmental voices/whispers. */
  playAt(name: 'whisper' | 'crowd' | 'chime' | 'drip' | 'electric', pos: [number, number, number], listener: { pos: [number, number, number] }) {
    if (!this.ready() || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = 0.9;
    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = 3;
    panner.maxDistance = 40;
    panner.rolloffFactor = 1.4;
    panner.positionX.value = pos[0];
    panner.positionZ.value = pos[2];
    panner.positionY.value = 1.4;
    out.connect(panner).connect(this.ambientBus);

    const l = ctx.listener;
    if (l.positionX) {
      l.positionX.value = listener.pos[0];
      l.positionZ.value = listener.pos[2];
    }

    if (name === 'whisper') {
      const src = this.noiseSource();
      if (!src) return;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1400;
      f.Q.value = 3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.35, now + 0.35);
      g.gain.linearRampToValueAtTime(0.0001, now + 1.5);
      src.connect(f).connect(g).connect(out);
      src.start(now);
      src.stop(now + 1.6);
    } else if (name === 'crowd') {
      const src = this.noiseSource();
      if (!src) return;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1700;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.5, now + 0.8);
      g.gain.linearRampToValueAtTime(0.25, now + 2.4);
      g.gain.linearRampToValueAtTime(0.0001, now + 3.4);
      src.connect(f).connect(g).connect(out);
      src.start(now);
      src.stop(now + 3.5);
    } else if (name === 'electric') {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 60;
      const g = ctx.createGain();
      g.gain.value = 0.12;
      o.connect(g).connect(out);
      o.start(now);
      o.stop(now + 0.8);
    } else if (name === 'drip') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(1600, now);
      o.frequency.exponentialRampToValueAtTime(600, now + 0.2);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      o.connect(g).connect(out);
      o.start(now);
      o.stop(now + 0.4);
    } else {
      [880, 1174].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now + i * 0.15);
        g.gain.exponentialRampToValueAtTime(0.14, now + i * 0.15 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.15 + 1.2);
        o.connect(g).connect(out);
        o.start(now + i * 0.15);
        o.stop(now + i * 0.15 + 1.3);
      });
    }
  }

  /* ------------------------------ ambience ------------------------------- */

  startAmbience(kind: 'hotel' | 'concert' | 'library' | 'airport' | 'convention' | 'lab' | 'control' | 'void') {
    if (!this.ready() || !this.ctx) return;
    this.stopAmbience();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.ambientBus;

    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    filter.connect(gain).connect(bus);

    const src = this.noiseSource(true);
    if (!src) return;
    src.connect(filter);
    src.start(now);

    const cfg: Record<string, { freq: number; q: number; level: number; drone: number }> = {
      hotel: { freq: 420, q: 0.6, level: 0.1, drone: 55 },
      concert: { freq: 900, q: 0.4, level: 0.16, drone: 41 },
      library: { freq: 320, q: 0.5, level: 0.07, drone: 65 },
      airport: { freq: 620, q: 0.5, level: 0.12, drone: 49 },
      convention: { freq: 760, q: 0.5, level: 0.14, drone: 58 },
      lab: { freq: 1200, q: 0.3, level: 0.09, drone: 73 },
      control: { freq: 1500, q: 0.4, level: 0.08, drone: 61 },
      void: { freq: 600, q: 0.3, level: 0.11, drone: 32 },
    };
    const c = cfg[kind];
    filter.type = 'lowpass';
    filter.frequency.value = c.freq;
    filter.Q.value = c.q;

    const drone = ctx.createOscillator();
    const droneGain = ctx.createGain();
    drone.type = 'sine';
    drone.frequency.value = c.drone;
    droneGain.gain.value = 0.035;
    drone.connect(droneGain).connect(bus);
    drone.start(now);

    const drone2 = ctx.createOscillator();
    const drone2Gain = ctx.createGain();
    drone2.type = 'triangle';
    drone2.frequency.value = c.drone * 1.5 + 0.4;
    drone2Gain.gain.value = 0.012;
    drone2.connect(drone2Gain).connect(bus);
    drone2.start(now);

    gain.gain.linearRampToValueAtTime(c.level, now + 2.5);
    this.ambienceNodes = [src, filter, gain, drone, droneGain, drone2, drone2Gain];

    this.ambienceTimer = window.setInterval(() => {
      if (!this.ready()) return;
      if (kind === 'concert' || kind === 'convention') this.sfx('ui', { gain: 0.02 });
    }, 6000);
  }

  stopAmbience() {
    if (this.ambienceTimer) window.clearInterval(this.ambienceTimer);
    this.ambienceTimer = null;
    for (const n of this.ambienceNodes) {
      try {
        if (n instanceof AudioBufferSourceNode || n instanceof OscillatorNode) n.stop();
        n.disconnect();
      } catch {
        /* already stopped */
      }
    }
    this.ambienceNodes = [];
  }

  /* -------------------------------- music -------------------------------- */

  startMusic(cfg: LevelAudio) {
    if (!this.ready()) return;
    this.stopMusic();
    this.musicCfg = cfg;
    this.step = 0;
    this.nextNote = (this.ctx?.currentTime ?? 0) + 0.15;
    const interval = cfg.mood === 'ambient' ? 320 : 110;
    this.musicTimer = window.setInterval(() => this.schedule(), interval);
  }

  stopMusic() {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    this.musicCfg = null;
  }

  private schedule() {
    if (!this.ctx || !this.musicCfg) return;
    const ctx = this.ctx;
    const beat = 60 / this.musicCfg.tempo / 2;
    while (this.nextNote < ctx.currentTime + 0.5) {
      this.playMusicStep(this.step, this.nextNote);
      this.nextNote += beat;
      this.step++;
      if (this.step > 4000) this.step = 0;
    }
  }

  private playMusicStep(step: number, when: number) {
    if (!this.ctx || !this.musicCfg) return;
    const ctx = this.ctx;
    const cfg = this.musicCfg;
    const bar = Math.floor(step / 8);
    const idx = step % 8;
    const scale = cfg.scale;
    const root = 48 + (cfg.root % 12);

    const out = this.musicBus;

    // arpeggio
    if (idx % (cfg.mood === 'ambient' ? 4 : 1) === 0 || cfg.mood === 'electronic') {
      const degree = scale[(bar * 3 + idx * 2) % scale.length];
      const octave = 12 * (1 + (Math.floor(step / 24) % 2));
      const freq = NOTE(root + degree + octave);
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = cfg.mood === 'industrial' ? 900 : 2400;
      o.type = cfg.mood === 'orchestral' ? 'triangle' : cfg.mood === 'industrial' ? 'sawtooth' : 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(cfg.mood === 'euphoric' ? 0.06 : 0.035, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.5);
      o.connect(f).connect(g).connect(out);
      o.start(when);
      o.stop(when + 0.55);
    }

    // bass pulse
    if (idx === 0 || idx === 4) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = Math.max(35, NOTE(root - 12 + scale[bar % scale.length]));
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.11, when + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.9);
      o.connect(g).connect(out);
      o.start(when);
      o.stop(when + 0.95);
    }

    // pad chord every 2 bars
    if (idx === 0 && bar % 2 === 0) {
      for (let i = 0; i < 3; i++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 1200;
        o.type = cfg.pad === 'warm' ? 'triangle' : cfg.pad === 'cold' ? 'sine' : 'sawtooth';
        o.frequency.value = Math.min(3200, NOTE(root + scale[(bar + i * 2) % scale.length] + (cfg.pad === 'airy' ? 24 : 12)));
        o.detune.value = (Math.random() - 0.5) * 14;
        g.gain.setValueAtTime(0.0001, when);
        g.gain.linearRampToValueAtTime(0.018, when + 1.2);
        g.gain.linearRampToValueAtTime(0.0001, when + 4.2);
        o.connect(f).connect(g).connect(out);
        o.start(when);
        o.stop(when + 4.3);
      }
    }

    // percussion
    if (cfg.mood === 'electronic' || cfg.mood === 'euphoric' || cfg.mood === 'industrial') {
      if (idx === 0 || idx === 4) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(120, when);
        o.frequency.exponentialRampToValueAtTime(45, when + 0.16);
        g.gain.setValueAtTime(0.09, when);
        g.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
        o.connect(g).connect(out);
        o.start(when);
        o.stop(when + 0.25);
      }
      if (idx % 2 === 1) {
        const src = this.noiseSource();
        if (!src) return;
        const f = ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.value = 6500;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.02, when);
        g.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
        src.connect(f).connect(g).connect(out);
        src.start(when);
        src.stop(when + 0.07);
      }
    }
  }

  duckForVoice(on: boolean) {
    this.speaking = on;
    this.applyVolumes(this.currentVolumes);
  }

  /* -------------------------------- voice -------------------------------- */

  speak(text: string, opts: { pitch?: number; rate?: number; onEnd?: () => void } = {}) {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    this.duckForVoice(true);
    const finish = () => {
      this.duckForVoice(false);
      opts.onEnd?.();
    };
    if (!synth) {
      window.setTimeout(finish, Math.min(6000, 900 + text.length * 45));
      return finish;
    }
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      const preferred =
        voices.find((v) => /en-GB/i.test(v.lang) && /male|daniel|george|arthur/i.test(v.name)) ||
        voices.find((v) => /en-GB/i.test(v.lang)) ||
        voices.find((v) => /Google UK English Male/i.test(v.name)) ||
        voices[0];
      if (preferred) u.voice = preferred;
      u.pitch = opts.pitch ?? 0.62;
      u.rate = opts.rate ?? 0.94;
      u.volume = 1;
      let done = false;
      const safeFinish = () => {
        if (done) return;
        done = true;
        finish();
      };
      u.onend = safeFinish;
      u.onerror = safeFinish;
      synth.speak(u);
      // Some browsers do not fire onend reliably.
      window.setTimeout(safeFinish, 1200 + text.length * 85);
      return safeFinish;
    } catch {
      window.setTimeout(finish, 1500);
      return finish;
    }
  }

  stopVoice() {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* ignored */
    }
    this.duckForVoice(false);
  }

  updateListener(pos: [number, number, number], yaw: number) {
    if (!this.ctx) return;
    const l = this.ctx.listener;
    if (l.positionX) {
      l.positionX.value = pos[0];
      l.positionY.value = pos[1];
      l.positionZ.value = pos[2];
      l.forwardX.value = -Math.sin(yaw);
      l.forwardY.value = 0;
      l.forwardZ.value = -Math.cos(yaw);
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    } else {
      // Safari legacy
      (l as any).setPosition?.(pos[0], pos[1], pos[2]);
      (l as any).setOrientation?.(Math.sin(yaw), 0, Math.cos(yaw), 0, 1, 0);
    }
  }
}

export const audio = new AudioEngine();
