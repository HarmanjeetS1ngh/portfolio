import { landingTarget, landingY } from '../landingScroll.js';
import { currentMode } from '../landingTheme.js';
import { useEffect, useRef } from 'react';

const compactQuery = '(width < 768px), (max-width: 960px) and (max-height: 500px) and (pointer: coarse)';
const RADIUS = 200, SIZE = 480, INSET = 9;

export default function HeroGrid() {
  const field = useRef(null);
  const pointer = useRef(null);
  useEffect(() => {
    const root = field.current, canvas = pointer.current;
    const compact = matchMedia(compactQuery);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const scroll = landingTarget();
    let step, columns, origin, width, height, frame = 0, ctx, last = 0;
    let latest, scrollTime = -Infinity;
    const dots = new Map();
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = last = 0;
      latest = null;
      dots.clear();
      canvas.hidden = true;
    };
    const resize = () => {
      const box = root.getBoundingClientRect();
      origin = box.top + landingY();
      width = box.width;
      height = box.height;
      columns = compact.matches ? Math.max(2, Math.round((width - INSET*2)/10)) : 72;
      step = (width - INSET*2)/columns;
      root.style.setProperty('--dot-step', step+'px');
      stop();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(root);
    resize();
    // Only the pointer trail needs pixels that change. Never clear a rectangular
    // hole in the page background or resize a page-sized canvas on scroll.
    const draw = now => {
      frame = 0;
      if (!latest) return;
      const dt = last ? Math.min(64, now-last) : 16;
      last = now;
      const {x,y,time} = latest;
      const left = Math.round(x-SIZE/2), top = Math.round(y-SIZE/2);
      const age = Math.max(0, now-time);
      const ease = 1-Math.exp(-dt/70);
      if (age < 65) {
        const end = Math.min(columns-1, Math.floor((x+RADIUS-INSET)/step));
        for (let i=Math.max(1,Math.ceil((x-RADIUS-INSET)/step)); i<=end; i++) {
          const px=INSET+i*step, dx=px-x;
          for (let j=Math.max(0,Math.ceil((y-RADIUS)/step)); j*step<=Math.min(height,y+RADIUS); j++) {
            const py=j*step, dy=py-y, dist=Math.sqrt(dx*dx+dy*dy);
            if (dist>=RADIUS) continue;
            const weight=(1-dist/RADIUS)**2;
            const id=j*columns+i;
            let d=dots.get(id);
            if (!d) {
              d={px,py,level:0,peak:0,time,dx:0,dy:0};
              dots.set(id,d);
            }
            if (weight >= d.peak*Math.max(0,1-(time-d.time)/1000)**1.5) {
              d.peak=weight; d.time=time;
            }
            d.dx=4*weight*dx/(dist||1);
            d.dy=4*weight*dy/(dist||1);
          }
        }
      }
      ctx.clearRect(0,0,SIZE,SIZE);
      const mode=currentMode(), dark=mode==='dark', blue=mode==='blueprint';
      ctx.fillStyle=dark?'#E01B24':blue?'#344dbb':'#aaaaaa';
      for(const [id,d] of dots) {
        const tx=d.px-left, ty=d.py-top;
        const life=Math.max(0,1-(now-d.time)/1000);
        const target=d.peak*life**1.5;
        d.level+=(target-d.level)*ease;
        if ((target<.001 && d.level<.002) || tx<0 || ty<0 || tx>SIZE || ty>SIZE) {
          dots.delete(id); continue;
        }
        const push=life*Math.min(1,d.level*6);
        ctx.globalAlpha=Math.min(1,d.level*(dark ? .73 : blue ? .75 : 1));
        ctx.beginPath();
        ctx.arc(tx+d.dx*push,ty+d.dy*push,.675+1.775*d.level,0,Math.PI*2);
        ctx.fill();
      }
      if (!dots.size) {stop();return;}
      canvas.style.transform='translate3d('+left+'px,'+top+'px,0)';
      canvas.hidden=false;
      frame=requestAnimationFrame(draw);
    };
    const move = e => {
      if (e.pointerType!=='mouse'||e.buttons||reduced.matches||!step||step<=0) return;
      const time=performance.now();
      if(time-scrollTime<75) return;
      const y=e.clientY+landingY()-origin;
      if(y<0 || y>height) return;
      if(!ctx) {
        const dpr=Math.min(devicePixelRatio||1,1.5);
        canvas.width=canvas.height=Math.round(SIZE*dpr);
        ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
        if(!ctx) return;
        ctx.scale(canvas.width/SIZE,canvas.height/SIZE);
      }
      latest={x:e.clientX,y,time};
      if(!frame) frame=requestAnimationFrame(draw);
    };
    const onScroll=()=>{scrollTime=performance.now();if(latest)stop();};
    scroll.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('pointermove',move,{passive:true,capture:true});
    compact.addEventListener('change',resize);
    reduced.addEventListener('change',stop);
    return ()=>{
      stop(); ro.disconnect();
      scroll.removeEventListener('scroll',onScroll);
      window.removeEventListener('pointermove',move,true);
      compact.removeEventListener('change',resize);
      reduced.removeEventListener('change',stop);
    };
  }, []);
  return (
    <div ref={field} aria-hidden="true" className="landing-dots pointer-events-none absolute inset-0 isolate overflow-clip rounded-b-[20px]">
      <div className="grid-pin"><ViewportGrid /></div>
      <canvas hidden ref={pointer} className="absolute top-0 left-0" style={{width:SIZE,height:SIZE,contain:'strict'}} />
    </div>
  );
}

// Sticky within the light landing-page surface, so the footer stays clear.
function ViewportGrid() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    const compact = window.matchMedia(compactQuery);
    const resize = () => {
      const w = svg.clientWidth, h = svg.clientHeight;
      if (!w || !h) return;
      const inset = w < 1024 ? 16 : 56;
      const intervals = compact.matches ? 2 : 3;
      const xs = Array.from({length: intervals + 1}, (_, i) => Math.round(inset + (w - inset * 2) * i / intervals) + .5);
      const ys = [h / 3, 2 * h / 3 + 12];
      // Extend the vertical strokes below the fixed composition so a
      // retracting address bar reveals more line without moving the crosses.
      let lines = '', marks = '';
      for (const x of xs) {
        lines += `M${x} 0V${ys[0]-12}m0 24V${ys[1]-12}m0 24V${h * 2}`;
        for (const y of ys) marks += `M${x} ${y-6}v12M${x-6} ${y}h12`;
      }
      for (const y of ys) {
        lines += `M0 ${y}`;
        for (const x of xs) lines += `H${x-12}m24 0`;
        lines += `H${w}`;
      }
      svg.children[0].setAttribute('d', lines);
      svg.children[1].setAttribute('d', marks);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(svg);
    compact.addEventListener("change", resize);
    resize();
    return () => { observer.disconnect(); compact.removeEventListener("change", resize); };
  }, []);
  return (
    <svg ref={ref} className="grid-guides sticky top-0 z-[1] block h-dvh w-full" fill="none" shapeRendering="crispEdges">
      <path stroke="var(--grid-line, #e9e9e9)" />
      <path stroke="var(--grid-mark, #c2c2c2)" />
    </svg>
  );
}

