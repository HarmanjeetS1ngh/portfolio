import { useEffect } from 'react';
import researcher from '../assets/word-cursors/researcher.png';
import engineer from '../assets/word-cursors/engineer.png';
import design from '../assets/word-cursors/design.png';
import harmanjeet from '../assets/word-cursors/harmanjeet.png';

const ICONS = { researcher, engineer, design, 'Harmanjeet Singh': harmanjeet };

/*
 * The real cursor cannot animate, and swapping it for a drawn one mid-animation jumps.
 * So the page draws the arrow across the whole paragraph (plus a margin), and words only
 * morph that one layer. The swap with the real cursor happens well away from the words.
 */
const CSS = `
[data-word-zone] { position: relative; isolation: isolate; }
[data-word-zone]::before { content: ""; position: absolute; inset: -40px; z-index: -1; }
[data-word-zone][data-wc], [data-word-zone][data-wc] * { cursor: none !important; }
.wc { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none; visibility: hidden; will-change: transform; }
.wc[data-show] { visibility: visible; }
.wc img { position: absolute; max-width: none; will-change: transform, opacity;
  transition: opacity .28s ease, transform .36s cubic-bezier(.2,.8,.2,1); }
.wc .wc-icon { left: -22px; top: -22px; width: 44px; height: 44px; opacity: 0; transform: scale(.5); }
.wc .wc-icon[data-on] { opacity: 1; transform: none; }
.wc[data-on] .wc-arrow { opacity: 0; transform: scale(.5); }
.wc:not([data-show]) img { transition: none; }
@media (prefers-reduced-motion: reduce) { .wc img { transition: none; } }
`;

function start() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const style = document.head.appendChild(document.createElement('style'));
  style.textContent = CSS;
  const layer = document.createElement('div');
  layer.className = 'wc';
  layer.setAttribute('aria-hidden', 'true');
  const add = (className, src) => {
    const img = layer.appendChild(document.createElement('img'));
    img.className = className;
    img.alt = '';
    if (src) { img.src = src; img.decode().catch(() => {}); }
    return img;
  };
  const arrow = add('wc-arrow');
  const icons = Object.entries(ICONS).map(([key, src]) => [key, add('wc-icon', src)]);
  document.body.appendChild(layer);

  let zone = null, word = null, off, scrolledAt = -Infinity;

  const show = (next) => {
    word = next;
    layer.toggleAttribute('data-on', !!next);
    for (const [key, img] of icons) img.toggleAttribute('data-on', key === next);
  };
  const cancelOff = () => { clearTimeout(off); off = undefined; };
  const hide = () => {
    cancelOff();
    zone?.removeAttribute('data-wc');
    zone = null;
    layer.removeAttribute('data-show');
    show(null);
  };
  // Copy the theme's own arrow and hotspot, so the hand-over is identical.
  const enter = (next) => {
    const value = getComputedStyle(next).getPropertyValue('--arrow');
    const match = value.match(/url\((["']?)(.*?)\1\)\s+(\d+)\s+(\d+)/);
    if (!match) return hide();
    zone = next;
    const reveal = () => {
      if (zone !== next) return;
      next.setAttribute('data-wc', '');
      layer.setAttribute('data-show', '');
    };
    if (arrow.getAttribute('src') !== match[2]) arrow.src = match[2];
    arrow.style.left = -match[3] + 'px';
    arrow.style.top = -match[4] + 'px';
    arrow.style.transformOrigin = `${match[3]}px ${match[4]}px`;
    arrow.decode().then(reveal, () => {});
  };

  const update = (target) => {
    const next = target?.closest?.('[data-word-zone]') || null;
    if (!next) return zone && hide();
    if (next !== zone) enter(next);
    const key = target.closest('[data-word]')?.dataset.word || null;
    if (key) { cancelOff(); if (key !== word) show(key); }
    // A short grace period stops flicker when the pointer grazes a word's edge.
    else if (word && !off) off = setTimeout(() => { off = undefined; show(null); }, 80);
  };

  const move = (e) => {
    if (e.pointerType !== 'mouse') return hide();
    if (performance.now() - scrolledAt < 150) return; // keep the real cursor mid-scroll
    layer.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    update(e.target);
  };
  // Scrolling moves words away from a still pointer. Give the real cursor back at once:
  // browsers may not repaint a hidden cursor until the mouse moves.
  const scroll = () => {
    scrolledAt = performance.now();
    if (zone) hide();
  };

  const root = document.documentElement;
  document.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('scroll', scroll, { passive: true, capture: true });
  root.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  return () => {
    hide();
    document.removeEventListener('pointermove', move);
    window.removeEventListener('scroll', scroll, { capture: true });
    root.removeEventListener('pointerleave', hide);
    window.removeEventListener('blur', hide);
    layer.remove();
    style.remove();
  };
}

// The name and the tagline share one cursor.
let users = 0, stop;

export default function CursorWords({ text }) {
  useEffect(() => {
    if (!users++) stop = start();
    return () => { if (!--users) stop(); };
  }, []);

  return text.split(/\b(Harmanjeet Singh|researcher|engineer|design)\b/).map((part, i) => ICONS[part]
    ? <span key={i} data-word={part}>{part}</span>
    : part);
}
