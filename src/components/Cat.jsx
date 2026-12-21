import { useEffect, useRef, useState } from 'react';
import { motion, useTransform } from 'framer-motion';
import { APPEAR_EASE } from './Appear.jsx';

/**
 * Lucky cat (looping video). Same three layers as Stamp, mirrored to the hero's left:
 *   1. SCROLL - tied to scrollY, smoothed by the shared spring; drifts left and up, fully reversible.
 *   2. APPEAR - opacity 0 -> 1, scale 1.2 -> 1, once the video can play (so it never pops in half-loaded).
 *   3. FLOAT  - mirror loop on y and rotate.
 * Mount inside the hero <section>: <Cat progress={progress} reduce={reduce} startAt={DRAG_DONE + 0.5} />
 */
const MAX_TRAVEL = 120;
const TUCK = 0.3;
const LIFT = 24;
const LIFT_RATIO = 0.2;
const LIFT_MAX = 72;
const REST_ROTATE = 6;

export default function Cat({ progress, reduce, startAt = 0.2 }) {
  const [small] = useState(() => matchMedia('(max-width: 767px)').matches);
  const box = useRef(null);
  const mountedAt = useRef(performance.now());
  const [delay, setDelay] = useState(null);
  const vid = useRef(null);
  // WebKit can play VP9 without preserving its transparent background.
  const [fallback, setFallback] = useState(() =>
    typeof document !== 'undefined' && (
      !document.createElement('video').canPlayType('video/webm; codecs="vp9"') ||
      CSS.supports('-webkit-touch-callout', 'none') ||
      /Version\/.*Safari\//.test(navigator.userAgent)
    )
  );
  const [near, setNear] = useState(true);
  useEffect(() => {
    if (reduce) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '100px' });
    io.observe(box.current);
    return () => io.disconnect();
  }, [reduce]);

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (near) v.play().catch(err => {
      if (err.name !== 'AbortError') setFallback(true);
    });
    else v.pause();
  }, [near, reduce, fallback]);

  const onReady = () => {
    if (delay !== null) return;
    const elapsed = (performance.now() - mountedAt.current) / 1000;
    setDelay(Math.max(0, startAt - elapsed));
  };

  const tc = useRef(null); // cached travel distance: no layout read per scroll frame
  useEffect(() => {
    const inv = () => { tc.current = null; };
    const ro = new ResizeObserver(inv);
    if (box.current) ro.observe(box.current);
    addEventListener('resize', inv);
    return () => { ro.disconnect(); removeEventListener('resize', inv); };
  }, []);
  const travel = () => {
    if (tc.current != null) return tc.current;
    const r = box.current?.getBoundingClientRect();
    if (!r) return 0;
    return (tc.current = Math.min(MAX_TRAVEL, r.left + TUCK * r.width));
  };
  const x = useTransform(progress, (p) => p && p * -travel());
  const y = useTransform(progress, (p) => p && p * -Math.min(LIFT_MAX, Math.max(LIFT, travel() * LIFT_RATIO)));
  const spin = useTransform(progress, (p) => p * -10);

  const shown = delay !== null;
  const d = delay ?? 0;

  return (
    <div
      ref={box}
      aria-hidden="true"
      className="hero-float pointer-events-none absolute bottom-32 left-[clamp(12px,4vw,72px)] z-0 size-[clamp(72px,13vw,150px)] md:top-[64%] md:bottom-auto md:left-auto md:right-[min(calc(50%_+_2.115*clamp(60px,16vw,200px)_+_64px),calc(75%_+_1.0575*clamp(60px,16vw,200px)_-_var(--s)/2))] md:[--s:clamp(72px,min(13vw,calc(16.16vw_-_32px)),150px)] md:size-[var(--s)] md:-translate-y-1/2"
    >
      <motion.div className="size-full" style={reduce ? { rotate: REST_ROTATE } : { x, y, rotate: spin }}>
        <motion.div
          className="size-full"
          initial={reduce ? false : { opacity: 0.001, scale: 1.2 }}
          animate={reduce || shown ? { opacity: 1, scale: 1 } : { opacity: 0.001, scale: 1.2 }}
          transition={{
            opacity: { delay: d, duration: 0.6, ease: APPEAR_EASE },
            scale: { delay: d, type: 'spring', bounce: 0.2, duration: 1.1 },
          }}
        >
          <div className="size-full" style={reduce || !shown ? undefined : {
            animation: 'hero-bob 3.5s cubic-bezier(.44,0,.56,1) ' + (d + .7) + 's infinite alternate'
          }}>
            <div className="size-full" style={{
              transform: 'rotate(' + REST_ROTATE + 'deg)',
              '--tilt-end': '2deg',
              animation: reduce || !shown ? undefined : 'hero-tilt 5.2s cubic-bezier(.44,0,.56,1) ' + (d + 1) + 's infinite alternate'
            }}>
              {/* Eight paw waves per seven-second satin sweep, rendered with alpha. */}
              {reduce || fallback ? (
                <img
                  src={reduce || !near ? '/cat/still-small.webp' : '/cat/small-animated.webp'}
                  alt="" draggable="false" decoding="async" onLoad={onReady}
                  className="size-full object-contain select-none"
                />
              ) : (
                <video
                  ref={vid} muted loop playsInline preload="auto"
                  src={small ? '/cat/satin-small.webm' : '/cat/satin-medium.webm'}
                  onError={() => setFallback(true)}
                  onCanPlay={onReady} onLoadedData={onReady}
                  className="size-full object-contain select-none"
                />
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}