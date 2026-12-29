/**
 * Phase 3: Single-Screen Responsive Canvas View.
 */
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, setupResponsiveCanvas } from '../game/canvas.js';
import { renderJungleEnvironment } from '../game/environment.js';
import { el } from '../utils/dom.js';

function drawStagePreview(ctx, timeSec = 0) {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  renderJungleEnvironment(ctx, timeSec);

  // Subtle Periscope Reticle Overlay
  const cx = LOGICAL_WIDTH / 2;
  const cy = LOGICAL_HEIGHT / 2;

  ctx.save();
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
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
    el('span', { className: 'badge' }, 'Phase 4 · Chromatic Jungle'),
    el('span', { className: 'footer-text' }, 'Glowing Vines · Crystals · Atmospheric Lighting'),
  );

  const shell = el('section', { className: 'container stage-shell' }, hud, frame);

  // Initialize after DOM attachment and start animation loop
  requestAnimationFrame(() => {
    const controller = setupResponsiveCanvas(canvas, aspectBox);
    const startMs = performance.now();

    function frameLoop(now) {
      if (!document.body.contains(canvas)) {
        controller.destroy();
        return;
      }
      drawStagePreview(controller.ctx, (now - startMs) / 1000);
      requestAnimationFrame(frameLoop);
    }

    requestAnimationFrame(frameLoop);
  });

  return shell;
}
