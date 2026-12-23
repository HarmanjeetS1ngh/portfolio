import { useEffect, useState } from 'react';
import { hometown } from '../config.js';
import { useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { themeSound } from '../themeSound.js';
import { currentMode, useTheme, toggleTheme, effectiveMode, nextMode } from '../landingTheme.js';

// Flatten only the broad colour washes. Text, dots and artwork stay at
// their native resolution. The CSS gradients remain until decoding finishes.
function backdrop(width, height, vh) {
  const tile = document.createElement('canvas');
  tile.width = 300;
  tile.height = Math.min(1536, Math.max(1, Math.round(300 * height / width)));
  const ctx = tile.getContext('2d', { alpha: false, willReadFrequently: true });
  if (!ctx) return;
  ctx.scale(tile.width / width, tile.height / height);
  const angle = 180 * Math.PI / 180;
  const dx = Math.sin(angle), dy = -Math.cos(angle);
  const r = (width * Math.abs(dx) + height * Math.abs(dy)) / 2;
  const base = ctx.createLinearGradient(width/2-r*dx, height/2-r*dy, width/2+r*dx, height/2+r*dy);
  const stops = ['#fffefc','#f5f8fb','#fffefc','#f5f8fb'];
  stops.forEach((color, i) => base.addColorStop([0,.35,.68,1][i], color));
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);
  const washes = [
    [.22, .98*height, .56, .12*height, '#f0f0f2'],
    [.96, .74*height, .72, .21*height, '#ededef'],
    [.04, .44*height, .60, .19*height, '#efeff1'],
    [.94, .64*vh, .62*.95, .64*vh*.95, '#eeeef0'],
    [.18, 0, .72*.96, .65*vh*.96, '#ebebed'],
  ];
  for (const [x,y,w,h,color] of washes) {
    ctx.save();
    ctx.translate(x*width,y);
    ctx.scale(w*width,h);
    const glow = ctx.createRadialGradient(0,0,0,0,0,1);
    glow.addColorStop(0,color);
    glow.addColorStop(1,color+'00');
    ctx.fillStyle = glow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  return tile.toDataURL();
}

function cacheBackgrounds(node) {
  let pending, revision = 0, key;
  const update = () => {
    const w = node.clientWidth, h = node.clientHeight;
    const vh = parseFloat(node.style.getPropertyValue('--landing-vh')) * 100 || innerHeight;
    const next = [w,h,vh].join('/');
    if (!w || !h || key === next) return;
    key = next;
    const version = ++revision;
    clearTimeout(pending);
    pending = setTimeout(async function build() {
      if (version !== revision) return;
      // Building the wash blocks the page, so wait until the theme circle has finished.
      if (document.documentElement.hasAttribute('data-eclipse')) { pending = setTimeout(build, 200); return; }
      try {
        const img = new Image();
        const url = backdrop(w,h,vh);
        if (!url) return;
        img.src = url;
        await img.decode();
        if (version !== revision) return;
        node.style.setProperty('--wash-light', 'url("'+url+'")');
        node.setAttribute('data-wash-light', '');
      } catch { /* The CSS background stays usable without a cache. */ }
    }, 140);
  };
  const observer = new ResizeObserver(update);
  observer.observe(node);
  window.addEventListener('resize', update);
  return () => {
    revision++;
    clearTimeout(pending);
    observer.disconnect();
    window.removeEventListener('resize', update);
  };
}

export function LandingSurface({ children }) {
  const surface = useRef(null);
  const mode = useTheme();
  useEffect(() => {
    if (mode === 'light') return cacheBackgrounds(surface.current);
  }, [mode]);
  useLayoutEffect(() => {
    // Browser chrome and the software keyboard resize the visible area
    // during a gesture. Rebase the composition only on a real width change.
    const node = surface.current;
    const mobile = matchMedia('(pointer: coarse), (width < 768px)');
    let width;
    const measure = () => {
      const next = window.innerWidth;
      if (next === width) return;
      width = next;
      if (mobile.matches) node.style.setProperty('--landing-vh', window.innerHeight / 100 + 'px');
      else node.style.removeProperty('--landing-vh');
    };
    const reset = () => { width = undefined; measure(); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    mobile.addEventListener('change', reset);
    return () => { ro.disconnect(); mobile.removeEventListener('change', reset); };
  }, []);
  return (
    <div ref={surface} data-theme={mode} className="landing-surface relative z-10 rounded-b-[20px] pb-14">
      {children}
    </div>
  );
}

let activeReveal;
const warmedPalettes = new Set();

// Let the browser rasterize the incoming viewport before the circle exposes
// it. A fixed delay can expire during a long first paint on a cold GPU.
function prepareReveal(reveal, root) {
  const palette = currentMode();
  if (activeReveal !== reveal) return;
  const warm = warmedPalettes.has(palette);
  const group = document.getAnimations().filter(a => a.animationName?.startsWith('reveal-'));
  if (!group.length) return;
  const animation = { play: () => group.forEach(a => a.play()) };
  group.forEach(a => { a.pause(); a.currentTime = 0; });
  root.setAttribute('data-prepaint', '');
  const started = performance.now();
  let last, frames = 0, stable = 0;
  function check(now) {
    if (activeReveal !== reveal) return;
    stable = last != null && now - last < 26 ? stable + 1 : 0;
    last = now;
    frames++;
    if (now - started < (warm ? 120 : 230) && (frames < (warm ? 3 : 5) || stable < 2)) {
      requestAnimationFrame(check);
      return;
    }
    root.removeAttribute('data-prepaint');
    warmedPalettes.add(palette);
    animation.play();
  }
  requestAnimationFrame(check);
}

function switchPalette(event, blueprint) {
  themeSound(nextMode(effectiveMode(currentMode(), blueprint), blueprint));
  activeReveal?.skipTransition();
  document.documentElement.removeAttribute('data-prepaint');
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    toggleTheme(blueprint);
    return;
  }

  const root = document.documentElement;
  const box = event.currentTarget.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, Math.max(innerHeight, screen.height) - y));
  root.style.setProperty('--eclipse-x', x + 'px');
  root.style.setProperty('--eclipse-y', y + 'px');
  root.style.setProperty('--eclipse-r', Math.ceil(radius + 2) + 'px');
  root.setAttribute('data-eclipse', '');
  const reveal = document.startViewTransition(() => flushSync(() => toggleTheme(blueprint)));
  activeReveal = reveal;
  reveal.ready.then(() => prepareReveal(reveal, root), () => {});
  reveal.finished.finally(() => {
    if (reveal !== activeReveal) return;
    activeReveal = undefined;
    root.removeAttribute('data-prepaint');
    root.removeAttribute('data-eclipse');
    for (const axis of ['x', 'y', 'r']) root.style.removeProperty('--eclipse-' + axis);
  });
}

// Each 3.1px dot has an opaque core at 1x. Keep the two SVGs static.
function dotGlyph(rows) {
  return rows.flatMap((row, y) => [...row].map((cell, x) =>
    cell === '#' ? (
      <circle key={y * 7 + x} cx={1.5 + x * 3.5} cy={1.5 + y * 3.5} r="1.55" />
    ) : null
  ));
}

// 3x5 digits: the toggle's exact dot size and pitch, with fewer dots per digit.
const DIGITS = [
  '###/#.#/#.#/#.#/###',
  '.#./##./.#./.#./###',
  '###/..#/###/#../###',
  '###/..#/###/..#/###',
  '#.#/#.#/###/..#/..#',
  '###/#../###/..#/###',
  '###/#../###/#.#/###',
  '###/..#/..#/..#/..#',
  '###/#.#/###/#.#/###',
  '###/#.#/###/..#/###',
].map((d) => dotGlyph(d.split('/')));
const colon = dotGlyph(['.', '#', '.', '#', '.']);

const sun = dotGlyph([
  '...#...',
  '.#...#.',
  '..###..',
  '#.###.#',
  '..###..',
  '.#...#.',
  '...#...',
]);

// Blueprint: a 2x2 drafting grid.
const grid = dotGlyph([
  '#######',
  '#..#..#',
  '#..#..#',
  '#######',
  '#..#..#',
  '#..#..#',
  '#######',
]);

const moon = dotGlyph([
  '..##...',
  '.##....',
  '##.....',
  '##.....',
  '###...#',
  '.#####.',
  '..###..',
]);

// The icon shows the mode a click switches to.
const ICON = { dark: moon, blueprint: grid, light: sun };

const download = dotGlyph([
  '...#...',
  '...#...',
  '.#.#.#.',
  '..###..',
  '...#...',
  '.......',
  '#######',
]);

// Resume page: the PDF download, drawn like the theme toggle beside it.
export function ResumeDownload() {
  return (
    <a className="theme-toggle resume-download" href="/resume.pdf" download="Harmanjeet-Singh-Resume.pdf"
      aria-label="Download resume PDF" title="Download resume PDF">
      <span className="mode-key" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="24" height="24" overflow="visible" fill="currentColor">{download}</svg>
      </span>
    </a>
  );
}

export function ThemeToggle({ blueprint = true }) {
  const mode = effectiveMode(useTheme(), blueprint);
  const next = nextMode(mode, blueprint);
  return (
    <button className="theme-toggle" aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}
      type="button" onClick={(e) => switchPalette(e, blueprint)}>
      <span className="mode-key" aria-hidden="true">
        <svg key={mode} viewBox="0 0 24 24" width="24" height="24" overflow="visible" fill="currentColor">
          {ICON[next]}
        </svg>
      </span>
    </button>
  );
}

const clockFormat = new Intl.DateTimeFormat('en-GB', { timeZone: hometown.timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });

export function LiveTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <time className="theme-toggle live-time" dateTime={now.toISOString()}>
      <span className="sr-only">{hometown.city} local time {clockFormat.format(now)}</span>
      {[...clockFormat.format(now)].map((c, i) => {
        const width = c === ':' ? 3.5 : 10.5; // whole dot pitches
        return (
          <svg key={i} viewBox={`0 0 ${width} 17.5`} width={width * 0.75} height="13.125" fill="currentColor" aria-hidden="true">
            {c === ':' ? colon : DIGITS[c]}
          </svg>
        );
      })}
    </time>
  );
}
