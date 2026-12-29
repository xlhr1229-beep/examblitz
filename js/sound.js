/**
 * Subtle synthesized audio feedback using Web Audio API (zero audio assets needed).
 */

let audioCtx = null;

function getCtx() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctor();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, startOffset, duration, type = 'sine', gainVal = 0.08) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCorrectSound(combo = 1) {
  const boost = Math.min(combo, 6) * 35;
  playTone(523.25 + boost, 0, 0.12, 'sine', 0.07);
  playTone(659.25 + boost, 0.08, 0.18, 'triangle', 0.08);
}

export function playWrongSound() {
  playTone(240, 0, 0.14, 'sine', 0.07);
  playTone(195, 0.1, 0.2, 'sine', 0.07);
}

export function playCompleteSound() {
  playTone(523.25, 0, 0.15, 'sine', 0.08);
  playTone(659.25, 0.12, 0.15, 'sine', 0.08);
  playTone(783.99, 0.24, 0.28, 'triangle', 0.09);
}
