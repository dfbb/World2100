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
  WORLD_VAULT_MIN_STREAK,
  WORLD_VAULT_MIN_PRESTIGE,
  WORLD_VAULT_MAX_DEBT,
  compileCausalGraph,
  getTechCostDiscount,
  getTechUpgradeCost,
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

function roundDelta(val) {
  const n = Number(Number(val).toFixed(4));
  return Object.is(n, -0) ? 0 : n;
}

function formatSynergyEntry(s) {
  const deltas = {};
  if (s?.deltas && typeof s.deltas === 'object') {
    for (const [k, v] of Object.entries(s.deltas)) {
      if (Number.isFinite(v) && v !== 0) {
        const rounded = roundDelta(v);
        if (rounded !== 0) deltas[k] = rounded;
      }
    }
  }
  return {
    id: s.id,
    labelKey: `synergy.${s.id}`,
    positive: Boolean(s.positive),
    deltas,
  };
}

/**
 * Diff active causal-graph synergies between two country states, preserving
 * `{ id, positive }` and attaching `labelKey` and rule metric `deltas`.
 * @param {object} beforeState
 * @param {object} afterState
 * @returns {{ gainedSynergies: Array<{ id: string, labelKey: string, positive: boolean, deltas: Record<string, number> }>, lostSynergies: Array<{ id: string, labelKey: string, positive: boolean, deltas: Record<string, number> }> }}
 */
export function diffSynergies(beforeState, afterState) {
  const before = CAUSAL_GRAPH.evalSynergies(beforeState || {});
  const after = CAUSAL_GRAPH.evalSynergies(afterState || {});
  const beforeIds = new Set(before.map((s) => s.id));
  const afterIds = new Set(after.map((s) => s.id));

  return {
    gainedSynergies: after
      .filter((s) => !beforeIds.has(s.id))
      .map(formatSynergyEntry),
    lostSynergies: before
      .filter((s) => !afterIds.has(s.id))
      .map(formatSynergyEntry),
  };
}

/**
 * Summarize a synergy diff into a compact inline badge descriptor (no DOM, i18n keys only).
 * @param {Array<{ id: string, positive: boolean, deltas?: Record<string, number> }>} gainedSynergies
 * @param {Array<{ id: string, positive: boolean, deltas?: Record<string, number> }>} lostSynergies
 * @returns {null | { kind: 'gain_pos'|'gain_neg'|'clear_neg'|'lose_pos'|'mixed', tone: 'pos'|'neg'|'mixed', labelKey: string, gainedPosCount: number, gainedNegCount: number, lostPosCount: number, lostNegCount: number, netDeltas: Array<{ metric: string, value: number }>, primaryId: string }}
 */
export function buildSynergyBadge(gainedSynergies, lostSynergies) {
  const gained = Array.isArray(gainedSynergies) ? gainedSynergies : [];
  const lost = Array.isArray(lostSynergies) ? lostSynergies : [];
  if (gained.length === 0 && lost.length === 0) return null;

  let gainedPosCount = 0;
  let gainedNegCount = 0;
  let lostPosCount = 0;
  let lostNegCount = 0;
  let firstGainedPos = null;
  let firstGainedNeg = null;
  let firstLostPos = null;
  let firstLostNeg = null;
  const totals = {};

  for (const s of gained) {
    if (s.positive) {
      gainedPosCount += 1;
      if (!firstGainedPos) firstGainedPos = s.id;
    } else {
      gainedNegCount += 1;
      if (!firstGainedNeg) firstGainedNeg = s.id;
    }
    if (s.deltas && typeof s.deltas === 'object') {
      for (const [metric, val] of Object.entries(s.deltas)) {
        if (Number.isFinite(val)) totals[metric] = (totals[metric] || 0) + val;
      }
    }
  }

  for (const s of lost) {
    if (s.positive) {
      lostPosCount += 1;
      if (!firstLostPos) firstLostPos = s.id;
    } else {
      lostNegCount += 1;
      if (!firstLostNeg) firstLostNeg = s.id;
    }
    if (s.deltas && typeof s.deltas === 'object') {
      for (const [metric, val] of Object.entries(s.deltas)) {
        if (Number.isFinite(val)) totals[metric] = (totals[metric] || 0) - val;
      }
    }
  }

  const hasGood = gainedPosCount > 0 || lostNegCount > 0;
  const hasBad = gainedNegCount > 0 || lostPosCount > 0;

  let kind;
  let tone;
  let primaryId;
  if (hasGood && hasBad) {
    kind = 'mixed';
    tone = 'mixed';
    primaryId = firstGainedNeg || firstGainedPos || firstLostPos || firstLostNeg;
  } else if (gainedPosCount > 0) {
    kind = 'gain_pos';
    tone = 'pos';
    primaryId = firstGainedPos;
  } else if (lostNegCount > 0) {
    kind = 'clear_neg';
    tone = 'pos';
    primaryId = firstLostNeg;
  } else if (gainedNegCount > 0) {
    kind = 'gain_neg';
    tone = 'neg';
    primaryId = firstGainedNeg;
  } else {
    kind = 'lose_pos';
    tone = 'neg';
    primaryId = firstLostPos;
  }

  const netDeltas = Object.entries(totals)
    .map(([metric, raw]) => ({ metric, value: roundDelta(raw) }))
    .filter((d) => d.value !== 0)
    .sort((a, b) => (
      Math.abs(b.value) - Math.abs(a.value)
      || b.value - a.value
      || a.metric.localeCompare(b.metric)
    ))
    .slice(0, 2);

  return {
    kind,
    tone,
    labelKey: `policy.synergy_badge.${kind}`,
    gainedPosCount,
    gainedNegCount,
    lostPosCount,
    lostNegCount,
    netDeltas,
    primaryId,
  };
}

export function collectFactionAffinities(slot, optionId) {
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
 * Return the compact world_vault offshore trust ramp hint when tax_haven + neutral
 * meets prestige/debt requirements but taxHavenStreak is still below WORLD_VAULT_MIN_STREAK.
 * @param {object} st
 * @returns {null | { id: 'world_vault', labelKey: 'policy.world_vault_ramp', labelParams: { cur: number, need: number }, cur: number, need: number }}
 */
export function buildWorldVaultRampHint(st) {
  const state = st && typeof st === 'object' ? st : {};
  if (state.policies?.budgetFocus !== 'tax_haven' || state.policies?.diploStance !== 'neutral') {
    return null;
  }
  const rawStreak = Number(state.taxHavenStreak ?? 0);
  const streak = Number.isFinite(rawStreak) ? Math.max(0, Math.floor(rawStreak)) : 0;
  if (streak >= WORLD_VAULT_MIN_STREAK) return null;
  const prestige = Number(state.prestige ?? 50);
  const debt = Number(state.cumulativeDebt ?? 0);
  const debtHighStreak = Number(state.debtHighStreak ?? 0);
  if (
    !Number.isFinite(prestige)
    || !Number.isFinite(debt)
    || !Number.isFinite(debtHighStreak)
    || prestige < WORLD_VAULT_MIN_PRESTIGE
    || debt >= WORLD_VAULT_MAX_DEBT
    || debtHighStreak !== 0
  ) {
    return null;
  }
  const cur = Math.min(streak, WORLD_VAULT_MIN_STREAK);
  return {
    id: 'world_vault',
    labelKey: 'policy.world_vault_ramp',
    labelParams: { cur, need: WORLD_VAULT_MIN_STREAK },
    cur,
    need: WORLD_VAULT_MIN_STREAK,
  };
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
  const synergyBadge = isCurrent || isCompleted
    ? null
    : buildSynergyBadge(gainedSynergies, lostSynergies);
  const isVaultPolicyOption = (slot === 'budgetFocus' && optionId === 'tax_haven')
    || (slot === 'diploStance' && optionId === 'neutral');
  const worldVaultRamp = isVaultPolicyOption ? buildWorldVaultRampHint(nextState) : null;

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
    synergyBadge,
    worldVaultRamp,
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
  const baseTreasuryCost = isMax ? 0 : Number(track.treasuryCostByLevel?.[level] ?? 0);
  const discount = isMax ? 0 : getTechCostDiscount(state);
  const discountPct = discount > 0 ? Math.round(discount * 100) : 0;
  const treasuryCost = isMax ? 0 : getTechUpgradeCost(state, trackId);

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
  const synergyBadge = isMax ? null : buildSynergyBadge(gainedSynergies, lostSynergies);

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
    baseTreasuryCost,
    discount,
    discountPct,
    treasuryCost,
    passiveDeltas,
    gainedSynergies,
    lostSynergies,
    synergyBadge,
  };
}

/**
 * Build a compact inline badge descriptor for a tech track row (always visible, no hover needed).
 * Covers Era wave unlock year (`minYear` read dynamically from TECH_TRACKS), next-level synergy
 * diff preview, currently enabled synergies, and secret projects unlocked at the next level.
 * @param {object} st
 * @param {string} techId
 */
export function buildTechBriefBadge(st, techId) {
  const track = TECH_TRACKS[techId] || null;
  if (!track) return null;

  const state = st && typeof st === 'object' ? st : {};
  const year = Number(state.year ?? 2000);
  const model = buildTechBriefModel(state, techId);
  const unlockEra = Number(track.unlockEra ?? 1);
  const minYear = Number(track.minYear ?? 2000);
  const eraWave = unlockEra === 2 && minYear > 2026 ? 2 : 1;
  const isEraLocked = year < minYear;
  const lockedUntilYear = isEraLocked ? minYear : null;
  const yearsUntilUnlock = isEraLocked ? Math.max(0, minYear - year) : 0;

  let activeSynergies = [];
  if (model.level > 0) {
    const withoutTrack = {
      ...state,
      techLevels: {
        ...(state.techLevels || {}),
        [techId]: 0,
      },
    };
    activeSynergies = diffSynergies(withoutTrack, state).gainedSynergies;
  }

  const unlocksProjects = [];
  if (model.status !== 'max') {
    const secretOpts = POLICY_SLOTS.secretProject?.options || {};
    for (const [optId, optDef] of Object.entries(secretOpts)) {
      if (optId === 'none') continue;
      if (hasEntry(state.wonders, optId)) continue;
      if (optDef?.requiredTech?.[techId] === model.nextLevel) {
        unlocksProjects.push(optId);
      }
    }
  }

  let kind = null;
  let labelKey = null;
  let labelParams = {};
  if (model.status === 'max') {
    kind = 'max';
  } else if (lockedUntilYear !== null) {
    kind = 'era_locked';
    labelKey = 'tech.badge.locked_year';
    labelParams = { year: lockedUntilYear };
  } else if (model.synergyBadge) {
    kind = model.synergyBadge.kind;
    labelKey = model.synergyBadge.labelKey;
  } else if (model.status === 'ready') {
    kind = 'ready';
    labelKey = 'tech.badge.ready';
  }

  const discountBadge = model.status !== 'max' && model.discountPct > 0
    ? {
        labelKey: 'policy.tech_discount_badge',
        labelParams: { pct: model.discountPct },
        pct: model.discountPct,
      }
    : null;

  return {
    trackId: techId,
    status: model.status,
    kind,
    labelKey,
    labelParams,
    unlockEra,
    minYear,
    eraWave,
    lockedUntilYear,
    yearsUntilUnlock,
    level: model.level,
    nextLevel: model.nextLevel,
    maxLevel: model.maxLevel,
    baseTreasuryCost: model.baseTreasuryCost,
    treasuryCost: model.treasuryCost,
    discountPct: model.discountPct,
    discountBadge,
    synergyBadge: model.synergyBadge,
    activeSynergies,
    unlocksProjects,
  };
}

/**
 * Build a pure consequence model for spending swiss black money, matching main.js spendBlackMoney.
 * Reads `state.swissCooldownUntil` defensively for 2-year black-money cooldown gating.
 * @param {object} st
 * @param {string|null} [factionId]
 * @param {number} [amount]
 */
export function buildSwissBriefModel(st, factionId = null, amount = 8) {
  const state = st && typeof st === 'object' ? st : {};
  const cost = Number(amount);
  const currentSwiss = Number(state.swissFund ?? 0);
  const rawCooldownUntil = Number(state.swissCooldownUntil ?? 0);
  const rawYear = Number(state.year ?? 0);
  const cooldownRemaining = Number.isFinite(rawCooldownUntil) && Number.isFinite(rawYear)
    ? Math.max(0, rawCooldownUntil - rawYear)
    : 0;

  let status = 'insufficient_swiss';
  if (cooldownRemaining > 0) {
    status = 'cooldown';
  } else if (Number.isFinite(cost) && cost > 0 && currentSwiss >= cost) {
    status = 'ready';
  }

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
    cooldownRemaining,
    status,
    immediateDeltas,
    targetFactionId,
    factionGain,
  };
}
