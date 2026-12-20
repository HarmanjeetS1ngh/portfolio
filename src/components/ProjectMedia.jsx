import {X} from 'lucide-react';
import {useEffect,useState,useRef} from 'react';
import {image,preview} from './labProjects';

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
   <div className="mediaTitle"><strong>{item.title}</strong>{item.link&&<a href={item.link} target="_blank" rel="noreferrer">{item.linkLabel||'GitHub'} ↗</a>}<button className="media-close" aria-label="Close project" onClick={close}><X size={26} strokeWidth={2} aria-hidden="true"/></button></div>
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
