/**
 * 193-nation lightweight world simulation engine:
 * - 2000-2026 historical anchor lock (zero GDP/Pop deviation, zero annexation, Era 1 TechMultiplier <= 1.3x)
 * - 2026+ free evolution (catch-up GDP + 1.6x FrontierPerCapita ceiling, no-border-topology (x, y) local wars,
 *   BaseMass annexation absorption, seaLevelRisk submersion check, nuclear winter & doomsday clock)
 * - Dual leaderboards (PowerScore & ProsperityScore) and globally exclusive SingularityBonus tracking
 */

import { makeRng } from '../rng.js';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { histVal } from '../data/world_history.js';
import { BOTTOM_50_POP_ISO3 } from '../data/endings.js';
import { serializeCountryState, recordHighlight } from './sim.js';

function clamp(val, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

function getEra(year) {
  if (year < 2026) return 1;
  if (year < 2060) return 2;
  return 3;
}

function getTechCap(year) {
  return year >= 2026 ? 200 : 100;
}

function hasEntry(collection, item) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(item);
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function toWonderArray(wonders) {
  if (wonders instanceof Set) return Array.from(wonders);
  if (Array.isArray(wonders)) return [...wonders];
  return [];
}

function deriveBloc(continent, regime, diplo) {
  if (diplo === 'isolation') return 'isolated';
  if (diplo === 'neutral') return 'non_aligned';
  if (regime === 'commune') return 'collectivist';
  if (diplo === 'ally_bloc') {
    if (continent === 'europe' || continent === 'americas' || continent === 'oceania') return 'atlantic';
    return 'continental';
  }
  if (regime === 'strongman' || regime === 'monarchy') return 'sovereign';
  return continent === 'europe' ? 'atlantic' : 'multipolar';
}

function computeNationGrowthBias(country) {
  const m = country.init2000;
  return clamp(((m.economy - 50) * 0.0002) + ((m.tech - 45) * 0.00015), -0.01, 0.015);
}

function isActiveNation(n) {
  return Boolean(n) && n.status === 'active';
}

function mapDeathReasonToStatus(reason) {
  if (reason === 'annexed' || reason === 'fallen') return 'fallen';
  if (reason === 'nuked' || reason === 'submerged' || reason === 'dissolved') return reason;
  return 'dissolved';
}

/**
 * Compute comprehensive national power score for the main leaderboard.
 * In Era 1 (year < 2026), TechMultiplier is locked to <= 1.3x and SingularityBonus is inactive.
 * From 2026+, TechMultiplier scales 1.0..6.0 and WonderBonus scales 1.0..2.0 (12x non-singularity max).
 * SingularityBonus (3x-5x) multiplies PowerScore only and never modifies GDP.
 * @param {object} n
 * @param {number} [year=2000]
 * @param {boolean} [hasSingularityBonus]
 * @returns {number}
 */
export function computePowerScore(n, year = 2000, hasSingularityBonus) {
  if (!n || (n.status !== undefined && n.status !== 'active') || n.dead === true) {
    return 0;
  }
  const y = Number.isFinite(Number(year)) ? Number(year) : 2000;
  const gdp = Math.max(1, Number(n.gdp ?? 1));
  const pop = Math.max(1, Number(n.pop ?? 1));
  const tech = clamp(n.tech ?? 50, 0, getTechCap(y));
  const stability = clamp(n.stability ?? n.stab ?? 50, 0, 100);

  const baseMass = Math.pow(gdp, 0.55) * Math.pow(pop, 0.18);
  const stabFactor = 0.7 + (stability / 100) * 0.35;

  if (y < 2026) {
    const techMul = 1 + (tech / 100) * 0.3;
    const score = baseMass * techMul * stabFactor;
    return Number.isFinite(score) ? score : 0;
  }

  const techMul = 1 + 5 * Math.pow(tech / 200, 1.35);
  const wonders = toWonderArray(n.wonders);
  let regularCount = 0;
  let hasFallbackSpillover = false;
  for (let i = 0; i < wonders.length; i++) {
    const w = wonders[i];
    if (w === 'agi_dominance' || w === 'superhuman_legion') {
      hasFallbackSpillover = true;
    } else {
      regularCount += 1;
    }
  }

  const useSingularity = hasSingularityBonus === undefined
    ? Boolean(n.singularityTrack && Number(n.singularityMult ?? 1) >= 3)
    : Boolean(hasSingularityBonus);

  let wonderBonus = 1.0 + Math.min(1.0, regularCount * 0.25) + (n.hasNukes ? 0.20 : 0);
  if (!useSingularity && hasFallbackSpillover) {
    wonderBonus += 0.15;
  }
  wonderBonus = clamp(wonderBonus, 1.0, 2.0);

  const rawMult = Number(n.singularityMult ?? 1);
  const singularityMult = useSingularity ? clamp(rawMult >= 3 ? rawMult : 4, 3, 5) : 1;

  const score = baseMass * techMul * wonderBonus * stabFactor * singularityMult;
  return Number.isFinite(score) ? score : 0;
}

/**
 * Compute citizen prosperity / quality-of-life score without penalizing small populations.
 * @param {object} n
 * @returns {number}
 */
export function computeProsperityScore(n) {
  if (!n || (n.status !== undefined && n.status !== 'active') || n.dead === true) {
    return 0;
  }
  const pop = Math.max(1, Number(n.pop ?? 1));
  const rawGdpPpp = Number(n.gdpPpp);
  const gdpPpp = Number.isFinite(rawGdpPpp) && rawGdpPpp > 0
    ? rawGdpPpp
    : Math.max(1, Number(n.gdp ?? 1)) / pop;
  const tech = clamp(n.tech ?? 50, 0, 200);
  const happiness = clamp(n.happiness ?? 50, 0, 100);
  const le = clamp(n.le ?? 70, 35, 120);

  const score =
    Math.log10(Math.max(100, gdpPpp)) * 22
    + tech * 0.3
    + happiness * 0.35
    + le * 0.4;
  return Number.isFinite(score) ? score : 0;
}

function getNationList(world) {
  if (Array.isArray(world?._nationList) && world._nationList.length === 193) {
    return world._nationList;
  }
  return Object.values(world?.nations || {});
}

function computeFrontierPerCapita(nationList, year, prevFrontier) {
  const candidates = [];
  for (let i = 0; i < nationList.length; i++) {
    const n = nationList[i];
    if (!isActiveNation(n) || n.pop < 1_000_000) continue;
    const perCapita = Number.isFinite(n.gdpPpp) && n.gdpPpp > 0 ? n.gdpPpp : n.gdp / Math.max(1, n.pop);
    if (Number.isFinite(perCapita) && perCapita > 0) {
      candidates.push(perCapita);
    }
  }
  candidates.sort((a, b) => b - a);
  const sliceCount = Math.min(5, candidates.length);
  let topAvg = 56_000;
  if (sliceCount > 0) {
    let sum = 0;
    for (let i = 0; i < sliceCount; i++) sum += candidates[i];
    topAvg = sum / sliceCount;
  }

  if (year <= 2026 || !Number.isFinite(prevFrontier) || prevFrontier <= 0) {
    return Math.max(56_000, Math.round(topAvg));
  }

  const floor = prevFrontier * 0.97;
  const ceil = prevFrontier * 1.032;
  return Math.max(40_000, Math.round(clamp(topAvg, floor, ceil)));
}

function nationHoldsSingularity(world, n) {
  if (!n || !isActiveNation(n)) return false;
  const h = world?.singularityHolders;
  if (!h) return false;
  return h.agi === n.iso3 || h.superhuman === n.iso3;
}

export function refreshRankings(world) {
  const list = getNationList(world);
  const year = Number(world.year ?? 2000);
  const active = [];

  for (let i = 0; i < list.length; i++) {
    const n = list[i];
    if (!isActiveNation(n)) {
      n.powerScore = 0;
      n.prosperityScore = 0;
      n.powerRank = 0;
      n.prosperityRank = 0;
      continue;
    }
    const holdsSingularity = nationHoldsSingularity(world, n);
    n.powerScore = computePowerScore(n, year, holdsSingularity);
    n.prosperityScore = computeProsperityScore(n);
    active.push(n);
  }

  const byPower = [...active].sort((a, b) => (b.powerScore - a.powerScore) || a.iso3.localeCompare(b.iso3));
  const byProsperity = [...active].sort((a, b) => (b.prosperityScore - a.prosperityScore) || a.iso3.localeCompare(b.iso3));

  const powerRanks = new Array(byPower.length);
  const prosperityRanks = new Array(byProsperity.length);
  const powerRankMap = {};
  const prosperityRankMap = {};

  for (let i = 0; i < byPower.length; i++) {
    const n = byPower[i];
    const rank = i + 1;
    powerRanks[i] = n.iso3;
    powerRankMap[n.iso3] = rank;
    n.powerRank = rank;
  }
  for (let i = 0; i < byProsperity.length; i++) {
    const n = byProsperity[i];
    const rank = i + 1;
    prosperityRanks[i] = n.iso3;
    prosperityRankMap[n.iso3] = rank;
    n.prosperityRank = rank;
  }

  world.powerRanks = powerRanks;
  world.prosperityRanks = prosperityRanks;
  world.powerRankMap = powerRankMap;
  world.prosperityRankMap = prosperityRankMap;
}

/**
 * Release any globally exclusive SingularityBonus slot held by iso3.
 * @param {object} world
 * @param {string} iso3
 */
export function releaseSingularityIfHeld(world, iso3) {
  if (!world || !iso3) return;
  const holders = world.singularityHolders;
  if (holders) {
    if (holders.agi === iso3) holders.agi = null;
    if (holders.superhuman === iso3) holders.superhuman = null;
  }
  const n = world.nations?.[iso3];
  if (n) {
    n.singularityTrack = null;
    n.singularityMult = 1;
  }
  refreshRankings(world);
}

/**
 * Attempt to claim an exclusive global SingularityBonus slot ('agi' or 'superhuman').
 * Enforces year >= 2026, active holder status, and global <= 1 holder per track.
 * Never alters GDP or GDP per capita.
 * @param {object} world
 * @param {string} iso3
 * @param {'agi'|'superhuman'} track
 * @param {number} [mult=4]
 * @returns {boolean}
 */
export function claimSingularityBonus(world, iso3, track, mult = 4) {
  if (!world || !world.nations || (track !== 'agi' && track !== 'superhuman')) {
    return false;
  }
  if (Number(world.year ?? 2000) < 2026) {
    return false;
  }
  const n = world.nations[iso3];
  if (!isActiveNation(n)) {
    return false;
  }
  if (!world.singularityHolders) {
    world.singularityHolders = { agi: null, superhuman: null, starArk: null };
  }

  const currentHolderIso = world.singularityHolders[track];
  if (currentHolderIso) {
    const currentHolder = world.nations[currentHolderIso];
    if (isActiveNation(currentHolder) && currentHolderIso !== iso3) {
      return false;
    }
    if (!isActiveNation(currentHolder)) {
      releaseSingularityIfHeld(world, currentHolderIso);
    }
  }

  const clampedMult = clamp(Number.isFinite(Number(mult)) ? Number(mult) : 4, 3, 5);
  world.singularityHolders[track] = iso3;
  if (!n.singularityTrack || n.singularityTrack === track) {
    n.singularityTrack = track;
  }
  n.singularityMult = clampedMult;

  const wonderId = track === 'agi' ? 'agi_dominance' : 'superhuman_legion';
  if (!Array.isArray(n.wonders)) n.wonders = toWonderArray(n.wonders);
  if (!n.wonders.includes(wonderId)) {
    n.wonders.push(wonderId);
  }

  refreshRankings(world);
  return true;
}

/**
 * Build a worldCtx object consumed by sim.js stepCountryYear and endings.js.
 * @param {object} world
 * @param {string} iso3
 * @returns {object}
 */
export function getWorldCtx(world, iso3) {
  const n = world?.nations?.[iso3];
  const year = Number(world?.year ?? 2000);
  return {
    year,
    era: world?.era ?? getEra(year),
    frontierPerCapita: world?.frontierPerCapita ?? 56_000,
    globalNuclearWinter: world?.nuclearWinter ?? 0,
    doomsdayClock: world?.doomsdayClock ?? 15,
    powerRank: world?.powerRankMap?.[iso3] ?? (n?.powerRank > 0 ? n.powerRank : 193),
    prosperityRank: world?.prosperityRankMap?.[iso3] ?? (n?.prosperityRank > 0 ? n.prosperityRank : 193),
    powerRanks: world?.powerRanks || [],
    prosperityRanks: world?.prosperityRanks || [],
    singularityHolders: world?.singularityHolders || { agi: null, superhuman: null, starArk: null },
    annexed: Boolean(year > 2026 && n?.status === 'fallen'),
    nuked: Boolean(n?.status === 'nuked'),
    worldStatus: n?.status ?? 'active',
    isBottom50Pop: (id) => BOTTOM_50_POP_ISO3.has(id),
  };
}

export const WORLD_LOG_LIMIT = 240;

/**
 * Append a plain serializable event entry to world.worldLog and cap length at WORLD_LOG_LIMIT.
 * @param {object} world
 * @param {object} entry
 */
export function pushWorldLogEntry(world, entry) {
  if (!world || !entry || typeof entry !== 'object') return;
  if (!Array.isArray(world.worldLog)) {
    world.worldLog = [];
  }
  world.worldLog.push({ ...entry });
  if (world.worldLog.length > WORLD_LOG_LIMIT) {
    world.worldLog.splice(0, world.worldLog.length - WORLD_LOG_LIMIT);
  }
}

/**
 * Initialize a 193-nation WorldState at year 2000.
 * @param {string|null} [playerIso3]
 * @param {object} [rng]
 * @param {object} [opts]
 * @returns {object}
 */
export function createWorldState(playerIso3 = null, rng, opts = {}) {
  if (playerIso3 !== null && playerIso3 !== undefined && !COUNTRIES_BY_ISO3[playerIso3]) {
    throw new Error(`Unknown or non-UN member playerIso3: ${playerIso3}`);
  }
  const safeRng = rng && typeof rng.int === 'function' ? rng : makeRng(1);
  const seed = safeRng.int(1, 0x7FFFFFFF);

  const nations = {};
  const nationList = new Array(COUNTRIES_193.length);

  for (let i = 0; i < COUNTRIES_193.length; i++) {
    const c = COUNTRIES_193[i];
    const m = c.init2000;
    const regime = c.initRegime || 'parliament';
    const nation = {
      iso3: c.iso3,
      iso2: c.iso2,
      continent: c.continent,
      region: c.region,
      culture: c.culture,
      mapXY: [c.mapXY[0], c.mapXY[1]],
      seaLevelRisk: Boolean(c.seaLevelRisk),
      resourceTag: [...(c.resourceTag || [])],
      initPop: m.pop,
      initGdp: m.gdp,
      initPowerRank: 0,
      initProsperityRank: 0,
      pop: m.pop,
      gdp: m.gdp,
      gdpPpp: m.gdpPpp,
      econ: m.economy,
      economy: m.economy,
      tech: m.tech,
      mil: m.military,
      military: m.military,
      stab: m.stability,
      stability: m.stability,
      happiness: m.happiness,
      le: m.le,
      liberty: m.liberty,
      ecology: m.ecology,
      prestige: m.prestige,
      regime,
      diplo: 'neutral',
      bloc: deriveBloc(c.continent, regime, 'neutral'),
      hasNukes: Boolean(m.hasNukes),
      nukeStatus: m.nukeStatus || (m.hasNukes ? 'declared' : 'none'),
      status: 'active',
      fallenTo: null,
      wonders: [],
      singularityTrack: null,
      singularityMult: 1,
      atWarWith: null,
      warCooldownUntil: 2000,
      pendingPeerSync: [],
      powerScore: 0,
      prosperityScore: 0,
      powerRank: 0,
      prosperityRank: 0,
      isPlayer: c.iso3 === playerIso3,
      isPeer: false,
      _baseGrowth: computeNationGrowthBias(c),
      _survivalSecured: false,
      _lowStabStreak: 0,
    };
    nations[c.iso3] = nation;
    nationList[i] = nation;
  }

  const world = {
    playerIso3: playerIso3 ?? null,
    year: 2000,
    era: 1,
    seed,
    nations,
    powerRanks: [],
    prosperityRanks: [],
    powerRankMap: {},
    prosperityRankMap: {},
    singularityHolders: { agi: null, superhuman: null, starArk: null },
    nuclearWinter: 0,
    doomsdayClock: 15,
    globalWars: [],
    frontierPerCapita: computeFrontierPerCapita(nationList, 2000, 0),
    annexationCount2000_2026: 0,
    classroomMode: Boolean(opts.classroomMode),
    worldLog: [],
    _alertFlags: {
      doomsday50: false,
      doomsday75: false,
      nuclearWinter20: false,
    },
  };

  Object.defineProperty(world, '_nationList', {
    value: nationList,
    enumerable: false,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(world, '_rng', {
    value: safeRng,
    enumerable: false,
    writable: true,
    configurable: true,
  });

  world.getWorldCtx = (iso3) => getWorldCtx(world, iso3);

  refreshRankings(world);
  for (let i = 0; i < nationList.length; i++) {
    nationList[i].initPowerRank = nationList[i].powerRank;
    nationList[i].initProsperityRank = nationList[i].prosperityRank;
    nationList[i].initGdp = nationList[i].gdp;
    nationList[i].initPop = nationList[i].pop;
  }

  return world;
}

export function applyPendingPeerSync(st, n, frontierPerCapitaOrWorld = 0) {
  if (!st || !n) return false;
  if (!(st.flags instanceof Set)) {
    st.flags = new Set(Array.isArray(st.flags) ? st.flags : []);
  }
  const frontierPerCapita = typeof frontierPerCapitaOrWorld === 'object' && frontierPerCapitaOrWorld !== null
    ? Number(frontierPerCapitaOrWorld.frontierPerCapita ?? 0)
    : Number(frontierPerCapitaOrWorld ?? 0);

  // Sync ongoing world war flag cleanly without touching scripted flags
  if (n.atWarWith) {
    st.flags.add('at_war');
    st.flags.add('ever_at_war');
    st.flags.add('_world_war_active');
  } else if (st.flags.has('_world_war_active')) {
    st.flags.delete('_world_war_active');
    st.flags.delete('at_war');
  }

  const queue = n.pendingPeerSync;
  if (!Array.isArray(queue) || queue.length === 0) return false;

  for (let i = 0; i < queue.length; i++) {
    const entry = queue[i];
    if (!entry) continue;
    if (Number.isFinite(entry.popDelta) && entry.popDelta !== 0) {
      st.pop = Math.max(100, Math.round(Number(st.pop ?? 100) + entry.popDelta));
    }
    if (Number.isFinite(entry.gdpDelta) && entry.gdpDelta !== 0) {
      st.gdp = Math.max(1, Math.round(Number(st.gdp ?? 1) + entry.gdpDelta));
    }
    if (Number.isFinite(frontierPerCapita) && frontierPerCapita > 0) {
      const maxGdp = Math.floor(Math.max(100, Number(st.pop ?? 100)) * frontierPerCapita * 1.6);
      st.gdp = Math.min(st.gdp, maxGdp);
    }
    st.gdpPpp = Math.round(Number(st.gdp ?? 1) / Math.max(1, Number(st.pop ?? 1)));
    if (Number.isFinite(entry.stabilityDelta) && entry.stabilityDelta !== 0) {
      st.stability = clamp(Number(st.stability ?? 50) + entry.stabilityDelta, 0, 100);
    }
    if (Number.isFinite(entry.prestigeDelta) && entry.prestigeDelta !== 0) {
      st.prestige = clamp(Number(st.prestige ?? 50) + entry.prestigeDelta, 0, 100);
    }
    if (Number.isFinite(entry.warsFoughtDelta) && entry.warsFoughtDelta !== 0) {
      st.warsFought = Math.max(0, Number(st.warsFought ?? 0) + entry.warsFoughtDelta);
      st.flags.add('ever_at_war');
    }
    if (Number.isFinite(entry.annexedCountDelta) && entry.annexedCountDelta !== 0) {
      st.annexedCount = Math.max(0, Number(st.annexedCount ?? 0) + entry.annexedCountDelta);
      if (st.annexedCount > 0) st.flags.add('conquered_rivals');
    }
  }

  n.pendingPeerSync = [];
  return true;
}

function recordPeerWarOutcome(n, evalYear, deltas) {
  if (!n || (!n.isPeer && !n.isPlayer)) return;
  if (!Array.isArray(n.pendingPeerSync)) n.pendingPeerSync = [];
  n.pendingPeerSync.push({
    year: evalYear,
    popDelta: deltas.popDelta ?? 0,
    gdpDelta: deltas.gdpDelta ?? 0,
    stabilityDelta: deltas.stabilityDelta ?? 0,
    prestigeDelta: deltas.prestigeDelta ?? 0,
    warsFoughtDelta: deltas.warsFoughtDelta ?? 1,
    annexedCountDelta: deltas.annexedCountDelta ?? 0,
  });
}

export function syncCountryStateIntoNation(world, st, n, allowSingularityClaim = true) {
  if (!st || !n) return;
  const evalYear = Number(world.year ?? 2000);
  if (!(st.wonders instanceof Set)) {
    st.wonders = new Set(Array.isArray(st.wonders) ? st.wonders : []);
  }

  n.pop = Math.max(100, Number(st.pop ?? n.pop));
  n.gdp = Math.max(1, Number(st.gdp ?? n.gdp));
  n.gdpPpp = Math.round(n.gdp / Math.max(1, n.pop));
  n.le = clamp(st.le ?? n.le, 35, 120);
  n.econ = clamp(st.economy ?? n.econ, 0, 100);
  n.economy = n.econ;
  n.tech = clamp(st.tech ?? n.tech, 0, getTechCap(evalYear));
  n.mil = clamp(st.military ?? n.mil, 0, 100);
  n.military = n.mil;
  n.stab = clamp(st.stability ?? n.stab, 0, 100);
  n.stability = n.stab;
  n.happiness = clamp(st.happiness ?? n.happiness, 0, 100);
  n.liberty = clamp(st.liberty ?? n.liberty, 0, 100);
  n.ecology = clamp(st.ecology ?? n.ecology, 0, 100);
  n.prestige = clamp(st.prestige ?? n.prestige, 0, 100);

  if (st.policies) {
    n.regime = st.policies.regimeTrack || n.regime;
    n.diplo = st.policies.diploStance || n.diplo;
    n.bloc = deriveBloc(n.continent, n.regime, n.diplo);
  }
  n.hasNukes = Boolean(st.hasNukes);
  n.nukeStatus = st.nukeStatus || (n.hasNukes ? 'declared' : 'none');

  if (st.dead) {
    n.wonders = toWonderArray(st.wonders);
    n.status = mapDeathReasonToStatus(st.deathReason);
    if (n.status === 'fallen' && !n.fallenTo && st.fallenTo) {
      n.fallenTo = st.fallenTo;
    }
    releaseSingularityIfHeld(world, n.iso3);
    return;
  }

  const prevSingularity = st.singularityTrack || null;

  // Reconcile externally claimed global SingularityBonus back into CountryState and keep wonders intact
  if (evalYear >= 2026 && world.singularityHolders) {
    for (const [track, wonderId] of [['agi', 'agi_dominance'], ['superhuman', 'superhuman_legion']]) {
      const holder = world.singularityHolders[track];
      if (holder === n.iso3) {
        const mult = clamp(Number(n.singularityMult ?? 1) >= 3 ? Number(n.singularityMult) : 4, 3, 5);
        n.singularityMult = mult;
        if (!n.singularityTrack) n.singularityTrack = track;
        if (!st.singularityTrack) st.singularityTrack = track;
        st.singularityMult = mult;
        st.wonders.add(wonderId);
      } else if (holder && holder !== n.iso3 && st.singularityTrack === track) {
        st.singularityTrack = null;
        st.singularityMult = 1;
      }
    }
  }

  const mergedWonders = new Set(st.wonders);
  for (const w of toWonderArray(n.wonders)) {
    if (
      (w === 'agi_dominance' && world.singularityHolders?.agi === n.iso3)
      || (w === 'superhuman_legion' && world.singularityHolders?.superhuman === n.iso3)
    ) {
      mergedWonders.add(w);
      st.wonders.add(w);
    }
  }
  n.wonders = Array.from(mergedWonders);

  if (!world.singularityHolders) {
    world.singularityHolders = { agi: null, superhuman: null, starArk: null };
  }
  if (evalYear >= 2060 && hasEntry(st.wonders, 'star_ark') && world.singularityHolders.starArk == null) {
    world.singularityHolders.starArk = n.iso3;
  }

  if (allowSingularityClaim && evalYear >= 2026) {
    if (hasEntry(st.wonders, 'agi_dominance') || (st.singularityTrack === 'agi' && Number(st.singularityMult ?? 1) >= 3)) {
      if (world.singularityHolders.agi == null) {
        const claimed = claimSingularityBonus(world, n.iso3, 'agi', st.singularityMult >= 3 ? st.singularityMult : 4);
        if (claimed) {
          st.singularityTrack = 'agi';
          st.singularityMult = n.singularityMult;
        }
      }
    }
    if (hasEntry(st.wonders, 'superhuman_legion') || (st.singularityTrack === 'superhuman' && Number(st.singularityMult ?? 1) >= 3)) {
      if (world.singularityHolders.superhuman == null) {
        const claimed = claimSingularityBonus(world, n.iso3, 'superhuman', st.singularityMult >= 3 ? st.singularityMult : 4);
        if (claimed) {
          st.singularityTrack = 'superhuman';
          st.singularityMult = n.singularityMult;
        }
      }
    }
  }

  if (!prevSingularity && st.singularityTrack) {
    recordHighlight(st, { year: evalYear, kind: 'singularity', track: st.singularityTrack });
  }
}

function buildPeerLookup(peerSet) {
  const peerByIso3 = new Map();
  if (!peerSet) return peerByIso3;
  const items = peerSet instanceof Set || Array.isArray(peerSet)
    ? Array.from(peerSet)
    : (typeof peerSet === 'object' ? Object.values(peerSet) : []);

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (typeof item === 'string') {
      peerByIso3.set(item, { iso3: item, state: null });
    } else if (item && typeof item === 'object') {
      const iso3 = item.iso3 || item.state?.iso3;
      if (iso3) peerByIso3.set(iso3, item);
    }
  }
  return peerByIso3;
}

function markPeerDeadFromWorld(peer, evalYear, status, fallenTo) {
  if (!peer || !peer.state) return;
  const reason = status === 'fallen' ? 'annexed' : status;
  peer.snapshots?.delete?.(evalYear);
  if (peer.snapshots instanceof Map && evalYear - 1 >= 2026 && !peer.snapshots.has(evalYear - 1)) {
    const snap = peer._lastAliveYear === evalYear - 1
      ? peer._lastAliveSnapshot
      : (peer._prevAliveYear === evalYear - 1 ? peer._prevAliveSnapshot : null);
    if (snap) {
      peer.snapshots.set(evalYear - 1, structuredClone(snap));
    }
  }
  peer.dead = true;
  peer.deathYear = evalYear;
  peer.deathReason = reason;
  peer.state.dead = true;
  peer.state.deathReason = reason;
  if (fallenTo) peer.state.fallenTo = fallenTo;
}

function stepAiNationMetricsAndMacro(n, evalYear, era, frontierPerCapita, nuclearWinter, rng) {
  const techCap = getTechCap(evalYear);
  const isTechnocracy = n.regime === 'technocracy';
  const isStrongman = n.regime === 'strongman';

  // Occasional policy drift in Era 2+
  if (evalYear > 2026 && rng.chance(0.018)) {
    const regimes = ['parliament', 'strongman', 'technocracy', 'oligarchy', 'commune', 'monarchy'];
    n.regime = regimes[rng.int(0, regimes.length)];
    const diplos = ['neutral', 'ally_bloc', 'wolf_diplomacy', 'expansion', 'isolation'];
    const diploWeights = n.mil > 65 ? [0.28, 0.25, 0.22, 0.17, 0.08] : [0.38, 0.32, 0.12, 0.06, 0.12];
    n.diplo = diplos[rng.weighted(diploWeights)];
    n.bloc = deriveBloc(n.continent, n.regime, n.diplo);
  }

  // Metric drift
  const warDrag = n.atWarWith ? -1.4 : 0;
  const econDelta = (isTechnocracy ? 0.35 : 0) + (n.stab - 50) * 0.015 + rng.float(-0.9, 1.0) + warDrag;
  n.econ = clamp(n.econ + econDelta, 5, 98);
  n.economy = n.econ;

  const stabDelta = (isStrongman ? 0.25 : 0) + (n.econ - 50) * 0.012 - (n.atWarWith ? 1.6 : 0) + rng.float(-1.1, 1.1);
  n.stab = clamp(n.stab + stabDelta, 0, 99);
  n.stability = n.stab;

  const techGain = Math.max(
    0,
    (era >= 2 ? 0.68 : 0.42) + (n.econ / 100) * 0.55 + (isTechnocracy ? 0.5 : 0) + rng.float(-0.1, 0.35),
  );
  n.tech = clamp(n.tech + techGain, 5, techCap);

  const milDelta = (n.diplo === 'expansion' || n.diplo === 'wolf_diplomacy' ? 0.6 : -0.1) + (n.atWarWith ? 0.5 : 0) + rng.float(-0.6, 0.6);
  n.mil = clamp(n.mil + milDelta, 5, 99);
  n.military = n.mil;

  n.happiness = clamp(n.happiness + (n.econ - 50) * 0.015 + (n.stab - 50) * 0.01 - (n.atWarWith ? 1.5 : 0) - nuclearWinter * 0.1 + rng.float(-0.7, 0.7), 5, 98);
  n.liberty = clamp(n.liberty + (n.regime === 'parliament' ? 0.3 : (isStrongman ? -0.35 : 0)) + rng.float(-0.5, 0.5), 3, 98);
  n.ecology = clamp(n.ecology - (n.econ > 75 ? 0.15 : 0) + (n.tech > 110 ? 0.25 : 0) - nuclearWinter * 0.2 + rng.float(-0.4, 0.4), 5, 98);
  n.prestige = clamp(n.prestige + (n.tech > 90 ? 0.25 : 0) - (n.diplo === 'expansion' ? 0.35 : 0) + rng.float(-0.5, 0.5), 5, 98);

  if (evalYear <= 2026) return;

  // Sea-level adaptation for AI micro-islands (2035-2069)
  if (n.seaLevelRisk && !n._survivalSecured && evalYear >= 2035) {
    const adaptProb = n.econ >= 50 || n.tech >= 65 ? 0.075 : 0.045;
    if (rng.chance(adaptProb)) {
      n._survivalSecured = true;
    }
  }

  // Nuclear proliferation (rare in Era 2+)
  if (!n.hasNukes && evalYear >= 2028 && n.mil >= 74 && n.tech >= 72 && (n.diplo === 'expansion' || n.diplo === 'wolf_diplomacy')) {
    if (rng.chance(0.03)) {
      n.hasNukes = true;
      n.nukeStatus = 'declared';
    }
  }

  // Era 2+ regular wonder & rare SingularityBonus claims by AI
  if (n.tech >= 95 && !n.wonders.includes('space_elevator') && rng.chance(0.025)) {
    n.wonders.push('space_elevator');
  }
  if (n.tech >= 100 && !n.wonders.includes('ai_overlord') && rng.chance(0.02)) {
    n.wonders.push('ai_overlord');
  }
  if (evalYear >= 2066 && n.tech >= 145 && !n.wonders.includes('star_ark') && rng.chance(0.03)) {
    n.wonders.push('star_ark');
  }

  // Demographics
  const targetLe = clamp(56 + n.econ * 0.16 + n.happiness * 0.08 + n.ecology * 0.06 + (n.tech > 110 ? 6 : 0) - nuclearWinter * 0.22, 40, 112);
  n.le = clamp(n.le + (targetLe - n.le) * 0.08, 38, 115);

  const birth = clamp(28 - n.econ * 0.12 - Math.min(n.tech, 100) * 0.08, 7, 42);
  const death = Math.max(4, 1000 / Math.max(40, n.le) + (n.atWarWith ? 2.5 : 0) + nuclearWinter * 0.3);
  const popRate = clamp((birth - death) / 1000, -0.04, 0.035);
  n.pop = Math.max(100, Math.round(n.pop * (1 + popRate)));

  // Catch-up GDP growth + FrontierPerCapita * 1.6 ceiling
  const perCapita = n.gdp / Math.max(1, n.pop);
  const econBase = -0.015 + (n.econ / 100) * 0.065;
  let catchup = 0;
  if (perCapita < frontierPerCapita) {
    const gap = clamp((frontierPerCapita - perCapita) / frontierPerCapita, 0, 1);
    const maxCatchup = era === 2 ? 0.11 : 0.14;
    const readiness = clamp(0.35 + 0.35 * (n.stab / 100) + 0.3 * (Math.min(n.tech, 100) / 100), 0.2, 1.0);
    catchup = maxCatchup * Math.pow(gap, 0.85) * readiness;
  }
  const stabMod = n.stab >= 50 ? ((n.stab - 50) / 50) * 0.008 : -((50 - n.stab) / 50) * 0.035;
  const drag = n.powerRank >= 1 && n.powerRank <= 10 ? (11 - n.powerRank) * 0.0018 : 0;
  const warPenalty = n.atWarWith ? 0.025 : 0;
  const winterPenalty = nuclearWinter * 0.0012;

  const growth = clamp(econBase + catchup + stabMod + n._baseGrowth - drag - warPenalty - winterPenalty, -0.22, 0.20);
  const maxGdp = Math.floor(n.pop * frontierPerCapita * 1.6);
  n.gdp = Math.max(1, Math.min(maxGdp, Math.round(n.gdp * (1 + growth))));
  n.gdpPpp = Math.round(n.gdp / Math.max(1, n.pop));
}

function tryAiSingularityRace(world, nationList, evalYear, rng) {
  if (evalYear < 2038) return;
  for (const track of ['agi', 'superhuman']) {
    if (world.singularityHolders[track] != null) continue;
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < nationList.length; i++) {
      const n = nationList[i];
      if (!isActiveNation(n) || n.isPlayer || n.isPeer) continue;
      if (n.tech < 110) continue;
      const score = n.tech + n.econ * 0.25 + (n.regime === 'technocracy' ? 12 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = n;
      }
    }
    if (best && rng.chance(0.12)) {
      if (claimSingularityBonus(world, best.iso3, track, rng.int(3, 6))) {
        pushWorldLogEntry(world, {
          year: evalYear,
          kind: 'singularity',
          iso3: best.iso3,
          track,
          isPeer: Boolean(best.isPeer),
        });
      }
    }
  }
  // Era 3 first Star Ark global race (exclusive milestone holder for star_pioneer; no PowerScore mult)
  if (evalYear >= 2066 && world.singularityHolders && world.singularityHolders.starArk == null) {
    let bestArk = null;
    let bestArkScore = -1;
    for (let i = 0; i < nationList.length; i++) {
      const n = nationList[i];
      if (!isActiveNation(n) || n.isPlayer || n.isPeer) continue;
      if (n.tech < 120) continue;
      const score = n.tech + n.econ * 0.25 + (n.regime === 'technocracy' ? 10 : 0);
      if (score > bestArkScore) {
        bestArkScore = score;
        bestArk = n;
      }
    }
    if (bestArk && rng.chance(0.22)) {
      world.singularityHolders.starArk = bestArk.iso3;
      if (!Array.isArray(bestArk.wonders)) bestArk.wonders = toWonderArray(bestArk.wonders);
      if (!bestArk.wonders.includes('star_ark')) {
        bestArk.wonders.push('star_ark');
      }
    }
  }
}

function stepGeopoliticsAndHazards(world, nationList, peerByIso3, evalYear, rng) {
  let newWars = 0;
  let endedWars = 0;
  let annexations = 0;
  let routineWarLogCount = 0;
  const isPeerNation = (n) => Boolean(n && (n.isPeer || peerByIso3.has(n.iso3)));
  const isPlayerNation = (n) => Boolean(n && (n.isPlayer || n.iso3 === world.playerIso3));

  // 1. Resolve ongoing wars
  for (let i = 0; i < world.globalWars.length; i++) {
    const war = world.globalWars[i];
    if (war.status !== 'ongoing') continue;
    const att = world.nations[war.attacker];
    const def = world.nations[war.defender];
    if (!isActiveNation(att) || !isActiveNation(def)) {
      war.status = 'ended';
      war.endYear = evalYear;
      if (att) att.atWarWith = null;
      if (def) def.atWarWith = null;
      endedWars += 1;
      continue;
    }

    const duration = evalYear - war.startYear;
    if (duration < 1) continue;

    const attPower = att.mil * 0.6 + Math.log10(Math.max(1, att.gdp)) * 4 + att.stab * 0.2 + rng.float(-10, 10);
    const defAllyBonus = def.diplo === 'ally_bloc' ? 8 : 0;
    const defPower = def.mil * 0.6 + Math.log10(Math.max(1, def.gdp)) * 4 + def.stab * 0.2 + defAllyBonus + rng.float(-10, 10);

    // Rare nuclear strike in desperate or escalatory war
    const hasBothNukes = att.hasNukes && def.hasNukes;
    const isAggressiveWar = att.diplo === 'expansion' || att.diplo === 'wolf_diplomacy' || def.diplo === 'expansion' || def.diplo === 'wolf_diplomacy';
    const nukeEscProb = hasBothNukes
      ? (world.doomsdayClock >= 30 ? 0.09 : 0.05)
      : (world.doomsdayClock >= 35 ? 0.04 : (isAggressiveWar ? 0.025 : 0.008));
    if ((att.hasNukes || def.hasNukes) && duration >= 2 && rng.chance(nukeEscProb)) {
      war.nuclear = true;
      world.nuclearWinter = clamp(world.nuclearWinter + rng.float(14, 26), 0, 100);
      const nukedSide = attPower >= defPower ? def : att;
      const victorSide = nukedSide === def ? att : def;
      nukedSide.status = 'nuked';
      nukedSide.atWarWith = null;
      victorSide.atWarWith = null;
      victorSide.warCooldownUntil = evalYear + 8;
      war.status = 'nuclear_end';
      war.endYear = evalYear;
      war.victor = victorSide.iso3;
      pushWorldLogEntry(world, {
        year: evalYear,
        kind: 'war_nuke',
        victor: victorSide.iso3,
        target: nukedSide.iso3,
        winter: Number(world.nuclearWinter.toFixed(1)),
        involvesPeer: isPeerNation(victorSide) || isPeerNation(nukedSide),
      });
      releaseSingularityIfHeld(world, nukedSide.iso3);
      if (peerByIso3.has(nukedSide.iso3)) {
        markPeerDeadFromWorld(peerByIso3.get(nukedSide.iso3), evalYear, 'nuked', null);
      }
      if (victorSide.isPeer || victorSide.isPlayer) {
        victorSide.stab = clamp(victorSide.stab - 5, 0, 100);
        victorSide.stability = victorSide.stab;
        recordPeerWarOutcome(victorSide, evalYear, {
          stabilityDelta: -5,
          warsFoughtDelta: 1,
        });
      }
      endedWars += 1;
      continue;
    }

    const shouldConclude = duration >= 3
      || (!att.hasNukes && !def.hasNukes && Math.abs(attPower - defPower) > 14)
      || (duration >= 2 && (Math.abs(attPower - defPower) > 14 || rng.chance(0.4)))
      || (!hasBothNukes && rng.chance(0.4));
    if (!shouldConclude) continue;

    const victor = attPower >= defPower ? att : def;
    const loser = victor === att ? def : att;
    const decisiveGap = Math.abs(attPower - defPower);

    const annexChance = loser.isPlayer
      ? 0.34
      : (victor.isPlayer ? 0.34 : (victor.diplo === 'expansion' ? 0.55 : 0.25));
    const canAnnex =
      !loser.hasNukes
      && (victor.diplo === 'expansion' || decisiveGap > (loser.isPlayer ? 12 : 18))
      && rng.chance(annexChance);

    if (canAnnex) {
      // Absorb a portion of loser's BaseMass (pop and gdp) into victor
      const popShare = victor.isPlayer ? 0.25 : 0.35;
      const gdpShare = victor.isPlayer ? 0.32 : 0.45;
      const popGain = Math.round(loser.pop * popShare);
      const rawGdpGain = Math.round(loser.gdp * gdpShare);
      const nextPop = Math.max(100, victor.pop + popGain);
      const maxVictorGdp = Math.floor(nextPop * (world.frontierPerCapita || 80_000) * 1.6);
      const cappedGdp = Math.max(1, Math.min(maxVictorGdp, victor.gdp + rawGdpGain));
      const actualGdpGain = cappedGdp - victor.gdp;
      victor.pop = nextPop;
      victor.gdp = cappedGdp;
      victor.gdpPpp = Math.round(victor.gdp / Math.max(1, victor.pop));
      victor.prestige = clamp(victor.prestige - 4, 0, 100);
      victor.stab = clamp(victor.stab - 5, 0, 100);
      victor.stability = victor.stab;
      recordPeerWarOutcome(victor, evalYear, {
        popDelta: popGain,
        gdpDelta: actualGdpGain,
        prestigeDelta: -4,
        stabilityDelta: -5,
        warsFoughtDelta: 1,
        annexedCountDelta: 1,
      });

      loser.status = 'fallen';
      loser.fallenTo = victor.iso3;
      releaseSingularityIfHeld(world, loser.iso3);
      if (peerByIso3.has(loser.iso3)) {
        markPeerDeadFromWorld(peerByIso3.get(loser.iso3), evalYear, 'fallen', victor.iso3);
      }
      war.outcome = 'annexation';
      annexations += 1;
      pushWorldLogEntry(world, {
        year: evalYear,
        kind: 'war_annex',
        victor: victor.iso3,
        loser: loser.iso3,
        involvesPeer: isPeerNation(victor) || isPeerNation(loser),
      });
    } else {
      // Reparations / stalemate settlement
      const transfer = Math.round(loser.gdp * 0.03);
      const rawRepGain = Math.round(transfer * 0.7);
      const maxVictorGdp = Math.floor(Math.max(100, victor.pop) * (world.frontierPerCapita || 80_000) * 1.6);
      const cappedVictorGdp = Math.max(1, Math.min(maxVictorGdp, victor.gdp + rawRepGain));
      const actualRepGain = cappedVictorGdp - victor.gdp;
      loser.gdp = Math.max(1, loser.gdp - transfer);
      victor.gdp = cappedVictorGdp;
      loser.gdpPpp = Math.round(loser.gdp / Math.max(1, loser.pop));
      victor.gdpPpp = Math.round(victor.gdp / Math.max(1, victor.pop));
      loser.stab = clamp(loser.stab - 6, 0, 100);
      loser.stability = loser.stab;
      victor.prestige = clamp(victor.prestige + 4, 0, 100);
      recordPeerWarOutcome(victor, evalYear, {
        gdpDelta: actualRepGain,
        prestigeDelta: 4,
        warsFoughtDelta: 1,
      });
      recordPeerWarOutcome(loser, evalYear, {
        gdpDelta: -transfer,
        stabilityDelta: -6,
        warsFoughtDelta: 1,
      });
      war.outcome = 'treaty';
      const involvesPeer = isPeerNation(victor) || isPeerNation(loser);
      const involvesPlayer = isPlayerNation(victor) || isPlayerNation(loser);
      if (involvesPeer || involvesPlayer || routineWarLogCount < 3) {
        if (!involvesPeer && !involvesPlayer) routineWarLogCount += 1;
        pushWorldLogEntry(world, {
          year: evalYear,
          kind: 'war_treaty',
          victor: victor.iso3,
          loser: loser.iso3,
          involvesPeer,
        });
      }
    }

    victor.atWarWith = null;
    loser.atWarWith = null;
    victor.warCooldownUntil = evalYear + 6;
    loser.warCooldownUntil = evalYear + 6;
    war.status = 'ended';
    war.endYear = evalYear;
    war.victor = victor.iso3;
    endedWars += 1;
  }

  // 2. Start new local wars using Euclidean mapXY distance + continent/projection (no border graph)
  let ongoingCount = 0;
  for (let i = 0; i < world.globalWars.length; i++) {
    if (world.globalWars[i].status === 'ongoing') ongoingCount += 1;
  }

  if (ongoingCount < 8) {
    const startIdx = rng.int(0, nationList.length);
    for (let k = 0; k < nationList.length && ongoingCount < 8; k++) {
      const att = nationList[(startIdx + k) % nationList.length];
      if (!isActiveNation(att) || att.isPeer) continue;
      if (att.atWarWith || evalYear < att.warCooldownUntil || att.mil < 35) continue;

      let aggrProb = att.diplo === 'expansion' ? 0.06 : (att.diplo === 'wolf_diplomacy' ? 0.025 : 0.006);
      if (att.isPlayer) {
        if (att.diplo === 'expansion') aggrProb = 0.042;
        else if (att.diplo === 'wolf_diplomacy') aggrProb = 0.014;
        else aggrProb = 0;
      }
      if (aggrProb <= 0 || !rng.chance(aggrProb)) continue;

      const projectionRange = 0.14 + (att.mil / 100) * 0.25 + (att.hasNukes ? 0.15 : 0);
      let bestTarget = null;
      let bestScore = -Infinity;

      for (let j = 0; j < nationList.length; j++) {
        const def = nationList[j];
        if (!isActiveNation(def) || def.iso3 === att.iso3 || def.atWarWith) continue;
        if (def.isPlayer && def.diplo === 'isolation') continue;
        if (def.bloc === att.bloc && def.bloc !== 'non_aligned') continue;
        const dist = Math.hypot(att.mapXY[0] - def.mapXY[0], att.mapXY[1] - def.mapXY[1]);
        if (dist > projectionRange && def.continent !== att.continent) continue;

        let targetScore = (1 - dist) * 28 + (att.mil - def.mil) * 0.35 + rng.float(0, 18);
        if (def.continent === att.continent) targetScore += 10;
        if (def.hasNukes && !att.hasNukes) targetScore -= 45;
        if (
          att.hasNukes
          && def.hasNukes
          && (att.diplo === 'expansion' || att.diplo === 'wolf_diplomacy')
          && (def.diplo === 'expansion' || def.diplo === 'wolf_diplomacy')
        ) {
          targetScore += 22;
        }
        if (def.isPlayer && def.diplo === 'ally_bloc') targetScore -= 18;
        if (def.isPlayer && def.hasNukes && def.diplo !== 'expansion' && def.diplo !== 'wolf_diplomacy') targetScore -= 14;
        if (targetScore > bestScore) {
          bestScore = targetScore;
          bestTarget = def;
        }
      }

      if (bestTarget && bestScore > 12) {
        att.atWarWith = bestTarget.iso3;
        bestTarget.atWarWith = att.iso3;
        world.globalWars.push({
          id: `war_${evalYear}_${att.iso3}_${bestTarget.iso3}`,
          startYear: evalYear,
          endYear: null,
          attacker: att.iso3,
          defender: bestTarget.iso3,
          status: 'ongoing',
          victor: null,
          nuclear: false,
        });
        ongoingCount += 1;
        newWars += 1;
        const involvesPeer = isPeerNation(att) || isPeerNation(bestTarget);
        const involvesPlayer = isPlayerNation(att) || isPlayerNation(bestTarget);
        if (involvesPeer || involvesPlayer || routineWarLogCount < 3) {
          if (!involvesPeer && !involvesPlayer) routineWarLogCount += 1;
          pushWorldLogEntry(world, {
            year: evalYear,
            kind: 'war_start',
            attacker: att.iso3,
            defender: bestTarget.iso3,
            involvesPeer,
          });
        }
      }
    }
  }

  // 3. Sea-level submersion & collapse hazards for unprotected AI nations
  for (let i = 0; i < nationList.length; i++) {
    const n = nationList[i];
    if (!isActiveNation(n) || n.isPlayer || n.isPeer) continue;

    if (n.seaLevelRisk && evalYear >= 2070 && !n._survivalSecured && rng.chance(0.22)) {
      n.status = 'submerged';
      n.atWarWith = null;
      releaseSingularityIfHeld(world, n.iso3);
      pushWorldLogEntry(world, {
        year: evalYear,
        kind: 'nation_submerged',
        iso3: n.iso3,
        isPeer: isPeerNation(n),
      });
      continue;
    }

    if (n.stab <= 5) {
      n._lowStabStreak = (n._lowStabStreak ?? 0) + 1;
      if (n._lowStabStreak >= 4 && rng.chance(0.35)) {
        n.status = 'dissolved';
        n.atWarWith = null;
        releaseSingularityIfHeld(world, n.iso3);
        pushWorldLogEntry(world, {
          year: evalYear,
          kind: 'nation_dissolved',
          iso3: n.iso3,
          isPeer: isPeerNation(n),
        });
      }
    } else {
      n._lowStabStreak = 0;
    }
  }

  return { newWars, endedWars, annexations, ongoingCount };
}

/**
 * Advance the 193-nation world simulation by 1 year.
 * @param {object} world
 * @param {object|null} [playerSt]
 * @param {Array|Set|null} [peerSet]
 * @param {object} [rng]
 * @returns {{ year: number, era: number, activeCount: number, newWars: number, endedWars: number, annexations: number, nuclearWinter: number, doomsdayClock: number, frontierPerCapita: number }}
 */
export function stepWorldYear(world, playerSt = null, peerSet = null, rng = null) {
  if (!world || !world.nations) {
    throw new Error('WorldState is required');
  }
  if (!Array.isArray(world.worldLog)) {
    world.worldLog = [];
  }
  if (!world._alertFlags || typeof world._alertFlags !== 'object') {
    world._alertFlags = {
      doomsday50: false,
      doomsday75: false,
      nuclearWinter20: false,
    };
  }
  const nationList = getNationList(world);
  world.year = Number(world.year ?? 2000) + 1;
  const evalYear = world.year;
  world.era = getEra(evalYear);

  const stepRng = rng && typeof rng.chance === 'function'
    ? rng
    : (world._rng || makeRng((Number(world.seed ?? 1) ^ Math.imul(evalYear, 2654435761)) >>> 0));

  const peerByIso3 = buildPeerLookup(peerSet);
  const playerIso3 = playerSt?.iso3 || world.playerIso3 || null;
  if (playerIso3 && world.nations[playerIso3]) {
    world.playerIso3 = playerIso3;
    world.nations[playerIso3].isPlayer = true;
  }

  // Ensure any externally inactivated singularity holder releases its slot
  for (const track of ['agi', 'superhuman']) {
    const holderIso = world.singularityHolders?.[track];
    if (holderIso && !isActiveNation(world.nations[holderIso])) {
      releaseSingularityIfHeld(world, holderIso);
    }
  }

  // Sync player state (respecting death & wonder/singularity claims)
  if (playerSt && playerSt.iso3 && world.nations[playerSt.iso3]) {
    syncCountryStateIntoNation(world, playerSt, world.nations[playerSt.iso3], true);
  }

  // Mark peers and sync any peers already stepped to evalYear
  for (const [iso3, peer] of peerByIso3.entries()) {
    const n = world.nations[iso3];
    if (!n) continue;
    n.isPeer = true;
    if (peer?.state && Number(peer.state.year) >= evalYear) {
      syncCountryStateIntoNation(world, peer.state, n, true);
    }
  }

  let newWars = 0;
  let endedWars = 0;
  let annexations = 0;
  let ongoingCount = 0;

  if (evalYear <= 2026) {
    // 2000-2026 Historical Anchor Lock: zero deviation for all non-player nations & peers, zero annexation
    for (let i = 0; i < nationList.length; i++) {
      const n = nationList[i];
      if (n.iso3 === playerIso3) continue;
      n.pop = histVal(n.iso3, 'pop', evalYear);
      n.gdp = histVal(n.iso3, 'gdp', evalYear);
      n.gdpPpp = Math.round(n.gdp / Math.max(1, n.pop));
      n.le = histVal(n.iso3, 'le', evalYear);
      n.status = 'active';
      n.fallenTo = null;
      n.atWarWith = null;
      n.tech = Math.min(n.tech, 100);
    }
    world.annexationCount2000_2026 = 0;
    world.frontierPerCapita = computeFrontierPerCapita(nationList, evalYear, world.frontierPerCapita);
  } else {
    // 2026+ Free Evolution
    world.frontierPerCapita = computeFrontierPerCapita(nationList, evalYear, world.frontierPerCapita);
    world.nuclearWinter = Number(Math.max(0, Number(world.nuclearWinter ?? 0) - 1.5).toFixed(2));

    for (let i = 0; i < nationList.length; i++) {
      const n = nationList[i];
      if (!isActiveNation(n) || n.iso3 === playerIso3 || peerByIso3.has(n.iso3)) {
        continue;
      }
      stepAiNationMetricsAndMacro(n, evalYear, world.era, world.frontierPerCapita, world.nuclearWinter, stepRng);
      if (evalYear >= 2060 && world.singularityHolders && world.singularityHolders.starArk == null && n.wonders.includes('star_ark')) {
        world.singularityHolders.starArk = n.iso3;
      }
    }

    tryAiSingularityRace(world, nationList, evalYear, stepRng);
    const geo = stepGeopoliticsAndHazards(world, nationList, peerByIso3, evalYear, stepRng);
    newWars = geo.newWars;
    endedWars = geo.endedWars;
    annexations = geo.annexations;
    ongoingCount = geo.ongoingCount;

    // Immediately reconcile any world war results onto peer CountryStates present in peerByIso3
    for (const [iso3, peer] of peerByIso3.entries()) {
      const wn = world.nations[iso3];
      if (!wn || !peer?.state || peer.dead || peer.state.dead) continue;
      const synced = applyPendingPeerSync(peer.state, wn, world.frontierPerCapita);
      if (synced && Number(peer.state.year) === evalYear) {
        const updatedSnap = serializeCountryState(peer.state);
        peer._lastAliveYear = evalYear;
        peer._lastAliveSnapshot = updatedSnap;
        if (evalYear % 5 === 0 && peer.snapshots instanceof Map) {
          peer.snapshots.set(evalYear, structuredClone(updatedSnap));
        }
      }
    }
  }

  refreshRankings(world);

  // Update doomsday clock [5..100]
  let avgEco = 0;
  let activeCount = 0;
  for (let i = 0; i < nationList.length; i++) {
    if (isActiveNation(nationList[i])) {
      avgEco += nationList[i].ecology;
      activeCount += 1;
    }
  }
  avgEco = activeCount > 0 ? avgEco / activeCount : 50;
  const ecoRisk = avgEco < 45 ? (45 - avgEco) * 0.6 : 0;
  world.doomsdayClock = Number(clamp(12 + ongoingCount * 5 + world.nuclearWinter * 0.75 + ecoRisk, 5, 100).toFixed(1));

  const alertFlags = world._alertFlags;
  if (world.doomsdayClock >= 50 && !alertFlags.doomsday50) {
    alertFlags.doomsday50 = true;
    pushWorldLogEntry(world, {
      year: evalYear,
      kind: 'global_alert',
      alertKind: 'doomsday_50',
      value: world.doomsdayClock,
    });
  }
  if (world.doomsdayClock >= 75 && !alertFlags.doomsday75) {
    alertFlags.doomsday75 = true;
    pushWorldLogEntry(world, {
      year: evalYear,
      kind: 'global_alert',
      alertKind: 'doomsday_75',
      value: world.doomsdayClock,
    });
  }
  if (world.nuclearWinter >= 20 && !alertFlags.nuclearWinter20) {
    alertFlags.nuclearWinter20 = true;
    pushWorldLogEntry(world, {
      year: evalYear,
      kind: 'global_alert',
      alertKind: 'nuclear_winter_20',
      value: Number(world.nuclearWinter.toFixed(1)),
    });
  }

  return {
    year: evalYear,
    era: world.era,
    activeCount,
    newWars,
    endedWars,
    annexations,
    nuclearWinter: world.nuclearWinter,
    doomsdayClock: world.doomsdayClock,
    frontierPerCapita: world.frontierPerCapita,
  };
}
