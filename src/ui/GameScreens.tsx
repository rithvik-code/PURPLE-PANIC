import { useEffect, useState } from 'react';
import { getLevel } from '../game/levels';
import { useGame } from '../store/gameStore';
import { CoopView, GameCanvas } from '../scene/GameCanvas';
import { HUD } from './HUD';
import { MobileControls } from './MobileControls';
import { PuzzleOverlay } from './Puzzles';
import { DialogOverlay } from './Dialog';
import { InspectOverlay } from './Inspect';
import {
  AchievementsPanel,
  HelpPanel,
  InventoryPanel,
  JournalPanel,
  PausePanel,
  PhonePanel,
  SettingsPanel,
} from './Panels';
import { ITEMS } from '../game/content';
import { LEVEL_GRADIENT, LEVEL_ART } from './MenuScreens';
import { audio } from '../game/audio';

export function GameScreen() {
  const panel = useGame((s) => s.panel);
  const isMobile = useGame((s) => s.isMobile);
  const panicEvent = useGame((s) => s.panicEvent);
  const levelId = useGame((s) => s.levelId);
  const [intro, setIntro] = useState(true);
  const [tipIndex, setTipIndex] = useState(0);
  const level = getLevel(levelId);

  useEffect(() => {
    setIntro(true);
    setTipIndex(Math.floor(Math.random() * level.tips.length));
    const t = window.setTimeout(() => setIntro(false), 2600);
    return () => window.clearTimeout(t);
  }, [levelId]);

  return (
    <div className="game" style={isMobile ? { touchAction: 'none' } : undefined}>
      <GameCanvas />
      <CoopView />
      <HUD />
      <MobileControls />
      {panel === 'inventory' && <InventoryPanel />}
      {panel === 'phone' && <PhonePanel />}
      {panel === 'journal' && <JournalPanel />}
      {panel === 'settings' && <SettingsPanel />}
      {panel === 'pause' && <PausePanel />}
      {panel === 'help' && <HelpPanel />}
      {panel === 'achievements' && <AchievementsPanel />}
      <PuzzleOverlay />
      <DialogOverlay />
      <InspectOverlay />
      <PanicEventOverlay />
      {intro && (
        <div className="level-intro">
          <div className="inner">
            <div className="num">FLOOR {String(level.id).padStart(2, '0')}</div>
            <div className="name">{level.name}</div>
            <div className="sub">{level.tagline}</div>
            <div className="tip">
              <strong style={{ color: 'var(--violet)' }}>TIP · </strong>
              {level.tips[tipIndex] ?? level.tips[0]}
            </div>
            <div className="boot-spinner" />
          </div>
        </div>
      )}
      {panicEvent && (
        <div className="glitch-overlay" style={{ zIndex: 24, pointerEvents: 'none' }} />
      )}
    </div>
  );
}

export function PanicEventOverlay() {
  const event = useGame((s) => s.panicEvent);
  const dismiss = useGame((s) => s.dismissEvent);
  if (!event) return null;
  return (
    <div className="overlay" style={{ zIndex: 28, background: 'rgba(10,3,18,.82)' }}>
      <div style={{ margin: 'auto', width: 'min(640px,92vw)', textAlign: 'center' }}>
        <div className="eyebrow" style={{ color: 'var(--pink)', letterSpacing: '.34em' }}>
          PANIC EVENT
        </div>
        <h2
          className="display"
          style={{ fontSize: 'clamp(26px,5vw,46px)', margin: '12px 0 18px', color: '#fff' }}
        >
          {event.title.replace('PANIC EVENT — ', '')}
        </h2>
        <p style={{ fontSize: 'clamp(13px,1.7vw,16px)', lineHeight: 1.8, color: '#decfef' }}>{event.text}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 26 }}>
          <button
            className="btn primary"
            onClick={() => {
              audio.sfx('glitch');
              dismiss();
            }}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

export function ResultsScreen() {
  const results = useGame((s) => s.results);
  const levelId = useGame((s) => s.levelId);
  const ending = useGame((s) => s.ending);
  const progress = useGame((s) => s.progress);
  const beginLevel = useGame((s) => s.beginLevel);
  const setMode = useGame((s) => s.setMode);
  const restartLevel = useGame((s) => s.restartLevel);
  const daily = useGame((s) => s.daily);
  const level = getLevel(levelId);
  if (!results) return null;

  const endingTitle =
    ending === 'escape' ? 'ENDING · ESCAPE' : ending === 'truth' ? 'ENDING · THE TRUTH' : ending === 'restart' ? 'ENDING · THE EXPERIMENT' : null;
  const endingText =
    ending === 'escape'
      ? 'You leave through the eighth door and do not look back. The hotel reopens behind you. In the morning, a package arrives with no sender.'
      : ending === 'truth'
        ? 'You stay and read the file. Every page describes the choice you just made. The last page describes this sentence. You close the book and the building is quiet.'
        : 'You put the ticket back in the envelope, seal it, and set it on the table. The purple light dims. Somewhere, a child starts drawing eight doors.';

  return (
    <div className="screen" style={{ display: 'flex', alignItems: 'center' }}>
      <div className="result">
        <div className="tag">{daily ? 'Daily challenge complete' : `Floor ${String(levelId).padStart(2, '0')} complete`}</div>
        <h1>{endingTitle ?? level.completionTitle}</h1>
        <div className="stars-big">
          {[1, 2, 3].map((n) => (
            <span key={n} className={n <= results.stars ? '' : 'off'}>
              ★
            </span>
          ))}
        </div>
        <div className="result-grid">
          <div className="stat">
            <div className="k">Time</div>
            <div className="v">
              {String(Math.floor(results.time / 60)).padStart(2, '0')}:{String(results.time % 60).padStart(2, '0')}
            </div>
          </div>
          <div className="stat">
            <div className="k">Score</div>
            <div className="v">{results.score}</div>
          </div>
          <div className="stat">
            <div className="k">Hints</div>
            <div className="v">{results.hints}</div>
          </div>
          <div className="stat">
            <div className="k">Artifacts</div>
            <div className="v">{results.collectibles}/3</div>
          </div>
        </div>
        {!ending && (
          <div className="reward-line">
            <span>REWARD</span> {ITEMS[level.puzzles[level.puzzles.length - 1]?.rewardItem ?? '']?.name ?? 'Floor access'} ·{' '}
            {results.solved}/{results.total} puzzles solved
          </div>
        )}
        {ending && <div className="reward-line">{endingText}</div>}
        <div className="result-comment">
          <b>{ending ? 'PANIC' : 'PANIC · FINAL COMMENT'}</b>
          “{ending ? level.exitLine : level.completionText}”
        </div>
        <div className="result-actions">
          {levelId < 8 && (
            <button
              className="btn primary"
              onClick={() => {
                if (levelId < progress.unlocked || progress.unlocked >= levelId + 1) beginLevel(levelId + 1);
                else setMode('levelselect');
              }}
            >
              Next floor →
            </button>
          )}
          {levelId === 8 && (
            <>
              <button className="btn primary" onClick={() => beginLevel(1)}>
                New experiment
              </button>
              <button
                className="btn"
                onClick={() => {
                  useGame.getState().openExtra('ngplus');
                  setMode('menu');
                }}
              >
                New Game+ · keep one object
              </button>
            </>
          )}
          <button className="btn" onClick={() => restartLevel()}>
            Replay
          </button>
          <button className="btn ghost" onClick={() => setMode('levelselect')}>
            Floor select
          </button>
          <button className="btn ghost" onClick={() => setMode('menu')}>
            Main menu
          </button>
        </div>
        <p className="hint-text" style={{ marginTop: 16 }}>
          Saved automatically · {progress.achievements.length} achievements · {progress.endings.length}/3 endings seen
        </p>
      </div>
    </div>
  );
}

export const LEVEL_ART_MAP = LEVEL_ART;
export const LEVEL_GRADIENT_MAP = LEVEL_GRADIENT;
