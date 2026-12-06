/**
 * Static 6 tech tracks, era multipliers, and 2 globally-exclusive Singularity Wonders.
 */

export const ERA_TECH_CAPS = {
  1: { maxTechMultiplier: 1.3, maxTechStat: 100 },
  2: { maxTechMultiplier: 6.0, maxTechStat: 150 },
  3: { maxTechMultiplier: 6.0, maxTechStat: 200 },
};

export const TECH_TRACKS = {
  ai: {
    id: 'ai',
    labelKey: 'tech.track.ai',
    unlockEra: 2,
    minYear: 2026,
    maxLevel: 5,
    minTechByLevel: [35, 50, 68, 86, 105],
    treasuryCostByLevel: [8, 12, 16, 22, 28],
    passiveDeltasPerLevel: { tech: 0.35, economy: 0.25, treasury: 0.25 },
  },
  robotics: {
    id: 'robotics',
    labelKey: 'tech.track.robotics',
    unlockEra: 2,
    minYear: 2034,
    maxLevel: 5,
    minTechByLevel: [35, 50, 68, 86, 105],
    treasuryCostByLevel: [8, 12, 16, 22, 28],
    passiveDeltasPerLevel: { economy: 0.35, military: 0.15, treasury: 0.25 },
  },
  biotech: {
    id: 'biotech',
    labelKey: 'tech.track.biotech',
    unlockEra: 2,
    minYear: 2026,
    maxLevel: 5,
    minTechByLevel: [35, 50, 68, 86, 105],
    treasuryCostByLevel: [8, 12, 16, 22, 28],
    passiveDeltasPerLevel: { happiness: 0.25, ecology: 0.15 },
  },
  fusion: {
    id: 'fusion',
    labelKey: 'tech.track.fusion',
    unlockEra: 2,
    minYear: 2026,
    maxLevel: 5,
    minTechByLevel: [40, 58, 76, 94, 112],
    treasuryCostByLevel: [10, 14, 18, 24, 30],
    passiveDeltasPerLevel: { ecology: 0.4, economy: 0.3, treasury: 0.35 },
  },
  space: {
    id: 'space',
    labelKey: 'tech.track.space',
    unlockEra: 2,
    minYear: 2034,
    maxLevel: 5,
    minTechByLevel: [40, 58, 76, 94, 112],
    treasuryCostByLevel: [10, 14, 18, 24, 30],
    passiveDeltasPerLevel: { prestige: 0.4, tech: 0.25 },
  },
  interstellar: {
    id: 'interstellar',
    labelKey: 'tech.track.interstellar',
    unlockEra: 3,
    minYear: 2060,
    maxLevel: 5,
    minTechByLevel: [95, 115, 135, 155, 175],
    treasuryCostByLevel: [16, 22, 28, 36, 44],
    passiveDeltasPerLevel: { prestige: 0.6, tech: 0.5 },
  },
};

export const TECH_TRACK_IDS = Object.keys(TECH_TRACKS);

/**
 * Exclusive Singularity Wonders: at most 1 active holder per track globally.
 * SingularityBonus (3x-5x) multiplies PowerScore only and never modifies GDP.
 */
export const SINGULARITY_WONDERS = {
  agi_dominance: {
    id: 'agi_dominance',
    track: 'agi',
    labelKey: 'wonder.agi_dominance',
    unlockEra: 2,
    minYear: 2026,
    requiredTechLevels: { ai: 5, fusion: 3 },
    minTech: 110,
    bonusRange: [3, 5],
    globalMaxHolders: 1,
    appliesToPowerScoreOnly: true,
    affectsGdp: false,
    releaseOnFall: true,
    fallbackSpilloverMultiplier: 1.15,
  },
  superhuman_legion: {
    id: 'superhuman_legion',
    track: 'superhuman',
    labelKey: 'wonder.superhuman_legion',
    unlockEra: 2,
    minYear: 2026,
    requiredTechLevels: { biotech: 5, robotics: 3 },
    minTech: 110,
    bonusRange: [3, 5],
    globalMaxHolders: 1,
    appliesToPowerScoreOnly: true,
    affectsGdp: false,
    releaseOnFall: true,
    fallbackSpilloverMultiplier: 1.15,
  },
};

/**
 * Check if a tech track is unlocked in the given year.
 * @param {string} trackId
 * @param {number} year
 * @returns {boolean}
 */
export function isTechTrackUnlocked(trackId, year) {
  const track = TECH_TRACKS[trackId];
  if (!track) return false;
  return Number(year ?? 2000) >= track.minYear;
}

/**
 * Check if a CountryState satisfies prerequisites to claim a Singularity Wonder.
 * @param {string} wonderId
 * @param {object} st
 * @returns {boolean}
 */
export function meetsWonderRequirements(wonderId, st) {
  const wonder = SINGULARITY_WONDERS[wonderId];
  if (!wonder || !st) return false;
  if (Number(st.year ?? 2000) < wonder.minYear) return false;
  if (Number(st.tech ?? 0) < wonder.minTech) return false;
  const levels = st.techLevels || {};
  for (const [track, reqLevel] of Object.entries(wonder.requiredTechLevels)) {
    if (Number(levels[track] ?? 0) < reqLevel) return false;
  }
  return true;
}
