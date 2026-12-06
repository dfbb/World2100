/**
 * Pure, zero-DOM six-minister cabinet advisory engine and 2-game-year alert shake state machine.
 * Emits i18n keys and parameter records only (zero hardcoded display text, zero state mutation
 * except inside the explicit shakeMap state-machine helpers).
 */

import {
  ANNUAL_REVENUE_BASE,
  DEBT_BANKRUPTCY_RATIO,
  DEBT_BANKRUPTCY_STREAK,
  LIBERTY_REDLINE,
  METRIC_KEYS,
  computeScandalLeakProb,
  hasSeaLevelSurvival,
  getPendingInertiaHints,
} from '../engine/sim.js';
import {
  POLICY_SLOTS,
  REGIME_DEFS,
  FACTION_IDS,
  SMALL_NATION_POP_THRESHOLD,
  FACTION_ULTIMATUM_THRESHOLD,
} from '../data/factions.js';
import {
  TECH_TRACKS,
  TECH_TRACK_IDS,
  SINGULARITY_WONDERS,
} from '../data/techs.js';
import {
  WORLD_VAULT_MIN_PRESTIGE,
  WORLD_VAULT_MAX_DEBT,
  compileCausalGraph,
} from '../data/causal_graph.js';
import { COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import {
  buildPolicyBriefModel,
  buildTechBriefModel,
  buildSwissBriefModel,
} from './policy_brief.js';

const CAUSAL_GRAPH = compileCausalGraph();
const SWISS_ACTION_AMOUNT = 8;
const SHAKE_DURATION_YEARS = 2;
const GLOBAL_WAR_NATION_THRESHOLD = 12;
const PANDEMIC_WINDOW_YEARS = 4;
const SANCTION_WINDOW_YEARS = 6;
const SCANDAL_RECENT_YEARS = 2;
const SECRET_PROTECT_PROGRESS = 40;
const REGIME_STABILITY_FLOOR = 28;
const BROKER_RESTRAINT_LEAK_PROB = 0.30;
const MILITARY_ECON_FLOOR = 42;
const SKIP_POLICY_STATUSES = new Set(['current', 'already_completed']);

export const ADVISOR_ROLES = Object.freeze([
  'finance',
  'military',
  'tech',
  'diplomacy',
  'interior',
  'broker',
]);

const ROLE_ORDER = new Map(ADVISOR_ROLES.map((r, i) => [r, i]));
const FACTION_ORDER = new Map(FACTION_IDS.map((f, i) => [f, i]));
const TECH_MINISTER_TRACKS = Object.freeze(TECH_TRACK_IDS.filter((id) => id !== 'robotics'));

/**
 * Exhaustive frozen inventory of every `advisor.*` i18n key emitted by this module
 * plus popover UI label keys required by the UI layer and 13-locale verification.
 *
 * Placeholder reference for translators (all other keys take zero params):
 * - advisor.diag.finance.debt_bankrupt: {val}, {cliff}, {years}
 * - advisor.diag.finance.fiscal_black_hole: {val}
 * - advisor.diag.finance.debt_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.finance.deficit_drain: {val}, {cliff}, {margin}
 * - advisor.diag.finance.guns_crash_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.finance.smog_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.military.nuclear_crisis: {val}, {cliff}
 * - advisor.diag.military.war_active: {val}
 * - advisor.diag.military.doomsday_high: {val}, {cliff}
 * - advisor.diag.military.defense_vacuum: {val}, {cliff}, {margin}
 * - advisor.diag.tech.sea_level_critical: {years}
 * - advisor.diag.tech.sea_level_early: {years}
 * - advisor.diag.tech.ecology_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.tech.silicon_job_steal: {val}, {cliff}
 * - advisor.diag.tech.silicon_job_steal_active: {val}, {cliff}
 * - advisor.diag.diplomacy.nuke_sanctions: {val}
 * - advisor.diag.diplomacy.offshore_empty_city: {val}
 * - advisor.diag.diplomacy.war_stance_exposure: {val}
 * - advisor.diag.diplomacy.sanctioned: {val}
 * - advisor.diag.diplomacy.prestige_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.interior.stability_critical: {val}, {cliff}, {margin}
 * - advisor.diag.interior.liberty_redline: {val}, {cliff}, {margin}
 * - advisor.diag.interior.immortal_riot: {val}
 * - advisor.diag.interior.regime_schizophrenia: {val}, {cliff}, {margin}
 * - advisor.diag.interior.stability_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.interior.liberty_approaching: {val}, {cliff}, {margin}
 * - advisor.diag.interior.happiness_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.broker.ultimatum: {faction}, {val}, {cliff}, {years}
 * - advisor.diag.broker.faction_cliff: {faction}, {val}, {cliff}, {margin}
 * - advisor.diag.broker.scandal_risk: {pct}, {cliff}
 * - advisor.base.finance.deficit_watch: {val}
 * - advisor.base.broker.soothe_watch: {faction}, {val}
 * - advisor.hold.broker_restraint: {pct}
 * - advisor.swiss_cooldown: {years}
 * - advisor.dissent_label: {role}
 * - advisor.dissent.treasury: {val}
 * - advisor.dissent.happiness: {val}
 * - advisor.dissent.liberty: {val}
 * - advisor.dissent.ecology: {val}
 * - advisor.dissent.military: {val}
 * - advisor.dissent.stability: {val}
 * - advisor.dissent.prestige: {val}
 * - advisor.dissent.faction: {faction}
 * - advisor.dissent.scandal: {pct}, {delta}
 * - advisor.dissent.anti_synergy: {synergy}
 * - advisor.dissent.lost_synergy: {synergy}
 */
export const ADVISOR_I18N_KEYS = Object.freeze([
  // Goals and layers
  'advisor.goal_label',
  'advisor.baseline_label',
  'advisor.layer.crisis',
  'advisor.layer.warning',
  'advisor.layer.baseline',
  'advisor.goal.base_great_power',
  'advisor.goal.base_singularity_sprint',
  'advisor.goal.base_island_haven',
  'advisor.goal.base_prosperity_hub',
  'advisor.goal.base_resource_transition',
  'advisor.goal.base_developing_catchup',
  'advisor.goal.base_balanced_rise',
  'advisor.goal.crisis_nuclear_survival',
  'advisor.goal.crisis_war_defense',
  'advisor.goal.crisis_fiscal_rescue',
  'advisor.goal.crisis_regime_stability',
  'advisor.goal.crisis_sea_level',
  'advisor.goal.crisis_ecology_pandemic',
  'advisor.goal.warn_debt_cliff',
  'advisor.goal.warn_faction_cliff',
  'advisor.goal.warn_stability_cliff',
  'advisor.goal.warn_liberty_cliff',
  'advisor.goal.warn_synergy_trap',
  'advisor.goal.warn_sea_level_early',
  'advisor.goal.warn_ecology_cliff',
  'advisor.goal.warn_defense_vacuum',
  'advisor.goal.warn_diplomacy_risk',
  'advisor.goal.warn_scandal_risk',

  // Minister domains
  'advisor.domain.finance',
  'advisor.domain.military',
  'advisor.domain.tech',
  'advisor.domain.diplomacy',
  'advisor.domain.interior',
  'advisor.domain.broker',

  // Alert diagnosis lines (1:1 with Spec 7.3 alert table)
  'advisor.diag.finance.debt_bankrupt',
  'advisor.diag.finance.fiscal_black_hole',
  'advisor.diag.finance.debt_cliff',
  'advisor.diag.finance.deficit_drain',
  'advisor.diag.finance.guns_crash_cliff',
  'advisor.diag.finance.smog_cliff',
  'advisor.diag.military.nuclear_crisis',
  'advisor.diag.military.war_active',
  'advisor.diag.military.doomsday_high',
  'advisor.diag.military.defense_vacuum',
  'advisor.diag.tech.sea_level_critical',
  'advisor.diag.tech.sea_level_early',
  'advisor.diag.tech.ecology_cliff',
  'advisor.diag.tech.silicon_job_steal',
  'advisor.diag.tech.silicon_job_steal_active',
  'advisor.diag.diplomacy.nuke_sanctions',
  'advisor.diag.diplomacy.offshore_empty_city',
  'advisor.diag.diplomacy.war_stance_exposure',
  'advisor.diag.diplomacy.sanctioned',
  'advisor.diag.diplomacy.prestige_cliff',
  'advisor.diag.interior.stability_critical',
  'advisor.diag.interior.liberty_redline',
  'advisor.diag.interior.immortal_riot',
  'advisor.diag.interior.regime_schizophrenia',
  'advisor.diag.interior.stability_cliff',
  'advisor.diag.interior.liberty_approaching',
  'advisor.diag.interior.happiness_cliff',
  'advisor.diag.broker.ultimatum',
  'advisor.diag.broker.faction_cliff',
  'advisor.diag.broker.scandal_risk',

  // Baseline diagnosis lines
  'advisor.base.finance.deficit_watch',
  'advisor.base.finance.growth_push',
  'advisor.base.finance.steady',
  'advisor.base.military.overstretch',
  'advisor.base.military.deterrence',
  'advisor.base.military.steady',
  'advisor.base.tech.singularity_push',
  'advisor.base.tech.research_push',
  'advisor.base.tech.steady',
  'advisor.base.diplomacy.align_shift',
  'advisor.base.diplomacy.steady',
  'advisor.base.interior.reform_fit',
  'advisor.base.interior.welfare_push',
  'advisor.base.interior.steady',
  'advisor.base.broker.soothe_watch',
  'advisor.base.broker.steady',

  // Hold / maintain posture lines
  'advisor.hold.finance',
  'advisor.hold.military',
  'advisor.hold.military_overstretch',
  'advisor.hold.tech',
  'advisor.hold.diplomacy',
  'advisor.hold.interior',
  'advisor.hold.broker',
  'advisor.hold.broker_restraint',

  // Popover UI label keys
  'advisor.panel_aria',
  'advisor.card_hint',
  'advisor.urgency.urgent',
  'advisor.urgency.advisory',
  'advisor.urgency.steady',
  'advisor.rec_badge',
  'advisor.rec_alt',
  'advisor.exec_policy',
  'advisor.exec_tech',
  'advisor.exec_swiss_faction',
  'advisor.exec_swiss_auto',
  'advisor.warn_scandal_prob',
  'advisor.margin_chip',
  'advisor.goal_pill_crisis',
  'advisor.goal_pill_baseline',

  // Wave 2 ideological tension, stance tags, opposing dissent, and black-money cooldown keys
  'advisor.swiss_cooldown',
  'advisor.stance.cautious',
  'advisor.stance.bold',
  'advisor.tradeoff_label',
  'advisor.dissent_label',
  'advisor.dissent.treasury',
  'advisor.dissent.happiness',
  'advisor.dissent.liberty',
  'advisor.dissent.ecology',
  'advisor.dissent.military',
  'advisor.dissent.stability',
  'advisor.dissent.prestige',
  'advisor.dissent.faction',
  'advisor.dissent.scandal',
  'advisor.dissent.anti_synergy',
  'advisor.dissent.lost_synergy',
]);

const STANCE_SCORE_EPSILON = 0.2;
const MAX_TRADEOFFS = 3;

const BOLD_POLICY_BIAS = Object.freeze({
  tech_gamble: 1.5,
  tax_haven: 1.2,
  military: 1.2,
  industry: 0.8,
  wolf_diplomacy: 1.5,
  expansion: 2.5,
  isolation: 1.8,
  ai_overlord: 1.5,
  immortality: 1.2,
  star_ark: 1.8,
  space_elevator: 1.0,
  strongman: 1.0,
  oligarchy: 1.0,
  commune: 1.0,
  technocracy: 0.6,
});

const SYNERGY_DISSENT_ROLES = Object.freeze({
  fiscal_black_hole: ['finance', 'interior', 'diplomacy'],
  world_vault: ['finance', 'diplomacy', 'interior'],
  guns_over_butter_crash: ['finance', 'interior', 'diplomacy'],
  cyber_smog_bill: ['tech', 'finance', 'interior'],
  nuke_ledger_leak_sanctions: ['diplomacy', 'finance', 'interior'],
  offshore_empty_city: ['diplomacy', 'finance', 'interior'],
  silicon_job_steal: ['interior', 'broker', 'tech'],
  infinite_compute_dividend: ['tech', 'finance', 'interior'],
  orbital_infra_boom: ['tech', 'finance', 'diplomacy'],
  regime_schizophrenia: ['interior', 'diplomacy', 'broker'],
  immortal_class_riot: ['interior', 'broker', 'diplomacy'],
  cyber_need_distribution: ['interior', 'tech', 'diplomacy'],
  green_industrial_export: ['finance', 'tech', 'interior'],
  allied_rd_pact: ['diplomacy', 'tech', 'finance'],
  cooperative_five_year: ['finance', 'interior', 'tech'],
  research_bubble: ['finance', 'interior', 'tech'],
});

const FACTION_DISSENT_ROLES = Object.freeze({
  capitalists: ['finance', 'broker', 'interior'],
  workers: ['interior', 'broker', 'diplomacy'],
  hawks: ['military', 'interior', 'broker'],
  scholars: ['tech', 'diplomacy', 'interior'],
  tradition: ['interior', 'broker', 'diplomacy'],
  accel: ['tech', 'finance', 'diplomacy'],
  nationalists: ['military', 'interior', 'broker'],
  globalists: ['diplomacy', 'finance', 'interior'],
});

const METRIC_DISSENT_SPEC = Object.freeze({
  treasury: { key: 'advisor.dissent.treasury', roles: ['finance', 'broker', 'interior'] },
  economy: { key: 'advisor.dissent.treasury', roles: ['finance', 'broker', 'interior'] },
  happiness: { key: 'advisor.dissent.happiness', roles: ['interior', 'broker', 'diplomacy'] },
  liberty: { key: 'advisor.dissent.liberty', roles: ['diplomacy', 'interior', 'tech'] },
  ecology: { key: 'advisor.dissent.ecology', roles: ['tech', 'interior', 'diplomacy'] },
  military: { key: 'advisor.dissent.military', roles: ['military', 'interior', 'diplomacy'] },
  stability: { key: 'advisor.dissent.stability', roles: ['interior', 'military', 'finance'] },
  prestige: { key: 'advisor.dissent.prestige', roles: ['diplomacy', 'interior', 'military'] },
});

function num(val, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, num(val, min)));
}

function round1(val) {
  const n = Number(num(val, 0).toFixed(1));
  return Object.is(n, -0) ? 0 : n;
}

function round4(val) {
  const n = Number(num(val, 0).toFixed(4));
  return Object.is(n, -0) ? 0 : n;
}

function formatSignedNum(val) {
  const r = round1(val);
  return r > 0 ? `+${r}` : String(r);
}

function formatSignedPct(val) {
  const n = Math.round(num(val, 0));
  const safe = Object.is(n, -0) ? 0 : n;
  return safe > 0 ? `+${safe}%` : `${safe}%`;
}

function hasEntry(collection, item) {
  if (!collection) return false;
  if (typeof collection.has === 'function') return Boolean(collection.has(item));
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function collectResourceTags(safeSt, meta) {
  const out = new Set();
  const sources = [safeSt.resourceTag, meta?.resourceTag];
  for (const src of sources) {
    if (!src) continue;
    if (Array.isArray(src) || src instanceof Set) {
      for (const tag of src) {
        if (typeof tag === 'string' && tag) out.add(tag);
      }
    } else if (typeof src === 'object') {
      for (const [tag, enabled] of Object.entries(src)) {
        if (enabled) out.add(tag);
      }
    }
  }
  return out;
}

function findLatestHistoryYear(historyLog, predicate) {
  if (!Array.isArray(historyLog)) return null;
  let latest = null;
  for (const entry of historyLog) {
    if (!entry || typeof entry !== 'object') continue;
    const entryYear = num(entry.year, NaN);
    if (!Number.isFinite(entryYear)) continue;
    if (predicate(entry) && (latest === null || entryYear > latest)) {
      latest = entryYear;
    }
  }
  return latest;
}

function isPandemicRecent(safeSt, safeCtx, year) {
  if (safeCtx.pandemic === true) return true;
  if (!hasEntry(safeSt.flags, 'pandemic_active')) return false;
  const loggedYear = findLatestHistoryYear(
    safeSt.historyLog,
    (e) => e.eventId === 'hist_2020_global_pandemic' || e.optionKey === 'strict_quarantine_masks',
  );
  if (loggedYear !== null) {
    return year >= loggedYear && (year - loggedYear) <= PANDEMIC_WINDOW_YEARS;
  }
  return year >= 2020 && year <= 2024;
}

function isSanctionedRecent(safeSt, safeCtx, year) {
  if (safeCtx.sanctioned === true) return true;
  if (!hasEntry(safeSt.flags, 'sanctioned')) return false;
  const loggedYear = findLatestHistoryYear(safeSt.historyLog, (e) => {
    if (e.optionKey === 'reroute_eastbound_pipes') return true;
    const id = typeof e.eventId === 'string' ? e.eventId.toLowerCase() : '';
    const opt = typeof e.optionKey === 'string' ? e.optionKey.toLowerCase() : '';
    const kind = typeof e.kind === 'string' ? e.kind.toLowerCase() : '';
    return id.includes('sanction') || opt.includes('sanction') || kind.includes('sanction');
  });
  if (loggedYear !== null) {
    return year >= loggedYear && (year - loggedYear) <= SANCTION_WINDOW_YEARS;
  }
  return year <= 2028;
}

function countWarringNations(world) {
  const nations = world?.nations;
  if (!nations || typeof nations !== 'object') return 0;
  let count = 0;
  for (const nation of Object.values(nations)) {
    if (nation && nation.atWarWith != null && nation.atWarWith !== '') {
      count += 1;
    }
  }
  return count;
}

function extractActiveUltimatums(safeSt, factions) {
  const raw = safeSt.activeUltimatums;
  if (!raw || typeof raw !== 'object') return [];
  const list = [];
  for (const fid of FACTION_IDS) {
    const entry = raw[fid];
    if (!entry) continue;
    list.push({
      fid,
      deadlineYear: num(entry.deadlineYear, Infinity),
      issuedYear: num(entry.issuedYear, 0),
      val: num(factions[fid], 0),
    });
  }
  list.sort((a, b) => (
    a.deadlineYear - b.deadlineYear
    || a.val - b.val
    || (FACTION_ORDER.get(a.fid) ?? 0) - (FACTION_ORDER.get(b.fid) ?? 0)
  ));
  return list;
}

function extractLowFactions(safeSt, factions) {
  const lowYears = safeSt.factionLowYears && typeof safeSt.factionLowYears === 'object'
    ? safeSt.factionLowYears
    : {};
  const list = [];
  for (const fid of FACTION_IDS) {
    if (hasEntry(safeSt.flags, `suppress_${fid}`)) continue;
    const yearsLow = Math.max(0, num(lowYears[fid], 0));
    const hasVal = fid in factions && Number.isFinite(Number(factions[fid]));
    const val = hasVal ? num(factions[fid], 50) : 50;
    if (yearsLow >= 1 || (hasVal && val < 26)) {
      list.push({ fid, val, yearsLow });
    }
  }
  list.sort((a, b) => (
    b.yearsLow - a.yearsLow
    || a.val - b.val
    || (FACTION_ORDER.get(a.fid) ?? 0) - (FACTION_ORDER.get(b.fid) ?? 0)
  ));
  return list;
}

function findLowestUnsuppressedFaction(safeSt, factions) {
  let best = null;
  for (const fid of FACTION_IDS) {
    if (hasEntry(safeSt.flags, `suppress_${fid}`)) continue;
    if (!(fid in factions)) continue;
    const raw = Number(factions[fid]);
    if (!Number.isFinite(raw)) continue;
    if (
      !best
      || raw < best.val
      || (raw === best.val && (FACTION_ORDER.get(fid) ?? 0) < (FACTION_ORDER.get(best.fid) ?? 0))
    ) {
      best = { fid, val: raw };
    }
  }
  return best;
}

/**
 * Estimate annual metric deltas and net fiscal balance matching all deterministic
 * deductions performed in sim.js stepCountryYear.
 * @param {object} st
 * @param {object} [worldCtx]
 * @returns {{ deltas: Record<string, number>, netFiscal: number, bureaucracyDrag: number, activeSynergies: Array<{ id: string, positive: boolean }>, inertiaHints: object }}
 */
export function estimateAnnualTrends(st, worldCtx = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeCtx = worldCtx && typeof worldCtx === 'object' ? worldCtx : {};

  const nuclearWinter = clamp(safeCtx.globalNuclearWinter ?? 0, 0, 100);
  const powerRank = num(safeCtx.powerRank ?? safeSt.powerRank ?? safeSt.initPowerRank, 999);
  const bureaucracyDrag = powerRank >= 1 && powerRank <= 10
    ? round4((11 - powerRank) * 0.06)
    : 0;

  const dagDeltas = CAUSAL_GRAPH.evalStep(safeSt);
  const rawSynergies = CAUSAL_GRAPH.evalSynergies(safeSt);
  const activeSynergies = rawSynergies.map((s) => ({
    id: s.id,
    positive: Boolean(s.positive),
  }));

  let synergyTreasuryDelta = 0;
  const synergyMetricDeltas = {};
  for (const syn of rawSynergies) {
    for (const [k, v] of Object.entries(syn.deltas || {})) {
      if (!Number.isFinite(v)) continue;
      if (k === 'treasury') {
        synergyTreasuryDelta += v;
      } else {
        synergyMetricDeltas[k] = (synergyMetricDeltas[k] ?? 0) + v;
      }
    }
  }

  const deltas = {};
  for (const k of METRIC_KEYS) {
    deltas[k] = num(dagDeltas[k], 0) + num(synergyMetricDeltas[k], 0);
  }

  // Top-10 bureaucracy drag (sim.js:1074, 818)
  deltas.economy -= bureaucracyDrag * 1.5;

  // Nuclear winter ongoing penalty (sim.js:1075-1078)
  if (nuclearWinter > 0) {
    deltas.ecology -= nuclearWinter * 0.25;
    deltas.happiness -= nuclearWinter * 0.15;
  }

  // Regime transition pain duration (sim.js:1082-1097)
  const regimeDef = REGIME_DEFS[safeSt.policies?.regimeTrack] || REGIME_DEFS.parliament;
  let painTreasuryDelta = 0;
  if (num(safeSt.regimePainYearsRemaining, 0) > 0 && regimeDef.transitionPainDeltas) {
    for (const [k, v] of Object.entries(regimeDef.transitionPainDeltas)) {
      if (!Number.isFinite(v)) continue;
      if (k === 'treasury') {
        painTreasuryDelta += v / 3;
      } else if (k in deltas) {
        deltas[k] += v / 3;
      }
    }
  }

  // Orthogonal liberty < 25 redline deduction (sim.js:1125-1131)
  const liberty = clamp(safeSt.liberty ?? 50, 0, 100);
  if (liberty < LIBERTY_REDLINE) {
    deltas.stability -= 0.5;
    deltas.prestige -= 0.4;
    if (num(safeSt.lowLibertyStreak, 0) >= 1) {
      deltas.stability -= 0.4;
    }
  }

  // High-support / rank-1 protest vote deduction (sim.js:1140-1144)
  const happiness = clamp(safeSt.happiness ?? 50, 0, 100);
  const rank1Streak = num(safeSt.rank1Streak, 0);
  const protestActive = happiness > 75 || rank1Streak >= 3;
  if (protestActive) {
    deltas.stability -= 0.4;
  }

  for (const k of METRIC_KEYS) {
    deltas[k] = round4(deltas[k]);
  }

  // Normalized fiscal balance (sim.js:816-820, 1163)
  const annualRevenue = ANNUAL_REVENUE_BASE * num(regimeDef.treasuryEfficiency, 1.0);
  const baseUpkeep = ANNUAL_REVENUE_BASE;
  const dragUpkeep = bureaucracyDrag * 5;
  const debtInterest = Math.max(0, num(safeSt.cumulativeDebt, 0)) * 0.04;
  const netFiscal = round4(
    (annualRevenue - baseUpkeep)
    + num(dagDeltas.treasury, 0)
    + painTreasuryDelta
    + synergyTreasuryDelta
    - dragUpkeep
    - debtInterest,
  );

  return {
    deltas,
    netFiscal,
    bureaucracyDrag,
    activeSynergies,
    inertiaHints: getPendingInertiaHints(safeSt),
  };
}

function buildAdvisorContext(st, worldCtx = {}, countryMeta = null, opts = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeCtx = worldCtx && typeof worldCtx === 'object' ? worldCtx : {};
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const world = safeOpts.world && typeof safeOpts.world === 'object'
    ? safeOpts.world
    : (safeCtx.world && typeof safeCtx.world === 'object' ? safeCtx.world : null);
  const meta = countryMeta && typeof countryMeta === 'object'
    ? countryMeta
    : (typeof safeSt.iso3 === 'string' ? COUNTRIES_BY_ISO3[safeSt.iso3] || null : null);

  const year = num(safeCtx.year ?? safeSt.year, 2000);
  const worldNuclearWinter = world?.nuclearWinter;
  const worldPowerRank = typeof safeSt.iso3 === 'string' ? world?.powerRankMap?.[safeSt.iso3] : undefined;
  const worldProsperityRank = typeof safeSt.iso3 === 'string' ? world?.prosperityRankMap?.[safeSt.iso3] : undefined;
  const effectiveCtx = {
    ...safeCtx,
    year,
    globalNuclearWinter: safeCtx.globalNuclearWinter ?? worldNuclearWinter,
    powerRank: safeCtx.powerRank ?? worldPowerRank,
    prosperityRank: safeCtx.prosperityRank ?? worldProsperityRank,
  };
  const trends = safeOpts._trends || estimateAnnualTrends(safeSt, effectiveCtx);
  const activeSynIds = new Set(trends.activeSynergies.map((s) => s.id));
  const policies = safeSt.policies && typeof safeSt.policies === 'object' ? safeSt.policies : {};
  const techLevels = safeSt.techLevels && typeof safeSt.techLevels === 'object' ? safeSt.techLevels : {};
  const factions = safeSt.factions && typeof safeSt.factions === 'object' ? safeSt.factions : {};

  const economy = clamp(safeSt.economy ?? 50, 0, 100);
  const happiness = clamp(safeSt.happiness ?? 50, 0, 100);
  const liberty = clamp(safeSt.liberty ?? 50, 0, 100);
  const stability = clamp(safeSt.stability ?? 50, 0, 100);
  const tech = clamp(safeSt.tech ?? 40, 0, 200);
  const military = clamp(safeSt.military ?? 40, 0, 100);
  const prestige = clamp(safeSt.prestige ?? 40, 0, 100);
  const ecology = clamp(safeSt.ecology ?? 50, 0, 100);

  const treasury = num(safeSt.treasury, 60);
  const cumulativeDebt = Math.max(0, num(safeSt.cumulativeDebt, 0));
  const debtRatio = cumulativeDebt / ANNUAL_REVENUE_BASE;
  const debtHighStreak = Math.max(0, num(safeSt.debtHighStreak, 0));
  const swissFund = Math.max(0, num(safeSt.swissFund, 0));
  const swissCooldownRemaining = Math.max(0, num(safeSt.swissCooldownUntil, 0) - year);
  const secretProgress = clamp(safeSt.secretProgress ?? 0, 0, 100);

  const initPop = num(safeSt.initPop ?? meta?.init2000?.pop ?? safeSt.pop, 10_000_000);
  const pop = num(safeSt.pop ?? meta?.init2000?.pop, initPop);
  const gdp = num(safeSt.gdp ?? meta?.init2000?.gdp, 50_000_000_000);
  const gdpPpp = num(safeSt.gdpPpp ?? meta?.init2000?.gdpPpp, 8_000);
  const powerRank = num(safeCtx.powerRank ?? worldPowerRank ?? safeSt.powerRank ?? safeSt.initPowerRank, 999);
  const prosperityRank = num(safeCtx.prosperityRank ?? worldProsperityRank ?? safeSt.prosperityRank ?? safeSt.initProsperityRank, 999);
  const resourceTags = collectResourceTags(safeSt, meta);

  const seaLevelRisk = Boolean(safeSt.seaLevelRisk ?? meta?.seaLevelRisk);
  const seaLevelSurvived = hasSeaLevelSurvival(safeSt);
  const hasNukes = Boolean(safeSt.hasNukes ?? meta?.init2000?.hasNukes);

  const worldNation = typeof safeSt.iso3 === 'string' ? world?.nations?.[safeSt.iso3] || null : null;
  const nuked = Boolean(
    safeCtx.nuked
    || worldNation?.status === 'nuked'
    || hasEntry(safeSt.flags, 'nuke_strike')
    || hasEntry(safeSt.flags, 'nuclear_war'),
  );
  const globalNuclearWinter = clamp(safeCtx.globalNuclearWinter ?? world?.nuclearWinter ?? 0, 0, 100);
  const doomsdayClock = clamp(safeCtx.doomsdayClock ?? world?.doomsdayClock ?? 15, 0, 100);
  const warLosing = Boolean(safeCtx.warLosing) || hasEntry(safeSt.flags, 'war_losing');
  const atWar = Boolean(
    safeCtx.atWar
    || worldNation?.atWarWith
    || hasEntry(safeSt.flags, '_world_war_active')
    || hasEntry(safeSt.flags, 'at_war'),
  );
  const globalWorldWar = Boolean(safeCtx.globalWorldWar)
    || countWarringNations(world) >= GLOBAL_WAR_NATION_THRESHOLD;

  // Never consult permanent imf_restructured flag for bankruptcy crisis detection.
  const bankrupt = debtRatio > DEBT_BANKRUPTCY_RATIO
    || debtHighStreak >= 1
    || hasEntry(safeSt.flags, 'bankrupt');

  const pandemicRecent = isPandemicRecent(safeSt, safeCtx, year);
  const sanctionedRecent = isSanctionedRecent(safeSt, safeCtx, year);

  const undergroundRevolt = hasEntry(safeSt.flags, 'underground_revolt_active');
  const zeroStabilityStreak = Math.max(0, num(safeSt.zeroStabilityStreak, 0));
  const lowLibertyStreak = Math.max(0, num(safeSt.lowLibertyStreak, 0));

  const leakProb = computeScandalLeakProb(safeSt);
  const lastScandalYear = safeSt.lastScandalYear != null && safeSt.lastScandalYear !== ''
    && Number.isFinite(Number(safeSt.lastScandalYear))
    ? Number(safeSt.lastScandalYear)
    : null;
  const scandalRecent = lastScandalYear !== null
    ? (year >= lastScandalYear && (year - lastScandalYear) <= SCANDAL_RECENT_YEARS)
    : hasEntry(safeSt.flags, 'scandal_exposed');

  const holders = safeCtx.singularityHolders || world?.singularityHolders || null;
  const agiOpen = holders ? holders.agi == null : true;
  const superhumanOpen = holders ? holders.superhuman == null : true;

  const activeUltimatums = extractActiveUltimatums(safeSt, factions);
  const lowFactions = extractLowFactions(safeSt, factions);

  return {
    st: safeSt,
    worldCtx: safeCtx,
    world,
    meta,
    year,
    trends,
    deltas: trends.deltas,
    netFiscal: trends.netFiscal,
    activeSynIds,
    policies,
    techLevels,
    factions,
    economy,
    happiness,
    liberty,
    stability,
    tech,
    military,
    prestige,
    ecology,
    treasury,
    cumulativeDebt,
    debtRatio,
    debtHighStreak,
    swissFund,
    swissCooldownRemaining,
    secretProgress,
    initPop,
    pop,
    gdp,
    gdpPpp,
    powerRank,
    prosperityRank,
    resourceTags,
    seaLevelRisk,
    seaLevelSurvived,
    hasNukes,
    nuked,
    globalNuclearWinter,
    doomsdayClock,
    warLosing,
    atWar,
    globalWorldWar,
    bankrupt,
    pandemicRecent,
    sanctionedRecent,
    undergroundRevolt,
    zeroStabilityStreak,
    lowLibertyStreak,
    leakProb,
    scandalRecent,
    agiOpen,
    superhumanOpen,
    hasOpenSingularitySlot: agiOpen || superhumanOpen,
    activeUltimatums,
    ultimatumCount: activeUltimatums.length,
    lowFactions,
  };
}

function sortAlerts(alerts) {
  return alerts.sort((a, b) => (
    b.severity - a.severity
    || (ROLE_ORDER.get(a.role) ?? 0) - (ROLE_ORDER.get(b.role) ?? 0)
  ));
}

function detectAlertsFromCtx(ctx) {
  const byRole = {
    finance: null,
    military: null,
    tech: null,
    diplomacy: null,
    interior: null,
    broker: null,
  };
  const allAlerts = [];
  const push = (alert) => {
    allAlerts.push(alert);
    const cur = byRole[alert.role];
    if (!cur || alert.severity > cur.severity) {
      byRole[alert.role] = alert;
    }
  };

  const bankruptPct = Math.round(DEBT_BANKRUPTCY_RATIO * 100);
  const debtPct = Math.round(ctx.debtRatio * 100);

  // Finance alerts
  if (ctx.bankrupt) {
    const yearsLeft = Math.max(0, DEBT_BANKRUPTCY_STREAK - ctx.debtHighStreak);
    push({
      role: 'finance',
      alertKey: 'finance:debt_bankrupt',
      goalId: 'crisis_fiscal_rescue',
      layer: 'crisis',
      severity: 92,
      diagnosisKey: 'advisor.diag.finance.debt_bankrupt',
      diagnosisParams: { val: debtPct, cliff: bankruptPct, years: yearsLeft },
      metricChip: {
        metricKey: 'metric.debtRatio',
        val: `${debtPct}%`,
        cliff: `${bankruptPct}%`,
        margin: formatSignedPct(debtPct - bankruptPct),
      },
    });
  }
  if (ctx.activeSynIds.has('fiscal_black_hole')) {
    push({
      role: 'finance',
      alertKey: 'finance:fiscal_black_hole',
      goalId: 'warn_synergy_trap',
      layer: 'warning',
      severity: 78,
      diagnosisKey: 'advisor.diag.finance.fiscal_black_hole',
      diagnosisParams: { val: round1(ctx.netFiscal) },
      metricChip: null,
    });
  }
  if (!ctx.bankrupt && (ctx.debtRatio >= 1.35 || (ctx.debtRatio >= 1.0 && ctx.netFiscal < 0))) {
    const marginPct = Math.max(0, bankruptPct - debtPct);
    push({
      role: 'finance',
      alertKey: 'finance:debt_cliff',
      goalId: 'warn_debt_cliff',
      layer: 'warning',
      severity: ctx.debtRatio >= 1.55 ? 76 : 74,
      diagnosisKey: 'advisor.diag.finance.debt_cliff',
      diagnosisParams: { val: debtPct, cliff: bankruptPct, margin: marginPct },
      metricChip: {
        metricKey: 'metric.debtRatio',
        val: `${debtPct}%`,
        cliff: `${bankruptPct}%`,
        margin: formatSignedPct(debtPct - bankruptPct),
      },
    });
  }
  if (ctx.treasury <= 18 && ctx.netFiscal < 0) {
    const val = round1(ctx.treasury);
    push({
      role: 'finance',
      alertKey: 'finance:deficit_drain',
      goalId: 'warn_debt_cliff',
      layer: 'warning',
      severity: 70,
      diagnosisKey: 'advisor.diag.finance.deficit_drain',
      diagnosisParams: { val, cliff: 0, margin: round1(Math.abs(ctx.netFiscal)) },
      metricChip: {
        metricKey: 'metric.treasury',
        val,
        cliff: 0,
        margin: formatSignedNum(val),
      },
    });
  }
  if (ctx.policies.budgetFocus === 'military' && ctx.economy < MILITARY_ECON_FLOOR) {
    const val = round1(ctx.economy);
    const margin = formatSignedNum(val - 35);
    push({
      role: 'finance',
      alertKey: 'finance:guns_crash_cliff',
      goalId: 'warn_synergy_trap',
      layer: 'warning',
      severity: ctx.economy < 35 ? 77 : 64,
      diagnosisKey: 'advisor.diag.finance.guns_crash_cliff',
      diagnosisParams: { val, cliff: 35, margin },
      metricChip: { metricKey: 'metric.economy', val, cliff: 35, margin },
    });
  }
  if (ctx.policies.budgetFocus === 'industry' && ctx.ecology < 36) {
    const val = round1(ctx.ecology);
    const margin = formatSignedNum(val - 30);
    push({
      role: 'finance',
      alertKey: 'finance:smog_cliff',
      goalId: 'warn_synergy_trap',
      layer: 'warning',
      severity: ctx.ecology < 30 ? 75 : 61,
      diagnosisKey: 'advisor.diag.finance.smog_cliff',
      diagnosisParams: { val, cliff: 30, margin },
      metricChip: { metricKey: 'metric.ecology', val, cliff: 30, margin },
    });
  }

  // Military alerts
  if (ctx.nuked || ctx.globalNuclearWinter >= 20) {
    const ecoVal = round1(ctx.ecology);
    push({
      role: 'military',
      alertKey: 'military:nuclear_crisis',
      goalId: 'crisis_nuclear_survival',
      layer: 'crisis',
      severity: 100,
      diagnosisKey: 'advisor.diag.military.nuclear_crisis',
      diagnosisParams: { val: round1(ctx.globalNuclearWinter), cliff: 20 },
      metricChip: ctx.globalNuclearWinter >= 20
        ? { metricKey: 'metric.ecology', val: ecoVal, cliff: 20, margin: formatSignedNum(ecoVal - 20) }
        : null,
    });
  }
  if (ctx.warLosing || ctx.atWar || ctx.globalWorldWar) {
    const milVal = round1(ctx.military);
    push({
      role: 'military',
      alertKey: 'military:war_active',
      goalId: 'crisis_war_defense',
      layer: 'crisis',
      severity: 96,
      diagnosisKey: 'advisor.diag.military.war_active',
      diagnosisParams: { val: milVal },
      metricChip: { metricKey: 'metric.military', val: milVal, cliff: 50, margin: formatSignedNum(milVal - 50) },
    });
  }
  if (ctx.doomsdayClock >= 70 && !ctx.hasNukes && ctx.year >= 2020) {
    push({
      role: 'military',
      alertKey: 'military:doomsday_high',
      goalId: 'warn_defense_vacuum',
      layer: 'warning',
      severity: 66,
      diagnosisKey: 'advisor.diag.military.doomsday_high',
      diagnosisParams: { val: round1(ctx.doomsdayClock), cliff: 70 },
      metricChip: null,
    });
  }
  if (ctx.year >= 2024 && ctx.military < 25 && ctx.policies.diploStance !== 'ally_bloc') {
    const val = round1(ctx.military);
    const gap = round1(Math.max(0, 25 - val));
    push({
      role: 'military',
      alertKey: 'military:defense_vacuum',
      goalId: 'warn_defense_vacuum',
      layer: 'warning',
      severity: 63,
      diagnosisKey: 'advisor.diag.military.defense_vacuum',
      diagnosisParams: { val, cliff: 25, margin: gap },
      metricChip: { metricKey: 'metric.military', val, cliff: 25, margin: formatSignedNum(val - 25) },
    });
  }

  // Tech alerts
  if (ctx.seaLevelRisk && ctx.year >= 2050 && !ctx.seaLevelSurvived) {
    push({
      role: 'tech',
      alertKey: 'tech:sea_level_critical',
      goalId: 'crisis_sea_level',
      layer: 'crisis',
      severity: 86,
      diagnosisKey: 'advisor.diag.tech.sea_level_critical',
      diagnosisParams: { years: Math.max(0, 2070 - ctx.year) },
      metricChip: null,
    });
  } else if (ctx.seaLevelRisk && ctx.year >= 2030 && !ctx.seaLevelSurvived) {
    push({
      role: 'tech',
      alertKey: 'tech:sea_level_early',
      goalId: 'warn_sea_level_early',
      layer: 'warning',
      severity: 65,
      diagnosisKey: 'advisor.diag.tech.sea_level_early',
      diagnosisParams: { years: Math.max(0, 2070 - ctx.year) },
      metricChip: null,
    });
  }
  if (ctx.ecology < 35 || (ctx.ecology < 41 && ctx.deltas.ecology < 0)) {
    const isCrisis = ctx.ecology < 22;
    const val = round1(ctx.ecology);
    const margin = formatSignedNum(val - 35);
    push({
      role: 'tech',
      alertKey: 'tech:ecology_cliff',
      goalId: isCrisis ? 'crisis_ecology_pandemic' : 'warn_ecology_cliff',
      layer: isCrisis ? 'crisis' : 'warning',
      severity: isCrisis ? 82 : (ctx.ecology < 30 ? 68 : 60),
      diagnosisKey: 'advisor.diag.tech.ecology_cliff',
      diagnosisParams: { val, cliff: 35, margin },
      metricChip: { metricKey: 'metric.ecology', val, cliff: 35, margin },
    });
  }
  const roboticsLvl = num(ctx.techLevels.robotics, 0);
  if (roboticsLvl >= 2 && !hasEntry(ctx.st.flags, 'ubi')) {
    push({
      role: 'tech',
      alertKey: 'tech:silicon_job_steal',
      goalId: 'warn_synergy_trap',
      layer: 'warning',
      severity: roboticsLvl >= 3 ? 71 : 58,
      diagnosisKey: roboticsLvl >= 3
        ? 'advisor.diag.tech.silicon_job_steal_active'
        : 'advisor.diag.tech.silicon_job_steal',
      diagnosisParams: { val: roboticsLvl, cliff: 3 },
      metricChip: { metricKey: 'tech.track.robotics', val: roboticsLvl, cliff: 3, margin: formatSignedNum(roboticsLvl - 3) },
    });
  }

  // Diplomacy alerts
  if (ctx.activeSynIds.has('nuke_ledger_leak_sanctions')) {
    push({
      role: 'diplomacy',
      alertKey: 'diplomacy:nuke_sanctions',
      goalId: 'warn_synergy_trap',
      layer: 'warning',
      severity: 76,
      diagnosisKey: 'advisor.diag.diplomacy.nuke_sanctions',
      diagnosisParams: { val: round1(ctx.prestige) },
      metricChip: null,
    });
  }
  if (ctx.activeSynIds.has('offshore_empty_city')) {
    push({
      role: 'diplomacy',
      alertKey: 'diplomacy:offshore_empty_city',
      goalId: 'warn_synergy_trap',
      layer: 'warning',
      severity: 73,
      diagnosisKey: 'advisor.diag.diplomacy.offshore_empty_city',
      diagnosisParams: { val: round1(ctx.prestige) },
      metricChip: null,
    });
  }
  if (
    (ctx.globalWorldWar || ctx.doomsdayClock >= 70)
    && (ctx.policies.diploStance === 'expansion' || ctx.policies.diploStance === 'wolf_diplomacy')
  ) {
    push({
      role: 'diplomacy',
      alertKey: 'diplomacy:war_stance_exposure',
      goalId: 'warn_diplomacy_risk',
      layer: 'warning',
      severity: 69,
      diagnosisKey: 'advisor.diag.diplomacy.war_stance_exposure',
      diagnosisParams: { val: round1(ctx.doomsdayClock) },
      metricChip: null,
    });
  }
  if (ctx.sanctionedRecent) {
    push({
      role: 'diplomacy',
      alertKey: 'diplomacy:sanctioned',
      goalId: 'warn_diplomacy_risk',
      layer: 'warning',
      severity: 64,
      diagnosisKey: 'advisor.diag.diplomacy.sanctioned',
      diagnosisParams: { val: round1(ctx.prestige) },
      metricChip: null,
    });
  }
  if (ctx.prestige < 22 && ctx.deltas.prestige <= 0) {
    const val = round1(ctx.prestige);
    const gap = round1(Math.max(0, 22 - val));
    push({
      role: 'diplomacy',
      alertKey: 'diplomacy:prestige_cliff',
      goalId: 'warn_diplomacy_risk',
      layer: 'warning',
      severity: 56,
      diagnosisKey: 'advisor.diag.diplomacy.prestige_cliff',
      diagnosisParams: { val, cliff: 22, margin: gap },
      metricChip: { metricKey: 'metric.prestige', val, cliff: 22, margin: formatSignedNum(val - 22) },
    });
  }

  // Interior alerts
  if (ctx.zeroStabilityStreak >= 1 || ctx.stability < 25) {
    const val = round1(ctx.stability);
    const margin = formatSignedNum(val - 25);
    push({
      role: 'interior',
      alertKey: 'interior:stability_critical',
      goalId: 'crisis_regime_stability',
      layer: 'crisis',
      severity: 90,
      diagnosisKey: 'advisor.diag.interior.stability_critical',
      diagnosisParams: { val, cliff: 25, margin },
      metricChip: { metricKey: 'metric.stability', val, cliff: 25, margin },
    });
  } else if (ctx.stability < 32 || (ctx.stability < 38 && ctx.deltas.stability < 0)) {
    const val = round1(ctx.stability);
    const gap = round1(Math.max(0, val - 25));
    push({
      role: 'interior',
      alertKey: 'interior:stability_cliff',
      goalId: 'warn_stability_cliff',
      layer: 'warning',
      severity: 67,
      diagnosisKey: 'advisor.diag.interior.stability_cliff',
      diagnosisParams: { val, cliff: 25, margin: gap },
      metricChip: { metricKey: 'metric.stability', val, cliff: 25, margin: formatSignedNum(val - 25) },
    });
  }
  if (ctx.liberty < LIBERTY_REDLINE || ctx.lowLibertyStreak >= 1 || ctx.undergroundRevolt) {
    const val = round1(ctx.liberty);
    const margin = formatSignedNum(val - LIBERTY_REDLINE);
    push({
      role: 'interior',
      alertKey: 'interior:liberty_redline',
      goalId: ctx.undergroundRevolt ? 'crisis_regime_stability' : 'warn_liberty_cliff',
      layer: ctx.undergroundRevolt ? 'crisis' : 'warning',
      severity: ctx.undergroundRevolt ? 85 : 72,
      diagnosisKey: 'advisor.diag.interior.liberty_redline',
      diagnosisParams: { val, cliff: LIBERTY_REDLINE, margin },
      metricChip: { metricKey: 'metric.liberty', val, cliff: LIBERTY_REDLINE, margin },
    });
  } else if (ctx.liberty < 33 && ctx.deltas.liberty < 0) {
    const val = round1(ctx.liberty);
    const gap = round1(Math.max(0, val - LIBERTY_REDLINE));
    push({
      role: 'interior',
      alertKey: 'interior:liberty_approaching',
      goalId: 'warn_liberty_cliff',
      layer: 'warning',
      severity: 60,
      diagnosisKey: 'advisor.diag.interior.liberty_approaching',
      diagnosisParams: { val, cliff: LIBERTY_REDLINE, margin: gap },
      metricChip: { metricKey: 'metric.liberty', val, cliff: LIBERTY_REDLINE, margin: formatSignedNum(val - LIBERTY_REDLINE) },
    });
  }
  if (ctx.activeSynIds.has('immortal_class_riot')) {
    push({
      role: 'interior',
      alertKey: 'interior:immortal_riot',
      goalId: 'warn_synergy_trap',
      layer: 'warning',
      severity: 75,
      diagnosisKey: 'advisor.diag.interior.immortal_riot',
      diagnosisParams: { val: round1(ctx.stability) },
      metricChip: null,
    });
  }
  if (ctx.policies.regimeTrack === 'strongman' && ctx.liberty > 68) {
    const val = round1(ctx.liberty);
    const margin = formatSignedNum(val - 75);
    push({
      role: 'interior',
      alertKey: 'interior:regime_schizophrenia',
      goalId: 'warn_synergy_trap',
      layer: 'warning',
      severity: ctx.liberty > 75 ? 74 : 62,
      diagnosisKey: 'advisor.diag.interior.regime_schizophrenia',
      diagnosisParams: { val, cliff: 75, margin },
      metricChip: { metricKey: 'metric.liberty', val, cliff: 75, margin },
    });
  }
  if (ctx.happiness < 33 || (ctx.happiness < 39 && ctx.deltas.happiness < 0)) {
    const val = round1(ctx.happiness);
    const margin = formatSignedNum(val - 30);
    push({
      role: 'interior',
      alertKey: 'interior:happiness_cliff',
      goalId: 'warn_stability_cliff',
      layer: 'warning',
      severity: 59,
      diagnosisKey: 'advisor.diag.interior.happiness_cliff',
      diagnosisParams: { val, cliff: 30, margin },
      metricChip: { metricKey: 'metric.happiness', val, cliff: 30, margin },
    });
  }

  // Broker alerts
  if (ctx.activeUltimatums.length > 0) {
    const top = ctx.activeUltimatums[0];
    const yearsLeft = Number.isFinite(top.deadlineYear) ? Math.max(0, top.deadlineYear - ctx.year) : 1;
    const val = round1(top.val);
    push({
      role: 'broker',
      alertKey: `broker:ultimatum:${top.fid}`,
      goalId: 'crisis_regime_stability',
      layer: 'crisis',
      severity: 91,
      diagnosisKey: 'advisor.diag.broker.ultimatum',
      diagnosisParams: {
        faction: top.fid,
        factionId: top.fid,
        factionKey: `faction.${top.fid}`,
        val,
        cliff: 30,
        years: yearsLeft,
      },
      metricChip: { metricKey: `faction.${top.fid}`, val, cliff: 30, margin: formatSignedNum(val - 30) },
    });
  }
  if (ctx.lowFactions.length > 0) {
    const low = ctx.lowFactions[0];
    const val = round1(low.val);
    const margin = formatSignedNum(val - FACTION_ULTIMATUM_THRESHOLD);
    push({
      role: 'broker',
      alertKey: `broker:faction_cliff:${low.fid}`,
      goalId: 'warn_faction_cliff',
      layer: 'warning',
      severity: low.yearsLow >= 1 ? 73 : 63,
      diagnosisKey: 'advisor.diag.broker.faction_cliff',
      diagnosisParams: {
        faction: low.fid,
        factionId: low.fid,
        factionKey: `faction.${low.fid}`,
        val,
        cliff: FACTION_ULTIMATUM_THRESHOLD,
        margin,
      },
      metricChip: { metricKey: `faction.${low.fid}`, val, cliff: FACTION_ULTIMATUM_THRESHOLD, margin },
    });
  }
  if (ctx.leakProb >= BROKER_RESTRAINT_LEAK_PROB || ctx.scandalRecent) {
    const pct = Math.round(ctx.leakProb * 100);
    push({
      role: 'broker',
      alertKey: 'broker:scandal_risk',
      goalId: 'warn_scandal_risk',
      layer: 'warning',
      severity: ctx.leakProb >= 0.50 ? 68 : 57,
      diagnosisKey: 'advisor.diag.broker.scandal_risk',
      diagnosisParams: { pct, cliff: 30 },
      metricChip: {
        metricKey: 'metric.swissFund',
        val: `${pct}%`,
        cliff: '30%',
        margin: formatSignedPct(pct - 30),
      },
    });
  }

  sortAlerts(allAlerts);
  return { byRole, allAlerts };
}

/**
 * Detect active crisis and pre-cliff warning alerts grouped by minister role.
 * @param {object} st
 * @param {object} [worldCtx]
 * @param {object|null} [countryMeta]
 * @param {object} [opts]
 * @returns {{ byRole: Record<string, object|null>, allAlerts: Array<object> }}
 */
export function detectCabinetAlerts(st, worldCtx = {}, countryMeta = null, opts = {}) {
  const ctx = buildAdvisorContext(st, worldCtx, countryMeta, opts);
  return detectAlertsFromCtx(ctx);
}

function computeBaselineGoalId(ctx) {
  if (ctx.powerRank <= 15 || (ctx.pop >= 60_000_000 && ctx.gdp >= 300_000_000_000)) {
    return 'base_great_power';
  }
  if (ctx.year >= 2026 && (ctx.tech >= 75 || ctx.prosperityRank <= 20) && ctx.hasOpenSingularitySlot) {
    return 'base_singularity_sprint';
  }
  if (
    ctx.initPop < SMALL_NATION_POP_THRESHOLD
    && (
      ctx.resourceTags.has('microstate')
      || ctx.resourceTags.has('island')
      || ctx.seaLevelRisk
      || ctx.initPop < 1_500_000
    )
  ) {
    return 'base_island_haven';
  }
  if (ctx.gdpPpp >= 18_000 || ctx.prosperityRank <= 35) {
    return 'base_prosperity_hub';
  }
  if (ctx.resourceTags.has('oil') || ctx.resourceTags.has('minerals')) {
    return 'base_resource_transition';
  }
  if (ctx.gdpPpp < 6_000 || ctx.economy < 42) {
    return 'base_developing_catchup';
  }
  return 'base_balanced_rise';
}

function inferGoalFromCtx(ctx, alertBundle) {
  const baselineGoalId = computeBaselineGoalId(ctx);
  const alerts = alertBundle.allAlerts;

  const findPrimaryForGoal = (goalId) => (
    alerts.find((a) => a.goalId === goalId) || null
  );

  // Layer 1: strict crisis override priority
  if (ctx.nuked || ctx.globalNuclearWinter >= 20) {
    return {
      goalId: 'crisis_nuclear_survival',
      layer: 'crisis',
      baselineGoalId,
      primaryAlert: findPrimaryForGoal('crisis_nuclear_survival'),
      alerts,
    };
  }
  if (ctx.warLosing || ctx.atWar || ctx.globalWorldWar) {
    return {
      goalId: 'crisis_war_defense',
      layer: 'crisis',
      baselineGoalId,
      primaryAlert: findPrimaryForGoal('crisis_war_defense'),
      alerts,
    };
  }
  if (ctx.bankrupt) {
    return {
      goalId: 'crisis_fiscal_rescue',
      layer: 'crisis',
      baselineGoalId,
      primaryAlert: findPrimaryForGoal('crisis_fiscal_rescue'),
      alerts,
    };
  }
  if (ctx.ultimatumCount > 0 || ctx.zeroStabilityStreak >= 1 || ctx.stability < 25 || ctx.undergroundRevolt) {
    return {
      goalId: 'crisis_regime_stability',
      layer: 'crisis',
      baselineGoalId,
      primaryAlert: findPrimaryForGoal('crisis_regime_stability'),
      alerts,
    };
  }
  if (ctx.seaLevelRisk && ctx.year >= 2050 && !ctx.seaLevelSurvived) {
    return {
      goalId: 'crisis_sea_level',
      layer: 'crisis',
      baselineGoalId,
      primaryAlert: findPrimaryForGoal('crisis_sea_level'),
      alerts,
    };
  }
  if (ctx.pandemicRecent || ctx.ecology < 22) {
    return {
      goalId: 'crisis_ecology_pandemic',
      layer: 'crisis',
      baselineGoalId,
      primaryAlert: findPrimaryForGoal('crisis_ecology_pandemic'),
      alerts,
    };
  }

  // Layer 2: highest-severity pre-cliff warning
  if (alerts.length > 0) {
    const primaryAlert = alerts[0];
    return {
      goalId: primaryAlert.goalId,
      layer: 'warning',
      baselineGoalId,
      primaryAlert,
      alerts,
    };
  }

  // Layer 3: long-term structural baseline
  return {
    goalId: baselineGoalId,
    layer: 'baseline',
    baselineGoalId,
    primaryAlert: null,
    alerts,
  };
}

/**
 * Automatically infer the 3-layer national goal (crisis -> warning -> baseline).
 * @param {object} st
 * @param {object} [worldCtx]
 * @param {object|null} [countryMeta]
 * @param {object} [opts]
 * @returns {{ goalId: string, layer: 'crisis'|'warning'|'baseline', baselineGoalId: string, primaryAlert: object|null, alerts: Array<object> }}
 */
export function inferNationalGoal(st, worldCtx = {}, countryMeta = null, opts = {}) {
  const ctx = buildAdvisorContext(st, worldCtx, countryMeta, opts);
  const alertBundle = detectAlertsFromCtx(ctx);
  return inferGoalFromCtx(ctx, alertBundle);
}

function canSwitchSecretProject(ctx, goal, allowHighProgressInFiscal = false) {
  const cur = ctx.policies.secretProject || 'none';
  if (!cur || cur === 'none') return true;
  if (ctx.secretProgress < SECRET_PROTECT_PROGRESS) return true;
  if (allowHighProgressInFiscal && goal.goalId === 'crisis_fiscal_rescue') return true;
  return false;
}

function gainsNegativeSynergy(briefModel, ids = null) {
  const gained = briefModel?.gainedSynergies;
  if (!Array.isArray(gained)) return false;
  return gained.some((s) => !s.positive && (!ids || ids.includes(s.id)));
}

function createActionCollector(ctx) {
  const recommendations = [];
  const seen = new Set();
  const stateWithYear = ctx.st.year === ctx.year ? ctx.st : { ...ctx.st, year: ctx.year };

  const addPolicy = (slot, optionId, { avoidNegativeSynergies = null, allowEraLocked = true } = {}) => {
    if (recommendations.length >= 2) return false;
    const key = `policy|${slot}|${optionId}`;
    if (seen.has(key)) return false;
    const briefModel = buildPolicyBriefModel(stateWithYear, slot, optionId);
    if (SKIP_POLICY_STATUSES.has(briefModel.status)) return false;
    if (!allowEraLocked && briefModel.status === 'era_locked') return false;
    if (avoidNegativeSynergies && gainsNegativeSynergy(briefModel, avoidNegativeSynergies === true ? null : avoidNegativeSynergies)) {
      return false;
    }

    const warnings = [];
    if (slot === 'secretProject' && briefModel.resetProgressPct > 0) {
      warnings.push({ kind: 'reset_secret', pct: briefModel.resetProgressPct });
    }
    if (slot === 'secretProject' && briefModel.logsNukeLedger) {
      warnings.push({ kind: 'nuke_ledger' });
    }
    if (slot === 'regimeTrack') {
      const years = briefModel.transitionPain?.years || POLICY_SLOTS.regimeTrack.transitionPainYears || 3;
      warnings.push({ kind: 'regime_pain', years });
    }

    seen.add(key);
    recommendations.push({
      kind: 'policy',
      slot,
      optionId,
      executable: briefModel.status === 'ready',
      briefModel,
      warnings,
    });
    return true;
  };

  const addTech = (trackId, { allowEraLocked = false } = {}) => {
    if (recommendations.length >= 2) return false;
    if (!TECH_TRACKS[trackId]) return false;
    const key = `tech|${trackId}`;
    if (seen.has(key)) return false;
    const briefModel = buildTechBriefModel(stateWithYear, trackId);
    if (briefModel.status === 'max') return false;
    if (!allowEraLocked && briefModel.status === 'era_locked') return false;

    seen.add(key);
    recommendations.push({
      kind: 'tech',
      trackId,
      executable: briefModel.status === 'ready',
      briefModel,
      warnings: [],
    });
    return true;
  };

  const addSwiss = (factionId = null) => {
    if (recommendations.length >= 2) return false;
    const normalized = factionId || null;
    const key = `swiss|${normalized ?? 'auto'}`;
    if (seen.has(key)) return false;
    const briefModel = buildSwissBriefModel(stateWithYear, normalized, SWISS_ACTION_AMOUNT);
    const prevLedger = Array.isArray(ctx.st.secretLedger) ? ctx.st.secretLedger : [];
    const beforeLeakProb = computeScandalLeakProb(stateWithYear);
    const projectedLeakProb = computeScandalLeakProb({
      ...stateWithYear,
      secretLedger: [...prevLedger, { kind: 'preview' }],
    });
    const cooldownRemaining = Math.max(0, num(briefModel.cooldownRemaining, ctx.swissCooldownRemaining));
    const onCooldown = cooldownRemaining > 0;

    const warnings = [];
    if (projectedLeakProb >= 0.25 || ctx.leakProb >= 0.20) {
      warnings.push({ kind: 'scandal_risk', pct: Math.round(projectedLeakProb * 100) });
    }

    seen.add(key);
    recommendations.push({
      kind: 'swiss',
      factionId: normalized,
      amount: SWISS_ACTION_AMOUNT,
      executable: briefModel.status === 'ready' && !onCooldown,
      cooldownRemaining,
      disabledReasonKey: onCooldown ? 'advisor.swiss_cooldown' : null,
      disabledReasonParams: onCooldown ? { years: cooldownRemaining } : null,
      briefModel,
      warnings,
      _leakBefore: beforeLeakProb,
      _leakAfter: projectedLeakProb,
    });
    return true;
  };

  return { recommendations, addPolicy, addTech, addSwiss };
}

function synergyDeltaWeight(synergy, targetPositive) {
  if (!synergy?.deltas || typeof synergy.deltas !== 'object') return 0;
  let total = 0;
  for (const val of Object.values(synergy.deltas)) {
    if (!Number.isFinite(val)) continue;
    if (targetPositive && val > 0) total += val;
    if (!targetPositive && val < 0) total += Math.abs(val);
  }
  return total;
}

function pickOpposingRole(speakerRole, preferredRoles = []) {
  for (const r of preferredRoles) {
    if (r && r !== speakerRole && ROLE_ORDER.has(r)) return r;
  }
  for (const r of ADVISOR_ROLES) {
    if (r !== speakerRole) return r;
  }
  return speakerRole === 'interior' ? 'finance' : 'interior';
}

function buildRecommendationTradeoffs(rec) {
  const model = rec?.briefModel || {};
  const out = [];

  const antiSynergies = (Array.isArray(model.gainedSynergies) ? model.gainedSynergies : [])
    .filter((s) => !s.positive)
    .slice()
    .sort((a, b) => (
      synergyDeltaWeight(b, false) - synergyDeltaWeight(a, false)
      || String(a.id).localeCompare(String(b.id))
    ));
  for (const s of antiSynergies) {
    if (out.length >= MAX_TRADEOFFS) break;
    out.push({ kind: 'anti_synergy', synergyId: s.id });
  }

  const lostSynergies = (Array.isArray(model.lostSynergies) ? model.lostSynergies : [])
    .filter((s) => s.positive)
    .slice()
    .sort((a, b) => (
      synergyDeltaWeight(b, true) - synergyDeltaWeight(a, true)
      || String(a.id).localeCompare(String(b.id))
    ));
  for (const s of lostSynergies) {
    if (out.length >= MAX_TRADEOFFS) break;
    out.push({ kind: 'lost_synergy', synergyId: s.id });
  }

  if (rec.kind === 'swiss' && out.length < MAX_TRADEOFFS) {
    const beforeProb = num(rec._leakBefore, 0);
    const afterProb = num(rec._leakAfter, beforeProb);
    const afterPct = Math.round(afterProb * 100);
    const deltaPct = Math.max(0, Math.round((afterProb - beforeProb) * 100));
    if (afterPct > 0 || deltaPct > 0) {
      out.push({ kind: 'leak_prob', deltaPct, afterPct });
    }
  }

  const negMetrics = [];
  if (rec.kind === 'policy') {
    let hasTreasuryNeg = false;
    for (const d of model.annualDeltas || []) {
      if (Number.isFinite(d?.value) && d.value < 0) {
        const rounded = round4(d.value);
        if (rounded < 0) {
          negMetrics.push({ kind: 'metric', metric: d.key, delta: rounded });
          if (d.key === 'treasury') hasTreasuryNeg = true;
        }
      }
    }
    const taxDelta = model.taxEfficiency?.annualDelta;
    if (!hasTreasuryNeg && Number.isFinite(taxDelta) && taxDelta < 0) {
      negMetrics.push({ kind: 'metric', metric: 'treasury', delta: round4(taxDelta) });
    }
    negMetrics.sort((a, b) => (
      Math.abs(b.delta) - Math.abs(a.delta)
      || a.metric.localeCompare(b.metric)
    ));
  }

  const upsetFactions = (Array.isArray(model.factionAffinities) ? model.factionAffinities : [])
    .filter((a) => a && a.dir === 'down')
    .slice()
    .sort((a, b) => (
      Number(Boolean(b.strong)) - Number(Boolean(a.strong))
      || Math.abs(num(b.weight, 0)) - Math.abs(num(a.weight, 0))
      || String(a.id).localeCompare(String(b.id))
    ))
    .map((a) => ({ kind: 'faction', factionId: a.id, strong: Boolean(a.strong) }));

  const rem = MAX_TRADEOFFS - out.length;
  if (rem > 0) {
    const metricBudget = upsetFactions.length > 0 && rem >= 2 ? rem - 1 : rem;
    const pickedMetrics = Math.min(negMetrics.length, metricBudget);
    for (let i = 0; i < pickedMetrics; i += 1) {
      out.push(negMetrics[i]);
    }
    for (const f of upsetFactions) {
      if (out.length >= MAX_TRADEOFFS) break;
      out.push(f);
    }
    for (let i = pickedMetrics; i < negMetrics.length && out.length < MAX_TRADEOFFS; i += 1) {
      out.push(negMetrics[i]);
    }
  }

  if (out.length < MAX_TRADEOFFS && negMetrics.length === 0) {
    if (rec.kind === 'tech' && num(model.treasuryCost, 0) > 0) {
      out.push({ kind: 'cost', amount: num(model.treasuryCost, 0), currency: 'treasury' });
    } else if (rec.kind === 'swiss' && num(model.cost, 0) > 0) {
      out.push({ kind: 'cost', amount: num(model.cost, 0), currency: 'swiss' });
    }
  }

  return out;
}

function buildRecommendationDissent(advisorRole, tradeoffs) {
  if (!Array.isArray(tradeoffs) || tradeoffs.length === 0) return null;

  let techFallback = null;
  for (const item of tradeoffs) {
    if (item.kind === 'anti_synergy') {
      const roles = SYNERGY_DISSENT_ROLES[item.synergyId] || ['finance', 'diplomacy', 'interior', 'tech', 'military'];
      return {
        role: pickOpposingRole(advisorRole, roles),
        key: 'advisor.dissent.anti_synergy',
        params: {
          synergy: item.synergyId,
          synergyId: item.synergyId,
          synergyKey: `synergy.${item.synergyId}`,
        },
      };
    }
    if (item.kind === 'lost_synergy') {
      const roles = SYNERGY_DISSENT_ROLES[item.synergyId] || ['finance', 'tech', 'diplomacy', 'interior'];
      return {
        role: pickOpposingRole(advisorRole, roles),
        key: 'advisor.dissent.lost_synergy',
        params: {
          synergy: item.synergyId,
          synergyId: item.synergyId,
          synergyKey: `synergy.${item.synergyId}`,
        },
      };
    }
    if (item.kind === 'leak_prob') {
      return {
        role: pickOpposingRole(advisorRole, ['diplomacy', 'interior', 'finance']),
        key: 'advisor.dissent.scandal',
        params: {
          pct: item.afterPct,
          delta: formatSignedPct(item.deltaPct),
        },
      };
    }
    if (item.kind === 'metric') {
      const spec = METRIC_DISSENT_SPEC[item.metric];
      if (spec) {
        return {
          role: pickOpposingRole(advisorRole, spec.roles),
          key: spec.key,
          params: {
            val: formatSignedNum(item.delta),
            metric: item.metric,
            metricKey: `metric.${item.metric}`,
          },
        };
      }
      if (!techFallback) techFallback = item;
      continue;
    }
    if (item.kind === 'faction') {
      const roles = FACTION_DISSENT_ROLES[item.factionId] || ['broker', 'interior', 'diplomacy'];
      return {
        role: pickOpposingRole(advisorRole, roles),
        key: 'advisor.dissent.faction',
        params: {
          faction: item.factionId,
          factionId: item.factionId,
          factionKey: `faction.${item.factionId}`,
        },
      };
    }
    if (item.kind === 'cost') {
      const metric = item.currency === 'swiss' ? 'swissFund' : 'treasury';
      return {
        role: pickOpposingRole(advisorRole, ['finance', 'broker', 'interior']),
        key: 'advisor.dissent.treasury',
        params: {
          val: formatSignedNum(-Math.abs(item.amount)),
          metric,
          metricKey: `metric.${metric}`,
          isUpfront: true,
        },
      };
    }
  }

  if (techFallback) {
    return {
      role: pickOpposingRole(advisorRole, ['tech', 'finance', 'diplomacy']),
      key: 'advisor.dissent.treasury',
      params: {
        val: formatSignedNum(techFallback.delta),
        metric: techFallback.metric,
        metricKey: `metric.${techFallback.metric}`,
      },
    };
  }
  return null;
}

function computeRecommendationRiskScore(rec) {
  const model = rec?.briefModel || {};
  let score = 0;

  for (const s of model.gainedSynergies || []) {
    if (!s.positive) score += 6;
  }
  for (const s of model.lostSynergies || []) {
    if (s.positive) score += 3.5;
  }

  if (rec.kind === 'policy') {
    score += num(model.pcCost, 0) * 0.15;
    for (const d of model.annualDeltas || []) {
      if (Number.isFinite(d?.value) && d.value < 0) {
        score += d.key === 'treasury' ? Math.abs(d.value) * 0.45 : Math.abs(d.value) * 2.0;
      }
    }
    const taxDelta = model.taxEfficiency?.annualDelta;
    if (Number.isFinite(taxDelta) && taxDelta < 0) {
      score += Math.abs(taxDelta) * 0.25;
    }
    for (const a of model.factionAffinities || []) {
      if (a && a.dir === 'down') {
        score += Math.abs(num(a.weight, 0)) * 1.4;
      }
    }
    if (rec.slot === 'regimeTrack') {
      score += 3.0;
      for (const d of model.transitionPain?.deltas || []) {
        if (Number.isFinite(d?.value) && d.value < 0) {
          score += Math.abs(d.value) * 0.1;
        }
      }
    }
    if (rec.slot === 'secretProject') {
      score += num(model.resetProgressPct, 0) / 20;
      if (model.logsNukeLedger) score += 4.0;
      score += num(model.projectDurationYears, 0) * 0.25;
    }
    score += BOLD_POLICY_BIAS[rec.optionId] || 0;
  } else if (rec.kind === 'tech') {
    score += num(model.treasuryCost, 0) * 0.12 + num(model.nextLevel, 1) * 0.3;
  } else if (rec.kind === 'swiss') {
    score += num(rec._leakAfter, 0) * 10;
    if (rec.factionId !== null) score += 0.8;
  }

  return round4(score);
}

function enrichMinisterRecommendations(advisorRole, recommendations) {
  if (!Array.isArray(recommendations) || recommendations.length === 0) return;

  const scores = [];
  for (const rec of recommendations) {
    const tradeoffs = buildRecommendationTradeoffs(rec);
    const dissent = buildRecommendationDissent(advisorRole, tradeoffs);
    scores.push(computeRecommendationRiskScore(rec));
    rec.tradeoffs = tradeoffs;
    rec.dissent = dissent;
    rec.stance = null;
    if ('_leakBefore' in rec) delete rec._leakBefore;
    if ('_leakAfter' in rec) delete rec._leakAfter;
  }

  if (recommendations.length < 2) return;
  const minScore = Math.min(...scores);
  const maxScore = Math.max(...scores);
  if ((maxScore - minScore) < STANCE_SCORE_EPSILON) return;

  for (let i = 0; i < recommendations.length; i += 1) {
    if (scores[i] === minScore) recommendations[i].stance = 'cautious';
    else if (scores[i] === maxScore) recommendations[i].stance = 'bold';
  }
}

function buildFinanceAdvice(ctx, goal, alert) {
  const { recommendations, addPolicy } = createActionCollector(ctx);
  const taxHavenBad = ['fiscal_black_hole', 'offshore_empty_city'];
  const isNeutral = ctx.policies.diploStance === 'neutral';
  const worldVaultEligible = isNeutral
    && ctx.prestige >= WORLD_VAULT_MIN_PRESTIGE
    && ctx.cumulativeDebt < WORLD_VAULT_MAX_DEBT
    && ctx.debtHighStreak === 0;
  const keepTaxHaven = ctx.policies.budgetFocus === 'tax_haven'
    && (ctx.activeSynIds.has('world_vault') || worldVaultEligible);
  const keepTechGamble = ctx.policies.budgetFocus === 'tech_gamble'
    && !ctx.activeSynIds.has('research_bubble')
    && (
      ctx.activeSynIds.has('infinite_compute_dividend')
      || ctx.activeSynIds.has('allied_rd_pact')
      || (ctx.netFiscal >= 0 && ctx.treasury >= 60)
    );
  const keepWelfare = ctx.policies.budgetFocus === 'welfare'
    && (ctx.activeSynIds.has('cooperative_five_year') || ctx.happiness < 55);
  const currentSecret = ctx.policies.secretProject || 'none';
  const canAbortLow = currentSecret !== 'none' && ctx.secretProgress < SECRET_PROTECT_PROGRESS;
  const canAbortExtreme = currentSecret !== 'none'
    && goal.goalId === 'crisis_fiscal_rescue'
    && ctx.debtRatio > DEBT_BANKRUPTCY_RATIO
    && ctx.netFiscal < 0;

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.finance.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};

  if (alert) {
    switch (alert.alertKey) {
      case 'finance:debt_bankrupt':
        if (isNeutral) addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        addPolicy('budgetFocus', 'balanced');
        if (!isNeutral) addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        if (canAbortLow) addPolicy('secretProject', 'none');
        if (ctx.ecology >= 36) addPolicy('budgetFocus', 'industry', { avoidNegativeSynergies: ['cyber_smog_bill'] });
        if (canAbortExtreme) addPolicy('secretProject', 'none');
        break;
      case 'finance:fiscal_black_hole':
        addPolicy('budgetFocus', 'balanced');
        if (ctx.ecology >= 36) addPolicy('budgetFocus', 'industry', { avoidNegativeSynergies: ['cyber_smog_bill'] });
        break;
      case 'finance:debt_cliff':
      case 'finance:deficit_drain':
        if (isNeutral) addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        addPolicy('budgetFocus', 'balanced');
        if (!isNeutral) addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        if (ctx.ecology >= 36) addPolicy('budgetFocus', 'industry', { avoidNegativeSynergies: ['cyber_smog_bill'] });
        break;
      case 'finance:guns_crash_cliff':
        addPolicy('budgetFocus', 'balanced');
        if (ctx.ecology >= 36) addPolicy('budgetFocus', 'industry', { avoidNegativeSynergies: ['cyber_smog_bill'] });
        addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        break;
      case 'finance:smog_cliff':
        addPolicy('budgetFocus', 'balanced');
        addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        break;
      default:
        break;
    }
  } else if (ctx.activeSynIds.has('research_bubble')) {
    if (ctx.ecology >= 40) {
      addPolicy('budgetFocus', 'industry', { avoidNegativeSynergies: ['cyber_smog_bill'] });
    }
    addPolicy('budgetFocus', 'balanced');
    if (recommendations.length > 0) {
      diagnosisKey = 'advisor.base.finance.growth_push';
    }
  } else if (ctx.netFiscal < 0) {
    diagnosisKey = 'advisor.base.finance.deficit_watch';
    diagnosisParams = { val: round1(ctx.netFiscal) };
    const greenExportReady = (num(ctx.techLevels.fusion, 0) >= 1 || num(ctx.techLevels.robotics, 0) >= 1)
      && ctx.ecology >= 40;
    const communeCoopReady = ctx.policies.regimeTrack === 'commune'
      && ctx.stability >= 50
      && ctx.ecology >= 36;
    if (!keepTaxHaven) {
      if (worldVaultEligible) {
        addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
      }
      if ((ctx.ecology >= 45 && ctx.economy < 65) || greenExportReady || communeCoopReady) {
        addPolicy('budgetFocus', 'industry', { avoidNegativeSynergies: ['cyber_smog_bill'] });
      }
      if (ctx.policies.budgetFocus !== 'tax_haven' && ctx.policies.budgetFocus !== 'industry') {
        addPolicy('budgetFocus', 'balanced');
      }
    }
  } else if (
    goal.baselineGoalId === 'base_island_haven'
    || goal.baselineGoalId === 'base_prosperity_hub'
  ) {
    if (worldVaultEligible && !keepTechGamble) {
      if (addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad })) {
        diagnosisKey = 'advisor.base.finance.growth_push';
      }
    }
  } else if (
    goal.baselineGoalId === 'base_developing_catchup'
    || goal.baselineGoalId === 'base_resource_transition'
  ) {
    if (ctx.ecology >= 45 && ctx.economy < 65 && !keepTaxHaven && !keepTechGamble) {
      if (addPolicy('budgetFocus', 'industry', { avoidNegativeSynergies: ['cyber_smog_bill'] })) {
        diagnosisKey = 'advisor.base.finance.growth_push';
      }
    }
  } else if (ctx.economy < 60 && ctx.ecology >= 45 && !keepTaxHaven && !keepTechGamble) {
    if (addPolicy('budgetFocus', 'industry', { avoidNegativeSynergies: ['cyber_smog_bill'] })) {
      diagnosisKey = 'advisor.base.finance.growth_push';
    }
  }

  if (!alert && recommendations.length === 0) {
    const isHavenGoalWithVault = worldVaultEligible
      && (goal.baselineGoalId === 'base_island_haven' || goal.baselineGoalId === 'base_prosperity_hub');
    const canCommuneIndustry = ctx.policies.regimeTrack === 'commune'
      && ctx.stability >= 50
      && ctx.policies.budgetFocus !== 'industry'
      && ctx.policies.budgetFocus !== 'welfare'
      && !keepTechGamble
      && ctx.ecology >= 36;
    const canGreenExport = ctx.policies.budgetFocus !== 'industry'
      && !keepTaxHaven
      && !keepTechGamble
      && !keepWelfare
      && !isHavenGoalWithVault
      && (num(ctx.techLevels.fusion, 0) >= 1 || num(ctx.techLevels.robotics, 0) >= 1)
      && ctx.ecology >= 40;
    if (
      (canCommuneIndustry || canGreenExport)
      && addPolicy('budgetFocus', 'industry', { avoidNegativeSynergies: ['cyber_smog_bill'] })
    ) {
      diagnosisKey = 'advisor.base.finance.growth_push';
    }
  }

  return {
    diagnosisKey,
    diagnosisParams,
    recommendations,
    holdKey: recommendations.length === 0 ? 'advisor.hold.finance' : null,
    holdParams: {},
  };
}

function buildMilitaryAdvice(ctx, goal, alert) {
  const { recommendations, addPolicy, addTech } = createActionCollector(ctx);
  const canMilitaryBudget = ctx.economy >= MILITARY_ECON_FLOOR;
  const isOverstretch = ctx.activeSynIds.has('guns_over_butter_crash')
    || (ctx.policies.budgetFocus === 'military' && ctx.economy < MILITARY_ECON_FLOOR);
  const canNuke = ctx.year >= 2020 && !ctx.hasNukes && canSwitchSecretProject(ctx, goal, false);
  const roboticsLvl = num(ctx.techLevels.robotics, 0);
  const roboticsMinYear = num(TECH_TRACKS.robotics?.minYear, 2026);
  const roboticsSafe = roboticsLvl < 2 || hasEntry(ctx.st.flags, 'ubi') || ctx.atWar || ctx.warLosing;
  const canRobotics = ctx.year >= roboticsMinYear && roboticsSafe;

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.military.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};
  let holdKey = 'advisor.hold.military';

  if (isOverstretch) {
    holdKey = 'advisor.hold.military_overstretch';
    if (!alert) diagnosisKey = 'advisor.base.military.overstretch';
    if (canRobotics) addTech('robotics');
    if (alert && (alert.alertKey === 'military:nuclear_crisis' || alert.alertKey === 'military:doomsday_high') && canNuke) {
      addPolicy('secretProject', 'nuke');
    }
  } else if (alert) {
    switch (alert.alertKey) {
      case 'military:nuclear_crisis':
        if (canNuke) addPolicy('secretProject', 'nuke');
        if (canRobotics) addTech('robotics');
        if (canMilitaryBudget && !ctx.bankrupt) addPolicy('budgetFocus', 'military');
        break;
      case 'military:war_active':
        if (canMilitaryBudget) addPolicy('budgetFocus', 'military');
        if (canRobotics) addTech('robotics');
        if (canNuke && ctx.policies.diploStance !== 'ally_bloc') addPolicy('secretProject', 'nuke');
        if (!canMilitaryBudget && recommendations.length === 0) {
          holdKey = 'advisor.hold.military_overstretch';
        }
        break;
      case 'military:doomsday_high':
        if (canNuke) addPolicy('secretProject', 'nuke');
        if (canMilitaryBudget && ctx.military < 55) addPolicy('budgetFocus', 'military');
        if (canRobotics && roboticsLvl < 2) addTech('robotics');
        break;
      case 'military:defense_vacuum':
        if (canMilitaryBudget) addPolicy('budgetFocus', 'military');
        if (canRobotics) addTech('robotics');
        if (canNuke && ctx.policies.diploStance !== 'ally_bloc') addPolicy('secretProject', 'nuke');
        if (!canMilitaryBudget && recommendations.length === 0) {
          holdKey = 'advisor.hold.military_overstretch';
        }
        break;
      default:
        break;
    }
  } else if (
    ctx.year >= roboticsMinYear
    && roboticsSafe
    && roboticsLvl < 2
    && (goal.baselineGoalId === 'base_great_power' || goal.baselineGoalId === 'base_singularity_sprint')
  ) {
    if (addTech('robotics')) diagnosisKey = 'advisor.base.military.deterrence';
  } else if (
    goal.baselineGoalId === 'base_great_power'
    && ctx.military < 55
    && ctx.economy >= 50
    && !ctx.bankrupt
  ) {
    if (addPolicy('budgetFocus', 'military')) diagnosisKey = 'advisor.base.military.deterrence';
  } else if (
    canNuke
    && goal.baselineGoalId === 'base_great_power'
    && ctx.policies.diploStance !== 'ally_bloc'
    && ctx.doomsdayClock >= 45
  ) {
    if (addPolicy('secretProject', 'nuke')) diagnosisKey = 'advisor.base.military.deterrence';
  }

  return {
    diagnosisKey,
    diagnosisParams,
    recommendations,
    holdKey: recommendations.length === 0 ? holdKey : null,
    holdParams: {},
  };
}

function recommendEligibleTechWonder(ctx, addPolicy) {
  if ((ctx.policies.secretProject || 'none') !== 'none') return false;
  if (ctx.treasury < 55 || ctx.bankrupt) return false;
  const interstellarLvl = num(ctx.techLevels.interstellar, 0);
  const spaceLvl = num(ctx.techLevels.space, 0);
  const aiLvl = num(ctx.techLevels.ai, 0);
  const biotechLvl = num(ctx.techLevels.biotech, 0);
  const starMinYear = Math.max(2060, num(POLICY_SLOTS.secretProject?.options?.star_ark?.minYear, 2060));
  const spaceMinYear = Math.max(2034, num(POLICY_SLOTS.secretProject?.options?.space_elevator?.minYear, 2034));
  const aiMinYear = Math.max(2026, num(POLICY_SLOTS.secretProject?.options?.ai_overlord?.minYear, 2026));
  const immMinYear = Math.max(2026, num(POLICY_SLOTS.secretProject?.options?.immortality?.minYear, 2026));

  if (ctx.year >= starMinYear && interstellarLvl >= 2 && !hasEntry(ctx.st.wonders, 'star_ark')) {
    if (addPolicy('secretProject', 'star_ark', { allowEraLocked: false })) return true;
  }
  if (ctx.year >= spaceMinYear && spaceLvl >= 2 && !hasEntry(ctx.st.wonders, 'space_elevator')) {
    if (addPolicy('secretProject', 'space_elevator', { allowEraLocked: false })) return true;
  }
  if (ctx.year >= aiMinYear && aiLvl >= 3 && !hasEntry(ctx.st.wonders, 'ai_overlord')) {
    if (addPolicy('secretProject', 'ai_overlord', { allowEraLocked: false })) return true;
  }
  if (
    ctx.year >= immMinYear
    && biotechLvl >= 2
    && ctx.policies.regimeTrack !== 'oligarchy'
    && !hasEntry(ctx.st.wonders, 'immortality')
  ) {
    if (
      addPolicy('secretProject', 'immortality', {
        allowEraLocked: false,
        avoidNegativeSynergies: ['immortal_class_riot'],
      })
    ) {
      return true;
    }
  }
  return false;
}

function buildTechAdvice(ctx, goal, alert) {
  const { recommendations, addPolicy, addTech } = createActionCollector(ctx);
  const canSecret = canSwitchSecretProject(ctx, goal, false);
  const canTechGamble = !ctx.bankrupt && !(ctx.treasury <= 22 && ctx.netFiscal < 0);
  const spaceLvl = num(ctx.techLevels.space, 0);
  const interstellarLvl = num(ctx.techLevels.interstellar, 0);
  const fusionLvl = num(ctx.techLevels.fusion, 0);
  const aiLvl = num(ctx.techLevels.ai, 0);

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.tech.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};

  if (alert) {
    switch (alert.alertKey) {
      case 'tech:sea_level_critical':
        if (spaceLvl < 2) addTech('space');
        if (canSecret) addPolicy('secretProject', 'space_elevator');
        if (ctx.year >= 2060 && interstellarLvl < 2) addTech('interstellar');
        if (ctx.year >= 2060 && canSecret) addPolicy('secretProject', 'star_ark');
        if (canTechGamble) addPolicy('budgetFocus', 'tech_gamble', { avoidNegativeSynergies: ['research_bubble'] });
        break;
      case 'tech:sea_level_early':
        if (spaceLvl < 2) addTech('space');
        if (canSecret) addPolicy('secretProject', 'space_elevator');
        addTech('fusion');
        if (canTechGamble && ctx.treasury > 30) {
          addPolicy('budgetFocus', 'tech_gamble', { avoidNegativeSynergies: ['research_bubble'] });
        }
        break;
      case 'tech:ecology_cliff':
        if (ctx.year >= 2026) {
          addTech('fusion');
          addTech('biotech');
        } else if (canTechGamble && ctx.treasury > 35 && ctx.tech < 65) {
          addPolicy('budgetFocus', 'tech_gamble', { avoidNegativeSynergies: ['research_bubble'] });
        }
        break;
      case 'tech:silicon_job_steal':
        if (ctx.year >= 2026) {
          recommendEligibleTechWonder(ctx, addPolicy);
          addTech('biotech');
          addTech('fusion');
          if (ctx.year >= 2060 && interstellarLvl < 2) addTech('interstellar');
          if (spaceLvl < 2) addTech('space');
          addTech('ai');
          addTech('space');
          if (ctx.year >= 2060) addTech('interstellar');
        }
        break;
      default:
        break;
    }
  } else if (ctx.pandemicRecent) {
    diagnosisKey = 'advisor.base.tech.research_push';
    if (ctx.year >= 2026) addTech('biotech');
    if (canTechGamble && ctx.treasury > 25) {
      addPolicy('budgetFocus', 'tech_gamble', { avoidNegativeSynergies: ['research_bubble'] });
    }
  } else if (
    ctx.year >= 2026
    && (goal.baselineGoalId === 'base_singularity_sprint' || goal.baselineGoalId === 'base_great_power')
  ) {
    recommendEligibleTechWonder(ctx, addPolicy);
    const agiReqs = SINGULARITY_WONDERS.agi_dominance.requiredTechLevels;
    const superReqs = SINGULARITY_WONDERS.superhuman_legion.requiredTechLevels;
    if (ctx.agiOpen) {
      if (aiLvl < agiReqs.ai) addTech('ai');
      if (fusionLvl < agiReqs.fusion) addTech('fusion');
      if (fusionLvl >= 2 && canTechGamble && ctx.treasury > 30) {
        addPolicy('budgetFocus', 'tech_gamble', { avoidNegativeSynergies: ['research_bubble'] });
      }
    } else if (ctx.superhumanOpen) {
      if (num(ctx.techLevels.biotech, 0) < superReqs.biotech) addTech('biotech');
      addTech('fusion');
      addTech('ai');
    }
    if (canSecret && recommendations.length < 2) {
      if (ctx.policies.regimeTrack === 'technocracy' && spaceLvl >= 2) {
        addPolicy('secretProject', 'space_elevator');
      } else if (ctx.policies.regimeTrack === 'commune' && ctx.liberty >= 35 && aiLvl >= 3) {
        addPolicy('secretProject', 'ai_overlord');
      } else if (ctx.year >= 2060 && interstellarLvl >= 2) {
        addPolicy('secretProject', 'star_ark');
      } else if (spaceLvl >= 2) {
        addPolicy('secretProject', 'space_elevator');
      } else if (
        num(ctx.techLevels.biotech, 0) >= 2
        && ctx.policies.regimeTrack !== 'oligarchy'
      ) {
        addPolicy('secretProject', 'immortality', { avoidNegativeSynergies: ['immortal_class_riot'] });
      }
    }
    if (recommendations.length < 2) {
      const fallbackTracks = [];
      if (ctx.year >= 2060 && interstellarLvl < 2) fallbackTracks.push('interstellar');
      if (spaceLvl < 2) fallbackTracks.push('space');
      if (num(ctx.techLevels.biotech, 0) < 2 && ctx.policies.regimeTrack !== 'oligarchy') {
        fallbackTracks.push('biotech');
      }
      fallbackTracks.push('ai', 'fusion', 'biotech', 'space');
      if (ctx.year >= 2060) fallbackTracks.push('interstellar');
      for (const trackId of fallbackTracks) {
        if (TECH_MINISTER_TRACKS.includes(trackId)) addTech(trackId);
      }
    }
    if (recommendations.length < 2 && ctx.policies.diploStance === 'ally_bloc' && canTechGamble && ctx.treasury >= 35) {
      addPolicy('budgetFocus', 'tech_gamble', { avoidNegativeSynergies: ['research_bubble'] });
    }
    if (recommendations.length > 0) {
      diagnosisKey = 'advisor.base.tech.singularity_push';
    }
  } else if (ctx.year >= 2026) {
    recommendEligibleTechWonder(ctx, addPolicy);
    const ordered = [];
    if (ctx.ecology < 55 || goal.baselineGoalId === 'base_resource_transition') ordered.push('fusion');
    if (ctx.happiness < 55) ordered.push('biotech');
    if (fusionLvl < 2 && ctx.policies.budgetFocus === 'tech_gamble') ordered.push('fusion');
    if (fusionLvl < 1 && ctx.policies.budgetFocus === 'industry') ordered.push('fusion');
    if (ctx.year >= 2060 && interstellarLvl < 2) ordered.push('interstellar');
    if (spaceLvl < 2) ordered.push('space');
    if (num(ctx.techLevels.biotech, 0) < 2 && ctx.policies.regimeTrack !== 'oligarchy') {
      ordered.push('biotech');
    }
    ordered.push('ai', 'fusion', 'space', 'biotech');
    if (ctx.year >= 2060) ordered.push('interstellar');
    for (const trackId of ordered) {
      if (TECH_MINISTER_TRACKS.includes(trackId)) addTech(trackId);
    }
    if (recommendations.length < 2 && ctx.policies.diploStance === 'ally_bloc' && canTechGamble && ctx.treasury >= 35) {
      addPolicy('budgetFocus', 'tech_gamble', { avoidNegativeSynergies: ['research_bubble'] });
    }
    if (recommendations.length > 0) {
      diagnosisKey = 'advisor.base.tech.research_push';
    }
  } else if (
    canTechGamble
    && ctx.treasury >= 60
    && ctx.netFiscal >= 1.5
    && ctx.tech < 85
    && (
      goal.baselineGoalId === 'base_prosperity_hub'
      || goal.baselineGoalId === 'base_great_power'
      || ctx.policies.diploStance === 'ally_bloc'
    )
  ) {
    if (addPolicy('budgetFocus', 'tech_gamble', { avoidNegativeSynergies: ['research_bubble'] })) {
      diagnosisKey = 'advisor.base.tech.research_push';
    }
  }

  return {
    diagnosisKey,
    diagnosisParams,
    recommendations,
    holdKey: recommendations.length === 0 ? 'advisor.hold.tech' : null,
    holdParams: {},
  };
}

function buildDiplomacyAdvice(ctx, goal, alert) {
  const { recommendations, addPolicy } = createActionCollector(ctx);
  const allyBad = ['nuke_ledger_leak_sanctions'];

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.diplomacy.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};

  if (alert) {
    switch (alert.alertKey) {
      case 'diplomacy:nuke_sanctions':
        addPolicy('diploStance', 'neutral');
        addPolicy('diploStance', 'wolf_diplomacy');
        break;
      case 'diplomacy:offshore_empty_city':
        addPolicy('diploStance', 'neutral');
        addPolicy('diploStance', 'ally_bloc', { avoidNegativeSynergies: allyBad });
        break;
      case 'diplomacy:war_stance_exposure':
      case 'diplomacy:sanctioned':
        addPolicy('diploStance', 'neutral');
        addPolicy('diploStance', 'ally_bloc', { avoidNegativeSynergies: allyBad });
        break;
      case 'diplomacy:prestige_cliff':
        addPolicy('diploStance', 'ally_bloc', { avoidNegativeSynergies: allyBad });
        addPolicy('diploStance', 'neutral');
        break;
      default:
        break;
    }
  } else if (ctx.atWar || ctx.globalWorldWar) {
    if (ctx.military < 55) {
      addPolicy('diploStance', 'ally_bloc', { avoidNegativeSynergies: allyBad });
      addPolicy('diploStance', 'neutral');
    } else if (ctx.policies.diploStance === 'isolation') {
      addPolicy('diploStance', 'neutral');
      addPolicy('diploStance', 'ally_bloc', { avoidNegativeSynergies: allyBad });
    }
    if (recommendations.length > 0) diagnosisKey = 'advisor.base.diplomacy.align_shift';
  } else if (ctx.policies.budgetFocus === 'tax_haven' && ctx.policies.diploStance !== 'neutral') {
    if (addPolicy('diploStance', 'neutral')) diagnosisKey = 'advisor.base.diplomacy.align_shift';
  } else if (ctx.policies.budgetFocus === 'tech_gamble' && ctx.policies.diploStance !== 'ally_bloc') {
    if (addPolicy('diploStance', 'ally_bloc', { avoidNegativeSynergies: allyBad })) {
      diagnosisKey = 'advisor.base.diplomacy.align_shift';
    }
  } else if (ctx.year >= 2024 && ctx.military < 30 && ctx.policies.diploStance !== 'ally_bloc') {
    if (addPolicy('diploStance', 'ally_bloc', { avoidNegativeSynergies: allyBad })) {
      diagnosisKey = 'advisor.base.diplomacy.align_shift';
    }
  } else if (
    ctx.policies.diploStance === 'isolation'
    && (ctx.economy < 60 || (goal.baselineGoalId === 'base_great_power' && ctx.prestige < 60))
  ) {
    addPolicy('diploStance', 'neutral');
    if (recommendations.length > 0) diagnosisKey = 'advisor.base.diplomacy.align_shift';
  }

  return {
    diagnosisKey,
    diagnosisParams,
    recommendations,
    holdKey: recommendations.length === 0 ? 'advisor.hold.diplomacy' : null,
    holdParams: {},
  };
}

function buildInteriorAdvice(ctx, goal, alert) {
  const { recommendations, addPolicy } = createActionCollector(ctx);
  const hasLibertyRedline = ctx.liberty < LIBERTY_REDLINE || ctx.undergroundRevolt;
  const hasSchizophrenia = ctx.policies.regimeTrack === 'strongman' && ctx.liberty > 68;
  const regimeAllowed = ctx.stability >= REGIME_STABILITY_FLOOR || hasLibertyRedline || hasSchizophrenia;
  const regimeBad = ['fiscal_black_hole', 'regime_schizophrenia', 'immortal_class_riot'];

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.interior.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};

  if (alert) {
    switch (alert.alertKey) {
      case 'interior:stability_critical':
        addPolicy('budgetFocus', 'welfare');
        if (regimeAllowed) {
          if (hasLibertyRedline) {
            addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
          } else if (hasSchizophrenia) {
            addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
            addPolicy('regimeTrack', 'monarchy', { avoidNegativeSynergies: regimeBad });
          } else {
            addPolicy('regimeTrack', 'monarchy', { avoidNegativeSynergies: regimeBad });
            addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
          }
        }
        break;
      case 'interior:liberty_redline':
        addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
        if (ctx.stability < 45 || ctx.happiness < 45) {
          addPolicy('budgetFocus', 'welfare');
        }
        break;
      case 'interior:immortal_riot':
        if (ctx.stability < REGIME_STABILITY_FLOOR) {
          addPolicy('budgetFocus', 'welfare');
        } else {
          addPolicy('regimeTrack', 'technocracy', { avoidNegativeSynergies: regimeBad });
          addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
        }
        break;
      case 'interior:regime_schizophrenia':
        addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
        addPolicy('regimeTrack', 'monarchy', { avoidNegativeSynergies: regimeBad });
        break;
      case 'interior:stability_cliff':
        addPolicy('budgetFocus', 'welfare');
        if (ctx.stability >= REGIME_STABILITY_FLOOR) {
          if (ctx.liberty < 40) {
            addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
          } else {
            addPolicy('regimeTrack', 'monarchy', { avoidNegativeSynergies: regimeBad });
          }
        }
        break;
      case 'interior:liberty_approaching':
        if (ctx.stability >= REGIME_STABILITY_FLOOR) {
          addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
        }
        if (ctx.happiness < 55) addPolicy('budgetFocus', 'welfare');
        break;
      case 'interior:happiness_cliff':
        addPolicy('budgetFocus', 'welfare');
        if (
          ctx.stability >= REGIME_STABILITY_FLOOR
          && !ctx.bankrupt
          && ctx.economy >= 45
          && ctx.policies.budgetFocus !== 'tax_haven'
        ) {
          addPolicy('regimeTrack', 'commune', { avoidNegativeSynergies: regimeBad });
        }
        break;
      default:
        break;
    }
  } else if (
    goal.baselineGoalId === 'base_singularity_sprint'
    && ctx.stability >= 55
    && ctx.liberty >= 40
    && ctx.policies.regimeTrack !== 'technocracy'
  ) {
    if (addPolicy('regimeTrack', 'technocracy', { avoidNegativeSynergies: regimeBad })) {
      diagnosisKey = 'advisor.base.interior.reform_fit';
    }
  } else if (ctx.happiness < 50 && !ctx.bankrupt && ctx.treasury >= 45 && ctx.netFiscal >= 1) {
    if (addPolicy('budgetFocus', 'welfare')) {
      diagnosisKey = 'advisor.base.interior.welfare_push';
    }
  } else if (
    ctx.policies.regimeTrack === 'commune'
    && ctx.stability >= 50
    && ctx.policies.budgetFocus !== 'industry'
    && ctx.policies.budgetFocus !== 'welfare'
    && !ctx.bankrupt
    && ctx.treasury >= 45
    && ctx.netFiscal >= 1
  ) {
    if (addPolicy('budgetFocus', 'welfare')) {
      diagnosisKey = 'advisor.base.interior.welfare_push';
    }
  }

  return {
    diagnosisKey,
    diagnosisParams,
    recommendations,
    holdKey: recommendations.length === 0 ? 'advisor.hold.interior' : null,
    holdParams: {},
  };
}

function buildBrokerAdvice(ctx, alert) {
  const { recommendations, addSwiss } = createActionCollector(ctx);
  const leakPct = Math.round(ctx.leakProb * 100);
  const mustRestrain = (ctx.leakProb >= BROKER_RESTRAINT_LEAK_PROB || ctx.scandalRecent)
    && ctx.activeUltimatums.length === 0;

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.broker.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};
  let holdKey = 'advisor.hold.broker';
  let holdParams = {};

  if (mustRestrain) {
    return {
      diagnosisKey,
      diagnosisParams,
      recommendations: [],
      holdKey: 'advisor.hold.broker_restraint',
      holdParams: { pct: leakPct },
    };
  }

  if (alert) {
    if (alert.alertKey.startsWith('broker:ultimatum:')) {
      addSwiss(ctx.activeUltimatums[0].fid);
      if (ctx.activeUltimatums.length > 1) {
        addSwiss(ctx.activeUltimatums[1].fid);
      } else if (ctx.stability < 45) {
        addSwiss(null);
      }
    } else if (alert.alertKey.startsWith('broker:faction_cliff:')) {
      addSwiss(ctx.lowFactions[0].fid);
      if (ctx.lowFactions.length > 1) {
        addSwiss(ctx.lowFactions[1].fid);
      } else if (ctx.stability < 45) {
        addSwiss(null);
      }
    }
  } else {
    const lowest = findLowestUnsuppressedFaction(ctx.st, ctx.factions);
    if (lowest && lowest.val < 36 && ctx.swissFund >= SWISS_ACTION_AMOUNT && ctx.leakProb < 0.20) {
      if (ctx.swissCooldownRemaining > 0) {
        holdKey = 'advisor.swiss_cooldown';
        holdParams = { years: ctx.swissCooldownRemaining };
      } else {
        addSwiss(lowest.fid);
        diagnosisKey = 'advisor.base.broker.soothe_watch';
        diagnosisParams = {
          faction: lowest.fid,
          factionId: lowest.fid,
          factionKey: `faction.${lowest.fid}`,
          val: round1(lowest.val),
        };
      }
    }
  }

  return {
    diagnosisKey,
    diagnosisParams,
    recommendations,
    holdKey: recommendations.length === 0 ? holdKey : null,
    holdParams: recommendations.length === 0 ? holdParams : {},
  };
}

function buildRoleAdviceFromCtx(ctx, goal, alertBundle, rawRole) {
  const role = ROLE_ORDER.has(rawRole) ? rawRole : 'interior';
  const alert = alertBundle.byRole[role] || null;
  let body;
  switch (role) {
    case 'finance':
      body = buildFinanceAdvice(ctx, goal, alert);
      break;
    case 'military':
      body = buildMilitaryAdvice(ctx, goal, alert);
      break;
    case 'tech':
      body = buildTechAdvice(ctx, goal, alert);
      break;
    case 'diplomacy':
      body = buildDiplomacyAdvice(ctx, goal, alert);
      break;
    case 'broker':
      body = buildBrokerAdvice(ctx, alert);
      break;
    case 'interior':
    default:
      body = buildInteriorAdvice(ctx, goal, alert);
      break;
  }

  enrichMinisterRecommendations(role, body.recommendations);

  const urgency = alert
    ? 'urgent'
    : (body.recommendations.length > 0 ? 'advisory' : 'steady');

  return {
    role,
    goal,
    urgency,
    alert,
    domainKey: `advisor.domain.${role}`,
    diagnosisKey: body.diagnosisKey,
    diagnosisParams: body.diagnosisParams,
    metricChip: alert?.metricChip ?? null,
    recommendations: body.recommendations,
    holdKey: body.holdKey,
    holdParams: body.holdParams,
  };
}

/**
 * Build advisory output for a single cabinet minister.
 * @param {object} st
 * @param {object} [worldCtx]
 * @param {string} role
 * @param {object} [opts]
 */
export function buildMinisterAdvice(st, worldCtx = {}, role = 'interior', opts = {}) {
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const ctx = buildAdvisorContext(st, worldCtx, safeOpts.countryMeta || null, safeOpts);
  const alertBundle = detectAlertsFromCtx(ctx);
  const goal = inferGoalFromCtx(ctx, alertBundle);
  return buildRoleAdviceFromCtx(ctx, goal, alertBundle, role);
}

/**
 * Build advisory output for all six cabinet ministers sharing one context evaluation.
 * @param {object} st
 * @param {object} [worldCtx]
 * @param {object} [opts]
 * @returns {{ goal: object, byRole: Record<string, object> }}
 */
export function buildAllCabinetAdvice(st, worldCtx = {}, opts = {}) {
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const ctx = buildAdvisorContext(st, worldCtx, safeOpts.countryMeta || null, safeOpts);
  const alertBundle = detectAlertsFromCtx(ctx);
  const goal = inferGoalFromCtx(ctx, alertBundle);
  const byRole = {};
  for (const role of ADVISOR_ROLES) {
    byRole[role] = buildRoleAdviceFromCtx(ctx, goal, alertBundle, role);
  }
  return { goal, byRole };
}

/**
 * Deterministic 2-game-year alert shake state machine.
 * Mutates shakeMap in place per Spec 7.4 and returns current shaking flag per role.
 * @param {Record<string, { alertKey: string, startYear: number, acknowledged: boolean }>} shakeMap
 * @param {Record<string, object>} adviceByRole
 * @param {number} currentYear
 * @returns {Record<string, boolean>}
 */
export function syncAdvisorShakeState(shakeMap, adviceByRole, currentYear) {
  const map = shakeMap && typeof shakeMap === 'object' ? shakeMap : {};
  const byRole = adviceByRole && typeof adviceByRole === 'object' ? adviceByRole : {};
  const year = num(currentYear, 2000);
  const flags = {};

  for (const role of ADVISOR_ROLES) {
    const advice = byRole[role];
    const alertKey = advice && advice.urgency === 'urgent' && advice.alert?.alertKey
      ? String(advice.alert.alertKey)
      : null;

    if (!alertKey) {
      delete map[role];
      flags[role] = false;
      continue;
    }

    const prev = map[role];
    if (!prev || typeof prev !== 'object' || prev.alertKey !== alertKey) {
      map[role] = { alertKey, startYear: year, acknowledged: false };
      flags[role] = true;
      continue;
    }

    if (prev.acknowledged === true) {
      flags[role] = false;
      continue;
    }

    if (!Number.isFinite(prev.startYear) || year < prev.startYear) {
      prev.startYear = year;
      flags[role] = true;
      continue;
    }

    flags[role] = (year - prev.startYear) < SHAKE_DURATION_YEARS;
  }

  return flags;
}

/**
 * Mark a minister's current urgent alert as acknowledged to stop portrait shaking immediately.
 * @param {Record<string, { alertKey: string, startYear: number, acknowledged: boolean }>} shakeMap
 * @param {string} role
 * @returns {boolean}
 */
export function acknowledgeAdvisorShake(shakeMap, role) {
  if (!shakeMap || typeof shakeMap !== 'object' || !role) return false;
  const entry = shakeMap[role];
  if (!entry || typeof entry !== 'object' || entry.acknowledged === true) return false;
  entry.acknowledged = true;
  return true;
}
