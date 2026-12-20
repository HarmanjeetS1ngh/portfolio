/* Nox / Lumos easter egg (Wands & Witts card).
   Cast Nox from the card (click it, or type n-o-x): the map goes dark and the cursor becomes a 3D wand.
   L = Lumos (wand lights, light blooms around the tip, with sound) - N = Nox (light off) - M = Lumos Maxima (the whole map brightens, cursor returns). */
(function(){
const NAME='Wands & Witts',B=document.body,dk=document.getElementById('nox'),fx=document.getElementById('nxfx'),dctx=dk.getContext('2d'),ctx=fx.getContext('2d');
const layer=()=>document.createElement('canvas'),wood=layer(),unlit=layer(),bright=layer();
const wandLength=110.4,areaFactor=Math.sqrt(.90),glowScale=.45*areaFactor,tipRadius=wandLength*.191/15.554;
let gl=null,W=0,H=0,D=1,baseReach=1,reach=1,L=wandLength,x=-300,y=-300,ang=.78,ready=false,scheduled=false,spin=0,dirty=true,booted=false;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=q=>{q=clamp(q);return q*q*(3-2*q)};
const ramp=(a,b,q)=>smooth((q-a)/(b-a));
function noise(t,k){const i=Math.floor(t),u=smooth(t-i);const val=j=>{const v=Math.sin(j*113.83+k*91.72)*13407.125;return 2*(v-Math.floor(v))-1};return val(i)*(1-u)+val(i+1)*u}
async function mesh(){
 if(!gl)throw Error('WebGL 2 is unavailable')
 const v=new Int16Array(await new Response(new Blob([Uint8Array.from(atob(window.NOX_MESH),q=>q.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const indices=[];for(let i=0;i<v.length/7-120;i++){let j=i%120===119?i-119:i+1;indices.push(i,i+120,j,j,i+120,j+120)}
 const p=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,`
 layout(location=0)in vec3 point;layout(location=1)in vec3 normal;layout(location=2)in float stain;
 out vec3 pos,n;out float patina;uniform float roll;
 void main(){pos=point/vec3(1960.,30000.,30000.);mat2 rot=mat2(cos(roll),sin(roll),-sin(roll),cos(roll));vec2 yz=rot*pos.yz;n=vec3(normal.x,rot*normal.yz)/30000.;patina=stain/30000.;
 gl_Position=vec4((pos.x/15.554-.5)*2./1.07,yz.y/1.244,yz.x*.7,1.);}`],[gl.FRAGMENT_SHADER,`
 in vec3 pos,n;in float patina;out vec4 frag;uniform float power;
 float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+e.yyy),f.x),f.y),f.z);}
 void main(){
 vec3 N=normalize(n);float g=noise(pos*vec3(.7,9.,9.))*.57+noise(pos*vec3(4.,67.,67.))*.31+noise(pos*vec3(14.,198.,198.))*.12;
 vec3 wood=mix(vec3(.052,.025,.014),vec3(.44,.275,.149),smoothstep(.17,.84,g))*patina;
 float v=max(0.,-N.y);float key=max(0.,dot(N,normalize(vec3(-.2,-.84,.74))));
 float spec=pow(max(0.,dot(N,normalize(vec3(-.08,-1.,.29)))),32.);
 vec3 c=wood*(.16+.79*key)*(.55+.45*v)+vec3(.108,.092,.078)*spec*patina+vec3(.138,.164,.22)*pow(1.-v,4.);
 c*=.79+.13*power;
 c+=power*vec3(.6,.8,1.)*(exp(-pos.x*1.11)*(.54+key)+5.*exp(-pos.x*14.));
 frag=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}`]]){
 const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.SHORT,false,14,i*6)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 gl.enable(gl.DEPTH_TEST);ready=true;
 wood.paint=power=>{gl.viewport(0,0,wood.width,wood.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(gl.getUniformLocation(p,'power'),power*100/76);gl.uniform1f(gl.getUniformLocation(p,'roll'),spin);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)};dirty=true;tick()
}

/* plain wand, only used if WebGL 2 is unavailable */
function fallback(){
  for(const [c,v] of [[unlit,0],[bright,1]]){c.width=Math.ceil(L*1.07*2);c.height=Math.ceil(L*.16*2);const g=c.getContext('2d');
    g.lineCap='round';g.strokeStyle=v?'#d9b48a':'#4a2c18';g.lineWidth=c.height*.3;g.beginPath();g.moveTo(c.width*.035,c.height/2);g.lineTo(c.width*.96,c.height/2);g.stroke()}
  dirty=false;ready=true;tick()
}
function prep(){
  for(const [c,v] of [[unlit,0],[bright,1]]){wood.paint(v);c.width=wood.width;c.height=wood.height;c.getContext('2d').drawImage(wood,0,0)}
  dirty=false
}
function sizeWood(){wood.width=Math.ceil(3*L*D*1.07);wood.height=Math.ceil(3*L*D*.16);dirty=true}
function init(){
  W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);
  for(const c of [dk,fx]){c.width=W*D;c.height=H*D}
  baseReach=glowScale*Math.min(W*.76,H*.79);sizeWood();tick()
}
async function boot(){
  if(booted)return;booted=true;
  try{gl=wood.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});sizeWood();await mesh()}
  catch(err){console.warn('Wand mesh unavailable',err);fallback()}
}
function light(r,stops){const g=ctx.createRadialGradient(x,y,0,x,y,r);for(const [t,c] of stops)g.addColorStop(t,c);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}

/* drifting light-dust texture */
const air=layer();air.width=air.height=384;
{const ac=air.getContext('2d');let seed=4763;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
for(let k=4;k<=128;k*=2){const tile=layer();tile.width=tile.height=k;const tc=tile.getContext('2d');
  for(let i=0;i<k*k;i++){tc.fillStyle='rgba(122,183,235,'+random()**3+')';tc.fillRect(i%k,Math.floor(i/k),1,1)}
  ac.globalAlpha=.26*Math.pow(4/k,.35);ac.drawImage(tile,0,0,384,384)}
ac.globalCompositeOperation='destination-in';ac.globalAlpha=1;
const m=ac.createRadialGradient(192,192,0,192,192,192);m.addColorStop(0,'#fff');m.addColorStop(.4,'#ffffff61');m.addColorStop(1,'#ffffff00');ac.fillStyle=m;ac.fillRect(0,0,384,384)}

/* ---- state ---- */
let active=false,target=0,started=null,from=0,opening=0,fromWidth=0,level=0,width=0,flame=0,driftX=0,driftY=0,last=0,dkStart=0,mxStart=null;
const MX_MS=2400;

/* ---- sound ---- */
let mixer,voice,decoded,serial=0;
function release(){
  if(!voice)return;const {source,gain}=voice,now=mixer.currentTime;voice=null;
  gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now);gain.gain.linearRampToValueAtTime(0,now+.34);source.stop(now+.35)
}
async function sound(on,vol){
  const id=++serial;release();if(!on)return;
  try{
    mixer??=new (window.AudioContext||window.webkitAudioContext)();
    const resume=mixer.resume();
    decoded??=mixer.decodeAudioData(Uint8Array.from(atob(window.NOX_SND),c=>c.charCodeAt(0)).buffer);
    const [buffer]=await Promise.all([decoded,resume]);
    if(id!==serial||!active||!target)return;
    const source=mixer.createBufferSource(),gain=mixer.createGain();
    source.buffer=buffer;source.loop=false;gain.gain.value=(vol||.15)*(window.__sfxG?window.__sfxG():1);
    const tone=mixer.createBiquadFilter(),now=mixer.currentTime;
    tone.type='highshelf';tone.frequency.value=850;
    tone.gain.setValueAtTime(-1.5,now+.75);tone.gain.linearRampToValueAtTime(-7,now+2);
    source.detune.setValueAtTime(0,now+.85);source.detune.linearRampToValueAtTime(-200,now+2);
    source.connect(tone);tone.connect(gain);gain.connect(mixer.destination);
    source.onended=()=>{if(voice?.source===source)voice=null;source.disconnect();tone.disconnect();gain.disconnect()};
    voice={source,gain,tone};source.start(now)
  }catch(err){console.warn('Lumos audio unavailable',err)}
}

/* ---- bottom controls: dark = L Lumos / M Lumos Maxima, lit = N Nox / M Lumos Maxima ---- */
const g=document.createElement('div');g.className='g nx';
const first=document.createElement('div'),max=document.createElement('div');
max.innerHTML='<b>M</b><span>Lumos Maxima</span>';g.append(first,max);document.querySelector('.ctl').prepend(g);
const setLum=on=>{first.innerHTML=on?'<b>N</b><span>Nox</span>':'<b>L</b><span>Lumos</span>'};setLum(false);
first.onclick=()=>cast(target?0:1);max.onclick=()=>maxima();

/* the original bottom controls work with the mouse too: a click sends the same key */
{const send=key=>window.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
 const MAP={F:'f',Esc:'Escape'};
 document.querySelectorAll('.ctl>.g:not(.nx)>div').forEach(d=>{
  const b=d.querySelector('b');if(!b)return;
  const k=MAP[b.textContent.trim()];if(k){d.classList.add('clk');d.onclick=()=>send(k)}})}
const qv=document.getElementById('qv'),scr=document.getElementById('sc'),viewing=()=>qv.classList.contains('on')||scr.classList.contains('on');
function cast(v,vol){
  if(!active||mxStart!==null||v===target||(v&&viewing()))return;
  target=v;setLum(v);sound(v,vol);started=performance.now();from=level;fromWidth=width;opening=flame;tick()
}
function maxima(){
  if(!active||mxStart!==null)return;
  if(!target)cast(1,.3);else if(voice)voice.gain.gain.linearRampToValueAtTime(.3*(window.__sfxG?window.__sfxG():1),mixer.currentTime+.5);
  mxStart=performance.now();tick()
}
function finish(){
  active=false;mxStart=null;target=0;sound(false);setLum(false);B.classList.remove('nox','nxout','nxc');
  dctx.setTransform(1,0,0,1,0,0);dctx.clearRect(0,0,dk.width,dk.height);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,fx.width,fx.height)
}
window.__noxRun=()=>{
  if(active||matchMedia('(pointer:coarse)').matches)return;active=true;boot();init();
  target=0;started=null;from=opening=fromWidth=level=width=flame=0;mxStart=null;dkStart=performance.now();setLum(false);
  B.classList.add('nox');tick()
};

/* opening any pin's full view (or the showcase) puts the wand back to Nox, so it works as a normal cursor */
new MutationObserver(()=>{if(active&&target&&viewing())cast(0)}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class']});
function tick(){if(!scheduled){scheduled=true;requestAnimationFrame(frame)}}
function frame(now){
  scheduled=false;if(!active)return;
  if(dirty&&ready)prep();
  if(started===null)started=now;
  const dt=clamp((now-last)*.001,0,.1);last=now;
  const t=now*.001,age=Math.max(0,(now-started)*.001);
  const dkL=ramp(0,1.3,(now-dkStart)/1000);
  const M=mxStart===null?0:clamp((now-mxStart)/MX_MS);
  if(M>=1){finish();return}
  const me=1-Math.pow(1-M,3);
  const breath=noise(t*.83,1)*.105+noise(t*2.7,4)*.072+noise(t*6.5,7)*.043+noise(t*11,2)*.018;
  const sway=Math.min(1,Math.hypot(driftX,driftY)/65);driftX*=Math.exp(-dt*6);driftY*=Math.exp(-dt*6);
  const crest=ramp(.18,.65,age)*(1-ramp(.65,1.36,age))*(1-from);
  if(target){
    const sd=.105*ramp(0,.21,age)+.895*ramp(.14,.68,age);
    level=from+(1-from)*sd+.22*crest;
    width=fromWidth+(1-fromWidth)*(.11*ramp(.05,.32,age)+.89*ramp(.22,.90,age))+.095*crest;
    flame=opening+(1-opening)*ramp(.12,.79,age)+.26*crest
  }else{
    level=from*(1-ramp(.035,.44,age));width=fromWidth*(1-ramp(0,.37,age));flame=opening*(1-ramp(0,.33,age))
  }
  const power=level*(1+breath+.055*sway),spread=width*(1+.48*breath+.04*noise(t*1.52,8));
  reach=Math.max(1,baseReach*spread);
  const radiance=flame*(1+breath*.95),diag=Math.hypot(W,H);
  const hr=reach*1.08+me*(diag*1.15-reach*1.08),rad=radiance*(1+me*.9),dA=.95*dkL*(1-ramp(.35,1,M));

  /* darkness over the map, with a soft hole of light around the wand tip */
  dctx.setTransform(D,0,0,D,0,0);dctx.globalCompositeOperation='source-over';dctx.clearRect(0,0,W,H);
  if(dA>.002){
    dctx.fillStyle='rgba(4,5,9,'+dA+')';dctx.fillRect(0,0,W,H);
    if(rad>.001){
      const gr=dctx.createRadialGradient(x,y,0,x,y,hr);
      for(const [d,v] of [[0,.92],[.22,.79],[.45,.44],[.7,.14],[1,0]])gr.addColorStop(d,'rgba(0,0,0,'+clamp(v*rad)+')');
      dctx.globalCompositeOperation='destination-out';dctx.fillStyle=gr;dctx.fillRect(x-hr,y-hr,2*hr,2*hr);dctx.globalCompositeOperation='source-over'
    }
  }

  /* wand, bloom and glints on top of everything */
  ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);
  const mg=ramp(.58,.86,M),wA=dkL*(1-ramp(.7,.9,M)),gA=dkL*(1-ramp(.12,1,M));B.classList.toggle('nxout',M>.7);B.classList.toggle('nxc',M>.35);
  if(ready&&wA>0){
    ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(1-.9*mg,1-.9*mg);ctx.globalAlpha=wA;
    ctx.drawImage(unlit,-L*.035,-L*.08,L*1.07,L*.16);
    ctx.globalAlpha=clamp(power*.92)*wA;ctx.drawImage(bright,-L*.035,-L*.08,L*1.07,L*.16);ctx.restore()
  }
  if(power>0&&gA>0){
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=clamp(.78*power)*gA;
    light(3*areaFactor+reach*.216,[[0,'#f3fcffef'],[.08,'#d4efff94'],[.21,'#b0dfff4e'],[.48,'#90cbff18'],[.78,'#75aaff05'],[1,'#75bfff00']]);
    ctx.globalAlpha=clamp(.86*power)*gA;
    light((1+13*power)*areaFactor,[[0,'#ffffff'],[.15,'#faffffb6'],[.37,'#daefff58'],[.66,'#a4d9ff16'],[1,'#99ccff00']]);
    ctx.globalAlpha=clamp(Math.sqrt(level)*1.85)*gA;
    light(tipRadius*(.38+.62*Math.sqrt(level)),[[0,'#fff'],[.82,'#fff'],[1,'#ffffff00']]);ctx.restore()
  }
  if(dkL<1||target||level>0||width>0||mxStart!==null||sway>.01)tick()
}

const move=(px,py)=>{
  if(active){driftX=clamp(driftX+px-x,-70,70);driftY=clamp(driftY+py-y,-70,70)}
  x=px;y=py;if(active)tick()
};
window.__noxMove=move;   /* pointer positions inside interaction iframes arrive here (the page itself never sees them) */
addEventListener('pointermove',e=>move(e.clientX,e.clientY),{passive:true});
addEventListener('resize',()=>{if(active)init()});

/* typed spell + L / N / M, called from the main key handler */
let buf='';
window.__noxKey=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const k=e.key.toLowerCase();
  if(active){if(k==='l')cast(1);else if(k==='n')cast(0);else if(k==='m')maxima();return}
  if(typeof actPin==='undefined'||!actPin||actPin.name!==NAME){buf='';return}
  if(!/^[a-z]$/.test(k))return;
  buf=(buf+k).slice(-3);if(buf==='nox'){buf='';window.__noxRun()}
};
setTimeout(()=>{if('requestIdleCallback' in window)requestIdleCallback(boot);else boot()},2500);
})();
