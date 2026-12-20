function novaCover(){
 const cover=document.createElement('div'),clip=document.createElement('video')
 cover.className='nova-cover'
 clip.poster='nova/media/actions.webp'
 clip.src='assets/video/nova-preview.mp4'
 clip.loop=clip.muted=clip.playsInline=true
 clip.autoplay=!matchMedia('(prefers-reduced-motion: reduce)').matches
 clip.setAttribute('aria-label','Nova Design System preview')
 cover.append(clip)
 return cover
}
function novaTour({holdBind,holdStart,holdCancel}){
 const root=document.createElement('section'),frame=document.createElement('iframe')
 root.className='nb-tour nova-view'
 frame.title='Nova Design System';frame.src='nova.html';frame.allowFullscreen=true
 root.append(frame)
 root.mount=(viewer,bar,exit)=>{
   const close=document.createElement('button'),figma=document.createElement('button')
   close.className=figma.className='hk'
   close.innerHTML='<b>Esc</b> Close'
   figma.innerHTML='<b>F</b><span>Hold for Figma</span>'
   figma.dataset.hold='f'
   figma._act=()=>window.open('https://www.figma.com/design/0G84TmAVSjcXTtZDE9G9gC/Nova---Design-System?node-id=1-2','_blank','noopener,noreferrer')
   holdBind(figma)
   figma.onclick=e=>{if(e.detail===0)figma._act()}
   bar.append(figma,close)
   function leave(){holdCancel();window.removeEventListener('message',listen);exit()}
   function listen(e){
     if(e.source!==frame.contentWindow||!viewer.classList.contains('on'))return
     if(e.data==='nova-close')leave()
     if(e.data==='nova-hold')holdStart(figma)
     if(e.data==='nova-release')holdCancel()
   }
   root.handleKey=e=>{
     if(e.key==='Escape'){e.stopImmediatePropagation();leave()}
     if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();holdStart(figma)}
   }
   close.onclick=leave;window.addEventListener('message',listen)
   frame.onload=()=>frame.focus()
   viewer.replaceChildren(root,bar);viewer.classList.remove('ldg');viewer.classList.add('on')
 }
 return root
}
