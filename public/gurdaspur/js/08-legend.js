// Map legend: pins stay white; click a category to colour its pins and dim the rest (click again to clear).
(()=>{const N={photo:['Photography','#4FC3F7'],video:['Films','#FF5A5F'],design:['UX Design','#6BE675'],poster:['Posters','#FF7AC8'],inter:['Interaction Design','#FFD23F'],code:['Software','#B18CFF'],book:['Through the Wire','#FF9F43']};
const col=t=>ICON[t].replace(/\.(svg|webp)$/,'-c.$1');
const css=document.createElement('style');css.textContent=`
#legend{position:fixed;left:8px;top:50%;transform:translateY(-50%);z-index:6;display:flex;flex-direction:column;align-items:flex-start;gap:3px;transition:opacity .4s}\nbody:has(#markers.fc) #legend{opacity:.35}
#legend button{display:flex;align-items:center;gap:10px;height:32px;padding:0 14px;border:0;border-radius:0;background:rgba(8,9,10,.85);color:#fff;font:500 13px var(--ff);cursor:pointer}
#legend button:hover,#legend button:focus-visible{background:#000}
#legend button[aria-pressed=true]{background:#fff;color:#000}
#legend img{width:22px;height:22px;object-fit:contain}
#markers .pin{transition:opacity .45s ease}#markers .pin.dim{opacity:.3}\n@keyframes lgpop{0%{transform:scale(1)}50%{transform:scale(1.12)}100%{transform:scale(1)}}\n#markers .pin.pop .ic{animation:lgpop .6s ease-out}
#lgc{display:none!important}#lgc.on{display:flex!important}\nbody:has(#markers[style*="none"]) #legend{display:none}`;
document.head.appendChild(css);
const hint=document.createElement('div');hint.id='lgc';hint.innerHTML='<b>C</b><span>Clear filter</span>';const fg=document.querySelector('.ctl .free');if(fg)fg.appendChild(hint);
const box=document.createElement('div');box.id='legend';let sel=null;
const paint=()=>{PLACES.forEach(p=>{p.el.querySelector('.ic').style.backgroundImage='url('+(p.t===sel?col(p.t):ICON[p.t])+')';p.el.classList.toggle('dim',!!sel&&p.t!==sel);p.el.classList.remove('pop');if(sel&&p.t===sel){void p.el.offsetWidth;p.el.classList.add('pop')}});
  hint.classList.toggle('on',!!sel);
  box.querySelectorAll('button').forEach(b=>{const on=b.dataset.t===sel;b.setAttribute('aria-pressed',on);b.firstChild.src=on?col(b.dataset.t):ICON[b.dataset.t]})};
Object.keys(N).filter(t=>PLACES.some(p=>p.t===t)).forEach(t=>{const b=document.createElement('button');b.dataset.t=t;b.innerHTML='<img alt=""><span>'+N[t][0]+'</span>';
  b.onpointerdown=e=>e.stopPropagation();b.onpointerenter=e=>{if(e.pointerType!=='touch')play('hover')};b.onclick=e=>{e.stopPropagation();unfocus();sel=sel===t?null:t;play(sel?'press':'escape');paint();b.blur()};box.appendChild(b)});
document.body.appendChild(box);paint();
addEventListener('keydown',e=>{if(sel&&(e.key==='Escape'||((e.key==='c'||e.key==='C')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA/.test(e.target.tagName)))){sel=null;play('escape');paint()}})})();
