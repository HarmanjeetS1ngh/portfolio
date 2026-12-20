import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import './cartridge.css';

// Normalised centre and extent of the printed art in each original scan.
const labels = {
  'epic-gains': ['/work/crunchyroll/next-epic-gains.webp', [.503,.462,.733,.72]],
  securelancer: ['/work/crunchyroll/next-securelancer.webp', [.509,.465,.728,.716]],
  crunchyroll: ['/work/epic-gains/next-crunchyroll.webp', [.505,.47,.75,.704]],
};

export default function Cartridge({ slug, title }) {
  const canvas=useRef(null);
  const image=useRef(null);
  const reduced=useReducedMotion();
  const [src,crop]=labels[slug];
  const [cx,cy,w,h]=crop;
  useEffect(()=>{
    const el=canvas.current, img=image.current;
    let cancelled=false, dispose, observer;
    async function load() {
      observer?.disconnect();
      img.loading='eager';
      try {
        const [module]=await Promise.all([import('./cartridge.js'), img.decode()]);
        if (!cancelled) dispose=module.mountCartridge(el,img,crop,reduced);
      } catch (error) {
        if (!cancelled) console.warn('Using the static cartridge',error);
      }
    }
    if(window.IntersectionObserver) {
      observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting)load();},{rootMargin:'650px'});
      observer.observe(el);
    } else load();
    return ()=>{cancelled=true;observer?.disconnect();dispose?.();};
  },[crop,reduced]);
  return (
    <span className="game-pack">
      <canvas ref={canvas} width="720" height="768" aria-hidden="true" />
      <span className="pack-shell">
        <span className="pack-label">
          <img ref={image} alt={title} loading="lazy" src={src} style={{
            width:100/w+'%',height:100/h+'%',left:(.5-cx/w)*100+'%',top:(.5-cy/h)*100+'%'
          }} />
        </span>
      </span>
    </span>
  );
}

