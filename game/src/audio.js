// audio.js — tiny Web Audio cues, synthesized, gesture-gated, no files.
let ctx = null;
export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
}
function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  found(streak) { const base = 523 * Math.pow(1.059, Math.min(streak, 8));
    tone(base, 0, 0.22, 'triangle', 0.2); tone(base * 1.5, 0.07, 0.3, 'triangle', 0.16); },
  wrong() { tone(140, 0, 0.28, 'sawtooth', 0.1); tone(98, 0.05, 0.34, 'sine', 0.18); },
  hint() { tone(880, 0, 0.4, 'sine', 0.08); tone(1318, 0.12, 0.5, 'sine', 0.06); },
  stamp() { tone(72, 0, 0.55, 'sine', 0.34); tone(144, 0.02, 0.4, 'triangle', 0.2);
    tone(784, 0.18, 0.5, 'triangle', 0.14); tone(1046, 0.3, 0.7, 'triangle', 0.14); },
  escape() { tone(392, 0, 0.4, 'triangle', 0.14); tone(330, 0.25, 0.4, 'triangle', 0.14);
    tone(262, 0.5, 0.8, 'triangle', 0.14); },
  tick() { tone(1175, 0, 0.06, 'square', 0.035); },
  ui() { tone(660, 0, 0.09, 'triangle', 0.08); },
};
