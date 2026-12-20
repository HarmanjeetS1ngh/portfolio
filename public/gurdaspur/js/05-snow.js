
/* Winter snow (Dec-Feb only): one flake size, scales with the map zoom (bigger/faster when zoomed in, smaller/slower when zoomed out) */
(function(){
  const mo=new Date().getMonth(); if(!(mo===11||mo<=1))return;
  const cv=document.createElement('canvas');cv.id='snow';
  cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';
  document.getElementById('c').after(cv);
  const g=cv.getContext('2d'),N=100,TAU=Math.PI*2,R0=3.6,RS=9;     /* R0 = base flake radius, RS = sprite radius */
  let W=0,H=0,dpr=1,ps=[],raf=0,t0=performance.now(),zf=1,spr=null,on=true,offT=0;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
  function build(){
    const pad=4,sz=Math.ceil(RS*2+pad*2),c=document.createElement('canvas');c.width=c.height=sz*dpr;
    const x=c.getContext('2d');x.scale(dpr,dpr);x.translate(sz/2,sz/2);
    x.strokeStyle='rgba(255,255,255,.95)';x.shadowColor='rgba(210,230,255,.5)';x.shadowBlur=RS*.5;x.lineWidth=RS/3;x.lineCap='round';x.beginPath();
    for(let i=0;i<6;i++){const a=TAU*i/6,l=RS*.4,m=RS*.6,bx=Math.cos(a)*m,by=Math.sin(a)*m;
      x.moveTo(0,0);x.lineTo(Math.cos(a)*RS,Math.sin(a)*RS);
      x.moveTo(bx,by);x.lineTo(bx+Math.cos(a+Math.PI/6)*l,by+Math.sin(a+Math.PI/6)*l);
      x.moveTo(bx,by);x.lineTo(bx+Math.cos(a-Math.PI/6)*l,by+Math.sin(a-Math.PI/6)*l)}
    x.stroke();spr={c,sz};
  }
  const mk=top=>({x:Math.random()*W,y:top?-12:Math.random()*H,vy:Math.random()+1,o:Math.random()*.55+.45,
    amp:.15+Math.random()*.4,fr:.5+Math.random()*1.2,ph:Math.random()*TAU,rot:Math.random()*TAU,vr:(Math.random()-.5)*.02});
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;build();ps=Array.from({length:N},()=>mk(false))}
  function zoomTarget(){      /* map zoom in doublings from the default fitted view -> flake scale */
    try{const base=Math.min(W/MW,(H-2*BH)/MH)*.97;return clamp(1+.11*Math.log2(scale/base),.7,1.3)}catch(e){return 1}
  }
  function tick(now){
    const t=(now-t0)/1000,gust=.5+Math.sin(t*.35)*.22+Math.sin(t*.9)*.08;
    zf+=(zoomTarget()-zf)*.08;                                       /* eased so zooming never makes flakes pop */
    const ds=spr.sz*(R0*zf/RS),sp=lerp(.85,1.25,clamp((zf-.7)/.6,0,1));
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    for(let i=0;i<ps.length;i++){
      const p=ps[i];
      p.y+=p.vy*sp;p.x+=gust*sp+Math.sin(t*p.fr+p.ph)*p.amp;p.rot+=p.vr;
      if(p.y>H+16){ps[i]=mk(true);continue}
      if(p.x>W+16)p.x=-16;else if(p.x<-16)p.x=W+16;
      g.globalAlpha=p.o;
      g.setTransform(dpr*Math.cos(p.rot),dpr*Math.sin(p.rot),-dpr*Math.sin(p.rot),dpr*Math.cos(p.rot),p.x*dpr,p.y*dpr);
      g.drawImage(spr.c,-ds/2,-ds/2,ds,ds);
    }
    g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;raf=requestAnimationFrame(tick);
  }
  /* GTA IV easter egg: the "change weather" phone cheat (468-555-0100), typed while the Cold Escape photo is open, toggles the snow */
  const CODE='4685550100';let buf='';
  const toast=document.createElement('div');
  toast.style.cssText="position:fixed;left:50%;bottom:calc(var(--bh) + 28px);transform:translateX(-50%);z-index:10005;pointer-events:none;font:500 34px/1 'Bebas Neue',var(--ff);letter-spacing:.06em;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.8);opacity:0;transition:opacity .4s";
  document.body.append(toast);let tT=0;
  window.__cheatRun=()=>{const st=window.__snowToggle();playGta();
    toast.textContent=st?'CHEAT DEACTIVATED':'CHEAT ACTIVATED';toast.style.opacity=1;clearTimeout(tT);tT=setTimeout(()=>toast.style.opacity=0,2200);return st};
  window.__cheatKey=e=>{                       /* typed digits count while the Cold Escape card or full view is open */
    if(!actPin||actPin.name!=='Cold Escape'){buf='';return}
    if(e.repeat||!/^[0-9]$/.test(e.key))return;
    buf=(buf+e.key).slice(-CODE.length);
    if(buf===CODE){buf='';window.__cheatRun()}
  };
  size();addEventListener('resize',size);
  document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);if(!document.hidden&&on)raf=requestAnimationFrame(tick)});
  cv.style.transition='opacity .9s ease';
  window.__snowToggle=()=>{on=!on;clearTimeout(offT);
    if(on){cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);cv.style.opacity=1}
    else{cv.style.opacity=0;offT=setTimeout(()=>{cancelAnimationFrame(raf);g.clearRect(0,0,W,H)},950)}
    return on};
  raf=requestAnimationFrame(tick);
})();
