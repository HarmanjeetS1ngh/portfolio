import { navigate } from './navigation.js';
import { projects } from './config.js';

let active;
const blockScroll = event => event.preventDefault();

export function coverSize(project) {
  return project.mockupWidth
    ? { width: project.heroMockupWidth || project.mockupWidth, height: 'auto' }
    : { height: project.mockupHeight || '78%', width: 'auto' };
}

function release(run) {
  if (!run || active !== run) return;
  active = null;
  clearTimeout(run.timeout);
  window.removeEventListener('wheel', blockScroll);
  window.removeEventListener('touchmove', blockScroll);
  window.removeEventListener('portfolio:routechange', run.interrupt);
  window.removeEventListener('pagehide', run.cancel);
  run.stage.remove();
}

export function incomingCase(slug) {
  return active?.committed && active.href === '/work/' + slug ? active : null;
}

// Release only after React mounted the matching cover and decoded both images.
export async function revealCase(run) {
  if (!run || run !== active || run.revealing) return;
  run.revealing = true;
  await new Promise(resolve => requestAnimationFrame(resolve));
  if (active !== run) return;
  try {
    await run.stage.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 150, easing: 'ease-out', fill: 'forwards',
    }).finished;
  } catch {
    // An interrupted fade should never leave an input-blocking layer.
  } finally {
    release(run);
  }
}

function makeStage(project, background) {
  const stage = document.createElement('div');
  stage.className = 'case-change';
  stage.style.backgroundColor = background;
  stage.setAttribute('aria-hidden', 'true');
  const art = document.createElement('div');
  art.className = 'case-change-art project-cover-frame';
  const images = [];
  function add(src, size) {
    const image = document.createElement('img');
    image.alt = '';
    image.decoding = 'async';
    image.fetchPriority = 'high';
    Object.assign(image.style, size);
    image.src = src;
    images.push(image);
    art.appendChild(image);
  }
  add(project.image, { position:'absolute', inset:'0', width:'100%', height:'100%', objectFit:'cover' });
  if (project.mockup) {
    add(project.mockup, { position:'relative', ...coverSize(project) });
    images[1].className = `project-mockup mock-${project.slug}`;
  }
  stage.appendChild(art);
  document.body.appendChild(stage);
  return { stage, art, images, href:project.href };
}

// Footer cartridges stay where they are. Only the incoming cover moves.
// Keep the URL unchanged until the opaque stage can hide the router's scroll reset.
export async function openNextCase(event) {
  if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey ||
      event.metaKey || event.shiftKey || !Element.prototype.animate ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const link = event.currentTarget;
  const project = projects.find(p => p.href === link.getAttribute('href'));
  const page = link.closest('.case-study');
  if (!project || !page || project.href === window.location.pathname) return;
  event.preventDefault();
  if (active) return;
  const run = makeStage(project, getComputedStyle(page).backgroundColor);
  active = run;
  run.cancel = () => release(run);
  run.interrupt = () => {
    if (!run.committed || window.location.pathname !== run.href) release(run);
  };
  window.addEventListener('portfolio:routechange', run.interrupt);
  window.addEventListener('pagehide', run.cancel);
  window.addEventListener('wheel', blockScroll, { passive:false });
  window.addEventListener('touchmove', blockScroll, { passive:false });
  function fallback() {
    if (active !== run) return;
    release(run);
    if (!run.committed) navigate(run.href);
  }
  run.timeout = setTimeout(fallback, 4500);
  try {
    await Promise.all(run.images.map(image => image.decode()));
    if (active !== run) return;
    const fade = run.stage.animate([{ opacity:0 }, { opacity:1 }],
      { duration:320, easing:'cubic-bezier(.33,0,.23,1)', fill:'both' });
    const enter = run.art.animate([
      { opacity:0, transform:'translate3d(0,32px,0)' },
      { opacity:1, transform:'translate3d(0,0,0)' },
    ], { duration:510, easing:'cubic-bezier(.2,.7,.2,1)', fill:'both' });
    await Promise.all([fade.finished, enter.finished]);
    if (active !== run) return;
    run.committed = true;
    navigate(run.href);
  } catch {
    fallback();
  }
}
