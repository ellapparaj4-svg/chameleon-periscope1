/**
 * Phase 7: Pigment Shifting & Hidden Corridor Reveal.
 * Matching the corridor's pigment reveals the hidden path;
 * mismatched pigments show a locked/veiled state with visual feedback.
 */
import { SPECTRUM_PALETTE } from './player.js';

export const HIDDEN_CORRIDORS = [
  {
    id: 'corridor-emerald',
    x: 110,
    y: 115,
    width: 210,
    height: 76,
    requiredPigment: 'emerald',
    safety: 'safe',
    label: 'Emerald Canopy Passage',
  },
  {
    id: 'corridor-amber',
    x: 375,
    y: 195,
    width: 210,
    height: 76,
    requiredPigment: 'amber',
    safety: 'danger',
    label: 'Amber Crystal Tunnel',
  },
  {
    id: 'corridor-cobalt',
    x: 640,
    y: 115,
    width: 210,
    height: 76,
    requiredPigment: 'cobalt',
    safety: 'safe',
    label: 'Cobalt Mist Vault',
  },
];

export function checkCorridorEntry(player) {
  for (const corridor of HIDDEN_CORRIDORS) {
    if (player.color !== corridor.requiredPigment) continue;
    const inside =
      player.x >= corridor.x &&
      player.x <= corridor.x + corridor.width &&
      player.y >= corridor.y &&
      player.y <= corridor.y + corridor.height;
    if (inside) {
      return corridor;
    }
  }
  return null;
}

function isPlayerNearCorridor(player, corridor) {
  const cx = Math.max(corridor.x, Math.min(player.x, corridor.x + corridor.width));
  const cy = Math.max(corridor.y, Math.min(player.y, corridor.y + corridor.height));
  const dx = player.x - cx;
  const dy = player.y - cy;
  return dx * dx + dy * dy <= (player.radius + 36) * (player.radius + 36);
}

export function renderCorridors(ctx, player, timeSec) {
  ctx.save();

  for (const corridor of HIDDEN_CORRIDORS) {
    const palette = SPECTRUM_PALETTE[corridor.requiredPigment];
    const isMatch = player.color === corridor.requiredPigment;
    const isNear = isPlayerNearCorridor(player, corridor);

    if (isMatch) {
      // Correct pigment: reveal glowing open corridor
      const pulse = 0.75 + 0.25 * Math.sin(timeSec * 4);
      ctx.fillStyle = palette.glow;
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = palette.primary;
      ctx.shadowBlur = 14 * pulse;

      ctx.beginPath();
      ctx.roundRect(corridor.x, corridor.y, corridor.width, corridor.height, 12);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Animated directional chevrons inside revealed corridor
      ctx.strokeStyle = palette.lens;
      ctx.lineWidth = 2;
      const offset = (timeSec * 36) % 28;
      for (let i = 0; i < 3; i += 1) {
        const cx = corridor.x + 36 + i * 48 + offset * 0.4;
        const cy = corridor.y + corridor.height / 2;
        ctx.beginPath();
        ctx.moveTo(cx - 6, cy - 8);
        ctx.lineTo(cx + 4, cy);
        ctx.lineTo(cx - 6, cy + 8);
        ctx.stroke();
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const statusTag =
        corridor.safety === 'safe'
          ? 'SAFE PATH · ENTER'
          : player.periscopeExtended
            ? 'DANGER · AVOID'
            : 'REVEALED · SCAN WITH SCOPE';
      ctx.fillText(`${statusTag} · ${corridor.label}`, corridor.x + corridor.width / 2, corridor.y - 8);

      // Glowing safe-path beacon or danger warning indicator
      if (corridor.safety === 'safe') {
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(corridor.x + corridor.width - 22, corridor.y + corridor.height / 2, 8 + Math.sin(timeSec * 5) * 2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (player.periscopeExtended) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.beginPath();
        ctx.roundRect(corridor.x + 6, corridor.y + 6, corridor.width - 12, corridor.height - 12, 8);
        ctx.fill();
      }
    } else {
      // Incorrect pigment: veiled/locked corridor
      const showMismatch = isNear || player.periscopeExtended;
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = showMismatch ? 'rgba(248, 113, 113, 0.85)' : 'rgba(148, 163, 184, 0.28)';
      ctx.fillStyle = showMismatch ? 'rgba(239, 68, 68, 0.12)' : 'rgba(15, 23, 42, 0.25)';
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(corridor.x, corridor.y, corridor.width, corridor.height, 12);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      if (showMismatch) {
        ctx.fillStyle = '#fca5a5';
        ctx.font = '600 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          `LOCKED · Needs ${corridor.requiredPigment.toUpperCase()}`,
          corridor.x + corridor.width / 2,
          corridor.y + corridor.height / 2 + 4,
        );
      }
    }
  }

  ctx.restore();
}
