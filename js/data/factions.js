/**
 * Static 3 policy slots (budgetFocus, diploStance, regimeTrack), regime definitions,
 * and 4 opposing faction pairs. Annual deltas, treasury efficiency, and PC recovery
 * are driven directly from SIM_POLICIES (sim-v3.9 single source of truth).
 * Strictly logic-only: all display strings live under js/i18n/locales/*.
 */

import { SIM_BALANCE, SIM_POLICIES } from './sim_design.js';

export const SMALL_NATION_POP_THRESHOLD = SIM_BALANCE.vassal.SMALL_NATION_POP_THRESHOLD;
export const FACTION_ULTIMATUM_THRESHOLD = 20;
export const FACTION_ULTIMATUM_STREAK = 2;

function normalizePolicyDeltas(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!Number.isFinite(v)) continue;
    const mapped = k === 'swiss' ? 'swissFund' : k;
    out[mapped] = (out[mapped] ?? 0) + v;
  }
  return out;
}

function buildSlotOption(slot, id, rawDeltas) {
  return {
    id,
    labelKey: `policy.${slot}.${id}`,
    unlockEra: 1,
    minYear: 2000,
    deltas: normalizePolicyDeltas(rawDeltas),
  };
}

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
      balanced: buildSlotOption('budgetFocus', 'balanced', SIM_POLICIES.BUDGET_EFFECTS.balanced),
      industry: buildSlotOption('budgetFocus', 'industry', SIM_POLICIES.BUDGET_EFFECTS.industry),
      tech_gamble: buildSlotOption('budgetFocus', 'tech_gamble', SIM_POLICIES.BUDGET_EFFECTS.tech_gamble),
      welfare: buildSlotOption('budgetFocus', 'welfare', SIM_POLICIES.BUDGET_EFFECTS.welfare),
      military: buildSlotOption('budgetFocus', 'military', SIM_POLICIES.BUDGET_EFFECTS.military),
      tax_haven: buildSlotOption('budgetFocus', 'tax_haven', SIM_POLICIES.BUDGET_EFFECTS.tax_haven),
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
      neutral: buildSlotOption('diploStance', 'neutral', SIM_POLICIES.DIPLO_EFFECTS.neutral),
      ally_bloc: buildSlotOption('diploStance', 'ally_bloc', SIM_POLICIES.DIPLO_EFFECTS.ally_bloc),
      wolf_diplomacy: buildSlotOption('diploStance', 'wolf_diplomacy', SIM_POLICIES.DIPLO_EFFECTS.wolf_diplomacy),
      expansion: buildSlotOption('diploStance', 'expansion', SIM_POLICIES.DIPLO_EFFECTS.expansion),
      isolation: buildSlotOption('diploStance', 'isolation', SIM_POLICIES.DIPLO_EFFECTS.isolation),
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
      parliament: buildSlotOption('regimeTrack', 'parliament', SIM_POLICIES.REGIME_DELTAS.parliament),
      strongman: buildSlotOption('regimeTrack', 'strongman', SIM_POLICIES.REGIME_DELTAS.strongman),
      technocracy: buildSlotOption('regimeTrack', 'technocracy', SIM_POLICIES.REGIME_DELTAS.technocracy),
      oligarchy: buildSlotOption('regimeTrack', 'oligarchy', SIM_POLICIES.REGIME_DELTAS.oligarchy),
      commune: buildSlotOption('regimeTrack', 'commune', SIM_POLICIES.REGIME_DELTAS.commune),
      monarchy: buildSlotOption('regimeTrack', 'monarchy', SIM_POLICIES.REGIME_DELTAS.monarchy),
    },
  },
};

export const REGIME_DEFS = {
  parliament: {
    id: 'parliament',
    labelKey: 'policy.regimeTrack.parliament',
    pcRecovery: SIM_POLICIES.REGIME_PC_RECOVERY.parliament,
    treasuryEfficiency: SIM_POLICIES.REGIME_EFFICIENCY.parliament,
    transitionPainDeltas: { stability: -4.8, economy: -3.0, treasury: -3.6 },
    deltas: normalizePolicyDeltas(SIM_POLICIES.REGIME_DELTAS.parliament),
    factionAffinity: { globalists: 1.0, scholars: 0.8, workers: 0.4, hawks: -0.2 },
  },
  strongman: {
    id: 'strongman',
    labelKey: 'policy.regimeTrack.strongman',
    pcRecovery: SIM_POLICIES.REGIME_PC_RECOVERY.strongman,
    treasuryEfficiency: SIM_POLICIES.REGIME_EFFICIENCY.strongman,
    transitionPainDeltas: { stability: -4.8, economy: -3.0, treasury: -3.6 },
    deltas: normalizePolicyDeltas(SIM_POLICIES.REGIME_DELTAS.strongman),
    factionAffinity: { hawks: 1.2, nationalists: 1.0, globalists: -0.8, scholars: -0.7 },
  },
  technocracy: {
    id: 'technocracy',
    labelKey: 'policy.regimeTrack.technocracy',
    pcRecovery: SIM_POLICIES.REGIME_PC_RECOVERY.technocracy,
    treasuryEfficiency: SIM_POLICIES.REGIME_EFFICIENCY.technocracy,
    transitionPainDeltas: { stability: -4.8, economy: -3.0, treasury: -3.6 },
    deltas: normalizePolicyDeltas(SIM_POLICIES.REGIME_DELTAS.technocracy),
    factionAffinity: { accel: 1.4, scholars: 0.8, tradition: -1.0 },
  },
  oligarchy: {
    id: 'oligarchy',
    labelKey: 'policy.regimeTrack.oligarchy',
    pcRecovery: SIM_POLICIES.REGIME_PC_RECOVERY.oligarchy,
    treasuryEfficiency: SIM_POLICIES.REGIME_EFFICIENCY.oligarchy,
    transitionPainDeltas: { stability: -4.8, economy: -3.0, treasury: -3.6 },
    deltas: normalizePolicyDeltas(SIM_POLICIES.REGIME_DELTAS.oligarchy),
    factionAffinity: { capitalists: 1.6, workers: -1.3, globalists: 0.5 },
  },
  commune: {
    id: 'commune',
    labelKey: 'policy.regimeTrack.commune',
    pcRecovery: SIM_POLICIES.REGIME_PC_RECOVERY.commune,
    treasuryEfficiency: SIM_POLICIES.REGIME_EFFICIENCY.commune,
    transitionPainDeltas: { stability: -4.8, economy: -3.0, treasury: -3.6 },
    deltas: normalizePolicyDeltas(SIM_POLICIES.REGIME_DELTAS.commune),
    factionAffinity: { workers: 1.6, capitalists: -1.5, tradition: -0.4 },
  },
  monarchy: {
    id: 'monarchy',
    labelKey: 'policy.regimeTrack.monarchy',
    pcRecovery: SIM_POLICIES.REGIME_PC_RECOVERY.monarchy,
    treasuryEfficiency: SIM_POLICIES.REGIME_EFFICIENCY.monarchy,
    transitionPainDeltas: { stability: -4.8, economy: -3.0, treasury: -3.6 },
    deltas: normalizePolicyDeltas(SIM_POLICIES.REGIME_DELTAS.monarchy),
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
