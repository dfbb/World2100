/**
 * Automated executive agent for 8x autoplay, peer nations, and headless Monte Carlo runs.
 * Upgraded for sim-v3.9: 4-pillar 112-card drafting, timed wonder projects, 3-slot policy
 * maintenance, strategic geopolitical/fiscal actions (with AI soft-risk guards), and covert relief.
 * Supports strategies: 'random' | 'tech' | 'military' | 'tax_haven' | 'balanced' | 'expansion' | 'targeted'
 * (plus sim-v3.9 axis aliases 'science' | 'domination' | 'economic' | 'diplomatic' | 'utopia' | 'bloc').
 * Strictly logic-only: zero display prose or hardcoded Chinese strings.
 */

import { makeRng } from '../rng.js';
import { CARDS_BY_ID, PILLARS } from '../data/cards_112.js';
import { POLICY_SLOTS, SMALL_NATION_POP_THRESHOLD } from '../data/factions.js';
import {
  applyEffects,
  switchPolicy,
  spendSwissFund,
  hasSeaLevelSurvival,
} from './sim.js';
import {
  canDraftPillar,
  drawThreeOptions,
  activateCard,
  deriveCardMods,
} from './card_draft.js';
import {
  getWorldGeo,
  hasCoastalAccess,
  getMilitaryReachable,
  isSameBlocOrVassal,
  wouldCreateCycle,
  computeFreeVassalSlots,
  canExecuteStrategicAction,
  executeStrategicAction,
  foundNewBloc,
} from './geopolitics.js';
import { createWorldNewsHandler } from './world_sim.js';
import { getAvailableOptions } from './event_runner.js';

const STRATEGY_WEIGHTS = {
  tech: {
    tech: 3.0,
    economy: 1.5,
    prestige: 1.0,
    ecology: 0.9,
    happiness: 0.8,
    stability: 1.1,
    liberty: 0.7,
    military: 0.2,
    treasury: 0.5,
    cumulativeDebt: -0.9,
  },
  military: {
    military: 3.0,
    stability: 1.5,
    prestige: 1.1,
    economy: 1.0,
    tech: 0.9,
    happiness: 0.6,
    liberty: 0.2,
    ecology: 0.2,
    treasury: 0.7,
    cumulativeDebt: -0.9,
  },
  tax_haven: {
    treasury: 2.2,
    economy: 2.4,
    happiness: 1.1,
    liberty: 1.0,
    stability: 1.2,
    swissFund: 1.1,
    tech: 0.9,
    prestige: 0.7,
    ecology: 0.4,
    military: 0.2,
    cumulativeDebt: -1.4,
  },
  balanced: {
    economy: 1.7,
    happiness: 1.7,
    stability: 1.7,
    tech: 1.5,
    ecology: 1.2,
    prestige: 1.1,
    liberty: 1.0,
    military: 0.7,
    treasury: 0.9,
    cumulativeDebt: -1.1,
  },
  expansion: {
    military: 2.8,
    economy: 1.5,
    prestige: 1.2,
    tech: 1.2,
    stability: 1.3,
    happiness: 0.5,
    liberty: 0.2,
    ecology: 0.2,
    treasury: 0.6,
    cumulativeDebt: -0.9,
  },
  targeted: {
    tech: 2.4,
    economy: 2.0,
    happiness: 1.6,
    stability: 1.4,
    prestige: 1.3,
    ecology: 1.0,
    liberty: 0.9,
    military: 0.9,
    treasury: 0.8,
    cumulativeDebt: -1.0,
  },
  diplomatic: {
    prestige: 2.8,
    stability: 1.6,
    happiness: 1.4,
    economy: 1.3,
    liberty: 1.3,
    tech: 1.1,
    ecology: 1.0,
    military: 0.4,
    treasury: 0.9,
    cumulativeDebt: -1.0,
  },
  utopia: {
    happiness: 2.8,
    ecology: 2.6,
    liberty: 1.8,
    stability: 1.5,
    economy: 1.2,
    tech: 1.1,
    prestige: 1.0,
    military: 0.1,
    treasury: 0.7,
    cumulativeDebt: -1.0,
  },
};

const STRATEGY_TO_AXIS = {
  tech: 'science',
  science: 'science',
  military: 'domination',
  expansion: 'domination',
  domination: 'domination',
  tax_haven: 'economic',
  economic: 'economic',
  diplomatic: 'diplomatic',
  bloc: 'bloc',
  utopia: 'utopia',
  balanced: 'economic',
  targeted: 'science',
};

const PILLAR_ORDER_BY_STRATEGY = {
  tech: ['tech', 'secret', 'domestic', 'diplomacy'],
  science: ['tech', 'secret', 'domestic', 'diplomacy'],
  military: ['secret', 'diplomacy', 'tech', 'domestic'],
  expansion: ['secret', 'diplomacy', 'tech', 'domestic'],
  domination: ['secret', 'diplomacy', 'tech', 'domestic'],
  tax_haven: ['domestic', 'diplomacy', 'tech', 'secret'],
  economic: ['domestic', 'diplomacy', 'tech', 'secret'],
  diplomatic: ['diplomacy', 'domestic', 'tech', 'secret'],
  bloc: ['diplomacy', 'domestic', 'secret', 'tech'],
  utopia: ['domestic', 'tech', 'diplomacy', 'secret'],
  balanced: ['tech', 'domestic', 'diplomacy', 'secret'],
  targeted: ['tech', 'domestic', 'secret', 'diplomacy'],
};

const RARITY_SCORE = {
  common: 2,
  uncommon: 5,
  rare: 9,
  legendary: 15,
};

const SEA_LEVEL_CARD_IDS = new Set([
  's_deep_sea_dome',
  's_zero_carbon_dome',
  's_space_elevator',
  's_star_ark',
  'd_eden_charter',
]);

function normalizeStrategyKey(strategy) {
  if (strategy === 'science') return 'tech';
  if (strategy === 'domination') return 'expansion';
  if (strategy === 'economic') return 'tax_haven';
  if (strategy === 'bloc') return 'diplomatic';
  return strategy || 'balanced';
}

function resolveRng(st, rng) {
  if (rng && typeof rng.pick === 'function' && typeof rng.float === 'function') {
    return rng;
  }
  const year = Number(st?.year ?? 2000);
  const seed = ((Number(st?.rngSeed ?? 1)) ^ Math.imul(year + 31, 2654435761)) >>> 0;
  return makeRng(seed);
}

function hasFlag(st, key) {
  const f = st?.flags;
  if (!f) return false;
  if (f instanceof Set) return f.has(key);
  if (Array.isArray(f)) return f.includes(key);
  return Boolean(f[key]);
}

function buildGeoCtxForState(st, world) {
  const geo = getWorldGeo();
  const idx = st?.iso3 && geo.idxByIso3[st.iso3] !== undefined ? geo.idxByIso3[st.iso3] : -1;
  const meta = idx >= 0 ? geo.countries[idx] : null;
  const gs = world?.geoState || null;
  const isCoastal = gs && idx >= 0
    ? hasCoastalAccess(gs, idx)
    : Boolean(meta ? meta.isCoastal : !(st?.resourceTag || []).includes('landlocked'));
  const isIsland = Boolean(meta ? meta.isIsland : (st?.resourceTag || []).includes('island'));
  const gn = gs && idx >= 0 ? gs.nations?.[idx] : null;
  return {
    isCoastal,
    hasCoastalAccess: isCoastal,
    isIsland,
    isLandlocked: !isCoastal,
    blocId: gn?.blocId ?? st?.blocId ?? null,
  };
}

function scoreOption(st, world, opt, strategy, rng) {
  const normStrat = normalizeStrategyKey(strategy);
  const weights = STRATEGY_WEIGHTS[normStrat] || STRATEGY_WEIGHTS.balanced;
  const effects = opt.effects || {};
  let score = 0;

  for (const [k, w] of Object.entries(weights)) {
    if (Number.isFinite(effects[k])) {
      score += effects[k] * w;
    }
  }
  if (Number.isFinite(effects.gdpMul)) score += effects.gdpMul * 120;
  if (Number.isFinite(effects.le)) score += effects.le * 1.4;

  if (Array.isArray(opt.inertia)) {
    for (const item of opt.inertia) {
      if (!item?.deltas) continue;
      for (const [k, delta] of Object.entries(item.deltas)) {
        if (Number.isFinite(delta) && Number.isFinite(weights[k])) {
          score += delta * weights[k] * 0.45;
        }
      }
    }
  }

  const cost = opt.cost || {};
  if (Number.isFinite(cost.treasury) && cost.treasury > 0) {
    const treasuryPenalty = Number(st?.treasury ?? 50) < 25 ? 1.8 : 0.7;
    score -= cost.treasury * treasuryPenalty;
  }
  if (Number.isFinite(cost.pc) && cost.pc > 0) {
    score -= cost.pc * 1.2;
  }
  if (Number.isFinite(cost.swissFund) && cost.swissFund > 0) {
    const ledgerLen = Array.isArray(st?.secretLedger) ? st.secretLedger.length : 0;
    const inCrisis = Number(st?.stability ?? 50) < 30 || Object.keys(st?.activeUltimatums || {}).length > 0;
    score -= inCrisis ? cost.swissFund * 0.4 : cost.swissFund * (2.5 + ledgerLen * 0.8);
  }

  if (opt.techLevels) {
    for (const [track, lvlDelta] of Object.entries(opt.techLevels)) {
      const mult = normStrat === 'tech' || normStrat === 'targeted' ? 14 : 9;
      score += Number(lvlDelta || 0) * mult;
      if (track === 'interstellar' && normStrat === 'tech') score += 8;
    }
  }
  if (opt.claimSingularity) {
    score += normStrat === 'tech' || normStrat === 'expansion' || normStrat === 'targeted'
      ? 45
      : (normStrat === 'military' ? 0 : 28);
  }
  if (Array.isArray(opt.addWonders) && opt.addWonders.length > 0 && normStrat !== 'military') {
    score += opt.addWonders.length * 20;
  }

  const setFlags = new Set(opt.setFlags || effects.addFlags || []);
  if (st?.seaLevelRisk && !hasSeaLevelSurvival(st)) {
    if (setFlags.has('cloud_nation') || setFlags.has('digital_ark')) {
      score += Number(st?.treasury ?? 0) < 30 ? 90 : 75;
    } else if (setFlags.has('super_seawall')) {
      score += Number(st?.treasury ?? 0) >= 30 ? 85 : 65;
    } else if (setFlags.has('floating_city')) {
      score += Number(st?.tech ?? 0) >= 65 ? 88 : 60;
    }
  }

  if (Number(st?.stability ?? 50) < 30 && Number.isFinite(effects.stability)) {
    score += effects.stability * 2.5;
  }
  if (Number(st?.liberty ?? 50) < 28 && Number.isFinite(effects.liberty)) {
    score += effects.liberty * 2.4;
  }
  if (Number(st?.cumulativeDebt ?? 0) > 120 && Number.isFinite(effects.treasury)) {
    score += effects.treasury * 1.6;
  }

  if (opt.clearUltimatums && st?.activeUltimatums && Object.keys(st.activeUltimatums).length > 0) {
    score += 35;
  }
  if (opt.factions && st?.activeUltimatums) {
    for (const fid of Object.keys(st.activeUltimatums)) {
      if (Number.isFinite(opt.factions[fid])) {
        score += opt.factions[fid] * 1.8;
      }
    }
  }

  if (opt.strategyTag === normStrat) score += 10;
  if (normStrat === 'targeted' && world?.targetStrategy && opt.strategyTag === world.targetStrategy) {
    score += 18;
  }

  score += rng.float(0, 0.25);
  return score;
}

/**
 * Choose an option for an event given an executive strategy.
 * @param {object} st
 * @param {object} [world]
 * @param {object} ev
 * @param {string} [strategy='balanced']
 * @param {object} [rng]
 * @returns {object | null}
 */
export function chooseAutoOption(st, world = {}, ev, strategy = 'balanced', rng = null) {
  const rawOptions = Array.isArray(ev?.options) ? ev.options : [];
  if (rawOptions.length === 0) return null;

  const safeRng = resolveRng(st, rng);
  const annotated = getAvailableOptions(st, world, ev);
  const enabled = annotated.filter((o) => o.enabled);
  const pool = enabled.length > 0 ? enabled : annotated;

  if (strategy === 'random') {
    const picked = safeRng.pick(pool) || pool[0];
    return rawOptions.find((o) => o.key === picked.key) || rawOptions[0];
  }

  let best = pool[0];
  let bestScore = -Infinity;
  for (let i = 0; i < pool.length; i += 1) {
    const cand = pool[i];
    const effective = cand.willFallback && cand.fallbackOption
      ? {
          ...cand.fallbackOption,
          strategyTag: cand.fallbackOption.strategyTag ?? cand.strategyTag,
        }
      : cand;
    const s = scoreOption(st, world, effective, strategy, safeRng);
    if (s > bestScore) {
      bestScore = s;
      best = cand;
    }
  }
  return rawOptions.find((o) => o.key === best?.key) || rawOptions[0];
}

function scoreDraftCard(st, card, cardMods, strategy, rng) {
  if (!card) return -Infinity;
  if (strategy === 'random') {
    return rng.float(0, 10);
  }
  const targetAxis = STRATEGY_TO_AXIS[strategy] || 'economic';
  let score = RARITY_SCORE[card.rarity] ?? 2;

  if (card.axis === targetAxis) score += 16;
  else if (targetAxis === 'bloc' && card.axis === 'diplomatic') score += 14;

  // Lane synergy stack commitment
  const laneCount = Number(cardMods.laneCounts?.[card.lane] ?? 0);
  if (laneCount === 1) score += 11;
  else if (laneCount === 2) score += 16;
  else if (laneCount >= 3) score += 8;

  // Wonder priority
  if (card.wonder_id) score += 12;

  // Sea-level existential survival priority for micro-islands
  if (st.seaLevelRisk && !hasSeaLevelSurvival(st)) {
    const flags = card.set_flags || [];
    if (SEA_LEVEL_CARD_IDS.has(card.id) || flags.includes('cloud_nation') || flags.includes('digital_ark')) {
      score += Number(st.year ?? 2000) >= 2045 ? 85 : 35;
    }
  }

  // UBI rescue when robotics is high
  if (card.id === 'd_ubi_charter' && Number(st.techLevels?.robotics ?? 0) >= 2 && !hasFlag(st, 'ubi')) {
    score += 32;
  }

  // Annual treasury awareness when debt/cash is tight
  const annualT = Number(card.annual?.treasury ?? 0);
  if (Number(st.treasury ?? 0) < 25 || Number(st.cumulativeDebt ?? 0) > 80) {
    score += annualT * 4;
  } else {
    score += annualT * 1.2;
  }

  if (Number(st.stability ?? 50) < 35) {
    score += Number(card.annual?.stability ?? 0) * 6 + Number(card.instant?.stability ?? 0) * 2;
  }

  score += rng.float(0, 1.5);
  return score;
}

/**
 * Attempt a single sim-v3.9 4-pillar card draft for an AI / peer / autoplay state.
 * Honors annual single-draft cap, per-pillar cooldowns, era caps, and AI secret-project lock.
 * @param {object} st
 * @param {object} [world]
 * @param {string} [strategy='balanced']
 * @param {object} [rng]
 * @returns {object | null}
 */
export function autoDraftCard(st, world = {}, strategy = 'balanced', rng = null) {
  if (!st || st.dead) return null;
  const safeRng = resolveRng(st, rng);
  const year = Number(st.year ?? world?.year ?? 2000);
  if (year < 2001) return null;
  if (strategy === 'random' && !safeRng.chance(0.45)) return null;

  const cardMods = deriveCardMods(st.ownedCards || []);
  const geoCtx = buildGeoCtxForState(st, world);
  const gs = world?.geoState || null;
  const geo = getWorldGeo();
  const pIdx = st.iso3 && geo.idxByIso3[st.iso3] !== undefined ? geo.idxByIso3[st.iso3] : -1;
  const gn = gs && pIdx >= 0 ? gs.nations?.[pIdx] : null;
  const blocId = gn?.blocId ?? st.blocId ?? null;
  const playerBloc = blocId && gs?.blocs?.[blocId]?.active ? gs.blocs[blocId] : null;

  const baseOrder = strategy === 'random'
    ? [...PILLARS].sort(() => safeRng.float(-1, 1))
    : (PILLAR_ORDER_BY_STRATEGY[strategy] || PILLAR_ORDER_BY_STRATEGY.balanced);

  // If island needs sea-level survival after 2040, bump secret & domestic first
  const pillarOrder = (st.seaLevelRisk && year >= 2040 && !hasSeaLevelSurvival(st))
    ? ['secret', 'domestic', ...baseOrder.filter((p) => p !== 'secret' && p !== 'domestic')]
    : baseOrder;

  let chosenPillar = null;
  for (let i = 0; i < pillarOrder.length; i += 1) {
    const p = pillarOrder[i];
    const check = canDraftPillar(st, p, cardMods, {
      blocId,
      lockSecretDuringProject: true,
    });
    if (check.ok) {
      chosenPillar = p;
      break;
    }
  }
  if (!chosenPillar) return null;

  const optionIds = drawThreeOptions(st, chosenPillar, geoCtx, safeRng);
  if (!optionIds || optionIds.length === 0) return null;

  let bestId = optionIds[0];
  let bestScore = -Infinity;
  for (let i = 0; i < optionIds.length; i += 1) {
    const cid = optionIds[i];
    const sc = scoreDraftCard(st, CARDS_BY_ID[cid], cardMods, strategy, safeRng);
    if (sc > bestScore) {
      bestScore = sc;
      bestId = cid;
    }
  }

  const inTop2Bloc = Boolean(playerBloc && Number(playerBloc.rank) > 0 && Number(playerBloc.rank) <= 2);
  const isBlocLeader = Boolean(playerBloc && pIdx >= 0 && playerBloc.leaderIdx === pIdx);
  const isVassal = Boolean(gn && gn.overlordIdx >= 0);
  const onNews = world && typeof world === 'object' ? createWorldNewsHandler(world, year) : null;

  const res = activateCard(st, bestId, {
    year,
    cardMods,
    geoCtx,
    optionIds,
    blocId,
    bloc: playerBloc,
    inTop2Bloc,
    isBlocLeader,
    isVassal,
    playerIdx: pIdx,
    world,
    blocFounderChoice: inTop2Bloc ? 'stay' : 'found',
    onFoundBloc: () => {
      if (gs && pIdx >= 0) {
        const bid = foundNewBloc(gs, pIdx, safeRng, { onNews, year });
        if (bid) {
          st.customBlocFounded = true;
          st.blocId = bid;
        }
      }
    },
  });
  if (res.ok && res.starArkClaimed && world && typeof world === 'object') {
    world.singularityStarArk = st.iso3;
    if (!world.singularityHolders) {
      world.singularityHolders = { agi: null, superhuman: null, starArk: null };
    }
    world.singularityHolders.starArk = st.iso3;
    if (gs && gs.singularityStarArk == null) {
      gs.singularityStarArk = st.iso3;
    }
  }
  return res.ok ? res : null;
}

/**
 * Attempt strategic geopolitical or fiscal engineering actions when `world.geoState` is present.
 * Enforces AI soft-risk filters (curVassals < freeSlots + 2, skip nuclear targets, power ratio gate).
 * @param {object} st
 * @param {object} [world]
 * @param {string} [strategy='balanced']
 * @param {object} [rng]
 * @returns {object | null}
 */
export function autoStrategicAction(st, world = {}, strategy = 'balanced', rng = null) {
  const gs = world?.geoState;
  if (!st || st.dead || !gs || !Array.isArray(gs.nations)) return null;
  const safeRng = resolveRng(st, rng);
  const geo = getWorldGeo();
  const pIdx = st.iso3 && geo.idxByIso3[st.iso3] !== undefined ? geo.idxByIso3[st.iso3] : -1;
  if (pIdx < 0) return null;
  const pn = gs.nations[pIdx];
  if (!pn || pn.status !== 'active') return null;

  const year = Number(st.year ?? world.year ?? 2000);
  const cardMods = deriveCardMods(st.ownedCards || []);
  const onNews = createWorldNewsHandler(world, year);
  const normStrat = normalizeStrategyKey(strategy);
  const targetAxis = STRATEGY_TO_AXIS[strategy] || 'economic';

  // 1. Break free if vassalized and capable
  if (pn.overlordIdx >= 0 && canExecuteStrategicAction('break_free', st, gs, {}, cardMods).ok) {
    return executeStrategicAction('break_free', st, gs, {}, safeRng, onNews, cardMods);
  }

  // 2. Sovereign treasury sink (AI prefers wonder when year >= 2042 and quota < 2)
  const sinkPayload = { axis: targetAxis, buildWonder: true, isAi: true };
  if (canExecuteStrategicAction('sovereign_sink', st, gs, sinkPayload, cardMods).ok) {
    return executeStrategicAction('sovereign_sink', st, gs, sinkPayload, safeRng, onNews, cardMods);
  }

  // 3. Join bloc when unaligned (non-isolationists)
  if (
    !pn.blocId
    && pn.overlordIdx < 0
    && st.policies?.diploStance !== 'isolation'
    && (normStrat !== 'random' || safeRng.chance(0.15))
    && canExecuteStrategicAction('join_bloc', st, gs, {}, cardMods).ok
  ) {
    return executeStrategicAction('join_bloc', st, gs, {}, safeRng, onNews, cardMods);
  }

  // 4. Issue bond cautiously under debt_leverage or severe Era 2/3 cash crunch
  if (
    year >= 2022
    && ((hasFlag(st, 'debt_leverage') && Number(st.cumulativeDebt ?? 0) < 95 && safeRng.chance(0.25))
      || (normStrat === 'tax_haven' && Number(st.treasury ?? 0) < 12 && Number(st.cumulativeDebt ?? 0) < 80))
    && canExecuteStrategicAction('issue_bond', st, gs, {}, cardMods).ok
  ) {
    return executeStrategicAction('issue_bond', st, gs, {}, safeRng, onNews, cardMods);
  }

  // 5. Diplomatic mediation / bloc summit
  if (
    (normStrat === 'diplomatic' || normStrat === 'balanced' || normStrat === 'tech' || normStrat === 'utopia')
    && canExecuteStrategicAction('mediate', st, gs, {}, cardMods).ok
    && safeRng.chance(0.55)
  ) {
    return executeStrategicAction('mediate', st, gs, {}, safeRng, onNews, cardMods);
  }
  if (
    pn.blocId
    && (normStrat === 'diplomatic' || normStrat === 'balanced' || normStrat === 'tech')
    && Number(st.treasury ?? 0) >= 24
    && canExecuteStrategicAction('bloc_summit', st, gs, {}, cardMods).ok
    && safeRng.chance(0.35)
  ) {
    return executeStrategicAction('bloc_summit', st, gs, {}, safeRng, onNews, cardMods);
  }

  // 6. Aggressive puppet strike / coup for military & expansion agents (respecting AI soft-risk filters)
  if ((normStrat === 'military' || normStrat === 'expansion') && year >= 2008) {
    const curVassals = (gs.vassalsOf[pIdx] || []).filter((vi) => gs.nations[vi]?.status === 'active').length;
    const rank = pn.powerRank > 0 ? pn.powerRank : 193;
    const freeSlots = computeFreeVassalSlots(rank, cardMods.mods || {});
    if (curVassals < freeSlots + 2 && Number(st.treasury ?? 0) >= 22 && safeRng.chance(0.30)) {
      const extraHops = Math.max(0, Math.trunc(Number(cardMods.mods?.land_hops || 0)));
      const { army: armyT, navy: navyT } = getMilitaryReachable(gs, pIdx, extraHops);
      const useNavy = (Number(st.navy ?? 0) >= Number(st.army ?? 0) && navyT.size > 0)
        || (armyT.size === 0 && navyT.size > 0);
      const mode = useNavy ? 'navy' : 'army';
      const pool = useNavy ? navyT : armyT;
      let bestTarget = null;
      let bestPower = Infinity;
      for (const ti of pool) {
        const tn = gs.nations[ti];
        if (
          !tn
          || tn.status !== 'active'
          || tn.hasNukes
          || (tn.isPlayer && year <= 2026)
          || isSameBlocOrVassal(gs, pIdx, ti)
          || wouldCreateCycle(gs, pIdx, ti)
          || tn.powerScore >= pn.powerScore * 0.72
        ) {
          continue;
        }
        if (tn.powerScore < bestPower) {
          bestPower = tn.powerScore;
          bestTarget = tn;
        }
      }
      if (bestTarget) {
        const payload = { targetIso3: bestTarget.iso3, mode, isAi: true };
        if (canExecuteStrategicAction('military_strike', st, gs, payload, cardMods).ok) {
          return executeStrategicAction('military_strike', st, gs, payload, safeRng, onNews, cardMods);
        }
      }
    }
  }

  return null;
}

function pickDesiredBudgetFocus(st, strategy, rng) {
  const norm = normalizeStrategyKey(strategy);
  if (norm === 'random') {
    if (!rng.chance(0.14)) return null;
    return rng.pick(Object.keys(POLICY_SLOTS.budgetFocus.options));
  }
  if (Number(st.cumulativeDebt ?? 0) > 130) {
    return st.policies?.diploStance === 'neutral' ? 'tax_haven' : 'balanced';
  }
  if (Number(st.economy ?? 50) < 38) return 'industry';
  switch (norm) {
    case 'tech':
      return Number(st.treasury ?? 0) >= 18 ? 'tech_gamble' : 'balanced';
    case 'military':
      return Number(st.treasury ?? 0) >= 14 ? 'military' : 'industry';
    case 'expansion':
      return Number(st.economy ?? 50) >= 42 && Number(st.treasury ?? 0) >= 18 ? 'military' : 'industry';
    case 'tax_haven':
      return 'tax_haven';
    case 'utopia':
      return Number(st.treasury ?? 0) >= 20 ? 'welfare' : 'balanced';
    case 'diplomatic':
      return Number(st.happiness ?? 50) < 50 ? 'welfare' : 'balanced';
    case 'targeted': {
      const isSmall = Number(st.initPop ?? st.pop ?? 0) < SMALL_NATION_POP_THRESHOLD;
      if (isSmall) return Number(st.treasury ?? 0) >= 20 ? 'tech_gamble' : 'tax_haven';
      return Number(st.treasury ?? 0) >= 20 ? 'tech_gamble' : 'industry';
    }
    case 'balanced':
    default:
      if (Number(st.happiness ?? 50) < 42 && Number(st.treasury ?? 0) >= 22) return 'welfare';
      if (Number(st.economy ?? 50) < 52) return 'industry';
      return 'balanced';
  }
}

function pickDesiredDiploStance(st, strategy, rng) {
  const norm = normalizeStrategyKey(strategy);
  if (norm === 'random') {
    if (!rng.chance(0.07)) return null;
    return rng.pick(Object.keys(POLICY_SLOTS.diploStance.options));
  }
  switch (norm) {
    case 'tax_haven':
      return 'neutral';
    case 'expansion':
      return 'expansion';
    case 'military':
      return Number(st.military ?? 50) >= 70 && Number(st.stability ?? 50) >= 48 ? 'expansion' : 'wolf_diplomacy';
    case 'tech':
    case 'targeted':
    case 'diplomatic':
      return 'ally_bloc';
    case 'utopia':
      return 'neutral';
    case 'balanced':
    default:
      return Number(st.prestige ?? 50) < 45 ? 'ally_bloc' : 'neutral';
  }
}

/**
 * Maintain 4-pillar card drafting, strategic geopolitical/fiscal actions, 3 policy slots,
 * and emergency covert faction stabilization via sim.js / card_draft.js / geopolitics.js.
 * @param {object} st
 * @param {object} [world]
 * @param {string} [strategy='balanced']
 * @param {object} [rng]
 */
export function autoMaintainPolicies(st, world = {}, strategy = 'balanced', rng = null) {
  if (!st || st.dead) return;
  const safeRng = resolveRng(st, rng);
  const year = Number(st.year ?? world?.year ?? 2000);
  const norm = normalizeStrategyKey(strategy);

  // 1. Attempt annual 4-pillar card draft (replaces legacy manual tech & secretProject paths)
  autoDraftCard(st, world, strategy, safeRng);

  // 2. Strategic geopolitical & fiscal actions (when world.geoState is present)
  if (world?.geoState) {
    autoStrategicAction(st, world, strategy, safeRng);
  }

  // 3. Policy slots (budgetFocus, diploStance, regimeTrack) respecting PC & cooldown gates
  const desiredBudget = pickDesiredBudgetFocus(st, strategy, safeRng);
  if (desiredBudget && st.policies?.budgetFocus !== desiredBudget) {
    switchPolicy(st, 'budgetFocus', desiredBudget);
  }

  const desiredDiplo = pickDesiredDiploStance(st, strategy, safeRng);
  if (desiredDiplo && st.policies?.diploStance !== desiredDiplo) {
    switchPolicy(st, 'diploStance', desiredDiplo);
  }

  // Optional regime transition only when stable & high PC
  if (norm === 'random' && year >= 2010 && Number(st.pc ?? 0) >= 6 && safeRng.chance(0.025)) {
    const regimes = Object.keys(POLICY_SLOTS.regimeTrack.options);
    const pickRegime = safeRng.pick(regimes);
    if (pickRegime && st.policies?.regimeTrack !== pickRegime) {
      switchPolicy(st, 'regimeTrack', pickRegime);
    }
  } else if (norm === 'tech' && year >= 2020 && st.policies?.regimeTrack !== 'technocracy' && Number(st.pc ?? 0) >= 7 && Number(st.stability ?? 0) >= 62) {
    switchPolicy(st, 'regimeTrack', 'technocracy');
  } else if (norm === 'tax_haven' && year >= 2015 && st.policies?.regimeTrack === 'commune' && Number(st.pc ?? 0) >= 6) {
    switchPolicy(st, 'regimeTrack', 'parliament');
  }

  // 4. Covert ultimatum relief using swissFund when crisis threatens collapse (8 swiss -> +14 approval)
  if (st.activeUltimatums && Object.keys(st.activeUltimatums).length > 0) {
    const shouldSpend = norm !== 'random' || safeRng.chance(0.28);
    const ledgerLen = Array.isArray(st.secretLedger) ? st.secretLedger.length : 0;
    const maxLedger = norm === 'random' ? 8 : 4;
    if (shouldSpend && Number(st.swissFund ?? 0) >= 8 && ledgerLen < maxLedger) {
      const threatened = Object.keys(st.activeUltimatums).find((fid) => Number(st.factions?.[fid] ?? 50) < 28);
      if (threatened) {
        const spent = spendSwissFund(st, 8, `agent.appease_${threatened}`);
        if (spent.ok) {
          applyEffects(st, {}, { [threatened]: 14 });
          if (Number(st.factions?.[threatened] ?? 0) >= 30) {
            delete st.activeUltimatums[threatened];
          }
        }
      }
    }
  } else if (norm === 'random' && Number(st.swissFund ?? 0) >= 12 && safeRng.chance(0.05)) {
    const spent = spendSwissFund(st, 4, 'agent.covert_lobby');
    if (spent.ok) {
      applyEffects(st, { stability: 1 });
    }
  }
}
