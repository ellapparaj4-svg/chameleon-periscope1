/**
 * Phase 9: Patrolling Jungle Sentries AI.
 * Supports distinct patrol patterns (horizontal, vertical, circular)
 * and varied movement speeds, with camouflage-aware detection.
 */
import { checkCircleCollision, isPlayerDetected } from './collision.js';
import { SPECTRUM_PALETTE } from './player.js';

export function createSentries() {
  return [
    {
      id: 'sentry-alpha',
      pattern: 'horizontal',
      originX: 250,
      originY: 265,
      range: 150,
      speed: 95,
      x: 250,
      y: 265,
      radius: 16,
      angle: 0,
      visionRange: 145,
      zoneColor: 'emerald',
      alerted: false,
    },
    {
      id: 'sentry-beta',
      pattern: 'vertical',
      originX: 520,
      originY: 310,
      range: 95,
      speed: 135,
      x: 520,
      y: 310,
      radius: 16,
      angle: Math.PI / 2,
      visionRange: 165,
      zoneColor: 'amber',
      alerted: false,
    },
    {
      id: 'sentry-gamma',
      pattern: 'circular',
      originX: 745,
      originY: 280,
      range: 75,
      speed: 1.65, // radians/sec
      x: 820,
      y: 280,
      radius: 16,
      angle: 0,
      visionRange: 155,
      zoneColor: 'cobalt',
      alerted: false,
    },
  ];
}

export function updateSentries(sentries, player, dt, timeSec) {
  for (const sentry of sentries) {
    const prevX = sentry.x;
    const prevY = sentry.y;

    if (sentry.pattern === 'horizontal') {
      const phase = (timeSec * sentry.speed) / sentry.range;
      sentry.x = sentry.originX + Math.sin(phase) * sentry.range;
      sentry.y = sentry.originY;
    } else if (sentry.pattern === 'vertical') {
      const phase = (timeSec * sentry.speed) / sentry.range;
      sentry.x = sentry.originX;
      sentry.y = sentry.originY + Math.sin(phase) * sentry.range;
    } else if (sentry.pattern === 'circular') {
      const theta = timeSec * sentry.speed;
      sentry.x = sentry.originX + Math.cos(theta) * sentry.range;
      sentry.y = sentry.originY + Math.sin(theta) * sentry.range;
    }

    const dx = sentry.x - prevX;
    const dy = sentry.y - prevY;
    if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
      sentry.angle = Math.atan2(dy, dx);
    }

    sentry.alerted = isPlayerDetected(player, sentry);
  }
}

/**
 * Detect physical contact with any sentry and list alerted sentries.
 * @param {{ x: number, y: number, radius: number }} player
 * @param {Array} sentries
 */
export function evaluateSentryThreat(player, sentries) {
  let contactedSentry = null;
  let isDetected = false;

  for (const sentry of sentries) {
    if (sentry.alerted) isDetected = true;
    if (!contactedSentry && checkCircleCollision(player, sentry)) {
      contactedSentry = sentry;
    }
  }

  return { contactedSentry, isDetected };
}

export function renderSentries(ctx, sentries, timeSec) {
  ctx.save();

  for (const sentry of sentries) {
    const palette = SPECTRUM_PALETTE[sentry.zoneColor] || SPECTRUM_PALETTE.emerald;
    const effectiveRange = sentry.alerted ? sentry.visionRange : sentry.visionRange * 0.75;

    // Vision cone
    ctx.fillStyle = sentry.alerted
      ? 'rgba(239, 68, 68, 0.22)'
      : 'rgba(148, 163, 184, 0.12)';
    ctx.beginPath();
    ctx.moveTo(sentry.x, sentry.y);
    ctx.arc(sentry.x, sentry.y, effectiveRange, sentry.angle - 0.42, sentry.angle + 0.42);
    ctx.closePath();
    ctx.fill();

    // Sentry body
    ctx.save();
    ctx.translate(sentry.x, sentry.y);
    ctx.rotate(sentry.angle);

    ctx.fillStyle = sentry.alerted ? '#7f1d1d' : '#1e293b';
    ctx.strokeStyle = sentry.alerted ? '#ef4444' : palette.primary;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-12, -11);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing optical eye
    const eyePulse = 3.2 + Math.sin(timeSec * 6) * 0.6;
    ctx.fillStyle = sentry.alerted ? '#f87171' : palette.lens;
    ctx.beginPath();
    ctx.arc(5, 0, eyePulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}
