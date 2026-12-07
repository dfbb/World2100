/**
 * Peer-nation manager (3-4 full sim.js peer states):
 * - 2000-2026 history lock matching world_history.js with zero GDP/Pop/LE deviation
 * - Annual sim-v3.9 card drafting & strategic geopolitical actions via auto_agent.js
 * - Bidirectional sync of army/navy/intel/vassals/bloc/wonders into world.nations & world.geoState
 * - ZERO annexation death (never maps to 'annexed')
 * - 5-year lossless serialized CountryState snapshots (from 2026) plus pre-death (deathYear - 1) preservation
 * Strictly logic-only: zero DOM dependencies and zero hardcoded prose.
 */

import { makeRng } from '../rng.js';
import { COUNTRIES_193 } from '../data/countries_193.js';
import { histVal } from '../data/world_history.js';
import { SMALL_NATION_POP_THRESHOLD } from '../data/factions.js';
import {
  createCountryState,
  stepCountryYear,
  hasSeaLevelSurvival,
  serializeCountryState,
} from './sim.js';
import {
  getWorldCtx,
  refreshRankings,
  syncCountryStateIntoNation,
  applyPendingPeerSync,
} from './world_sim.js';
import { autoMaintainPolicies } from './auto_agent.js';

const PEER_STRATEGIES = Object.freeze(['tech', 'balanced', 'military', 'tax_haven', 'diplomatic', 'utopia']);

function clamp(val, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

function mapWorldStatusToDeathReason(status) {
  if (status === 'nuked' || status === 'submerged' || status === 'dissolved') return status;
  return 'dissolved';
}

function getRankOf(world, iso3, kind, fallback) {
  const map = kind === 'power' ? world?.powerRankMap : world?.prosperityRankMap;
  const r = map?.[iso3];
  return Number.isFinite(r) && r > 0 ? r : fallback;
}

function pickFromBucket(candidates, chosenSet, rng) {
  const filtered = candidates.filter((c) => !chosenSet.has(c.iso3));
  if (filtered.length === 0) return null;
  return rng.pick(filtered) || filtered[0];
}

function selectPeerCountries(playerIso3, world, rng, count) {
  const pool = COUNTRIES_193.filter((c) => {
    if (c.iso3 === playerIso3) return false;
    const wn = world?.nations?.[c.iso3];
    return !wn || wn.status === 'active';
  });
  if (pool.length <= count) return pool.map((c) => c.iso3);

  const playerCountry = COUNTRIES_193.find((c) => c.iso3 === playerIso3);
  const pPowerRank = getRankOf(world, playerIso3, 'power', 50);
  const pProspRank = getRankOf(world, playerIso3, 'prosperity', 50);
  const pContinent = playerCountry?.continent || 'europe';

  const chosen = [];
  const chosenSet = new Set();
  const addPick = (c) => {
    if (chosen.length >= count || !c || chosenSet.has(c.iso3)) return false;
    chosen.push(c.iso3);
    chosenSet.add(c.iso3);
    return true;
  };

  // 1. Similar power-tier rival
  addPick(pickFromBucket(
    pool.filter((c) => Math.abs(getRankOf(world, c.iso3, 'power', 100) - pPowerRank) <= 18),
    chosenSet,
    rng,
  ));

  // 2. Similar prosperity peer (preferring contrasting continent)
  addPick(pickFromBucket(
    pool.filter((c) => c.continent !== pContinent && Math.abs(getRankOf(world, c.iso3, 'prosperity', 100) - pProspRank) <= 25),
    chosenSet,
    rng,
  ) || pickFromBucket(
    pool.filter((c) => Math.abs(getRankOf(world, c.iso3, 'prosperity', 100) - pProspRank) <= 30),
    chosenSet,
    rng,
  ));

  // 3. Top-15 major power anchor
  addPick(pickFromBucket(
    pool.filter((c) => getRankOf(world, c.iso3, 'power', 193) <= 15),
    chosenSet,
    rng,
  ));

  // 4. Small-nation peer (< 15M pop in 2000)
  addPick(pickFromBucket(
    pool.filter((c) => c.init2000.pop < SMALL_NATION_POP_THRESHOLD),
    chosenSet,
    rng,
  ));

  while (chosen.length < count) {
    const picked = pickFromBucket(pool, chosenSet, rng);
    if (!picked) break;
    addPick(picked);
  }

  return chosen;
}

/**
 * Create 3-4 full CountryState peer nations excluding playerIso3.
 * @param {string} playerIso3
 * @param {object} [world]
 * @param {object} [rng]
 * @param {number} [count=4]
 * @returns {Array<object>}
 */
export function createPeers(playerIso3, world = null, rng = null, count = 4) {
  const safeRng = rng && typeof rng.int === 'function' ? rng : makeRng(1);
  const targetCount = clamp(Math.round(Number(count) || 4), 1, 8);
  const isoList = selectPeerCountries(playerIso3, world, safeRng, targetCount);

  return isoList.map((iso3, idx) => {
    const peerRng = makeRng(safeRng.int(1, 0x7FFFFFFF));
    const state = createCountryState(iso3, peerRng, { isPeer: true });
    if (world?.nations?.[iso3]) {
      const wn = world.nations[iso3];
      wn.isPeer = true;
      state.blocId = wn.blocId ?? null;
      state.overlordIso3 = wn.overlordIso3 ?? null;
      if (wn.diplo && state.policies) {
        state.policies.diploStance = wn.diplo;
      }
    }
    const initSnapshot = serializeCountryState(state);
    return {
      iso3,
      strategy: PEER_STRATEGIES[idx % PEER_STRATEGIES.length],
      state,
      snapshots: new Map(),
      dead: false,
      deathYear: null,
      deathReason: null,
      _rng: peerRng,
      _prevAliveYear: state.year,
      _prevAliveSnapshot: initSnapshot,
      _lastAliveYear: state.year,
      _lastAliveSnapshot: initSnapshot,
    };
  });
}

function defaultPeerAutoPick(st, world, evalYear, strategy, rng) {
  if (!st || st.dead) return;

  // Avoid avoidable submersion when seaLevelRisk island enters late warning window
  if (st.seaLevelRisk && evalYear >= 2055 && !hasSeaLevelSurvival(st)) {
    if (st.treasury >= 25) {
      st.treasury = Math.round((st.treasury - 20) * 100) / 100;
      st.flags.add('super_seawall');
    } else {
      st.flags.add('cloud_nation');
    }
  }

  // Run sim-v3.9 card drafting, strategic actions, 3-slot policies & covert relief
  autoMaintainPolicies(st, world || {}, strategy || 'balanced', rng);
}

/**
 * Advance all peer nations by 1 simulation year.
 * - 2000-2026: locks gdp/pop/le to world_history.js (zero deviation) while drafting cards & participating in geopolitics
 * - 2027+: evolves freely via sim.js + auto_agent.js, syncs army/navy/intel/vassals/bloc back into world,
 *   and saves lossless 5-year and pre-death snapshots
 * @param {Array<object>} peers
 * @param {object} [world]
 * @param {Function} [autoPickFn]
 */
export function stepPeersYear(peers, world = null, autoPickFn = null) {
  if (!Array.isArray(peers) || peers.length === 0) return;

  for (let i = 0; i < peers.length; i += 1) {
    const peer = peers[i];
    if (!peer || !peer.state) continue;

    const wn = world?.nations?.[peer.iso3] || null;
    if (peer.dead || peer.state.dead) {
      peer.dead = true;
      if (wn && world) {
        syncCountryStateIntoNation(world, peer.state, wn, false);
      }
      continue;
    }

    const evalYear = Number(world?.year) > Number(peer.state.year)
      ? Number(world.year)
      : Number(peer.state.year ?? 2000) + 1;

    if (wn) {
      applyPendingPeerSync(peer.state, wn, world?.frontierPerCapita ?? 0);
    }

    const preStepYear = Number(peer.state.year ?? 2000);
    const preStepSnapshot = serializeCountryState(peer.state);
    peer._prevAliveYear = preStepYear;
    peer._prevAliveSnapshot = preStepSnapshot;

    const peerRng = peer._rng || makeRng(((Number(peer.state.rngSeed ?? 1)) ^ Math.imul(evalYear, 2654435761)) >>> 0);
    const baseCtx = world ? getWorldCtx(world, peer.iso3) : {};
    const worldCtx = {
      ...baseCtx,
      year: evalYear,
      rng: peerRng,
    };

    if (typeof autoPickFn === 'function') {
      autoPickFn(peer.state, worldCtx, peer);
    } else {
      defaultPeerAutoPick(peer.state, world, evalYear, peer.strategy || 'balanced', peerRng);
    }

    const tickRes = stepCountryYear(peer.state, worldCtx);

    if (evalYear > 2026 && wn && wn.status !== 'active' && !peer.state.dead) {
      peer.state.dead = true;
      peer.state.deathReason = mapWorldStatusToDeathReason(wn.status);
    }

    if (evalYear <= 2026) {
      // 2000-2026 historical anchor lock: zero deviation from world_history.js on gdp/pop/le
      peer.state.gdp = histVal(peer.iso3, 'gdp', evalYear);
      peer.state.pop = histVal(peer.iso3, 'pop', evalYear);
      peer.state.gdpPpp = Math.round(peer.state.gdp / Math.max(1, peer.state.pop));
      peer.state.le = histVal(peer.iso3, 'le', evalYear);
      peer.state.dead = false;
      peer.state.deathReason = null;
      peer.dead = false;
      peer.deathYear = null;
      peer.deathReason = null;

      if (wn && world) {
        syncCountryStateIntoNation(world, peer.state, wn, false);
      }
      const aliveSnap = serializeCountryState(peer.state);
      peer._lastAliveYear = evalYear;
      peer._lastAliveSnapshot = aliveSnap;
      if (evalYear === 2026 && peer.snapshots instanceof Map) {
        peer.snapshots.set(2026, structuredClone(aliveSnap));
      }
      continue;
    }

    if (peer.state.dead || tickRes.dead) {
      peer.dead = true;
      peer.deathYear = evalYear;
      const rawReason = peer.state.deathReason || tickRes.deathReason || 'dissolved';
      peer.deathReason = mapWorldStatusToDeathReason(rawReason);
      peer.state.deathReason = peer.deathReason;
      if (peer.snapshots instanceof Map && preStepYear >= 2026) {
        peer.snapshots.set(preStepYear, preStepSnapshot);
      }
      if (wn && world) {
        syncCountryStateIntoNation(world, peer.state, wn, false);
      }
      continue;
    }

    if (wn && world) {
      syncCountryStateIntoNation(world, peer.state, wn, true);
    }
    const aliveSnap = serializeCountryState(peer.state);
    peer._lastAliveYear = evalYear;
    peer._lastAliveSnapshot = aliveSnap;
    if (evalYear % 5 === 0 && peer.snapshots instanceof Map) {
      peer.snapshots.set(evalYear, structuredClone(aliveSnap));
    }
  }

  if (world) {
    refreshRankings(world);
  }
}

/**
 * Retrieve a lossless takeover snapshot for a peer nation (preserves ownedCards, pendingDraft,
 * activeProject, army/navy/intel, bloc/overlord, sink/bond state, victoryAcc, wonders/flags/onceFired).
 * Returns { canTakeover: false } before 2026.
 * @param {object} peer
 * @param {number} [requestedYear]
 * @returns {{ canTakeover: boolean, year?: number, snapshot?: object }}
 */
export function getTakeoverSnapshot(peer, requestedYear) {
  if (!peer || !(peer.snapshots instanceof Map)) {
    return { canTakeover: false, year: peer?.state?.year ?? 2000 };
  }

  if (requestedYear !== undefined && requestedYear !== null) {
    const req = Number(requestedYear);
    if (!Number.isFinite(req) || req < 2026 || req >= 2100 || !peer.snapshots.has(req)) {
      return { canTakeover: false, year: req };
    }
    return {
      canTakeover: true,
      year: req,
      snapshot: structuredClone(peer.snapshots.get(req)),
    };
  }

  const validYears = [];
  for (const y of peer.snapshots.keys()) {
    if (Number.isFinite(y) && y >= 2026) validYears.push(y);
  }
  if (validYears.length === 0) {
    return { canTakeover: false, year: peer.state?.year ?? 2000 };
  }

  let targetYear = null;
  if (peer.dead && Number.isFinite(peer.deathYear)) {
    const preDeath = peer.deathYear - 1;
    if (preDeath >= 2026 && preDeath < 2100 && peer.snapshots.has(preDeath)) {
      targetYear = preDeath;
    }
  }
  if (targetYear === null) {
    const playableYears = validYears.filter((y) => y < 2100);
    targetYear = playableYears.length > 0 ? Math.max(...playableYears) : Math.max(...validYears);
  }

  return {
    canTakeover: true,
    year: targetYear,
    snapshot: structuredClone(peer.snapshots.get(targetYear)),
  };
}
