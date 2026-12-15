// audio.js — tiny WebAudio synth: a chime arpeggio on each find (rising with
// the combo), a soft thud on a miss, a shimmer for hints, a fanfare at the
// end of a scene. No audio files, created lazily on first user gesture.

let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = "sine", gain = 0.16) {
  const a = ac(); if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, a.currentTime + t0);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
}

export function sfxFind(combo) {
  const base = 523.25 * Math.pow(2, Math.min(combo, 7) / 12);
  tone(base, 0, 0.35, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.4, "sine", 0.15);
  tone(base * 2, 0.14, 0.5, "triangle", 0.12);
}
export function sfxMiss() { tone(150, 0, 0.22, "triangle", 0.14); tone(110, 0.05, 0.26, "triangle", 0.1); }
export function sfxHint() { tone(880, 0, 0.3, "sine", 0.08); tone(1174.66, 0.12, 0.4, "sine", 0.07); }
export function sfxWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.11, 0.6, "triangle", 0.16));
}
export function sfxTick() { tone(1046.5, 0, 0.07, "square", 0.035); }
export function sfxClick() { tone(660, 0, 0.08, "triangle", 0.06); }
