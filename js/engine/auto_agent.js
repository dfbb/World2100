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
import { SIM_BALANCE } from '../data/sim_design.js';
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
import { computeFreeVassalSlots } from './geopolitics.js';
import {
  isWorld,
  draftContextFor,
  resolveBlocFounder,
  previewStrategicAction,
  executeStrategicAction as worldExecuteStrategicAction,
  legalTargetsFor,
  reachabilityFor,
} from './world_sim.js';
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

const DEFAULT_RARITY_BONUS = Object.freeze({
  common: 0.0,
  uncommon: 0.25,
  rare: 0.55,
  legendary: 0.85,
});

const BUDGET_KEYS = Object.freeze(Object.keys(POLICY_SLOTS.budgetFocus.options));

function isProfile(strategy) {
  return Boolean(strategy && typeof strategy === 'object');
}

function scoreCardForProfile(card, agent, ctx) {
  if (agent.greedyRaw) {
    let raw = 0;
    for (const [k, v] of Object.entries(card.annual || {})) {
      raw += k === 'treasury' ? Number(v) * 0.6 : Number(v);
    }
    for (const v of Object.values(card.instant || {})) {
      raw += Number(v) * 0.08;
    }
    for (const v of Object.values(card.mods || {})) {
      raw += Number(v) * 2.5;
    }
    raw += (DEFAULT_RARITY_BONUS[card.rarity] ?? 0) * 0.7;
    if (card.wonder_id) raw += 1.6;
    return raw;
  }

  let s = Number(agent.axisWeights?.[card.axis] ?? 0);
  s += Number(agent.laneWeights?.[card.lane] ?? 0);
  s += Number(DEFAULT_RARITY_BONUS[card.rarity] ?? 0);

  const lc = Number(ctx.laneCounts?.[card.lane] ?? 0);
  if (lc === 1) s += 2.1;
  else if (lc >= 2) s += 1.8;

  if (ctx.stability < 36 && Number(card.annual?.stability ?? 0) > 0) s += 3.5;
  if (ctx.liberty < 30 && Number(card.annual?.liberty ?? 0) < -0.5) s -= 2.2;
  if (ctx.treasury < 25 && Number(card.annual?.treasury ?? 0) > 1.0) s += 2.6;
  if (ctx.ecology < 35 && Number(card.annual?.ecology ?? 0) > 0.5) s += 2.0;
  if (ctx.happiness < 38 && Number(card.annual?.happiness ?? 0) > 0.5) s += 2.4;

  const setFlags = card.set_flags || [];
  if (
    ctx.seaLevelRisk
    && !ctx.hasSeaSave
    && ctx.year >= 2030
    && (setFlags.includes('cloud_nation') || setFlags.includes('digital_ark') || SEA_LEVEL_CARD_IDS.has(card.id))
  ) {
    s += ctx.year >= 2048 ? 24.0 : 14.0;
  }
  if (card.wonder_id && (card.axis === agent.targetVictory || agent.targetVictory === 'bloc')) {
    s += 0.5;
  }
  if (agent.id === 'dom_navy' && card.lane === 'land') s -= 2.5;
  if (agent.id === 'dom_army' && card.lane === 'naval') s -= 2.5;
  if (!ctx.isCoastal && card.lane === 'naval') s -= 4.0;
  return s;
}

function draftCardForProfile(st, world, agent, safeRng, ops = null) {
  const year = Number(st.year ?? world?.year ?? 2000);
  if (year < 2001) return null;
  let cardMods = deriveCardMods(st.ownedCards || []);
  const geoCtx = draftContextFor(world, st);
  const coastalPort = geoCtx.isCoastal;
  const blocId = geoCtx.blocId;
  const playerBloc = geoCtx.bloc;
  const pIdx = geoCtx.pIdx;
  const reserveCash = (agent.strikeEagerness > 0.5 || agent.coupEagerness > 0.6) ? 10 : 6;
  const picks = st.picksByPillar || { tech: 0, secret: 0, domestic: 0, diplomacy: 0 };
  const primaryPillar = agent.pillarPriority[0];
  const baseOrder = [...agent.pillarPriority].sort((a, b) => {
    const ka = Number(picks[a] || 0) - (a === primaryPillar ? 0.9 : 0.0);
    const kb = Number(picks[b] || 0) - (b === primaryPillar ? 0.9 : 0.0);
    return ka - kb;
  });
  const needSeaSave = Boolean(st.seaLevelRisk && year >= 2040 && !hasSeaLevelSurvival(st));
  const pillarOrder = needSeaSave
    ? ['secret', 'domestic', ...baseOrder.filter((p) => p !== 'secret' && p !== 'domestic')]
    : baseOrder;

  for (let i = 0; i < pillarOrder.length; i += 1) {
    const pillar = pillarOrder[i];
    const check = canDraftPillar(st, pillar, cardMods, {
      blocId,
      lockSecretDuringProject: true,
      reserveCash,
    });
    if (!check.ok) continue;
    const optionIds = typeof ops?.openDraft === 'function'
      ? (ops.openDraft(pillar)?.optionIds || [])
      : drawThreeOptions(st, pillar, geoCtx, safeRng);
    if (!optionIds || optionIds.length === 0) continue;

    let pickedId;
    if (agent.randomPick) {
      pickedId = optionIds[safeRng.int(0, optionIds.length)];
    } else {
      let bestId = optionIds[0];
      let bestScore = -Infinity;
      const scoreCtx = {
        treasury: Number(st.treasury ?? 0),
        stability: Number(st.stability ?? 50),
        ecology: Number(st.ecology ?? 50),
        happiness: Number(st.happiness ?? 50),
        liberty: Number(st.liberty ?? 50),
        isCoastal: coastalPort,
        seaLevelRisk: Boolean(st.seaLevelRisk),
        hasSeaSave: hasSeaLevelSurvival(st),
        year,
        laneCounts: cardMods.laneCounts || {},
      };
      for (let j = 0; j < optionIds.length; j += 1) {
        const cid = optionIds[j];
        const card = CARDS_BY_ID[cid];
        if (!card) continue;
        const sc = scoreCardForProfile(card, agent, scoreCtx) + safeRng.float(-0.18, 0.18);
        if (sc > bestScore) {
          bestScore = sc;
          bestId = cid;
        }
      }
      pickedId = bestId;
    }

    const inTop2Bloc = geoCtx.inTop2Bloc;
    const isBlocLeader = geoCtx.isBlocLeader;
    const isVassal = geoCtx.isVassal;
    const blocFounderChoice = (inTop2Bloc && !agent.wantsBlocFound) ? 'stay' : 'found';
    const res = typeof ops?.pickDraft === 'function'
      ? ops.pickDraft(pickedId, {
        optionIds,
        blocFounderChoice,
        forceFoundBloc: true,
      })
      : activateCard(st, pickedId, {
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
        blocFounderChoice,
        onFoundBloc: () => {
          resolveBlocFounder(world, st, 'found', safeRng, { force: true });
        },
      });
    if (res?.ok && res.blocFounderNeedsChoice && typeof ops?.resolveBlocFounder === 'function') {
      ops.resolveBlocFounder(blocFounderChoice);
    }
    return res?.ok ? res : null;
  }
  return null;
}

function strategicActionForProfile(st, world, agent, safeRng, ops = null) {
  const pn = world.nations?.[st.iso3];
  if (!pn) return null;
  const pIdx = draftContextFor(world, st).pIdx;
  const year = Number(st.year ?? world.year ?? 2000);
  const cardMods = deriveCardMods(st.ownedCards || []);
  const execAction = (actionId, payload) => (
    typeof ops?.executeAction === 'function'
      ? ops.executeAction(actionId, payload)
      : worldExecuteStrategicAction(world, st, actionId, payload, safeRng, cardMods)
  );
  let lastResult = null;

  if (pn.overlordIdx >= 0 && agent.wantsIndependence && previewStrategicAction(world, st, 'break_free', {}, cardMods).ok) {
    lastResult = execAction('break_free', {});
  }
  if (agent.wantsBlocJoin && pn.blocId === null && pn.overlordIdx < 0 && previewStrategicAction(world, st, 'join_bloc', {}, cardMods).ok) {
    lastResult = execAction('join_bloc', {});
  }
  if (agent.targetVictory === 'bloc') {
    if (previewStrategicAction(world, st, 'switch_bloc', {}, cardMods).ok) {
      lastResult = execAction('switch_bloc', {});
    }
    if (previewStrategicAction(world, st, 'bloc_summit', { isAi: true }, cardMods).ok) {
      lastResult = execAction('bloc_summit', { isAi: true });
    }
  }
  if (agent.wantsBlocFound && previewStrategicAction(world, st, 'found_bloc', {}, cardMods).ok) {
    const stayInTop = agent.id === 'diplo_bloc_leader' && pn.blocId && world.blocs[pn.blocId]?.rank <= 2;
    if (!stayInTop) {
      lastResult = execAction('found_bloc', {});
    }
  }
  if (agent.wantsMediation && previewStrategicAction(world, st, 'mediate', {}, cardMods).ok) {
    lastResult = execAction('mediate', {});
  }

  const curVassals = Number(pn.vassalCount ?? 0);
  const rank = pn.powerRank > 0 ? pn.powerRank : 193;
  const freeSlots = computeFreeVassalSlots(rank, cardMods.mods || {});
  if (pn.overlordIdx < 0 && curVassals < freeSlots + 2) {
    let didOp = false;
    if (
      agent.strikeEagerness > 0
      && st.treasury >= SIM_BALANCE.vassal.VASSAL_BASE_STRIKE_COST_TREASURY + 8
      && st.pc >= 2
      && safeRng.chance(agent.strikeEagerness * 0.52)
    ) {
      const extraHops = Math.max(0, Math.trunc(Number(cardMods.mods?.land_hops || 0)));
      const reach = reachabilityFor(world, st.iso3, extraHops, { army: st.army, navy: st.navy });

      let domain = null;
      if (agent.preferDomain === 'navy' && reach.navyIso3.size > 0) domain = 'navy';
      else if (agent.preferDomain === 'army' && reach.armyIso3.size > 0) domain = 'army';
      else if (reach.navyIso3.size > 0 && (st.navy >= st.army || reach.armyIso3.size === 0)) domain = 'navy';
      else if (reach.armyIso3.size > 0) domain = 'army';

      if (domain) {
        const pool = domain === 'navy' ? reach.navyIso3 : reach.armyIso3;
        const targetByIso = new Map(
          legalTargetsFor(world, st, 'military_strike', { skipCheck: true, cardMods }).map((r) => [r.iso3, r]),
        );
        let bestTarget = null;
        let bestGap = Infinity;
        for (const tIso of pool) {
          const tn = targetByIso.get(tIso);
          if (
            !tn
            || tn.status !== 'active'
            || tn.overlordIdx === pIdx
            || tn.hasNukes
            || tn.sameBlocOrVassal
            || tn.createsCycle
            || tn.powerScore >= pn.powerScore * 0.72
          ) {
            continue;
          }
          const gap = Math.abs(tn.powerScore - pn.powerScore * 0.25);
          if (gap < bestGap) {
            bestGap = gap;
            bestTarget = tn;
          }
        }
        if (bestTarget) {
          const payload = { targetIso3: bestTarget.iso3, mode: domain, isAi: true };
          if (previewStrategicAction(world, st, 'military_strike', payload, cardMods).ok) {
            const res = execAction('military_strike', payload);
            if (res.ok) {
              didOp = true;
              lastResult = res;
            }
          }
        }
      }
    }

    if (!didOp && agent.coupEagerness > 0 && st.pc >= 2 && safeRng.chance(agent.coupEagerness * 0.55)) {
      const swissCd = Number(st.swissCooldownUntil || 0);
      const useSwiss = st.swissFund >= SIM_BALANCE.vassal.VASSAL_BASE_COUP_COST_SWISS && year >= swissCd;
      const canTreasury = st.treasury >= SIM_BALANCE.vassal.VASSAL_BASE_COUP_COST_TREASURY + 8;
      if (useSwiss || canTreasury) {
        let bestTarget = null;
        let bestScore = Infinity;
        const coupRecords = legalTargetsFor(world, st, 'coup_vassal', { skipCheck: true, cardMods });
        for (let r = 0; r < coupRecords.length; r += 1) {
          const tn = coupRecords[r];
          if (
            !tn
            || tn.status !== 'active'
            || tn.overlordIdx === pIdx
            || tn.hasNukes
            || tn.sameBlocOrVassal
            || tn.createsCycle
            || tn.powerScore >= pn.powerScore * 0.85
          ) {
            continue;
          }
          const score = tn.stability + tn.intel * 0.4 + (tn.overlordIdx < 0 ? 0 : (tn.vassalLoyalty - 45));
          if (score < bestScore) {
            bestScore = score;
            bestTarget = tn;
          }
        }
        if (bestTarget) {
          const payload = {
            targetIso3: bestTarget.iso3,
            payWith: useSwiss ? 'swiss' : 'treasury',
            isAi: true,
          };
          if (previewStrategicAction(world, st, 'coup_vassal', payload, cardMods).ok) {
            lastResult = execAction('coup_vassal', payload);
          }
        }
      }
    }
  }

  if (agent.id === 'econ_leverage' && year >= 2022 && year % 4 === 0 && st.cumulativeDebt < 195) {
    if (previewStrategicAction(world, st, 'issue_bond', {}, cardMods).ok) {
      lastResult = execAction('issue_bond', {});
    }
  }

  if (!agent.randomPick) {
    const sinkAxis = agent.targetVictory === 'any' ? 'economic' : agent.targetVictory;
    const sinkPayload = { axis: sinkAxis, isAi: true };
    if (previewStrategicAction(world, st, 'sovereign_sink', sinkPayload, cardMods).ok) {
      lastResult = execAction('sovereign_sink', sinkPayload);
    }
  }

  return lastResult;
}

function maintainPoliciesForProfile(st, world, agent, safeRng, ops = null) {
  const year = Number(st.year ?? world?.year ?? 2000);
  const techCap = year < SIM_BALANCE.timeline.ERA2_YEAR ? 100 : 200;
  const doSwitchPolicy = typeof ops?.switchPolicy === 'function'
    ? (slot, value) => ops.switchPolicy(slot, value)
    : (slot, value) => switchPolicy(st, slot, value);

  // 1. Baseline policy maintenance (3 slots via switchPolicy)
  if (agent.randomPick) {
    if (safeRng.chance(0.08) && Number(st.pc ?? 0) >= 1) {
      const nextB = safeRng.pick(BUDGET_KEYS);
      if (nextB && nextB !== st.policies?.budgetFocus) {
        doSwitchPolicy('budgetFocus', nextB);
      }
    }
  } else {
    let desiredBudget = agent.budget;
    if (agent.useTaxPingpong) {
      desiredBudget = (st.treasury > 95 && st.tech < techCap - 10) ? 'tech_gamble' : 'tax_haven';
    } else if (st.stability < 26 && st.happiness < 34 && st.treasury >= 16 && !agent.highRisk) {
      desiredBudget = 'welfare';
    } else if (st.stability < 22 && !agent.highRisk) {
      desiredBudget = 'balanced';
    } else if (st.cumulativeDebt > 110 && !hasFlag(st, 'debt_leverage')) {
      desiredBudget = st.economy < 55 ? 'balanced' : 'industry';
    } else if (st.treasury < 14 && (desiredBudget === 'welfare' || desiredBudget === 'tech_gamble' || desiredBudget === 'military')) {
      desiredBudget = st.ecology >= 42 ? 'industry' : 'balanced';
    }
    if (desiredBudget && st.policies?.budgetFocus !== desiredBudget) {
      doSwitchPolicy('budgetFocus', desiredBudget);
    }
    if (agent.diplo && st.policies?.diploStance !== agent.diplo) {
      doSwitchPolicy('diploStance', agent.diplo);
    }
    if (
      agent.preferredRegime
      && st.policies?.regimeTrack !== agent.preferredRegime
      && year >= 2002
      && Number(st.pc ?? 0) >= 5
      && Number(st.stability ?? 0) >= 48
    ) {
      doSwitchPolicy('regimeTrack', agent.preferredRegime);
    }
  }

  if (year < 2001) return;

  // 2. Active 1-of-3 card draft across 4 pillars
  draftCardForProfile(st, world, agent, safeRng, ops);

  // 3. Strategic geopolitical & fiscal actions
  if (isWorld(world)) {
    strategicActionForProfile(st, world, agent, safeRng, ops);
  }

  // 4. Covert ultimatum relief using swissFund
  if (st.activeUltimatums && Object.keys(st.activeUltimatums).length > 0) {
    const shouldSpend = !agent.randomPick || safeRng.chance(0.28);
    const ledgerLen = Array.isArray(st.secretLedger) ? st.secretLedger.length : 0;
    const maxLedger = agent.randomPick ? 8 : 4;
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
  }
}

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
  if (isProfile(strategy)) {
    return chooseAutoOption(st, world, ev, strategy.eventStrategy || 'balanced', rng);
  }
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
export function autoDraftCard(st, world = {}, strategy = 'balanced', rng = null, ops = null) {
  if (!st || st.dead) return null;
  const safeRng = resolveRng(st, rng);
  if (isProfile(strategy)) {
    return draftCardForProfile(st, world, strategy, safeRng, ops);
  }
  const year = Number(st.year ?? world?.year ?? 2000);
  if (year < 2001) return null;
  if (strategy === 'random' && !safeRng.chance(0.45)) return null;

  const cardMods = deriveCardMods(st.ownedCards || []);
  const geoCtx = draftContextFor(world, st);
  const blocId = geoCtx.blocId;
  const playerBloc = geoCtx.bloc;
  const pIdx = geoCtx.pIdx;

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

  const optionIds = typeof ops?.openDraft === 'function'
    ? (ops.openDraft(chosenPillar)?.optionIds || [])
    : drawThreeOptions(st, chosenPillar, geoCtx, safeRng);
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

  const inTop2Bloc = geoCtx.inTop2Bloc;
  const isBlocLeader = geoCtx.isBlocLeader;
  const isVassal = geoCtx.isVassal;

  const blocFounderChoice = inTop2Bloc ? 'stay' : 'found';
  const res = typeof ops?.pickDraft === 'function'
    ? ops.pickDraft(bestId, { optionIds, blocFounderChoice })
    : activateCard(st, bestId, {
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
      blocFounderChoice,
      onFoundBloc: () => {
        resolveBlocFounder(world, st, 'found', safeRng);
      },
    });
  if (res?.ok && res.blocFounderNeedsChoice && typeof ops?.resolveBlocFounder === 'function') {
    ops.resolveBlocFounder(blocFounderChoice);
  }
  return res?.ok ? res : null;
}

/**
 * Attempt strategic geopolitical or fiscal engineering actions when `world` is present.
 * Enforces AI soft-risk filters (curVassals < freeSlots + 2, skip nuclear targets, power ratio gate).
 * @param {object} st
 * @param {object} [world]
 * @param {string} [strategy='balanced']
 * @param {object} [rng]
 * @returns {object | null}
 */
export function autoStrategicAction(st, world = {}, strategy = 'balanced', rng = null, ops = null) {
  if (!st || st.dead || !isWorld(world)) return null;
  const safeRng = resolveRng(st, rng);
  const geoCtx = draftContextFor(world, st);
  const pIdx = geoCtx.pIdx;
  if (pIdx < 0) return null;
  const pn = world.nations?.[st.iso3];
  if (!pn || pn.status !== 'active') return null;

  if (isProfile(strategy)) {
    return strategicActionForProfile(st, world, strategy, safeRng, ops);
  }

  const year = Number(st.year ?? world.year ?? 2000);
  const cardMods = deriveCardMods(st.ownedCards || []);
  const normStrat = normalizeStrategyKey(strategy);
  const targetAxis = STRATEGY_TO_AXIS[strategy] || 'economic';
  const execAction = (actionId, payload) => (
    typeof ops?.executeAction === 'function'
      ? ops.executeAction(actionId, payload)
      : worldExecuteStrategicAction(world, st, actionId, payload, safeRng, cardMods)
  );

  // 1. Break free if vassalized and capable
  if (pn.overlordIdx >= 0 && previewStrategicAction(world, st, 'break_free', {}, cardMods).ok) {
    return execAction('break_free', {});
  }

  // 2. Sovereign treasury sink (AI prefers wonder when year >= 2042 and quota < 2)
  const sinkPayload = { axis: targetAxis, buildWonder: true, isAi: true };
  if (previewStrategicAction(world, st, 'sovereign_sink', sinkPayload, cardMods).ok) {
    return execAction('sovereign_sink', sinkPayload);
  }

  // 3. Join bloc when unaligned (non-isolationists)
  if (
    !pn.blocId
    && pn.overlordIdx < 0
    && st.policies?.diploStance !== 'isolation'
    && (normStrat !== 'random' || safeRng.chance(0.15))
    && previewStrategicAction(world, st, 'join_bloc', {}, cardMods).ok
  ) {
    return execAction('join_bloc', {});
  }

  // 4. Issue bond cautiously under debt_leverage or severe Era 2/3 cash crunch
  if (
    year >= 2022
    && ((hasFlag(st, 'debt_leverage') && Number(st.cumulativeDebt ?? 0) < 95 && safeRng.chance(0.25))
      || (normStrat === 'tax_haven' && Number(st.treasury ?? 0) < 12 && Number(st.cumulativeDebt ?? 0) < 80))
    && previewStrategicAction(world, st, 'issue_bond', {}, cardMods).ok
  ) {
    return execAction('issue_bond', {});
  }

  // 5. Diplomatic mediation / bloc summit
  if (
    (normStrat === 'diplomatic' || normStrat === 'balanced' || normStrat === 'tech' || normStrat === 'utopia')
    && previewStrategicAction(world, st, 'mediate', {}, cardMods).ok
    && safeRng.chance(0.55)
  ) {
    return execAction('mediate', {});
  }
  if (
    pn.blocId
    && (normStrat === 'diplomatic' || normStrat === 'balanced' || normStrat === 'tech')
    && Number(st.treasury ?? 0) >= 24
    && previewStrategicAction(world, st, 'bloc_summit', {}, cardMods).ok
    && safeRng.chance(0.35)
  ) {
    return execAction('bloc_summit', {});
  }

  // 6. Aggressive puppet strike / coup for military & expansion agents (respecting AI soft-risk filters)
  if ((normStrat === 'military' || normStrat === 'expansion') && year >= 2008) {
    const curVassals = Number(pn.vassalCount ?? 0);
    const rank = pn.powerRank > 0 ? pn.powerRank : 193;
    const freeSlots = computeFreeVassalSlots(rank, cardMods.mods || {});
    if (curVassals < freeSlots + 2 && Number(st.treasury ?? 0) >= 22 && safeRng.chance(0.30)) {
      const extraHops = Math.max(0, Math.trunc(Number(cardMods.mods?.land_hops || 0)));
      const reach = reachabilityFor(world, st.iso3, extraHops);
      const useNavy = (Number(st.navy ?? 0) >= Number(st.army ?? 0) && reach.navyIso3.size > 0)
        || (reach.armyIso3.size === 0 && reach.navyIso3.size > 0);
      const mode = useNavy ? 'navy' : 'army';
      const pool = useNavy ? reach.navyIso3 : reach.armyIso3;
      const byIso = new Map(
        legalTargetsFor(world, st, 'military_strike', { skipCheck: true, cardMods }).map((r) => [r.iso3, r]),
      );
      let bestTarget = null;
      let bestPower = Infinity;
      for (const tIso of pool) {
        const tn = byIso.get(tIso);
        if (
          !tn
          || tn.status !== 'active'
          || tn.hasNukes
          || (tn.isPlayer && year <= 2026)
          || tn.sameBlocOrVassal
          || tn.createsCycle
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
        if (previewStrategicAction(world, st, 'military_strike', payload, cardMods).ok) {
          return execAction('military_strike', payload);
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
export function autoMaintainPolicies(st, world = {}, strategy = 'balanced', rng = null, ops = null) {
  if (!st || st.dead) return;
  const safeRng = resolveRng(st, rng);
  if (isProfile(strategy)) {
    maintainPoliciesForProfile(st, world, strategy, safeRng, ops);
    return;
  }
  const year = Number(st.year ?? world?.year ?? 2000);
  const norm = normalizeStrategyKey(strategy);
  const doSwitchPolicy = typeof ops?.switchPolicy === 'function'
    ? (slot, value) => ops.switchPolicy(slot, value)
    : (slot, value) => switchPolicy(st, slot, value);

  // 1. Attempt annual 4-pillar card draft (replaces legacy manual tech & secretProject paths)
  autoDraftCard(st, world, strategy, safeRng, ops);

  // 2. Strategic geopolitical & fiscal actions (when world is a World)
  if (isWorld(world)) {
    autoStrategicAction(st, world, strategy, safeRng, ops);
  }

  // 3. Policy slots (budgetFocus, diploStance, regimeTrack) respecting PC & cooldown gates
  const desiredBudget = pickDesiredBudgetFocus(st, strategy, safeRng);
  if (desiredBudget && st.policies?.budgetFocus !== desiredBudget) {
    doSwitchPolicy('budgetFocus', desiredBudget);
  }

  const desiredDiplo = pickDesiredDiploStance(st, strategy, safeRng);
  if (desiredDiplo && st.policies?.diploStance !== desiredDiplo) {
    doSwitchPolicy('diploStance', desiredDiplo);
  }

  // Optional regime transition only when stable & high PC
  if (norm === 'random' && year >= 2010 && Number(st.pc ?? 0) >= 6 && safeRng.chance(0.025)) {
    const regimes = Object.keys(POLICY_SLOTS.regimeTrack.options);
    const pickRegime = safeRng.pick(regimes);
    if (pickRegime && st.policies?.regimeTrack !== pickRegime) {
      doSwitchPolicy('regimeTrack', pickRegime);
    }
  } else if (norm === 'tech' && year >= 2020 && st.policies?.regimeTrack !== 'technocracy' && Number(st.pc ?? 0) >= 7 && Number(st.stability ?? 0) >= 62) {
    doSwitchPolicy('regimeTrack', 'technocracy');
  } else if (norm === 'tax_haven' && year >= 2015 && st.policies?.regimeTrack === 'commune' && Number(st.pc ?? 0) >= 6) {
    doSwitchPolicy('regimeTrack', 'parliament');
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
