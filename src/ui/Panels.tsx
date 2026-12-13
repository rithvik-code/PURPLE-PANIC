import { useEffect, useMemo, useRef, useState } from 'react';
import { ACHIEVEMENTS, ITEMS } from '../game/content';
import { getLevel } from '../game/levels';
import { worldFor } from '../scene/World';
import { useGame } from '../store/gameStore';
import { useInteraction } from '../store/interaction';
import { Icon, ItemIcon } from './Icons';
import { audio } from '../game/audio';
import { LEVELS } from '../game/levels';
import { updateMeta } from '../game/meta';

/* ------------------------------- inventory ------------------------------- */
export function InventoryPanel() {
  const inventory = useGame((s) => s.inventory);
  const closePanel = useGame((s) => s.closePanel);
  const openInspect = useGame((s) => s.openInspect);
  const combineItems = useGame((s) => s.combineItems);
  const dropItem = useGame((s) => s.dropItem);
  const notify = useGame((s) => s.notify);
  const [selected, setSelected] = useState<string | null>(null);
  const [combineMode, setCombineMode] = useState(false);

  const items = Array.from(new Set(inventory)).filter((id) => ITEMS[id]);
  const sel = selected ? ITEMS[selected] : null;

  const pick = (id: string) => {
    audio.sfx('ui');
    if (combineMode && selected && selected !== id) {
      const ok = combineItems(selected, id);
      setCombineMode(false);
      if (!ok) setSelected(id);
      else setSelected(null);
      return;
    }
    setSelected((cur) => (cur === id ? null : id));
  };

  return (
    <div className="overlay">
      <div className="overlay-head">
        <div>
          <div className="eyebrow">Carried objects</div>
          <h2>Inventory · {items.length}</h2>
        </div>
        <button className="btn small ghost" onClick={closePanel}>
          Close (TAB)
        </button>
      </div>
      <div className="overlay-body">
        <div className="inv-layout">
          <div className="inv-grid">
            {items.map((id) => {
              const item = ITEMS[id];
              return (
                <button key={id} className={`inv-cell ${selected === id ? 'sel' : ''}`} onClick={() => pick(id)}>
                  <ItemIcon type={item.icon} size={38} />
                  <span>{item.name}</span>
                  {item.combinable && <i className="combine-dot" />}
                </button>
              );
            })}
            {items.length === 0 && <div className="empty-note">Your pockets are empty. A familiar feeling.</div>}
          </div>
          <div className="inv-detail">
            {sel ? (
              <>
                <div className="eyebrow">{combineMode ? 'Choose the second object' : 'Selected object'}</div>
                <h3>{sel.name}</h3>
                <p>{sel.desc}</p>
                {sel.lore && <p className="lore">{sel.lore}</p>}
                <div className="inv-actions">
                  <button className="btn small primary" onClick={() => openInspect(sel.id)}>
                    Inspect
                  </button>
                  <button
                    className="btn small"
                    onClick={() => {
                      setCombineMode(true);
                      notify('Select another object to combine');
                    }}
                  >
                    Combine with…
                  </button>
                  {!['bottle', 'ticket', 'book'].includes(sel.id) && (
                    <button className="btn small ghost" onClick={() => dropItem(sel.id)}>
                      Drop
                    </button>
                  )}
                </div>
                <p className="hint-text" style={{ marginTop: 'auto' }}>
                  Objects with a cyan mark can be combined. Wrong combinations make PANIC happy.
                </p>
              </>
            ) : (
              <div className="empty-note" style={{ margin: 'auto 0' }}>
                Select an object to inspect it, combine it, or listen to PANIC judge you.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- phone --------------------------------- */
export function PhonePanel() {
  const phoneTab = useGame((s) => s.phoneTab);
  const setPhoneTab = useGame((s) => s.setPhoneTab);
  const closePanel = useGame((s) => s.closePanel);
  const levelId = useGame((s) => s.levelId);
  const solved = useGame((s) => s.solved);
  const flags = useGame((s) => s.flags);
  const inventory = useGame((s) => s.inventory);
  const visitedZones = useGame((s) => s.visitedZones);
  const scanQR = useGame((s) => s.scanQR);
  const scanResult = useGame((s) => s.scanResult);
  const playerPos = useInteraction((s) => s.playerPos);
  const [shot, setShot] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [camOn, setCamOn] = useState(false);
  const [manual, setManual] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!camOn) return;
    let stream: MediaStream | null = null;
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          void videoRef.current.play().catch(() => undefined);
        }
      })
      .catch(() => {
        setCamOn(false);
      });
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [camOn]);

  useEffect(() => {
    if (!camOn || phoneTab !== 'qr') return;
    const anyWin = window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } };
    if (!anyWin.BarcodeDetector) return;
    const detector = new anyWin.BarcodeDetector({ formats: ['qr_code'] });
    const timer = window.setInterval(async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) return;
      try {
        const codes = await detector.detect(videoRef.current);
        const raw = codes[0]?.rawValue;
        if (raw) {
          const m = raw.match(/(\d{2})\s*$/);
          scanQR(m ? m[1] : raw.slice(-2));
          setCamOn(false);
        }
      } catch {
        /* frame not ready */
      }
    }, 750);
    return () => window.clearInterval(timer);
  }, [camOn, phoneTab, scanQR]);
  const level = getLevel(levelId);
  const world = useMemo(() => worldFor(levelId), [levelId]);
  const zone = world.zones.find(
    (z) => Math.abs(playerPos[0] - z.x) < z.w / 2 + 0.4 && Math.abs(playerPos[2] - z.z) < z.d / 2 + 0.4,
  );

  useEffect(() => {
    const canvas = (document.querySelector('.game canvas') ?? document.querySelector('canvas.menu-canvas') ?? document.querySelector('canvas')) as HTMLCanvasElement | null;
    try {
      if (canvas) setShot(canvas.toDataURL('image/jpeg', 0.7));
    } catch {
      setShot(null);
    }
  }, [phoneTab, tick]);

  const done = level.puzzles.filter((p) => solved[p.id]).length;

  const messages = useMemo(() => {
    const list: { from: string; time: string; text: string }[] = [
      { from: 'PANIC', time: '03:14', text: `Welcome, guest. Floor ${String(levelId).padStart(2, '0')}: ${level.name}. ${level.objective}` },
    ];
    if (done > 0) list.push({ from: 'PANIC', time: '03:15', text: 'That was suspiciously competent. I have logged it.' });
    if (done >= level.puzzles.length)
      list.push({ from: 'PANIC', time: '03:16', text: 'All questions answered. The exit is now unlocked and only mildly decorative.' });
    if (flags['used-purple']) list.push({ from: 'SYSTEM', time: '03:16', text: 'Purple energy detected. Residual handwriting found on nearby surfaces.' });
    if (inventory.includes('key')) list.push({ from: 'RECEPTION', time: '03:10', text: 'Room 404 key signed out. Return it if you survive.' });
    return list;
  }, [levelId, done, flags, inventory, level]);

  const recordings = [
    {
      id: 'rec-1',
      title: 'Track 04 — The Missing Song',
      available: inventory.includes('recording'),
      transcript:
        'The crowd is cheering. Underneath it, a single voice says: "Track four is your breathing. We recorded it in 1984."',
    },
    {
      id: 'rec-2',
      title: 'Room 404 — Ambient',
      available: inventory.includes('memoryBottle'),
      transcript: 'A child hums. A door closes eight times. Someone whispers: "Do not answer the bell."',
    },
  ];

  const tabs: { id: typeof phoneTab; label: string }[] = [
    { id: 'camera', label: 'CAM' },
    { id: 'qr', label: 'QR' },
    { id: 'messages', label: 'MSG' },
    { id: 'map', label: 'MAP' },
    { id: 'recordings', label: 'REC' },
    { id: 'panic', label: 'PANIC' },
    { id: 'remote', label: 'LINK' },
  ];

  return (
    <div className="overlay">
      <div className="overlay-head">
        <div>
          <div className="eyebrow">Property of subject 0008</div>
          <h2>Smartphone</h2>
        </div>
        <button className="btn small ghost" onClick={closePanel}>
          Close (F)
        </button>
      </div>
      <div className="overlay-body">
        <div className="phone-stage">
          <div className="phone">
            <div className="phone-screen">
              <div className="phone-status">
                <span>03:14</span>
                <span>NO SIGNAL</span>
                <span>▮▮▮</span>
              </div>
              <div className="phone-notch" />
              <div className="phone-apps">
                {tabs.map((t) => (
                  <button key={t.id} className={phoneTab === t.id ? 'on' : ''} onClick={() => setPhoneTab(t.id)}>
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="phone-content">
                {phoneTab === 'camera' && (
                  <>
                    <div className="camera-view">
                      {shot ? <img src={shot} alt="camera view" /> : <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 45%, #2a1a44, #090510)' }} />}
                      <div className="reticle" />
                    </div>
                    <p>Shutter is disconnected. The camera still remembers light.</p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button className="btn small" onClick={() => setTick((v) => v + 1)}>
                        Capture screen
                      </button>
                      <button className="btn small ghost" onClick={() => setCamOn((v) => !v)}>
                        {camOn ? 'Stop camera' : 'Use device camera'}
                      </button>
                      <button className="btn small ghost" onClick={() => useGame.getState().toggleFlashlight()}>
                        Flashlight
                      </button>
                    </div>
                  </>
                )}
                {phoneTab === 'qr' && (
                  <>
                    <h4>QR Scanner</h4>
                    <div className="camera-view" style={{ aspectRatio: '1' }}>
                      {camOn ? <video ref={videoRef} muted playsInline className="camera-video" /> : shot ? <img src={shot} alt="scanner view" /> : <div style={{ position: 'absolute', inset: 0, background: '#090510' }} />}
                      <div className="reticle" />
                    </div>
                    <div style={{ display: 'flex', gap: 6, margin: '8px 0' }}>
                      <button className="btn small" onClick={() => setCamOn((v) => !v)}>
                        {camOn ? 'Stop camera' : 'Real camera'}
                      </button>
                      <input
                        className="name-input"
                        style={{ padding: '6px 8px', fontSize: 12, margin: 0 }}
                        placeholder="code: PP-07-08"
                        value={manual}
                        onChange={(e) => setManual(e.target.value)}
                      />
                      <button className="btn small primary" onClick={() => scanQR((manual.match(/(\d{2})\s*$/)?.[1]) ?? manual.slice(-2))}>
                        Use
                      </button>
                    </div>
                    <p>
                      Point the camera at an in-game QR marker. Server labels in the control centre carry channels 04, 08
                      and 84.
                    </p>
                    <button
                      className="btn small primary"
                      onClick={() => {
                        const near = world.interactables.some(
                          (i) =>
                            i.visual === 'qr' &&
                            Math.hypot(i.pos[0] - playerPos[0], i.pos[2] - playerPos[2]) < 4.2,
                        );
                        if (!near) {
                          scanQR('none');
                          return;
                        }
                        scanQR(levelId === 7 ? '08' : '84');
                      }}
                    >
                      Scan
                    </button>
                    <p style={{ color: 'var(--cyan)' }}>{scanResult ?? 'Ready.'}</p>
                  </>
                )}
                {phoneTab === 'messages' && (
                  <>
                    <h4>Messages</h4>
                    {messages.map((m, i) => (
                      <div key={i} className="phone-msg">
                        <div className="from">
                          <span>{m.from}</span>
                          <time>{m.time}</time>
                        </div>
                        <p>{m.text}</p>
                      </div>
                    ))}
                  </>
                )}
                {phoneTab === 'map' && (
                  <>
                    <h4>Floor Map</h4>
                    <p>Discover rooms by walking into them. The map updates itself, which is generous of it.</p>
                    <div className="map-grid">
                      {world.zones.map((z) => (
                        <div
                          key={z.id}
                          className={`map-cell ${visitedZones.includes(z.name) ? 'visited' : ''} ${zone?.id === z.id ? 'current' : ''}`}
                        >
                          {visitedZones.includes(z.name) ? z.name : '???'}
                        </div>
                      ))}
                    </div>
                  </>
                )}
                {phoneTab === 'recordings' && (
                  <>
                    <h4>Recordings</h4>
                    {recordings.map((r) => (
                      <div key={r.id} className="phone-msg">
                        <div className="from">
                          <span>{r.title}</span>
                          <time>{r.available ? 'READY' : 'LOCKED'}</time>
                        </div>
                        <p>{r.available ? r.transcript : 'No audio file. Find it in this floor.'}</p>
                        {r.available && (
                          <button
                            className="btn small"
                            style={{ marginTop: 8 }}
                            onClick={() => {
                              audio.sfx('glitch');
                              audio.speak(r.transcript, { pitch: 0.8, rate: 0.96 });
                            }}
                          >
                            Play transcript
                          </button>
                        )}
                      </div>
                    ))}
                  </>
                )}
                {phoneTab === 'remote' && (
                  <>
                    <h4>Second screen</h4>
                    <p>Pair another tab or phone as a controller, map and hint display.</p>
                    <button className="btn small primary" onClick={() => useGame.getState().openExtra('remote')}>
                      Show pairing code
                    </button>
                    <button className="btn small ghost" style={{ marginTop: 8 }} onClick={() => useGame.getState().toggleCoop()}>
                      Toggle split reality
                    </button>
                  </>
                )}
                {phoneTab === 'panic' && (
                  <>
                    <h4>PANIC</h4>
                    <div className="panic-chat">
                      {level.panicIntro.map((line, i) => (
                        <div key={'i' + i} className="panic-bubble">
                          <span className="who">PANIC · 03:14</span>
                          {line}
                        </div>
                      ))}
                      {level.puzzles
                        .filter((p) => solved[p.id] && p.panicSolved)
                        .map((p) => (
                          <div key={p.id} className="panic-bubble">
                            <span className="who">PANIC · AFTER {p.subtitle.toUpperCase()}</span>
                            {p.panicSolved}
                          </div>
                        ))}
                      <div className="panic-bubble" style={{ opacity: 0.7 }}>
                        <span className="who">YOU</span>
                        Are you the building?
                      </div>
                      <div className="panic-bubble">
                        <span className="who">PANIC</span>
                        I am the part of the building that answers back.
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="phone-home" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- journal -------------------------------- */
export function JournalPanel() {
  const levelId = useGame((s) => s.levelId);
  const solved = useGame((s) => s.solved);
  const journal = useGame((s) => s.journal);
  const hintsRevealed = useGame((s) => s.hintsRevealed);
  const revealHint = useGame((s) => s.revealHint);
  const closePanel = useGame((s) => s.closePanel);
  const trackPuzzle = useGame((s) => s.trackPuzzle);
  const tracked = useGame((s) => s.trackedPuzzle);
  const level = getLevel(levelId);
  const world = useMemo(() => worldFor(levelId), [levelId]);
  const [openPuzzle, setOpenPuzzle] = useState<string | null>(level.puzzles.find((p) => !solved[p.id])?.id ?? null);

  return (
    <div className="overlay">
      <div className="overlay-head">
        <div>
          <div className="eyebrow">Subject 0008 · bound notebook</div>
          <h2>Puzzle Journal</h2>
        </div>
        <button className="btn small ghost" onClick={closePanel}>
          Close (J)
        </button>
      </div>
      <div className="overlay-body">
        <div className="journal-grid">
          <div>
            <div className="section-title">Objectives — Floor {String(levelId).padStart(2, '0')}</div>
            <div className="journal-list">
              {level.puzzles.map((p) => {
                const isOpen = openPuzzle === p.id;
                const hints = hintsRevealed[p.id] ?? 0;
                return (
                  <div key={p.id} style={{ border: '1px solid rgba(255,255,255,.1)' }}>
                    <button
                      className="journal-item"
                      style={{ width: '100%', background: isOpen ? 'rgba(108,43,206,.12)' : 'transparent' }}
                      onClick={() => setOpenPuzzle(isOpen ? null : p.id)}
                    >
                      <div>
                        <div className="t">{p.title}</div>
                        <div className="s">
                          {p.subtitle}
                          {tracked === p.id ? ' · TRACKED' : ''}
                        </div>
                      </div>
                      <div className={`state`}>{solved[p.id] ? 'SOLVED' : isOpen ? 'OPEN' : 'UNSOLVED'}</div>
                    </button>
                    {isOpen && (
                      <div style={{ padding: '0 13px 13px' }}>
                        <p style={{ fontSize: 12, lineHeight: 1.65, color: '#d8cbea', margin: '4px 0 10px' }}>{p.prompt}</p>
                        {!solved[p.id] && (
                          <p style={{ fontSize: 11, lineHeight: 1.6, color: '#b9a4d6', margin: '0 0 10px' }}>
                            LOOK FOR: {world.interactables.find((i) => i.puzzleId === p.id)?.label ?? 'something in this floor'}
                            {' · '}
                            {p.subtitle}
                          </p>
                        )}
                        {solved[p.id] ? (
                          <div className="clue">{p.successText}</div>
                        ) : (
                          <>
                            <div className="clue">{p.hints[Math.min(2, hints)] ?? p.hints[0]}</div>
                            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                              <button className="btn small" onClick={() => revealHint(p.id)} disabled={hints >= 3}>
                                {hints >= 3 ? 'No more hints' : `Reveal hint ${hints + 1}/3`}
                              </button>
                              <button
                                className="btn small"
                                onClick={() => {
                                  trackPuzzle(p.id);
                                  closePanel();
                                }}
                              >
                                Track objective
                              </button>
                              <button
                                className="btn small ghost"
                                onClick={() => {
                                  const state = useGame.getState();
                                  closePanel();
                                  state.openPuzzle(p.id);
                                }}
                              >
                                Open puzzle
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="side-scroll">
            <div className="section-title">Clues & discoveries</div>
            {journal.length === 0 && <p className="empty-note">Nothing written yet. Read something. Touch something. Regret something.</p>}
            {journal
              .slice()
              .reverse()
              .map((c, i) => (
                <div key={i} className="clue">
                  {c}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- settings ------------------------------- */
function VoiceClone() {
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
    <div className="voice-clone">
      <div className="h">PANIC voice clone · runs in this browser only</div>
      <p>
        Record five seconds of your voice. The game pitch-shifts it and uses it as PANIC's laugh. Words still use speech
        synthesis. Nothing leaves this device.
      </p>
      <button className="btn small" onClick={start} disabled={state === 'recording'}>
        {state === 'recording' ? `Recording… ${seconds}s` : cloned ? 'Record a new sample' : 'Record 5 seconds'}
      </button>
      {state === 'done' && <span className="ok">Sample stored.</span>}
      {state === 'error' && <span className="bad">Microphone blocked. Check browser permissions.</span>}
    </div>
  );
}

export function SettingsPanel({ close = true }: { close?: boolean }) {
  const settings = useGame((s) => s.settings);
  const update = useGame((s) => s.updateSettings);
  const closePanel = useGame((s) => s.closePanel);
  const resetAllProgress = useGame((s) => s.resetAllProgress);
  const [confirmReset, setConfirmReset] = useState(false);
  const isMobile = useGame((s) => s.isMobile);

  const slider = (label: string, key: 'master' | 'music' | 'sfx' | 'dialogue' | 'ambient', value: number) => (
    <div className="set-row">
      <label>{label}</label>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => update({ [key]: Number(e.target.value) } as never)}
        style={{ width: 140 }}
      />
    </div>
  );

  return (
    <div className="overlay">
      <div className="overlay-head">
        <div>
          <div className="eyebrow">The building is watching your preferences</div>
          <h2>Settings</h2>
        </div>
        {close && (
          <button className="btn small ghost" onClick={closePanel}>
            Close
          </button>
        )}
      </div>
      <div className="overlay-body">
        <div className="settings-grid">
          <div className="set-panel">
            <div className="section-title">Graphics</div>
            <div className="set-row">
              <label>Quality preset</label>
              <div className="seg">
                {(['low', 'medium', 'high'] as const).map((g) => (
                  <button key={g} className={settings.graphics === g ? 'on' : ''} onClick={() => update({ graphics: g })}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div className="set-row">
              <label>Field of view</label>
              <input
                type="range"
                min={60}
                max={90}
                value={settings.fov}
                onChange={(e) => update({ fov: Number(e.target.value) })}
                style={{ width: 140 }}
              />
            </div>
            <div className="set-row">
              <label>Reduced motion</label>
              <button className={`toggle ${settings.reduceMotion ? 'on' : ''}`} onClick={() => update({ reduceMotion: !settings.reduceMotion })} />
            </div>
            <div className="set-row">
              <label>Head bob</label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.headBob}
                onChange={(e) => update({ headBob: Number(e.target.value) })}
                style={{ width: 140 }}
              />
            </div>
            <div className="set-row">
              <label>High contrast HUD</label>
              <button className={`toggle ${settings.highContrast ? 'on' : ''}`} onClick={() => update({ highContrast: !settings.highContrast })} />
            </div>
            <p className="hint-text" style={{ marginTop: 8 }}>
              Adaptive resolution is on. Low uses a reduced pixel ratio and no shadows.
            </p>
          </div>

          <div className="set-panel">
            <div className="section-title">Controls</div>
            {!isMobile && (
              <>
                <div className="set-row">
                  <label>Mouse sensitivity</label>
                  <input
                    type="range"
                    min={0.3}
                    max={2.2}
                    step={0.05}
                    value={settings.sensitivity}
                    onChange={(e) => update({ sensitivity: Number(e.target.value) })}
                    style={{ width: 140 }}
                  />
                </div>
                <div className="set-row">
                  <label>Invert Y axis</label>
                  <button className={`toggle ${settings.invertY ? 'on' : ''}`} onClick={() => update({ invertY: !settings.invertY })} />
                </div>
              </>
            )}
            <div className="set-row">
              <label>Touch look sensitivity</label>
              <input
                type="range"
                min={0.4}
                max={2}
                step={0.05}
                value={settings.mobileLookSensitivity}
                onChange={(e) => update({ mobileLookSensitivity: Number(e.target.value) })}
                style={{ width: 140 }}
              />
            </div>
            <div className="keys-list">
              <span>
                <b>WASD</b> Move
              </span>
              <span>
                <b>Mouse</b> Look
              </span>
              <span>
                <b>E</b> Interact
              </span>
              <span>
                <b>Q</b> Purple vision
              </span>
              <span>
                <b>TAB</b> Inventory
              </span>
              <span>
                <b>F</b> Smartphone
              </span>
              <span>
                <b>J</b> Journal
              </span>
              <span>
                <b>G</b> Drop item
              </span>
              <span>
                <b>SHIFT</b> Sprint
              </span>
              <span>
                <b>ESC</b> Pause
              </span>
            </div>
          </div>

          <div className="set-panel">
            <div className="section-title">Audio</div>
            {slider('Master volume', 'master', settings.master)}
            {slider('Music', 'music', settings.music)}
            {slider('Sound effects', 'sfx', settings.sfx)}
            {slider('Dialogue', 'dialogue', settings.dialogue)}
            {slider('Ambience', 'ambient', settings.ambient)}
            <div className="set-row">
              <label>Subtitles</label>
              <button className={`toggle ${settings.subtitles ? 'on' : ''}`} onClick={() => update({ subtitles: !settings.subtitles })} />
            </div>
            <div className="set-row">
              <label>PANIC voice (speech synthesis)</label>
              <button className={`toggle ${settings.voice ? 'on' : ''}`} onClick={() => update({ voice: !settings.voice })} />
            </div>
            <div className="set-row">
              <label>Microphone awareness (PANIC hears noise)</label>
              <button className={`toggle ${settings.mic ? 'on' : ''}`} onClick={() => update({ mic: !settings.mic })} />
            </div>
            <VoiceClone />
          </div>

          <div className="set-panel">
            <div className="section-title">Save data</div>
            <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--muted)' }}>
              Progress saves automatically to this browser using IndexedDB, with a localStorage fallback. Refreshing
              will not erase your floors.
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button className="btn small ghost" onClick={() => setConfirmReset(true)}>
                Reset all progress
              </button>
              <button
                className="btn small ghost"
                onClick={async () => {
                  if (!('Notification' in window)) {
                    useGame.getState().notify('This browser has no notifications');
                    return;
                  }
                  const p = await Notification.requestPermission();
                  if (p === 'granted') {
                    new Notification('PANIC', { body: 'Notification access granted. I will use this responsibly. Probably.' });
                  } else {
                    useGame.getState().notify('Notifications blocked');
                  }
                }}
              >
                Enable PANIC notifications
              </button>
            </div>
            {confirmReset && (
              <div style={{ marginTop: 10, border: '1px solid rgba(255,78,170,.4)', padding: 12 }}>
                <p style={{ fontSize: 12, color: '#ffb8d8', margin: '0 0 10px' }}>This erases floors, collectibles and achievements. Are you sure?</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn small primary"
                    onClick={async () => {
                      await resetAllProgress();
                      setConfirmReset(false);
                      useGame.getState().notify('Progress reset');
                    }}
                  >
                    Yes, erase it
                  </button>
                  <button className="btn small ghost" onClick={() => setConfirmReset(false)}>
                    Keep my save
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- pause --------------------------------- */
export function PausePanel() {
  const closePanel = useGame((s) => s.closePanel);
  const openPanel = useGame((s) => s.openPanel);
  const restartLevel = useGame((s) => s.restartLevel);
  const exitToMenu = useGame((s) => s.exitToMenu);
  const levelId = useGame((s) => s.levelId);
  const setMode = useGame((s) => s.setMode);
  const paused = useGame((s) => s.panel === 'pause');

  if (!paused) return null;
  return (
    <div className="overlay" style={{ zIndex: 24 }}>
      <div className="pause-panel diegetic-tv">
        <div className="eyebrow">Floor {String(levelId).padStart(2, '0')}</div>
        <h2>Paused</h2>
        <p>The building will wait. It has nothing else to do.</p>
        <div className="stack">
          <button className="btn primary" onClick={closePanel}>
            Resume
          </button>
          <button className="btn" onClick={() => openPanel('journal')}>
            Objective & journal
          </button>
          <button className="btn" onClick={() => openPanel('inventory')}>
            Inventory
          </button>
          <button className="btn" onClick={() => openPanel('achievements')}>
            Achievements
          </button>
          <button className="btn" onClick={() => openPanel('settings')}>
            Settings
          </button>
          <button className="btn" onClick={() => openPanel('help')}>
            Controls & tips
          </button>
          <button
            className="btn"
            onClick={() => {
              useGame.getState().togglePhotoMode();
              closePanel();
            }}
          >
            Photo mode (P)
          </button>
          <button
            className="btn"
            onClick={() => {
              useGame.getState().toggleCoop();
              closePanel();
            }}
          >
            Split reality co-op
          </button>
          <button className="btn" onClick={() => useGame.getState().openExtra('remote')}>
            Second screen
          </button>
          <button className="btn" onClick={() => useGame.getState().openExtra('album')}>
            Guest album
          </button>
          <button className="btn" onClick={() => useGame.getState().openExtra('museum')}>
            Failure museum
          </button>
          <button className="btn" onClick={() => useGame.getState().openExtra('ledger')}>
            Guest ledger
          </button>
          <button
            className="btn ghost"
            onClick={() => {
              restartLevel();
            }}
          >
            Restart floor
          </button>
          <button
            className="btn ghost"
            onClick={() => {
              exitToMenu();
            }}
          >
            Save & exit to menu
          </button>
        </div>
      </div>
    </div>
  );
}

export function HelpPanel() {
  const closePanel = useGame((s) => s.closePanel);
  const level = getLevel(useGame((s) => s.levelId));
  return (
    <div className="overlay">
      <div className="overlay-head">
        <div>
          <div className="eyebrow">Field notes</div>
          <h2>How to escape (eventually)</h2>
        </div>
        <button className="btn small ghost" onClick={closePanel}>
          Close
        </button>
      </div>
      <div className="overlay-body">
        <div className="settings-grid">
          <div className="set-panel">
            <div className="section-title">Controls</div>
            <div className="keys-list" style={{ gridTemplateColumns: '1fr' }}>
              <span><b>W A S D</b> — move</span>
              <span><b>Mouse</b> — look (click the game to capture the cursor)</span>
              <span><b>E</b> — interact with the highlighted object</span>
              <span><b>Q</b> — purple vision (reveals hidden writing and objects)</span>
              <span><b>TAB</b> — inventory · <b>F</b> — phone · <b>J</b> — journal</span>
              <span><b>SHIFT</b> — sprint · <b>G</b> — drop selected object · <b>ESC</b> — pause</span>
            </div>
            <p className="hint-text" style={{ marginTop: 14 }}>
              On mobile: left stick to move, drag the right side to look, then use the action buttons.
            </p>
          </div>
          <div className="set-panel">
            <div className="section-title">Floor tips</div>
            {level.tips.map((t, i) => (
              <div key={i} className="clue">
                {t}
              </div>
            ))}
          </div>
          <div className="set-panel">
            <div className="section-title">PANIC</div>
            <p style={{ fontSize: 12, lineHeight: 1.7, color: '#d8cbea' }}>
              PANIC watches your progress. It comments when you fail, when you succeed too quickly, and when you find
              things you were not meant to find. It does not block the exit. It just lies about where it is.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AchievementsPanel() {
  const progress = useGame((s) => s.progress);
  const closePanel = useGame((s) => s.closePanel);
  return (
    <div className="overlay">
      <div className="overlay-head">
        <div>
          <div className="eyebrow">Recorded by the building</div>
          <h2>Achievements · {progress.achievements.length}/{ACHIEVEMENTS.length}</h2>
        </div>
        <button className="btn small ghost" onClick={closePanel}>
          Close
        </button>
      </div>
      <div className="overlay-body">
        <div className="ach-list">
          {ACHIEVEMENTS.map((a) => {
            const on = progress.achievements.includes(a.id);
            return (
              <div key={a.id} className={`ach ${on ? 'on' : ''}`}>
                <div className="seal">{on && <i />}</div>
                <div>
                  <b>{a.name}</b>
                  <span>{a.desc}</span>
                </div>
              </div>
            );
          })}
        </div>
        <p className="hint-text" style={{ marginTop: 18 }}>
          {progress.collectibles.length} purple artifacts found · {progress.endings.length}/3 endings seen
        </p>
      </div>
    </div>
  );
}

export function SettingsHolder() {
  return <SettingsPanel />;
}

export const ALL_LEVELS = LEVELS;
