
/* ===== SIDE QUEST CARDS: fill your details between the quotes. Empty = placeholder ===== */
/* Every line can also take img:"file-or-url" to set or replace its picture */
const CARD_DATA={
  // ----- Snapshots -----
  "A Taste of Freedom": {date:"12/02/2024", place:"Home", desc:"Sometimes, you just have to take the leap."},
  "Cold Escape": {date:"24/06/2026", place:"Hemkund Sahib", desc:"Some memories never thaw."},
  "Collateral Beauty": {date:"14/03/2026", place:"Home", desc:"Some stories don't need words."},
  "Forbidden Fruit": {date:"14/06/2023", place:"Chamba", desc:"One last time with the old crew."},
  "Grounded": {date:"22/12/2024", place:"Home", desc:"Comfort zones are overrated."},
  "Heaven's Wrath": {date:"26/08/2025", place:"Home", desc:"Little did I know what was coming."},
  "Innocence Lost": {date:"14/06/2023", place:"Chamba", desc:"Almost lost something money couldn't buy."},
  "Into the Wild": {date:"18/10/2025", place:"Kathlaur", desc:"Well, that didn't go as planned."},
  "Midnight Confessions": {date:"17/06/2026", place:"Shimla", desc:"A tragic day. A restless night."},
  "Night Shift": {date:"22/10/2024", place:"Home", desc:"The spark was lit. Time to move."},
  "No Way Out": {date:"19/02/2025", place:"Home", desc:"Somewhere between reality and nowhere."},
  "Power Lines": {date:"12/02/2025", place:"Home", desc:"Chilled to the bone. Twice."},
  "Safehouse": {date:"15/06/2023", place:"Chamba", desc:"Ah shit, here we go again."},
  "The Dark Knight": {date:"04/08/2026", place:"Home", desc:"Perfection became an obsession."},
  "The Path to Peace": {date:"24/06/2026", place:"Hemkund Sahib", desc:"Cold air. Warm soul."},
  "Trouble on the Horizon": {date:"26/05/2026", place:"Home", desc:"Something wasn't right up there."},
  // ----- Tech Operations -----
  "Through the Wire": {year:"2026", stack:"Android · Windows · USB", status:"Launched", link:"https://github.com/HarmanjeetS1ngh/usbcam",linkLabel:"GitHub",linkKey:"g", desc:"Turn your Android phone into a webcam for Windows over USB.", audio:true, vid:"assets/video/through-the-wire.mp4", vid2:"assets/video/through-the-wire.webm"},
  // ----- Footage -----
  "Brew or Die": {date:"25/06/2025", duration:"0:56", desc:"An unexpected craving for shots and sips.", audio:true, fields:["date","duration"], vid:"assets/video/brew-or-die.mp4", vid2:"assets/video/brew-or-die.webm"},
  "Two Wheels, No Alibi": {date:"19/10/2023", duration:"0:39", desc:"Burning calories instead of gasoline", audio:true, fields:["date","duration"], vid:"assets/video/footage-02.mp4", vid2:"assets/video/footage-02.webm"},
  "No Particular Reason": {date:"25/10/2023", duration:"0:27", desc:"A few good shots and no witnesses", audio:true, fields:["date","duration"], vid:"assets/video/footage-03.mp4", vid2:"assets/video/footage-03.webm"},
  // ----- Random Encounters -----
  "Booked for Life": {year:"2026", tools:"HTML, CSS, JS", desc:"No stolen goods. Just a few books with questionable physics.", fields:["year","tools"], demo:"demo-booked", vid2:"assets/video/booked-for-life.webm", vid:"assets/video/booked-for-life.mp4", poster:"assets/images/ui/poster.jpg"},
  "The Bear Necessities": {demo:"demo-bear", year:"2026", tools:"ChatGPT, Blender", desc:"My favourite panda lamp, brought to life without the electricity bill.", fields:["year","tools"], vid:"assets/video/the-bear-necessities.mp4", vid2:"assets/video/the-bear-necessities.webm"},
  // ----- Design Files -----
  "Pay to Know": {year:"2026", desc:"A little makeover for the business of selling answers", fields:["year"], vid:"assets/video/pay-to-know.mp4", vid2:"assets/video/pay-to-know.webm"},
  "The Numbers Game": {year:"2026", desc:"Making sense of numbers nobody wants to read", fields:["year"], poster:"assets/thumbs/bytewind-dashboard.webp",vid:"assets/video/bytewind-dashboard.mp4",preview:"assets/video/bytewind-preview.mp4"},
  "The Last Scoop": {year:"2026", platform:"Mobile", tools:"Figma", fields:["year","platform","tools"], desc:"A Nutrabay concept for tracking protein, earning coins and reordering before the tub runs dry.", tour:true},
  "Class in Session": {year:"2026", platform:"Desktop & mobile", tools:"Figma", fields:["year","platform","tools"], desc:"The CipherSchools course catalog and player, before and after.", tour:"cipher"},
  "Nova Design System": {year:"2026",tools:"Figma",status:"Work in progress",fields:["year","tools","status"],desc:"A look at the tokens and components I built for Nova.",vid:"assets/video/nova.mp4",preview:"assets/video/nova-preview.mp4",poster:"assets/thumbs/nova.webp",link:"https://www.figma.com/design/0G84TmAVSjcXTtZDE9G9gC/Nova---Design-System?node-id=1-2",linkLabel:"Figma",linkKey:"f"},
  // ----- Intel Archive -----
  "Intel Archive": {author:"", genre:"", status:"", take:"", desc:""},
  // ----- Artwork -----
  "Wands & Witts": {year:"2025", theme:"Quiz poster", desc:"A little graphic wizardry for a battle of Potterheads.", fields:["year","theme"], vid:"assets/video/wands-and-witts.mp4", vid2:"assets/video/wands-and-witts.webm", poster:"assets/images/ui/wands-and-witts.webp"},
  "No Take Two": {year:"2025", theme:"Club poster", desc:"One poster, zero meetings, end of story.", fields:["year","theme"], img:"assets/images/ui/no-take-two.webp", bg:"#7aa5ff"},
};
const CARD_FIELDS={"photo": ["Photography", [["date", "Date"], ["place", "Locale"]]], "code": ["Software", [["year", "Year"], ["stack", "Stack"], ["status", "Status"], ["link", "Access"]]], "video": ["Films", [["date", "Date"], ["duration", "Runtime"], ["tools", "Tools"], ["link", "Play"]]], "inter": ["Interaction Design", [["year", "Year"], ["tools", "Stack"], ["trigger", "Task"], ["link", "Launch"]]], "design": ["UX Design", [["year", "Year"], ["platform", "Platform"], ["tools", "Tool"], ["status", "Status"], ["link", "View"]]], "book": ["Intel Archive", [["author", "Author"], ["genre", "Genre"], ["status", "Status"], ["take", "Intel"]]], "poster": ["Posters", [["year", "Year"], ["theme", "Type"], ["tools", "Kit"], ["size", "Size"]]]};
(function(){
const c=document.getElementById('qc'),inner=c.firstChild,v=document.getElementById('qv');
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
let pin=null,k=0,last=0;
const FOCUSN={"Night Shift": 0.39, "A Taste of Freedom": 0.54, "The Path to Peace": 0.45, "Midnight Confessions": 0.42, "Trouble on the Horizon": 0.55, "Innocence Lost": 0.47, "Safehouse": 0.62, "Forbidden Fruit": 0.5, "Collateral Beauty": 0.42, "No Way Out": 0.68, "Power Lines": 0.45, "Into the Wild": 0.45, "Grounded": 0.5, "Cold Escape": 0.54, "The Dark Knight": 0.82, "Heaven's Wrath": 0.5};const FOCUS=[.68,.42,.47,.62,.45,.86,.45,.71,.56,.41,.39,.54,.47,.43,.85,.46];
/* data: videos fail in some browsers, so play them from a blob URL */
const BLOBS={};
function vidURL(u){if(!u.startsWith('data:'))return u;
  if(!BLOBS[u]){const [h,b]=u.split(','),bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
    BLOBS[u]=URL.createObjectURL(new Blob([a],{type:h.slice(5).split(';')[0]}))}
  return BLOBS[u]}
/* show the site cursor inside same-origin demo iframes */
function demoCursor(f){
  const d=f.contentDocument;if(!d||!d.head)return;
  const hot=new Set();d.querySelectorAll('*').forEach(n=>{if(f.contentWindow.getComputedStyle(n).cursor==='pointer')hot.add(n)});
  const st=d.createElement('style');st.textContent='*,*::before,*::after{cursor:none!important}';d.head.append(st);
  d.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;
    const r=f.getBoundingClientRect();tx=r.left+f.clientLeft+e.clientX;ty=r.top+f.clientTop+e.clientY;if(window.__noxMove)window.__noxMove(tx,ty);
    setKb(false);curEl.style.opacity=1;curEl.classList.toggle('hov',hot.has(e.target)||e.target.classList.contains('point'))},{passive:true});
  /* Esc still closes after clicking inside the interaction */
  d.addEventListener('keydown',e=>{if(e.key==='Escape'){play('escape');closeView()}else if(e.key.toLowerCase()==='g'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const hb=v.querySelector('[data-hold="g"]');if(hb)holdStart(hb)}});
  d.addEventListener('keyup',e=>{if(e.key.toLowerCase()==='g')holdCancel()});
}
window.__ac=()=>{unlock();return AC};
function demoFrame(pl){const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-modals');f.allow='autoplay; fullscreen';f.title=pl.name;f.addEventListener('load',()=>demoCursor(f));return f}
function picture(pl,full){
  const d0=CARD_DATA[pl.name]||{};
  if(d0.tour==="cipher")return full?cipherTour():cipherCover();
  if(d0.tour)return full?nutrabayTour():nutrabayCover();
  if(full&&d0.demo==='demo-bear'){const f=demoFrame(pl);f.src='panda.html';return f}
  if(full&&d0.demo){const t=document.getElementById(d0.demo),code=t?t.innerHTML.replace(/<!--[\s\S]*?-->/g,'').trim():'';
    if(code){const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-modals');f.allow='autoplay; fullscreen';f.title=pl.name;f.addEventListener('load',()=>demoCursor(f));f.srcdoc='<!DOCTYPE html>'+t.innerHTML;return f}}
  if(d0.vid){const m=document.createElement('video'),snd=full&&d0.audio;m.muted=!snd;m.defaultMuted=!snd;if(!snd)m.setAttribute('muted','');m.volume=window.__medV?window.__medV():.3;m.loop=true;m.playsInline=true;m.preload='auto';
    if(d0.poster)m.poster=d0.poster;m.setAttribute('aria-label',pl.name);/* try each source in turn: MP4, WebM, then the raw data: URL (if blob: is blocked) */
    const srcs=[!full&&d0.preview&&(()=>vidURL(d0.preview)),()=>vidURL(d0.vid),d0.vid2&&(()=>vidURL(d0.vid2)),()=>d0.vid].filter(Boolean);let si=0;
    m.src=srcs[0]();
    if(pl.t==='poster')m.style.cssText='object-fit:contain;background:#e3d0b7';
    const go=()=>{if(m.dataset.hold)return;const q=m.play();if(q&&q.catch)q.catch(()=>{if(snd&&!m.muted){m.muted=true;m.play().catch(()=>{})}})};
    m.addEventListener('loadeddata',go);m.addEventListener('canplay',go);m.addEventListener('error',()=>{console.error('video source '+si,m.error&&m.error.code,m.error&&m.error.message);
      if(++si<srcs.length){m.src=srcs[si]();go()}});
    try{new IntersectionObserver(es=>{if(es[0].isIntersecting)go()}).observe(m)}catch(e){}
    addEventListener('pointerdown',go,{once:true});requestAnimationFrame(go);setTimeout(go,300);setTimeout(go,900);return m}
  const d=CARD_DATA[pl.name]||{},src=d.img||(pl.imgs&&pl.imgs[0]),m=el('img','',src?'':'ic0');
  /* keep the subject in the middle of the thumbnail: its height in the photo, 0 = top, 1 = bottom */
  const f=!d.img&&src&&FOCUSN[pl.name];
  if(f)m.onload=()=>{const h=m.clientWidth*m.naturalHeight/m.naturalWidth,ch=m.clientHeight;
    if(h>ch)m.style.objectPosition='50% '+100*Math.max(0,Math.min(1,(f*h-ch/2)/(h-ch)))+'%'};
  if(pl.t==='poster'&&src)m.style.cssText='object-fit:contain;background:'+(d.bg||'#e3d0b7')+';';m.src=src||ICON[pl.t];m.alt=pl.name;m.decoding='async';return m;
}
function render(pl){
  const [kind,fields0]=CARD_FIELDS[pl.t],d=CARD_DATA[pl.name]||{},fields=d.fields?fields0.filter(f=>d.fields.includes(f[0])):fields0,dl=el('dl','');
  fields.forEach(([k,label])=>{
    const v=d[k],dd=el('dd',v||'To be added',v?'':'ph');
    if(k==='link'&&/^https?:/.test(v)){const a=el('a','Open ↗');a.href=v;a.target='_blank';a.rel='noopener';dd.replaceChildren(a)}
    dl.append(el('dt',label),dd)});
  const img=picture(pl),btn=el('button',d.tour===true?'Explore flow':'Full view');img.onclick=btn.onclick=()=>{play('press');openView()};
  const ex=[];
  if(pl.name==='Cold Escape'&&window.__cheatRun){
    const w=el('div','','chx'),n=el('div','☎  468-555-0100','chn');n.onclick=e=>{e.stopPropagation();window.__cheatRun()};
    w.append(n,el('div','Dial when winter overstays its welcome.','chs'));ex.push(w)}
  if(pl.name==='Wands & Witts'&&window.__noxRun&&!matchMedia('(pointer:coarse)').matches){
    const w=el('div','','chx'),n=el('div','✦  Nox','chn');n.onclick=e=>{e.stopPropagation();window.__noxRun()};
    w.append(n,el('div','Whisper it when the lights are too bright.','chs'));ex.push(w)}
  inner.replaceChildren(img,el('small',kind),el('h2',pl.name),dl,el('p',d.desc||'Add a short description of this side quest.',d.desc?'':'ph'),...ex,btn);
}
window.openLabViewer = openView;
window.resetLabViewer = () => {
  if(sc.classList.contains('on')) stopShowcase();
  if(v.classList.contains('on')) closeView();
  if(actPin) unfocus();
};
function openView(){
  if(!actPin)return;
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  const x=el('div','','hk'),row=el('div','','ctl vbar');x.innerHTML='<b>Esc</b><span>Close</span>';x.onclick=closeView;
  if(actPin.t==='photo'){scLoad().catch(()=>{});const b=el('div','','hk');b.innerHTML='<b>S</b><span>Hold for showcase</span>';b.dataset.hold='s';holdBind(b);row.append(b)}
  const project=CARD_DATA[actPin.name];
  if(project?.linkLabel){
    const b=el('div','','hk'),key=project.linkKey;
    b.innerHTML='<b>'+key.toUpperCase()+'</b><span>Hold for '+project.linkLabel+'</span>';
    b.dataset.hold=key;
    b._act=()=>window.open(project.link,'_blank','noopener');
    holdBind(b);row.append(b)
  }
  if(actPin.name==='Pay to Know'){const b=el('div','','hk pp');b.innerHTML='<b>Space</b><span>Pause</span>';b.onclick=payToggle;row.append(b)}
  if(CARD_DATA[actPin.name]?.tour){
    const tour=picture(actPin,1);
    tour.mount(v,row,()=>{play('escape');closeView()});
    return;
  }
  row.append(x);const hd=el('div',actPin.name,'hb t nb-head');stopMedia();v.replaceChildren(hd,picture(actPin,1),row);
  v.classList.add('on');
  /* heavy interaction: keep it invisible until it has loaded and its frames are steady, then reveal */
  const fr=v.querySelector('iframe');v.classList.toggle('ldg',!!fr);
  if(fr){const ld=el('div','Loading','vld');ld.dataset.t='Loading';v.append(ld);fr.classList.add('wait');
    const t0=performance.now(),done=()=>{if(!fr.isConnected||!fr.classList.contains('wait'))return;
      setTimeout(()=>{v.classList.remove('ldg');fr.classList.remove('wait');ld.classList.add('out');setTimeout(()=>ld.remove(),350)},Math.max(0,700-(performance.now()-t0)))};
    const settle=()=>{const w=fr.contentWindow;if(!w||!w.requestAnimationFrame)return done();
      let last=0,ok=0;const tick=n=>{if(!fr.isConnected)return;
        ok=last&&n-last<40?ok+1:0;last=n;
        if(ok>=24||performance.now()-t0>5000)done();else w.requestAnimationFrame(tick)};w.requestAnimationFrame(tick)};
    fr.addEventListener('load',()=>setTimeout(settle,150),{once:true})}
}
/* Pay to Know only: Space (or the bar key) pauses / resumes the video */
function payToggle(){const pv=v.querySelector('video[aria-label="Pay to Know"]');if(!pv)return;
  if(pv.dataset.hold){delete pv.dataset.hold;pv.play().catch(()=>{})}else{pv.dataset.hold='1';pv.pause()}
  const sp=v.querySelector('.pp span');if(sp)sp.textContent=pv.dataset.hold?'Play':'Pause'}
function stopMedia(){v.querySelectorAll('video').forEach(m=>{m.pause();m.removeAttribute('src');m.load()})}
function closeView(){if(v.querySelector(".nb-tour"))c.querySelector("button")?.focus({preventScroll:true});v.classList.remove('on');
  // Keep the last frame visible until the viewer has faded out.
  const film=v.querySelector('video[aria-label="Nova Design System"],video[aria-label="The Numbers Game"]');
  if(film){film.dataset.hold='1';film.pause()}else stopMedia();
  const closing=v.firstChild;
  setTimeout(()=>{
    if(v.classList.contains('on')||v.firstChild!==closing)return;
    if(film)stopMedia();
    v.replaceChildren()
  },500);
  c.classList.add('nh');addEventListener('pointermove',()=>c.classList.remove('nh'),{once:true})}
addEventListener('keyup',e=>{if('sgf'.includes(e.key.toLowerCase()))holdCancel()},true);
let HOLD=null;const HOLD_MS=740;
function holdStart(b){
  if(HOLD||sc.classList.contains('on'))return;
  const t=b.querySelector('b')||b,NS='http://www.w3.org/2000/svg',w=t.offsetWidth,h=t.offsetHeight,rims=[0,1].map(flip=>{
    const sv=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');
    sv.setAttribute('width',w);sv.setAttribute('height',h);
    sv.style.cssText='position:absolute;left:-1px;top:-1px;overflow:visible;pointer-events:none'+(flip?';transform:scaleX(-1)':'');
    p.setAttribute('d','M'+w/2+',1H'+(w-1)+'V'+(h-1)+'H'+w/2);p.setAttribute('pathLength','1');
    p.setAttribute('fill','none');p.setAttribute('stroke','#FFD21F');p.setAttribute('stroke-width','2');p.setAttribute('stroke-dasharray','1');
    p.style.strokeDashoffset=1;sv.append(p);t.append(sv);
    const an=p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:HOLD_MS,easing:'linear',fill:'both'});
    return {sv,an}});
  REV.forEach(r=>r.remove());REV=[];
  HOLD={b,rims,t:setTimeout(()=>{holdCancel(true);play('press');(b._act||startShowcase)()},HOLD_MS)};
  if(BUF.hold){unlock();const hs=AC.createBufferSource(),hg=AC.createGain();hs.buffer=BUF.hold;hg.gain.value=.9;hs.connect(hg).connect(AC.destination);hs.start();HOLD.snd={s:hs,g:hg}}
}
let REV=[];
function holdCancel(done){if(!HOLD)return;clearTimeout(HOLD.t);const H=HOLD;HOLD=null;
  if(H.snd){const t=AC.currentTime;try{H.snd.g.gain.cancelScheduledValues(t);H.snd.g.gain.setValueAtTime(H.snd.g.gain.value,t);H.snd.g.gain.linearRampToValueAtTime(0,t+.06);H.snd.s.stop(t+.07)}catch(e){}}
  if(done===true){H.rims.forEach(r=>r.sv.remove());return}
  H.rims.forEach(r=>{r.an.reverse();REV.push(r.sv);r.an.onfinish=()=>{r.sv.remove();REV=REV.filter(x=>x!==r.sv)}})}
function holdBind(b){
  b.addEventListener('pointerdown',e=>{if(e.button===0)holdStart(b)});
  ['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,()=>holdCancel()));
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.style.touchAction='none';
}
addEventListener('keydown',e=>{
  const open=v.classList.contains('on'),isV=e.key.toLowerCase()==='f'&&!e.ctrlKey&&!e.metaKey&&!e.altKey;
  if(!sc.classList.contains('on')&&window.__cheatKey)window.__cheatKey(e);
  if(!sc.classList.contains('on')&&window.__noxKey)window.__noxKey(e);
  if(sc.classList.contains('on')){e.preventDefault();e.stopImmediatePropagation();scKey(e);return}
  if(open&&v.querySelector('.nb-tour')){v.querySelector('.nb-tour').handleKey(e);return}
  if(open){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'){play('escape');closeView()}else if(e.key===' '&&!e.repeat){payToggle()}else{const hb=v.querySelector('[data-hold="'+e.key.toLowerCase()+'"]');if(hb&&!e.repeat)holdStart(hb)}}
  else if(isV&&actPin){e.preventDefault();play('press');openView()}
},true);
v.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
/* ===== Photography showcase (layered parallax) ===== */
const SC_LAYERS={"Innocence Lost":["assets/images/showcase/innocence-lost-01.webp","assets/images/ui/graphic.webp"],"Night Shift":["assets/images/showcase/night-shift-01.webp","assets/images/ui/graphic-02.webp"],"Safehouse":["assets/images/showcase/safehouse-01.webp","assets/images/ui/graphic-03.webp"],"Power Lines":["assets/images/showcase/power-lines-01.webp","assets/images/ui/graphic-04.webp"],"A Taste of Freedom":["assets/images/showcase/a-taste-of-freedom-01.webp","assets/images/ui/graphic-05.webp"],"The Dark Knight":["assets/images/showcase/the-dark-knight-01.webp","assets/images/ui/graphic-06.webp"],"Cold Escape":["assets/images/showcase/cold-escape-01.webp","assets/images/ui/graphic-07.webp"],"Trouble on the Horizon":["assets/images/showcase/trouble-on-the-horizon-01.webp","assets/images/ui/graphic-08.webp"],"Collateral Beauty":["assets/images/showcase/collateral-beauty-01.webp","assets/images/ui/graphic-09.webp"],"Into the Wild":["assets/images/showcase/into-the-wild-01.webp","assets/images/ui/graphic-10.webp"],"Grounded":["assets/images/showcase/grounded-01.webp","assets/images/ui/graphic-11.webp"],"No Way Out":["assets/images/showcase/no-way-out-01.webp","assets/images/ui/graphic-12.webp"],"Midnight Confessions":["assets/images/showcase/midnight-confessions-01.webp","assets/images/ui/graphic-13.webp"],"Forbidden Fruit":["assets/images/showcase/forbidden-fruit-01.webp","assets/images/ui/graphic-14.webp"],"Heaven's Wrath":["assets/images/showcase/heavens-wrath-01.webp","assets/images/ui/graphic-15.webp"],"The Path to Peace":["assets/images/showcase/the-path-to-peace-01.webp","assets/images/ui/graphic-16.webp"]};
const SHOWCASE_MUSIC=AUDIO_DATA['showcase-music'],SC_HOLD=3200;
const sc=document.getElementById('sc');window.__cheatOK=()=>v.classList.contains('on')&&!sc.classList.contains('on');let scList=[],scI=0,scT=0,scTok=0,scPaused=false;
const dkey=pl=>{const m=((CARD_DATA[pl.name]||{}).date||'').split('/');return m.length===3?+(m[2]+m[1]+m[0]):0};
let scSeen=new Set(),scBuf=null,scDec=null,scSrc=null,scMTok=0;
function scLoad(){
  if(!scDec){const bin=atob(SHOWCASE_MUSIC),u8=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);
    scDec=new Promise((ok,no)=>AC.decodeAudioData(u8.buffer,ok,no)).then(x=>scBuf=x)}
  return scDec;
}
function scMusic(up,fd=.8){
  const tok=++scMTok;
  if(scSrc){const o=scSrc;scSrc=null;try{o.g.gain.cancelScheduledValues(AC.currentTime);o.g.gain.setValueAtTime(o.g.gain.value,AC.currentTime);o.g.gain.linearRampToValueAtTime(0,AC.currentTime+fd);o.s.stop(AC.currentTime+fd+.05)}catch(e){}}
  if(!up)return;
  AC.resume();
  scLoad().then(()=>{
    if(tok!==scMTok)return;
    const s=AC.createBufferSource(),g=AC.createGain();s.buffer=scBuf;s.loop=true;
    g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(.7*(window.__musG?window.__musG():1),AC.currentTime+2.5);
    s.connect(g).connect(AC.destination);s.start();scSrc={s,g};
  }).catch(e=>console.error('showcase music',e));
}
window.__musSet=()=>{if(scSrc)scSrc.g.gain.setTargetAtTime(.7*(window.__musG?window.__musG():1),AC.currentTime,.05)};
const scRM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ambient depth: drifting dust behind the subject, soft bokeh in front, slow warm light leak (all passive, no input) */
function scAtmos(sl,p2,D){
  const r=Math.random,mk=(n,fr)=>{const c=el('div','','dust'+(fr?' fr':''));
    for(let k=0;k<n;k++){const e=document.createElement('i'),sz=fr?8+r()*16:1.5+r()*3.5,op=fr?.10+r()*.14:.35+r()*.4,
        dx=(r()-.5)*(fr?14:7)-(fr?4:2),dy=-(fr?18+r()*22:8+r()*14);
      e.style.cssText='left:'+(r()*100)+'%;top:'+(25+r()*80)+'%;width:'+sz+'px;height:'+sz+'px';
      e.animate([{transform:'translate3d(0,0,0)',opacity:0},{opacity:op,offset:.18},{opacity:op*.5,offset:.55},{opacity:op,offset:.8},{transform:'translate3d('+dx+'vw,'+dy+'vh,0)',opacity:0}],
        {duration:D,delay:-r()*D*.4,easing:'linear',fill:'both'});
      c.append(e)}
    return c};
  const lk=el('div','','lk');
  lk.animate([{transform:'translate3d(-4%,2%,0) scale(1.05)',opacity:.5},{opacity:1,offset:.5},{transform:'translate3d(4%,-2%,0) scale(1.15)',opacity:.55}],{duration:D,easing:'ease-in-out',fill:'forwards'});
  sl.insertBefore(mk(26,0),p2);sl.append(mk(9,1),lk);
}
const SC_PX=Object.fromEntries(['Cold Escape','Into the Wild','Midnight Confessions'].map(n=>[n,{b:[1.08,1.15],f:[1.02,1.06],k:1}]));
SC_PX['A Taste of Freedom']={fixed:1,b:[1.14,1.06],bx:[.7,-.7],f:[1,1.12],fx:[-1.5,3]};
SC_PX['Midnight Confessions'].screen=1;
['Forbidden Fruit','Power Lines','Innocence Lost'].forEach(n=>SC_PX[n]={b:[1.03,1.09],f:[1.04,1.14],k:1.8,m:1.3});
function scImg(src,cls){const i=new Image();i.className=cls;i.alt='';i.src=src;return i}
function scShow(i,dir){
  scI=(i+scList.length)%scList.length;scSeen.add(scI);const tok=++scTok,pl=scList[scI],d=CARD_DATA[pl.name]||{},L=SC_LAYERS[pl.name];
  const bi=scImg(L[0],'lb'),fi=scImg(L[1],'lf');
  if((SC_PX[pl.name]||{}).screen)fi.style.mixBlendMode='screen';
  Promise.all([bi.decode(),fi.decode()]).catch(()=>{}).then(()=>{
    if(tok!==scTok||!sc.classList.contains('on'))return;
    const sl=el('div','','sl'),p1=el('div','','p1'),p2=el('div','','p2');
    p1.append(bi);p2.append(fi);
    sl.append(p1,p2);
    const old=sc.querySelector('.sl.on');sc.insertBefore(sl,sc.querySelector('.vg'));
    const D=SC_HOLD+1400,s=(scI%2?-1:1)*(dir||1),o={duration:D,easing:'linear',fill:'forwards'};
    const z=(scI%2?-1:1),sx=(dir||1)*.25,pk=SC_PX[pl.name]||{b:[1.03,1.07],f:[1.04,1.11],k:1.8},fx=!!pk.fixed,
      a0=fx?pk.b[0]:(z>0?pk.b[0]:pk.b[1]),a1=fx?pk.b[1]:(z>0?pk.b[1]:pk.b[0]),f0=fx?pk.f[0]:(z>0?pk.f[0]:pk.f[1]),f1=fx?pk.f[1]:(z>0?pk.f[1]:pk.f[0]),
      mm=pk.m||1,bx0=fx?pk.bx[0]:-sx*mm,bx1=fx?pk.bx[1]:sx*mm,fx0=fx?pk.fx[0]:sx*pk.k*mm,fx1=fx?pk.fx[1]:-sx*pk.k*mm,G=pl.name==='Into the Wild'?1:1.2,zs=q=>1+(q-1)*G;
    const by=z*.45,fy=-z*.8,fr=z*.35;   /* gentle vertical float; foreground drifts opposite and tilts a hair */
    bi.animate([{transform:'translate3d('+(bx0*G)+'%,'+(-by)+'%,0) scale('+zs(a0)+')'},{transform:'translate3d('+(bx1*G)+'%,'+by+'%,0) scale('+zs(a1)+')'}],o);
    fi.animate([{transform:'translate3d('+(fx0*G)+'%,'+(-fy)+'%,0) rotate('+(-fr)+'deg) scale('+zs(f0)+')'},{transform:'translate3d('+(fx1*G)+'%,'+fy+'%,0) rotate('+fr+'deg) scale('+zs(f1)+')'}],o);
    if(!scRM){
      scAtmos(sl,p2,D);
    }
    requestAnimationFrame(()=>requestAnimationFrame(()=>{sl.classList.add('on');if(old){old.classList.remove('on');setTimeout(()=>old.remove(),900)}}));
    clearTimeout(scT);if(!scPaused)scT=setTimeout(scNext,SC_HOLD);
    const nx=SC_LAYERS[scList[(scI+1)%scList.length].name];nx.forEach(u=>{const m=new Image();m.src=u;m.decode().catch(()=>{})});
  });
}
function scNext(){if(scSeen.size>=scList.length)endShowcase();else scShow(scI+1,1)}
function endShowcase(){
  clearTimeout(scT);scTok++;
  if(actPin){actPin.el.classList.remove('act');actPin=null;layer.classList.remove('fc');fEl.classList.remove('on')}
  try{clearKf()}catch(e){}if(window.__resetBg)window.__resetBg();
  closeView();try{fly=null}catch(e){}fit();tS=scale;wake();
  sc.classList.add('end');
  scMusic(false,2.5);   /* music fades from the end of the last photo and is silent 0.6s before the loading screen ends (3.1s) */
  const ld=el('div','Loading','ld');ld.dataset.t='Loading';sc.append(ld);
  setTimeout(()=>{if(sc.classList.contains('end')){sc.classList.add('ld2');ld.classList.add('on')}},1400);
  setTimeout(()=>{
    if(!sc.classList.contains('end'))return;
    playGta();
    sc.style.transition='none';sc.classList.remove('on','end','ld2');void sc.offsetWidth;sc.style.transition='';
    sc.replaceChildren();
  },3100);
}
function startShowcase(){
  scSeen=new Set();sc.classList.remove('end','ld2');sc.style.transition='';
  const SC_SKIP=['Into the Wild','No Way Out','Grounded','Trouble on the Horizon','The Dark Knight',"Heaven's Wrath"];
  scList=PLACES.filter(p=>p.t==='photo'&&SC_LAYERS[p.name]&&!SC_SKIP.includes(p.name)).sort((a,b)=>dkey(a)-dkey(b));
  if(!scList.length)return;
  const xb=el('div','','ctl');xb.innerHTML='<div><b>Esc</b><span>Exit</span></div>';xb.firstChild.onclick=()=>{play('escape');stopShowcase()};
  sc.replaceChildren(el('div','','vg'),el('div','','gr'),xb);
  scPaused=false;sc.classList.add('on');scShow(Math.max(0,scList.indexOf(actPin)),1);scMusic(true);
}
function stopShowcase(){scTok++;clearTimeout(scT);sc.classList.remove('on','end','ld2');scMusic(false);setTimeout(()=>{if(!sc.classList.contains('on'))sc.replaceChildren()},800)}
function scKey(e){if(e.key==='Escape'){play('escape');stopShowcase()}}
sc.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
/* tooltip <-> card morph */
(function follow(t){
  const dt=Math.min(34,t-last||16);last=t;
  // open the card only once the map has arrived at the pin
  const arrived=!fly||fly.p>.4;
  if(actPin&&actPin!==pin&&arrived){if(pin)pin.el.classList.remove('mc');pin=actPin;k=0;render(pin);pin.el.classList.add('mc')}
  if(window.pendingEntry && actPin!==window.pendingEntry) window.pendingEntry=null;
  if(window.pendingEntry && pin===actPin && arrived){
    window.pendingEntry=null;
    openView();
  }

  if(pin){
    k=Math.max(0,Math.min(1,k+(actPin===pin?dt:-dt)/300));
    const e=k*k*k*(k*(6*k-15)+10),a=pin.el.querySelector('.tip').getBoundingClientRect(),
      r=pin.el.querySelector('.ic').getBoundingClientRect(),m=matchMedia('(pointer:coarse),(max-width:760px)').matches,w=m?Math.min(303,innerWidth-32):303,h=Math.min(inner.offsetHeight+2,innerHeight-(m?96:144)),g=14;
    let x=r.right+g,y=r.top+r.height/2-h/2;
    if(pin.sl)x=r.left-g-w;
    if(CARD_DATA[pin.name]?.tour)x=Math.max(8,Math.min(innerWidth-w-8,x));
    if(x<8){x=(innerWidth-w)/2;y=r.bottom+g}
    if(m){x=(innerWidth-w)/2;y=(innerHeight-h)/2}
    y=Math.max(m?48:72,Math.min(y,innerHeight-(m?48:72)-h));
    const mix=(from,to)=>from+(to-from)*e+'px';
    Object.assign(c.style,{visibility:'visible',transform:'translate3d('+mix(a.left,x)+','+mix(a.top,y)+',0)',width:mix(a.width,w),height:mix(a.height,h),overflowY:k===1?'auto':'hidden'});
    inner.style.opacity=Math.max(0,(e-.15)/.85);
    if(actPin!==pin&&k===0){c.style.visibility='hidden';pin.el.classList.remove('mc');pin.sl=undefined;pin=null;closeView()}
  }
  requestAnimationFrame(follow);
})(0);
})();
