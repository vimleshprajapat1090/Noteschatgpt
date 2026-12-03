import React from 'react';
import { createRoot } from 'react-dom/client';
import Home from './Home';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><Home /></React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => undefined));
}
