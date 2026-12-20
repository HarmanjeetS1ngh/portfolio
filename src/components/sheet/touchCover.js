import FoldWorker from './fold.worker.js?worker&inline';
import { currentMode } from '../../landingTheme.js';
import { coverFragment } from './curl.js';
import { paint, preparePixels } from './paint.js';
import { prepareWhenIdle } from './idle.js';

// Draw directly into the page on desktop and touch. No per-frame texture copies.
const vertex = `#version 300 es
out vec2 vUv;
void main() {
  const vec2 vertices[6] = vec2[6](vec2(0,1),vec2(0,0),vec2(1,1),
                                    vec2(0,0),vec2(1,0),vec2(1,1));
  vUv = vertices[gl_VertexID];
  gl_Position = vec4(2.0*vUv - 1.0, 0.0, 1.0);
}`;
const fragment = `#version 300 es
precision highp float;
precision highp sampler2D;
#define varying in
#define texture2D texture
out vec4 color;
` + coverFragment.replaceAll('gl_FragColor', 'color').replace('#include <colorspace_fragment>', `
  // Match #bp-duo in sRGB, including its clamped grayscale stage.
  if (uRimW == 1.0 && uDark < 0.5) {
    float gray = clamp(dot(color.rgb, vec3(.33,.59,.11)), 0.0, 1.0);
    color.rgb = mix(vec3(.165,.247,.651), vec3(.965,.973,1.), gray);
  }
  color.rgb *= color.a;
`);


export function mountCover(card, cover, portrait) {
  if (!window.OffscreenCanvas || !window.createImageBitmap || !HTMLCanvasElement.prototype.transferControlToOffscreen)
    return localCover(card,cover,portrait);
  const images = Array.from(cover.querySelectorAll('img'));
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.className = 'fold-canvas';
  canvas.style.display = 'block';
  canvas.style.opacity = '0';
  let worker, local, disposed, ready, busy, pending, showing = false, revision = 0, key;
  function show(on) {
    if (showing === on) return;
    showing = on;
    if (on) card.dataset.curled = '1';
    else delete card.dataset.curled;
    canvas.style.opacity = on ? '1' : '0';
  }
  function fallback() {
    if (disposed || local) return;
    show(false);
    sizes.disconnect();
    worker?.terminate();
    canvas.remove();
    local = localCover(card,cover,portrait);
  }
  function submit(frame) {
    if (busy) { pending = frame; return; }
    busy = true;
    worker.postMessage(frame);
  }
  function render(amount,x,y,vh) {
    if (local) return local.render(amount,x,y,vh);
    if (!amount || !ready || card.dataset.lifted === '1') {
      pending = null;
      show(false);
      return false;
    }
    submit({amount,x,y,vh,mode:currentMode()});
    show(true);
    return true;
  }
  async function resize() {
    if (disposed || local) return;
    const w = card.clientWidth, h = card.clientHeight;
    const pad = Math.max(80, Math.ceil(innerWidth*.034)+34);
    const cw = w+2*pad, ch = h+2*pad;
    const ratio = Math.max(.5,Math.min(devicePixelRatio||1,2.5,Math.sqrt(3e6/(cw*ch))));
    const next = [w,h,pad,ratio].join('/');
    if (!w || !h || next === key) return;
    key = next;
    const id = ++revision;
    ready = false;
    pending = null;
    show(false);
    try {
      await preparePixels(card,images,portrait);
      if (disposed || local || id !== revision) return;
      // ImageBitmap ignores UNPACK_FLIP_Y_WEBGL. Flip once during creation.
      const bitmap = await createImageBitmap(paint(card, images, portrait),{imageOrientation:'flipY'});
      if (disposed || local || id !== revision) { bitmap.close(); return; }
      canvas.style.left = canvas.style.top = -pad+'px';
      canvas.style.width = canvas.style.height = 'calc(100% + '+2*pad+'px)';
      worker.postMessage({bitmap,w,h,cw,ch,ratio,revision:id,x:0,y:0,vh:innerHeight,amount:0,mode:currentMode()},[bitmap]);
    } catch { fallback(); }
  }
  const sizes = new ResizeObserver(resize);
  const prepare = prepareWhenIdle(async () => {
    try {
      images.forEach(img => {img.loading='eager'});
      await Promise.all(images.map(img=>img.decode()));
      if (disposed) return;
      worker = new FoldWorker();
      worker.onerror = fallback;
      worker.onmessage = ({data}) => {
        if (disposed || local) return;
        if (data === 'lost') return fallback();
        if (data === 'frame') {
          busy = false;
          if (pending) { const next = pending; pending = null; submit(next); }
        } else if (data === revision) ready = true;
      };
      const target = canvas.transferControlToOffscreen();
      worker.postMessage({canvas:target,vertex,fragment,portrait},[target]);
      card.append(canvas);
      sizes.observe(card);
      await resize();
    } catch { fallback(); }
  });
  return {render, dispose() {
    disposed = true;
    prepare.cancel();
    sizes.disconnect();
    worker?.terminate();
    local?.dispose();
    show(false);
    canvas.remove();
  }};
}

function compile(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  return program;
}

function localCover(card, cover, portrait) {
  const images = Array.from(cover.querySelectorAll('img'));
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  let gl, program, texture, curl, dark, rimColor, rimWidth, disposed, ready, showing = false;
  let width, height, ratio, pad;
  function show(next) {
    if (showing === next) return;
    showing = next;
    if (next) card.dataset.curled = '1';
    else delete card.dataset.curled;
    canvas.style.opacity = next ? '1' : '0';

  }
  // Same frame as the CSS rim: white 2px (light), blue 1px (blueprint). Drawn here so it bends with the cover.
  function setPalette() {
    const mode = currentMode();
    gl.uniform1f(dark, mode === 'dark' ? 1 : 0);
    if (mode === 'blueprint') { gl.uniform3f(rimColor, 52 / 255, 77 / 255, 187 / 255); gl.uniform1f(rimWidth, 1); }
    else { gl.uniform3f(rimColor, 1, 1, 1); gl.uniform1f(rimWidth, portrait ? 2 : 0); }
  }
  function setBuffer() {
    const bw = Math.round((width + 2*pad) * ratio);
    const bh = Math.round((height + 2*pad) * ratio);
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    gl.viewport(0, 0, bw, bh);
    gl.enable(gl.SCISSOR_TEST);
  }
  function render(amount, x, y, vh) {
    if (!amount || !ready || card.dataset.lifted === '1') {
      show(false);
      return false;
    }
    // Only shade visible rows plus a guard band for compositor scrolling.
    // WebGL's origin is at the bottom of the drawing buffer.
    const half = canvas.height * .5;
    const bottom = Math.max(0, Math.floor(half + (y - vh*.5 - 96)*ratio));
    const top = Math.min(canvas.height, Math.ceil(half + (y + vh*.5 + 96)*ratio));
    gl.scissor(0, bottom, canvas.width, Math.max(0, top-bottom));
    gl.uniform4f(curl, x, y, vh, amount);
    setPalette();
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    show(true);
    return true;
  }
  function upload(image) {
    // The 2D composite already contains display-ready sRGB values.
    if (texture) gl.deleteTexture(texture);
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext) gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    const levels = 1 + Math.floor(Math.log2(Math.max(image.width, image.height)));
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, image.width, image.height);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);

  }
  function resize() {
    if (!program || disposed) return;
    const w = card.clientWidth, h = card.clientHeight;
    if (!w || !h) return;
    const bleed = Math.max(80, Math.ceil(innerWidth * .034) + 34);
    const cw = w + 2*bleed, ch = h + 2*bleed;
    const dpr = Math.max(.5, Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(3e6 / (cw*ch))));
    if (width === w && height === h && dpr === ratio && pad === bleed) return;
    if (width !== w || height !== h) {
      upload(paint(card, images, portrait));
    }
    width = w; height = h; ratio = dpr; pad = bleed;
    canvas.style.left = canvas.style.top = -pad + 'px';
    canvas.style.width = canvas.style.height = 'calc(100% + ' + (2*pad) + 'px)';
    setBuffer();
    gl.uniform2f(gl.getUniformLocation(program,'uCanvas'), cw, ch);
    gl.uniform2f(gl.getUniformLocation(program,'uSize'), w, h);
    // Compile the draw pipeline and allocate backing storage before the first scroll.
    gl.scissor(0, 0, canvas.width, canvas.height);
    gl.uniform4f(curl, 0, 0, innerHeight, 0);
    setPalette();
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.flush();
    ready = true;
    show(false);
  }
  function init() {
    if (disposed) return;
    gl = canvas.getContext('webgl2', {
      alpha: true, depth: false, stencil: false, antialias: false, // full-canvas quad: MSAA costs GPU memory and changes no pixel
      premultipliedAlpha: true
    });
    if (!gl) throw Error('WebGL2 unavailable');
    program = compile(gl);
    gl.disable(gl.BLEND);

    curl = gl.getUniformLocation(program,'uCurl');
    dark = gl.getUniformLocation(program,'uDark');
    rimColor = gl.getUniformLocation(program,'uRim');
    rimWidth = gl.getUniformLocation(program,'uRimW');
    gl.uniform1f(gl.getUniformLocation(program,'uCorner'), portrait ? 1 : 2);
    texture = null;
    width = 0;
    resize();
    sizes.observe(card);
    canvas.className = 'fold-canvas';
    canvas.style.display = 'block';
    canvas.style.opacity = '0';
    card.append(canvas);

  }
  function fail() {
    ready = false;
    show(false);
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    ready = false;
    program = null;
    show(false);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    try { init(); } catch { fail(); }
  });
  const sizes = new ResizeObserver(() => {
    try { resize(); } catch { fail(); }
  });
  const prepare = prepareWhenIdle(() => {

    // A lazy image that is still far away would otherwise not load yet.
    images.forEach(img => { img.loading = 'eager'; });
    return Promise.all(images.map(img => img.decode())).then(() => !disposed && preparePixels(card, images, portrait)).then(init).catch(fail);
  });
  return { render, dispose() {
    disposed = true;
    prepare.cancel();
    sizes.disconnect();
    show(false);
    canvas.remove();
    if (gl && !gl.isContextLost()) {
      if (texture) gl.deleteTexture(texture);
      if (program) gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  }};
}
