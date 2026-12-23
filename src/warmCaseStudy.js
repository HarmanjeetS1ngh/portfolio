import { projects } from './config.js';

// Use the exact images rendered by HeroCover, including the separate mockup.
const ASSETS = Object.fromEntries(projects.map(p => [
  p.href.split('/').pop(), [p.image, p.mockup].filter(Boolean),
]));
const CHUNKS = {
  timbra: () => import('./case-study/timbra/TimbraCase.jsx'),
  'epic-gains': () => import('./case-study/epic-gains/EpicGainsCase.jsx'),
  crunchyroll: () => import('./case-study/crunchyroll/CrunchyrollCase.jsx'),
  securelancer: () => import('./case-study/securelancer/SecurelancerCase.jsx'),
};
const done = new Set();

function warmImages(slug) {
  (ASSETS[slug] || []).forEach((u) => {
    const i = new Image();
    i.decoding = 'async';
    i.src = u;
    i.decode?.().catch(() => {});
  });
}

export function warm(slug, withChunk) {
  if (!ASSETS[slug]) return;
  if (!done.has(slug)) { done.add(slug); warmImages(slug); }
  if (withChunk && !done.has('c:' + slug)) { done.add('c:' + slug); Promise.all([import('./case-study/CaseStudyPage.jsx'), CHUNKS[slug]()]).catch(() => done.delete('c:' + slug)); }
}

export default function startWarmCaseStudy() {
  const onIntent = (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href*="/work/"]') : null;
    if (!a || (e.type === 'pointerover' && e.relatedTarget instanceof Node && a.contains(e.relatedTarget))) return;
    const slug = (a.getAttribute('href').split('/work/')[1] || '').replace(/\/$/, '');
    warm(slug, true);
  };
  ['pointerover', 'touchstart', 'focusin'].forEach((ev) => document.addEventListener(ev, onIntent, { passive: true, capture: true }));

}
