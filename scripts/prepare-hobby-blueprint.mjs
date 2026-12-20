import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {basename} from 'node:path';
import {about} from '../src/config.js';
// Optional asset preparation, from project root with ffmpeg installed.
// Reproduce #bp-duo in sRGB before the browser composites animated cards.
const folder='public/hobbies/blueprint/';
mkdirSync(folder,{recursive:true});
function run(cmd,args,input){
 const p=spawnSync(cmd,args,{input,maxBuffer:32*1024*1024});
 if(p.status!==0) throw Error(p.stderr?.toString()||cmd);
 return p.stdout;
}
const rgb=[.165,.247,.651].map((low,c)=>Uint8Array.from({length:103*255+1},(_,i)=>
 Math.round(255*(low+([.965,.973,1][c]-low)*Math.min(1,i/25500)))));
const map={};
for(const {image} of about.hobbies.flatMap(h=>h.slides??[h])){
 const file='public'+image, out=folder+basename(image).replace(/\.jpg$/,'.webp');
 if(file.endsWith('.svg')){
   const svg=readFileSync(file,'utf8').replace(/#([a-f0-9]{6})|\bwhite\b/gi,(s,hex)=>{
     const val=parseInt(hex||'ffffff',16), i=(val>>16)*33+((val>>8)&255)*59+(val&255)*11;
     return '#'+rgb.map(row=>row[i].toString(16).padStart(2,'0')).join('');
   });
   writeFileSync(out,svg);
 }else{
   const size=run('ffprobe',['-v','error','-show_entries','stream=width,height','-of','csv=p=0:s=x',file]).toString().trim();
   const buf=run('ffmpeg',['-loglevel','error','-i',file,'-pix_fmt','rgb24','-f','rawvideo','-']);
   for(let p=0;p<buf.length;p+=3){
     const i=33*buf[p]+59*buf[p+1]+11*buf[p+2];
     buf[p]=rgb[0][i];buf[p+1]=rgb[1][i];buf[p+2]=rgb[2][i];
   }
   run('ffmpeg',['-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',size,'-i','-','-frames:v','1','-c:v','libwebp','-lossless','1','-y',out],buf);
 }
 map[image]=out.slice(6);
 console.log(out);
}
writeFileSync('src/hobbyBlueprint.json',JSON.stringify(map,null,2)+'\n');
