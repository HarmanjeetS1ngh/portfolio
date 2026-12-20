import { printGloss } from './sheet/printGloss.js';
import { mountCover } from './sheet/touchCover.js';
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
    function sync() {
      const current = ++version;
      cleanup?.();
      stop?.();
      cleanup = stop = undefined;
      surface.style.removeProperty('transform');
      if (!enabled.matches) return;

      // Keep the DOM projection as a fallback while textures load or if WebGL is lost.
      const fold = mountCover(surface, cover.current, portrait);
      const unwatch = watchCurl(anchor, (amount, x, y, vh, rect) => {
        if (fold.render(amount, x, y, vh) || !amount || !vh) {
          if (surface.style.transform) surface.style.removeProperty('transform');
          return;
        }
        surface.style.transform = cardProjection(amount, x, y, vh, rect, rect.width, rect.height);
      });
      stop = () => { unwatch(); fold.dispose(); };
      if (portrait || !pointer.matches) return;
      loadRenderer().then(({ mountSheet }) => {
        if (current === version) cleanup = mountSheet(surface, cover.current, canvas.current, index);
      }).catch(error => console.warn('Using static project covers', error));
    }
    sync();
    pointer.addEventListener('change', sync);
    enabled.addEventListener('change', sync);
    return () => {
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
