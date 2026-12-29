/**
 * Phase 5: Animated Player Chameleon Periscope.
 * Distinctive biomechanical periscope with smooth telescoping mast,
 * color-shifting camouflage aura, and directional scanner cone.
 */
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from './canvas.js';
import { clampToBounds } from './collision.js';
import { getMovementVector, getRotationInput } from './controls.js';

export const SPECTRUM_PALETTE = {
  emerald: { primary: '#10b981', glow: 'rgba(16, 185, 129, 0.38)', lens: '#6ee7b7' },
  amber: { primary: '#f59e0b', glow: 'rgba(245, 158, 11, 0.38)', lens: '#fde68a' },
  cobalt: { primary: '#0ea5e9', glow: 'rgba(14, 165, 233, 0.38)', lens: '#7dd3fc' },
};

export const SPECTRUM_ORDER = ['emerald', 'amber', 'cobalt'];

export function createPlayer() {
  return {
    x: LOGICAL_WIDTH / 2,
    y: LOGICAL_HEIGHT - 120,
    radius: 22,
    baseSpeed: 230,
    rotationSpeed: 3.2,
    color: 'emerald',
    periscopeExtended: false,
    extendProgress: 0,
    aimAngle: -Math.PI / 2,
    facing: 1,
  };
}

export function cyclePlayerColor(player) {
  const idx = SPECTRUM_ORDER.indexOf(player.color);
  player.color = SPECTRUM_ORDER[(idx + 1) % SPECTRUM_ORDER.length];
}

export function updatePlayer(player, dt, pressedCodes, pointerPos = null) {
  const move = getMovementVector(pressedCodes);
  const speedMultiplier = player.periscopeExtended ? 0.5 : 1.0;

  player.x += move.x * player.baseSpeed * speedMultiplier * dt;
  player.y += move.y * player.baseSpeed * speedMultiplier * dt;

  if (move.x !== 0) {
    player.facing = move.x > 0 ? 1 : -1;
  }

  const clamped = clampToBounds(player, {
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT - 45,
  });
  player.x = clamped.x;
  player.y = clamped.y;

  // Smoothly animate periscope extension
  const targetExtend = player.periscopeExtended ? 1 : 0;
  player.extendProgress += (targetExtend - player.extendProgress) * Math.min(1, dt * 10);

  // Rotate periscope via Arrow keys / A-D / Touch buttons, or aim toward mouse/pointer
  const rotInput = getRotationInput(pressedCodes);
  if (rotInput !== 0) {
    player.aimAngle += rotInput * player.rotationSpeed * dt;
  } else if (pointerPos) {
    player.aimAngle = Math.atan2(
      pointerPos.y - (player.y - 12 - (14 + player.extendProgress * 30)),
      pointerPos.x - player.x,
    );
  }
}

export function renderPlayer(ctx, player, timeSec) {
  const palette = SPECTRUM_PALETTE[player.color] || SPECTRUM_PALETTE.emerald;
  const bob = Math.sin(timeSec * 3.5) * 2.5;
  const px = player.x;
  const py = player.y + bob;
  const mastHeight = 14 + player.extendProgress * 30;

  ctx.save();

  // Camouflage aura
  const aura = ctx.createRadialGradient(px, py, 6, px, py, 44 + player.extendProgress * 14);
  aura.addColorStop(0, palette.glow);
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(px, py, 44 + player.extendProgress * 14, 0, Math.PI * 2);
  ctx.fill();

  // Scanner cone when periscope is extending/extended
  if (player.extendProgress > 0.05) {
    const lensY = py - 12 - mastHeight;
    const coneLen = 150 * player.extendProgress;
    const spread = 0.32;

    const coneGrad = ctx.createRadialGradient(px, lensY, 4, px, lensY, coneLen);
    coneGrad.addColorStop(0, palette.glow);
    coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(px, lensY);
    ctx.arc(px, lensY, coneLen, player.aimAngle - spread, player.aimAngle + spread);
    ctx.closePath();
    ctx.fill();
  }

  // Curled chameleon tail
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(px - player.facing * 18, py + 6, 8, 0, Math.PI * 1.45, player.facing < 0);
  ctx.stroke();

  // Telescoping periscope mast
  ctx.fillStyle = '#334155';
  ctx.fillRect(px - 4, py - 12 - mastHeight, 8, mastHeight + 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(px - 2, py - 12 - mastHeight, 2, mastHeight + 4);

  // Armored chameleon hull
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(px, py + 2, 22, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Glowing dorsal stripe
  ctx.fillStyle = palette.primary;
  ctx.beginPath();
  ctx.ellipse(px, py - 3, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Periscope optical turret head
  const headY = py - 12 - mastHeight;
  ctx.save();
  ctx.translate(px, headY);
  ctx.rotate(player.aimAngle);

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-8, -7, 20, 14, 5);
  ctx.fill();
  ctx.stroke();

  // Glowing optical lens
  ctx.fillStyle = palette.lens;
  ctx.shadowColor = palette.primary;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(9, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}
