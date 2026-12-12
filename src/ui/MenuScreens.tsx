import { useEffect, useState } from 'react';
import { LEVELS } from '../game/levels';
import { useGame } from '../store/gameStore';
import { ACHIEVEMENTS, ITEMS } from '../game/content';
import { MenuCanvas } from '../scene/GameCanvas';
import { audio } from '../game/audio';
import { ItemIcon } from './Icons';

export const LEVEL_ART: Record<number, string> = {
  1: './art/hotel.webp',
  2: './art/concert.webp',
  3: './art/library.webp',
  8: './art/dimension.webp',
};

export const LEVEL_GRADIENT: Record<number, string> = {
  1: 'linear-gradient(135deg,#3a1d15,#1a0f22 55%,#6c2bce33)',
  2: 'linear-gradient(135deg,#2a1038,#120a1c 55%,#ff4eaa33)',
  3: 'linear-gradient(135deg,#2a1c10,#150f1c 55%,#b44aff33)',
  4: 'linear-gradient(135deg,#16303a,#0b141c 55%,#35d9e833)',
  5: 'linear-gradient(135deg,#3a1330,#1a0c1c 55%,#ff4eaa33)',
  6: 'linear-gradient(135deg,#123a3a,#0a1418 55%,#35d9e833)',
  7: 'linear-gradient(135deg,#101828,#070b12 55%,#35d9e833)',
  8: 'linear-gradient(135deg,#2a1048,#0b0614 55%,#b44aff33)',
};

export function MainMenu() {
  const progress = useGame((s) => s.progress);
  const audioReady = useGame((s) => s.audioReady);
  const startNewGame = useGame((s) => s.startNewGame);
  const continueGame = useGame((s) => s.continueGame);
  const setMode = useGame((s) => s.setMode);
  const openPanel = useGame((s) => s.openPanel);
  const activateAudio = useGame((s) => s.activateAudio);
  const beginLevel = useGame((s) => s.beginLevel);

  const hasProgress = progress.unlocked > 1 || Object.keys(progress.levelState).length > 0;
  const nextLevel = Math.min(8, progress.unlocked);

  useEffect(() => {
    if (!audioReady) return;
    audio.startAmbience('hotel');
    audio.startMusic(LEVELS[0].music);
    return () => {
      audio.stopAmbience();
      audio.stopMusic();
    };
  }, [audioReady]);

  return (
    <div className="menu">
      <MenuCanvas />
      <div className="menu-vignette" />
      <div className="menu-scan" />
      <div className="menu-content">
        <div className="menu-top">
          <div>
            <div className="eyebrow" style={{ marginBottom: 10 }}>
              A first-person escape-room adventure
            </div>
            <h1 className="brand">
              PURPLE
              <br />
              PANIC
            </h1>
            <div className="brand-tag">The exit is lying.</div>
            <nav className="menu-nav">
              <button
                className="menu-item"
                onClick={() => {
                  void activateAudio();
                  startNewGame();
                }}
              >
                <span>Start New Game</span>
                <svg className="arrow" width="18" height="10" viewBox="0 0 18 10">
                  <path d="M0 5h16M12 1l4 4-4 4" stroke="currentColor" fill="none" strokeWidth="1.4" />
                </svg>
              </button>
              <button className="menu-item" onClick={continueGame} disabled={!hasProgress}>
                <span>Continue</span>
                <small>{hasProgress ? `FLOOR ${String(nextLevel).padStart(2, '0')}` : 'NO SAVE'}</small>
              </button>
              <button className="menu-item" onClick={() => setMode('levelselect')}>
                <span>Select Level</span>
                <small>{progress.unlocked}/8</small>
              </button>
              <button className="menu-item" onClick={() => beginLevel(3, true)}>
                <span>Daily Challenge</span>
                <small>NO HINTS · FLOOR 03</small>
              </button>
              <button className="menu-item" onClick={() => setMode('achievements')}>
                <span>Achievements</span>
                <small>
                  {progress.achievements.length}/{ACHIEVEMENTS.length}
                </small>
              </button>
              <button className="menu-item" onClick={() => openPanel('settings')}>
                <span>Settings</span>
                <small>AUDIO · VIDEO</small>
              </button>
              <button className="menu-item" onClick={() => setMode('credits')}>
                <span>Credits</span>
              </button>
            </nav>
          </div>
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-end' }}>
            {!audioReady ? (
              <button className="audio-prompt" onClick={() => void activateAudio()}>
                <span style={{ fontSize: 16 }}>◉</span> Enable audio
              </button>
            ) : (
              <div className="audio-prompt" style={{ opacity: 0.7 }}>
                <span style={{ color: 'var(--cyan)' }}>●</span> Audio active
              </div>
            )}
            <div className="eyebrow" style={{ textAlign: 'right', lineHeight: 1.8 }}>
              Chapter {nextLevel} of 8
              <br />
              {Math.round((Object.keys(progress.completed).length / 8) * 100)}% recovered
            </div>
          </div>
        </div>
        <div className="menu-bottom">
          <div className="links">
            <span>WASD MOVE · E INTERACT · Q PURPLE · TAB BAG · F PHONE</span>
          </div>
          <div className="links">
            <span>V1.0 · {ITEMS.bottle.name.toUpperCase()} INCLUDED</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LevelSelect() {
  const progress = useGame((s) => s.progress);
  const beginLevel = useGame((s) => s.beginLevel);
  const setMode = useGame((s) => s.setMode);
  const [dev, setDev] = useState(false);

  return (
    <div className="screen">
      <div className="screen-head">
        <div>
          <div className="eyebrow">The Purple Complex</div>
          <h1>Select Floor</h1>
          <p>Eight floors. Each one has its own exit, its own music, and its own way of lying to you.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="dev-toggle" onClick={() => setDev((v) => !v)}>
            <span className={`toggle ${dev ? 'on' : ''}`} /> Dev test mode
          </button>
          <button className="btn small ghost" onClick={() => setMode('menu')}>
            Back
          </button>
        </div>
      </div>
      <div className="level-grid">
        {LEVELS.map((level) => {
          const unlocked = dev || level.id <= progress.unlocked;
          const result = progress.completed[level.id];
          const found = level.collectibles.filter((c) => progress.collectibles.includes(c.id)).length;
          return (
            <button
              key={level.id}
              className={`level-card ${unlocked ? '' : 'locked'}`}
              disabled={!unlocked}
              onClick={() => {
                if (!unlocked) return;
                beginLevel(level.id);
              }}
            >
              <div
                className="art"
                style={
                  LEVEL_ART[level.id]
                    ? { backgroundImage: `url(${LEVEL_ART[level.id]})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                    : { background: LEVEL_GRADIENT[level.id] }
                }
              >
                {!LEVEL_ART[level.id] && <span className="num">{String(level.id).padStart(2, '0')}</span>}
                {!unlocked && <span className="lock-badge">Locked</span>}
              </div>
              <div className="body">
                <div className="eyebrow" style={{ fontSize: 9 }}>
                  Floor {String(level.id).padStart(2, '0')} · {level.difficulty <= 2 ? 'Easy' : level.difficulty <= 3 ? 'Moderate' : 'Hard'}
                </div>
                <h3>{level.name}</h3>
                <p className="tagline">{level.tagline}</p>
                <div className="meta">
                  <span className="difficulty">
                    {[1, 2, 3, 4, 5].map((d) => (
                      <i key={d} className={d <= level.difficulty ? 'on' : ''} />
                    ))}
                  </span>
                  <span className="pips">
                    {level.collectibles.map((c) => (
                      <i key={c.id} className={progress.collectibles.includes(c.id) ? 'on' : ''} />
                    ))}
                  </span>
                  <span className="stars">{'★'.repeat(result?.stars ?? 0)}</span>
                  <span>{found}/3</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AchievementsScreen() {
  const progress = useGame((s) => s.progress);
  const setMode = useGame((s) => s.setMode);
  return (
    <div className="screen">
      <div className="screen-head">
        <div>
          <div className="eyebrow">Recorded by the building</div>
          <h1>Achievements</h1>
          <p>
            {progress.achievements.length} of {ACHIEVEMENTS.length} recovered.
          </p>
        </div>
        <button className="btn small ghost" onClick={() => setMode('menu')}>
          Back
        </button>
      </div>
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
      <div style={{ marginTop: 26 }}>
        <div className="section-title">Hidden artifacts</div>
        <div className="eyebrow">
          {progress.collectibles.length} purple artifacts recovered across the complex
        </div>
      </div>
    </div>
  );
}

export function CreditsScreen() {
  const setMode = useGame((s) => s.setMode);
  return (
    <div className="screen">
      <div className="screen-head">
        <div>
          <div className="eyebrow">Purple Panic</div>
          <h1>Credits</h1>
        </div>
        <button className="btn small ghost" onClick={() => setMode('menu')}>
          Back
        </button>
      </div>
      <div style={{ display: 'grid', gap: 28, gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', maxWidth: 1000 }}>
        <div>
          <div className="section-title">Created by</div>
          <p style={{ fontSize: 13, lineHeight: 1.8, color: '#d6c8e8', margin: 0 }}>
            PURPLE PANIC — an original browser escape-room adventure. Design, environments, puzzle design, game
            direction, writing, sound design and engineering built for this project.
          </p>
        </div>
        <div>
          <div className="section-title">Sound & voice</div>
          <p style={{ fontSize: 13, lineHeight: 1.8, color: '#d6c8e8', margin: 0 }}>
            All music, ambience, footstep, mechanical and puzzle audio is generated in real time with the Web Audio
            API. PANIC speaks through the browser's on-device speech synthesis. No third-party recordings.
          </p>
        </div>
        <div>
          <div className="section-title">Technology</div>
          <p style={{ fontSize: 13, lineHeight: 1.8, color: '#d6c8e8', margin: 0 }}>
            React, TypeScript, Vite, Three.js, React Three Fiber, Zustand, GSAP-ready easing, IndexedDB. All geometry
            and textures are generated procedurally at runtime; supporting key art supplied for the project.
          </p>
        </div>
        <div>
          <div className="section-title">Typefaces</div>
          <p style={{ fontSize: 13, lineHeight: 1.8, color: '#d6c8e8', margin: 0 }}>
            Barlow Condensed and Inter, used under the SIL Open Font License via Fontsource.
          </p>
        </div>
        <div>
          <div className="section-title">Special thanks</div>
          <p style={{ fontSize: 13, lineHeight: 1.8, color: '#d6c8e8', margin: 0 }}>
            To every player who checks the exit twice.
          </p>
        </div>
      </div>
    </div>
  );
}
