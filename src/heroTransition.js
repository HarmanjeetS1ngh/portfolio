import { projects } from './config.js';
import { currentMode } from './landingTheme.js';

const timing = { duration: 900, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'both' };
const plain = e => !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
const canFly = () => !!Element.prototype.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
const block = e => e.preventDefault();
let current;

function node(tag, css, parent, src) {
  const item = document.createElement(tag);
  item.style.cssText = css;
  if (src) { item.alt = ''; item.src = src; }
  parent.appendChild(item);
  return item;
}

function clear(run) {
  if (!run || run !== current) return;
  clearTimeout(run.timer);
  run.root.remove();
  if (run.hidden) run.hidden.style.visibility = run.visibility;
  document.documentElement.classList.remove('hero-handoff');
  window.removeEventListener('wheel', block);
  window.removeEventListener('touchmove', block);
  current = null;
}

function build(project, opening, color) {
  const root = node('div', 'position:fixed;inset:0;z-index:2147483000;isolation:isolate;overflow:hidden;touch-action:none', document.body);
  root.setAttribute('aria-hidden','true');
  const backdrop = node('div', 'position:absolute;inset:0;background:'+color, root);
  const frame = node('div', 'transform-origin:0 0;will-change:transform', root);
  frame.className = 'project-cover-frame';
  const layers = [];
  function layer(filter) {
    const box = node('div','position:absolute;inset:0;'+filter, frame);
    const bg = node('img','display:block;width:100%;height:100%;object-fit:cover', box, project.image);
    let mock;
    if (project.mockup) {
      const wrapper = node('div','position:absolute;inset:0;display:flex;align-items:center;justify-content:center',box);
      const size = project.mockupWidth ? 'width:'+(project.heroMockupWidth || project.mockupWidth) : 'height:'+(project.mockupHeight || '78%');
      mock = node('img','display:block;'+size,wrapper,project.mockup);
      mock.className = `project-mockup mock-${project.slug}`;
    }
    layers.push({ bg, mock });
    return box;
  }
  layer('');
  const duo = currentMode() === 'blueprint' ? layer('filter:url(#bp-duo)') : null;
  if (duo) duo.style.opacity = opening ? '1' : '0';
  const run = { root, frame, backdrop, duo, project, layers, opening, hero:frame.getBoundingClientRect() };
  current = run;
  document.documentElement.classList.add('hero-handoff');
  window.addEventListener('wheel', block, { passive:false });
  window.addEventListener('touchmove', block, { passive:false });
  run.timer = setTimeout(() => clear(run), 5500);
  return run;
}

// The frame changes aspect ratio. Precompute inverse scales for its contents
// so photographs keep object-fit:cover and mockups stay proportional throughout.
export function flightFrames(hero, card, project, imageRatio, mockRatio, opening, compact = false) {
  const frames = [], backgrounds = [], mockups = [];
  const mockWidth = (w,h,portion) => project.mockupWidth ? w * portion :
    Math.min(w, h * parseFloat(project.mockupHeight || '78%') / 100 * mockRatio);
  const a = parseFloat(project.mockupWidth || '100%') / 100;
  const b = parseFloat(project.heroMockupWidth || project.mockupWidth || '100%') / 100;
  const fullMock = mockWidth(hero.width, hero.height, b);
  const fullImage = Math.max(hero.width, hero.height * imageRatio);
  for (let i=0; i<=40; i++) {
    const t = opening ? 1 - i/40 : i/40;
    const w = hero.width + (card.width - hero.width)*t;
    const h = hero.height + (card.height - hero.height)*t;
    const sx = w/hero.width, sy = h/hero.height;
    const x = (card.left - hero.left)*t, y = (card.top - hero.top)*t;
    frames.push({ transform: `translate3d(${x}px,${y}px,0) scale(${sx},${sy})` });
    const cover = Math.max(w, h * imageRatio) / fullImage;
    // On phones the same contained image sits inside both 16:9 frames.
    // Match their heights even when the browser rounds a fractional CSS pixel.
    const mock = compact ? sy : mockWidth(w,h,b+(a-b)*t) / fullMock;
    backgrounds.push({ transform: `scale(${cover/sx},${cover/sy})` });
    mockups.push({ transform: `scale(${mock/sx},${mock/sy})` });
  }
  return { frames, backgrounds, mockups };
}

function fly(run, media, card) {
  const { hero, frame, project, opening, layers, duo, backdrop } = run;
  const ratio = img => img?.naturalWidth / img?.naturalHeight || 1;
  const bg = media.querySelector('.work-img');
  const mock = media.querySelector('.work-mockup');
  const imageRatio = ratio(bg?.naturalWidth ? bg : layers[0].bg);
  const plan = flightFrames(hero, card, project, imageRatio,
    ratio(mock?.naturalWidth ? mock : layers[0].mock), opening,
    getComputedStyle(frame).getPropertyValue('--compact-cover').trim() === '1');
  for (const layer of layers) {
    // Keep uncropped pixels available as the frame changes aspect.
    const width = Math.max(hero.width, hero.height * imageRatio);
    const height = width / imageRatio;
    Object.assign(layer.bg.style, { position:'absolute', maxWidth:'none', width:width+'px', height:height+'px',
      left:(hero.width-width)/2+'px', top:(hero.height-height)/2+'px' });
    layer.bg.animate(plan.backgrounds, timing);
    layer.mock?.animate(plan.mockups, timing);
  }
  // Use the same timeline as the frame. Hold the page behind an opaque
  // backdrop until the cover has completed a quarter of its travel.
  backdrop.animate(opening ? [{opacity:0}, {opacity:1}] :
    [{opacity:1}, {opacity:1}, {opacity:.75}, {opacity:.18}, {opacity:0}], timing);
  duo?.animate([{opacity:opening ? 1 : 0}, {opacity:opening ? 0 : 1}], timing);
  // Preserve the lifted card without reading its pixels back to the CPU.
  const hover = opening && media.querySelector('.sheet-card[data-lifted="1"] canvas:not(.fold-canvas)');
  if (hover && hover.width && hover.height) {
    const box = hover.getBoundingClientRect();
    const snap = node('canvas', `position:absolute;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;max-width:none`, run.root);
    snap.width = hover.width; snap.height = hover.height;
    snap.getContext('2d')?.drawImage(hover,0,0);
    snap.animate([{opacity:1},{opacity:0}], {duration:220, easing:'ease-out', fill:'both'});
  }
  run.hidden = media;
  run.visibility = media.style.visibility;
  media.style.visibility = 'hidden';
  return frame.animate(plan.frames, timing).finished;
}

export const hasHeroTransition = () => !!current?.opening;
export async function endHeroTransition() {
  const run = current;
  if (!run?.opening || run.ending) return;
  run.ending = true;
  await nextFrame();
  if (run !== current) return;
  await run.root.animate([{opacity:1},{opacity:0}], {duration:110, fill:'both'}).finished.catch(() => {});
  clear(run);
}

export async function openProject(e, project) {
  if (!plain(e) || !canFly()) return;
  const media = e.currentTarget.querySelector('.work-media');
  if (!media) return;
  e.preventDefault();
  if (current) return;
  const card = media.getBoundingClientRect();
  if (!card.width || !card.height) { window.location.hash = project.href; return; }
  const style = getComputedStyle(media.closest('.landing-surface') || media);
  const run = build(project, true, style.getPropertyValue('--color-main').trim() || '#1C1B19');
  try {
    await fly(run, media, card);
  } catch {
    if (current !== run) return;
    clear(run);
    window.location.hash = project.href;
    return;
  }
  if (current === run) window.location.hash = project.href;
}

// The hash router owns the return so Back, the dock and browser history
// use a single flight. Cancel the native anchor before any asynchronous work.
export function closeProject(e) {
  if (!plain(e)) return;
  e.preventDefault();
  if (!current) window.location.hash = '#/';
}

export function routeChanged(route, previous, mount) {
  if (current && (!current.opening || current.project.href !== '#' + route)) clear(current);
  const project = projects.find(p => p.href === previous);
  if (route !== '/' || !project || !canFly() || !document.querySelector('.case-study')) {
    mount();
    return;
  }
  const style = getComputedStyle(document.querySelector('.case-study'));
  const run = build(project, false, style.getPropertyValue('--color-main').trim() || style.backgroundColor);
  const cover = document.querySelector('.hero-cover')?.getBoundingClientRect();
  returnToCard(run, mount, !cover || Math.abs(cover.top - run.hero.top) > 2)
    .catch(() => clear(run));
}

async function returnToCard(run, mount, scrolled) {
  // Fade in over the old case, never over the landing page. Only commit
  // the route under a fully opaque cover, including on slow image decodes.
  if (scrolled) {
    run.root.style.opacity = '0';
    try {
      await Promise.race([
        Promise.all(run.layers.flatMap(({bg, mock}) => [bg, mock].filter(Boolean)
          .map(img => img.decode?.().catch(() => {})))),
        new Promise(resolve => setTimeout(resolve, 240)),
      ]);
      if (run !== current) return;
      await run.root.animate([{opacity:0},{opacity:1}], {duration:180, easing:'ease-out'}).finished;
    } catch {
      // If animation is interrupted, commit only if this is still the active route.
    }
    if (run !== current) return;
    run.root.style.opacity = '1';
  }
  mount();
  let media;
  for (let i=0; i<90 && run === current && !media; i++) {
    await nextFrame();
    media = document.querySelector(`#selected-work a[href="${run.project.href}"] .work-media`);
  }
  if (run !== current) return;
  if (!media) return clear(run);
  media.scrollIntoView({ block:'center', behavior:'instant' });
  const panel = document.getElementById('landing-scroll');
  if (!panel) window.__lenis?.scrollTo(window.scrollY, { immediate:true, force:true });
  const images = [...media.querySelectorAll('img')];
  for (const image of images) image.loading = 'eager';
  await Promise.race([
    Promise.all(images.map(image => image.decode?.().catch(() => {}))),
    new Promise(resolve => setTimeout(resolve, 240)),
  ]);
  await nextFrame();
  if (current !== run) return;
  const card = media.getBoundingClientRect();
  if (!card.width || !card.height) return clear(run);
  await fly(run, media, card);
  clear(run);
}
