import Lenis from 'lenis';
import { frame, cancelFrame } from 'framer-motion';

/**
 * Smooth scrolling (Lenis) on one continuous loop borrowed from Framer Motion: Lenis moves the page in the
 * `read` step, so scroll-linked springs (cat, stamp, clock) see the same position in the same frame.
 * The loop never sleeps, so there is no wake-up hitch on the first wheel tick.
 * Touch is always left native: the browser's own momentum runs off the main thread and beats any JS copy.
 */
const OPTIONS = { lerp: 0.065, wheelMultiplier: 0.8, smoothWheel: true, syncTouch: false, autoRaf: false };

export default function startSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse), (hover: none) and (width < 768px)').matches) return;
  const lenis = new Lenis(OPTIONS);
  window.__lenis = lenis; // used by the footer's "Back to top" and the scroll-linked components
  const release = drive(lenis);
  return () => { release(); delete window.__lenis; };
}

function drive(lenis) {
  const tick = ({ timestamp }) => lenis.raf(timestamp);
  frame.read(tick, true); // true = run every frame
  return () => { cancelFrame(tick); lenis.destroy(); };
}

let panelMotion;

export function mountPanel(wrapper) {
  // Touch already uses native momentum. Avoid a second frame loop and geometry pass.
  if (!wrapper || matchMedia('(pointer: coarse)').matches) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let release;
  const sync = () => {
    release?.();
    release = panelMotion = undefined;
    if (reduce.matches) return;
    // anchors stay off (Lenis default): the router handles paths such as /work/crunchyroll.
    panelMotion = new Lenis({ ...OPTIONS, wrapper, content: wrapper.firstElementChild });
    release = drive(panelMotion);
  };
  sync();
  reduce.addEventListener('change', sync);
  return () => {
    reduce.removeEventListener('change', sync);
    release?.();
    panelMotion = undefined;
  };
}

export function scrollLanding(id) {
  const panel = document.getElementById('landing-scroll');
  const target = id === 'top' ? 0 : document.getElementById(id);
  if (target == null) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = panel ? panelMotion : window.__lenis;
  if (motion && !reduce) {
    motion.scrollTo(target, {lerp: 0.1, force: true, offset: target ? -16 : 0});
  } else {
    const behavior = reduce ? 'instant' : 'smooth';
    if (target) target.scrollIntoView({behavior, block: 'start'});
    else (panel || window).scrollTo({top: 0, behavior});
  }
}
