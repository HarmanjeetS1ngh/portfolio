// The timer shader's signed-distance bevel, sampled once per size.
// Live page pixels stay in the browser's backdrop compositor.
export const glass = {
  frost: 64, splay: 68, depth: 62, refraction: 67, dispersion: 50,
  lightAngle: -40, lightIntensity: 80, fill: 32,
};

export function optics(width, height, radius, settings, warp, rim) {
  const { frost, splay, depth, refraction, dispersion, lightAngle, lightIntensity } = settings;
  const f = frost / 100, s = splay / 100, z = depth / 100;
  const hx = width / 2, hy = height / 2, r = Math.min(radius, hx, hy);
  const bevel = (5 + (Math.min(hx, hy) * .54 - 5) * z) * (.62 + .76 * s);
  const spread = .24 / Math.max(.28, z * (.55 + .8 * s));
  const a = lightAngle * Math.PI / 180, lx = Math.sin(a), ly = -Math.cos(a);
  const fan = Math.min(1, s + f * .14);
  let seed = 137;
  // Across the straight section of a rounded rectangle every pixel in
  // a row shares one surface normal and one distance from the edge.
  const sideLight = new Float64Array(width);
  const stride = width * 4;
  for (let i = 0, y = .5; y < height; y++) {
    let baseLight = 0;
    for (let x = .5; x < width; x++, i += 4) {
      const px = x - hx, py = y - hy;
      const u = Math.abs(px) - hx + r, v = Math.abs(py) - hy + r;
      // Reuse the previous column along a horizontal side, or the row
      // above on a vertical side. Evaluate corners at full resolution.
      const fromLeft = u + 1 <= v && u + 1 <= 0;
      const fromTop = v + 1 < u && v + 1 <= 0;
      if (fromLeft || fromTop) {
        const k = i - (fromLeft ? 4 : stride);
        if (fromTop) baseLight = sideLight[x - .5];
        warp[i] = warp[k];
        warp[i+1] = warp[k+1];
        warp[i+2] = 0;
        warp[i+3] = 255;
        rim[i] = rim[k];
        rim[i+1] = 240;
        rim[i+2] = rim[k+2];
      } else {
        const dx = Math.max(0, u), dy = Math.max(0, v);
        const len = Math.sqrt(dx * dx + dy * dy);
        const d = Math.max(0, r - len - Math.min(Math.max(u, v), 0));
        const nx = Math.sign(px) * (len ? dx / len : +(u > v));
        const ny = Math.sign(py) * (len ? dy / len : +(v >= u));
        const curve = Math.pow(Math.max(0, 1 - d / bevel), 2.6 - 1.35 * s);
        const slope = curve * (.42 + 1.18 * z);
        const offset = refraction * .36 * (.1 + 1.18 * curve) * slope / Math.sqrt(1 + slope * slope);
        warp[i] = 127.5 - nx * offset * 255 / 96;
        warp[i+1] = 127.5 - ny * offset * 255 / 96;
        warp[i+2] = 0;
        warp[i+3] = 255;
        const dot = nx * lx + ny * ly;
        const key = Math.pow(Math.max(dot, 0), 14 - 12.85 * fan);
        const bounce = Math.pow(Math.max(-dot, 0), 16 - 14.55 * fan) * (.28 + .44 * s);
        const light = (key + bounce) * lightIntensity / 100;
        const edge = Math.exp(-d * (.82 - .44 * f));
        const wrap = Math.exp(-d * spread);
        const tint = dispersion * curve * dot * .46;
        rim[i] = 235 - tint;
        rim[i+1] = 240;
        rim[i+2] = 252 + tint;
        baseLight = edge * (.08 + light * .96 * (1 - .32*f))
          + wrap * light * (.1 + .18*s);
      }
      sideLight[x - .5] = baseLight;
      const sheen = Math.max(0, px / hx * lx + py / hy * ly) * .032 * lightIntensity / 100;
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      const grain = (seed / 4294967296 - .5) * .065 * f;
      rim[i+3] = 255 * (baseLight + sheen + .105*f + grain);
    }
  }
}

function encode(canvas, context, pixels) {
  context.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}

// Separate the channels before recombining them to refract coloured edges.
function lens(id, map, dispersion) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  const channels = ['R','G','B'].map((name, i) => {
    const scale = 96 * (1 + (1-i) * dispersion * .0028);
    return `<feDisplacementMap in="SourceGraphic" in2="warp" xChannelSelector="R" yChannelSelector="G" scale="${scale}"/>
      <feColorMatrix type="matrix" values="${+(i===0)} 0 0 0 0  0 ${+(i===1)} 0 0 0  0 0 ${+(i===2)} 0 0  0 0 0 1 0" result="${name}"/>`;
  });
  svg.innerHTML = `<defs><filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feImage href="${map}" width="100%" height="100%" preserveAspectRatio="none" result="warp"/>
    ${channels.join('')}
    <feBlend in="R" in2="G" mode="screen" result="RG"/>
    <feBlend in="RG" in2="B" mode="screen"/>
  </filter></defs>`;
  return svg;
}

// All seven icons use one small bevel map. They sample the already
// refracted dock, so they don't need seven more RGB displacement passes.
let tileRim;
function iconRim() {
  if (tileRim) return tileRim;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 52;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(52,52);
  optics(52,52,11.23,{...glass, lightIntensity: 48},new Uint8ClampedArray(pixels.data.length),pixels.data);
  tileRim = `url("${encode(canvas,ctx,pixels)}")`;
  return tileRim;
}

// Reuse lossless maps across theme changes and folder opens. Never retain
// the canvases, SVG nodes or a growing history of intermediate resize sizes.
const surfaces = new Map();
function glassMaps(w, h, radius, settings, refract) {
  const key = JSON.stringify([w, h, radius, settings, refract]);
  if (surfaces.has(key)) return surfaces.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const warp = ctx.createImageData(w,h), rim = ctx.createImageData(w,h);
  optics(w,h,radius,settings,warp.data,rim.data);
  const maps = {
    rim: encode(canvas,ctx,rim),
    warp: refract ? encode(canvas,ctx,warp) : null,
  };
  if (surfaces.size >= 3) surfaces.delete(surfaces.keys().next().value);
  surfaces.set(key, maps);
  return maps;
}

let serial = 0;
export function mountGlass(el, settings = glass) {
  let filter, lastSize;
  const refract = !!(window.chrome && settings.refraction && !matchMedia('(pointer: coarse)').matches && CSS.supports('backdrop-filter','url("#glass")'));
  const paint = () => {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h || lastSize === w + ':' + h) return;
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius);
    const maps = glassMaps(w, h, radius, settings, refract);
    if (!maps) return;
    lastSize = w + ':' + h;
    el.style.setProperty('--rim', `url("${maps.rim}")`);
    if (el.querySelector('[data-dock-icon]')) el.style.setProperty('--tile-rim', iconRim());
    el.style.setProperty('--frost', (settings.frost * .29) + 'px');
    el.style.setProperty('--fill', settings.fill + '%');
    // SVG backdrop filters are currently reliable only in Chromium.
    // Other engines retain native blur, grain and the calculated rim.
    if (maps.warp) {
      const id = 'dock-lens-' + (++serial);
      const next = lens(id, maps.warp, settings.dispersion);
      document.body.append(next);
      el.style.setProperty('--lens', 'url("#' + id + '")');
      filter?.remove();
      filter = next;
    }
  };
  const observer = new ResizeObserver(paint);
  observer.observe(el);
  paint();
  return () => {
    observer.disconnect();
    filter?.remove();
    for (const k of ['rim','frost','fill','lens','tile-rim']) el.style.removeProperty('--' + k);
  };
}
