import { useEffect } from 'react';

// The icons are real system cursors: no drawn overlay, so nothing can lag, jump or vanish.
const files = import.meta.glob('../assets/word-cursors/*-{32,64}.png', { eager: true, query: '?url', import: 'default' });
const icon = (name, size) => files[`../assets/word-cursors/${name}-${size}.png`];
const WORDS = { researcher: 'researcher', engineer: 'engineer', design: 'design', 'Harmanjeet Singh': 'harmanjeet' };

const CSS = Object.entries(WORDS).map(([word, name]) => `
html:not(.word-scrolling) [data-word="${word}"] {
  cursor: url("${icon(name, 32)}") 16 16, default !important;
  cursor: image-set(url("${icon(name, 32)}") 1x, url("${icon(name, 64)}") 2x) 16 16, default !important;
}`).join('');

export default function CursorWords({ text }) {
  // While scrolling, fall back to the arrow until the mouse moves again.
  useEffect(() => {
    const root = document.documentElement;
    const scroll = () => root.classList.add('word-scrolling');
    const move = () => root.classList.remove('word-scrolling');
    window.addEventListener('scroll', scroll, { passive: true, capture: true });
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('scroll', scroll, { capture: true });
      window.removeEventListener('pointermove', move);
      move();
    };
  }, []);

  return (
    <>
      <style>{CSS}</style>
      {text.split(/\b(Harmanjeet Singh|researcher|engineer|design)\b/).map((part, i) => WORDS[part]
        ? <span key={i} data-word={part}>{part}</span>
        : part)}
    </>
  );
}
