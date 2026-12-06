/**
 * Single-country annual simulation engine (Tier 0/1/2 state, catch-up GDP + 1.6x cap,
 * normalized treasury/debt, policy constraints, causal DAG + 12 synergies + InertiaQueue,
 * orthogonal liberty < 25 redline, 4 opposing faction pairs, Top-10 brake, and survival checks).
 */

import { makeRng } from '../rng.js';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { histVal } from '../data/world_history.js';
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
import { TECH_TRACK_IDS } from '../data/techs.js';
import {
  POLICY_CAUSAL_EFFECTS,
  WORLD_VAULT_MIN_STREAK,
  compileCausalGraph,
  getTechTrackSum,
  getTechCostDiscount,
  getTechUpgradeCost,
} from '../data/causal_graph.js';

export {
  WORLD_VAULT_MIN_STREAK,
  getTechTrackSum,
  getTechCostDiscount,
  getTechUpgradeCost,
};

export const METRIC_KEYS = [
  'economy',
  'happiness',
  'liberty',
  'stability',
  'tech',
  'military',
  'prestige',
  'ecology',
];

export const ANNUAL_REVENUE_BASE = 100;
export const DEBT_BANKRUPTCY_RATIO = 1.8;
export const DEBT_BANKRUPTCY_STREAK = 3;
export const LIBERTY_REDLINE = 25;
export const SWISS_COOLDOWN_YEARS = 2;
export const SCANDAL_LEAK_BASE_PENALTY = Object.freeze({
  prestige: -6,
  stability: -5,
  happiness: -4,
});
export const SCANDAL_LEAK_SCALE_STEP = 0.25;
export const SCANDAL_LEAK_MAX_SCALE = 2.0;
export const TAX_HAVEN_FLIGHT_MIN_STREAK = 3;
export const TAX_HAVEN_FLIGHT_INERTIA = Object.freeze({
  treasury: -2.0,
  economy: -0.5,
  years: 2,
});
export const UBI_POLICY_COST = Object.freeze({
  pc: 4,
  treasury: 32,
  minRoboticsLevel: 2,
});
export const UBI_WELFARE_STREAK_YEARS = 3;
export const UBI_WELFARE_MIN_ECONOMY = 55;
export const RUSH_PROJECT_COST = Object.freeze({
  pc: 4,
  treasury: 28,
  progressYears: 2,
  cooldownYears: 2,
});

const SEA_LEVEL_SURVIVAL_FLAGS = [
  'cloud_nation',
  'digital_ark',
  'super_seawall',
  'floating_city',
  'star_ark_complete',
  'space_elevator_complete',
  'star_ark',
  'space_elevator',
];
const SEA_LEVEL_SURVIVAL_WONDERS = ['space_elevator', 'star_ark'];

const CAUSAL_GRAPH = compileCausalGraph();

function clamp(val, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

function getEra(year) {
  if (year < 2026) return 1;
  if (year < 2060) return 2;
  return 3;
}

function getTechCap(year) {
  return year >= 2026 ? 200 : 100;
}

function hasSetEntry(collection, item) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(item);
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function computeInitRankMaps() {
  const powerScored = COUNTRIES_193.map((c) => {
    const m = c.init2000;
    const baseMass = Math.pow(Math.max(1, m.gdp), 0.55) * Math.pow(Math.max(1, m.pop), 0.18);
    const techMul = 1 + (m.tech / 100) * 0.3;
    const stabMul = 0.7 + (m.stability / 100) * 0.35;
    return { iso3: c.iso3, score: baseMass * techMul * stabMul };
  }).sort((a, b) => b.score - a.score);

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
}

/**
 * Apply metric, resource, flag, and faction deltas safely with canonical clamping.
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
    if (Number.isFinite(effects.treasury)) {
      applyTreasuryDelta(st, effects.treasury);
    }
    if (Number.isFinite(effects.cumulativeDebt)) {
      st.cumulativeDebt = Math.max(0, Number(st.cumulativeDebt ?? 0) + effects.cumulativeDebt);
    }
    if (Number.isFinite(effects.pc)) {
      st.pc = clamp(Math.round(Number(st.pc ?? 0) + effects.pc), 0, 10);
    }
    if (Number.isFinite(effects.swissFund)) {
      st.swissFund = clamp(Math.round(Number(st.swissFund ?? 0) + effects.swissFund), 0, 999);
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
 * @param {object} st
 * @returns {number}
 */
export function computeScandalLeakProb(st) {
  const count = Array.isArray(st?.secretLedger) ? st.secretLedger.length : 0;
  if (count <= 0) return 0;
  const liberty = clamp(st?.liberty ?? 50, 0, 100);
  const libertyFactor = 0.75 + (liberty / 100) * 0.5;
  const raw = (1 - Math.pow(0.90, count)) * libertyFactor;
  return Number(clamp(raw, 0.01, 0.95).toFixed(6));
}

/**
 * Compute scandal leak severity multiplier from secretLedger entry count, capped at 2.0x.
 * Formula: min(2.0, 1 + max(0, ledgerLen - 1) * 0.25).
 * @param {number} ledgerLen
 * @returns {number}
 */
export function computeScandalLeakScale(ledgerLen) {
  const count = Math.max(0, Math.floor(Number(ledgerLen ?? 0)));
  if (count <= 0) return 1.0;
  return Number(Math.min(SCANDAL_LEAK_MAX_SCALE, 1 + Math.max(0, count - 1) * SCANDAL_LEAK_SCALE_STEP).toFixed(4));
}

/**
 * Compute rounded integer metric penalties applied when a secretLedger scandal leaks.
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
    prestige: -Math.round(Math.abs(SCANDAL_LEAK_BASE_PENALTY.prestige) * scale),
    stability: -Math.round(Math.abs(SCANDAL_LEAK_BASE_PENALTY.stability) * scale),
    happiness: -Math.round(Math.abs(SCANDAL_LEAK_BASE_PENALTY.happiness) * scale),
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
 * Return remaining cooldown years before accelerateSecretProject can succeed again.
 * @param {object} state
 * @returns {number}
 */
export function getRushCooldownRemaining(state) {
  const until = Number(state?.rushCooldownUntil ?? 0);
  const year = Number(state?.year ?? 0);
  if (!Number.isFinite(until) || !Number.isFinite(year)) return 0;
  return Math.max(0, until - year);
}

/**
 * Create an initial CountryState at year 2000 for any of the 193 UN member states.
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
    secretProject: 'none',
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

    year: 2000,
    rngSeed: safeRng.int(1, 0x7FFFFFFF),
    classroomMode: Boolean(opts.classroomMode),
    isPeer: Boolean(opts.isPeer),

    // Tier 0 rigid resources
    treasury: Math.round(85 + (init.economy / 100) * 30),
    cumulativeDebt: Math.round(clamp(35 - init.economy * 0.25, 10, 40)),
    pc: 5,
    swissFund: Math.round(clamp(18 - init.liberty * 0.12, 5, 22)),
    gdp: init.gdp,
    pop: init.pop,
    gdpPpp: init.gdpPpp,
    le: init.le,
    urban: init.urban,
    birthRate: Number.isFinite(birthRate2000) && birthRate2000 > 0 ? birthRate2000 : 15,

    // Tier 1 macro metrics
    economy: init.economy,
    happiness: init.happiness,
    liberty: init.liberty,
    stability: init.stability,
    tech: init.tech,
    military: init.military,
    prestige: init.prestige,
    ecology: init.ecology,

    // Tier 2 institutional & tracking
    policies,
    diploCooldownUntil: 2000,
    swissCooldownUntil: 0,
    rushCooldownUntil: 0,
    regimePainUntil: 2000,
    regimePainYearsRemaining: 0,
    secretProgress: 0,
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
 * Enforce hard policy slot costs, cooldowns, era/tech gates, and secret-project resets.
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
  if (slot === 'secretProject' && value !== 'none') {
    if ((value === 'nuke' && st.hasNukes) || hasSetEntry(st.wonders, value)) {
      return { ok: false, reason: 'already_completed' };
    }
  }

  const year = Number(st.year ?? 2000);
  if (year < (optDef.minYear ?? 2000)) {
    return { ok: false, reason: 'era_locked' };
  }
  if (optDef.requiredTech) {
    for (const [track, reqLvl] of Object.entries(optDef.requiredTech)) {
      if (Number(st.techLevels?.[track] ?? 0) < reqLvl) {
        return { ok: false, reason: 'tech_locked' };
      }
    }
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
  if (slotDef.resetOnSwitch) {
    st.secretProgress = 0;
    if (value === 'nuke') {
      st.secretLedger.push({
        year,
        amount: 0,
        type: 'nuke',
        project: 'nuke',
        kind: 'nuke',
        reasonKey: 'secret.nuke_program_started',
      });
    }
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
  st.swissFund = Math.max(0, current - amount);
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
 * Check whether the player can enact Universal Basic Income (UBI) legislation to avert silicon_job_steal.
 * @param {object} st
 * @returns {{ ok: boolean, reason: string | null, pcCost: number, treasuryCost: number }}
 */
export function canEnactUbi(st) {
  const pcCost = UBI_POLICY_COST.pc;
  const treasuryCost = UBI_POLICY_COST.treasury;
  if (!st || st.dead) {
    return { ok: false, reason: 'dead_state', pcCost, treasuryCost };
  }
  if (hasSetEntry(st.flags, 'ubi')) {
    return { ok: false, reason: 'already_enacted', pcCost, treasuryCost };
  }
  if (Number(st.techLevels?.robotics ?? 0) < UBI_POLICY_COST.minRoboticsLevel) {
    return { ok: false, reason: 'tech_locked', pcCost, treasuryCost };
  }
  if (Number(st.pc ?? 0) < pcCost) {
    return { ok: false, reason: 'insufficient_pc', pcCost, treasuryCost };
  }
  if (Number(st.treasury ?? 0) < treasuryCost) {
    return { ok: false, reason: 'insufficient_treasury', pcCost, treasuryCost };
  }
  return { ok: true, reason: null, pcCost, treasuryCost };
}

/**
 * Enact UBI legislation, consuming PC + treasury and granting the 'ubi' flag.
 * @param {object} st
 * @returns {{ ok: boolean, reason: string | null, pcCost: number, treasuryCost: number }}
 */
export function enactUbiPolicy(st) {
  const check = canEnactUbi(st);
  if (!check.ok) return check;
  ensureStateCollections(st);
  const year = Number(st.year ?? 2000);
  st.pc = clamp(Math.round(Number(st.pc ?? 0) - check.pcCost), 0, 10);
  st.treasury = Number(Math.max(0, Number(st.treasury ?? 0) - check.treasuryCost).toFixed(2));
  st.flags.add('ubi');
  applyEffects(
    st,
    { happiness: 4, stability: 3, economy: -1.5 },
    { workers: 8, tradition: 3, capitalists: -6 },
  );
  st.historyLog.push({ year, kind: 'policy_ubi' });
  return { ok: true, reason: null, pcCost: check.pcCost, treasuryCost: check.treasuryCost };
}

function completeSecretProject(st, projectId, evalYear) {
  if (projectId === 'nuke') {
    st.hasNukes = true;
    st.nukeStatus = 'declared';
    st.flags.add('nuke_complete');
  } else {
    st.wonders.add(projectId);
    st.flags.add(`${projectId}_complete`);
  }
  st.policies.secretProject = 'none';
  st.secretProgress = 0;
  st.historyLog.push({
    year: evalYear,
    kind: 'secret_project_complete',
    projectId,
    project: projectId,
  });
  recordHighlight(st, {
    year: evalYear,
    kind: 'secret_project_complete',
    projectId,
    project: projectId,
  });
}

/**
 * Check whether the active secret project can be accelerated with PC + treasury.
 * @param {object} st
 * @returns {{ ok: boolean, reason: string | null, projectId?: string, pcCost: number, treasuryCost: number, progressGain?: number, cooldownRemaining: number, cooldownUntil?: number }}
 */
export function canAccelerateSecretProject(st) {
  const pcCost = RUSH_PROJECT_COST.pc;
  const treasuryCost = RUSH_PROJECT_COST.treasury;
  if (!st || st.dead) {
    return { ok: false, reason: 'dead_state', pcCost, treasuryCost, cooldownRemaining: 0 };
  }
  const projectId = st.policies?.secretProject;
  const optDef = projectId ? POLICY_SLOTS.secretProject.options?.[projectId] : null;
  if (!projectId || projectId === 'none' || !optDef?.durationYears) {
    return { ok: false, reason: 'no_active_project', pcCost, treasuryCost, cooldownRemaining: 0 };
  }
  if ((projectId === 'nuke' && st.hasNukes) || (projectId !== 'nuke' && hasSetEntry(st.wonders, projectId))) {
    return { ok: false, reason: 'already_completed', projectId, pcCost, treasuryCost, cooldownRemaining: 0 };
  }
  const cooldownRemaining = getRushCooldownRemaining(st);
  if (cooldownRemaining > 0) {
    return {
      ok: false,
      reason: 'rush_cooldown',
      projectId,
      pcCost,
      treasuryCost,
      cooldownRemaining,
      cooldownUntil: Number(st.rushCooldownUntil ?? 0),
    };
  }
  if (Number(st.pc ?? 0) < pcCost) {
    return { ok: false, reason: 'insufficient_pc', projectId, pcCost, treasuryCost, cooldownRemaining: 0 };
  }
  if (Number(st.treasury ?? 0) < treasuryCost) {
    return { ok: false, reason: 'insufficient_treasury', projectId, pcCost, treasuryCost, cooldownRemaining: 0 };
  }
  const progressGain = Number(((100 / optDef.durationYears) * RUSH_PROJECT_COST.progressYears).toFixed(4));
  return {
    ok: true,
    reason: null,
    projectId,
    pcCost,
    treasuryCost,
    progressGain,
    cooldownRemaining: 0,
  };
}

/**
 * Spend PC + treasury to advance the active secret project by 2 years of progress (2-year cooldown).
 * @param {object} st
 * @returns {{ ok: boolean, reason: string | null, projectId?: string, completed?: boolean, progress?: number, pcCost: number, treasuryCost: number, cooldownRemaining?: number, cooldownUntil?: number }}
 */
export function accelerateSecretProject(st) {
  const check = canAccelerateSecretProject(st);
  if (!check.ok) return check;
  ensureStateCollections(st);
  const year = Number(st.year ?? 2000);
  const { projectId, pcCost, treasuryCost, progressGain } = check;
  st.pc = clamp(Math.round(Number(st.pc ?? 0) - pcCost), 0, 10);
  st.treasury = Number(Math.max(0, Number(st.treasury ?? 0) - treasuryCost).toFixed(2));
  st.rushCooldownUntil = year + RUSH_PROJECT_COST.cooldownYears;
  st.secretProgress = clamp(Number(st.secretProgress ?? 0) + progressGain, 0, 100);
  st.historyLog.push({
    year,
    kind: 'project_rush',
    projectId,
    project: projectId,
    progressAfter: Number(st.secretProgress.toFixed(1)),
  });
  let completed = false;
  if (st.secretProgress >= 100) {
    completeSecretProject(st, projectId, year);
    completed = true;
  }
  return {
    ok: true,
    reason: null,
    projectId,
    completed,
    progress: st.secretProgress,
    pcCost,
    treasuryCost,
    cooldownUntil: st.rushCooldownUntil,
  };
}

export function hasSeaLevelSurvival(st) {
  for (const flag of SEA_LEVEL_SURVIVAL_FLAGS) {
    if (hasSetEntry(st.flags, flag)) return true;
  }
  for (const wonder of SEA_LEVEL_SURVIVAL_WONDERS) {
    if (hasSetEntry(st.wonders, wonder)) return true;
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

  // Target life expectancy evolves with economy, ecology, and biotech
  const targetLe = clamp(
    55 + (st.economy * 0.16) + (st.happiness * 0.08) + (st.ecology * 0.06) + biotechLvl * 3.5 + (hasImmortality ? 12 : 0) - nuclearWinter * 0.25,
    38,
    118,
  );
  st.le = Number(clamp(Number(st.le ?? 70) + (targetLe - Number(st.le ?? 70)) * 0.08, 35, 120).toFixed(2));

  // Demographic transition for birthRate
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

  const popRate = clamp((st.birthRate - deathRate) / 1000, -0.05, era === 1 ? 0.035 : 0.04);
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
  const curYear = Number.isFinite(Number(st.year)) ? Number(st.year) : 2000;
  if (!Number.isFinite(Number(st.swissCooldownUntil))) {
    st.swissCooldownUntil = 0;
  } else {
    st.swissCooldownUntil = Number(st.swissCooldownUntil);
  }
  if (!Number.isFinite(Number(st.rushCooldownUntil))) {
    st.rushCooldownUntil = 0;
  } else {
    st.rushCooldownUntil = Number(st.rushCooldownUntil);
  }
  if (!Number.isFinite(Number(st.taxHavenStreak))) {
    st.taxHavenStreak = 0;
  } else {
    st.taxHavenStreak = Math.max(0, Math.round(Number(st.taxHavenStreak)));
  }
  if (!Number.isFinite(Number(st.allyBlocYears))) {
    st.allyBlocYears = 0;
  } else {
    st.allyBlocYears = Math.max(0, Math.round(Number(st.allyBlocYears)));
  }
  if (!Number.isFinite(Number(st.welfareUbiStreak))) {
    st.welfareUbiStreak = 0;
  } else {
    st.welfareUbiStreak = Math.max(0, Math.round(Number(st.welfareUbiStreak)));
  }
  if (!Number.isFinite(Number(st.lastTechUpgradeYear))) {
    st.lastTechUpgradeYear = 2026;
  } else {
    st.lastTechUpgradeYear = Number(st.lastTechUpgradeYear);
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

  const baseInit = COUNTRIES_BY_ISO3[st.iso3]?.init2000;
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

function stepMacroEconomy(st, evalYear, era, worldCtx, bureaucracyDrag, nuclearWinter) {
  const safePop = Math.max(100, st.pop);
  const rawFrontier = Number(worldCtx?.frontierPerCapita);
  const fallbackFrontier = 50_000 * Math.pow(1.015, Math.max(0, evalYear - 2000));
  const frontierPerCapita = Number.isFinite(rawFrontier) && rawFrontier >= 1 ? rawFrontier : fallbackFrontier;

  const currentPerCapita = st.gdp / safePop;
  const econBase = -0.02 + (clamp(st.economy, 0, 100) / 100) * 0.07;

  let catchupBonus = 0;
  if (currentPerCapita < frontierPerCapita) {
    const gapRatio = clamp((frontierPerCapita - currentPerCapita) / frontierPerCapita, 0, 1);
    const maxCatchup = era === 1 ? 0.06 : (era === 2 ? 0.13 : 0.16);
    const readiness = clamp(0.35 + 0.35 * (st.stability / 100) + 0.30 * (Math.min(st.tech, 100) / 100), 0.2, 1.0);
    catchupBonus = maxCatchup * Math.pow(gapRatio, 0.8) * readiness;
  }

  const techBoost = era >= 2 && st.tech > 60 ? clamp((st.tech - 60) * 0.00025, 0, 0.025) : 0;
  const stabMod = st.stability >= 50
    ? ((st.stability - 50) / 50) * 0.008
    : -((50 - st.stability) / 50) * 0.04;
  const warPenalty = hasSetEntry(st.flags, 'at_war') ? 0.025 : 0;
  const winterPenalty = nuclearWinter * 0.0012;
  const dragGdp = bureaucracyDrag * 0.03;

  const growthRate = clamp(
    econBase + catchupBonus + techBoost + stabMod - warPenalty - winterPenalty - dragGdp,
    -0.25,
    0.22,
  );

  const maxGdp = Math.floor(safePop * frontierPerCapita * 1.6);
  const rawNextGdp = st.gdp * (1 + growthRate);
  st.gdp = Math.max(1, Math.min(maxGdp, Math.round(rawNextGdp)));
  st.gdpPpp = Math.round(st.gdp / safePop);
  st.lastGdpGrowth = Number(growthRate.toFixed(6));
  st.lastCatchupBonus = Number(catchupBonus.toFixed(6));
}

function stepFiscalAndBankruptcy(st, evalYear, regimeDef, dagTreasuryDelta, synergyTreasuryDelta, bureaucracyDrag) {
  const annualRevenue = ANNUAL_REVENUE_BASE * (regimeDef?.treasuryEfficiency ?? 1.0);
  const baseUpkeep = ANNUAL_REVENUE_BASE;
  const dragUpkeep = bureaucracyDrag * 5;
  const debtInterest = Math.max(0, Number(st.cumulativeDebt ?? 0)) * 0.04;
  const netFiscal = (annualRevenue - baseUpkeep) + dagTreasuryDelta + synergyTreasuryDelta - dragUpkeep - debtInterest;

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

  // Ensure any pre-existing negative treasury is rolled into debt
  if (st.treasury < 0) {
    st.cumulativeDebt += -st.treasury;
    st.treasury = 0;
  }
  st.treasury = Number(st.treasury.toFixed(2));
  st.cumulativeDebt = Number(st.cumulativeDebt.toFixed(2));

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
    applyEffects(st, { prestige: -15, stability: -10, happiness: -8 });
    st.flags.add('imf_restructured');
    st.historyLog.push({
      year: evalYear,
      kind: 'bankruptcy',
      bankruptCount: st.bankruptCount,
    });
    return true;
  }
  return false;
}

function stepSecretProject(st, evalYear, projectSpeedBonus) {
  const projectId = st.policies?.secretProject;
  if (!projectId || projectId === 'none') return;
  const optDef = POLICY_SLOTS.secretProject.options?.[projectId];
  if (!optDef || !optDef.durationYears) return;
  if (projectId === 'nuke' && st.hasNukes) return;
  if (projectId !== 'nuke' && hasSetEntry(st.wonders, projectId)) return;

  const rate = (100 / optDef.durationYears) * (1 + projectSpeedBonus);
  st.secretProgress = clamp(Number(st.secretProgress ?? 0) + rate, 0, 100);
  if (st.secretProgress >= 100) {
    completeSecretProject(st, projectId, evalYear);
  }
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
        // Recoverable coup / general strike reset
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
        applyEffects(st, { stability: -16, economy: -10, prestige: -10 });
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

/**
 * Advance a single CountryState by 1 simulation year.
 * @param {object} st
 * @param {{ year?: number, frontierPerCapita?: number, globalNuclearWinter?: number, powerRank?: number, prosperityRank?: number, annexed?: boolean, nuked?: boolean, rng?: object }} [worldCtx]
 * @returns {{ dead: boolean, deathReason?: string | null, triggeredInertia: Array<object>, triggeredUltimatums: string[], scandalLeaked: boolean, bankrupt: boolean }}
 */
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
    };
  }

  const { evalYear, nextYear } = resolveEvalAndNextYear(st, worldCtx);
  st.year = evalYear;
  const era = getEra(evalYear);
  const nuclearWinter = clamp(worldCtx?.globalNuclearWinter ?? 0, 0, 100);

  const stepRng = worldCtx?.rng && typeof worldCtx.rng.chance === 'function'
    ? worldCtx.rng
    : makeRng(((Number(st.rngSeed ?? 1)) ^ Math.imul(evalYear, 2654435761)) >>> 0);

  // Sync ranks and compute Top-10 bureaucracy drag
  const powerRank = Number(worldCtx?.powerRank ?? st.powerRank ?? st.initPowerRank ?? 999);
  st.powerRank = powerRank;
  if (Number.isFinite(worldCtx?.prosperityRank)) {
    st.prosperityRank = worldCtx.prosperityRank;
  }
  if (Number.isFinite(worldCtx?.powerRank) || Number.isFinite(worldCtx?.prosperityRank)) {
    updateRankTelemetry(st, powerRank, st.prosperityRank, evalYear);
  }
  const bureaucracyDrag = powerRank >= 1 && powerRank <= 10
    ? Number(((11 - powerRank) * 0.06).toFixed(4))
    : 0;
  st.bureaucracyDrag = bureaucracyDrag;
  st.rank1Streak = powerRank === 1 ? (st.rank1Streak ?? 0) + 1 : 0;

  // 1. Evaluate compiled causal DAG (includes metric edges, 4 policy slots, 6 tech passives)
  const dagDeltas = CAUSAL_GRAPH.evalStep(st);
  const activeSynergies = CAUSAL_GRAPH.evalSynergies(st);
  st.activeSynergies = activeSynergies.map((s) => s.id);

  let synergyTreasuryDelta = 0;
  let projectSpeedBonus = 0;
  const synergyMetricDeltas = {};
  const synergyFactionDeltas = {};
  for (const syn of activeSynergies) {
    if (Number.isFinite(syn.projectSpeedBonus)) {
      projectSpeedBonus += syn.projectSpeedBonus;
    }
    for (const [k, v] of Object.entries(syn.deltas || {})) {
      if (k === 'treasury') {
        synergyTreasuryDelta += v;
      } else {
        synergyMetricDeltas[k] = (synergyMetricDeltas[k] ?? 0) + v;
      }
    }
    for (const [fid, v] of Object.entries(syn.factionDeltas || {})) {
      synergyFactionDeltas[fid] = (synergyFactionDeltas[fid] ?? 0) + v;
    }
  }

  // Apply DAG metric deltas (excluding treasury, handled in fiscal step) + synergy metric deltas
  const metricDeltas = {};
  for (const k of METRIC_KEYS) {
    metricDeltas[k] = (dagDeltas[k] ?? 0) + (synergyMetricDeltas[k] ?? 0);
  }
  metricDeltas.economy -= bureaucracyDrag * 1.5;
  if (evalYear > 2026 && st.policies?.budgetFocus === 'tech_gamble') {
    const techSoftCeiling = 75 + getTechTrackSum(st) * 10;
    if (st.tech > techSoftCeiling && metricDeltas.tech > 0) {
      const gamblePassiveTech = Number(POLICY_CAUSAL_EFFECTS.budgetFocus.tech_gamble?.tech ?? 1.8);
      metricDeltas.tech = Math.max(0, metricDeltas.tech - gamblePassiveTech);
    }
  }
  if (nuclearWinter > 0) {
    metricDeltas.ecology -= nuclearWinter * 0.25;
    metricDeltas.happiness -= nuclearWinter * 0.15;
  }
  applyEffects(st, metricDeltas);

  // Regime transition pain window (exact 3 steps regardless of year-increment convention)
  const regimeDef = REGIME_DEFS[st.policies?.regimeTrack] || REGIME_DEFS.parliament;
  let painTreasuryDelta = 0;
  if (st.regimePainYearsRemaining > 0) {
    if (regimeDef.transitionPainDeltas) {
      const painMetrics = {};
      for (const [k, v] of Object.entries(regimeDef.transitionPainDeltas)) {
        if (k === 'treasury') {
          painTreasuryDelta += v / 3;
        } else {
          painMetrics[k] = v / 3;
        }
      }
      applyEffects(st, painMetrics);
    }
    st.regimePainYearsRemaining -= 1;
  }

  // 2. Process due InertiaQueue items
  const triggeredInertia = [];
  const remainingInertia = [];
  for (const item of st.inertiaQueue || []) {
    if (Number(item?.targetYear) <= evalYear) {
      applyEffects(st, item.deltas || {}, item.factionDeltas || {});
      const copy = {
        ...item,
        deltas: { ...(item.deltas || {}) },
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

  // 3. Orthogonal liberty < 25 redline (cannot be offset by high happiness)
  if (st.liberty < LIBERTY_REDLINE) {
    st.lowLibertyStreak = (st.lowLibertyStreak ?? 0) + 1;
    applyEffects(st, { stability: -0.5, prestige: -0.4 });
    if (st.lowLibertyStreak >= 2) {
      st.flags.add('underground_revolt_active');
      applyEffects(st, { stability: -0.4 });
    }
    if (st.lowLibertyStreak > 20) {
      const extraStab = -Math.min(1.0, Number(((st.lowLibertyStreak - 20) * 0.035).toFixed(4)));
      const factionHit = st.lowLibertyStreak > 30 && st.lowLibertyStreak % 4 === 0
        ? { scholars: -0.8, globalists: -0.8, workers: -0.6 }
        : {};
      applyEffects(st, { stability: extraStab }, factionHit);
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
  stepMacroEconomy(st, evalYear, era, worldCtx, bureaucracyDrag, nuclearWinter);
  if (Number.isFinite(st.gdp) && (!Number.isFinite(st.peakGdp) || st.gdp > st.peakGdp)) {
    st.peakGdp = st.gdp;
    st.peakGdpYear = evalYear;
  }

  // 6. Normalized fiscal balance & recoverable 3-year debt bankruptcy
  const bankrupt = stepFiscalAndBankruptcy(
    st,
    evalYear,
    regimeDef,
    (dagDeltas.treasury ?? 0) + painTreasuryDelta,
    synergyTreasuryDelta,
    bureaucracyDrag,
  );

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
      && Number(st.techLevels?.robotics ?? 0) >= UBI_POLICY_COST.minRoboticsLevel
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

  // 7. Black-money scandal leak evaluation
  let scandalLeaked = false;
  const leakProb = computeScandalLeakProb(st);
  const scandalCooldownOk = st.lastScandalYear === null || evalYear - st.lastScandalYear >= 2;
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

  // 8. Secret project progress & PC natural recovery
  stepSecretProject(st, evalYear, projectSpeedBonus);
  const pcRegenBase = regimeDef.pcRecovery ?? 2;
  const pcMod = st.stability < 25 ? -1 : (st.stability >= 75 ? 1 : 0);
  const pcGain = clamp(pcRegenBase + pcMod, 1, 3);
  st.pc = clamp(Math.round(Number(st.pc ?? 0) + pcGain), 0, 10);

  // 9. Factions & 2-year < 20 ultimatums
  const {
    triggeredUltimatums,
    lowFactionsBeforeCoup,
    coupResetsThisYear,
    clearedUltimatums,
  } = stepFactionsAndUltimatums(st, evalYear, synergyFactionDeltas, protestActive, stepRng);

  // 10. Death & Era 1 zero-annexation guardrails
  if (st.stability <= 0) {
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
  } else if (evalYear > 2026 && worldCtx?.annexed === true) {
    st.dead = true;
    st.deathReason = 'annexed';
  } else if (evalYear > 2026 && st.zeroStabilityStreak >= 4) {
    const lowFactions = FACTION_IDS.filter((id) => st.factions[id] < 20).length;
    if (lowFactions >= 2 || lowFactionsBeforeCoup >= 2 || coupResetsThisYear >= 2) {
      st.dead = true;
      st.deathReason = 'dissolved';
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

  st.year = nextYear;
  return {
    dead: st.dead,
    deathReason: st.deathReason,
    triggeredInertia,
    triggeredUltimatums,
    scandalLeaked,
    bankrupt,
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
 * Convert CountryState into a JSON-safe snapshot (Sets converted to arrays).
 * @param {object} st
 * @returns {object}
 */
export function serializeCountryState(st) {
  return {
    ...structuredClone({
      ...st,
      flags: undefined,
      wonders: undefined,
      onceFired: undefined,
    }),
    flags: Array.from(st.flags || []),
    wonders: Array.from(st.wonders || []),
    onceFired: Array.from(st.onceFired || []),
  };
}

/**
 * Restore a serialized snapshot back into a live CountryState with Set instances.
 * @param {object} snapshot
 * @returns {object}
 */
export function restoreCountryState(snapshot) {
  const cloned = structuredClone(snapshot);
  ensureStateCollections(cloned);
  return cloned;
}
