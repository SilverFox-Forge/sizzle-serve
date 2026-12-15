// Tiny synthesized sound effects and background music (no audio files needed).
let ctx = null, master = null, musicGain = null, musicTimer = null;
let soundOn = true, musicOn = true;

export function setSound(on) { soundOn = on; }
export function setMusic(on) { musicOn = on; if (!on) stopMusic(); }

// iOS only allows audio after a user gesture; call this from the first tap.
export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.09; musicGain.connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur = 0.12, type = 'sine', vol = 0.3, when = 0, slide = 0, out = master) {
  if (!ctx || (!soundOn && out === master)) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur = 0.3, vol = 0.15, freq = 3000) {
  if (!ctx || !soundOn) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start();
}

export const sfx = {
  tap: () => tone(660, 0.06, 'triangle', 0.18),
  start: () => noise(0.35, 0.12, 2500),
  ready: () => { tone(880, 0.1, 'sine', 0.2); tone(1320, 0.14, 'sine', 0.16, 0.08); },
  burnt: () => { tone(160, 0.35, 'sawtooth', 0.12, 0, -60); },
  place: () => tone(520, 0.07, 'square', 0.08, 0, 120),
  serve: () => tone(990, 0.08, 'triangle', 0.2),
  coins: () => { [1047, 1319, 1568].forEach((f, i) => tone(f, 0.12, 'triangle', 0.18, i * 0.06)); },
  combo: (n) => { tone(600 + n * 60, 0.15, 'square', 0.1); tone(900 + n * 80, 0.2, 'square', 0.08, 0.07); },
  angry: () => { tone(300, 0.18, 'sawtooth', 0.12, 0, -120); tone(220, 0.25, 'sawtooth', 0.1, 0.15, -80); },
  nope: () => tone(180, 0.12, 'square', 0.1),
  bin: () => noise(0.18, 0.15, 900),
  bell: () => { tone(1568, 0.5, 'sine', 0.15); tone(2093, 0.4, 'sine', 0.08, 0.01); },
  win: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.2, i * 0.11)); },
  lose: () => { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.28, 'triangle', 0.18, i * 0.18)); },
  buy: () => { tone(784, 0.1, 'triangle', 0.2); tone(1175, 0.18, 'triangle', 0.18, 0.08); },
};

// A light looping bossa-ish groove while cooking.
const PROG = [[220, 277, 330], [196, 247, 294], [175, 220, 262], [196, 247, 311]];
const MEL = [660, 0, 587, 660, 0, 784, 659, 0, 587, 523, 0, 587, 659, 0, 0, 0];
export function startMusic() {
  if (!ctx || !musicOn || musicTimer) return;
  let step = 0;
  const beat = 0.26;
  const tick = () => {
    if (!musicOn) return;
    const bar = Math.floor(step / 8) % PROG.length;
    const chord = PROG[bar];
    if (step % 4 === 0) tone(chord[0] / 2, 0.3, 'triangle', 0.5, 0, 0, musicGain);
    if (step % 4 === 2) chord.forEach((f) => tone(f, 0.18, 'sine', 0.18, 0, 0, musicGain));
    const m = MEL[step % 16];
    if (m && bar % 2 === 0) tone(m, 0.2, 'triangle', 0.22, 0, 0, musicGain);
    step++;
  };
  musicTimer = setInterval(tick, beat * 1000);
}
export function stopMusic() { clearInterval(musicTimer); musicTimer = null; }
