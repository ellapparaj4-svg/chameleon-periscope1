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

function drawStage(ctx, player, sentries, payload, beam, predatorEyes, timing, timeSec, threat) {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  renderJungleEnvironment(ctx, timeSec);
  renderCorridors(ctx, player, timeSec);
  renderPredatorEyes(ctx, predatorEyes, timeSec);
  renderBalanceBeam(ctx, beam);
  renderCrystalPayload(ctx, payload, timeSec);
  renderSentries(ctx, sentries, timeSec);
  renderPlayer(ctx, player, timeSec);
  renderTimingHUD(ctx, timing);

  if (threat.isDetected || threat.contactFlash > 0) {
    ctx.save();
    const alpha = threat.contactFlash > 0 ? 0.45 * threat.contactFlash : 0.22 + 0.1 * Math.sin(timeSec * 10);
    ctx.strokeStyle = `rgba(239, 68, 68, ${Math.min(1, alpha + 0.35)})`;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, LOGICAL_WIDTH - 8, LOGICAL_HEIGHT - 8);

    ctx.fillStyle = `rgba(239, 68, 68, ${alpha * 0.45})`;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.fillStyle = '#fecaca';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      threat.contactFlash > 0 ? 'SENTRY CONTACT! EVADE!' : 'DETECTED BY SENTRY · SHIFT PIGMENT!',
      LOGICAL_WIDTH / 2,
      28,
    );
    ctx.restore();
  }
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
    el('span', { className: 'badge' }, 'Phase 14 · Timing Challenges'),
    el('span', { className: 'footer-text' }, 'Complete Periscope Sync Prompts Before Countdown Ends'),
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
    const payload = createCrystalPayload();
    const beam = createBalanceBeam();
    const predatorEyes = createPredatorEyes();
    const timing = createTimingChallenge();
    const pressedCodes = new Set();
    let pointerPos = null;
    let lastCorridorId = null;
    let alertCooldown = 0;
    let contactCooldown = 0;
    let contactFlash = 0;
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
      updateBalanceBeam(beam, dt, pressedCodes, timeSec);
      updateCrystalPayload(payload, dt, player);
      updateSentries(sentries, player, dt, timeSec);
      const caughtByEye = updatePredatorEyes(predatorEyes, dt, player);
      const timingResult = updateTimingChallenge(timing, dt, player);
      if (timingResult === 'success') {
        showToast(`Timed sync complete! Streak: ${timing.streak}`);
      } else if (timingResult === 'missed') {
        showToast('Timed sync missed! Watch the countdown.');
      }

      alertCooldown = Math.max(0, alertCooldown - dt);
      contactCooldown = Math.max(0, contactCooldown - dt);
      contactFlash = Math.max(0, contactFlash - dt * 2.2);

      const { contactedSentry, isDetected } = evaluateSentryThreat(player, sentries);
      if ((contactedSentry || caughtByEye) && contactCooldown <= 0) {
        contactCooldown = 1.6;
        contactFlash = 1;
        showToast(
          contactedSentry
            ? `Sentry contact! ${contactedSentry.id} hit you!`
            : `Caught in predator gaze (${caughtByEye.id})!`,
        );
      } else if (isDetected && alertCooldown <= 0) {
        alertCooldown = 2.4;
        showToast('Detected by sentry! Shift pigment or move out of range.');
      }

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

      drawStage(controller.ctx, player, sentries, payload, beam, predatorEyes, timing, timeSec, {
        isDetected,
        contactFlash,
      });
      requestAnimationFrame(frameLoop);
    }

    requestAnimationFrame(frameLoop);
  });

  return shell;
}
