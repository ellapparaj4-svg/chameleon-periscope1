/**
 * Phase 3: Single-Screen Responsive Canvas View.
 */
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, setupResponsiveCanvas } from '../game/canvas.js';
import { resolveKeyAction } from '../game/controls.js';
import { renderJungleEnvironment } from '../game/environment.js';
import {
  createBalanceBeam,
  renderBalanceBeam,
  updateBalanceBeam,
} from '../game/beam.js';
import {
  createCrystalPayload,
  renderCrystalPayload,
  updateCrystalPayload,
} from '../game/payload.js';
import {
  createPredatorEyes,
  renderPredatorEyes,
  updatePredatorEyes,
} from '../game/predatorEyes.js';
import {
  createTimingChallenge,
  renderTimingHUD,
  updateTimingChallenge,
} from '../game/timing.js';
import {
  createLevel1State,
  renderLevel1,
  updateLevel1,
} from '../game/level1.js';
import { checkCorridorEntry, renderCorridors } from '../game/pigment.js';
import {
  createSentries,
  evaluateSentryThreat,
  renderSentries,
  updateSentries,
} from '../game/sentry.js';
import { showToast } from '../components/toast.js';
import {
  createPlayer,
  cyclePlayerColor,
  renderPlayer,
  updatePlayer,
} from '../game/player.js';
import { el } from '../utils/dom.js';

function drawStage(ctx, player, level1, timing, timeSec) {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  renderJungleEnvironment(ctx, timeSec);
  renderLevel1(ctx, level1, player, timeSec);
  renderPlayer(ctx, player, timeSec);
  renderTimingHUD(ctx, timing);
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
    el('span', { className: 'badge' }, 'Phase 15 · Level 1 (Tutorial)'),
    el('span', { className: 'footer-text' }, 'Follow the Guided Instructions on Screen'),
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
    const level1 = createLevel1State(player.aimAngle);
    const timing = createTimingChallenge();
    const pressedCodes = new Set();
    let pointerPos = null;
    let level1ToastShown = false;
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
      updateLevel1(level1, player, timeSec);
      const timingResult = updateTimingChallenge(timing, dt, player);
      if (timingResult === 'success') {
        showToast(`Timed sync complete! Streak: ${timing.streak}`);
      } else if (timingResult === 'missed') {
        showToast('Timed sync missed! Watch the countdown.');
      }

      if (level1.completed && !level1ToastShown) {
        level1ToastShown = true;
        showToast('Level 1 Complete! Tutorial mastered.');
      }

      drawStage(controller.ctx, player, level1, timing, timeSec);
      requestAnimationFrame(frameLoop);
    }

    requestAnimationFrame(frameLoop);
  });

  return shell;
}
