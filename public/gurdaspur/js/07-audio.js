/* MAP / AUDIO headings + Audio settings screen. Music = showcase mode music, SFX = every interface/effect sound.
   Each sound keeps its own base level (GAIN table); the SFX slider only scales them all by the same factor, so their balance never changes. */
(function(){
const LS=(k,d=10)=>{try{const v=localStorage.getItem(k);return v===null?d:Math.max(0,Math.min(10,+v||0))}catch(e){return d}},
 SV=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const val={music:LS('g_music',5),sfx:LS('g_sfx',8),media:LS('g_media',2)};window.__medV=()=>val.media/10;window.__medSet=()=>document.querySelectorAll('video').forEach(v=>v.volume=window.__medV());
window.__sfxG=()=>Math.pow(val.sfx/10,2);window.__musG=()=>Math.pow(val.music/10,2);
const mh=document.querySelector('h1.mh'),ah=document.getElementById('ah'),au=document.createElement('div');au.id='au';
const ROWS=[['music','Music'],['sfx','SFX'],['media','Media']];let sel=0;
au.innerHTML='<div class="bgi"></div><div class="ar">'+ROWS.map(r=>'<div class="rw" data-k="'+r[0]+'"><span>'+r[1]+'</span><div class="sl"><i></i></div><em></em></div>').join('')+'</div>'+
 '<div class="ctl"><div class="g"><div><b class="ak"><i>↑</i><i>↓</i></b><span>Select</span></div><div><b class="ak"><i>←</i><i>→</i></b><span>Adjust</span></div><div><b>Esc</b><span>Back</span></div></div></div>';
document.body.appendChild(au);
const rows=[...au.querySelectorAll('.rw')];
const paint=()=>rows.forEach((r,i)=>{const k=r.dataset.k;r.classList.toggle('on',i===sel);r.querySelector('i').style.width=val[k]*10+'%';r.querySelector('em').textContent=val[k]});
const isOpen=()=>au.classList.contains('on');
const blocked=()=>(typeof actPin!=='undefined'&&actPin)||document.getElementById('qv').classList.contains('on')||document.getElementById('sc').classList.contains('on')||document.body.classList.contains('nox');
function show(on){
  if(on===isOpen())return;if(on&&blocked())return;
  au.classList.toggle('on',on);mh.classList.toggle('dim',on);ah.classList.toggle('act',on);
  if(on){sel=0;paint();if(typeof clearKf==='function')clearKf()}
}
function setVal(i,v,quiet){const k=ROWS[i][0];v=Math.max(0,Math.min(10,v));if(v===val[k])return false;val[k]=v;SV('g_'+k,v);paint();if(k==='music'&&window.__musSet)window.__musSet();if(k==='media')window.__medSet();if(!quiet)play('hover');return true}
function hint(el,on){if(typeof curEl!=='undefined')curEl.classList.toggle('hov',on)}
[mh,ah].forEach(h=>{h.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hint(h,true);if(h===ah?!isOpen():isOpen())play('hover')}});
 h.addEventListener('pointerleave',()=>hint(h,false));
 h.addEventListener('pointerdown',e=>{if(e.button!==0)return;const want=h===ah;if(want===isOpen()||(want&&blocked()))return;play('press');show(want)})});
rows.forEach((r,i)=>{
  r.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&sel!==i){sel=i;paint();play('hover')}});
  const sl=r.querySelector('.sl'),at=e=>{const b=sl.getBoundingClientRect();setVal(i,Math.round((e.clientX-b.left)/b.width*10))};
  sl.addEventListener('pointerdown',e=>{if(e.button!==0)return;sel=i;paint();sl.setPointerCapture(e.pointerId);at(e);sl.onpointermove=at;
    sl.onpointerup=sl.onpointercancel=()=>{sl.onpointermove=null}})
});
addEventListener('keydown',e=>{
  if(!isOpen()||e.ctrlKey||e.metaKey||e.altKey)return;
  e.preventDefault();e.stopImmediatePropagation();
  const k=e.key;
  if(k==='Escape'){if(!e.repeat){play('escape');show(false)}}
  else if(k==='ArrowUp'||k==='ArrowDown'){const n=Math.max(0,Math.min(ROWS.length-1,sel+(k==='ArrowUp'?-1:1)));if(n!==sel){sel=n;paint();play('hover')}}
  else if(k==='ArrowLeft'||k==='ArrowRight')setVal(sel,val[ROWS[sel][0]]+(k==='ArrowLeft'?-1:1))
},true);
paint();
})();
