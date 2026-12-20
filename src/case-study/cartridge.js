import mesh from './cartridgeMesh.js';

const bytes = Uint8Array.from(atob(mesh), ch => ch.charCodeAt(0));
const split = 4 + new DataView(bytes.buffer).getUint32(0, true) * 14;
const vertex = `
attribute vec3 position, normal;
attribute float material;
uniform mediump vec2 angle;
varying mediump vec3 n, pos;
varying mediump float id;
void main() {
  vec2 s=sin(angle), c=cos(angle);
  mat3 rot=mat3(c.x,0.,-s.x, 0.,1.,0., s.x,0.,c.x) *
           mat3(1.,0.,0., 0.,c.y,s.y, 0.,-s.y,c.y);
  pos=position*.0001;
  vec3 p=rot*pos;
  n=rot*(normal*.0001);
  id=material;
  gl_Position=vec4(p.xy*vec2(.906,.85),-p.z*.6,1.-p.z*.115);
}`;
const fragment = `
precision mediump float;
varying mediump vec3 n, pos;
varying mediump float id;
uniform vec3 tint;
uniform vec4 crop;
uniform sampler2D art;
uniform mediump vec2 angle;
uniform float lift;
void main() {
  vec3 N=normalize(n);
  float key=max(0.,dot(N,normalize(vec3(-.55,.78,.84))));
  float edge=pow(1.-abs(clamp(N.z,-1.,1.)),3.);
  float stripe=pos.x-.54*pos.y+angle.x*3.5+angle.y*1.7;
  float gloss=exp(-3.*stripe*stripe);
  vec3 film=.5+.5*cos(stripe*5.+vec3(.1,2.2,4.4)+pos.y*2.);
  vec3 base=tint;
  if(id>.5) base*=.18;
  if(id>1.5) base=tint*.58;
  if(id>2.5) base=tint*1.12;
  vec3 col=base*(.64+.48*key+.074*pos.y);
  col+=.37*pow(max(dot(N,normalize(vec3(-.35,.52,1.))),0.),24.);
  col+=edge*.19+.065*gloss;
  col+=film*(.04+.20*lift)*(gloss+.65*edge);
  if(id>3.5){
    vec2 uv=vec2(pos.x/1.62,-(pos.y+.044)/1.55);
    col=texture2D(art,crop.xy+uv*crop.zw).rgb;
    col+=gloss*(.025+lift*(.038+.10*film));
  }
  gl_FragColor=vec4(col,1.);
}`;

// One indexed draw per moving frame. No render loop while stationary.
export function mountCartridge(canvas, image, crop, reduce) {
  const gl = canvas.getContext('webgl', { antialias:true, alpha:true, depth:true });
  if (!gl) return;
  const host = canvas.closest('a');
  const surface = canvas.closest('[data-theme]');
  const program = gl.createProgram();
  for (const [kind, code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer=(target,data)=>{
    const b=gl.createBuffer();
    gl.bindBuffer(target,b);
    gl.bufferData(target,data,gl.STATIC_DRAW);
    return b;
  };
  const positions=buffer(gl.ARRAY_BUFFER,bytes.subarray(4,split));
  const indices=buffer(gl.ELEMENT_ARRAY_BUFFER,bytes.subarray(split));
  for(const [name,size,offset] of [['position',3,0],['normal',3,6],['material',1,12]]) {
    const attr=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr,size,gl.SHORT,false,14,offset);
  }
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  for (const prop of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,prop,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.enable(gl.DEPTH_TEST);
  const uniform=name=>gl.getUniformLocation(program,name);
  const angle=uniform('angle'), lift=uniform('lift'), tint=uniform('tint');
  gl.uniform4fv(uniform('crop'),crop);
  const palette={dark:[.254,.248,.237],light:[.844,.832,.8],blueprint:[.21,.33,.76]};
  const rest=host.previousElementSibling ? -.085 : .085;
  let x=rest,y=.045,z=0,tx=x,ty=y,tz=z,raf=0,last=0;
  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3fv(tint,palette[surface?.dataset.theme] || palette.light);
    gl.uniform2f(angle,x,y);
    gl.uniform1f(lift,z);
    gl.drawElements(gl.TRIANGLES,(bytes.length-split)/2,gl.UNSIGNED_SHORT,0);
  }
  function tick(now) {
    const a=1-Math.exp(-Math.min(50,now-last)/(tz ? 76 : 102));
    last=now;
    x+=(tx-x)*a; y+=(ty-y)*a; z+=(tz-z)*a;
    if (Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(tz-z)<.001) {
      x=tx; y=ty; z=tz; raf=0;
    } else raf=requestAnimationFrame(tick);
    draw();
  }
  function aim(a,b,c) {
    tx=a;ty=b;tz=c;
    if(!raf){last=performance.now();raf=requestAnimationFrame(tick);}
  }
  const reset=()=>aim(rest,.045,0);
  const move=e=>{
    if(e.pointerType==='touch') return;
    const box=host.getBoundingClientRect();
    aim(((e.clientX-box.left)/box.width-.5)*.55,((e.clientY-box.top)/box.height-.5)*.42,1);
  };
  const events=new AbortController();
  if(!reduce) {
    for(const [event,listener] of Object.entries({pointermove:move,pointerleave:reset,pointercancel:reset,
      focus:()=>{if(host.matches(':focus-visible')) aim(-rest*2,.13,1);},blur:reset}))
      host.addEventListener(event,listener,{signal:events.signal});
  }
  const observer=new MutationObserver(draw);
  if(surface) observer.observe(surface,{attributes:true,attributeFilter:['data-theme']});
  canvas.addEventListener('webglcontextlost',()=>canvas.removeAttribute('data-ready'),{signal:events.signal});
  draw();
  canvas.dataset.ready='';
  return ()=>{
    events.abort();cancelAnimationFrame(raf);observer.disconnect();
    canvas.removeAttribute('data-ready');
    gl.deleteTexture(texture);gl.deleteBuffer(positions);gl.deleteBuffer(indices);gl.deleteProgram(program);
  };
}


