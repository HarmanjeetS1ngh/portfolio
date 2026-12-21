import { useEffect, useRef, useState } from 'react';
import { motion, useTransform } from 'framer-motion';
import { APPEAR_EASE } from './Appear.jsx';

/**
 * The perforated foil seal. Behaviour is modelled on the floating 3D pieces in the
 * td-royfolio Framer reference, which are built from three layered effects:
 *
 *   1. APPEAR  â€“ opacity 0 -> 1 and scale 1.2 -> 1 (spring, bounce .2, 1.1s). Here it starts at
 *                `startAt`, the same moment as the intro paragraph, so the two arrive together.
 *   2. FLOAT   â€“ a "mirror" loop: it eases out to an offset and back again, forever
 *                (3.5s for the lift, 5.2s for the tilt, ease [.44,0,.56,1]).
 *   3. SCROLL  â€“ position is tied to scrollY (linear, not time-based) and run through the same
 *                stiff spring the reference uses (stiffness 400, damping 40, mass .1). Scrolling
 *                down carries the seal to the right edge; scrolling up returns it to its spot.
 *
 * Mount it directly inside the hero <section> (position: relative):
 *   <Stamp progress={progress} reduce={reduce} startAt={DRAG_DONE + 0.2} />
 */
// Cycles renders sampled at equal angles between -7 and +7 degrees.
const LAST = 12;
const frames = (size, stride) => Array.from({ length: LAST / stride + 1 }, (_, i) =>
  '/stamp/' + size + '-' + (i * stride) + '.webp');
const floatEase = 'cubic-bezier(.44,0,.56,1)';
const MAX_TRAVEL = 120; // px, the most the seal slides sideways on scroll (it stops at the edge if that is nearer)
const TUCK = 0.3; // fraction of the seal that slides past the right edge when scrolled away
const LIFT = 24; // px the seal also drifts upward while scrolling away (minimum)
const LIFT_RATIO = 0.2; // ...and it grows to this fraction of the horizontal trip
const LIFT_MAX = 72; // px cap
const REST_ROTATE = -6; // deg, resting tilt

export default function Stamp({ progress, reduce, startAt = 0.2 }) {
  // Seven crossfading angles on small displays, all thirteen on larger displays.
  const [foil] = useState(() => matchMedia('(max-width: 767px)').matches
    ? frames('small', 2) : frames('medium', 1));
  const box = useRef(null);
  const bob = useRef(null);
  const stack = useRef(null);
  const art = useRef(null);
  const mountedAt = useRef(performance.now());
  // null until the picture is decoded; then the time left until `startAt`, so it never pops in
  // half-loaded and still lands exactly with the text.
  const [delay, setDelay] = useState(null);

  useEffect(() => {
    let alive = true;
    const img = art.current;
    const done = () => {
      if (!alive) return;
      const elapsed = (performance.now() - mountedAt.current) / 1000;
      setDelay(Math.max(0, startAt - elapsed));
    };
    (img.decode ? img.decode() : img.complete ? Promise.resolve() : new Promise(r => img.addEventListener("load", r, { once: true }))).then(done, done);
    return () => {
      alive = false;
    };
  }, [startAt]);

  // ---- scroll-linked position (reversible) -------------------------------------------------
  // distance to the right edge, measured from the resting box (the outer box is never transformed)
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
    return (tc.current = Math.min(MAX_TRAVEL, document.documentElement.clientWidth - r.right + TUCK * r.width));
  };
  const x = useTransform(progress, (p) => p && p * travel());
  // the upward drift scales with the trip, so the arc keeps the same shape wherever the seal rests
  const y = useTransform(progress, (p) => p && p * -Math.min(LIFT_MAX, Math.max(LIFT, travel() * LIFT_RATIO)));
  const spin = useTransform(progress, (p) => p * 10);

  const shown = delay !== null;
  const d = delay ?? 0;

  useEffect(() => {
    if (!shown || reduce) return;
    const lift = bob.current.getAnimations().find(a => a.animationName === 'hero-bob');
    if (!lift) return;
    let disposed = false;
    const fades = [];
    const plates = Array.from(stack.current.children);
    // Keep the first plate visible until all of the reflection angles are ready.
    // Share the lift's clock, including its delay and reverse half, even on slow loads.
    Promise.all([lift.ready, ...plates.map(img => img.decode())]).then(() => {
      if (disposed || lift.startTime == null) return;
      const { duration, delay, direction, iterations } = lift.effect.getTiming();
      const last = plates.length - 1;
      plates.forEach((img, i) => {
        const keys = [{ offset: i / last, opacity: 1 }];
        if (i > 0) keys.unshift({ offset: (i - 1) / last, opacity: 0 });
        if (i < last) keys.push({ offset: (i + 1) / last, opacity: 0 });
        if (i > 1) keys.unshift({ offset: 0, opacity: 0 });
        if (i < last - 1) keys.push({ offset: 1, opacity: 0 });
        const fade = img.animate(keys, {
          duration, delay, direction, iterations, easing: floatEase, fill: 'both',
        });
        fade.startTime = lift.startTime;
        fades.push(fade);
      });
    }).catch(() => { /* A missing plate leaves the still render in place. */ });
    return () => { disposed = true; fades.forEach(fade => fade.cancel()); };
  }, [shown, reduce, d]);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className="hero-float pointer-events-none absolute right-[clamp(12px,4vw,72px)] bottom-32 z-0 size-[clamp(72px,13vw,150px)] md:top-[46%] md:right-auto md:bottom-auto md:left-[min(calc(50%_+_2.115*clamp(60px,16vw,200px)_+_64px),calc(75%_+_1.0575*clamp(60px,16vw,200px)_-_var(--s)/2))] md:[--s:clamp(72px,min(13vw,calc(16.16vw_-_32px)),150px)] md:size-[var(--s)] md:-translate-y-1/2"
    >
      {/* 3. scroll */}
      <motion.div className="size-full" style={reduce ? { rotate: REST_ROTATE } : { x, y, rotate: spin }}>
        {/* 1. appear (lands together with the intro text) */}
        <motion.div
          className="size-full"
          initial={reduce ? false : { opacity: 0.001, scale: 1.2 }}
          animate={reduce || shown ? { opacity: 1, scale: 1 } : { opacity: 0.001, scale: 1.2 }}
          transition={{
            opacity: { delay: d, duration: 0.6, ease: APPEAR_EASE },
            scale: { delay: d, type: 'spring', bounce: 0.2, duration: 1.1 },
          }}
        >
          {/* 2. float (mirror loop, starts once the appear has settled) */}
          <div ref={bob} className="size-full" style={reduce || !shown ? undefined : {
            animation: 'hero-bob 3.5s ' + floatEase + ' ' + (d + .7) + 's infinite alternate'
          }}>
            <div className="size-full" style={{
              transform: 'rotate(' + REST_ROTATE + 'deg)',
              '--tilt-end': '-2deg',
              animation: reduce || !shown ? undefined : 'hero-tilt 5.2s cubic-bezier(.44,0,.56,1) ' + (d + 1) + 's infinite alternate'
            }}>
              <div ref={stack} className="relative isolate size-full">
                {(reduce ? [foil[(foil.length - 1) / 2]] : shown ? foil : [foil[0]]).map((src, i) => (
                  <img key={i} ref={i === 0 ? art : undefined} src={src} alt="" width="240" height="240"
                    draggable="false" decoding="async" fetchPriority={i ? 'low' : 'auto'}
                    onError={i ? undefined : e => {
                      const img = e.currentTarget;
                      if (img.getAttribute('src') === src) img.src = '/stamp/satin-still.png';
                    }}
                    className="absolute inset-0 size-full select-none"
                    style={{ opacity: i ? 0 : 1, mixBlendMode: i ? 'plus-lighter' : 'normal' }}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}