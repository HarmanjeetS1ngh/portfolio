// The reference uses a high-passed noise burst with a short falling square wave.
let context, noise, last=-Infinity;
export function unlockTick() {
  try {
    context ??= new AudioContext();
    if(context.state==='suspended') context.resume().catch(()=>{});
  } catch { /* Browsing stays available when audio is disabled. */ }
}

export function tick() {
  const c=context;
  if(!c || c.state!=='running' || c.currentTime-last<.032)return;
  const t=last=c.currentTime, pitch=.95+.1*Math.random();
  if(!noise){
    noise=c.createBuffer(1,Math.ceil(c.sampleRate*.04),c.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  function burst(source,output,peak,duration) {
    const env=c.createGain();
    env.gain.setValueAtTime(.0001,t);
    env.gain.exponentialRampToValueAtTime(peak*.35,t+.002);
    env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    output.connect(env).connect(c.destination);
    source.start(t);
    source.stop(t+duration+.005);
  }
  const click=c.createBufferSource(), filter=c.createBiquadFilter();
  click.buffer=noise;
  click.playbackRate.value=pitch;
  filter.type='highpass';
  filter.frequency.value=3600*pitch;
  filter.Q.value=.8;
  click.connect(filter);
  burst(click,filter,.9,.022);
  const note=c.createOscillator();
  note.type='square';
  note.frequency.setValueAtTime(1900*pitch,t);
  note.frequency.exponentialRampToValueAtTime(1500*pitch,t+.012);
  burst(note,note,.12,.012);
}
