/**
 * Phase 13: Camouflage Predator Eyes Hazard.
 * Fair, predictable 3-phase cycle:
 *   dormant (3.0s) -> warning telegraph (1.6s) -> active gaze (1.8s).
 */

const CYCLE_DURATIONS = {
  dormant: 3.0,
  warning: 1.6,
  active: 1.8,
};

export function createPredatorEyes() {
  return [
    {
      id: 'eyes-west',
      x: 220,
      y: 235,
      radius: 72,
      zoneColor: 'emerald',
      state: 'dormant',
      timer: 1.2, // staggered start for predictability
    },
    {
      id: 'eyes-east',
      x: 735,
      y: 235,
      radius: 72,
      zoneColor: 'cobalt',
      state: 'dormant',
      timer: 2.8,
    },
  ];
}

export function updatePredatorEyes(eyes, dt, player) {
  let caughtByEye = null;

  for (const eye of eyes) {
    eye.timer += dt;
    const limit = CYCLE_DURATIONS[eye.state];

    if (eye.timer >= limit) {
      eye.timer -= limit;
      if (eye.state === 'dormant') eye.state = 'warning';
      else if (eye.state === 'warning') eye.state = 'active';
      else eye.state = 'dormant';
    }

    if (eye.state === 'active') {
      const dist = Math.hypot(player.x - eye.x, player.y - eye.y);
      const isCamouflaged = player.color === eye.zoneColor;
      if (dist <= eye.radius && !isCamouflaged) {
        caughtByEye = eye;
      }
    }
  }

  return caughtByEye;
}

export function renderPredatorEyes(ctx, eyes, timeSec) {
  ctx.save();

  for (const eye of eyes) {
    const { x, y, radius, state, timer } = eye;

    if (state === 'warning') {
      const progress = timer / CYCLE_DURATIONS.warning;
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 12);

      // Fair telegraph danger zone
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.8 * pulse})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Shrinking countdown ring
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - progress));
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WARNING · PREDATOR GAZE', x, y - 34);
    } else if (state === 'active') {
      // Active crimson gaze field
      const grad = ctx.createRadialGradient(x, y, 6, x, y, radius);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.38)');
      grad.addColorStop(1, 'rgba(239, 68, 68, 0.05)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw the pair of predator eyes
    const eyeColor =
      state === 'active'
        ? '#ef4444'
        : state === 'warning'
          ? '#fbbf24'
          : 'rgba(148, 163, 184, 0.35)';
    const eyeHeight = state === 'dormant' ? 2 : 5;

    ctx.fillStyle = eyeColor;
    for (const offset of [-10, 10]) {
      ctx.beginPath();
      ctx.ellipse(x + offset, y, 6, eyeHeight, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
