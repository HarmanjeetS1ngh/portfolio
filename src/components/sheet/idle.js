// Prepares covers one at a time while the page is quiet, before they are reached.
// Set to false to go back to preparing each cover only as it gets close.
export const PREPARE_AT_IDLE = true;

const queue = [];
let busy = false, scrolledAt = -Infinity, listening = false;
const idle = globalThis.requestIdleCallback
  ? fn => requestIdleCallback(fn, { timeout: 2000 })
  : fn => setTimeout(fn, 50);

function next() {
  if (busy || !queue.length) return;
  busy = true;
  setTimeout(() => idle(async () => {
    // Never start a job in the middle of a scroll.
    if (performance.now() - scrolledAt > 300 &&
        !document.hidden && !document.documentElement.classList.contains("hero-handoff") && !document.documentElement.hasAttribute('data-eclipse') &&
        !document.getElementById('dock-folders')) {
      const job = queue.shift();
      // A slow image must not hold up the covers behind it.
      if (job) await Promise.race([job(), new Promise(done => setTimeout(done, 4000))]);
    }
    busy = false;
    next();
  }), 90);
}

// Returns now() for a cover that is about to be seen, and cancel() for unmount.
export function prepareWhenIdle(run) {
  let done = false;
  const drop = () => {
    const i = queue.indexOf(job);
    if (i >= 0) queue.splice(i, 1);
  };
  const job = () => {
    if (done) return;
    done = true;
    drop();
    return run();
  };
  if (PREPARE_AT_IDLE) {
    if (!listening) {
      listening = true;
      addEventListener('scroll', () => { scrolledAt = performance.now(); }, { passive: true, capture: true });
    }
    queue.push(job);
    if (document.readyState === 'complete') next();
    else addEventListener('load', next, { once: true });
  }
  return { now: job, cancel: () => { done = true; drop(); } };
}

// Reserve only the context used by the desktop lift renderer. On hybrid GPUs
// the first call is synchronous, so make it before the hero animation starts.
let reserved;
export function reserveLift() {
  if (reserved || !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('webgl2', {alpha:true,antialias:true});
    if (context) {
      context.getParameter(context.MAX_TEXTURE_SIZE);
      reserved = canvas;
    }
  } catch { /* The renderer will try its standard path on demand. */ }
}
export function liftCanvas() {
  const canvas = reserved;
  reserved = undefined;
  return canvas || document.createElement('canvas');
}
