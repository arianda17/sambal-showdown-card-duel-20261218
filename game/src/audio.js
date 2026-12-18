// game/src/audio.js — procedural WebAudio sound effects.
// No external files; all sounds synthesized on the fly.

let ctx = null;
let muted = false;

export function initAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, type, dur, vol, delay = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = 0;
  const now = ctx.currentTime + delay;
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  o.connect(g).connect(ctx.destination);
  o.start(now);
  o.stop(now + dur + 0.05);
}

function noise(dur, vol, filterFreq = null, delay = 0) {
  if (!ctx || muted) return;
  const bufSize = ctx.sampleRate * dur;
  const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const g = ctx.createGain();
  g.gain.value = 0;
  const now = ctx.currentTime + delay;
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  if (filterFreq) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filterFreq;
    src.connect(f).connect(g).connect(ctx.destination);
  } else {
    src.connect(g).connect(ctx.destination);
  }
  src.start(now);
  src.stop(now + dur + 0.05);
}

export function playSfx(name) {
  initAudio();
  switch (name) {
    case 'flip': // card flip
      tone(880, 'sine', 0.06, 0.06);
      tone(1320, 'sine', 0.06, 0.05, 0.06);
      break;
    case 'clink': // coin / play card
      tone(880, 'triangle', 0.1, 0.08);
      tone(1100, 'triangle', 0.1, 0.07, 0.03);
      break;
    case 'sizzle': // attack / damage
      noise(0.15, 0.08, 1200);
      tone(200, 'sawtooth', 0.1, 0.04);
      break;
    case 'hit': // dish hit
      tone(180, 'square', 0.08, 0.06);
      break;
    case 'draw': // draw card
      tone(660, 'sine', 0.08, 0.05);
      tone(880, 'sine', 0.08, 0.04, 0.04);
      break;
    case 'win': // win jingle
      [523, 659, 784, 1047, 1318].forEach((f, i) => tone(f, 'sine', 0.18, 0.07, i * 0.1));
      break;
    case 'loss': // loss thud
      tone(80, 'sine', 0.5, 0.1);
      noise(0.4, 0.05, 200);
      break;
    case 'heal':
      tone(880, 'sine', 0.1, 0.05);
      tone(1100, 'sine', 0.1, 0.04, 0.06);
      tone(1320, 'sine', 0.1, 0.03, 0.12);
      break;
    case 'shield':
      tone(1200, 'sine', 0.06, 0.05);
      tone(900, 'sine', 0.06, 0.04, 0.04);
      break;
  }
}
