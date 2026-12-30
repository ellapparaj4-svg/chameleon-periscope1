/**
 * Phase 18: Win & Lose Overlay System.
 * Provides Level Completion and Game Over screens with
 * Restart, Next Level, and Main Menu actions.
 */
import { el } from '../utils/dom.js';

export function createGameOverlay({ onRestart, onNextLevel, onMainMenu }) {
  const badgeEl = el('span', { className: 'badge' });
  const titleEl = el('h2', { className: 'card-title' });
  const messageEl = el('p', { className: 'card-body' });

  const nextBtn = el(
    'button',
    { type: 'button', className: 'btn btn-primary', onClick: onNextLevel },
    'Next Level',
  );
  const restartBtn = el(
    'button',
    { type: 'button', className: 'btn btn-secondary', onClick: onRestart },
    'Restart',
  );
  const menuBtn = el(
    'button',
    { type: 'button', className: 'btn btn-ghost', onClick: onMainMenu },
    'Main Menu',
  );

  const card = el(
    'div',
    { className: 'card overlay-card', role: 'dialog', 'aria-modal': 'true' },
    badgeEl,
    titleEl,
    messageEl,
    el('div', { className: 'actions mt-2' }, nextBtn, restartBtn, menuBtn),
  );

  const root = el('div', { className: 'stage-overlay', hidden: true }, card);

  return {
    root,
    showWin({ level, score, hasNextLevel }) {
      badgeEl.textContent = `Level ${level} Cleared`;
      titleEl.textContent = 'Level Complete!';
      messageEl.textContent = `Final Score: ${Math.round(score)} pts`;
      nextBtn.hidden = !hasNextLevel;
      root.hidden = false;
    },
    showLose({ level, score, reason }) {
      badgeEl.textContent = `Level ${level} Failed`;
      titleEl.textContent = 'Game Over';
      messageEl.textContent = `${reason} · Score: ${Math.round(score)} pts`;
      nextBtn.hidden = true;
      root.hidden = false;
    },
    hide() {
      root.hidden = true;
    },
  };
}
