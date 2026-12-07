/**
 * Static 6 tech tracks metadata, era multipliers, and globally-exclusive Singularity slots.
 * Thresholds and multipliers read directly from SIM_BALANCE.singularity (sim-v3.9).
 * Note: passiveDeltasPerLevel is retained strictly as metadata; annual passive yield is disabled
 * in causal_graph.js so it never double-stacks with the 112 drafted cards.
 */

import { SIM_BALANCE } from './sim_design.js';

const SG = SIM_BALANCE.singularity;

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
 * Globally-exclusive Singularity slots (sim-v3.9): at most 1 active holder per slot globally.
 * - `agi_dominance` & `superhuman_legion` grant a fixed 4x PowerScore multiplier (never modifies GDP,
 *   never occupies the 2-wonder quota in `st.wonders`).
 * - `star_ark` is the 3rd global exclusive milestone slot (no PowerScore multiplier; awards +15 vs +6
 *   science axis score, +1.5 overall bonus, and `star_pioneer` epithet priority).
 */
export const SINGULARITY_POWER_MULT = 4;

export const SINGULARITY_WONDERS = {
  agi_dominance: {
    id: 'agi_dominance',
    track: 'agi',
    labelKey: 'wonder.agi_dominance',
    unlockEra: 2,
    minYear: SG.PLAYER_SINGULARITY_START_YEAR,
    requiredTechLevels: {
      ai: SG.PLAYER_SINGULARITY_PRIMARY_LVL,
      fusion: SG.PLAYER_SINGULARITY_SECONDARY_LVL,
    },
    minTech: SG.PLAYER_SINGULARITY_TECH_REQ,
    requiredSciencePicks: 4,
    requiredLane: 'compute',
    requiredLaneCount: SG.PLAYER_SINGULARITY_LANE_REQ,
    requiredLaneMinTech: SG.PLAYER_SINGULARITY_TECH_REQ + 6,
    breakthroughFlag: 'agi_ready',
    breakthroughMinTech: SG.PLAYER_SINGULARITY_TECH_REQ - 8,
    aiMinYear: SG.AI_SINGULARITY_START_YEAR,
    aiMinTech: SG.AI_SINGULARITY_TECH_REQ,
    aiProb: SG.AI_SINGULARITY_PROB,
    powerMultiplier: SINGULARITY_POWER_MULT,
    bonusRange: [SINGULARITY_POWER_MULT, SINGULARITY_POWER_MULT],
    globalMaxHolders: 1,
    appliesToPowerScoreOnly: true,
    affectsGdp: false,
    releaseOnFall: true,
    consumesWonderQuota: false,
    fallbackSpilloverMultiplier: 1.15,
  },
  superhuman_legion: {
    id: 'superhuman_legion',
    track: 'superhuman',
    labelKey: 'wonder.superhuman_legion',
    unlockEra: 2,
    minYear: SG.PLAYER_SINGULARITY_START_YEAR,
    requiredTechLevels: {
      biotech: SG.PLAYER_SINGULARITY_PRIMARY_LVL,
      robotics: SG.PLAYER_SINGULARITY_SECONDARY_LVL,
    },
    minTech: SG.PLAYER_SINGULARITY_TECH_REQ,
    requiredSciencePicks: 4,
    requiredLane: 'biotech',
    requiredLaneCount: SG.PLAYER_SINGULARITY_LANE_REQ,
    requiredLaneMinTech: SG.PLAYER_SINGULARITY_TECH_REQ + 4,
    breakthroughFlag: 'superhuman_ready',
    breakthroughMinTech: SG.PLAYER_SINGULARITY_TECH_REQ - 8,
    aiMinYear: SG.AI_SINGULARITY_START_YEAR,
    aiMinTech: SG.AI_SINGULARITY_TECH_REQ,
    aiProb: SG.AI_SINGULARITY_PROB,
    powerMultiplier: SINGULARITY_POWER_MULT,
    bonusRange: [SINGULARITY_POWER_MULT, SINGULARITY_POWER_MULT],
    globalMaxHolders: 1,
    appliesToPowerScoreOnly: true,
    affectsGdp: false,
    releaseOnFall: true,
    consumesWonderQuota: false,
    fallbackSpilloverMultiplier: 1.15,
  },
  star_ark: {
    id: 'star_ark',
    track: 'star_ark',
    labelKey: 'policy.secretProject.star_ark',
    unlockEra: 3,
    minYear: 2060,
    requiredTechLevels: {},
    minTech: 0,
    sourceCardId: 's_star_ark',
    aiMinYear: SG.AI_STAR_ARK_START_YEAR,
    aiMinTech: SG.AI_STAR_ARK_TECH_REQ,
    aiProb: SG.AI_STAR_ARK_PROB,
    powerMultiplier: 1,
    bonusRange: [1, 1],
    globalMaxHolders: 1,
    appliesToPowerScoreOnly: true,
    affectsGdp: false,
    releaseOnFall: false,
    consumesWonderQuota: true,
    isMilestoneSlot: true,
    firstBonusSciPts: 15,
    laterBonusSciPts: 6,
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
 * Check if a CountryState satisfies prerequisites to claim a Singularity slot.
 * For `agi_dominance` / `superhuman_legion`, checks `SIM_BALANCE.singularity` thresholds
 * (and respects optional `cardMods` science pick guard when supplied).
 * @param {string} wonderId
 * @param {object} st
 * @param {object} [cardMods]
 * @returns {boolean}
 */
export function meetsWonderRequirements(wonderId, st, cardMods = null) {
  const wonder = SINGULARITY_WONDERS[wonderId];
  if (!wonder || !st) return false;
  if (Number(st.year ?? 2000) < wonder.minYear) return false;

  if (wonder.id === 'star_ark') {
    const wonders = st.wonders;
    if (wonders instanceof Set) return wonders.has('star_ark');
    if (Array.isArray(wonders)) return wonders.includes('star_ark');
    return false;
  }

  const tech = Number(st.tech ?? 0);
  const flags = st.flags;
  const hasFlag = (f) => {
    if (!flags) return false;
    if (flags instanceof Set) return flags.has(f);
    if (Array.isArray(flags)) return flags.includes(f);
    return Boolean(flags[f]);
  };

  if (wonder.breakthroughFlag && hasFlag(wonder.breakthroughFlag) && tech >= wonder.breakthroughMinTech) {
    return true;
  }

  if (cardMods && typeof cardMods === 'object') {
    const sciPicks = Number(cardMods.axisPickCounts?.science ?? 0);
    if (sciPicks < (wonder.requiredSciencePicks ?? 4)) return false;
    if (
      wonder.requiredLane
      && Number(cardMods.laneCounts?.[wonder.requiredLane] ?? 0) >= wonder.requiredLaneCount
      && tech >= wonder.requiredLaneMinTech
    ) {
      return true;
    }
  }

  if (tech < wonder.minTech) return false;
  const levels = st.techLevels || {};
  for (const [track, reqLevel] of Object.entries(wonder.requiredTechLevels || {})) {
    if (Number(levels[track] ?? 0) < reqLevel) return false;
  }
  return true;
}
