/* audio.js — tiny WebAudio-synthesized sound effects, no audio files.
   A short oscillator blip for each event: jab thock, kick thud, block
   clink, special whoosh, KO boom. The context is created lazily on the
   first user gesture so browsers allow it. */

let audioContext = null;
let audioMuted = false;

function ensureAudioContext() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

function playTone(freqStart, freqEnd, durationMs, type, volume) {
  if (audioMuted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'square';
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), now + durationMs / 1000);
  gain.gain.setValueAtTime(volume || 0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

function playNoiseBurst(durationMs, volume) {
  if (audioMuted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * durationMs / 1000);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume || 0.15, ctx.currentTime);
  src.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

/* Named sound effects used by combat.js and main.js. */
function sfxJab() { playTone(220, 90, 70, 'square', 0.14); }
function sfxKick() { playTone(160, 55, 130, 'sawtooth', 0.18); playNoiseBurst(60, 0.10); }
function sfxBlock() { playTone(880, 620, 60, 'triangle', 0.10); }
function sfxSpecial() { playTone(300, 900, 220, 'sawtooth', 0.12); }
function sfxHit() { playNoiseBurst(90, 0.16); playTone(180, 70, 90, 'square', 0.12); }
function sfxKO() { playTone(90, 28, 520, 'sawtooth', 0.24); playNoiseBurst(420, 0.22); }
function sfxRoundStart() { playTone(523, 523, 120, 'triangle', 0.14); playTone(784, 784, 180, 'triangle', 0.14); }
function sfxJump() { playTone(280, 520, 90, 'sine', 0.06); }
