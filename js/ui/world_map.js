/**
 * World Situation Map modal, embeddable inline panel & borderless fuzzy Canvas projection:
 * - Zero border lines or disputed territory lines
 * - 193 nation bubbles scaled by PowerScore, colored by active power bloc (default) or power scale
 * - Overlord-vassal dashed network links & small anchor markers
 * - Toggleable / hoverable navy (cyan-blue) & land 1-hop/2-hop (amber) reachability rings
 * - Right leaderboard supporting Nations (PowerScore / ProsperityScore) & Blocs (#1..#N with cohesion)
 * - Optional `opts.onSelectTarget(iso3)` node/row click callback; headless Node import-safe
 */

import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { SIM_BALANCE } from '../data/sim_design.js';
import { t, tBloc, countryName, getLang, getDir, biDiNum } from '../i18n/index.js';
import { computePowerScore, computeProsperityScore } from '../engine/world_sim.js';
import {
  getWorldGeo,
  getNavyReachable,
  getArmyReachable,
  hasCoastalAccess,
  isSameBlocOrVassal,
} from '../engine/geopolitics.js';
import { getWorldMapUrl, renderSpriteHtml } from './atlas.js';

let activeWorldMapState = null;

export const NON_ALIGNED_COLOR = '#9a9486';

export const BASELINE_BLOC_COLORS = Object.freeze({
  us_bloc: '#1d4ed8',
  eu_bloc: '#0891b2',
  cn_bloc: '#c2410c',
  ru_bloc: '#6d28d9',
  in_bloc: '#15803d',
});

export const CUSTOM_BLOC_PALETTE = Object.freeze([
  '#be185d',
  '#a16207',
  '#0f766e',
  '#4338ca',
  '#9a3412',
  '#0369a1',
  '#4d7c0f',
  '#86198f',
]);

const LEGACY_BLOC_COLORS = Object.freeze({
  atlantic: '#1d4ed8',
  continental: '#c2410c',
  non_aligned: NON_ALIGNED_COLOR,
  isolated: '#6d28d9',
  collectivist: '#be185d',
  sovereign: '#a16207',
  multipolar: '#0891b2',
});

const REACH_COLORS = Object.freeze({
  navy: '#06b6d4',
  army1: '#f59e0b',
  army2: '#d97706',
});

const LAND_BLOBS = Object.freeze([
  // [cxNorm, cyNorm, rxNorm, ryNorm, rotRad, fill] — fuzzy borderless landmasses
  [0.215, 0.31, 0.125, 0.155, -0.18, 'rgba(186, 206, 174, 0.78)'],
  [0.295, 0.65, 0.075, 0.185, 0.12, 'rgba(182, 202, 170, 0.78)'],
  [0.515, 0.25, 0.088, 0.095, -0.06, 'rgba(190, 208, 176, 0.78)'],
  [0.528, 0.56, 0.088, 0.195, 0.05, 'rgba(194, 206, 168, 0.78)'],
  [0.725, 0.35, 0.145, 0.175, 0.08, 'rgba(184, 204, 172, 0.78)'],
  [0.825, 0.73, 0.068, 0.082, -0.15, 'rgba(188, 206, 176, 0.78)'],
]);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeRankMode(rankMode) {
  if (rankMode === 'prosperity') return 'prosperity';
  if (rankMode === 'blocs') return 'blocs';
  return 'power';
}

function normalizeColorMode(colorMode) {
  return colorMode === 'power' ? 'power' : 'bloc';
}

function normalizeReachMode(reachMode) {
  if (reachMode === true || reachMode === 'all') return 'all';
  if (reachMode === 'navy') return 'navy';
  if (reachMode === 'land' || reachMode === 'army') return 'land';
  return 'off';
}

function clamp(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function resolveCustomBlocColorIndex(blocId, explicitIndex = null) {
  const len = CUSTOM_BLOC_PALETTE.length;
  if (Number.isInteger(explicitIndex)) {
    return ((explicitIndex % len) + len) % len;
  }
  const key = String(blocId || '');
  const seqMatch = /_(\d+)$/.exec(key);
  if (seqMatch) {
    const seq = Number.parseInt(seqMatch[1], 10);
    if (Number.isFinite(seq) && seq >= 1) return (seq - 1) % len;
  }
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash % len;
}

/**
 * Resolve fixed distinguishable fill color for baseline blocs, custom blocs, or non-aligned states.
 * @param {string|null|undefined} blocId
 * @param {number|null} [customNameIndex]
 * @returns {string}
 */
export function resolveBlocColor(blocId, customNameIndex = null) {
  if (!blocId || blocId === 'non_aligned') return NON_ALIGNED_COLOR;
  const key = String(blocId);
  if (Object.hasOwn(BASELINE_BLOC_COLORS, key)) return BASELINE_BLOC_COLORS[key];
  if (key.startsWith('custom_') || Number.isInteger(customNameIndex)) {
    return CUSTOM_BLOC_PALETTE[resolveCustomBlocColorIndex(key, customNameIndex)];
  }
  if (Object.hasOwn(LEGACY_BLOC_COLORS, key)) return LEGACY_BLOC_COLORS[key];
  return CUSTOM_BLOC_PALETTE[resolveCustomBlocColorIndex(key)];
}

function resolvePowerRampColor(rel) {
  const r = clamp(rel, 0, 1);
  if (r >= 0.78) return '#9b2226';
  if (r >= 0.58) return '#ca6702';
  if (r >= 0.40) return '#0a9396';
  if (r >= 0.24) return '#1d4e5f';
  return '#7a8a96';
}

function resolveNationBlocId(nation, world) {
  if (!nation) return null;
  const raw = nation.blocId ?? (nation.bloc && nation.bloc !== 'non_aligned' ? nation.bloc : null);
  if (!raw || raw === 'non_aligned') return null;
  const blocsMap = world?.blocs || world?.geoState?.blocs;
  if (blocsMap && Object.hasOwn(blocsMap, raw) && blocsMap[raw]?.active === false) {
    return null;
  }
  return String(raw);
}

function isSingularityHolder(nation, world) {
  if (!nation) return false;
  const holders = world?.singularityHolders || {};
  const gs = world?.geoState || {};
  const iso = nation.iso3;
  return Boolean(
    holders.agi === iso
    || holders.superhuman === iso
    || holders.starArk === iso
    || world?.singularityStarArk === iso
    || gs.singularityAgi === iso
    || gs.singularitySuperhuman === iso
    || gs.singularityStarArk === iso
    || nation.singularityTrack
    || nation.hasStarArk,
  );
}

function resolveNationColor(nation, world, colorMode = 'bloc', relScore = 0) {
  if (!nation || nation.status === 'fallen' || nation.status === 'dissolved' || nation.status === 'submerged') {
    return 'rgba(115, 125, 138, 0.45)';
  }
  if (nation.status === 'nuked') {
    return '#dc2626';
  }
  if (colorMode === 'power') {
    if (isSingularityHolder(nation, world)) return '#f59e0b';
    if (nation.atWarWith) return '#ef4444';
    return resolvePowerRampColor(relScore);
  }
  const blocId = resolveNationBlocId(nation, world);
  if (!blocId) return NON_ALIGNED_COLOR;
  const blocMeta = world?.blocs?.[blocId] || world?.geoState?.blocs?.[blocId] || null;
  const customIdx = Number.isInteger(blocMeta?.customNameIndex) ? blocMeta.customNameIndex : null;
  return resolveBlocColor(blocId, customIdx);
}

function extractVassalLinks(world) {
  const links = [];
  const seen = new Set();
  const gs = world?.geoState;
  const nations = world?.nations || {};

  if (gs && Array.isArray(gs.nations) && gs.nations.length > 0) {
    for (let i = 0; i < gs.nations.length; i += 1) {
      const gn = gs.nations[i];
      if (!gn || gn.status !== 'active') continue;
      if (!Number.isInteger(gn.overlordIdx) || gn.overlordIdx < 0) continue;
      const ov = gs.nations[gn.overlordIdx];
      if (!ov || ov.status !== 'active' || ov.iso3 === gn.iso3) continue;
      const key = `${ov.iso3}->${gn.iso3}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const ovBlocId = ov.blocId || resolveNationBlocId(nations[ov.iso3], world);
      const blocMeta = gs.blocs?.[ovBlocId] || world?.blocs?.[ovBlocId] || null;
      links.push({
        overlordIso3: ov.iso3,
        vassalIso3: gn.iso3,
        blocId: ovBlocId || null,
        color: resolveBlocColor(ovBlocId, Number.isInteger(blocMeta?.customNameIndex) ? blocMeta.customNameIndex : null),
      });
    }
    return links;
  }

  for (const c of COUNTRIES_193) {
    const n = nations[c.iso3];
    if (!n || (n.status && n.status !== 'active')) continue;
    const ovIso = n.overlordIso3;
    if (!ovIso || ovIso === c.iso3) continue;
    const ov = nations[ovIso];
    if (ov && ov.status && ov.status !== 'active') continue;
    const key = `${ovIso}->${c.iso3}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const ovBlocId = resolveNationBlocId(ov, world);
    const blocMeta = world?.blocs?.[ovBlocId] || null;
    links.push({
      overlordIso3: ovIso,
      vassalIso3: c.iso3,
      blocId: ovBlocId || null,
      color: resolveBlocColor(ovBlocId, Number.isInteger(blocMeta?.customNameIndex) ? blocMeta.customNameIndex : null),
    });
  }
  return links;
}

/**
 * Compute pure naval and land (1-hop vs 2-hop+) reachability sets for `playerIso3` via `geopolitics.js`.
 * Safe to call on minimal mock worlds lacking `geoState`.
 * @param {object} world
 * @param {string|null} playerIso3
 * @param {number} [extraHops=0]
 * @returns {{ navyIso3: Set<string>, army1Iso3: Set<string>, army2Iso3: Set<string>, armyIso3: Set<string>, allyIso3: Set<string>, navyMode: 'bluewater'|'regional'|'none', portBorrowed: boolean, hasData: boolean }}
 */
export function computeReachabilitySets(world, playerIso3, extraHops = 0) {
  const empty = {
    navyIso3: new Set(),
    army1Iso3: new Set(),
    army2Iso3: new Set(),
    armyIso3: new Set(),
    allyIso3: new Set(),
    navyMode: 'none',
    portBorrowed: false,
    hasData: false,
  };
  const gs = world?.geoState;
  const iso = playerIso3 || world?.playerIso3 || null;
  if (!gs || !Array.isArray(gs.nations) || !iso) return empty;

  const geo = getWorldGeo();
  const idx = geo.idxByIso3?.[iso];
  if (!Number.isInteger(idx) || !gs.nations[idx] || gs.nations[idx].status !== 'active') return empty;

  const gp = SIM_BALANCE.geopolitics || {};
  const pn = gs.nations[idx];
  const isCoastal = Boolean(geo.countries[idx]?.isCoastal);
  const coastalAccess = hasCoastalAccess(gs, idx);
  const portBorrowed = !isCoastal && coastalAccess;
  const effNavy = isCoastal ? Number(pn.navy ?? 0) : Math.min(Number(pn.navy ?? 0), 46);
  const blueThresh = Number(gp.NAVY_BLUEWATER_THRESHOLD ?? 55);
  const regThresh = Number(gp.NAVY_REGIONAL_THRESHOLD ?? 38);

  let navyMode = 'none';
  if (coastalAccess && effNavy >= blueThresh) navyMode = 'bluewater';
  else if (coastalAccess && effNavy >= regThresh) navyMode = 'regional';

  const navyIdx = getNavyReachable(gs, idx);
  const army1Idx = getArmyReachable(gs, idx, 0, 0, true);
  const armyAllIdx = getArmyReachable(gs, idx, extraHops);

  const navyIso3 = new Set();
  const army1Iso3 = new Set();
  const army2Iso3 = new Set();
  const armyIso3 = new Set();
  const allyIso3 = new Set();

  const markAlly = (ti, tIso) => {
    if (isSameBlocOrVassal(gs, idx, ti)) allyIso3.add(tIso);
  };

  for (const ti of navyIdx) {
    const tIso = gs.nations[ti]?.iso3;
    if (!tIso) continue;
    navyIso3.add(tIso);
    markAlly(ti, tIso);
  }
  for (const ti of army1Idx) {
    const tIso = gs.nations[ti]?.iso3;
    if (!tIso) continue;
    army1Iso3.add(tIso);
    armyIso3.add(tIso);
    markAlly(ti, tIso);
  }
  for (const ti of armyAllIdx) {
    const tIso = gs.nations[ti]?.iso3;
    if (!tIso) continue;
    armyIso3.add(tIso);
    if (!army1Iso3.has(tIso)) army2Iso3.add(tIso);
    markAlly(ti, tIso);
  }

  return {
    navyIso3,
    army1Iso3,
    army2Iso3,
    armyIso3,
    allyIso3,
    navyMode,
    portBorrowed,
    hasData: true,
  };
}

function buildRankedBlocEntries(world, targetIso) {
  const lang = getLang();
  const gs = world?.geoState || null;
  const blocsMap = world?.blocs || gs?.blocs || {};
  const nations = world?.nations || {};
  const rawList = Array.isArray(world?.blocRankings) && world.blocRankings.length > 0
    ? world.blocRankings
    : null;

  const playerNation = targetIso ? nations[targetIso] : null;
  const playerBlocId = resolveNationBlocId(playerNation, world);
  const playerIsVassal = Boolean(
    playerNation && (playerNation.overlordIso3 || (Number.isInteger(playerNation.overlordIdx) && playerNation.overlordIdx >= 0)),
  );

  const formatEntry = (b, fallbackRank) => {
    const id = String(b.id || '');
    if (!id) return null;
    const meta = blocsMap[id] || {};
    const customNameIndex = Number.isInteger(b.customNameIndex)
      ? b.customNameIndex
      : (Number.isInteger(meta.customNameIndex) ? meta.customNameIndex : null);
    const leaderIso3 = String(
      b.leaderIso3
      || b.leader
      || (Number.isInteger(b.leaderIdx) ? gs?.nations?.[b.leaderIdx]?.iso3 : '')
      || meta.originalLeaderIso3
      || b.originalLeader
      || '',
    ).toUpperCase();
    const leaderRef = leaderIso3 ? COUNTRIES_BY_ISO3[leaderIso3] : null;
    const leaderIso2 = leaderRef?.iso2 || 'UN';
    const members = Math.max(0, Math.round(Number(b.members ?? b.memberCount ?? 0)));
    const vassals = Math.max(0, Math.round(Number(b.vassals ?? b.vassalCount ?? 0)));
    const gdpShare = Number.isFinite(Number(b.gdpShare))
      ? clamp(b.gdpShare, 0, 1)
      : (Number.isFinite(Number(b.gdpSharePct)) ? clamp(Number(b.gdpSharePct) / 100, 0, 1) : 0);
    const gdpSharePct = Number.isFinite(Number(b.gdpSharePct))
      ? Math.round(clamp(b.gdpSharePct, 0, 100) * 10) / 10
      : Math.round(gdpShare * 1000) / 10;
    const cohesion = Math.round(clamp(b.cohesion ?? meta.cohesion ?? 0, 0, 100) * 10) / 10;
    const totalPower = Math.round(Math.max(0, Number(b.totalPower ?? meta.totalPower ?? 0)) * 10) / 10;
    const rank = Number.isFinite(Number(b.rank)) && Number(b.rank) > 0
      ? Math.trunc(Number(b.rank))
      : fallbackRank;

    let playerRole = b.playerRole && b.playerRole !== 'none' ? b.playerRole : 'none';
    if (playerRole === 'none' && targetIso && playerBlocId === id) {
      if (leaderIso3 === targetIso) playerRole = 'leader';
      else if (playerIsVassal) playerRole = 'vassal';
      else playerRole = 'member';
    }

    const localized = tBloc({ id, customNameIndex });
    return {
      rank,
      id,
      name: localized.name || id,
      doctrine: localized.doctrine || '',
      color: resolveBlocColor(id, customNameIndex),
      customNameIndex,
      isCustom: Boolean(b.isCustom ?? meta.isCustom ?? id.startsWith('custom_')),
      leaderIso3,
      leaderIso2,
      leaderName: leaderRef ? countryName(leaderRef.iso2, lang) : leaderIso3,
      members,
      vassals,
      independentMembers: Math.max(0, members - vassals),
      gdpShare,
      gdpSharePct,
      cohesion,
      totalPower,
      playerRole,
    };
  };

  if (rawList) {
    return rawList
      .map((row, idx) => formatEntry(row, idx + 1))
      .filter((row) => row && row.members > 0)
      .sort((a, b) => a.rank - b.rank || b.totalPower - a.totalPower);
  }

  const mapEntries = Object.values(blocsMap).filter((b) => b && b.active !== false && Number(b.memberCount ?? b.members ?? 0) > 0);
  if (mapEntries.length > 0) {
    mapEntries.sort((a, b) => (Number(b.totalPower ?? 0) - Number(a.totalPower ?? 0)) || String(a.id).localeCompare(String(b.id)));
    return mapEntries
      .map((row, idx) => formatEntry(row, idx + 1))
      .filter(Boolean);
  }

  // Fallback aggregation directly from world.nations when only nation.blocId/bloc is populated
  const agg = new Map();
  let totalGdp = 0;
  for (const c of COUNTRIES_193) {
    const n = nations[c.iso3];
    if (!n || (n.status && n.status !== 'active')) continue;
    const gdp = Math.max(0, Number(n.gdp ?? c.init2000.gdp ?? 0));
    totalGdp += gdp;
    const bid = resolveNationBlocId(n, world);
    if (!bid) continue;
    let rec = agg.get(bid);
    if (!rec) {
      rec = { id: bid, members: 0, vassals: 0, gdp: 0, power: 0, leaderIso3: c.iso3, leaderPower: -1, cohesion: 70 };
      agg.set(bid, rec);
    }
    const ps = Math.max(0, Number(n.powerScore ?? 0));
    rec.members += 1;
    if (n.overlordIso3) rec.vassals += 1;
    rec.gdp += gdp;
    rec.power += ps;
    if (ps > rec.leaderPower) {
      rec.leaderPower = ps;
      rec.leaderIso3 = c.iso3;
    }
  }
  const safeGdp = Math.max(1, totalGdp);
  const rows = [...agg.values()]
    .sort((a, b) => (b.power - a.power) || (b.gdp - a.gdp) || a.id.localeCompare(b.id));
  return rows
    .map((rec, idx) => formatEntry({
      rank: idx + 1,
      id: rec.id,
      leaderIso3: rec.leaderIso3,
      members: rec.members,
      vassals: rec.vassals,
      gdpShare: rec.gdp / safeGdp,
      totalPower: rec.power,
      cohesion: rec.cohesion,
    }, idx + 1))
    .filter(Boolean);
}

function buildSortedEntries(world, rankMode) {
  const year = Number(world?.year ?? 2000);
  const nations = world?.nations || {};
  const list = COUNTRIES_193.map((c) => {
    const n = nations[c.iso3] || {
      iso3: c.iso3,
      iso2: c.iso2,
      gdp: c.init2000.gdp,
      pop: c.init2000.pop,
      gdpPpp: c.init2000.gdpPpp,
      tech: c.init2000.tech,
      stability: c.init2000.stability,
      happiness: c.init2000.happiness,
      le: c.init2000.le,
      status: 'active',
      powerRank: 193,
      prosperityRank: 193,
      initProsperityRank: 193,
    };
    const powerScore = Number(n.powerScore) > 0 ? Number(n.powerScore) : computePowerScore(n, year);
    const prosperityScore = Number(n.prosperityScore) > 0 ? Number(n.prosperityScore) : computeProsperityScore(n);
    const blocId = resolveNationBlocId(n, world);
    return {
      iso3: c.iso3,
      iso2: c.iso2,
      status: n.status || 'active',
      blocId,
      blocColor: resolveBlocColor(blocId, world?.blocs?.[blocId]?.customNameIndex ?? null),
      overlordIso3: n.overlordIso3 || null,
      vassalCount: Math.max(0, Number(n.vassalCount ?? 0)),
      powerScore,
      prosperityScore,
      powerRank: Number(n.powerRank) || 0,
      prosperityRank: Number(n.prosperityRank) || 0,
      atWarWith: n.atWarWith || null,
      singularityTrack: n.singularityTrack || null,
      hasNukes: Boolean(n.hasNukes),
      isPeer: Boolean(n.isPeer),
    };
  });

  const isProsperity = rankMode === 'prosperity';
  list.sort((a, b) => {
    const aActive = a.status === 'active' ? 1 : 0;
    const bActive = b.status === 'active' ? 1 : 0;
    if (bActive !== aActive) return bActive - aActive;
    return isProsperity
      ? b.prosperityScore - a.prosperityScore
      : b.powerScore - a.powerScore;
  });

  return list.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    score: isProsperity ? item.prosperityScore : item.powerScore,
  }));
}

/**
 * Build pure data model for the world situation panel / modal (Top 15 + Blocs + Reach + Doomsday Clock).
 * Preserves full backward compatibility with `'power'` / `'prosperity'` default contract while adding `'blocs'`.
 * @param {object} world
 * @param {string|null} [playerIso3]
 * @param {'power'|'prosperity'|'blocs'} [rankMode='power']
 * @param {{ colorMode?: 'bloc'|'power', reachMode?: 'off'|'all'|'navy'|'land'|boolean, extraHops?: number }} [opts]
 * @returns {object}
 */
export function buildWorldMapModel(world, playerIso3 = null, rankMode = 'power', opts = {}) {
  const safeWorld = world && typeof world === 'object' ? world : { year: 2000, era: 1, nations: {} };
  const mode = normalizeRankMode(rankMode);
  const colorMode = normalizeColorMode(opts?.colorMode);
  const reachMode = normalizeReachMode(opts?.reachMode);
  const nationSortMode = mode === 'prosperity' ? 'prosperity' : 'power';
  const sorted = buildSortedEntries(safeWorld, nationSortMode);
  const top15 = sorted.slice(0, 15);
  const targetIso = playerIso3 || safeWorld.playerIso3 || null;
  const playerEntry = targetIso ? sorted.find((e) => e.iso3 === targetIso) || null : null;

  let activeCount = 0;
  for (const item of sorted) {
    if (item.status === 'active') activeCount += 1;
  }

  const doomsdayClock = Math.max(5, Math.min(100, Number(safeWorld.doomsdayClock ?? 15)));
  const minutesToMidnight = Math.max(0.5, Number(((105 - doomsdayClock) * 0.14).toFixed(1)));
  const nuclearWinter = Math.max(0, Number(safeWorld.nuclearWinter ?? 0));

  let playerRankDelta = 0;
  if (playerEntry && targetIso) {
    const initNation = safeWorld.nations?.[targetIso];
    const baseRank = nationSortMode === 'prosperity'
      ? Number(initNation?.initProsperityRank || playerEntry.rank)
      : Number(initNation?.initPowerRank || playerEntry.rank);
    playerRankDelta = baseRank - playerEntry.rank;
  }

  const blocs = buildRankedBlocEntries(safeWorld, targetIso);
  const playerBlocEntry = blocs.find((b) => b.playerRole !== 'none') || null;
  const vassalLinks = extractVassalLinks(safeWorld);
  const reach = computeReachabilitySets(safeWorld, targetIso, Number(opts?.extraHops ?? 0));
  const activeBlocLegend = blocs.slice(0, 8).map((b) => ({
    id: b.id,
    name: b.name,
    color: b.color,
    rank: b.rank,
  }));

  return {
    year: Number(safeWorld.year ?? 2000),
    era: Number(safeWorld.era ?? 1),
    rankMode: mode,
    colorMode,
    reachMode,
    doomsdayClock,
    minutesToMidnight,
    nuclearWinter,
    activeCount,
    top15,
    blocs,
    playerEntry,
    playerBlocEntry,
    playerRankDelta,
    vassalLinkCount: vassalLinks.length,
    activeBlocLegend,
    reachSummary: {
      navyCount: reach.navyIso3.size,
      army1Count: reach.army1Iso3.size,
      army2Count: reach.army2Iso3.size,
      navyMode: reach.navyMode,
      portBorrowed: reach.portBorrowed,
      hasData: reach.hasData,
    },
    dir: getDir(),
  };
}

function drawFuzzyBlob(ctx, cx, cy, rx, ry, rot, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
  } else {
    ctx.arc(cx, cy, (rx + ry) * 0.5, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

function safeSetLineDash(ctx, segments) {
  if (typeof ctx.setLineDash === 'function') {
    ctx.setLineDash(segments);
  }
}

function computeCountryNodePositions(w, h, world) {
  const year = Number(world?.year ?? 2000);
  const nations = world?.nations || {};
  const scores = COUNTRIES_193.map((c) => {
    const n = nations[c.iso3];
    return n
      ? (Number(n.powerScore) || computePowerScore(n, year))
      : computePowerScore({ ...c.init2000, status: 'active' }, year);
  });
  const maxScore = Math.max(1, ...scores);
  const nodes = new Array(COUNTRIES_193.length);
  const byIso3 = new Map();

  for (let i = 0; i < COUNTRIES_193.length; i += 1) {
    const c = COUNTRIES_193[i];
    const n = nations[c.iso3] || { iso3: c.iso3, status: 'active', bloc: 'non_aligned' };
    const score = scores[i];
    const x = Math.max(12, Math.min(w - 12, Number(c.mapXY?.[0] ?? 0.5) * w));
    const y = Math.max(12, Math.min(h - 12, Number(c.mapXY?.[1] ?? 0.5) * h));
    const rel = Math.pow(Math.max(0.0001, score) / maxScore, 0.22);
    const radius = n.status === 'active' ? (3.2 + rel * 16.5) : 3.2;
    const node = { c, n, iso3: c.iso3, iso2: c.iso2, x, y, radius, score, rel };
    nodes[i] = node;
    byIso3.set(c.iso3, node);
  }
  return { nodes, byIso3 };
}

/**
 * Hit-test the closest country bubble at canvas coordinates `(canvasX, canvasY)`.
 * @param {HTMLCanvasElement|object|null} canvas
 * @param {object} world
 * @param {number} canvasX
 * @param {number} canvasY
 * @returns {string|null}
 */
export function hitTestWorldMapNode(canvas, world, canvasX, canvasY) {
  if (!Number.isFinite(canvasX) || !Number.isFinite(canvasY)) return null;
  let hits = canvas?._worldNodeHits;
  if (!Array.isArray(hits) || hits.length === 0) {
    const w = Number(canvas?.width || 960);
    const h = Number(canvas?.height || 540);
    hits = computeCountryNodePositions(w, h, world).nodes.map((nd) => ({
      iso3: nd.iso3,
      x: nd.x,
      y: nd.y,
      radius: nd.radius,
      status: nd.n.status || 'active',
    }));
  }
  let bestIso = null;
  let bestDist = Infinity;
  for (let i = 0; i < hits.length; i += 1) {
    const h = hits[i];
    const dx = canvasX - h.x;
    const dy = canvasY - h.y;
    const dist = Math.hypot(dx, dy);
    const tol = Math.max(h.radius + 4, 10);
    if (dist <= tol && dist < bestDist) {
      bestDist = dist;
      bestIso = h.iso3;
    }
  }
  return bestIso;
}

/**
 * Render abstract borderless fuzzy world map + 193 nation bubbles, overlord-vassal links,
 * and optional reachability rings onto a 2D Canvas.
 * @param {HTMLCanvasElement|object} canvas
 * @param {object} world
 * @param {string|null} [playerIso3]
 * @param {{ backdropImage?: object, colorMode?: 'bloc'|'power', reachMode?: 'off'|'all'|'navy'|'land'|boolean, showVassalLinks?: boolean, extraHops?: number, selectedIso3?: string|null }} [options]
 */
export function drawWorldMapCanvas(canvas, world, playerIso3 = null, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return false;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const w = Number(canvas.width || 960);
  const h = Number(canvas.height || 540);
  const nuclearWinter = Number(world?.nuclearWinter ?? 0);
  const colorMode = normalizeColorMode(options?.colorMode);
  const reachMode = normalizeReachMode(options?.reachMode);
  const showVassalLinks = options?.showVassalLinks !== false;
  const activeTarget = playerIso3 || world?.playerIso3 || null;
  const selectedIso3 = options?.selectedIso3 ? String(options.selectedIso3).toUpperCase() : null;

  const hasBackdropImg = Boolean(
    options.backdropImage
    && (options.backdropImage.naturalWidth === undefined || options.backdropImage.naturalWidth > 0)
    && options.backdropImage.complete !== false,
  );

  // Soft parchment ocean backdrop (ash tone during nuclear winter)
  ctx.fillStyle = nuclearWinter >= 20 ? '#31373d' : '#cfe2e8';
  ctx.fillRect(0, 0, w, h);

  if (hasBackdropImg) {
    ctx.save();
    ctx.globalAlpha = nuclearWinter >= 20 ? 0.65 : 0.96;
    try {
      ctx.drawImage(options.backdropImage, 0, 0, w, h);
    } catch {
      // Fallback safely if image cannot be drawn
    }
    ctx.restore();
    if (nuclearWinter >= 20) {
      ctx.save();
      ctx.fillStyle = 'rgba(28, 32, 38, 0.36)';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  // Gentle grid graticules (non-political)
  ctx.save();
  ctx.strokeStyle = nuclearWinter >= 20 ? 'rgba(200,210,220,0.1)' : 'rgba(29, 78, 95, 0.1)';
  ctx.lineWidth = 1;
  for (let gx = 1; gx < 6; gx += 1) {
    ctx.beginPath();
    ctx.moveTo((w * gx) / 6, 0);
    ctx.lineTo((w * gx) / 6, h);
    ctx.stroke();
  }
  for (let gy = 1; gy < 4; gy += 1) {
    ctx.beginPath();
    ctx.moveTo(0, (h * gy) / 4);
    ctx.lineTo(w, (h * gy) / 4);
    ctx.stroke();
  }
  ctx.restore();

  // M1 fallback fuzzy organic borderless continents (omitted when M2 cartoon map backdrop is loaded)
  if (!hasBackdropImg) {
    for (const [cxn, cyn, rxn, ryn, rot, fill] of LAND_BLOBS) {
      const blobFill = nuclearWinter >= 20 ? 'rgba(110, 114, 108, 0.65)' : fill;
      drawFuzzyBlob(ctx, cxn * w, cyn * h, rxn * w, ryn * h, rot, blobFill);
      drawFuzzyBlob(ctx, cxn * w, cyn * h, rxn * w * 1.12, ryn * h * 1.12, rot, 'rgba(180, 198, 165, 0.22)');
    }
  }

  const { nodes, byIso3 } = computeCountryNodePositions(w, h, world);
  const vassalLinks = showVassalLinks ? extractVassalLinks(world) : [];

  // Overlord-vassal subtle dashed lines beneath nation bubbles
  if (vassalLinks.length > 0) {
    ctx.save();
    safeSetLineDash(ctx, [4, 3]);
    ctx.lineWidth = 1.25;
    for (let i = 0; i < vassalLinks.length; i += 1) {
      const link = vassalLinks[i];
      const ov = byIso3.get(link.overlordIso3);
      const vs = byIso3.get(link.vassalIso3);
      if (!ov || !vs) continue;
      // Avoid unsightly horizontal wrap lines across extreme Pacific antimeridian (> 0.65 map width)
      const isPlayerLink = link.overlordIso3 === activeTarget || link.vassalIso3 === activeTarget;
      if (Math.abs(ov.x - vs.x) > w * 0.65) continue;
      ctx.strokeStyle = isPlayerLink ? '#9b2226' : link.color;
      ctx.globalAlpha = isPlayerLink ? 0.8 : 0.45;
      ctx.beginPath();
      ctx.moveTo(ov.x, ov.y);
      ctx.lineTo(vs.x, vs.y);
      ctx.stroke();
    }
    safeSetLineDash(ctx, []);
    ctx.restore();
  }

  const reach = reachMode !== 'off'
    ? computeReachabilitySets(world, activeTarget, Number(options?.extraHops ?? 0))
    : null;
  const showNavy = Boolean(reach && (reachMode === 'all' || reachMode === 'navy'));
  const showLand = Boolean(reach && (reachMode === 'all' || reachMode === 'land'));

  const sortedForLabels = [];
  const hitList = new Array(nodes.length);

  for (let i = 0; i < nodes.length; i += 1) {
    const nd = nodes[i];
    const { iso3, iso2, n, x, y, radius, score, rel } = nd;
    const isActive = n.status === 'active';
    const isPlayer = iso3 === activeTarget;
    const isSelected = Boolean(selectedIso3 && iso3 === selectedIso3);
    const hasSing = isActive && isSingularityHolder(n, world);
    const atWar = isActive && Boolean(n.atWarWith);
    const color = resolveNationColor(n, world, colorMode, rel);

    // Optional reachability rings around reachable targets
    if (isActive && !isPlayer && reach) {
      const isNavyTarget = showNavy && reach.navyIso3.has(iso3);
      const isArmy1Target = showLand && reach.army1Iso3.has(iso3);
      const isArmy2Target = showLand && reach.army2Iso3.has(iso3);
      const isAlly = reach.allyIso3.has(iso3);

      if (isNavyTarget) {
        ctx.save();
        ctx.strokeStyle = REACH_COLORS.navy;
        ctx.globalAlpha = isAlly ? 0.34 : 0.9;
        ctx.lineWidth = isAlly ? 1.3 : 2.1;
        ctx.beginPath();
        ctx.arc(x, y, radius + 3.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (isArmy1Target || isArmy2Target) {
        ctx.save();
        ctx.strokeStyle = isArmy1Target ? REACH_COLORS.army1 : REACH_COLORS.army2;
        ctx.globalAlpha = isAlly ? 0.34 : (isArmy1Target ? 0.95 : 0.85);
        ctx.lineWidth = isArmy1Target ? 2.3 : 1.8;
        if (!isArmy1Target) safeSetLineDash(ctx, [3, 2]);
        const ringPad = isNavyTarget ? 6.2 : 3.6;
        ctx.beginPath();
        ctx.arc(x, y, radius + ringPad, 0, Math.PI * 2);
        ctx.stroke();
        safeSetLineDash(ctx, []);
        ctx.restore();
      }
    }

    // Singularity golden halo (keeps underlying bloc color readable)
    if (hasSing) {
      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(x, y, radius + 3.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Active war outer crimson ring in bloc coloring mode
    if (atWar && colorMode === 'bloc') {
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(x, y, radius + 2.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (isPlayer) {
      ctx.save();
      ctx.strokeStyle = '#9b2226';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, radius + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (isSelected) {
      ctx.save();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      safeSetLineDash(ctx, [3, 2]);
      ctx.beginPath();
      ctx.arc(x, y, radius + 4.5, 0, Math.PI * 2);
      ctx.stroke();
      safeSetLineDash(ctx, []);
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = isActive ? 0.86 : 0.45;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = isPlayer ? 2.2 : 1;
    ctx.strokeStyle = isPlayer ? '#ffffff' : 'rgba(15, 23, 42, 0.35)';
    ctx.stroke();
    ctx.restore();

    hitList[i] = { iso3, x, y, radius, status: n.status || 'active' };
    if (isActive) {
      sortedForLabels.push({ iso3, iso2, x, y, radius, score, isPlayer });
    }
  }

  // Small anchor dots on active vassals indicating overlord tie
  if (vassalLinks.length > 0) {
    ctx.save();
    for (let i = 0; i < vassalLinks.length; i += 1) {
      const link = vassalLinks[i];
      const ov = byIso3.get(link.overlordIso3);
      const vs = byIso3.get(link.vassalIso3);
      if (!ov || !vs) continue;
      const angle = Math.atan2(ov.y - vs.y, ov.x - vs.x);
      const ax = vs.x + Math.cos(angle) * (vs.radius + 0.8);
      const ay = vs.y + Math.sin(angle) * (vs.radius + 0.8);
      ctx.fillStyle = link.overlordIso3 === activeTarget ? '#9b2226' : link.color;
      ctx.beginPath();
      ctx.arc(ax, ay, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Store hits for click selection
  canvas._worldNodeHits = hitList;

  // Draw crisp labels for player + top 5 powers only to avoid clutter
  sortedForLabels.sort((a, b) => b.score - a.score);
  const labelPicks = new Map();
  for (const item of sortedForLabels.slice(0, 5)) {
    labelPicks.set(item.iso3, item);
  }
  const playerItem = sortedForLabels.find((i) => i.isPlayer);
  if (playerItem) labelPicks.set(playerItem.iso3, playerItem);

  ctx.save();
  ctx.font = '700 11px sans-serif';
  ctx.textAlign = 'center';
  for (const item of labelPicks.values()) {
    const label = item.isPlayer ? `★ ${item.iso3}` : item.iso3;
    ctx.fillStyle = item.isPlayer ? '#9b2226' : '#1e293b';
    ctx.fillText(label, item.x, Math.max(12, item.y - item.radius - 4));
  }
  ctx.restore();
  return true;
}

const DOOMSDAY_CLOCK_SENTINEL = '__DOOMSDAY_CLOCK_TOKEN__';

function resolveClockColor(doomsdayClock) {
  return doomsdayClock >= 70
    ? '#dc2626'
    : (doomsdayClock >= 40 ? '#d97706' : '#16a34a');
}

function splitDoomsdayMetaParts(model) {
  const clock = Math.max(5, Math.min(100, Number(model?.doomsdayClock ?? 15)));
  const mins = model?.minutesToMidnight ?? Math.max(0.5, Number(((105 - clock) * 0.14).toFixed(1)));
  const raw = t('world.minutes_to_midnight', { mins, clock: DOOMSDAY_CLOCK_SENTINEL });
  const idx = raw.indexOf(DOOMSDAY_CLOCK_SENTINEL);
  if (idx < 0) return { prefix: raw, suffix: '' };
  return {
    prefix: raw.slice(0, idx),
    suffix: raw.slice(idx + DOOMSDAY_CLOCK_SENTINEL.length),
  };
}

function buildTop15RowsHtml(model) {
  const lang = getLang();
  return (model?.top15 || [])
    .map((row) => {
      const isPlayer = model.playerEntry?.iso3 === row.iso3;
      const isPeer = !isPlayer && Boolean(row.isPeer);
      const name = countryName(row.iso2, lang);
      const statusBadge = row.status !== 'active'
        ? `<span class="world-row-status">${escapeHtml(t(`game.status_${row.status}`))}</span>`
        : (row.singularityTrack
          ? renderSpriteHtml('icons_tech_status', 'era_3', 14)
          : (row.atWarWith ? renderSpriteHtml('icons_tech_status', 'war_flame', 14) : ''));
      const peerBadge = isPeer
        ? ` <span class="rank-badge rank-badge--peer">${escapeHtml(t('end.badge_peer'))}</span>`
        : '';
      const blocDot = row.blocColor
        ? `<i class="wl-swatch" style="background:${escapeHtml(row.blocColor)};" aria-hidden="true"></i>`
        : '';
      const scoreDisp = model.rankMode === 'prosperity'
        ? row.score.toFixed(1)
        : Math.round(row.score).toLocaleString();
      return (
        `<div class="world-rank-row${isPlayer ? ' is-player' : ''}${isPeer ? ' is-peer' : ''}" data-iso3="${escapeHtml(row.iso3)}">`
        + `<span class="world-rank-num">${biDiNum(`#${row.rank}`)}</span>`
        + blocDot
        + `<img class="flag-icon" src="assets/flags/${escapeHtml(row.iso2.toLowerCase())}.svg" alt="${escapeHtml(row.iso3)}" />`
        + `<span class="world-rank-name">${escapeHtml(name)}${peerBadge}</span>`
        + `<span class="world-rank-score">${biDiNum(scoreDisp)} ${statusBadge}</span>`
        + '</div>'
      );
    })
    .join('');
}

function resolveCohesionColor(cohesion) {
  if (cohesion >= 72) return '#15803d';
  if (cohesion >= 48) return '#d97706';
  return '#dc2626';
}

function buildBlocRowsHtml(model) {
  const blocs = Array.isArray(model?.blocs) ? model.blocs : [];
  if (blocs.length === 0) {
    return `<div class="world-bloc-empty">${escapeHtml(t('map.bloc.empty'))}</div>`;
  }
  return blocs
    .map((b) => {
      const isPlayerBloc = b.playerRole && b.playerRole !== 'none';
      const roleTag = b.playerRole === 'leader'
        ? `<span class="world-bloc-role-badge">${escapeHtml(t('hud.bloc_leader'))}</span>`
        : (b.playerRole === 'vassal'
          ? `<span class="world-bloc-role-badge world-bloc-role-badge--vassal">${escapeHtml(t('hud.vassals'))}</span>`
          : '');
      const cohesionPct = clamp(b.cohesion, 0, 100);
      const cohesionColor = resolveCohesionColor(cohesionPct);
      const leaderFlag = b.leaderIso2
        ? `<img class="flag-icon" src="assets/flags/${escapeHtml(b.leaderIso2.toLowerCase())}.svg" alt="${escapeHtml(b.leaderIso3)}" />`
        : '';
      const memberDisplay = b.vassals > 0
        ? `${b.members} (+${b.vassals})`
        : `${b.members}`;
      return (
        `<div class="world-bloc-row${isPlayerBloc ? ' is-player-bloc' : ''}" data-bloc-id="${escapeHtml(b.id)}">`
        + '<div class="world-bloc-head">'
        + `<span class="world-rank-num">${biDiNum(`#${b.rank}`)}</span>`
        + `<i class="world-bloc-swatch" style="background:${escapeHtml(b.color)};" aria-hidden="true"></i>`
        + `<span class="world-bloc-name">${escapeHtml(b.name)}${roleTag}</span>`
        + `<span class="world-bloc-gdp">${biDiNum(`${b.gdpSharePct.toFixed(1)}%`)}</span>`
        + '</div>'
        + '<div class="world-bloc-meta">'
        + `<span class="world-bloc-leader">${escapeHtml(t('map.bloc.leader'))}: ${leaderFlag}${escapeHtml(b.leaderName || b.leaderIso3)}</span>`
        + `<span class="world-bloc-counts">${escapeHtml(t('map.bloc.members'))} ${biDiNum(memberDisplay)} · ${escapeHtml(t('hud.vassals'))} ${biDiNum(b.vassals)}</span>`
        + '</div>'
        + '<div class="world-bloc-cohesion">'
        + `<span class="world-bloc-cohesion-label">${escapeHtml(t('map.bloc.cohesion'))}</span>`
        + `<div class="dq-bar world-bloc-cohesion-bar"><div class="dq-bar__fill world-bloc-cohesion-fill" style="--bar-pct:${cohesionPct}%;background:${cohesionColor};"></div></div>`
        + `<span class="world-bloc-cohesion-val">${biDiNum(Math.round(cohesionPct))}</span>`
        + '</div>'
        + '</div>'
      );
    })
    .join('');
}

function buildLeaderboardRowsHtml(model) {
  return model?.rankMode === 'blocs' ? buildBlocRowsHtml(model) : buildTop15RowsHtml(model);
}

function resolveLeaderboardHeading(mode) {
  if (mode === 'blocs') return t('map.tab.blocs');
  if (mode === 'prosperity') return t('world.top15_prosperity');
  return t('world.top15');
}

function formatPlayerRankBannerText(model) {
  if (model?.rankMode === 'blocs') {
    const pb = model.playerBlocEntry;
    if (!pb) return `${t('hud.bloc')}: ${t('hud.non_aligned')}`;
    const roleSuffix = pb.playerRole === 'leader' ? ` · ${t('hud.bloc_leader')}` : '';
    return `#${pb.rank} ${pb.name}${roleSuffix} · ${t('map.bloc.gdp')} ${pb.gdpSharePct.toFixed(1)}%`;
  }
  if (!model?.playerEntry) return '';
  const deltaStr = model.playerRankDelta > 0
    ? `▲${model.playerRankDelta}`
    : (model.playerRankDelta < 0 ? `▼${Math.abs(model.playerRankDelta)}` : '—');
  return t('world.player_rank_delta', { rank: model.playerEntry.rank, delta: deltaStr });
}

function buildDoomsdayHtml(model, compact = false) {
  const clock = Math.max(5, Math.min(100, Number(model?.doomsdayClock ?? 15)));
  const clockDisplay = Math.max(5, Math.min(100, Math.round(clock)));
  const activeCount = Number(model?.activeCount ?? 193);
  const clockColor = resolveClockColor(clock);
  const { prefix, suffix } = splitDoomsdayMetaParts(model);
  const cls = compact ? 'world-doomsday world-doomsday--compact' : 'world-doomsday panel-card';
  return (
    `<div class="${cls}">`
    + `<div class="panel-title"><span>${renderSpriteHtml('icons_metrics', 'doomsday', 18)} ${escapeHtml(t('world.doomsday_clock'))}</span><span><bdi dir="ltr" data-num-key="activeNations" data-num-fmt="active_nations">${escapeHtml(t('world.active_nations', { active: activeCount }))}</bdi></span></div>`
    + `<div class="dq-bar"><div class="dq-bar__fill" style="--bar-pct:${clock}%;background:${clockColor};"></div></div>`
    + `<div class="world-doomsday-meta"><span class="world-doomsday-prefix">${escapeHtml(prefix)}</span><bdi dir="ltr" data-num-key="doomsdayClock">${escapeHtml(clockDisplay)}</bdi><span class="world-doomsday-suffix">${escapeHtml(suffix)}</span></div>`
    + '</div>'
  );
}

function buildLegendChipsInnerHtml(model) {
  const colorMode = normalizeColorMode(model?.colorMode);
  const reachMode = normalizeReachMode(model?.reachMode);
  const reachActive = reachMode !== 'off';
  const rs = model?.reachSummary || {};
  const navyLabel = rs.navyMode === 'regional' ? t('map.reach.navy_regional') : t('map.reach.navy');
  const blocLegendChips = colorMode === 'bloc' && Array.isArray(model?.activeBlocLegend) && model.activeBlocLegend.length > 0
    ? model.activeBlocLegend.slice(0, 6).map((b) => (
      `<span class="pill-badge world-bloc-legend-chip" data-bloc-legend="${escapeHtml(b.id)}"><i class="wl-dot" style="background:${escapeHtml(b.color)};"></i>${escapeHtml(b.name)}</span>`
    )).join('')
      + `<span class="pill-badge"><i class="wl-dot wl-dot--nonaligned" style="background:${NON_ALIGNED_COLOR};"></i>${escapeHtml(t('hud.non_aligned'))}</span>`
    : `<span class="pill-badge"><i class="wl-dot wl-dot--active"></i>${escapeHtml(t('world.legend_active'))}</span>`;

  const reachPills = reachActive
    ? `<span class="pill-badge world-reach-pill"><i class="wl-dot wl-dot--navy"></i>${escapeHtml(navyLabel)}</span>`
      + `<span class="pill-badge world-reach-pill"><i class="wl-dot wl-dot--army"></i>${escapeHtml(t('map.reach.army'))}</span>`
      + `<span class="pill-badge world-reach-pill"><i class="wl-dot wl-dot--army2"></i>${escapeHtml(t('map.reach.army_hop2'))}</span>`
      + (rs.portBorrowed ? `<span class="pill-badge world-reach-pill">${escapeHtml(t('map.reach.port'))}</span>` : '')
    : '';

  return (
    blocLegendChips
    + `<span class="pill-badge"><i class="wl-dot wl-dot--war"></i>${escapeHtml(t('world.legend_war'))}</span>`
    + `<span class="pill-badge"><i class="wl-dot wl-dot--nuked"></i>${escapeHtml(t('world.legend_nuked'))}</span>`
    + `<span class="pill-badge"><i class="wl-dot wl-dot--sing"></i>${escapeHtml(t('world.legend_singularity'))}</span>`
    + `<span class="pill-badge"><i class="wl-dot wl-dot--fallen"></i>${escapeHtml(t('world.legend_fallen'))}</span>`
    + reachPills
  );
}

function buildLegendAndControlsHtml(model) {
  const colorMode = normalizeColorMode(model?.colorMode);
  const reachMode = normalizeReachMode(model?.reachMode);
  const reachActive = reachMode !== 'off';
  return (
    '<div class="world-map-controls">'
    + `<button type="button" class="dq-btn world-reach-btn${reachActive ? ' dq-btn--primary is-active' : ' dq-btn--ghost'}" data-reach-toggle="${escapeHtml(reachMode)}" aria-pressed="${reachActive ? 'true' : 'false'}">${escapeHtml(t('map.reach.toggle'))}</button>`
    + `<button type="button" class="dq-btn world-color-btn${colorMode === 'bloc' ? ' dq-btn--primary' : ' dq-btn--ghost'}" data-color-mode="bloc">${escapeHtml(t('hud.bloc'))}</button>`
    + `<button type="button" class="dq-btn world-color-btn${colorMode === 'power' ? ' dq-btn--primary' : ' dq-btn--ghost'}" data-color-mode="power">${escapeHtml(t('world.tab_power'))}</button>`
    + '</div>'
    + `<div class="world-legend-row">${buildLegendChipsInnerHtml(model)}</div>`
  );
}

function buildCanvasColHtml(model) {
  return (
    '<div class="world-map-canvas-col">'
    + '<canvas class="world-map-canvas" width="960" height="540"></canvas>'
    + buildLegendAndControlsHtml(model)
    + '</div>'
  );
}

function buildLeaderboardHtml(model) {
  const mode = normalizeRankMode(model?.rankMode);
  const topTitle = resolveLeaderboardHeading(mode);
  const playerBannerText = formatPlayerRankBannerText(model);
  const playerBanner = playerBannerText
    ? `<div class="world-player-rank">${escapeHtml(playerBannerText)}</div>`
    : '';
  return (
    '<div class="world-leaderboard panel-card">'
    + '<div class="world-tab-row" role="tablist">'
    + `<button type="button" class="dq-btn world-tab-btn${mode === 'power' ? ' dq-btn--primary' : ' dq-btn--ghost'}" data-rank-mode="power" data-rank-group="nations" title="${escapeHtml(t('map.tab.nations'))}">${escapeHtml(t('world.tab_power'))}</button>`
    + `<button type="button" class="dq-btn world-tab-btn${mode === 'prosperity' ? ' dq-btn--primary' : ' dq-btn--ghost'}" data-rank-mode="prosperity" data-rank-group="nations" title="${escapeHtml(t('map.tab.nations'))}">${escapeHtml(t('world.tab_prosperity'))}</button>`
    + `<button type="button" class="dq-btn world-tab-btn${mode === 'blocs' ? ' dq-btn--primary' : ' dq-btn--ghost'}" data-rank-mode="blocs" data-rank-group="blocs">${escapeHtml(t('map.tab.blocs'))}</button>`
    + '</div>'
    + `<h3 class="world-top-heading">${escapeHtml(topTitle)}</h3>`
    + playerBanner
    + `<div class="world-rank-list dq-scroll" data-rank-view="${escapeHtml(mode)}">${buildLeaderboardRowsHtml(model)}</div>`
    + '</div>'
  );
}

/**
 * Build reusable HTML for either the embedded inline world situation panel
 * or the inner body of the modal dialog.
 * @param {object} model
 * @param {{ embedded?: boolean }} [opts]
 * @returns {string}
 */
export function buildWorldMapPanelHtml(model, opts = {}) {
  let safeModel;
  if (model && typeof model === 'object') {
    if (Array.isArray(model.top15) && Array.isArray(model.blocs)) {
      safeModel = model;
    } else if (model.nations && typeof model.nations === 'object') {
      // Backward compatibility if caller passes a raw `world` object directly
      safeModel = buildWorldMapModel(model, typeof opts === 'string' ? opts : model.playerIso3 || null);
    } else {
      safeModel = model;
    }
  } else {
    safeModel = buildWorldMapModel(null);
  }
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const embedded = Boolean(safeOpts.embedded);
  const dir = escapeHtml(safeModel.dir || getDir());
  const yearHtml = `<bdi dir="ltr" data-num-key="mapYear">${escapeHtml(Number(safeModel.year ?? 2000))}</bdi>`;

  if (embedded) {
    return (
      `<section class="panel-card world-map-inline" data-hud="world-map-inline" dir="${dir}">`
      + '<header class="world-map-header world-map-header--inline">'
      + '<div class="world-map-header-info">'
      + `<h3 class="world-map-title">${escapeHtml(t('world.title'))}</h3>`
      + `<p class="world-map-sub">${escapeHtml(t('world.no_borders_note'))} · ${yearHtml}</p>`
      + '</div>'
      + buildDoomsdayHtml(safeModel, true)
      + '</header>'
      + '<div class="world-map-grid world-map-grid--inline">'
      + buildCanvasColHtml(safeModel)
      + `<aside class="world-map-side">${buildLeaderboardHtml(safeModel)}</aside>`
      + '</div>'
      + '</section>'
    );
  }

  return (
    '<header class="world-map-header">'
    + `<div><h2 class="world-map-title">${escapeHtml(t('world.title'))}</h2><p class="world-map-sub">${escapeHtml(t('world.no_borders_note'))} · ${yearHtml}</p></div>`
    + `<button type="button" class="dq-btn dq-btn--ghost world-close-btn">${escapeHtml(t('ui.close'))}</button>`
    + '</header>'
    + '<div class="world-map-grid">'
    + buildCanvasColHtml(safeModel)
    + `<aside class="world-map-side">${buildDoomsdayHtml(safeModel, false)}${buildLeaderboardHtml(safeModel)}</aside>`
    + '</div>'
  );
}

function buildWorldModalHtml(model) {
  const dir = escapeHtml(model?.dir || getDir());
  return (
    `<div class="world-map-modal newspaper-backdrop is-open" role="dialog" aria-modal="true" dir="${dir}">`
    + `<article class="world-map-sheet panel-card">${buildWorldMapPanelHtml(model, { embedded: false })}</article>`
    + '</div>'
  );
}

function paintCanvasNode(canvas, world, playerIso3, opts = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return;
  const drawOpts = {
    colorMode: normalizeColorMode(opts?.colorMode),
    reachMode: normalizeReachMode(opts?.reachMode),
    showVassalLinks: opts?.showVassalLinks !== false,
    extraHops: Number(opts?.extraHops ?? 0),
    selectedIso3: opts?.selectedIso3 ?? null,
  };
  const explicitImg = opts?.backdropImage;
  const cachedImg = !explicitImg && canvas._worldBackdropImg && canvas._worldBackdropImg.complete !== false
    && (canvas._worldBackdropImg.naturalWidth === undefined || canvas._worldBackdropImg.naturalWidth > 0)
    ? canvas._worldBackdropImg
    : null;
  const backdropImg = explicitImg || cachedImg;

  canvas._worldLatestPaintArgs = { world, playerIso3, drawOpts };

  if (backdropImg) {
    drawWorldMapCanvas(canvas, world, playerIso3, { ...drawOpts, backdropImage: backdropImg });
    return;
  }

  const drawn = drawWorldMapCanvas(canvas, world, playerIso3, drawOpts);
  if (!drawn) return;

  if (typeof Image !== 'undefined' && !canvas._worldBackdropLoading) {
    canvas._worldBackdropLoading = true;
    const img = new Image();
    const mapUrl = getWorldMapUrl();
    img.onload = () => {
      canvas._worldBackdropLoading = false;
      if (img.naturalWidth !== undefined && img.naturalWidth <= 0) return;
      canvas._worldBackdropImg = img;
      if (canvas.dataset) {
        canvas.dataset.backdropLoaded = '1';
        canvas.dataset.backdropWidth = String(img.naturalWidth || 1600);
        canvas.dataset.backdropHeight = String(img.naturalHeight || 900);
        canvas.dataset.backdropSrc = mapUrl;
      }
      const latest = canvas._worldLatestPaintArgs || { world, playerIso3, drawOpts };
      drawWorldMapCanvas(canvas, latest.world, latest.playerIso3, { ...latest.drawOpts, backdropImage: img });
    };
    img.onerror = () => {
      canvas._worldBackdropLoading = false;
    };
    img.src = mapUrl;
  }
}

function bindInteractiveControls(panelEl, world, playerIso3, state, opts = {}) {
  if (!panelEl) return;
  const onSelectTarget = typeof opts.onSelectTarget === 'function' ? opts.onSelectTarget : null;
  const canvas = panelEl.querySelector?.('.world-map-canvas') || null;

  if (canvas && onSelectTarget) {
    canvas.onclick = (evt) => {
      const w = Number(canvas.width || 960);
      const h = Number(canvas.height || 540);
      let cx = Number(evt?.canvasX);
      let cy = Number(evt?.canvasY);
      if (!Number.isFinite(cx) || !Number.isFinite(cy)) {
        const rect = typeof canvas.getBoundingClientRect === 'function'
          ? canvas.getBoundingClientRect()
          : { left: 0, top: 0, width: w, height: h };
        const scaleX = rect.width > 0 ? w / rect.width : 1;
        const scaleY = rect.height > 0 ? h / rect.height : 1;
        cx = (Number(evt?.clientX ?? 0) - Number(rect.left ?? 0)) * scaleX;
        cy = (Number(evt?.clientY ?? 0) - Number(rect.top ?? 0)) * scaleY;
      }
      const iso3 = hitTestWorldMapNode(canvas, world, cx, cy);
      if (iso3) {
        onSelectTarget(iso3);
      }
    };
  }

  const listEl = panelEl.querySelector?.('.world-rank-list') || null;
  if (listEl && onSelectTarget) {
    listEl.onclick = (evt) => {
      const row = evt?.target?.closest?.('.world-rank-row[data-iso3]');
      const iso3 = row?.getAttribute?.('data-iso3') || row?.dataset?.iso3;
      if (iso3) onSelectTarget(iso3);
    };
  }

  const reachBtn = panelEl.querySelector?.('[data-reach-toggle]') || null;
  if (reachBtn && typeof reachBtn === 'object') {
    reachBtn.onclick = () => {
      state.reachPinned = state.reachMode === 'off';
      state.reachMode = state.reachPinned ? 'all' : 'off';
      syncWorldMapPanel(panelEl, world, playerIso3, state.rankMode, {
        ...opts,
        colorMode: state.colorMode,
        reachMode: state.reachMode,
        skipCanvas: false,
      });
    };
    reachBtn.onmouseenter = () => {
      if (state.reachPinned || state.reachMode !== 'off') return;
      paintCanvasNode(canvas, world, playerIso3, {
        ...opts,
        colorMode: state.colorMode,
        reachMode: 'all',
      });
    };
    reachBtn.onmouseleave = () => {
      if (state.reachPinned) return;
      paintCanvasNode(canvas, world, playerIso3, {
        ...opts,
        colorMode: state.colorMode,
        reachMode: state.reachMode,
      });
    };
  }

  const colorBtns = panelEl.querySelectorAll?.('.world-color-btn[data-color-mode]') || [];
  for (const btn of colorBtns) {
    btn.onclick = () => {
      const nextColor = normalizeColorMode(btn.getAttribute?.('data-color-mode') || btn.dataset?.colorMode);
      if (nextColor === state.colorMode) return;
      state.colorMode = nextColor;
      syncWorldMapPanel(panelEl, world, playerIso3, state.rankMode, {
        ...opts,
        colorMode: state.colorMode,
        reachMode: state.reachMode,
        skipCanvas: false,
      });
    };
  }
}

/**
 * Synchronize an existing world-map panel DOM node in place (preserving <canvas> and [data-num-key] nodes).
 * Safe in headless Node when panelEl or Canvas 2D context is absent.
 * @param {Element|object|null} panelEl
 * @param {object} world
 * @param {string|null} [playerIso3]
 * @param {'power'|'prosperity'|'blocs'} [rankMode='power']
 * @param {{ skipCanvas?: boolean, backdropImage?: object, colorMode?: 'bloc'|'power', reachMode?: 'off'|'all'|'navy'|'land'|boolean, showVassalLinks?: boolean, extraHops?: number, selectedIso3?: string|null, onSelectTarget?: (iso3: string) => void }} [opts]
 * @returns {object}
 */
export function syncWorldMapPanel(panelEl, world, playerIso3 = null, rankMode = 'power', opts = {}) {
  const prevState = panelEl?._worldMapUiState || {
    rankMode: 'power',
    colorMode: 'bloc',
    reachMode: 'off',
    reachPinned: false,
  };
  const mode = normalizeRankMode(rankMode);
  const colorMode = opts?.colorMode !== undefined ? normalizeColorMode(opts.colorMode) : prevState.colorMode;
  const reachMode = opts?.reachMode !== undefined ? normalizeReachMode(opts.reachMode) : prevState.reachMode;
  const model = buildWorldMapModel(world, playerIso3, mode, {
    colorMode,
    reachMode,
    extraHops: opts?.extraHops,
  });

  if (!panelEl || typeof panelEl.querySelector !== 'function') {
    return model;
  }

  const nextState = {
    rankMode: mode,
    colorMode,
    reachMode,
    reachPinned: opts?.reachMode !== undefined ? reachMode !== 'off' : prevState.reachPinned,
  };
  panelEl._worldMapUiState = nextState;

  const mapYearEl = panelEl.querySelector('[data-num-key="mapYear"]');
  if (mapYearEl) {
    mapYearEl.textContent = String(model.year);
  }

  const activeEl = panelEl.querySelector('[data-num-key="activeNations"]');
  if (activeEl) {
    activeEl.textContent = t('world.active_nations', { active: model.activeCount });
  }

  const clockColor = resolveClockColor(model.doomsdayClock);
  const barFillEl = panelEl.querySelector('.world-doomsday .dq-bar__fill')
    || panelEl.querySelector('.dq-bar__fill');
  if (barFillEl) {
    if (barFillEl.style && typeof barFillEl.style.setProperty === 'function') {
      barFillEl.style.setProperty('--bar-pct', `${model.doomsdayClock}%`);
      barFillEl.style.background = clockColor;
    } else {
      if (barFillEl.style && typeof barFillEl.style === 'object') {
        barFillEl.style['--bar-pct'] = `${model.doomsdayClock}%`;
        barFillEl.style.background = clockColor;
      }
      barFillEl.setAttribute?.('style', `--bar-pct:${model.doomsdayClock}%;background:${clockColor};`);
    }
  }

  const { prefix, suffix } = splitDoomsdayMetaParts(model);
  const prefixEl = panelEl.querySelector('.world-doomsday-prefix');
  const suffixEl = panelEl.querySelector('.world-doomsday-suffix');
  const clockEl = panelEl.querySelector('[data-num-key="doomsdayClock"]');
  const metaEl = panelEl.querySelector('.world-doomsday-meta');
  if (prefixEl) prefixEl.textContent = prefix;
  if (suffixEl) suffixEl.textContent = suffix;
  const clockDisplay = Math.max(5, Math.min(100, Math.round(Number(model.doomsdayClock ?? 15) || 0)));
  if (clockEl) {
    clockEl.textContent = String(clockDisplay);
  } else if (metaEl && !prefixEl && !suffixEl) {
    metaEl.textContent = t('world.minutes_to_midnight', {
      mins: model.minutesToMidnight,
      clock: clockDisplay,
    });
  }

  const headingEl = panelEl.querySelector('.world-top-heading');
  if (headingEl) {
    headingEl.textContent = resolveLeaderboardHeading(mode);
  }

  const playerRankEl = panelEl.querySelector('.world-player-rank');
  if (playerRankEl) {
    const bannerText = formatPlayerRankBannerText(model);
    playerRankEl.textContent = bannerText;
    if ('hidden' in playerRankEl) {
      playerRankEl.hidden = !bannerText;
    }
  }

  const tabBtns = panelEl.querySelectorAll?.('.world-tab-btn') || [];
  for (const btn of tabBtns) {
    const m = btn.getAttribute?.('data-rank-mode') || btn.dataset?.rankMode;
    btn.className = `dq-btn world-tab-btn${m === mode ? ' dq-btn--primary' : ' dq-btn--ghost'}`;
  }

  const reachBtn = panelEl.querySelector('[data-reach-toggle]');
  if (reachBtn) {
    const active = reachMode !== 'off';
    reachBtn.className = `dq-btn world-reach-btn${active ? ' dq-btn--primary is-active' : ' dq-btn--ghost'}`;
    reachBtn.setAttribute?.('data-reach-toggle', reachMode);
    reachBtn.setAttribute?.('aria-pressed', active ? 'true' : 'false');
  }

  const colorBtns = panelEl.querySelectorAll?.('.world-color-btn') || [];
  for (const btn of colorBtns) {
    const cm = btn.getAttribute?.('data-color-mode') || btn.dataset?.colorMode;
    btn.className = `dq-btn world-color-btn${cm === colorMode ? ' dq-btn--primary' : ' dq-btn--ghost'}`;
  }

  const legendEl = panelEl.querySelector('.world-legend-row');
  if (legendEl) {
    legendEl.innerHTML = buildLegendChipsInnerHtml(model);
  }

  const listEl = panelEl.querySelector('.world-rank-list');
  if (listEl) {
    listEl.setAttribute?.('data-rank-view', mode);
    listEl.innerHTML = buildLeaderboardRowsHtml(model);
  }

  if (!opts?.skipCanvas) {
    const canvas = panelEl.querySelector('.world-map-canvas');
    paintCanvasNode(canvas, world, playerIso3, {
      ...opts,
      colorMode,
      reachMode,
    });
  }

  bindInteractiveControls(panelEl, world, playerIso3, nextState, opts);
  return model;
}

export function closeWorldMapModal() {
  if (!activeWorldMapState) return;
  const { backdrop, doc, onKeyDown, onClose } = activeWorldMapState;
  activeWorldMapState = null;
  if (doc && typeof doc.removeEventListener === 'function' && onKeyDown) {
    doc.removeEventListener('keydown', onKeyDown);
  }
  if (backdrop && typeof backdrop.remove === 'function') {
    backdrop.remove();
  }
  if (typeof onClose === 'function') {
    onClose();
  }
}

/**
 * Open the World Situation Map modal (works cleanly in browser DOM and headless Node).
 * @param {object} world
 * @param {string|null} [playerIso3]
 * @param {{ document?: object, container?: object, rankMode?: 'power'|'prosperity'|'blocs', colorMode?: 'bloc'|'power', reachMode?: 'off'|'all'|'navy'|'land'|boolean, onSelectTarget?: (iso3: string) => void, onClose?: () => void }} [handlers]
 * @returns {{ mounted: boolean, html: string, model: object, close: () => void }}
 */
export function openWorldMapModal(world, playerIso3 = null, handlers = {}) {
  const uiState = {
    rankMode: normalizeRankMode(handlers.rankMode),
    colorMode: normalizeColorMode(handlers.colorMode),
    reachMode: normalizeReachMode(handlers.reachMode),
    reachPinned: normalizeReachMode(handlers.reachMode) !== 'off',
  };
  const model = buildWorldMapModel(world, playerIso3, uiState.rankMode, {
    colorMode: uiState.colorMode,
    reachMode: uiState.reachMode,
  });
  const html = buildWorldModalHtml(model);
  const doc = handlers.document || (typeof document !== 'undefined' ? document : null);
  const mountTarget = handlers.container || doc?.body || null;

  if (!doc || typeof doc.createElement !== 'function' || !mountTarget || typeof mountTarget.appendChild !== 'function') {
    return { mounted: false, html, model, close: closeWorldMapModal };
  }

  closeWorldMapModal();

  const wrapper = doc.createElement('div');
  wrapper.innerHTML = html;
  const backdrop = wrapper.children?.[0] || wrapper.firstElementChild || wrapper;
  backdrop._worldMapUiState = uiState;

  const paintCanvas = () => {
    paintCanvasNode(backdrop.querySelector?.('.world-map-canvas'), world, playerIso3, {
      colorMode: uiState.colorMode,
      reachMode: uiState.reachMode,
    });
  };

  const rebind = () => {
    const closeBtn = backdrop.querySelector?.('.world-close-btn');
    if (closeBtn) {
      closeBtn.onclick = closeWorldMapModal;
    }
    const tabBtns = backdrop.querySelectorAll?.('.world-tab-btn') || [];
    for (const btn of tabBtns) {
      btn.onclick = () => {
        const nextMode = normalizeRankMode(btn.getAttribute?.('data-rank-mode') || btn.dataset?.rankMode);
        if (nextMode === uiState.rankMode) return;
        uiState.rankMode = nextMode;
        syncWorldMapPanel(backdrop, world, playerIso3, uiState.rankMode, {
          colorMode: uiState.colorMode,
          reachMode: uiState.reachMode,
          onSelectTarget: handlers.onSelectTarget,
          skipCanvas: true,
        });
      };
    }
    bindInteractiveControls(backdrop, world, playerIso3, uiState, handlers);
  };

  const onKeyDown = (evt) => {
    if (evt?.key === 'Escape') {
      closeWorldMapModal();
    }
  };
  if (typeof doc.addEventListener === 'function') {
    doc.addEventListener('keydown', onKeyDown);
  }

  activeWorldMapState = { backdrop, doc, onKeyDown, onClose: handlers.onClose };
  mountTarget.appendChild(backdrop);
  paintCanvas();
  rebind();

  return { mounted: true, html, model, element: backdrop, close: closeWorldMapModal };
}
