import { useEffect, useRef } from 'react';
import { watchCurl } from './sheet/curl.js';

// Project the two horizontal edges using the same circular falloff as the
// work covers. Keep text, video, photos and the rim in the live DOM.
function edgeWeight(y, viewportHeight) {
  const t = Math.min(1, Math.abs(y) * 2 / viewportHeight);
  return 1 - Math.sqrt(1 - t * t);
}

export function cardProjection(amount, x, y, viewportHeight, rect, width, height) {
  const top = amount * edgeWeight(y - rect.height / 2, viewportHeight);
  const bottom = amount * edgeWeight(y + rect.height / 2, viewportHeight);
  // With a centred transform origin, w at each edge is 1 - edge weight.
  // Compensate in Y so the top and bottom stay at their original heights.
  const w = 1 - (top + bottom) / 2;
  const slope = (top - bottom) / height;
  const offset = x * width / rect.width;
  return `matrix3d(1,0,0,0,${-offset * slope},${w},0,${slope},0,0,1,0,${offset * (1-w)},${slope * height * height / 4},0,${w})`;
}

export default function InterestCurl({ enabled, children }) {
  const anchor = useRef(null);
  const surface = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    // Read the unbent parent. Measuring the projected surface would feed the
    // previous frame's distortion back into the next frame during hover.
    const target = surface.current;
    let width, height;
    const measure = () => {
      width = target.offsetWidth;
      height = target.offsetHeight;
    };
    const sizes = new ResizeObserver(measure);
    measure();
    sizes.observe(target);
    const stop = watchCurl(anchor.current, (amount, x, y, vh, rect) => {
      if (!amount || !vh || !rect.width || !rect.height) {
        if (target.style.transform) target.style.removeProperty('transform');
        return;
      }
      if (width && height) {
        target.style.transform = cardProjection(amount, x, y, vh, rect, width, height);
      }
    });
    return () => {
      sizes.disconnect();
      stop();
      target.style.removeProperty('transform');
    };
  }, [enabled]);

  return (
    <div ref={anchor} className="absolute inset-0">
      <div ref={surface} className="interest-surface absolute inset-0">{children}</div>
    </div>
  );
}
