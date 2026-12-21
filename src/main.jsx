import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import startSmoothScroll from './useSmoothScroll.js';
import startWarmCaseStudy from './warmCaseStudy.js';
import './index.css';

import { reserveLift } from './components/sheet/idle.js';

if (!location.hash || location.hash === '#/' || location.hash === '#') reserveLift();
startSmoothScroll();
startWarmCaseStudy();

// Fetch the other pages' code while the browser is idle, so the first click on Resume or Lab has no wait.
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
addEventListener('load', () => idle(() => {
  import('./components/Resume.jsx').catch(() => {});
  import('./components/Lab.jsx').catch(() => {});
}), { once: true });

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);