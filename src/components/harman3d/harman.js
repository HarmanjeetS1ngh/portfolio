/** Standalone WebGL2 renderer for the included Harman.glb. Rotations in radians. */
const vertex = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
uniform vec3 angle,offset;
uniform vec2 projection;
uniform float size;
out vec3 N,P;
void main(){
 vec3 c=cos(angle),s=sin(angle);
 mat3 R=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*
 mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*
 mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
 P=offset+R*pos*size;
 N=R*normal;
 gl_Position=vec4(P.xy*projection,-P.z/10.,1.-P.z/32.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 N,P;
out vec4 color;
uniform float graphite;
float band(float x,float w){return exp(-x*x/(w*w));}
void main(){
 vec3 n=normalize(N),v=normalize(vec3(0.,0.,32.)-P),r=reflect(-v,n);
 float edge=pow(1.-max(dot(n,v),0.),3.);
 float top=smoothstep(-.28,.58,n.y);
 float face=smoothstep(.0,.95,abs(n.z));
 vec3 pearl=mix(vec3(.34,.32,.46),vec3(.79,.78,.86),.62*face+.35*top);
 vec3 dark=mix(vec3(.065,.065,.086),vec3(.35,.35,.4),.15*face+.78*top);
 vec3 base=mix(pearl,dark,graphite);
 float strip=band(r.y-.29+.10*r.x,.105)*smoothstep(.05,.55,r.z);
 float silk=band(r.y-.48,.32)*max(r.z,0.);
 vec3 spec=vec3(1.,.985,1.)*(.24*strip+.11*silk);
 spec+=vec3(.56,.45,1.)*.37*band(r.y+.81,.16);
 spec+=vec3(.81,.87,1.)*.28*band(abs(r.x)-.9,.12);
 spec+=vec3(.72,.7,1.)*(.18*edge+.15*band(r.y-.92,.09));
 // A faint cool interference tint that follows the reflected view.
 const float sheen = 0.055;
 float phase = dot(r,vec3(4.1,5.6,2.3)) + dot(P,vec3(.88,.39,.22));
 vec3 opal = cos(phase + vec3(0.,2.1,4.2));
 opal.b = .46 + .54*opal.b;
 float glint = clamp(.15 + .72*strip + .32*silk + .40*edge + .38*(1.-face),0.,1.);
 vec3 finish = base + spec*mix(1.,.67,graphite);
 color=vec4(finish+sheen*glint*mix(1.,.74,graphite)*opal,1.);
}`;

// This small reader handles the packed, indexed geometry exported for this asset.
function decode(bytes){
 const dv=new DataView(bytes),length=dv.getUint32(12,true);
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));
 function read(index){
  const a=doc.accessors[index],view=doc.bufferViews[a.bufferView];
  const Type=a.componentType===5123?Uint16Array:Float32Array;
  return new Type(bytes,28+length+view.byteOffset,a.count*(a.type==='VEC3'?3:1));
 }
 return doc.nodes.map(node=>{
  const p=doc.meshes[node.mesh].primitives[0];
  return {name:node.name,x:node.translation[0],position:read(p.attributes.POSITION),normal:read(p.attributes.NORMAL),indices:read(p.indices)};
 });
}

export async function createHarman(canvas, options={}){
 const url=options.url || new URL('./Harman.glb',import.meta.url);
 const data=options.bytes || await fetch(url,{signal:options.signal}).then(r=>{
  if(!r.ok) throw Error('Cannot load Harman.glb');
  return r.arrayBuffer();
 });
 const meshes=decode(data);
 options.signal?.throwIfAborted();
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl)throw Error('WebGL 2 is unavailable in this browser.');
 const letters=meshes.map(m=>({name:m.name,homeX:m.x,x:m.x,y:0,z:0,rx:.148,ry:0,rz:0,scale:1}));
 const byName=Object.fromEntries(letters.map(l=>[l.name,l]));
 let program,u,buffers,vaos,graphite=options.theme==='light',disposed=false;
 function init(){
  program=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(kind);
   gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  u=Object.fromEntries(['angle','offset','projection','size','graphite'].map(k=>[k,gl.getUniformLocation(program,k)]));
  buffers=new Map();
  vaos=meshes.map(mesh=>{
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);
   [mesh.position,mesh.normal,mesh.indices].forEach((array,i)=>{
    const target=i===2?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER;
    let buffer=buffers.get(array.byteOffset);
    if(!buffer){
     buffer=gl.createBuffer();buffers.set(array.byteOffset,buffer);
     gl.bindBuffer(target,buffer);gl.bufferData(target,array,gl.STATIC_DRAW);
    }else gl.bindBuffer(target,buffer);
    if(i<2){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)}
   });
   return vao;
  });
  gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
  resize();
 }
 function resize(){
  const dpr=window.devicePixelRatio||1;
  const w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  render();
 }
 function render(){
  if(disposed||gl.isContextLost())return;
  const {width:w,height:h}=canvas,unit=Math.min(w/12.6,h/3.5);
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);gl.uniform2f(u.projection,2*unit/w,2*unit/h);gl.uniform1f(u.graphite,+graphite);
  letters.forEach((l,i)=>{
   gl.bindVertexArray(vaos[i]);gl.uniform3f(u.angle,l.rx,l.ry,l.rz);
   gl.uniform3f(u.offset,l.x,l.y,l.z);gl.uniform1f(u.size,l.scale);
   gl.drawElements(gl.TRIANGLES,meshes[i].indices.length,gl.UNSIGNED_SHORT,0);
  });
 }
 function reset(){
  for(const l of letters)Object.assign(l,{x:l.homeX,y:0,z:0,rx:.148,ry:0,rz:0,scale:1});
  render();
 }
 const lost=e=>e.preventDefault();
 init();
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 window.addEventListener('resize',resize);
 canvas.addEventListener('webglcontextlost',lost);
 canvas.addEventListener('webglcontextrestored',init);
 function dispose(){
  disposed=true;observer.disconnect();window.removeEventListener('resize',resize);
  canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',init);
  vaos.forEach(v=>gl.deleteVertexArray(v));buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);
 }
 return {letters,byName,render,reset,dispose,setTheme(theme){graphite=theme==='light';render()}};
}
