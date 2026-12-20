import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'framer-motion';

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// The morph is transform-only (compositor friendly): a viewport-sized layer is scaled onto the card and the video inside
// is counter-scaled so it never stretches. Keyframes are sampled from a symmetric ease so both layers stay in lockstep.
const ease = ((x1, y1, x2, y2) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => { let t = x; for (let i = 0; i < 8; i++) { const e = X(t) - x; if (Math.abs(e) < 1e-5) break; const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= e / d; } return Y(Math.min(1, Math.max(0, t))); };
})(0.65, 0, 0.35, 1);
const OPEN_MS = 1100, CLOSE_MS = 900;
const lerp = (a, b, p) => a + (b - a) * p;
const FULL_POSE = { tx: 0, ty: 0, sx: 1, sy: 1, s: 1 };
const layerT = (p) => `translate3d(${p.tx}px, ${p.ty}px, 0) scale(${p.sx}, ${p.sy})`;
const mediaT = (p) => `scale(${p.s / p.sx}, ${p.s / p.sy})`;
function morph(layer, media, a, b, ms) {
  const n = Math.max(2, Math.round(ms / 16));
  const lk = [], mk = [];
  for (let i = 0; i <= n; i++) {
    const p = ease(i / n);
    const q = { tx: lerp(a.tx, b.tx, p), ty: lerp(a.ty, b.ty, p), sx: lerp(a.sx, b.sx, p), sy: lerp(a.sy, b.sy, p), s: lerp(a.s, b.s, p) };
    lk.push({ transform: layerT(q) }); mk.push({ transform: mediaT(q) });
  }
  const o = { duration: ms, easing: 'linear', fill: 'forwards' };
  return [layer.animate(lk, o), media.animate(mk, o)];
}
const Ico = {
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  pause: <path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" />,
  back: <><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><text x="8.2" y="17.2" fontSize="6.5" fontWeight="700" fill="currentColor">10</text></>,
  fwd: <><path d="M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><text x="8.2" y="17.2" fontSize="6.5" fontWeight="700" fill="currentColor">10</text></>,
  prev: <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  next: <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  vol: <path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  mute: <path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  close: <path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
};
const Btn = ({ icon, label, onClick, className = '' }) => (
  <button type="button" className={`lb-btn ${className}`} onClick={onClick} aria-label={label}>
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">{Ico[icon]}</svg>
  </button>
);

/** Full-screen player. It morphs out of the corner card (transform-only, shared curve) and back into it on close. */
export default function VideoLightbox({ src, poster, frames, startIndex = 0, startTime = 0, ratio = 16 / 9, getTarget, onClosed }) {
  const reduce = useReducedMotion();
  const v = useRef(null);
  const root = useRef(null);
  const hideTimer = useRef();
  const closing = useRef(false);
  const stageRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [vol, setVol] = useState(0.2); // starts quiet so nobody is startled
  const [idx, setIdx] = useState(startIndex);
  const [ui, setUi] = useState(true);
  const isVideo = !!src;

  // Where the card currently is, as a layer transform plus the uniform scale that makes the media cover it.
  const pose = useCallback((r) => {
    const W = window.innerWidth, H = window.innerHeight;
    const vw = Math.min(W, H * ratio), vh = vw / ratio;
    return { tx: r.left, ty: r.top, sx: r.width / W, sy: r.height / H, s: Math.max(r.width / vw, r.height / vh) };
  }, [ratio]);
  const [from] = useState(() => pose(getTarget()));

  const videoPause = () => v.current?.pause();

  const poke = useCallback(() => {
    setUi(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setUi(false), 2600);
  }, []);

  // Open: grow from the card to full screen.
  useEffect(() => {
    const ms = reduce ? 180 : OPEN_MS;
    const el = v.current;
    if (el) { el.volume = 0.2; if (startTime) el.currentTime = startTime; }
    // Start playback near the end of the morph so decoding never competes with the first frames.
    const playTimer = setTimeout(() => el?.play().catch(() => setPlaying(false)), ms * 0.6);
    let live = true;
    const anims = reduce
      ? [root.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, fill: 'forwards' })]
      : morph(root.current, stageRef.current, from, FULL_POSE, ms);
    Promise.all(anims.map((x) => x.finished)).then(() => { if (live) { setReady(true); poke(); } }, () => {});
    return () => { live = false; clearTimeout(playTimer); clearTimeout(hideTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close: shrink back into wherever the card is now, then hand over.
  const requestClose = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setReady(false);
    videoPause();
    const ms = reduce ? 180 : CLOSE_MS;
    const anims = reduce
      ? [root.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' })]
      : [
          ...morph(root.current, stageRef.current, FULL_POSE, pose(getTarget()), ms),
          // Fade only in the last moments so it blends into the card instead of popping.
          root.current.animate([{ opacity: 1 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], { duration: ms, easing: 'linear', fill: 'forwards' }),
        ];
    Promise.all(anims.map((x) => x.finished)).then(() => onClosed(isVideo ? v.current?.currentTime || 0 : idx), () => onClosed(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pose, getTarget, reduce, onClosed, isVideo, idx]);

  // Keep wheel and touch from scrolling the page behind, without touching the scrollbar (so nothing jumps).
  useEffect(() => {
    const el = root.current;
    const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
    el.addEventListener('wheel', stop, { passive: false });
    el.addEventListener('touchmove', stop, { passive: false });
    return () => { el.removeEventListener('wheel', stop); el.removeEventListener('touchmove', stop); };
  }, []);

  useEffect(() => {
    if (isVideo || !playing || reduce || !ready) return;
    const id = setInterval(() => setIdx((n) => (n + 1) % frames.length), 2200);
    return () => clearInterval(id);
  }, [isVideo, playing, reduce, ready, frames]);

  const toggle = useCallback(() => {
    if (isVideo) { const el = v.current; if (el.paused) { el.play(); setPlaying(true); } else { el.pause(); setPlaying(false); } }
    else setPlaying((p) => !p);
  }, [isVideo]);
  const skip = useCallback((d) => {
    if (isVideo) { const el = v.current; el.currentTime = Math.min(Math.max(0, el.currentTime + d), el.duration || 0); }
    else setIdx((n) => (n + (d > 0 ? 1 : -1) + frames.length) % frames.length);
  }, [isVideo, frames]);

  useEffect(() => {
    const onKey = (e) => {
      poke();
      if (e.key === 'Escape') requestClose();
      else if (e.key === ' ') { e.preventDefault(); toggle(); }
      else if (e.key === 'ArrowRight') skip(isVideo ? 5 : 1);
      else if (e.key === 'ArrowLeft') skip(isVideo ? -5 : -1);
      else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose, toggle, skip, poke, isVideo]);

  return createPortal(
    <div
      ref={root} className="lb" role="dialog" aria-modal="true" aria-label="Project video" data-ui={ready && ui ? '1' : '0'}
      style={{ transform: reduce ? 'none' : layerT(from), opacity: reduce ? 0 : 1 }}
      onMouseMove={poke} onTouchStart={poke}
    >
      <div ref={stageRef} className="lb-stage" style={{ transform: reduce ? 'none' : mediaT(from) }} onClick={toggle}>
        {isVideo ? (
          <video ref={v} src={src} poster={poster} playsInline preload="auto"
            onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
        ) : (
          <img src={frames[idx]} alt="Prototype screen" />
        )}
      </div>

      <button type="button" className="lb-close" onClick={requestClose} aria-label="Close video">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">{Ico.close}</svg>
      </button>

      <div className="lb-bar">
        {isVideo ? (
          <input className="lb-seek" type="range" min="0" max={dur || 0} step="0.1" value={t} aria-label="Seek"
            onChange={(e) => { v.current.currentTime = Number(e.target.value); }} />
        ) : (
          <div className="lb-dots" aria-hidden="true">{frames.map((_, i) => <i key={i} data-on={i === idx ? '1' : '0'} />)}</div>
        )}
        <div className="lb-row">
          <Btn icon={isVideo ? 'back' : 'prev'} label={isVideo ? 'Back 10 seconds' : 'Previous screen'} onClick={() => skip(isVideo ? -10 : -1)} />
          <Btn icon={playing ? 'pause' : 'play'} label={playing ? 'Pause' : 'Play'} onClick={toggle} className="lb-main" />
          <Btn icon={isVideo ? 'fwd' : 'next'} label={isVideo ? 'Forward 10 seconds' : 'Next screen'} onClick={() => skip(isVideo ? 10 : 1)} />
          {isVideo && <span className="lb-time">{fmt(t)} / {fmt(dur)}</span>}
          {isVideo && (
            <label className="lb-vol">
              <Btn icon={vol === 0 ? 'mute' : 'vol'} label={vol === 0 ? 'Unmute' : 'Mute'} onClick={() => { const n = vol === 0 ? 0.2 : 0; setVol(n); v.current.volume = n; }} />
              <input type="range" min="0" max="1" step="0.01" value={vol} aria-label="Volume"
                onChange={(e) => { const n = Number(e.target.value); setVol(n); v.current.volume = n; }} />
            </label>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
