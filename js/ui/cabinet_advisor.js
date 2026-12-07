/**
 * Pure, zero-DOM six-minister cabinet advisory engine (sim-v3.9) and
 * 2-game-year alert portrait shake state machine.
 * Emits i18n keys and parameter records only (zero hardcoded display text,
 * zero state mutation except inside the explicit shakeMap state-machine helpers).
 */

import {
  ANNUAL_REVENUE_BASE,
  COLLAPSE_STABILITY_STREAK,
  COLLAPSE_STABILITY_THRESHOLD,
  DEBT_BANKRUPTCY_RATIO,
  DEBT_BANKRUPTCY_STREAK,
  DEBT_INTEREST_RATE,
  EARLY_LIBERTY_GRACE_END_YEAR,
  HIGH_METRIC_FRICTION_MULT,
  HIGH_METRIC_FRICTION_THRESHOLD,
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
import { SIM_BALANCE } from '../data/sim_design.js';
import { CARDS_BY_ID } from '../data/cards_112.js';
import {
  TAX_HAVEN_OECD_START_STREAK,
  WORLD_VAULT_MIN_PRESTIGE,
  WORLD_VAULT_MAX_DEBT,
  compileCausalGraph,
  computeWorldVaultDeltas,
  getTechTrackSum,
} from '../data/causal_graph.js';
import { COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import {
  canDraftPillar,
  deriveCardMods,
} from '../engine/card_draft.js';
import {
  canExecuteStrategicAction,
  computeFreeVassalSlots,
  computeVassalTributeAndOverext,
  getWorldGeo,
  hasCoastalAccess,
} from '../engine/geopolitics.js';
import { checkPlayerSingularityUnlock } from '../engine/victory.js';
import {
  buildPolicyBriefModel,
  buildSwissBriefModel,
} from './policy_brief.js';

const CAUSAL_GRAPH = compileCausalGraph();
const TIMELINE = SIM_BALANCE.timeline;
const DRAFT_BAL = SIM_BALANCE.draft;
const FISCAL_BAL = SIM_BALANCE.fiscal;
const GEO_BAL = SIM_BALANCE.geopolitics;
const SING_BAL = SIM_BALANCE.singularity;
const UPKEEP_BAL = SIM_BALANCE.upkeep;
const VASSAL_BAL = SIM_BALANCE.vassal;

const DRAFT_PILLARS = Object.freeze(['tech', 'secret', 'domestic', 'diplomacy']);
const FRICTION_METRIC_KEYS = Object.freeze(METRIC_KEYS.filter((k) => k !== 'tech'));

const SWISS_ACTION_AMOUNT = 8;
const SHAKE_DURATION_YEARS = 2;
const GLOBAL_WAR_NATION_THRESHOLD = 12;
const PANDEMIC_WINDOW_YEARS = 4;
const SANCTION_WINDOW_YEARS = 6;
const SCANDAL_RECENT_YEARS = 2;
const REGIME_STABILITY_FLOOR = 28;
const BROKER_RESTRAINT_LEAK_PROB = 0.30;
const MILITARY_ECON_FLOOR = 42;
const SINK_OVERFLOW_THRESHOLD = 445;
const VASSAL_HARD_OVEREXT_COUNT = 6;
const BLOC_INTEGRATE_COHESION = 74;
const BLOC_INTEGRATE_MEMBERS = 36;
const SINGULARITY_MIN_SCIENCE_PICKS = 4;
const SINGULARITY_GUARD_TECH_LEAD = 12;
const SINGULARITY_WINDOW_TECH_LEAD = 16;
const AI_SINGULARITY_WARN_YEARS_LEAD = 6;
const AI_SINGULARITY_WARN_TECH_LEAD = 12;
const WAR_FATIGUE_PUPPET_THRESHOLD = 8;
const WAR_FATIGUE_PRESTIGE_MAX = 28;
const WAR_FATIGUE_STAT_THRESHOLD = 60;
const BOND_HOT_MIN_ISSUED = 2;
const BOND_HOT_DEBT_THRESHOLD = 85;
const BOND_HOT_HIGH_COUNT = 3;
const ANTI_COUP_MIN_YEAR = 2010;
const ANTI_COUP_RATING_FLOOR = 34;
const ANTI_COUP_INTEL_FLOOR = 22;
const ANTI_COUP_MOD_SAFE = 0.08;
const OECD_SEVERE_EXCESS_YEARS = 6;
const SKIP_POLICY_STATUSES = new Set(['current', 'already_completed']);

const DRAFT_CTA_KEYS = Object.freeze({
  tech: 'advisor.cta.open_draft_tech',
  secret: 'advisor.cta.open_draft_secret',
  domestic: 'advisor.cta.open_draft_domestic',
  diplomacy: 'advisor.cta.open_draft_diplomacy',
});

const STRATEGIC_CTA_KEYS = Object.freeze({
  bloc: 'advisor.cta.open_action_diplo',
  military: 'advisor.cta.open_action_military',
  fiscal: 'advisor.cta.open_action_fiscal',
});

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

/**
 * Exhaustive frozen inventory of every i18n key emitted by this module
 * plus popover UI label keys required by the UI layer and 13-locale verification.
 * Every entry strictly exists in js/i18n/locales/en/ui.js and zh-CN/ui.js (all 13 locales).
 *
 * Placeholder reference (all other keys take zero params):
 * - advisor.diag.finance.debt_bankrupt: {val}, {cliff}, {years}
 * - advisor.diag.finance.fiscal_black_hole: {val}
 * - advisor.diag.finance.debt_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.finance.deficit_drain: {val}, {cliff}, {margin}
 * - advisor.diag.finance.guns_crash_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.finance.smog_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.finance.sink_ready: {val}, {thr}
 * - advisor.diag.finance.sink_overflow: {val}
 * - advisor.diag.finance.bond_hot: {count}, {val}
 * - synergy.oecd_decay_hint: {years}, {net}
 * - advisor.diag.military.nuclear_crisis: {val}, {cliff}
 * - advisor.diag.military.war_active: {val}
 * - advisor.diag.military.doomsday_high: {val}, {cliff}
 * - advisor.diag.military.defense_vacuum: {val}, {cliff}, {margin}
 * - advisor.diag.military.overstretch: {count}, {cap}
 * - advisor.diag.military.vassal_revolt: {target}, {val}
 * - advisor.diag.military.proj_ready: {channel}, {val}
 * - advisor.diag.tech.sea_level_critical: {years}
 * - advisor.diag.tech.sea_level_early: {years}
 * - advisor.diag.tech.ecology_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.tech.silicon_job_steal: {val}, {cliff}
 * - advisor.diag.tech.silicon_job_steal_active: {val}, {cliff}
 * - advisor.diag.tech.sing_need_sci: {cur}, {need}
 * - advisor.diag.tech.sing_window: {track}
 * - advisor.diag.tech.project_active: {name}, {years}
 * - advisor.diag.tech.draft_ready: {picked}, {cap}
 * - advisor.diag.diplomacy.war_stance_exposure: {val}
 * - advisor.diag.diplomacy.sanctioned: {val}
 * - advisor.diag.diplomacy.prestige_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.diplomacy.summit_integrate: {cohesion}, {members}
 * - advisor.diag.diplomacy.usurp_window: {bloc}, {ratio}
 * - advisor.diag.diplomacy.mediate_ready: {conflicts}
 * - advisor.diag.diplomacy.draft_ready: {picked}, {cap}
 * - advisor.diag.interior.stability_critical: {val}, {cliff}, {margin}
 * - advisor.diag.interior.liberty_redline: {val}, {cliff}, {margin}
 * - advisor.diag.interior.regime_schizophrenia: {val}, {cliff}, {margin}
 * - advisor.diag.interior.stability_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.interior.liberty_approaching: {val}, {cliff}, {margin}
 * - advisor.diag.interior.happiness_cliff: {val}, {cliff}, {margin}
 * - advisor.diag.interior.draft_ready: {picked}, {cap}
 * - advisor.diag.broker.ultimatum: {faction}, {val}, {cliff}, {years}
 * - advisor.diag.broker.faction_cliff: {faction}, {val}, {cliff}, {margin}
 * - advisor.diag.broker.scandal_risk: {pct}, {cliff}
 * - advisor.diag.broker.coup_ready: {swiss}
 * - advisor.diag.broker.anti_coup_low: {val}
 * - advisor.diag.broker.draft_ready: {picked}, {cap}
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

  // Alert & proactive advisory diagnosis lines (sim-v3.9 Spec §7.5)
  'advisor.diag.finance.debt_bankrupt',
  'advisor.diag.finance.fiscal_black_hole',
  'advisor.diag.finance.debt_cliff',
  'advisor.diag.finance.deficit_drain',
  'advisor.diag.finance.guns_crash_cliff',
  'advisor.diag.finance.smog_cliff',
  'advisor.diag.finance.sink_ready',
  'advisor.diag.finance.sink_overflow',
  'advisor.diag.finance.bond_hot',
  'synergy.oecd_decay_hint',
  'advisor.diag.military.nuclear_crisis',
  'advisor.diag.military.war_active',
  'advisor.diag.military.doomsday_high',
  'advisor.diag.military.defense_vacuum',
  'advisor.diag.military.overstretch',
  'advisor.diag.military.vassal_revolt',
  'advisor.diag.military.proj_ready',
  'advisor.diag.tech.sea_level_critical',
  'advisor.diag.tech.sea_level_early',
  'advisor.diag.tech.ecology_cliff',
  'advisor.diag.tech.silicon_job_steal',
  'advisor.diag.tech.silicon_job_steal_active',
  'advisor.diag.tech.sing_need_sci',
  'advisor.diag.tech.sing_window',
  'advisor.diag.tech.project_active',
  'advisor.diag.tech.draft_ready',
  'advisor.diag.diplomacy.war_stance_exposure',
  'advisor.diag.diplomacy.sanctioned',
  'advisor.diag.diplomacy.prestige_cliff',
  'advisor.diag.diplomacy.summit_integrate',
  'advisor.diag.diplomacy.usurp_window',
  'advisor.diag.diplomacy.mediate_ready',
  'advisor.diag.diplomacy.draft_ready',
  'advisor.diag.interior.stability_critical',
  'advisor.diag.interior.liberty_redline',
  'advisor.diag.interior.regime_schizophrenia',
  'advisor.diag.interior.stability_cliff',
  'advisor.diag.interior.liberty_approaching',
  'advisor.diag.interior.happiness_cliff',
  'advisor.diag.interior.draft_ready',
  'advisor.diag.broker.ultimatum',
  'advisor.diag.broker.faction_cliff',
  'advisor.diag.broker.scandal_risk',
  'advisor.diag.broker.coup_ready',
  'advisor.diag.broker.anti_coup_low',
  'advisor.diag.broker.draft_ready',

  // Standardized v3.9 navigation CTAs
  'advisor.cta.open_draft_tech',
  'advisor.cta.open_draft_secret',
  'advisor.cta.open_draft_domestic',
  'advisor.cta.open_draft_diplomacy',
  'advisor.cta.open_action_diplo',
  'advisor.cta.open_action_military',
  'advisor.cta.open_action_fiscal',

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
  'advisor.exec_swiss_faction',
  'advisor.exec_swiss_auto',
  'advisor.warn_scandal_prob',
  'advisor.margin_chip',
  'advisor.goal_pill_crisis',
  'advisor.goal_pill_baseline',

  // Ideological tension, tradeoffs, stance tags, opposing dissent, and black-money cooldown keys
  'advisor.swiss_cooldown',
  'advisor.stance.cautious',
  'advisor.stance.bold',
  'advisor.tradeoff_label',
  'advisor.tradeoff.faction_down',
  'advisor.tradeoff.leak_prob',
  'advisor.tradeoff.anti_synergy',
  'advisor.tradeoff.lost_synergy',
  'advisor.tradeoff.cost_treasury',
  'advisor.tradeoff.cost_swiss',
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
  strongman: 1.0,
  oligarchy: 1.0,
  commune: 1.0,
  technocracy: 0.6,
});

const SYNERGY_DISSENT_ROLES = Object.freeze({
  fiscal_black_hole: ['finance', 'interior', 'diplomacy'],
  world_vault: ['finance', 'diplomacy', 'interior'],
  silicon_job_steal: ['interior', 'broker', 'tech'],
  green_industrial_export: ['finance', 'tech', 'interior'],
  allied_rd_pact: ['diplomacy', 'tech', 'finance'],
  cooperative_five_year: ['finance', 'interior', 'tech'],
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

function round2(val) {
  const n = Number(num(val, 0).toFixed(2));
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

function countEntries(collection) {
  if (!collection) return 0;
  if (typeof collection.size === 'number') return Math.max(0, collection.size);
  if (Array.isArray(collection)) return collection.length;
  if (typeof collection === 'object') {
    let count = 0;
    for (const v of Object.values(collection)) {
      if (v) count += 1;
    }
    return count;
  }
  return 0;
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

function resolveGeoPlayerIdx(geoState, iso3) {
  if (!geoState || !Array.isArray(geoState.nations) || typeof iso3 !== 'string' || !iso3) {
    return -1;
  }
  const geo = getWorldGeo();
  const mapped = geo?.idxByIso3?.[iso3];
  if (Number.isInteger(mapped) && geoState.nations[mapped]?.iso3 === iso3) {
    return mapped;
  }
  for (let i = 0; i < geoState.nations.length; i += 1) {
    if (geoState.nations[i]?.iso3 === iso3) return i;
  }
  return -1;
}

function extractActiveVassals(geoState, playerIdx, safeSt, safeCtx, worldNation) {
  const list = [];
  if (geoState && playerIdx >= 0 && Array.isArray(geoState.vassalsOf?.[playerIdx])) {
    for (const vIdx of geoState.vassalsOf[playerIdx]) {
      const vn = geoState.nations?.[vIdx];
      if (!vn || vn.status !== 'active') continue;
      list.push({
        iso3: String(vn.iso3 || ''),
        loyalty: clamp(vn.vassalLoyalty ?? 68, 0, 100),
        revoltStreak: Math.max(0, Math.floor(num(vn.vassalRevoltStreak, 0))),
      });
    }
  } else {
    const raw = Array.isArray(safeCtx.vassals)
      ? safeCtx.vassals
      : (Array.isArray(safeSt.vassals) ? safeSt.vassals : null);
    if (raw) {
      for (const entry of raw) {
        if (typeof entry === 'string' && entry) {
          list.push({ iso3: entry, loyalty: 68, revoltStreak: 0 });
        } else if (entry && typeof entry === 'object' && entry.status !== 'dissolved' && entry.status !== 'nuked') {
          list.push({
            iso3: String(entry.iso3 || entry.id || ''),
            loyalty: clamp(entry.vassalLoyalty ?? entry.loyalty ?? 68, 0, 100),
            revoltStreak: Math.max(0, Math.floor(num(entry.vassalRevoltStreak ?? entry.revoltStreak, 0))),
          });
        }
      }
    }
  }

  let lowestLoyaltyVassal = null;
  for (const v of list) {
    if (
      !lowestLoyaltyVassal
      || v.loyalty < lowestLoyaltyVassal.loyalty
      || (v.loyalty === lowestLoyaltyVassal.loyalty && v.iso3.localeCompare(lowestLoyaltyVassal.iso3) < 0)
    ) {
      lowestLoyaltyVassal = v;
    }
  }

  const explicitCount = safeCtx.vassalCount ?? worldNation?.vassalCount ?? safeSt.vassalCount;
  const vassalCount = list.length > 0
    ? list.length
    : Math.max(0, Math.floor(num(explicitCount, 0)));

  return { vassals: list, vassalCount, lowestLoyaltyVassal };
}

function findMaxAiTech(geoState, world, playerIso3, safeCtx) {
  if (Number.isFinite(Number(safeCtx.aiMaxTech)) && safeCtx.aiMaxTech !== '' && safeCtx.aiMaxTech !== null) {
    return num(safeCtx.aiMaxTech, 0);
  }
  let best = 0;
  if (geoState && Array.isArray(geoState.nations)) {
    for (const n of geoState.nations) {
      if (!n || n.status !== 'active' || n.iso3 === playerIso3 || n.isPlayer) continue;
      const t = num(n.tech, 0);
      if (t > best) best = t;
    }
    return best;
  }
  if (world?.nations && typeof world.nations === 'object') {
    for (const n of Object.values(world.nations)) {
      if (!n || (n.status && n.status !== 'active') || n.iso3 === playerIso3 || n.isPlayer) continue;
      const t = num(n.tech, 0);
      if (t > best) best = t;
    }
  }
  return best;
}

function computeActiveProjectYearsLeft(proj, mods) {
  if (!proj || typeof proj !== 'object') return 0;
  if (Number.isFinite(Number(proj.yearsLeft)) && Number(proj.yearsLeft) > 0) {
    return Math.max(1, Math.ceil(Number(proj.yearsLeft)));
  }
  const card = CARDS_BY_ID[proj.cardId];
  const totalYears = Math.max(1, num(proj.totalYears ?? card?.project_years, 1));
  const progress = clamp(proj.progress ?? 0, 0, 100);
  const speed = Math.max(0.1, 1 + num(mods?.project_speed, 0));
  const rate = (100 / totalYears) * speed;
  return Math.max(1, Math.ceil(Math.max(0, 100 - progress) / rate));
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

function resolveEra(year) {
  if (year < TIMELINE.ERA2_YEAR) return 1;
  if (year < TIMELINE.ERA3_YEAR) return 2;
  return 3;
}

/**
 * Estimate annual metric deltas and net fiscal balance matching all deterministic
 * deductions performed in sim.js `stepCountryYear` (sim-v3.9).
 * Uses the 3-slot `SIM_POLICIES` causal graph (no removed tech passive yield),
 * drafted card annual yields/upkeep/mods, `activeProject` & wonder upkeep,
 * `world_vault` OECD decay (with `oecd_shield`), read-only bloc/vassal/trade dividends,
 * high-metric (>82) 0.55x friction, and the `year <= 2028` liberty redline grace period.
 *
 * @param {object} st
 * @param {object} [worldCtx]
 * @returns {{
 *   deltas: Record<string, number>,
 *   netFiscal: number,
 *   bureaucracyDrag: number,
 *   activeSynergies: Array<{ id: string, positive: boolean }>,
 *   inertiaHints: object,
 *   cardUpkeep: number,
 *   wonderUpkeep: number,
 *   projUpkeep: number,
 *   totalUpkeep: number,
 *   worldVaultDeltas: { treasury: number, economy: number, prestige?: number } | null
 * }}
 */
export function estimateAnnualTrends(st, worldCtx = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeCtx = worldCtx && typeof worldCtx === 'object' ? worldCtx : {};
  const world = safeCtx.world && typeof safeCtx.world === 'object' ? safeCtx.world : null;
  const geoState = safeCtx.geoState || world?.geoState || null;
  const evalYear = num(safeCtx.year ?? safeSt.year, TIMELINE.START_YEAR);
  const meta = typeof safeSt.iso3 === 'string' ? COUNTRIES_BY_ISO3[safeSt.iso3] || null : null;
  const resourceTags = collectResourceTags(safeSt, meta);

  const cardMods = deriveCardMods(safeSt.ownedCards);
  const mods = cardMods.mods || {};

  const nuclearWinter = clamp(safeCtx.globalNuclearWinter ?? world?.nuclearWinter ?? 0, 0, 100);
  const worldPowerRank = typeof safeSt.iso3 === 'string' ? world?.powerRankMap?.[safeSt.iso3] : undefined;
  const powerRank = num(safeCtx.powerRank ?? worldPowerRank ?? safeSt.powerRank ?? safeSt.initPowerRank, 999);
  const rawDrag = powerRank >= 1 && powerRank <= 10 ? (11 - powerRank) * 0.06 : 0;
  const bureaucracyDrag = round4(rawDrag * (1 - clamp(num(mods.bureaucracy_relief, 0), 0, 0.70)));

  // 1. Compiled causal DAG (metric edges + 3 SIM_POLICIES slots; tech passives disabled in causal_graph.js)
  const dagDeltas = CAUSAL_GRAPH.evalStep(safeSt);
  const rawSynergies = CAUSAL_GRAPH.evalSynergies(safeSt, cardMods);
  const activeSynergies = rawSynergies.map((s) => ({
    id: s.id,
    positive: Boolean(s.positive),
  }));

  const deltas = {};
  for (const k of METRIC_KEYS) {
    deltas[k] = num(dagDeltas[k], 0);
  }
  let totalTreasuryDelta = num(dagDeltas.treasury, 0);

  // Drafted card annual deltas
  for (const [k, v] of Object.entries(cardMods.annual || {})) {
    if (!Number.isFinite(v)) continue;
    if (k === 'treasury') totalTreasuryDelta += v;
    else if (k in deltas) deltas[k] += v;
  }

  // 6 attenuated cross-slot synergies (incl. world_vault OECD decay + oecd_shield)
  for (const syn of rawSynergies) {
    for (const [k, v] of Object.entries(syn.deltas || {})) {
      if (!Number.isFinite(v)) continue;
      if (k === 'treasury') totalTreasuryDelta += v;
      else if (k in deltas) deltas[k] += v;
    }
  }

  // Special rule-bender card conversions (sim.js:1587-1616)
  const warsThisYear = num(safeCtx.warsThisYear ?? geoState?.warsThisYear, 0);
  const coupsThisYear = num(safeCtx.coupsThisYear ?? geoState?.coupsThisYear, 0);
  const revoltsThisYear = num(safeCtx.revoltsThisYear ?? geoState?.revoltsThisYear, 0);
  const aiBreakthroughs = num(safeCtx.aiTechBreakthroughsThisYear ?? geoState?.aiTechBreakthroughsThisYear, 0);
  const singAgiHolder = geoState?.singularityAgi ?? safeCtx.singularityHolders?.agi ?? world?.singularityHolders?.agi ?? null;
  const singShHolder = geoState?.singularitySuperhuman ?? safeCtx.singularityHolders?.superhuman ?? world?.singularityHolders?.superhuman ?? null;

  if (num(mods.war_profiteer, 0) > 0) {
    totalTreasuryDelta += warsThisYear * num(mods.war_profiteer, 0) * 1.4;
  }
  if (num(mods.turmoil_siphon, 0) > 0) {
    const turmoil = coupsThisYear + revoltsThisYear + warsThisYear * 0.5;
    totalTreasuryDelta += turmoil * num(mods.turmoil_siphon, 0) * 1.15;
  }
  if (num(mods.open_science_share, 0) > 0) {
    const share = num(mods.open_science_share, 0);
    deltas.tech += aiBreakthroughs * share * 0.35;
    if (singAgiHolder && singAgiHolder !== safeSt.iso3) deltas.tech += 0.45 * share;
    if (singShHolder && singShHolder !== safeSt.iso3) deltas.tech += 0.45 * share;
  }
  const ecology = clamp(safeSt.ecology ?? 50, 0, 100);
  if (num(mods.eco_export_rate, 0) > 0 && ecology > 55) {
    totalTreasuryDelta += (ecology - 55) * num(mods.eco_export_rate, 0);
  }
  const lifeExp = num(safeSt.le, 65);
  if (num(mods.le_tech_bonus, 0) > 0 && lifeExp > 72) {
    deltas.tech += (lifeExp - 72) * num(mods.le_tech_bonus, 0);
  }

  // Bloc, vassal, and naval/land trade-escort dividends (strictly read-only, matches sim.js:1627-1685)
  const pIdx = resolveGeoPlayerIdx(geoState, safeSt.iso3);
  const geoNation = pIdx >= 0 ? geoState.nations[pIdx] : null;
  const geoMeta = typeof safeSt.iso3 === 'string' ? getWorldGeo()?.byIso3?.[safeSt.iso3] || null : null;
  const isIsland = geoMeta ? Boolean(geoMeta.isIsland) : resourceTags.has('island');
  const stNavy = num(safeSt.navy, geoNation ? num(geoNation.navy, 0) : 0);
  const stArmy = num(safeSt.army, geoNation ? num(geoNation.army, 0) : 0);

  if (geoState && geoNation && geoNation.status === 'active') {
    const pb = geoNation.blocId ? geoState.blocs?.[geoNation.blocId] : null;
    if (pb && pb.active) {
      const coh = clamp(pb.cohesion ?? 0, 0, 100) / 100;
      const blocGdpShare = Math.max(0, num(pb.gdpShare, 0));
      totalTreasuryDelta += blocGdpShare * 4.2 * coh * (1 + num(mods.bloc_trade_bonus, 0));
      deltas.tech += 0.22 * coh;
      if (pb.leaderIdx === pIdx) {
        deltas.prestige += 0.45 * coh;
      }
    }
    const isProxyHeavy = num(safeSt.victoryAcc?.coupsSucceeded, 0)
      > num(safeSt.victoryAcc?.puppetsWonWar, 0) * 1.4;
    const vRes = computeVassalTributeAndOverext(geoState, pIdx, mods, isProxyHeavy);
    const coastalPort = hasCoastalAccess(geoState, pIdx);
    const liveNavalDiv = (VASSAL_BAL.NAVAL_TRADE_DIVIDEND > 0 && coastalPort && stNavy >= 45)
      ? ((stNavy - 40) / 60) * VASSAL_BAL.NAVAL_TRADE_DIVIDEND
      : 0;
    const liveLandDiv = (VASSAL_BAL.LAND_CORRIDOR_DIVIDEND > 0 && !isIsland && stArmy >= 48)
      ? ((stArmy - 42) / 58) * VASSAL_BAL.LAND_CORRIDOR_DIVIDEND
      : 0;
    totalTreasuryDelta += vRes.tribute - (vRes.garrison + vRes.overextTreasury) + liveNavalDiv + liveLandDiv;
    deltas.tech += vRes.techSpillover;
    deltas.stability -= vRes.overextStab;
    deltas.happiness -= vRes.overextHappy;

    if (geoNation.overlordIdx >= 0) {
      totalTreasuryDelta -= 2.4;
      deltas.prestige -= 0.35;
      deltas.liberty -= 0.25;
    }
  } else {
    const coastalPort = geoMeta ? Boolean(geoMeta.isCoastal) : !resourceTags.has('landlocked');
    if (VASSAL_BAL.NAVAL_TRADE_DIVIDEND > 0 && coastalPort && stNavy >= 45) {
      totalTreasuryDelta += ((stNavy - 40) / 60) * VASSAL_BAL.NAVAL_TRADE_DIVIDEND;
    }
    if (VASSAL_BAL.LAND_CORRIDOR_DIVIDEND > 0 && !isIsland && stArmy >= 48) {
      totalTreasuryDelta += ((stArmy - 42) / 58) * VASSAL_BAL.LAND_CORRIDOR_DIVIDEND;
    }
  }

  // Aggressive warmonger fatigue penalty (sim.js:1687-1690)
  const prestige = clamp(safeSt.prestige ?? 40, 0, 100);
  if (num(safeSt.victoryAcc?.puppetsWonWar, 0) >= WAR_FATIGUE_PUPPET_THRESHOLD && prestige < WAR_FATIGUE_PRESTIGE_MAX) {
    deltas.stability -= 1.15;
    deltas.happiness -= 0.90;
  }

  // Ongoing upkeep sink from drafted cards + completed wonders + active timed project (sim.js:1693-1697)
  const cardUpkeep = round4(num(cardMods.upkeep, 0));
  const wonderUpkeep = round4(countEntries(safeSt.wonders) * UPKEEP_BAL.WONDER_ANNUAL_UPKEEP);
  const projUpkeep = round4(safeSt.activeProject ? UPKEEP_BAL.PROJECT_ANNUAL_UPKEEP : 0);
  const totalUpkeep = round4(cardUpkeep + wonderUpkeep + projUpkeep);
  totalTreasuryDelta -= totalUpkeep;

  // Tech growth multiplier & soft attenuation on passive tech_gamble (sim.js:1700-1708)
  if (deltas.tech > 0 && num(mods.tech_gain_mult, 0) > 0) {
    deltas.tech *= 1 + num(mods.tech_gain_mult, 0);
  }
  const tech = clamp(safeSt.tech ?? 40, 0, 200);
  if (evalYear > TIMELINE.ERA2_YEAR && safeSt.policies?.budgetFocus === 'tech_gamble') {
    const softCeil = 75 + getTechTrackSum(safeSt) * 11 + num(safeSt.picksByPillar?.tech, 0) * 12;
    if (tech > softCeil && deltas.tech > 0) {
      deltas.tech = Math.max(0, deltas.tech - 1.55);
    }
  }

  // Top-10 bureaucracy drag (sim.js:1710)
  deltas.economy -= bureaucracyDrag * 1.4;

  // Nuclear winter ongoing penalty (sim.js:1711-1714)
  if (nuclearWinter > 0) {
    deltas.ecology -= nuclearWinter * 0.22;
    deltas.happiness -= nuclearWinter * 0.14;
  }

  // Regime transition pain duration (sim.js:1717-1729)
  const regimeDef = REGIME_DEFS[safeSt.policies?.regimeTrack] || REGIME_DEFS.parliament;
  if (num(safeSt.regimePainYearsRemaining, 0) > 0 && regimeDef.transitionPainDeltas) {
    for (const [k, v] of Object.entries(regimeDef.transitionPainDeltas)) {
      if (!Number.isFinite(v)) continue;
      if (k === 'treasury') totalTreasuryDelta += v / 3;
      else if (k in deltas) deltas[k] += v / 3;
    }
  }

  // High-end >82 positive delta 0.55x friction (sim.js:1734-1740)
  for (const mk of FRICTION_METRIC_KEYS) {
    const cur = num(safeSt[mk], 50);
    if (deltas[mk] > 0 && cur > HIGH_METRIC_FRICTION_THRESHOLD) {
      deltas[mk] *= HIGH_METRIC_FRICTION_MULT;
    }
  }

  // Orthogonal liberty < 25 redline with year <= 2028 early reform grace (sim.js:1796-1808)
  const liberty = clamp(safeSt.liberty ?? 50, 0, 100);
  if (liberty < LIBERTY_REDLINE && evalYear > EARLY_LIBERTY_GRACE_END_YEAR) {
    const nextStreak = Math.max(0, num(safeSt.lowLibertyStreak, 0)) + 1;
    deltas.stability -= 0.20;
    deltas.prestige -= 0.28;
    if (nextStreak >= 3) {
      deltas.happiness -= 0.22;
    }
    if (nextStreak > 25) {
      deltas.stability -= Math.min(0.55, round4((nextStreak - 25) * 0.018));
    }
  }

  // High-support / rank-1 protest vote deduction (sim.js:1817-1821)
  const happiness = clamp(safeSt.happiness ?? 50, 0, 100);
  const rank1Streak = num(safeSt.rank1Streak, 0);
  if (happiness > 75 || rank1Streak >= 3) {
    deltas.stability -= 0.4;
  }

  for (const k of METRIC_KEYS) {
    deltas[k] = round4(deltas[k]);
  }

  // Normalized fiscal balance (sim.js:1243-1265)
  const revDiff = ANNUAL_REVENUE_BASE * (num(regimeDef.treasuryEfficiency, 1.0) - 1.0);
  const dragUpkeep = bureaucracyDrag * 4.5;
  const debtInterest = Math.max(0, num(safeSt.cumulativeDebt, 0)) * DEBT_INTEREST_RATE;
  const netFiscal = round4(revDiff + totalTreasuryDelta - dragUpkeep - debtInterest);

  const worldVaultDeltas = safeSt.policies?.budgetFocus === 'tax_haven'
    ? computeWorldVaultDeltas(safeSt, cardMods)
    : null;

  return {
    deltas,
    netFiscal,
    bureaucracyDrag,
    activeSynergies,
    inertiaHints: getPendingInertiaHints(safeSt),
    cardUpkeep,
    wonderUpkeep,
    projUpkeep,
    totalUpkeep,
    worldVaultDeltas,
  };
}

function buildAdvisorContext(st, worldCtx = {}, countryMeta = null, opts = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeCtx = worldCtx && typeof worldCtx === 'object' ? worldCtx : {};
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const world = safeOpts.world && typeof safeOpts.world === 'object'
    ? safeOpts.world
    : (safeCtx.world && typeof safeCtx.world === 'object' ? safeCtx.world : null);
  const geoState = safeOpts.geoState || safeCtx.geoState || world?.geoState || null;
  const meta = countryMeta && typeof countryMeta === 'object'
    ? countryMeta
    : (typeof safeSt.iso3 === 'string' ? COUNTRIES_BY_ISO3[safeSt.iso3] || null : null);

  const year = num(safeCtx.year ?? safeSt.year, TIMELINE.START_YEAR);
  const era = resolveEra(year);
  const worldNuclearWinter = world?.nuclearWinter;
  const worldPowerRank = typeof safeSt.iso3 === 'string' ? world?.powerRankMap?.[safeSt.iso3] : undefined;
  const worldProsperityRank = typeof safeSt.iso3 === 'string' ? world?.prosperityRankMap?.[safeSt.iso3] : undefined;
  const effectiveCtx = {
    ...safeCtx,
    year,
    world,
    geoState,
    globalNuclearWinter: safeCtx.globalNuclearWinter ?? worldNuclearWinter,
    powerRank: safeCtx.powerRank ?? worldPowerRank,
    prosperityRank: safeCtx.prosperityRank ?? worldProsperityRank,
  };

  const cardMods = deriveCardMods(safeSt.ownedCards);
  const mods = cardMods.mods || {};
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
  const bondsIssued = Math.max(0, Math.floor(num(safeSt.bondsIssued, 0)));
  const taxHavenStreak = Math.max(0, Math.floor(num(safeSt.taxHavenStreak, 0)));
  const worldVaultDeltas = trends.worldVaultDeltas || computeWorldVaultDeltas(safeSt, cardMods);
  const oecdExcessYears = Math.max(0, taxHavenStreak - TAX_HAVEN_OECD_START_STREAK);
  const worldVaultOecdDecay = policies.budgetFocus === 'tax_haven'
    && oecdExcessYears >= 1
    && worldVaultDeltas.treasury < 3.6;
  const worldVaultOecdSevere = policies.budgetFocus === 'tax_haven'
    && oecdExcessYears >= OECD_SEVERE_EXCESS_YEARS;

  // Era 2 / Era 3 sovereign surplus sink thresholds matching SIM_BALANCE.fiscal & geopolitics.js:2448-2462
  const picks = safeSt.picksByPillar && typeof safeSt.picksByPillar === 'object' ? safeSt.picksByPillar : {};
  const allPillarsMaxed = DRAFT_PILLARS.every((pk) => num(picks[pk], 0) >= DRAFT_BAL.DRAFT_MAX_PICKS_PER_PILLAR);
  const eraSinkThr = era < 3 ? FISCAL_BAL.SINK_ERA2_THRESHOLD : FISCAL_BAL.SINK_TREASURY_THRESHOLD;
  const sinkTrigThr = eraSinkThr * (allPillarsMaxed ? 0.90 : 1.0);
  const sinkCdUntil = num(safeSt.sinkCooldownUntil, 0);
  const sinkCdReady = year >= sinkCdUntil || (treasury >= SINK_OVERFLOW_THRESHOLD && year >= sinkCdUntil - 3);
  const sinkEligibleBase = Boolean(FISCAL_BAL.SINK_ENABLED) && year >= FISCAL_BAL.SINK_MIN_YEAR && sinkCdReady;

  const swissFund = Math.max(0, num(safeSt.swissFund, 0));
  const swissCooldownUntil = Math.max(0, num(safeSt.swissCooldownUntil, 0));
  const swissCooldownRemaining = Math.max(0, swissCooldownUntil - year);
  const swissJustCleared = swissCooldownUntil > 0 && year >= swissCooldownUntil && year <= swissCooldownUntil + 1;
  const actionCooldownUntil = Math.max(0, num(safeSt.actionCooldownUntil, 0));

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
  const playerIdx = resolveGeoPlayerIdx(geoState, safeSt.iso3);
  const geoNation = playerIdx >= 0 ? geoState.nations[playerIdx] : null;

  const army = clamp(safeSt.army ?? geoNation?.army ?? worldNation?.army ?? 30, 0, 100);
  const navy = clamp(safeSt.navy ?? geoNation?.navy ?? worldNation?.navy ?? 0, 0, 100);
  const intel = clamp(safeSt.intel ?? geoNation?.intel ?? worldNation?.intel ?? 25, 5, 100);
  const geoMeta = typeof safeSt.iso3 === 'string' ? getWorldGeo()?.byIso3?.[safeSt.iso3] || null : null;
  const isIsland = geoMeta ? Boolean(geoMeta.isIsland) : resourceTags.has('island');
  const coastalPort = geoState && playerIdx >= 0
    ? hasCoastalAccess(geoState, playerIdx)
    : (geoMeta ? Boolean(geoMeta.isCoastal) : !resourceTags.has('landlocked'));

  const isVassalized = Boolean(
    (geoNation && geoNation.overlordIdx >= 0)
    || safeSt.overlordIso3
    || worldNation?.overlordIso3,
  );
  const { vassals, vassalCount, lowestLoyaltyVassal } = extractActiveVassals(
    geoState,
    playerIdx,
    safeSt,
    safeCtx,
    worldNation,
  );
  const freeVassalSlots = computeFreeVassalSlots(powerRank, mods);

  // Active bloc metrics & usurpation ratio (strictly read-only)
  const blocId = geoNation?.blocId ?? safeSt.blocId ?? worldNation?.blocId ?? safeCtx.blocId ?? null;
  const rawBloc = blocId
    ? (geoState?.blocs?.[blocId] || world?.blocs?.[blocId] || safeCtx.blocs?.[blocId] || null)
    : null;
  const playerBloc = rawBloc && rawBloc.active !== false ? rawBloc : null;
  let blocMemberCount = 0;
  if (playerBloc) {
    if (geoState && Array.isArray(geoState.nations)) {
      for (const n of geoState.nations) {
        if (n && n.status === 'active' && n.blocId === playerBloc.id) blocMemberCount += 1;
      }
    } else {
      blocMemberCount = Math.max(0, Math.floor(num(playerBloc.memberCount ?? playerBloc.members, 0)));
    }
  }
  const blocCohesion = playerBloc ? clamp(playerBloc.cohesion ?? 74, 0, 100) : 100;
  const blocLeader = playerBloc
    ? (
      (Number.isInteger(playerBloc.leaderIdx) ? geoState?.nations?.[playerBloc.leaderIdx] : null)
      || (playerBloc.leaderIso3 ? world?.nations?.[playerBloc.leaderIso3] : null)
      || safeCtx.blocLeader
      || null
    )
    : null;
  const isBlocLeader = Boolean(
    playerBloc && (
      (playerIdx >= 0 && playerBloc.leaderIdx === playerIdx)
      || (safeSt.iso3 && (playerBloc.leaderIso3 === safeSt.iso3 || blocLeader?.iso3 === safeSt.iso3))
    ),
  );
  const playerPowerScore = Math.max(
    0,
    num(safeCtx.powerScore ?? geoNation?.powerScore ?? worldNation?.powerScore ?? safeSt.powerScore, 0),
  );
  const leaderPowerScore = Math.max(
    0,
    num(safeCtx.blocLeaderPowerScore ?? blocLeader?.powerScore, 0),
  );
  const leaderStability = clamp(safeCtx.blocLeaderStability ?? blocLeader?.stability ?? 100, 0, 100);
  const usurpRatio = playerBloc && !isBlocLeader && leaderPowerScore > 0
    ? playerPowerScore / leaderPowerScore
    : 0;

  const explicitConflicts = safeCtx.activeConflicts;
  const activeConflicts = explicitConflicts !== undefined && explicitConflicts !== null && explicitConflicts !== ''
    ? Math.max(0, Math.floor(num(explicitConflicts, 0)))
    : Math.max(
      0,
      Math.floor(num(safeCtx.warsThisYear ?? geoState?.warsThisYear, 0))
        + Math.floor(num(safeCtx.coupsThisYear ?? geoState?.coupsThisYear, 0)),
    );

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

  const puppetsWonWar = Math.max(0, Math.floor(num(safeSt.victoryAcc?.puppetsWonWar, 0)));
  const warFatigueStat = Math.max(0, num(safeCtx.warFatigue ?? safeSt.warFatigue, 0));
  const warFatigueHigh = (puppetsWonWar >= WAR_FATIGUE_PUPPET_THRESHOLD && prestige < WAR_FATIGUE_PRESTIGE_MAX)
    || warFatigueStat >= WAR_FATIGUE_STAT_THRESHOLD;

  // Never consult permanent imf_restructured flag for bankruptcy crisis detection.
  const bankrupt = debtRatio > DEBT_BANKRUPTCY_RATIO
    || debtHighStreak >= 1
    || hasEntry(safeSt.flags, 'bankrupt');

  const pandemicRecent = isPandemicRecent(safeSt, safeCtx, year);
  const sanctionedRecent = isSanctionedRecent(safeSt, safeCtx, year);

  const undergroundRevolt = hasEntry(safeSt.flags, 'underground_revolt_active');
  const zeroStabilityStreak = Math.max(0, Math.floor(num(safeSt.zeroStabilityStreak, 0)));
  const dissolutionCountdownActive = stability <= COLLAPSE_STABILITY_THRESHOLD || zeroStabilityStreak >= 1;
  const dissolutionYearsLeft = dissolutionCountdownActive
    ? Math.max(0, COLLAPSE_STABILITY_STREAK - zeroStabilityStreak)
    : null;
  const lowLibertyStreak = Math.max(0, Math.floor(num(safeSt.lowLibertyStreak, 0)));
  const libertyGraceActive = year <= EARLY_LIBERTY_GRACE_END_YEAR;

  const leakProb = computeScandalLeakProb(safeSt);
  const lastScandalYear = safeSt.lastScandalYear != null && safeSt.lastScandalYear !== ''
    && Number.isFinite(Number(safeSt.lastScandalYear))
    ? Number(safeSt.lastScandalYear)
    : null;
  const scandalRecent = lastScandalYear !== null
    ? (year >= lastScandalYear && (year - lastScandalYear) <= SCANDAL_RECENT_YEARS)
    : hasEntry(safeSt.flags, 'scandal_exposed');

  const antiCoupBonus = Math.max(0, num(mods.anti_coup, num(geoNation?.antiCoup, 0)));
  const antiCoupRating = round1(intel * 0.55 + stability * 0.45 + antiCoupBonus * 100);

  const holders = safeCtx.singularityHolders || world?.singularityHolders || null;
  const agiHolder = holders?.agi ?? geoState?.singularityAgi ?? null;
  const shHolder = holders?.superhuman ?? geoState?.singularitySuperhuman ?? null;
  const agiOpen = agiHolder == null;
  const superhumanOpen = shHolder == null;
  const hasOpenSingularitySlot = agiOpen || superhumanOpen;
  const singularityTrack = safeSt.singularityTrack ?? null;
  const sciencePicks = Math.max(0, Math.floor(num(cardMods.axisPickCounts?.science, 0)));
  const hasSingularityBypassFlag = (agiOpen && hasEntry(safeSt.flags, 'agi_ready'))
    || (superhumanOpen && hasEntry(safeSt.flags, 'superhuman_ready'));
  const aiMaxTech = findMaxAiTech(geoState, world, safeSt.iso3, safeCtx);
  const aiApproachingSingularity = hasOpenSingularitySlot
    && singularityTrack == null
    && year >= SING_BAL.AI_SINGULARITY_START_YEAR - AI_SINGULARITY_WARN_YEARS_LEAD
    && aiMaxTech >= SING_BAL.AI_SINGULARITY_TECH_REQ - AI_SINGULARITY_WARN_TECH_LEAD;

  const stateWithYear = safeSt.year === year ? safeSt : { ...safeSt, year };
  const playerSingularityReadyTrack = hasOpenSingularitySlot && singularityTrack == null
    ? checkPlayerSingularityUnlock(stateWithYear, geoState || { singularityAgi: agiHolder, singularitySuperhuman: shHolder }, cardMods)
    : null;

  const activeProject = safeSt.activeProject && typeof safeSt.activeProject === 'object'
    ? safeSt.activeProject
    : null;
  const projectCardId = activeProject ? String(activeProject.cardId || '') : '';
  const projectWonderId = activeProject
    ? (activeProject.wonderId ?? CARDS_BY_ID[projectCardId]?.wonder_id ?? null)
    : null;
  const projectYearsLeft = activeProject ? computeActiveProjectYearsLeft(activeProject, mods) : 0;

  const draftChecks = {};
  const draftOpts = { inBloc: Boolean(playerBloc) };
  for (const pillar of DRAFT_PILLARS) {
    draftChecks[pillar] = canDraftPillar(stateWithYear, pillar, cardMods, draftOpts);
  }

  const activeUltimatums = extractActiveUltimatums(safeSt, factions);
  const lowFactions = extractLowFactions(safeSt, factions);

  return {
    st: safeSt,
    stateWithYear,
    worldCtx: safeCtx,
    world,
    geoState,
    geoNation,
    playerIdx,
    meta,
    year,
    era,
    cardMods,
    mods,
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
    army,
    navy,
    intel,
    isIsland,
    coastalPort,
    treasury,
    cumulativeDebt,
    debtRatio,
    debtHighStreak,
    bondsIssued,
    taxHavenStreak,
    oecdExcessYears,
    worldVaultDeltas,
    worldVaultOecdDecay,
    worldVaultOecdSevere,
    sinkTrigThr,
    sinkEligibleBase,
    swissFund,
    swissCooldownUntil,
    swissCooldownRemaining,
    swissJustCleared,
    actionCooldownUntil,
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
    isVassalized,
    vassals,
    vassalCount,
    freeVassalSlots,
    lowestLoyaltyVassal,
    playerBloc,
    blocMemberCount,
    blocCohesion,
    isBlocLeader,
    playerPowerScore,
    leaderPowerScore,
    leaderStability,
    usurpRatio,
    activeConflicts,
    nuked,
    globalNuclearWinter,
    doomsdayClock,
    warLosing,
    atWar,
    globalWorldWar,
    puppetsWonWar,
    warFatigueHigh,
    bankrupt,
    pandemicRecent,
    sanctionedRecent,
    undergroundRevolt,
    zeroStabilityStreak,
    dissolutionCountdownActive,
    dissolutionYearsLeft,
    lowLibertyStreak,
    libertyGraceActive,
    leakProb,
    scandalRecent,
    antiCoupBonus,
    antiCoupRating,
    agiOpen,
    superhumanOpen,
    hasOpenSingularitySlot,
    singularityTrack,
    sciencePicks,
    hasSingularityBypassFlag,
    aiMaxTech,
    aiApproachingSingularity,
    playerSingularityReadyTrack,
    activeProject,
    projectCardId,
    projectWonderId,
    projectYearsLeft,
    draftChecks,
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

  // -------------------------------------------------------------------------
  // 1. Finance alerts (debt cliff, bond overheat, OECD decay, Era 2/3 sinks)
  // -------------------------------------------------------------------------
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
  if (!ctx.bankrupt && ctx.bondsIssued >= BOND_HOT_MIN_ISSUED && (ctx.cumulativeDebt >= BOND_HOT_DEBT_THRESHOLD || ctx.bondsIssued >= BOND_HOT_HIGH_COUNT)) {
    push({
      role: 'finance',
      alertKey: 'finance:bond_hot',
      goalId: 'warn_debt_cliff',
      layer: 'warning',
      severity: ctx.bondsIssued >= BOND_HOT_HIGH_COUNT || ctx.debtRatio >= 1.2 ? 71 : 65,
      diagnosisKey: 'advisor.diag.finance.bond_hot',
      diagnosisParams: { count: ctx.bondsIssued, val: debtPct },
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
  if (ctx.sinkEligibleBase && ctx.treasury >= SINK_OVERFLOW_THRESHOLD) {
    const val = round1(ctx.treasury);
    push({
      role: 'finance',
      alertKey: 'finance:sink_overflow',
      goalId: null,
      layer: 'warning',
      severity: 75,
      diagnosisKey: 'advisor.diag.finance.sink_overflow',
      diagnosisParams: { val },
      metricChip: {
        metricKey: 'metric.treasury',
        val,
        cliff: SINK_OVERFLOW_THRESHOLD,
        margin: formatSignedNum(val - SINK_OVERFLOW_THRESHOLD),
      },
    });
  } else if (ctx.sinkEligibleBase && ctx.treasury >= ctx.sinkTrigThr) {
    const val = round1(ctx.treasury);
    const thr = Math.round(ctx.sinkTrigThr);
    push({
      role: 'finance',
      alertKey: 'finance:sink_ready',
      goalId: null,
      layer: 'warning',
      severity: 66,
      diagnosisKey: 'advisor.diag.finance.sink_ready',
      diagnosisParams: { val, thr },
      metricChip: {
        metricKey: 'metric.treasury',
        val,
        cliff: thr,
        margin: formatSignedNum(val - thr),
      },
    });
  }
  if (ctx.worldVaultOecdDecay) {
    const netVal = round2(ctx.worldVaultDeltas.treasury);
    push({
      role: 'finance',
      alertKey: 'finance:tax_haven_decay',
      goalId: 'warn_synergy_trap',
      layer: 'warning',
      severity: ctx.worldVaultOecdSevere ? 63 : 58,
      diagnosisKey: 'synergy.oecd_decay_hint',
      diagnosisParams: {
        years: ctx.taxHavenStreak,
        net: netVal > 0 ? `+${netVal}` : String(netVal),
      },
      metricChip: {
        metricKey: 'metric.treasury',
        val: netVal,
        cliff: 3.6,
        margin: formatSignedNum(netVal - 3.6),
      },
    });
  }

  // -------------------------------------------------------------------------
  // 2. Military alerts (nuclear, war, vassal revolt, overstretch, war fatigue)
  // -------------------------------------------------------------------------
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
  if (ctx.lowestLoyaltyVassal && ctx.lowestLoyaltyVassal.loyalty < VASSAL_BAL.VASSAL_REVOLT_LOYALTY) {
    const v = ctx.lowestLoyaltyVassal;
    const val = round1(v.loyalty);
    const cliff = VASSAL_BAL.VASSAL_REVOLT_LOYALTY;
    push({
      role: 'military',
      alertKey: `military:vassal_revolt:${v.iso3}`,
      goalId: 'warn_stability_cliff',
      layer: 'warning',
      severity: v.revoltStreak >= 1 || val < 15 ? 80 : 73,
      diagnosisKey: 'advisor.diag.military.vassal_revolt',
      diagnosisParams: {
        target: v.iso3,
        targetIso3: v.iso3,
        countryIso3: v.iso3,
        val,
      },
      metricChip: {
        metricKey: 'hud.vassals',
        val,
        cliff,
        margin: formatSignedNum(val - cliff),
      },
    });
  }
  if (ctx.vassalCount > VASSAL_HARD_OVEREXT_COUNT || ctx.vassalCount > ctx.freeVassalSlots) {
    push({
      role: 'military',
      alertKey: 'military:overstretch',
      goalId: 'warn_defense_vacuum',
      layer: 'warning',
      severity: ctx.vassalCount > VASSAL_HARD_OVEREXT_COUNT ? 71 : 65,
      diagnosisKey: 'advisor.diag.military.overstretch',
      diagnosisParams: { count: ctx.vassalCount, cap: ctx.freeVassalSlots },
      metricChip: {
        metricKey: 'hud.vassals',
        val: ctx.vassalCount,
        cliff: ctx.freeVassalSlots,
        margin: formatSignedNum(ctx.vassalCount - ctx.freeVassalSlots),
      },
    });
  }
  if (ctx.warFatigueHigh) {
    const val = round1(ctx.prestige);
    push({
      role: 'military',
      alertKey: 'military:war_fatigue',
      goalId: 'warn_stability_cliff',
      layer: 'warning',
      severity: 67,
      diagnosisKey: 'advisor.base.military.overstretch',
      diagnosisParams: {},
      metricChip: {
        metricKey: 'metric.prestige',
        val,
        cliff: WAR_FATIGUE_PRESTIGE_MAX,
        margin: formatSignedNum(val - WAR_FATIGUE_PRESTIGE_MAX),
      },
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

  // -------------------------------------------------------------------------
  // 3. Tech alerts (sea level, ecology, singularity science<4 guard & race)
  // -------------------------------------------------------------------------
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
  const singTechNear = ctx.year >= SING_BAL.PLAYER_SINGULARITY_START_YEAR
    && ctx.hasOpenSingularitySlot
    && ctx.singularityTrack == null
    && (
      ctx.tech >= SING_BAL.PLAYER_SINGULARITY_TECH_REQ - SINGULARITY_GUARD_TECH_LEAD
      || (ctx.agiOpen && num(ctx.techLevels.ai, 0) >= SING_BAL.PLAYER_SINGULARITY_PRIMARY_LVL && num(ctx.techLevels.fusion, 0) >= SING_BAL.PLAYER_SINGULARITY_SECONDARY_LVL)
      || (ctx.superhumanOpen && num(ctx.techLevels.biotech, 0) >= SING_BAL.PLAYER_SINGULARITY_PRIMARY_LVL && num(ctx.techLevels.robotics, 0) >= SING_BAL.PLAYER_SINGULARITY_SECONDARY_LVL)
    );
  if (singTechNear && ctx.sciencePicks < SINGULARITY_MIN_SCIENCE_PICKS && !ctx.hasSingularityBypassFlag) {
    push({
      role: 'tech',
      alertKey: 'tech:sing_need_sci',
      goalId: null,
      layer: 'warning',
      severity: 72,
      diagnosisKey: 'advisor.diag.tech.sing_need_sci',
      diagnosisParams: { cur: ctx.sciencePicks, need: SINGULARITY_MIN_SCIENCE_PICKS },
      metricChip: {
        metricKey: 'axis.science',
        val: ctx.sciencePicks,
        cliff: SINGULARITY_MIN_SCIENCE_PICKS,
        margin: formatSignedNum(ctx.sciencePicks - SINGULARITY_MIN_SCIENCE_PICKS),
      },
    });
  } else if (
    ctx.hasOpenSingularitySlot
    && ctx.singularityTrack == null
    && (
      ctx.playerSingularityReadyTrack !== null
      || ctx.aiApproachingSingularity
      || (
        ctx.year >= SING_BAL.PLAYER_SINGULARITY_START_YEAR
        && (ctx.sciencePicks >= SINGULARITY_MIN_SCIENCE_PICKS || ctx.hasSingularityBypassFlag)
        && ctx.tech >= SING_BAL.PLAYER_SINGULARITY_TECH_REQ - SINGULARITY_WINDOW_TECH_LEAD
      )
    )
  ) {
    const track = ctx.playerSingularityReadyTrack || (ctx.agiOpen ? 'agi' : 'superhuman');
    const trackKey = track === 'superhuman' ? 'wonder.superhuman_legion' : 'wonder.agi_dominance';
    push({
      role: 'tech',
      alertKey: ctx.aiApproachingSingularity ? 'tech:sing_window:ai' : `tech:sing_window:${track}`,
      goalId: null,
      layer: 'warning',
      severity: ctx.aiApproachingSingularity ? 70 : 64,
      diagnosisKey: 'advisor.diag.tech.sing_window',
      diagnosisParams: {
        track,
        trackKey,
        aiApproaching: ctx.aiApproachingSingularity,
        aiMaxTech: round1(ctx.aiMaxTech),
      },
      metricChip: {
        metricKey: 'metric.tech',
        val: round1(ctx.tech),
        cliff: SING_BAL.PLAYER_SINGULARITY_TECH_REQ,
        margin: formatSignedNum(round1(ctx.tech) - SING_BAL.PLAYER_SINGULARITY_TECH_REQ),
      },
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

  // -------------------------------------------------------------------------
  // 4. Diplomacy alerts (stance exposure, usurpation, sanctions, summit, prestige)
  // -------------------------------------------------------------------------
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
  const usurpReady = ctx.playerBloc
    && !ctx.isBlocLeader
    && ctx.leaderPowerScore > 0
    && (
      ctx.usurpRatio >= GEO_BAL.USURP_PLAYER_RATIO
      || (ctx.usurpRatio >= GEO_BAL.USURP_WEAK_RATIO && ctx.leaderStability < GEO_BAL.USURP_WEAK_STAB)
    );
  if (usurpReady) {
    const ratioDisplay = round2(ctx.usurpRatio);
    const reqRatio = ctx.leaderStability < GEO_BAL.USURP_WEAK_STAB
      ? GEO_BAL.USURP_WEAK_RATIO
      : GEO_BAL.USURP_PLAYER_RATIO;
    const bid = String(ctx.playerBloc.id || '');
    push({
      role: 'diplomacy',
      alertKey: `diplomacy:usurp_window:${bid}`,
      goalId: null,
      layer: 'warning',
      severity: 67,
      diagnosisKey: 'advisor.diag.diplomacy.usurp_window',
      diagnosisParams: {
        bloc: bid,
        blocId: bid,
        blocKey: ctx.playerBloc.nameKey || `bloc.${bid}.name`,
        ratio: ratioDisplay,
      },
      metricChip: {
        metricKey: 'hud.bloc',
        val: `${ratioDisplay}x`,
        cliff: `${reqRatio}x`,
        margin: formatSignedPct((ctx.usurpRatio - reqRatio) * 100),
      },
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
  if (
    ctx.playerBloc
    && !ctx.isVassalized
    && (ctx.blocCohesion < BLOC_INTEGRATE_COHESION || ctx.blocMemberCount >= BLOC_INTEGRATE_MEMBERS)
  ) {
    const cohVal = round1(ctx.blocCohesion);
    push({
      role: 'diplomacy',
      alertKey: `diplomacy:summit_integrate:${ctx.playerBloc.id}`,
      goalId: 'warn_diplomacy_risk',
      layer: 'warning',
      severity: ctx.blocCohesion <= GEO_BAL.AI_SECEDE_MAX_COHESION ? 68 : 62,
      diagnosisKey: 'advisor.diag.diplomacy.summit_integrate',
      diagnosisParams: { cohesion: cohVal, members: ctx.blocMemberCount },
      metricChip: {
        metricKey: 'map.bloc.cohesion',
        val: cohVal,
        cliff: BLOC_INTEGRATE_COHESION,
        margin: formatSignedNum(cohVal - BLOC_INTEGRATE_COHESION),
      },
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

  // -------------------------------------------------------------------------
  // 5. Interior alerts (stability/6y dissolution, liberty w/ y<=2028 grace, ultimatum)
  // -------------------------------------------------------------------------
  if (ctx.dissolutionCountdownActive || ctx.stability < 25) {
    const val = round1(ctx.stability);
    const cliff = ctx.dissolutionCountdownActive && val <= COLLAPSE_STABILITY_THRESHOLD
      ? COLLAPSE_STABILITY_THRESHOLD
      : 25;
    const margin = formatSignedNum(val - cliff);
    push({
      role: 'interior',
      alertKey: ctx.dissolutionCountdownActive
        ? `interior:stability_critical:dissolve:${ctx.zeroStabilityStreak}`
        : 'interior:stability_critical',
      goalId: 'crisis_regime_stability',
      layer: 'crisis',
      severity: ctx.dissolutionCountdownActive ? 95 : 90,
      diagnosisKey: 'advisor.diag.interior.stability_critical',
      diagnosisParams: {
        val,
        cliff,
        margin,
        ...(ctx.dissolutionCountdownActive ? {
          dissolutionYearsLeft: ctx.dissolutionYearsLeft,
          zeroStabilityStreak: ctx.zeroStabilityStreak,
          dissolutionMaxStreak: COLLAPSE_STABILITY_STREAK,
        } : {}),
      },
      metricChip: { metricKey: 'metric.stability', val, cliff, margin },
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

  // Respect year <= 2028 early liberty reform grace period (sim.js:1796-1808)
  const libertyRedlineActive = (!ctx.libertyGraceActive && ctx.liberty < LIBERTY_REDLINE)
    || ctx.lowLibertyStreak >= 1
    || ctx.undergroundRevolt;
  if (libertyRedlineActive) {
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
  } else if (!ctx.libertyGraceActive && ctx.liberty < 33 && ctx.deltas.liberty < 0) {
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
  if (ctx.activeUltimatums.length > 0) {
    const top = ctx.activeUltimatums[0];
    const yearsLeft = Number.isFinite(top.deadlineYear) ? Math.max(0, top.deadlineYear - ctx.year) : 1;
    const val = round1(top.val);
    push({
      role: 'interior',
      alertKey: `interior:ultimatum:${top.fid}`,
      goalId: 'crisis_regime_stability',
      layer: 'crisis',
      severity: 70,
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

  // -------------------------------------------------------------------------
  // 6. Broker alerts (ultimatum, faction cliff, scandal leak, counter-coup gap)
  // -------------------------------------------------------------------------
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
  if (
    ctx.year >= ANTI_COUP_MIN_YEAR
    && !ctx.hasNukes
    && !ctx.isVassalized
    && ctx.antiCoupBonus < ANTI_COUP_MOD_SAFE
    && (ctx.antiCoupRating < ANTI_COUP_RATING_FLOOR || ctx.intel < ANTI_COUP_INTEL_FLOOR)
  ) {
    const intelVal = round1(ctx.intel);
    push({
      role: 'broker',
      alertKey: 'broker:anti_coup_low',
      goalId: 'warn_stability_cliff',
      layer: 'warning',
      severity: intelVal < 18 ? 60 : 55,
      diagnosisKey: 'advisor.diag.broker.anti_coup_low',
      diagnosisParams: { val: ctx.antiCoupRating },
      metricChip: {
        metricKey: 'hud.intel',
        val: intelVal,
        cliff: 25,
        margin: formatSignedNum(intelVal - 25),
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
  if (ctx.year >= TIMELINE.ERA2_YEAR && (ctx.tech >= 75 || ctx.prosperityRank <= 20) && ctx.hasOpenSingularitySlot) {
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
  if (ctx.ultimatumCount > 0 || ctx.dissolutionCountdownActive || ctx.stability < 25 || ctx.undergroundRevolt) {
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

  // Layer 2: highest-severity pre-cliff warning with a valid goalId
  // (positive opportunity windows like sink_ready / sing_window / usurp_window carry goalId: null
  // so they shake the relevant minister portrait without overriding the national goal pill.)
  const primaryWarning = alerts.find((a) => Boolean(a.goalId)) || null;
  if (primaryWarning) {
    return {
      goalId: primaryWarning.goalId,
      layer: 'warning',
      baselineGoalId,
      primaryAlert: primaryWarning,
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

function gainsNegativeSynergy(briefModel, ids = null) {
  const gained = briefModel?.gainedSynergies;
  if (!Array.isArray(gained)) return false;
  return gained.some((s) => !s.positive && (!ids || ids.includes(s.id)));
}

function previewStrategicAction(ctx, actionId) {
  if (!actionId) return { actionReady: null, actionReasonKey: null, cost: null };
  if (ctx.geoState && ctx.playerIdx >= 0) {
    const payload = actionId === 'sovereign_sink' ? { axis: 'economic' } : {};
    const check = canExecuteStrategicAction(actionId, ctx.stateWithYear, ctx.geoState, payload, ctx.cardMods);
    return {
      actionReady: Boolean(check?.ok),
      actionReasonKey: check?.ok ? null : (check?.reasonKey || null),
      cost: check?.cost || null,
    };
  }
  switch (actionId) {
    case 'bloc_summit':
      return { actionReady: null, actionReasonKey: null, cost: { treasury: 8, pc: 2, swiss: 0 } };
    case 'mediate':
      return { actionReady: null, actionReasonKey: null, cost: { treasury: 0, pc: 2, swiss: 0 } };
    case 'military_strike':
      return { actionReady: null, actionReasonKey: null, cost: { treasury: VASSAL_BAL.VASSAL_BASE_STRIKE_COST_TREASURY, pc: 2, swiss: 0 } };
    case 'coup_vassal':
      return { actionReady: null, actionReasonKey: null, cost: { treasury: 0, pc: 2, swiss: VASSAL_BAL.VASSAL_BASE_COUP_COST_SWISS } };
    case 'sovereign_sink':
      return { actionReady: ctx.sinkEligibleBase && ctx.treasury >= ctx.sinkTrigThr, actionReasonKey: null, cost: { treasury: 0, pc: 0, swiss: 0 } };
    case 'issue_bond':
      return { actionReady: ctx.year >= 2022 && ctx.cumulativeDebt < 195, actionReasonKey: null, cost: { treasury: 0, pc: 0, swiss: 0 } };
    default:
      return { actionReady: null, actionReasonKey: null, cost: null };
  }
}

function createActionCollector(ctx) {
  const recommendations = [];
  const seen = new Set();
  const stateWithYear = ctx.stateWithYear;
  const isDead = Boolean(ctx.st.dead);

  const addPolicy = (slot, optionId, { avoidNegativeSynergies = null, allowEraLocked = true } = {}) => {
    if (recommendations.length >= 2) return false;
    if (!POLICY_SLOTS[slot]?.options?.[optionId]) return false;
    const key = `policy|${slot}|${optionId}`;
    if (seen.has(key)) return false;
    const briefModel = buildPolicyBriefModel(stateWithYear, slot, optionId, { cardMods: ctx.cardMods });
    if (SKIP_POLICY_STATUSES.has(briefModel.status)) return false;
    if (!allowEraLocked && briefModel.status === 'era_locked') return false;
    if (avoidNegativeSynergies && gainsNegativeSynergy(briefModel, avoidNegativeSynergies === true ? null : avoidNegativeSynergies)) {
      return false;
    }

    const warnings = [];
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

  const addOpenDraft = (pillar, { requireReady = false } = {}) => {
    if (recommendations.length >= 2) return false;
    const labelKey = DRAFT_CTA_KEYS[pillar];
    if (!labelKey) return false;
    const key = `open_draft|${pillar}`;
    if (seen.has(key)) return false;
    const check = ctx.draftChecks[pillar] || canDraftPillar(stateWithYear, pillar, ctx.cardMods);
    if (requireReady && !check.ok) return false;

    const status = isDead ? 'dead' : 'ready';
    const cost = check.cost ? { treasury: round1(check.cost.treasury), pc: num(check.cost.pc, 0) } : null;
    const actionReasonKey = check.ok || !check.reason ? null : `draft.reason.${check.reason}`;

    seen.add(key);
    recommendations.push({
      kind: 'open_draft',
      pillar,
      labelKey,
      ctaKey: labelKey,
      pillarLabelKey: `pillar.${pillar}`,
      picked: check.picked,
      cap: check.cap,
      cost,
      canDraft: Boolean(check.ok),
      actionReady: Boolean(check.ok),
      actionReasonKey,
      executable: status === 'ready',
      disabledReasonKey: isDead ? 'draft.reason.dead' : null,
      disabledReasonParams: null,
      briefModel: {
        kind: 'open_draft',
        pillar,
        labelKey,
        status,
        treasuryCost: cost ? cost.treasury : 0,
        pcCost: cost ? cost.pc : 0,
        picked: check.picked,
        cap: check.cap,
        cdRemaining: Math.max(0, num(check.cdRemaining, 0)),
        annualDeltas: [],
        factionAffinities: [],
        gainedSynergies: [],
        lostSynergies: [],
      },
      warnings: [],
    });
    return true;
  };

  const addOpenStrategic = (tab, actionId = null) => {
    if (recommendations.length >= 2) return false;
    const labelKey = STRATEGIC_CTA_KEYS[tab];
    if (!labelKey) return false;
    const key = `open_strategic|${tab}`;
    if (seen.has(key)) return false;

    const status = isDead ? 'dead' : 'ready';
    const preview = previewStrategicAction(ctx, actionId);
    const treasuryCost = round1(num(preview.cost?.treasury, 0));
    const pcCost = num(preview.cost?.pc, 0);
    const swissCost = round1(num(preview.cost?.swiss, 0));

    seen.add(key);
    recommendations.push({
      kind: 'open_strategic',
      tab,
      actionId: actionId || null,
      labelKey,
      ctaKey: labelKey,
      actionReady: preview.actionReady,
      actionReasonKey: preview.actionReasonKey,
      executable: status === 'ready',
      disabledReasonKey: isDead ? 'draft.reason.dead' : null,
      disabledReasonParams: null,
      briefModel: {
        kind: 'open_strategic',
        tab,
        actionId: actionId || null,
        labelKey,
        status,
        treasuryCost,
        pcCost,
        swissCost,
        annualDeltas: [],
        factionAffinities: [],
        gainedSynergies: [],
        lostSynergies: [],
      },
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

  return { recommendations, addPolicy, addOpenDraft, addOpenStrategic, addSwiss };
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
    if (rec.kind === 'open_draft' && rec.canDraft && num(model.treasuryCost, 0) > 0) {
      out.push({ kind: 'cost', amount: round1(model.treasuryCost), currency: 'treasury' });
    } else if (rec.kind === 'open_strategic' && num(model.treasuryCost, 0) > 0) {
      out.push({ kind: 'cost', amount: round1(model.treasuryCost), currency: 'treasury' });
    } else if (rec.kind === 'open_strategic' && num(model.swissCost, 0) > 0) {
      out.push({ kind: 'cost', amount: round1(model.swissCost), currency: 'swiss' });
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
    score += BOLD_POLICY_BIAS[rec.optionId] || 0;
  } else if (rec.kind === 'open_draft') {
    score += num(model.treasuryCost, 0) * 0.04 + num(model.pcCost, 0) * 0.15;
    if (rec.pillar === 'secret') score += 0.9;
  } else if (rec.kind === 'open_strategic') {
    score += num(model.treasuryCost, 0) * 0.04 + num(model.pcCost, 0) * 0.15;
    if (rec.actionId === 'issue_bond') score += 2.8;
    else if (rec.actionId === 'military_strike') score += 2.4;
    else if (rec.actionId === 'coup_vassal') score += 3.0;
    else score += 0.4;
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

// ---------------------------------------------------------------------------
// Strictly disjoint per-minister action pools:
// - finance:   open_strategic('fiscal'), policy budgetFocus ∈ {balanced, industry, tax_haven}
// - military:  open_strategic('military'), policy budgetFocus ∈ {military}
// - tech:      open_draft('tech'), policy budgetFocus ∈ {tech_gamble}
// - diplomacy: open_strategic('bloc'), open_draft('diplomacy'), policy diploStance ∈ {*}
// - interior:  open_draft('domestic'), policy budgetFocus ∈ {welfare}, policy regimeTrack ∈ {*}
// - broker:    open_draft('secret'), swiss (targeted/auto)
// ---------------------------------------------------------------------------

function buildFinanceAdvice(ctx, goal, alert) {
  const { recommendations, addPolicy, addOpenStrategic } = createActionCollector(ctx);
  const taxHavenBad = ['fiscal_black_hole'];
  const isNeutral = ctx.policies.diploStance === 'neutral';
  const worldVaultEligible = isNeutral
    && ctx.prestige >= WORLD_VAULT_MIN_PRESTIGE
    && ctx.cumulativeDebt < WORLD_VAULT_MAX_DEBT
    && ctx.debtHighStreak === 0
    && !ctx.worldVaultOecdSevere;
  const keepTaxHaven = ctx.policies.budgetFocus === 'tax_haven'
    && !ctx.worldVaultOecdDecay
    && (ctx.activeSynIds.has('world_vault') || worldVaultEligible);
  const keepTechGamble = ctx.policies.budgetFocus === 'tech_gamble'
    && (
      ctx.activeSynIds.has('allied_rd_pact')
      || (ctx.netFiscal >= 0 && ctx.treasury >= 60)
    );
  const keepWelfare = ctx.policies.budgetFocus === 'welfare'
    && (ctx.activeSynIds.has('cooperative_five_year') || ctx.happiness < 55);

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.finance.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};

  if (alert) {
    switch (alert.alertKey) {
      case 'finance:debt_bankrupt':
        if (isNeutral && !ctx.worldVaultOecdDecay) {
          addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        }
        addPolicy('budgetFocus', 'balanced');
        if (!isNeutral && !ctx.worldVaultOecdDecay) {
          addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        }
        if (ctx.ecology >= 36) addPolicy('budgetFocus', 'industry');
        addOpenStrategic('fiscal', 'issue_bond');
        break;
      case 'finance:fiscal_black_hole':
        addPolicy('budgetFocus', 'balanced');
        if (ctx.ecology >= 36) addPolicy('budgetFocus', 'industry');
        break;
      case 'finance:sink_overflow':
      case 'finance:sink_ready':
        addOpenStrategic('fiscal', 'sovereign_sink');
        break;
      case 'finance:bond_hot':
        addPolicy('budgetFocus', 'balanced');
        if (isNeutral && worldVaultEligible) {
          addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        }
        addOpenStrategic('fiscal', 'issue_bond');
        break;
      case 'finance:debt_cliff':
      case 'finance:deficit_drain':
        if (isNeutral && !ctx.worldVaultOecdDecay) {
          addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        }
        addPolicy('budgetFocus', 'balanced');
        if (!isNeutral && !ctx.worldVaultOecdDecay) {
          addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        }
        if (ctx.ecology >= 36) addPolicy('budgetFocus', 'industry');
        if (alert.alertKey === 'finance:deficit_drain' && ctx.year >= 2022 && ctx.cumulativeDebt < 120) {
          addOpenStrategic('fiscal', 'issue_bond');
        }
        break;
      case 'finance:guns_crash_cliff':
        addPolicy('budgetFocus', 'balanced');
        if (ctx.ecology >= 36) addPolicy('budgetFocus', 'industry');
        addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        break;
      case 'finance:smog_cliff':
        addPolicy('budgetFocus', 'balanced');
        addPolicy('budgetFocus', 'tax_haven', { avoidNegativeSynergies: taxHavenBad });
        break;
      case 'finance:tax_haven_decay':
        if (ctx.ecology >= 40) addPolicy('budgetFocus', 'industry');
        addPolicy('budgetFocus', 'balanced');
        addOpenStrategic('fiscal', 'sovereign_sink');
        break;
      default:
        break;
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
        addPolicy('budgetFocus', 'industry');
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
      if (addPolicy('budgetFocus', 'industry')) {
        diagnosisKey = 'advisor.base.finance.growth_push';
      }
    }
  } else if (ctx.economy < 60 && ctx.ecology >= 45 && !keepTaxHaven && !keepTechGamble) {
    if (addPolicy('budgetFocus', 'industry')) {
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
    if ((canCommuneIndustry || canGreenExport) && addPolicy('budgetFocus', 'industry')) {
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
  const { recommendations, addPolicy, addOpenStrategic } = createActionCollector(ctx);
  const canMilitaryBudget = ctx.economy >= MILITARY_ECON_FLOOR;
  const isEconOverstretch = ctx.policies.budgetFocus === 'military' && ctx.economy < MILITARY_ECON_FLOOR;
  const hasBluewater = ctx.coastalPort && ctx.navy >= GEO_BAL.NAVY_BLUEWATER_THRESHOLD;
  const hasLandTwoHop = !ctx.isIsland && ctx.army >= GEO_BAL.ARMY_TWO_HOP_THRESHOLD;

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.military.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};
  let holdKey = 'advisor.hold.military';

  if (alert) {
    if (alert.alertKey.startsWith('military:vassal_revolt:')) {
      addOpenStrategic('military', 'military_strike');
    } else {
      switch (alert.alertKey) {
        case 'military:nuclear_crisis':
          if (canMilitaryBudget && !ctx.bankrupt) addPolicy('budgetFocus', 'military');
          if (!isEconOverstretch && !ctx.isVassalized) addOpenStrategic('military', 'military_strike');
          break;
        case 'military:war_active':
          if (canMilitaryBudget) {
            addPolicy('budgetFocus', 'military');
            if (!ctx.isVassalized) addOpenStrategic('military', 'military_strike');
          } else {
            holdKey = 'advisor.hold.military_overstretch';
          }
          break;
        case 'military:overstretch':
        case 'military:war_fatigue':
          holdKey = 'advisor.hold.military_overstretch';
          addOpenStrategic('military', 'military_strike');
          break;
        case 'military:doomsday_high':
          if (canMilitaryBudget && ctx.military < 55) addPolicy('budgetFocus', 'military');
          if (!isEconOverstretch && !ctx.isVassalized) addOpenStrategic('military', 'military_strike');
          break;
        case 'military:defense_vacuum':
          if (canMilitaryBudget) {
            addPolicy('budgetFocus', 'military');
          } else {
            holdKey = 'advisor.hold.military_overstretch';
          }
          break;
        default:
          break;
      }
    }
  } else if (isEconOverstretch) {
    holdKey = 'advisor.hold.military_overstretch';
    diagnosisKey = 'advisor.base.military.overstretch';
  } else if (
    !ctx.isVassalized
    && !ctx.bankrupt
    && canMilitaryBudget
    && ctx.vassalCount < ctx.freeVassalSlots
    && ctx.year >= ctx.actionCooldownUntil
    && (hasBluewater || hasLandTwoHop)
  ) {
    const channel = hasBluewater ? 'navy' : 'army_hop2';
    const channelKey = hasBluewater ? 'map.reach.navy' : 'map.reach.army_hop2';
    const rating = round1(hasBluewater ? ctx.navy : ctx.army);
    if (addOpenStrategic('military', 'military_strike')) {
      diagnosisKey = 'advisor.diag.military.proj_ready';
      diagnosisParams = { channel, channelKey, val: rating };
    }
  } else if (
    goal.baselineGoalId === 'base_great_power'
    && ctx.military < 55
    && ctx.economy >= 50
    && !ctx.bankrupt
  ) {
    if (addPolicy('budgetFocus', 'military')) {
      diagnosisKey = 'advisor.base.military.deterrence';
    }
  }

  return {
    diagnosisKey,
    diagnosisParams,
    recommendations,
    holdKey: recommendations.length === 0 ? holdKey : null,
    holdParams: {},
  };
}

function buildTechAdvice(ctx, goal, alert) {
  const { recommendations, addPolicy, addOpenDraft } = createActionCollector(ctx);
  const canTechGamble = !ctx.bankrupt && !(ctx.treasury <= 22 && ctx.netFiscal < 0);
  const techDraft = ctx.draftChecks.tech;

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.tech.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};

  if (alert) {
    if (alert.alertKey.startsWith('tech:sing_window:')) {
      addOpenDraft('tech');
      if (canTechGamble && ctx.treasury > 30) addPolicy('budgetFocus', 'tech_gamble');
    } else {
      switch (alert.alertKey) {
        case 'tech:sea_level_critical':
          addOpenDraft('tech');
          if (canTechGamble) addPolicy('budgetFocus', 'tech_gamble');
          break;
        case 'tech:sea_level_early':
          addOpenDraft('tech');
          if (canTechGamble && ctx.treasury > 30) addPolicy('budgetFocus', 'tech_gamble');
          break;
        case 'tech:ecology_cliff':
          addOpenDraft('tech');
          if (canTechGamble && ctx.treasury > 35 && ctx.tech < 65) addPolicy('budgetFocus', 'tech_gamble');
          break;
        case 'tech:sing_need_sci':
          addOpenDraft('tech');
          if (canTechGamble && ctx.treasury > 30) addPolicy('budgetFocus', 'tech_gamble');
          break;
        case 'tech:silicon_job_steal':
          addOpenDraft('tech');
          break;
        default:
          break;
      }
    }
  } else if (ctx.activeProject && ctx.projectCardId) {
    diagnosisKey = 'advisor.diag.tech.project_active';
    diagnosisParams = {
      name: ctx.projectCardId,
      cardId: ctx.projectCardId,
      cardKey: `card.${ctx.projectCardId}`,
      wonderId: ctx.projectWonderId,
      years: ctx.projectYearsLeft,
    };
    addOpenDraft('tech');
  } else if (techDraft.ok) {
    diagnosisKey = 'advisor.diag.tech.draft_ready';
    diagnosisParams = { picked: techDraft.picked, cap: techDraft.cap };
    addOpenDraft('tech', { requireReady: true });
    if (
      canTechGamble
      && (
        ctx.pandemicRecent
        || (ctx.policies.diploStance === 'ally_bloc' && ctx.treasury >= 35)
        || (ctx.year >= TIMELINE.ERA2_YEAR && goal.baselineGoalId === 'base_singularity_sprint' && ctx.treasury > 35)
      )
    ) {
      addPolicy('budgetFocus', 'tech_gamble');
    }
  } else if (ctx.pandemicRecent) {
    if (canTechGamble && ctx.treasury > 25 && addPolicy('budgetFocus', 'tech_gamble')) {
      diagnosisKey = 'advisor.base.tech.research_push';
    }
  } else if (
    ctx.year >= TIMELINE.ERA2_YEAR
    && (goal.baselineGoalId === 'base_singularity_sprint' || goal.baselineGoalId === 'base_great_power')
    && canTechGamble
    && ctx.treasury >= 35
  ) {
    if (addPolicy('budgetFocus', 'tech_gamble')) {
      diagnosisKey = 'advisor.base.tech.singularity_push';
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
    if (addPolicy('budgetFocus', 'tech_gamble')) {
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
  const { recommendations, addPolicy, addOpenDraft, addOpenStrategic } = createActionCollector(ctx);
  const diploDraft = ctx.draftChecks.diplomacy;

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.diplomacy.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};

  if (alert) {
    if (alert.alertKey.startsWith('diplomacy:summit_integrate:')) {
      addOpenStrategic('bloc', 'bloc_summit');
      if (diploDraft.ok) addOpenDraft('diplomacy', { requireReady: true });
    } else if (alert.alertKey.startsWith('diplomacy:usurp_window:')) {
      addOpenStrategic('bloc', 'bloc_summit');
      if (diploDraft.ok) addOpenDraft('diplomacy', { requireReady: true });
    } else {
      switch (alert.alertKey) {
        case 'diplomacy:war_stance_exposure':
        case 'diplomacy:sanctioned':
          addPolicy('diploStance', 'neutral');
          addPolicy('diploStance', 'ally_bloc');
          break;
        case 'diplomacy:prestige_cliff':
          addPolicy('diploStance', 'ally_bloc');
          addPolicy('diploStance', 'neutral');
          break;
        default:
          break;
      }
    }
  } else if (
    ctx.activeConflicts > 0
    && ctx.prestige >= 45
    && !ctx.isVassalized
    && ctx.year >= ctx.actionCooldownUntil
  ) {
    diagnosisKey = 'advisor.diag.diplomacy.mediate_ready';
    diagnosisParams = { conflicts: ctx.activeConflicts };
    addOpenStrategic('bloc', 'mediate');
    if (diploDraft.ok) addOpenDraft('diplomacy', { requireReady: true });
  } else if (ctx.atWar || ctx.globalWorldWar) {
    if (ctx.military < 55) {
      addPolicy('diploStance', 'ally_bloc');
      addPolicy('diploStance', 'neutral');
    } else if (ctx.policies.diploStance === 'isolation') {
      addPolicy('diploStance', 'neutral');
      addPolicy('diploStance', 'ally_bloc');
    }
    if (recommendations.length > 0) diagnosisKey = 'advisor.base.diplomacy.align_shift';
    else if (diploDraft.ok && addOpenDraft('diplomacy', { requireReady: true })) {
      diagnosisKey = 'advisor.diag.diplomacy.draft_ready';
      diagnosisParams = { picked: diploDraft.picked, cap: diploDraft.cap };
    }
  } else if (ctx.policies.budgetFocus === 'tax_haven' && ctx.policies.diploStance !== 'neutral') {
    if (addPolicy('diploStance', 'neutral')) diagnosisKey = 'advisor.base.diplomacy.align_shift';
    if (diploDraft.ok) addOpenDraft('diplomacy', { requireReady: true });
  } else if (ctx.policies.budgetFocus === 'tech_gamble' && ctx.policies.diploStance !== 'ally_bloc') {
    if (addPolicy('diploStance', 'ally_bloc')) diagnosisKey = 'advisor.base.diplomacy.align_shift';
    if (diploDraft.ok) addOpenDraft('diplomacy', { requireReady: true });
  } else if (diploDraft.ok) {
    diagnosisKey = 'advisor.diag.diplomacy.draft_ready';
    diagnosisParams = { picked: diploDraft.picked, cap: diploDraft.cap };
    addOpenDraft('diplomacy', { requireReady: true });
    if (ctx.year >= 2024 && ctx.military < 30 && ctx.policies.diploStance !== 'ally_bloc') {
      addPolicy('diploStance', 'ally_bloc');
    } else if (
      ctx.policies.diploStance === 'isolation'
      && (ctx.economy < 60 || (goal.baselineGoalId === 'base_great_power' && ctx.prestige < 60))
    ) {
      addPolicy('diploStance', 'neutral');
    }
  } else if (ctx.year >= 2024 && ctx.military < 30 && ctx.policies.diploStance !== 'ally_bloc') {
    if (addPolicy('diploStance', 'ally_bloc')) diagnosisKey = 'advisor.base.diplomacy.align_shift';
  } else if (
    ctx.policies.diploStance === 'isolation'
    && (ctx.economy < 60 || (goal.baselineGoalId === 'base_great_power' && ctx.prestige < 60))
  ) {
    if (addPolicy('diploStance', 'neutral')) diagnosisKey = 'advisor.base.diplomacy.align_shift';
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
  const { recommendations, addPolicy, addOpenDraft } = createActionCollector(ctx);
  const domesticDraft = ctx.draftChecks.domestic;
  const hasLibertyRedline = (!ctx.libertyGraceActive && ctx.liberty < LIBERTY_REDLINE)
    || ctx.lowLibertyStreak >= 1
    || ctx.undergroundRevolt;
  const hasSchizophrenia = ctx.policies.regimeTrack === 'strongman' && ctx.liberty > 68;
  const regimeAllowed = ctx.stability >= REGIME_STABILITY_FLOOR || hasLibertyRedline || hasSchizophrenia;
  const regimeBad = ['fiscal_black_hole'];

  let diagnosisKey = alert ? alert.diagnosisKey : 'advisor.base.interior.steady';
  let diagnosisParams = alert ? alert.diagnosisParams : {};

  if (alert) {
    if (alert.alertKey.startsWith('interior:stability_critical')) {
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
      if (domesticDraft.ok) addOpenDraft('domestic', { requireReady: true });
    } else if (alert.alertKey.startsWith('interior:ultimatum:')) {
      addPolicy('budgetFocus', 'welfare');
      addOpenDraft('domestic');
    } else {
      switch (alert.alertKey) {
        case 'interior:liberty_redline':
          addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
          if (ctx.stability < 45 || ctx.happiness < 45) {
            addPolicy('budgetFocus', 'welfare');
          }
          addOpenDraft('domestic');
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
          } else {
            addOpenDraft('domestic');
          }
          break;
        case 'interior:liberty_approaching':
          if (ctx.stability >= REGIME_STABILITY_FLOOR) {
            addPolicy('regimeTrack', 'parliament', { avoidNegativeSynergies: regimeBad });
          }
          if (ctx.happiness < 55) addPolicy('budgetFocus', 'welfare');
          addOpenDraft('domestic');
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
          } else {
            addOpenDraft('domestic');
          }
          break;
        default:
          break;
      }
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
  } else if (domesticDraft.ok) {
    diagnosisKey = 'advisor.diag.interior.draft_ready';
    diagnosisParams = { picked: domesticDraft.picked, cap: domesticDraft.cap };
    addOpenDraft('domestic', { requireReady: true });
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
  const { recommendations, addSwiss, addOpenDraft } = createActionCollector(ctx);
  const secretDraft = ctx.draftChecks.secret;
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
    } else if (alert.alertKey === 'broker:anti_coup_low') {
      addOpenDraft('secret');
    }
  } else {
    const lowest = findLowestUnsuppressedFaction(ctx.st, ctx.factions);
    const canCoupSlush = ctx.swissCooldownRemaining === 0
      && ctx.swissFund >= VASSAL_BAL.VASSAL_BASE_COUP_COST_SWISS
      && ctx.leakProb < 0.20
      && !ctx.isVassalized
      && ctx.year >= ctx.actionCooldownUntil;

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
    } else if (canCoupSlush && ctx.swissJustCleared) {
      diagnosisKey = 'advisor.diag.broker.coup_ready';
      diagnosisParams = { swiss: round1(ctx.swissFund) };
      addOpenDraft('secret');
    } else if (secretDraft.ok) {
      diagnosisKey = 'advisor.diag.broker.draft_ready';
      diagnosisParams = { picked: secretDraft.picked, cap: secretDraft.cap };
      addOpenDraft('secret', { requireReady: true });
    } else if (canCoupSlush && ctx.swissFund >= 12 && ctx.year >= ANTI_COUP_MIN_YEAR) {
      diagnosisKey = 'advisor.diag.broker.coup_ready';
      diagnosisParams = { swiss: round1(ctx.swissFund) };
      addOpenDraft('secret');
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
 * Mutates shakeMap in place and returns current shaking flag per role.
 * Respects `opts.reducedMotion` by tracking alert lifecycle while suppressing shake flags.
 *
 * @param {Record<string, { alertKey: string, startYear: number, acknowledged: boolean }>} shakeMap
 * @param {Record<string, object>} adviceByRole
 * @param {number} currentYear
 * @param {{ reducedMotion?: boolean }} [opts]
 * @returns {Record<string, boolean>}
 */
export function syncAdvisorShakeState(shakeMap, adviceByRole, currentYear, opts = {}) {
  const map = shakeMap && typeof shakeMap === 'object' ? shakeMap : {};
  const byRole = adviceByRole && typeof adviceByRole === 'object' ? adviceByRole : {};
  const year = num(currentYear, TIMELINE.START_YEAR);
  const reducedMotion = Boolean(opts?.reducedMotion);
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
      flags[role] = !reducedMotion;
      continue;
    }

    if (prev.acknowledged === true) {
      flags[role] = false;
      continue;
    }

    if (!Number.isFinite(prev.startYear) || year < prev.startYear) {
      prev.startYear = year;
      flags[role] = !reducedMotion;
      continue;
    }

    flags[role] = !reducedMotion && (year - prev.startYear) < SHAKE_DURATION_YEARS;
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
