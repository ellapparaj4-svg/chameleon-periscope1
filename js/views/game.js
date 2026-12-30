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
import {
  createLevel2State,
  renderLevel2,
  updateLevel2,
} from '../game/level2.js';
import { createHudBar } from '../game/hud.js';
import { createGameOverlay } from '../game/overlay.js';
import { createAudioController } from '../game/audio.js';
import { SPECTRUM_PALETTE } from '../game/player.js';
import { navigate } from '../core/router.js';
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

function drawStage(ctx, player, activeLevel, level1, level2, timing, timeSec, pigmentRipple) {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  renderJungleEnvironment(ctx, timeSec);
  if (activeLevel === 1) {
    renderLevel1(ctx, level1, player, timeSec);
    renderTimingHUD(ctx, timing);
  } else {
    renderLevel2(ctx, level2, player, timeSec);
  }
  renderPlayer(ctx, player, timeSec);

  // Glowing pigment-shift ripple transition effect
  if (pigmentRipple > 0) {
    const palette = SPECTRUM_PALETTE[player.color] || SPECTRUM_PALETTE.emerald;
    const radius = (1 - pigmentRipple) * 110 + 24;
    ctx.save();
    ctx.strokeStyle = palette.primary;
    ctx.globalAlpha = pigmentRipple * 0.75;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(player.x, player.y, radius, 0, Math.PI * 2);
    ctx.stroke();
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

  const audio = createAudioController();
  const level1Btn = el('button', { type: 'button', className: 'btn btn-secondary' }, 'Level 1 (Tutorial)');
  const level2Btn = el('button', { type: 'button', className: 'btn btn-primary' }, 'Level 2 (Dual-Lane)');
  const muteBtn = el(
    'button',
    {
      type: 'button',
      className: 'btn btn-ghost',
      onClick: () => {
        const isMuted = audio.toggleMute();
        muteBtn.textContent = isMuted ? '🔇 Muted' : '🔊 Audio';
      },
    },
    audio.isMuted() ? '🔇 Muted' : '🔊 Audio',
  );

  const hud = el(
    'div',
    { className: 'stage-hud' },
    el('span', { className: 'badge' }, 'Phase 19 · Audio & FX'),
    el('div', { className: 'actions' }, level1Btn, level2Btn, muteBtn),
  );

  const hudBar = createHudBar();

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

  const shell = el('section', { className: 'container stage-shell' }, hud, hudBar.root, frame, touchControls);

  // Initialize after DOM attachment and start animation loop
  requestAnimationFrame(() => {
    const controller = setupResponsiveCanvas(canvas, aspectBox);
    let activeLevel = 2;
    let gameStatus = 'playing'; // 'playing' | 'won' | 'lost'
    let player = createPlayer();
    let level1 = createLevel1State(player.aimAngle);
    let level2 = createLevel2State();
    let timing = createTimingChallenge();
    const pressedCodes = new Set();
    let pointerPos = null;
    let level1ToastShown = false;
    let level2ToastShown = false;
    let score = 0;
    let lives = 3;
    let timeRemaining = 90;
    let hitCooldown = 0;
    let pigmentRipple = 0;
    let lastMs = performance.now();

    const overlay = createGameOverlay({
      onRestart: () => resetGame(activeLevel),
      onNextLevel: () => {
        activeLevel = 2;
        level2Btn.className = 'btn btn-primary';
        level1Btn.className = 'btn btn-secondary';
        resetGame(2);
      },
      onMainMenu: () => navigate('/'),
    });
    frame.append(overlay.root);

    function resetGame(targetLevel) {
      activeLevel = targetLevel;
      gameStatus = 'playing';
      pressedCodes.clear();
      pointerPos = null;
      player = createPlayer();
      level1 = createLevel1State(player.aimAngle);
      level2 = createLevel2State();
      timing = createTimingChallenge();
      level1ToastShown = false;
      level2ToastShown = false;
      score = 0;
      lives = 3;
      timeRemaining = 90;
      hitCooldown = 0;
      pigmentRipple = 0;
      overlay.hide();
    }
    const startMs = lastMs;

    function onKeyDown(event) {
      audio.startMusic();
      const action = resolveKeyAction(event.code);
      if (!action) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.code)) {
        event.preventDefault();
      }
      if (!pressedCodes.has(event.code)) {
        if (action === 'togglePeriscope') {
          player.periscopeExtended = !player.periscopeExtended;
          audio.playSfx('scope');
        }
        if (action === 'cycleColorNext') {
          cyclePlayerColor(player);
          pigmentRipple = 1;
          audio.playSfx('pigment');
        }
        if (action === 'selectEmerald') {
          player.color = 'emerald';
          pigmentRipple = 1;
          audio.playSfx('pigment');
        }
        if (action === 'selectAmber') {
          player.color = 'amber';
          pigmentRipple = 1;
          audio.playSfx('pigment');
        }
        if (action === 'selectCobalt') {
          player.color = 'cobalt';
          pigmentRipple = 1;
          audio.playSfx('pigment');
        }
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
      audio.startMusic();
      pointerPos = controller.clientToLogical(event.clientX, event.clientY);
      player.periscopeExtended = !player.periscopeExtended;
      audio.playSfx('scope');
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
      audio.startMusic();
      player.periscopeExtended = !player.periscopeExtended;
      audio.playSfx('scope');
    });
    colorBtn.addEventListener('click', () => {
      audio.startMusic();
      cyclePlayerColor(player);
      pigmentRipple = 1;
      audio.playSfx('pigment');
    });

    level1Btn.addEventListener('click', () => {
      level1Btn.className = 'btn btn-primary';
      level2Btn.className = 'btn btn-secondary';
      resetGame(1);
      showToast('Switched to Level 1 (Tutorial).');
    });

    level2Btn.addEventListener('click', () => {
      level2Btn.className = 'btn btn-primary';
      level1Btn.className = 'btn btn-secondary';
      resetGame(2);
      showToast('Switched to Level 2 (Dual-Lane).');
    });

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
        audio.destroy();
        controller.destroy();
        return;
      }

      const dt = Math.min(0.05, (now - lastMs) / 1000);
      lastMs = now;
      const timeSec = (now - startMs) / 1000;
      pigmentRipple = Math.max(0, pigmentRipple - dt * 2.5);

      if (gameStatus === 'playing') {
        timeRemaining = Math.max(0, timeRemaining - dt);
        hitCooldown = Math.max(0, hitCooldown - dt);

        updatePlayer(player, dt, pressedCodes, pointerPos);
        if (activeLevel === 1) {
          updateLevel1(level1, player, timeSec);
          const timingResult = updateTimingChallenge(timing, dt, player);
          if (timingResult === 'success') {
            score += 100;
            showToast(`Timed sync complete! Streak: ${timing.streak}`);
          } else if (timingResult === 'missed') {
            showToast('Timed sync missed! Watch the countdown.');
          }

          if (level1.completed && !level1ToastShown) {
            level1ToastShown = true;
            score += 500;
            gameStatus = 'won';
            overlay.showWin({ level: 1, score, hasNextLevel: true });
          }
        } else {
          const res = updateLevel2(level2, player, dt, pressedCodes, timeSec);
          if (res.timingResult === 'success') {
            score += 150;
            showToast(`Fast sync! Streak: ${level2.timing.streak}`);
          }
          if ((res.contactedSentry || res.caughtByEye) && hitCooldown <= 0) {
            hitCooldown = 1.8;
            lives = Math.max(0, lives - 1);
            showToast(`Hazard hit! Lives remaining: ${lives}`);
          }
          if (level2.completed && !level2ToastShown) {
            level2ToastShown = true;
            score += 750;
            gameStatus = 'won';
            overlay.showWin({ level: 2, score, hasNextLevel: false });
          }
        }

        const stability = activeLevel === 1 ? 100 : level2.beam.stability;
        const progress =
          activeLevel === 1
            ? level1.completed
              ? 100
              : (level1.step / 4) * 100
            : (level2.clearedCorridors.size / 2) * 100;

        if (gameStatus === 'playing') {
          if (lives <= 0) {
            gameStatus = 'lost';
            overlay.showLose({ level: activeLevel, score, reason: 'Out of Lives' });
          } else if (timeRemaining <= 0) {
            gameStatus = 'lost';
            overlay.showLose({ level: activeLevel, score, reason: 'Time Expired' });
          } else if (stability <= 0) {
            gameStatus = 'lost';
            overlay.showLose({ level: activeLevel, score, reason: 'Crystal Shattered' });
          }
        }

        hudBar.update({
          level: activeLevel,
          score,
          lives,
          timeRemaining,
          stability,
          progress,
        });
      }

      drawStage(controller.ctx, player, activeLevel, level1, level2, timing, timeSec, pigmentRipple);
      requestAnimationFrame(frameLoop);
    }

    requestAnimationFrame(frameLoop);
  });

  return shell;
}
