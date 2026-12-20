/** Fixed softbox reflection on coated paper. The DOM and cached fold textures
 * share one neutral highlight, independent of pointer, tilt and scroll. */
const angle = 116;
const stops = [
  [0, .078], [12, .034], [22, .055], [29, .108], [32, .146],
  [35, .127], [41, .052], [50, .009], [62, 0], [84, .012], [100, .051]
];
const white = alpha => 'rgba(255,255,255,' + alpha + ')';
export const printGloss = {
  backgroundImage: 'linear-gradient(' + angle + 'deg,' +
    stops.map(([at, alpha]) => white(alpha) + ' ' + at + '%').join(',') + ')'
};

export function coatPrint(ctx, w, h) {
  // Project the corners onto the CSS gradient axis, including tall portraits.
  const rad = angle * Math.PI / 180;
  const x = Math.sin(rad), y = -Math.cos(rad);
  const half = (Math.abs(x) * w + Math.abs(y) * h) / 2;
  const dx = x * half, dy = y * half;
  const g = ctx.createLinearGradient(w/2 - dx, h/2 - dy, w/2 + dx, h/2 + dy);
  for (const [at, alpha] of stops) g.addColorStop(at / 100, white(alpha));
  ctx.save();
  ctx.filter = 'none';
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
