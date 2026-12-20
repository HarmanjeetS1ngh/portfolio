import {useLayoutEffect,useRef,useState} from 'react';
import {tick,unlockTick} from './labTick.js';

export default function useLabStrip(count,dialog) {
  const strip=useRef(null),engine=useRef(null);
  const [index,setIndex]=useState(0);
  useLayoutEffect(()=>{
    const el=strip.current, cards=Array.from(el.children);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const wrap=x=>((x%count)+count)%count;
    const offset=(i,p)=>wrap(i-p+count/2)-count/2;
    let pos=index,target=index,selected=index,pointer=null,ignore=false;
    let raf,previous,step,wheelSum=0,lastWheel=0;
    function paint(){
      const active=wrap(Math.round(pos));
      if(active!==selected){
        selected=active;
        tick();
        setIndex(active);
      }
      cards.forEach((button,i)=>{
        const distance=offset(i,pos);
        button.style.transform='translate3d(calc(-50% + '+(distance*step)+'px),0,0)';
      });
    }
    function resize(){step=cards[0].getBoundingClientRect().width+3;paint()}
    const observer=new ResizeObserver(resize);
    observer.observe(cards[0]);
    resize();
    function advance(now){
      raf=0;
      const dt=Math.min(.05,Math.max(.001,(now-previous)/1000));
      previous=now;
      if(dialog.current?.open){target=pos=selected;return}
      if(!pointer?.drag){
        pos+= (target-pos)*(1-Math.exp(-dt*10));
        if(Math.abs(target-pos)<.001 || reduce.matches)pos=target;
      }
      paint();
      if(!pointer?.drag && target!==pos)raf=requestAnimationFrame(advance);
    }
    function wake(){
      if(!raf){previous=performance.now();raf=requestAnimationFrame(advance)}
    }
    function key(e) {
      if(dialog.current?.open || e.altKey || e.ctrlKey || e.metaKey || pointer)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        unlockTick();
        target+=e.key==='ArrowLeft'?-1:1;
        wake();
      }
    }
    window.addEventListener('keydown',key);
    engine.current={
      select(i){unlockTick();target=Math.round(pos+offset(i,pos));wake()},
      wheel(e){
        if(e.ctrlKey||dialog.current?.open||pointer)return;
        const now=performance.now();
        const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
        if(now-lastWheel>150)wheelSum=0;
        lastWheel=now;
        wheelSum+=delta*(e.deltaMode?32:1);
        if(Math.abs(wheelSum)<42)return;
        if(Math.abs(target-pos)<2.5||Math.sign(target-pos)!==Math.sign(wheelSum))target+=Math.sign(wheelSum);
        wheelSum=0;
        wake();
      },
      start(e){
        ignore=false;
        if(!e.isPrimary||e.button!==0||e.target.closest('dialog,a,.lab-tools,.lab-caption'))return;
        unlockTick();
        pointer={id:e.pointerId,x:e.clientX,previous:e.clientX,time:e.timeStamp,speed:0};
      },
      track(e){
        if(!pointer||pointer.id!==e.pointerId)return;
        const dx=e.clientX-pointer.x;
        if(!pointer.drag){
          if(Math.abs(dx)<5)return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pointer.drag=ignore=true;
          pointer.origin=pos;
        }
        const change=(pointer.previous-e.clientX)/step;
        const dt=Math.max(8,e.timeStamp-pointer.time);
        pointer.speed=.6*pointer.speed+.4*change/dt;
        pointer.previous=e.clientX;
        pointer.time=e.timeStamp;
        pos=pointer.origin-dx/step;
        wake();
      },
      end(e){
        if(!pointer||pointer.id!==e.pointerId)return;
        if(pointer.drag){
          const speed=e.type==='pointerup'&&e.timeStamp-pointer.time<70?pointer.speed:0;
          target=Math.round(pos+Math.min(2,Math.max(-2,speed*95)));
          wake();
        }
        pointer=null;
      },
      click(e){if(ignore&&e.detail){e.stopPropagation();ignore=false}}
    };
    return ()=>{
      observer.disconnect();
      window.removeEventListener('keydown',key);
      cancelAnimationFrame(raf);
    };
  },[count,dialog]);
  return {strip,index,engine};
}
