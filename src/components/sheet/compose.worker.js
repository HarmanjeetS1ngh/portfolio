// Keep full-resolution compositing and both mockup shadows off the UI thread.
self.onmessage = ({data}) => {
  const { w, h, mw, mh, scale, bg, mockup, portrait } = data;
  try {
    const texture = new OffscreenCanvas(Math.round(w * scale), Math.round(h * scale));
    const ctx = texture.getContext('2d', {willReadFrequently:true});
    if (!ctx || !('filter' in ctx)) throw Error('Canvas filters unavailable');
    ctx.scale(texture.width / w, texture.height / h);
    const fit = Math.max(w / bg.width, h / bg.height);
    const bw = bg.width * fit, bh = bg.height * fit;
    ctx.drawImage(bg, (w - bw) / 2, (h - bh) * (portrait ? .25 : .5), bw, bh);
    if (mockup) {
      ctx.filter = "drop-shadow(0px " + 40 * scale + "px " + 50 * scale + "px rgba(0,0,0,.15)) drop-shadow(0px " + 12 * scale + "px " + 18 * scale + "px rgba(0,0,0,.15))";
      ctx.drawImage(mockup, (w - mw) / 2, (h - mh) / 2, mw, mh);
    }
    const result = texture.transferToImageBitmap();
    self.postMessage(result, [result]);
  } catch {
    self.postMessage(null);
  } finally {
    bg.close();
    mockup?.close();
  }
};
