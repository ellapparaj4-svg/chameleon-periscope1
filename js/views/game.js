/**
 * Phase 3: Single-Screen Responsive Canvas View.
 */
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, setupResponsiveCanvas } from '../game/canvas.js';
import { resolveKeyAction } from '../game/controls.js';
import { renderJungleEnvironment } from '../game/environment.js';
import { checkCorridorEntry, renderCorridors } from '../game/pigment.js';
import { createSentries, renderSentries, updateSentries } from '../game/sentry.js';
import { showToast } from '../components/toast.js';
import {
  createPlayer,
  cyclePlayerColor,
  renderPlayer,
  updatePlayer,
} from '../game/player.js';
import { el } from '../utils/dom.js';

function drawStage(ctx, player, sentries, timeSec) {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  renderJungleEnvironment(ctx, timeSec);
  renderCorridors(ctx, player, timeSec);
  renderSentries(ctx, sentries, timeSec);
  renderPlayer(ctx, player, timeSec);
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
    el('span', { className: 'badge' }, 'Phase 9 · Patrolling Sentries'),
    el('span', { className: 'footer-text' }, 'Avoid Sentry Cones · Match Zone Pigment for Stealth'),
  );

  const rotateLeftBtn = el('button', { type: 'button', className: 'touch-btn', 'aria-label': 'Rotate periscope left' }, '⟲ Left');
  const rotateRightBtn = el('button', { type: 'button', className: 'touch-btn', 'aria-label': 'Rotate periscope right' }, 'Right ⟳');
  const periscopeBtn = el('button', { type: 'button', className: 'touch-btn', 'aria-label': 'Toggle periscope' }, '◎ Scope');
  const colorBtn = el('button', { type: 'button', className: 'touch-btn', 'aria-label': 'Shift camouflage color' }, '◈ Color');

  const touchControls = el(
    'div',
    { className: 'touch-controls', 'aria-label': 'On-screen touch controls' },
    el('div', { className: 'touch-group' }, rotateLeftBtn, rotateRightBtn),
    el('div', { className: 'touch-group' }, periscopeBtn, colorBtn),
  );

  const shell = el('section', { className: 'container stage-shell' }, hud, frame, touchControls);

  // Initialize after DOM attachment and start animation loop
  requestAnimationFrame(() => {
    const controller = setupResponsiveCanvas(canvas, aspectBox);
    const player = createPlayer();
    const sentries = createSentries();
    const pressedCodes = new Set();
    let pointerPos = null;
    let lastCorridorId = null;
    let lastMs = performance.now();
    const startMs = lastMs;

    function onKeyDown(event) {
      const action = resolveKeyAction(event.code);
      if (!action) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.code)) {
        event.preventDefault();
      }
      if (!pressedCodes.has(event.code)) {
        if (action === 'togglePeriscope') player.periscopeExtended = !player.periscopeExtended;
        if (action === 'cycleColorNext') cyclePlayerColor(player);
        if (action === 'selectEmerald') player.color = 'emerald';
        if (action === 'selectAmber') player.color = 'amber';
        if (action === 'selectCobalt') player.color = 'cobalt';
      }
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(event.code)) {
        pointerPos = null;
      }
      pressedCodes.add(event.code);
    }

    function onKeyUp(event) {
      pressedCodes.delete(event.code);
    }

    function onPointerMove(event) {
      pointerPos = controller.clientToLogical(event.clientX, event.clientY);
    }

    function onPointerDown(event) {
      pointerPos = controller.clientToLogical(event.clientX, event.clientY);
      player.periscopeExtended = !player.periscopeExtended;
    }

    function bindHoldButton(btn, code) {
      const start = (e) => {
        e.preventDefault();
        pointerPos = null;
        pressedCodes.add(code);
      };
      const end = () => pressedCodes.delete(code);
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', end);
      btn.addEventListener('pointerleave', end);
      btn.addEventListener('pointercancel', end);
    }

    bindHoldButton(rotateLeftBtn, 'TouchRotateLeft');
    bindHoldButton(rotateRightBtn, 'TouchRotateRight');
    periscopeBtn.addEventListener('click', () => {
      player.periscopeExtended = !player.periscopeExtended;
    });
    colorBtn.addEventListener('click', () => cyclePlayerColor(player));

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);

    function frameLoop(now) {
      if (!document.body.contains(canvas)) {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerdown', onPointerDown);
        controller.destroy();
        return;
      }

      const dt = Math.min(0.05, (now - lastMs) / 1000);
      lastMs = now;
      const timeSec = (now - startMs) / 1000;

      updatePlayer(player, dt, pressedCodes, pointerPos);
      updateSentries(sentries, player, dt, timeSec);

      const entered = checkCorridorEntry(player);
      if (entered && entered.id !== lastCorridorId) {
        lastCorridorId = entered.id;
        showToast(
          entered.safety === 'safe'
            ? `Safe path cleared: ${entered.label}!`
            : `Danger! ${entered.label} is hazardous!`,
        );
      } else if (!entered) {
        lastCorridorId = null;
      }

      drawStage(controller.ctx, player, sentries, timeSec);
      requestAnimationFrame(frameLoop);
    }

    requestAnimationFrame(frameLoop);
  });

  return shell;
}
