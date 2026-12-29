/**
 * Phase 11: Fragile Crystal Payload.
 * Animates a delicate crystal core gliding through the chromatic jungle
 * along a waypoint path, with integrity tracking and protective aura.
 */

const PAYLOAD_WAYPOINTS = [
  { x: 120, y: 410 },
  { x: 310, y: 340 },
  { x: 500, y: 395 },
  { x: 690, y: 330 },
  { x: 850, y: 390 },
];

export function createCrystalPayload() {
  return {
    x: PAYLOAD_WAYPOINTS[0].x,
    y: PAYLOAD_WAYPOINTS[0].y,
    radius: 16,
    speed: 48,
    waypointIndex: 1,
    direction: 1,
    integrity: 100,
    shielded: false,
  };
}

export function updateCrystalPayload(payload, dt, player) {
  const target = PAYLOAD_WAYPOINTS[payload.waypointIndex];
  const dx = target.x - payload.x;
  const dy = target.y - payload.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 4) {
    if (payload.waypointIndex === PAYLOAD_WAYPOINTS.length - 1) {
      payload.direction = -1;
    } else if (payload.waypointIndex === 0) {
      payload.direction = 1;
    }
    payload.waypointIndex += payload.direction;
  } else {
    payload.x += (dx / dist) * payload.speed * dt;
    payload.y += (dy / dist) * payload.speed * dt;
  }

  // Player proximity provides a protective escort aura
  const playerDist = Math.hypot(player.x - payload.x, player.y - payload.y);
  payload.shielded = playerDist <= 95;
}

export function renderCrystalPayload(ctx, payload, timeSec) {
  const bob = Math.sin(timeSec * 3.2) * 5;
  const px = payload.x;
  const py = payload.y + bob;

  ctx.save();

  // Subtle waypoint path guide
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  PAYLOAD_WAYPOINTS.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Protective escort ring when player is nearby
  if (payload.shielded) {
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 26 + Math.sin(timeSec * 5) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radial crystal glow
  const glow = ctx.createRadialGradient(px, py, 3, px, py, 36);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(px, py, 36, 0, Math.PI * 2);
  ctx.fill();

  // Fragile diamond crystal body
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(px, py - 18);
  ctx.lineTo(px + 13, py);
  ctx.lineTo(px, py + 18);
  ctx.lineTo(px - 13, py);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner facet highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(px, py - 18);
  ctx.lineTo(px + 4, py);
  ctx.lineTo(px - 13, py);
  ctx.closePath();
  ctx.fill();

  // Integrity label
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`PAYLOAD ${Math.round(payload.integrity)}%`, px, py - 24);

  ctx.restore();
}
