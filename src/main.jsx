import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { initAnalytics } from './lib/analytics.js';

initAnalytics();

// Offline support and "install as an app", on the public site only (not inside other frames).
if ('serviceWorker' in navigator && window.top === window && /github\.io$|^localhost$/.test(location.hostname)) {
  window.addEventListener('load', () => navigator.serviceWorker.register(new URL('../sw.js', location.href), { scope: '../' }).catch(() => {}));
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
