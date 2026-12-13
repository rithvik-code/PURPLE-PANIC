import { useRef, useState } from 'react';
import { useGame } from '../store/gameStore';
import { useInteraction } from '../store/interaction';
import { input } from '../game/input';
import { Icon } from './Icons';
import { audio } from '../game/audio';

export function MobileControls() {
  const isMobile = useGame((s) => s.isMobile);
  const purple = useGame((s) => s.purple);
  const togglePurple = useGame((s) => s.togglePurple);
  const toggleFlashlight = useGame((s) => s.toggleFlashlight);
  const openExtra = useGame((s) => s.openExtra);
  const key = (code: string) => window.dispatchEvent(new KeyboardEvent('keydown', { code }));
  const openPanel = useGame((s) => s.openPanel);
  const interact = useGame((s) => s.interact);
  const notify = useGame((s) => s.notify);
  const target = useInteraction((s) => s.target);
  const [stick, setStick] = useState({ x: 0, y: 0 });
  const stickRef = useRef<HTMLDivElement>(null);
  const lookRef = useRef<{ id: number | null; x: number; y: number }>({ id: null, x: 0, y: 0 });
  const [portrait, setPortrait] = useState(() => window.innerHeight > window.innerWidth);

  if (!isMobile) return null;

  window.onorientationchange = () => setPortrait(window.innerHeight > window.innerWidth);

  const moveStick = (clientX: number, clientY: number) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const max = rect.width / 2 - 22;
    const len = Math.hypot(dx, dy);
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    setStick({ x: dx, y: dy });
    input.right = dx / max;
    input.forward = -dy / max;
  };

  const releaseStick = () => {
    setStick({ x: 0, y: 0 });
    input.forward = 0;
    input.right = 0;
  };

  return (
    <div className={`mobile-ui ${portrait ? 'portrait' : ''}`}>
      <div
        className="look-zone"
        onPointerDown={(e) => {
          lookRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (lookRef.current.id !== e.pointerId) return;
          input.lookX += (e.clientX - lookRef.current.x) * 1.35;
          input.lookY += (e.clientY - lookRef.current.y) * 1.35;
          lookRef.current.x = e.clientX;
          lookRef.current.y = e.clientY;
        }}
        onPointerUp={(e) => {
          if (lookRef.current.id === e.pointerId) lookRef.current.id = null;
        }}
        onPointerCancel={() => {
          lookRef.current.id = null;
        }}
      />
      <div
        className="joystick"
        ref={stickRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          moveStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons || e.pointerType === 'touch') moveStick(e.clientX, e.clientY);
        }}
        onPointerUp={releaseStick}
        onPointerCancel={releaseStick}
        onPointerLeave={releaseStick}
      >
        <div className="stick" style={{ transform: `translate(${stick.x}px, ${stick.y}px)` }} />
      </div>

      <div className="mobile-actions">
        <button
          className="touch-btn"
          onClick={() => {
            audio.sfx('ui');
            openPanel('inventory');
          }}
        >
          <Icon name="bag" size={18} />
        </button>
        <button
          className="touch-btn"
          onClick={() => {
            audio.sfx('ui');
            openPanel('phone');
          }}
        >
          <Icon name="phone" size={18} />
        </button>
        <button
          className="touch-btn"
          onClick={() => {
            audio.sfx('ui');
            openPanel('pause');
          }}
        >
          <Icon name="pause" size={18} />
        </button>
        <button className="touch-btn wide" onClick={() => (target ? interact(target) : notify('Nothing in reach'))}>
          {target ? 'Interact' : 'Look around'}
        </button>
        <button
          className={`touch-btn purple ${purple ? 'on' : ''}`}
          onClick={() => togglePurple()}
          onPointerDown={() => {
            audio.sfx('energy');
          }}
        >
          Purple
        </button>
        <button
          className="touch-btn"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            input.sprint = true;
          }}
          onPointerUp={() => (input.sprint = false)}
          onPointerCancel={() => (input.sprint = false)}
        >
          Sprint
        </button>
        <button
          className="touch-btn"
          onClick={() => {
            audio.sfx('ui');
            openPanel('journal');
          }}
        >
          <Icon name="book" size={18} />
        </button>
        <button className="touch-btn" onClick={() => toggleFlashlight()} title="Flashlight">☼</button>
        <button className="touch-btn" onClick={() => key('KeyR')} title="Rewind ten seconds">↺</button>
        <button className="touch-btn" onClick={() => key('KeyP')} title="Photo mode">◉</button>
        <button className="touch-btn" onClick={() => openExtra('remote')} title="Second screen">⇄</button>
      </div>
    </div>
  );
}
