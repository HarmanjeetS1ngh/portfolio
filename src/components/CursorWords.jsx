import { useEffect } from 'react';
import researcher from '../assets/word-cursors/researcher.png';
import engineer from '../assets/word-cursors/engineer.png';
import design from '../assets/word-cursors/design.png';
import harmanjeet from '../assets/word-cursors/harmanjeet.png';

/*
 * The system cursor itself is animated by swapping its image through pre-drawn frames.
 * Nothing follows the mouse from JavaScript, so it cannot lag behind or double up.
 */
const ICONS = { researcher, engineer, design, 'Harmanjeet Singh': harmanjeet };
const MS = 240, STEPS = 18;
const SIZE = 48, HOT = 22, SCALE = 2; // every frame shares one hotspot, so nothing shifts

const CSS = `
[data-word-zone] { position: relative; isolation: isolate; }
[data-word-zone]::before { content: ""; position: absolute; inset: -40px; z-index: -1; }
[data-word-zone][data-wc], [data-word-zone][data-wc] * { cursor: var(--wc) !important; }
`;

const load = (src) => { const img = new Image(); img.src = src; return img.decode().then(() => img); };
// Same overshoot as the old CSS transition: cubic-bezier(.34, 1.4, .64, 1).
const bounce = (x) => {
  const at = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (at(mid, .34, .64) < x) lo = mid; else hi = mid; }
  return at(lo, 1.4, 1);
};

function draw(arrow, hotX, hotY, icon, step) {
  const linear = step / STEPS, p = bounce(linear), fade = Math.min(1, linear * 1.4);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE * SCALE;
  const g = canvas.getContext('2d');
  g.scale(SCALE, SCALE);
  g.imageSmoothingQuality = 'high';
  g.translate(HOT, HOT);
  g.save();
  g.globalAlpha = 1 - fade;
  g.scale(1 - .5 * linear, 1 - .5 * linear);
  g.drawImage(arrow, -hotX, -hotY, arrow.naturalWidth || 32, arrow.naturalHeight || 32);
  g.restore();
  g.globalAlpha = fade;
  g.rotate((-25 * (1 - p) * Math.PI) / 180);
  const s = .35 + .65 * p;
  g.scale(s, s);
  g.drawImage(icon, -22, -22, 44, 44);
  return `image-set(url("${canvas.toDataURL()}") ${SCALE}x) ${HOT} ${HOT}, default`;
}

function start() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const style = document.head.appendChild(document.createElement('style'));
  style.textContent = CSS;
  // Applying each frame to a hidden element makes the browser load it before it is needed.
  const warm = document.body.appendChild(document.createElement('div'));
  warm.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden';

  const sets = new Map();
  const prepare = (zone) => {
    const match = getComputedStyle(zone).getPropertyValue('--arrow').match(/url\((["']?)(.*?)\1\)\s+(\d+)\s+(\d+)/);
    if (!match) return null;
    const [, , src, hotX, hotY] = match;
    if (!sets.has(src)) {
      const frames = {};
      sets.set(src, frames);
      load(src).then((arrow) => Object.entries(ICONS).forEach(([word, url]) => load(url).then((icon) => {
        frames[word] = Array.from({ length: STEPS + 1 }, (_, i) => draw(arrow, +hotX, +hotY, icon, i));
        for (const value of frames[word]) warm.appendChild(document.createElement('i')).style.cursor = value;
      }))).catch(() => sets.delete(src));
    }
    return sets.get(src);
  };

  let zone = null, frames = null, word = null, want = null, t = 0, last = 0, raf = 0;

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    zone?.removeAttribute('data-wc');
    zone = null; word = want = null; t = 0;
  };
  const tick = (now) => {
    const dt = Math.min(34, now - last) / (reduce ? 1 : MS);
    last = now;
    t = want ? Math.min(1, t + dt) : Math.max(0, t - dt);
    if (!t && !want) return stop(); // back to the untouched arrow
    zone.style.setProperty('--wc', frames[word][Math.round(t * STEPS)]);
    zone.setAttribute('data-wc', '');
    raf = t === 1 && want ? 0 : requestAnimationFrame(tick);
  };

  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    const over = e.target.closest?.('[data-word-zone]');
    if (!over) return stop();
    if (zone && zone !== over) stop();
    frames = prepare(over);
    const next = e.target.closest('[data-word]')?.dataset.word || null;
    if (next === want || (next && !frames?.[next])) return;
    zone = over;
    if (next && next !== word) { word = next; t = 0; }
    want = next;
    if (!raf && word) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };

  // Draw the frames ahead of the first hover.
  const early = setTimeout(() => document.querySelectorAll('[data-word-zone]').forEach(prepare), 1500);
  document.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('scroll', stop, { passive: true, capture: true });
  window.addEventListener('blur', stop);
  return () => {
    clearTimeout(early);
    stop();
    document.removeEventListener('pointermove', move);
    window.removeEventListener('scroll', stop, { capture: true });
    window.removeEventListener('blur', stop);
    warm.remove();
    style.remove();
  };
}

// The name and the tagline share one controller.
let users = 0, end;

export default function CursorWords({ text }) {
  useEffect(() => {
    if (!users++) end = start();
    return () => { if (!--users) end(); };
  }, []);

  return text.split(/\b(Harmanjeet Singh|researcher|engineer|design)\b/).map((part, i) => ICONS[part]
    ? <span key={i} data-word={part}>{part}</span>
    : part);
}
