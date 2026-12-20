
/* GTA sting with a smooth tail: skip the leading silence, fade the last 350ms so it never cuts off */
function playGta(){
  try{
    if(!BUF.gta)return;unlock();
    const t=AC.currentTime,sk=.235,d=Math.max(.2,BUF.gta.duration-sk),f0=Math.min(.14,d*.2),fl=Math.max(.05,d-.03-f0),
      s=AC.createBufferSource(),g=AC.createGain();
    s.buffer=BUF.gta;const S=(window.__sfxG?window.__sfxG():1);g.gain.setValueAtTime(.9*S,t);
    for(let i=1;i<=48;i++){const x=i/48,v=.9*S*Math.pow(Math.max(0,.5+.5*Math.cos(Math.PI*x)),1.6);g.gain.setValueAtTime(v,t+f0+fl*x)}   /* long, smooth ease-out */
    g.gain.setValueAtTime(0,t+f0+fl+.005);
    s.connect(g);g.connect(AC.destination);s.start(t,sk);
  }catch(e){console.error('playGta',e)}
}
