/**
 * Phase 2: Game Rules & Objectives for Chameleon Periscope.
 */

export const GAME_RULES = {
  title: 'Chameleon Periscope',
  coreLoop:
    'Navigate the chameleon through shifting terrain, match background colors to stay camouflaged, extend the periscope to scout ahead, and reach the extraction beacon.',

  objectives: {
    primary: [
      'Reach the Extraction Beacon before the Oxygen/Stamina timer expires.',
      'Collect Prism Orbs along the path to boost your score multiplier.',
    ],
    secondary: [
      'Complete a sector without triggering any Predator Alerts.',
      'Maintain an active color-match streak for bonus points.',
    ],
  },

  mechanics: {
    camouflage: {
      description:
        'The chameleon can shift between 3 primary spectrums (Emerald, Amber, Cobalt). Matching the current zone color reduces predator detection radius by 65%.',
      colors: ['emerald', 'amber', 'cobalt'],
      mismatchPenalty: 'Predators detect you at full range and gain +25% chase speed.',
    },
    periscope: {
      description:
        'Extending the periscope reveals hidden hazards, patrol cones, and Prism Orbs beyond the immediate viewport, at the cost of slower movement speed.',
      moveSpeedMultiplier: 0.5,
      visionRangeMultiplier: 1.8,
    },
  },

  scoring: {
    prismOrb: 100,
    sectorClear: 500,
    stealthBonus: 250,
    streakMultiplierStep: 0.25,
    maxMultiplier: 3.0,
  },

  winConditions: [
    'Chameleon enters the Extraction Beacon radius with at least 1 HP remaining.',
  ],

  lossConditions: [
    'HP reaches 0 from predator contact or hazard collision.',
    'Sector timer reaches 00:00 before reaching the Extraction Beacon.',
  ],
};
