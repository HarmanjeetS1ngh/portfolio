/** Entrance flip for each tile, then a gentle tilt toward the pointer. Draws only while something moves. */
export function animateName(scene, reduce) {
  if (reduce) return;
  const { letters, render } = scene;
  const start = performance.now();
  let frame = 0, tx = 0, ty = 0, x = 0, y = 0;
  const back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; // slight overshoot

  function tick(now) {
    frame = 0;
    x += (tx - x) * 0.08;
    y += (ty - y) * 0.08;
    let moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.001;
    letters.forEach((l, i) => {
      const t = Math.min(1, Math.max(0, (now - start - 100 - i * 70) / 800));
      if (t < 1) moving = true;
      const e = t ? back(t) : 0;
      l.scale = e;
      l.ry = (1 - e) * -1.6 + x * 0.3;
      l.rx = 0.148 + y * 0.18;
    });
    render();
    if (moving) wake();
  }
  function wake() { if (!frame) frame = requestAnimationFrame(tick); }
  function move(e) {
    if (e.pointerType !== 'mouse') return;
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
    wake();
  }

  for (const l of letters) l.scale = 0;
  render();
  wake();
  window.addEventListener('pointermove', move, { passive: true });
  return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', move); };
}
