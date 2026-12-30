/**
 * Phase 19: Web Audio API Background Music & Sound Effects.
 * Zero-dependency synthesized ambient jungle pad and SFX with mute persistence.
 */
import { loadItem, saveItem } from '../core/storage.js';

export function createAudioController() {
  let ctx = null;
  let masterGain = null;
  let musicTimer = null;
  let muted = loadItem('muted', false);

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.35;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.2, slideTo = null) {
    const audioCtx = ensureContext();
    if (!audioCtx || muted) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function startMusic() {
    if (musicTimer) return;
    ensureContext();
    const notes = [196, 246.94, 293.66, 329.63]; // G3, B3, D4, E4
    let step = 0;

    musicTimer = window.setInterval(() => {
      if (muted || !ctx || ctx.state !== 'running') return;
      playTone(notes[step % notes.length], 1.4, 'triangle', 0.06);
      step += 1;
    }, 1500);
  }

  function playSfx(type) {
    if (muted) return;
    switch (type) {
      case 'pigment':
        playTone(440, 0.18, 'sine', 0.18, 660);
        break;
      case 'scope':
        playTone(300, 0.14, 'triangle', 0.16, 480);
        break;
      case 'sync':
        playTone(587.33, 0.18, 'sine', 0.2, 880);
        break;
      case 'hit':
        playTone(150, 0.28, 'sawtooth', 0.18, 75);
        break;
      case 'win':
        playTone(523.25, 0.2, 'sine', 0.2);
        window.setTimeout(() => playTone(659.25, 0.2, 'sine', 0.2), 110);
        window.setTimeout(() => playTone(783.99, 0.35, 'sine', 0.22), 220);
        break;
      default:
        break;
    }
  }

  function toggleMute() {
    muted = !muted;
    saveItem('muted', muted);
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(muted ? 0 : 0.35, ctx.currentTime);
    }
    return muted;
  }

  function destroy() {
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
  }

  return {
    isMuted: () => muted,
    startMusic,
    playSfx,
    toggleMute,
    destroy,
  };
}
