function cipherImage(id){
  const img=new Image();
  img.src='assets/images/cipher/'+id+'.webp';
  img.alt='';
  img.draggable=false;
  return img;
}
function cipherCover(){
  const cover=document.createElement('div');
  cover.className='cs-cover';
  cover.append(cipherImage('cover-catalog'),cipherImage('cover-mobile-catalog'));
  return cover;
}

function cipherTour(){
  const slides=[
    ['Course catalog',
      ['before-catalog','A banner separated categories from courses.','Categories lacked course counts.'],
      ['catalog','Categories sit directly above the courses.','Each category shows its course count.']],
    ['Course player',
      ['before-player','Both descriptions stayed open.','The syllabus had no completion count.'],
      ['next','Each description collapses separately.','The syllabus counts completed lessons.']]
  ];
  return designPairViewer({
    title:'Class in Session',name:'CipherSchools',label:'CipherSchools before and after',slides,
    versions:['Before','After'],actions:['View before','View after'],image:cipherImage
  });
}

function designPairViewer({title,name,label,slides,versions,actions,image,keepMode=false}){
  const root=document.createElement('section');
  root.className='nb-tour cs-pairs';
  root.setAttribute('aria-label',label);
  root.innerHTML=`<div class="nb-copy">
    <div aria-live="polite" aria-atomic="true"><small></small><h2></h2><ul><li></li><li></li></ul></div>
    <button class="nb-alt"></button></div>
    <div class="nb-stage"><button class="cs-screen" aria-expanded="false"></button></div>`;
  const get=q=>root.querySelector(q), alt=get('.nb-alt'), screen=get('.cs-screen');
  root.mount=(viewer,bar,exit)=>{
    const header=document.createElement('div');
    header.className='hb t nb-head';
    header.textContent=title;header.append(document.createElement('span'));
    bar.classList.add('nb-bar','cs-controls');
    bar.innerHTML='<button class="hk"><b>←</b>Back</button><button class="hk"><b>→</b>Next</button><button class="hk"><b>Esc</b><span>Close</span></button>';
    const [back,next,close]=bar.children;
    let step=0,detail=false,alternate=false;
    function enlarge(on){
      detail=on;
      root.classList.toggle('cs-detail',on);
      screen.setAttribute('aria-expanded',String(on));
      close.lastChild.textContent=on?'Fit':'Close';
      back.hidden=next.hidden=on;
      screen.focus({preventScroll:true});
    }
    function renderState(){
      const [id,a,b]=slides[step][alternate?1:2];
      const version=versions[alternate?0:1];
      get('small').textContent=name+'  /  '+version;
      get('h2').textContent=slides[step][0];
      get('li').textContent=a;
      get('li+li').textContent=b;
      alt.textContent=actions[alternate?1:0];
      const img=image(id);
      img.alt=title+' '+slides[step][0]+' · '+version;
      screen.replaceChildren(img);
    }
    alt.onclick=()=>{play('press');alternate=!alternate;renderState()};
    screen.onclick=()=>enlarge(!detail);
    function draw(){
      if(!keepMode)alternate=false;
      header.lastChild.textContent=step?'02 / 02':'01 / 02';
      renderState();
      back.disabled=step===0;next.disabled=step===slides.length-1;
      (step?back:next).focus({preventScroll:true});
    }
    function move(d){
      if(detail||step+d<0||step+d>=slides.length)return;
      play('press');step+=d;draw();
    }
    back.onclick=()=>move(-1);next.onclick=()=>move(1);
    close.onclick=()=>{
      if(!detail)return exit();
      enlarge(false);
    };
    function tabMode(on){for(const el of [bar,root])el.classList.toggle('nb-tab',on)}
    for(const el of [bar,root,header])el.onpointerdown=el.onpointermove=()=>tabMode(false);
    root.handleKey=e=>{
      e.stopImmediatePropagation();
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='Tab'){
        e.preventDefault();tabMode(true);
        const buttons=[...viewer.querySelectorAll('button')].filter(b=>b.offsetWidth&&!b.disabled);
        const n=buttons.length;
        buttons[(buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)+n)%n].focus({preventScroll:true});
      }else if(['ArrowLeft','ArrowRight','Escape'].includes(e.key)){
        tabMode(false);e.preventDefault();
        if(e.repeat)return;
        if(e.key==='Escape')close.click();
        else move(e.key==='ArrowLeft'?-1:1);
      }
    };
    let start;
    root.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
    root.addEventListener('touchend',e=>{
      if(!start||detail)return;
      const end=e.changedTouches[0],dx=end.clientX-start.clientX;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5)move(dx<0?1:-1);
      start=null;
    },{passive:true});
    viewer.replaceChildren(header,root,bar);viewer.classList.add('on');draw();
  };
  return root;
}
