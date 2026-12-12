import { useEffect, useState } from 'react';
import { getLevel } from '../game/levels';
import { useGame } from '../store/gameStore';
import { useInteraction } from '../store/interaction';
import { ITEMS } from '../game/content';
import { Icon, ItemIcon } from './Icons';

function formatTime(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function HUD() {
  const levelId = useGame((s) => s.levelId);
  const solved = useGame((s) => s.solved);
  const inventory = useGame((s) => s.inventory);
  const subtitle = useGame((s) => s.subtitle);
  const toast = useGame((s) => s.toast);
  const purple = useGame((s) => s.purple);
  const energy = useGame((s) => s.energy);
  const isMobile = useGame((s) => s.isMobile);
  const startedAt = useGame((s) => s.startedAt);
  const openPanel = useGame((s) => s.openPanel);
  const openInspect = useGame((s) => s.openInspect);
  const target = useInteraction((s) => s.target);
  const locked = useInteraction((s) => s.locked);
  const [now, setNow] = useState(Date.now());
  const level = getLevel(levelId);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const done = level.puzzles.filter((p) => solved[p.id]).length;
  const current = level.puzzles.find((p) => !solved[p.id]);
  const itemSlots = Array.from(new Set(['bottle', 'ticket', 'book', ...inventory])).slice(0, 4);

  return (
    <div className="hud">
      <div className="hud-objective">
        <div className="rule" />
        <div className="k">OBJECTIVE:</div>
        <div className="t">{done >= level.puzzles.length ? 'FIND THE TRUE EXIT' : current?.title ?? 'Explore the floor'}</div>
        <div className="s">
          {done >= level.puzzles.length ? 'THE EXIT IS LYING' : current?.subtitle ?? level.tagline}
        </div>
        <div className="objective-progress">
          {level.puzzles.map((p) => (
            <i key={p.id} className={solved[p.id] ? 'on' : ''} />
          ))}
        </div>
      </div>

      <div className="hud-levelname">
        <span>FLOOR {String(level.id).padStart(2, '0')}</span> · {level.name}
      </div>
      <div className="hud-timer">{formatTime(now - startedAt)} · {done}/{level.puzzles.length} SOLVED</div>

      <div className="hud-buttons">
        <button className="icon-btn" title="Inventory (TAB)" onClick={() => openPanel('inventory')}>
          <Icon name="bag" />
        </button>
        <button className="icon-btn" title="Smartphone (F)" onClick={() => openPanel('phone')}>
          <Icon name="phone" />
        </button>
        <button className="icon-btn" title="Journal (J)" onClick={() => openPanel('journal')}>
          <Icon name="book" />
        </button>
        <button className="icon-btn" title="Achievements" onClick={() => openPanel('achievements')}>
          <Icon name="trophy" />
        </button>
        <div className="spacer" />
        <button className="icon-btn" title="Pause (ESC)" onClick={() => openPanel('pause')}>
          <Icon name="pause" />
        </button>
      </div>

      <div className={`crosshair ${target ? 'target' : ''} ${purple ? 'purple' : ''}`} />

      {!isMobile && !locked && (
        <div style={{ position: 'absolute', left: '50%', top: '56%', transform: 'translateX(-50%)', fontFamily: 'var(--display)', fontSize: 11, letterSpacing: '0.24em', color: 'rgba(244,238,255,.45)', textTransform: 'uppercase' }}>
          Click to look around
        </div>
      )}

      {target && (
        <div className="prompt">
          <span className="keycap">{isMobile ? 'TAP' : 'E'}</span>
          <span>
            {target.label}
            {target.kind === 'artifact' ? <span className="sub"> · hidden artifact</span> : null}
            {target.kind === 'exit' ? <span className="sub"> · exit</span> : null}
          </span>
        </div>
      )}

      {subtitle && (
        <div className={`subtitles ${subtitle.tone ?? ''}`}>
          {subtitle.speaker === 'PANIC' ? (
            <span className="sp">[PANIC]: </span>
          ) : subtitle.speaker === 'YOU' ? (
            <span className="sp">[YOU]: </span>
          ) : (
            <span className="sp">[{subtitle.speaker}]: </span>
          )}
          {subtitle.text}
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}

      {!isMobile && (
        <>
          <div className="control-hints">
            <b>WASD</b> MOVE · <b>SHIFT</b> SPRINT · <b>E</b> INTERACT
            <br />
            <b>Q</b> PURPLE · <b>TAB</b> INVENTORY · <b>F</b> PHONE · <b>J</b> JOURNAL · <b>ESC</b> PAUSE
          </div>
          <div className="purple-meter">
            <div className="label">
              <span>Purple energy</span>
              <span>{Math.round(energy)}%</span>
            </div>
            <div className="track">
              <div className="fill" style={{ width: `${energy}%` }} />
            </div>
          </div>
        </>
      )}

      {isMobile && (
        <div className="purple-meter">
          <div className="label">
            <span>Purple</span>
            <span>{Math.round(energy)}%</span>
          </div>
          <div className="track">
            <div className="fill" style={{ width: `${energy}%` }} />
          </div>
        </div>
      )}

      <div className="item-bar">
        {itemSlots.map((id) => {
          const item = ITEMS[id];
          if (!item) return null;
          return (
            <button key={id} className="item-slot" title={`${item.name} — inspect`} onClick={() => openInspect(id)}>
              <ItemIcon type={item.icon} size={26} />
            </button>
          );
        })}
      </div>

      <div className="vignette" />
      {purple && <div className="purple-vision" />}
    </div>
  );
}
