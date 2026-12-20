(function(){
/* Adaptive background. Add photos per category or per pin:
   ADAPTIVE_IMGS.photo=['img1.jpg','img2.jpg']  or  PLACES[i].imgs=[...]  — colour glow is used until then. */
window.ADAPTIVE_IMGS=window.ADAPTIVE_IMGS||{};
const PHOTOS={"Night Shift": "assets/images/photos/night-shift.webp", "A Taste of Freedom": "assets/images/photos/a-taste-of-freedom.webp", "The Path to Peace": "assets/images/photos/the-path-to-peace.webp", "Midnight Confessions": "assets/images/photos/midnight-confessions.webp", "Trouble on the Horizon": "assets/images/photos/trouble-on-the-horizon.webp", "Innocence Lost": "assets/images/photos/innocence-lost.webp", "Safehouse": "assets/images/photos/safehouse.webp", "Forbidden Fruit": "assets/images/photos/forbidden-fruit.webp", "Collateral Beauty": "assets/images/photos/collateral-beauty.webp", "No Way Out": "assets/images/photos/no-way-out.webp", "Power Lines": "assets/images/photos/power-lines.webp", "Into the Wild": "assets/images/photos/into-the-wild.webp", "Grounded": "assets/images/photos/grounded.webp", "Cold Escape": "assets/images/photos/cold-escape.webp", "The Dark Knight": "assets/images/photos/the-dark-knight.webp", "Heaven's Wrath": "assets/images/photos/heavens-wrath.webp"};
PLACES.filter(p=>p.t==='photo').forEach(p=>{if(PHOTOS[p.name])p.imgs=[PHOTOS[p.name]]});
const COL={code:['#2fe39a','#12806a','#7dffcb'],photo:['#ffb454','#d9562b','#ffe29a'],video:['#ff5d73','#7a1fa2','#ffa0ab'],inter:['#8b7bff','#2c3fd1','#c4bcff'],design:['#3fb6ff','#1a56c4','#9fdcff'],book:['#e6c07b','#8a5a2b','#fff0c9'],poster:['#ff8fd1','#b3347f','#ffd0ec']};
const PIN_COL={'Wands & Witts':['#d9b88c','#9c1f26','#2b7a96']};
const L=[...document.querySelectorAll('#abg .al')];let cur=null,li=0;
const abgEl=document.getElementById('abg');let mixT=0,mixRun=0;
function fadeSea(t){mixT=t;if(mixRun)return;mixRun=1;(function st(){const m=window.bgMix||0,d=mixT-m;abgEl.style.backgroundColor=PAL[style].sea;if(Math.abs(d)<.015){window.bgMix=mixT;draw();mixRun=0;return}window.bgMix=m+d*.14;draw();requestAnimationFrame(st)})()}
function setBg(pl){
  if(pl===cur&&(!pl||L[li].classList.contains('on')))return;cur=pl;fadeSea(pl?1:0);const old=L[li];
  if(!pl){old.classList.remove('on');return}
  const nx=L[li^1],imgs=pl.imgs||ADAPTIVE_IMGS[pl.t]||[],c=PIN_COL[pl.name]||COL[pl.t]||COL.photo,pos=['0','27%','54%'];
  nx.innerHTML=(imgs.length===1?[0]:[0,1,2]).map(i=>'<i style="left:'+pos[i]+';'+(imgs.length===1?'width:100%;':'')+'background-image:'+(imgs.length?'url('+imgs[(i+(pl.name.length))%imgs.length]+')':'radial-gradient(ellipse at '+[30,70,45][i]+'% '+[35,60,85][i]+'%,'+c[i]+' 0,transparent 68%)')+'"></i>').join('');
  nx.classList.add('on');old.classList.remove('on');li^=1;
}
let hov=null,mx=-1,my=-1,lk=0;
const want=()=>actPin||kfPin||hov,sync=()=>{if(!lk)setBg(want())};
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(e.pointerType==='touch')return;const h=PLACES.find(p=>p.el.contains(e.target))||null;if(h!==hov&&!(h===null&&e.target===cv&&cv.classList.contains('drag'))){hov=h;sync()}},{passive:true});
const _fp=focusPin;focusPin=function(pl){_fp(pl);sync()};
const _uf=unfocus;unfocus=function(){const was=actPin;_uf();
  if(was){const el=document.elementFromPoint(mx,my);hov=PLACES.find(p=>el&&p.el.contains(el))||null}sync()};
const _sk=setKf;setKf=function(pl){lk++;_sk(pl);lk--;sync()};
const _ck=clearKf;clearKf=function(){_ck();sync()};
window.__resetBg=function(){hov=null;sync()};
PLACES.forEach(pl=>{const ic=pl.el.querySelector('.ic');
  ic.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;hov=pl;sync()});
  ic.addEventListener('pointerleave',()=>{if(hov===pl)hov=null;sync()})});
window.bgMix=0;
})()