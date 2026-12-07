/**
 * Pure zero-DOM synchronous 4-pillar 1-of-3 card drafting & lane synergy engine.
 * Ports sim/cards.py + sim/engine.py (lines 393-429, 520-619, 1266-1277) with exact
 * balance parity against SIM_BALANCE and CARDS_112.
 *
 * Key JS-layer invariants (approved merge spec §6.1):
 * - Maps Python card `swiss` keys cleanly to JS `st.swissFund` in both `instant` and `annual`.
 * - Review Focus #1: `isCardEligible` counts `st.activeProject ? 1 : 0` inside `WONDER_MAX_QUOTA` (2)
 *   so a 3rd wonder can never be drafted; during an active timed project only `project_years > 0`
 *   cards are blocked (ordinary non-wonder `secret` cards stay draftable for human players).
 * - Review Focus #2: `openOrGetPendingDraft` locks `st.pendingDraft` per `(year, pillar)` via an
 *   embedded JSON-serializable `byPillar` map so closing/reopening OR switching pillar tabs within
 *   the same year cannot grant free rerolls.
 */

import {
  PILLARS,
  VICTORY_AXES,
  CARDS_112,
  CARDS_BY_ID,
  CARDS_BY_PILLAR,
  LANE_SYNERGIES,
  LANE_IDS,
  SINK_WONDERS,
} from '../data/cards_112.js';
import { SIM_BALANCE } from '../data/sim_design.js';

const DRAFT = SIM_BALANCE.draft;
const TIMELINE = SIM_BALANCE.timeline;
const UPKEEP = SIM_BALANCE.upkeep;

const PILLAR_SET = new Set(PILLARS);
const VALID_SYN_AXES = new Set([...VICTORY_AXES, 'bloc']);
const TECH_TRACK_KEYS = Object.freeze([
  'ai',
  'robotics',
  'biotech',
  'fusion',
  'space',
  'interstellar',
]);
const CLAMPED_100_METRICS = new Set([
  'economy',
  'happiness',
  'liberty',
  'stability',
  'military',
  'prestige',
  'ecology',
  'army',
  'navy',
  'intel',
]);

// Matches sim/cards.py:170-171 & 234-242 verbatim.
const DRAFT_MAX_DISCOUNT = 0.45;
const DRAFT_MIN_TREASURY_COST = 6.0;
const ERA3_WEIGHT_YEAR = 2055;
const INITIAL_LAST_DRAFT_YEAR = 1995;
const DEFAULT_DRAW_COUNT = 3;
const BLOC_STAY_COHESION_BONUS = 6.0;
const BLOC_STAY_COHESION_MAX = 98.0;
const BLOC_STAY_PRESTIGE_BONUS = 4.0;
const PROGRESS_EPS = 1e-9;

// Known catalog references derived from single-source-of-truth imports.
const KNOWN_CARD_COUNT = CARDS_112.length;
const KNOWN_SINK_WONDERS = new Set(Object.values(SINK_WONDERS));

function clamp(value, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

function round2(value) {
  const rounded = Math.round(Number(value) * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}

function mapMetricKey(rawKey) {
  if (rawKey === 'swiss') return 'swissFund';
  if (rawKey === 'debt') return 'cumulativeDebt';
  return rawKey;
}

function isValidPillar(pillar) {
  return typeof pillar === 'string' && PILLAR_SET.has(pillar);
}

function getCollectionSize(collection) {
  if (!collection) return 0;
  if (collection instanceof Set) return collection.size;
  if (Array.isArray(collection)) return collection.length;
  return 0;
}

function hasInCollection(collection, item) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(item);
  if (Array.isArray(collection)) return collection.includes(item);
  return false;
}

function toStringSet(items) {
  const out = new Set();
  if (!items) return out;
  if (items instanceof Set || Array.isArray(items)) {
    for (const v of items) {
      if (typeof v === 'string' && v.length > 0) out.add(v);
    }
  }
  return out;
}

function buildOwnedSet(st, includeActiveProject = true) {
  const owned = toStringSet(st?.ownedCards);
  if (includeActiveProject && st?.activeProject?.cardId) {
    owned.add(st.activeProject.cardId);
  }
  return owned;
}

function countOwnedLanes(ownedCards) {
  const counts = {};
  if (!ownedCards) return counts;
  const seen = new Set();
  for (const cid of ownedCards) {
    if (seen.has(cid)) continue;
    const card = CARDS_BY_ID[cid];
    if (!card) continue;
    seen.add(cid);
    counts[card.lane] = (counts[card.lane] || 0) + 1;
  }
  return counts;
}

function laneHasActiveSynergy(lane) {
  const spec = LANE_SYNERGIES[lane];
  if (!spec) return false;
  const p2 = spec.per_stack_from_2 || {};
  const t3 = spec.tier3_bonus || {};
  return (
    Object.keys(p2.annual || {}).length > 0
    || Object.keys(p2.mods || {}).length > 0
    || Object.keys(t3.annual || {}).length > 0
    || Object.keys(t3.mods || {}).length > 0
    || Number(spec.score_bonus || 0) > 0
  );
}

function extractModsMap(cardMods, ownedCards) {
  if (cardMods && typeof cardMods === 'object') {
    if (cardMods.mods && typeof cardMods.mods === 'object') {
      return cardMods.mods;
    }
    return cardMods;
  }
  return deriveCardMods(ownedCards || []).mods;
}

function normalizeCardMods(cardMods, ownedCards) {
  if (cardMods && typeof cardMods === 'object') {
    const laneCounts = cardMods.laneCounts || cardMods.lane_counts;
    const axisPickCounts = cardMods.axisPickCounts || cardMods.axisCounts || cardMods.axis_counts;
    if (laneCounts && axisPickCounts) {
      return { laneCounts, axisPickCounts };
    }
  }
  return deriveCardMods(ownedCards || []);
}

function getTotalPicks(st) {
  const ownedCount = getCollectionSize(st?.ownedCards);
  const projCount = st?.activeProject ? 1 : 0;
  let pillarSum = 0;
  if (st?.picksByPillar && typeof st.picksByPillar === 'object') {
    for (const p of PILLARS) {
      pillarSum += Math.max(0, Math.floor(Number(st.picksByPillar[p] || 0)));
    }
  }
  return Math.max(ownedCount + projCount, pillarSum);
}

function resolveDraftCost(st, pillar, cardMods, opts = {}) {
  const pillarPicks = Math.max(0, Math.floor(Number(st?.picksByPillar?.[pillar] ?? 0)));
  const totalPicks = getTotalPicks(st);
  const mods = extractModsMap(cardMods, st?.ownedCards);
  const baseDisc = Number(mods.draft_cost_disc || 0);
  // Matches sim/engine.py:525 (requires active bloc when blocId is explicitly tracked;
  // defaults to enabled when minimal callers omit both opts.inBloc and st.blocId).
  const inBloc = opts.inBloc !== undefined
    ? Boolean(opts.inBloc)
    : (st?.blocId !== undefined ? Boolean(st.blocId) : true);
  const blocTechDisc = pillar === 'tech' && inBloc ? Number(mods.bloc_tech_discount || 0) : 0;
  return computeDraftCost(pillar, pillarPicks, totalPicks, baseDisc + blocTechDisc);
}

function nextRandomUnit(rng) {
  if (rng && typeof rng.next === 'function') return rng.next();
  if (rng && typeof rng.float === 'function') return rng.float(0, 1);
  return Math.random();
}

function pickWeightedIndex(weights, rng) {
  let total = 0;
  let lastPositive = -1;
  for (let i = 0; i < weights.length; i += 1) {
    const w = Number(weights[i]);
    if (w > 0 && Number.isFinite(w)) {
      total += w;
      lastPositive = i;
    }
  }
  if (total <= 0) return -1;

  if (rng && typeof rng.weighted === 'function') {
    return rng.weighted(weights);
  }

  let r = nextRandomUnit(rng) * total;
  for (let i = 0; i < weights.length; i += 1) {
    const w = Number(weights[i]);
    if (!(w > 0 && Number.isFinite(w))) continue;
    r -= w;
    if (r < 0) return i;
  }
  return lastPositive;
}

function drawWeightedFromPool(pool, count, st, cardMods, year, rng, initialChosenLanes = null) {
  const chosen = [];
  const chosenLanes = new Set(initialChosenLanes || []);
  const remaining = [...pool];
  const slots = Math.min(count, remaining.length);

  for (let slot = 0; slot < slots; slot += 1) {
    const weights = new Array(remaining.length);
    for (let i = 0; i < remaining.length; i += 1) {
      const card = remaining[i];
      let w = computeCardWeight(card, st, cardMods, year, st?.discardCooldown, st?.pityStreak);
      if (chosenLanes.has(card.lane)) {
        w *= DRAFT.SAME_LANE_SLOT_MULT;
      }
      weights[i] = w;
    }
    const idx = pickWeightedIndex(weights, rng);
    if (idx < 0 || idx >= remaining.length) break;
    const [picked] = remaining.splice(idx, 1);
    chosen.push(picked.id);
    chosenLanes.add(picked.lane);
  }

  return { chosen, chosenLanes };
}

function hydrateYearPendingMap(st, year) {
  const byPillar = {};
  const existing = st?.pendingDraft;
  if (!existing || typeof existing !== 'object' || Number(existing.year) !== year) {
    return byPillar;
  }

  if (existing.byPillar && typeof existing.byPillar === 'object') {
    for (const p of PILLARS) {
      const entry = existing.byPillar[p];
      if (entry && Array.isArray(entry.optionIds)) {
        byPillar[p] = {
          optionIds: entry.optionIds.filter((id) => typeof id === 'string'),
          rerollsUsed: Math.max(0, Math.floor(Number(entry.rerollsUsed || 0))),
        };
      }
    }
  }

  // Backward-compatible hydration for legacy flat `{ year, pillar, optionIds, rerollsUsed }`.
  if (isValidPillar(existing.pillar) && !byPillar[existing.pillar] && Array.isArray(existing.optionIds)) {
    byPillar[existing.pillar] = {
      optionIds: existing.optionIds.filter((id) => typeof id === 'string'),
      rerollsUsed: Math.max(0, Math.floor(Number(existing.rerollsUsed || 0))),
    };
  }

  return byPillar;
}

function writePendingDraft(st, year, pillar, byPillar) {
  const active = byPillar[pillar];
  st.pendingDraft = {
    year,
    pillar,
    optionIds: [...active.optionIds],
    rerollsUsed: active.rerollsUsed,
    byPillar,
  };
  return {
    year,
    pillar,
    optionIds: [...active.optionIds],
    rerollsUsed: active.rerollsUsed,
  };
}

function ensureDraftCollections(st) {
  if (!Array.isArray(st.ownedCards)) {
    st.ownedCards = st.ownedCards instanceof Set ? [...st.ownedCards] : [];
  }
  if (!st.picksByPillar || typeof st.picksByPillar !== 'object') {
    st.picksByPillar = { tech: 0, secret: 0, domestic: 0, diplomacy: 0 };
  } else {
    for (const p of PILLARS) {
      if (!Number.isFinite(Number(st.picksByPillar[p]))) st.picksByPillar[p] = 0;
    }
  }
  if (!st.lastDraftYearByPillar || typeof st.lastDraftYearByPillar !== 'object') {
    st.lastDraftYearByPillar = {
      tech: INITIAL_LAST_DRAFT_YEAR,
      secret: INITIAL_LAST_DRAFT_YEAR,
      domestic: INITIAL_LAST_DRAFT_YEAR,
      diplomacy: INITIAL_LAST_DRAFT_YEAR,
    };
  }
  if (!st.discardCooldown || typeof st.discardCooldown !== 'object') {
    st.discardCooldown = {};
  }
  if (!Number.isFinite(Number(st.pityStreak))) {
    st.pityStreak = 0;
  }
  if (!(st.wonders instanceof Set)) {
    st.wonders = new Set(Array.isArray(st.wonders) ? st.wonders : []);
  }
  if (!(st.flags instanceof Set)) {
    st.flags = new Set(Array.isArray(st.flags) ? st.flags : []);
  }
  if (!Array.isArray(st.secretLedger)) {
    st.secretLedger = [];
  }
  if (!st.techLevels || typeof st.techLevels !== 'object') {
    st.techLevels = {
      ai: 0,
      robotics: 0,
      biotech: 0,
      fusion: 0,
      space: 0,
      interstellar: 0,
    };
  }
}

function recomputeTechTrackSum(st) {
  let sum = 0;
  for (const tk of TECH_TRACK_KEYS) {
    const lvl = Number(st.techLevels?.[tk] ?? 0);
    if (Number.isFinite(lvl) && lvl > 0) sum += lvl;
  }
  st.techTrackSum = sum;
  return sum;
}

function resolveBlocFounder(st, opts = {}) {
  const blocId = opts.blocId !== undefined ? opts.blocId : st.blocId;
  const playerBloc = opts.bloc || (blocId && opts.world?.blocs ? opts.world.blocs[blocId] : null);

  const isVassal = opts.isVassal !== undefined
    ? Boolean(opts.isVassal)
    : Boolean(
      (Number.isFinite(opts.overlordIdx) && opts.overlordIdx >= 0)
      || Boolean(st.overlordIso3),
    );
  if (isVassal) {
    return { blocFounderNeedsChoice: false, blocFounderAction: 'none' };
  }

  const inTop2Bloc = opts.inTop2Bloc !== undefined
    ? Boolean(opts.inTop2Bloc)
    : Boolean(playerBloc && Number(playerBloc.rank) > 0 && Number(playerBloc.rank) <= 2);

  const isBlocLeader = opts.isBlocLeader !== undefined
    ? Boolean(opts.isBlocLeader)
    : Boolean(
      playerBloc && (
        (st.iso3 && playerBloc.leaderIso3 === st.iso3)
        || (Number.isFinite(opts.playerIdx) && playerBloc.leaderIdx === opts.playerIdx)
      ),
    );

  const applyStayBonus = () => {
    if (playerBloc && typeof playerBloc === 'object') {
      playerBloc.cohesion = clamp(
        Number(playerBloc.cohesion ?? 0) + BLOC_STAY_COHESION_BONUS,
        0,
        BLOC_STAY_COHESION_MAX,
      );
    }
    st.prestige = clamp(Number(st.prestige ?? 0) + BLOC_STAY_PRESTIGE_BONUS, 0, 100);
    return { blocFounderNeedsChoice: false, blocFounderAction: 'stay' };
  };

  const applyFound = () => {
    if (typeof opts.onFoundBloc === 'function') {
      opts.onFoundBloc(st, opts.world ?? null);
    }
    return { blocFounderNeedsChoice: false, blocFounderAction: 'found' };
  };

  if (isBlocLeader) {
    return inTop2Bloc
      ? applyStayBonus()
      : { blocFounderNeedsChoice: false, blocFounderAction: 'none' };
  }

  const choice = opts.blocFounderChoice;
  if (inTop2Bloc) {
    if (choice === 'stay') return applyStayBonus();
    if (choice === 'found') return applyFound();
    return { blocFounderNeedsChoice: true, blocFounderAction: 'pending' };
  }

  if (choice === 'stay' && (playerBloc || blocId)) {
    return applyStayBonus();
  }
  return applyFound();
}

function applyCardEffects(st, card, year, opts = {}) {
  ensureDraftCollections(st);
  const techCap = year < TIMELINE.ERA2_YEAR ? 100 : 200;

  for (const [rawKey, rawDelta] of Object.entries(card.instant || {})) {
    const key = mapMetricKey(rawKey);
    const delta = Number(rawDelta);
    if (!Number.isFinite(delta)) continue;
    const prev = Number(st[key] ?? 0);
    if (key === 'treasury') {
      st.treasury = round2(prev + delta);
      if (year >= TIMELINE.ERA3_YEAR && st.victoryAcc && typeof st.victoryAcc === 'object') {
        if (delta > 0) {
          st.victoryAcc.era3InflowSum = Number(st.victoryAcc.era3InflowSum || 0) + delta;
        } else if (delta < 0) {
          st.victoryAcc.era3SpentSum = Number(st.victoryAcc.era3SpentSum || 0) + (-delta);
        }
      }
    } else if (key === 'swissFund') {
      st.swissFund = Math.max(0, round2(prev + delta));
    } else if (key === 'tech') {
      st.tech = clamp(prev + delta, 0, techCap);
    } else if (CLAMPED_100_METRICS.has(key)) {
      st[key] = clamp(prev + delta, 0, 100);
    } else {
      st[key] = prev + delta;
    }
  }

  const techGrants = card.tech_grant || {};
  if (Object.keys(techGrants).length > 0) {
    for (const [tk, inc] of Object.entries(techGrants)) {
      const nextLvl = clamp(Math.floor(Number(st.techLevels[tk] ?? 0)) + Math.floor(Number(inc || 0)), 0, 5);
      st.techLevels[tk] = nextLvl;
    }
    recomputeTechTrackSum(st);
  }

  for (const flag of card.set_flags || []) {
    st.flags.add(flag);
  }

  if (card.grants_nuke) {
    st.hasNukes = true;
    st.nukeStatus = 'declared';
    st.flags.add('nuke_complete');
  }

  let wonderCompleted = null;
  let starArkClaimed = false;
  if (card.wonder_id) {
    st.wonders.add(card.wonder_id);
    st.flags.add(`${card.wonder_id}_complete`);
    wonderCompleted = card.wonder_id;
    if (
      card.wonder_id === 'star_ark'
      && opts.world
      && typeof opts.world === 'object'
      && opts.world.singularityStarArk == null
    ) {
      opts.world.singularityStarArk = st.iso3 || opts.iso3 || 'PLAYER';
      starArkClaimed = true;
    }
  }

  if (!st.ownedCards.includes(card.id)) {
    st.ownedCards.push(card.id);
  }

  let blocFounderNeedsChoice = false;
  let blocFounderAction = 'none';
  if ((card.set_flags || []).includes('found_bloc')) {
    const resolved = resolveBlocFounder(st, opts);
    blocFounderNeedsChoice = resolved.blocFounderNeedsChoice;
    blocFounderAction = resolved.blocFounderAction;
  }

  return {
    wonderCompleted,
    starArkClaimed,
    blocFounderNeedsChoice,
    blocFounderAction,
  };
}

/**
 * Create clean default draft-tracking fields for a new JS country state.
 * @returns {object}
 */
export function createEmptyDraftState() {
  return {
    ownedCards: [],
    picksByPillar: { tech: 0, secret: 0, domestic: 0, diplomacy: 0 },
    lastDraftYear: INITIAL_LAST_DRAFT_YEAR,
    lastDraftYearByPillar: {
      tech: INITIAL_LAST_DRAFT_YEAR,
      secret: INITIAL_LAST_DRAFT_YEAR,
      domestic: INITIAL_LAST_DRAFT_YEAR,
      diplomacy: INITIAL_LAST_DRAFT_YEAR,
    },
    discardCooldown: {},
    pityStreak: 0,
    pendingDraft: null,
    activeProject: null,
  };
}

/**
 * Return the per-pillar pick cap for a given year (ERA_PILLAR_CAPS = [3, 4, 6]).
 * Era 1: <2026 -> 3, Era 2: 2026..2059 -> 4, Era 3: >=2060 -> 6.
 * @param {number} year
 * @returns {number}
 */
export function getEraPillarCap(year) {
  const y = Number(year ?? TIMELINE.START_YEAR);
  const eraIdx = y < TIMELINE.ERA2_YEAR ? 0 : (y < TIMELINE.ERA3_YEAR ? 1 : 2);
  const rawCap = DRAFT.ERA_PILLAR_CAPS[eraIdx] ?? DRAFT.DRAFT_MAX_PICKS_PER_PILLAR;
  return Math.min(DRAFT.DRAFT_MAX_PICKS_PER_PILLAR, rawCap);
}

/**
 * Return the same-pillar minimum year gap (2 in Era 1/2, 18 in Era 3).
 * @param {number} year
 * @returns {number}
 */
export function getPillarCooldownGap(year) {
  const y = Number(year ?? TIMELINE.START_YEAR);
  return y >= TIMELINE.ERA3_YEAR ? DRAFT.DRAFT_ERA3_MIN_GAP : DRAFT.DRAFT_MIN_YEAR_GAP;
}

/**
 * Compute Unlock Mode B escalating draft cost matching sim/cards.py:161-175.
 * Discount is hard-capped at 0.45 and treasury cost has a $6.0 floor.
 * @param {string} pillar
 * @param {number} pillarPicks
 * @param {number} totalPicks
 * @param {number} [costDiscount=0]
 * @returns {{ treasury: number, pc: number, tier: number }}
 */
export function computeDraftCost(pillar, pillarPicks, totalPicks, costDiscount = 0) {
  if (!isValidPillar(pillar)) {
    throw new RangeError(`Invalid draft pillar: ${String(pillar)}`);
  }
  const base = DRAFT.DRAFT_BASE_TREASURY_COST[pillar];
  const pPicks = Math.max(0, Math.floor(Number(pillarPicks) || 0));
  const tPicks = Math.max(0, Math.floor(Number(totalPicks) || 0));
  const raw = base
    * Math.pow(DRAFT.DRAFT_PILLAR_GROWTH, pPicks)
    * (1 + DRAFT.DRAFT_GLOBAL_GROWTH * tPicks);
  const disc = clamp(costDiscount, 0, DRAFT_MAX_DISCOUNT);
  const treasury = round2(Math.max(DRAFT_MIN_TREASURY_COST, raw * (1 - disc)));
  const tier = Math.min(4, 1 + Math.floor(pPicks / 2));
  const pc = Number(DRAFT.DRAFT_PC_COST_BY_TIER[String(tier)]);
  return { treasury, pc, tier };
}

/**
 * Compute escalating reroll cost: 2 PC + $8 * (1 + 0.5 * rerollsUsed).
 * @param {number} [rerollsUsed=0]
 * @returns {{ treasury: number, pc: number }}
 */
export function computeRerollCost(rerollsUsed = 0) {
  const used = Math.max(0, Math.floor(Number(rerollsUsed) || 0));
  return {
    treasury: round2(DRAFT.DRAFT_REROLL_TREASURY_BASE * (1 + 0.5 * used)),
    pc: Number(DRAFT.DRAFT_REROLL_PC_COST),
  };
}

/**
 * Evaluate whether `pillar` can currently be drafted.
 * `opts.lockSecretDuringProject` defaults to `false` for human players (spec §6.1);
 * AI callers may pass `true` for sim/engine.py:541 parity.
 * @param {object} st
 * @param {string} pillar
 * @param {object|null} [cardMods]
 * @param {object} [opts]
 * @returns {{ ok: boolean, reason: string|null, cost: { treasury: number, pc: number, tier: number }|null, cap: number, picked: number, cdRemaining: number }}
 */
export function canDraftPillar(st, pillar, cardMods = null, opts = {}) {
  if (!isValidPillar(pillar)) {
    return { ok: false, reason: 'invalid_pillar', cost: null, cap: 0, picked: 0, cdRemaining: 0 };
  }
  if (!st || st.dead) {
    return { ok: false, reason: 'dead', cost: null, cap: 0, picked: 0, cdRemaining: 0 };
  }

  const year = Number(st.year ?? TIMELINE.START_YEAR);
  const maxCap = DRAFT.DRAFT_MAX_PICKS_PER_PILLAR;
  const cap = getEraPillarCap(year);
  const picked = Math.max(0, Math.floor(Number(st.picksByPillar?.[pillar] ?? 0)));
  const gap = getPillarCooldownGap(year);
  const rawLastPillar = st.lastDraftYearByPillar?.[pillar];
  const lastPillarYear = rawLastPillar === null || rawLastPillar === undefined
    ? -Infinity
    : Number(rawLastPillar);
  const cdRemaining = Number.isFinite(lastPillarYear)
    ? Math.max(0, gap - (year - lastPillarYear))
    : 0;
  const cost = resolveDraftCost(st, pillar, cardMods, opts);

  const rawLastDraft = st.lastDraftYear;
  const lastDraftYear = rawLastDraft === null || rawLastDraft === undefined
    ? -Infinity
    : Number(rawLastDraft);
  if (Number.isFinite(lastDraftYear) && lastDraftYear >= year) {
    return { ok: false, reason: 'already_drafted_this_year', cost, cap, picked, cdRemaining };
  }
  if (picked >= maxCap) {
    return { ok: false, reason: 'pillar_max_cap', cost, cap, picked, cdRemaining };
  }
  if (picked >= cap) {
    return { ok: false, reason: 'era_pillar_cap', cost, cap, picked, cdRemaining };
  }
  if (cdRemaining > 0) {
    return { ok: false, reason: 'pillar_cooldown', cost, cap, picked, cdRemaining };
  }
  if (opts.lockSecretDuringProject && pillar === 'secret' && st.activeProject) {
    return { ok: false, reason: 'secret_project_active', cost, cap, picked, cdRemaining };
  }

  const reserveCash = Math.max(0, Number(opts.reserveCash || 0));
  if (Number(st.treasury ?? 0) < cost.treasury + reserveCash) {
    return { ok: false, reason: 'insufficient_treasury', cost, cap, picked, cdRemaining };
  }
  if (Number(st.pc ?? 0) < cost.pc) {
    return { ok: false, reason: 'insufficient_pc', cost, cap, picked, cdRemaining };
  }

  if (opts.checkPool === true || opts.geoCtx !== undefined) {
    const geoCtx = opts.geoCtx || {};
    const hasAny = CARDS_BY_PILLAR[pillar].some((card) => isCardEligible(card, st, geoCtx));
    if (!hasAny) {
      return { ok: false, reason: 'no_eligible_cards', cost, cap, picked, cdRemaining };
    }
  }

  return { ok: true, reason: null, cost, cap, picked, cdRemaining: 0 };
}

/**
 * Return all pillars currently eligible to be drafted in canonical order.
 * @param {object} st
 * @param {object|null} [cardMods]
 * @param {object} [opts]
 * @returns {string[]}
 */
export function getDraftablePillars(st, cardMods = null, opts = {}) {
  return PILLARS.filter((pillar) => canDraftPillar(st, pillar, cardMods, opts).ok);
}

/**
 * Check whether a card may enter the draft pool for `st`.
 * Review Focus #1: counts `st.activeProject ? 1 : 0` inside `WONDER_MAX_QUOTA` (2),
 * and rejects `card.project_years > 0` during an active project without blocking
 * ordinary non-wonder `secret` cards.
 * @param {object|string} card
 * @param {object} st
 * @param {object} [geoCtx]
 * @returns {boolean}
 */
export function isCardEligible(card, st, geoCtx = {}) {
  const c = typeof card === 'string' ? CARDS_BY_ID[card] : card;
  if (!c || !st) return false;

  const owned = buildOwnedSet(st, true);
  if (owned.has(c.id)) return false;

  const year = Number(st.year ?? TIMELINE.START_YEAR);
  if (year < Number(c.min_year ?? 0)) return false;

  if (Array.isArray(c.excludes) && c.excludes.length > 0) {
    for (const ex of c.excludes) {
      if (owned.has(ex)) return false;
    }
  }

  if (c.grants_nuke && st.hasNukes) return false;

  const hasActiveProject = Boolean(st.activeProject);
  if (c.wonder_id !== null && c.wonder_id !== undefined) {
    if (hasInCollection(st.wonders, c.wonder_id)) return false;
    if (st.activeProject?.wonderId && st.activeProject.wonderId === c.wonder_id) return false;
    const wondersUsed = getCollectionSize(st.wonders) + (hasActiveProject ? 1 : 0);
    if (wondersUsed >= UPKEEP.WONDER_MAX_QUOTA) return false;
  }

  if (Number(c.project_years || 0) > 0 && hasActiveProject) return false;

  const geo = geoCtx && typeof geoCtx === 'object' ? geoCtx : {};
  const tags = toStringSet(st.resourceTag);
  const hasCoastalAccess = geo.hasCoastalAccess !== undefined
    ? Boolean(geo.hasCoastalAccess)
    : (geo.isCoastal !== undefined ? Boolean(geo.isCoastal) : !tags.has('landlocked'));
  const isIsland = geo.isIsland !== undefined
    ? Boolean(geo.isIsland)
    : tags.has('island');

  if (c.requires_coastal && !hasCoastalAccess) return false;
  if (c.requires_continental && isIsland) return false;

  const reqLanes = c.requires_lanes || {};
  const reqLaneKeys = Object.keys(reqLanes);
  if (reqLaneKeys.length > 0) {
    const laneCounts = geo.laneCounts || countOwnedLanes(st.ownedCards);
    for (const lane of reqLaneKeys) {
      if (Number(laneCounts[lane] || 0) < Number(reqLanes[lane])) return false;
    }
  }

  const minMetrics = c.min_metrics || {};
  for (const [rawKey, minVal] of Object.entries(minMetrics)) {
    const key = mapMetricKey(rawKey);
    const val = Number(st[key] ?? st.metrics?.[rawKey] ?? 0);
    if (val < Number(minVal)) return false;
  }

  return true;
}

/**
 * Weighted draft probability formula matching sim/cards.py:215-260 verbatim.
 * @param {object|string} card
 * @param {object} st
 * @param {object|null} cardMods
 * @param {number} [year]
 * @param {object|number} [discardCd]
 * @param {number} [pityStreak]
 * @returns {number}
 */
export function computeCardWeight(card, st, cardMods, year, discardCd, pityStreak) {
  const c = typeof card === 'string' ? CARDS_BY_ID[card] : card;
  if (!c) return 0;

  const y = Number(year ?? st?.year ?? TIMELINE.START_YEAR);
  const meta = normalizeCardMods(cardMods, st?.ownedCards);
  const laneCounts = meta.laneCounts || {};
  const axisCounts = meta.axisPickCounts || {};

  const cdSource = discardCd !== undefined ? discardCd : st?.discardCooldown;
  const discardRemaining = typeof cdSource === 'number'
    ? Math.max(0, Math.floor(cdSource))
    : Math.max(0, Math.floor(Number(cdSource?.[c.id] ?? 0)));

  const streak = Math.max(0, Math.floor(Number(pityStreak !== undefined ? pityStreak : (st?.pityStreak ?? 0))));

  let w = Number(DRAFT.RARITY_BASE_WEIGHTS[c.rarity] ?? 0);
  if (discardRemaining > 0) {
    w *= DRAFT.DISCARD_WEIGHT_MULT;
  }

  if (streak >= DRAFT.DRAFT_PITY_STREAK && (c.rarity === 'rare' || c.rarity === 'legendary')) {
    w *= DRAFT.DRAFT_PITY_MULT;
  }

  if (y >= TIMELINE.ERA2_YEAR && c.tier >= 2) {
    w *= DRAFT.ERA2_TIER2_WEIGHT_MULT;
  }
  if (y >= ERA3_WEIGHT_YEAR && c.tier >= 3) {
    w *= DRAFT.ERA3_TIER3_WEIGHT_MULT;
  }
  if (c.rarity === 'legendary') {
    if (y >= ERA3_WEIGHT_YEAR) {
      w *= DRAFT.ERA3_LEGENDARY_WEIGHT_MULT;
    } else if (y >= TIMELINE.ERA2_YEAR) {
      w *= DRAFT.ERA2_LEGENDARY_WEIGHT_MULT;
    }
  }

  const geoTags = toStringSet(st?.resourceTag);
  let geoHits = 0;
  for (const tag of c.favored_geo || []) {
    if (geoTags.has(tag)) geoHits += 1;
  }
  if (geoHits > 0) {
    w *= 1 + 0.32 * geoHits;
  }

  const activePolicies = new Set();
  if (st?.policies && typeof st.policies === 'object') {
    if (st.policies.budgetFocus) activePolicies.add(st.policies.budgetFocus);
    if (st.policies.diploStance) activePolicies.add(st.policies.diploStance);
    if (st.policies.regimeTrack) activePolicies.add(st.policies.regimeTrack);
  }
  let polHits = 0;
  for (const pol of c.favored_policies || []) {
    if (activePolicies.has(pol)) polHits += 1;
  }
  if (polHits > 0) {
    w *= 1 + 0.42 * polHits;
  }

  const lc = Number(laneCounts[c.lane] || 0);
  if (lc > 0) {
    w *= 1 + Math.min(0.75, 0.28 * lc);
  }
  const ac = Number(axisCounts[c.axis] || 0);
  if (ac > 0) {
    w *= 1 + Math.min(0.45, 0.12 * ac);
  }

  return w;
}

/**
 * Draw up to 3 distinct eligible card IDs from `pillar` using weighted sampling
 * without replacement and `SAME_LANE_SLOT_MULT = 0.42` lane-diversity damping.
 * When `excludeIds` leaves >= 3 eligible cards, excluded IDs are strictly omitted;
 * when 1-2 fresh cards remain, all fresh cards are picked first and remaining slots
 * are topped up from the excluded eligible set.
 * @param {object} st
 * @param {string} pillar
 * @param {object} [geoCtx]
 * @param {object} [rng]
 * @param {Iterable<string>|null} [excludeIds]
 * @returns {string[]}
 */
export function drawThreeOptions(st, pillar, geoCtx = {}, rng = null, excludeIds = null) {
  if (!isValidPillar(pillar)) {
    throw new RangeError(`Invalid draft pillar: ${String(pillar)}`);
  }
  const year = Number(st?.year ?? TIMELINE.START_YEAR);
  const cardMods = deriveCardMods(st?.ownedCards || []);
  const enrichedGeo = { ...(geoCtx || {}), laneCounts: cardMods.laneCounts };
  const allEligible = CARDS_BY_PILLAR[pillar].filter((c) => isCardEligible(c, st, enrichedGeo));

  if (allEligible.length <= DEFAULT_DRAW_COUNT) {
    return allEligible.map((c) => c.id);
  }

  const excluded = excludeIds ? new Set(excludeIds) : null;
  if (excluded && excluded.size > 0) {
    const fresh = allEligible.filter((c) => !excluded.has(c.id));
    if (fresh.length >= DEFAULT_DRAW_COUNT) {
      return drawWeightedFromPool(fresh, DEFAULT_DRAW_COUNT, st, cardMods, year, rng).chosen;
    }
    if (fresh.length > 0) {
      const firstPass = drawWeightedFromPool(fresh, fresh.length, st, cardMods, year, rng);
      const fallback = allEligible.filter((c) => excluded.has(c.id));
      const needed = DEFAULT_DRAW_COUNT - firstPass.chosen.length;
      const topUp = drawWeightedFromPool(fallback, needed, st, cardMods, year, rng, firstPass.chosenLanes);
      return [...firstPass.chosen, ...topUp.chosen];
    }
  }

  return drawWeightedFromPool(allEligible, DEFAULT_DRAW_COUNT, st, cardMods, year, rng).chosen;
}

/**
 * Return the locked 3-card offer for `(st.year, pillar)`, drawing once and persisting
 * inside `st.pendingDraft = { year, pillar, optionIds, rerollsUsed, byPillar }`.
 * Keeping `byPillar` inside `st.pendingDraft` blocks free rerolls from both closing/reopening
 * and switching pillar tabs within the same year, while staying 100% JSON-serializable.
 * @param {object} st
 * @param {string} pillar
 * @param {object} [geoCtx]
 * @param {object} [rng]
 * @returns {{ year: number, pillar: string, optionIds: string[], rerollsUsed: number }}
 */
function isLockedOptionHardValid(id, st, owned) {
  const card = CARDS_BY_ID[id];
  if (!card || owned.has(id)) return false;
  for (const ex of card.excludes || []) {
    if (owned.has(ex)) return false;
  }
  if (card.grants_nuke && st?.hasNukes) return false;
  if (card.project_years > 0 && st?.activeProject) return false;
  if (card.wonder_id !== null && card.wonder_id !== undefined) {
    if (hasInCollection(st?.wonders, card.wonder_id)) return false;
    if (st?.activeProject?.wonderId === card.wonder_id) return false;
    const wondersUsed = getCollectionSize(st?.wonders) + (st?.activeProject ? 1 : 0);
    if (wondersUsed >= UPKEEP.WONDER_MAX_QUOTA) return false;
  }
  return true;
}

export function openOrGetPendingDraft(st, pillar, geoCtx = {}, rng = null) {
  if (!isValidPillar(pillar)) {
    throw new RangeError(`Invalid draft pillar: ${String(pillar)}`);
  }
  const year = Number(st?.year ?? TIMELINE.START_YEAR);
  const byPillar = hydrateYearPendingMap(st, year);
  const owned = buildOwnedSet(st, true);
  const existing = byPillar[pillar];

  const isLockedValid = Boolean(
    existing
    && existing.optionIds.length > 0
    && existing.optionIds.every((id) => isLockedOptionHardValid(id, st, owned)),
  );

  if (!isLockedValid) {
    byPillar[pillar] = {
      optionIds: drawThreeOptions(st, pillar, geoCtx, rng),
      rerollsUsed: existing ? existing.rerollsUsed : 0,
    };
  }

  return writePendingDraft(st, year, pillar, byPillar);
}

/**
 * Pay escalating reroll cost (`2 PC + $8 * (1 + 0.5 * rerollsUsed)`) to replace
 * the locked offer for `(st.year, pillar)`, excluding the previous `optionIds`
 * whenever enough eligible cards remain.
 * @param {object} st
 * @param {string} pillar
 * @param {object} [geoCtx]
 * @param {object} [rng]
 * @returns {{ ok: boolean, reason: string|null, pending: { year: number, pillar: string, optionIds: string[], rerollsUsed: number }|null, spent: { treasury: number, pc: number } }}
 */
export function rerollPendingDraft(st, pillar, geoCtx = {}, rng = null) {
  const zeroSpent = { treasury: 0, pc: 0 };
  if (!isValidPillar(pillar)) {
    return { ok: false, reason: 'invalid_pillar', pending: null, spent: zeroSpent };
  }
  if (!st || st.dead) {
    return { ok: false, reason: 'dead', pending: null, spent: zeroSpent };
  }

  const year = Number(st.year ?? TIMELINE.START_YEAR);
  const rawLastDraft = st.lastDraftYear;
  if (rawLastDraft !== null && rawLastDraft !== undefined && Number(rawLastDraft) >= year) {
    return { ok: false, reason: 'already_drafted_this_year', pending: null, spent: zeroSpent };
  }

  const byPillar = hydrateYearPendingMap(st, year);
  const entry = byPillar[pillar];
  if (!entry || entry.optionIds.length === 0) {
    return { ok: false, reason: 'no_pending_draft', pending: null, spent: zeroSpent };
  }

  const snapshot = {
    year,
    pillar,
    optionIds: [...entry.optionIds],
    rerollsUsed: entry.rerollsUsed,
  };
  const cost = computeRerollCost(entry.rerollsUsed);
  if (Number(st.treasury ?? 0) < cost.treasury) {
    return { ok: false, reason: 'insufficient_treasury', pending: snapshot, spent: zeroSpent };
  }
  if (Number(st.pc ?? 0) < cost.pc) {
    return { ok: false, reason: 'insufficient_pc', pending: snapshot, spent: zeroSpent };
  }

  const newOptionIds = drawThreeOptions(st, pillar, geoCtx, rng, entry.optionIds);
  if (newOptionIds.length === 0) {
    return { ok: false, reason: 'no_eligible_cards', pending: snapshot, spent: zeroSpent };
  }

  st.treasury = round2(Number(st.treasury) - cost.treasury);
  st.pc = Number(st.pc) - cost.pc;
  if (st.victoryAcc && typeof st.victoryAcc === 'object') {
    st.victoryAcc.fiscalSpentSum = Number(st.victoryAcc.fiscalSpentSum || 0) + cost.treasury;
    if (year >= TIMELINE.ERA3_YEAR) {
      st.victoryAcc.era3SpentSum = Number(st.victoryAcc.era3SpentSum || 0) + cost.treasury;
    }
  }

  byPillar[pillar] = {
    optionIds: newOptionIds,
    rerollsUsed: entry.rerollsUsed + 1,
  };
  const pending = writePendingDraft(st, year, pillar, byPillar);
  return {
    ok: true,
    reason: null,
    pending,
    spent: { treasury: cost.treasury, pc: cost.pc },
  };
}

/**
 * Draft and activate a card (or start its timed `activeProject` when `project_years > 0`).
 * @param {object} st
 * @param {string|object} cardId
 * @param {object} [opts]
 * @returns {{ ok: boolean, reason: string|null, card: object|null, wonderCompleted: string|null, projectStarted: object|null, starArkClaimed: boolean, blocFounderNeedsChoice: boolean, blocFounderAction: string, spent: { treasury: number, pc: number } }}
 */
export function activateCard(st, cardId, opts = {}) {
  const fail = (reason, card = null) => ({
    ok: false,
    reason,
    card,
    wonderCompleted: null,
    projectStarted: null,
    starArkClaimed: false,
    blocFounderNeedsChoice: false,
    blocFounderAction: 'none',
    spent: { treasury: 0, pc: 0 },
  });

  if (!st || st.dead) return fail('dead');

  const card = typeof cardId === 'string'
    ? CARDS_BY_ID[cardId]
    : (cardId && typeof cardId.id === 'string' ? CARDS_BY_ID[cardId.id] : null);
  if (!card) return fail('unknown_card');

  ensureDraftCollections(st);
  const year = Number(opts.year ?? st.year ?? TIMELINE.START_YEAR);
  const owned = buildOwnedSet(st, true);

  if (owned.has(card.id)) return fail('already_owned', card);
  for (const ex of card.excludes || []) {
    if (owned.has(ex)) return fail('excluded_by_owned', card);
  }
  if (card.grants_nuke && st.hasNukes) return fail('already_has_nukes', card);
  if (card.wonder_id !== null && card.wonder_id !== undefined) {
    const wondersUsed = st.wonders.size + (st.activeProject ? 1 : 0);
    if (
      st.wonders.has(card.wonder_id)
      || st.activeProject?.wonderId === card.wonder_id
      || wondersUsed >= UPKEEP.WONDER_MAX_QUOTA
    ) {
      return fail('wonder_quota_reached', card);
    }
  }
  if (card.project_years > 0 && !opts.completeImmediately && st.activeProject) {
    return fail('project_already_active', card);
  }
  if (opts.enforceEligibility === true && !isCardEligible(card, st, opts.geoCtx || {})) {
    return fail('card_not_eligible', card);
  }

  let spent = { treasury: 0, pc: 0 };
  if (!opts.free) {
    const checkState = opts.year !== undefined ? { ...st, year } : st;
    const check = canDraftPillar(checkState, card.pillar, opts.cardMods ?? null, opts);
    if (!check.ok) return fail(check.reason, card);
    st.treasury = round2(Number(st.treasury) - check.cost.treasury);
    st.pc = Number(st.pc) - check.cost.pc;
    spent = { treasury: check.cost.treasury, pc: check.cost.pc };
    if (st.victoryAcc && typeof st.victoryAcc === 'object') {
      st.victoryAcc.fiscalSpentSum = Number(st.victoryAcc.fiscalSpentSum || 0) + check.cost.treasury;
      if (year >= TIMELINE.ERA3_YEAR) {
        st.victoryAcc.era3SpentSum = Number(st.victoryAcc.era3SpentSum || 0) + check.cost.treasury;
      }
    }
  }

  const byPillar = hydrateYearPendingMap(st, year);
  const pendingEntry = byPillar[card.pillar];
  let offeredIds;
  if (Array.isArray(opts.optionIds)) {
    offeredIds = opts.optionIds;
  } else if (pendingEntry && pendingEntry.optionIds.includes(card.id)) {
    offeredIds = pendingEntry.optionIds;
  } else if (Array.isArray(opts.rejectedIds)) {
    offeredIds = [card.id, ...opts.rejectedIds];
  } else {
    offeredIds = [card.id];
  }

  const rejectedIds = Array.isArray(opts.rejectedIds)
    ? opts.rejectedIds.filter((id) => id !== card.id)
    : offeredIds.filter((id) => id !== card.id);

  if (!opts.skipDraftMeta) {
    tickDiscardCooldown(st.discardCooldown, rejectedIds);
    const hasRarePlus = offeredIds.some((id) => {
      const oc = CARDS_BY_ID[id];
      return Boolean(oc && (oc.rarity === 'rare' || oc.rarity === 'legendary'));
    });
    st.pityStreak = hasRarePlus ? 0 : (Math.floor(Number(st.pityStreak || 0)) + 1);
    st.picksByPillar[card.pillar] = Math.floor(Number(st.picksByPillar[card.pillar] || 0)) + 1;
    st.lastDraftYearByPillar[card.pillar] = year;
    st.lastDraftYear = year;
    st.pendingDraft = null;
  }

  if (card.secret_ledger) {
    const kind = card.grants_nuke ? 'nuke' : 'card';
    st.secretLedger.push({
      year,
      amount: 0,
      cardId: card.id,
      kind,
      type: kind,
      ...(card.grants_nuke ? { project: 'nuke' } : {}),
      reasonKey: `card.${card.id}`,
    });
  }

  if (card.project_years > 0 && !opts.completeImmediately) {
    const project = {
      cardId: card.id,
      wonderId: card.wonder_id ?? null,
      yearsLeft: card.project_years,
      totalYears: card.project_years,
      progress: 0,
    };
    st.activeProject = project;
    return {
      ok: true,
      reason: null,
      card,
      wonderCompleted: null,
      projectStarted: { ...project },
      starArkClaimed: false,
      blocFounderNeedsChoice: false,
      blocFounderAction: 'none',
      spent,
    };
  }

  const effect = applyCardEffects(st, card, year, opts);
  return {
    ok: true,
    reason: null,
    card,
    wonderCompleted: effect.wonderCompleted,
    projectStarted: null,
    starArkClaimed: effect.starArkClaimed,
    blocFounderNeedsChoice: effect.blocFounderNeedsChoice,
    blocFounderAction: effect.blocFounderAction,
    spent,
  };
}

/**
 * Advance `st.activeProject` by one year (accelerated by `mods.project_speed`),
 * applying card effects and unique `star_ark` singularity claim upon completion.
 * Matches sim/engine.py:1267-1277.
 * @param {object} st
 * @param {object|null} [cardMods]
 * @param {object|null} [world]
 * @returns {{ completed: boolean, wonderId: string|null, cardId: string, starArkClaimed: boolean, yearsLeft?: number, progress?: number }|null}
 */
export function stepActiveProject(st, cardMods = null, world = null) {
  if (!st || !st.activeProject) return null;

  const proj = st.activeProject;
  const card = CARDS_BY_ID[proj.cardId];
  if (!card) {
    st.activeProject = null;
    return null;
  }

  const totalYears = Math.max(1, Number(proj.totalYears ?? card.project_years ?? 1));
  const mods = extractModsMap(cardMods, st.ownedCards);
  const speed = Math.max(0.1, 1 + Number(mods.project_speed || 0));
  const rate = (100 / totalYears) * speed;

  const currentProgress = typeof proj.progress === 'number' && Number.isFinite(proj.progress)
    ? proj.progress
    : ((totalYears - clamp(proj.yearsLeft ?? totalYears, 0, totalYears)) / totalYears) * 100;

  const nextProgress = Math.min(100, currentProgress + rate);
  proj.progress = nextProgress;

  if (nextProgress >= 100 - PROGRESS_EPS) {
    st.activeProject = null;
    const year = Number(st.year ?? TIMELINE.START_YEAR);
    const effect = applyCardEffects(st, card, year, { world });
    return {
      completed: true,
      wonderId: effect.wonderCompleted,
      cardId: card.id,
      starArkClaimed: effect.starArkClaimed,
    };
  }

  const remaining = Math.max(0, 100 - nextProgress);
  proj.yearsLeft = Math.max(1, Math.ceil(remaining / rate - PROGRESS_EPS));
  return {
    completed: false,
    wonderId: proj.wonderId ?? card.wonder_id ?? null,
    cardId: card.id,
    starArkClaimed: false,
    yearsLeft: proj.yearsLeft,
    progress: proj.progress,
  };
}

/**
 * Pure aggregation of card annual deltas (`swiss` -> `swissFund`), rule multipliers,
 * rarity upkeep, lane/axis/pillar pick counts, and all 22 lane set synergies
 * (`>=2` `per_stack_from_2`, `>=3` `tier3_bonus`). Matches sim/cards.py:329-392.
 * @param {Iterable<string>} ownedIds
 * @returns {{ annual: object, mods: object, laneCounts: object, activeLanes: string[], tier3Lanes: string[], totalStacks: number, upkeep: number, axisPickCounts: object, pillarPickCounts: object, synAxisBonus: object, synergyScoreBonus: number, rarityCounts: object }}
 */
export function deriveCardMods(ownedIds = []) {
  const annual = {};
  const mods = {};
  const laneCounts = {};
  const axisPickCounts = {};
  for (const ax of VICTORY_AXES) axisPickCounts[ax] = 0;
  const pillarPickCounts = {};
  for (const p of PILLARS) pillarPickCounts[p] = 0;
  const rarityCounts = { common: 0, uncommon: 0, rare: 0, legendary: 0 };

  let upkeep = 0;
  const seen = new Set();

  if (ownedIds && KNOWN_CARD_COUNT > 0) {
    for (const cid of ownedIds) {
      if (seen.has(cid)) continue;
      const card = CARDS_BY_ID[cid];
      if (!card) continue;
      seen.add(cid);

      upkeep += Number(UPKEEP.RARITY_UPKEEP[card.rarity] || 0);
      rarityCounts[card.rarity] = (rarityCounts[card.rarity] || 0) + 1;
      laneCounts[card.lane] = (laneCounts[card.lane] || 0) + 1;
      axisPickCounts[card.axis] = (axisPickCounts[card.axis] || 0) + 1;
      pillarPickCounts[card.pillar] = (pillarPickCounts[card.pillar] || 0) + 1;

      for (const [rawKey, val] of Object.entries(card.annual || {})) {
        const key = mapMetricKey(rawKey);
        annual[key] = (annual[key] || 0) + Number(val);
      }
      for (const [k, val] of Object.entries(card.mods || {})) {
        mods[k] = (mods[k] || 0) + Number(val);
      }
    }
  }

  const activeLanes = [];
  const tier3Lanes = [];
  let totalStacks = 0;
  let synergyScoreBonus = 0;
  const synAxisBonus = {};

  for (const lane of LANE_IDS) {
    const cnt = laneCounts[lane] || 0;
    if (cnt < 2) continue;
    const spec = LANE_SYNERGIES[lane];
    if (!spec || !laneHasActiveSynergy(lane)) continue;

    activeLanes.push(lane);
    const stacks = cnt - 1;
    totalStacks += stacks;

    const p2 = spec.per_stack_from_2 || {};
    for (const [rawKey, val] of Object.entries(p2.annual || {})) {
      const key = mapMetricKey(rawKey);
      annual[key] = (annual[key] || 0) + Number(val) * stacks;
    }
    for (const [k, val] of Object.entries(p2.mods || {})) {
      mods[k] = (mods[k] || 0) + Number(val) * stacks;
    }

    if (cnt >= 3) {
      tier3Lanes.push(lane);
      const t3 = spec.tier3_bonus || {};
      for (const [rawKey, val] of Object.entries(t3.annual || {})) {
        const key = mapMetricKey(rawKey);
        annual[key] = (annual[key] || 0) + Number(val);
      }
      for (const [k, val] of Object.entries(t3.mods || {})) {
        mods[k] = (mods[k] || 0) + Number(val);
      }
    }

    const sb = Number(spec.score_bonus || 0) * stacks
      + (cnt >= 3 ? Number(spec.tier3_score_bonus || 0) : 0);
    if (sb > 0) {
      synergyScoreBonus += sb;
      const axisHint = String(spec.axis_hint || '');
      if (VALID_SYN_AXES.has(axisHint)) {
        synAxisBonus[axisHint] = (synAxisBonus[axisHint] || 0) + sb;
      }
    }
  }

  // Reference KNOWN_SINK_WONDERS defensively so all catalog domains stay bound.
  void KNOWN_SINK_WONDERS;

  return {
    annual,
    mods,
    laneCounts,
    activeLanes,
    tier3Lanes,
    totalStacks,
    upkeep,
    axisPickCounts,
    pillarPickCounts,
    synAxisBonus,
    synergyScoreBonus,
    rarityCounts,
  };
}

/**
 * Decrement existing discard cooldown timers (deleting expired entries)
 * and assign `DRAFT_DISCARD_COOLDOWN` (3) to newly rejected card IDs.
 * Matches sim/cards.py:395-404 verbatim.
 * @param {Record<string, number>} discardCd
 * @param {Iterable<string>} [rejectedIds]
 */
export function tickDiscardCooldown(discardCd, rejectedIds = []) {
  if (!discardCd || typeof discardCd !== 'object') return;
  for (const key of Object.keys(discardCd)) {
    const nextVal = Number(discardCd[key]) - 1;
    if (!Number.isFinite(nextVal) || nextVal <= 0) {
      delete discardCd[key];
    } else {
      discardCd[key] = nextVal;
    }
  }
  if (!rejectedIds) return;
  for (const rid of rejectedIds) {
    if (typeof rid === 'string' && rid.length > 0) {
      discardCd[rid] = DRAFT.DRAFT_DISCARD_COOLDOWN;
    }
  }
}
