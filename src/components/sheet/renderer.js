import { paint, preparePixels } from './paint.js';
import { currentMode } from '../../landingTheme.js';
import { prepareWhenIdle, liftCanvas } from './idle.js';

import { curlGLSL, bendVertex } from './curl.js';
// Work-row shader and spring simulation adapted from the supplied hero-bg archive.
import { C as se, D as ce, E as le, F as ue, I as de, M as fe, O as G, P as pe, R as K, T as me, _ as he, b as ge, c as _e, d as ve, f as ye, g as be, h as xe, i as Se, j as Ce, k as we, m as Te, o as Ee, s as De, t as Oe, u as ke, w as Ae, x as je, y as Me } from "./three@0.169.eiouRMui.mjs";
Oe();
const t = window;
// Object 754 preset from the reference work rows. The row slide is CSS and is omitted.
const options = {
  layout: "row",
  hoverMode: "image",
  hoverDelay: 0,
  intent: 95,
  lift: 44,
  lag: 200,
  speed: 2.2,
  damping: 0.6,
  crumple: 0.8,
  restWave: 1.5,
  tilt: 1,
  liftFrom: "pointer",
  shading: 1,
  gloss: 0.5,
  holo: 0.63,
  lattice: 0.5,
  latticeDot: 1.1,
  latticeSpacing: 16,
  shadow: 0.25,
  radius: 2,
  bleed: 80,
  idleFps: 0,
  maxLifted: 2,
  maxPixelRatio: 2.5,
  frameCap: 0
};
let zr = Math.PI / 180, Br = 38, Vr = [3, 19, 37], Hr = 3, Ur = 180, Wr = 0.25, Gr = 4e3, Jr = typeof HTMLVideoElement < `u` && `requestVideoFrameCallback` in HTMLVideoElement.prototype, Yr = (e, t2, n) => Math.min(n, Math.max(t2, e)), Xr = (e, t2, n) => {
  let r = Yr((n - e) / (t2 - e), 0, 1);
  return r * r * (3 - 2 * r);
}, Zr = (e, t2) => {
  let n = Math.sin(e * 12.9898 + t2 * 78.233) * 43758.5453;
  return n - Math.floor(n);
}, Qr = (e, t2) => {
  let n = Math.floor(e), r = Math.floor(t2), i = e - n, a = t2 - r, o = i * i * (3 - 2 * i), s = a * a * (3 - 2 * a), c = Zr(n, r), l = Zr(n + 1, r), u = Zr(n, r + 1), d = Zr(n + 1, r + 1);
  return (c * (1 - o) + l * o) * (1 - s) + (u * (1 - o) + d * o) * s;
}, $r = (e, t2) => {
  let n = 0, r = 0.5, i = 1;
  for (let a = 0; a < 4; a++) n += (Qr(e * i, t2 * i) - 0.5) * r, r *= 0.5, i *= 2;
  return n;
}, ei = () => {
  let e = 0;
  return (t2, n) => n > 0 && t2 - e < 1e3 / n - 2 ? false : (e = t2, true);
}, ti = `
float sdRound(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + vec2(r); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }`, ni = `
${curlGLSL}
varying vec2 vUv; varying vec3 vN; varying vec3 vWP;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWP = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
  ${bendVertex}
}`, ri = `
uniform sampler2D uStill; uniform sampler2D uEnv;
uniform vec4 uCoverStill;
uniform vec2 uSize; uniform float uRadius; uniform float uLift;
uniform float uShade; uniform float uGloss; uniform float uHolo;
uniform float uLattice; uniform float uDotR; uniform float uSpacing; uniform float uMotion;
uniform vec3 uRim; uniform float uRimW; uniform float uGrain; uniform float uTime;
uniform vec3 uFlatN; uniform vec3 uKey; uniform vec3 uFill;
varying vec2 vUv; varying vec3 vN; varying vec3 vWP;
${ti}
vec3 envSample(vec3 r) {
  vec2 e = vec2(atan(r.z, r.x) * 0.15915494 + 0.5, asin(clamp(r.y, -1.0, 1.0)) * 0.31830989 + 0.5);
  return texture2D(uEnv, e).rgb;
}
// All landing cards use image mode. Sample the original full-size cover once.
void main() {
  vec2 us = (vUv - 0.5) * uCoverStill.xy + 0.5;
  vec3 base = texture2D(uStill, us).rgb;
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vWP);
  float ndl = max(dot(N, uKey), 0.0), ndl0 = max(dot(uFlatN, uKey), 0.0);
  float nfl = max(dot(N, uFill), 0.0), nfl0 = max(dot(uFlatN, uFill), 0.0);
  float sk = clamp((ndl - ndl0) * 2.2 * uShade, -0.28, 0.28);
  float sf = clamp((nfl - nfl0) * 0.8 * uShade, -0.12, 0.12);
  vec3 shade = vec3(1.0 + sk) + vec3(0.67, 0.71, 1.0) * sf;
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  float fres = 0.04 + 0.96 * pow(1.0 - NdV, 5.0);
  float hl = min(pow(max(dot(R, uKey), 0.0), 60.0), 1.0);
  float bend = clamp((1.0 - dot(N, uFlatN)) * 40.0, 0.0, 1.0);
  vec3 film = 0.5 + 0.5 * cos(6.2831853 * (vec3(0.0, 0.33, 0.67) + (1.0 - NdV) * 2.4 + dot(N.xy, vec2(1.3, 0.9)) * 0.9));
  vec3 col = base * shade;
  col += min(envSample(R) * fres * 1.2 + vec3(hl) * 0.5, vec3(0.6)) * uGloss * uLift;
  col += clamp((film - 0.5) * bend * uHolo * 0.7, -0.15, 0.15) * uLift;
  // the sheet's structure, as a dot lattice, shown only in the bends
  vec2 fd = abs(fract(vUv * uSize / uSpacing + 0.5) - 0.5) * uSpacing;
  float dotA = 1.0 - smoothstep(uDotR - 0.6, uDotR + 0.6, length(fd));
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  vec3 ink = mix(vec3(1.0), vec3(0.0), smoothstep(0.35, 0.65, lum));
  float lw = dotA * uLattice * clamp(bend * 1.8 + uMotion * 0.5, 0.0, 1.0) * uLift;
  col = mix(col, ink, lw * 0.75);
  // fine blue film grain in sheet space, so it bends and moves with the picture
  if (uGrain > 0.0) {
  vec2 gp = floor(vUv * uSize * 0.8) + floor(uTime * 8.0) * vec2(17.0, 31.0);
  float gn = fract(sin(dot(gp, vec2(127.1, 311.7))) * 43758.5453);
  float ga = clamp(1.9 * gn - 0.62, 0.0, 1.0) * 0.55 * uGrain;
  col *= mix(vec3(1.0), vec3(0.16, 0.25, 0.65), ga);
  }
  float d = sdRound((vUv - 0.5) * uSize, uSize * 0.5, uRadius);
  // the card's frame travels with the bent sheet instead of staying behind as a flat outline
  col = mix(col, uRim, smoothstep(-uRimW - 0.5, -uRimW + 0.5, d) * step(0.001, uRimW));
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), clamp(0.5 - d, 0.0, 1.0));
  #include <colorspace_fragment>
}`, ii = `${curlGLSL}
varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); ${bendVertex} }`, ai = `
uniform vec2 uSize; uniform vec2 uPlane; uniform float uBlur; uniform float uOpacity; uniform float uRadius;
varying vec2 vUv;
${ti}
void main() {
  float d = sdRound((vUv - 0.5) * uPlane, uSize * 0.5, uRadius);
  gl_FragColor = vec4(0.0, 0.0, 0.0, uOpacity * (1.0 - smoothstep(-uBlur, uBlur, d)));
}`, oi = new Te(0.6, 1.8, 4).normalize(), si = new Te(-3, -1.5, 2).normalize(), ci = null, li = 0, ui = /* @__PURE__ */ new Set(), di = /* @__PURE__ */ new Set(), $ = { x: -1e6, y: -1e6, inWin: false, lastScroll: -1e9, lastMove: -1e9, active: null, cand: null, candSince: 0, raf: 0, installed: false }, fi = (e) => {
  let t2 = e.card.getBoundingClientRect();
  return [Yr(($.x - t2.left) / t2.width, 0, 1), Yr(($.y - t2.top) / t2.height, 0, 1)];
};
function Ar(e, t2, n, r, i) {
  let a = e.length, o = new Float32Array(a), s = n / 2, c = r / 2, l = Vr[i % 3], u = l * 12.9898, d = l * 78.233, f = 0.6, p = 1 / 0, m = -1 / 0;
  for (let n2 = 0; n2 < a; n2++) {
    let r2 = e[n2] / s, i2 = t2[n2] / c, a2 = Math.sin(r2 * 0.8 + i2 * 1.5 + 0.6) * f * 0.75;
    a2 += Math.cos(i2 * Math.PI * 0.42) * 0.4, a2 -= r2 * r2 * 0.12, a2 += $r((r2 + 1) * 1.5 + u, (i2 + 1) * 1.5 + d) * f * 1.5;
    let l2 = Xr(0.05, 1, r2) * Xr(-0.05, 1, -i2);
    a2 += Math.sin(l2 * Math.PI * 0.85) * 0.6, o[n2] = a2, a2 < p && (p = a2), a2 > m && (m = a2);
  }
  let h = m - p || 1, g = (p + m) / 2;
  for (let e2 = 0; e2 < a; e2++) o[e2] = (o[e2] - g) / h;
  return o;
}
function jr() {
  let e = document.createElement(`canvas`);
  e.width = 512, e.height = 256;
  let t2 = e.getContext(`2d`), n = t2.createLinearGradient(0, 0, 0, 256);
  n.addColorStop(0, `#20242e`), n.addColorStop(0.5, `#6a7180`), n.addColorStop(1, `#eef1f6`), t2.fillStyle = n, t2.fillRect(0, 0, 512, 256);
  let r = (e2, n2, r2, i) => {
    let a = t2.createRadialGradient(e2, n2, 0, e2, n2, r2);
    a.addColorStop(0, i), a.addColorStop(1, `rgba(0,0,0,0)`), t2.fillStyle = a, t2.fillRect(0, 0, 512, 256);
  };
  return r(130, 60, 130, `rgba(255,255,255,0.95)`), r(380, 120, 150, `rgba(150,180,255,0.55)`), r(300, 230, 130, `rgba(255,215,180,0.45)`), e;
}
function Mr() {
  if (ci && !ci.lost) return ci.users++, ci;
  try {
    let e = liftCanvas(), t2 = new ce({ canvas: e, antialias: true, alpha: true });
    t2.setClearColor(0, 0), t2.outputColorSpace = de, t2.toneMapping = 0, t2.setPixelRatio(1), t2.setSize(1, 1, false);
    let n = new fe(jr());
    n.colorSpace = de;
    let r = { renderer: t2, canvas: e, users: 1, w: 1, h: 1, env: n, unit: new Ce(1, 1), lost: false };
    return e.addEventListener(`webglcontextlost`, () => {
      r.lost = true;
    }), ci = r, r;
  } catch {
    return null;
  }
}
function Nr(e) {
  e.users--, !(e.users > 0) && (e.env.dispose(), e.unit.dispose(), e.renderer.dispose(), e.renderer.forceContextLoss?.(), ci === e && (ci = null));
}
function Pr(e, t2) {
  if (ui.delete(e), ui.add(e), !(t2 > 0)) return;
  let n = ui.size - t2;
  for (let t3 of ui) {
    if (n <= 0) break;
    t3 !== e && !t3.isHover() && (t3.hurry(), n--);
  }
}
function Fr() {
  di.size && !$.raf && ($.raf = requestAnimationFrame(Ir));
}
function Ir(e) {
  $.raf = 0;
  let t2 = null, point;
  if ($.inWin) for (let e2 of di) {
    if (!e2.nearby || !e2.enabled()) continue;
    let n = e2.root.getBoundingClientRect();
    if ($.x >= n.left && $.x <= n.right && $.y >= n.top && $.y <= n.bottom) {
      t2 = e2;
      point = [Yr(($.x-n.left)/n.width,0,1), Yr(($.y-n.top)/n.height,0,1)];
      break;
    }
  }
  if ($.active && $.active !== t2 && !$.active.focused && ($.active.close(), $.active = null), t2 && t2 !== $.active) {
    if ($.cand !== t2 && ($.cand = t2, $.candSince = e, t2.warm()), (performance.now() - $.lastMove < 150 || e - $.lastScroll > t2.intent()) && e - $.candSince >= t2.dwell()) {
      $.active && $.active.close(), $.active = t2;
      let [e2, n] = point;
      t2.open(e2, n);
    }
  } else t2 || ($.cand = null);
  if (t2 && $.active === t2) {
    let [e2, n] = point;
    t2.point(e2, n);
  }
  $.inWin && t2 && t2 !== $.active && Fr();
}
function Lr() {
  $.installed || t === void 0 || ($.installed = true, t.addEventListener(`pointermove`, (e) => {
    e.pointerType !== `touch` && ((e.clientX !== $.x || e.clientY !== $.y) && ($.lastMove = performance.now()), $.x = e.clientX, $.y = e.clientY, $.inWin = true, Fr());
  }, { passive: true }), document.documentElement.addEventListener(`pointerleave`, () => {
    $.inWin = false, Fr();
  }), t.addEventListener(`blur`, () => {
    $.inWin = false, Fr();
  }), t.addEventListener(`scroll`, () => {
    $.lastScroll = performance.now(), Fr();
  }, { passive: true, capture: true }));
}
// Scale the simulation clock only. Frame caps and input tracking use real time.
const PLAYBACK_RATE = 1.3;
const motionNow = () => performance.now() * PLAYBACK_RATE;

// Frame colour and width per palette: white 2px (light), blue 1px (blueprint), none (dark).
const lin = (c) => Math.pow(c / 255, 2.2);
const grainMotion = matchMedia('(prefers-reduced-motion: reduce)');
function rimUniforms(u, portrait) {
  const mode = currentMode();
  u.uGrain.value = mode === 'blueprint' && !grainMotion.matches ? 1 : 0;
  u.uTime.value = performance.now() / 1000;
  if (mode === 'blueprint') { u.uRim.value.set(lin(52), lin(77), lin(187)); u.uRimW.value = 1; }
  else if (mode === 'light') { u.uRim.value.set(1, 1, 1); u.uRimW.value = portrait ? 2 : 0; }
  else u.uRimW.value = 0;
}

export function mountSheet(n, r, u, index, portrait = false) {
  const e = n, images = Array.from(r.querySelectorAll("img")), l = { current: { ...options, image: images[0].src } };
  const d = null, g = false, p = false;
  let m = [], h = false;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const shared = { uCurl: { value: new De(0, 0, 1, 0) }, uCanvas: { value: new ge(1, 1) } };
  let cameraWidth, cameraHeight, cameraViewport;
  // Fade only the last, nearly flat part of the return. Keep the real image
  // opaque underneath, so the page background never leaks through the card.
  const grain = e.parentElement.querySelector('.bp-grain');
  let rest = 0;
  function blendRest(amount) {
    if (amount === rest) return;
    rest = amount;
    r.style.visibility = amount ? '' : 'hidden';
    const mix = amount * amount * (3 - 2 * amount);
    u.style.opacity = amount ? String(1 - mix) : '';
    if (grain) grain.style.opacity = amount ? String(.55 * mix) : '';
    if (amount) e.dataset.landing = '1';
    else delete e.dataset.landing;
  }
  function showCanvas(visible) {
    blendRest(0);
    if (visible) e.dataset.lifted = '1';
    else delete e.dataset.lifted;
    u.style.display = visible ? 'block' : 'none';
    r.style.visibility = visible ? 'hidden' : '';
  }
  if (!portrait) Lr();
  let _ = `css`, b = null, x = index % 3, S = null, C = null, w = null, T = null, E = null, D = null, O = null, k = null, A = 1.25, j = null, M = 0, N = 0, P = 0, F = 0, I = 0, ee = /* @__PURE__ */ new Float32Array(), L = /* @__PURE__ */ new Float32Array(), R = /* @__PURE__ */ new Float32Array(), ne = /* @__PURE__ */ new Float32Array(), z = /* @__PURE__ */ new Float32Array(), B = /* @__PURE__ */ new Float32Array(), re = /* @__PURE__ */ new Float32Array(), V = /* @__PURE__ */ new Float32Array(), H = /* @__PURE__ */ new Float32Array(), ie = /* @__PURE__ */ new Float32Array(), ae = 0, U = 0, W = 0, oe = null, se2 = null, ce2 = false, le2 = false, ue2 = true, fe2 = 0.5, pe2 = 0.5, K2 = 0, ve2 = 0, be2 = 0, xe2 = x * 3.1, we2 = 0, Ee2 = 0, Oe2 = 0, ke2 = false, Ae2 = 0, Me2 = false, Ne = false, Pe = 0, Fe = 0, Ie = 0, Le = ei(), Re = false, ze = false, Be = 0, Ve = false, q = false, He = g && Jr, Ue = n.clientWidth, We = n.clientHeight, Ge = new ResizeObserver(() => {
    if (n.clientWidth === Ue && n.clientHeight === We) return;
    Ue = n.clientWidth, We = n.clientHeight, ue2 = true;
    if (O && Ue && We) {
      O.dispose();
      O.image = paint(n, images, portrait);
      A = O.image.width / O.image.height;
      O.needsUpdate = true;
    }
    ce2 && it();
  });
  Ge.observe(n), m.push(() => Ge.disconnect());
  let Ke = (e2, t2) => {
    let n2 = Yr((t2 - ae - ie[e2] * W) / Ur, 0, 1);
    return H[e2] + (U - H[e2]) * n2 * n2 * (3 - 2 * n2);
  }, qe = (coverOnly = false) => {
    // Defer hover geometry and springs on touch. Opening with a mouse builds them on demand.
    if (portrait || (coverOnly && !w && !fine.matches)) { M = Math.max(1, Ue); N = Math.max(1, We); return; }
    if (!E || !S || w && Math.abs(Ue - M) < 0.5 && Math.abs(We - N) < 0.5) return;
    let e2 = !w, t2 = motionNow(), n2 = e2 ? 0 : Math.max(0, we2), r2 = e2 ? 0 : Ke(0, t2);
    M = Math.max(1, Ue), N = Math.max(1, We), F = 40, I = Math.max(10, Math.round(40 * N / M));
    let i = new Ce(M, N, F, I);
    i.attributes.position.setUsage(G), i.attributes.normal.setUsage(G);
    let a = i.attributes.position.array;
    P = i.attributes.position.count, oe = a, se2 = i.attributes.normal.array, ee = new Float32Array(P), L = new Float32Array(P), R = new Float32Array(P);
    for (let e3 = 0; e3 < P; e3++) ee[e3] = a[e3 * 3], L[e3] = a[e3 * 3 + 1], R[e3] = ee[e3] / M * 2.72 * 1.3 + L[e3] / N * 3.36 * 1.6;
    ne = Ar(ee, L, M, N, x), z = new Float32Array(P).fill(n2), B = new Float32Array(P), re = new Float32Array(P), V = new Float32Array(P), H = new Float32Array(P).fill(r2), ie = new Float32Array(P), ae = t2 - 1e6, U = r2, e2 ? (w = new me(i, E), w.frustumCulled = false, w.renderOrder = 1, S.add(w)) : (w.geometry.dispose(), w.geometry = i), ue2 = true;
  }, Je = (e2, n2) => {
    let r2 = Math.min(t.devicePixelRatio || 1, Math.max(0.5, l.current.maxPixelRatio)), i = Math.sqrt(Hr * 1e6 / Math.max(1, e2 * n2));
    return Math.max(0.5, Math.min(r2, i));
  }, Ye = async () => {
    let e2 = l.current;
    if (p || !e2.image || h) return;
    let t2 = Mr();
    if (t2) {
      b = t2;
      try {
        images.forEach((img) => { img.loading = 'eager'; });
        await Promise.all(images.map((img) => img.decode()));
        if (h) return;
        await preparePixels(n, images, portrait);
        if (h) return;
        let t3 = paint(n, images, portrait);
        if (O = new je(t3), O.colorSpace = de, O.anisotropy = Math.min(8, b.renderer.capabilities.getMaxAnisotropy()), O.needsUpdate = true, b.renderer.initTexture(O), A = t3.width / t3.height, g && (e2.videoPreload !== `hover` && (d.preload = `auto`), k = new Se(d), k.colorSpace = de), E = new _e({ uniforms: { ...shared, uStill: { value: O }, uVideo: { value: k || O }, uEnv: { value: b.env }, uVideoMix: { value: 0 }, uVideoDecode: { value: +!!k }, uCoverStill: { value: new De(1, 1, 0, 0) }, uCoverVideo: { value: new De(1, 1, 0, 0) }, uSize: { value: new ge(1, 1) }, uRadius: { value: e2.radius }, uLift: { value: 0 }, uShade: { value: e2.shading }, uGloss: { value: e2.gloss }, uHolo: { value: e2.holo }, uLattice: { value: e2.lattice }, uDotR: { value: e2.latticeDot }, uSpacing: { value: e2.latticeSpacing }, uMotion: { value: 0 }, uRim: { value: new Te(1, 1, 1) }, uRimW: { value: 0 }, uGrain: { value: 0 }, uTime: { value: 0 }, uFlatN: { value: new Te(0, 0, 1) }, uKey: { value: oi }, uFill: { value: si } }, vertexShader: ni, fragmentShader: ri, transparent: true }), E.toneMapped = false, D = new _e({ uniforms: { ...shared, uSize: { value: new ge(1, 1) }, uPlane: { value: new ge(1, 1) }, uBlur: { value: 6 }, uOpacity: { value: 0 }, uRadius: { value: e2.radius } }, vertexShader: ii, fragmentShader: ai, transparent: true, depthWrite: false }), D.toneMapped = false, S = new he(), C = new ye(Br, 1, 1, 1e4), T = new me(b.unit, D), T.frustumCulled = false, T.renderOrder = 0, S.add(T), qe(true), w && (b.renderer.compileAsync ? await b.renderer.compileAsync(S, C) : b.renderer.compile(S, C)), j = u.getContext(`2d`), !j) throw Error(`no 2d context`);
        if (!h) {
          _ = `gl`;

          if ($.active === ot) ot.open(...fi(ot));
        }
      } catch (err) {
        console.warn("Sheet hover unavailable", err);
        _ = `css`;
      }
    }
  }, prepare = prepareWhenIdle(Ye);
  m.push(prepare.cancel);
  let J = (e2, t2, n2, r2) => {
    let i = l.current;
    (i.liftFrom === `centre` || p) && (t2 = 0.5, n2 = 0.5);
    let a = motionNow();
    for (let e3 = 0; e3 < P; e3++) H[e3] = Ke(e3, a);
    let o = (t2 - 0.5) * M, s = (0.5 - n2) * N, c = Math.max(Math.hypot(M / 2 + Math.abs(o), N / 2 + Math.abs(s)), 1);
    for (let e3 = 0; e3 < P; e3++) {
      let t3 = Math.hypot(ee[e3] - o, L[e3] - s) / c;
      ie[e3] = r2 ? t3 : 1 - t3;
    }
    ae = a, U = e2, W = p ? 0 : i.lag;
  }, Ze = () => {
    q = false, !h && (Ve = true, ke2 && Qe());
  }, Qe = () => {
    !q && He && (q = true, d.requestVideoFrameCallback(Ze));
  }, $e = () => {
    !ke2 && g && l.current.hoverMode !== `image` && (ke2 = true, d.preload = `auto`, Qe(), d.play().catch(() => {
    }));
  }, et = () => {
    ke2 = false, d?.pause();
  }, tt = false, nt = 0, rt = (e2) => {
    tt = e2, g && l.current.hoverMode !== `image` && (t.clearTimeout(nt), e2 ? nt = t.setTimeout(() => {
      d.play().then(() => {
        tt && (d.style.opacity = `1`);
      }).catch(() => {
      });
    }, l.current.hoverMode === `now` ? 0 : 700) : (d.style.opacity = `0`, nt = t.setTimeout(() => {
      d.pause();
      try {
        d.currentTime = 0;
      } catch {
      }
    }, 400)));
  }, it = () => {
    Re = false, !Pe && !h && (Fe = performance.now(), Pe = requestAnimationFrame(ft));
  }, at = { isHover: () => le2, hurry: () => {
    if (le2 || !ce2) return;
    let e2 = motionNow();
    for (let t2 = 0; t2 < P; t2++) H[t2] = Ke(t2, e2);
    ae = e2, U = 0, W = 0, ze = true, it();
  } };
  m.push(() => {
    ui.delete(at);
  });
  let ot = { root: e.parentElement, card: n, focused: false, warm: () => {
    if (performance.now() - $.lastScroll > 100) prepare.now();
    g && l.current.videoPreload === `hover` && d.preload !== `auto` && (d.preload = `auto`);
  }, enabled: () => !h && !portrait && fine.matches && l.current.layout !== `stacked`, intent: () => Math.max(0, l.current.intent), dwell: () => Math.max(0, l.current.hoverDelay), open: (n2, r2) => {
    prepare.now();
    t.clearTimeout(Ie), e.dataset.open = `1`, e.style.zIndex = `2`, _ !== `gl` || !b || b.lost ? rt(true) : (qe(), ce2 || (ce2 = true, Me2 = true), ze = false, Pr(at, l.current.maxLifted), le2 = true, Oe2 = motionNow(), fe2 = n2, pe2 = r2, J(l.current.lift, n2, r2, true), l.current.hoverMode === `now` && $e(), it());
  }, close: () => {
    if (e.dataset.open = `0`, tt && (rt(false), e.style.zIndex = ``), !le2) return;
    let [n2, r2] = fi(ot);
    t.clearTimeout(Ie), Ie = t.setTimeout(() => {
      $.active !== ot && (le2 = false, et(), J(0, n2, r2, false), it());
    }, 90 / PLAYBACK_RATE);
  }, point: (e2, t2) => {
    fe2 = e2, pe2 = t2;
  } };
  // Skip layout reads for project cards well outside the viewport.
  const proximity = new IntersectionObserver(([entry]) => {
    ot.nearby = entry.isIntersecting;

    if (!portrait && $.inWin) Fr();
  }, { rootMargin: '160px' });
  proximity.observe(e);
  if (!portrait) di.add(ot);
  m.push(() => {
    proximity.disconnect();


    di.delete(ot), $.active === ot && ($.active = null), $.cand === ot && ($.cand = null);
  });
  let st = () => {
    e.matches(`:focus-visible`) && ot.enabled() && (ot.focused = true, $.active && $.active !== ot && $.active.close(), $.active = ot, ot.open(0.5, 0.5));
  }, ct = () => {
    ot.focused = false, $.active === ot && ($.active = null, ot.close());
  };
  if (!portrait) {
    e.addEventListener('focus', st);
    e.addEventListener('blur', ct);
    m.push(() => {
      e.removeEventListener('focus', st);
      e.removeEventListener('blur', ct);
    });
  }
  let lt = () => {
    ce2 = false, z.fill(0), B.fill(0), H.fill(0), U = 0, ae = motionNow() - 1e6, be2 = 0, K2 = ve2 = 0, ze = false, Re = false, ui.delete(at), Ne = true;
  }, ut = (e2, t2, n2) => {
    let r2 = l.current, i = 2 * Math.PI * r2.speed * (ze ? 2.5 : 1), a = i * i, o = 2 * (p || ze ? 1 : le2 ? r2.damping : .91) * i, steps = Math.max(2, Math.ceil(e2 * i / .25)), s = e2 / steps, c = t2 < ae + W + Ur;
    for (let e3 = 0; e3 < P; e3++) {
      let n3 = c ? Ke(e3, t2) : U, r3 = z[e3], i2 = B[e3];
      // Bound the integration step on dropped frames and fast card changes.
      for (let step = 0; step < steps; step++) {
        i2 += (a * (n3 - r3) - o * i2) * s;
        r3 += i2 * s;
      }
      z[e3] = r3;
      B[e3] = Yr(i2, -4e3, Gr);
    }
    let u2 = F + 1;
    for (let e3 = 0; e3 <= I; e3++) for (let t3 = 0; t3 <= F; t3++) {
      let n3 = e3 * u2 + t3, r3 = 0, i2 = 0;
      t3 > 0 && (r3 += z[n3 - 1], i2++), t3 < F && (r3 += z[n3 + 1], i2++), e3 > 0 && (r3 += z[n3 - u2], i2++), e3 < I && (r3 += z[n3 + u2], i2++), re[n3] = z[n3] + Wr * (r3 / i2 - z[n3]);
    }
    let f = 0, m2 = 0, h2 = 0;
    for (let e3 = 0; e3 < P; e3++) {
      let t3 = re[e3];
      z[e3] = t3, f += t3, m2 += Math.abs(B[e3]);
      let n3 = t3 < 0 ? -t3 : t3;
      n3 > h2 && (h2 = n3);
    }
    we2 = f / P, Ee2 = m2 / P;
    let _2 = Math.max(r2.lift, 1), v = Math.min(1, Ee2 / (_2 * 4));
    be2 += (v - be2) * Math.min(1, e2 * (ze ? 30 : 12));
    let y = Yr(we2 / _2, 0, 1.2), b2 = Math.min(1, y);
    xe2 += e2;
    let S2 = (p ? 0 : r2.crumple) * 60 * be2, C2 = (p ? 0 : r2.restWave) * b2, O2 = xe2 * 0.7 + x * 2, k2 = oe;
    for (let e3 = 0; e3 < P; e3++) {
      let t3 = z[e3] + ne[e3] * S2 + (C2 > 0 ? Math.sin(R[e3] + O2) * C2 : 0);
      V[e3] = t3, k2[e3 * 3 + 2] = t3;
      h2 = Math.max(h2, Math.abs(t3));
    }
    let j2 = se2, ee2 = M / F, L2 = N / I;
    for (let e3 = 0; e3 <= I; e3++) {
      let t3 = e3 > 0 ? e3 - 1 : e3, n3 = e3 < I ? e3 + 1 : e3;
      for (let r3 = 0; r3 <= F; r3++) {
        let i2 = r3 > 0 ? r3 - 1 : r3, a2 = r3 < F ? r3 + 1 : r3, o2 = e3 * u2 + r3, s2 = (V[e3 * u2 + a2] - V[e3 * u2 + i2]) / ((a2 - i2) * ee2), c2 = (V[t3 * u2 + r3] - V[n3 * u2 + r3]) / ((n3 - t3) * L2), l2 = 1 / Math.sqrt(s2 * s2 + c2 * c2 + 1);
        j2[o2 * 3] = -s2 * l2, j2[o2 * 3 + 1] = -c2 * l2, j2[o2 * 3 + 2] = l2;
      }
    }
    let te = w.geometry;
    te.attributes.position.needsUpdate = true, te.attributes.normal.needsUpdate = true;
    let H2 = le2 ? (0.5 - pe2) * 2 * r2.tilt * zr * b2 : 0, ie2 = le2 ? -(fe2 - 0.5) * 2 * r2.tilt * zr * b2 : 0, U2 = Math.min(1, e2 * 6);
    K2 += (H2 - K2) * U2, ve2 += (ie2 - ve2) * U2, w.rotation.set(K2, ve2, 0), le2 && !ke2 && r2.hoverMode === `settle` && t2 - Oe2 > 700 && y > 0.85 && $e();
    let ce3 = ke2 && g && d.readyState >= 2 && !d.paused, de2 = Ae2;
    if (Ae2 += (+!!ce3 - Ae2) * Math.min(1, e2 * (ce3 ? 6 : 9)), !ke2 && Ae2 < 3e-3 && Ae2 !== 0) {
      Ae2 = 0;
      try {
        d.currentTime = 0;
      } catch {
      }
    }
    let G2 = E.uniforms;
    G2.uLift.value = b2, G2.uShade.value = r2.shading, G2.uGloss.value = r2.gloss, G2.uHolo.value = r2.holo, G2.uLattice.value = p ? 0 : r2.lattice, G2.uDotR.value = r2.latticeDot, G2.uSpacing.value = Math.max(4, r2.latticeSpacing), G2.uMotion.value = be2, rimUniforms(G2, portrait), G2.uRadius.value = r2.radius, G2.uVideoMix.value = Ae2, G2.uSize.value.set(M, N), G2.uFlatN.value.set(0, 0, 1).applyQuaternion(w.quaternion);
    const aspect = M / N;
    if (A > aspect) G2.uCoverStill.value.set(aspect / A, 1, 0, 0);
    else G2.uCoverStill.value.set(1, A / aspect, 0, 0);
    let ge2 = Math.max(0, we2), _e2 = 6 + ge2 * 0.55, ye2 = M + _e2 * 4, Se2 = N + _e2 * 4;
    T.scale.set(ye2, Se2, 1), T.position.set(-ge2 * 0.18, -ge2 * 0.5, -0.5);
    let Ce2 = D.uniforms;
    Ce2.uSize.value.set(M, N), Ce2.uPlane.value.set(ye2, Se2), Ce2.uBlur.value = _e2, Ce2.uRadius.value = r2.radius, Ce2.uOpacity.value = r2.shadow * Math.min(1, ge2 / Math.max(12, _2 * 0.6));
    let Te2 = Math.abs(Ae2 - de2) > 1e-4, De2 = Ee2 > 0.3 || be2 > 2e-3 || c || ze || Te2 || Math.abs(H2 - K2) + Math.abs(ie2 - ve2) > 5e-4;
    (De2 || ke2 && (!He || n2) || C2 > 0.01) && (ue2 = true), Re = !De2 && (!ke2 || He);
    // Check the rendered surface (including crumple), not just spring height.
    // Reverse the blend if the pointer comes back before the handoff finishes.
    const flat = !c && h2 < 2.5 && Ee2 < 24 &&
      Math.abs(K2) + Math.abs(ve2) < .002 && Ae2 === 0;
    const elapsed = e2 / PLAYBACK_RATE;
    if (le2 && rest) blendRest(Math.max(0, rest - elapsed / .095));
    else if (!le2 && (flat || rest)) {
      blendRest(Math.min(1, rest + elapsed / .165));
      if (rest === 1) lt();
    }
    if (!le2 || rest) Re = false;
  }, dt = (scene = S) => {
    if (!b || !S || !C || !j) return;
    let e2 = l.current, n2 = Math.max(e2.bleed, Math.ceil(t.innerWidth * .033) + 12), r2 = M + n2 * 2, i = N + n2 * 2, a = Je(r2, i), o = Math.max(1, Math.round(r2 * a)), s = Math.max(1, Math.round(i * a));
    if (e2.activeBleed !== n2) {
      e2.activeBleed = n2;
      u.style.left = u.style.top = -n2 + 'px';
      u.style.width = u.style.height = 'calc(100% + ' + (2 * n2) + 'px)';
    }
    (u.width !== o || u.height !== s) && (u.width = o, u.height = s);
    // Only update the perspective matrix when geometry changes.
    if (scene === S && (cameraWidth !== r2 || cameraHeight !== i || cameraViewport !== t.innerHeight)) {
      cameraWidth = r2;
      cameraHeight = i;
      cameraViewport = t.innerHeight;
      const distance = cameraViewport / 2 / Math.tan(Br / 2 * zr);
      C.position.set(0, 0, distance);
      C.fov = 2 * Math.atan(i / 2 / distance) / zr;
      C.aspect = r2 / i;
      C.near = distance * .1;
      C.far = distance * 3;
      C.updateProjectionMatrix();
    }
    shared.uCanvas.value.set(r2, i);
    let d2 = b.renderer;
    (b.w < o || b.h < s) && (b.w = Math.max(b.w, o), b.h = Math.max(b.h, s), d2.setSize(b.w, b.h, false)), d2.setViewport(0, 0, o, s), d2.setScissor(0, 0, o, s), d2.setScissorTest(true), d2.render(scene, C), d2.setScissorTest(false), j.globalCompositeOperation = "copy", j.drawImage(b.canvas, 0, b.h - s, o, s, 0, 0, o, s), ue2 = false;
  }, ft = (t2) => {
    Pe = requestAnimationFrame(ft);
    if (document.documentElement.classList.contains('hero-handoff')) { Fe = t2; return; }
    let n2 = l.current;
    if (n2.frameCap && !Le(t2, n2.frameCap)) return;
    if (Re && !Ve && !Me2 && !Ne && b && !b.lost) {
      let e2 = n2.idleFps;
      if (e2 > 0 && t2 - Be < 1e3 / e2 - 2) return;
    }
    let i = Math.max(0, Math.min(0.05, (t2 - Fe) / 1e3));
    Fe = t2, Be = t2;
    let a = Ve;
    Ve = false;
    if (!b || b.lost || _ !== 'gl') {
      cancelAnimationFrame(Pe);
      Pe = 0;
      _ = 'css';
      ce2 = false;
      showCanvas(false);
      return;
    }
    qe();
    ut(i * PLAYBACK_RATE, t2 * PLAYBACK_RATE, a);
    if (Ne) {

      showCanvas(false);
      if (e.dataset.open !== '1') e.style.zIndex = '';
      Ne = Me2 = false;
    } else {
      if (ue2 || Me2) dt();
      if (Me2) { showCanvas(true); Me2 = false; }
    }
    if (!ce2) { cancelAnimationFrame(Pe); Pe = 0; }
  };
  return () => {
    blendRest(0);
    h = true, Pe && cancelAnimationFrame(Pe), Pe = 0, t.clearTimeout(Ie), t.clearTimeout(nt), m.forEach((e2) => e2()), d && (d.pause(), d.style.opacity = `0`), e.dataset.open = `0`, e.style.zIndex = ``, r.style.visibility = ``, delete e.dataset.lifted, u.style.display = `none`, w?.geometry.dispose(), E?.dispose(), D?.dispose(), O?.dispose(), k?.dispose(), b && Nr(b), b = null;
  };
}
