/**
 * Phase 17: Professional Game HUD System.
 * Displays Current Level, Score, Remaining Lives, Timer,
 * Crystal Stability, and Level Progress.
 */
import { el } from '../utils/dom.js';

export function formatTimer(seconds) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function createHudBar() {
  const levelEl = el('span', { className: 'hud-value' }, 'Level 2');
  const scoreEl = el('span', { className: 'hud-value' }, '0');
  const livesEl = el('span', { className: 'hud-value' }, '♥♥♥');
  const timerEl = el('span', { className: 'hud-value font-mono' }, '01:30');
  const stabilityEl = el('span', { className: 'hud-value' }, '100%');
  const progressEl = el('span', { className: 'hud-value' }, '0%');

  const root = el(
    'div',
    { className: 'hud-grid', role: 'region', 'aria-label': 'Game HUD' },
    el('div', { className: 'hud-stat' }, el('span', { className: 'hud-label' }, 'Level'), levelEl),
    el('div', { className: 'hud-stat' }, el('span', { className: 'hud-label' }, 'Score'), scoreEl),
    el('div', { className: 'hud-stat' }, el('span', { className: 'hud-label' }, 'Lives'), livesEl),
    el('div', { className: 'hud-stat' }, el('span', { className: 'hud-label' }, 'Timer'), timerEl),
    el('div', { className: 'hud-stat' }, el('span', { className: 'hud-label' }, 'Crystal Stability'), stabilityEl),
    el('div', { className: 'hud-stat' }, el('span', { className: 'hud-label' }, 'Level Progress'), progressEl),
  );

  return {
    root,
    update({ level, score, lives, maxLives = 3, timeRemaining, stability, progress }) {
      levelEl.textContent = `Level ${level}`;
      scoreEl.textContent = String(Math.round(score));
      livesEl.textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, maxLives - lives));
      timerEl.textContent = formatTimer(timeRemaining);
      stabilityEl.textContent = `${Math.round(stability)}%`;
      progressEl.textContent = `${Math.round(progress)}%`;
    },
  };
}
