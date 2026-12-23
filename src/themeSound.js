// Terminal "tap" sound (synthesized, no audio files), ported from vibemedia.
let ctx = null, noise = null;
const audio = () => {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
  } catch { return null; }
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return ctx;
};

const TAP = { length: 55, attack: 1, volume: .07, noise: { freq: 1000, q: 1, level: 0 }, tone: { wave: 'square', from: 300, to: 200, level: 1 } };

function play(p, { k = 1, pitch = 1 } = {}) {
  const a = audio(); if (!a) return;
  const t = a.currentTime, len = p.length / 1000;
  const g = a.createGain();
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(Math.max(2e-4, p.volume * k), t + Math.max(.001, p.attack / 1000));
  g.gain.exponentialRampToValueAtTime(1e-4, t + len);
  g.connect(a.destination);
  if (p.noise.level > 0) {
    const s = a.createBufferSource(); s.buffer = noise;
    const f = a.createBiquadFilter(); f.type = 'bandpass';
    f.frequency.setValueAtTime(p.noise.freq * pitch, t);
    if (p.noise.to) f.frequency.exponentialRampToValueAtTime(p.noise.to * pitch, t + len * .7);
    f.Q.value = p.noise.q;
    const n = a.createGain(); n.gain.value = p.noise.level;
    s.connect(f).connect(n).connect(g);
    s.start(t, Math.random() * .3); s.stop(t + len + .01);
  }
  if (p.tone.level > 0) {
    const o = a.createOscillator(); o.type = p.tone.wave;
    o.frequency.setValueAtTime(p.tone.from * pitch, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, p.tone.to * pitch), t + len);
    const n = a.createGain(); n.gain.value = p.tone.level;
    o.connect(n).connect(g);
    o.start(t); o.stop(t + len + .01);
  }
}

const ORDER = ['light', 'dark', 'blueprint'];
// Terminal tap; pitch steps up per theme.
export function themeSound(mode) {
  play(TAP, { pitch: 1 + Math.max(0, ORDER.indexOf(mode)) * .06 });
}

// Dock hover: a short glassy "bloop". Each icon gets its own note on a pentatonic scale,
// so sweeping across the dock plays a little run.
const NOTES = { work: 523.25, lab: 587.33, resume: 659.25, linkedin: 783.99, medium: 880, telegram: 1046.5, email: 1174.66 };
export function dockSound(name) {
  // Browsers keep audio locked until the visitor has clicked or pressed a key.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  const freq = NOTES[name] || 660;
  const tone = { length: 90, attack: 4, volume: .06, noise: { level: 0 }, tone: { wave: 'sine', from: freq * .75, to: freq, level: 1 } };
  play(tone);
  play({ ...tone, length: 60, volume: .018, tone: { wave: 'triangle', from: freq * 1.5, to: freq * 2, level: 1 } });
}
