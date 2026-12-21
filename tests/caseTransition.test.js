import test from 'node:test';
import assert from 'node:assert/strict';
import { incomingCase, openNextCase, revealCase } from '../src/caseTransition.js';
import { nextProjects as crunchy } from '../src/case-study/crunchyroll/content.js';
import { nextProjects as epic } from '../src/case-study/epic-gains/content.js';
import { nextProjects as secure } from '../src/case-study/securelancer/content.js';

function setup(from, href) {
  const events = new Map(), animations = [];
  const decoded = Promise.withResolvers();
  class Element {
    style = {};
    children = [];
    setAttribute() {}
    appendChild(el) { this.children.push(el); }
    remove() { this.removed = true; }
    decode() { return decoded.promise; }
    animate(frames) {
      const animation = Promise.withResolvers();
      animations.push({ frames, ...animation });
      return { finished: animation.promise };
    }
  }
  globalThis.Element = Element;
  globalThis.document = { body:new Element(), createElement:()=>new Element() };
  globalThis.window = {
    history:{pushState(_,title,path){window.location.pathname=path}},dispatchEvent(){},location:{ pathname:'/work/'+from },
    addEventListener:(k,v)=>events.set(k,v),
    removeEventListener:k=>events.delete(k),
  };
  globalThis.matchMedia = () => ({ matches:false });
  globalThis.getComputedStyle = () => ({ backgroundColor:'#1c1b19' });
  globalThis.requestAnimationFrame = fn => setImmediate(fn);
  const click = () => ({
    button:0, currentTarget:{ getAttribute:()=>href, closest:()=>new Element() },
    preventDefault(){this.defaultPrevented=true},
  });
  return { click, animations, decoded, events };
}
const tick = () => new Promise(resolve => setImmediate(resolve));
for (const [from, cards] of Object.entries({ crunchyroll:crunchy, securelancer:secure, 'epic-gains':epic })) {
  for (const {href} of cards) test(from+' to '+href+' waits for artwork and animation before routing',async()=>{
    const {click,animations,decoded,events}=setup(from,href);
    const first=click();
    const pending=openNextCase(first);
    assert.ok(first.defaultPrevented);
    await openNextCase(click());
    assert.equal(document.body.children.length,1);
    assert.equal(animations.length,0);
    decoded.resolve();
    await tick();
    assert.equal(animations.length,2);
    animations[0].resolve();
    await tick();
    assert.equal(window.location.pathname,'/work/'+from);
    animations[1].resolve();
    await pending;
    assert.equal(window.location.pathname,href);
    events.get('portfolio:routechange')();
    const run=incomingCase(href.split('/').pop());
    assert.ok(run);
    assert.ok(run.art.className.includes('project-cover-frame'));
    assert.ok(run.images[1].className.includes('project-mockup'));
    const reveal=revealCase(run);
    await tick();
    animations[2].resolve();
    await reveal;
    assert.ok(run.stage.removed);
    assert.equal(events.size,0);
    for(const a of animations) for(const frame of a.frames) {
      assert.ok(Object.keys(frame).every(key=>['opacity','transform'].includes(key)));
      assert.ok(!frame.transform?.includes('scale'));
    }
  });
}
test('different navigation wins during decoding',async()=>{
  const {click,decoded,events}=setup('crunchyroll',epic[0].href);
  const pending=openNextCase(click());
  window.location.pathname='/';
  events.get('portfolio:routechange')();
  decoded.resolve();
  await pending;
  assert.equal(window.location.pathname,'/');
  assert.equal(events.size,0);
});
test('failed image decode falls back to ordinary routing',async()=>{
  const {click,decoded,events}=setup('securelancer',secure[0].href);
  const pending=openNextCase(click());
  decoded.reject(Error('image failed'));
  await pending;
  assert.equal(window.location.pathname,secure[0].href);
  assert.equal(events.size,0);
});
test('modified clicks and reduced motion preserve native links',async()=>{
  const {click}=setup('securelancer',secure[1].href);
  const modified={...click(),ctrlKey:true};
  await openNextCase(modified);
  assert.ok(!modified.defaultPrevented);
  globalThis.matchMedia=()=>({matches:true});
  const reduced=click();
  await openNextCase(reduced);
  assert.ok(!reduced.defaultPrevented);
  assert.equal(document.body.children.length,0);
});
