import { useEffect } from 'react';
import { getLevel } from '../game/levels';
import { useGame } from '../store/gameStore';

export function DialogOverlay() {
  const dialogue = useGame((s) => s.dialogue);
  const levelId = useGame((s) => s.levelId);
  const advance = useGame((s) => s.advanceDialog);
  const ask = useGame((s) => s.askQuestion);
  const close = useGame((s) => s.closeDialog);
  const level = getLevel(levelId);
  const def = dialogue ? level.dialogues.find((d) => d.id === dialogue.id) : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!dialogue) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialogue, advance, close]);

  if (!dialogue || !def) return null;
  const line = dialogue.index >= 0 ? dialogue.lines[dialogue.index] : null;

  return (
    <div className="overlay" style={{ zIndex: 26, justifyContent: 'flex-end', background: 'rgba(4,2,9,.55)' }}>
      <div
        style={{
          width: 'min(900px, 94vw)',
          margin: '0 auto',
          background: 'linear-gradient(180deg, rgba(8,4,16,.2), rgba(8,4,16,.92))',
          borderTop: '1px solid rgba(180,74,255,.5)',
          padding: '18px 22px 20px',
        }}
      >
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div
            style={{
              width: 58,
              height: 58,
              flexShrink: 0,
              border: '1px solid rgba(180,74,255,.5)',
              background: 'radial-gradient(circle at 40% 30%, rgba(180,74,255,.5), rgba(20,10,30,.9))',
              display: 'grid',
              placeItems: 'center',
              fontFamily: 'var(--display)',
              fontSize: 22,
              letterSpacing: '.06em',
              color: '#f0e2ff',
            }}
          >
            {def.speaker
              .split(' ')
              .filter((w) => /^[A-Za-z]/.test(w))
              .slice(0, 2)
              .map((w) => w[0])
              .join('')}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
              <div className="eyebrow" style={{ color: 'var(--pink)', letterSpacing: '.2em' }}>
                {def.speaker}
              </div>
              <button className="btn small ghost" onClick={close}>
                Leave
              </button>
            </div>

            {line && (
              <>
                <p style={{ fontSize: 'clamp(14px,1.6vw,17px)', lineHeight: 1.65, color: '#f0e8fb', margin: '10px 0 16px' }}>
                  “{line.text}”
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <span className="hint-text">ENTER / TAP TO CONTINUE</span>
                  <button className="btn small primary" onClick={advance}>
                    {dialogue.index + 1 < dialogue.lines.length ? 'Continue' : dialogue.returnToQuestions ? 'Back to questions' : 'Next'}
                  </button>
                </div>
              </>
            )}

            {!line && dialogue.questions && (
              <>
                <p className="hint-text" style={{ margin: '10px 0 12px' }}>
                  Ask about what matters. Everything you learn is written into the journal.
                </p>
                <div className="options">
                  {(def.questions ?? []).map((q, i) => (
                    <button key={q.label} className="option" onClick={() => ask(i)}>
                      <span className="letter">{String.fromCharCode(65 + i)}</span>
                      <span style={{ flex: 1 }}>
                        <b>{q.label}</b>
                      </span>
                    </button>
                  ))}
                  <button className="btn small ghost" style={{ justifySelf: 'start' }} onClick={close}>
                    End conversation
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
