import { printGloss } from './sheet/printGloss.js';
import { cardProjection } from './InterestCurl.jsx';
import { watchCurl } from './sheet/curl.js';
import { useEffect, useRef } from 'react';

// One Vite preload and module promise for the entire row and portrait.
let renderer;
function loadRenderer() {
  return renderer ??= import('./sheet/renderer.js').catch(error => {
    renderer = undefined;
    throw error;
  });
}

export default function FluidHover({ index, children, portrait = false }) {
  const card = useRef(null);
  const cover = useRef(null);
  const canvas = useRef(null);
  useEffect(() => {
    const enabled = matchMedia('(prefers-reduced-motion: no-preference)');
    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    const surface = card.current;
    const anchor = surface.parentElement;
    const grain = new IntersectionObserver(([entry]) => {
      anchor.toggleAttribute('data-grain-asleep', !entry.isIntersecting);
    }, {rootMargin:'200px 0px'});
    grain.observe(anchor);
    let cleanup, stop, version = 0;
    let approaching = false;
    function sync() {
      if (!approaching) return;
      const current = ++version;
      cleanup?.();
      stop?.();
      cleanup = stop = undefined;
      surface.style.removeProperty('transform');
      if (!enabled.matches) return;

      // Keep the DOM projection as a fallback while textures load or if WebGL is lost.
      let fold;
      import('./sheet/touchCover.js').then(({ mountCover }) => {
        if (current === version) fold = mountCover(surface, cover.current, portrait);
      }).catch(() => { /* The DOM projection remains available. */ });
      const unwatch = watchCurl(anchor, (amount, x, y, vh, rect) => {
        if (fold?.render(amount, x, y, vh) || !amount || !vh) {
          if (surface.style.transform) surface.style.removeProperty('transform');
          return;
        }
        surface.style.transform = cardProjection(amount, x, y, vh, rect, rect.width, rect.height);
      });
      stop = () => { unwatch(); fold?.dispose(); };
      if (portrait || !pointer.matches) return;
      loadRenderer().then(({ mountSheet }) => {
        if (current === version) cleanup = mountSheet(surface, cover.current, canvas.current, index);
      }).catch(error => console.warn('Using static project covers', error));
    }
    const panel = anchor.closest('#landing-scroll');
    const approach = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      approaching = true;
      approach.disconnect();
      sync();
    }, { root: panel, rootMargin: '400px 0px' });
    // The ordinary images are visible immediately. Prepare WebGL on touch only
    // when there is a scroll to animate, including programmatic navigation.
    const watch = () => approach.observe(anchor);
    if (panel && !pointer.matches && !portrait) {
      panel.addEventListener('scroll', watch, { passive: true, once: true });
    } else watch();
    pointer.addEventListener('change', sync);
    enabled.addEventListener('change', sync);
    return () => {
      approach.disconnect();
      panel?.removeEventListener('scroll', watch);
      grain.disconnect();
      version++;
      enabled.removeEventListener('change', sync);
      pointer.removeEventListener('change', sync);
      cleanup?.();
      stop?.();
      surface.style.removeProperty('transform');
    };
  }, [index, portrait]);
  return (
    <div ref={card} className="sheet-card">
      <div ref={cover} className="absolute inset-0 overflow-hidden" style={{borderRadius: portrait ? 1 : 2}}>
        {children}
        {portrait && <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={printGloss} />}
      </div>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
