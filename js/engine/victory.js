/**
 * 5-axis Civilization-style cumulative victory scoring + collective bloc victory
 * + global exclusive singularity checks + 29-ending compatibility bridge.
 *
 * Pure zero-DOM synchronous ESM aligned with sim/scoring.py & sim/engine.py.
 * Strict invariant: NO 'shadow' victory axis; runtime legacyEndingId is NEVER 'annexed'.
 */

import { COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { num } from '../data/contracts.js';
import { BOTTOM_50_POP_ISO3, ENDINGS_BY_ID } from '../data/endings.js';
import { SIM_BALANCE } from '../data/sim_design.js';
import { VICTORY_AXES } from '../data/cards_112.js';
import { deriveCardMods } from './card_draft.js';

const SC = SIM_BALANCE.scoring;
const SG = SIM_BALANCE.singularity;
const TL = SIM_BALANCE.timeline;
const SMALL_NATION_POP_THRESHOLD = SIM_BALANCE.vassal.SMALL_NATION_POP_THRESHOLD;

// Cutoff matching sim/data_loader.py:186 (pop_order[:96] of the 193 UN states; #96 SSD = 6,032,267, #97 TJK = 6,284,735).
const BOTTOM_50_PCT_POP_CUTOFF = 6_032_267;
const PLAYER_SINGULARITY_SCI_PICK_REQ = 4;
const GRADE_ORDER = Object.freeze(['D', 'C', 'B', 'A', 'S']);

const ACC_KEYS = Object.freeze([
  'years',
  'techExcessSum',
  'milProjSum',
  'vassalYears',
  'peakVassals',
  'peakSphereGdpShare',
  'coupsSucceeded',
  'puppetsWonWar',
  'econSum',
  'fiscalSpentSum',
  'era3SpentSum',
  'era3InflowSum',
  'prestigeSum',
  'blocLeaderYears',
  'blocGdpShareSum',
  'peaceYears',
  'mediations',
  'happinessSum',
  'leSum',
  'ecologySum',
  'libertySum',
  'ecoHighYears',
  'prospTop30Years',
  'taxHavenYears',
  'allyBlocYears',
  'expansionYears',
  'neutralYears',
  'communeYears',
  'oligarchyYears',
  'monarchyYears',
  'vassalizedYears',
]);

const AXIS_PREFERRED_ENDINGS = Object.freeze({
  science: new Set([
    'star_pioneer',
    'superhuman_island',
    'agi_hegemon',
    'cyber_deity',
    'immortal_aristocracy',
    'orbital_ascension',
    'fusion_utopia',
  ]),
  domination: new Set([
    'shadow_kleptocracy',
    'nuclear_deterrence_empire',
    'cyber_dystopia_censor',
    'iron_conqueror',
    'century_superpower',
  ]),
  economic: new Set([
    'iou_perpetual',
    'tax_haven_monarch',
    'oligarch_shareholder_state',
    'mini_juggernaut',
    'small_rich_paradise',
    'financial_magician',
    'fusion_utopia',
  ]),
  diplomatic: new Set([
    'diplomatic_grand_mediator',
    'orbital_ascension',
    'chill_island_watcher',
    'small_rich_paradise',
    'century_superpower',
  ]),
  utopia: new Set([
    'cloud_republic',
    'commune_dreamer',
    'green_ark_guardian',
    'small_rich_paradise',
    'immortal_aristocracy',
    'fusion_utopia',
  ]),
  bloc: new Set([
    'century_superpower',
    'orbital_ascension',
    'diplomatic_grand_mediator',
    'fusion_utopia',
    'mini_juggernaut',
    'iron_conqueror',
  ]),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function intNum(v, fallback = 0) {
  return Math.trunc(num(v, fallback));
}

function round1(v) {
  const r = Math.round((v + Number.EPSILON) * 10) / 10;
  return r === 0 ? 0 : r;
}

function round2(v) {
  const r = Math.round((v + Number.EPSILON) * 100) / 100;
  return r === 0 ? 0 : r;
}

function round4(v) {
  const r = Math.round((v + Number.EPSILON) * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function hasCollectionItem(collection, item) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(item);
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function countCollection(collection) {
  if (!collection) return 0;
  if (collection instanceof Set) return collection.size;
  if (Array.isArray(collection)) return new Set(collection).size;
  if (typeof collection === 'object') {
    let count = 0;
    for (const key of Object.keys(collection)) {
      if (collection[key]) count += 1;
    }
    return count;
  }
  return 0;
}

function getTechLevel(st, track) {
  return intNum(st?.techLevels?.[track], 0);
}

function getSingularityHolder(geoState, track) {
  if (!geoState || typeof geoState !== 'object') return null;
  const prop = track === 'agi'
    ? 'singularityAgi'
    : (track === 'superhuman' ? 'singularitySuperhuman' : 'singularityStarArk');
  if (Object.hasOwn(geoState, prop) || geoState[prop] !== undefined) {
    const val = geoState[prop];
    return typeof val === 'string' && val.length > 0 ? val : null;
  }
  const holders = geoState.singularityHolders;
  if (holders && typeof holders === 'object') {
    const hKey = track === 'star_ark' ? 'starArk' : track;
    const val = holders[hKey];
    return typeof val === 'string' && val.length > 0 ? val : null;
  }
  return null;
}

function findPlayerNation(geoState, iso3) {
  if (!geoState || !iso3) return { nation: null, idx: -1 };
  const idxMap = geoState.idxByIso3 || geoState.geo?.idxByIso3;
  const mappedIdx = idxMap && Number.isInteger(idxMap[iso3]) ? idxMap[iso3] : -1;

  if (geoState.nationsByIso3 && geoState.nationsByIso3[iso3]) {
    const nation = geoState.nationsByIso3[iso3];
    const idx = Number.isInteger(nation.idx) ? nation.idx : mappedIdx;
    return { nation, idx };
  }
  if (Array.isArray(geoState.nations)) {
    if (mappedIdx >= 0 && geoState.nations[mappedIdx]?.iso3 === iso3) {
      const nation = geoState.nations[mappedIdx];
      return { nation, idx: Number.isInteger(nation.idx) ? nation.idx : mappedIdx };
    }
    for (let i = 0; i < geoState.nations.length; i += 1) {
      const n = geoState.nations[i];
      if (n && n.iso3 === iso3) {
        return { nation: n, idx: Number.isInteger(n.idx) ? n.idx : i };
      }
    }
  }
  return { nation: null, idx: mappedIdx };
}

function getBlocEntries(blocs) {
  if (!blocs) return { size: 0, get: () => null, values: [] };
  if (blocs instanceof Map) {
    return {
      size: blocs.size,
      get: (id) => blocs.get(id) ?? null,
      values: [...blocs.values()],
    };
  }
  if (typeof blocs === 'object') {
    const keys = Object.keys(blocs);
    return {
      size: keys.length,
      get: (id) => (Object.hasOwn(blocs, id) ? blocs[id] : null),
      values: keys.map((k) => blocs[k]),
    };
  }
  return { size: 0, get: () => null, values: [] };
}

function resolveLeaderIso3(bloc, nations) {
  if (typeof bloc?.leaderIso3 === 'string' && bloc.leaderIso3.length > 0) return bloc.leaderIso3;
  if (typeof bloc?.leader === 'string' && bloc.leader.length > 0) return bloc.leader;
  if (Number.isInteger(bloc?.leaderIdx) && Array.isArray(nations)) {
    const ld = nations[bloc.leaderIdx];
    if (ld && typeof ld.iso3 === 'string') return ld.iso3;
  }
  return '';
}

function resolveBlocMembers(bloc) {
  if (!bloc) return 0;
  if (Number.isFinite(bloc.memberCount)) return Math.max(0, Math.trunc(bloc.memberCount));
  if (Array.isArray(bloc.members)) return bloc.members.length;
  if (Number.isFinite(bloc.members)) return Math.max(0, Math.trunc(bloc.members));
  return 0;
}

function resolveGeoContext(st, geoState) {
  const iso3 = typeof st?.iso3 === 'string' ? st.iso3 : '';
  const { nation: playerNation, idx: playerIdx } = findPlayerNation(geoState, iso3);

  // Power & prosperity ranks (1..193, default 193 matching sim/engine.py:1478)
  let powerRank = 193;
  if (Array.isArray(geoState?.powerRanks) && iso3) {
    const idx = geoState.powerRanks.indexOf(iso3);
    if (idx >= 0) powerRank = idx + 1;
  } else if (Number.isFinite(playerNation?.powerRank) && playerNation.powerRank > 0) {
    powerRank = Math.trunc(playerNation.powerRank);
  } else if (Number.isFinite(geoState?.powerRank) && geoState.powerRank > 0) {
    powerRank = Math.trunc(geoState.powerRank);
  } else if (Number.isFinite(st?.powerRank) && st.powerRank > 0) {
    powerRank = Math.trunc(st.powerRank);
  }

  let prosperityRank = 193;
  if (Array.isArray(geoState?.prosperityRanks) && iso3) {
    const idx = geoState.prosperityRanks.indexOf(iso3);
    if (idx >= 0) prosperityRank = idx + 1;
  } else if (Number.isFinite(playerNation?.prospRank) && playerNation.prospRank > 0) {
    prosperityRank = Math.trunc(playerNation.prospRank);
  } else if (Number.isFinite(playerNation?.prosperityRank) && playerNation.prosperityRank > 0) {
    prosperityRank = Math.trunc(playerNation.prosperityRank);
  } else if (Number.isFinite(geoState?.prospRank) && geoState.prospRank > 0) {
    prosperityRank = Math.trunc(geoState.prospRank);
  } else if (Number.isFinite(geoState?.prosperityRank) && geoState.prosperityRank > 0) {
    prosperityRank = Math.trunc(geoState.prosperityRank);
  } else if (Number.isFinite(st?.prosperityRank) && st.prosperityRank > 0) {
    prosperityRank = Math.trunc(st.prosperityRank);
  }

  // Vassal counts & player vassalization
  let currentVassals = 0;
  if (Number.isFinite(geoState?.currentVassals)) {
    currentVassals = Math.max(0, Math.trunc(geoState.currentVassals));
  } else if (playerIdx >= 0 && Array.isArray(geoState?.vassalsOf?.[playerIdx])) {
    currentVassals = geoState.vassalsOf[playerIdx].length;
  } else if (iso3 && geoState?.vassalsOf && !Array.isArray(geoState.vassalsOf) && Array.isArray(geoState.vassalsOf[iso3])) {
    currentVassals = geoState.vassalsOf[iso3].length;
  } else if (Number.isFinite(st?.currentVassals)) {
    currentVassals = Math.max(0, Math.trunc(st.currentVassals));
  }

  let playerIsVassal = false;
  if (typeof geoState?.playerIsVassal === 'boolean') {
    playerIsVassal = geoState.playerIsVassal;
  } else if (typeof playerNation?.overlordIdx === 'number') {
    playerIsVassal = playerNation.overlordIdx >= 0;
  } else if (typeof playerNation?.overlordIso3 === 'string') {
    playerIsVassal = playerNation.overlordIso3.length > 0;
  } else if (typeof st?.overlordIso3 === 'string') {
    playerIsVassal = st.overlordIso3.length > 0;
  }

  // Bloc lookup & rankings snapshot
  const blocStore = getBlocEntries(geoState?.blocs);
  const candidateBlocId = playerNation?.blocId ?? geoState?.playerBlocId ?? st?.blocId ?? null;
  let playerBloc = null;
  let playerBlocId = null;

  if (typeof candidateBlocId === 'string' && candidateBlocId.length > 0) {
    if (blocStore.size > 0) {
      const found = blocStore.get(candidateBlocId);
      if (found && found.active !== false) {
        playerBloc = found;
        playerBlocId = typeof found.id === 'string' && found.id.length > 0 ? found.id : candidateBlocId;
      }
    } else {
      playerBlocId = candidateBlocId;
    }
  }

  let blocRankings = [];
  if (Array.isArray(geoState?.blocRankings)) {
    const activeRows = geoState.blocRankings
      .filter((row) => row && row.active !== false)
      .map((row) => ({ ...row }));
    activeRows.sort((a, b) => {
      const ra = Number.isFinite(a.rank) && a.rank > 0 ? a.rank : 9999;
      const rb = Number.isFinite(b.rank) && b.rank > 0 ? b.rank : 9999;
      if (ra !== rb) return ra - rb;
      return String(a.id ?? '').localeCompare(String(b.id ?? ''));
    });
    blocRankings = activeRows.map((row, i) => Object.freeze({
      ...row,
      rank: Number.isFinite(row.rank) && row.rank > 0 ? Math.trunc(row.rank) : i + 1,
    }));
  } else if (blocStore.size > 0) {
    const orderIdx = new Map();
    if (Array.isArray(geoState?.blocOrder)) {
      for (let i = 0; i < geoState.blocOrder.length; i += 1) {
        orderIdx.set(geoState.blocOrder[i], i);
      }
    }
    const activeBlocs = blocStore.values.filter((b) => b && b.active !== false);
    activeBlocs.sort((a, b) => {
      const ra = Number.isFinite(a.rank) && a.rank > 0 ? a.rank : 9999;
      const rb = Number.isFinite(b.rank) && b.rank > 0 ? b.rank : 9999;
      if (ra !== rb) return ra - rb;
      const oa = orderIdx.has(a.id) ? orderIdx.get(a.id) : 9999;
      const ob = orderIdx.has(b.id) ? orderIdx.get(b.id) : 9999;
      if (oa !== ob) return oa - ob;
      const pa = num(a.totalPower, 0);
      const pbVal = num(b.totalPower, 0);
      if (pa !== pbVal) return pbVal - pa;
      return String(a.id ?? '').localeCompare(String(b.id ?? ''));
    });
    blocRankings = activeBlocs.map((b, i) => {
      const rank = Number.isFinite(b.rank) && b.rank > 0 ? Math.trunc(b.rank) : i + 1;
      const leaderIso3 = resolveLeaderIso3(b, geoState?.nations);
      const isRowLeader =
        (iso3 && leaderIso3 === iso3)
        || (playerIdx >= 0 && Number.isInteger(b.leaderIdx) && b.leaderIdx === playerIdx);
      let playerRole = 'none';
      if (playerBlocId === b.id) {
        playerRole = isRowLeader ? 'leader' : (playerIsVassal ? 'vassal' : 'member');
      }
      const gdpShare = Math.max(0, num(b.gdpShare, 0));
      return Object.freeze({
        rank,
        id: b.id,
        leader: leaderIso3,
        originalLeader: typeof b.originalLeaderIso3 === 'string' && b.originalLeaderIso3.length > 0
          ? b.originalLeaderIso3
          : leaderIso3,
        usurpCount: Math.max(0, intNum(b.usurpCount, 0)),
        isCustom: Boolean(b.isCustom),
        foundedYear: intNum(b.foundedYear, TL.START_YEAR),
        members: resolveBlocMembers(b),
        vassals: Math.max(0, intNum(b.vassalCount ?? b.vassals, 0)),
        gdpShare: round4(gdpShare),
        gdpSharePct: round2(gdpShare * 100),
        totalPower: round1(num(b.totalPower, 0)),
        cohesion: round1(num(b.cohesion, 0)),
        playerRole,
      });
    });
  }

  const playerRankingRow = playerBlocId
    ? blocRankings.find((row) => row.id === playerBlocId) ?? null
    : null;

  let isBlocLeader = false;
  if (typeof geoState?.isBlocLeader === 'boolean') {
    isBlocLeader = geoState.isBlocLeader;
  } else if (playerBloc) {
    const leaderIso3 = resolveLeaderIso3(playerBloc, geoState?.nations);
    isBlocLeader = Boolean(
      (iso3 && leaderIso3 === iso3)
      || (playerIdx >= 0 && Number.isInteger(playerBloc.leaderIdx) && playerBloc.leaderIdx === playerIdx),
    );
  } else if (playerRankingRow) {
    isBlocLeader = playerRankingRow.playerRole === 'leader' || (Boolean(iso3) && playerRankingRow.leader === iso3);
  }

  let playerBlocRank = 0;
  if (playerBloc && Number.isFinite(playerBloc.rank) && playerBloc.rank > 0) {
    playerBlocRank = Math.trunc(playerBloc.rank);
  } else if (playerRankingRow && Number.isFinite(playerRankingRow.rank) && playerRankingRow.rank > 0) {
    playerBlocRank = Math.trunc(playerRankingRow.rank);
  } else if (Number.isFinite(geoState?.playerBlocRank) && geoState.playerBlocRank > 0) {
    playerBlocRank = Math.trunc(geoState.playerBlocRank);
  }

  let blocMemberCount = 0;
  if (playerBloc) {
    blocMemberCount = resolveBlocMembers(playerBloc);
  } else if (Number.isFinite(geoState?.blocMemberCount)) {
    blocMemberCount = Math.max(0, Math.trunc(geoState.blocMemberCount));
  } else if (playerRankingRow && Number.isFinite(playerRankingRow.members)) {
    blocMemberCount = Math.max(0, Math.trunc(playerRankingRow.members));
  }

  let blocCohesion = 0;
  if (playerBloc && Number.isFinite(playerBloc.cohesion)) {
    blocCohesion = playerBloc.cohesion;
  } else if (Number.isFinite(geoState?.blocCohesion)) {
    blocCohesion = geoState.blocCohesion;
  } else if (playerRankingRow && Number.isFinite(playerRankingRow.cohesion)) {
    blocCohesion = playerRankingRow.cohesion;
  }

  let playerBlocGdpShare = 0;
  if (playerBloc && Number.isFinite(playerBloc.gdpShare)) {
    playerBlocGdpShare = Math.max(0, playerBloc.gdpShare);
  } else if (Number.isFinite(geoState?.playerBlocGdpShare)) {
    playerBlocGdpShare = Math.max(0, geoState.playerBlocGdpShare);
  } else if (playerRankingRow) {
    if (Number.isFinite(playerRankingRow.gdpShare)) {
      playerBlocGdpShare = Math.max(0, playerRankingRow.gdpShare);
    } else if (Number.isFinite(playerRankingRow.gdpSharePct)) {
      playerBlocGdpShare = Math.max(0, playerRankingRow.gdpSharePct / 100);
    }
  }

  const nuclearWinter = Math.max(0, num(geoState?.nuclearWinter, num(st?.nuclearWinter, 0)));
  const holdsAgi = Boolean(iso3 && getSingularityHolder(geoState, 'agi') === iso3);
  const holdsSuperhuman = Boolean(iso3 && getSingularityHolder(geoState, 'superhuman') === iso3);
  const holdsStarArk = Boolean(iso3 && getSingularityHolder(geoState, 'star_ark') === iso3);

  const initPop = num(st?.initPop, num(st?.pop, 0));
  let isSmall = false;
  if (typeof st?.isSmall === 'boolean') {
    isSmall = st.isSmall;
  } else if (typeof playerNation?.isSmall === 'boolean') {
    isSmall = playerNation.isSmall;
  } else if (initPop > 0) {
    isSmall = initPop < SMALL_NATION_POP_THRESHOLD;
  }

  let isBottom50Pop = false;
  if (typeof st?.isBottom50Pop === 'boolean') {
    isBottom50Pop = st.isBottom50Pop;
  } else if (typeof geoState?.isBottom50Pop === 'function') {
    isBottom50Pop = Boolean(geoState.isBottom50Pop(iso3));
  } else if (geoState?.bottom50PopIso3 instanceof Set) {
    isBottom50Pop = geoState.bottom50PopIso3.has(iso3);
  } else if (typeof playerNation?.isBottom50Pop === 'boolean') {
    isBottom50Pop = playerNation.isBottom50Pop;
  } else if (initPop > 0) {
    isBottom50Pop = initPop <= BOTTOM_50_PCT_POP_CUTOFF;
  }

  const warsFought = Number.isFinite(st?.warsFought)
    ? Math.max(0, Math.trunc(st.warsFought))
    : Math.max(0, intNum(playerNation?.warsFought, 0));

  return {
    powerRank,
    prosperityRank,
    currentVassals,
    playerIsVassal,
    playerBlocId,
    playerBlocRank,
    isBlocLeader,
    blocMemberCount,
    blocCohesion,
    playerBlocGdpShare,
    blocRankings: Object.freeze(blocRankings),
    nuclearWinter,
    holdsAgi,
    holdsSuperhuman,
    holdsStarArk,
    isSmall,
    isBottom50Pop,
    warsFought,
  };
}

/**
 * Create a fresh 31-field cumulative century victory ledger matching sim/scoring.py:VictoryAccumulator.
 */
export function createVictoryAccumulator() {
  return {
    years: 0,
    techExcessSum: 0,
    milProjSum: 0,
    vassalYears: 0,
    peakVassals: 0,
    peakSphereGdpShare: 0,
    coupsSucceeded: 0,
    puppetsWonWar: 0,
    econSum: 0,
    fiscalSpentSum: 0,
    era3SpentSum: 0,
    era3InflowSum: 0,
    prestigeSum: 0,
    blocLeaderYears: 0,
    blocGdpShareSum: 0,
    peaceYears: 0,
    mediations: 0,
    happinessSum: 0,
    leSum: 0,
    ecologySum: 0,
    libertySum: 0,
    ecoHighYears: 0,
    prospTop30Years: 0,
    taxHavenYears: 0,
    allyBlocYears: 0,
    expansionYears: 0,
    neutralYears: 0,
    communeYears: 0,
    oligarchyYears: 0,
    monarchyYears: 0,
    vassalizedYears: 0,
  };
}

/**
 * Return an independent shallow clone of a VictoryAccumulator with all 31 numeric fields normalized.
 */
export function cloneVictoryAccumulator(acc) {
  const copy = createVictoryAccumulator();
  if (!acc || typeof acc !== 'object') return copy;
  for (let i = 0; i < ACC_KEYS.length; i += 1) {
    const key = ACC_KEYS[i];
    copy[key] = num(acc[key], 0);
  }
  return copy;
}

/**
 * Record one year of state & geopolitical metrics into the cumulative VictoryAccumulator.
 * Matches sim/engine.py:1371-1414.
 *
 * @param {object} acc - VictoryAccumulator mutated in place
 * @param {object} st - CountryState
 * @param {object} [snapshot] - { vassalCount, sphereGdpShare, isBlocLeader, blocGdpShare, isAtPeace, isVassalized, prospRank, techExcess, milProj }
 */
export function recordAnnualVictoryLedger(acc, st, snapshot = {}) {
  if (!acc || typeof acc !== 'object') return;
  const safeSt = st && typeof st === 'object' ? st : {};
  const snap = snapshot && typeof snapshot === 'object' ? snapshot : {};

  acc.years += 1;

  if (Number.isFinite(snap.techExcess)) {
    acc.techExcessSum += Math.max(0.0, snap.techExcess);
  } else {
    const year = num(safeSt.year, TL.START_YEAR);
    const era = year < TL.ERA2_YEAR ? 1 : (year < TL.ERA3_YEAR ? 2 : 3);
    const eraParTech = era === 1 ? 45.0 : (era === 2 ? 88.0 : 130.0);
    acc.techExcessSum += Math.max(0.0, num(safeSt.tech, 0) - eraParTech * 0.72);
  }

  if (Number.isFinite(snap.milProj)) {
    acc.milProjSum += snap.milProj;
  } else {
    const army = num(safeSt.army, num(safeSt.military, 0));
    const navy = num(safeSt.navy, num(safeSt.military, 0));
    acc.milProjSum += Math.max(army, navy) * 0.65 + Math.min(army, navy) * 0.35;
  }

  const vassalCount = Math.max(0, num(snap.vassalCount, 0));
  acc.vassalYears += vassalCount;
  if (vassalCount > acc.peakVassals) {
    acc.peakVassals = vassalCount;
  }

  const sphereGdpShare = Math.max(0, num(snap.sphereGdpShare, 0));
  if (sphereGdpShare > acc.peakSphereGdpShare) {
    acc.peakSphereGdpShare = sphereGdpShare;
  }

  acc.econSum += num(safeSt.economy, 0);
  acc.prestigeSum += num(safeSt.prestige, 0);
  acc.blocGdpShareSum += Math.max(0, num(snap.blocGdpShare, 0));
  if (snap.isBlocLeader) {
    acc.blocLeaderYears += 1;
  }

  const budget = safeSt.policies?.budgetFocus ?? null;
  const diplo = safeSt.policies?.diploStance ?? null;
  const regime = safeSt.policies?.regimeTrack ?? null;

  const isAtPeace = typeof snap.isAtPeace === 'boolean'
    ? snap.isAtPeace
    : ((diplo === 'neutral' || diplo === 'ally_bloc') && num(safeSt.warsFought, 0) === 0);
  if (isAtPeace) {
    acc.peaceYears += 1;
  }

  const ecology = num(safeSt.ecology, 0);
  acc.happinessSum += num(safeSt.happiness, 0);
  acc.leSum += num(safeSt.le, 0);
  acc.ecologySum += ecology;
  acc.libertySum += num(safeSt.liberty, 0);

  if (ecology >= 78.0) {
    acc.ecoHighYears += 1;
  }

  const prospRank = Number.isFinite(snap.prospRank) ? snap.prospRank : num(safeSt.prosperityRank, 0);
  if (prospRank >= 1 && prospRank <= 30) {
    acc.prospTop30Years += 1;
  }

  if (budget === 'tax_haven') {
    acc.taxHavenYears += 1;
  }
  if (diplo === 'ally_bloc') {
    acc.allyBlocYears += 1;
  } else if (diplo === 'expansion') {
    acc.expansionYears += 1;
  } else if (diplo === 'neutral') {
    acc.neutralYears += 1;
  }
  if (regime === 'commune') {
    acc.communeYears += 1;
  } else if (regime === 'oligarchy') {
    acc.oligarchyYears += 1;
  } else if (regime === 'monarchy') {
    acc.monarchyYears += 1;
  }
  if (snap.isVassalized) {
    acc.vassalizedYears += 1;
  }
}

/**
 * Convert a 0..100 score to letter grade using SIM_BALANCE.scoring thresholds (86/70/52/34).
 *
 * @param {number} score
 * @returns {'S'|'A'|'B'|'C'|'D'}
 */
export function scoreToGrade(score) {
  const s = num(score, 0);
  if (s >= SC.SCORE_S_THRESHOLD) return 'S';
  if (s >= SC.SCORE_A_THRESHOLD) return 'A';
  if (s >= SC.SCORE_B_THRESHOLD) return 'B';
  if (s >= SC.SCORE_C_THRESHOLD) return 'C';
  return 'D';
}

/**
 * Check whether the player qualifies to claim an unclaimed global exclusive singularity
 * ('agi' or 'superhuman'). Tech-level and lane-count channels strictly require
 * cardMods.axisPickCounts.science >= 4; legendary breakthrough flags ('agi_ready' /
 * 'superhuman_ready') bypass the pick guard at tech >= TECH_REQ - 8.
 *
 * Pure read-only check mirroring sim/engine.py:1279-1304.
 *
 * @param {object} st
 * @param {object} geoState
 * @param {object} cardMods
 * @returns {'agi'|'superhuman'|null}
 */
export function checkPlayerSingularityUnlock(st, geoState, cardMods) {
  if (!st || st.dead) return null;
  const year = num(st.year, TL.START_YEAR);
  if (year < SG.PLAYER_SINGULARITY_START_YEAR) return null;

  const tech = num(st.tech, 0);
  const sciPicks = intNum(cardMods?.axisPickCounts?.science, 0);
  const laneCounts = cardMods?.laneCounts || {};
  const techReq = SG.PLAYER_SINGULARITY_TECH_REQ;
  const primaryLvl = SG.PLAYER_SINGULARITY_PRIMARY_LVL;
  const secondaryLvl = SG.PLAYER_SINGULARITY_SECONDARY_LVL;
  const laneReq = SG.PLAYER_SINGULARITY_LANE_REQ;

  if (getSingularityHolder(geoState, 'agi') === null) {
    const agiTechOk =
      sciPicks >= PLAYER_SINGULARITY_SCI_PICK_REQ
      && getTechLevel(st, 'ai') >= primaryLvl
      && getTechLevel(st, 'fusion') >= secondaryLvl
      && tech >= techReq;
    const agiFlagOk = hasCollectionItem(st.flags, 'agi_ready') && tech >= techReq - 8.0;
    const agiLaneOk =
      sciPicks >= PLAYER_SINGULARITY_SCI_PICK_REQ
      && intNum(laneCounts.compute, 0) >= laneReq
      && tech >= techReq + 6.0;
    if (agiTechOk || agiFlagOk || agiLaneOk) {
      return 'agi';
    }
  }

  if (getSingularityHolder(geoState, 'superhuman') === null) {
    const shTechOk =
      sciPicks >= PLAYER_SINGULARITY_SCI_PICK_REQ
      && getTechLevel(st, 'biotech') >= primaryLvl
      && getTechLevel(st, 'robotics') >= secondaryLvl
      && tech >= techReq;
    const shFlagOk = hasCollectionItem(st.flags, 'superhuman_ready') && tech >= techReq - 8.0;
    const shLaneOk =
      sciPicks >= PLAYER_SINGULARITY_SCI_PICK_REQ
      && intNum(laneCounts.biotech, 0) >= laneReq
      && tech >= techReq + 4.0;
    if (shTechOk || shFlagOk || shLaneOk) {
      return 'superhuman';
    }
  }

  return null;
}

/**
 * Evaluate the 5 individual Civilization-style victory axes, collective bloc victory,
 * uncapped rawOverall, synergy bonus, letter grade, and compatible 29-ending legacy ID.
 * Returns a deeply frozen VictoryReport (NO 'shadow' axis; NEVER returns 'annexed').
 *
 * @param {object} st
 * @param {object} acc
 * @param {object} cardMods
 * @param {object} geoState
 */
export function evaluateVictory(st = {}, acc = null, cardMods = null, geoState = null) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeAcc = cloneVictoryAccumulator(acc);
  const safeMods = cardMods && typeof cardMods === 'object' ? cardMods : {};
  const geo = resolveGeoContext(safeSt, geoState);

  const dead = Boolean(safeSt.dead);
  const deathReason = safeSt.deathReason ?? null;
  const endYear = intNum(safeSt.endYear, intNum(safeSt.year, TL.END_YEAR));

  const initPop = Math.max(1, num(safeSt.initPop, num(safeSt.pop, 1)));
  const pop = Math.max(1, num(safeSt.pop, initPop));
  const initGdp = num(safeSt.initGdp, num(safeSt.gdp, 1));
  const gdp = num(safeSt.gdp, initGdp);
  const initGdpPpp = num(safeSt.initGdpPpp, initGdp / initPop);
  const gdpPpp = Number.isFinite(safeSt.gdpPpp) && safeSt.gdpPpp > 0
    ? safeSt.gdpPpp
    : gdp / pop;

  const tech = num(safeSt.tech, 0);
  const economy = num(safeSt.economy, 0);
  const happiness = num(safeSt.happiness, 0);
  const liberty = num(safeSt.liberty, 0);
  const stability = num(safeSt.stability, 0);
  const military = num(safeSt.military, 0);
  const army = num(safeSt.army, military);
  const navy = num(safeSt.navy, military);
  const prestige = num(safeSt.prestige, 0);
  const ecology = num(safeSt.ecology, 0);
  const le = num(safeSt.le, 0);
  const treasury = num(safeSt.treasury, 0);
  const debt = Number.isFinite(safeSt.cumulativeDebt) ? safeSt.cumulativeDebt : num(safeSt.debt, 0);
  const bankruptCount = Math.max(0, intNum(safeSt.bankruptCount, 0));
  const bondsIssued = Math.max(0, intNum(safeSt.bondsIssued, 0));
  const hasNukes = Boolean(safeSt.hasNukes);
  const swissFund = num(safeSt.swissFund, 0);
  const ledgerCount = Array.isArray(safeSt.secretLedger)
    ? safeSt.secretLedger.length
    : Math.max(0, intNum(safeSt.ledgerCount, 0));
  const seaLevelRisk = Boolean(safeSt.seaLevelRisk);
  const currentDiplo = safeSt.policies?.diploStance ?? safeSt.currentDiplo ?? 'neutral';

  const techLevels = safeSt.techLevels && typeof safeSt.techLevels === 'object' ? safeSt.techLevels : {};
  let techSum = 0;
  for (const val of Object.values(techLevels)) {
    techSum += intNum(val, 0);
  }
  const wondersCount = countCollection(safeSt.wonders);
  const hasStarArkWonder = hasCollectionItem(safeSt.wonders, 'star_ark');

  const axisPicks = safeMods.axisPickCounts && typeof safeMods.axisPickCounts === 'object'
    ? safeMods.axisPickCounts
    : {};
  const laneCounts = safeMods.laneCounts && typeof safeMods.laneCounts === 'object'
    ? safeMods.laneCounts
    : {};
  const synAx = (safeMods.synAxisBonus && typeof safeMods.synAxisBonus === 'object')
    ? safeMods.synAxisBonus
    : ((safeMods.synergyAxisBonus && typeof safeMods.synergyAxisBonus === 'object') ? safeMods.synergyAxisBonus : {});
  const sinkAx = safeSt.sinkBonusByAxis && typeof safeSt.sinkBonusByAxis === 'object'
    ? safeSt.sinkBonusByAxis
    : {};

  const sciPicks = Math.max(0, intNum(axisPicks.science, 0));
  const domPicks = Math.max(0, intNum(axisPicks.domination, 0));
  const ecoPicks = Math.max(0, intNum(axisPicks.economic, 0));
  const dipPicks = Math.max(0, intNum(axisPicks.diplomatic, 0));
  const utoPicks = Math.max(0, intNum(axisPicks.utopia, 0));
  const blocLanePicks = Number.isFinite(safeMods.blocLanePicks)
    ? Math.max(0, Math.trunc(safeMods.blocLanePicks))
    : Math.max(0, intNum(laneCounts.bloc, 0)) + Math.max(0, intNum(laneCounts.diplo_ops, 0));
  const totalStacks = Math.max(0, num(safeMods.totalStacks, num(safeMods.synergyStacks, 0)));

  const yrs = Math.max(1, safeAcc.years);
  const deadAxisPen = dead ? 9.0 : 0.0;

  // 1. SCIENCE VICTORY
  const avgTechExcess = safeAcc.techExcessSum / yrs;
  const sciBase =
    clamp((tech - 40.0) / 160.0, 0.0, 1.0) * 28.0
    + clamp(avgTechExcess / 34.0, 0.0, 1.0) * 24.0
    + Math.min(26.0, techSum * 3.4)
    + Math.min(10.0, wondersCount * 4.5)
    + (geo.holdsAgi ? 16.0 : 0.0)
    + (geo.holdsSuperhuman ? 16.0 : 0.0)
    + (geo.holdsStarArk ? 15.0 : (hasStarArkWonder ? 6.0 : 0.0))
    + Math.min(24.0, sciPicks * SC.AXIS_PICK_POINTS.science)
    + num(synAx.science, 0.0)
    + num(sinkAx.science, 0.0);
  const sciScore = sciBase
    * (1.0 + Math.min(SC.AFFINITY_MAX_BONUS, sciPicks * SC.AFFINITY_PER_PICK))
    * SC.AXIS_SCALE.science;

  // 2. DOMINATION VICTORY
  const avgProj = safeAcc.milProjSum / yrs;
  const projNow = Math.max(army, navy) * 0.65 + Math.min(army, navy) * 0.35;
  const vassalOps = safeAcc.coupsSucceeded + safeAcc.puppetsWonWar;
  const powerBonus = clamp((75.0 - geo.powerRank) / 74.0, 0.0, 1.0) * 10.0;
  const domBase =
    clamp((avgProj - 25.0) / 65.0, 0.0, 1.0) * 20.0
    + clamp((projNow - 30.0) / 65.0, 0.0, 1.0) * 10.0
    + Math.min(26.0, Math.log1p(Math.max(0.0, safeAcc.vassalYears)) * 5.2)
    + Math.min(18.0, safeAcc.peakVassals * 2.6 + geo.currentVassals * 1.4)
    + Math.min(16.0, Math.sqrt(Math.max(0.0, safeAcc.peakSphereGdpShare)) * 28.0)
    + Math.min(18.0, vassalOps * 3.0)
    + (hasNukes ? 8.0 : 0.0)
    + Math.min(24.0, domPicks * SC.AXIS_PICK_POINTS.domination)
    + num(synAx.domination, 0.0)
    + num(sinkAx.domination, 0.0)
    + powerBonus
    - (safeAcc.vassalizedYears >= 15 ? 10.0 : 0.0);
  const domScore = domBase
    * (1.0 + Math.min(SC.AFFINITY_MAX_BONUS, domPicks * SC.AFFINITY_PER_PICK))
    * SC.AXIS_SCALE.domination;

  // 3. ECONOMIC VICTORY (with Review Focus #5 anti-cheese bond leverage gate)
  const gdpRatio = Math.max(0.25, gdp / Math.max(1.0, initGdp));
  const pppRatio = Math.max(0.25, gdpPpp / Math.max(1.0, initGdpPpp));
  const avgEcon = safeAcc.econSum / yrs;
  const leverageMode = hasCollectionItem(safeSt.flags, 'debt_leverage');
  const bankruptPen = bankruptCount * (leverageMode ? 1.0 : 4.5);
  const debtPen = leverageMode ? 0.0 : clamp((debt - 65.0) * 0.08, 0.0, 9.0);
  const prospBonus = clamp((75.0 - geo.prosperityRank) / 74.0, 0.0, 1.0) * 10.0;

  let leverageBonus = 0.0;
  if (leverageMode && (debt >= 25.0 || bankruptCount >= 1)) {
    leverageBonus = 72.0;
  } else if (ecoPicks >= 4 && (bondsIssued >= 2 || bankruptCount >= 1) && debt >= 55.0) {
    leverageBonus = 61.0;
  }

  const ecoBase =
    clamp(Math.log2(gdpRatio) * 2.9, 0.0, 18.0)
    + clamp(Math.log2(pppRatio) * 2.3, 0.0, 14.0)
    + clamp((avgEcon - 40.0) / 58.0, 0.0, 1.0) * 18.0
    + Math.min(14.0, safeAcc.fiscalSpentSum / 85.0)
    + Math.min(10.0, Math.log1p(Math.max(0.0, treasury)) * 1.8)
    + prospBonus
    + leverageBonus
    + Math.min(24.0, ecoPicks * SC.AXIS_PICK_POINTS.economic)
    + num(synAx.economic, 0.0)
    + num(sinkAx.economic, 0.0)
    - bankruptPen
    - debtPen;
  const ecoScore = ecoBase
    * (1.0 + Math.min(SC.AFFINITY_MAX_BONUS, ecoPicks * SC.AFFINITY_PER_PICK))
    * SC.AXIS_SCALE.economic;

  // 4. DIPLOMATIC VICTORY
  const avgPrestige = safeAcc.prestigeSum / yrs;
  const avgBlocShare = safeAcc.blocGdpShareSum / yrs;
  const peaceRatio = safeAcc.peaceYears / yrs;
  const aggressionPen = Math.min(
    22.0,
    safeAcc.puppetsWonWar * 4.5 + safeAcc.coupsSucceeded * 1.8 + Math.max(0, geo.warsFought - 2) * 2.5,
  );
  const dipBase =
    clamp((avgPrestige - 35.0) / 62.0, 0.0, 1.0) * 20.0
    + clamp((prestige - 30.0) / 70.0, 0.0, 1.0) * 8.0
    + Math.min(16.0, safeAcc.blocLeaderYears * 0.25 + (geo.isBlocLeader ? 5.0 : 0.0))
    + Math.min(12.0, avgBlocShare * 34.0)
    + Math.min(8.0, geo.blocMemberCount * 0.24)
    + clamp((geo.blocCohesion - 25.0) / 70.0, 0.0, 1.0) * 7.0
    + peaceRatio * 8.0
    + Math.min(16.0, safeAcc.mediations * 2.8)
    + Math.min(24.0, dipPicks * SC.AXIS_PICK_POINTS.diplomatic)
    + num(synAx.diplomatic, 0.0)
    + num(sinkAx.diplomatic, 0.0)
    - aggressionPen
    - Math.min(12.0, geo.nuclearWinter * 0.25);
  const dipScore = dipBase
    * (1.0 + Math.min(SC.AFFINITY_MAX_BONUS, dipPicks * SC.AFFINITY_PER_PICK))
    * SC.AXIS_SCALE.diplomatic;

  // 5. UTOPIA VICTORY
  const avgHappy = safeAcc.happinessSum / yrs;
  const avgLe = safeAcc.leSum / yrs;
  const avgEcol = safeAcc.ecologySum / yrs;
  const avgLib = safeAcc.libertySum / yrs;
  const utoBase =
    clamp((avgHappy - 38.0) / 58.0, 0.0, 1.0) * 20.0
    + clamp((avgLe - 58.0) / 46.0, 0.0, 1.0) * 16.0
    + clamp((avgEcol - 38.0) / 58.0, 0.0, 1.0) * 18.0
    + clamp((avgLib - 28.0) / 68.0, 0.0, 1.0) * 11.0
    + Math.min(12.0, safeAcc.ecoHighYears * 0.22)
    + Math.min(9.0, safeAcc.prospTop30Years * 0.14)
    + (hasCollectionItem(safeSt.flags, 'ubi') ? 7.0 : 0.0)
    + Math.min(24.0, utoPicks * SC.AXIS_PICK_POINTS.utopia)
    + num(synAx.utopia, 0.0)
    + num(sinkAx.utopia, 0.0)
    - Math.min(16.0, geo.nuclearWinter * 0.30);
  const utoScore = utoBase
    * (1.0 + Math.min(SC.AFFINITY_MAX_BONUS, utoPicks * SC.AFFINITY_PER_PICK))
    * SC.AXIS_SCALE.utopia;

  // Strictly 5 axes from VICTORY_AXES (NO 'shadow' axis)
  const axisScores = Object.freeze({
    science: round2(Math.max(0.0, sciScore - deadAxisPen)),
    domination: round2(Math.max(0.0, domScore - deadAxisPen)),
    economic: round2(Math.max(0.0, ecoScore - deadAxisPen)),
    diplomatic: round2(Math.max(0.0, dipScore - deadAxisPen)),
    utopia: round2(Math.max(0.0, utoScore - deadAxisPen)),
  });

  const axisCapped = Object.freeze({
    science: Math.round(clamp(axisScores.science, 0.0, 100.0)),
    domination: Math.round(clamp(axisScores.domination, 0.0, 100.0)),
    economic: Math.round(clamp(axisScores.economic, 0.0, 100.0)),
    diplomatic: Math.round(clamp(axisScores.diplomatic, 0.0, 100.0)),
    utopia: Math.round(clamp(axisScores.utopia, 0.0, 100.0)),
  });

  const ranked = [...VICTORY_AXES].sort((a, b) => {
    const diff = axisScores[b] - axisScores[a];
    if (diff !== 0) return diff;
    return a < b ? -1 : (a > b ? 1 : 0);
  });
  const leadingAxis = ranked[0];
  const top1 = axisScores[ranked[0]];
  const top2 = axisScores[ranked[1]];
  const top3 = axisScores[ranked[2]];

  // Collective Country-Bloc Victory
  const isRank1Bloc = !dead && geo.playerBlocRank === 1 && geo.blocMemberCount >= 4;
  let blocVictory = false;
  let blocVictoryRole = 'none';
  if (isRank1Bloc && geo.isBlocLeader && geo.blocCohesion >= 48.0) {
    blocVictory = true;
    blocVictoryRole = 'hegemon_leader';
  } else if (
    isRank1Bloc
    && !geo.playerIsVassal
    && geo.blocCohesion >= 52.0
    && (geo.powerRank <= 35 || geo.prosperityRank <= 30 || prestige >= 70.0 || dipPicks >= 2)
  ) {
    blocVictory = true;
    blocVictoryRole = 'coalition_victor';
  }

  const blocRankPts = geo.playerBlocRank === 1
    ? 48.0
    : (geo.playerBlocRank === 2
      ? 30.0
      : (geo.playerBlocRank === 3 ? 18.0 : (geo.playerBlocRank > 0 ? 7.0 : 0.0)));
  const blocRaw = (
    blocRankPts
    + (geo.isBlocLeader ? 24.0 : (geo.playerBlocRank > 0 && !geo.playerIsVassal ? 11.0 : 0.0))
    + Math.min(20.0, geo.playerBlocGdpShare * 62.0)
    + Math.min(16.0, safeAcc.blocLeaderYears * 0.26)
    + clamp(geo.blocCohesion / 100.0, 0.0, 1.0) * 14.0
    + Math.min(10.0, geo.blocMemberCount * 0.26)
    + Math.min(18.0, blocLanePicks * SC.BLOC_PICK_BONUS)
    + num(synAx.bloc, 0.0)
    + num(sinkAx.bloc, 0.0)
  ) * (SC.AXIS_SCALE.bloc ?? 1.0) - (dead ? 18.0 : 0.0);
  const blocScore = round2(Math.max(0.0, blocRaw));
  const blocCapped = Math.round(clamp(blocScore, 0.0, 100.0));

  const marginOverride = blocVictoryRole === 'hegemon_leader'
    ? SC.BLOC_LEADER_OVERRIDE_MARGIN
    : SC.BLOC_MEMBER_OVERRIDE_MARGIN;
  let primaryVictory;
  if (dead) {
    primaryVictory = 'collapse';
  } else if (blocVictory && blocScore >= top1 - marginOverride) {
    primaryVictory = 'bloc';
  } else if (top1 >= SC.VICTORY_SPECIALIZED_MIN && (top1 - top2) >= SC.VICTORY_LEAD_MARGIN) {
    primaryVictory = leadingAxis;
  } else if (blocVictory) {
    primaryVictory = 'bloc';
  } else if (top1 >= SC.VICTORY_SPECIALIZED_MIN + 10.0) {
    primaryVictory = leadingAxis;
  } else {
    primaryVictory = 'score';
  }

  const topMargin = (blocVictory && primaryVictory === 'bloc')
    ? round2(Math.abs(blocScore - top1))
    : round2(Math.max(0.0, top1 - Math.max(top2, blocVictory ? blocScore : 0.0)));

  // Blended uncapped rawOverall & letter grade
  const survivalBonus = dead
    ? 0.0
    : clamp(
      SC.SURVIVAL_BASE
        + stability * SC.SURVIVAL_STAB_WEIGHT
        + (safeAcc.vassalizedYears === 0 ? SC.SURVIVAL_NO_VASSAL_BONUS : 0.0),
      0.0,
      100.0,
    );
  const blocEffMult = blocVictoryRole === 'hegemon_leader'
    ? SC.BLOC_LEADER_EFF_MULT
    : SC.BLOC_MEMBER_EFF_MULT;
  const effTop1 = Math.max(top1, blocVictory ? blocScore * blocEffMult : 0.0);
  const specBonus = Math.max(0.0, effTop1 - top2) * SC.SPECIALIZATION_BONUS_MULT;
  const synBonusRaw = Math.min(
    30.0,
    Math.max(0, totalStacks - SC.SYNERGY_STACK_BASELINE) * SC.SYNERGY_SET_BONUS_PTS,
  );
  const synBonus = round2(synBonusRaw);
  const wBonus = Math.min(6.0, wondersCount * SC.WONDER_OVERALL_BONUS);
  const singCnt = (geo.holdsAgi ? 1 : 0) + (geo.holdsSuperhuman ? 1 : 0) + (geo.holdsStarArk ? 1 : 0);
  const sBonus = Math.min(5.0, singCnt * SC.SINGULARITY_OVERALL_BONUS);
  const blocRoleBonus = blocVictoryRole === 'hegemon_leader'
    ? SC.BLOC_LEADER_OVERALL_BONUS
    : (blocVictoryRole === 'coalition_victor' ? SC.BLOC_MEMBER_OVERALL_BONUS : 0.0);

  const [w0, w1, w2] = SC.OVERALL_WEIGHTS;
  const remWeight = Math.max(0.0, 1.0 - (w0 + w1 + w2));
  const blended = (
    w0 * effTop1
    + w1 * top2
    + w2 * top3
    + remWeight * survivalBonus
    + specBonus
    + synBonusRaw
    + wBonus
    + sBonus
    + blocRoleBonus
  ) * SC.OVERALL_RAW_SCALE + SC.OVERALL_RAW_OFFSET - (dead ? SC.DEATH_OVERALL_PENALTY : 0.0);

  const rawOverall = round2(Math.max(0.0, blended));
  const overallScore = Math.round(clamp(rawOverall, 0.0, 100.0));
  let grade = scoreToGrade(overallScore);
  if (dead) {
    const cap = endYear <= 2025 ? 'D' : 'C';
    if (GRADE_ORDER.indexOf(grade) > GRADE_ORDER.indexOf(cap)) {
      grade = cap;
    }
  }

  // Legacy 29-ending compatibility (exact IDs in js/data/endings.js; NEVER returns 'annexed')
  const matches = [];
  if (dead) {
    if (deathReason === 'nuked') {
      matches.push('nuked');
    } else if (deathReason === 'submerged') {
      matches.push('submerged');
    } else {
      matches.push('dissolved');
    }
  } else {
    if (geo.holdsStarArk) {
      matches.push('star_pioneer');
    }
    if (geo.holdsSuperhuman && geo.powerRank <= 35) {
      matches.push('superhuman_island');
    }
    if (geo.holdsAgi) {
      matches.push('agi_hegemon');
    }
    if (
      seaLevelRisk
      && (
        hasCollectionItem(safeSt.flags, 'cloud_nation')
        || hasCollectionItem(safeSt.flags, 'digital_ark')
        || hasCollectionItem(safeSt.wonders, 'deep_sea_dome')
      )
    ) {
      matches.push('cloud_republic');
    }
    if (geo.powerRank === 1 && stability >= 45) {
      matches.push('century_superpower');
    }
    if (
      hasNukes
      && military >= 78
      && (liberty < 45 || currentDiplo === 'wolf_diplomacy' || currentDiplo === 'expansion')
    ) {
      matches.push('nuclear_deterrence_empire');
    }
    if (
      safeAcc.coupsSucceeded >= 4
      && safeAcc.coupsSucceeded >= safeAcc.puppetsWonWar
      && (swissFund >= 35.0 || ledgerCount >= 4)
    ) {
      matches.push('shadow_kleptocracy');
    }
    if (liberty < 25 && stability >= 35 && tech >= 62) {
      matches.push('cyber_dystopia_censor');
    }
    if (
      safeAcc.peakVassals >= 4
      || geo.currentVassals >= 3
      || (safeAcc.puppetsWonWar >= 2 && geo.powerRank <= 25)
    ) {
      matches.push('iron_conqueror');
    }
    if (geo.isBottom50Pop && geo.prosperityRank <= 15) {
      matches.push('mini_juggernaut');
    }
    if (
      geo.isSmall
      && geo.prosperityRank <= 40
      && happiness >= 60
      && (leadingAxis === 'utopia' || leadingAxis === 'economic' || leadingAxis === 'diplomatic')
    ) {
      matches.push('small_rich_paradise');
    }
    if (bankruptCount >= 2 || (bankruptCount >= 1 && debt > 90.0)) {
      matches.push('iou_perpetual');
    }
    if (safeAcc.monarchyYears >= 25 && (safeAcc.taxHavenYears >= 15 || swissFund >= 50.0)) {
      matches.push('tax_haven_monarch');
    }
    if (safeAcc.oligarchyYears >= 25 && economy >= 55 && happiness < 68) {
      matches.push('oligarch_shareholder_state');
    }
    if (
      (safeAcc.taxHavenYears >= 20 || hasCollectionItem(safeSt.flags, 'money_printer'))
      && economy >= 50
      && (treasury >= 35.0 || ecoPicks >= 3)
    ) {
      matches.push('financial_magician');
    }
    if (swissFund >= 85.0 || ledgerCount >= 6) {
      matches.push('shadow_kleptocracy');
    }
    if (
      (hasCollectionItem(safeSt.wonders, 'artificial_sun') || getTechLevel(safeSt, 'fusion') >= 3)
      && ecology >= 55
      && economy >= 58
    ) {
      matches.push('fusion_utopia');
    }
    if (
      (
        hasCollectionItem(safeSt.wonders, 'space_elevator')
        || hasCollectionItem(safeSt.wonders, 'warp_array')
        || getTechLevel(safeSt, 'space') >= 3
      )
      && prestige >= 62
    ) {
      matches.push('orbital_ascension');
    }
    if (
      (hasCollectionItem(safeSt.wonders, 'immortality') || getTechLevel(safeSt, 'biotech') >= 3)
      && le >= 86
    ) {
      matches.push('immortal_aristocracy');
    }
    if (
      (hasCollectionItem(safeSt.wonders, 'ai_overlord') || getTechLevel(safeSt, 'ai') >= 3)
      && happiness >= 64
    ) {
      matches.push('cyber_deity');
    }
    if (
      safeAcc.communeYears >= 25
      && happiness >= 58
      && !hasCollectionItem(safeSt.wonders, 'eden_biosphere')
    ) {
      matches.push('commune_dreamer');
    }
    if (
      (hasCollectionItem(safeSt.wonders, 'eden_biosphere') || ecology >= 78)
      && happiness >= 60
      && economy >= 45
      && (safeAcc.ecoHighYears >= 15 || utoPicks >= 3)
    ) {
      matches.push('green_ark_guardian');
    }
    if (
      geo.isBlocLeader
      && safeAcc.blocLeaderYears >= 18
      && prestige >= 72
      && safeAcc.puppetsWonWar === 0
    ) {
      matches.push('diplomatic_grand_mediator');
    } else if (
      prestige >= 78
      && geo.warsFought === 0
      && stability >= 60
      && (safeAcc.allyBlocYears >= 12 || dipPicks >= 3)
    ) {
      matches.push('diplomatic_grand_mediator');
    }
    if (geo.warsFought === 0 && safeAcc.neutralYears >= 30 && bankruptCount === 0) {
      matches.push('chill_island_watcher');
    }
    if (
      hasCollectionItem(safeSt.flags, 'underground_revolt_active')
      || bankruptCount >= 1
      || stability < 38
      || happiness < 38
    ) {
      matches.push('turbulent_survivor');
    }
    matches.push('ordinary_century');
  }

  let legacyEndingId = matches[0];
  if (!dead && Object.hasOwn(AXIS_PREFERRED_ENDINGS, primaryVictory)) {
    const pref = AXIS_PREFERRED_ENDINGS[primaryVictory];
    for (let i = 0; i < matches.length; i += 1) {
      if (pref.has(matches[i])) {
        legacyEndingId = matches[i];
        break;
      }
    }
  }

  const subBadges = [];
  for (let i = 0; i < matches.length; i += 1) {
    const m = matches[i];
    if (m !== legacyEndingId && m !== 'ordinary_century' && !subBadges.includes(m)) {
      subBadges.push(m);
      if (subBadges.length >= 2) break;
    }
  }

  return Object.freeze({
    axisScores,
    axisCapped,
    blocScore,
    blocCapped,
    primaryVictory,
    leadingAxis,
    blocVictory,
    blocVictoryRole,
    playerBlocRank: geo.playerBlocRank,
    playerBlocId: geo.playerBlocId,
    rawOverall,
    overallScore,
    grade,
    synBonus,
    legacyEndingId,
    blocRankings: geo.blocRankings,
    topMargin,
    subBadges: Object.freeze(subBadges),
  });
}

/**
 * Determine whether a state qualifies as a small nation (2000 pop < 15M).
 * @param {object} st
 * @returns {boolean}
 */
export function isSmallNation(st) {
  if (Number.isFinite(st?.initPop) && st.initPop > 0) {
    return st.initPop < SMALL_NATION_POP_THRESHOLD;
  }
  const ref = st?.iso3 ? COUNTRIES_BY_ISO3[st.iso3] : null;
  if (ref) return ref.init2000.pop < SMALL_NATION_POP_THRESHOLD;
  if (Number.isFinite(st?.pop) && st.pop > 0) {
    return st.pop < SMALL_NATION_POP_THRESHOLD;
  }
  return false;
}

/**
 * Determine whether a state belongs to the 50 least-populous UN nations in 2000.
 * @param {object} st
 * @param {object} [world]
 * @returns {boolean}
 */
export function isBottom50Pop(st, world) {
  if (typeof world?.isBottom50Pop === 'function') {
    return Boolean(world.isBottom50Pop(st?.iso3));
  }
  return BOTTOM_50_POP_ISO3.has(st?.iso3);
}

/**
 * Evaluate multi-axis victory via `evaluateVictory()` and map its `legacyEndingId`
 * onto the canonical 29-entry `ENDINGS` catalog (`annexed` is never emitted at runtime).
 * Attaches the full frozen `victoryReport` to the returned ending object.
 *
 * @param {object} [st]
 * @param {object|null} [geoArg]
 * @param {{ cardMods?: object|null, acc?: object|null }} [opts]
 * @returns {{ id: string, tier: string, priority: number, titleKey: string, summaryKey: string, keywords: string[], keywordKeys: string[], subBadges: Array<{ id: string, titleKey: string, tier: string }>, victoryReport: object }}
 */
export function evaluateEnding(st = {}, geoArg = null, opts = {}) {
  if (!st || typeof st !== 'object') {
    const fallback = ENDINGS_BY_ID.ordinary_century;
    const emptyReport = evaluateVictory(
      { stability: 55, happiness: 55, warsFought: 1 },
      {},
      deriveCardMods([]),
      { bottom50PopIso3: BOTTOM_50_POP_ISO3 },
    );
    return {
      id: fallback.id,
      tier: fallback.tier,
      priority: fallback.priority,
      titleKey: fallback.titleKey,
      summaryKey: fallback.summaryKey,
      keywords: [...fallback.keywords],
      keywordKeys: [...fallback.keywordKeys],
      subBadges: [],
      victoryReport: emptyReport,
    };
  }
  const safeSt = st;
  const resolvedGeo = geoArg && typeof geoArg === 'object'
    ? (geoArg.bottom50PopIso3 instanceof Set ? geoArg : { ...geoArg, bottom50PopIso3: BOTTOM_50_POP_ISO3 })
    : { bottom50PopIso3: BOTTOM_50_POP_ISO3 };

  // Hydrate missing initPop from COUNTRIES_BY_ISO3 for lightweight test fixtures
  const refCountry = safeSt.iso3 ? COUNTRIES_BY_ISO3[safeSt.iso3] : null;
  const stForEval = refCountry && !Number.isFinite(safeSt.initPop)
    ? { ...safeSt, initPop: refCountry.init2000.pop }
    : safeSt;

  const acc = opts?.acc ?? safeSt.victoryAcc ?? {
    allyBlocYears: Number(safeSt.allyBlocYears ?? 0),
    taxHavenYears: Number(safeSt.taxHavenStreak ?? 0),
  };
  const cardMods = opts?.cardMods ?? deriveCardMods(safeSt.ownedCards || []);

  const victoryReport = evaluateVictory(stForEval, acc, cardMods, resolvedGeo);
  const resolvedId = victoryReport.legacyEndingId === 'annexed'
    ? 'dissolved'
    : victoryReport.legacyEndingId;
  const primary = ENDINGS_BY_ID[resolvedId] || ENDINGS_BY_ID.ordinary_century;

  const subBadges = [];
  for (const bid of victoryReport.subBadges || []) {
    if (!bid || bid === 'annexed' || bid === primary.id || bid === 'ordinary_century') continue;
    const def = ENDINGS_BY_ID[bid];
    if (!def || def.tier === 'collapse') continue;
    subBadges.push({
      id: def.id,
      titleKey: def.titleKey,
      tier: def.tier,
    });
    if (subBadges.length >= 2) break;
  }

  return {
    id: primary.id,
    tier: primary.tier,
    priority: primary.priority,
    titleKey: primary.titleKey,
    summaryKey: primary.summaryKey,
    keywords: [...primary.keywords],
    keywordKeys: [...primary.keywordKeys],
    subBadges,
    victoryReport,
  };
}
