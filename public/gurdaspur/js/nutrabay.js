// The Last Scoop. Each pair is an exported state of the same decision.
const nbSteps = [
  ['experience','Start with experience','I asked about prior supplement use first so beginners could get a different starting point.'],
  ['plan','Offer a starting point','I gave beginners a suggested plan and kept the option to set their own serving size.','adjust','Custom plan','Suggested plan'],
  ['time','Fit an existing routine','I paired everyday moments like breakfast with a custom time picker for people with different schedules.','notification','See reminder','Set reminder'],
  ['lock','Explain the trade-off','I made coin locking optional and put the release conditions one tap away.','terms','How locking works','Back to choice'],
  ['log','Keep logging short','I put the serving controls and log button on the same screen. The weekly view keeps progress visible.','edit','After logging','Before logging'],
  ['coins','Show the payoff','I showed the returned coins alongside the wallet balance so the reward is visible at the moment it unlocks.'],
  ['reorder','Time the refill','I placed the reorder prompt beside the remaining servings, with an option to be reminded later.'],
  ['finish','Close the loop','I brought the streak, total scoops and rewards together before offering a fresh start with the next tub.']
];
function nbShot(id){
  const img=new Image();
  img.src='assets/images/nutrabay/'+id+'.webp';
  img.alt='';
  img.draggable=false;
  return img;
}
function nutrabayCover(){
  const cover=document.createElement('div');
  cover.className='nb-cover';
  for(const id of ['log','coins']){
    const phone=document.createElement('div');
    phone.className='nb-phone';
    phone.append(nbShot(id));
    cover.append(phone);
  }
  return cover;
}
function nutrabayTour(){
  const root=document.createElement('section');
  root.className='nb-tour';
  root.setAttribute('aria-label','Nutrabay mobile design walkthrough');
  root.innerHTML=`
    <div class="nb-copy">
      <small>Nutrabay &nbsp; / &nbsp; Mobile UX</small>
      <div aria-live="polite" aria-atomic="true"><h2></h2><p></p></div>
      <button class="nb-alt"></button>
    </div>
    <div class="nb-stage"></div>`;
  const get=q=>root.querySelector(q), stage=get('.nb-stage'), alt=get('.nb-alt');
  let index=0, detail=false;
  root.mount=(viewer,bar,exit)=>{
    const header=document.createElement('div');
    header.className='hb t nb-head';
    header.textContent='The Last Scoop';
    const count=document.createElement('span');
    header.append(count);
    const control=(key,label,fn)=>{
      const b=document.createElement('button');
      b.className='hk';
      b.innerHTML='<b>'+key+'</b><span>'+label+'</span>';
      b.onclick=fn;
      bar.append(b);
      return b;
    };
    const prev=control('←','Back',()=>move(-1));
    const next=control('→','Next',()=>move(1));
    const close=control('Esc','Close',exit);
    function show(){
      const [id,title,desc,other,more,less]=nbSteps[index];
      count.textContent=String(index+1).padStart(2,'0')+' / '+String(nbSteps.length).padStart(2,'0');
      get('h2').textContent=title;
      get('p').textContent=desc;
      alt.hidden=!other;
      alt.textContent=(detail?less:more)||'';
      alt.setAttribute('aria-pressed',String(detail));
      prev.disabled=index===0;
      next.disabled=index===nbSteps.length-1;
      const screen=nbShot(detail?other:id);
      screen.alt='Nutrabay — '+(detail?more:title);
      stage.replaceChildren(screen);
      if(other)nbShot(detail?id:other);
      if(!next.disabled)nbShot(nbSteps[index+1][0]);
    }
    function move(delta){
      if(index+delta<0||index+delta>=nbSteps.length)return;
      play('press');
      index+=delta;
      detail=false;
      show();
      if(!viewer.contains(document.activeElement)||document.activeElement===alt||document.activeElement.disabled)(next.disabled?prev:next).focus({preventScroll:true});
    }
    alt.onclick=()=>{play('press');detail=!detail;show()};
    // Keep keyboard focus in the dialog, but show outlines only during Tab navigation.
    function tabMode(on){
      root.classList.toggle('nb-tab',on);
      bar.classList.toggle('nb-tab',on);
    }
    const pointer=()=>tabMode(false);
    for(const part of [root,bar,header]){
      part.onpointerdown=pointer;
      part.onpointermove=pointer;
    }
    root.handleKey=e=>{
      e.stopImmediatePropagation();
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='Tab'){
        tabMode(true);
        e.preventDefault();
        const list=[alt,prev,next,close].filter(b=>!b.hidden&&!b.disabled);
        list[(list.indexOf(document.activeElement)+(e.shiftKey?-1:1)+list.length)%list.length].focus();
      }else if(['Escape','ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();
        tabMode(false);
        if(!e.repeat)e.key==='Escape'?exit():move(e.key==='ArrowLeft'?-1:1);
      }
    };
    let touch;
    stage.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
    stage.ontouchend=e=>{
      if(!touch)return;
      const end=e.changedTouches[0],dx=end.clientX-touch.clientX;
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(end.clientY-touch.clientY))move(dx<0?1:-1);
      touch=null;
    };
    bar.classList.add('nb-bar');
    viewer.replaceChildren(header,root,bar);
    viewer.classList.add('on');
    show();
    next.focus({preventScroll:true});
  };
  return root;
}
