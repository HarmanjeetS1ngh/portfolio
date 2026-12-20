// The parent handles navigation. Keep pin, audio and full-view shortcuts local.
const exitLab = document.getElementById('close-lab');
exitLab.addEventListener('pointerenter', e => {
  if (e.pointerType !== 'touch') play('hover');
});
// A tap that closes a card or panel must never also trigger Close Lab underneath it.
let lastOpen = 0, downOnExit = false;
const overlayOpen = () => !!(actPin || kfPin || document.querySelector('#qv.on,#sc.on,#au.on,#lgc.on'));
const mark = () => { if (overlayOpen()) lastOpen = performance.now(); };
window.addEventListener('pointerdown', e => { mark(); downOnExit = !!e.target.closest?.('#close-lab'); }, true);
new MutationObserver(mark).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['class']});
exitLab.onclick = e => {
  if (e.detail && (!downOnExit || performance.now() - lastOpen < 700)) return;
  play('escape');
  window.closeLab?.();
};
window.handleLabEscape = e => {
  if (e.key !== 'Escape' || !e.isTrusted || e.repeat || e.defaultPrevented || performance.now() - lastOpen < 400 || actPin || kfPin ||
      document.querySelector('#qv.on,#sc.on,#au.on,#lgc.on')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  exitLab.click();
};
// Check before the map's bubble handlers clear a focused pin or a filter.
window.addEventListener('keydown', window.handleLabEscape, true);

// The wrapper signals when the map is ready, after the entry screen.
window.addEventListener('lab:welcome',()=>{
  const note=document.getElementById('map-message');
  if(actPin||kfPin||document.querySelector('#qv.on,#sc.on,#au.on,#lgc.on'))return;
  const events=new AbortController();
  const options={signal:events.signal};
  let timer;
  function dismiss(){
    events.abort();
    clearTimeout(timer);
    note.classList.remove('shown');
    note.style.pointerEvents='none';
    setTimeout(()=>note.hidden=true,390);
  }
  function resume(){clearTimeout(timer);timer=setTimeout(dismiss,11000)}
  note.hidden=false;
  try{playGta()}catch(e){}
  requestAnimationFrame(()=>{if(!events.signal.aborted)note.classList.add('shown')});
  resume();
  note.querySelector('button').addEventListener('click',dismiss,options);
  for(const key of ['pointerenter','focusin'])note.addEventListener(key,()=>clearTimeout(timer),options);
  for(const key of ['pointerleave','focusout'])note.addEventListener(key,resume,options);
  window.addEventListener('pointerdown',e=>{if(!note.contains(e.target))dismiss()},{...options,capture:true});
  window.addEventListener('wheel',dismiss,{...options,passive:true});
  window.addEventListener('keydown',e=>{
    if(!note.contains(e.target)&&e.key!=='Tab'&&e.key!=='Shift')dismiss();
  },{...options,capture:true});
},{once:true});