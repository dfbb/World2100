/**
 * Single-country annual simulation engine (sim-v3.9 chassis):
 * - Opening resources aligned with sim/engine.py:319 (16-52$ treasury, 0 debt, 4 PC, 5-22 swiss)
 * - army / navy / intel projection stats + 4-pillar 112-card draft state & mods
 * - High-end >82 positive delta 0.55x friction & y<=2028 early liberty-redline reform grace
 * - Normalized treasury/debt, Era 3 inflow/spend ledger, recoverable 3-year debt bankruptcy
 * - 6 attenuated policy synergies + InertiaQueue + 4 opposing faction pairs (FACTION_COUP_SCALE)
 * - 6-year stability <= 2 collapse (+ 40% nuclear retaliation for aggressive low-prestige nukers)
 * - ZERO annexation death; lossless deep serializeCountryState / restoreCountryState round-trip
 * Strictly logic-only: zero DOM dependencies and zero hardcoded prose.
 */

import { makeRng } from '../rng.js';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { METRIC_KEYS, clamp, round2 } from '../data/contracts.js';
import { histVal } from '../data/world_history.js';
import { SIM_BALANCE, SIM_BLOCS } from '../data/sim_design.js';
import {
  POLICY_SLOTS,
  REGIME_DEFS,
  FACTION_PAIRS,
  FACTIONS_BY_ID,
  FACTION_IDS,
  SMALL_NATION_POP_THRESHOLD,
  FACTION_ULTIMATUM_THRESHOLD,
  FACTION_ULTIMATUM_STREAK,
} from '../data/factions.js';
import { TECH_TRACK_IDS, SINGULARITY_POWER_MULT } from '../data/techs.js';
import {
  WORLD_VAULT_MIN_STREAK,
  compileCausalGraph,
  computeWorldVaultDeltas,
  getTechTrackSum,
} from '../data/causal_graph.js';
import {
  createEmptyDraftState,
  deriveCardMods,
  stepActiveProject,
} from './card_draft.js';
import {
  PORT_BORROW_NAVY_CAP,
  getBoundWorldGeo,
  getWorldGeo,
  initNavyArmyIntel,
  hasCoastalAccess,
  computeSphereGdp,
  computeVassalTributeAndOverext,
} from './geopolitics.js';
import {
  createVictoryAccumulator,
  cloneVictoryAccumulator,
  recordAnnualVictoryLedger,
  checkPlayerSingularityUnlock,
  evaluateVictory,
} from './victory.js';

export {
  METRIC_KEYS,
  WORLD_VAULT_MIN_STREAK,
  getTechTrackSum,
};

const FISCAL = SIM_BALANCE.fiscal;
const UPKEEP = SIM_BALANCE.upkeep;
const VASSAL_BAL = SIM_BALANCE.vassal;
const TIMELINE = SIM_BALANCE.timeline;

export const EVENT_DELTA_SCALE = 0.55;
export const FACTION_COUP_SCALE = 1.0;

export const HIGH_METRIC_FRICTION_THRESHOLD = 82;
export const HIGH_METRIC_FRICTION_MULT = 0.55;
export const EARLY_LIBERTY_GRACE_END_YEAR = 2028;
export const COLLAPSE_STABILITY_THRESHOLD = 2;
export const COLLAPSE_STABILITY_STREAK = 6;
export const COLLAPSE_NUKE_RETALIATION_PROB = 0.40;

const FRICTION_METRIC_KEYS = [
  'economy',
  'happiness',
  'liberty',
  'stability',
  'military',
  'prestige',
  'ecology',
];

export const ANNUAL_REVENUE_BASE = FISCAL.ANNUAL_REVENUE_BASE;
export const DEBT_BANKRUPTCY_RATIO = FISCAL.DEBT_BANKRUPTCY_RATIO;
export const DEBT_BANKRUPTCY_STREAK = FISCAL.DEBT_BANKRUPTCY_STREAK;
export const DEBT_INTEREST_RATE = FISCAL.DEBT_INTEREST_RATE;
export const LIBERTY_REDLINE = FISCAL.LIBERTY_REDLINE;
export const SWISS_COOLDOWN_YEARS = FISCAL.SWISS_COOLDOWN_YEARS;
export const SCANDAL_COOLDOWN_YEARS = FISCAL.SWISS_COOLDOWN_YEARS;
export const SCANDAL_LEAK_BASE_PENALTY = Object.freeze({
  prestige: FISCAL.SCANDAL_BASE_PENALTY.prestige,
  stability: FISCAL.SCANDAL_BASE_PENALTY.stability,
  happiness: FISCAL.SCANDAL_BASE_PENALTY.happiness,
});
export const SCANDAL_LEAK_SCALE_STEP = FISCAL.SCANDAL_SCALE_STEP;
export const SCANDAL_LEAK_MAX_SCALE = FISCAL.SCANDAL_MAX_SCALE;
export const TAX_HAVEN_FLIGHT_MIN_STREAK = FISCAL.TAX_HAVEN_FLIGHT_MIN_STREAK;
export const TAX_HAVEN_FLIGHT_INERTIA = Object.freeze({
  treasury: -2.0,
  economy: -0.5,
  years: 2,
});

export const UBI_WELFARE_MIN_ROBOTICS = 2;
export const UBI_WELFARE_STREAK_YEARS = 3;
export const UBI_WELFARE_MIN_ECONOMY = 55;

const SEA_LEVEL_SURVIVAL_FLAGS = [
  'cloud_nation',
  'digital_ark',
  'super_seawall',
  'floating_city',
  'star_ark_complete',
  'space_elevator_complete',
  'eden_biosphere_complete',
  'star_ark',
  'space_elevator',
  'eden_biosphere',
  'deep_sea_dome',
  'zero_carbon_dome',
  's_space_elevator',
  's_star_ark',
  's_deep_sea_dome',
  's_zero_carbon_dome',
  'd_eden_charter',
];
const SEA_LEVEL_SURVIVAL_WONDERS = [
  'space_elevator',
  'star_ark',
  'eden_biosphere',
  's_space_elevator',
  's_star_ark',
];
const SEA_LEVEL_SURVIVAL_CARDS = [
  's_space_elevator',
  's_star_ark',
  's_deep_sea_dome',
  's_zero_carbon_dome',
  'd_eden_charter',
];

const CAUSAL_GRAPH = compileCausalGraph();

function getEra(year) {
  if (year < TIMELINE.ERA2_YEAR) return 1;
  if (year < TIMELINE.ERA3_YEAR) return 2;
  return 3;
}

function getTechCap(year) {
  return year >= TIMELINE.ERA2_YEAR ? 200 : 100;
}

function hasSetEntry(collection, item) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(item);
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function clonePendingDraft(pd) {
  if (!pd || typeof pd !== 'object') return null;
  const copy = {
    year: Number(pd.year ?? TIMELINE.START_YEAR),
    pillar: typeof pd.pillar === 'string' ? pd.pillar : 'tech',
    optionIds: Array.isArray(pd.optionIds) ? [...pd.optionIds] : [],
    rerollsUsed: Math.max(0, Math.floor(Number(pd.rerollsUsed ?? 0))),
  };
  if (pd.byPillar && typeof pd.byPillar === 'object') {
    const bp = {};
    for (const [k, v] of Object.entries(pd.byPillar)) {
      if (v && typeof v === 'object') {
        bp[k] = {
          optionIds: Array.isArray(v.optionIds) ? [...v.optionIds] : [],
          rerollsUsed: Math.max(0, Math.floor(Number(v.rerollsUsed ?? 0))),
        };
      }
    }
    copy.byPillar = bp;
  }
  return copy;
}

function cloneActiveProject(proj) {
  if (!proj || typeof proj !== 'object' || typeof proj.cardId !== 'string') return null;
  return {
    cardId: proj.cardId,
    wonderId: proj.wonderId ?? null,
    yearsLeft: Math.max(0, Number(proj.yearsLeft ?? 1)),
    totalYears: Math.max(1, Number(proj.totalYears ?? 1)),
    progress: clamp(proj.progress ?? 0, 0, 100),
  };
}

function computeInitRankMaps() {
  const initVassalCountByIso3 = {};
  for (let i = 0; i < SIM_BLOCS.length; i += 1) {
    const b = SIM_BLOCS[i];
    if (b?.leader_iso3) {
      initVassalCountByIso3[b.leader_iso3] = (initVassalCountByIso3[b.leader_iso3] || 0)
        + (Array.isArray(b.initial_vassals) ? b.initial_vassals.length : 0);
    }
  }
  const powerScored = COUNTRIES_193.map((c) => {
    const m = c.init2000;
    const baseMass = Math.pow(Math.max(1, m.gdp), 0.54) * Math.pow(Math.max(1, m.pop), 0.17);
    const techMul = 1 + (m.tech / 100) * 0.32;
    const stabMul = 0.72 + (m.stability / 100) * 0.33;
    const { army, navy } = initNavyArmyIntel(c);
    const projFactor = 0.88 + ((Math.max(army, navy) * 0.65 + Math.min(army, navy) * 0.35) / 100) * 0.36;
    const vc = initVassalCountByIso3[c.iso3] || 0;
    const sphereFactor = 1.0 + Math.min(0.65, vc * 0.065);
    return { iso3: c.iso3, score: baseMass * techMul * stabMul * projFactor * sphereFactor };
  }).sort((a, b) => (b.score - a.score) || a.iso3.localeCompare(b.iso3));

  const prosperityScored = COUNTRIES_193.map((c) => {
    const m = c.init2000;
    const score =
      Math.log10(Math.max(100, m.gdpPpp)) * 22
      + m.tech * 0.3
      + m.happiness * 0.35
      + m.le * 0.4;
    return { iso3: c.iso3, score };
  }).sort((a, b) => b.score - a.score);

  const powerRankByIso3 = {};
  const prosperityRankByIso3 = {};
  powerScored.forEach((item, idx) => {
    powerRankByIso3[item.iso3] = idx + 1;
  });
  prosperityScored.forEach((item, idx) => {
    prosperityRankByIso3[item.iso3] = idx + 1;
  });
  return { powerRankByIso3, prosperityRankByIso3 };
}

const INIT_RANK_MAPS = computeInitRankMaps();
const HIGHLIGHT_LIMIT = 12;
const HIGHLIGHT_PER_KIND_SOFT_CAP = 3;
const HIGHLIGHT_PRIORITY = {
  singularity: 110,
  nuke: 100,
  bankruptcy: 90,
  coup_reset: 82,
  regime_change: 78,
  wonder: 74,
  secret_project_complete: 72,
  rank_jump: 62,
  war: 58,
  ultimatum: 48,
  crisis: 48,
  choice: 30,
};

function buildInitMetrics(init, fallbackState = null) {
  const metrics = {};
  for (const key of METRIC_KEYS) {
    const val = Number(init?.[key] ?? fallbackState?.[key] ?? 50);
    metrics[key] = Number.isFinite(val) ? val : 50;
  }
  return metrics;
}

function getHighlightPriority(entry) {
  const base = HIGHLIGHT_PRIORITY[entry?.kind] ?? 10;
  if (entry?.kind === 'rank_jump' && Number.isFinite(entry.rankBefore) && Number.isFinite(entry.rankAfter)) {
    return base + Math.min(9, Math.abs(entry.rankBefore - entry.rankAfter) / 20);
  }
  return base;
}

/**
 * Update peak/worst power rank and peak prosperity rank telemetry.
 * @param {object} st
 * @param {number} powerRank
 * @param {number} prosperityRank
 * @param {number} [year]
 */
export function updateRankTelemetry(st, powerRank, prosperityRank, year) {
  if (!st || typeof st !== 'object') return;
  const evalYear = Number.isFinite(Number(year)) ? Number(year) : Number(st.year ?? 2000);
  const pRank = Number(powerRank);
  if (Number.isFinite(pRank) && pRank >= 1) {
    if (!Number.isFinite(st.peakPowerRank) || pRank < st.peakPowerRank) {
      st.peakPowerRank = pRank;
      st.peakPowerYear = evalYear;
    }
    if (!Number.isFinite(st.worstPowerRank) || pRank > st.worstPowerRank) {
      st.worstPowerRank = pRank;
      st.worstPowerYear = evalYear;
    }
  }
  const prRank = Number(prosperityRank);
  if (Number.isFinite(prRank) && prRank >= 1) {
    if (!Number.isFinite(st.peakProsperityRank) || prRank < st.peakProsperityRank) {
      st.peakProsperityRank = prRank;
      st.peakProsperityYear = evalYear;
    }
  }
}

/**
 * Record a century highlight entry, keeping at most 12 highest-impact entries in chronological order.
 * @param {object} st
 * @param {object} entry
 */
export function recordHighlight(st, entry) {
  if (!st || typeof st !== 'object' || !entry || typeof entry !== 'object') return;
  if (!Array.isArray(st.highlights)) st.highlights = [];
  const normalized = {
    ...entry,
    year: Number.isFinite(Number(entry.year)) ? Number(entry.year) : Number(st.year ?? 2000),
    kind: String(entry.kind || 'choice'),
  };
  const existingIdx = st.highlights.findIndex(
    (h) => h && Number(h.year) === normalized.year && String(h.kind || 'choice') === normalized.kind,
  );
  if (existingIdx !== -1) {
    if (getHighlightPriority(normalized) >= getHighlightPriority(st.highlights[existingIdx])) {
      st.highlights[existingIdx] = normalized;
    }
    return;
  }
  st.highlights.push(normalized);
  if (st.highlights.length <= HIGHLIGHT_LIMIT) return;

  const ranked = st.highlights.map((item, idx) => ({
    item,
    idx,
    kind: String(item?.kind || 'choice'),
    priority: getHighlightPriority(item),
    year: Number(item?.year ?? 2000),
  }));
  ranked.sort((a, b) => (b.priority - a.priority) || (b.year - a.year) || (b.idx - a.idx));
  const kept = [];
  const overflow = [];
  const kindCounts = new Map();
  for (const wrap of ranked) {
    const used = kindCounts.get(wrap.kind) || 0;
    if (used < HIGHLIGHT_PER_KIND_SOFT_CAP) {
      kindCounts.set(wrap.kind, used + 1);
      kept.push(wrap);
      if (kept.length >= HIGHLIGHT_LIMIT) break;
    } else {
      overflow.push(wrap);
    }
  }
  for (let i = 0; i < overflow.length && kept.length < HIGHLIGHT_LIMIT; i += 1) {
    kept.push(overflow[i]);
  }
  kept.sort((a, b) => (a.year - b.year) || (a.idx - b.idx));
  st.highlights = kept.map((entryWrap) => entryWrap.item);
}

function computeInitialFactions(init, policies) {
  const factions = {};
  for (const id of FACTION_IDS) {
    const def = FACTIONS_BY_ID[id];
    let score = 48;
    for (const [metric, weight] of Object.entries(def.metricWeights || {})) {
      const val = Number(init[metric] ?? 50);
      score += (val - 50) * weight * 0.35;
    }
    for (const [slot, table] of Object.entries(def.policyAffinities || {})) {
      const choice = policies[slot];
      if (choice && Number.isFinite(table[choice])) {
        score += table[choice] * 3;
      }
    }
    factions[id] = Number(clamp(score, 28, 76).toFixed(2));
  }
  return factions;
}

function applyTreasuryDelta(st, delta) {
  if (!Number.isFinite(delta) || delta === 0) return;
  st.treasury = Number(st.treasury ?? 0) + delta;
  if (st.treasury < 0) {
    st.cumulativeDebt = Math.max(0, Number(st.cumulativeDebt ?? 0) + (-st.treasury));
    st.treasury = 0;
  }
  st.treasury = round2(st.treasury);
  st.cumulativeDebt = round2(Number(st.cumulativeDebt ?? 0));
}

/**
 * Apply metric, resource, flag, and faction deltas safely with canonical clamping.
 * Note: `effects.gdpMul` and `effects.popMul` are additive fractional offsets (`1 + mul`).
 * @param {object} st
 * @param {Record<string, any>} [effects]
 * @param {Record<string, number>} [factionDeltas]
 */
export function applyEffects(st, effects = {}, factionDeltas = {}) {
  if (!st || typeof st !== 'object') return;
  const year = Number(st.year ?? 2000);
  const techCap = getTechCap(year);

  if (effects && typeof effects === 'object') {
    for (const key of METRIC_KEYS) {
      const delta = effects[key];
      if (Number.isFinite(delta) && delta !== 0) {
        const cap = key === 'tech' ? techCap : 100;
        st[key] = Number(clamp(Number(st[key] ?? 50) + delta, 0, cap).toFixed(4));
      }
    }
    if (Number.isFinite(effects.army) && effects.army !== 0) {
      st.army = Number(clamp(Number(st.army ?? st.military ?? 30) + effects.army, 0, 100).toFixed(4));
    }
    if (Number.isFinite(effects.navy) && effects.navy !== 0) {
      st.navy = Number(clamp(Number(st.navy ?? 0) + effects.navy, 0, 100).toFixed(4));
    }
    if (Number.isFinite(effects.intel) && effects.intel !== 0) {
      st.intel = Number(clamp(Number(st.intel ?? 25) + effects.intel, 5, 100).toFixed(4));
    }
    if (Number.isFinite(effects.treasury)) {
      applyTreasuryDelta(st, effects.treasury);
    }
    if (Number.isFinite(effects.cumulativeDebt)) {
      st.cumulativeDebt = round2(Math.max(0, Number(st.cumulativeDebt ?? 0) + effects.cumulativeDebt));
    }
    if (Number.isFinite(effects.pc)) {
      st.pc = clamp(Math.round(Number(st.pc ?? 0) + effects.pc), 0, 10);
    }
    const swissDelta = Number.isFinite(effects.swissFund)
      ? effects.swissFund
      : (Number.isFinite(effects.swiss) ? effects.swiss : null);
    if (swissDelta !== null && swissDelta !== 0) {
      st.swissFund = round2(clamp(Number(st.swissFund ?? 0) + swissDelta, 0, 999));
    }
    if (Number.isFinite(effects.le)) {
      st.le = Number(clamp(Number(st.le ?? 70) + effects.le, 35, 120).toFixed(2));
    }
    if (Number.isFinite(effects.gdpMul) && effects.gdpMul !== 0) {
      st.gdp = Math.max(1, Math.round(Number(st.gdp ?? 1) * (1 + effects.gdpMul)));
      if (Number.isFinite(st.pop) && st.pop > 0) {
        st.gdpPpp = Math.round(st.gdp / st.pop);
      }
    }
    if (Number.isFinite(effects.popMul) && effects.popMul !== 0) {
      st.pop = Math.max(100, Math.round(Number(st.pop ?? 100) * (1 + effects.popMul)));
    }
    if (effects.techTrack && typeof effects.techTrack === 'object') {
      if (!st.techLevels || typeof st.techLevels !== 'object') st.techLevels = {};
      let upgraded = false;
      for (const [track, delta] of Object.entries(effects.techTrack)) {
        if (TECH_TRACK_IDS.includes(track) && Number.isFinite(delta)) {
          const prev = Number(st.techLevels[track] ?? 0);
          const next = clamp(prev + delta, 0, 5);
          st.techLevels[track] = next;
          if (next > prev) upgraded = true;
        }
      }
      st.techTrackSum = getTechTrackSum(st);
      if (upgraded) {
        st.lastTechUpgradeYear = year;
      }
    }
    const flagsToAdd = effects.addFlags || effects.flagsAdd;
    if (Array.isArray(flagsToAdd)) {
      if (!(st.flags instanceof Set)) st.flags = new Set(st.flags || []);
      for (const f of flagsToAdd) st.flags.add(f);
    }
    const flagsToRemove = effects.removeFlags || effects.flagsRemove;
    if (Array.isArray(flagsToRemove) && st.flags instanceof Set) {
      for (const f of flagsToRemove) st.flags.delete(f);
    }
  }

  if (factionDeltas && typeof factionDeltas === 'object' && st.factions) {
    for (const [fid, delta] of Object.entries(factionDeltas)) {
      if (fid in st.factions && Number.isFinite(delta) && delta !== 0) {
        st.factions[fid] = Number(clamp(st.factions[fid] + delta, 0, 100).toFixed(4));
      }
    }
  }
}

/**
 * Enqueue a delayed causal inertia record with explicit historical attribution.
 * @param {object} st
 * @param {object} record
 */
export function addInertia(st, record) {
  if (!st || !record) return;
  if (!Array.isArray(st.inertiaQueue)) st.inertiaQueue = [];
  const currentYear = Number(st.year ?? 2000);
  let targetYear = Number(record.targetYear);
  if (!Number.isFinite(targetYear)) {
    let delay = Number.isFinite(record.delayYears) ? record.delayYears : 3;
    const isSmall = Number(st.initPop ?? st.pop ?? 0) < SMALL_NATION_POP_THRESHOLD;
    if (isSmall && delay >= 2) delay -= 1;
    targetYear = currentYear + Math.max(1, Math.round(delay));
  }
  st.inertiaQueue.push({
    targetYear,
    originYear: Number.isFinite(record.originYear) ? record.originYear : currentYear,
    originKey: String(record.originKey || 'inertia.unknown'),
    originTitle: String(record.originTitle || record.originKey || 'inertia.unknown'),
    deltas: { ...(record.deltas || {}) },
    factionDeltas: { ...(record.factionDeltas || {}) },
  });
}

/**
 * Compute monotonic scandal leak probability from secretLedger length and press liberty.
 * Strictly 0 when secretLedger is empty; monotonically increasing as entries accumulate.
 * Matches sim/engine.py:1256-1257 calibration.
 * @param {object} st
 * @returns {number}
 */
export function computeScandalLeakProb(st) {
  const count = Array.isArray(st?.secretLedger) ? st.secretLedger.length : 0;
  if (count <= 0) return 0;
  const liberty = clamp(st?.liberty ?? 50, 0, 100);
  const libertyFactor = 0.28 + (liberty / 100) * 0.85;
  const raw = (1 - Math.pow(0.93, count)) * libertyFactor;
  return Number(clamp(raw, 0.01, 0.55).toFixed(6));
}

/**
 * Compute scandal leak severity multiplier from secretLedger entry count,
 * using SIM_BALANCE.fiscal (step 0.22, cap 1.8x).
 * @param {number} ledgerLen
 * @returns {number}
 */
export function computeScandalLeakScale(ledgerLen) {
  const count = Math.max(0, Math.floor(Number(ledgerLen ?? 0)));
  if (count <= 0) return 1.0;
  return Number(Math.min(SCANDAL_LEAK_MAX_SCALE, 1 + Math.max(0, count - 1) * SCANDAL_LEAK_SCALE_STEP).toFixed(4));
}

/**
 * Compute metric penalties applied when a secretLedger scandal leaks.
 * Accepts either a numeric ledger length or a CountryState object.
 * @param {number | object} stOrCount
 * @returns {{ prestige: number, stability: number, happiness: number }}
 */
export function computeScandalLeakPenalty(stOrCount) {
  const count = typeof stOrCount === 'number'
    ? stOrCount
    : (Array.isArray(stOrCount?.secretLedger) ? stOrCount.secretLedger.length : 0);
  const scale = computeScandalLeakScale(count);
  return {
    prestige: Number((SCANDAL_LEAK_BASE_PENALTY.prestige * scale).toFixed(2)),
    stability: Number(Math.max(-4.5, SCANDAL_LEAK_BASE_PENALTY.stability * scale * 0.55).toFixed(2)),
    happiness: Number(Math.max(-4.0, SCANDAL_LEAK_BASE_PENALTY.happiness * scale * 0.55).toFixed(2)),
  };
}

/**
 * Return remaining cooldown years before spendSwissFund can succeed again.
 * @param {object} state
 * @returns {number}
 */
export function getSwissCooldownRemaining(state) {
  const until = Number(state?.swissCooldownUntil ?? 0);
  const year = Number(state?.year ?? 0);
  if (!Number.isFinite(until) || !Number.isFinite(year)) return 0;
  return Math.max(0, until - year);
}

/**
 * Create an initial CountryState at year 2000 for any of the 193 UN member states.
 * Opening resources align with sim/engine.py:319-322.
 * @param {string} iso3
 * @param {object} [rng]
 * @param {{ classroomMode?: boolean, isPeer?: boolean }} [opts]
 * @returns {object}
 */
export function createCountryState(iso3, rng, opts = {}) {
  const country = COUNTRIES_BY_ISO3[iso3];
  if (!country) {
    throw new Error(`Unknown or non-UN member iso3: ${iso3}`);
  }
  const safeRng = rng && typeof rng.int === 'function' ? rng : makeRng(1);
  const init = country.init2000;
  const initRegime = REGIME_DEFS[country.initRegime] ? country.initRegime : 'parliament';
  const policies = {
    budgetFocus: 'balanced',
    diploStance: 'neutral',
    regimeTrack: initRegime,
  };

  const techLevels = {};
  for (const trackId of TECH_TRACK_IDS) {
    techLevels[trackId] = 0;
  }

  const factionLowYears = {};
  for (const id of FACTION_IDS) {
    factionLowYears[id] = 0;
  }

  const initPowerRank = INIT_RANK_MAPS.powerRankByIso3[country.iso3] ?? 193;
  const initProsperityRank = INIT_RANK_MAPS.prosperityRankByIso3[country.iso3] ?? 193;
  const birthRate2000 = histVal(country.iso3, 'birthRate', 2000);
  const { army, navy, intel } = initNavyArmyIntel(country);
  const draftState = createEmptyDraftState();

  return {
    iso3: country.iso3,
    iso2: country.iso2,
    continent: country.continent,
    region: country.region,
    culture: country.culture,
    seaLevelRisk: Boolean(country.seaLevelRisk),
    resourceTag: [...(country.resourceTag || [])],
    isEstimated: Boolean(country.isEstimated),
    initPop: init.pop,
    initGdp: init.gdp,
    initGdpPpp: init.gdpPpp,
    initMetrics: buildInitMetrics(init),
    initPowerRank,
    initProsperityRank,
    powerRank: initPowerRank,
    prosperityRank: initProsperityRank,
    peakPowerRank: initPowerRank,
    peakPowerYear: 2000,
    worstPowerRank: initPowerRank,
    worstPowerYear: 2000,
    peakProsperityRank: initProsperityRank,
    peakProsperityYear: 2000,
    peakGdp: init.gdp,
    peakGdpYear: 2000,

    year: TIMELINE.START_YEAR,
    rngSeed: safeRng.int(1, 0x7FFFFFFF),
    classroomMode: Boolean(opts.classroomMode),
    isPeer: Boolean(opts.isPeer),

    // Tier 0 rigid resources (sim/engine.py:319-322)
    treasury: round2(clamp(18 + init.economy * 0.32, 16, 52)),
    cumulativeDebt: 0,
    pc: 4,
    swissFund: Math.round(clamp(18 - init.liberty * 0.12, 5, 22)),
    gdp: init.gdp,
    pop: init.pop,
    gdpPpp: init.gdpPpp,
    le: init.le,
    urban: init.urban,
    birthRate: Number.isFinite(birthRate2000) && birthRate2000 > 0 ? birthRate2000 : 15,

    // Tier 1 macro metrics & military/intel projection
    economy: init.economy,
    happiness: init.happiness,
    liberty: init.liberty,
    stability: init.stability,
    tech: init.tech,
    military: init.military,
    prestige: init.prestige,
    ecology: init.ecology,
    army,
    navy,
    intel,

    // Tier 2 institutional & 3-slot policy tracking (no secretProject)
    policies,
    diploCooldownUntil: 2000,
    swissCooldownUntil: 0,
    regimePainUntil: 2000,
    regimePainYearsRemaining: 0,
    techLevels,
    techTrackSum: 0,
    lastTechUpgradeYear: 2026,
    factions: computeInitialFactions(init, policies),
    factionLowYears,
    activeUltimatums: {},
    flags: new Set(),
    secretLedger: [],
    inertiaQueue: [],
    hasNukes: Boolean(init.hasNukes),
    nukeStatus: init.nukeStatus || (init.hasNukes ? 'declared' : 'none'),
    wonders: new Set(),
    singularityTrack: null,
    singularityMult: 1,

    // sim-v3.9 4-pillar card draft & timed wonder project state
    ...draftState,

    // sim-v3.9 strategic / fiscal engineering & victory ledger state
    sinkCooldownUntil: 0,
    sinkUses: 0,
    sinkBonusByAxis: {},
    bondCooldownUntil: 0,
    bondsIssued: 0,
    actionCooldownUntil: 0,
    customBlocFounded: false,
    playerUsurpedBloc: false,
    wasBehind2050: false,
    blocId: null,
    overlordIso3: null,
    victoryAcc: createVictoryAccumulator(),
    lastVictorySnapshot: null,

    // Lifecycle & telemetry
    bankruptCount: 0,
    debtHighStreak: 0,
    taxHavenStreak: 0,
    allyBlocYears: 0,
    welfareUbiStreak: 0,
    lowLibertyStreak: 0,
    zeroStabilityStreak: 0,
    rank1Streak: initPowerRank === 1 ? 1 : 0,
    bureaucracyDrag: initPowerRank <= 10 ? Number(((11 - initPowerRank) * 0.06).toFixed(4)) : 0,
    protestVotePressure: 0,
    activeSynergies: [],
    lastScandalYear: null,
    lastGdpGrowth: 0,
    lastCatchupBonus: 0,
    dead: false,
    deathReason: null,
    historyLog: [],
    yearMarks: [],
    eraStamps: [
      {
        era: 1,
        year: 2000,
        gdp: init.gdp,
        pop: init.pop,
        tech: init.tech,
        regime: initRegime,
      },
    ],
    eventCooldown: {},
    kindCooldown: {},
    onceFired: new Set(),
    scheduledChains: [],
    warsFought: 0,
    annexedCount: 0,
    regimeChanges: [],
    choiceCount: 0,
    policySwitchCount: 0,
    crisisSurvived: 0,
    highlights: [],
    lastMajorEventYear: 1997,
    majorEventCount: 0,
    lastUltimatumPopupYear: 1990,
  };
}

/**
 * Enforce hard policy slot costs, cooldowns, and small-nation regime discount across the 3 active slots.
 * (`secretProject` slot was removed in sim-v3.9 and returns `{ ok: false, reason: 'invalid_slot' }`.)
 * @param {object} st
 * @param {string} slot
 * @param {string} value
 * @returns {{ ok: boolean, reason?: string, pcCost?: number }}
 */
export function switchPolicy(st, slot, value) {
  if (!st || st.dead) return { ok: false, reason: 'dead_state' };
  ensureStateCollections(st);
  const slotDef = POLICY_SLOTS[slot];
  if (!slotDef) return { ok: false, reason: 'invalid_slot' };
  const optDef = slotDef.options?.[value];
  if (!optDef) return { ok: false, reason: 'invalid_option' };
  if (st.policies?.[slot] === value) return { ok: false, reason: 'same_policy' };

  const year = Number(st.year ?? 2000);
  if (year < (optDef.minYear ?? 2000)) {
    return { ok: false, reason: 'era_locked' };
  }
  if (slotDef.cooldownYears > 0 && year < Number(st.diploCooldownUntil ?? 0)) {
    return { ok: false, reason: 'cooldown' };
  }

  let pcCost = slotDef.pcCost;
  const isSmall = Number(st.initPop ?? st.pop ?? 0) < SMALL_NATION_POP_THRESHOLD;
  const currentPowerRank = Number(st.powerRank ?? st.initPowerRank ?? 999);
  if (slotDef.smallNationPcDiscount > 0 && isSmall && currentPowerRank > 10) {
    pcCost = Math.max(0, pcCost - slotDef.smallNationPcDiscount);
  }
  if (Number(st.pc ?? 0) < pcCost) {
    return { ok: false, reason: 'insufficient_pc' };
  }

  const prevValue = st.policies?.[slot];
  st.pc -= pcCost;
  st.policies[slot] = value;
  st.policySwitchCount = Number(st.policySwitchCount ?? 0) + 1;
  if (slot === 'budgetFocus' && prevValue !== value) {
    if (prevValue === 'tax_haven') {
      const streak = Number(st.taxHavenStreak ?? 0);
      if (streak >= TAX_HAVEN_FLIGHT_MIN_STREAK) {
        for (let offset = 1; offset <= TAX_HAVEN_FLIGHT_INERTIA.years; offset += 1) {
          addInertia(st, {
            targetYear: year + offset,
            originYear: year,
            originKey: 'inertia.capital_flight',
            originTitle: 'inertia.capital_flight',
            deltas: {
              treasury: TAX_HAVEN_FLIGHT_INERTIA.treasury,
              economy: TAX_HAVEN_FLIGHT_INERTIA.economy,
            },
          });
        }
      }
      st.taxHavenStreak = 0;
    }
    if (prevValue === 'welfare') {
      st.welfareUbiStreak = 0;
    }
  }
  if (slot === 'regimeTrack' && prevValue !== value) {
    st.regimeChanges.push({ year, from: prevValue, to: value });
    recordHighlight(st, { year, kind: 'regime_change', from: prevValue, to: value });
  }

  if (slotDef.cooldownYears > 0) {
    st.diploCooldownUntil = year + slotDef.cooldownYears;
  }
  if (slotDef.transitionPainYears > 0) {
    st.regimePainYearsRemaining = slotDef.transitionPainYears;
    st.regimePainUntil = year + slotDef.transitionPainYears;
  }

  return { ok: true, pcCost };
}

/**
 * Spend black-money swissFund exclusively for covert operations; never touches treasury,
 * enforces a 2-year cooldown via swissCooldownUntil, and unconditionally records an entry
 * into secretLedger.
 * @param {object} st
 * @param {number} amount
 * @param {string} reasonKey
 * @returns {{ ok: boolean, reason?: string, remaining?: number, ledgerCount?: number, cooldownRemaining?: number, cooldownUntil?: number }}
 */
export function spendSwissFund(st, amount, reasonKey) {
  if (!st || st.dead) return { ok: false, reason: 'dead_state' };
  ensureStateCollections(st);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, reason: 'invalid_amount' };
  }
  const cooldownRemaining = getSwissCooldownRemaining(st);
  if (cooldownRemaining > 0) {
    return {
      ok: false,
      reason: 'swiss_cooldown',
      cooldownRemaining,
      cooldownUntil: Number(st.swissCooldownUntil ?? 0),
    };
  }
  const current = Number(st.swissFund ?? 0);
  if (current < amount) {
    return { ok: false, reason: 'insufficient_swiss_fund' };
  }
  const year = Number(st.year ?? 2000);
  st.swissFund = round2(Math.max(0, current - amount));
  st.swissCooldownUntil = year + SWISS_COOLDOWN_YEARS;
  const key = String(reasonKey || 'secret.unknown');
  const isNuke = key.includes('nuke');
  st.secretLedger.push({
    year,
    amount,
    reasonKey: key,
    kind: isNuke ? 'nuke' : 'bribe',
    type: isNuke ? 'nuke' : 'bribe',
    ...(isNuke ? { project: 'nuke' } : {}),
  });
  return {
    ok: true,
    remaining: st.swissFund,
    ledgerCount: st.secretLedger.length,
    cooldownUntil: st.swissCooldownUntil,
  };
}

/**
 * Check whether a low-lying island state has secured sea-level survival via either
 * sim-v3.9 cards/wonders (`s_space_elevator`, `s_star_ark`, `s_deep_sea_dome`,
 * `s_zero_carbon_dome`, `d_eden_charter`, `digital_ark`, `cloud_nation`)
 * OR narrative event flags (`super_seawall`, `floating_city`).
 * @param {object} st
 * @returns {boolean}
 */
export function hasSeaLevelSurvival(st) {
  if (!st || typeof st !== 'object') return false;
  for (const flag of SEA_LEVEL_SURVIVAL_FLAGS) {
    if (hasSetEntry(st.flags, flag)) return true;
  }
  for (const wonder of SEA_LEVEL_SURVIVAL_WONDERS) {
    if (hasSetEntry(st.wonders, wonder)) return true;
  }
  for (const cid of SEA_LEVEL_SURVIVAL_CARDS) {
    if (hasSetEntry(st.ownedCards, cid)) return true;
  }
  return false;
}

function resolveEvalAndNextYear(st, worldCtx) {
  const prevYear = Number(st.year ?? 2000);
  const ctxYear = worldCtx?.year;
  if (Number.isFinite(ctxYear)) {
    if (ctxYear > prevYear) {
      return { evalYear: ctxYear, nextYear: ctxYear };
    }
    return { evalYear: ctxYear, nextYear: Math.max(prevYear + 1, ctxYear + 1) };
  }
  return { evalYear: prevYear + 1, nextYear: prevYear + 1 };
}

function stepDemographics(st, era, nuclearWinter) {
  const safePop = Math.max(100, Number.isFinite(st.pop) && st.pop > 0 ? st.pop : 100);
  const biotechLvl = Number(st.techLevels?.biotech ?? 0);
  const hasImmortality = hasSetEntry(st.wonders, 'immortality');

  const targetLe = clamp(
    55 + (st.economy * 0.16) + (st.happiness * 0.08) + (st.ecology * 0.06) + biotechLvl * 3.4 + (hasImmortality ? 11 : 0) - nuclearWinter * 0.25,
    38,
    118,
  );
  st.le = Number(clamp(Number(st.le ?? 70) + (targetLe - Number(st.le ?? 70)) * 0.08, 35, 120).toFixed(2));

  const targetBirth = clamp(
    28 - (st.economy * 0.12) - (Math.min(st.tech, 100) * 0.08) + (st.policies?.budgetFocus === 'welfare' ? 1.5 : 0),
    6.5,
    45,
  );
  st.birthRate = Number(clamp(Number(st.birthRate ?? 15) + (targetBirth - Number(st.birthRate ?? 15)) * 0.05, 5, 55).toFixed(2));

  const baseMortality = 1000 / Math.max(38, st.le);
  const biotechSurvival = biotechLvl * 0.45 + (hasImmortality ? 1.5 : 0);
  const ecoPenalty = st.ecology < 30 ? (30 - st.ecology) * 0.12 : 0;
  const warPenalty = hasSetEntry(st.flags, 'at_war') ? 2.5 : 0;
  const winterPenalty = nuclearWinter * 0.35;
  const deathRate = Math.max(3.5, baseMortality - biotechSurvival + ecoPenalty + warPenalty + winterPenalty);

  const popRate = clamp((st.birthRate - deathRate) / 1000, -0.04, era === 1 ? 0.035 : 0.04);
  st.pop = Math.max(100, Math.round(safePop * (1 + popRate)));
}

function ensureStateCollections(st) {
  if (!(st.flags instanceof Set)) st.flags = new Set(Array.isArray(st.flags) ? st.flags : []);
  if (!(st.wonders instanceof Set)) st.wonders = new Set(Array.isArray(st.wonders) ? st.wonders : []);
  if (!(st.onceFired instanceof Set)) st.onceFired = new Set(Array.isArray(st.onceFired) ? st.onceFired : []);
  if (!Array.isArray(st.secretLedger)) st.secretLedger = [];
  if (!Array.isArray(st.inertiaQueue)) st.inertiaQueue = [];
  if (!Array.isArray(st.historyLog)) st.historyLog = [];
  if (!Array.isArray(st.yearMarks)) st.yearMarks = [];
  if (!Array.isArray(st.eraStamps)) st.eraStamps = [];

  if (!st.policies || typeof st.policies !== 'object') {
    st.policies = { budgetFocus: 'balanced', diploStance: 'neutral', regimeTrack: 'parliament' };
  }
  if ('secretProject' in st.policies) {
    delete st.policies.secretProject;
  }

  const country = st.iso3 ? COUNTRIES_BY_ISO3[st.iso3] : null;
  const derivedProj = country ? initNavyArmyIntel(country) : { army: 30, navy: 0, intel: 25 };
  if (!Number.isFinite(Number(st.army))) st.army = derivedProj.army;
  else st.army = Number(st.army);
  if (!Number.isFinite(Number(st.navy))) st.navy = derivedProj.navy;
  else st.navy = Number(st.navy);
  if (!Number.isFinite(Number(st.intel))) st.intel = derivedProj.intel;
  else st.intel = Number(st.intel);

  // Ensure sim-v3.9 draft state fields
  const emptyDraft = createEmptyDraftState();
  if (!Array.isArray(st.ownedCards)) {
    st.ownedCards = [];
  }
  if (!st.picksByPillar || typeof st.picksByPillar !== 'object') {
    st.picksByPillar = { ...emptyDraft.picksByPillar };
  } else {
    for (const p of Object.keys(emptyDraft.picksByPillar)) {
      st.picksByPillar[p] = Math.max(0, Math.floor(Number(st.picksByPillar[p] ?? 0)));
    }
  }
  if (!Number.isFinite(Number(st.lastDraftYear))) {
    st.lastDraftYear = emptyDraft.lastDraftYear;
  } else {
    st.lastDraftYear = Number(st.lastDraftYear);
  }
  if (!st.lastDraftYearByPillar || typeof st.lastDraftYearByPillar !== 'object') {
    st.lastDraftYearByPillar = { ...emptyDraft.lastDraftYearByPillar };
  } else {
    for (const p of Object.keys(emptyDraft.lastDraftYearByPillar)) {
      const v = Number(st.lastDraftYearByPillar[p]);
      st.lastDraftYearByPillar[p] = Number.isFinite(v) ? v : emptyDraft.lastDraftYearByPillar[p];
    }
  }
  if (!st.discardCooldown || typeof st.discardCooldown !== 'object' || Array.isArray(st.discardCooldown)) {
    st.discardCooldown = {};
  }
  if (!Number.isFinite(Number(st.pityStreak))) {
    st.pityStreak = 0;
  } else {
    st.pityStreak = Math.max(0, Math.floor(Number(st.pityStreak)));
  }
  st.pendingDraft = clonePendingDraft(st.pendingDraft);
  st.activeProject = cloneActiveProject(st.activeProject);

  // Ensure sim-v3.9 strategic / fiscal / victory ledger fields
  st.sinkCooldownUntil = Number.isFinite(Number(st.sinkCooldownUntil)) ? Number(st.sinkCooldownUntil) : 0;
  st.sinkUses = Number.isFinite(Number(st.sinkUses)) ? Math.max(0, Math.floor(Number(st.sinkUses))) : 0;
  if (!st.sinkBonusByAxis || typeof st.sinkBonusByAxis !== 'object' || Array.isArray(st.sinkBonusByAxis)) {
    st.sinkBonusByAxis = {};
  }
  st.bondCooldownUntil = Number.isFinite(Number(st.bondCooldownUntil)) ? Number(st.bondCooldownUntil) : 0;
  st.bondsIssued = Number.isFinite(Number(st.bondsIssued)) ? Math.max(0, Math.floor(Number(st.bondsIssued))) : 0;
  st.actionCooldownUntil = Number.isFinite(Number(st.actionCooldownUntil)) ? Number(st.actionCooldownUntil) : 0;
  st.customBlocFounded = Boolean(st.customBlocFounded);
  st.playerUsurpedBloc = Boolean(st.playerUsurpedBloc);
  st.wasBehind2050 = Boolean(st.wasBehind2050);
  if (st.blocId === undefined) st.blocId = null;
  if (st.overlordIso3 === undefined) st.overlordIso3 = null;
  if (!st.victoryAcc || typeof st.victoryAcc !== 'object') {
    st.victoryAcc = createVictoryAccumulator();
  } else {
    st.victoryAcc = cloneVictoryAccumulator(st.victoryAcc);
  }
  if (st.lastVictorySnapshot === undefined) {
    st.lastVictorySnapshot = null;
  }

  const curYear = Number.isFinite(Number(st.year)) ? Number(st.year) : 2000;
  st.swissCooldownUntil = Number.isFinite(Number(st.swissCooldownUntil)) ? Number(st.swissCooldownUntil) : 0;
  st.taxHavenStreak = Number.isFinite(Number(st.taxHavenStreak))
    ? Math.max(0, Math.round(Number(st.taxHavenStreak)))
    : 0;
  st.allyBlocYears = Number.isFinite(Number(st.allyBlocYears))
    ? Math.max(0, Math.round(Number(st.allyBlocYears)))
    : 0;
  st.welfareUbiStreak = Number.isFinite(Number(st.welfareUbiStreak))
    ? Math.max(0, Math.round(Number(st.welfareUbiStreak)))
    : 0;
  st.lastTechUpgradeYear = Number.isFinite(Number(st.lastTechUpgradeYear))
    ? Number(st.lastTechUpgradeYear)
    : 2026;
  if (!st.techLevels || typeof st.techLevels !== 'object') {
    st.techLevels = {};
    for (const trackId of TECH_TRACK_IDS) st.techLevels[trackId] = 0;
  }
  st.techTrackSum = getTechTrackSum(st);
  if (!Number.isFinite(st.regimePainYearsRemaining)) {
    const painUntil = Number(st.regimePainUntil);
    st.regimePainYearsRemaining = Number.isFinite(painUntil) && painUntil > curYear
      ? Math.max(0, Math.min(3, Math.round(painUntil - curYear)))
      : 0;
  } else {
    st.regimePainYearsRemaining = Math.max(0, Math.round(st.regimePainYearsRemaining));
  }

  const baseInit = country?.init2000;
  if (!Number.isFinite(st.initGdp)) {
    st.initGdp = Number.isFinite(Number(baseInit?.gdp))
      ? Number(baseInit.gdp)
      : (Number.isFinite(Number(st.gdp)) ? Number(st.gdp) : 1);
  }
  if (!Number.isFinite(st.initGdpPpp)) {
    st.initGdpPpp = Number.isFinite(Number(baseInit?.gdpPpp))
      ? Number(baseInit.gdpPpp)
      : (Number.isFinite(Number(st.gdpPpp))
        ? Number(st.gdpPpp)
        : Math.round(st.initGdp / Math.max(1, Number(st.initPop ?? st.pop ?? 100))));
  }
  if (!st.initMetrics || typeof st.initMetrics !== 'object' || Array.isArray(st.initMetrics)) {
    st.initMetrics = buildInitMetrics(baseInit, st);
  } else {
    for (const key of METRIC_KEYS) {
      if (!Number.isFinite(Number(st.initMetrics[key]))) {
        st.initMetrics[key] = Number.isFinite(Number(baseInit?.[key]))
          ? Number(baseInit[key])
          : (Number.isFinite(Number(st[key])) ? Number(st[key]) : 50);
      }
    }
  }
  const parseRank = (val) => {
    if (typeof val === 'number') return Number.isFinite(val) && val >= 1 ? val : null;
    if (typeof val === 'string' && val.trim() !== '') {
      const n = Number(val);
      return Number.isFinite(n) && n >= 1 ? n : null;
    }
    return null;
  };
  const initPowerRank = parseRank(st.initPowerRank);
  const initProsperityRank = parseRank(st.initProsperityRank);
  const fallbackPowerRank = parseRank(st.powerRank) ?? initPowerRank ?? 193;
  const fallbackProsperityRank = parseRank(st.prosperityRank) ?? initProsperityRank ?? 193;
  if (!Number.isFinite(st.peakPowerRank)) {
    st.peakPowerRank = initPowerRank ?? fallbackPowerRank;
  }
  if (!Number.isFinite(st.peakPowerYear)) {
    st.peakPowerYear = initPowerRank !== null && st.peakPowerRank === initPowerRank
      ? 2000
      : curYear;
  }
  if (!Number.isFinite(st.worstPowerRank)) {
    st.worstPowerRank = Math.max(st.peakPowerRank, fallbackPowerRank);
  }
  if (!Number.isFinite(st.worstPowerYear)) st.worstPowerYear = curYear;
  if (!Number.isFinite(st.peakProsperityRank)) {
    st.peakProsperityRank = initProsperityRank ?? fallbackProsperityRank;
  }
  if (!Number.isFinite(st.peakProsperityYear)) {
    st.peakProsperityYear = initProsperityRank !== null
      && st.peakProsperityRank === initProsperityRank
      ? 2000
      : curYear;
  }
  if (!Number.isFinite(st.peakGdp)) {
    st.peakGdp = Number.isFinite(Number(st.gdp)) ? Number(st.gdp) : st.initGdp;
  }
  if (!Number.isFinite(st.peakGdpYear)) st.peakGdpYear = curYear;
  if (!Array.isArray(st.regimeChanges)) st.regimeChanges = [];
  if (!Number.isFinite(st.choiceCount)) st.choiceCount = 0;
  if (!Number.isFinite(st.policySwitchCount)) st.policySwitchCount = 0;
  if (!Number.isFinite(st.crisisSurvived)) st.crisisSurvived = 0;
  if (!Array.isArray(st.highlights)) st.highlights = [];
  if (!Number.isFinite(st.lastMajorEventYear)) st.lastMajorEventYear = 1997;
  if (!Number.isFinite(st.majorEventCount)) st.majorEventCount = 0;
  if (!Number.isFinite(st.lastUltimatumPopupYear)) st.lastUltimatumPopupYear = 1990;
}

function stepMacroEconomy(st, evalYear, era, worldCtx, bureaucracyDrag, nuclearWinter, mods = {}) {
  const safePop = Math.max(100, st.pop);
  const rawFrontier = Number(worldCtx?.frontierPerCapita);
  const fallbackFrontier = 50_000 * Math.pow(1.015, Math.max(0, evalYear - 2000));
  const frontierPerCapita = Number.isFinite(rawFrontier) && rawFrontier >= 1 ? rawFrontier : fallbackFrontier;

  const currentPerCapita = st.gdp / safePop;
  const econBase = -0.02 + (clamp(st.economy, 0, 100) / 100) * 0.068;

  let catchupBonus = 0;
  if (currentPerCapita < frontierPerCapita) {
    const gapRatio = clamp((frontierPerCapita - currentPerCapita) / frontierPerCapita, 0, 1);
    const maxCatchup = era === 1 ? 0.06 : (era === 2 ? 0.125 : 0.15);
    const readiness = clamp(0.35 + 0.35 * (st.stability / 100) + 0.30 * (Math.min(st.tech, 100) / 100), 0.2, 1.0);
    catchupBonus = maxCatchup * Math.pow(gapRatio, 0.8) * readiness;
  }

  const techBoost = era >= 2 && st.tech > 60 ? clamp((st.tech - 60) * 0.00024, 0, 0.024) : 0;
  const stabMod = st.stability >= 50
    ? ((st.stability - 50) / 50) * 0.008
    : -((50 - st.stability) / 50) * 0.04;
  const debtBoost = hasSetEntry(st.flags, 'debt_leverage')
    ? clamp((Number(st.cumulativeDebt ?? 0) / 100) * Number(mods.debt_gdp_boost || 0), 0, 0.04)
    : 0;
  const warPenalty = hasSetEntry(st.flags, 'at_war') ? 0.025 : 0;
  const winterPenalty = nuclearWinter * 0.0012;
  const dragGdp = bureaucracyDrag * 0.028;

  let rawGrowth = econBase + catchupBonus + techBoost + stabMod + debtBoost - warPenalty - winterPenalty - dragGdp;
  if (rawGrowth > 0) {
    rawGrowth *= 1 + clamp(Number(mods.gdp_mult || 0), -0.3, 0.55);
  }
  const growthRate = clamp(rawGrowth, -0.22, 0.21);

  const maxGdp = Math.floor(safePop * frontierPerCapita * 1.6);
  const rawNextGdp = st.gdp * (1 + growthRate);
  st.gdp = Math.max(1, Math.min(maxGdp, Math.round(rawNextGdp)));
  st.gdpPpp = Math.round(st.gdp / safePop);
  st.lastGdpGrowth = Number(growthRate.toFixed(6));
  st.lastCatchupBonus = Number(catchupBonus.toFixed(6));
}

function stepFiscalAndBankruptcy(
  st,
  evalYear,
  regimeDef,
  totalTreasuryDelta,
  totalUpkeep,
  totalOverext,
  inertiaTreasuryDelta,
  bureaucracyDrag,
) {
  const revDiff = ANNUAL_REVENUE_BASE * ((regimeDef?.treasuryEfficiency ?? 1.0) - 1.0);
  const dragUpkeep = bureaucracyDrag * 4.5;
  const debtInterest = Math.max(0, Number(st.cumulativeDebt ?? 0)) * DEBT_INTEREST_RATE;

  // Accurate Era 3 gross inflow / spend conservation matching sim/engine.py:1209-1213
  const grossInflow = Math.max(
    0,
    revDiff + totalTreasuryDelta + totalUpkeep + totalOverext + Math.max(0, inertiaTreasuryDelta),
  );
  if (st.victoryAcc && typeof st.victoryAcc === 'object') {
    st.victoryAcc.fiscalSpentSum = Number(st.victoryAcc.fiscalSpentSum || 0) + totalUpkeep;
    if (evalYear >= TIMELINE.ERA3_YEAR) {
      st.victoryAcc.era3InflowSum = Number(st.victoryAcc.era3InflowSum || 0) + grossInflow;
      st.victoryAcc.era3SpentSum = Number(st.victoryAcc.era3SpentSum || 0)
        + totalUpkeep
        + totalOverext
        + debtInterest
        + dragUpkeep
        + Math.max(0, -inertiaTreasuryDelta);
    }
  }

  const netFiscal = revDiff + totalTreasuryDelta + inertiaTreasuryDelta - dragUpkeep - debtInterest;
  if (netFiscal >= 0) {
    if (st.cumulativeDebt > 0) {
      const paydown = Math.min(st.cumulativeDebt, netFiscal);
      st.cumulativeDebt = Math.max(0, st.cumulativeDebt - paydown);
      st.treasury = Number(st.treasury ?? 0) + (netFiscal - paydown);
    } else {
      st.treasury = Number(st.treasury ?? 0) + netFiscal;
    }
  } else {
    applyTreasuryDelta(st, netFiscal);
  }

  if (st.treasury < 0) {
    st.cumulativeDebt += -st.treasury;
    st.treasury = 0;
  }
  st.treasury = round2(st.treasury);
  st.cumulativeDebt = round2(st.cumulativeDebt);

  const debtRatio = st.cumulativeDebt / ANNUAL_REVENUE_BASE;
  if (debtRatio > DEBT_BANKRUPTCY_RATIO) {
    st.debtHighStreak = (st.debtHighStreak ?? 0) + 1;
  } else {
    st.debtHighStreak = 0;
  }

  if (st.debtHighStreak >= DEBT_BANKRUPTCY_STREAK) {
    st.bankruptCount = (st.bankruptCount ?? 0) + 1;
    st.debtHighStreak = 0;
    st.cumulativeDebt = Math.min(85, Math.round(st.cumulativeDebt * 0.35));
    st.treasury = Math.max(20, st.treasury);
    st.policies.budgetFocus = 'balanced';
    st.taxHavenStreak = 0;
    st.welfareUbiStreak = 0;
    const stabHit = st.bankruptCount >= 2 ? -12.5 : -9.0;
    const happyHit = st.bankruptCount >= 2 ? -9.5 : -7.0;
    applyEffects(st, { prestige: -14, stability: stabHit, happiness: happyHit });
    st.flags.add('imf_restructured');
    st.historyLog.push({
      year: evalYear,
      kind: 'bankruptcy',
      bankruptCount: st.bankruptCount,
    });
    return { bankrupt: true, netFiscal };
  }
  return { bankrupt: false, netFiscal };
}

function stepFactionsAndUltimatums(st, evalYear, synergyFactionDeltas, protestActive, stepRng) {
  const triggeredUltimatums = [];
  if (!st.activeUltimatums || typeof st.activeUltimatums !== 'object') {
    st.activeUltimatums = {};
  }
  if (!st.factionLowYears || typeof st.factionLowYears !== 'object') {
    st.factionLowYears = {};
  }

  let leadingId = FACTION_IDS[0];
  let leadingVal = -1;
  for (const pair of FACTION_PAIRS) {
    for (const def of [pair.leftDef, pair.rightDef]) {
      let target = 50;
      for (const [metric, weight] of Object.entries(def.metricWeights || {})) {
        target += (Number(st[metric] ?? 50) - 50) * weight * 0.55;
      }
      for (const [slot, table] of Object.entries(def.policyAffinities || {})) {
        const choice = st.policies?.[slot];
        if (choice && Number.isFinite(table[choice])) {
          target += table[choice] * 6;
        }
      }
      const cur = Number(st.factions[def.id] ?? 50);
      const pull = (target - cur) * 0.15;
      const synDelta = Number(synergyFactionDeltas[def.id] ?? 0);
      const next = clamp(cur + pull + synDelta, 0, 100);
      st.factions[def.id] = Number(next.toFixed(2));
      if (next > leadingVal) {
        leadingVal = next;
        leadingId = def.id;
      }
    }
  }

  if (protestActive && leadingId) {
    const protestHit = 1.5 + stepRng.float(0.5, 2.0);
    st.factions[leadingId] = Number(clamp(st.factions[leadingId] - protestHit, 0, 100).toFixed(2));
  }

  const lowFactionsBeforeCoup = FACTION_IDS.filter((id) => st.factions[id] < FACTION_ULTIMATUM_THRESHOLD).length;
  let coupResetsThisYear = 0;
  let clearedUltimatums = 0;

  for (const id of FACTION_IDS) {
    const suppressed = hasSetEntry(st.flags, `suppress_${id}`);
    const val = st.factions[id];
    if (val < FACTION_ULTIMATUM_THRESHOLD && !suppressed) {
      st.factionLowYears[id] = (st.factionLowYears[id] ?? 0) + 1;
    } else {
      st.factionLowYears[id] = 0;
    }

    if (st.factionLowYears[id] >= FACTION_ULTIMATUM_STREAK && !st.activeUltimatums[id]) {
      st.activeUltimatums[id] = { issuedYear: evalYear, deadlineYear: evalYear + 2 };
      triggeredUltimatums.push(id);
      st.historyLog.push({ year: evalYear, kind: 'ultimatum', factionId: id });
    } else if (st.activeUltimatums[id]) {
      if (val >= 30) {
        delete st.activeUltimatums[id];
        clearedUltimatums += 1;
      } else if (evalYear >= st.activeUltimatums[id].deadlineYear) {
        // Recoverable coup / general strike reset (NEVER causes annexation death)
        const coupRegimeByFaction = {
          hawks: 'strongman',
          workers: 'commune',
          capitalists: 'oligarchy',
          scholars: 'technocracy',
          tradition: 'monarchy',
          accel: 'technocracy',
          nationalists: 'strongman',
          globalists: 'parliament',
        };
        const prevRegime = st.policies?.regimeTrack;
        const nextRegime = coupRegimeByFaction[id] || 'parliament';
        const painYears = POLICY_SLOTS.regimeTrack.transitionPainYears || 3;
        st.policies.regimeTrack = nextRegime;
        if (prevRegime !== nextRegime) {
          st.regimeChanges.push({ year: evalYear, from: prevRegime, to: nextRegime });
          recordHighlight(st, { year: evalYear, kind: 'regime_change', from: prevRegime, to: nextRegime });
        }
        st.regimePainYearsRemaining = painYears;
        st.regimePainUntil = evalYear + painYears;
        applyEffects(st, {
          stability: -16 * FACTION_COUP_SCALE,
          economy: -10 * FACTION_COUP_SCALE,
          prestige: -10 * FACTION_COUP_SCALE,
        });
        st.factions[id] = 35;
        st.factionLowYears[id] = 0;
        delete st.activeUltimatums[id];
        coupResetsThisYear += 1;
        st.historyLog.push({ year: evalYear, kind: 'coup_reset', factionId: id, regime: nextRegime });
        recordHighlight(st, { year: evalYear, kind: 'coup_reset', factionId: id, regime: nextRegime });
      }
    }
  }

  return { triggeredUltimatums, lowFactionsBeforeCoup, coupResetsThisYear, clearedUltimatums };
}

function claimSingularitySlotInPlace(st, track, evalYear, geoState, worldRef) {
  if (track !== 'agi' && track !== 'superhuman') return false;
  const iso3 = st.iso3;
  const geoProp = track === 'agi' ? 'singularityAgi' : 'singularitySuperhuman';

  if (geoState && geoState[geoProp] != null && geoState[geoProp] !== iso3) {
    return false;
  }
  if (worldRef?.singularityHolders?.[track] != null && worldRef.singularityHolders[track] !== iso3) {
    return false;
  }

  if (geoState) {
    geoState[geoProp] = iso3;
    const geo = getWorldGeo();
    const pIdx = geo.idxByIso3[iso3];
    if (Number.isInteger(pIdx) && geoState.nations?.[pIdx]) {
      geoState.nations[pIdx].singularityMult = Math.max(
        Number(geoState.nations[pIdx].singularityMult ?? 1),
        SINGULARITY_POWER_MULT,
      );
    }
  }
  if (worldRef && typeof worldRef === 'object') {
    if (!worldRef.singularityHolders) {
      worldRef.singularityHolders = { agi: null, superhuman: null, starArk: null };
    }
    worldRef.singularityHolders[track] = iso3;
    const wn = worldRef.nations?.[iso3];
    if (wn) {
      if (!wn.singularityTrack) wn.singularityTrack = track;
      wn.singularityMult = Math.max(Number(wn.singularityMult ?? 1), SINGULARITY_POWER_MULT);
    }
  }

  // Never push into st.wonders (singularities do not consume the 2-wonder quota)
  if (!st.singularityTrack) st.singularityTrack = track;
  st.singularityMult = Math.max(Number(st.singularityMult ?? 1), SINGULARITY_POWER_MULT);
  st.prestige = Number(clamp(Number(st.prestige ?? 0) + 10, 0, 100).toFixed(4));
  st.historyLog.push({ year: evalYear, kind: 'singularity', track });
  recordHighlight(st, { year: evalYear, kind: 'singularity', track });
  return true;
}

function buildVictoryGeoAdapter(st, worldCtx, geoState, worldRef) {
  if (geoState && typeof geoState === 'object') {
    const holders = worldRef?.singularityHolders || worldCtx?.singularityHolders || {};
    return {
      ...geoState,
      powerRanks: Array.isArray(worldRef?.powerRanks) && worldRef.powerRanks.length > 0
        ? worldRef.powerRanks
        : (Array.isArray(worldCtx?.powerRanks) && worldCtx.powerRanks.length > 0 ? worldCtx.powerRanks : undefined),
      prosperityRanks: Array.isArray(worldRef?.prosperityRanks) && worldRef.prosperityRanks.length > 0
        ? worldRef.prosperityRanks
        : (Array.isArray(worldCtx?.prosperityRanks) && worldCtx.prosperityRanks.length > 0 ? worldCtx.prosperityRanks : undefined),
      singularityHolders: holders,
      singularityAgi: geoState.singularityAgi ?? holders.agi ?? null,
      singularitySuperhuman: geoState.singularitySuperhuman ?? holders.superhuman ?? null,
      singularityStarArk: worldRef?.singularityHolders?.starArk ?? geoState.singularityStarArk ?? holders.starArk ?? null,
      blocRankings: Array.isArray(worldRef?.blocRankings) ? worldRef.blocRankings : worldCtx?.blocRankings,
    };
  }
  return {
    powerRank: st.powerRank,
    prosperityRank: st.prosperityRank,
    singularityHolders: worldCtx?.singularityHolders || { agi: null, superhuman: null, starArk: null },
    singularityStarArk: worldCtx?.singularityHolders?.starArk ?? null,
    playerBlocId: st.blocId ?? null,
    playerIsVassal: Boolean(st.overlordIso3),
  };
}

/**
 * Advance a single CountryState by 1 simulation year.
 * @param {object} st
 * @param {object} [worldCtx]
 * @returns {{ dead: boolean, deathReason?: string | null, triggeredInertia: Array<object>, triggeredUltimatums: string[], scandalLeaked: boolean, bankrupt: boolean, projectCompleted?: object | null, singularitiesClaimed?: string[] }}
 */
function runDeterministicStages(st, worldCtx, cardMods) {
  const { evalYear, nextYear } = resolveEvalAndNextYear(st, worldCtx);
  st.year = evalYear;
  const era = getEra(evalYear);
  const techCap = getTechCap(evalYear);
  const nuclearWinter = clamp(worldCtx?.globalNuclearWinter ?? 0, 0, 100);
  const worldRef = worldCtx?.world && typeof worldCtx.world === 'object' ? worldCtx.world : null;
  const geoState = getBoundWorldGeo(worldRef) || worldCtx?.geoState || null;
  const geo = getWorldGeo();
  const pIdx = st.iso3 && geo.idxByIso3[st.iso3] !== undefined ? geo.idxByIso3[st.iso3] : -1;
  const countryMeta = pIdx >= 0 ? geo.countries[pIdx] : null;
  const geoNation = geoState && pIdx >= 0 ? geoState.nations?.[pIdx] ?? null : null;
  const mods = cardMods.mods || {};

  // Sync ranks and compute Top-10 bureaucracy drag (mitigated by mods.bureaucracy_relief)
  const powerRank = Number(worldCtx?.powerRank ?? st.powerRank ?? st.initPowerRank ?? 999);
  st.powerRank = powerRank;
  if (Number.isFinite(worldCtx?.prosperityRank)) {
    st.prosperityRank = worldCtx.prosperityRank;
  }
  if (Number.isFinite(worldCtx?.powerRank) || Number.isFinite(worldCtx?.prosperityRank)) {
    updateRankTelemetry(st, powerRank, st.prosperityRank, evalYear);
  }
  const rawDrag = powerRank >= 1 && powerRank <= 10 ? (11 - powerRank) * 0.06 : 0;
  const bureaucracyDrag = Number((rawDrag * (1 - clamp(Number(mods.bureaucracy_relief || 0), 0, 0.70))).toFixed(4));
  st.bureaucracyDrag = bureaucracyDrag;
  st.rank1Streak = powerRank === 1 ? (st.rank1Streak ?? 0) + 1 : 0;

  // 1. Evaluate compiled causal DAG (metric edges + 3 SIM_POLICIES slots; tech passive disabled)
  const dagDeltas = CAUSAL_GRAPH.evalStep(st);
  const rawSynergies = CAUSAL_GRAPH.evalSynergies(st, cardMods);
  st.activeSynergies = rawSynergies.map((s) => s.id);
  const activeSynergies = rawSynergies.map((s) => ({
    id: s.id,
    positive: Boolean(s.positive),
  }));

  const d = {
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

  for (const k of Object.keys(d)) {
    if (Number.isFinite(dagDeltas[k])) d[k] += dagDeltas[k];
  }

  // Add card annual deltas
  for (const [k, v] of Object.entries(cardMods.annual || {})) {
    if (k in d && Number.isFinite(v)) d[k] += v;
  }

  // Add 6 attenuated synergy deltas
  const synergyFactionDeltas = {};
  for (const syn of rawSynergies) {
    for (const [k, v] of Object.entries(syn.deltas || {})) {
      if (k in d && Number.isFinite(v)) d[k] += v;
    }
    for (const [fid, v] of Object.entries(syn.factionDeltas || {})) {
      synergyFactionDeltas[fid] = (synergyFactionDeltas[fid] ?? 0) + v;
    }
  }

  // Special rule-bender card conversions (sim/engine.py:1050-1066)
  const warsThisYear = Number(worldCtx?.warsThisYear ?? geoState?.warsThisYear ?? 0);
  const coupsThisYear = Number(worldCtx?.coupsThisYear ?? geoState?.coupsThisYear ?? 0);
  const revoltsThisYear = Number(worldCtx?.revoltsThisYear ?? geoState?.revoltsThisYear ?? 0);
  const aiBreakthroughs = Number(worldCtx?.aiTechBreakthroughsThisYear ?? geoState?.aiTechBreakthroughsThisYear ?? 0);
  const singAgiHolder = geoState?.singularityAgi ?? worldCtx?.singularityHolders?.agi ?? null;
  const singShHolder = geoState?.singularitySuperhuman ?? worldCtx?.singularityHolders?.superhuman ?? null;

  if (Number(mods.war_profiteer || 0) > 0) {
    d.treasury += warsThisYear * mods.war_profiteer * 1.4;
    d.swissFund += warsThisYear * mods.war_profiteer * 0.18;
  }
  if (Number(mods.turmoil_siphon || 0) > 0) {
    const turmoil = coupsThisYear + revoltsThisYear + warsThisYear * 0.5;
    d.treasury += turmoil * mods.turmoil_siphon * 1.15;
  }
  if (Number(mods.open_science_share || 0) > 0) {
    d.tech += aiBreakthroughs * mods.open_science_share * 0.35;
    if (singAgiHolder && singAgiHolder !== st.iso3) {
      d.tech += 0.45 * mods.open_science_share;
    }
    if (singShHolder && singShHolder !== st.iso3) {
      d.tech += 0.45 * mods.open_science_share;
    }
  }
  if (Number(mods.eco_export_rate || 0) > 0 && st.ecology > 55) {
    d.treasury += (st.ecology - 55) * mods.eco_export_rate;
  }
  if (Number(mods.le_tech_bonus || 0) > 0 && st.le > 72) {
    d.tech += (st.le - 72) * mods.le_tech_bonus;
  }

  // Bloc passive dividends (sim/engine.py:1069-1078)
  let isBlocLeader = false;
  let blocGdpShare = 0;
  let isVassalized = false;
  let vassalCount = 0;
  let sphereGdpShare = 0;
  let totalOverext = 0;
  let coastalPort = countryMeta ? Boolean(countryMeta.isCoastal) : !(st.resourceTag || []).includes('landlocked');

  if (geoState && geoNation) {
    st.blocId = geoNation.blocId ?? null;
    st.overlordIso3 = geoNation.overlordIdx >= 0
      ? (geoState.nations?.[geoNation.overlordIdx]?.iso3 ?? null)
      : null;
    isVassalized = geoNation.overlordIdx >= 0;

    const pb = geoNation.blocId ? geoState.blocs?.[geoNation.blocId] : null;
    if (pb && pb.active) {
      const coh = clamp(pb.cohesion ?? 0, 0, 100) / 100;
      blocGdpShare = Math.max(0, Number(pb.gdpShare ?? 0));
      d.treasury += blocGdpShare * 4.2 * coh * (1 + Number(mods.bloc_trade_bonus || 0));
      d.tech += 0.22 * coh;
      if (pb.leaderIdx === pIdx) {
        isBlocLeader = true;
        d.prestige += 0.45 * coh;
        if (pb.originalLeaderIso3 && pb.originalLeaderIso3 !== st.iso3 && !st.customBlocFounded) {
          st.playerUsurpedBloc = true;
        }
      }
    }

    coastalPort = hasCoastalAccess(geoState, pIdx);
    const isProxyHeavy = Number(st.victoryAcc.coupsSucceeded || 0)
      > Number(st.victoryAcc.puppetsWonWar || 0) * 1.4;
    const vRes = computeVassalTributeAndOverext(
      geoState,
      pIdx,
      mods,
      isProxyHeavy,
      { army: st.army, navy: st.navy },
    );
    totalOverext = vRes.garrison + vRes.overextTreasury;
    d.treasury += vRes.tribute - totalOverext + vRes.navalDividend + vRes.landDividend;
    d.tech += vRes.techSpillover;
    d.stability -= vRes.overextStab;
    d.happiness -= vRes.overextHappy;

    if (isVassalized) {
      d.treasury -= 2.4;
      d.prestige -= 0.35;
      d.liberty -= 0.25;
    }

    const rawVList = geoState.vassalsOf?.[pIdx] || [];
    for (let i = 0; i < rawVList.length; i += 1) {
      if (geoState.nations?.[rawVList[i]]?.status === 'active') vassalCount += 1;
    }
    const totGlobalGdp = Math.max(1, Number(geoState.totalGlobalGdp || 1));
    sphereGdpShare = computeSphereGdp(geoState, pIdx) / totGlobalGdp;
  } else {
    // Standalone stepCountryYear without geoState: apply naval/land trade-escort dividends
    const isIsland = countryMeta ? Boolean(countryMeta.isIsland) : (st.resourceTag || []).includes('island');
    if (VASSAL_BAL.NAVAL_TRADE_DIVIDEND > 0 && coastalPort && st.navy >= 45) {
      d.treasury += ((st.navy - 40) / 60) * VASSAL_BAL.NAVAL_TRADE_DIVIDEND;
    }
    if (VASSAL_BAL.LAND_CORRIDOR_DIVIDEND > 0 && !isIsland && st.army >= 48) {
      d.treasury += ((st.army - 42) / 58) * VASSAL_BAL.LAND_CORRIDOR_DIVIDEND;
    }
  }

  if (Number(st.victoryAcc.puppetsWonWar || 0) >= 8 && st.prestige < 28) {
    d.stability -= 1.15;
    d.happiness -= 0.90;
  }

  // Ongoing upkeep sink from drafted cards + completed wonders + active timed project
  const cardUpkeep = Number(cardMods.upkeep || 0);
  const wonderUpkeep = st.wonders.size * UPKEEP.WONDER_ANNUAL_UPKEEP;
  const projUpkeep = st.activeProject ? UPKEEP.PROJECT_ANNUAL_UPKEEP : 0;
  const totalUpkeep = cardUpkeep + wonderUpkeep + projUpkeep;
  d.treasury -= totalUpkeep;

  // Tech growth multiplier & soft attenuation on passive tech_gamble
  if (d.tech > 0 && Number(mods.tech_gain_mult || 0) > 0) {
    d.tech *= 1 + Number(mods.tech_gain_mult);
  }
  if (evalYear > TIMELINE.ERA2_YEAR && st.policies?.budgetFocus === 'tech_gamble') {
    const softCeil = 75 + getTechTrackSum(st) * 11 + Number(st.picksByPillar?.tech || 0) * 12;
    if (st.tech > softCeil && d.tech > 0) {
      d.tech = Math.max(0, d.tech - 1.55);
    }
  }

  d.economy -= bureaucracyDrag * 1.4;
  if (nuclearWinter > 0) {
    d.ecology -= nuclearWinter * 0.22;
    d.happiness -= nuclearWinter * 0.14;
  }

  // Regime transition pain window (exact 3 steps)
  const regimeDef = REGIME_DEFS[st.policies?.regimeTrack] || REGIME_DEFS.parliament;
  if (st.regimePainYearsRemaining > 0) {
    if (regimeDef.transitionPainDeltas) {
      for (const [k, v] of Object.entries(regimeDef.transitionPainDeltas)) {
        if (k in d && Number.isFinite(v)) {
          d[k] += v / 3;
        }
      }
    } else {
      d.stability -= 1.6;
      d.economy -= 1.0;
      d.treasury -= 1.2;
    }
    st.regimePainYearsRemaining -= 1;
  }

  // Apply metric deltas with >82 positive delta 0.55x high-end friction (sim/engine.py:1136-1140)
  for (const mk of FRICTION_METRIC_KEYS) {
    let dv = d[mk];
    const cur = Number(st[mk] ?? 50);
    if (dv > 0 && cur > HIGH_METRIC_FRICTION_THRESHOLD) {
      dv *= HIGH_METRIC_FRICTION_MULT;
    }
    st[mk] = Number(clamp(cur + dv, 0, 100).toFixed(4));
  }
  st.tech = Number(clamp(Number(st.tech ?? 50) + d.tech, 0, techCap).toFixed(4));

  // Army / Navy / Intel annual convergence (sim/engine.py:1142-1148)
  st.army = round2(clamp(Number(st.army ?? 30) + d.army + (st.military - Number(st.army ?? 30)) * 0.03, 0, 100));
  if (coastalPort) {
    const isNativeCoastal = countryMeta
      ? Boolean(countryMeta.isCoastal)
      : !(st.resourceTag || []).includes('landlocked');
    const navyCap = isNativeCoastal ? 100 : PORT_BORROW_NAVY_CAP;
    st.navy = round2(clamp(Number(st.navy ?? 0) + d.navy + (st.military * 0.9 - Number(st.navy ?? 0)) * 0.025, 0, navyCap));
  } else {
    st.navy = 0;
  }
  st.intel = round2(clamp(Number(st.intel ?? 25) + d.intel + (st.tech * 0.35 - Number(st.intel ?? 25)) * 0.02, 5, 100));
  if (d.swissFund !== 0) {
    st.swissFund = round2(clamp(Number(st.swissFund ?? 0) + d.swissFund, 0, 999));
  }

  // 2. Process due InertiaQueue items (treasury rolled into fiscal step for Era 3 conservation)
  const triggeredInertia = [];
  const remainingInertia = [];
  let inertiaTreasuryDelta = 0;
  for (const item of st.inertiaQueue || []) {
    if (Number(item?.targetYear) <= evalYear) {
      const rawDeltas = item.deltas || {};
      const nonTreasuryDeltas = {};
      for (const [k, v] of Object.entries(rawDeltas)) {
        if (k === 'treasury' && Number.isFinite(v)) {
          inertiaTreasuryDelta += v;
        } else {
          nonTreasuryDeltas[k] = v;
        }
      }
      applyEffects(st, nonTreasuryDeltas, item.factionDeltas || {});
      const copy = {
        ...item,
        deltas: { ...rawDeltas },
        factionDeltas: { ...(item.factionDeltas || {}) },
      };
      triggeredInertia.push(copy);
      st.historyLog.push({
        year: evalYear,
        kind: 'inertia',
        originYear: item.originYear,
        originKey: item.originKey,
        originTitle: item.originTitle,
      });
    } else {
      remainingInertia.push(item);
    }
  }
  st.inertiaQueue = remainingInertia;

  // 3. Orthogonal liberty < 25 redline with y <= 2028 early reform grace (sim/engine.py:1163-1176)
  if (st.liberty < LIBERTY_REDLINE) {
    if (evalYear > EARLY_LIBERTY_GRACE_END_YEAR) {
      st.lowLibertyStreak = (st.lowLibertyStreak ?? 0) + 1;
      applyEffects(st, { stability: -0.20, prestige: -0.28 });
      if (st.lowLibertyStreak >= 3) {
        st.flags.add('underground_revolt_active');
        applyEffects(st, { happiness: -0.22 });
      }
      if (st.lowLibertyStreak > 25) {
        const extraStab = -Math.min(0.55, Number(((st.lowLibertyStreak - 25) * 0.018).toFixed(4)));
        applyEffects(st, { stability: extraStab });
      }
    }
  } else {
    st.lowLibertyStreak = 0;
    if (st.liberty >= 35) {
      st.flags.delete('underground_revolt_active');
    }
  }

  // 4. High-support protest votes
  const protestActive = st.happiness > 75 || (st.rank1Streak ?? 0) >= 3;
  if (protestActive) {
    st.protestVotePressure = Number(clamp((st.happiness - 75) / 25 + (st.rank1Streak >= 3 ? 0.35 : 0), 0.1, 1).toFixed(3));
    st.flags.add('protest_votes_active');
    applyEffects(st, { stability: -0.4 });
  } else {
    st.protestVotePressure = 0;
    st.flags.delete('protest_votes_active');
  }

  // 5. Demographics & Catch-up GDP (with strict 1.6x FrontierPerCapita ceiling)
  stepDemographics(st, era, nuclearWinter);
  stepMacroEconomy(st, evalYear, era, worldCtx, bureaucracyDrag, nuclearWinter, mods);
  if (Number.isFinite(st.gdp) && (!Number.isFinite(st.peakGdp) || st.gdp > st.peakGdp)) {
    st.peakGdp = st.gdp;
    st.peakGdpYear = evalYear;
  }

  // 6. Normalized fiscal balance & recoverable 3-year debt bankruptcy
  const { bankrupt, netFiscal } = stepFiscalAndBankruptcy(
    st,
    evalYear,
    regimeDef,
    d.treasury,
    totalUpkeep,
    totalOverext,
    inertiaTreasuryDelta,
    bureaucracyDrag,
  );

  const worldVaultDeltas = st.policies?.budgetFocus === 'tax_haven'
    ? computeWorldVaultDeltas(st, cardMods)
    : null;

  // 6b. Update annual policy streak counters & passive earned UBI legislation
  if (st.policies?.budgetFocus === 'tax_haven') {
    st.taxHavenStreak = Number(st.taxHavenStreak ?? 0) + 1;
  } else {
    st.taxHavenStreak = 0;
  }
  if (st.policies?.diploStance === 'ally_bloc') {
    st.allyBlocYears = Number(st.allyBlocYears ?? 0) + 1;
  }
  if (!hasSetEntry(st.flags, 'ubi')) {
    if (
      st.policies?.budgetFocus === 'welfare'
      && Number(st.techLevels?.robotics ?? 0) >= UBI_WELFARE_MIN_ROBOTICS
      && Number(st.economy ?? 0) >= UBI_WELFARE_MIN_ECONOMY
    ) {
      st.welfareUbiStreak = Number(st.welfareUbiStreak ?? 0) + 1;
      if (st.welfareUbiStreak >= UBI_WELFARE_STREAK_YEARS) {
        st.flags.add('ubi');
        st.historyLog.push({ year: evalYear, kind: 'policy_ubi', via: 'welfare' });
      }
    } else {
      st.welfareUbiStreak = 0;
    }
  }
  st.techTrackSum = getTechTrackSum(st);

  return {
    netFiscal,
    bureaucracyDrag,
    activeSynergies,
    cardUpkeep,
    wonderUpkeep,
    projUpkeep,
    totalUpkeep,
    worldVaultDeltas,
    evalYear,
    nextYear,
    era,
    regimeDef,
    triggeredInertia,
    isBlocLeader,
    blocGdpShare,
    isVassalized,
    vassalCount,
    sphereGdpShare,
    totalOverext,
    bankrupt,
    synergyFactionDeltas,
    protestActive,
    coastalPort,
    nuclearWinter,
  };
}

/**
 * Deterministic single-year cabinet forecast sharing `runDeterministicStages`
 * with `stepCountryYear`. Clones `st`, never mutates `st` or World, and consumes zero RNG.
 * @param {object} st
 * @param {object} [worldCtx]
 * @returns {object}
 */
export function forecastCabinetYear(st, worldCtx = {}) {
  const clone = structuredClone(st);
  ensureStateCollections(clone);
  const preMetrics = {};
  for (const mk of METRIC_KEYS) {
    preMetrics[mk] = Number(clone[mk] ?? 50);
  }
  const inertiaHints = getPendingInertiaHints(clone);
  const cardMods = deriveCardMods(clone.ownedCards);
  const res = runDeterministicStages(clone, worldCtx, cardMods);
  const deltas = {};
  for (const mk of METRIC_KEYS) {
    deltas[mk] = Number((Number(clone[mk] ?? 50) - preMetrics[mk]).toFixed(4));
  }
  return {
    deltas,
    netFiscal: Number(res.netFiscal.toFixed(4)),
    bureaucracyDrag: res.bureaucracyDrag,
    activeSynergies: res.activeSynergies,
    inertiaHints,
    cardUpkeep: Number(res.cardUpkeep.toFixed(4)),
    wonderUpkeep: Number(res.wonderUpkeep.toFixed(4)),
    projUpkeep: Number(res.projUpkeep.toFixed(4)),
    totalUpkeep: Number(res.totalUpkeep.toFixed(4)),
    worldVaultDeltas: res.worldVaultDeltas,
  };
}

export function stepCountryYear(st, worldCtx = {}) {
  if (!st || typeof st !== 'object') {
    throw new Error('CountryState is required');
  }
  ensureStateCollections(st);
  if (st.dead) {
    return {
      dead: true,
      deathReason: st.deathReason ?? 'dissolved',
      triggeredInertia: [],
      triggeredUltimatums: [],
      scandalLeaked: false,
      bankrupt: false,
      projectCompleted: null,
      singularitiesClaimed: [],
    };
  }

  const { evalYear: previewYear } = resolveEvalAndNextYear(st, worldCtx);
  const worldRef = worldCtx?.world && typeof worldCtx.world === 'object' ? worldCtx.world : null;
  const geoState = getBoundWorldGeo(worldRef) || worldCtx?.geoState || null;
  const geo = getWorldGeo();
  const pIdx = st.iso3 && geo.idxByIso3[st.iso3] !== undefined ? geo.idxByIso3[st.iso3] : -1;
  const geoNation = geoState && pIdx >= 0 ? geoState.nations?.[pIdx] ?? null : null;

  const stepRng = worldCtx?.rng && typeof worldCtx.rng.chance === 'function'
    ? worldCtx.rng
    : makeRng(((Number(st.rngSeed ?? 1)) ^ Math.imul(previewYear, 2654435761)) >>> 0);

  // Derive card mods once per year (annual yields, upkeep, 23 mods, 22 lane synergies)
  const cardMods = deriveCardMods(st.ownedCards);
  const mods = cardMods.mods || {};

  // Sync live army/navy into geoNation before evaluating deterministic dividends
  if (geoState && geoNation) {
    geoNation.army = st.army;
    geoNation.navy = st.navy;
    geoNation.vassalTributeMult = 1 + Number(mods.vassal_tribute_mult || 0);
  }

  const {
    evalYear,
    nextYear,
    era,
    regimeDef,
    triggeredInertia,
    isBlocLeader,
    blocGdpShare,
    isVassalized,
    vassalCount,
    sphereGdpShare,
    totalOverext,
    bankrupt,
    synergyFactionDeltas,
    protestActive,
    coastalPort,
    bureaucracyDrag,
    totalUpkeep,
    nuclearWinter,
  } = runDeterministicStages(st, worldCtx, cardMods);

  // 7. Black-money scandal leak evaluation (2-year cooldown + SIM_BALANCE scale step)
  let scandalLeaked = false;
  const leakProb = computeScandalLeakProb(st);
  const scandalCooldownOk = st.lastScandalYear === null || evalYear - st.lastScandalYear >= SCANDAL_COOLDOWN_YEARS;
  if (leakProb > 0 && scandalCooldownOk && stepRng.chance(leakProb)) {
    scandalLeaked = true;
    st.lastScandalYear = evalYear;
    const ledgerCount = st.secretLedger.length;
    const leakScale = computeScandalLeakScale(ledgerCount);
    const leakPenalty = computeScandalLeakPenalty(ledgerCount);
    applyEffects(st, leakPenalty);
    st.flags.add('scandal_exposed');
    st.historyLog.push({
      year: evalYear,
      kind: 'scandal_leak',
      ledgerCount,
      scale: leakScale,
      penalty: leakPenalty,
    });
  }

  // 8. Active timed card project progression (via card_draft.js stepActiveProject)
  const starArkTarget = worldRef;
  const projectStep = stepActiveProject(st, cardMods, starArkTarget);
  let projectCompleted = null;
  if (projectStep?.completed) {
    projectCompleted = projectStep;
    const projId = projectStep.wonderId || projectStep.cardId;
    st.historyLog.push({
      year: evalYear,
      kind: 'secret_project_complete',
      projectId: projId,
      project: projId,
      cardId: projectStep.cardId,
    });
    recordHighlight(st, {
      year: evalYear,
      kind: 'secret_project_complete',
      projectId: projId,
      project: projId,
      cardId: projectStep.cardId,
    });
    if (projectStep.starArkClaimed) {
      if (worldRef) {
        if (!worldRef.singularityHolders) {
          worldRef.singularityHolders = { agi: null, superhuman: null, starArk: null };
        }
        worldRef.singularityHolders.starArk = st.iso3;
      }
      if (geoState && geoState.singularityStarArk == null) {
        geoState.singularityStarArk = st.iso3;
      }
    }
  }

  // 8b. Exclusive singularity unlock check (AGI / Superhuman, 4x mult, never added to st.wonders)
  const updatedCardMods = projectCompleted ? deriveCardMods(st.ownedCards) : cardMods;
  const singularitiesClaimed = [];
  if (geoState || worldRef || worldCtx?.singularityHolders) {
    const checkGeo = buildVictoryGeoAdapter(st, worldCtx, geoState, worldRef);
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const unlocked = checkPlayerSingularityUnlock(st, checkGeo, updatedCardMods);
      if (!unlocked) break;
      const ok = claimSingularitySlotInPlace(st, unlocked, evalYear, geoState, worldRef);
      if (!ok) break;
      singularitiesClaimed.push(unlocked);
      if (unlocked === 'agi') checkGeo.singularityAgi = st.iso3;
      if (unlocked === 'superhuman') checkGeo.singularitySuperhuman = st.iso3;
    }
  }

  // 8c. PC natural recovery (1..3/yr, clamped 0..10)
  const pcRegenBase = regimeDef.pcRecovery ?? 2;
  const pcMod = st.stability < 25 ? -1 : (st.stability >= 75 ? 1 : 0);
  const pcGain = clamp(pcRegenBase + pcMod, 1, 3);
  st.pc = clamp(Math.round(Number(st.pc ?? 0) + pcGain), 0, 10);

  // 9. Factions & 2-year < 20 ultimatums (scaled by FACTION_COUP_SCALE, never annexes)
  const {
    triggeredUltimatums,
    lowFactionsBeforeCoup,
    coupResetsThisYear,
    clearedUltimatums,
  } = stepFactionsAndUltimatums(st, evalYear, synergyFactionDeltas, protestActive, stepRng);

  // Mid-century comeback telemetry snapshot (2050)
  if (evalYear === 2050) {
    if (
      st.stability < 52
      || st.bankruptCount >= 1
      || isVassalized
      || st.powerRank > Number(st.initPowerRank ?? 193) + 8
      || st.treasury < 12
    ) {
      st.wasBehind2050 = true;
    }
  }

  // 10. Survival & collapse checks (ZERO annexation death; 6y stability <= 2 + 40% nuclear retaliation)
  if (st.stability <= COLLAPSE_STABILITY_THRESHOLD) {
    st.zeroStabilityStreak = (st.zeroStabilityStreak ?? 0) + 1;
  } else {
    st.zeroStabilityStreak = 0;
  }

  if (worldCtx?.nuked === true) {
    st.dead = true;
    st.deathReason = 'nuked';
  } else if (st.seaLevelRisk && evalYear >= 2070 && !hasSeaLevelSurvival(st)) {
    st.dead = true;
    st.deathReason = 'submerged';
  } else if (evalYear > TIMELINE.ERA2_YEAR && st.zeroStabilityStreak >= COLLAPSE_STABILITY_STREAK) {
    const lowFactions = FACTION_IDS.filter((id) => st.factions[id] < FACTION_ULTIMATUM_THRESHOLD).length;
    const meltdown = st.happiness < 32
      || st.bankruptCount >= 2
      || lowFactions >= 2
      || lowFactionsBeforeCoup >= 2
      || coupResetsThisYear >= 2;
    if (meltdown) {
      const nukeRetaliate =
        Number(st.victoryAcc.puppetsWonWar || 0) >= 6
        && (Boolean(st.hasNukes) || nuclearWinter > 0)
        && st.prestige < 32
        && stepRng.chance(COLLAPSE_NUKE_RETALIATION_PROB);
      st.dead = true;
      st.deathReason = nukeRetaliate ? 'nuked' : 'dissolved';
    }
  }

  if (!st.dead) {
    if (bankrupt) {
      st.crisisSurvived = Number(st.crisisSurvived ?? 0) + 1;
      recordHighlight(st, { year: evalYear, kind: 'bankruptcy', bankruptCount: st.bankruptCount });
    }
    if (clearedUltimatums > 0) {
      st.crisisSurvived = Number(st.crisisSurvived ?? 0) + clearedUltimatums;
    }
  }

  // 11. Annual victory ledger & live mini-progress snapshot
  const diplo = st.policies?.diploStance ?? 'neutral';
  const warsCount = Number(geoNation?.warsFought ?? st.warsFought ?? 0);
  recordAnnualVictoryLedger(st.victoryAcc, st, {
    vassalCount,
    sphereGdpShare,
    isBlocLeader,
    blocGdpShare,
    isAtPeace: (diplo === 'neutral' || diplo === 'ally_bloc') && warsCount === 0,
    isVassalized,
    prospRank: Number(st.prosperityRank ?? 0),
  });
  st.lastVictorySnapshot = evaluateVictory(
    st,
    st.victoryAcc,
    updatedCardMods,
    buildVictoryGeoAdapter(st, worldCtx, geoState, worldRef),
  );

  // Record era stamps and year marks
  if ((evalYear === 2026 || evalYear === 2060) && !st.eraStamps.some((s) => s.year === evalYear)) {
    st.eraStamps.push({
      era,
      year: evalYear,
      gdp: st.gdp,
      pop: st.pop,
      tech: st.tech,
      regime: st.policies.regimeTrack,
    });
  }
  st.yearMarks.push({
    year: evalYear,
    era,
    economy: Number(st.economy.toFixed(1)),
    stability: Number(st.stability.toFixed(1)),
    happiness: Number(st.happiness.toFixed(1)),
    tech: Number(st.tech.toFixed(1)),
    bankrupt,
  });
  if (st.yearMarks.length > 110) {
    st.yearMarks.shift();
  }

  // Clear stale pendingDraft when advancing into a new year
  if (st.pendingDraft && Number(st.pendingDraft.year) < nextYear) {
    st.pendingDraft = null;
  }

  st.year = nextYear;
  return {
    dead: st.dead,
    deathReason: st.deathReason,
    triggeredInertia,
    triggeredUltimatums,
    scandalLeaked,
    bankrupt,
    projectCompleted,
    singularitiesClaimed,
  };
}

/**
 * Aggregate pending InertiaQueue records grouped by target metric for UI arrow hints.
 * @param {object} st
 * @returns {Record<string, { netDelta: number, items: Array<object> }>}
 */
export function getPendingInertiaHints(st) {
  const hints = {};
  for (const key of [...METRIC_KEYS, 'treasury']) {
    hints[key] = { netDelta: 0, items: [] };
  }
  const queue = Array.isArray(st?.inertiaQueue) ? [...st.inertiaQueue] : [];
  queue.sort((a, b) => Number(a?.targetYear ?? 0) - Number(b?.targetYear ?? 0));

  for (const item of queue) {
    if (!item || !item.deltas) continue;
    for (const [metric, delta] of Object.entries(item.deltas)) {
      if (!Number.isFinite(delta) || delta === 0) continue;
      if (!hints[metric]) {
        hints[metric] = { netDelta: 0, items: [] };
      }
      hints[metric].netDelta = Number((hints[metric].netDelta + delta).toFixed(4));
      hints[metric].items.push({
        targetYear: item.targetYear,
        originYear: item.originYear,
        originKey: item.originKey,
        originTitle: item.originTitle,
        delta,
      });
    }
  }
  return hints;
}

/**
 * Convert CountryState into a JSON-safe deep-cloned snapshot (Sets converted to arrays,
 * full lossless preservation of all sim-v3.9 draft, project, geo, fiscal, and victory fields).
 * @param {object} st
 * @returns {object}
 */
export function serializeCountryState(st) {
  const base = structuredClone({
    ...st,
    flags: undefined,
    wonders: undefined,
    onceFired: undefined,
    pendingDraft: undefined,
    activeProject: undefined,
    victoryAcc: undefined,
    lastVictorySnapshot: undefined,
  });
  return {
    ...base,
    ownedCards: Array.isArray(st.ownedCards) ? [...st.ownedCards] : [],
    picksByPillar: st.picksByPillar ? { ...st.picksByPillar } : createEmptyDraftState().picksByPillar,
    lastDraftYear: Number.isFinite(Number(st.lastDraftYear)) ? Number(st.lastDraftYear) : 1995,
    lastDraftYearByPillar: st.lastDraftYearByPillar
      ? { ...st.lastDraftYearByPillar }
      : createEmptyDraftState().lastDraftYearByPillar,
    discardCooldown: st.discardCooldown ? structuredClone(st.discardCooldown) : {},
    pityStreak: Number.isFinite(Number(st.pityStreak)) ? Math.max(0, Math.floor(Number(st.pityStreak))) : 0,
    pendingDraft: clonePendingDraft(st.pendingDraft),
    activeProject: cloneActiveProject(st.activeProject),
    sinkCooldownUntil: Number(st.sinkCooldownUntil ?? 0),
    sinkUses: Number(st.sinkUses ?? 0),
    sinkBonusByAxis: st.sinkBonusByAxis ? { ...st.sinkBonusByAxis } : {},
    bondCooldownUntil: Number(st.bondCooldownUntil ?? 0),
    bondsIssued: Number(st.bondsIssued ?? 0),
    actionCooldownUntil: Number(st.actionCooldownUntil ?? 0),
    customBlocFounded: Boolean(st.customBlocFounded),
    playerUsurpedBloc: Boolean(st.playerUsurpedBloc),
    wasBehind2050: Boolean(st.wasBehind2050),
    blocId: st.blocId ?? null,
    overlordIso3: st.overlordIso3 ?? null,
    victoryAcc: cloneVictoryAccumulator(st.victoryAcc),
    lastVictorySnapshot: st.lastVictorySnapshot ? structuredClone(st.lastVictorySnapshot) : null,
    flags: Array.from(st.flags || []),
    wonders: Array.from(st.wonders || []),
    onceFired: Array.from(st.onceFired || []),
  };
}

/**
 * Restore a serialized snapshot back into a live independent CountryState with Set instances
 * and full lossless hydration of all sim-v3.9 fields (backfilling defaults for legacy snapshots).
 * @param {object} snapshot
 * @returns {object}
 */
export function restoreCountryState(snapshot) {
  const cloned = structuredClone(snapshot);
  ensureStateCollections(cloned);
  return cloned;
}
