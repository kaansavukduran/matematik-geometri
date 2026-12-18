// Subtle optional Web Audio feedback (default off in Settings, zero external assets).
import { S } from './store';

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (!S.sound || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!ctx) ctx = new Ctor();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.08, delay = 0) {
  const c = audio();
  if (!c) return;
  try {
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // ignore audio errors
  }
}

export const sfx = {
  ok() {
    tone(523.25, 0.11, 'sine', 0.07, 0);
    tone(659.25, 0.14, 'sine', 0.07, 0.07);
  },
  wrong() {
    tone(220, 0.14, 'triangle', 0.06, 0);
    tone(185, 0.16, 'triangle', 0.05, 0.08);
  },
  flip() {
    tone(420, 0.05, 'sine', 0.04, 0);
  },
  win() {
    tone(523.25, 0.12, 'sine', 0.07, 0);
    tone(659.25, 0.12, 'sine', 0.07, 0.08);
    tone(783.99, 0.14, 'sine', 0.07, 0.16);
    tone(1046.5, 0.24, 'sine', 0.08, 0.24);
  },
};
