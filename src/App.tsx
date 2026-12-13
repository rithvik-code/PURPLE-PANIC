import { Component, type ReactNode, useEffect } from 'react';
import { useGame } from './store/gameStore';
import { MainMenu, LevelSelect, AchievementsScreen, CreditsScreen } from './ui/MenuScreens';
import { Cinematic } from './ui/Cinematic';
import { GameScreen, ResultsScreen } from './ui/GameScreens';
import { SettingsPanel } from './ui/Panels';
import { Extras, RemoteController } from './ui/Extras';
import { input } from './game/input';
import { useInteraction } from './store/interaction';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error('PURPLE PANIC runtime error:', error);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="boot">
          <div className="boot-inner">
            <div className="boot-logo">PANIC</div>
            <div className="boot-sub">The building hit an error</div>
            <div className="boot-line" />
            <p>{this.state.error.message}</p>
            <button
              className="btn primary"
              style={{ marginTop: 20 }}
              onClick={() => {
                this.setState({ error: null });
                useGame.setState({ mode: 'menu', panel: null });
              }}
            >
              Return to the menu
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Boot() {
  return (
    <div className="boot">
      <div className="boot-inner">
        <div className="boot-logo">
          PURPLE
          <br />
          PANIC
        </div>
        <div className="boot-sub">The exit is lying</div>
        <div className="boot-line" />
        <p>Waking the building. Please remain calm. Or do not. It makes no difference to PANIC.</p>
        <div className="boot-spinner" />
      </div>
    </div>
  );
}

export default function App() {
  const hydrated = useGame((s) => s.hydrated);
  const mode = useGame((s) => s.mode);
  const panel = useGame((s) => s.panel);
  const init = useGame((s) => s.init);
  const activateAudio = useGame((s) => s.activateAudio);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    const detect = () => {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const mobile = (coarse && window.innerWidth < 1200) || window.innerWidth < 820;
      if (useGame.getState().isMobile !== mobile) useGame.setState({ isMobile: mobile });
    };
    detect();
    window.addEventListener('resize', detect);
    window.addEventListener('orientationchange', detect);
    return () => {
      window.removeEventListener('resize', detect);
      window.removeEventListener('orientationchange', detect);
    };
  }, []);

  useEffect(() => {
    const activate = () => {
      if (!useGame.getState().audioReady) void useGame.getState().activateAudio();
    };
    window.addEventListener('pointerdown', activate);
    window.addEventListener('keydown', activate);
    return () => {
      window.removeEventListener('pointerdown', activate);
      window.removeEventListener('keydown', activate);
    };
  }, [activateAudio]);

  const remoteCode = new URLSearchParams(window.location.search).get('remote');

  useEffect(() => {
    if (remoteCode) return;
    const code = sessionStorage.getItem('pp-remote-code');
    if (!code) return;
    const ch = new BroadcastChannel('pp-remote-' + code);
    const announce = window.setInterval(() => {
      const st = useGame.getState();
      ch.postMessage({ type: 'state', payload: `FLOOR ${st.levelId} · ${Object.keys(st.solved).length} solved` });
    }, 1500);
    ch.onmessage = (e) => {
      const st = useGame.getState();
      if (st.mode !== 'playing') return;
      const d = e.data as { type: string; payload?: unknown };
      if (d.type === 'move') {
        const { key, on } = d.payload as { key: string; on: boolean };
        if (key === 'forward') input.forward = on ? 1 : 0;
        if (key === 'back') input.forward = on ? -1 : 0;
        if (key === 'left') input.right = on ? -1 : 0;
        if (key === 'right') input.right = on ? 1 : 0;
      }
      if (d.type === 'action') {
        const a = String(d.payload);
        if (a === 'interact') {
          const t = useInteraction.getState().target;
          if (t) st.interact(t);
          else st.notify('Nothing in reach');
        }
        if (a === 'purple') st.togglePurple();
        if (a === 'journal') st.openPanel('journal');
        if (a === 'map') { st.openPanel('phone'); st.setPhoneTab('map'); }
      }
    };
    return () => {
      window.clearInterval(announce);
      ch.close();
    };
  }, [remoteCode]);

  if (!hydrated) return <Boot />;

  if (remoteCode) {
    return <RemoteController code={remoteCode} />;
  }

  const playing = mode === 'playing' || mode === 'results';

  return (
    <div className="app">
      <ErrorBoundary>
        {mode === 'menu' && <MainMenu />}
        {mode === 'levelselect' && <LevelSelect />}
        {mode === 'achievements' && <AchievementsScreen />}
        {mode === 'credits' && <CreditsScreen />}
        {mode === 'cinematic' && <Cinematic />}
        {mode === 'playing' && <GameScreen />}
        {mode === 'results' && <ResultsScreen />}
        {!playing && panel === 'settings' && <SettingsPanel />}
        <Extras />
      </ErrorBoundary>
    </div>
  );
}
