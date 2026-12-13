import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/barlow-condensed/400.css';
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import './ui/ui.css';
import App from './App';
import { useGame } from './store/gameStore';

import { worldFor } from './scene/World';

if (import.meta.env.DEV) {
  (window as unknown as { __ppWorld?: (id: number) => unknown }).__ppWorld = (id: number) => worldFor(id);
  (window as unknown as { __pp: typeof useGame }).__pp = useGame;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
