import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { boot, inClaude } from './platform/claude.js';
import './styles/app.css';

const root = createRoot(document.getElementById('root'));
boot(() => root.render(<App />));

// PWA: Service Worker nur im fertigen Build und nicht im Claude-Artefakt
if (import.meta.env?.PROD && !inClaude() && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
