/**
 * World 2100 — Headless JS Multi-Build Balance Calibration & Gate Suite (sim-v3.9 §9.5).
 *
 * Drives 11 core differentiated build archetypes + 3 control baselines (aligned with sim/agents.py)
 * OR the built-in `js/engine/auto_agent.js` executive agent across a 6-stratum sample of UN nations
 * WITH all 506 authored / 5,476 expanded narrative events enabled (`classroomMode = false`).
 *
 * Usage:
 *   node scripts/sim_headless.mjs                    # default full sweep (1,188 core + 108 ctrl = 1,296 runs)
 *   node scripts/sim_headless.mjs --mode quick       # quick sweep (396 core + 54 ctrl = 450 runs)
 *   node scripts/sim_headless.mjs --mode full        # full sweep (1,188 core + 108 ctrl = 1,296 runs, 36 nations)
 *   node scripts/sim_headless.mjs --mode all193      # all 193 UN nations × 11 core + 3 ctrl (1 seed = 2,702 runs)
 *   node scripts/sim_headless.mjs --driver auto_agent --mode quick
 *   node scripts/sim_headless.mjs --no-events --mode quick
 *   node scripts/sim_headless.mjs --per-group 5 --seeds 3 --workers 4
 *   node scripts/sim_headless.mjs --json             # print compact JSON summary after table
 *   node scripts/sim_headless.mjs --json path.json   # write JSON summary to file
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../js/data/countries_193.js';
import { histVal } from '../js/data/world_history.js';
import { CARDS_BY_ID, PILLARS, VICTORY_AXES } from '../js/data/cards_112.js';
import { SIM_BALANCE, SIM_BLOCS } from '../js/data/sim_design.js';
import { ENDINGS, evaluateEnding } from '../js/data/endings.js';
import { POLICY_SLOTS } from '../js/data/factions.js';
import {
  EVENT_DELTA_SCALE,
  FACTION_COUP_SCALE,
  createCountryState,
  stepCountryYear,
  switchPolicy,
  spendSwissFund,
  applyEffects,
  hasSeaLevelSurvival,
} from '../js/engine/sim.js';
import {
  createWorldState,
  stepWorldYear,
  syncCountryStateIntoNation,
  applyPendingPeerSync,
  refreshRankings,
  createWorldNewsHandler,
} from '../js/engine/world_sim.js';
import { createPeers, stepPeersYear } from '../js/engine/peers.js';
import {
  pickYearlyEvents,
  resolveEventOption,
  applyAmbientLog,
} from '../js/engine/event_runner.js';
import { chooseAutoOption, autoMaintainPolicies } from '../js/engine/auto_agent.js';
import {
  canDraftPillar,
  drawThreeOptions,
  activateCard,
  deriveCardMods,
} from '../js/engine/card_draft.js';
import {
  getWorldGeo,
  hasCoastalAccess,
  getArmyReachable,
  getMilitaryReachable,
  isSameBlocOrVassal,
  wouldCreateCycle,
  computeFreeVassalSlots,
  canExecuteStrategicAction,
  executeStrategicAction,
  foundNewBloc,
} from '../js/engine/geopolitics.js';
import { computePublicMoodGrid } from '../js/engine/mood.js';

const __filename = fileURLToPath(import.meta.url);

const FORMAL_VICTORY_LABELS = Object.freeze([...VICTORY_AXES, 'bloc']);
const BASELINE_BLOC_IDS = Object.freeze(SIM_BLOCS.map((b) => b.id));
const BASELINE_BLOC_SET = new Set(BASELINE_BLOC_IDS);

const STRATUM_ANCHORS = Object.freeze({
  top20: ['USA', 'CHN', 'DEU', 'JPN', 'IND', 'FRA', 'RUS', 'BRA'],
  mid: ['TUR', 'POL', 'THA', 'ARG', 'VNM', 'ZAF', 'COL', 'EGY'],
  small: ['ARM', 'CRI', 'EST', 'URY', 'GEO', 'BWA', 'LTU', 'JOR'],
  oil: ['SAU', 'NOR', 'ARE', 'NGA', 'KAZ', 'QAT', 'OMN', 'AZE'],
  island: ['SGP', 'GBR', 'AUS', 'NZL', 'ISL', 'MDV', 'FJI', 'CUB'],
  landlocked: ['CHE', 'AUT', 'ETH', 'KAZ', 'MNG', 'BOL', 'RWA', 'UZB'],
});

const DEFAULT_RARITY_BONUS = Object.freeze({
  common: 0.0,
  uncommon: 0.25,
  rare: 0.55,
  legendary: 0.85,
});

const SEA_LEVEL_CARD_IDS = new Set([
  's_deep_sea_dome',
  's_zero_carbon_dome',
  's_space_elevator',
  's_star_ark',
  'd_eden_charter',
]);

/**
 * 11 core build archetypes + 3 control baselines mirrored strictly from sim/agents.py.
 * Each profile interacts exclusively through public JS engine APIs (no hidden bonuses).
 */
export const AGENT_PROFILES = Object.freeze([
  {
    id: 'science_singularity',
    targetVictory: 'science',
    eventStrategy: 'science',
    budget: 'tech_gamble',
    diplo: 'ally_bloc',
    preferredRegime: 'technocracy',
    pillarPriority: ['tech', 'secret', 'domestic', 'diplomacy'],
    axisWeights: { science: 5.2, economic: 1.5, diplomatic: 0.8, utopia: 0.6, domination: -0.4 },
    laneWeights: { compute: 4.2, space: 3.0, energy: 2.2, wonder: 4.0, wonder_prep: 2.4 },
    coupEagerness: 0.0,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: true,
    wantsIndependence: true,
    wantsMediation: false,
    highRisk: false,
  },
  {
    id: 'science_open_bio',
    targetVictory: 'science',
    eventStrategy: 'science',
    budget: 'tech_gamble',
    diplo: 'ally_bloc',
    preferredRegime: 'parliament',
    pillarPriority: ['tech', 'domestic', 'secret', 'diplomacy'],
    axisWeights: { science: 5.6, utopia: 1.4, diplomatic: 1.4, economic: 0.8, domination: -1.2 },
    laneWeights: { open_sci: 4.8, biotech: 5.2, wonder: 3.8, wonder_prep: 2.4, oasis: 0.6 },
    coupEagerness: 0.0,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: true,
    wantsIndependence: true,
    wantsMediation: true,
    highRisk: false,
  },
  {
    id: 'dom_navy',
    targetVictory: 'domination',
    eventStrategy: 'domination',
    budget: 'military',
    diplo: 'expansion',
    preferredRegime: 'strongman',
    pillarPriority: ['diplomacy', 'tech', 'secret', 'domestic'],
    axisWeights: { domination: 5.4, economic: 1.4, science: 0.6, diplomatic: -0.3, utopia: -0.8 },
    laneWeights: { naval: 5.0, miltech: 3.6, vassal: 3.6, deterrence: 2.6, state: 1.8 },
    coupEagerness: 0.35,
    strikeEagerness: 0.92,
    preferDomain: 'navy',
    wantsBlocFound: true,
    wantsBlocJoin: false,
    wantsIndependence: true,
    wantsMediation: false,
    highRisk: true,
  },
  {
    id: 'dom_army',
    targetVictory: 'domination',
    eventStrategy: 'domination',
    budget: 'military',
    diplo: 'expansion',
    preferredRegime: 'strongman',
    pillarPriority: ['diplomacy', 'tech', 'domestic', 'secret'],
    axisWeights: { domination: 5.4, economic: 1.2, science: 0.5, diplomatic: -0.4, utopia: -0.8 },
    laneWeights: { land: 5.0, miltech: 3.6, vassal: 3.6, state: 2.2, deterrence: 2.4 },
    coupEagerness: 0.35,
    strikeEagerness: 0.92,
    preferDomain: 'army',
    wantsBlocFound: true,
    wantsBlocJoin: false,
    wantsIndependence: true,
    wantsMediation: false,
    highRisk: true,
  },
  {
    id: 'dom_coup',
    targetVictory: 'domination',
    eventStrategy: 'military',
    budget: 'tax_haven',
    diplo: 'wolf_diplomacy',
    preferredRegime: 'oligarchy',
    pillarPriority: ['secret', 'diplomacy', 'domestic', 'tech'],
    axisWeights: { domination: 4.8, economic: 2.2, science: 0.7, diplomatic: 0.2, utopia: -0.8 },
    laneWeights: { covert: 5.0, vassal: 4.5, econ_ops: 2.6, finance: 2.0, deterrence: 2.0 },
    coupEagerness: 0.95,
    strikeEagerness: 0.14,
    preferDomain: 'auto',
    wantsBlocFound: true,
    wantsBlocJoin: false,
    wantsIndependence: true,
    wantsMediation: false,
    highRisk: true,
  },
  {
    id: 'econ_tax_haven',
    targetVictory: 'economic',
    eventStrategy: 'economic',
    budget: 'tax_haven',
    diplo: 'neutral',
    preferredRegime: 'parliament',
    pillarPriority: ['domestic', 'secret', 'diplomacy', 'tech'],
    axisWeights: { economic: 5.4, science: 1.2, utopia: 0.8, diplomatic: 0.6, domination: -0.5 },
    laneWeights: { finance: 4.8, econ_ops: 3.6, broker: 3.5, energy: 1.5 },
    coupEagerness: 0.0,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: false,
    wantsIndependence: true,
    wantsMediation: false,
    useTaxPingpong: true,
    highRisk: false,
  },
  {
    id: 'econ_industry',
    targetVictory: 'economic',
    eventStrategy: 'economic',
    budget: 'industry',
    diplo: 'ally_bloc',
    preferredRegime: 'technocracy',
    pillarPriority: ['domestic', 'tech', 'diplomacy', 'secret'],
    axisWeights: { economic: 5.2, science: 1.8, diplomatic: 0.9, domination: 0.4, utopia: 0.2 },
    laneWeights: { industry: 4.8, energy: 3.4, robotics: 3.2, land: 1.6, bloc: 1.6 },
    coupEagerness: 0.0,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: true,
    wantsIndependence: true,
    wantsMediation: false,
    highRisk: false,
  },
  {
    id: 'econ_leverage',
    targetVictory: 'economic',
    eventStrategy: 'economic',
    budget: 'industry',
    diplo: 'neutral',
    preferredRegime: 'oligarchy',
    pillarPriority: ['domestic', 'diplomacy', 'tech', 'secret'],
    axisWeights: { economic: 5.0, domination: 1.0, science: 1.2, diplomatic: 0.4, utopia: 0.0 },
    laneWeights: { finance: 3.8, industry: 3.8, econ_ops: 3.2, broker: 2.2 },
    coupEagerness: 0.0,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: false,
    wantsIndependence: true,
    wantsMediation: false,
    highRisk: true,
  },
  {
    id: 'diplo_bloc_leader',
    targetVictory: 'bloc',
    eventStrategy: 'bloc',
    budget: 'balanced',
    diplo: 'ally_bloc',
    preferredRegime: 'parliament',
    pillarPriority: ['diplomacy', 'domestic', 'secret', 'tech'],
    axisWeights: { diplomatic: 4.4, economic: 2.2, domination: 1.4, science: 1.2, utopia: 0.8 },
    laneWeights: { bloc: 6.6, diplo_ops: 3.8, state: 2.4, vassal: 2.4, open_sci: 1.6 },
    coupEagerness: 0.18,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: true,
    wantsIndependence: true,
    wantsMediation: true,
    highRisk: false,
  },
  {
    id: 'diplo_mediator',
    targetVictory: 'diplomatic',
    eventStrategy: 'diplomatic',
    budget: 'balanced',
    diplo: 'ally_bloc',
    preferredRegime: 'parliament',
    pillarPriority: ['diplomacy', 'secret', 'domestic', 'tech'],
    axisWeights: { diplomatic: 6.0, utopia: 1.8, economic: 1.0, science: 0.9, domination: -1.8 },
    laneWeights: { bloc: 2.4, diplo_ops: 5.2, broker: 3.0, open_sci: 2.6, state: 2.0 },
    coupEagerness: 0.0,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: true,
    wantsIndependence: true,
    wantsMediation: true,
    highRisk: false,
  },
  {
    id: 'utopia_green',
    targetVictory: 'utopia',
    eventStrategy: 'utopia',
    budget: 'welfare',
    diplo: 'neutral',
    preferredRegime: 'commune',
    pillarPriority: ['domestic', 'tech', 'secret', 'diplomacy'],
    axisWeights: { utopia: 6.0, diplomatic: 1.6, science: 1.0, economic: 0.9, domination: -1.8 },
    laneWeights: { oasis: 5.8, biotech: 1.9, energy: 2.8, wonder_prep: 2.4, wonder: 2.6 },
    coupEagerness: 0.0,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: false,
    wantsIndependence: true,
    wantsMediation: true,
    highRisk: false,
  },
  // Control baselines (excluded from core 11 build entropy, mirroring sim/metrics.py)
  {
    id: 'adaptive_pivot',
    targetVictory: 'any',
    eventStrategy: 'balanced',
    budget: 'balanced',
    diplo: 'ally_bloc',
    preferredRegime: 'parliament',
    pillarPriority: ['tech', 'domestic', 'diplomacy', 'secret'],
    axisWeights: { science: 3.8, economic: 2.4, diplomatic: 2.2, utopia: 2.2, domination: 1.6 },
    laneWeights: { compute: 2.4, industry: 2.2, bloc: 2.4, oasis: 2.2, covert: 1.6 },
    coupEagerness: 0.0,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: true,
    wantsIndependence: true,
    wantsMediation: true,
    adaptivePivot: true,
    isControl: true,
    highRisk: false,
  },
  {
    id: 'balanced_greedy',
    targetVictory: 'any',
    eventStrategy: 'balanced',
    budget: 'balanced',
    diplo: 'ally_bloc',
    preferredRegime: null,
    pillarPriority: ['domestic', 'tech', 'diplomacy', 'secret'],
    axisWeights: { science: 1.0, domination: 1.0, economic: 1.0, diplomatic: 1.0, utopia: 1.0 },
    laneWeights: {},
    coupEagerness: 0.0,
    strikeEagerness: 0.0,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: true,
    wantsIndependence: true,
    wantsMediation: false,
    greedyRaw: true,
    isControl: true,
    highRisk: false,
  },
  {
    id: 'random_draft',
    targetVictory: 'any',
    eventStrategy: 'random',
    budget: 'balanced',
    diplo: 'neutral',
    preferredRegime: null,
    pillarPriority: ['tech', 'domestic', 'diplomacy', 'secret'],
    axisWeights: {},
    laneWeights: {},
    coupEagerness: 0.02,
    strikeEagerness: 0.01,
    preferDomain: 'auto',
    wantsBlocFound: false,
    wantsBlocJoin: false,
    wantsIndependence: true,
    wantsMediation: false,
    randomPick: true,
    isControl: true,
    highRisk: false,
  },
]);

const AGENTS_BY_ID = Object.freeze(Object.fromEntries(AGENT_PROFILES.map((a) => [a.id, a])));
export const CORE_BUILD_IDS = Object.freeze(AGENT_PROFILES.filter((a) => !a.isControl).map((a) => a.id));
export const CONTROL_BUILD_IDS = Object.freeze(AGENT_PROFILES.filter((a) => a.isControl).map((a) => a.id));
export const HIGH_RISK_BUILD_IDS = new Set(AGENT_PROFILES.filter((a) => !a.isControl && a.highRisk).map((a) => a.id));
export const STEADY_BUILD_IDS = new Set(AGENT_PROFILES.filter((a) => !a.isControl && !a.highRisk).map((a) => a.id));

const AUTO_AGENT_CORE_STRATEGIES = Object.freeze([
  'science',
  'domination',
  'economic',
  'diplomatic',
  'utopia',
  'bloc',
  'balanced',
]);
const AUTO_AGENT_HIGH_RISK = new Set(['domination', 'military', 'expansion']);

const BUDGET_KEYS = Object.freeze(Object.keys(POLICY_SLOTS.budgetFocus.options));

let cachedLandComponents = null;

function getLandComponents() {
  if (cachedLandComponents) return cachedLandComponents;
  const geo = getWorldGeo();
  const n = geo.countries.length;
  const comp = new Int16Array(n);
  comp.fill(-1);
  let nextComp = 0;
  const queue = [];
  for (let i = 0; i < n; i += 1) {
    if (comp[i] >= 0 || geo.countries[i].isIsland || geo.countries[i].supercontinent === 'oceania') {
      continue;
    }
    const cid = nextComp++;
    comp[i] = cid;
    queue.length = 0;
    queue.push(i);
    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      const nbs = geo.landNeighbors[cur];
      for (let j = 0; j < nbs.length; j += 1) {
        const nb = nbs[j];
        if (comp[nb] >= 0 || geo.countries[nb].isIsland) continue;
        comp[nb] = cid;
        queue.push(nb);
      }
    }
  }
  cachedLandComponents = comp;
  return comp;
}

/**
 * Independent strict contiguous land-only 0-1 BFS verifier (reference oracle).
 * Never seeds from islands or overseas covert-coup vassals.
 */
function strictContiguousLandBfs(geoState, attIdx, extraHops = 0, armyOverride = null, ignoreNationBonus = false) {
  const out = new Set();
  const geo = getWorldGeo();
  const attMeta = geo.countries[attIdx];
  const attNation = geoState.nations[attIdx];
  if (!attMeta || !attNation || attNation.status !== 'active' || attMeta.isIsland) {
    return out;
  }
  const rawArmy = armyOverride !== null ? Number(armyOverride) : Number(attNation.army);
  const nationBonus = ignoreNationBonus ? 0 : Math.max(0, Math.trunc(Number(attNation.landHopsBonus || 0)));
  const maxHops = 1
    + (rawArmy >= SIM_BALANCE.geopolitics.ARMY_TWO_HOP_THRESHOLD ? 1 : 0)
    + Math.max(0, Math.trunc(Number(extraHops || 0)))
    + nationBonus;

  const owned = new Set();
  for (const vi of geoState.vassalsOf[attIdx] || []) {
    if (geoState.nations[vi]?.status === 'active') owned.add(vi);
  }

  const best = new Int16Array(geo.countries.length);
  best.fill(999);
  best[attIdx] = 0;
  const qNode = [attIdx];
  const qDist = [0];
  let head = 0;
  while (head < qNode.length) {
    const cur = qNode[head];
    const dist = qDist[head];
    head += 1;
    if (dist >= maxHops) continue;
    const nbs = geo.landNeighbors[cur];
    for (let i = 0; i < nbs.length; i += 1) {
      const nb = nbs[i];
      const nbMeta = geo.countries[nb];
      if (nb === attIdx || !nbMeta || nbMeta.isIsland) continue;
      if (nbMeta.supercontinent !== attMeta.supercontinent) continue;
      if (geoState.nations[nb]?.status !== 'active') continue;
      const isOwned = owned.has(nb);
      const nd = dist + (isOwned ? 0 : 1);
      if (nd <= maxHops && nd < best[nb]) {
        best[nb] = nd;
        if (!isOwned) out.add(nb);
        qNode.push(nb);
        qDist.push(nd);
      }
    }
  }
  return out;
}

function countVassalCycles(geoState) {
  const n = geoState.nations.length;
  const state = new Uint8Array(n); // 0=unvisited, 1=visiting, 2=done
  let cycles = 0;
  for (let i = 0; i < n; i += 1) {
    if (state[i] !== 0) continue;
    let cur = i;
    const trail = [];
    while (cur >= 0 && cur < n && state[cur] === 0) {
      state[cur] = 1;
      trail.push(cur);
      cur = Number.isInteger(geoState.nations[cur]?.overlordIdx)
        ? geoState.nations[cur].overlordIdx
        : -1;
    }
    if (cur >= 0 && cur < n && state[cur] === 1) {
      cycles += 1;
    }
    for (let k = 0; k < trail.length; k += 1) {
      state[trail[k]] = 2;
    }
  }
  return cycles;
}

export function getStratifiedSample(perGroup = 4) {
  const picked = [];
  const seen = new Set();
  for (const [stratum, isos] of Object.entries(STRATUM_ANCHORS)) {
    let cnt = 0;
    for (const iso3 of isos) {
      if (COUNTRIES_BY_ISO3[iso3] && !seen.has(iso3)) {
        picked.push({ iso3, stratum });
        seen.add(iso3);
        cnt += 1;
        if (cnt >= perGroup) break;
      }
    }
  }
  return picked;
}

function hasFlag(st, key) {
  const f = st?.flags;
  if (!f) return false;
  if (f instanceof Set) return f.has(key);
  if (Array.isArray(f)) return f.includes(key);
  return Boolean(f[key]);
}

function scoreCardForArchetype(card, agent, ctx) {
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

function stepArchetypeTurn(st, world, baseAgent, pivotState, rng, audit) {
  if (!st || st.dead) return;
  const gs = world.geoState;
  const geo = getWorldGeo();
  const pIdx = geo.idxByIso3[st.iso3];
  const pn = gs.nations[pIdx];
  const meta = geo.countries[pIdx];
  const year = Number(st.year ?? 2000);
  const techCap = year < SIM_BALANCE.timeline.ERA2_YEAR ? 100 : 200;
  const onNews = createWorldNewsHandler(world, year);

  let cardMods = deriveCardMods(st.ownedCards || []);

  // Adaptive pivot control mirrors sim/engine.py:440-459
  if (baseAgent.adaptivePivot && !pivotState.pivotedId && (year >= 2034 || (st.ownedCards?.length || 0) >= 5)) {
    const axc = cardMods.axisPickCounts || {};
    const candScores = {
      science: Number(axc.science || 0) * 3.0 + (st.tech - 45) * 0.08,
      economic: Number(axc.economic || 0) * 3.0 + (st.economy - 45) * 0.08,
      diplomatic: Number(axc.diplomatic || 0) * 3.0 + (st.prestige - 45) * 0.08,
      utopia: Number(axc.utopia || 0) * 3.0 + (st.happiness + st.ecology - 95) * 0.05,
      domination: Number(axc.domination || 0) * 3.0 + (st.military - 45) * 0.07,
    };
    let bestAx = 'science';
    let bestVal = -Infinity;
    for (const [ax, val] of Object.entries(candScores)) {
      if (val > bestVal) {
        bestVal = val;
        bestAx = ax;
      }
    }
    const pivotMap = {
      science: 'science_singularity',
      economic: 'econ_industry',
      diplomatic: 'diplo_mediator',
      utopia: 'utopia_green',
      domination: st.treasury > 40 ? 'dom_coup' : (meta.isCoastal ? 'dom_navy' : 'dom_army'),
    };
    pivotState.pivotedId = pivotMap[bestAx];
  }
  const agent = pivotState.pivotedId ? AGENTS_BY_ID[pivotState.pivotedId] : baseAgent;

  // 1. Baseline policy maintenance (3 slots via switchPolicy)
  if (agent.randomPick) {
    if (rng.chance(0.08) && Number(st.pc ?? 0) >= 1) {
      const nextB = rng.pick(BUDGET_KEYS);
      if (nextB && nextB !== st.policies?.budgetFocus) {
        switchPolicy(st, 'budgetFocus', nextB);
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
      switchPolicy(st, 'budgetFocus', desiredBudget);
    }
    if (agent.diplo && st.policies?.diploStance !== agent.diplo) {
      switchPolicy(st, 'diploStance', agent.diplo);
    }
    if (
      agent.preferredRegime
      && st.policies?.regimeTrack !== agent.preferredRegime
      && year >= 2002
      && Number(st.pc ?? 0) >= 5
      && Number(st.stability ?? 0) >= 48
    ) {
      switchPolicy(st, 'regimeTrack', agent.preferredRegime);
    }
  }

  // Only draft & run strategic actions from year 2001 onward (matches js/main.js loop timing)
  if (year < 2001) return;

  // 2. Active 1-of-3 card draft across 4 pillars (at most 1 pick per year)
  const coastalPort = hasCoastalAccess(gs, pIdx);
  const blocId = pn.blocId ?? st.blocId ?? null;
  const playerBloc = blocId && gs.blocs[blocId]?.active ? gs.blocs[blocId] : null;
  const geoCtx = {
    isCoastal: coastalPort,
    hasCoastalAccess: coastalPort,
    isIsland: Boolean(meta.isIsland),
    isLandlocked: !coastalPort,
    blocId,
  };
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
    const optionIds = drawThreeOptions(st, pillar, geoCtx, rng);
    if (!optionIds || optionIds.length === 0) continue;

    let pickedId;
    if (agent.randomPick) {
      pickedId = optionIds[rng.int(0, optionIds.length)];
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
        const sc = scoreCardForArchetype(card, agent, scoreCtx) + rng.float(-0.18, 0.18);
        if (sc > bestScore) {
          bestScore = sc;
          bestId = cid;
        }
      }
      pickedId = bestId;
    }

    const inTop2Bloc = Boolean(playerBloc && Number(playerBloc.rank) > 0 && Number(playerBloc.rank) <= 2);
    const isBlocLeader = Boolean(playerBloc && playerBloc.leaderIdx === pIdx);
    const isVassal = pn.overlordIdx >= 0;
    const res = activateCard(st, pickedId, {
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
      blocFounderChoice: (inTop2Bloc && !agent.wantsBlocFound) ? 'stay' : 'found',
      onFoundBloc: () => {
        const bid = foundNewBloc(gs, pIdx, rng, { force: true, onNews, year });
        if (bid) {
          st.customBlocFounded = true;
          st.blocId = bid;
        }
      },
    });
    if (res.ok) {
      audit.draftCount += 1;
      audit.lastDraftYear = year;
      if (res.starArkClaimed) {
        world.singularityStarArk = st.iso3;
        if (!world.singularityHolders) {
          world.singularityHolders = { agi: null, superhuman: null, starArk: null };
        }
        world.singularityHolders.starArk = st.iso3;
        if (gs.singularityStarArk == null) gs.singularityStarArk = st.iso3;
      }
      cardMods = deriveCardMods(st.ownedCards || []);
    }
    break;
  }

  // 3. Strategic geopolitical & fiscal actions (public API only)
  // 3a. Break free if vassalized
  if (pn.overlordIdx >= 0 && agent.wantsIndependence && canExecuteStrategicAction('break_free', st, gs, {}, cardMods).ok) {
    executeStrategicAction('break_free', st, gs, {}, rng, onNews, cardMods);
  }

  // 3b. Join bloc when unaligned
  if (agent.wantsBlocJoin && pn.blocId === null && pn.overlordIdx < 0 && canExecuteStrategicAction('join_bloc', st, gs, {}, cardMods).ok) {
    executeStrategicAction('join_bloc', st, gs, {}, rng, onNews, cardMods);
  }

  // 3b2. Bloc specialist strategic realignment & summit
  if (agent.targetVictory === 'bloc') {
    if (canExecuteStrategicAction('switch_bloc', st, gs, {}, cardMods).ok) {
      executeStrategicAction('switch_bloc', st, gs, {}, rng, onNews, cardMods);
    }
    if (canExecuteStrategicAction('bloc_summit', st, gs, { isAi: true }, cardMods).ok) {
      executeStrategicAction('bloc_summit', st, gs, { isAi: true }, rng, onNews, cardMods);
    }
  }

  // 3c. Found brand-new bloc
  if (agent.wantsBlocFound && canExecuteStrategicAction('found_bloc', st, gs, {}, cardMods).ok) {
    const stayInTop = agent.id === 'diplo_bloc_leader' && pn.blocId && gs.blocs[pn.blocId]?.rank <= 2;
    if (!stayInTop) {
      executeStrategicAction('found_bloc', st, gs, {}, rng, onNews, cardMods);
    }
  }

  // 3d. Diplomatic mediation
  if (agent.wantsMediation && canExecuteStrategicAction('mediate', st, gs, {}, cardMods).ok) {
    executeStrategicAction('mediate', st, gs, {}, rng, onNews, cardMods);
  }

  // 3e. Military puppet strike OR covert coup instigation
  const curVassals = (gs.vassalsOf[pIdx] || []).filter((vi) => gs.nations[vi]?.status === 'active').length;
  const rank = pn.powerRank > 0 ? pn.powerRank : 193;
  const freeSlots = computeFreeVassalSlots(rank, cardMods.mods || {});
  if (pn.overlordIdx < 0 && curVassals < freeSlots + 2) {
    let didOp = false;
    if (
      agent.strikeEagerness > 0
      && st.treasury >= SIM_BALANCE.vassal.VASSAL_BASE_STRIKE_COST_TREASURY + 8
      && st.pc >= 2
      && rng.chance(agent.strikeEagerness * 0.52)
    ) {
      const extraHops = Math.max(0, Math.trunc(Number(cardMods.mods?.land_hops || 0)));
      // Sync live projection fields onto geo nation view via getMilitaryReachable / strict check
      const prevArmy = pn.army;
      const prevNavy = pn.navy;
      pn.army = st.army;
      pn.navy = st.navy;
      const { army: armyT, navy: navyT } = getMilitaryReachable(gs, pIdx, extraHops);
      pn.army = prevArmy;
      pn.navy = prevNavy;

      let domain = null;
      if (agent.preferDomain === 'navy' && navyT.size > 0) domain = 'navy';
      else if (agent.preferDomain === 'army' && armyT.size > 0) domain = 'army';
      else if (navyT.size > 0 && (st.navy >= st.army || armyT.size === 0)) domain = 'navy';
      else if (armyT.size > 0) domain = 'army';

      if (domain) {
        const pool = domain === 'navy' ? navyT : armyT;
        let bestTarget = null;
        let bestGap = Infinity;
        for (const ti of pool) {
          const tn = gs.nations[ti];
          if (
            !tn
            || tn.status !== 'active'
            || tn.overlordIdx === pIdx
            || tn.hasNukes
            || isSameBlocOrVassal(gs, pIdx, ti)
            || wouldCreateCycle(gs, pIdx, ti)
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
          if (canExecuteStrategicAction('military_strike', st, gs, payload, cardMods).ok) {
            if (domain === 'army') {
              audit.playerArmyStrikes += 1;
              const comps = getLandComponents();
              const oracle = strictContiguousLandBfs(gs, pIdx, extraHops, st.army, true);
              if (
                meta.isIsland
                || geo.countries[bestTarget.idx].isIsland
                || comps[pIdx] < 0
                || comps[pIdx] !== comps[bestTarget.idx]
                || !oracle.has(bestTarget.idx)
              ) {
                audit.crossSeaArmyHops += 1;
              }
            }
            const res = executeStrategicAction('military_strike', st, gs, payload, rng, onNews, cardMods);
            if (res.ok) didOp = true;
          }
        }
      }
    }

    if (!didOp && agent.coupEagerness > 0 && st.pc >= 2 && rng.chance(agent.coupEagerness * 0.55)) {
      const swissCd = Number(st.swissCooldownUntil || 0);
      const useSwiss = st.swissFund >= SIM_BALANCE.vassal.VASSAL_BASE_COUP_COST_SWISS && year >= swissCd;
      const canTreasury = st.treasury >= SIM_BALANCE.vassal.VASSAL_BASE_COUP_COST_TREASURY + 8;
      if (useSwiss || canTreasury) {
        let bestTarget = null;
        let bestScore = Infinity;
        for (let i = 0; i < gs.nations.length; i += 1) {
          const tn = gs.nations[i];
          if (
            !tn
            || tn.status !== 'active'
            || i === pIdx
            || tn.overlordIdx === pIdx
            || tn.hasNukes
            || isSameBlocOrVassal(gs, pIdx, i)
            || wouldCreateCycle(gs, pIdx, i)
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
          if (canExecuteStrategicAction('coup_vassal', st, gs, payload, cardMods).ok) {
            executeStrategicAction('coup_vassal', st, gs, payload, rng, onNews, cardMods);
          }
        }
      }
    }
  }

  // 3e2. Aggressive sovereign bond leverage for econ_leverage
  if (agent.id === 'econ_leverage' && year >= 2022 && year % 4 === 0 && st.cumulativeDebt < 195) {
    if (canExecuteStrategicAction('issue_bond', st, gs, {}, cardMods).ok) {
      executeStrategicAction('issue_bond', st, gs, {}, rng, onNews, cardMods);
    }
  }

  // 3f. Repeatable Era-2/3 Sovereign Megaproject Cash Sink
  if (!agent.randomPick) {
    const sinkAxis = agent.targetVictory === 'any' ? 'economic' : agent.targetVictory;
    const sinkPayload = { axis: sinkAxis, isAi: true };
    if (canExecuteStrategicAction('sovereign_sink', st, gs, sinkPayload, cardMods).ok) {
      const sres = executeStrategicAction('sovereign_sink', st, gs, sinkPayload, rng, onNews, cardMods);
      if (sres.ok) audit.sinkUses += 1;
    }
  }

  // 4. Covert ultimatum relief using swissFund (same rule as auto_agent.js:745-760)
  if (st.activeUltimatums && Object.keys(st.activeUltimatums).length > 0) {
    const shouldSpend = !agent.randomPick || rng.chance(0.28);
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

function auditOverseasArmyContiguity(geoState, playerIdx, playerExtraHops, playerArmy) {
  const geo = getWorldGeo();
  const comps = getLandComponents();
  let violations = 0;
  let checkedNations = 0;

  // Always audit player nation
  const pGot = getArmyReachable(geoState, playerIdx, playerExtraHops, playerArmy, true);
  const pOracle = strictContiguousLandBfs(geoState, playerIdx, playerExtraHops, playerArmy, true);
  checkedNations += 1;
  for (const ti of pGot) {
    if (!pOracle.has(ti) || geo.countries[ti].isIsland || comps[playerIdx] < 0 || comps[ti] !== comps[playerIdx]) {
      violations += 1;
    }
  }

  // Audit every nation holding at least one overseas (different land component / island) vassal
  for (let i = 0; i < geoState.nations.length; i += 1) {
    if (i === playerIdx) continue;
    const n = geoState.nations[i];
    if (!n || n.status !== 'active') continue;
    const vlist = geoState.vassalsOf[i];
    if (!vlist || vlist.length === 0) continue;
    let hasOverseas = false;
    for (let k = 0; k < vlist.length; k += 1) {
      const vi = vlist[k];
      if (geoState.nations[vi]?.status !== 'active') continue;
      if (geo.countries[i].isIsland || geo.countries[vi].isIsland || comps[i] !== comps[vi]) {
        hasOverseas = true;
        break;
      }
    }
    if (!hasOverseas) continue;
    checkedNations += 1;
    const got = getArmyReachable(geoState, i, 0);
    const oracle = strictContiguousLandBfs(geoState, i, 0);
    for (const ti of got) {
      if (!oracle.has(ti) || geo.countries[ti].isIsland || comps[i] < 0 || comps[ti] !== comps[i]) {
        violations += 1;
      }
    }
  }
  return { violations, checkedNations };
}

export function runSimulatedGame({
  iso3,
  stratum = 'custom',
  agentId = 'science_singularity',
  seed = 101,
  driver = 'archetypes',
  enableEvents = true,
  withPeers = false,
}) {
  const geo = getWorldGeo();
  const comps = getLandComponents();
  const pIdx = geo.idxByIso3[iso3];
  const rootRng = makeRng(seed >>> 0);
  const world = createWorldState(iso3, makeRng(rootRng.int(1, 0x7FFFFFFF)), { classroomMode: false });
  const st = createCountryState(iso3, makeRng(rootRng.int(1, 0x7FFFFFFF)), { classroomMode: false });
  const peers = withPeers ? createPeers(iso3, world, makeRng(rootRng.int(1, 0x7FFFFFFF)), 4) : [];

  const baseAgent = driver === 'archetypes' ? AGENTS_BY_ID[agentId] : null;
  const pivotState = { pivotedId: null };
  const eventStrat = driver === 'archetypes' ? (baseAgent?.eventStrategy || 'balanced') : agentId;

  const audit = {
    draftCount: 0,
    lastDraftYear: 2000,
    sinkUses: 0,
    playerArmyStrikes: 0,
    playerArmyStrikesLogged: 0,
    aiArmyStrikes: 0,
    bfsNationsChecked: 0,
    crossSeaArmyHops: 0,
    annexations: 0,
    vassalCycles: 0,
    nanErrors: 0,
    moodFailures: 0,
    moodChecks: 0,
    singularityViolations: 0,
    gdpCapViolations: 0,
    peerLockViolations: 0,
    era1LockViolations: 0,
    swissLeakViolations: 0,
    onceRepeats: 0,
    kindEventsTotal: 0,
    kindRepeatsUnder8: 0,
    majorEventCount: 0,
    era3Years: 0,
    era3Gt500Years: 0,
    era3PeakTreasury: 0,
    coupResets: 0,
  };

  const firedOnce = new Set();
  const lastKindYear = new Map();
  let seenWorldLogLen = 0;
  let seenHistoryLogLen = 0;
  let deathYear = null;

  const inspectWorldLog = () => {
    const wl = world.worldLog;
    if (!Array.isArray(wl)) return;
    // worldLog can be shifted/capped at WORLD_LOG_LIMIT (240); scan tail safely
    const start = wl.length >= seenWorldLogLen ? seenWorldLogLen : 0;
    for (let i = start; i < wl.length; i += 1) {
      const entry = wl[i];
      if (!entry) continue;
      if (entry._audited) continue;
      entry._audited = true;
      const kind = String(entry.kind || '');
      if (kind.includes('annex') || kind.includes('fallen')) {
        audit.annexations += 1;
      }
      if (kind === 'bloc_vassal_strike' && entry.vars?.mode === 'army') {
        const actorIso = entry.vars.actor ?? entry.actor;
        const targetIso = entry.vars.target ?? entry.target;
        if (actorIso === iso3) audit.playerArmyStrikesLogged += 1;
        else audit.aiArmyStrikes += 1;
        const ai = geo.idxByIso3[actorIso];
        const ti = geo.idxByIso3[targetIso];
        if (
          !Number.isInteger(ai)
          || !Number.isInteger(ti)
          || geo.countries[ai].isIsland
          || geo.countries[ti].isIsland
          || geo.countries[ai].supercontinent !== geo.countries[ti].supercontinent
          || comps[ai] < 0
          || comps[ai] !== comps[ti]
        ) {
          audit.crossSeaArmyHops += 1;
        }
      }
    }
    seenWorldLogLen = wl.length;
  };

  const FINITE_KEYS = [
    'economy', 'happiness', 'liberty', 'stability', 'tech', 'military',
    'army', 'navy', 'intel', 'prestige', 'ecology', 'treasury',
    'cumulativeDebt', 'swissFund', 'gdp', 'pop', 'le', 'pc',
  ];

  for (let targetYear = 2001; targetYear <= 2100; targetYear += 1) {
    const stepRng = makeRng((seed ^ Math.imul(targetYear, 2654435761)) >>> 0);

    if (driver === 'archetypes') {
      stepArchetypeTurn(st, world, baseAgent, pivotState, stepRng, audit);
    } else {
      const prevLastDraft = Number(st.lastDraftYear ?? 2000);
      const prevSinkCd = Number(st.sinkCooldownUntil ?? 0);
      autoMaintainPolicies(st, world, agentId, stepRng);
      const nextLastDraft = Number(st.lastDraftYear ?? 2000);
      if (nextLastDraft > prevLastDraft) {
        audit.draftCount += 1;
        audit.lastDraftYear = nextLastDraft;
      }
      if (Number(st.sinkCooldownUntil ?? 0) > prevSinkCd) {
        audit.sinkUses += 1;
      }
    }

    stepCountryYear(st, {
      ...world.getWorldCtx(iso3),
      year: targetYear,
      rng: stepRng,
    });
    if (withPeers) {
      stepPeersYear(peers, world);
    }
    stepWorldYear(world, st, peers, stepRng);

    const pn = world.nations[iso3];
    st.powerRank = world.powerRankMap[iso3] ?? st.powerRank;
    st.prosperityRank = world.prosperityRankMap[iso3] ?? st.prosperityRank;
    if (pn && pn.status !== 'active' && !st.dead) {
      if (pn.status === 'fallen' || pn.status === 'annexed') {
        audit.annexations += 1;
      }
      st.dead = true;
      st.deathReason = (pn.status === 'nuked' || pn.status === 'submerged') ? pn.status : 'dissolved';
    }
    if (st.deathReason === 'annexed') {
      audit.annexations += 1;
    }
    if (pn) {
      applyPendingPeerSync(st, pn, world.frontierPerCapita);
    }

    // Track faction coup resets in historyLog
    if (Array.isArray(st.historyLog)) {
      for (let i = seenHistoryLogLen; i < st.historyLog.length; i += 1) {
        if (st.historyLog[i]?.kind === 'coup_reset') audit.coupResets += 1;
      }
      seenHistoryLogLen = st.historyLog.length;
    }

    // NaN & non-negative invariants
    for (let i = 0; i < FINITE_KEYS.length; i += 1) {
      if (!Number.isFinite(st[FINITE_KEYS[i]])) audit.nanErrors += 1;
    }
    if (st.gdp <= 0 || st.pop <= 0 || st.treasury < 0 || st.cumulativeDebt < 0 || st.swissFund < 0) {
      audit.nanErrors += 1;
    }

    // Zero-annexation & singularity exclusivity across all 193 nations
    if (world.annexationCount2000_2026 !== 0) audit.annexations += 1;
    const gs = world.geoState;
    let agiCount = 0;
    let supCount = 0;
    for (let i = 0; i < COUNTRIES_193.length; i += 1) {
      const c = COUNTRIES_193[i];
      const wn = world.nations[c.iso3];
      const gn = gs.nations[i];
      if (wn?.status === 'fallen' || wn?.status === 'annexed') audit.annexations += 1;
      if (gn?.status === 'fallen' || gn?.status === 'annexed') audit.annexations += 1;
      if (wn?.status === 'active' && wn.singularityTrack === 'agi') agiCount += 1;
      if (wn?.status === 'active' && wn.singularityTrack === 'superhuman') supCount += 1;
    }
    if (agiCount > 1 || supCount > 1) audit.singularityViolations += 1;
    const agiH = world.singularityHolders?.agi ?? null;
    const supH = world.singularityHolders?.superhuman ?? null;
    if (agiH && world.nations[agiH]?.status !== 'active') audit.singularityViolations += 1;
    if (supH && world.nations[supH]?.status !== 'active') audit.singularityViolations += 1;

    inspectWorldLog();

    // Era 1 historical lock check
    if (targetYear <= 2026) {
      for (const anchor of ['USA', 'CHN', 'JPN', 'DEU']) {
        if (anchor === iso3) continue;
        const an = world.nations[anchor];
        if (an && (an.gdp !== histVal(anchor, 'gdp', targetYear) || an.pop !== histVal(anchor, 'pop', targetYear))) {
          audit.era1LockViolations += 1;
        }
      }
      if (withPeers) {
        for (const p of peers) {
          if (p.state.gdp !== histVal(p.iso3, 'gdp', targetYear) || p.state.pop !== histVal(p.iso3, 'pop', targetYear)) {
            audit.peerLockViolations += 1;
          }
        }
      }
    } else {
      const perCap = st.gdp / Math.max(1, st.pop);
      if (perCap > world.frontierPerCapita * 1.6 + 2) {
        audit.gdpCapViolations += 1;
      }
    }

    // Era 3 treasury tracking (2060..2100)
    if (targetYear >= 2060 && !st.dead) {
      audit.era3Years += 1;
      if (st.treasury > 500) audit.era3Gt500Years += 1;
      if (st.treasury > audit.era3PeakTreasury) audit.era3PeakTreasury = st.treasury;
    }

    // Periodic strict land BFS audit (overseas puppet zero-hop leak check) & vassal cycle check
    if (targetYear % 10 === 0) {
      const cm = deriveCardMods(st.ownedCards || []);
      const extraHops = Math.max(0, Math.trunc(Number(cm.mods?.land_hops || 0)));
      const bfsCheck = auditOverseasArmyContiguity(gs, pIdx, extraHops, st.army);
      audit.crossSeaArmyHops += bfsCheck.violations;
      audit.bfsNationsChecked += bfsCheck.checkedNations;
    }
    if (targetYear % 25 === 0) {
      audit.vassalCycles += countVassalCycles(gs);
    }
    if (targetYear % 20 === 0) {
      audit.moodChecks += 1;
      const grid = computePublicMoodGrid(st, world.getWorldCtx(iso3));
      const pctSum = grid.breakdown.reduce((sum, item) => sum + item.pct, 0);
      if (grid.grid100.length !== 100 || pctSum !== 100 || grid.breakdown.length < 6 || grid.breakdown.length > 8) {
        audit.moodFailures += 1;
      }
    }

    if (st.dead) {
      deathYear = targetYear;
      break;
    }
    if (targetYear >= 2100) {
      break;
    }

    // All 506 authored / 5,476 expanded narrative events
    if (enableEvents) {
      const { majorEvent, logs = [] } = pickYearlyEvents(st, world, stepRng);
      for (let i = 0; i < logs.length; i += 1) {
        applyAmbientLog(st, logs[i]);
      }
      if (logs.length > 0 && pn) {
        syncCountryStateIntoNation(world, st, pn, true);
      }
      if (majorEvent) {
        if (majorEvent.kind !== 'reflect' && majorEvent.type !== 'reflect') {
          audit.majorEventCount += 1;
        }
        if (majorEvent.once) {
          if (firedOnce.has(majorEvent.id)) audit.onceRepeats += 1;
          firedOnce.add(majorEvent.id);
        }
        if (majorEvent.kind) {
          audit.kindEventsTotal += 1;
          const prevY = lastKindYear.get(majorEvent.kind);
          if (prevY !== undefined && targetYear - prevY < 8) {
            audit.kindRepeatsUnder8 += 1;
          }
          lastKindYear.set(majorEvent.kind, targetYear);
        }
        if (Array.isArray(majorEvent.options) && majorEvent.options.length > 0) {
          const picked = chooseAutoOption(st, world, majorEvent, eventStrat, stepRng);
          const preTreasury = st.treasury;
          const preSwiss = st.swissFund;
          const preLedger = st.secretLedger.length;
          const res = resolveEventOption(st, world, majorEvent, picked?.key);
          const swissSpent = Math.max(0, preSwiss - st.swissFund);
          const rawPosTreasury = Math.max(0, Number(picked?.effects?.treasury ?? 0));
          const expectedPosTreasury = rawPosTreasury * EVENT_DELTA_SCALE + 0.05;
          if ((picked?.cost?.swissFund ?? 0) > 0 && res.ok && !res.usedFallback) {
            if (swissSpent > 0 && st.secretLedger.length <= preLedger) audit.swissLeakViolations += 1;
            if (st.treasury > preTreasury + expectedPosTreasury) audit.swissLeakViolations += 1;
          }
          if (res.scandalTriggered && swissSpent > 0 && st.secretLedger.length <= preLedger) {
            audit.swissLeakViolations += 1;
          }
          if (pn) {
            syncCountryStateIntoNation(world, st, pn, true);
            refreshRankings(world);
            st.powerRank = world.powerRankMap[iso3] ?? st.powerRank;
            st.prosperityRank = world.prosperityRankMap[iso3] ?? st.prosperityRank;
          }
          if (st.dead) {
            if (st.deathReason === 'annexed') audit.annexations += 1;
            deathYear = targetYear;
            break;
          }
        }
      }
    }
  }

  // Final cycle, worldLog & mood checks
  audit.vassalCycles += countVassalCycles(world.geoState);
  inspectWorldLog();
  audit.moodChecks += 1;
  const endGrid = computePublicMoodGrid(st, world.getWorldCtx(iso3));
  const endPctSum = endGrid.breakdown.reduce((sum, item) => sum + item.pct, 0);
  if (endGrid.grid100.length !== 100 || endPctSum !== 100) {
    audit.moodFailures += 1;
  }

  const ending = evaluateEnding(st, world.getWorldCtx(iso3));
  const vr = ending.victoryReport;
  if (ending.id === 'annexed' || vr.legacyEndingId === 'annexed') {
    audit.annexations += 1;
  }

  const topBloc = Array.isArray(vr.blocRankings) && vr.blocRankings.length > 0 ? vr.blocRankings[0] : null;
  const acc = st.victoryAcc || {};
  const era3Inflow = Number(acc.era3InflowSum || 0);
  const era3Spent = Number(acc.era3SpentSum || 0);
  const era3Tsr = era3Inflow > 1 ? era3Spent / era3Inflow : 0;
  const totalPicks = Object.values(st.picksByPillar || {}).reduce((s, v) => s + Number(v || 0), 0);
  const lastDraftYear = Number.isFinite(st.lastDraftYear) && st.lastDraftYear >= 2001
    ? st.lastDraftYear
    : audit.lastDraftYear;
  const gs = world.geoState;
  const finalVassals = (gs.vassalsOf[pIdx] || []).filter((vi) => gs.nations[vi]?.status === 'active').length;
  const wondersCount = st.wonders instanceof Set ? st.wonders.size : (Array.isArray(st.wonders) ? st.wonders.length : 0);
  const holdsSingularity = (
    world.singularityHolders?.agi === iso3
    || world.singularityHolders?.superhuman === iso3
    || world.singularityStarArk === iso3
    || gs.singularityAgi === iso3
    || gs.singularitySuperhuman === iso3
    || gs.singularityStarArk === iso3
  );

  return {
    iso3,
    stratum,
    agentId,
    seed,
    isCore: driver === 'archetypes' ? !baseAgent.isControl : true,
    isHighRisk: driver === 'archetypes' ? Boolean(baseAgent.highRisk) : AUTO_AGENT_HIGH_RISK.has(agentId),
    targetVictory: driver === 'archetypes' ? baseAgent.targetVictory : (agentId === 'balanced' ? 'any' : agentId),
    dead: Boolean(st.dead),
    deathYear,
    deathReason: st.deathReason ?? null,
    primaryVictory: vr.primaryVictory,
    leadingAxis: vr.leadingAxis,
    blocVictory: Boolean(vr.blocVictory),
    blocVictoryRole: vr.blocVictoryRole,
    rawOverall: Number(vr.rawOverall ?? 0),
    overallScore: Number(vr.overallScore ?? 0),
    grade: vr.grade,
    endingId: ending.id,
    axisScores: { ...vr.axisScores },
    blocScore: Number(vr.blocScore ?? 0),
    topMargin: Number(vr.topMargin ?? 0),
    topBlocId: topBloc ? topBloc.id : null,
    topBlocIsCustom: Boolean(topBloc?.isCustom),
    topBlocLeader: topBloc ? topBloc.leader : null,
    topBlocMemberShare: topBloc ? Number(topBloc.members || 0) / 193 : 0,
    topBlocUsurped: Number(topBloc?.usurpCount || 0) > 0,
    powerRank: Number(st.powerRank ?? 193),
    prosperityRank: Number(st.prosperityRank ?? 193),
    treasury: Number(st.treasury ?? 0),
    debt: Number(st.cumulativeDebt ?? 0),
    bankruptCount: Number(st.bankruptCount ?? 0),
    stability: Number(st.stability ?? 0),
    tech: Number(st.tech ?? 0),
    wondersCount,
    holdsSingularity,
    totalPicks,
    lastDraftYear,
    era3Tsr,
    finalVassals,
    peakVassals: Number(acc.peakVassals || 0),
    coupsSucceeded: Number(acc.coupsSucceeded || 0),
    puppetsWonWar: Number(acc.puppetsWonWar || 0),
    mediations: Number(acc.mediations || 0),
    blocRank1Changes: Number(gs.blocRank1Changes || 0),
    worldUsurpations: Number(gs.totalUsurpations || 0),
    worldCustomBlocs: Number(gs.customBlocsCreated || 0),
    worldCoups: Number(gs.totalCoups || 0),
    worldStrikes: Number(gs.totalStrikes || 0),
    ...audit,
  };
}

if (!isMainThread && workerData?.__simHeadlessWorker) {
  const { tasks, driver, enableEvents } = workerData;
  const out = [];
  const crashes = [];
  for (let i = 0; i < tasks.length; i += 1) {
    const t = tasks[i];
    try {
      out.push(runSimulatedGame({
        iso3: t.iso3,
        stratum: t.stratum,
        agentId: t.agentId,
        seed: t.seed,
        driver,
        enableEvents,
        withPeers: Boolean(t.withPeers),
      }));
    } catch (err) {
      crashes.push({
        task: t,
        message: err?.message || String(err),
        stack: (err?.stack || '').split('\n').slice(0, 6).join('\n'),
      });
    }
  }
  parentPort.postMessage({ out, crashes });
}

function quantile(sorted, q) {
  if (!sorted || sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function shannonEntropy(countsMap, kTotal = null) {
  const vals = Object.values(countsMap).filter((v) => v > 0);
  const total = vals.reduce((s, v) => s + v, 0);
  if (total <= 0) return { h: 0, hNorm: 0, nEff: 0 };
  let h = 0;
  for (let i = 0; i < vals.length; i += 1) {
    const p = vals[i] / total;
    h -= p * Math.log(p);
  }
  const k = kTotal && kTotal > 1 ? kTotal : Math.max(2, vals.length);
  const hNorm = Math.min(1, h / Math.log(k));
  return {
    h: Number(h.toFixed(4)),
    hNorm: Number(hNorm.toFixed(4)),
    nEff: Number(Math.exp(h).toFixed(2)),
  };
}

function mean(arr) {
  if (!arr || arr.length === 0) return 0;
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function stdev(arr) {
  if (!arr || arr.length < 2) return 0;
  const mu = mean(arr);
  const sq = arr.reduce((s, v) => s + (v - mu) * (v - mu), 0) / (arr.length - 1);
  return Math.sqrt(sq);
}

function round(v, d = 2) {
  const m = 10 ** d;
  return Math.round(v * m) / m;
}

function summarizeResults(results, crashes, meta) {
  const coreRuns = results.filter((r) => r.isCore);
  const coreAlive = coreRuns.filter((r) => !r.dead);
  const nCore = Math.max(1, coreRuns.length);
  const nAlive = Math.max(1, coreAlive.length);

  // Sum global safety invariants across ALL runs (core + controls)
  const sumAll = (k) => results.reduce((s, r) => s + Number(r[k] || 0), 0);
  const totalNan = sumAll('nanErrors');
  const totalMoodFail = sumAll('moodFailures');
  const totalMoodChecks = sumAll('moodChecks');
  const totalAnnex = sumAll('annexations');
  const totalCrossSea = sumAll('crossSeaArmyHops');
  const totalPlayerArmy = Math.max(sumAll('playerArmyStrikes'), sumAll('playerArmyStrikesLogged'));
  const totalAiArmy = sumAll('aiArmyStrikes');
  const totalBfsChecked = sumAll('bfsNationsChecked');
  const totalCycles = sumAll('vassalCycles');
  const totalSingViol = sumAll('singularityViolations');
  const totalGdpCapViol = sumAll('gdpCapViolations');
  const totalEra1LockViol = sumAll('era1LockViolations');
  const totalPeerLockViol = sumAll('peerLockViolations');
  const totalSwissViol = sumAll('swissLeakViolations');
  const totalOnceRep = sumAll('onceRepeats');
  const totalKindEv = sumAll('kindEventsTotal');
  const totalKindUnder8 = sumAll('kindRepeatsUnder8');
  const totalCoupResets = sumAll('coupResets');

  // 6-axis victory distribution (strictly excluding 'score' fallback for H_norm, mirroring sim/metrics.py)
  const formalCounts = Object.fromEntries(FORMAL_VICTORY_LABELS.map((k) => [k, 0]));
  let scoreFallbackCount = 0;
  const collapseCount = coreRuns.length - coreAlive.length;
  for (const r of coreAlive) {
    if (Object.hasOwn(formalCounts, r.primaryVictory)) {
      formalCounts[r.primaryVictory] += 1;
    } else if (r.primaryVictory === 'score') {
      scoreFallbackCount += 1;
    }
  }
  const formalTotal = Object.values(formalCounts).reduce((s, v) => s + v, 0);
  const victoryEntropy = shannonEntropy(formalCounts, 6);
  const victorySharesFormalPct = Object.fromEntries(
    FORMAL_VICTORY_LABELS.map((k) => [k, formalTotal > 0 ? round((formalCounts[k] / formalTotal) * 100, 2) : 0]),
  );
  const victorySharesAllCorePct = {
    ...Object.fromEntries(FORMAL_VICTORY_LABELS.map((k) => [k, round((formalCounts[k] / nCore) * 100, 2)])),
    score: round((scoreFallbackCount / nCore) * 100, 2),
    collapse: round((collapseCount / nCore) * 100, 2),
  };
  const scoreFallbackPctOfAlive = round((scoreFallbackCount / nAlive) * 100, 2);

  // Era 3 treasury overflow (treasury > $500)
  const treasSorted = coreAlive.map((r) => r.treasury).sort((a, b) => a - b);
  const finalGt500Count = coreAlive.filter((r) => r.treasury > 500).length;
  const finalGt500Pct = round((finalGt500Count / nAlive) * 100, 2);
  const era3TotalYears = coreRuns.reduce((s, r) => s + r.era3Years, 0);
  const era3Gt500Years = coreRuns.reduce((s, r) => s + r.era3Gt500Years, 0);
  const era3YearGt500Pct = era3TotalYears > 0 ? round((era3Gt500Years / era3TotalYears) * 100, 2) : 0;
  const era3PeakGt500Count = coreAlive.filter((r) => r.era3PeakTreasury > 500).length;
  const era3PeakGt500Pct = round((era3PeakGt500Count / nAlive) * 100, 2);
  const tsrSorted = coreAlive.map((r) => r.era3Tsr).sort((a, b) => a - b);

  // Last card draft year median (surviving core runs with >= 1 pick)
  const draftYears = coreAlive
    .filter((r) => r.totalPicks > 0 && r.lastDraftYear >= 2001)
    .map((r) => r.lastDraftYear)
    .sort((a, b) => a - b);
  const medianLastDraftYear = round(quantile(draftYears, 0.5), 1);
  const p10LastDraftYear = round(quantile(draftYears, 0.1), 1);
  const p25LastDraftYear = round(quantile(draftYears, 0.25), 1);
  const p75LastDraftYear = round(quantile(draftYears, 0.75), 1);
  const p90LastDraftYear = round(quantile(draftYears, 0.9), 1);

  // 5 baseline blocs champion share (#1 ranked bloc at end of each core run)
  const blocChampAll = {};
  const baselineChamp = Object.fromEntries(BASELINE_BLOC_IDS.map((id) => [id, 0]));
  let customChampCount = 0;
  for (const r of coreRuns) {
    if (!r.topBlocId) continue;
    if (BASELINE_BLOC_SET.has(r.topBlocId)) {
      baselineChamp[r.topBlocId] += 1;
      blocChampAll[r.topBlocId] = (blocChampAll[r.topBlocId] || 0) + 1;
    } else {
      customChampCount += 1;
      blocChampAll[r.topBlocId] = (blocChampAll[r.topBlocId] || 0) + 1;
    }
  }
  const blocSharesAllCorePct = {
    ...Object.fromEntries(BASELINE_BLOC_IDS.map((id) => [id, round((baselineChamp[id] / nCore) * 100, 2)])),
    custom_total: round((customChampCount / nCore) * 100, 2),
  };
  const baselineOnlyTotal = Object.values(baselineChamp).reduce((s, v) => s + v, 0);
  const blocSharesBaselineOnlyPct = Object.fromEntries(
    BASELINE_BLOC_IDS.map((id) => [id, baselineOnlyTotal > 0 ? round((baselineChamp[id] / baselineOnlyTotal) * 100, 2) : 0]),
  );
  const maxBaselineShareAllPct = Math.max(...BASELINE_BLOC_IDS.map((id) => blocSharesAllCorePct[id]), 0);
  const maxBaselineShareOnlyPct = Math.max(...BASELINE_BLOC_IDS.map((id) => blocSharesBaselineOnlyPct[id]), 0);
  const maxAnyBlocSharePct = Object.values(blocChampAll).length > 0
    ? round((Math.max(...Object.values(blocChampAll)) / nCore) * 100, 2)
    : 100;
  const blocChampEntropy = shannonEntropy(blocChampAll);
  const missingBaselineBlocs = BASELINE_BLOC_IDS.filter((id) => baselineChamp[id] === 0);

  // Per-agent breakdown
  const byAgent = new Map();
  for (const r of results) {
    if (!byAgent.has(r.agentId)) byAgent.set(r.agentId, []);
    byAgent.get(r.agentId).push(r);
  }
  const canonicalOrder = meta.driver === 'archetypes'
    ? AGENT_PROFILES.map((a) => a.id)
    : [...AUTO_AGENT_CORE_STRATEGIES];
  const orderIdx = new Map(canonicalOrder.map((id, i) => [id, i]));
  const orderedAgentEntries = [...byAgent.entries()].sort(
    (a, b) => (orderIdx.get(a[0]) ?? 999) - (orderIdx.get(b[0]) ?? 999),
  );
  const agentStats = [];
  for (const [aid, runs] of orderedAgentEntries) {
    const alive = runs.filter((r) => !r.dead);
    const n = runs.length;
    const na = Math.max(1, alive.length);
    const isCore = runs[0].isCore;
    const isHighRisk = runs[0].isHighRisk;
    const target = runs[0].targetVictory;
    const vDist = {};
    for (const r of alive) {
      vDist[r.primaryVictory] = (vDist[r.primaryVictory] || 0) + 1;
    }
    const topV = Object.entries(vDist).sort((a, b) => b[1] - a[1])[0] || ['collapse', 0];
    const hitExactPct = target !== 'any'
      ? round((alive.filter((r) => r.primaryVictory === target).length / na) * 100, 1)
      : null;
    const dy = alive.filter((r) => r.totalPicks > 0).map((r) => r.lastDraftYear).sort((a, b) => a - b);
    const rawVals = runs.map((r) => r.rawOverall);
    agentStats.push({
      id: aid,
      isCore,
      tier: isCore ? (isHighRisk ? 'high_risk' : 'steady') : 'control',
      target,
      runs: n,
      alivePct: round((alive.length / n) * 100, 1),
      meanRaw: round(mean(rawVals), 2),
      sdRaw: round(stdev(rawVals), 2),
      sPct: round((runs.filter((r) => r.grade === 'S').length / n) * 100, 1),
      cap100Pct: round((runs.filter((r) => r.overallScore >= 100).length / n) * 100, 1),
      blocWinPct: round((runs.filter((r) => r.blocVictory).length / n) * 100, 1),
      topVictory: topV[0],
      topVictoryPct: round((topV[1] / na) * 100, 1),
      hitExactPct,
      meanTreasury: round(mean(alive.map((r) => r.treasury)), 1),
      finalGt500Pct: round((alive.filter((r) => r.treasury > 500).length / na) * 100, 1),
      meanPicks: round(mean(alive.map((r) => r.totalPicks)), 1),
      medianLastDraft: dy.length > 0 ? Math.round(quantile(dy, 0.5)) : 2000,
      meanWonders: round(mean(alive.map((r) => r.wondersCount)), 2),
      singularityPct: round((alive.filter((r) => r.holdsSingularity).length / na) * 100, 1),
      meanVassals: round(mean(alive.map((r) => r.finalVassals)), 2),
      meanCoupResets: round(mean(runs.map((r) => r.coupResets)), 2),
      meanSinks: round(mean(alive.map((r) => r.sinkUses)), 1),
    });
  }

  // Per-stratum breakdown (core only)
  const byStratum = new Map();
  for (const r of coreRuns) {
    if (!byStratum.has(r.stratum)) byStratum.set(r.stratum, []);
    byStratum.get(r.stratum).push(r);
  }
  const coreRawMean = mean(coreRuns.map((r) => r.rawOverall));
  const stratumStats = [];
  for (const [stName, runs] of [...byStratum.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const alive = runs.filter((r) => !r.dead);
    const muRaw = mean(runs.map((r) => r.rawOverall));
    stratumStats.push({
      stratum: stName,
      runs: runs.length,
      alivePct: round((alive.length / runs.length) * 100, 1),
      meanRaw: round(muRaw, 2),
      rawRatio: coreRawMean > 0 ? round(muRaw / coreRawMean, 3) : 0,
      finalGt500Pct: alive.length > 0 ? round((alive.filter((r) => r.treasury > 500).length / alive.length) * 100, 1) : 0,
    });
  }

  // Survival metrics
  const steadyStats = agentStats.filter((a) => a.tier === 'steady');
  const highRiskStats = agentStats.filter((a) => a.tier === 'high_risk');
  const steadyRuns = coreRuns.filter((r) => !r.isHighRisk);
  const steadyAlivePctPooled = steadyRuns.length > 0
    ? round((steadyRuns.filter((r) => !r.dead).length / steadyRuns.length) * 100, 2)
    : 0;
  const meanSteadyAlivePct = steadyStats.length > 0 ? round(mean(steadyStats.map((a) => a.alivePct)), 2) : 0;
  const minSteadyAlivePct = steadyStats.length > 0 ? Math.min(...steadyStats.map((a) => a.alivePct)) : 0;
  const meanHighRiskAlivePct = highRiskStats.length > 0 ? round(mean(highRiskStats.map((a) => a.alivePct)), 2) : 0;
  const minHighRiskAlivePct = highRiskStats.length > 0 ? Math.min(...highRiskStats.map((a) => a.alivePct)) : 0;
  const overallCoreAlivePct = round((coreAlive.length / nCore) * 100, 2);

  // Death reasons (core)
  const deathReasons = {};
  for (const r of coreRuns) {
    if (!r.dead) continue;
    const key = r.deathReason || 'unknown';
    deathReasons[key] = (deathReasons[key] || 0) + 1;
  }

  // Event pacing (survived runs)
  const survivedMajor = coreAlive.map((r) => r.majorEventCount).sort((a, b) => a - b);
  const endingCounts = {};
  for (const r of coreRuns) {
    endingCounts[r.endingId] = (endingCounts[r.endingId] || 0) + 1;
  }
  const endingEntropy = shannonEntropy(endingCounts, 29);

  // Dominance & skill gap diagnostics
  const coreAgentStats = agentStats.filter((a) => a.isCore);
  const sortedRaw = coreAgentStats.map((a) => a.meanRaw).sort((a, b) => b - a);
  const r12 = sortedRaw.length >= 2 && sortedRaw[1] > 0 ? round(sortedRaw[0] / sortedRaw[1], 3) : 1;
  const bestRaw = sortedRaw[0] || 0;
  const randRuns = byAgent.get('random_draft') || [];
  const greedyRuns = byAgent.get('balanced_greedy') || [];
  const skillGapRand = randRuns.length >= 2
    ? round((bestRaw - mean(randRuns.map((r) => r.rawOverall))) / Math.max(0.5, stdev(randRuns.map((r) => r.rawOverall))), 2)
    : null;
  const skillGapGreedy = greedyRuns.length >= 2
    ? round((bestRaw - mean(greedyRuns.map((r) => r.rawOverall))) / Math.max(0.5, stdev(greedyRuns.map((r) => r.rawOverall))), 2)
    : null;
  const hitVals = coreAgentStats.map((a) => a.hitExactPct).filter((v) => v !== null);
  const minAgentLastDraft = coreAgentStats.length > 0 ? Math.min(...coreAgentStats.map((a) => a.medianLastDraft)) : 2000;

  // §9.5 Target Health Gates (ZERO silent relaxation)
  const gates = [
    {
      id: 1,
      name: 'Zero crashes / NaN / negative invariants / mood grid',
      pass: crashes.length === 0 && totalNan === 0 && totalMoodFail === 0 && totalSingViol === 0 && totalCycles === 0,
      detail: `crashes=${crashes.length}, nan=${totalNan}, moodFail=${totalMoodFail}/${totalMoodChecks}, singViol=${totalSingViol}, vassalCycles=${totalCycles}`,
    },
    {
      id: 2,
      name: 'Zero annexations (fallen/annexed never emitted)',
      pass: totalAnnex === 0,
      detail: `annexations=${totalAnnex}`,
    },
    {
      id: 3,
      name: 'Zero illegal cross-sea army hops (strict land BFS)',
      pass: totalCrossSea === 0,
      detail: `crossSeaHops=${totalCrossSea} (playerArmyStrikes=${totalPlayerArmy}, aiArmyStrikes=${totalAiArmy}, bfsAudits=${totalBfsChecked})`,
    },
    {
      id: 4,
      name: '6-axis victory entropy H_norm >= 0.78',
      pass: victoryEntropy.hNorm >= 0.78,
      detail: `H_norm=${victoryEntropy.hNorm.toFixed(4)} (N_eff=${victoryEntropy.nEff}, formalN=${formalTotal}, scoreFallback=${scoreFallbackPctOfAlive}% of alive)`,
    },
    {
      id: 5,
      name: 'Era 3 cash overflow (treasury > $500) < 10%',
      pass: finalGt500Pct < 10.0,
      detail: `final2100>500=${finalGt500Pct}% (${finalGt500Count}/${coreAlive.length}) | era3Years>500=${era3YearGt500Pct}% | era3Peak>500=${era3PeakGt500Pct}% | med=$${round(quantile(treasSorted, 0.5), 1)} p90=$${round(quantile(treasSorted, 0.9), 1)}`,
    },
    {
      id: 6,
      name: 'Last card draft year median in [2072, 2096]',
      pass: draftYears.length > 0 && medianLastDraftYear >= 2072 && medianLastDraftYear <= 2096,
      detail: `median=${medianLastDraftYear} (P10=${p10LastDraftYear}, P25=${p25LastDraftYear}, P75=${p75LastDraftYear}, P90=${p90LastDraftYear}, minBuildMed=${minAgentLastDraft})`,
    },
    {
      id: 7,
      name: '5 baseline blocs max share <= 50%',
      pass: maxBaselineShareAllPct <= 50.0 && maxAnyBlocSharePct <= 50.0,
      detail: `maxShareAll=${maxAnyBlocSharePct}% (maxBaseline=${maxBaselineShareAllPct}%, baselineOnlyMax=${maxBaselineShareOnlyPct}%, N_eff=${blocChampEntropy.nEff}, missingBaseline=${missingBaselineBlocs.length})`,
    },
    {
      id: 8,
      name: 'Prudent/steady build survival >= 85%',
      pass: steadyAlivePctPooled >= 85.0 && minSteadyAlivePct >= 85.0,
      detail: `steadyPooled=${steadyAlivePctPooled}%, steadyMinBuild=${minSteadyAlivePct}% (highRiskMean=${meanHighRiskAlivePct}%, highRiskMin=${minHighRiskAlivePct}%, coreAll=${overallCoreAlivePct}%)`,
    },
  ];

  return {
    meta,
    constants: {
      EVENT_DELTA_SCALE,
      FACTION_COUP_SCALE,
    },
    allPass: gates.every((g) => g.pass),
    passCount: gates.filter((g) => g.pass).length,
    totalGates: gates.length,
    gates,
    victory: {
      formalCounts,
      formalTotal,
      scoreFallbackCount,
      scoreFallbackPctOfAlive,
      collapseCount,
      sharesFormalPct: victorySharesFormalPct,
      sharesAllCorePct: victorySharesAllCorePct,
      entropy: victoryEntropy,
    },
    economy: {
      finalGt500Count,
      finalGt500Pct,
      era3YearGt500Pct,
      era3PeakGt500Pct,
      medianTreasury: round(quantile(treasSorted, 0.5), 1),
      p90Treasury: round(quantile(treasSorted, 0.9), 1),
      medianEra3Tsr: round(quantile(tsrSorted, 0.5), 3),
      iqrEra3Tsr: [round(quantile(tsrSorted, 0.25), 3), round(quantile(tsrSorted, 0.75), 3)],
    },
    pacing: {
      medianLastDraftYear,
      p10LastDraftYear,
      p25LastDraftYear,
      p75LastDraftYear,
      p90LastDraftYear,
      minAgentLastDraft,
      meanTotalPicks: round(mean(coreAlive.map((r) => r.totalPicks)), 2),
      majorEventsMean: round(mean(survivedMajor), 2),
      majorEventsP10: round(quantile(survivedMajor, 0.1), 1),
      majorEventsP50: round(quantile(survivedMajor, 0.5), 1),
      majorEventsP90: round(quantile(survivedMajor, 0.9), 1),
      onceRepeats: totalOnceRep,
      kindUnder8Pct: totalKindEv > 0 ? round((totalKindUnder8 / totalKindEv) * 100, 2) : 0,
    },
    blocs: {
      baselineCounts: baselineChamp,
      customChampCount,
      sharesAllCorePct: blocSharesAllCorePct,
      sharesBaselineOnlyPct: blocSharesBaselineOnlyPct,
      maxBaselineShareAllPct,
      maxBaselineShareOnlyPct,
      maxAnyBlocSharePct,
      entropy: blocChampEntropy,
      missingBaselineBlocs,
      meanRank1Changes: round(mean(coreRuns.map((r) => r.blocRank1Changes)), 2),
      meanUsurpations: round(mean(coreRuns.map((r) => r.worldUsurpations)), 2),
      meanCustomBlocs: round(mean(coreRuns.map((r) => r.worldCustomBlocs)), 2),
      meanWorldCoups: round(mean(coreRuns.map((r) => r.worldCoups)), 2),
      meanWorldStrikes: round(mean(coreRuns.map((r) => r.worldStrikes)), 2),
    },
    survival: {
      steadyAlivePctPooled,
      meanSteadyAlivePct,
      minSteadyAlivePct,
      meanHighRiskAlivePct,
      minHighRiskAlivePct,
      overallCoreAlivePct,
      deathReasons,
      meanCoupResetsAll: round(totalCoupResets / Math.max(1, results.length), 2),
    },
    diagnostics: {
      coreRawMean: round(coreRawMean, 2),
      coreSPct: round((coreRuns.filter((r) => r.grade === 'S').length / nCore) * 100, 1),
      coreCap100Pct: round((coreRuns.filter((r) => r.overallScore >= 100).length / nCore) * 100, 1),
      r12,
      skillGapRand,
      skillGapGreedy,
      meanTargetHitExactPct: hitVals.length > 0 ? round(mean(hitVals), 1) : null,
      minTargetHitExactPct: hitVals.length > 0 ? Math.min(...hitVals) : null,
      meanWonders: round(mean(coreAlive.map((r) => r.wondersCount)), 2),
      uniqueEndings: Object.keys(endingCounts).length,
      totalActiveEndings: ENDINGS.length - 1,
      endingEntropy,
      gdpCapViolations: totalGdpCapViol,
      era1LockViolations: totalEra1LockViol,
      peerLockViolations: totalPeerLockViol,
      swissLeakViolations: totalSwissViol,
    },
    agentStats,
    stratumStats,
    crashes: crashes.slice(0, 5),
  };
}

async function runTasksInPool(tasks, { driver, enableEvents, workers }) {
  const effectiveWorkers = Math.max(1, Math.min(workers, Math.floor(tasks.length / 12) || 1));
  if (effectiveWorkers <= 1) {
    const out = [];
    const crashes = [];
    for (let i = 0; i < tasks.length; i += 1) {
      const t = tasks[i];
      try {
        out.push(runSimulatedGame({
          iso3: t.iso3,
          stratum: t.stratum,
          agentId: t.agentId,
          seed: t.seed,
          driver,
          enableEvents,
          withPeers: Boolean(t.withPeers),
        }));
      } catch (err) {
        crashes.push({
          task: t,
          message: err?.message || String(err),
          stack: (err?.stack || '').split('\n').slice(0, 6).join('\n'),
        });
      }
    }
    return { out, crashes };
  }

  const buckets = Array.from({ length: effectiveWorkers }, () => []);
  for (let i = 0; i < tasks.length; i += 1) {
    buckets[i % effectiveWorkers].push(tasks[i]);
  }
  const settled = await Promise.all(buckets.map((chunk) => new Promise((resolve, reject) => {
    const w = new Worker(__filename, {
      workerData: {
        __simHeadlessWorker: true,
        tasks: chunk,
        driver,
        enableEvents,
      },
    });
    w.on('message', resolve);
    w.on('error', reject);
    w.on('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
    });
  })));
  const out = [];
  const crashes = [];
  for (const part of settled) {
    out.push(...part.out);
    crashes.push(...part.crashes);
  }
  return { out, crashes };
}

export async function runHeadlessSuite(options = {}) {
  const mode = options.mode || 'full';
  const driver = options.driver || 'archetypes';
  const enableEvents = options.enableEvents !== false;
  const includeControls = driver === 'archetypes' && options.includeControls !== false;
  const perGroup = Number.isInteger(options.perGroup) && options.perGroup >= 1
    ? options.perGroup
    : (mode === 'quick' ? 3 : 6);
  const seedCount = Number.isInteger(options.seeds) && options.seeds >= 1
    ? options.seeds
    : (mode === 'quick' ? 2 : (mode === 'all193' ? 1 : 3));
  const baseSeeds = Array.from({ length: seedCount }, (_, i) => (i + 1) * 101 + 2026);
  const ctrlSeeds = baseSeeds.slice(0, 1);
  const workers = Number.isInteger(options.workers) && options.workers >= 1
    ? options.workers
    : Math.min(4, Math.max(1, os.cpus().length));

  const sample = mode === 'all193'
    ? COUNTRIES_193.map((c) => {
        const tags = new Set(c.resourceTag || []);
        const stratum = tags.has('island')
          ? 'island'
          : (tags.has('landlocked') ? 'landlocked' : (tags.has('oil') ? 'oil' : 'continental'));
        return { iso3: c.iso3, stratum };
      })
    : getStratifiedSample(perGroup);
  const coreIds = driver === 'archetypes' ? CORE_BUILD_IDS : AUTO_AGENT_CORE_STRATEGIES;

  const tasks = [];
  for (let ci = 0; ci < sample.length; ci += 1) {
    const { iso3, stratum } = sample[ci];
    for (let si = 0; si < baseSeeds.length; si += 1) {
      const sd = baseSeeds[si];
      for (let bi = 0; bi < coreIds.length; bi += 1) {
        tasks.push({
          iso3,
          stratum,
          agentId: coreIds[bi],
          seed: sd,
          withPeers: si === 0 && bi === 0 && ci < 6,
        });
      }
    }
    if (includeControls) {
      for (let si = 0; si < ctrlSeeds.length; si += 1) {
        const sd = ctrlSeeds[si];
        for (let bi = 0; bi < CONTROL_BUILD_IDS.length; bi += 1) {
          tasks.push({
            iso3,
            stratum,
            agentId: CONTROL_BUILD_IDS[bi],
            seed: sd,
            withPeers: false,
          });
        }
      }
    }
  }

  const t0 = performance.now();
  const { out, crashes } = await runTasksInPool(tasks, { driver, enableEvents, workers });
  const elapsedSec = Number(((performance.now() - t0) / 1000).toFixed(2));
  const coreCount = out.filter((r) => r.isCore).length;

  return summarizeResults(out, crashes, {
    mode,
    driver,
    enableEvents,
    includeControls,
    perGroup,
    countriesCount: sample.length,
    countries: sample.map((s) => `${s.iso3}(${s.stratum})`),
    seeds: baseSeeds,
    ctrlSeeds: includeControls ? ctrlSeeds : [],
    workers,
    totalRuns: out.length + crashes.length,
    coreRuns: coreCount,
    controlRuns: out.length - coreCount,
    elapsedSec,
    runsPerSec: Number(((out.length + crashes.length) / Math.max(0.01, elapsedSec)).toFixed(1)),
  });
}

function formatReport(r) {
  const lines = [];
  lines.push(
    `\n=== World 2100 Headless JS Balance Report [${r.meta.mode} | driver=${r.meta.driver} | events=${r.meta.enableEvents ? 'ON(506/5476)' : 'OFF'}] ===`,
  );
  const countryLabel = r.meta.mode === 'all193'
    ? `${r.meta.countriesCount} (all UN states)`
    : `${r.meta.countriesCount} (6 strata × ${r.meta.perGroup})`;
  lines.push(
    `Runs: ${r.meta.totalRuns} (core=${r.meta.coreRuns}, ctrl=${r.meta.controlRuns}) | Countries: ${countryLabel} | Seeds: [${r.meta.seeds.join(',')}] | Workers: ${r.meta.workers} | Elapsed: ${r.meta.elapsedSec}s (${r.meta.runsPerSec} runs/s)`,
  );
  lines.push(
    `Constants: EVENT_DELTA_SCALE=${r.constants.EVENT_DELTA_SCALE}, FACTION_COUP_SCALE=${r.constants.FACTION_COUP_SCALE} | Gates: ${r.passCount}/${r.totalGates} ${r.allPass ? 'ALL PASS' : 'FAIL'}`,
  );
  lines.push('');
  lines.push('--- §9.5 Target Health Gates ---');
  for (const g of r.gates) {
    lines.push(`[${g.pass ? 'PASS' : 'FAIL'}] Gate ${g.id} (${g.name}): ${g.detail}`);
  }

  lines.push('');
  lines.push('--- 6-Axis Formal Victory Distribution (Core) ---');
  const v = r.victory;
  const formalStr = FORMAL_VICTORY_LABELS
    .map((k) => `${k}=${v.formalCounts[k]} (${v.sharesFormalPct[k]}% formal / ${v.sharesAllCorePct[k]}% all)`)
    .join(' | ');
  lines.push(`  ${formalStr}`);
  lines.push(`  score_fallback=${v.scoreFallbackCount} (${v.scoreFallbackPctOfAlive}% alive / ${v.sharesAllCorePct.score}% all) | collapse=${v.collapseCount} (${v.sharesAllCorePct.collapse}% all) | H=${v.entropy.h}, H_norm=${v.entropy.hNorm}, N_eff=${v.entropy.nEff}`);

  lines.push('');
  lines.push('--- 5 Baseline Blocs #1 Champion Share (Core) ---');
  const b = r.blocs;
  const bStr = BASELINE_BLOC_IDS
    .map((id) => `${id}=${b.baselineCounts[id]} (${b.sharesAllCorePct[id]}% all / ${b.sharesBaselineOnlyPct[id]}% base)`)
    .join(' | ');
  lines.push(`  ${bStr}`);
  lines.push(`  custom=${b.customChampCount} (${b.sharesAllCorePct.custom_total}%) | maxAll=${b.maxAnyBlocSharePct}% | N_eff=${b.entropy.nEff} | leadChanges=${b.meanRank1Changes}/run | usurp=${b.meanUsurpations} | newBlocs=${b.meanCustomBlocs} | aiOps=${round(b.meanWorldCoups + b.meanWorldStrikes, 1)} (${b.meanWorldCoups}c+${b.meanWorldStrikes}s)`);

  lines.push('');
  lines.push('--- Build Archetype Telemetry ---');
  lines.push('  build                | tier      | alive% | raw   | S%   | bloc% | topVic(pct)       | hit%  | treas$(>500%)  | picks(medYr) | wnd  | sing% | vass | coupR | sink');
  for (const a of r.agentStats) {
    const tv = `${a.topVictory}(${a.topVictoryPct}%)`;
    const hit = a.hitExactPct === null ? '  -  ' : `${a.hitExactPct.toFixed(1).padStart(5)}`;
    const tr = `${a.meanTreasury.toFixed(0).padStart(4)}(${a.finalGt500Pct.toFixed(1).padStart(4)}%)`;
    const pk = `${a.meanPicks.toFixed(1).padStart(4)}(${a.medianLastDraft})`;
    lines.push(
      `  ${a.id.padEnd(20)} | ${a.tier.padEnd(9)} | ${a.alivePct.toFixed(1).padStart(6)} | ${a.meanRaw.toFixed(1).padStart(5)} | ${a.sPct.toFixed(1).padStart(4)} | ${a.blocWinPct.toFixed(1).padStart(5)} | ${tv.padEnd(17)} | ${hit} | ${tr.padEnd(14)} | ${pk.padEnd(12)} | ${a.meanWonders.toFixed(2)} | ${a.singularityPct.toFixed(1).padStart(5)} | ${a.meanVassals.toFixed(1).padStart(4)} | ${a.meanCoupResets.toFixed(2).padStart(5)} | ${a.meanSinks.toFixed(1).padStart(4)}`,
    );
  }

  lines.push('');
  lines.push('--- 6-Stratum Floor (Core) ---');
  lines.push(
    r.stratumStats
      .map((s) => `  ${s.stratum.padEnd(10)}: n=${s.runs}, alive=${s.alivePct}%, raw=${s.meanRaw} (${s.rawRatio}x), >$500=${s.finalGt500Pct}%`)
      .join('\n'),
  );

  lines.push('');
  lines.push('--- Auxiliary Diagnostics ---');
  const d = r.diagnostics;
  const p = r.pacing;
  lines.push(
    `  Score: rawMean=${d.coreRawMean}, S=${d.coreSPct}%, cap100=${d.coreCap100Pct}%, R12=${d.r12}, skillGapRand=${d.skillGapRand ?? '-'}σ, skillGapGreedy=${d.skillGapGreedy ?? '-'}σ, hitExactMean=${d.meanTargetHitExactPct ?? '-'}% (min=${d.minTargetHitExactPct ?? '-'}%)`,
  );
  lines.push(
    `  Era3 TSR: med=${r.economy.medianEra3Tsr} (IQR ${r.economy.iqrEra3Tsr[0]}–${r.economy.iqrEra3Tsr[1]}) | meanPicks=${p.meanTotalPicks} | meanWonders=${d.meanWonders} | endings=${d.uniqueEndings}/${d.totalActiveEndings} (H_norm=${d.endingEntropy.hNorm})`,
  );
  lines.push(
    `  Events: majorMean=${p.majorEventsMean} (P10=${p.majorEventsP10}, P50=${p.majorEventsP50}, P90=${p.majorEventsP90}) | onceRep=${p.onceRepeats} | kind<8y=${p.kindUnder8Pct}%`,
  );
  lines.push(
    `  Safety: gdpCapViol=${d.gdpCapViolations}, era1LockViol=${d.era1LockViolations}, peerLockViol=${d.peerLockViolations}, swissLeakViol=${d.swissLeakViolations} | coupResets/run=${r.survival.meanCoupResetsAll} | deaths=${JSON.stringify(r.survival.deathReasons)}`,
  );

  if (r.crashes.length > 0) {
    lines.push('');
    lines.push('--- Sample Crashes ---');
    for (const c of r.crashes) {
      lines.push(`  ${JSON.stringify(c.task)}: ${c.message}\n${c.stack}`);
    }
  }
  return lines.join('\n');
}

function parseCliArgs(argv) {
  const opts = {
    mode: 'full',
    driver: 'archetypes',
    enableEvents: true,
    includeControls: true,
    perGroup: null,
    seeds: null,
    workers: null,
    jsonMode: false,
    jsonPath: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--mode' && argv[i + 1]) opts.mode = argv[++i];
    else if (a === '--driver' && argv[i + 1]) opts.driver = argv[++i];
    else if (a === '--per-group' && argv[i + 1]) opts.perGroup = Number.parseInt(argv[++i], 10);
    else if (a === '--seeds' && argv[i + 1]) opts.seeds = Number.parseInt(argv[++i], 10);
    else if (a === '--workers' && argv[i + 1]) opts.workers = Number.parseInt(argv[++i], 10);
    else if (a === '--no-events') opts.enableEvents = false;
    else if (a === '--no-controls') opts.includeControls = false;
    else if (a === '--json') {
      opts.jsonMode = true;
      if (argv[i + 1] && !argv[i + 1].startsWith('--')) {
        opts.jsonPath = argv[++i];
      }
    }
  }
  return opts;
}

export async function main(argv = process.argv.slice(2)) {
  const opts = parseCliArgs(argv);
  const report = await runHeadlessSuite(opts);
  console.log(formatReport(report));
  if (opts.jsonPath) {
    fs.writeFileSync(opts.jsonPath, JSON.stringify(report, null, 2), 'utf8');
    console.log(`\n[sim_headless] JSON report written to ${opts.jsonPath}`);
  } else if (opts.jsonMode) {
    console.log('\n--- JSON ---');
    console.log(JSON.stringify(report));
  }
  return report.allPass ? 0 : 1;
}

if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().then((code) => process.exit(code)).catch((err) => {
    console.error(err);
    process.exit(2);
  });
}
