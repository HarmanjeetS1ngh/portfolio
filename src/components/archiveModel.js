// Minimal renderer for the uncompressed, indexed meshes in archive.glb.
const mul=(a,b)=>b.map((_,i)=>{const r=i%4,k=i-r;return a[r]*b[k]+a[r+4]*b[k+1]+a[r+8]*b[k+2]+a[r+12]*b[k+3]});
function matrix([a,b,c]=[0,0,0],[x,y,z,w]=[0,0,0,1],[i,j,k]=[1,1,1]){
 return [(1-2*y*y-2*z*z)*i,2*(x*y+w*z)*i,2*(x*z-w*y)*i,0,
  2*(x*y-w*z)*j,(1-2*x*x-2*z*z)*j,2*(y*z+w*x)*j,0,
  2*(x*z+w*y)*k,2*(y*z-w*x)*k,(1-2*x*x-2*y*y)*k,0,a,b,c,1];
}
function rot(axis,t){const q=[0,0,0,Math.cos(t/2)];q[axis]=Math.sin(t/2);return matrix(undefined,q)}
const move=(...p)=>matrix(p);
const clamp=x=>Math.max(0,Math.min(1,x));
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const palette=['c49362','251e19','e01b24','fff3d9','805332','ee5145','ffc369','82bec3','b29ad8','e99d73','91b794','e6c792'].map(h=>h.match(/../g).map(v=>parseInt(v,16)/255));

export function mountArchive(canvas,api,ready,fail,progress){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
 if(!gl){fail();return ()=>{}}
 const abort=new AbortController(),resources=[];
 let frame,disposed=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 async function load(){
  const response=await fetch('/archive.glb',{signal:abort.signal});
  const buffer=await response.arrayBuffer();
  if(disposed)return;
  const length=new DataView(buffer).getUint32(12,true);
  const model=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,length)));
  const program=gl.createProgram();
  function shader(type,source){
   const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
  layout(location=0) in vec3 p;layout(location=1) in vec3 normal;
  uniform mat4 model,view;uniform vec2 scale;
  out vec3 n;out vec3 point;
  void main(){
    vec4 world=model*vec4(p,1.);point=world.xyz;
    n=normalize(mat3(model)*normal);
    vec3 v=(view*world).xyz;
    gl_Position=vec4(v.xy*scale,-v.z*.04,1.);
  }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  in vec3 n;in vec3 point;out vec4 color;
  uniform vec3 tint;
  void main(){

   vec3 N=normalize(n);
   float light=.56+.52*max(0.,dot(N,normalize(vec3(-.52,.85,.7))))+.2*max(0.,dot(N,normalize(vec3(.7,.6,-.5))));
   float grain=fract(sin(dot(floor(point*370.),vec3(12.9898,78.233,39.35)))*43758.5453)-.5;
   float ao=.86+.14*smoothstep(0.,1.7,point.y);
   color=vec4(tint*(light+.047*grain)*ao,1.);
  }`);
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Archive shader');
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  const u=Object.fromEntries(['model','view','scale','tint'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const gpu=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,gpu);
  gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buffer,length+28),gl.STATIC_DRAW);
  const idx=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(buffer,length+28),gl.STATIC_DRAW);
  const offset=a=>{const ac=model.accessors[a];return (model.bufferViews[ac.bufferView].byteOffset||0)+(ac.byteOffset||0)};
  for(const node of model.nodes){
   node.base=matrix(node.translation,node.rotation,node.scale);
   node.draw=(model.meshes[node.mesh]?.primitives||[]).map(p=>{
    const vao=gl.createVertexArray();resources.push(vao);gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);
    [p.attributes.POSITION,p.attributes.NORMAL].forEach((a,i)=>{
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,offset(a));
    });
    return {vao,tint:palette[p.material],count:model.accessors[p.indices].count,at:offset(p.indices)};
   });
  }
  // Sleep between pairs of tugs. Keep the last frame visible during the pause.
  const still=canvas.nextElementSibling;
  function freeze(){
   still.width=canvas.width;still.height=canvas.height;
   still.getContext('2d').drawImage(canvas,0,0);
   still.hidden=false;
  }
  const start=performance.now();
  let opening=0,attempt=0,settled=false,timer;
  function animate(now){
   if(disposed)return;
   const age=reduced.matches?4:(now-start)/1000;
   const t=opening?(reduced.matches?3:(now-opening)/1000):0;
   const fall=1-clamp(age/.48)**2,b=Math.max(0,age-.48);
   const tug=x=>x<0||x>1?0:Math.sin(Math.PI*x)**2;
   const cycle=age%2.85;
   if(!opening)attempt=reduced.matches?0:tug((cycle-.87)/.34)+1.3*tug((cycle-1.34)/.42);
   still.hidden=true;
   const strain=attempt*(1-ease(t/.2));
   const lid=ease(t/.51),wings=ease((t-.14)/.48),drop=ease((t-1.25)/.65);
   const lift=fall*8+Math.abs(Math.sin(b*13))*Math.exp(-b*6)*1.1+.12*strain-9*drop;
   const shake=fall*.12+Math.sin(b*16)*Math.exp(-b*6)*.11+strain*.043*Math.sin(age*31);
   const view=mul(rot(0,.43),mul(rot(1,-.31),move(0,-1.12,0)));
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniformMatrix4fv(u.view,false,view);
   const zoom=1+.06*Math.sin(b*8)*Math.exp(-b*4)+.07*lid-.2*drop;
   const scale=zoom*2/Math.max(7.24,6.28*canvas.width/canvas.height);
   gl.uniform2f(u.scale,scale,scale*canvas.width/canvas.height);
   function visit(i,parent){
    const n=model.nodes[i],name=n.name;
    if(n.extras?.category||name.startsWith('Spread card'))return;
    let local=n.base;
    if(name.startsWith('Flap')){
      const side=name.includes('Left')||name.includes('Right');
      const angle=side?(name.includes('Left')?1:-1)*(-90+199*wings):
       name.includes('Rear')?90-207*lid-9*strain:-90+256*ease((t-.09)/.54);
      const layer=side?0:name.includes('Rear')?.064*(1-lid):-.064*(1-wings);
      local=mul(move(0,layer,0),mul(move(...n.translation),rot(side?2:0,angle*Math.PI/180)));
    }
    const world=mul(parent,local);
    if(n.draw.length){
     gl.uniformMatrix4fv(u.model,false,world);
     for(const m of n.draw){
      gl.bindVertexArray(m.vao);gl.uniform3fv(u.tint,m.tint);
      gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,m.at);
     }
    }
    n.children?.forEach(child=>visit(child,world));
   }
   const root=mul(move(0,lift,0),rot(2,shake));
   model.scenes[model.scene||0].nodes.forEach(i=>visit(i,root));
   canvas.parentElement.style.setProperty('--shadow',String((1-clamp(lift/4))*(1-drop)));
   if(!settled&&age>=.5){settled=true;ready()}
   if(opening)progress(t,canvas.clientWidth*scale/2,view,drop);
   if(opening){
    if(t<2.24)frame=requestAnimationFrame(animate);
   }else if(reduced.matches||cycle>=1.85){
    freeze();
    if(!reduced.matches)timer=setTimeout(wake,(2.85-cycle+.82)*1000);
   }else frame=requestAnimationFrame(animate);
  }
  function wake(){
   clearTimeout(timer);cancelAnimationFrame(frame);
   if(!disposed)frame=requestAnimationFrame(animate);
  }
  function resize(){
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    const d=Math.min(devicePixelRatio,2);
    canvas.width=Math.max(1,Math.round(canvas.clientWidth*d));
    canvas.height=Math.max(1,Math.round(canvas.clientHeight*d));
    wake();
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  api.current={
   open(){if(!opening){opening=performance.now();wake()}},

   dispose(){clearTimeout(timer);observer.disconnect();resources.forEach(v=>gl.deleteVertexArray(v));gl.deleteBuffer(gpu);gl.deleteBuffer(idx);gl.deleteProgram(program)}
  };
 }
 load().catch(error=>{if(!disposed){console.warn(error);fail()}});
 return ()=>{disposed=true;abort.abort();cancelAnimationFrame(frame);api.current?.dispose();api.current=null};
}
