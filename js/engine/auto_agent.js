/**
 * Automated executive agent for 8x autoplay, peer nations, and headless Monte Carlo runs.
 * Supports strategies: 'random' | 'tech' | 'military' | 'tax_haven' | 'balanced' | 'expansion' | 'targeted'.
 * Strictly logic-only: zero display prose or hardcoded Chinese strings.
 */

import { makeRng } from '../rng.js';
import { POLICY_SLOTS, SMALL_NATION_POP_THRESHOLD } from '../data/factions.js';
import { TECH_TRACKS, TECH_TRACK_IDS, isTechTrackUnlocked } from '../data/techs.js';
import { getTechUpgradeCost } from '../data/causal_graph.js';
import {
  applyEffects,
  switchPolicy,
  spendSwissFund,
  canEnactUbi,
  enactUbiPolicy,
  canAccelerateSecretProject,
  accelerateSecretProject,
} from './sim.js';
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
};

const TECH_PRIORITY_BY_STRATEGY = {
  tech: ['ai', 'fusion', 'interstellar', 'space', 'biotech', 'robotics'],
  military: ['robotics', 'ai', 'space', 'interstellar', 'fusion', 'biotech'],
  expansion: ['robotics', 'ai', 'biotech', 'space', 'interstellar', 'fusion'],
  tax_haven: ['ai', 'biotech', 'fusion', 'robotics', 'space', 'interstellar'],
  balanced: ['fusion', 'ai', 'biotech', 'robotics', 'space', 'interstellar'],
  targeted: ['ai', 'biotech', 'fusion', 'space', 'interstellar', 'robotics'],
};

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

function hasSeaLevelFlag(st) {
  return hasFlag(st, 'cloud_nation') || hasFlag(st, 'digital_ark') || hasFlag(st, 'super_seawall') || hasFlag(st, 'floating_city');
}

function scoreOption(st, world, opt, strategy, rng) {
  const weights = STRATEGY_WEIGHTS[strategy] || STRATEGY_WEIGHTS.balanced;
  const effects = opt.effects || {};
  let score = 0;

  // Immediate metric & resource deltas
  for (const [k, w] of Object.entries(weights)) {
    if (Number.isFinite(effects[k])) {
      score += effects[k] * w;
    }
  }
  if (Number.isFinite(effects.gdpMul)) score += effects.gdpMul * 120;
  if (Number.isFinite(effects.le)) score += effects.le * 1.4;

  // Discounted boomerang inertia awareness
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

  // Costs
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

  // Tech track & singularity bonuses
  if (opt.techLevels) {
    for (const [track, lvlDelta] of Object.entries(opt.techLevels)) {
      const mult = strategy === 'tech' || strategy === 'targeted' ? 14 : 9;
      score += Number(lvlDelta || 0) * mult;
      if (track === 'interstellar' && strategy === 'tech') score += 8;
    }
  }
  if (opt.claimSingularity) {
    score += strategy === 'tech' || strategy === 'expansion' || strategy === 'targeted'
      ? 45
      : (strategy === 'military' ? 0 : 28);
  }
  if (Array.isArray(opt.addWonders) && opt.addWonders.length > 0 && strategy !== 'military') {
    score += opt.addWonders.length * 20;
  }

  // Sea-level existential survival priority for low-lying islands
  const setFlags = new Set(opt.setFlags || effects.addFlags || []);
  if (st?.seaLevelRisk && !hasSeaLevelFlag(st)) {
    if (setFlags.has('cloud_nation') || setFlags.has('digital_ark')) {
      score += Number(st?.treasury ?? 0) < 30 ? 90 : 75;
    } else if (setFlags.has('super_seawall')) {
      score += Number(st?.treasury ?? 0) >= 30 ? 85 : 65;
    } else if (setFlags.has('floating_city')) {
      score += Number(st?.tech ?? 0) >= 65 ? 88 : 60;
    }
  }

  // Existential crisis mitigation
  if (Number(st?.stability ?? 50) < 30 && Number.isFinite(effects.stability)) {
    score += effects.stability * 2.5;
  }
  if (Number(st?.liberty ?? 50) < 28 && Number.isFinite(effects.liberty)) {
    score += effects.liberty * 2.4;
  }
  if (Number(st?.cumulativeDebt ?? 0) > 120 && Number.isFinite(effects.treasury)) {
    score += effects.treasury * 1.6;
  }

  // Active faction ultimatum rescue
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

  // Strategy tags on option if provided
  if (opt.strategyTag === strategy) score += 10;
  if (strategy === 'targeted' && world?.targetStrategy && opt.strategyTag === world.targetStrategy) {
    score += 18;
  }

  // Deterministic tie-breaker jitter
  score += rng.float(0, 0.25);
  return score;
}

/**
 * Choose an option for an event given an executive strategy.
 * @param {object} st
 * @param {object} [world]
 * @param {object} ev
 * @param {'random'|'tech'|'military'|'tax_haven'|'balanced'|'expansion'|'targeted'} [strategy='balanced']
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
  for (let i = 0; i < pool.length; i++) {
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

function tryUpgradeTechTracks(st, year, strategy, rng) {
  if (year < 2026 || Number(st?.treasury ?? 0) < 42) return;
  if (strategy === 'random' && !rng.chance(0.04)) return;

  const order = strategy === 'random'
    ? [...TECH_TRACK_IDS].sort(() => rng.float(-1, 1))
    : (TECH_PRIORITY_BY_STRATEGY[strategy] || TECH_PRIORITY_BY_STRATEGY.balanced);

  const reserve = strategy === 'tech' || strategy === 'targeted' ? 18 : (strategy === 'military' ? 24 : 28);
  const maxUpgrades = (strategy === 'random' || strategy === 'military') ? 1 : 2;
  let upgrades = 0;
  for (let i = 0; i < order.length && upgrades < maxUpgrades; i++) {
    const trackId = order[i];
    if (!isTechTrackUnlocked(trackId, year)) continue;
    const lvl = Number(st.techLevels?.[trackId] ?? 0);
    const track = TECH_TRACKS[trackId];
    if (!track || lvl >= track.maxLevel) continue;
    if (strategy === 'random' && lvl >= 2 && !rng.chance(0.2)) continue;
    if (strategy === 'military' && i >= 3) continue;
    if (trackId === 'robotics' && lvl === 2 && strategy !== 'random' && !hasFlag(st, 'ubi')) {
      if (canEnactUbi(st).ok) {
        enactUbiPolicy(st);
      }
      if (!hasFlag(st, 'ubi') && !hasFlag(st, 'at_war')) {
        continue;
      }
    }
    const reqTech = track.minTechByLevel[lvl];
    const cost = getTechUpgradeCost(st, trackId);
    if (Number(st.tech ?? 0) >= reqTech && Number(st.treasury ?? 0) >= cost + reserve) {
      applyEffects(st, { treasury: -cost, techTrack: { [trackId]: 1 } });
      upgrades += 1;
    }
  }
}

function pickDesiredBudgetFocus(st, strategy, rng) {
  if (strategy === 'random') {
    if (!rng.chance(0.14)) return null;
    return rng.pick(Object.keys(POLICY_SLOTS.budgetFocus.options));
  }
  if (Number(st.cumulativeDebt ?? 0) > 130) {
    return st.policies?.diploStance === 'neutral' ? 'tax_haven' : 'balanced';
  }
  if (Number(st.economy ?? 50) < 38) return 'industry';
  switch (strategy) {
    case 'tech':
      return Number(st.treasury ?? 0) >= 24 ? 'tech_gamble' : 'balanced';
    case 'military':
      return Number(st.treasury ?? 0) >= 16 ? 'military' : 'industry';
    case 'expansion':
      return Number(st.economy ?? 50) >= 42 && Number(st.treasury ?? 0) >= 24 ? 'military' : 'industry';
    case 'tax_haven':
      return 'tax_haven';
    case 'targeted': {
      const isSmall = Number(st.initPop ?? st.pop ?? 0) < SMALL_NATION_POP_THRESHOLD;
      if (isSmall) return Number(st.treasury ?? 0) >= 26 ? 'tech_gamble' : 'tax_haven';
      return Number(st.treasury ?? 0) >= 26 ? 'tech_gamble' : 'industry';
    }
    case 'balanced':
    default:
      if (Number(st.happiness ?? 50) < 42 && Number(st.treasury ?? 0) >= 28) return 'welfare';
      if (Number(st.economy ?? 50) < 52) return 'industry';
      return 'balanced';
  }
}

function pickDesiredDiploStance(st, strategy, rng) {
  if (strategy === 'random') {
    if (!rng.chance(0.07)) return null;
    return rng.pick(Object.keys(POLICY_SLOTS.diploStance.options));
  }
  switch (strategy) {
    case 'tax_haven':
      return 'neutral';
    case 'expansion':
      return 'expansion';
    case 'military':
      return Number(st.military ?? 50) >= 70 && Number(st.stability ?? 50) >= 48 ? 'expansion' : 'wolf_diplomacy';
    case 'tech':
    case 'targeted':
      return st.hasNukes ? 'neutral' : 'ally_bloc';
    case 'balanced':
    default:
      return Number(st.prestige ?? 50) < 40 ? 'ally_bloc' : 'neutral';
  }
}

function pickDesiredSecretProject(st, year, strategy, rng) {
  if (year < 2020 || st.policies?.secretProject !== 'none') return null;
  const levels = st.techLevels || {};
  const wonders = st.wonders instanceof Set ? st.wonders : new Set(st.wonders || []);
  const regime = st.policies?.regimeTrack;
  const diplo = st.policies?.diploStance;

  const projOpts = POLICY_SLOTS.secretProject.options;
  const spaceElevatorMinYear = projOpts.space_elevator.minYear ?? 2034;
  const aiOverlordMinYear = projOpts.ai_overlord.minYear ?? 2026;
  const immortalityMinYear = projOpts.immortality.minYear ?? 2026;
  const starArkMinYear = projOpts.star_ark.minYear ?? 2060;

  if (strategy === 'random') {
    if (!rng || !rng.chance(0.05)) return null;
    const candidates = [];
    if (!st.hasNukes && Number(st.treasury ?? 0) >= 35) candidates.push('nuke');
    if (year >= spaceElevatorMinYear && (levels.space ?? 0) >= 2 && !wonders.has('space_elevator')) candidates.push('space_elevator');
    if (year >= aiOverlordMinYear && (levels.ai ?? 0) >= 3 && !wonders.has('ai_overlord')) candidates.push('ai_overlord');
    if (year >= immortalityMinYear && (levels.biotech ?? 0) >= 2 && !wonders.has('immortality') && regime !== 'oligarchy') candidates.push('immortality');
    if (year >= starArkMinYear && (levels.interstellar ?? 0) >= 2 && !wonders.has('star_ark')) candidates.push('star_ark');
    return candidates.length > 0 ? rng.pick(candidates) : null;
  }

  if (strategy === 'military' || strategy === 'expansion') {
    if (!st.hasNukes && diplo !== 'ally_bloc' && Number(st.treasury ?? 0) >= 35) {
      return 'nuke';
    }
    if (strategy === 'military' && year >= 2032 && st.hasNukes) {
      if (year >= aiOverlordMinYear && (levels.ai ?? 0) >= 3 && !wonders.has('ai_overlord')) return 'ai_overlord';
      if (year >= spaceElevatorMinYear && (levels.space ?? 0) >= 2 && !wonders.has('space_elevator')) return 'space_elevator';
    }
    return null;
  }

  if (year >= starArkMinYear && (levels.interstellar ?? 0) >= 2 && !wonders.has('star_ark')) {
    return 'star_ark';
  }
  if (year >= spaceElevatorMinYear && (levels.space ?? 0) >= 2 && !wonders.has('space_elevator')) {
    if (strategy === 'tech' || strategy === 'balanced' || strategy === 'targeted') {
      return 'space_elevator';
    }
  }
  if (year >= aiOverlordMinYear && (levels.ai ?? 0) >= 3 && !wonders.has('ai_overlord')) {
    return 'ai_overlord';
  }
  if (year >= immortalityMinYear && (levels.biotech ?? 0) >= 2 && !wonders.has('immortality') && regime !== 'oligarchy') {
    return 'immortality';
  }
  return null;
}

/**
 * Maintain tech upgrades, 4 policy slots, and emergency faction stabilization via sim.js interfaces.
 * @param {object} st
 * @param {object} [world]
 * @param {'random'|'tech'|'military'|'tax_haven'|'balanced'|'expansion'|'targeted'} [strategy='balanced']
 * @param {object} [rng]
 */
export function autoMaintainPolicies(st, world = {}, strategy = 'balanced', rng = null) {
  if (!st || st.dead) return;
  const safeRng = resolveRng(st, rng);
  const year = Number(st.year ?? world?.year ?? 2000);

  // 1. Tech track investments (2026+)
  tryUpgradeTechTracks(st, year, strategy, safeRng);

  // 2. Policy slots respecting PC & cooldown gates inside switchPolicy()
  const desiredBudget = pickDesiredBudgetFocus(st, strategy, safeRng);
  if (desiredBudget && st.policies?.budgetFocus !== desiredBudget) {
    switchPolicy(st, 'budgetFocus', desiredBudget);
  }

  const desiredDiplo = pickDesiredDiploStance(st, strategy, safeRng);
  if (desiredDiplo && st.policies?.diploStance !== desiredDiplo) {
    switchPolicy(st, 'diploStance', desiredDiplo);
  }

  // Optional regime transition only when stable & high PC (or exploratory in random mode)
  if (strategy === 'random' && year >= 2010 && Number(st.pc ?? 0) >= 6 && safeRng.chance(0.025)) {
    const regimes = Object.keys(POLICY_SLOTS.regimeTrack.options);
    const pickRegime = safeRng.pick(regimes);
    if (pickRegime && st.policies?.regimeTrack !== pickRegime) {
      switchPolicy(st, 'regimeTrack', pickRegime);
    }
  } else if (strategy === 'tech' && year >= 2020 && st.policies?.regimeTrack !== 'technocracy' && Number(st.pc ?? 0) >= 7 && Number(st.stability ?? 0) >= 62) {
    switchPolicy(st, 'regimeTrack', 'technocracy');
  } else if (strategy === 'tax_haven' && year >= 2015 && st.policies?.regimeTrack === 'commune' && Number(st.pc ?? 0) >= 6) {
    switchPolicy(st, 'regimeTrack', 'parliament');
  }

  const desiredProject = pickDesiredSecretProject(st, year, strategy, safeRng);
  if (desiredProject) {
    switchPolicy(st, 'secretProject', desiredProject);
  }

  // 2b. Late-game PC + treasury sink: rush active secret project when flush
  if (
    strategy !== 'random'
    && Number(st.pc ?? 0) >= 8
    && Number(st.treasury ?? 0) >= 90
    && st.policies?.secretProject
    && st.policies.secretProject !== 'none'
    && canAccelerateSecretProject(st).ok
  ) {
    accelerateSecretProject(st);
  }

  // 3. Covert ultimatum relief using swissFund when crisis threatens collapse (aligned with player rule: 8 swiss -> +14 approval)
  if (st.activeUltimatums && Object.keys(st.activeUltimatums).length > 0) {
    const shouldSpend = strategy !== 'random' || safeRng.chance(0.28);
    const ledgerLen = Array.isArray(st.secretLedger) ? st.secretLedger.length : 0;
    const maxLedger = strategy === 'random' ? 8 : 4;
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
  } else if (strategy === 'random' && Number(st.swissFund ?? 0) >= 12 && safeRng.chance(0.05)) {
    const spent = spendSwissFund(st, 4, 'agent.covert_lobby');
    if (spent.ok) {
      applyEffects(st, { stability: 1 });
    }
  }
}
