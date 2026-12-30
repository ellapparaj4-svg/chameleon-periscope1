/**
 * Phase 4: 2D Chromatic Jungle Environment.
 * Renders layered canopy silhouettes, glowing vines, colorful plants,
 * faceted crystals, floating spores, and atmospheric lighting.
 */
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from './canvas.js';

const VINES = [
  { x: 95, length: 210, swayOffset: 0.2, color: '#2dd4bf' },
  { x: 185, length: 155, swayOffset: 1.4, color: '#38bdf8' },
  { x: 340, length: 185, swayOffset: 2.1, color: '#2dd4bf' },
  { x: 615, length: 170, swayOffset: 0.8, color: '#f59e0b' },
  { x: 760, length: 225, swayOffset: 1.9, color: '#2dd4bf' },
  { x: 875, length: 165, swayOffset: 2.7, color: '#38bdf8' },
];

const CRYSTALS = [
  { x: 130, y: 472, scale: 1.0, hue: '#14b8a6', glow: 'rgba(20, 184, 166, 0.35)' },
  { x: 465, y: 482, scale: 0.85, hue: '#38bdf8', glow: 'rgba(56, 189, 248, 0.35)' },
  { x: 815, y: 468, scale: 1.15, hue: '#f59e0b', glow: 'rgba(245, 158, 11, 0.32)' },
];

const PLANTS = [
  { x: 70, y: 492, size: 42, color: '#10b981', accent: '#34d399' },
  { x: 245, y: 495, size: 36, color: '#0ea5e9', accent: '#7dd3fc' },
  { x: 390, y: 498, size: 46, color: '#f59e0b', accent: '#fcd34d' },
  { x: 560, y: 494, size: 38, color: '#14b8a6', accent: '#5eead4' },
  { x: 700, y: 496, size: 44, color: '#ec4899', accent: '#f9a8d4' },
  { x: 900, y: 492, size: 40, color: '#10b981', accent: '#6ee7b7' },
];

const SPORES = Array.from({ length: 26 }, (_, i) => ({
  x: ((i * 137) % LOGICAL_WIDTH),
  y: ((i * 89) % (LOGICAL_HEIGHT - 80)) + 30,
  radius: 1.4 + (i % 3) * 0.8,
  speed: 8 + (i % 5) * 4,
  phase: i * 0.7,
  color: i % 3 === 0 ? '#5eead4' : i % 3 === 1 ? '#fde68a' : '#7dd3fc',
}));

function drawBackdrop(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
  sky.addColorStop(0, '#071324');
  sky.addColorStop(0.55, '#0b2239');
  sky.addColorStop(1, '#091f24');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Volumetric atmospheric light shafts
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    const startX = 160 + i * 270;
    const beam = ctx.createLinearGradient(startX, 0, startX + 120, LOGICAL_HEIGHT);
    beam.addColorStop(0, 'rgba(56, 189, 248, 0.10)');
    beam.addColorStop(0.6, 'rgba(20, 184, 166, 0.05)');
    beam.addColorStop(1, 'rgba(20, 184, 166, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(startX, 0);
    ctx.lineTo(startX + 95, 0);
    ctx.lineTo(startX + 230, LOGICAL_HEIGHT);
    ctx.lineTo(startX + 45, LOGICAL_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Distant misty canopy hills
  ctx.fillStyle = 'rgba(13, 45, 56, 0.72)';
  ctx.beginPath();
  ctx.moveTo(0, 390);
  ctx.quadraticCurveTo(220, 310, 460, 375);
  ctx.quadraticCurveTo(720, 430, LOGICAL_WIDTH, 345);
  ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT);
  ctx.lineTo(0, LOGICAL_HEIGHT);
  ctx.closePath();
  ctx.fill();
}

function drawGlowingVines(ctx, timeSec) {
  ctx.save();
  for (const vine of VINES) {
    const sway = Math.sin(timeSec * 1.4 + vine.swayOffset) * 14;
    const endX = vine.x + sway;
    const endY = vine.length;

    ctx.strokeStyle = 'rgba(20, 83, 45, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(vine.x, 0);
    ctx.quadraticCurveTo(vine.x + sway * 0.45, vine.length * 0.5, endX, endY);
    ctx.stroke();

    // Glowing bioluminescent nodes along the vine
    for (let t = 0.25; t <= 1; t += 0.25) {
      const nx = vine.x + sway * (t * t);
      const ny = vine.length * t;
      const pulse = 3 + Math.sin(timeSec * 3 + vine.swayOffset + t * 4) * 1.2;

      ctx.fillStyle = vine.color;
      ctx.shadowColor = vine.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(nx, ny, pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function drawCrystals(ctx, timeSec) {
  ctx.save();
  for (const crystal of CRYSTALS) {
    const { x, y, scale, hue, glow } = crystal;
    const pulse = 0.9 + Math.sin(timeSec * 2.2 + x) * 0.1;

    // Soft radial crystal aura
    const aura = ctx.createRadialGradient(x, y - 22 * scale, 4, x, y - 22 * scale, 64 * scale * pulse);
    aura.addColorStop(0, glow);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y - 22 * scale, 64 * scale * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Main crystal shard
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.moveTo(x, y - 54 * scale);
    ctx.lineTo(x + 16 * scale, y - 16 * scale);
    ctx.lineTo(x + 10 * scale, y);
    ctx.lineTo(x - 10 * scale, y);
    ctx.lineTo(x - 16 * scale, y - 16 * scale);
    ctx.closePath();
    ctx.fill();

    // Highlight facet
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(x, y - 54 * scale);
    ctx.lineTo(x + 4 * scale, y - 16 * scale);
    ctx.lineTo(x - 10 * scale, y);
    ctx.lineTo(x - 16 * scale, y - 16 * scale);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawColorfulPlants(ctx, timeSec) {
  ctx.save();
  for (const plant of PLANTS) {
    const sway = Math.sin(timeSec * 1.8 + plant.x * 0.02) * 4;
    const { x, y, size, color, accent } = plant;

    // Three chromatic fronds
    for (let i = -1; i <= 1; i += 1) {
      ctx.fillStyle = i === 0 ? accent : color;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + i * size * 0.65 + sway,
        y - size * 0.9,
        x + i * size * 0.9 + sway,
        y - size * (i === 0 ? 1.15 : 0.85),
      );
      ctx.quadraticCurveTo(x + i * size * 0.25, y - size * 0.35, x, y);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawJungleFloor(ctx) {
  const floor = ctx.createLinearGradient(0, 470, 0, LOGICAL_HEIGHT);
  floor.addColorStop(0, '#0f3d3e');
  floor.addColorStop(1, '#061a1d');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, LOGICAL_WIDTH, LOGICAL_HEIGHT - 470);

  ctx.strokeStyle = 'rgba(45, 212, 191, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(LOGICAL_WIDTH, 470);
  ctx.stroke();
}

function drawSporesAndAtmosphere(ctx, timeSec) {
  ctx.save();
  for (const spore of SPORES) {
    const y = ((spore.y - timeSec * spore.speed) % (LOGICAL_HEIGHT - 60) + (LOGICAL_HEIGHT - 60)) % (LOGICAL_HEIGHT - 60) + 20;
    const x = spore.x + Math.sin(timeSec * 1.5 + spore.phase) * 14;
    const alpha = 0.45 + 0.45 * Math.sin(timeSec * 2.5 + spore.phase);

    ctx.globalAlpha = alpha;
    ctx.fillStyle = spore.color;
    ctx.beginPath();
    ctx.arc(x, y, spore.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Soft atmospheric vignette
  const vignette = ctx.createRadialGradient(
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2,
    LOGICAL_WIDTH * 0.28,
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2,
    LOGICAL_WIDTH * 0.65,
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(2, 6, 23, 0.48)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
}

let cachedBackdrop = null;

function getBackdropCanvas() {
  if (cachedBackdrop) return cachedBackdrop;
  const offscreen = document.createElement('canvas');
  offscreen.width = LOGICAL_WIDTH;
  offscreen.height = LOGICAL_HEIGHT;
  const octx = offscreen.getContext('2d');
  if (octx) {
    drawBackdrop(octx);
    drawJungleFloor(octx);
  }
  cachedBackdrop = offscreen;
  return cachedBackdrop;
}

/**
 * Render the complete 2D chromatic jungle environment.
 * Static backdrop & floor are cached on an offscreen canvas for 60fps performance.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} timeSec Elapsed time in seconds
 */
export function renderJungleEnvironment(ctx, timeSec = 0) {
  ctx.drawImage(getBackdropCanvas(), 0, 0);
  drawGlowingVines(ctx, timeSec);
  drawCrystals(ctx, timeSec);
  drawColorfulPlants(ctx, timeSec);
  drawSporesAndAtmosphere(ctx, timeSec);
}
