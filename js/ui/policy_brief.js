/**
 * Pure, zero-DOM consequence & official role model for policies, tech tracks, and swiss slush fund.
 */

import {
  POLICY_SLOTS,
  REGIME_DEFS,
  FACTION_PAIRS,
  SMALL_NATION_POP_THRESHOLD,
} from '../data/factions.js';
import {
  POLICY_CAUSAL_EFFECTS,
  compileCausalGraph,
} from '../data/causal_graph.js';
import {
  TECH_TRACKS,
  isTechTrackUnlocked,
} from '../data/techs.js';
import { ANNUAL_REVENUE_BASE } from '../engine/sim.js';

const CAUSAL_GRAPH = compileCausalGraph();

const BUDGET_ROLE_MAP = {
  military: 'military',
  tech_gamble: 'tech',
};

const SECRET_ROLE_MAP = {
  nuke: 'military',
  none: 'interior',
};

function hasEntry(collection, item) {
  if (!collection) return false;
  if (typeof collection.has === 'function') return Boolean(collection.has(item));
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function toDeltaList(record) {
  if (!record || typeof record !== 'object') return [];
  const out = [];
  for (const [key, value] of Object.entries(record)) {
    if (Number.isFinite(value) && value !== 0) {
      out.push({ key, value });
    }
  }
  return out;
}

function diffSynergies(beforeState, afterState) {
  const before = CAUSAL_GRAPH.evalSynergies(beforeState || {});
  const after = CAUSAL_GRAPH.evalSynergies(afterState || {});
  const beforeIds = new Set(before.map((s) => s.id));
  const afterIds = new Set(after.map((s) => s.id));

  return {
    gainedSynergies: after
      .filter((s) => !beforeIds.has(s.id))
      .map((s) => ({ id: s.id, positive: Boolean(s.positive) })),
    lostSynergies: before
      .filter((s) => !afterIds.has(s.id))
      .map((s) => ({ id: s.id, positive: Boolean(s.positive) })),
  };
}

function collectFactionAffinities(slot, optionId) {
  const affinities = [];
  for (const pair of FACTION_PAIRS) {
    for (const def of [pair.leftDef, pair.rightDef]) {
      const weight = def?.policyAffinities?.[slot]?.[optionId];
      if (Number.isFinite(weight) && weight !== 0) {
        affinities.push({
          id: def.id,
          weight,
          dir: weight > 0 ? 'up' : 'down',
          strong: Math.abs(weight) >= 1.2,
        });
      }
    }
  }
  affinities.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight) || b.weight - a.weight);
  return affinities.slice(0, 4);
}

/**
 * Resolve which cabinet official speaks for a given policy slot option.
 * @param {string} slot
 * @param {string} optionId
 * @returns {'finance'|'military'|'tech'|'diplomacy'|'interior'|'broker'}
 */
export function resolvePolicyOfficialRole(slot, optionId) {
  if (slot === 'budgetFocus') return BUDGET_ROLE_MAP[optionId] || 'finance';
  if (slot === 'diploStance') return 'diplomacy';
  if (slot === 'regimeTrack') return 'interior';
  if (slot === 'secretProject') return SECRET_ROLE_MAP[optionId] || 'tech';
  return 'interior';
}

/**
 * Compute effective PC cost for switching a policy slot, matching sim.switchPolicy.
 * @param {object|string} slotDef
 * @param {object} st
 * @returns {number}
 */
export function computePolicyPcCost(slotDef, st) {
  const def = typeof slotDef === 'string' ? POLICY_SLOTS[slotDef] : slotDef;
  if (!def) return 0;
  let pcCost = Number(def.pcCost ?? 0);
  const discount = Number(def.smallNationPcDiscount ?? 0);
  if (discount > 0 && st && typeof st === 'object') {
    const isSmall = Number(st.initPop ?? st.pop ?? 0) < SMALL_NATION_POP_THRESHOLD;
    const currentPowerRank = Number(st.powerRank ?? st.initPowerRank ?? 999);
    if (isSmall && currentPowerRank > 10) {
      pcCost = Math.max(0, pcCost - discount);
    }
  }
  return pcCost;
}

/**
 * Format a numeric delta with an explicit leading sign (except zero).
 * @param {number} val
 * @returns {string}
 */
export function formatSignedNumber(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return '0';
  const rounded = Number(n.toFixed(4));
  if (rounded === 0) return '0';
  return rounded > 0 ? `+${rounded}` : `${rounded}`;
}

/**
 * Build a pure consequence & gate-status model for switching to a policy option.
 * @param {object} st
 * @param {string} slot
 * @param {string} optionId
 * @param {object} [opts]
 */
export function buildPolicyBriefModel(st, slot, optionId, opts = {}) {
  const state = st && typeof st === 'object' ? st : {};
  const slotDef = POLICY_SLOTS[slot] || null;
  const optDef = slotDef?.options?.[optionId] || null;

  const year = Number(state.year ?? 2000);
  const minYear = Number(optDef?.minYear ?? 2000);
  const pcCost = computePolicyPcCost(slotDef, state);
  const currentPc = Number(state.pc ?? 0);

  const cooldownYears = Number(slotDef?.cooldownYears ?? 0);
  const cooldownUntil = Number(state.diploCooldownUntil ?? state.cooldowns?.[slot] ?? 0);
  const cooldownRemaining = cooldownYears > 0 ? Math.max(0, cooldownUntil - year) : 0;

  const missingTechs = [];
  if (optDef?.requiredTech) {
    for (const [track, required] of Object.entries(optDef.requiredTech)) {
      const current = Number(state.techLevels?.[track] ?? 0);
      if (current < required) {
        missingTechs.push({ track, required, current });
      }
    }
  }

  const isCurrent = state.policies?.[slot] === optionId;
  const isCompleted = slot === 'secretProject'
    && optionId !== 'none'
    && ((optionId === 'nuke' && Boolean(state.hasNukes)) || hasEntry(state.wonders, optionId));

  let status = 'ready';
  if (isCurrent) {
    status = 'current';
  } else if (isCompleted) {
    status = 'already_completed';
  } else if (year < minYear) {
    status = 'era_locked';
  } else if (missingTechs.length > 0) {
    status = 'tech_locked';
  } else if (cooldownRemaining > 0) {
    status = 'cooldown';
  } else if (currentPc < pcCost) {
    status = 'insufficient_pc';
  }

  const blockReason = status === 'current' || status === 'ready' ? null : status;
  const annualDeltas = toDeltaList(POLICY_CAUSAL_EFFECTS?.[slot]?.[optionId]);

  const regimeDef = slot === 'regimeTrack' ? (REGIME_DEFS[optionId] || null) : null;
  const pcRecovery = regimeDef ? Number(regimeDef.pcRecovery ?? 2) : null;

  let taxEfficiency = null;
  if (regimeDef && Number.isFinite(regimeDef.treasuryEfficiency)) {
    const annualDelta = Math.round(ANNUAL_REVENUE_BASE * (regimeDef.treasuryEfficiency - 1));
    if (annualDelta !== 0) {
      taxEfficiency = {
        pct: Math.round(regimeDef.treasuryEfficiency * 100),
        annualDelta,
      };
    }
  }

  const birthBonus = slot === 'budgetFocus' && optionId === 'welfare' ? 1.5 : null;

  let transitionPain = null;
  const painYears = Number(slotDef?.transitionPainYears ?? 0);
  if (regimeDef && painYears > 0 && regimeDef.transitionPainDeltas) {
    const painDeltas = toDeltaList(regimeDef.transitionPainDeltas);
    if (painDeltas.length > 0) {
      transitionPain = { years: painYears, deltas: painDeltas };
    }
  }

  const duration = Number(optDef?.durationYears ?? 0);
  const projectDurationYears = slot === 'secretProject' && optionId !== 'none' && duration > 0
    ? duration
    : null;

  const rawProgress = Math.max(0, Math.min(100, Math.round(Number(state.secretProgress ?? 0))));
  const resetProgressPct = Boolean(slotDef?.resetOnSwitch) && !isCurrent && rawProgress > 0
    ? rawProgress
    : 0;

  const logsNukeLedger = slot === 'secretProject' && optionId === 'nuke';
  const factionAffinities = collectFactionAffinities(slot, optionId);

  const nextState = {
    ...state,
    policies: {
      ...(state.policies || {}),
      [slot]: optionId,
    },
  };
  const { gainedSynergies, lostSynergies } = diffSynergies(state, nextState);

  void opts;

  return {
    kind: 'policy',
    role: resolvePolicyOfficialRole(slot, optionId),
    slot,
    optionId,
    labelKey: optDef?.labelKey || `policy.${slot}.${optionId}`,
    quipKey: `policy.quip.${slot}.${optionId}`,
    status,
    blockReason,
    pcCost,
    currentPc,
    cooldownYears,
    cooldownRemaining,
    minYear,
    missingTechs,
    annualDeltas,
    pcRecovery,
    taxEfficiency,
    birthBonus,
    transitionPain,
    projectDurationYears,
    resetProgressPct,
    logsNukeLedger,
    factionAffinities,
    gainedSynergies,
    lostSynergies,
  };
}

/**
 * Build a pure consequence & gate-status model for upgrading a tech track.
 * @param {object} st
 * @param {string} trackId
 */
export function buildTechBriefModel(st, trackId) {
  const state = st && typeof st === 'object' ? st : {};
  const track = TECH_TRACKS[trackId] || null;
  const year = Number(state.year ?? 2000);
  const level = Number(state.techLevels?.[trackId] ?? 0);
  const maxLevel = Number(track?.maxLevel ?? 5);
  const isMax = !track || level >= maxLevel;
  const nextLevel = isMax ? maxLevel : level + 1;
  const minYear = Number(track?.minYear ?? 2000);
  const reqTech = isMax ? 0 : Number(track.minTechByLevel?.[level] ?? 0);
  const treasuryCost = isMax ? 0 : Number(track.treasuryCostByLevel?.[level] ?? 0);

  let status = 'ready';
  if (isMax) {
    status = 'max';
  } else if (!isTechTrackUnlocked(trackId, year)) {
    status = 'era_locked';
  } else if (Number(state.tech ?? 0) < reqTech) {
    status = 'tech_low';
  } else if (Number(state.treasury ?? 0) < treasuryCost) {
    status = 'treasury_low';
  }

  const passiveDeltas = toDeltaList(track?.passiveDeltasPerLevel);
  const nextState = isMax
    ? state
    : {
        ...state,
        techLevels: {
          ...(state.techLevels || {}),
          [trackId]: nextLevel,
        },
      };
  const { gainedSynergies, lostSynergies } = diffSynergies(state, nextState);

  return {
    kind: 'tech',
    role: 'tech',
    trackId,
    labelKey: track?.labelKey || `tech.track.${trackId}`,
    quipKey: 'policy.quip.tech_upgrade',
    level,
    maxLevel,
    nextLevel,
    status,
    minYear,
    reqTech,
    treasuryCost,
    passiveDeltas,
    gainedSynergies,
    lostSynergies,
  };
}

/**
 * Build a pure consequence model for spending swiss black money, matching main.js spendBlackMoney.
 * @param {object} st
 * @param {string|null} [factionId]
 * @param {number} [amount]
 */
export function buildSwissBriefModel(st, factionId = null, amount = 8) {
  const state = st && typeof st === 'object' ? st : {};
  const cost = Number(amount);
  const currentSwiss = Number(state.swissFund ?? 0);
  const status = Number.isFinite(cost) && cost > 0 && currentSwiss >= cost
    ? 'ready'
    : 'insufficient_swiss';

  const factions = state.factions && typeof state.factions === 'object' ? state.factions : {};
  const isTargeted = Boolean(factionId && factionId in factions);

  let targetFactionId = null;
  let factionGain = 0;
  let immediateDeltas = [];

  if (isTargeted) {
    targetFactionId = factionId;
    factionGain = 14;
  } else {
    const lowest = Object.entries(factions).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
    if (lowest) {
      targetFactionId = lowest;
      factionGain = 10;
      immediateDeltas = [{ key: 'stability', value: 2 }];
    }
  }

  return {
    kind: 'swiss',
    role: 'broker',
    factionId,
    quipKey: 'policy.quip.swiss_spend',
    cost,
    currentSwiss,
    status,
    immediateDeltas,
    targetFactionId,
    factionGain,
  };
}
