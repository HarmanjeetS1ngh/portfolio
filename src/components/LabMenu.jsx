import Sprite from './Sprites.jsx';
import {useLayoutEffect,useRef,useState} from 'react';

export function Back({onClick,children}) {
  return <button className="lab-back" onClick={onClick}>
    <svg aria-hidden="true" width="20" height="16" viewBox="0 0 20 16" fill="currentColor">
      <path d="M0 6h3V3h3V0h3v4H6v2h14v4H6v2h3v4H6v-3H3v-3H0z"/>
    </svg>{children}
  </button>;
}

export default function LabMenu({choose,leave}) {
  const [active,setActive]=useState(0);
  const options=useRef([]);
  const selected=useRef(0);
  function highlight(i){
    selected.current=i;
    setActive(i);
  }
  useLayoutEffect(()=>{
    function key(e){
      if(e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.isComposing)return;
      const k=e.key.toLowerCase();
      if(['arrowup','arrowdown','arrowleft','arrowright','w','s','a','d','home','end'].includes(k)){
        e.preventDefault();
        if(e.repeat)return;
        const i=k==='home'?0:k==='end'?1:1-selected.current;
        highlight(i);
        options.current[i].focus();
      }else if((k==='enter'||k===' ') && !e.target.closest?.('.lab-back')){
        e.preventDefault();
        if(!e.repeat)options.current[selected.current].click();
      }
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[]);
  return <section className="lab-choice mini" aria-labelledby="lab-question">
    <Back onClick={leave}>Portfolio</Back>
    <h1 id="lab-question">What brings you here?</h1>
    <div className="lab-question">
      {['desktop','map'].map((mode,i)=><button key={mode} ref={node=>options.current[i]=node}
        data-active={active===i} onFocus={()=>highlight(i)}
        onPointerMove={e=>{if(e.pointerType==='mouse' && selected.current!==i)highlight(i)}}
        onClick={()=>choose(mode)}>
        <Sprite id={i*2}/>
        <span className="mode-label">
          <strong>{['I’m recruiting','Just exploring'][i]}</strong>
          <span>{['Browse projects by category','Discover the interactive map'][i]}</span>
        </span>
      </button>)}
    </div>
    <div className="lab-instructions"><span>← → &nbsp; Select</span><span>Enter &nbsp; Start</span><span>Esc &nbsp; Back</span></div>
  </section>;
}
