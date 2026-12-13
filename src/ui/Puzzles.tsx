import { useEffect, useMemo, useState } from 'react';
import { getLevel } from '../game/levels';
import type { PuzzleDef } from '../game/types';
import { useGame } from '../store/gameStore';
import { audio } from '../game/audio';

function PuzzleFrame({
  puzzle,
  children,
  footer,
  error,
  shake,
}: {
  puzzle: PuzzleDef;
  children: React.ReactNode;
  footer: React.ReactNode;
  error: string | null;
  shake: boolean;
}) {
  const closePuzzle = useGame((s) => s.closePuzzle);
  const hintsRevealed = useGame((s) => s.hintsRevealed);
  const revealHint = useGame((s) => s.revealHint);
  const level = getLevel(useGame((s) => s.levelId));
  const hints = hintsRevealed[puzzle.id] ?? 0;
  const [lit, setLit] = useState(!puzzle.blackout);
  useEffect(() => setLit(!puzzle.blackout), [puzzle.id, puzzle.blackout]);
  return (
    <div className="overlay" style={{ zIndex: 26 }}>
      <div className={`puzzle ${shake ? 'shake' : ''}`}>
        <div className="puzzle-head">
          <div>
            <div className="eyebrow" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--violet)' }}>FLOOR {String(level.id).padStart(2, '0')}</span>
              <span>·</span>
              <span>{level.name}</span>
            </div>
            <h2>{puzzle.title}</h2>
            <p className="sub">{puzzle.subtitle}</p>
          </div>
          <button className="puzzle-close" onClick={closePuzzle} aria-label="Close puzzle">
            ✕
          </button>
        </div>
        {puzzle.type !== 'wheel' && <p className="puzzle-prompt">{puzzle.prompt}</p>}
        {puzzle.blackout && !lit ? (
          <div className="blackout-cover">
            <p>The lights are out. The writing is invisible. Listen.</p>
            <button
              className="btn primary"
              onClick={() => {
                setLit(true);
                audio.sfx('whisper');
                [440, 523, 392, 659].forEach((f, i) => window.setTimeout(() => audio.tone(f, 0.5, 'sine'), i * 620));
              }}
            >
              Listen to the room
            </button>
          </div>
        ) : (
          <div className="puzzle-body">{children}</div>
        )}
        {error && <div style={{ color: '#ff8ab8', fontSize: 12, letterSpacing: '.08em', marginTop: 10 }}>{error}</div>}
        {hints > 0 && (
          <div className="hint-drawer">
            <div className="h">Hints revealed · {hints}/3</div>
            {puzzle.hints.slice(0, hints).map((h, i) => (
              <p key={i}>{h}</p>
            ))}
          </div>
        )}
        <div className="puzzle-foot">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {footer}
          </div>
          <button className="btn small ghost" onClick={() => revealHint(puzzle.id)} disabled={hints >= 3}>
            {hints >= 3 ? 'All hints revealed' : `Hint (${hints}/3)`}
          </button>
        </div>
      </div>
    </div>
  );
}

function usePuzzleSubmit(puzzle: PuzzleDef) {
  const submit = useGame((s) => s.submitPuzzle);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const attempt = (answer: unknown) => {
    const ok = submit(puzzle.id, answer);
    if (!ok) {
      setError(puzzle.failText ?? 'Incorrect. PANIC has noted your confidence.');
      setShake(true);
      window.setTimeout(() => setShake(false), 420);
    } else {
      setError(null);
    }
    return ok;
  };
  return { error, shake, attempt };
}

function KeypadPuzzle({ puzzle }: { puzzle: PuzzleDef }) {
  const [value, setValue] = useState('');
  const { error, shake, attempt } = usePuzzleSubmit(puzzle);
  const maxLen = Math.max(4, puzzle.code?.length ?? 4);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) setValue((v) => (v.length < maxLen ? v + e.key : v));
      else if (e.key === 'Backspace') setValue((v) => v.slice(0, -1));
      else if (e.key === 'Enter') attempt(value);
      else if (e.key === 'Escape') useGame.getState().closePuzzle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [value, attempt, maxLen]);

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', '⌫'];
  return (
    <PuzzleFrame
      puzzle={puzzle}
      error={error}
      shake={shake}
      footer={
        <>
          <button className="btn small primary" onClick={() => attempt(value)} disabled={value.length === 0}>
            Confirm code
          </button>
          <button className="btn small ghost" onClick={() => setValue('')}>
            Clear
          </button>
        </>
      }
    >
      <div className="keypad-display">{value.padEnd(maxLen, '·')}</div>
      <div className="keypad-grid">
        {digits.map((d) => (
          <button
            key={d}
            className="keypad-key"
            onClick={() => {
              audio.sfx('type');
              if (d === 'CLR') setValue('');
              else if (d === '⌫') setValue((v) => v.slice(0, -1));
              else setValue((v) => (v.length < maxLen ? v + d : v));
            }}
          >
            {d}
          </button>
        ))}
      </div>
    </PuzzleFrame>
  );
}

function ChoicePuzzle({ puzzle }: { puzzle: PuzzleDef }) {
  const [choice, setChoice] = useState<string | null>(null);
  const { error, shake, attempt } = usePuzzleSubmit(puzzle);
  return (
    <PuzzleFrame
      puzzle={puzzle}
      error={error}
      shake={shake}
      footer={
        <button className="btn small primary" onClick={() => choice && attempt(choice)} disabled={!choice}>
          {puzzle.allowAny ? 'Choose this ending' : 'Confirm choice'}
        </button>
      }
    >
      <div className="options">
        {(puzzle.options ?? []).map((o, i) => (
          <button
            key={o.id}
            className={`option ${choice === o.id ? 'sel' : ''}`}
            onClick={() => {
              audio.sfx('ui');
              setChoice(o.id);
            }}
          >
            <span className="letter">{String.fromCharCode(65 + i)}</span>
            <span style={{ flex: 1 }}>
              <b>{o.label}</b>
              {o.desc && <span>{o.desc}</span>}
            </span>
          </button>
        ))}
      </div>
    </PuzzleFrame>
  );
}

function SequencePuzzle({ puzzle }: { puzzle: PuzzleDef }) {
  const [seq, setSeq] = useState<number[]>([]);
  const { error, shake, attempt } = usePuzzleSubmit(puzzle);
  const options = puzzle.options ?? [];
  const play = (idx: number) => {
    audio.tone(options[idx]?.tone ?? 300 + idx * 70, 0.45, 'triangle');
    setSeq((s) => [...s, idx]);
  };
  return (
    <PuzzleFrame
      puzzle={puzzle}
      error={error}
      shake={shake}
      footer={
        <>
          <button className="btn small primary" onClick={() => attempt(seq)} disabled={seq.length !== (puzzle.solution?.length ?? 0)}>
            Play sequence
          </button>
          <button className="btn small ghost" onClick={() => setSeq([])}>
            Reset
          </button>
          <button
            className="btn small ghost"
            onClick={() => {
              (puzzle.solution as number[]).forEach((idx, i) =>
                window.setTimeout(() => audio.tone(puzzle.options?.[idx]?.tone ?? 300, 0.42, 'triangle'), i * 480),
              );
            }}
          >
            Play house music
          </button>
        </>
      }
    >
      <div className="seq-progress">
        {seq.map((idx, i) => (
          <span key={i} className="seq-chip">
            {i + 1}. {options[idx]?.label}
          </span>
        ))}
        {seq.length === 0 && <span className="hint-text">Press the pads in the correct order. The right note sounds cleaner.</span>}
      </div>
      <div className="sequence-pads">
        {options.map((o, i) => (
          <button key={o.id} className="seq-pad" onClick={() => play(i)}>
            {o.label}
          </button>
        ))}
      </div>
    </PuzzleFrame>
  );
}

function GridPuzzle({ puzzle }: { puzzle: PuzzleDef }) {
  const w = puzzle.gridW ?? 3;
  const h = puzzle.gridH ?? 3;
  const [cells, setCells] = useState<boolean[]>(() => Array.from({ length: w * h }, () => false));
  const { error, shake, attempt } = usePuzzleSubmit(puzzle);
  return (
    <PuzzleFrame
      puzzle={puzzle}
      error={error}
      shake={shake}
      footer={
        <>
          <button className="btn small primary" onClick={() => attempt(cells)}>
            Confirm pattern
          </button>
          <button className="btn small ghost" onClick={() => setCells(Array.from({ length: w * h }, () => false))}>
            Clear
          </button>
        </>
      }
    >
      <div className="grid-puzzle" style={{ gridTemplateColumns: `repeat(${w}, 1fr)` }}>
        {cells.map((on, i) => (
          <button
            key={i}
            className={`grid-cell ${on ? 'on' : ''}`}
            onClick={() => {
              audio.sfx('type');
              setCells((c) => c.map((v, j) => (j === i ? !v : v)));
            }}
            aria-label={`Cell ${i + 1}`}
          />
        ))}
      </div>
    </PuzzleFrame>
  );
}

function SlidersPuzzle({ puzzle }: { puzzle: PuzzleDef }) {
  const channels = puzzle.channels ?? [];
  const [values, setValues] = useState<number[]>(() => channels.map(() => 50));
  const { error, shake, attempt } = usePuzzleSubmit(puzzle);
  return (
    <PuzzleFrame
      puzzle={puzzle}
      error={error}
      shake={shake}
      footer={
        <button className="btn small primary" onClick={() => attempt(values)}>
          Apply settings
        </button>
      }
    >
      <div className="sliders">
        {channels.map((c, i) => (
          <div key={c.label} className="slider-ch">
            <label>{c.label}</label>
            <output style={{ color: c.color }}>{values[i]}</output>
            <input
              type="range"
              min={0}
              max={100}
              value={values[i]}
              onChange={(e) => {
                const v = Number(e.target.value);
                setValues((arr) => arr.map((x, j) => (j === i ? v : x)));
              }}
              style={{ accentColor: c.color }}
            />
          </div>
        ))}
      </div>
      <p className="hint-text" style={{ textAlign: 'center' }}>
        Move the sliders. The values are written somewhere in this floor.
      </p>
    </PuzzleFrame>
  );
}

function WheelPuzzle({ puzzle }: { puzzle: PuzzleDef }) {
  const options = puzzle.options ?? [];
  const [order, setOrder] = useState<string[]>([]);
  const { error, shake, attempt } = usePuzzleSubmit(puzzle);
  const radius = 41;
  const positions = useMemo(
    () =>
      options.map((_, i) => {
        const a = (i / options.length) * Math.PI * 2 - Math.PI / 2;
        return { left: `${50 + Math.cos(a) * radius}%`, top: `${50 + Math.sin(a) * radius}%` };
      }),
    [options.length],
  );
  return (
    <PuzzleFrame
      puzzle={puzzle}
      error={error}
      shake={shake}
      footer={
        <>
          <button className="btn small primary" onClick={() => attempt(order)} disabled={order.length !== options.length}>
            Activate the wheel
          </button>
          <button className="btn small ghost" onClick={() => setOrder([])}>
            Clear order
          </button>
        </>
      }
    >
      <div className="wheel-stage">
        <div className="wheel-ring" />
        <div className="wheel-ring" style={{ inset: '27%' }} />
        <div className="wheel-center">
          EIGHT
          <br />
          FLOORS
        </div>
        {options.map((o, i) => {
          const idx = order.indexOf(o.id);
          return (
            <button
              key={o.id}
              className={`wheel-slot ${idx >= 0 ? 'placed' : ''}`}
              style={{ left: positions[i].left, top: positions[i].top, borderColor: idx >= 0 ? o.color : undefined }}
              onClick={() => {
                audio.tone(220 + i * 55, 0.3, 'sine');
                setOrder((cur) => (cur.includes(o.id) ? cur.filter((x) => x !== o.id) : [...cur, o.id]));
              }}
              title={o.desc}
            >
              {String(i + 1).padStart(2, '0')}
              {idx >= 0 && <span className="n">{idx + 1}</span>}
            </button>
          );
        })}
      </div>
      <div className="seq-order">
        {order.map((id, i) => (
          <span key={id + i} className="seq-chip">
            {i + 1}. {options.find((o) => o.id === id)?.label}
          </span>
        ))}
      </div>
      <p className="hint-text" style={{ textAlign: 'center', marginTop: 8 }}>
        Every symbol is a floor. Place them in the order you survived them, then activate the core.
      </p>
    </PuzzleFrame>
  );
}

export function PuzzleOverlay() {
  const activeId = useGame((s) => s.activePuzzleId);
  const levelId = useGame((s) => s.levelId);
  if (!activeId) return null;
  const puzzle = getLevel(levelId).puzzles.find((p) => p.id === activeId);
  if (!puzzle) return null;
  const inner =
    puzzle.type === 'keypad' ? (
      <KeypadPuzzle puzzle={puzzle} />
    ) : puzzle.type === 'choice' ? (
      <ChoicePuzzle puzzle={puzzle} />
    ) : puzzle.type === 'sequence' ? (
      <SequencePuzzle puzzle={puzzle} />
    ) : puzzle.type === 'grid' ? (
      <GridPuzzle puzzle={puzzle} />
    ) : puzzle.type === 'sliders' ? (
      <SlidersPuzzle puzzle={puzzle} />
    ) : (
      <WheelPuzzle puzzle={puzzle} />
    );
  return <div key={puzzle.id}>{inner}</div>;
}
