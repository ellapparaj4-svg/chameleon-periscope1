/**
 * Phase 16: Level 2 — Challenging Dual-Lane Level.
 * Includes two target corridors, multiple sentries, faster timing requirements,
 * crystal balancing, predator eye hazards, and increased difficulty.
 */
import { createBalanceBeam, renderBalanceBeam, updateBalanceBeam } from './beam.js';
import { createPredatorEyes, renderPredatorEyes, updatePredatorEyes } from './predatorEyes.js';
import { SPECTRUM_PALETTE } from './player.js';
import { createSentries, evaluateSentryThreat, renderSentries, updateSentries } from './sentry.js';
import { createTimingChallenge, renderTimingHUD, updateTimingChallenge } from './timing.js';

const DUAL_LANE_CORRIDORS = [
  {
    id: 'lane-west',
    x: 95,
    y: 110,
    width: 220,
    height: 76,
    requiredPigment: 'emerald',
    label: 'West Lane · Emerald',
  },
  {
    id: 'lane-east',
    x: 645,
    y: 110,
    width: 220,
    height: 76,
    requiredPigment: 'cobalt',
    label: 'East Lane · Cobalt',
  },
];

export function createLevel2State() {
  const sentries = createSentries().map((s) => ({
    ...s,
    speed: s.speed * 1.35, // Increased difficulty
    visionRange: Math.round(s.visionRange * 1.15),
  }));

  const timing = createTimingChallenge();
  timing.duration = 4.5; // Faster timing requirement
  timing.timeLeft = 4.5;

  return {
    sentries,
    beam: createBalanceBeam(),
    predatorEyes: createPredatorEyes(),
    timing,
    clearedCorridors: new Set(),
    completed: false,
  };
}

export function updateLevel2(level2, player, dt, pressedCodes, timeSec) {
  updateBalanceBeam(level2.beam, dt, pressedCodes, timeSec);
  updateSentries(level2.sentries, player, dt, timeSec);
  const caughtByEye = updatePredatorEyes(level2.predatorEyes, dt, player);
  const timingResult = updateTimingChallenge(level2.timing, dt, player);
  const { contactedSentry, isDetected } = evaluateSentryThreat(player, level2.sentries);

  for (const corridor of DUAL_LANE_CORRIDORS) {
    if (
      player.color === corridor.requiredPigment &&
      player.x >= corridor.x &&
      player.x <= corridor.x + corridor.width &&
      player.y >= corridor.y &&
      player.y <= corridor.y + corridor.height
    ) {
      level2.clearedCorridors.add(corridor.id);
    }
  }

  if (level2.clearedCorridors.size === DUAL_LANE_CORRIDORS.length) {
    level2.completed = true;
  }

  return {
    caughtByEye,
    contactedSentry,
    isDetected,
    timingResult,
  };
}

export function renderLevel2(ctx, level2, player, timeSec) {
  ctx.save();

  for (const corridor of DUAL_LANE_CORRIDORS) {
    const palette = SPECTRUM_PALETTE[corridor.requiredPigment];
    const isMatch = player.color === corridor.requiredPigment;
    const isCleared = level2.clearedCorridors.has(corridor.id);

    if (isMatch || isCleared) {
      ctx.fillStyle = isCleared ? 'rgba(16, 185, 129, 0.25)' : palette.glow;
      ctx.strokeStyle = isCleared ? '#10b981' : palette.primary;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(corridor.x, corridor.y, corridor.width, corridor.height, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        isCleared ? `CLEARED · ${corridor.label}` : `TARGET · ${corridor.label}`,
        corridor.x + corridor.width / 2,
        corridor.y - 8,
      );
    } else {
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(corridor.x, corridor.y, corridor.width, corridor.height, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  ctx.restore();

  renderPredatorEyes(ctx, level2.predatorEyes, timeSec);
  renderBalanceBeam(ctx, level2.beam);
  renderSentries(ctx, level2.sentries, timeSec);
  renderTimingHUD(ctx, level2.timing);

  // Dual-lane objective banner
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = level2.completed ? '#10b981' : '#f59e0b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(16, 14, 340, 42, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = level2.completed ? '#6ee7b7' : '#fde68a';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    level2.completed
      ? 'Level 2 Complete! Both Dual Lanes Cleared!'
      : `Level 2: Clear Both Lanes (${level2.clearedCorridors.size}/2)`,
    28,
    39,
  );
  ctx.restore();
}
