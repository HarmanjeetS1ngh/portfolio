// Read the actual round-capped SVG marks. Share immutable geometry between
// the in-page figure and its zoom dialog, never their pointer state.
const shapes = new Map();
async function geometry(url) {
  if (!shapes.has(url)) {
    shapes.set(url, fetch(url).then(response => {
      if (!response.ok) throw Error('Dot source unavailable');
      return response.text();
    }).then(text => {
      const svg = new DOMParser().parseFromString(text, 'image/svg+xml');
      const [, , cols, rows] = svg.documentElement.getAttribute('viewBox').split(/\s+/).map(Number);
      const groups = [];
      for (const path of svg.querySelectorAll('path')) {
        const color = path.getAttribute('stroke');
        const diameter = Number(path.getAttribute('stroke-width'));
        const points = [];
        for (const m of path.getAttribute('d').matchAll(/M(\d+) (\d+)h/g)) {
          points.push((+m[1] + .5) / cols, (+m[2] + .5) / rows);
        }
        groups.push({ color, diameter, points: new Float32Array(points) });
      }
      if (!groups.length) throw Error('Empty point cloud');
      return { groups, cols, rows };
    }).catch(error => { shapes.delete(url); throw error; }));
  }
  return shapes.get(url);
}

function field(sprite, shape) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;
  let w, h, r, scale, last = 0, raf = 0, pointer = null, energy = 0;
  let vx = 0, vy = 0, lastMove = 0;
  const clouds = shape.groups.map(group => {
    const n = group.points.length;
    return { ...group, offset: new Float32Array(n), velocity: new Float32Array(n) };
  });

  function stop() {
    cancelAnimationFrame(raf);
    canvas.remove();
    raf = last = energy = vx = vy = 0;
    pointer = null;
    for (const g of clouds) { g.offset.fill(0); g.velocity.fill(0); }
  }
  function move(x, y, now) {
    if (pointer) {
      const elapsed = Math.max(7, now - lastMove);
      const dx = (x - pointer.x) / elapsed, dy = (y - pointer.y) / elapsed;
      vx = .42 * vx + .58 * dx;
      vy = .42 * vy + .58 * dy;
      energy = Math.min(1, energy * .65 + Math.hypot(dx, dy) * .55);
    }
    lastMove = now;
    pointer = { x, y };
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function draw(now) {
    const box = sprite.getBoundingClientRect();
    if (!box.width || !box.height) return stop();
    if (w !== box.width || h !== box.height) {
      w = box.width; h = box.height;
      r = Math.min(92, Math.max(16, Math.min(w,h) * .275));
      scale = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
      canvas.width = Math.ceil(w * 1.24 * scale);
      canvas.height = Math.ceil(h * 1.24 * scale);
      ctx.setTransform(scale, 0, 0, scale, .12*w*scale, .12*h*scale);
      ctx.lineCap = 'round';
    }
    const dt = Math.max(.001, Math.min(.032, (now - last) / 1000 || .016));
    last = now;
    const decay = Math.exp(-dt * 8);
    vx *= decay; vy *= decay; energy *= decay;
    const px = pointer ? pointer.x - box.left : -1e5;
    const py = pointer ? pointer.y - box.top : -1e5;
    if (px < -r || px > w+r || py < -r || py > h+r) pointer = null;
    const radius = r * (1 + .24 * energy);
    const speed = Math.max(1, Math.hypot(vx, vy));
    const pitch = Math.min(w / shape.cols, h / shape.rows);
    const damping = Math.exp(-dt * 18);
    const phase = now * .004;
    ctx.clearRect(-w, -h, 3*w, 3*h);
    let settling = false, affected = false;
    const sparks = new Path2D();
    for (const { points, offset, velocity, color, diameter } of clouds) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = pitch * diameter;
      for (let j = 0; j < points.length; j += 2) {
        const x = points[j]*w, y = points[j+1]*h;
        const dx = x - px, dy = y - py, d2 = dx*dx + dy*dy;
        let tx = 0, ty = 0, lit = false;
        if (d2 < radius*radius) {
          affected = true;
          const d = Math.sqrt(d2 + .25);
          const u = d / radius;
          const falloff = (1-u)*(1-u)*(1+2*u);
          // Bright marks sit closer to the viewer and move farther.
          const depth = .55 + .65 * (diameter - .51) / .38;
          const wave = Math.sin(phase - 12*u);
          const push = radius * falloff * depth * (.17 + .15*energy + .028*wave);
          const twist = .23 * Math.sin(phase*.65 + 4*u);
          const drag = radius * falloff * .25;
          tx = (dx - twist*dy) / d * push + drag*vx/speed;
          ty = (dy + twist*dx) / d * push + drag*vy/speed;
          lit = wave > .78 && u < .83 && diameter > .6;
        }
        let ox = offset[j], oy = offset[j+1];
        if (tx || ty || ox || oy) {
          const ax = (velocity[j] + (tx-ox)*360*dt) * damping;
          const ay = (velocity[j+1] + (ty-oy)*360*dt) * damping;
          ox += ax*dt; oy += ay*dt;
          if (!tx && !ty && Math.abs(ox)+Math.abs(oy)+.04*(Math.abs(ax)+Math.abs(ay)) < .025) {
            ox = oy = velocity[j] = velocity[j+1] = 0;
          } else {
            velocity[j] = ax; velocity[j+1] = ay; settling = true;
          }
          offset[j] = ox; offset[j+1] = oy;
        }
        const path = lit ? sparks : ctx;
        path.moveTo(x+ox, y+oy);
        path.lineTo(x+ox+.002, y+oy);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = '#ffb8b9';
    ctx.lineWidth = pitch * .83;
    ctx.stroke(sparks);
    if (!settling && !affected) return stop();
    if (!canvas.parentNode) sprite.append(canvas);
    raf = requestAnimationFrame(draw);
  }
  return { move, leave() { pointer = null; }, stop };
}

export function attachHologram(root) {
  const host = root.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const items = Array.from(root.querySelectorAll('.dot-sprite'), sprite => ({ sprite }));
  let disposed = false;
  function track(event) {
    if (reduced.matches || event.pointerType === 'touch') return;
    const { clientX: x, clientY: y } = event;
    for (const item of items) {
      const rect = item.sprite.getBoundingClientRect();
      if (!rect.width || x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
        item.latest = null;
        item.field?.leave();
        continue;
      }
      item.latest = [x,y,performance.now()];
      if (item.field) item.field.move(...item.latest);
      else if (!item.pending) {
        item.pending = true;
        geometry(item.sprite.querySelector('img').src).then(shape => {
          if (disposed || !item.latest || reduced.matches) return;
          item.field = field(item.sprite, shape);
          item.field?.move(...item.latest);
        }).catch(() => { /* Keep the original floating SVG on load failure. */ })
          .finally(() => { item.pending = false; });
      }
    }
  }
  function leave() {
    for (const item of items) { item.latest = null; item.field?.leave(); }
  }
  function stop() {
    leave();
    for (const item of items) item.field?.stop();
  }
  host.addEventListener('pointermove', track, { passive: true });
  host.addEventListener('pointerleave', leave);
  host.addEventListener('pointercancel', leave);
  window.addEventListener('blur', leave);
  reduced.addEventListener('change', stop);
  return () => {
    disposed = true;
    stop();
    host.removeEventListener('pointermove', track);
    host.removeEventListener('pointerleave', leave);
    host.removeEventListener('pointercancel', leave);
    window.removeEventListener('blur', leave);
    reduced.removeEventListener('change', stop);
  };
}
