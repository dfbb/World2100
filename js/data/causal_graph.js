/**
 * Declarative causal DAG edges and 6 attenuated cross-slot synergy rules
 * aligned with sim/engine.py:997-1048 (sim-v3.9).
 *
 * NOTE: TECH_TRACKS.passiveDeltasPerLevel annual yield is intentionally DISABLED
 * here so tech levels never double-stack with the 112 drafted cards.
 * Compiled statically at initialization without dynamic code evaluation.
 */

import { TECH_TRACKS, TECH_TRACK_IDS } from './techs.js';
import { REGIME_DEFS } from './factions.js';
import { SIM_BALANCE, SIM_POLICIES } from './sim_design.js';

const FISCAL = SIM_BALANCE.fiscal;

export const WORLD_VAULT_MIN_STREAK = 2;
export const WORLD_VAULT_MIN_PRESTIGE = 35;
export const WORLD_VAULT_MAX_DEBT = 60;
export const TAX_HAVEN_OECD_START_STREAK = FISCAL.TAX_HAVEN_OECD_START_STREAK;
export const TAX_HAVEN_OECD_DECAY_PER_YEAR = FISCAL.TAX_HAVEN_OECD_DECAY_PER_YEAR;
export const TAX_HAVEN_OECD_MAX_DECAY = FISCAL.TAX_HAVEN_OECD_MAX_DECAY;
export const SCANDAL_COOLDOWN_YEARS = FISCAL.SWISS_COOLDOWN_YEARS;
export const SCANDAL_SCALE_STEP = FISCAL.SCANDAL_SCALE_STEP;
export const SCANDAL_MAX_SCALE = FISCAL.SCANDAL_MAX_SCALE;

/** @deprecated Kept for Wave 4 UI import compatibility until policy_brief.js upgrades. */
export const ALLIED_RD_TECH_DISCOUNT = 0;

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
  'swissFund',
  'army',
  'navy',
  'intel',
];

function clamp(val, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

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
    swissFund: 0,
    army: 0,
    navy: 0,
    intel: 0,
  };
}

function normalizePolicyMap(sourceMap) {
  const out = {};
  for (const [choiceId, raw] of Object.entries(sourceMap || {})) {
    const entry = {};
    for (const [k, v] of Object.entries(raw || {})) {
      if (!Number.isFinite(v)) continue;
      const mapped = k === 'swiss' ? 'swissFund' : k;
      entry[mapped] = (entry[mapped] ?? 0) + v;
    }
    out[choiceId] = entry;
  }
  return out;
}

function addDeltas(target, source) {
  if (!source) return;
  for (const [rawKey, v] of Object.entries(source)) {
    const k = rawKey === 'swiss' ? 'swissFund' : rawKey;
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

/**
 * Declarative metric-to-metric causal edges aligned with sim/engine.py:997-1011.
 */
export const METRIC_CAUSAL_EDGES = [
  { id: 'econ_to_happy', from: 'economy', kind: 'linear', pivot: 50, slope: 0.04, to: 'happiness' },
  { id: 'econ_to_treasury', from: 'economy', kind: 'linear', pivot: 50, slope: 0.14, to: 'treasury' },
  { id: 'stab_to_econ', from: 'stability', kind: 'linear', pivot: 50, slope: 0.04, to: 'economy' },
  { id: 'tech_to_econ', from: 'tech', kind: 'linear_capped', pivot: 40, cap: 120, slope: 0.025, to: 'economy' },
  { id: 'prestige_to_econ', from: 'prestige', kind: 'linear', pivot: 50, slope: 0.02, to: 'economy' },
  { id: 'ecol_low_to_happy', from: 'ecology', kind: 'below', threshold: 35, slope: -0.08, to: 'happiness' },
  { id: 'ecol_high_to_happy', from: 'ecology', kind: 'above', threshold: 60, slope: 0.03, to: 'happiness' },
  { id: 'lib_low_to_stab', from: 'liberty', kind: 'below', threshold: 25, slope: -0.045, to: 'stability' },
  { id: 'happy_low_to_stab', from: 'happiness', kind: 'below', threshold: 30, slope: -0.065, to: 'stability' },
  { id: 'mil_upkeep', from: 'military', kind: 'above', threshold: 45, slope: -0.032, to: 'treasury' },
];

/**
 * Declarative annual policy slot effects driven directly from SIM_POLICIES.
 * (No `secretProject` slot in sim-v3.9.)
 */
export const POLICY_CAUSAL_EFFECTS = {
  budgetFocus: normalizePolicyMap(SIM_POLICIES.BUDGET_EFFECTS),
  diploStance: normalizePolicyMap(SIM_POLICIES.DIPLO_EFFECTS),
  regimeTrack: Object.fromEntries(
    Object.entries(REGIME_DEFS).map(([id, def]) => [id, { ...def.deltas }]),
  ),
};

/**
 * Compute attenuated `world_vault` (tax_haven + neutral) deltas with OECD diminishing returns
 * starting at streak 8 (0.18/yr up to 3.4, mitigated up to 70% by `mods.oecd_shield`).
 * Matches sim/engine.py:1023-1031.
 * @param {object} st
 * @param {object|null} [cardMods]
 * @returns {{ treasury: number, economy: number, prestige?: number }}
 */
export function computeWorldVaultDeltas(st, cardMods = null) {
  const streak = Math.max(0, getNumber(st, 'taxHavenStreak', 0));
  const oecdExcess = Math.max(0, streak - TAX_HAVEN_OECD_START_STREAK);
  const rawDecay = Math.min(TAX_HAVEN_OECD_MAX_DECAY, oecdExcess * TAX_HAVEN_OECD_DECAY_PER_YEAR);
  const shieldRaw = cardMods?.mods?.oecd_shield ?? cardMods?.oecd_shield ?? st?.oecdShield ?? 0;
  const shield = clamp(shieldRaw, 0, 0.70);
  const oecdDecay = rawDecay * (1 - shield);
  const treasury = Number(Math.max(0.4, 3.6 - oecdDecay).toFixed(4));
  const out = { treasury, economy: 0.7 };
  if (oecdExcess >= 6) {
    out.prestige = -0.45;
  }
  return out;
}

/**
 * 6 attenuated cross-slot synergy / anti-synergy rules matching sim/engine.py:1022-1048.
 * Every rule keeps `{ id, positive, when, deltas, factionDeltas }` shape for UI compatibility.
 */
export const SYNERGY_RULES = [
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
    deltas: { treasury: 3.6, economy: 0.7 },
    computeDeltas: computeWorldVaultDeltas,
    factionDeltas: { capitalists: 4, globalists: 2 },
  },
  {
    id: 'fiscal_black_hole',
    positive: false,
    when: (st) =>
      getPolicy(st, 'budgetFocus') === 'tax_haven'
      && getPolicy(st, 'regimeTrack') === 'commune',
    deltas: { treasury: -7.0, stability: -1.0 },
    factionDeltas: { capitalists: -4, workers: -3 },
  },
  {
    id: 'silicon_job_steal',
    positive: false,
    when: (st) => getTechLevel(st, 'robotics') >= 3 && !hasFlag(st, 'ubi'),
    deltas: { happiness: -1.8, stability: -1.4 },
    factionDeltas: { workers: -6, accel: 2, tradition: -2 },
  },
  {
    id: 'green_industrial_export',
    positive: true,
    when: (st) =>
      getPolicy(st, 'budgetFocus') === 'industry'
      && (getTechLevel(st, 'fusion') >= 1 || getTechLevel(st, 'robotics') >= 1)
      && getMetric(st, 'ecology', 50) >= 40,
    deltas: { treasury: 2.6, ecology: 0.65, economy: 0.6 },
    factionDeltas: { workers: 3, capitalists: 3, accel: 2 },
  },
  {
    id: 'allied_rd_pact',
    positive: true,
    when: (st) =>
      getPolicy(st, 'diploStance') === 'ally_bloc'
      && getPolicy(st, 'budgetFocus') === 'tech_gamble',
    deltas: { treasury: 2.2, tech: 0.5 },
    factionDeltas: { scholars: 4, globalists: 4 },
  },
  {
    id: 'cooperative_five_year',
    positive: true,
    when: (st) =>
      getPolicy(st, 'regimeTrack') === 'commune'
      && (getPolicy(st, 'budgetFocus') === 'industry' || getPolicy(st, 'budgetFocus') === 'welfare')
      && getMetric(st, 'stability', 50) >= 50,
    deltas: { treasury: 3.6, economy: 0.9, ecology: 0.35 },
    factionDeltas: { workers: 5, scholars: 2 },
  },
];

/**
 * Evaluate active attenuated policy synergies for `st` (with optional `cardMods` for OECD shield).
 * Returns the canonical shape consumed by `sim.js`, `policy_brief.js`, and `cabinet_advisor.js`.
 * @param {object} st
 * @param {object|null} [cardMods]
 * @returns {Array<{ id: string, positive: boolean, deltas: Record<string, number>, factionDeltas: Record<string, number> }>}
 */
export function evaluatePolicySynergies(st, cardMods = null) {
  if (!st || typeof st !== 'object') return [];
  const active = [];
  for (const rule of SYNERGY_RULES) {
    if (rule.when(st)) {
      const resolvedDeltas = typeof rule.computeDeltas === 'function'
        ? rule.computeDeltas(st, cardMods)
        : { ...rule.deltas };
      active.push({
        id: rule.id,
        positive: rule.positive,
        deltas: resolvedDeltas,
        factionDeltas: { ...rule.factionDeltas },
      });
    }
  }
  return active;
}

/**
 * @deprecated Manual tech track upgrades were replaced by 4-pillar card drafting in sim-v3.9.
 * Retained as a compatibility export returning 0 until Wave 4 UI updates `policy_brief.js`.
 * @param {object} st
 * @returns {number}
 */
export function getTechCostDiscount(st) {
  void st;
  return 0;
}

/**
 * @deprecated Manual tech track upgrades were replaced by 4-pillar card drafting in sim-v3.9.
 * Retained for Wave 4 UI import compatibility.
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
  return Number.isFinite(baseCost) && baseCost > 0 ? Math.max(1, Math.round(baseCost)) : 0;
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
 * Compile declarative causal edges, 3 policy slots, and 6 attenuated cross-slot synergies.
 * Note: `TECH_TRACKS.passiveDeltasPerLevel` annual yield is disabled to avoid double-stacking with cards.
 * @returns {{ evalStep(st: object): Record<string, number>, evalSynergies(st: object, cardMods?: object|null): Array<{ id: string, positive: boolean, deltas: Record<string, number>, factionDeltas: Record<string, number> }> }}
 */
export function compileCausalGraph() {
  const compiledMetricEdges = METRIC_CAUSAL_EDGES.map((edge) => compileEdgeFn(edge));
  const policySlots = Object.entries(POLICY_CAUSAL_EFFECTS);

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

    // TECH_TRACKS.passiveDeltasPerLevel intentionally disabled in sim-v3.9 (returns 0 annual yield).

    for (const k of DELTA_KEYS) {
      out[k] = Number(out[k].toFixed(4));
    }
    return out;
  };

  const evalSynergies = (st, cardMods = null) => evaluatePolicySynergies(st, cardMods);

  return { evalStep, evalSynergies };
}

const DEFAULT_GRAPH = compileCausalGraph();

/**
 * Compute annual base causal deltas (metric edges + 3 policy slots; zero tech passive yield).
 * @param {object} st
 * @returns {Record<string, number>}
 */
export function computeAnnualCausalDeltas(st) {
  return DEFAULT_GRAPH.evalStep(st);
}
