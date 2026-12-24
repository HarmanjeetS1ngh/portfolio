import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import researcher from '../assets/word-cursors/researcher.png';
import engineer from '../assets/word-cursors/engineer.png';
import design from '../assets/word-cursors/design.png';
import harmanjeet from '../assets/word-cursors/harmanjeet.png';

const ICONS = { researcher, engineer, design, 'Harmanjeet Singh': harmanjeet };
const FADE = 220; // ms, icon in
const OUT = 440; // ms, slower and without bounce on the way back

// The native cursor can't animate, so an overlay crossfades from it to the icon and back.
const CSS = `
html.word-cursor, html.word-cursor * { cursor: none !important; }
.wc { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none; }
.wc img { position: absolute; max-width: none; will-change: transform, opacity; transition: opacity ${OUT}ms cubic-bezier(.33,0,.2,1), transform ${OUT}ms cubic-bezier(.22,1,.36,1); }
.wc[data-on] img { transition: opacity ${FADE}ms ease, transform ${FADE}ms cubic-bezier(.34,1.4,.64,1); }
.wc .wc-icon { left: -22px; top: -22px; width: 44px; height: 44px; opacity: 0; transform: scale(.35) rotate(-25deg); }
.wc .wc-base { opacity: 1; }
.wc .wc-icon[data-on] { opacity: 1; transform: none; }
.wc[data-on] .wc-base { opacity: 0; transform: scale(.5); }
@media (prefers-reduced-motion: reduce) { .wc img, .wc[data-on] img { transition: none; } }
`;

export default function CursorWords({ text }) {
  const [word, setWord] = useState(null); // hovered word
  const [base, setBase] = useState(null); // the cursor being replaced; null = overlay unmounted
  const layer = useRef(null);
  const point = useRef({ x: 0, y: 0 });
  const timer = useRef();
  const frame = useRef();

  const place = () => {
    if (layer.current) layer.current.style.transform = `translate3d(${point.current.x}px, ${point.current.y}px, 0)`;
  };
  const track = e => { point.current = { x: e.clientX, y: e.clientY }; place(); };

  const enter = (e, key) => {
    if (e.pointerType !== 'mouse') return;
    track(e);
    clearTimeout(timer.current);
    if (!base) {
      // read the theme's current cursor before hiding it
      // (another instance may still be hiding it, so lift that for the read)
      document.documentElement.classList.remove('word-cursor');
      const m = getComputedStyle(e.currentTarget).cursor.match(/url\("?(.*?)"?\)\s+(\d+)\s+(\d+)/);
      setBase(m ? { src: m[1], x: +m[2], y: +m[3] } : {});
    }
    document.documentElement.classList.add('word-cursor');
    // next frame, so the first hover animates too
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => { frame.current = requestAnimationFrame(() => setWord(key)); });
  };
  const leave = () => {
    clearTimeout(timer.current);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => { frame.current = requestAnimationFrame(() => setWord(null)); });
    timer.current = setTimeout(() => {
      setBase(null);
      // keep the native cursor hidden if the other instance (name / tagline) is now active
      if (!document.querySelector('.wc[data-on]')) document.documentElement.classList.remove('word-cursor');
    }, OUT + 60);
  };

  // Scrolling moves the word away without a pointer event, so restore the normal cursor at once.
  const reset = () => {
    clearTimeout(timer.current);
    cancelAnimationFrame(frame.current);
    setWord(null);
    setBase(null);
    document.documentElement.classList.remove('word-cursor');
  };

  const active = base !== null;
  useEffect(() => {
    if (!active) return;
    place();
    window.addEventListener('pointermove', track, { passive: true });
    window.addEventListener('scroll', reset, { passive: true, capture: true });
    return () => {
      window.removeEventListener('pointermove', track);
      window.removeEventListener('scroll', reset, { capture: true });
    };
  }, [active]);
  useEffect(() => () => {
    clearTimeout(timer.current);
    document.documentElement.classList.remove('word-cursor');
  }, []);

  return (
    <>
      <style>{CSS}</style>
      {text.split(/\b(Harmanjeet Singh|researcher|engineer|design)\b/).map((part, i) => ICONS[part]
        ? <span key={i} onPointerEnter={e => enter(e, part)} onPointerMove={e => { if (!base) enter(e, part); }} onPointerLeave={leave}>{part}</span>
        : part)}
      {active && createPortal(
        <div ref={layer} className="wc" data-on={word ? '' : undefined} aria-hidden="true">
          {base.src && <img className="wc-base" alt="" src={base.src} style={{ left: -base.x, top: -base.y, transformOrigin: `${base.x}px ${base.y}px` }} />}
          {Object.entries(ICONS).map(([key, src]) => (
            <img key={key} className="wc-icon" alt="" src={src} data-on={word === key ? '' : undefined} />
          ))}
        </div>,
        document.body,
      )}
    </>
  );
}
