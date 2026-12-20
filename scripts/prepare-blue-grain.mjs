// Compile the repeating Blueprint grain once instead of running feTurbulence
// on every new card layer. Two stitched octaves at .85 cycles per CSS pixel.
import {spawnSync} from 'node:child_process';
let seed=1;
const rand=()=>seed=seed*16807%2147483647;
const perm=Array.from({length:256},(_,i)=>i);
let vec;
for(let c=0;c<4;c++) vec=perm.map(()=>{
  const x=rand()%512-256,y=rand()%512-256,d=Math.hypot(x,y)||1;
  return [x/d,y/d];
});
for(let i=255;i;i--){const j=rand()%256;[perm[i],perm[j]]=[perm[j],perm[i]]}
const smooth=x=>x*x*(3-2*x), mix=(a,b,k)=>a+k*(b-a);
function noise(x,y,n){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
 function g(a,b){
   const [dx,dy]=vec[perm[(perm[((i+a)%n)&255]+((j+b)%n))&255]];
   return (u-a)*dx+(v-b)*dy;
 }
 return mix(mix(g(0,0),g(1,0),smooth(u)),mix(g(0,1),g(1,1),smooth(u)),smooth(v));
}
for(const scale of [1,2,3]){
 const size=160*scale, buf=new Uint8ClampedArray(size*size*4);
 for(let k=0;k<size*size;k++){
   const x=(k%size+.5)*.85/scale,y=(Math.floor(k/size)+.5)*.85/scale;
   const a=.5+.5*noise(x,y,136)+.25*noise(2*x,2*y,272);
   buf.set([111,137,211,255*(1.9*a-.62)],4*k);
 }
 const result=spawnSync('ffmpeg',['-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',size+'x'+size,'-i','-','-frames:v','1','-c:v','libwebp','-lossless','1','-y','public/hobbies/blueprint/grain-'+scale+'.webp'],{input:buf});
 if(result.status)throw Error(result.stderr.toString());
}
