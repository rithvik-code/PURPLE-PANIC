import { useEffect, useState } from 'react';
import { useGame } from '../store/gameStore';
import { audio } from '../game/audio';

type Scene = { kicker: string; title: string; text: string; art?: string; bg: string };

const SCENES: Scene[] = [
  {
    kicker: '03:14 · your door',
    title: 'A package with no sender',
    text: 'It is wrapped in purple paper and addressed to you in your own handwriting. The postmark is a city that was demolished in 1984.',
    bg: 'radial-gradient(circle at 60% 40%, #2a1548, #0a0612 70%)',
  },
  {
    kicker: 'contents',
    title: 'A bottle. A poster. A phone.',
    text: 'The bottle is warm and full of slow purple light. The poster promises a concert that never happened. The phone has one unread message: WELCOME, GUEST.',
    bg: 'linear-gradient(160deg,#2b1240,#0d0716 60%,#3a0f2a)',
  },
  {
    kicker: 'the ticket',
    title: 'The exit is lying',
    text: 'You scan the undated ticket. The phone camera finds a QR code that was not there a second ago. The room folds inward.',
    art: './art/hotel.webp',
    bg: 'linear-gradient(160deg,#211033,#090510)',
  },
  {
    kicker: 'awakening',
    title: 'The Impossible Hotel',
    text: 'A luxury lobby at 3:14 in the morning. No receptionist. Warm keys. An exit sign that is very confident for something that leads nowhere.',
    art: './art/hotel.webp',
    bg: 'linear-gradient(160deg,#2a1820,#0a0612)',
  },
  {
    kicker: 'the purple complex',
    title: 'Eight floors. One guest.',
    text: 'A voice comes from the ceiling, the phone and the walls at the same time. It says: "Your chances of survival are statistically disappointing."',
    art: './art/dimension.webp',
    bg: 'linear-gradient(160deg,#1c0d33,#07030d)',
  },
];

export function Cinematic() {
  const beginLevel = useGame((s) => s.beginLevel);
  const setMode = useGame((s) => s.setMode);
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) {
      audio.sfx('portal');
      setStarted(true);
    }
    const t = window.setTimeout(() => {
      if (index >= SCENES.length - 1) {
        beginLevel(1);
      } else {
        setIndex((i) => i + 1);
        audio.sfx('ui');
      }
    }, 7200);
    return () => window.clearTimeout(t);
  }, [index, beginLevel, started]);

  useEffect(() => {
    if (index === 2) audio.sfx('glitch');
    if (index === 4) audio.sfx('portal');
  }, [index]);

  const scene = SCENES[index];

  return (
    <div className="cinematic">
      {SCENES.map((s, i) => (
        <div key={i} className={`cinema-scene ${i === index ? 'on' : ''}`} style={{ background: s.bg }}>
          {s.art && <div className="art" style={{ backgroundImage: `url(${s.art})`, opacity: i === index ? 0.42 : 0 }} />}
          {i === index && (
            <div className="cinema-text">
              <div className="k">{s.kicker}</div>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </div>
          )}
        </div>
      ))}
      <div className="cinema-bar top" />
      <div className="cinema-bar bottom" />
      <button className="cinema-skip" onClick={() => beginLevel(1)}>
        Skip cinematic →
      </button>
      <div className="cinema-progress">
        {SCENES.map((_, i) => (
          <i key={i} className={i <= index ? 'on' : ''} />
        ))}
      </div>
      <button
        className="btn small primary cinema-next"
        onClick={() => {
          if (index >= SCENES.length - 1) beginLevel(1);
          else {
            setIndex((i) => i + 1);
            audio.sfx('ui');
          }
        }}
      >
        {index >= SCENES.length - 1 ? 'Enter the hotel' : 'Continue'}
      </button>
      <button
        className="btn small ghost"
        style={{ position: 'absolute', left: 26, top: 26, zIndex: 5 }}
        onClick={() => setMode('menu')}
      >
        Back
      </button>
    </div>
  );
}
