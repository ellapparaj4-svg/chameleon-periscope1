/**
 * Phase 12: Tilting Beam Balancing Mechanic.
 * The player tilts the beam to keep the fragile crystal near the center,
 * with a visual balance indicator showing stability and offset.
 */
import { getRotationInput } from './controls.js';

export function createBalanceBeam() {
  return {
    x: 480,
    y: 432,
    halfLength: 130,
    angle: 0,
    maxAngle: 0.36, // ~20.6 degrees
    tiltSpeed: 1.4,
    crystalOffset: 0.08, // -1 (left) to +1 (right)
    crystalVelocity: 0,
    stability: 100,
  };
}

export function updateBalanceBeam(beam, dt, pressedCodes, timeSec) {
  const tiltInput = getRotationInput(pressedCodes);

  if (tiltInput !== 0) {
    beam.angle += tiltInput * beam.tiltSpeed * dt;
  } else {
    // Gentle self-centering + subtle jungle tremor
    const tremor = Math.sin(timeSec * 1.9) * 0.04;
    beam.angle += (tremor - beam.angle * 0.6) * dt;
  }

  beam.angle = Math.max(-beam.maxAngle, Math.min(beam.maxAngle, beam.angle));

  // Gravity slides the crystal along the tilted beam
  const gravityAccel = Math.sin(beam.angle) * 2.8;
  beam.crystalVelocity = (beam.crystalVelocity + gravityAccel * dt) * 0.96;
  beam.crystalOffset += beam.crystalVelocity * dt;

  if (beam.crystalOffset < -1) {
    beam.crystalOffset = -1;
    beam.crystalVelocity = 0;
  } else if (beam.crystalOffset > 1) {
    beam.crystalOffset = 1;
    beam.crystalVelocity = 0;
  }

  const absOffset = Math.abs(beam.crystalOffset);
  if (absOffset <= 0.32) {
    beam.stability = Math.min(100, beam.stability + 14 * dt);
  } else if (absOffset >= 0.65) {
    beam.stability = Math.max(0, beam.stability - 22 * dt);
  }
}

export function renderBalanceBeam(ctx, beam) {
  ctx.save();

  // Fulcrum pedestal
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(beam.x, beam.y);
  ctx.lineTo(beam.x - 16, beam.y + 28);
  ctx.lineTo(beam.x + 16, beam.y + 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tilting beam
  ctx.save();
  ctx.translate(beam.x, beam.y);
  ctx.rotate(beam.angle);

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-beam.halfLength, -6, beam.halfLength * 2, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Center safe-zone highlight on beam
  const safeHalf = beam.halfLength * 0.32;
  ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
  ctx.fillRect(-safeHalf, -5, safeHalf * 2, 10);

  // Crystal riding on the beam
  const cx = beam.crystalOffset * (beam.halfLength - 14);
  const cy = -16;
  const isCentered = Math.abs(beam.crystalOffset) <= 0.32;

  ctx.fillStyle = isCentered ? '#34d399' : Math.abs(beam.crystalOffset) >= 0.65 ? '#f87171' : '#fbbf24';
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 11);
  ctx.lineTo(cx + 8, cy);
  ctx.lineTo(cx, cy + 11);
  ctx.lineTo(cx - 8, cy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Visual Balance Indicator Bar
  const barW = 160;
  const barH = 10;
  const barX = beam.x - barW / 2;
  const barY = beam.y + 38;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 5);
  ctx.fill();
  ctx.stroke();

  // Green center zone on indicator
  ctx.fillStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.fillRect(beam.x - barW * 0.16, barY + 1, barW * 0.32, barH - 2);

  // Indicator needle
  const needleX = beam.x + beam.crystalOffset * (barW / 2 - 4);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(needleX, barY + barH / 2, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`BEAM BALANCE · ${Math.round(beam.stability)}%`, beam.x, barY + 24);

  ctx.restore();
}
