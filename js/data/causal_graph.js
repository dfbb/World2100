/**
 * Declarative causal DAG edges and 16 cross-slot synergy/anti-synergy evaluators.
 * Compiled statically at initialization without dynamic code evaluation.
 */

import { TECH_TRACKS, TECH_TRACK_IDS } from './techs.js';
import { REGIME_DEFS } from './factions.js';

export const WORLD_VAULT_MIN_STREAK = 2;
export const WORLD_VAULT_MIN_PRESTIGE = 35;
export const WORLD_VAULT_MAX_DEBT = 60;
export const ALLIED_RD_TECH_DISCOUNT = 0.20;

const DELTA_KEYS = [
  'economy',
  'happiness',
  'liberty',
  'stability',
  'tech',
  'military',
  'prestige',
  'ecology',
  'treasury',
];

function createEmptyDeltas() {
  return {
    economy: 0,
    happiness: 0,
    liberty: 0,
    stability: 0,
    tech: 0,
    military: 0,
    prestige: 0,
    ecology: 0,
    treasury: 0,
  };
}

function addDeltas(target, source) {
  if (!source) return;
  for (const [k, v] of Object.entries(source)) {
    if (k in target && Number.isFinite(v)) {
      target[k] += v;
    }
  }
}

function getMetric(st, key, fallback = 50) {
  const val = st?.[key];
  return Number.isFinite(val) ? val : fallback;
}

function getPolicy(st, slot) {
  return st?.policies?.[slot] ?? null;
}

function getNumber(st, key, fallback = 0) {
  const val = st?.[key];
  return Number.isFinite(val) ? val : fallback;
}

function getTechLevel(st, track) {
  const val = st?.techLevels?.[track];
  return Number.isFinite(val) ? val : 0;
}

/**
 * Sum all 6 tech track levels on a CountryState.
 * @param {object} st
 * @returns {number}
 */
export function getTechTrackSum(st) {
  if (!st || typeof st !== 'object' || !st.techLevels) return 0;
  let total = 0;
  for (const trackId of TECH_TRACK_IDS) {
    const lvl = Number(st.techLevels[trackId] ?? 0);
    if (Number.isFinite(lvl) && lvl > 0) total += lvl;
  }
  return total;
}

function hasSetEntry(collection, item) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(item);
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function hasFlag(st, flag) {
  return hasSetEntry(st?.flags, flag);
}

function hasWonder(st, wonder) {
  return hasSetEntry(st?.wonders, wonder);
}

function hasProjectOrWonder(st, projectId) {
  return (
    getPolicy(st, 'secretProject') === projectId
    || hasWonder(st, projectId)
    || hasFlag(st, projectId)
  );
}

function hasNukeSecretEntry(st) {
  if (!Array.isArray(st?.secretLedger)) return false;
  return st.secretLedger.some(
    (entry) => entry && (entry.type === 'nuke' || entry.project === 'nuke' || entry.kind === 'nuke'),
  );
}

/**
 * Declarative metric-to-metric causal edges.
 * Each edge descriptor specifies source metric, response curve, slope, and target metric.
 */
export const METRIC_CAUSAL_EDGES = [
  { id: 'econ_to_happy', from: 'economy', kind: 'linear', pivot: 50, slope: 0.04, to: 'happiness' },
  { id: 'econ_to_treasury', from: 'economy', kind: 'linear', pivot: 50, slope: 0.15, to: 'treasury' },
  { id: 'stab_to_econ', from: 'stability', kind: 'linear', pivot: 50, slope: 0.04, to: 'economy' },
  { id: 'tech_to_econ', from: 'tech', kind: 'linear_capped', pivot: 40, cap: 120, slope: 0.03, to: 'economy' },
  { id: 'prestige_to_econ', from: 'prestige', kind: 'linear', pivot: 50, slope: 0.02, to: 'economy' },
  { id: 'ecol_low_to_happy', from: 'ecology', kind: 'below', threshold: 35, slope: -0.08, to: 'happiness' },
  { id: 'ecol_high_to_happy', from: 'ecology', kind: 'above', threshold: 60, slope: 0.03, to: 'happiness' },
  { id: 'lib_low_to_stab', from: 'liberty', kind: 'below', threshold: 25, slope: -0.12, to: 'stability' },
  { id: 'happy_low_to_stab', from: 'happiness', kind: 'below', threshold: 30, slope: -0.10, to: 'stability' },
  { id: 'mil_upkeep', from: 'military', kind: 'above', threshold: 40, slope: -0.05, to: 'treasury' },
];

/**
 * Declarative annual policy slot effects.
 */
export const POLICY_CAUSAL_EFFECTS = {
  budgetFocus: {
    balanced: { stability: 0.4, treasury: 1 },
    industry: { economy: 1.4, ecology: -1.1, treasury: 2 },
    tech_gamble: { tech: 1.8, economy: 0.4, treasury: -3 },
    welfare: { happiness: 1.5, stability: 0.5, treasury: -4 },
    military: { military: 1.8, prestige: 0.5, economy: 0.15, tech: 0.35, happiness: -0.25, treasury: -2.0 },
    tax_haven: { economy: 0.8, prestige: -0.5, stability: -0.2, treasury: 3 },
  },
  diploStance: {
    neutral: { stability: 0.5, prestige: 0.4, treasury: 1 },
    ally_bloc: { prestige: 0.7, military: 0.4, liberty: 0.2, treasury: -0.5 },
    wolf_diplomacy: { prestige: -0.6, military: 0.7, stability: 0.2 },
    expansion: { military: 1.0, prestige: -0.7, stability: -0.2, treasury: -1.0 },
    isolation: { stability: 0.4, prestige: -1.0, economy: -0.9, tech: -0.5 },
  },
  regimeTrack: Object.fromEntries(
    Object.entries(REGIME_DEFS).map(([id, def]) => [id, { ...def.deltas }]),
  ),
  secretProject: {
    none: {},
    nuke: { military: 0.6, prestige: -0.4, treasury: -3 },
    space_elevator: { tech: 0.6, prestige: 0.8, treasury: -4 },
    immortality: { tech: 0.5, happiness: -0.2, treasury: -4 },
    ai_overlord: { tech: 1.0, liberty: -0.7, treasury: -3 },
    star_ark: { tech: 1.2, prestige: 1.2, treasury: -6 },
  },
};

/**
 * 16 cross-slot synergy / anti-synergy rules (Spec 5.2 + multi-route tech financing wave).
 * Every rule is satisfiable simultaneously (no same-slot exclusions).
 */
export const SYNERGY_RULES = [
  {
    id: 'fiscal_black_hole',
    positive: false,
    when: (st) =>
      getPolicy(st, 'budgetFocus') === 'tax_haven'
      && (getPolicy(st, 'regimeTrack') === 'commune' || hasFlag(st, 'universal_welfare')),
    deltas: { treasury: -10, economy: -1.5, stability: -1.2 },
    factionDeltas: { capitalists: -4, workers: -3 },
  },
  {
    id: 'silicon_job_steal',
    positive: false,
    when: (st) => getTechLevel(st, 'robotics') >= 3 && !hasFlag(st, 'ubi'),
    deltas: { happiness: -2.2, stability: -1.8 },
    factionDeltas: { workers: -8, accel: 2, tradition: -3 },
  },
  {
    id: 'offshore_empty_city',
    positive: false,
    when: (st) =>
      getPolicy(st, 'diploStance') === 'isolation'
      && getPolicy(st, 'budgetFocus') === 'tax_haven',
    deltas: { treasury: -5, prestige: -2.0, economy: -2.0 },
    factionDeltas: { capitalists: -6, globalists: -5 },
  },
  {
    id: 'regime_schizophrenia',
    positive: false,
    when: (st) =>
      getPolicy(st, 'regimeTrack') === 'strongman'
      && getMetric(st, 'liberty', 50) > 75,
    deltas: { stability: -2.8, prestige: -0.8 },
    factionDeltas: { hawks: -4, scholars: -4, tradition: -3, accel: -2 },
  },
  {
    id: 'infinite_compute_dividend',
    positive: true,
    when: (st) =>
      getPolicy(st, 'budgetFocus') === 'tech_gamble'
      && getTechLevel(st, 'fusion') >= 2,
    deltas: { economy: 2.5, tech: 2.8, ecology: 0.6, treasury: 2.5 },
    factionDeltas: { accel: 6, capitalists: 4 },
  },
  {
    id: 'world_vault',
    positive: true,
    when: (st) =>
      getPolicy(st, 'budgetFocus') === 'tax_haven'
      && getPolicy(st, 'diploStance') === 'neutral'
      && getNumber(st, 'taxHavenStreak', 0) >= WORLD_VAULT_MIN_STREAK
      && getMetric(st, 'prestige', 50) >= WORLD_VAULT_MIN_PRESTIGE
      && getNumber(st, 'cumulativeDebt', 0) < WORLD_VAULT_MAX_DEBT
      && getNumber(st, 'debtHighStreak', 0) === 0,
    deltas: { treasury: 4, economy: 1.0, stability: 0.8 },
    factionDeltas: { capitalists: 6, globalists: 3 },
  },
  {
    id: 'guns_over_butter_crash',
    positive: false,
    when: (st) =>
      getPolicy(st, 'budgetFocus') === 'military'
      && getMetric(st, 'economy', 50) < 35,
    deltas: { treasury: -6, happiness: -2.0, stability: -2.2 },
    factionDeltas: { workers: -6, scholars: -5, hawks: -2 },
  },
  {
    id: 'cyber_need_distribution',
    positive: true,
    when: (st) =>
      getPolicy(st, 'regimeTrack') === 'commune'
      && hasProjectOrWonder(st, 'ai_overlord'),
    deltas: { happiness: 3.2, stability: 1.2, liberty: -1.8 },
    factionDeltas: { workers: 7, accel: 4, tradition: -4 },
  },
  {
    id: 'immortal_class_riot',
    positive: false,
    when: (st) =>
      getPolicy(st, 'regimeTrack') === 'oligarchy'
      && hasProjectOrWonder(st, 'immortality'),
    deltas: { happiness: -2.6, stability: -2.8, prestige: -1.0 },
    factionDeltas: { workers: -9, tradition: -4 },
  },
  {
    id: 'cyber_smog_bill',
    positive: false,
    when: (st) =>
      getPolicy(st, 'budgetFocus') === 'industry'
      && getMetric(st, 'ecology', 50) < 30,
    deltas: { happiness: -2.0, prestige: -1.8, treasury: -4 },
    factionDeltas: { scholars: -5, globalists: -4, workers: -3 },
  },
  {
    id: 'orbital_infra_boom',
    positive: true,
    when: (st) =>
      getPolicy(st, 'regimeTrack') === 'technocracy'
      && hasProjectOrWonder(st, 'space_elevator'),
    deltas: { prestige: 2.5, tech: 2.0, economy: 1.5 },
    factionDeltas: { accel: 6, scholars: 4 },
    projectSpeedBonus: 0.25,
  },
  {
    id: 'nuke_ledger_leak_sanctions',
    positive: false,
    when: (st) =>
      getPolicy(st, 'diploStance') === 'ally_bloc'
      && (getPolicy(st, 'secretProject') === 'nuke' || hasNukeSecretEntry(st)),
    deltas: { prestige: -3.5, economy: -1.8, treasury: -5, stability: -1.5 },
    factionDeltas: { globalists: -8, scholars: -5, nationalists: -3 },
  },
  {
    id: 'green_industrial_export',
    positive: true,
    when: (st) =>
      getPolicy(st, 'budgetFocus') === 'industry'
      && (getTechLevel(st, 'fusion') >= 1 || getTechLevel(st, 'robotics') >= 1)
      && getMetric(st, 'ecology', 50) >= 40,
    deltas: { treasury: 3.5, ecology: 0.85, economy: 0.8, prestige: 0.4 },
    factionDeltas: { workers: 3, capitalists: 4, accel: 2 },
  },
  {
    id: 'allied_rd_pact',
    positive: true,
    when: (st) =>
      getPolicy(st, 'diploStance') === 'ally_bloc'
      && getPolicy(st, 'budgetFocus') === 'tech_gamble',
    deltas: { treasury: 2.8, tech: 0.5, prestige: 0.5 },
    techCostDiscount: ALLIED_RD_TECH_DISCOUNT,
    factionDeltas: { scholars: 4, globalists: 4 },
  },
  {
    id: 'cooperative_five_year',
    positive: true,
    when: (st) =>
      getPolicy(st, 'regimeTrack') === 'commune'
      && (getPolicy(st, 'budgetFocus') === 'industry' || getPolicy(st, 'budgetFocus') === 'welfare')
      && getMetric(st, 'stability', 50) >= 50,
    deltas: { treasury: 4.5, economy: 1.1, tech: 0.5, ecology: 0.4 },
    factionDeltas: { workers: 5, scholars: 2 },
  },
  {
    id: 'research_bubble',
    positive: false,
    when: (st) => {
      if (getPolicy(st, 'budgetFocus') !== 'tech_gamble') return false;
      const year = getNumber(st, 'year', 2000);
      const tech = getMetric(st, 'tech', 50);
      const sum = getTechTrackSum(st);
      return (year >= 2032 && tech >= 75 && sum < 2) || (year >= 2042 && tech >= 105 && sum < 4);
    },
    deltas: { stability: -1.1, happiness: -1.2, economy: -1.2, treasury: -2.5 },
    factionDeltas: { workers: -3, capitalists: -3, scholars: -2 },
  },
];

/**
 * Return active fractional tech upgrade treasury cost discount (e.g. 0.20 under allied_rd_pact, else 0).
 * @param {object} st
 * @returns {number}
 */
export function getTechCostDiscount(st) {
  if (!st || typeof st !== 'object') return 0;
  let total = 0;
  for (const rule of SYNERGY_RULES) {
    if (Number.isFinite(rule.techCostDiscount) && rule.techCostDiscount > 0 && rule.when(st)) {
      total += rule.techCostDiscount;
    }
  }
  return Number(Math.max(0, Math.min(0.9, total)).toFixed(4));
}

/**
 * Compute canonical treasury cost for the next level of a tech track after active synergy discounts.
 * @param {object} st
 * @param {string} trackId
 * @returns {number}
 */
export function getTechUpgradeCost(st, trackId) {
  const track = TECH_TRACKS[trackId];
  if (!track) return 0;
  const lvl = getTechLevel(st, trackId);
  if (lvl < 0 || lvl >= track.maxLevel) return 0;
  const baseCost = Number(track.treasuryCostByLevel?.[lvl] ?? 0);
  if (!Number.isFinite(baseCost) || baseCost <= 0) return 0;
  const discount = getTechCostDiscount(st);
  return Math.max(1, Math.round(baseCost * (1 - discount)));
}

function compileEdgeFn(edge) {
  const { from, kind, pivot = 50, threshold = 50, cap = 200, slope, to } = edge;
  switch (kind) {
    case 'linear':
      return (st, out) => {
        out[to] += (getMetric(st, from, pivot) - pivot) * slope;
      };
    case 'linear_capped':
      return (st, out) => {
        const val = Math.min(getMetric(st, from, pivot), cap);
        out[to] += (val - pivot) * slope;
      };
    case 'below':
      return (st, out) => {
        const val = getMetric(st, from, threshold);
        if (val < threshold) out[to] += (threshold - val) * slope;
      };
    case 'above':
      return (st, out) => {
        const val = getMetric(st, from, threshold);
        if (val > threshold) out[to] += (val - threshold) * slope;
      };
    default:
      return () => {};
  }
}

/**
 * Compile declarative causal edges, policy slots, tech passives, and 16 cross-slot synergies.
 * @returns {{ evalStep(st: object): Record<string, number>, evalSynergies(st: object): Array<{ id: string, positive: boolean, deltas: Record<string, number>, factionDeltas: Record<string, number>, projectSpeedBonus?: number, techCostDiscount?: number }> }}
 */
export function compileCausalGraph() {
  const compiledMetricEdges = METRIC_CAUSAL_EDGES.map((edge) => compileEdgeFn(edge));
  const policySlots = Object.entries(POLICY_CAUSAL_EFFECTS);
  const techEntries = Object.entries(TECH_TRACKS);

  const evalStep = (st) => {
    const out = createEmptyDeltas();
    if (!st || typeof st !== 'object') return out;

    for (const applyEdge of compiledMetricEdges) {
      applyEdge(st, out);
    }

    for (const [slot, table] of policySlots) {
      const choice = getPolicy(st, slot);
      if (choice && table[choice]) {
        addDeltas(out, table[choice]);
      }
    }

    for (const [trackId, trackDef] of techEntries) {
      const lvl = getTechLevel(st, trackId);
      if (lvl > 0 && trackDef.passiveDeltasPerLevel) {
        for (const [k, perLvl] of Object.entries(trackDef.passiveDeltasPerLevel)) {
          if (k in out && Number.isFinite(perLvl)) {
            out[k] += lvl * perLvl;
          }
        }
      }
    }

    for (const k of DELTA_KEYS) {
      out[k] = Number(out[k].toFixed(4));
    }
    return out;
  };

  const evalSynergies = (st) => {
    if (!st || typeof st !== 'object') return [];
    const active = [];
    for (const rule of SYNERGY_RULES) {
      if (rule.when(st)) {
        const item = {
          id: rule.id,
          positive: rule.positive,
          deltas: { ...rule.deltas },
          factionDeltas: { ...rule.factionDeltas },
        };
        if (Number.isFinite(rule.projectSpeedBonus)) {
          item.projectSpeedBonus = rule.projectSpeedBonus;
        }
        if (Number.isFinite(rule.techCostDiscount)) {
          item.techCostDiscount = rule.techCostDiscount;
        }
        active.push(item);
      }
    }
    return active;
  };

  return { evalStep, evalSynergies };
}
