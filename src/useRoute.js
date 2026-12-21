import { routeChanged } from './heroTransition.js';
import { currentMode } from './landingTheme.js';
import { useEffect, useLayoutEffect, useState } from 'react';

import { followLink, readRoute } from './navigation.js';
import { syncHead } from './seo.js';

// Never let the browser restore an old scroll position: every page opens at its top.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

/** Jump to the top instantly, including Lenis' own internal scroll target. */
const toTop = () => {
  window.__lenis?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
};

/** History router: returns the current path ('/', '/lab'). */
export default function useRoute() {
  const [route, setRoute] = useState(readRoute);
  useLayoutEffect(() => syncHead(route), [route]);

  useLayoutEffect(() => {
    if (route !== '/') return;
    const layer = document.getElementById('lab-return');
    if (!layer) return;
    const reveal = layer.animate([{opacity:1}, {opacity:0}], {duration:360, easing:'ease-out',fill:'forwards'});
    reveal.finished.then(() => layer.remove(), () => layer.remove());
  }, [route]);

  useEffect(() => {
    let jump;
    let curtain;
    let last = readRoute();
    const onChange = async () => {
      const next = readRoute();
      if (next === last) return;
      const previous = last;
      last = next;
      window.dispatchEvent(new Event('portfolio:routechange'));
      const interruptedEntry = curtain?.isConnected && curtain.id === 'lab-curtain';
      curtain?.remove();
      cancelAnimationFrame(jump);
      const fromResume = previous === '/resume';
      const returning = next === '/' && (previous === '/lab' || fromResume) && !interruptedEntry;
      const resume = next === '/resume' || (returning && fromResume);
      if ((next === '/lab' || next === '/resume' || returning) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const layer = document.createElement('div');
        curtain = layer;
        layer.id = returning ? 'lab-return' : 'lab-curtain';
        layer.style.cssText = 'position:fixed;inset:0;background:'+(resume ? ({light:'#fffefc',blueprint:'#f3f6ff'}[currentMode()] || '#1C1B19') : '#1c1b19')+';z-index:2147483647;pointer-events:none';
        document.body.append(layer);
        // Cover the scroll reset and lazy route mount. Reveal the destination after React commits.
        const preload = returning ? null : (next === '/resume' ? import('./components/Resume.jsx') : import('./components/Lab.jsx'));
        const fade = layer.animate([{opacity:0}, {opacity:1}], {duration:230, easing:'ease-in-out'});
        await Promise.allSettled([fade.finished, preload]);
        if (!layer.isConnected || next !== last) return;
        if (next !== '/resume') setTimeout(() => layer.remove(), 1500);
      }
      routeChanged(next, previous, () => {
        setRoute(next);
        toTop();
        jump = requestAnimationFrame(toTop);
        // Resume entry: once it has mounted, melt the curtain away so the paper is seen sliding up.
        if (next === '/resume' && curtain?.isConnected) {
          const layer = curtain;
          requestAnimationFrame(() => requestAnimationFrame(() => {
            const out = layer.animate([{opacity:1}, {opacity:0}], {duration:320, easing:'ease-out', fill:'forwards'});
            out.finished.then(() => layer.remove(), () => layer.remove());
          }));
        }
      });
    };
    document.addEventListener('click', followLink);
    for (const type of ['portfolio:navigate', 'popstate', 'hashchange']) window.addEventListener(type, onChange);
    return () => {
      cancelAnimationFrame(jump);
      curtain?.remove();
      document.removeEventListener('click', followLink);
      for (const type of ['portfolio:navigate', 'popstate', 'hashchange']) window.removeEventListener(type, onChange);
    };
  }, []);

  return route;
}