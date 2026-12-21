import { navigate } from '../navigation.js';
import {useLayoutEffect,useRef,useState} from 'react';

import './Lab.css';

export default function Lab(){
 const frame=useRef(null),start=useRef(0);
 const [phase,setPhase]=useState('loading');
 useLayoutEffect(()=>{
   start.current=performance.now();
   document.getElementById('lab-curtain')?.remove();
   const exit=e=>{
     if(e.key==='Escape'&&e.isTrusted&&!e.repeat)navigate('/');
   };
   window.addEventListener('keydown',exit);
   return ()=>window.removeEventListener('keydown',exit);
 },[]);
 async function connect(){
   const node=frame.current,doc=node.contentDocument;
   if(!doc?.querySelector('#c')||!doc.querySelector('.pin')){
     setPhase('error');return;
   }
   node.contentWindow.closeLab=()=>{navigate('/');};
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
   await Promise.all([Promise.race([doc.fonts.ready,delay(1000)]),
     delay(reduced?0:Math.max(0,850-performance.now()+start.current))]);
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   if(frame.current!==node||node.contentDocument!==doc)return;
   setPhase('ready');
   node.contentWindow.focus();
   await delay(reduced?0:500);
   let seen=false;
   try{seen=sessionStorage.getItem('lab-welcomed')==='1';sessionStorage.setItem('lab-welcomed','1')}catch{}
   if(!seen&&frame.current===node&&node.contentDocument===doc){
     node.contentWindow.dispatchEvent(new Event('lab:welcome'));
   }
 }
 return <>
   <iframe ref={frame} className="lab-map" title="Lab · Gurdaspur project map"
     src="/gurdaspur/index.html" allow="autoplay; fullscreen" allowFullScreen onLoad={connect}/>
   <div className="lab-loading" data-phase={phase} aria-hidden={phase==='ready'}>
     {phase==='error'?<a href="/">Map unavailable · Return to portfolio</a>:<div role="status" className="vld" data-t="Loading">Loading</div>}
   </div>
 </>;
}
