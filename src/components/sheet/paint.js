import { coatPrint } from './printGloss.js';
import CompositeWorker from './compose.worker.js?worker&inline';
// Hover and scroll use identical source pixels. Reuse the full-resolution composite.
const cache = new WeakMap();
export function paint(card, [bg, mockup], portrait) {
  const w = card.clientWidth, h = card.clientHeight;
  const cached = cache.get(card);
  if (cached && cached.w === w && cached.h === h && cached.bg === bg && cached.mockup === mockup) return cached.texture;
  const scale = Math.min(2, Math.sqrt(3e6 / (w * h)));
  const texture = document.createElement("canvas");
  texture.width = Math.round(w * scale);
  texture.height = Math.round(h * scale);
  const ctx = texture.getContext("2d");
  ctx.scale(texture.width / w, texture.height / h);
  const fit = Math.max(w / bg.naturalWidth, h / bg.naturalHeight);
  const bw = bg.naturalWidth * fit, bh = bg.naturalHeight * fit;
  ctx.drawImage(bg, (w - bw) / 2, (h - bh) * (portrait ? .25 : .5), bw, bh);
  if (mockup) {
    const style = getComputedStyle(mockup);
    const mw = parseFloat(style.width), mh = parseFloat(style.height);
    ctx.filter = "drop-shadow(0px " + 40 * scale + "px " + 50 * scale + "px rgba(0,0,0,.15)) drop-shadow(0px " + 12 * scale + "px " + 18 * scale + "px rgba(0,0,0,.15))";
    ctx.drawImage(mockup, (w - mw) / 2, (h - mh) / 2, mw, mh);
  }
  if (portrait) coatPrint(ctx, w, h);
  cache.set(card, {w, h, bg, mockup, texture});
  return texture;
}

// Serialize large jobs to cap peak memory. The synchronous paint path is also
// used for resizes, unavailable workers, and browsers without canvas filters.
const pending = new WeakMap();
let tail = Promise.resolve();
export function preparePixels(card, images, portrait) {
  const {clientWidth:w, clientHeight:h} = card;
  const [bg, mockup] = images;
  const existing = cache.get(card);
  if (!w || !h || !mockup || !window.OffscreenCanvas || !window.createImageBitmap ||
      (existing?.w === w && existing.h === h && existing.bg === bg && existing.mockup === mockup)) return;
  if (pending.has(card)) return pending.get(card);
  const style = getComputedStyle(mockup);
  const mw = parseFloat(style.width), mh = parseFloat(style.height);
  const scale = Math.min(2, Math.sqrt(3e6 / (w * h)));
  const task = tail.then(async () => {
    if (!card.isConnected || card.clientWidth !== w || card.clientHeight !== h) return;
    let worker, timer, bitmaps;
    try {
      worker = new CompositeWorker();
      bitmaps = await Promise.all(images.map(img => createImageBitmap(img)));
      const result = await new Promise(resolve => {
        worker.onmessage = e => resolve(e.data);
        worker.onerror = () => resolve(null);
        timer = setTimeout(() => resolve(null), 3000);
        worker.postMessage({w,h,mw,mh,scale,portrait,bg:bitmaps[0],mockup:bitmaps[1]},bitmaps);
      });
      if (!result) return;
      if (!card.isConnected || card.clientWidth !== w || card.clientHeight !== h) { result.close(); return; }
      const texture = document.createElement('canvas');
      texture.width = result.width;
      texture.height = result.height;
      const ctx = texture.getContext('bitmaprenderer');
      if (!ctx) { result.close(); return; }
      ctx.transferFromImageBitmap(result);
      cache.set(card,{w,h,bg,mockup,texture});
    } catch { /* paint() handles unsupported browsers. */ }
    finally {
      clearTimeout(timer);
      worker?.terminate();
      bitmaps?.forEach(img => img.close());
    }
  }).finally(() => pending.delete(card));
  pending.set(card, task);
  tail = task;
  return task;
}
