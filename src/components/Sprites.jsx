// One square per stitch. The three silhouettes share a 20-column grid.
const hats=[
`       ######
      #bbbbbb#
     #bccccbbb#
     #ccbbbbbb#
    #bbbbbddddb#
    #dddddddddd#
     ##########`,
`          ####
        ##cccc##
       #ccbbbbbb#
      #cbbbbbbbd#
     #bbbbbbbddd#
     #dddddddddd#
      ##########`,
`             ####
           ##bbb#
         ##cbbd#
        #ccbbbd#
       #cbbbbdd#
      #dddddddd#
   ###bbbbbbbbbb##
  #bbbbbdddddddddb#
   ###############`];
const faces=[
`     #hhaaaahh#
     #aaafffaah#
     ############
     #ff#ff#ff#h#
     ####ff####h#
     #haafffaahh#
      ###aa###hh#
       #bffb####`,
`     #hhaaaaahh#
    #hhfffffffh#
    #haff#ff#fa#
    #hfff#ff#ff#
     #affffffa#
      ##aaaa##
       #dcccd#`,
`     #hhaaaahhh#
     #hfffffffh#
     #af#ff#ffah#
     #ff#ff#ffhh#
      #affffa#hh#
       ##aa#####`];
const coats=[
`      #bbffbbb#
     #bcbffbbdb#
     #bcbbdbbdb#
     #bbdbdbb#a#
     #fa#bbbb####
     ###bbb#ooooo#
      #dddd#oocoo#
      #hh#h#ooooo#
      #hh#hh#####
     #hhh#hhh#
     #####%%%%`,
`      #bbbbbbb#
     #bcdbbbbbb#
     #bb######b#
     #fa#%%##fa#
     #bb#%cc%#b#
      #b######b#
      #ddddddd#
      #hh#hhh#
      #hh#hhh#
     #%hh#hh%#
     #####%%%%`,
`   ##  #ccbbb####
  #oo##ccbbbd#ooo#
   ###bcbbbbdb#ho#
   #a#bbbbbbdb#oo#
   ####bbbbbaa#hh#
   #o#cbbbbbd##oo#
   #o#bbbbddd####
   #o##hh#hhh#
   #o##hh#hhh#
   #o#hhh#hhh#
   #######%%%%`];
const palette={'#':'#251921',h:'#513435',o:'#a35d38',a:'#d28653',f:'#ffc68a','%':'#e8d5b5'};
export default function Sprite({id}){
 const [b,c,d]=[['#6377ab','#b9c8f4','#374367'],['#b95839','#ffc17a','#773a32'],['#267374','#64bcaa','#19414a']][id];
 const paths={};
 const rows=[hats[id],faces[id],coats[id]].join('\n').split('\n');
 rows.forEach((line,y)=>[...line].forEach((key,x)=>{
   if(key!==' ')paths[key]=(paths[key]||'')+'M'+x+' '+(28-rows.length+y)+'h1v1h-1z';
 }));
 return <svg viewBox="0 0 20 28" shapeRendering="crispEdges" aria-hidden="true">
 {Object.entries(paths).map(([k,path])=><path key={k} d={path} fill={{...palette,b,c,d}[k]}/>)}</svg>
}
