/**
 * Phase 14: Timing Mechanics & Visible Countdown Challenges.
 * Requires players to adjust the periscope (extend/retract or shift pigment)
 * before the visible countdown expires.
 */
import { LOGICAL_WIDTH } from './canvas.js';

const CHALLENGES = [
  {
    id: 'extend_scope',
    prompt: 'EXTEND PERISCOPE (Space / E)',
    check: (player) => player.periscopeExtended === true,
  },
  {
    id: 'shift_cobalt',
    prompt: 'SHIFT TO COBALT (3 / Q)',
    check: (player) => player.color === 'cobalt',
  },
  {
    id: 'retract_scope',
    prompt: 'RETRACT PERISCOPE (Space / E)',
    check: (player) => player.periscopeExtended === false,
  },
  {
    id: 'shift_emerald',
    prompt: 'SHIFT TO EMERALD (1 / Q)',
    check: (player) => player.color === 'emerald',
  },
];

export function createTimingChallenge() {
  return {
    index: 0,
    duration: 7.0,
    timeLeft: 7.0,
    streak: 0,
    completed: 0,
    lastResult: null, // 'success' | 'missed' | null
  };
}

export function updateTimingChallenge(challenge, dt, player) {
  challenge.lastResult = null;
  challenge.timeLeft -= dt;

  const current = CHALLENGES[challenge.index];
  if (current.check(player)) {
    challenge.streak += 1;
    challenge.completed += 1;
    challenge.lastResult = 'success';
    challenge.index = (challenge.index + 1) % CHALLENGES.length;
    challenge.timeLeft = challenge.duration;
    return challenge.lastResult;
  }

  if (challenge.timeLeft <= 0) {
    challenge.streak = 0;
    challenge.lastResult = 'missed';
    challenge.index = (challenge.index + 1) % CHALLENGES.length;
    challenge.timeLeft = challenge.duration;
    return challenge.lastResult;
  }

  return null;
}

export function renderTimingHUD(ctx, challenge) {
  const current = CHALLENGES[challenge.index];
  const ratio = Math.max(0, challenge.timeLeft / challenge.duration);
  const boxW = 248;
  const boxH = 54;
  const boxX = LOGICAL_WIDTH - boxW - 16;
  const boxY = 14;

  ctx.save();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.strokeStyle = ratio <= 0.3 ? '#ef4444' : '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 10);
  ctx.fill();
  ctx.stroke();

  // Prompt & countdown text
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(current.prompt, boxX + 12, boxY + 20);

  ctx.fillStyle = ratio <= 0.3 ? '#fca5a5' : '#7dd3fc';
  ctx.font = '700 12px ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`${challenge.timeLeft.toFixed(1)}s`, boxX + boxW - 12, boxY + 20);

  // Progress bar
  const barX = boxX + 12;
  const barY = boxY + 30;
  const barW = boxW - 24;
  const barH = 7;

  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 4);
  ctx.fill();

  ctx.fillStyle = ratio <= 0.3 ? '#ef4444' : '#14b8a6';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * ratio, barH, 4);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SYNC STREAK: ${challenge.streak}`, boxX + 12, boxY + 48);

  ctx.restore();
}
