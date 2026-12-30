/**
 * Phase 15: Level 1 — Easy Tutorial Level.
 * Includes basic periscope rotation, pigment shifting, simple safe corridors,
 * one basic sentry, and guided step-by-step instructions.
 */
import { isPlayerDetected } from './collision.js';
import { SPECTRUM_PALETTE } from './player.js';

const TUTORIAL_CORRIDORS = [
  {
    id: 'tut-emerald',
    x: 130,
    y: 130,
    width: 220,
    height: 74,
    requiredPigment: 'emerald',
    label: 'Emerald Safe Path',
  },
  {
    id: 'tut-cobalt',
    x: 610,
    y: 130,
    width: 220,
    height: 74,
    requiredPigment: 'cobalt',
    label: 'Cobalt Safe Path',
  },
];

export function createLevel1State(initialAimAngle = -Math.PI / 2) {
  return {
    step: 0,
    completed: false,
    initialAimAngle,
    sentry: {
      id: 'tutorial-sentry',
      originX: 480,
      originY: 270,
      range: 120,
      speed: 65,
      x: 480,
      y: 270,
      radius: 16,
      angle: 0,
      visionRange: 120,
      zoneColor: 'cobalt',
      alerted: false,
    },
  };
}

export function getLevel1Instruction(level1) {
  if (level1.completed) {
    return 'Level 1 Complete! Great job mastering periscope stealth.';
  }
  switch (level1.step) {
    case 0:
      return 'Step 1/4: Rotate your periscope (A/D, Arrows, Mouse, or Touch).';
    case 1:
      return 'Step 2/4: Shift pigment to Cobalt (Press 3, Q, or ◈ Color).';
    case 2:
      return 'Step 3/4: Extend Periscope (Space/E or ◎ Scope) to scout.';
    case 3:
    default:
      return 'Step 4/4: Enter the glowing Cobalt Safe Path!';
  }
}

export function updateLevel1(level1, player, timeSec) {
  // Update single basic horizontal sentry
  const s = level1.sentry;
  const prevX = s.x;
  s.x = s.originX + Math.sin((timeSec * s.speed) / s.range) * s.range;
  s.angle = s.x >= prevX ? 0 : Math.PI;
  s.alerted = isPlayerDetected(player, s);

  if (level1.completed) return;

  if (level1.step === 0 && Math.abs(player.aimAngle - level1.initialAimAngle) > 0.35) {
    level1.step = 1;
  } else if (level1.step === 1 && player.color === 'cobalt') {
    level1.step = 2;
  } else if (level1.step === 2 && player.periscopeExtended) {
    level1.step = 3;
  } else if (level1.step === 3 && player.color === 'cobalt') {
    const c = TUTORIAL_CORRIDORS[1];
    if (player.x >= c.x && player.x <= c.x + c.width && player.y >= c.y && player.y <= c.y + c.height) {
      level1.completed = true;
    }
  }
}

export function renderLevel1(ctx, level1, player, timeSec) {
  ctx.save();

  // Simple safe corridors
  for (const corridor of TUTORIAL_CORRIDORS) {
    const palette = SPECTRUM_PALETTE[corridor.requiredPigment];
    const isMatch = player.color === corridor.requiredPigment;

    if (isMatch) {
      ctx.fillStyle = palette.glow;
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(corridor.x, corridor.y, corridor.width, corridor.height, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`SAFE · ${corridor.label}`, corridor.x + corridor.width / 2, corridor.y - 8);
    } else {
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(corridor.x, corridor.y, corridor.width, corridor.height, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // One basic sentry
  const s = level1.sentry;
  const sPalette = SPECTRUM_PALETTE[s.zoneColor];
  ctx.fillStyle = s.alerted ? 'rgba(239, 68, 68, 0.22)' : 'rgba(148, 163, 184, 0.12)';
  ctx.beginPath();
  ctx.moveTo(s.x, s.y);
  ctx.arc(s.x, s.y, s.visionRange, s.angle - 0.38, s.angle + 0.38);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.angle);
  ctx.fillStyle = s.alerted ? '#7f1d1d' : '#1e293b';
  ctx.strokeStyle = s.alerted ? '#ef4444' : sPalette.primary;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(-11, -10);
  ctx.lineTo(-11, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Guided instruction banner
  const msg = getLevel1Instruction(level1);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = level1.completed ? '#10b981' : '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(16, 14, 460, 42, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = level1.completed ? '#6ee7b7' : '#f8fafc';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(msg, 30, 39);

  ctx.restore();
}
