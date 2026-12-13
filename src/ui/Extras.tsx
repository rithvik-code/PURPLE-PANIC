import { useEffect, useRef, useState } from 'react';
import { useGame } from '../store/gameStore';
import { useInteraction } from '../store/interaction';
import { audio } from '../game/audio';
import { updateMeta, metaCache } from '../game/meta';
import { ITEMS } from '../game/content';

const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/* ------------------------------- name ritual ------------------------------ */
function NamePrompt() {
  const setName = useGame((s) => s.setName);
  const closeExtra = useGame((s) => s.closeExtra);
  const submit = (v: string) => {
    setName(v);
    window.setTimeout(() => {
      const st = useGame.getState();
      if (st.mode === 'menu' && !st.progress.completed[1]) st.startNewGame();
    }, 80);
  };
  const [value, setValue] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div className="overlay extra-overlay" style={{ zIndex: 60 }}>
      <div className="extra-card">
        <div className="eyebrow">Guest registration</div>
        <h2>What should the building call you?</h2>
        <p>
          PANIC will use this name. It will also use it at the worst possible moment. You can change it later by resetting the save.
        </p>
        <input
          ref={ref}
          className="name-input"
          maxLength={24}
          value={value}
          placeholder="Your name, or a convincing alias"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit(value);
          }}
        />
        <div className="extra-actions">
          <button className="btn primary" onClick={() => submit(value)}>
            Register
          </button>
          <button className="btn ghost" onClick={() => { submit('Guest'); closeExtra(); }}>
            Stay anonymous
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- ledger -------------------------------- */
function Ledger() {
  const progress = useGame((s) => s.progress);
  const meta = useGame((s) => s.meta);
  const closeExtra = useGame((s) => s.closeExtra);
  const sayPanic = useGame((s) => s.sayPanic);
  const [torn, setTorn] = useState(false);
  const completed = Object.keys(progress.completed).length;
  return (
    <div className="overlay extra-overlay" style={{ zIndex: 60 }}>
      <div className="extra-card ledger">
        <div className="eyebrow">The guest ledger · leather, coffee, regret</div>
        <h2>{meta.name || 'Guest'} — room 404</h2>
        <p>
          The ledger writes itself. Every floor you survived is listed in your handwriting. The ink is still wet.
        </p>
        <div className="ledger-grid">
          <div><span>Floors cleared</span><b>{completed}/8</b></div>
          <div><span>Puzzles solved</span><b>{meta.stats.solved}</b></div>
          <div><span>Mistakes recorded</span><b>{meta.stats.attempts}</b></div>
          <div><span>Hints taken</span><b>{meta.stats.hints}</b></div>
          <div><span>Artifacts</span><b>{progress.collectibles.length}</b></div>
          <div><span>Endings seen</span><b>{progress.endings.length}/3</b></div>
        </div>
        <p className="hint-text">
          {meta.failures.length > 0
            ? `Under your name, a smaller line: "${meta.failures[meta.failures.length - 1].title} — again."`
            : 'No mistakes yet. PANIC has left a blank page ready.'}
        </p>
        <div className="extra-actions">
          <button className="btn ghost" onClick={closeExtra}>Close</button>
          <button
            className="btn"
            disabled={torn}
            onClick={() => {
              setTorn(true);
              updateMeta((m) => { m.failures = []; });
              useGame.setState({ meta: metaCache() });
              audio.sfx('paper');
              sayPanic('wrong', { force: true, custom: 'You tore a page out of my ledger. That was the only record of your failures. I will have to start a new one.' });
            }}
          >
            {torn ? 'Page removed' : 'Tear out a page'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ failure museum ---------------------------- */
function Museum() {
  const meta = useGame((s) => s.meta);
  const closeExtra = useGame((s) => s.closeExtra);
  return (
    <div className="overlay extra-overlay" style={{ zIndex: 60 }}>
      <div className="extra-card museum">
        <div className="eyebrow">Sub-level 5 · the failure museum</div>
        <h2>Every mistake, preserved in wax</h2>
        <p>
          Figures stand in the dark, each holding the object that defeated you. Small brass plaques describe the moment
          PANIC decided you were interesting.
        </p>
        <div className="museum-grid">
          {meta.failures.length === 0 && <div className="empty-note">The room is empty. PANIC is disappointed by your competence.</div>}
          {meta.failures.slice().reverse().map((f, i) => (
            <div key={f.puzzleId + i} className="wax-figure">
              <div className="figure">
                <div className="head" />
                <div className="body" />
              </div>
              <div className="plaque">
                <b>FLOOR {String(f.level).padStart(2, '0')}</b>
                <span>{f.title}</span>
                <i>{f.count} attempt{f.count === 1 ? '' : 's'} · {new Date(f.last).toLocaleDateString()}</i>
              </div>
            </div>
          ))}
        </div>
        <div className="extra-actions">
          <button className="btn ghost" onClick={closeExtra}>Leave the museum</button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- hotline -------------------------------- */
function CallOverlay() {
  const call = useGame((s) => s.call);
  const answerCall = useGame((s) => s.answerCall);
  const endCall = useGame((s) => s.endCall);
  const closeExtra = useGame((s) => s.closeExtra);
  if (!call) return null;
  return (
    <div className="overlay extra-overlay" style={{ zIndex: 65 }}>
      <div className="extra-card call-card">
        <div className="call-avatar">P</div>
        <div className="eyebrow">Incoming call · no signal</div>
        <h2>PANIC</h2>
        <p className="call-line">“{call.line}”</p>
        <div className="extra-actions">
          <button className="btn primary" onClick={answerCall}>Answer</button>
          <button className="btn ghost" onClick={() => { endCall(); closeExtra(); }}>Decline</button>
        </div>
        <p className="hint-text">The phone has no signal. The building does not care.</p>
      </div>
    </div>
  );
}

/* --------------------------------- album --------------------------------- */
export function capturePhoto(): string | null {
  const canvas = (document.querySelector('.game canvas') ?? document.querySelector('canvas.menu-canvas') ?? document.querySelector('canvas')) as HTMLCanvasElement | null;
  if (!canvas) return null;
  try {
    const shot = document.createElement('canvas');
    shot.width = 640;
    shot.height = Math.round((canvas.height / Math.max(1, canvas.width)) * 640);
    const ctx = shot.getContext('2d');
    if (!ctx) return canvas.toDataURL('image/jpeg', 0.72);
    ctx.drawImage(canvas, 0, 0, shot.width, shot.height);
    ctx.fillStyle = 'rgba(7,3,14,0.35)';
    ctx.fillRect(0, shot.height - 46, shot.width, 46);
    ctx.fillStyle = '#f4eeff';
    ctx.font = 'bold 15px Arial';
    ctx.fillText('PURPLE PANIC · GUEST ALBUM', 14, shot.height - 20);
    if (Math.random() < 0.4) {
      ctx.fillStyle = 'rgba(180,74,255,0.7)';
      ctx.font = 'bold 28px Impact, sans-serif';
      ctx.fillText('PANIC WAS HERE', shot.width - 240, 44);
    }
    return shot.toDataURL('image/jpeg', 0.7);
  } catch {
    return null;
  }
}

function Album() {
  const meta = useGame((s) => s.meta);
  const addPhoto = useGame((s) => s.addPhoto);
  const closeExtra = useGame((s) => s.closeExtra);
  return (
    <div className="overlay extra-overlay" style={{ zIndex: 60 }}>
      <div className="extra-card album">
        <div className="eyebrow">Guest album · do not develop after midnight</div>
        <h2>Photographs</h2>
        <p>Six slots. PANIC occasionally walks into the frame. It denies this.</p>
        <div className="photo-grid">
          {meta.photos.map((p, i) => (
            <div key={i} className="photo"><img src={p} alt={`guest photo ${i + 1}`} /></div>
          ))}
          {Array.from({ length: Math.max(0, 6 - meta.photos.length) }).map((_, i) => (
            <div key={'e' + i} className="photo empty">EMPTY</div>
          ))}
        </div>
        <div className="extra-actions">
          <button
            className="btn primary"
            onClick={() => {
              const shot = capturePhoto();
              if (shot) addPhoto(shot);
            }}
          >
            Capture current view
          </button>
          <button className="btn ghost" onClick={closeExtra}>Close</button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- quiet room ------------------------------ */
function IdleRoom() {
  const closeExtra = useGame((s) => s.closeExtra);
  const meta = useGame((s) => s.meta);
  useEffect(() => {
    audio.sfx('whisper');
  }, []);
  return (
    <div className="overlay extra-overlay" style={{ zIndex: 60 }}>
      <div className="extra-card quiet">
        <div className="eyebrow">Somewhere between floors</div>
        <h2>The quiet room</h2>
        <p>
          You stood still long enough for the building to forget you. A door you have never seen opens onto a small room
          with no cameras and no speakers. On the table: a guest book, one line already written.
        </p>
        <div className="clue">
          “Subject {meta.name || '0008'} found the room. PANIC cannot hear you here. That is why it is frightened of this
          room.”
        </div>
        <p className="hint-text">Nothing here solves a puzzle. That is the point.</p>
        <div className="extra-actions">
          <button className="btn primary" onClick={closeExtra}>Step back into the building</button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- new game+ ------------------------------ */
function NewGamePlus() {
  const meta = useGame((s) => s.meta);
  const beginNewGamePlus = useGame((s) => s.beginNewGamePlus);
  const closeExtra = useGame((s) => s.closeExtra);
  const item = meta.ngPlus ? ITEMS[meta.ngPlus] : null;
  return (
    <div className="overlay extra-overlay" style={{ zIndex: 60 }}>
      <div className="extra-card">
        <div className="eyebrow">The building remembers</div>
        <h2>New Game+</h2>
        <p>
          You survived. PANIC has kept one object from your last experiment. Carry it into the next run and the building
          will react differently.
        </p>
        <div className="clue">{item ? `${item.name} — ${item.desc}` : 'No object carried. PANIC keeps the receipt.'}</div>
        <div className="extra-actions">
          <button className="btn primary" onClick={beginNewGamePlus}>Start the next experiment</button>
          <button className="btn ghost" onClick={closeExtra}>Not yet</button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ second screen ----------------------------- */
const remoteCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

function RemotePanel() {
  const closeExtra = useGame((s) => s.closeExtra);
  const [code] = useState(() => {
    const existing = sessionStorage.getItem('pp-remote-code');
    if (existing) return existing;
    const c = remoteCode();
    sessionStorage.setItem('pp-remote-code', c);
    return c;
  });
  return (
    <div className="overlay extra-overlay" style={{ zIndex: 60 }}>
      <div className="extra-card">
        <div className="eyebrow">Second screen · same browser</div>
        <h2>Pair your phone</h2>
        <p>
          Open this game in a second tab, then select “Remote” in that tab. Enter this code. The second screen becomes a
          controller, map and hint display.
        </p>
        <div className="pair-code">{code}</div>
        <p className="hint-text">
          This works between tabs of the same browser. For a real phone, deploy the game to a public URL and open the
          same page there.
        </p>
        <div className="extra-actions">
          <button
            className="btn primary"
            onClick={() => {
              window.open(`${location.pathname}?remote=${code}`, '_blank', 'width=430,height=820');
            }}
          >
            Open remote screen
          </button>
          <button className="btn ghost" onClick={closeExtra}>Close</button>
        </div>
      </div>
    </div>
  );
}

export function RemoteController({ code }: { code: string }) {
  const [status, setStatus] = useState('Connecting…');
  const ch = useRef<BroadcastChannel | null>(null);
  const send = (type: string, payload: unknown = null) => {
    ch.current?.postMessage({ type, payload });
  };
  useEffect(() => {
    ch.current = new BroadcastChannel('pp-remote-' + code);
    ch.current.postMessage({ type: 'hello' });
    ch.current.onmessage = (e) => {
      if (e.data?.type === 'state') setStatus(String(e.data.payload ?? 'Linked'));
    };
    const t = window.setTimeout(() => setStatus('Waiting for the game tab…'), 2500);
    return () => {
      window.clearTimeout(t);
      ch.current?.close();
    };
  }, [code]);
  const hold = (key: 'forward' | 'back' | 'left' | 'right', on: boolean) => {
    send('move', { key, on });
  };
  return (
    <div className="remote-screen">
      <div className="eyebrow">PURPLE PANIC · remote</div>
      <h1>PANIC LINK</h1>
      <p className="remote-status">{status} · CODE {code}</p>
      <div className="remote-pad">
        <button onPointerDown={() => hold('forward', true)} onPointerUp={() => hold('forward', false)}>▲</button>
        <button onPointerDown={() => hold('left', true)} onPointerUp={() => hold('left', false)}>◀</button>
        <button onPointerDown={() => hold('right', true)} onPointerUp={() => hold('right', false)}>▶</button>
        <button onPointerDown={() => hold('back', true)} onPointerUp={() => hold('back', false)}>▼</button>
      </div>
      <div className="remote-actions">
        <button onClick={() => send('action', 'interact')}>INTERACT</button>
        <button onClick={() => send('action', 'purple')}>PURPLE</button>
        <button onClick={() => send('action', 'map')}>MAP</button>
        <button onClick={() => send('action', 'journal')}>JOURNAL</button>
      </div>
      <p className="hint-text">Keep the game tab visible. The building does not like being ignored.</p>
    </div>
  );
}

/* ------------------------------- chase banner ----------------------------- */
function ChaseBanner() {
  const chase = useGame((s) => s.chase);
  const chaseEndsAt = useGame((s) => s.chaseEndsAt);
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!chase) return;
    const t = setInterval(() => setLeft(Math.max(0, chaseEndsAt - Date.now())), 200);
    return () => clearInterval(t);
  }, [chase, chaseEndsAt]);
  if (!chase) return null;
  return (
    <div className="chase-banner">
      <div className="eyebrow">PANIC is the building</div>
      <b>RUN</b>
      <span>{fmt(left)}</span>
    </div>
  );
}

/* ------------------------------- photo mode ------------------------------- */
function PhotoMode() {
  const openExtra = useGame((s) => s.openExtra);
  const togglePhotoMode = useGame((s) => s.togglePhotoMode);
  return (
    <div className="photo-mode-ui">
      <div className="photo-frame" />
      <div className="photo-controls">
        <span>PHOTO MODE</span>
        <button className="btn small primary" onClick={() => openExtra('album')}>Album</button>
        <button className="btn small ghost" onClick={togglePhotoMode}>Exit</button>
      </div>
    </div>
  );
}

/* -------------------------- fourth wall + timers -------------------------- */
export function Systems() {
  const lastPos = useRef<[number, number, number]>([0, 0, 0]);
  const hiddenAt = useRef(0);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt.current = Date.now();
        const m = useGame.getState().meta;
        document.title = `${m.name || 'Guest'}? The exit is waiting.`;
      } else {
        const gap = hiddenAt.current ? Date.now() - hiddenAt.current : 0;
        document.title = 'PURPLE PANIC — The Exit Is Lying';
        if (gap > 20000) {
          useGame.getState().notify(`Welcome back. You were gone ${Math.round(gap / 1000)} seconds. I counted.`);
          useGame.getState().sayPanic('idle', {
            force: true,
            custom: `You left for ${Math.round(gap / 1000)} seconds. I did not move. I never move. I only rearrange.`,
          });
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (useGame.getState().lastSeenGap > 60000 && useGame.getState().meta.name) {
      window.setTimeout(() => {
        useGame.getState().sayPanic('hello', {
          force: true,
          custom: `Back again, ${useGame.getState().meta.name}? The building did not miss you. I did. Do not tell anyone.`,
        });
      }, 1800);
    }
  }, []);

  useEffect(() => {
    const tick = window.setInterval(() => {
      const s = useGame.getState();
      if (s.mode !== 'playing') return;
      const playerPos = useInteraction.getState().playerPos;
      const moved = Math.hypot(playerPos[0] - lastPos.current[0], playerPos[2] - lastPos.current[2]);
      if (moved > 0.25) {
        lastPos.current = [...playerPos];
        useGame.setState({ idleAt: Date.now() });
      }
      if (Date.now() - s.idleAt > 180000 && !s.extra && !s.panel && !s.activePuzzleId) {
        useGame.setState({ idleAt: Date.now(), extra: 'idle' });
        updateMeta((m) => { m.idleFound = true; m.stats.idle += 1; });
        useGame.setState({ meta: metaCache() });
      }
      if (s.levelId === 7 && s.loopEndsAt > 0 && Date.now() > s.loopEndsAt) {
        useGame.setState({ loopEndsAt: Date.now() + 180000 });
        s.teleportTo(0, 4.5, 0);
        s.notify('FLOOR RESET — the last three minutes happened again');
        audio.sfx('glitch');
        s.sayPanic('event', { force: true, custom: 'Three minutes. Again. Your progress stays. Your dignity does not.' });
      }
      if (s.chase && s.chaseEndsAt > 0 && Date.now() > s.chaseEndsAt) {
        s.endChase();
        s.sayPanic('solved', { force: true, custom: 'You survived the collapse. I am as surprised as you are. Do not make it a habit.' });
      }
      if (!s.call && !s.extra && !s.panel && !s.activePuzzleId && s.mode === 'playing' && Math.random() < 0.012) {
        s.startCall();
      }
    }, 1000);
    return () => window.clearInterval(tick);
  }, []);

  const mic = useGame((s) => s.settings.mic);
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
  return (
    <>
      <ChaseBanner />
      {photoMode && <PhotoMode />}
    </>
  );
}

/* --------------------------------- root ---------------------------------- */
export function Extras() {
  const extra = useGame((s) => s.extra);
  const call = useGame((s) => s.call);
  const answerCall = useGame((s) => s.answerCall);
  return (
    <>
      <Systems />
      {extra === 'name' && <NamePrompt />}
      {extra === 'ledger' && <Ledger />}
      {extra === 'museum' && <Museum />}
      {extra === 'album' && <Album />}
      {extra === 'idle' && <IdleRoom />}
      {extra === 'ngplus' && <NewGamePlus />}
      {extra === 'remote' && <RemotePanel />}
      {extra === 'call' && <CallOverlay />}
      {call && extra !== 'call' && (
        <button className="incoming-call" onClick={answerCall}>
          <span className="dot" />
          INCOMING CALL · PANIC
        </button>
      )}
    </>
  );
}
