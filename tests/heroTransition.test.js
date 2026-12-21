import test from 'node:test';
import assert from 'node:assert/strict';
import {projects} from '../src/config.js';
import {flightFrames, openProject, closeProject, routeChanged, endHeroTransition, hasHeroTransition} from '../src/heroTransition.js';

const scales = frame => frame.transform.match(/scale\(([^)]+)\)/)[1].split(',').map(Number);
const near = (a,b) => assert.ok(Math.abs(a-b)<.00001, a+' != '+b);
for (const p of projects) {
  for (const [width,height] of [[320,568],[375,812],[390,844],[430,932],[600,960],[767,1024],[768,1024],[1366,768],[1920,1080]]) {
    test(p.slug+' '+width+'px: preserves proportions and reverses to the same card', () => {
      const compact=width<768;
      const hero={width:width-16,height:compact?(width-16)*9/16:height-16,top:8,left:8};
      const card={width:Math.min(width-48,952*p.span/6),height:420,top:110,left:24};
      if(compact){
        card.width=Math.min(width-48,608);
        card.height=card.width*9/16;
      }
      const aspect={'the-secure-lancer':800/704,'crunchyroll':1181/578,'epic-gains':480/983}[p.slug];
      for(const ratio of [.52,1.8,2.4]){
        const forward=flightFrames(hero,card,p,ratio,aspect,true,compact);
        const back=flightFrames(hero,card,p,ratio,aspect,false,compact);
        near(scales(forward.frames[0])[0]*hero.width,card.width);
        near(scales(forward.frames[0])[1]*hero.height,card.height);
        near(scales(forward.frames.at(-1))[0],1);
        for(const [i,f] of forward.frames.entries()){
          const [x,y]=scales(f);
          const [bx,by]=scales(forward.backgrounds[i]);
          const [mx,my]=scales(forward.mockups[i]);
          near(x*mx,y*my);
          if(compact){
            near(hero.width*x/(hero.height*y),16/9);
            near(mx,1);near(my,1);
            const [backX,backY]=scales(back.mockups.at(-1-i));
            near(backX,1);near(backY,1);
          }
          near(x*bx,y*by);
          near(x*bx*Math.max(hero.width,hero.height*ratio),Math.max(hero.width*x,hero.height*y*ratio));
          const [rx,ry]=scales(back.frames.at(-1-i));
          near(x,rx);near(y,ry);
        }
      }
    });
  }
}

test('round trips, interrupted navigation, reduced motion and cleanup', async () => {
  let active=false, reads=0, reduced=false, mounts=0;
  const animations=[];
  let scrolled = false, fade;
  class Stub {
    style={visibility:""}; children=[]; naturalWidth=1440; naturalHeight=900;
    appendChild(child){this.children.push(child)}
    setAttribute(){}
    remove(){this.removed=true}
    animate(keys, options){animations.push(keys);return {finished:options.duration === 180 ? fade.promise : Promise.resolve()}}
    getAnimations(){return []}
    getBoundingClientRect(){return {width:1280,height:720,left:8,top:8}}
    querySelector(){return null}
    querySelectorAll(){return []}
    scrollIntoView(){}
  }
  const media=new Stub();
  media.getBoundingClientRect=()=>{reads++;return {left:20,top:92,width:670,height:440}};
  media.closest=()=>media;
  globalThis.Element=Stub;
  globalThis.matchMedia=()=>({matches:reduced});
  globalThis.window={history:{pushState(_,title,path){window.location.pathname=path}},dispatchEvent(){},location:{pathname:'/'},addEventListener(){},removeEventListener(){}};
  globalThis.getComputedStyle=()=>({getPropertyValue:()=> '#1c1b19',backgroundColor:'#1c1b19'});
  globalThis.requestAnimationFrame=fn=>setImmediate(fn);
  globalThis.document={body:new Stub(),documentElement:{classList:{add(){active=true},remove(){active=false}}},
    createElement:()=>new Stub(),querySelector:s=>s.startsWith('#selected')?media:s==='.hero-cover' && scrolled ? {getBoundingClientRect:()=>({top:-2400})}:new Stub(),getElementById:()=>null};
  const event=()=>({button:0,currentTarget:{querySelector:()=>media},preventDefault(){this.defaultPrevented=true}});
  for(const project of projects){
    reads=0;
    const click=event();
    await openProject(click,project);
    assert.equal(click.defaultPrevented,true);
    assert.equal(window.location.pathname,project.href);
    assert.ok(hasHeroTransition());
    routeChanged(project.href,'/',()=>mounts++);
    await endHeroTransition();
    assert.equal(active,false);
    const back=event();
    closeProject(back);
    assert.equal(back.defaultPrevented,true);
    assert.equal(window.location.pathname,'/');
    routeChanged('/',project.href,()=>mounts++);
    for(let i=0;i<8&&active;i++) await new Promise(resolve=>setImmediate(resolve));
    assert.equal(active,false);
    assert.equal(media.style.visibility,'');
    assert.equal(reads,2);
  }
  assert.equal(mounts,6);
  assert.ok(animations.every(keys=>keys.every(key=>Object.keys(key).every(k=>['opacity','transform'].includes(k)))));
  routeChanged('/',projects[0].href,()=>{});
  routeChanged('/lab','/',()=>{});
  assert.equal(active,false);
  assert.ok(document.body.children.every(el=>el.removed));
  scrolled=true;
  fade=Promise.withResolvers();
  routeChanged('/',projects[0].href,()=>mounts++);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(mounts,6,'home must remain unmounted while the cover fades in');
  fade.resolve();
  for(let i=0;i<10&&active;i++) await new Promise(resolve=>setImmediate(resolve));
  assert.equal(mounts,7);
  assert.equal(active,false);
  assert.deepEqual(animations.find(keys=>keys.length===5).slice(0,2),[{opacity:1},{opacity:1}]);
  fade=Promise.withResolvers();
  routeChanged('/',projects[0].href,()=>mounts++);
  await new Promise(resolve=>setImmediate(resolve));
  routeChanged('/lab','/',()=>{});
  fade.resolve();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(mounts,7,'cancelled back must not mount home');
  reduced=true;
  const click=event();
  await openProject(click,projects[0]);
  assert.ok(!click.defaultPrevented && !active);
});

