/**
 * Phase 3: Single-Screen Responsive Canvas View.
 */
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, setupResponsiveCanvas } from '../game/canvas.js';
import { el } from '../utils/dom.js';

function drawStagePreview(ctx) {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Subtle background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1;
  const step = 40;
  for (let x = step; x < LOGICAL_WIDTH; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, LOGICAL_HEIGHT);
    ctx.stroke();
  }
  for (let y = step; y < LOGICAL_HEIGHT; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(LOGICAL_WIDTH, y);
    ctx.stroke();
  }

  // Center Periscope Reticle
  const cx = LOGICAL_WIDTH / 2;
  const cy = LOGICAL_HEIGHT / 2;

  ctx.strokeStyle = '#14b8a6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#f1f5f9';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Chameleon Periscope — Canvas Ready (960×540)', cx, cy + 92);
}

export function renderGameView() {
  const canvas = el('canvas', {
    id: 'game-canvas',
    className: 'game-canvas',
    'aria-label': 'Chameleon Periscope game canvas',
  });

  const aspectBox = el('div', { className: 'canvas-aspect' }, canvas);
  const frame = el('div', { className: 'canvas-frame' }, aspectBox);

  const hud = el(
    'div',
    { className: 'stage-hud' },
    el('span', { className: 'badge' }, 'Phase 3 · Responsive 16:9 Canvas'),
    el('span', { className: 'footer-text' }, 'Desktop & Mobile HiDPI Ready'),
  );

  const shell = el('section', { className: 'container stage-shell' }, hud, frame);

  // Initialize after DOM attachment
  requestAnimationFrame(() => {
    setupResponsiveCanvas(canvas, aspectBox, (ctx) => {
      drawStagePreview(ctx);
    });
  });

  return shell;
}
