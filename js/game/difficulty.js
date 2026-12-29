/**
 * Phase 2: Difficulty Presets & Dynamic Scaling.
 */

export const DIFFICULTY_PRESETS = {
  easy: {
    id: 'easy',
    label: 'Recon (Easy)',
    playerHp: 5,
    sectorTimeSec: 120,
    predatorSpeed: 90,
    predatorVisionRange: 160,
    hazardDensity: 0.6,
    scoreMultiplier: 1.0,
  },
  normal: {
    id: 'normal',
    label: 'Operative (Normal)',
    playerHp: 3,
    sectorTimeSec: 90,
    predatorSpeed: 130,
    predatorVisionRange: 210,
    hazardDensity: 1.0,
    scoreMultiplier: 1.5,
  },
  hard: {
    id: 'hard',
    label: 'Chameleon (Hard)',
    playerHp: 2,
    sectorTimeSec: 75,
    predatorSpeed: 170,
    predatorVisionRange: 260,
    hazardDensity: 1.4,
    scoreMultiplier: 2.0,
  },
};

/**
 * Compute scaled difficulty parameters for a given sector/level index.
 * @param {'easy'|'normal'|'hard'} presetKey
 * @param {number} sectorIndex 1-based sector number
 */
export function getDifficultyForSector(presetKey = 'normal', sectorIndex = 1) {
  const base = DIFFICULTY_PRESETS[presetKey] || DIFFICULTY_PRESETS.normal;
  const level = Math.max(1, sectorIndex);
  const scale = 1 + (level - 1) * 0.08;

  return {
    ...base,
    sectorIndex: level,
    predatorSpeed: Math.round(base.predatorSpeed * scale),
    predatorVisionRange: Math.round(base.predatorVisionRange * Math.min(scale, 1.5)),
    hazardDensity: Number((base.hazardDensity * Math.min(scale, 1.6)).toFixed(2)),
  };
}
