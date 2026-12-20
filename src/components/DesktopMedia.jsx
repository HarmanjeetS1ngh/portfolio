import {useEffect,useState,useRef} from 'react';
import {image,preview} from './desktopProjects';

export function Shortcut({name,count,open}){
 const ref=useRef(),drag=useRef(),moved=useRef(false);
 useEffect(()=>{
   const reset=()=>{ref.current.style.translate='';drag.current=null};
   window.addEventListener('resize',reset);
   return ()=>window.removeEventListener('resize',reset);
 },[]);
 return <button ref={ref} draggable={false}
  onPointerDown={e=>{
    if(e.button!==0)return;
    const b=e.currentTarget,r=b.getBoundingClientRect();
    moved.current=false;
    drag.current={x:e.clientX-r.x,y:e.clientY-r.y,start:e.clientX,top:e.clientY,r};
    b.setPointerCapture(e.pointerId);
  }}
  onPointerMove={e=>{
    const g=drag.current,b=e.currentTarget;
    if(!g||!b.hasPointerCapture(e.pointerId))return;
    if(!moved.current&&Math.hypot(e.clientX-g.start,e.clientY-g.top)<6)return;
    moved.current=true;
    const x=Math.max(0,Math.min(innerWidth-g.r.width,e.clientX-g.x));
    const y=Math.max(42,Math.min(innerHeight-g.r.height,e.clientY-g.y));
    b.style.translate=(x-b.offsetLeft)+'px '+(y-b.offsetTop)+'px';
  }}
  onLostPointerCapture={()=>drag.current=null}
  onClick={e=>{if(!e.detail||!moved.current)open()}}>
   <i aria-hidden="true"/>{name}<small>{count} {count===1?'file':'files'}</small>
 </button>
}

export function Media({item,close}){
 const [page,go]=useState(0),[zoom,set]=useState(1);
 const view=useRef(null);

 const demo={'the-bear-necessities':'panda','booked-for-life':'books'}[item.thumb];
 const src=item.screens?image(item.folder+'/'+item.screens[page]):item.src;
 function change(n){go(n);set(1)}
 useEffect(()=>{
   if(zoom>1){
     const box=view.current;
     box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;
     box.scrollTop=(box.scrollHeight-box.clientHeight)/2;
   }
 },[zoom]);
 return <>
   <div className="mediaTitle"><strong>{item.title}</strong>{item.link&&<a href={item.link} target="_blank" rel="noreferrer">{item.linkLabel||'GitHub'} ↗</a>}<button onClick={close}>Close ×</button></div>
   {demo?<iframe title={item.title} src={'/gurdaspur/'+demo+'.html'} allow="autoplay; fullscreen" allowFullScreen/>:
    item.video?<video controls autoPlay playsInline loop={item.thumb==="nova"||item.thumb==="bytewind-dashboard"} muted={item.thumb==="nova"||item.thumb==="bytewind-dashboard"} poster={preview(item)} onLoadedMetadata={e=>{e.currentTarget.volume=.3}}>
     <source src={item.video+'.mp4'}/><source src={item.video+'.webm'}/>
    </video>:<>
     <div className="mediaView" ref={view}><div style={{width:zoom*100+'%',height:zoom*100+'%'}}><img alt={item.title+' '+(item.screens?.[page]||'')} src={src}/></div></div>
     <div className="mediaTools">
      {item.screens&&<><button aria-label="Previous screen" disabled={!page} onClick={()=>change(page-1)}>‹</button>
       {page+1}/{item.screens.length}
       <button aria-label="Next screen" disabled={page===item.screens.length-1} onClick={()=>change(page+1)}>›</button></>}
      <button aria-label="Zoom out" disabled={zoom<=.5} onClick={()=>set(zoom-.25)}>−</button>
      <button onClick={()=>set(1)}>Fit</button>
      <button aria-label="Zoom in" disabled={zoom>=5} onClick={()=>set(zoom+.25)}>+</button>
     </div>
    </>}
 </>;
}
