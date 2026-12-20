import { landingTarget, landingY } from '../../landingScroll.js';
// Shared velocity envelope for all project covers. Both scroll directions
// produce the same curl, strongest at the two horizontal viewport edges.
export function nextCurl(strength, deltaY, seconds) {
  const dt = Math.max(1 / 240, Math.min(.1, seconds));
  const target = .03375 * Math.min(1, Math.abs(deltaY) / (800 * dt));
  const response = target > strength ? .025 : .175;
  return target + (strength - target) * Math.exp(-dt / response);
}

// Keep the entrance on the compositor, independent of scroll velocity.
export function scrollReveal(delay, ease, reduce) {
  if (reduce) return {};
  return {
    'data-scroll-reveal': '',
    onViewportEnter: ({ target }) => {
      if (target.hasAttribute('data-arrived')) return;
      target.setAttribute('data-arrived', '');
      if (document.documentElement.classList.contains('hero-handoff')) return;
      target.animate?.([
        { opacity: .001, transform: 'translate3d(0,24px,0)' },
        { opacity: 1, transform: 'translate3d(0,0,0)' },
      ], { duration: 600, delay: delay * 1000, easing: 'cubic-bezier(' + ease.join(',') + ')', fill: 'backwards' });
    },
    viewport: { once: true, margin: '0px 0px 48px 0px' },
  };
}

const covers = new Map();
const nearby = new Map();
let target, lastY, lastTime, id = 0, strength = 0;
const observer = new IntersectionObserver(entries => {
  for (const { target: element, isIntersecting } of entries) {
    const state = covers.get(element);
    if (!state) continue;
    if (isIntersecting) nearby.set(element, state);
    else {
      nearby.delete(element);
      state.render(0);
    }
  }
}, { rootMargin: '400px 0px' });

function wake() {
  if (!id) id = requestAnimationFrame(update);
}
function update(now) {
  id = 0;
  const y = landingY();
  const elapsed = lastTime && now-lastTime < 80 ? Math.max(1, now-lastTime) : 1000/60;
  if (document.documentElement.classList.contains('hero-handoff')) {
    lastY = y;
    lastTime = now;
    strength = 0;
    return;
  }
  const delta = y-lastY;
  const previous = strength;
  strength = nextCurl(strength, delta, elapsed/1000);
  lastY = y;
  lastTime = now;
  if (strength < .0001) strength = 0;
  if (!strength && !previous) return;
  const vh = window.innerHeight, vw = document.documentElement.clientWidth;
  for (const [element, state] of nearby) state.box = element.getBoundingClientRect();
  for (const state of nearby.values()) {
    const r = state.box;
    const visible = r.bottom > -80 && r.top < vh+80 && r.width && r.height;
    state.render(visible ? strength : 0, r.left+r.width/2-vw/2,
      r.top+r.height/2-vh/2, vh, r);
  }
  if (strength) wake();
}
export function watchCurl(element, render) {
  if (!covers.size) {
    target = landingTarget();
    lastY = landingY();
    target.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
  }
  covers.set(element, {render});
  observer.observe(element);
  return () => {
    observer.unobserve(element);
    nearby.delete(element);
    covers.delete(element);
    if (covers.size) return;
    target.removeEventListener('scroll', wake);
    target = undefined;
    window.removeEventListener('resize', wake);
    cancelAnimationFrame(id);
    id = lastTime = strength = 0;
  };
}

// All positions are CSS pixels relative to the viewport centre. The flat
// cover pass samples the exact circular profile per fragment. The raised
// sheet uses its inverse in projected space to retain the existing lighting.
export const curlGLSL = `
uniform vec4 uCurl;
uniform vec2 uCanvas;
float horizontalScale(float localY) {
  float v = clamp(2.0 * (uCurl.y - localY) / max(1.0, uCurl.z), -1.0, 1.0);
  return 1.0 - uCurl.w * (1.0 - sqrt(max(0.0, 1.0 - v*v)));
}
`;

export const bendVertex = `
if (uCurl.w > 0.0) {
  vec2 px = gl_Position.xy / gl_Position.w * uCanvas * 0.5;
  float bent = (px.x + uCurl.x) / horizontalScale(px.y) - uCurl.x;
  gl_Position.x = 2.0 * bent * gl_Position.w / uCanvas.x;
}
`;

export const coverVertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const coverFragment = curlGLSL + `
varying vec2 vUv;
uniform vec2 uSize;
uniform sampler2D uStill;
uniform float uCorner;
uniform float uDark;
uniform vec3 uRim; uniform float uRimW;
void main() {
  vec2 px = (vUv - 0.5) * uCanvas;
  px.x = (px.x + uCurl.x) * horizontalScale(px.y) - uCurl.x;
  vec2 q = abs(px) - uSize * 0.5 + uCorner;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uCorner;
  float aa = max(0.25, 0.5 * fwidth(d));
  float inside = 1.0 - smoothstep(-aa, aa, d);
  // Only the light CSS cover has a 2px white border. Dark covers end at
  // the image edge, including antialiasing, with a separate black shadow.
  float border = uDark > 0.5 || uCorner < 1.5 ? 0.0 : uRimW;
  float frame = inside;
  inside = 1.0 - smoothstep(-border-aa, -border+aa, d);
  vec3 coverColor = texture2D(uStill, px / uSize + 0.5).rgb;
  float alpha = frame;
  vec3 rgb = coverColor * inside + uRim * max(frame - inside, 0.0);
  gl_FragColor = vec4(rgb / max(alpha, 0.00001), alpha);
  #include <colorspace_fragment>
}
`;
