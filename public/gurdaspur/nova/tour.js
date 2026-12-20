const $=s=>document.querySelector(s),main=$('main'),nav=$('nav'),play=$('#play'),modal=$('dialog'),zoom=$('#zoom')
const chapters=[
['Overview','One color, many decisions.','I built Nova in Figma to keep everyday decisions consistent across a SaaS interface. Follow a single purple from the palette to a button, then explore the components that share it.',['Logo','Avatar','Button/Primary','Badge','Navigation/Tabs Group','Pagination/Pagination']],
['Foundations','Start with the primitives.','I defined color, type and spacing alongside dimensions, corner radii, borders, opacity, layout and shadows. Open any reference to inspect the scale.',['Palette']],
['Tokens','From purple to primary.','Purple 600 supplies #4619CC. I assigned it to the primary action background, then mapped that role to the default primary button. The token browser follows those references in both modes.',['Button/Primary','Icon Button/Primary','Link']],
['Identity','A mark that fits.','The wordmark pairs the symbol with the Nova name. The symbol can stand alone in a narrow sidebar, while the avatar identifies the person signed in.',['Logo','Avatar']],
['Icons','Small cues for common tasks.','I grouped icons used for actions and navigation on the Foundations page. The same arrow can indicate a next page or a nested menu.',['Icons','Icons','Icons','Icons','Icons','Icons']],
['Actions','What happens on press?','I separated primary, secondary, subtle and destructive actions. Compare the focus ring, pressed state and loading indicator across sizes, then inspect icon buttons and links.',['Button/Primary','Button/Secondary','Button/Subtle','Button/Danger','Icon Button/Primary','Link']],
['Navigation','From a tab to a workspace.','I combined individual items into tab groups, breadcrumbs and pagination. Workspace and account menus sit inside the sidebar, which can collapse to an icon rail.',['Sidebar','Workspace Selector/Trigger','Account Menu/Trigger']],
['Feedback','Status at a glance.','I designed badges in two sizes and seven variants. The tooltip gives a collapsed sidebar icon a readable label on hover.',['Badge','Badge','Badge','Badge','Badge','Tooltip']]
]
let step=0,timer=0
const src=a=>'nova/svg/'+a.id+'.svg'
function stop(){clearInterval(timer);timer=0;play.textContent='▶ Play tour'}
function focusAsset(a){
 stop();$('footer strong').textContent=a.family+' / '+a.label;zoom.className=a.night?'dark':'light';$('#fit').textContent='Zoom'
 let img=new Image();img.src=src(a);img.alt=a.family+' '+a.label;zoom.replaceChildren(img);modal.showModal()
}
$('#fit').onclick=()=>{$('#fit').textContent=zoom.classList.toggle('full')?'Fit':'Zoom'}
$('#close').onclick=()=>modal.close()
function tokenTable(){
 const index=new Map(tokens.map(a=>[a[0],a]))
 function value(t,d,depth=0){
 if(!t||depth>10)return '—'
 let v=t[2][d]??t[2][0]
 if(v?.id)return value(index.get(v.id),d,depth+1)
 if(v?.r!=null)return '#'+[v.r,v.g,v.b,...(v.a<1?[v.a]:[])].map(n=>Math.round(n*255).toString(16).padStart(2,'0')).join('').toUpperCase()
 return String(v)
 }
 main.insertAdjacentHTML('beforeend','<h2>Token browser</h2><div class="row"><input type="search" aria-label="Search tokens" placeholder="Search 957 variables"><select aria-label="Token mode"><option>Light</option><option>Dark</option></select><output></output></div><article></article>')
 function show(){
 let q=$('input').value.toLowerCase(),items=tokens.filter(a=>a[1].toLowerCase().includes(q))
 $('output').textContent=items.length+' matches'
 let frag=document.createDocumentFragment()
 for(let a of items){
 let d=$('select').selectedIndex,v=value(a,d),ref=index.get((a[2][d]??a[2][0])?.id),row=document.createElement('div'),r=document.createElement('span');row.className='token';row.append(a[1],r)
 if(v.startsWith('#')){let dot=document.createElement('i');dot.style.background=v;r.append(dot)}
 r.append((ref?ref[1]+' → ':'')+v);frag.append(row)
 }
 $('article').replaceChildren(frag)
 }
 $('input').oninput=$('select').onchange=show;show()
}
function render(i){
 step=i;window.scrollTo(0,0)
 let [section,title,desc,features]=chapters[i]
 nav.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-current',String(k===i)))
 nav.children[i].scrollIntoView({block:'nearest',inline:'nearest'})
 $('.meter i').style.width=(i+1)/chapters.length*100+'%'
 main.innerHTML='<div class="hero"><div class="intro"><small>0'+(i+1)+' / 08 &nbsp; · &nbsp; '+section+'</small><h1>'+title+'</h1><p>'+desc+'</p><button id="next">'+(i===7?'Back to overview':'Next · '+chapters[i+1][0])+' →</button></div><div class="scene"></div></div>'
 $('#next').onclick=()=>go((i+1)%8)
 let seen={}
 features.forEach((f,k)=>{
 let a=assets.filter(x=>x.family===f&&!x.night)[seen[f]||0]||assets.find(x=>x.family===f)
 seen[f]=(seen[f]||0)+1
 let card=document.createElement('div'),img=new Image();img.alt=f+' '+a.label;img.src=src(a);card.className=a.night?'dark':'light';card.style.setProperty('--d',k*90+'ms');card.append(img);$('.scene').append(card)
 })
 if(i===0){main.insertAdjacentHTML('beforeend','<h2>Inside the Figma file</h2><p>957 variables · 299 main components and variants · Work in progress</p>');return}
 if(section==='Tokens')return tokenTable()
 let all=assets.filter(a=>a.section===section)
 main.insertAdjacentHTML('beforeend','<div class="row"><select aria-label="Component family"><option value="">All families</option></select><select aria-label="Color mode"><option>Both modes</option><option>Light</option><option>Dark</option></select><output></output></div><article></article>')
 let [family,mode]=main.querySelectorAll('select')
 for(let f of new Set(all.map(a=>a.family)))family.add(new Option(f,f))
 if(section==='Foundations')mode.hidden=true
 function draw(){
 let shown=all.filter(a=>(!family.value||a.family===family.value)&&(!mode.selectedIndex||a.night===(mode.selectedIndex===2)))
 $('output').textContent=shown.length?shown.length+' exports':'No exports in this mode'
 let area=$('article');area.replaceChildren()
 for(let f of new Set(shown.map(a=>a.family))){
 let h=document.createElement('h2'),grid=document.createElement('div');h.textContent=f.replaceAll('/',' / ');grid.className='grid'+(section==='Foundations'?' wide':'');area.append(h,grid)
 for(let a of shown.filter(a=>a.family===f)){
 let tile=document.createElement('button'),box=document.createElement('span'),img=new Image(),label=document.createElement('b')
 img.loading='lazy';img.decoding='async';img.alt=f;img.src=src(a);box.append(img);tile.className='tile '+(a.night?'dark':'light');label.textContent=a.label+(a.night?' · Dark':'');tile.append(box,label);tile.onclick=()=>focusAsset(a);grid.append(tile)
 }}
 }
 family.onchange=mode.onchange=()=>{stop();draw()};draw()
}
function go(i){stop();render(i)}
chapters.forEach(([s],i)=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>go(i);nav.append(b)})
play.onclick=()=>{if(timer)return stop();if(step===7)render(0);play.textContent='Ⅱ Pause';timer=setInterval(()=>{if(step===7)return stop();render(step+1)},5500)}
document.addEventListener('keydown',e=>{
 if(modal.open)return
 if(e.key==='Escape'&&parent!==window){parent.postMessage('nova-close','*');return}
 if(e.target.matches('input,select'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(Math.max(0,Math.min(7,step+(e.key==='ArrowRight'?1:-1))))}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
window.addEventListener('wheel',stop,{passive:true});window.addEventListener('touchmove',stop,{passive:true})
render(0)
