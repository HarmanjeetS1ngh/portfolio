import {useState,useRef,useEffect} from 'react';
import {projects,preview} from './desktopProjects';
import {Media,Shortcut} from './DesktopMedia';
import './LabDesktop.css';

const groups=[
 ['Product design',[0,1,4,5]],['Design systems',[2]],['Software',[3]],
 ['Interactions',[6,7]],['Films',[10,11,12]],['Posters',[8,9]],['Photos',[...projects.slice(13).map((_,i)=>i+13)]]
];
const clock=()=>new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});

export default function LabDesktop({back,leave}){
 const [folder,setFolder]=useState(null),[min,setMin]=useState(false),[max,setMax]=useState(false);
 const [query,search]=useState(''),[item,setItem]=useState(null),[time,setTime]=useState(clock);
 const win=useRef(),drag=useRef(),viewer=useRef(),input=useRef();
 function reset(){if(win.current)win.current.style.translate=''}
 function open(i){setFolder(i);setMin(false);search('');if(min)reset()}
 function close(){setFolder(null);setMin(false);setMax(false);search('')}
 function display(p){setItem(p);viewer.current.showModal();viewer.current.scrollTop=0}
 const term=query.trim().toLowerCase();
 const files=term?projects.filter(p=>(p.title+' '+p.category).toLowerCase().includes(term)):groups[folder]?.[1].map(i=>projects[i])||[];
 useEffect(()=>{
   const timer=setInterval(()=>setTime(clock()),10000);
   function resize(){reset()}
   window.addEventListener('resize',resize);
   return ()=>{clearInterval(timer);window.removeEventListener('resize',resize)}
 },[]);
 useEffect(()=>{
   function key(e){
     if(viewer.current.open)return;
     if(e.key==='Escape'&&!e.repeat){
       if(query)search('');
       else if(folder!==null&&!min)close();
       else back();
     }
     if(e.key==='/'&&e.target!==input.current){
       e.preventDefault();open(folder??0);requestAnimationFrame(()=>input.current?.focus());
     }
   }
   window.addEventListener('keydown',key);
   return ()=>window.removeEventListener('keydown',key);
 });
 function down(e){
   if(max||e.button!==0||e.target.closest('button')||innerWidth<761)return;
   const r=win.current.getBoundingClientRect();
   drag.current={x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height};
   e.currentTarget.setPointerCapture(e.pointerId);
 }
 function move(e){
   const g=drag.current;if(!g||max)return;
   const x=Math.max(0,Math.min(innerWidth-g.w,e.clientX-g.x));
   const y=Math.max(40,Math.min(innerHeight-g.h,e.clientY-g.y));
   win.current.style.translate=(x-win.current.offsetLeft)+'px '+(y-win.current.offsetTop)+'px';
 }
 return <section className="workstation" aria-label="Project desktop">
   <header><button onClick={back}>‹ Lab</button><span>harman / work</span>
    {folder!==null&&<button className="task" onClick={()=>{setMin(!min);reset()}}>{min?'▣ Restore':'▣ Files'}</button>}
    <time>{time}</time><button onClick={leave}>Log out</button></header>
   <div className="shortcuts">{groups.map(([name,ids],i)=>
    <Shortcut key={name} name={name} count={ids.length} open={()=>open(i)}/>)}</div>
   {folder!==null&&!min&&<section ref={win} className={'files'+(max?' full':'')} aria-label="File explorer">
    <div className="windowbar" onPointerDown={down} onPointerMove={move} onLostPointerCapture={()=>drag.current=null}
     onDoubleClick={e=>{if(!e.target.closest('button')){reset();setMax(!max)}}}>
     <b>{term?'Search results':groups[folder][0]}</b>
     <button aria-label="Minimize" onClick={()=>setMin(true)}><svg viewBox="0 0 24 24"><path d="M3 16h18v4H3z"/></svg></button>
     <button className="maximize" aria-label={max?'Restore size':'Maximize'} onClick={()=>{reset();setMax(!max)}}><svg viewBox="0 0 24 24"><path d={max?"M7 3h14v14h-3V6H7zM3 8h13v13H3z":"M3 4h18v16H3z"}/></svg></button>
     <button aria-label="Close folder" onClick={close}><svg viewBox="0 0 24 24"><path d="M4 7l3-3 5 5 5-5 3 3-5 5 5 5-3 3-5-5-5 5-3-3 5-5z"/></svg></button>
    </div>
    <div className="files-body"><aside>{groups.map(([name],i)=><button key={name} aria-pressed={folder===i&&!term} onClick={()=>open(i)}>{name}</button>)}</aside>
    <div className="directory"><input ref={input} type="search" placeholder="Search all projects" aria-label="Search all projects" value={query} onChange={e=>search(e.target.value)}/>
    <div className="filegrid" key={folder+term}>{files.map(p=><button key={p.title} onClick={()=>display(p)}>
      {p.video?<video muted loop playsInline autoPlay poster={preview(p)} src={p.video+'.mp4'}/>:<img src={preview(p)} alt=""/>}{p.title}<small>{p.screens?p.screens.length+' screens':p.category}</small>
    </button>)}{!files.length&&<p>No matching projects.</p>}</div></div></div>
   </section>}
   <dialog ref={viewer} className="lab-detail" data-lenis-prevent="" aria-label={item?.title} onClose={()=>{if(!viewer.current?.open)setItem(null)}}>
    {item&&<Media key={item.title} item={item} close={()=>viewer.current.close()}/>}
   </dialog>
 </section>
}
