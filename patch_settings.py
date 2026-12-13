import io

p = 'src/ui/Panels.tsx'
s = io.open(p, encoding='utf-8').read()

# mic toggle after voice toggle
s = s.replace("""            <div className=\"set-row\">
              <label>PANIC voice (speech synthesis)</label>
              <button className={`toggle ${settings.voice ? 'on' : ''}`} onClick={() => update({ voice: !settings.voice })} />
            </div>""", """            <div className=\"set-row\">
              <label>PANIC voice (speech synthesis)</label>
              <button className={`toggle ${settings.voice ? 'on' : ''}`} onClick={() => update({ voice: !settings.voice })} />
            </div>
            <div className=\"set-row\">
              <label>Microphone awareness (PANIC hears noise)</label>
              <button className={`toggle ${settings.mic ? 'on' : ''}`} onClick={() => update({ mic: !settings.mic })} />
            </div>
            <VoiceClone />""")

# voice clone component before SettingsPanel
s = s.replace("export function SettingsPanel({ close = true }: { close?: boolean }) {", """function VoiceClone() {
  const [state, setState] = useState<'idle' | 'recording' | 'done' | 'error'>('idle');
  const [seconds, setSeconds] = useState(5);
  const cloned = useGame((s) => s.meta.voiceCloned);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      recorder.current = rec;
      chunks.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' });
        const ok = await audio.setClone(blob);
        if (ok) {
          const meta = updateMeta((m) => { m.voiceCloned = true; });
          useGame.setState({ meta });
          setState('done');
          useGame.getState().notify('Voice sample stored locally. PANIC now laughs with your throat.');
        } else {
          setState('error');
        }
      };
      rec.start();
      setState('recording');
      setSeconds(5);
      const t = window.setInterval(() => {
        setSeconds((v) => {
          if (v <= 1) {
            window.clearInterval(t);
            rec.stop();
            return 0;
          }
          return v - 1;
        });
      }, 1000);
    } catch {
      setState('error');
    }
  };

  return (
    <div className=\"voice-clone\">
      <div className=\"h\">PANIC voice clone · runs in this browser only</div>
      <p>
        Record five seconds of your voice. The game pitch-shifts it and uses it as PANIC's laugh. Words still use speech
        synthesis. Nothing leaves this device.
      </p>
      <button className=\"btn small\" onClick={start} disabled={state === 'recording'}>
        {state === 'recording' ? `Recording… ${seconds}s` : cloned ? 'Record a new sample' : 'Record 5 seconds'}
      </button>
      {state === 'done' && <span className=\"ok\">Sample stored.</span>}
      {state === 'error' && <span className=\"bad\">Microphone blocked. Check browser permissions.</span>}
    </div>
  );
}

export function SettingsPanel({ close = true }: { close?: boolean }) {""")

# imports
s = s.replace("import { useEffect, useMemo, useState } from 'react';", "import { useEffect, useMemo, useRef, useState } from 'react';")
s = s.replace("import { LEVELS } from '../game/levels';", "import { LEVELS } from '../game/levels';\nimport { updateMeta } from '../game/meta';")

# diegetic pause class
s = s.replace("<div className=\"pause-panel\">", "<div className=\"pause-panel diegetic-tv\">")
io.open(p, 'w', encoding='utf-8').write(s)

# mic awareness in Systems
p = 'src/ui/Extras.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("  const photoMode = useGame((s) => s.photoMode);\n  return (", """  const mic = useGame((s) => s.settings.mic);
  useEffect(() => {
    if (!mic) return;
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let raf = 0;
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ audio: true })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        ctx = new AudioContext();
        const src = ctx.createMediaStreamSource(s);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const loop = () => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length / 255;
          useGame.getState().setMic(avg);
          raf = requestAnimationFrame(loop);
        };
        loop();
      })
      .catch(() => useGame.getState().notify('Microphone blocked'));
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      void ctx?.close();
    };
  }, [mic]);

  const photoMode = useGame((s) => s.photoMode);
  return (""")
io.open(p, 'w', encoding='utf-8').write(s)
print('settings ok')
