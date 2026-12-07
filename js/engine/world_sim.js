/**
 * 193-nation world simulation engine integrated with sim-v3.9 geopolitics.js:
 * - ZERO annexation: 2026+ never sets status='fallen'/'annexed' (wars & coups create vassals only)
 * - 2000-2026 historical anchor lock on gdp/pop/le for non-player & peer nations (zero deviation)
 * - Era 1 geopolitics enabled from 2001 (swing-state joins, coups, 2008+ AI strikes, 2022+ custom blocs,
 *   usurpation) while protecting playerIso3 from AI strikes/coups when year <= 2026
 * - 5 historical baseline blocs + dynamic custom blocs, bloc rankings, and lead-change tracking
 * - 3 global exclusive singularity slots: agi (4x), superhuman (4x), star_ark (milestone)
 * - Structured onNews world events routed into world.worldLog (key + vars for 13-locale rendering)
 * Strictly logic-only: zero DOM dependencies and zero hardcoded prose.
 */

import { makeRng } from '../rng.js';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { histVal } from '../data/world_history.js';
import { SIM_BLOCS_BY_ID, SIM_BALANCE } from '../data/sim_design.js';
import { SINGULARITY_POWER_MULT } from '../data/techs.js';
import { BOTTOM_50_POP_ISO3 } from '../data/endings.js';
import { serializeCountryState, recordHighlight } from './sim.js';
import { deriveCardMods } from './card_draft.js';
import {
  PORT_BORROW_NAVY_CAP,
  getWorldGeo,
  initGeoWorld,
  refreshBlocRankings,
  stepAiGeopoliticsYear,
  computeNationPowerV39,
  computeFreeVassalSlots,
  hasCoastalAccess,
  releaseVassal,
  rebuildVassalLists,
} from './geopolitics.js';

const TL = SIM_BALANCE.timeline;

function clamp(val, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

function round2(val) {
  return Math.round(Number(val) * 100) / 100;
}

function getEra(year) {
  if (year < TL.ERA2_YEAR) return 1;
  if (year < TL.ERA3_YEAR) return 2;
  return 3;
}

function getTechCap(year) {
  return year >= TL.ERA2_YEAR ? 200 : 100;
}

function hasEntry(collection, item) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(item);
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function toRegularWonderArray(wonders) {
  const raw = wonders instanceof Set
    ? Array.from(wonders)
    : (Array.isArray(wonders) ? wonders : []);
  return raw.filter((w) => w && w !== 'agi_dominance' && w !== 'superhuman_legion');
}

function computeNationGrowthBias(country) {
  const m = country.init2000;
  return clamp(((m.economy - 50) * 0.0002) + ((m.tech - 45) * 0.00015), -0.01, 0.015);
}

function isActiveNation(n) {
  return Boolean(n) && n.status === 'active';
}

function mapDeathReasonToStatus(reason) {
  if (reason === 'nuked' || reason === 'submerged' || reason === 'dissolved') return reason;
  // Zero annexation invariant: legacy 'annexed'/'fallen' maps safely to 'dissolved'
  return 'dissolved';
}

function countActiveVassals(geoState, idx) {
  const vlist = geoState?.vassalsOf?.[idx];
  if (!Array.isArray(vlist) || vlist.length === 0) return 0;
  let vc = 0;
  for (let i = 0; i < vlist.length; i += 1) {
    if (geoState.nations?.[vlist[i]]?.status === 'active') vc += 1;
  }
  return vc;
}

function releaseOwnedVassals(geoState, idx) {
  if (!geoState || !Array.isArray(geoState.nations)) return;
  const vlist = [...(geoState.vassalsOf?.[idx] || [])];
  for (let i = 0; i < vlist.length; i += 1) {
    releaseVassal(geoState, vlist[i]);
  }
  if (geoState.nations[idx]?.overlordIdx >= 0) {
    releaseVassal(geoState, idx);
  }
}

/**
 * Compute comprehensive national power score using sim-v3.9 `computeNationPowerV39`.
 * Includes `projFactor` (army/navy) and `sphereFactor` (vassals).
 * In Era 1 (year < 2026), TechMultiplier is capped at <= 1.32x and SingularityBonus is inactive.
 * From 2026+, SingularityBonus (4x) multiplies PowerScore only and never modifies GDP.
 * @param {object} n
 * @param {number} [year=2000]
 * @param {boolean} [hasSingularityBonus]
 * @param {number} [vassalCount]
 * @returns {number}
 */
export function computePowerScore(n, year = 2000, hasSingularityBonus, vassalCount) {
  if (!n || (n.status !== undefined && n.status !== 'active') || n.dead === true) {
    return 0;
  }
  const y = Number.isFinite(Number(year)) ? Number(year) : 2000;
  const regularWonders = toRegularWonderArray(n.wonders);
  const wondersCount = Number.isFinite(n.wondersCount) && !Array.isArray(n.wonders) && !(n.wonders instanceof Set)
    ? Math.max(0, Math.trunc(n.wondersCount))
    : regularWonders.length;
  const rawMult = Number(n.singularityMult ?? 1);
  let singularityMult = 1;
  if (hasSingularityBonus === true) {
    singularityMult = clamp(rawMult >= 3 ? rawMult : SINGULARITY_POWER_MULT, 1, 5);
  } else if (hasSingularityBonus === false) {
    singularityMult = 1;
  } else if (n.singularityTrack && rawMult >= 3) {
    singularityMult = clamp(rawMult, 1, 5);
  } else if (rawMult > 1) {
    singularityMult = clamp(rawMult, 1, 5);
  }
  const vc = Number.isFinite(Number(vassalCount))
    ? Math.max(0, Number(vassalCount))
    : Math.max(0, Number(n.vassalCount ?? 0));

  const score = computeNationPowerV39(
    {
      ...n,
      wondersCount,
      singularityMult,
    },
    y,
    vc,
  );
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
  for (let i = 0; i < nationList.length; i += 1) {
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
    for (let i = 0; i < sliceCount; i += 1) sum += candidates[i];
    topAvg = sum / sliceCount;
  }

  if (year <= TL.ERA2_YEAR || !Number.isFinite(prevFrontier) || prevFrontier <= 0) {
    return Math.max(56_000, Math.round(topAvg));
  }

  const floor = prevFrontier * 0.97;
  const ceil = prevFrontier * 1.032;
  return Math.max(40_000, Math.round(clamp(topAvg, floor, ceil)));
}

function nationHoldsSingularity(world, n) {
  if (!n || !isActiveNation(n)) return false;
  const h = world?.singularityHolders;
  if (h && (h.agi === n.iso3 || h.superhuman === n.iso3)) return true;
  const gs = world?.geoState;
  return Boolean(gs && (gs.singularityAgi === n.iso3 || gs.singularitySuperhuman === n.iso3));
}

function syncSingularityHolders(world) {
  if (!world) return;
  if (!world.singularityHolders) {
    world.singularityHolders = { agi: null, superhuman: null, starArk: null };
  }
  const gs = world.geoState;
  if (!gs) {
    world.singularityStarArk = world.singularityHolders.starArk ?? world.singularityStarArk ?? null;
    world.singularityHolders.starArk = world.singularityStarArk;
    return;
  }
  const agi = world.singularityHolders.agi ?? gs.singularityAgi ?? null;
  const sh = world.singularityHolders.superhuman ?? gs.singularitySuperhuman ?? null;
  const star = world.singularityStarArk ?? world.singularityHolders.starArk ?? gs.singularityStarArk ?? null;
  world.singularityHolders.agi = agi;
  world.singularityHolders.superhuman = sh;
  world.singularityHolders.starArk = star;
  world.singularityStarArk = star;
  gs.singularityAgi = agi;
  gs.singularitySuperhuman = sh;
  gs.singularityStarArk = star;
}

function pushNationMacroToGeo(world, n, gn) {
  if (!n || !gn) return;
  gn.isPlayer = Boolean(n.isPlayer);
  gn.status = n.status === 'fallen' ? 'dissolved' : (n.status || 'active');
  gn.pop = Math.max(100, Number(n.pop ?? gn.pop));
  gn.gdp = Math.max(1, Number(n.gdp ?? gn.gdp));
  gn.gdpPpp = gn.gdp / Math.max(1, gn.pop);
  gn.le = clamp(n.le ?? gn.le, 35, 120);
  gn.economy = clamp(n.economy ?? n.econ ?? gn.economy, 0, 100);
  gn.happiness = clamp(n.happiness ?? gn.happiness, 0, 100);
  gn.liberty = clamp(n.liberty ?? gn.liberty, 0, 100);
  gn.stability = clamp(n.stability ?? n.stab ?? gn.stability, 0, 100);
  gn.tech = clamp(n.tech ?? gn.tech, 0, getTechCap(Number(world.year ?? 2000)));
  gn.military = clamp(n.military ?? n.mil ?? gn.military, 0, 100);
  gn.army = clamp(n.army ?? gn.army, 0, 100);
  gn.navy = clamp(n.navy ?? gn.navy, 0, 100);
  gn.intel = clamp(n.intel ?? gn.intel, 5, 100);
  gn.prestige = clamp(n.prestige ?? gn.prestige, 0, 100);
  gn.ecology = clamp(n.ecology ?? gn.ecology, 0, 100);
  gn.hasNukes = Boolean(n.hasNukes);
  gn.regime = n.regime || gn.regime;
  gn.diplo = n.diplo || gn.diplo;
  const regWonders = toRegularWonderArray(n.wonders);
  gn.wondersCount = regWonders.length;
  gn.hasStarArk = regWonders.includes('star_ark') || Boolean(n.hasStarArk);
  const holds = nationHoldsSingularity(world, n);
  gn.singularityMult = holds ? clamp(Number(n.singularityMult >= 3 ? n.singularityMult : SINGULARITY_POWER_MULT), 1, 5) : 1;
}

/**
 * Mirror geopolitical state from `world.geoState` onto `world.nations` and top-level `world` aliases.
 * @param {object} world
 */
export function syncGeoToWorld(world) {
  const gs = world?.geoState;
  if (!gs || !world?.nations) return;

  for (let i = 0; i < gs.nations.length; i += 1) {
    const gn = gs.nations[i];
    const wn = world.nations[gn.iso3];
    if (!wn) continue;
    wn.blocId = gn.blocId ?? null;
    wn.bloc = gn.blocId || 'non_aligned';
    wn.overlordIdx = Number.isInteger(gn.overlordIdx) ? gn.overlordIdx : -1;
    wn.overlordIso3 = wn.overlordIdx >= 0 ? (gs.nations[wn.overlordIdx]?.iso3 ?? null) : null;
    wn.vassalLoyalty = round2(Number(gn.vassalLoyalty ?? 68));
    wn.vassalCount = countActiveVassals(gs, gn.idx);
    wn.army = round2(clamp(gn.army ?? wn.army ?? 30, 0, 100));
    wn.navy = round2(clamp(gn.navy ?? wn.navy ?? 0, 0, 100));
    wn.intel = round2(clamp(gn.intel ?? wn.intel ?? 25, 5, 100));
    wn.warsFought = Math.max(Number(wn.warsFought ?? 0), Number(gn.warsFought ?? 0));
    wn.hasStarArk = Boolean(gn.hasStarArk || hasEntry(wn.wonders, 'star_ark'));
    if (gn.hasStarArk && !wn.wonders.includes('star_ark')) {
      wn.wonders.push('star_ark');
    }
    if (gn.status !== 'active' && wn.status === 'active') {
      wn.status = mapDeathReasonToStatus(gn.status);
    }
    // Sync AI-claimed singularities back onto world nation
    if (gs.singularityAgi === gn.iso3) {
      if (!wn.singularityTrack) wn.singularityTrack = 'agi';
      wn.singularityMult = Math.max(Number(wn.singularityMult ?? 1), SINGULARITY_POWER_MULT);
    }
    if (gs.singularitySuperhuman === gn.iso3) {
      if (!wn.singularityTrack) wn.singularityTrack = 'superhuman';
      wn.singularityMult = Math.max(Number(wn.singularityMult ?? 1), SINGULARITY_POWER_MULT);
    }
  }

  world.blocs = gs.blocs;
  world.blocOrder = gs.blocOrder;
  world.blocRank1Changes = gs.blocRank1Changes;
  if (!world.singularityHolders) {
    world.singularityHolders = { agi: null, superhuman: null, starArk: null };
  }
  world.singularityHolders.agi = gs.singularityAgi ?? null;
  world.singularityHolders.superhuman = gs.singularitySuperhuman ?? null;
  world.singularityHolders.starArk = gs.singularityStarArk ?? null;
  world.singularityStarArk = gs.singularityStarArk ?? null;
}

export function refreshRankings(world) {
  const list = getNationList(world);
  const year = Number(world.year ?? 2000);
  const gs = world.geoState;

  if (gs && Array.isArray(gs.nations) && gs.nations.length === 193) {
    syncSingularityHolders(world);
    const geo = getWorldGeo();
    for (let i = 0; i < list.length; i += 1) {
      const n = list[i];
      const idx = geo.idxByIso3[n.iso3];
      if (Number.isInteger(idx) && gs.nations[idx]) {
        pushNationMacroToGeo(world, n, gs.nations[idx]);
      }
    }
    const blocRows = refreshBlocRankings(gs, year, null, { emitShiftNews: false });
    world.blocRankings = blocRows;
    world.blocs = gs.blocs;
    world.blocOrder = gs.blocOrder;
    world.blocRank1Changes = gs.blocRank1Changes;

    const active = [];
    for (let i = 0; i < gs.nations.length; i += 1) {
      const gn = gs.nations[i];
      const wn = world.nations[gn.iso3];
      if (!wn) continue;
      wn.blocId = gn.blocId ?? null;
      wn.bloc = gn.blocId || 'non_aligned';
      wn.overlordIdx = Number.isInteger(gn.overlordIdx) ? gn.overlordIdx : -1;
      wn.overlordIso3 = wn.overlordIdx >= 0 ? (gs.nations[wn.overlordIdx]?.iso3 ?? null) : null;
      wn.vassalCount = countActiveVassals(gs, gn.idx);
      if (gn.status !== 'active') {
        wn.powerScore = 0;
        wn.prosperityScore = 0;
        wn.powerRank = 0;
        wn.prosperityRank = 0;
        continue;
      }
      wn.powerScore = gn.powerScore;
      wn.prosperityScore = gn.prospScore;
      wn.powerRank = gn.powerRank;
      wn.prosperityRank = gn.prospRank;
      active.push(wn);
    }

    const byPower = [...active].sort((a, b) => (a.powerRank - b.powerRank) || a.iso3.localeCompare(b.iso3));
    const byProsperity = [...active].sort((a, b) => (a.prosperityRank - b.prosperityRank) || a.iso3.localeCompare(b.iso3));
    const powerRanks = new Array(byPower.length);
    const prosperityRanks = new Array(byProsperity.length);
    const powerRankMap = {};
    const prosperityRankMap = {};

    for (let i = 0; i < byPower.length; i += 1) {
      const n = byPower[i];
      const rank = i + 1;
      powerRanks[i] = n.iso3;
      powerRankMap[n.iso3] = rank;
      n.powerRank = rank;
    }
    for (let i = 0; i < byProsperity.length; i += 1) {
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
    return;
  }

  // Fallback for synthetic worlds without geoState
  const active = [];
  for (let i = 0; i < list.length; i += 1) {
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

  for (let i = 0; i < byPower.length; i += 1) {
    const n = byPower[i];
    const rank = i + 1;
    powerRanks[i] = n.iso3;
    powerRankMap[n.iso3] = rank;
    n.powerRank = rank;
  }
  for (let i = 0; i < byProsperity.length; i += 1) {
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
 * Release any globally exclusive SingularityBonus slot ('agi' / 'superhuman') held by iso3.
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
  const gs = world.geoState;
  if (gs) {
    if (gs.singularityAgi === iso3) gs.singularityAgi = null;
    if (gs.singularitySuperhuman === iso3) gs.singularitySuperhuman = null;
    const geo = getWorldGeo();
    const idx = geo.idxByIso3[iso3];
    if (Number.isInteger(idx) && gs.nations?.[idx]) {
      gs.nations[idx].singularityMult = 1;
    }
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
 * Standardizes multiplier to `4x` (never alters GDP, never pushes into `wonders` quota).
 * @param {object} world
 * @param {string} iso3
 * @param {'agi'|'superhuman'} track
 * @param {number} [mult=4]
 * @returns {boolean}
 */
export function claimSingularityBonus(world, iso3, track, mult = SINGULARITY_POWER_MULT) {
  void mult;
  if (!world || !world.nations || (track !== 'agi' && track !== 'superhuman')) {
    return false;
  }
  if (Number(world.year ?? 2000) < TL.ERA2_YEAR) {
    return false;
  }
  const n = world.nations[iso3];
  if (!isActiveNation(n)) {
    return false;
  }
  if (!world.singularityHolders) {
    world.singularityHolders = { agi: null, superhuman: null, starArk: null };
  }

  const gs = world.geoState;
  const geoProp = track === 'agi' ? 'singularityAgi' : 'singularitySuperhuman';
  const currentHolderIso = world.singularityHolders[track] ?? gs?.[geoProp] ?? null;
  if (currentHolderIso) {
    const currentHolder = world.nations[currentHolderIso];
    if (isActiveNation(currentHolder) && currentHolderIso !== iso3) {
      return false;
    }
    if (!isActiveNation(currentHolder)) {
      releaseSingularityIfHeld(world, currentHolderIso);
    }
  }

  world.singularityHolders[track] = iso3;
  if (gs) {
    gs[geoProp] = iso3;
    const geo = getWorldGeo();
    const idx = geo.idxByIso3[iso3];
    if (Number.isInteger(idx) && gs.nations?.[idx]) {
      gs.nations[idx].singularityMult = SINGULARITY_POWER_MULT;
    }
  }
  if (!n.singularityTrack || n.singularityTrack === track) {
    n.singularityTrack = track;
  }
  n.singularityMult = SINGULARITY_POWER_MULT;

  // NEVER push 'agi_dominance' / 'superhuman_legion' into n.wonders (keeps 2-wonder quota pure)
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
  const gs = world?.geoState ?? null;
  return {
    year,
    era: world?.era ?? getEra(year),
    world,
    geoState: gs,
    blocs: world?.blocs ?? gs?.blocs ?? {},
    blocOrder: world?.blocOrder ?? gs?.blocOrder ?? [],
    blocRankings: world?.blocRankings ?? [],
    frontierPerCapita: world?.frontierPerCapita ?? 56_000,
    globalNuclearWinter: world?.nuclearWinter ?? 0,
    doomsdayClock: world?.doomsdayClock ?? 15,
    warsThisYear: gs?.warsThisYear ?? 0,
    coupsThisYear: gs?.coupsThisYear ?? 0,
    revoltsThisYear: gs?.revoltsThisYear ?? 0,
    aiTechBreakthroughsThisYear: gs?.aiTechBreakthroughsThisYear ?? 0,
    powerRank: world?.powerRankMap?.[iso3] ?? (n?.powerRank > 0 ? n.powerRank : 193),
    prosperityRank: world?.prosperityRankMap?.[iso3] ?? (n?.prosperityRank > 0 ? n.prosperityRank : 193),
    powerRanks: world?.powerRanks || [],
    prosperityRanks: world?.prosperityRanks || [],
    singularityHolders: world?.singularityHolders || { agi: null, superhuman: null, starArk: null },
    singularityStarArk: world?.singularityStarArk ?? world?.singularityHolders?.starArk ?? gs?.singularityStarArk ?? null,
    annexed: false,
    nuked: Boolean(n?.status === 'nuked'),
    worldStatus: n?.status === 'fallen' ? 'dissolved' : (n?.status ?? 'active'),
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
 * Create a structured `onNews` callback routing `geopolitics.js` events into `world.worldLog`,
 * preserving `{ key, vars }` for 13-locale rendering.
 * @param {object} world
 * @param {number} [defaultYear]
 * @returns {(item: object) => void}
 */
export function createWorldNewsHandler(world, defaultYear = null) {
  return (item) => {
    if (!item || typeof item !== 'object') return;
    pushWorldLogEntry(world, {
      year: Number.isFinite(Number(item.year)) ? Number(item.year) : Number(defaultYear ?? world?.year ?? 2000),
      kind: item.kind || 'geo_news',
      key: item.key || null,
      vars: item.vars && typeof item.vars === 'object' ? { ...item.vars } : {},
      severity: item.severity || 'minor',
      actor: item.actor ?? null,
      target: item.target ?? null,
      blocId: item.blocId ?? null,
    });
  };
}

/**
 * Initialize a 193-nation WorldState at year 2000 with full sim-v3.9 `geoState`
 * (5 historical baseline blocs: 77 assigned + 116 non-aligned swing states).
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
  const geoRng = makeRng(safeRng.int(1, 0x7FFFFFFF));

  const nations = {};
  const nationList = new Array(COUNTRIES_193.length);

  for (let i = 0; i < COUNTRIES_193.length; i += 1) {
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
      blocId: null,
      bloc: 'non_aligned',
      overlordIdx: -1,
      overlordIso3: null,
      vassalLoyalty: 68,
      vassalCount: 0,
      hasNukes: Boolean(m.hasNukes),
      nukeStatus: m.nukeStatus || (m.hasNukes ? 'declared' : 'none'),
      status: 'active',
      fallenTo: null,
      wonders: [],
      hasStarArk: false,
      singularityTrack: null,
      singularityMult: 1,
      atWarWith: null,
      warCooldownUntil: 2000,
      warsFought: 0,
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

  const geoState = initGeoWorld(nations, geoRng);
  // Seed initial army/navy/intel/bloc/vassal/diplo from geoState
  for (let i = 0; i < geoState.nations.length; i += 1) {
    const gn = geoState.nations[i];
    const wn = nations[gn.iso3];
    if (!wn) continue;
    wn.army = gn.army;
    wn.navy = gn.navy;
    wn.intel = gn.intel;
    wn.diplo = gn.diplo;
    wn.blocId = gn.blocId;
    wn.bloc = gn.blocId || 'non_aligned';
    wn.overlordIdx = gn.overlordIdx;
    wn.overlordIso3 = gn.overlordIdx >= 0 ? (geoState.nations[gn.overlordIdx]?.iso3 ?? null) : null;
    wn.vassalLoyalty = round2(gn.vassalLoyalty);
    wn.vassalCount = countActiveVassals(geoState, gn.idx);
  }

  const world = {
    playerIso3: playerIso3 ?? null,
    year: TL.START_YEAR,
    era: 1,
    seed,
    nations,
    geoState,
    blocs: geoState.blocs,
    blocOrder: geoState.blocOrder,
    blocRankings: [],
    blocRank1Changes: geoState.blocRank1Changes,
    singularityStarArk: geoState.singularityStarArk,
    powerRanks: [],
    prosperityRanks: [],
    powerRankMap: {},
    prosperityRankMap: {},
    singularityHolders: { agi: null, superhuman: null, starArk: null },
    nuclearWinter: 0,
    doomsdayClock: 15,
    globalWars: [],
    frontierPerCapita: computeFrontierPerCapita(nationList, TL.START_YEAR, 0),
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
  for (let i = 0; i < nationList.length; i += 1) {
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

  // Sync bloc / overlord membership cleanly onto CountryState
  if (n.blocId !== undefined) st.blocId = n.blocId ?? null;
  if (n.overlordIso3 !== undefined) st.overlordIso3 = n.overlordIso3 ?? null;

  // Sync ongoing war flag cleanly without touching scripted flags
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

  for (let i = 0; i < queue.length; i += 1) {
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
  }

  n.pendingPeerSync = [];
  return true;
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
  if (Number.isFinite(st.army)) n.army = round2(clamp(st.army, 0, 100));
  if (Number.isFinite(st.navy)) n.navy = round2(clamp(st.navy, 0, 100));
  if (Number.isFinite(st.intel)) n.intel = round2(clamp(st.intel, 5, 100));
  n.stab = clamp(st.stability ?? n.stab, 0, 100);
  n.stability = n.stab;
  n.happiness = clamp(st.happiness ?? n.happiness, 0, 100);
  n.liberty = clamp(st.liberty ?? n.liberty, 0, 100);
  n.ecology = clamp(st.ecology ?? n.ecology, 0, 100);
  n.prestige = clamp(st.prestige ?? n.prestige, 0, 100);

  if (st.policies) {
    n.regime = st.policies.regimeTrack || n.regime;
    n.diplo = st.policies.diploStance || n.diplo;
  }
  n.hasNukes = Boolean(st.hasNukes);
  n.nukeStatus = st.nukeStatus || (n.hasNukes ? 'declared' : 'none');

  const gs = world.geoState;
  const geo = gs ? getWorldGeo() : null;
  const idx = geo && geo.idxByIso3[n.iso3] !== undefined ? geo.idxByIso3[n.iso3] : -1;
  const gn = gs && idx >= 0 ? gs.nations?.[idx] ?? null : null;

  if (st.dead) {
    n.wonders = toRegularWonderArray(st.wonders);
    n.status = mapDeathReasonToStatus(st.deathReason);
    if (gn) {
      gn.status = n.status;
      releaseOwnedVassals(gs, idx);
      rebuildVassalLists(gs);
    }
    releaseSingularityIfHeld(world, n.iso3);
    return;
  }

  const prevSingularity = st.singularityTrack || null;

  // Keep regular wonders strictly separate from global singularity tracks (never inject agi_dominance/superhuman_legion)
  const regularWonders = toRegularWonderArray(st.wonders);
  n.wonders = regularWonders;
  n.hasStarArk = regularWonders.includes('star_ark');

  // Reconcile externally claimed global SingularityBonus back into CountryState
  if (!world.singularityHolders) {
    world.singularityHolders = { agi: null, superhuman: null, starArk: null };
  }
  if (evalYear >= TL.ERA2_YEAR) {
    for (const track of ['agi', 'superhuman']) {
      const geoProp = track === 'agi' ? 'singularityAgi' : 'singularitySuperhuman';
      const holder = world.singularityHolders[track] ?? gs?.[geoProp] ?? null;
      if (holder === n.iso3) {
        n.singularityMult = SINGULARITY_POWER_MULT;
        if (!n.singularityTrack) n.singularityTrack = track;
        if (!st.singularityTrack) st.singularityTrack = track;
        st.singularityMult = SINGULARITY_POWER_MULT;
      } else if (holder && holder !== n.iso3 && st.singularityTrack === track) {
        st.singularityTrack = null;
        st.singularityMult = 1;
      }
    }
  }

  // Unique 3rd singularity milestone: star_ark
  if (
    n.hasStarArk
    && world.singularityStarArk == null
    && world.singularityHolders.starArk == null
    && (!gs || gs.singularityStarArk == null)
  ) {
    world.singularityStarArk = n.iso3;
    world.singularityHolders.starArk = n.iso3;
    if (gs) gs.singularityStarArk = n.iso3;
  }

  if (allowSingularityClaim && evalYear >= TL.ERA2_YEAR) {
    if (st.singularityTrack === 'agi' && Number(st.singularityMult ?? 1) >= 3 && world.singularityHolders.agi == null) {
      if (claimSingularityBonus(world, n.iso3, 'agi', SINGULARITY_POWER_MULT)) {
        st.singularityTrack = 'agi';
        st.singularityMult = SINGULARITY_POWER_MULT;
      }
    }
    if (st.singularityTrack === 'superhuman' && Number(st.singularityMult ?? 1) >= 3 && world.singularityHolders.superhuman == null) {
      if (claimSingularityBonus(world, n.iso3, 'superhuman', SINGULARITY_POWER_MULT)) {
        st.singularityTrack = 'superhuman';
        st.singularityMult = SINGULARITY_POWER_MULT;
      }
    }
  }

  // Mirror full macro + card modifiers into geoState nation
  if (gn) {
    pushNationMacroToGeo(world, n, gn);
    const cardMods = deriveCardMods(st.ownedCards || []);
    const m = cardMods.mods || {};
    gn.antiCoup = Number(m.anti_coup || 0);
    gn.coupBonus = Number(m.coup_bonus || 0);
    gn.strikeBonus = Number(m.strike_bonus || 0);
    gn.landHopsBonus = Math.max(0, Math.trunc(Number(m.land_hops || 0)));
    gn.vassalLoyaltyBonus = Number(m.vassal_loyalty_bonus || 0);
    gn.vassalTributeMult = 1 + Number(m.vassal_tribute_mult || 0);
    gn.blocCohesionBonus = Number(m.bloc_cohesion_bonus || 0);
    const rank = gn.powerRank > 0 ? gn.powerRank : (n.initPowerRank || 193);
    gn.freeVassalSlots = computeFreeVassalSlots(rank, m);
    gn.warsFought = Math.max(Number(gn.warsFought ?? 0), Number(st.warsFought ?? 0));

    // Sync bloc/vassal status back onto world nation and CountryState
    n.blocId = gn.blocId ?? null;
    n.bloc = gn.blocId || 'non_aligned';
    n.overlordIdx = gn.overlordIdx;
    n.overlordIso3 = gn.overlordIdx >= 0 ? (gs.nations[gn.overlordIdx]?.iso3 ?? null) : null;
    n.vassalCount = countActiveVassals(gs, idx);
    st.blocId = n.blocId;
    st.overlordIso3 = n.overlordIso3;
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

  for (let i = 0; i < items.length; i += 1) {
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

function markPeerDeadFromWorld(peer, evalYear, status) {
  if (!peer || !peer.state) return;
  const reason = mapDeathReasonToStatus(status);
  peer.snapshots?.delete?.(evalYear);
  if (peer.snapshots instanceof Map && evalYear - 1 >= TL.ERA2_YEAR && !peer.snapshots.has(evalYear - 1)) {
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
}

function stepAiNationMetricsAndMacro(world, n, gn, evalYear, era, frontierPerCapita, nuclearWinter, rng) {
  const techCap = getTechCap(evalYear);
  const isTechnocracy = n.regime === 'technocracy';
  const isStrongman = n.regime === 'strongman';
  const blocMeta = gn?.blocId ? SIM_BLOCS_BY_ID[gn.blocId] : null;
  const blocGrowthBonus = blocMeta ? Number(blocMeta.ai_growth_bonus || 0) : 0;
  const blocTechBonus = blocMeta ? Number(blocMeta.ai_tech_bonus || 0) : 0;

  // Occasional policy drift in Era 2+
  if (evalYear > TL.ERA2_YEAR && rng.chance(0.018)) {
    const regimes = ['parliament', 'strongman', 'technocracy', 'oligarchy', 'commune', 'monarchy'];
    n.regime = regimes[rng.int(0, regimes.length)];
    const diplos = ['neutral', 'ally_bloc', 'wolf_diplomacy', 'expansion', 'isolation'];
    const diploWeights = n.mil > 65 ? [0.28, 0.25, 0.22, 0.17, 0.08] : [0.38, 0.32, 0.12, 0.06, 0.12];
    n.diplo = diplos[rng.weighted(diploWeights)];
  }

  const econDelta = (isTechnocracy ? 0.35 : 0) + (n.stab - 50) * 0.015 + rng.float(-0.9, 1.0);
  n.econ = clamp(n.econ + econDelta, 5, 98);
  n.economy = n.econ;

  const stabDelta = (isStrongman ? 0.25 : 0) + (n.econ - 50) * 0.012 + rng.float(-1.0, 1.05);
  n.stab = clamp(n.stab + stabDelta, 0, 99);
  n.stability = n.stab;

  const prevTech = n.tech;
  const rawTechGain = Math.max(
    0,
    (era >= 2 ? 0.68 : 0.42) + (n.econ / 100) * 0.55 + (isTechnocracy ? 0.5 : 0) + blocTechBonus * 10 + rng.float(-0.1, 0.35),
  );
  n.tech = clamp(n.tech + rawTechGain, 5, techCap);
  const breakthrough = Math.floor(n.tech / 25) > Math.floor(prevTech / 25);

  const milDelta = (n.diplo === 'expansion' || n.diplo === 'wolf_diplomacy' ? 0.55 : -0.05) + rng.float(-0.55, 0.6);
  n.mil = clamp(n.mil + milDelta, 5, 99);
  n.military = n.mil;

  // Drift army / navy / intel for projection readiness
  const geo = getWorldGeo();
  const idx = geo.idxByIso3[n.iso3];
  const meta = Number.isInteger(idx) ? geo.countries[idx] : null;
  const coastalPort = world.geoState && Number.isInteger(idx)
    ? hasCoastalAccess(world.geoState, idx)
    : Boolean(meta?.isCoastal);

  n.army = round2(clamp((n.army ?? 30) + (n.military - (n.army ?? 30)) * 0.05 + rng.float(-0.4, 0.5), 5, 100));
  if (coastalPort) {
    const navyCap = meta?.isCoastal ? 100 : PORT_BORROW_NAVY_CAP;
    n.navy = round2(clamp((n.navy ?? 0) + (n.military * 0.88 - (n.navy ?? 0)) * 0.045 + rng.float(-0.4, 0.5), 0, navyCap));
  } else {
    n.navy = 0;
  }
  n.intel = round2(clamp((n.intel ?? 25) + (n.tech * 0.4 - (n.intel ?? 25)) * 0.04 + rng.float(-0.35, 0.45), 5, 100));

  n.happiness = clamp(n.happiness + (n.econ - 50) * 0.015 + (n.stab - 50) * 0.01 - nuclearWinter * 0.1 + rng.float(-0.7, 0.7), 5, 98);
  n.liberty = clamp(n.liberty + (n.regime === 'parliament' ? 0.3 : (isStrongman ? -0.35 : 0)) + rng.float(-0.5, 0.5), 3, 98);
  n.ecology = clamp(n.ecology - (n.econ > 75 ? 0.15 : 0) + (n.tech > 110 ? 0.25 : 0) - nuclearWinter * 0.2 + rng.float(-0.4, 0.4), 5, 98);
  n.prestige = clamp(n.prestige + (n.tech > 90 ? 0.25 : 0) - (n.diplo === 'expansion' ? 0.3 : 0) + rng.float(-0.5, 0.5), 5, 98);

  if (evalYear <= TL.ERA2_YEAR) return breakthrough;

  // Sea-level adaptation for AI micro-islands (2035-2069)
  if (n.seaLevelRisk && !n._survivalSecured && evalYear >= 2035) {
    const adaptProb = n.econ >= 50 || n.tech >= 65 ? 0.075 : 0.045;
    if (rng.chance(adaptProb)) {
      n._survivalSecured = true;
    }
  }

  // Rare nuclear proliferation in Era 2+
  if (!n.hasNukes && evalYear >= 2028 && n.mil >= 74 && n.tech >= 72 && (n.diplo === 'expansion' || n.diplo === 'wolf_diplomacy')) {
    if (rng.chance(0.025)) {
      n.hasNukes = true;
      n.nukeStatus = 'declared';
    }
  }

  // Regular wonder claims by AI (respecting 2-wonder quota)
  if (n.wonders.length < SIM_BALANCE.upkeep.WONDER_MAX_QUOTA) {
    if (n.tech >= 95 && !n.wonders.includes('space_elevator') && rng.chance(0.02)) {
      n.wonders.push('space_elevator');
    } else if (n.tech >= 100 && !n.wonders.includes('ai_overlord') && rng.chance(0.018)) {
      n.wonders.push('ai_overlord');
    }
  }

  // Demographics
  const targetLe = clamp(56 + n.econ * 0.16 + n.happiness * 0.08 + n.ecology * 0.06 + (n.tech > 110 ? 6 : 0) - nuclearWinter * 0.22, 40, 112);
  n.le = clamp(n.le + (targetLe - n.le) * 0.08, 38, 115);

  const birth = clamp(28 - n.econ * 0.12 - Math.min(n.tech, 100) * 0.08, 7, 42);
  const death = Math.max(4, 1000 / Math.max(40, n.le) + nuclearWinter * 0.3);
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
  const winterPenalty = nuclearWinter * 0.0012;

  const growth = clamp(econBase + catchup + stabMod + n._baseGrowth + blocGrowthBonus - drag - winterPenalty, -0.22, 0.20);
  const maxGdp = Math.floor(n.pop * frontierPerCapita * 1.6);
  n.gdp = Math.max(1, Math.min(maxGdp, Math.round(n.gdp * (1 + growth))));
  n.gdpPpp = Math.round(n.gdp / Math.max(1, n.pop));

  return breakthrough;
}

function lockEra1HistoricalAnchors(world, nationList, playerIso3, evalYear) {
  const gs = world.geoState;
  const geo = gs ? getWorldGeo() : null;
  for (let i = 0; i < nationList.length; i += 1) {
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
    if (gs && geo) {
      const idx = geo.idxByIso3[n.iso3];
      const gn = Number.isInteger(idx) ? gs.nations[idx] : null;
      if (gn) {
        gn.pop = n.pop;
        gn.gdp = n.gdp;
        gn.gdpPpp = n.gdp / Math.max(1, n.pop);
        gn.le = n.le;
        gn.status = 'active';
        gn.tech = Math.min(gn.tech, 100);
      }
    }
  }
}

/**
 * Advance the 193-nation world simulation by 1 year (zero annexation).
 * @param {object} world
 * @param {object|null} [playerSt]
 * @param {Array|Set|null} [peerSet]
 * @param {object} [rng]
 * @returns {object}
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

  // Ensure geoState exists for legacy snapshots
  if (!world.geoState) {
    world.geoState = initGeoWorld(world.nations, makeRng(stepRng.int(1, 0x7FFFFFFF)));
    world.blocs = world.geoState.blocs;
    world.blocOrder = world.geoState.blocOrder;
    world.blocRank1Changes = world.geoState.blocRank1Changes;
  }
  const gs = world.geoState;
  const geo = getWorldGeo();
  const onNews = createWorldNewsHandler(world, evalYear);

  const peerByIso3 = buildPeerLookup(peerSet);
  const playerIso3 = playerSt?.iso3 || world.playerIso3 || null;
  if (playerIso3 && world.nations[playerIso3]) {
    world.playerIso3 = playerIso3;
    for (let i = 0; i < nationList.length; i += 1) {
      nationList[i].isPlayer = nationList[i].iso3 === playerIso3;
    }
  }

  // Ensure any externally inactivated singularity holder releases its slot
  syncSingularityHolders(world);
  for (const track of ['agi', 'superhuman']) {
    const holderIso = world.singularityHolders?.[track];
    if (holderIso && !isActiveNation(world.nations[holderIso])) {
      releaseSingularityIfHeld(world, holderIso);
    }
  }

  // Sync player state into world nation & geoState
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

  let geoTick = {
    warsThisYear: 0,
    coupsThisYear: 0,
    usurpations: 0,
    customBlocsFounded: 0,
    revolts: 0,
  };
  let aiBreakthroughs = 0;

  if (evalYear <= TL.ERA2_YEAR) {
    // 2000-2026: Lock gdp/pop/le to world_history.js (zero deviation) while enabling Era 1 geopolitics!
    lockEra1HistoricalAnchors(world, nationList, playerIso3, evalYear);
    world.frontierPerCapita = computeFrontierPerCapita(nationList, evalYear, world.frontierPerCapita);
    gs.frontierPerCapita = world.frontierPerCapita;
    gs.aiTechBreakthroughsThisYear = 0;
    gs.nuclearWinter = Number(world.nuclearWinter ?? 0);
    gs.doomsdayClock = Number(world.doomsdayClock ?? 15);

    // Sync baseline macro metrics to geoState before geopolitics step
    for (let i = 0; i < nationList.length; i += 1) {
      const n = nationList[i];
      const idx = geo.idxByIso3[n.iso3];
      if (Number.isInteger(idx) && gs.nations[idx]) {
        pushNationMacroToGeo(world, n, gs.nations[idx]);
      }
    }

    // Era 1 geopolitics active (playerIso3 protected from AI strikes & coups when year <= 2026)
    geoTick = stepAiGeopoliticsYear(gs, evalYear, stepRng, playerIso3, onNews, {
      includeSingularities: false,
    });

    // Re-enforce exact zero-deviation historical lock on gdp/pop/le & active status for non-players
    lockEra1HistoricalAnchors(world, nationList, playerIso3, evalYear);
    syncGeoToWorld(world);
    world.annexationCount2000_2026 = 0;
  } else {
    // 2027+ Free Evolution (ZERO annexation; wars & coups create vassals only)
    world.frontierPerCapita = computeFrontierPerCapita(nationList, evalYear, world.frontierPerCapita);
    world.nuclearWinter = Number(Math.max(0, Number(world.nuclearWinter ?? 0) - 0.35).toFixed(2));
    gs.frontierPerCapita = world.frontierPerCapita;
    gs.nuclearWinter = world.nuclearWinter;
    gs.doomsdayClock = Number(world.doomsdayClock ?? 15);

    for (let i = 0; i < nationList.length; i += 1) {
      const n = nationList[i];
      if (!isActiveNation(n) || n.iso3 === playerIso3 || peerByIso3.has(n.iso3)) {
        continue;
      }
      const idx = geo.idxByIso3[n.iso3];
      const gn = Number.isInteger(idx) ? gs.nations[idx] : null;
      if (stepAiNationMetricsAndMacro(world, n, gn, evalYear, world.era, world.frontierPerCapita, world.nuclearWinter, stepRng)) {
        aiBreakthroughs += 1;
      }

      // Non-annexation AI hazards: 2070+ sea-level submersion & 6-year low-stability dissolution
      if (n.seaLevelRisk && evalYear >= 2070 && !n._survivalSecured && stepRng.chance(0.22)) {
        n.status = 'submerged';
        n.atWarWith = null;
        if (gn) {
          gn.status = 'submerged';
          releaseOwnedVassals(gs, idx);
        }
        releaseSingularityIfHeld(world, n.iso3);
        pushWorldLogEntry(world, {
          year: evalYear,
          kind: 'nation_submerged',
          key: 'world.news.submerged',
          vars: { actor: n.iso3 },
          iso3: n.iso3,
          actor: n.iso3,
          isPeer: false,
        });
        continue;
      }
      if (n.stab <= 2) {
        n._lowStabStreak = (n._lowStabStreak ?? 0) + 1;
        if (n._lowStabStreak >= 6 && stepRng.chance(0.35)) {
          n.status = 'dissolved';
          n.atWarWith = null;
          if (gn) {
            gn.status = 'dissolved';
            releaseOwnedVassals(gs, idx);
          }
          releaseSingularityIfHeld(world, n.iso3);
          pushWorldLogEntry(world, {
            year: evalYear,
            kind: 'nation_dissolved',
            key: 'world.news.dissolved',
            vars: { actor: n.iso3 },
            iso3: n.iso3,
            actor: n.iso3,
            isPeer: false,
          });
          continue;
        }
      } else {
        n._lowStabStreak = 0;
      }

      if (gn) {
        pushNationMacroToGeo(world, n, gn);
      }
    }
    rebuildVassalLists(gs);
    gs.aiTechBreakthroughsThisYear = aiBreakthroughs;

    geoTick = stepAiGeopoliticsYear(gs, evalYear, stepRng, playerIso3, onNews, {
      includeSingularities: true,
    });

    world.nuclearWinter = Number(Math.max(0, Number(gs.nuclearWinter ?? world.nuclearWinter ?? 0)).toFixed(2));
    syncGeoToWorld(world);

    // Queue pending war hits from AI geopolitics onto player/peers
    if (playerIso3 && world.nations[playerIso3]) {
      const pIdx = geo.idxByIso3[playerIso3];
      const pgn = Number.isInteger(pIdx) ? gs.nations[pIdx] : null;
      if (pgn && pgn.pendingWarHits > 0) {
        world.nations[playerIso3].pendingPeerSync.push({
          year: evalYear,
          stabilityDelta: -3 * pgn.pendingWarHits,
          warsFoughtDelta: pgn.pendingWarHits,
        });
        pgn.pendingWarHits = 0;
      }
      if (pgn) {
        pgn.pendingRevoltLost = 0;
        pgn.pendingCoupLost = 0;
      }
    }

    for (const [iso3, peer] of peerByIso3.entries()) {
      const wn = world.nations[iso3];
      const idx = geo.idxByIso3[iso3];
      const gn = Number.isInteger(idx) ? gs.nations[idx] : null;
      if (gn && wn && gn.pendingWarHits > 0) {
        wn.pendingPeerSync.push({
          year: evalYear,
          stabilityDelta: -3 * gn.pendingWarHits,
          warsFoughtDelta: gn.pendingWarHits,
        });
        gn.pendingWarHits = 0;
      }
      if (wn && wn.status !== 'active' && peer?.state && !peer.dead && !peer.state.dead) {
        markPeerDeadFromWorld(peer, evalYear, wn.status);
        continue;
      }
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

  // Reflect latest blocId / overlordIso3 onto player CountryState
  if (playerSt && playerSt.iso3 && world.nations[playerSt.iso3]) {
    const pwn = world.nations[playerSt.iso3];
    playerSt.blocId = pwn.blocId ?? null;
    playerSt.overlordIso3 = pwn.overlordIso3 ?? null;
  }

  refreshRankings(world);

  // Update doomsday clock [5..100]
  let avgEco = 0;
  let activeCount = 0;
  for (let i = 0; i < nationList.length; i += 1) {
    if (isActiveNation(nationList[i])) {
      avgEco += nationList[i].ecology;
      activeCount += 1;
    }
  }
  avgEco = activeCount > 0 ? avgEco / activeCount : 50;
  const ecoRisk = avgEco < 45 ? (45 - avgEco) * 0.6 : 0;
  const turmoilRisk = (geoTick.warsThisYear * 3) + (geoTick.coupsThisYear * 1.5);
  world.doomsdayClock = Number(clamp(12 + turmoilRisk + world.nuclearWinter * 0.75 + ecoRisk, 5, 100).toFixed(1));
  gs.doomsdayClock = world.doomsdayClock;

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
    newWars: geoTick.warsThisYear,
    endedWars: geoTick.warsThisYear,
    annexations: 0,
    coupsThisYear: geoTick.coupsThisYear,
    usurpations: geoTick.usurpations,
    customBlocsFounded: geoTick.customBlocsFounded,
    revolts: geoTick.revolts,
    nuclearWinter: world.nuclearWinter,
    doomsdayClock: world.doomsdayClock,
    frontierPerCapita: world.frontierPerCapita,
    blocRank1Changes: world.blocRank1Changes,
  };
}
