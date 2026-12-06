/**
 * Static policy slots, regime definitions, and 4 opposing faction pairs.
 * Strictly logic-only: all display strings live under js/i18n/locales/*.
 */

export const SMALL_NATION_POP_THRESHOLD = 15_000_000;
export const FACTION_ULTIMATUM_THRESHOLD = 20;
export const FACTION_ULTIMATUM_STREAK = 2;

export const POLICY_SLOTS = {
  budgetFocus: {
    id: 'budgetFocus',
    labelKey: 'policy.slot.budgetFocus',
    pcCost: 1,
    smallNationPcDiscount: 0,
    cooldownYears: 0,
    transitionPainYears: 0,
    resetOnSwitch: false,
    unlockEra: 1,
    options: {
      balanced: { id: 'balanced', labelKey: 'policy.budgetFocus.balanced', unlockEra: 1, minYear: 2000 },
      industry: { id: 'industry', labelKey: 'policy.budgetFocus.industry', unlockEra: 1, minYear: 2000 },
      tech_gamble: { id: 'tech_gamble', labelKey: 'policy.budgetFocus.tech_gamble', unlockEra: 1, minYear: 2000 },
      welfare: { id: 'welfare', labelKey: 'policy.budgetFocus.welfare', unlockEra: 1, minYear: 2000 },
      military: { id: 'military', labelKey: 'policy.budgetFocus.military', unlockEra: 1, minYear: 2000 },
      tax_haven: { id: 'tax_haven', labelKey: 'policy.budgetFocus.tax_haven', unlockEra: 1, minYear: 2000 },
    },
  },
  diploStance: {
    id: 'diploStance',
    labelKey: 'policy.slot.diploStance',
    pcCost: 2,
    smallNationPcDiscount: 0,
    cooldownYears: 2,
    transitionPainYears: 0,
    resetOnSwitch: false,
    unlockEra: 1,
    options: {
      neutral: { id: 'neutral', labelKey: 'policy.diploStance.neutral', unlockEra: 1, minYear: 2000 },
      ally_bloc: { id: 'ally_bloc', labelKey: 'policy.diploStance.ally_bloc', unlockEra: 1, minYear: 2000 },
      wolf_diplomacy: { id: 'wolf_diplomacy', labelKey: 'policy.diploStance.wolf_diplomacy', unlockEra: 1, minYear: 2000 },
      expansion: { id: 'expansion', labelKey: 'policy.diploStance.expansion', unlockEra: 1, minYear: 2000 },
      isolation: { id: 'isolation', labelKey: 'policy.diploStance.isolation', unlockEra: 1, minYear: 2000 },
    },
  },
  regimeTrack: {
    id: 'regimeTrack',
    labelKey: 'policy.slot.regimeTrack',
    pcCost: 5,
    smallNationPcDiscount: 1,
    cooldownYears: 0,
    transitionPainYears: 3,
    resetOnSwitch: false,
    unlockEra: 1,
    options: {
      parliament: { id: 'parliament', labelKey: 'policy.regimeTrack.parliament', unlockEra: 1, minYear: 2000 },
      strongman: { id: 'strongman', labelKey: 'policy.regimeTrack.strongman', unlockEra: 1, minYear: 2000 },
      technocracy: { id: 'technocracy', labelKey: 'policy.regimeTrack.technocracy', unlockEra: 1, minYear: 2000 },
      oligarchy: { id: 'oligarchy', labelKey: 'policy.regimeTrack.oligarchy', unlockEra: 1, minYear: 2000 },
      commune: { id: 'commune', labelKey: 'policy.regimeTrack.commune', unlockEra: 1, minYear: 2000 },
      monarchy: { id: 'monarchy', labelKey: 'policy.regimeTrack.monarchy', unlockEra: 1, minYear: 2000 },
    },
  },
  secretProject: {
    id: 'secretProject',
    labelKey: 'policy.slot.secretProject',
    pcCost: 2,
    smallNationPcDiscount: 0,
    cooldownYears: 0,
    transitionPainYears: 0,
    resetOnSwitch: true,
    unlockEra: 1,
    options: {
      none: {
        id: 'none',
        labelKey: 'policy.secretProject.none',
        unlockEra: 1,
        minYear: 2000,
        durationYears: 0,
        requiredTech: {},
      },
      nuke: {
        id: 'nuke',
        labelKey: 'policy.secretProject.nuke',
        unlockEra: 1,
        minYear: 2020,
        durationYears: 4,
        requiredTech: {},
      },
      space_elevator: {
        id: 'space_elevator',
        labelKey: 'policy.secretProject.space_elevator',
        unlockEra: 2,
        minYear: 2034,
        durationYears: 6,
        requiredTech: { space: 2 },
      },
      immortality: {
        id: 'immortality',
        labelKey: 'policy.secretProject.immortality',
        unlockEra: 2,
        minYear: 2026,
        durationYears: 6,
        requiredTech: { biotech: 2 },
      },
      ai_overlord: {
        id: 'ai_overlord',
        labelKey: 'policy.secretProject.ai_overlord',
        unlockEra: 2,
        minYear: 2026,
        durationYears: 6,
        requiredTech: { ai: 3 },
      },
      star_ark: {
        id: 'star_ark',
        labelKey: 'policy.secretProject.star_ark',
        unlockEra: 3,
        minYear: 2060,
        durationYears: 8,
        requiredTech: { interstellar: 2 },
      },
    },
  },
};

export const REGIME_DEFS = {
  parliament: {
    id: 'parliament',
    labelKey: 'policy.regimeTrack.parliament',
    pcRecovery: 2,
    treasuryEfficiency: 1.0,
    transitionPainDeltas: { stability: -5, economy: -3, treasury: -4 },
    deltas: { liberty: 0.8, stability: 0.2, economy: 0.2 },
    factionAffinity: { globalists: 1.0, scholars: 0.8, workers: 0.4, hawks: -0.2 },
  },
  strongman: {
    id: 'strongman',
    labelKey: 'policy.regimeTrack.strongman',
    pcRecovery: 3,
    treasuryEfficiency: 0.96,
    transitionPainDeltas: { stability: -6, liberty: -5, treasury: -3 },
    deltas: { stability: 0.7, liberty: -1.0, military: 0.5 },
    factionAffinity: { hawks: 1.2, nationalists: 1.0, globalists: -0.8, scholars: -0.7 },
  },
  technocracy: {
    id: 'technocracy',
    labelKey: 'policy.regimeTrack.technocracy',
    pcRecovery: 2,
    treasuryEfficiency: 1.03,
    transitionPainDeltas: { stability: -4, happiness: -3, treasury: -4 },
    deltas: { tech: 1.0, economy: 0.5, liberty: -0.3 },
    factionAffinity: { accel: 1.4, scholars: 0.8, tradition: -1.0 },
  },
  oligarchy: {
    id: 'oligarchy',
    labelKey: 'policy.regimeTrack.oligarchy',
    pcRecovery: 2,
    treasuryEfficiency: 1.04,
    transitionPainDeltas: { stability: -5, happiness: -4, treasury: -2 },
    deltas: { economy: 0.8, happiness: -0.75, liberty: -0.4, treasury: 1 },
    factionAffinity: { capitalists: 1.6, workers: -1.3, globalists: 0.5 },
  },
  commune: {
    id: 'commune',
    labelKey: 'policy.regimeTrack.commune',
    pcRecovery: 2,
    treasuryEfficiency: 0.96,
    transitionPainDeltas: { stability: -6, economy: -5, treasury: -6 },
    deltas: { happiness: 0.9, ecology: 0.5, economy: -0.5, treasury: -1 },
    factionAffinity: { workers: 1.6, capitalists: -1.5, tradition: -0.4 },
  },
  monarchy: {
    id: 'monarchy',
    labelKey: 'policy.regimeTrack.monarchy',
    pcRecovery: 2,
    treasuryEfficiency: 1.0,
    transitionPainDeltas: { stability: -4, prestige: -2, treasury: -3 },
    deltas: { stability: 0.8, prestige: 0.5, liberty: -0.1 },
    factionAffinity: { tradition: 1.4, nationalists: 0.6, accel: -0.5 },
  },
};

export const FACTION_PAIRS = [
  {
    id: 'capitalists_workers',
    left: 'capitalists',
    right: 'workers',
    labelKey: 'faction.pair.capitalists_workers',
    leftDef: {
      id: 'capitalists',
      pairId: 'capitalists_workers',
      opposite: 'workers',
      labelKey: 'faction.capitalists',
      metricWeights: { economy: 0.38, stability: 0.16, liberty: 0.10, ecology: -0.08 },
      policyAffinities: {
        budgetFocus: { tax_haven: 1.5, industry: 0.8, welfare: -1.2 },
        regimeTrack: { oligarchy: 1.5, commune: -1.8 },
      },
    },
    rightDef: {
      id: 'workers',
      pairId: 'capitalists_workers',
      opposite: 'capitalists',
      labelKey: 'faction.workers',
      metricWeights: { happiness: 0.40, liberty: 0.14, stability: 0.16, economy: 0.10 },
      policyAffinities: {
        budgetFocus: { welfare: 1.5, tax_haven: -1.0, military: -0.5 },
        regimeTrack: { commune: 1.5, oligarchy: -1.4 },
      },
    },
  },
  {
    id: 'hawks_scholars',
    left: 'hawks',
    right: 'scholars',
    labelKey: 'faction.pair.hawks_scholars',
    leftDef: {
      id: 'hawks',
      pairId: 'hawks_scholars',
      opposite: 'scholars',
      labelKey: 'faction.hawks',
      metricWeights: { military: 0.42, stability: 0.14, prestige: 0.12, liberty: -0.06 },
      policyAffinities: {
        budgetFocus: { military: 1.6, welfare: -0.5 },
        diploStance: { wolf_diplomacy: 1.0, expansion: 1.4, neutral: -0.9 },
        regimeTrack: { strongman: 1.0 },
      },
    },
    rightDef: {
      id: 'scholars',
      pairId: 'hawks_scholars',
      opposite: 'hawks',
      labelKey: 'faction.scholars',
      metricWeights: { tech: 0.30, liberty: 0.25, prestige: 0.20, ecology: 0.12, military: -0.10 },
      policyAffinities: {
        budgetFocus: { tech_gamble: 1.2, military: -1.0 },
        diploStance: { neutral: 0.8, ally_bloc: 0.5, expansion: -1.5 },
        regimeTrack: { parliament: 0.7, technocracy: 0.7, strongman: -0.9 },
      },
    },
  },
  {
    id: 'tradition_accel',
    left: 'tradition',
    right: 'accel',
    labelKey: 'faction.pair.tradition_accel',
    leftDef: {
      id: 'tradition',
      pairId: 'tradition_accel',
      opposite: 'accel',
      labelKey: 'faction.tradition',
      metricWeights: { stability: 0.35, happiness: 0.15, ecology: 0.10, tech: -0.18 },
      policyAffinities: {
        diploStance: { isolation: 0.9 },
        regimeTrack: { monarchy: 1.4, technocracy: -1.0, commune: -0.6 },
        secretProject: { ai_overlord: -1.4, immortality: -0.9 },
      },
    },
    rightDef: {
      id: 'accel',
      pairId: 'tradition_accel',
      opposite: 'tradition',
      labelKey: 'faction.accel',
      metricWeights: { tech: 0.42, economy: 0.18, prestige: 0.10 },
      policyAffinities: {
        budgetFocus: { tech_gamble: 1.6 },
        diploStance: { isolation: -0.9 },
        regimeTrack: { technocracy: 1.5, monarchy: -0.6 },
        secretProject: { ai_overlord: 1.0, space_elevator: 1.2, star_ark: 1.4 },
      },
    },
  },
  {
    id: 'nationalists_globalists',
    left: 'nationalists',
    right: 'globalists',
    labelKey: 'faction.pair.nationalists_globalists',
    leftDef: {
      id: 'nationalists',
      pairId: 'nationalists_globalists',
      opposite: 'globalists',
      labelKey: 'faction.nationalists',
      metricWeights: { military: 0.24, stability: 0.24, prestige: 0.18 },
      policyAffinities: {
        budgetFocus: { military: 0.8, tax_haven: -0.8 },
        diploStance: { wolf_diplomacy: 1.2, expansion: 1.2, isolation: 0.8, ally_bloc: -1.0 },
        regimeTrack: { strongman: 0.8, monarchy: 0.6 },
      },
    },
    rightDef: {
      id: 'globalists',
      pairId: 'nationalists_globalists',
      opposite: 'nationalists',
      labelKey: 'faction.globalists',
      metricWeights: { prestige: 0.32, economy: 0.24, liberty: 0.20 },
      policyAffinities: {
        budgetFocus: { tax_haven: 0.9, balanced: 0.4 },
        diploStance: { ally_bloc: 1.2, neutral: 0.8, isolation: -1.6, wolf_diplomacy: -1.0 },
        regimeTrack: { parliament: 1.0, oligarchy: 0.5 },
      },
    },
  },
];

export const FACTIONS_BY_ID = Object.fromEntries(
  FACTION_PAIRS.flatMap((pair) => [
    [pair.left, pair.leftDef],
    [pair.right, pair.rightDef],
  ]),
);

export const FACTION_IDS = Object.keys(FACTIONS_BY_ID);
