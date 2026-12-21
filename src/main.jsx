import { readRoute } from './navigation.js';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import startSmoothScroll from './useSmoothScroll.js';
import startWarmCaseStudy from './warmCaseStudy.js';
import './index.css';

import { reserveLift } from './components/sheet/idle.js';

if (readRoute() === '/') reserveLift();
startSmoothScroll();
startWarmCaseStudy();

// Keep speculative route downloads off touch devices.
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  addEventListener('load', () => idle(() => {
    import('./components/Resume.jsx').catch(() => {});
    import('./components/Lab.jsx').catch(() => {});
  }), { once: true });
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);