/**
 * Pure zero-DOM synchronous ESM geopolitical simulation engine (sim-v3.9 parity).
 *
 * Mirrors:
 * - sim/data_loader.py (193-nation static geo graph, symmetric land adjacency, coastal mask)
 * - sim/geopolitics.py (5 historical baseline blocs, custom bloc founding, zero-annexation
 *   DAG vassalage, blue-water/regional navy & strict contiguous army projection, covert coups,
 *   military puppet strikes, leadership usurpation, rankings, structured world news)
 * - sim/engine.py:635-985 (10 player strategic & fiscal actions with human vs AI risk gating)
 *
 * All news/log payloads emit structured i18n keys (`{ key, vars, kind, year }`) with ZERO
 * hardcoded localized prose.
 */

import { COUNTRIES_193 } from '../data/countries_193.js';
import { clamp, round2 } from '../data/contracts.js';
import { SIM_BALANCE, SIM_BLOCS, SIM_BLOCS_BY_ID, GEO_LINKS } from '../data/sim_design.js';
import { SINK_WONDERS } from '../data/cards_112.js';
import { makeRng } from '../rng.js';

const TL = SIM_BALANCE.timeline;
const GP = SIM_BALANCE.geopolitics;
const VS = SIM_BALANCE.vassal;
const FI = SIM_BALANCE.fiscal;
const UP = SIM_BALANCE.upkeep;
const DR = SIM_BALANCE.draft;
const SG = SIM_BALANCE.singularity;

const OLD_WORLD_SET = new Set(GEO_LINKS.oldWorldContinents);
const VAST_LAND_SET = new Set(GEO_LINKS.vastLandNations);
const MAJOR_ISLAND_NAVY_SET = new Set(['GBR', 'JPN', 'AUS', 'SGP']);
const GROWTH_BONUS_ISO3_SET = new Set([
  'CHN', 'IND', 'VNM', 'POL', 'SGP', 'KOR', 'IDN', 'BRA', 'TUR', 'FRA',
]);
const PILLAR_KEYS = Object.freeze(['tech', 'secret', 'domestic', 'diplomacy']);
const CUSTOM_BLOC_NAME_COUNT = 12;

/** Port-borrowing stat cap for landlocked nations with a coastal vassal (sim/engine.py:1144). */
export const PORT_BORROW_NAVY_CAP = 50;
/** Effective navy cap used inside naval reachability check (sim/geopolitics.py:500). */
const PORT_BORROW_EFF_NAVY = 46;

export const SINK_AXES = Object.freeze([
  'science',
  'domination',
  'economic',
  'diplomatic',
  'bloc',
  'utopia',
]);
const SINK_AXIS_SET = new Set(SINK_AXES);

export const STRATEGIC_ACTION_IDS = Object.freeze([
  'break_free',
  'join_bloc',
  'switch_bloc',
  'bloc_summit',
  'found_bloc',
  'mediate',
  'military_strike',
  'coup_vassal',
  'issue_bond',
  'sovereign_sink',
]);

let cachedWorldGeo = null;
const WORLD_GEO_INTERNAL = new WeakMap();

/** Bind an internal geoState object to its owning public World without leaking a property. */
export function bindWorldGeo(world, geoState) {
  if (world && typeof world === 'object' && geoState && typeof geoState === 'object') {
    WORLD_GEO_INTERNAL.set(world, geoState);
  }
}

/** Look up the internal geoState bound to a public World (engine-internal seam). */
export function getBoundWorldGeo(world) {
  return (world && typeof world === 'object') ? (WORLD_GEO_INTERNAL.get(world) ?? null) : null;
}

function round3(v) {
  return Math.round(v * 1000) / 1000;
}

function cmpAscii(a, b) {
  return a < b ? -1 : (a > b ? 1 : 0);
}

function ensureRng(rng) {
  if (rng && typeof rng.chance === 'function' && typeof rng.float === 'function' && typeof rng.int === 'function') {
    return rng;
  }
  return makeRng(1);
}

function supercontinentOf(continent) {
  if (OLD_WORLD_SET.has(continent)) return 'old_world';
  if (continent === 'americas') return 'americas';
  return 'oceania';
}

function initPowerScore2000(m) {
  const gdp = Math.max(1, Number(m.gdp));
  const pop = Math.max(1, Number(m.pop));
  const tech = clamp(m.tech, 0, 100);
  const stab = clamp(m.stability, 0, 100);
  return Math.pow(gdp, 0.55) * Math.pow(pop, 0.18) * (1 + (tech / 100) * 0.3) * (0.7 + (stab / 100) * 0.35);
}

function initProspScore2000(m) {
  const pop = Math.max(1, Number(m.pop));
  const ppp = Number(m.gdpPpp || (Number(m.gdp) / pop));
  return (
    Math.log10(Math.max(100, ppp)) * 22
    + Number(m.tech) * 0.30
    + Number(m.happiness) * 0.35
    + Number(m.le) * 0.40
  );
}

function extractMods(mods) {
  if (!mods || typeof mods !== 'object') return {};
  return mods.mods && typeof mods.mods === 'object' ? mods.mods : mods;
}

function hasEntry(col, item) {
  if (!col) return false;
  if (col instanceof Set) return col.has(item);
  if (Array.isArray(col)) return col.includes(item);
  if (typeof col === 'object') return Boolean(col[item]);
  return false;
}

function addEntry(col, item) {
  if (col instanceof Set) {
    col.add(item);
    return col;
  }
  if (Array.isArray(col)) {
    if (!col.includes(item)) col.push(item);
    return col;
  }
  return new Set([item]);
}

function countEntries(col) {
  if (!col) return 0;
  if (col instanceof Set) return col.size;
  if (Array.isArray(col)) return col.length;
  return 0;
}

function isValidIdx(geoState, idx) {
  return Number.isInteger(idx) && idx >= 0 && Array.isArray(geoState?.nations) && idx < geoState.nations.length;
}

function emitNews(onNews, year, kind, key, vars = {}, meta = {}) {
  if (typeof onNews !== 'function') return;
  onNews({
    key,
    vars,
    kind,
    year,
    severity: meta.severity || 'minor',
    actor: meta.actor ?? null,
    target: meta.target ?? null,
    blocId: meta.blocId ?? null,
  });
}

function propagateBlocToVassalSubtree(geoState, rootIdx, blocId) {
  if (blocId === null || blocId === undefined) return;
  const visited = new Set([rootIdx]);
  const queue = [rootIdx];
  while (queue.length > 0) {
    const cur = queue.shift();
    const children = geoState.vassalsOf[cur] || [];
    for (let i = 0; i < children.length; i += 1) {
      const ci = children[i];
      if (visited.has(ci)) continue;
      visited.add(ci);
      const cn = geoState.nations[ci];
      if (cn && cn.status === 'active') {
        cn.blocId = blocId;
        queue.push(ci);
      }
    }
  }
}

function releaseSingularityIfHeld(geoState, iso3) {
  if (geoState.singularityAgi === iso3) geoState.singularityAgi = null;
  if (geoState.singularitySuperhuman === iso3) geoState.singularitySuperhuman = null;
}

function effectiveBlocId(geoState, idx) {
  let cur = idx;
  let steps = 0;
  const len = geoState.nations.length;
  while (cur >= 0 && cur < len && steps <= len) {
    const n = geoState.nations[cur];
    if (!n) return null;
    if (n.blocId !== null && n.blocId !== undefined) return n.blocId;
    cur = n.overlordIdx;
    steps += 1;
  }
  return null;
}

function rootOverlordIdx(geoState, idx) {
  let cur = idx;
  let steps = 0;
  const len = geoState.nations.length;
  while (cur >= 0 && cur < len && steps <= len) {
    const ov = geoState.nations[cur]?.overlordIdx ?? -1;
    if (ov < 0 || ov >= len) return cur;
    cur = ov;
    steps += 1;
  }
  return idx;
}

/**
 * Build (once) and return the frozen 193-nation static geographic dataset.
 * Exact port of sim/data_loader.py:170-301.
 */
export function getWorldGeo() {
  if (cachedWorldGeo) return cachedWorldGeo;

  if (COUNTRIES_193.length !== 193) {
    throw new Error(`Expected 193 UN states, got ${COUNTRIES_193.length}`);
  }

  const pOrder = [...COUNTRIES_193].sort(
    (a, b) => (initPowerScore2000(b.init2000) - initPowerScore2000(a.init2000)) || cmpAscii(a.iso3, b.iso3),
  );
  const prOrder = [...COUNTRIES_193].sort(
    (a, b) => (initProspScore2000(b.init2000) - initProspScore2000(a.init2000)) || cmpAscii(a.iso3, b.iso3),
  );
  const popOrder = [...COUNTRIES_193].sort(
    (a, b) => (Math.trunc(Number(a.init2000.pop)) - Math.trunc(Number(b.init2000.pop))) || cmpAscii(a.iso3, b.iso3),
  );

  const powerRank = Object.create(null);
  const prospRank = Object.create(null);
  for (let i = 0; i < pOrder.length; i += 1) powerRank[pOrder[i].iso3] = i + 1;
  for (let i = 0; i < prOrder.length; i += 1) prospRank[prOrder[i].iso3] = i + 1;
  const bottom50 = new Set(popOrder.slice(0, 96).map((c) => c.iso3));

  const countries = new Array(COUNTRIES_193.length);
  const byIso3 = {};
  const idxByIso3 = {};

  for (let idx = 0; idx < COUNTRIES_193.length; idx += 1) {
    const c = COUNTRIES_193[idx];
    const m = c.init2000;
    const tagArr = Array.isArray(c.resourceTag) ? [...c.resourceTag] : [];
    const tagSet = new Set(tagArr);
    const iso3 = String(c.iso3);
    const isLandlocked = tagSet.has('landlocked');
    const isIsland = tagSet.has('island');
    const pop = Math.trunc(Number(m.pop));
    const gdp = Number(m.gdp);
    const gdpPpp = Number(m.gdpPpp || (gdp / Math.max(1, pop)));
    const x = Number(c.mapXY[0]);
    const y = Number(c.mapXY[1]);
    const continent = String(c.continent);
    const frozenTags = Object.freeze(tagArr);

    const meta = Object.freeze({
      idx,
      iso3,
      iso2: String(c.iso2),
      continent,
      supercontinent: supercontinentOf(continent),
      culture: String(c.culture || 'global'),
      x,
      y,
      mapXY: Object.freeze([x, y]),
      seaLevelRisk: Boolean(c.seaLevelRisk),
      tags: frozenTags,
      resourceTag: frozenTags,
      isLandlocked,
      isIsland,
      isCoastal: !isLandlocked,
      initRegime: String(c.initRegime || 'parliament'),
      pop,
      gdp,
      gdpPpp,
      le: Number(m.le),
      economy: Number(m.economy),
      happiness: Number(m.happiness),
      liberty: Number(m.liberty),
      stability: Number(m.stability),
      tech: Number(m.tech),
      military: Number(m.military),
      prestige: Number(m.prestige),
      ecology: Number(m.ecology),
      hasNukes: Boolean(m.hasNukes),
      initPowerRank: powerRank[iso3],
      initProspRank: prospRank[iso3],
      isSmall: pop < VS.SMALL_NATION_POP_THRESHOLD,
      isBottom50Pop: bottom50.has(iso3),
    });

    countries[idx] = meta;
    byIso3[iso3] = meta;
    idxByIso3[iso3] = idx;
  }

  const n = countries.length;
  const dists = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i += 1) {
    const ci = countries[i];
    for (let j = i + 1; j < n; j += 1) {
      const cj = countries[j];
      const d = Math.hypot(ci.x - cj.x, ci.y - cj.y);
      dists[i][j] = d;
      dists[j][i] = d;
    }
  }

  // Symmetric land adjacency graph (islands & oceania excluded)
  const adj = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < n; i += 1) {
    const ci = countries[i];
    if (ci.isIsland || ci.supercontinent === 'oceania') continue;
    for (let j = i + 1; j < n; j += 1) {
      const cj = countries[j];
      if (cj.isIsland || cj.supercontinent !== ci.supercontinent) continue;
      // Prevent direct Europe <-> Africa across the Mediterranean except via explicit links
      if (
        (ci.continent === 'europe' && cj.continent === 'africa')
        || (ci.continent === 'africa' && cj.continent === 'europe')
      ) {
        continue;
      }
      const limit = (VAST_LAND_SET.has(ci.iso3) || VAST_LAND_SET.has(cj.iso3))
        ? GP.LAND_MAJOR_DIST
        : GP.LAND_NEIGHBOR_DIST;
      if (dists[i][j] <= limit) {
        adj[i].add(j);
        adj[j].add(i);
      }
    }
  }

  // Add curated real-world land borders dynamically from GEO_LINKS.extraLandLinks
  const extraLinks = GEO_LINKS.extraLandLinks;
  for (let k = 0; k < extraLinks.length; k += 1) {
    const [a, b] = extraLinks[k];
    const ia = idxByIso3[a];
    const ib = idxByIso3[b];
    if (ia !== undefined && ib !== undefined) {
      if (!countries[ia].isIsland && !countries[ib].isIsland) {
        adj[ia].add(ib);
        adj[ib].add(ia);
      }
    }
  }

  // Ensure every non-island continental country has at least 2 land neighbors
  for (let i = 0; i < n; i += 1) {
    const ci = countries[i];
    if (ci.isIsland || ci.supercontinent === 'oceania') continue;
    if (adj[i].size >= 2) continue;
    const cands = [];
    for (let j = 0; j < n; j += 1) {
      if (j === i) continue;
      if (!countries[j].isIsland && countries[j].continent === ci.continent) {
        cands.push([dists[i][j], j]);
      }
    }
    cands.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
    const take = Math.min(2, cands.length);
    for (let k = 0; k < take; k += 1) {
      const j = cands[k][1];
      adj[i].add(j);
      adj[j].add(i);
    }
  }

  const landNeighbors = Object.freeze(adj.map((s) => Object.freeze([...s].sort((a, b) => a - b))));
  const coastalIndices = Object.freeze(countries.filter((c) => c.isCoastal).map((c) => c.idx));
  const distMatrix = Object.freeze(dists.map((row) => Object.freeze(row)));

  cachedWorldGeo = Object.freeze({
    countries: Object.freeze(countries),
    byIso3: Object.freeze(byIso3),
    idxByIso3: Object.freeze(idxByIso3),
    landNeighbors,
    coastalIndices,
    distMatrix,
  });
  return cachedWorldGeo;
}

/**
 * Derive initial { navy, army, intel } from 2000 baseline stats and geography.
 * Accepts either a raw COUNTRIES_193 object or a WorldGeo CountryMeta object.
 * Exact port of sim/geopolitics.py:229-257.
 */
export function initNavyArmyIntel(country) {
  const iso3 = String(country?.iso3 || '');
  const m = country?.init2000 || country || {};
  const tagArr = country?.tags || country?.resourceTag || [];
  const isLandlocked = typeof country?.isLandlocked === 'boolean'
    ? country.isLandlocked
    : hasEntry(tagArr, 'landlocked');
  const isIsland = typeof country?.isIsland === 'boolean'
    ? country.isIsland
    : hasEntry(tagArr, 'island');
  const mil = Number(m.military ?? 20);
  const tech = Number(m.tech ?? 20);
  const prestige = Number(m.prestige ?? 30);

  let initPowerRank = Number(country?.initPowerRank);
  if (!Number.isFinite(initPowerRank) || initPowerRank <= 0) {
    const geo = getWorldGeo();
    initPowerRank = geo.byIso3[iso3]?.initPowerRank ?? 193;
  }

  let army;
  let navy;
  if (isLandlocked) {
    army = clamp(mil * 1.12, 10, 96);
    navy = 0;
  } else if (isIsland) {
    navy = clamp(mil * 1.14 + (MAJOR_ISLAND_NAVY_SET.has(iso3) ? 8 : 0), 12, 98);
    army = clamp(mil * 0.72, 8, 90);
  } else {
    army = clamp(mil * 0.96, 10, 96);
    navy = clamp(mil * 0.86, 8, 96);
  }

  if (iso3 === 'USA') {
    navy = Math.max(navy, 94);
    army = Math.max(army, 88);
  } else if (iso3 === 'GBR' || iso3 === 'FRA' || iso3 === 'JPN') {
    navy = Math.max(navy, 68);
  } else if (iso3 === 'RUS') {
    army = Math.max(army, 84);
    navy = Math.max(navy, 60);
  } else if (iso3 === 'CHN') {
    army = Math.max(army, 82);
    navy = Math.max(navy, 56);
  } else if (iso3 === 'IND') {
    army = Math.max(army, 76);
    navy = Math.max(navy, 52);
  }

  const intel = clamp(
    tech * 0.48 + prestige * 0.24 + (initPowerRank <= 10 ? 14 : 0),
    12,
    92,
  );
  return {
    navy: round2(navy),
    army: round2(army),
    intel: round2(intel),
  };
}

/**
 * Initialize a serializable 193-nation geopolitical state anchored to the 5 historical
 * baseline blocs (77 assigned + 116 non-aligned) and initial vassals.
 * Mirrors sim/geopolitics.py:260-384.
 */
export function initGeoWorld(nationsByIso3 = null, rng = null) {
  const geo = getWorldGeo();
  const safeRng = ensureRng(rng);
  const srcMap = Array.isArray(nationsByIso3)
    ? Object.fromEntries(nationsByIso3.filter(Boolean).map((n) => [n.iso3, n]))
    : (nationsByIso3 || {});

  const nations = new Array(geo.countries.length);
  for (let i = 0; i < geo.countries.length; i += 1) {
    const c = geo.countries[i];
    const src = srcMap[c.iso3] || null;
    const derived = initNavyArmyIntel(c);

    let bias = clamp(((c.economy - 50) * 0.0002) + ((c.tech - 45) * 0.00015), -0.01, 0.015);
    if (GROWTH_BONUS_ISO3_SET.has(c.iso3)) bias += 0.005;
    bias += safeRng.float(-0.007, 0.007);

    let diplo;
    if (c.initRegime === 'strongman') {
      diplo = safeRng.chance(0.45) ? 'wolf_diplomacy' : 'neutral';
    } else if (c.initPowerRank <= 20) {
      diplo = 'ally_bloc';
    } else {
      diplo = 'neutral';
    }

    const freeSlots = VS.BASE_FREE_VASSAL_SLOTS
      + (c.initPowerRank <= 5 ? 6 : (c.initPowerRank <= 15 ? 3 : 0));
    const actionCdUntil = 2002 + safeRng.int(0, 4);
    const baseGrowth = bias + safeRng.float(-0.003, 0.003);

    const pop = Number.isFinite(src?.pop) ? Math.trunc(src.pop) : c.pop;
    const gdp = Number.isFinite(src?.gdp) ? Number(src.gdp) : c.gdp;
    const gdpPpp = Number.isFinite(src?.gdpPpp) ? Number(src.gdpPpp) : (gdp / Math.max(1, pop));
    const wondersCount = Number.isFinite(src?.wondersCount)
      ? Math.trunc(src.wondersCount)
      : countEntries(src?.wonders);

    nations[i] = {
      idx: c.idx,
      iso3: c.iso3,
      isPlayer: Boolean(src?.isPlayer),
      status: typeof src?.status === 'string' ? src.status : 'active',
      pop,
      gdp,
      gdpPpp,
      le: Number.isFinite(src?.le) ? Number(src.le) : c.le,
      economy: Number.isFinite(src?.economy ?? src?.econ) ? Number(src.economy ?? src.econ) : c.economy,
      happiness: Number.isFinite(src?.happiness) ? Number(src.happiness) : c.happiness,
      liberty: Number.isFinite(src?.liberty) ? Number(src.liberty) : c.liberty,
      stability: Number.isFinite(src?.stability ?? src?.stab) ? Number(src.stability ?? src.stab) : c.stability,
      tech: Number.isFinite(src?.tech) ? Number(src.tech) : c.tech,
      military: Number.isFinite(src?.military ?? src?.mil) ? Number(src.military ?? src.mil) : c.military,
      army: Number.isFinite(src?.army) ? Number(src.army) : derived.army,
      navy: Number.isFinite(src?.navy) ? Number(src.navy) : derived.navy,
      intel: Number.isFinite(src?.intel) ? Number(src.intel) : derived.intel,
      prestige: Number.isFinite(src?.prestige) ? Number(src.prestige) : c.prestige,
      ecology: Number.isFinite(src?.ecology) ? Number(src.ecology) : c.ecology,
      hasNukes: typeof src?.hasNukes === 'boolean' ? src.hasNukes : c.hasNukes,
      regime: typeof src?.regime === 'string' ? src.regime : c.initRegime,
      diplo: typeof src?.diplo === 'string' ? src.diplo : diplo,
      blocId: null,
      overlordIdx: -1,
      vassalLoyalty: 68,
      vassalRevoltStreak: 0,
      freeVassalSlots: freeSlots,
      actionCdUntil,
      warsFought: 0,
      wondersCount,
      hasStarArk: Boolean(src?.hasStarArk),
      singularityMult: Number.isFinite(src?.singularityMult) ? Number(src.singularityMult) : 1,
      baseGrowth,
      powerScore: 0,
      prospScore: 0,
      powerRank: c.initPowerRank,
      prospRank: c.initProspRank,
      coupBonus: 0,
      strikeBonus: 0,
      antiCoup: 0,
      landHopsBonus: 0,
      vassalLoyaltyBonus: 0,
      vassalTributeMult: 1,
      blocCohesionBonus: 0,
      pendingRevoltLost: 0,
      pendingCoupLost: 0,
      pendingWarHits: 0,
    };
  }

  const blocs = {};
  const vassalsOf = Array.from({ length: nations.length }, () => []);

  for (let i = 0; i < SIM_BLOCS.length; i += 1) {
    const b = SIM_BLOCS[i];
    const lIdx = geo.idxByIso3[b.leader_iso3];
    blocs[b.id] = {
      id: b.id,
      nameKey: `bloc.${b.id}.name`,
      customNameIndex: null,
      leaderIdx: lIdx,
      founderIso3: b.leader_iso3,
      continent: geo.countries[lIdx].continent,
      foundedYear: TL.START_YEAR,
      isCustom: false,
      originalLeaderIso3: b.leader_iso3,
      cohesion: Number(b.base_cohesion),
      usurpCount: 0,
      challengerIdx: -1,
      challengerStreak: 0,
      memberCount: 0,
      vassalCount: 0,
      totalGdp: 0,
      totalPop: 0,
      totalPower: 0,
      gdpShare: 0,
      rank: 0,
      prevRank: 0,
      active: true,
      cycleMult: 1.0,
    };

    for (let k = 0; k < b.core_members.length; k += 1) {
      const mi = geo.idxByIso3[b.core_members[k]];
      nations[mi].blocId = b.id;
      if (mi !== lIdx) nations[mi].diplo = 'ally_bloc';
    }
    for (let k = 0; k < b.initial_vassals.length; k += 1) {
      const vi = geo.idxByIso3[b.initial_vassals[k]];
      nations[vi].blocId = b.id;
      nations[vi].overlordIdx = lIdx;
      nations[vi].vassalLoyalty = 66 + safeRng.float(-6, 10);
      vassalsOf[lIdx].push(vi);
    }
    nations[lIdx].freeVassalSlots = Math.max(
      nations[lIdx].freeVassalSlots,
      b.initial_vassals.length + 2,
    );
  }

  const geoState = {
    year: TL.START_YEAR,
    nations,
    blocs,
    blocOrder: [],
    vassalsOf,
    frontierPerCapita: 56000,
    nuclearWinter: 0,
    doomsdayClock: 12,
    singularityAgi: null,
    singularitySuperhuman: null,
    singularityStarArk: null,
    totalGlobalGdp: 1,
    totalGlobalPop: 1,
    warsThisYear: 0,
    coupsThisYear: 0,
    revoltsThisYear: 0,
    aiTechBreakthroughsThisYear: 0,
    totalUsurpations: 0,
    customBlocsCreated: 0,
    totalCoups: 0,
    totalStrikes: 0,
    totalRevolts: 0,
    blocRank1Changes: 0,
    prevRank1BlocId: null,
    nextCustomBlocSeq: 1,
  };

  refreshBlocRankings(geoState, TL.START_YEAR, null, { emitShiftNews: false });
  for (const bid of Object.keys(geoState.blocs)) {
    geoState.blocs[bid].prevRank = geoState.blocs[bid].rank;
  }
  geoState.prevRank1BlocId = geoState.blocOrder[0] || null;
  return geoState;
}

/**
 * Rebuild geoState.vassalsOf adjacency lists from each nation's overlordIdx.
 * Exact port of sim/geopolitics.py:411-424.
 */
export function rebuildVassalLists(geoState) {
  const n = geoState.nations.length;
  if (!Array.isArray(geoState.vassalsOf) || geoState.vassalsOf.length !== n) {
    geoState.vassalsOf = Array.from({ length: n }, () => []);
  } else {
    for (let i = 0; i < n; i += 1) geoState.vassalsOf[i].length = 0;
  }
  for (let i = 0; i < n; i += 1) {
    const nation = geoState.nations[i];
    if (nation.status !== 'active') {
      nation.overlordIdx = -1;
      continue;
    }
    const ov = nation.overlordIdx;
    if (ov >= 0) {
      if (ov === nation.idx || ov >= n || geoState.nations[ov].status !== 'active') {
        nation.overlordIdx = -1;
      } else {
        geoState.vassalsOf[ov].push(nation.idx);
      }
    }
  }
}

/**
 * Return true if attaching targetIdx under overlordIdx would create a vassal cycle (or self-loop).
 * Exact port of sim/geopolitics.py:426-435.
 */
export function wouldCreateCycle(geoState, overlordIdx, targetIdx) {
  if (!isValidIdx(geoState, overlordIdx) || !isValidIdx(geoState, targetIdx)) return false;
  let cur = overlordIdx;
  let steps = 0;
  const limit = geoState.nations.length;
  while (cur >= 0 && cur < limit && steps <= limit) {
    if (cur === targetIdx) return true;
    cur = geoState.nations[cur].overlordIdx;
    steps += 1;
  }
  return false;
}

function handoffOrDissolveBloc(geoState, bid, excludeIdx = -1, onNews = null) {
  const b = geoState.blocs[bid];
  if (!b || !b.active) return false;
  const cands = [];
  for (let i = 0; i < geoState.nations.length; i += 1) {
    const n = geoState.nations[i];
    if (n.status === 'active' && n.blocId === bid && n.idx !== excludeIdx && n.overlordIdx < 0) {
      cands.push(n);
    }
  }
  if (cands.length < 2) {
    b.active = false;
    for (let i = 0; i < geoState.nations.length; i += 1) {
      if (geoState.nations[i].blocId === bid) geoState.nations[i].blocId = null;
    }
    emitNews(
      onNews,
      geoState.year,
      'bloc_decline',
      'world.news.bloc_dissolved',
      { blocId: bid },
      { severity: 'headline', blocId: bid },
    );
    return false;
  }
  cands.sort((a, b2) => (b2.powerScore - a.powerScore) || cmpAscii(a.iso3, b2.iso3));
  const newLd = cands[0];
  const oldIso = geoState.nations[b.leaderIdx]?.iso3 || b.originalLeaderIso3;
  b.leaderIdx = newLd.idx;
  b.usurpCount += 1;
  b.cohesion = clamp(b.cohesion - 8, 25, 95);
  b.challengerIdx = -1;
  b.challengerStreak = 0;
  geoState.totalUsurpations += 1;
  emitNews(
    onNews,
    geoState.year,
    'bloc_leader_usurp',
    'world.news.bloc_leader_handoff',
    { actor: newLd.iso3, target: oldIso, blocId: bid },
    { severity: 'headline', actor: newLd.iso3, target: oldIso, blocId: bid },
  );
  return true;
}

/**
 * Attach targetIdx as a puppet/vassal of overlordIdx (ZERO annexation; target stays active).
 * Rejects self-vassalage, inactive nations, and cycles; aligns bloc across target subtree.
 * Exact port of sim/geopolitics.py:438-468.
 */
export function setVassal(geoState, overlordIdx, targetIdx, loyalty = 62, onNews = null) {
  if (!isValidIdx(geoState, overlordIdx) || !isValidIdx(geoState, targetIdx)) return false;
  if (overlordIdx === targetIdx) return false;
  const ov = geoState.nations[overlordIdx];
  const tg = geoState.nations[targetIdx];
  if (ov.status !== 'active' || tg.status !== 'active') return false;
  if (wouldCreateCycle(geoState, overlordIdx, targetIdx)) return false;

  const oldOv = tg.overlordIdx;
  if (oldOv >= 0 && Array.isArray(geoState.vassalsOf[oldOv])) {
    const pos = geoState.vassalsOf[oldOv].indexOf(targetIdx);
    if (pos >= 0) geoState.vassalsOf[oldOv].splice(pos, 1);
  }

  if (tg.blocId && geoState.blocs[tg.blocId]?.active && geoState.blocs[tg.blocId].leaderIdx === targetIdx) {
    handoffOrDissolveBloc(geoState, tg.blocId, targetIdx, onNews);
  }

  tg.overlordIdx = overlordIdx;
  tg.vassalLoyalty = clamp(loyalty, 25, 95);
  tg.vassalRevoltStreak = 0;
  if (ov.blocId !== null && ov.blocId !== undefined) {
    tg.blocId = ov.blocId;
  }
  if (!geoState.vassalsOf[overlordIdx].includes(targetIdx)) {
    geoState.vassalsOf[overlordIdx].push(targetIdx);
  }

  if (ov.blocId !== null && ov.blocId !== undefined) {
    propagateBlocToVassalSubtree(geoState, targetIdx, ov.blocId);
  }
  return true;
}

/**
 * Release targetIdx from its overlord. Returns true if it was previously a vassal.
 */
export function releaseVassal(geoState, targetIdx) {
  if (!isValidIdx(geoState, targetIdx)) return false;
  const tg = geoState.nations[targetIdx];
  const oldOv = tg.overlordIdx;
  if (oldOv < 0) return false;
  if (Array.isArray(geoState.vassalsOf[oldOv])) {
    const pos = geoState.vassalsOf[oldOv].indexOf(targetIdx);
    if (pos >= 0) geoState.vassalsOf[oldOv].splice(pos, 1);
  }
  tg.overlordIdx = -1;
  tg.vassalLoyalty = 65;
  tg.vassalRevoltStreak = 0;
  return true;
}

/**
 * True if nation idx is natively coastal OR owns an active coastal vassal (port-borrowing cap <= 50).
 * Exact port of sim/geopolitics.py:481-488.
 */
export function hasCoastalAccess(geoState, idx) {
  if (!isValidIdx(geoState, idx)) return false;
  const geo = getWorldGeo();
  if (geo.countries[idx].isCoastal) return true;
  const vlist = geoState.vassalsOf[idx] || [];
  for (let i = 0; i < vlist.length; i += 1) {
    const vi = vlist[i];
    if (geoState.nations[vi]?.status === 'active' && geo.countries[vi].isCoastal) {
      return true;
    }
  }
  return false;
}

/**
 * Compute naval projection targets.
 * - Blue-water (effNavy >= 55): all active coastal/island nations worldwide.
 * - Regional (38 <= effNavy < 55): active coastal/island nations within mapXY distance <= 0.26.
 * - Landlocked port-borrowing nations are capped below blue-water (effNavy <= 46, stat cap <= 50).
 * Exact port of sim/geopolitics.py:491-513.
 */
export function getNavyReachable(geoState, idx, navyOverride = null) {
  const out = new Set();
  if (!isValidIdx(geoState, idx)) return out;
  const n = geoState.nations[idx];
  if (n.status !== 'active' || !hasCoastalAccess(geoState, idx)) return out;
  const geo = getWorldGeo();
  const rawNavy = navyOverride !== null ? Number(navyOverride) : Number(n.navy);
  const effNavy = geo.countries[idx].isCoastal
    ? rawNavy
    : Math.min(rawNavy, PORT_BORROW_EFF_NAVY);
  if (effNavy < GP.NAVY_REGIONAL_THRESHOLD) return out;
  const bluewater = effNavy >= GP.NAVY_BLUEWATER_THRESHOLD;
  const dists = geo.distMatrix[idx];
  const coastal = geo.coastalIndices;
  for (let i = 0; i < coastal.length; i += 1) {
    const ci = coastal[i];
    if (ci === idx) continue;
    if (geoState.nations[ci].status !== 'active') continue;
    if (bluewater || dists[ci] <= GP.NAVY_REGIONAL_RANGE) {
      out.add(ci);
    }
  }
  return out;
}

/**
 * Compute land army projection targets via 0-1 BFS.
 * STRICT_CONTIGUOUS_ARMY_VASSALS = true: seeds ONLY from homeland (if non-island).
 * Owned vassals act as 0-hop springboards ONLY when reached by contiguous land!
 * Overseas covert-coup puppets NEVER extend army reach across oceans.
 * Exact port of sim/geopolitics.py:516-559.
 */
export function getArmyReachable(geoState, idx, extraHops = 0, armyOverride = null, ignoreNationBonus = false) {
  const out = new Set();
  if (!isValidIdx(geoState, idx)) return out;
  const n = geoState.nations[idx];
  if (n.status !== 'active') return out;
  const geo = getWorldGeo();

  const seeds = [];
  if (!geo.countries[idx].isIsland) {
    seeds.push(idx);
  }
  if (!GP.STRICT_CONTIGUOUS_ARMY_VASSALS) {
    const vlist = geoState.vassalsOf[idx] || [];
    for (let i = 0; i < vlist.length; i += 1) {
      const vi = vlist[i];
      if (geoState.nations[vi]?.status === 'active' && !geo.countries[vi].isIsland) {
        seeds.push(vi);
      }
    }
  }
  if (seeds.length === 0) return out;

  const rawArmy = armyOverride !== null ? Number(armyOverride) : Number(n.army);
  const nationBonus = ignoreNationBonus ? 0 : Math.max(0, Math.trunc(Number(n.landHopsBonus || 0)));
  const maxHops = 1
    + (rawArmy >= GP.ARMY_TWO_HOP_THRESHOLD ? 1 : 0)
    + Math.max(0, Math.trunc(Number(extraHops || 0)))
    + nationBonus;

  const ownedVassals = new Set();
  const vlist = geoState.vassalsOf[idx] || [];
  for (let i = 0; i < vlist.length; i += 1) {
    const vi = vlist[i];
    if (geoState.nations[vi]?.status === 'active') ownedVassals.add(vi);
  }

  const visitedBest = new Int16Array(geo.countries.length);
  visitedBest.fill(999);
  const qNode = [];
  const qDist = [];
  for (let i = 0; i < seeds.length; i += 1) {
    const s = seeds[i];
    visitedBest[s] = 0;
    qNode.push(s);
    qDist.push(0);
  }

  let head = 0;
  while (head < qNode.length) {
    const cur = qNode[head];
    const dist = qDist[head];
    head += 1;
    if (dist >= maxHops) continue;
    const neighbors = geo.landNeighbors[cur];
    for (let i = 0; i < neighbors.length; i += 1) {
      const nb = neighbors[i];
      if (nb === idx || geoState.nations[nb].status !== 'active') continue;
      const isOwned = ownedVassals.has(nb);
      const nd = dist + (isOwned ? 0 : 1);
      if (nd <= maxHops && nd < visitedBest[nb]) {
        visitedBest[nb] = nd;
        if (!isOwned) out.add(nb);
        qNode.push(nb);
        qDist.push(nd);
      }
    }
  }
  return out;
}

/**
 * Return `{ navy, army, all }` reachable index Sets for nation idx.
 */
export function getMilitaryReachable(geoState, idx, extraHops = 0) {
  const navy = getNavyReachable(geoState, idx);
  const army = getArmyReachable(geoState, idx, extraHops);
  const all = new Set(navy);
  for (const t of army) all.add(t);
  return { navy, army, all };
}

/**
 * Return true if idxA and idxB belong to the same bloc or share a direct/indirect vassal hierarchy.
 * Used to enforce the intra-bloc ban for BOTH military_strike and coup_vassal.
 */
export function isSameBlocOrVassal(geoState, idxA, idxB) {
  if (!isValidIdx(geoState, idxA) || !isValidIdx(geoState, idxB)) return false;
  if (idxA === idxB) return true;
  const a = geoState.nations[idxA];
  const b = geoState.nations[idxB];
  if (a.overlordIdx === idxB || b.overlordIdx === idxA) return true;
  if (wouldCreateCycle(geoState, idxA, idxB) || wouldCreateCycle(geoState, idxB, idxA)) return true;
  if (a.overlordIdx >= 0 && b.overlordIdx >= 0 && rootOverlordIdx(geoState, idxA) === rootOverlordIdx(geoState, idxB)) {
    return true;
  }
  const blocA = effectiveBlocId(geoState, idxA);
  const blocB = effectiveBlocId(geoState, idxB);
  return Boolean(blocA !== null && blocA === blocB);
}

/**
 * Free vassal slots including power-rank bonus (+4 top-5, +2 top-15) and card mod `vassal_slots`.
 * Exact port of sim/engine.py:788.
 */
export function computeFreeVassalSlots(powerRank, mods = {}) {
  const rank = Number(powerRank);
  const rankBonus = (rank > 0 && rank <= 5) ? 4 : ((rank > 0 && rank <= 15) ? 2 : 0);
  const m = extractMods(mods);
  const cardBonus = Math.trunc(Number(m.vassal_slots || 0));
  return VS.BASE_FREE_VASSAL_SLOTS + cardBonus + rankBonus;
}

/**
 * Compute sphere GDP = own GDP + 0.75 * sum(active direct vassals' GDP).
 * Exact port of sim/geopolitics.py:567-573.
 */
export function computeSphereGdp(geoState, idx) {
  if (!isValidIdx(geoState, idx)) return 0;
  const n = geoState.nations[idx];
  if (n.status !== 'active') return 0;
  let total = Number(n.gdp);
  const vlist = geoState.vassalsOf[idx] || [];
  for (let i = 0; i < vlist.length; i += 1) {
    const vn = geoState.nations[vlist[i]];
    if (vn && vn.status === 'active') total += Number(vn.gdp) * 0.75;
  }
  return total;
}

/**
 * Compute annual vassal tribute, garrison cost, overextension penalties (treasury/stab/happy/loyalty),
 * tech spillover, and naval/land trade-escort dividends.
 * Matches sim/geopolitics.py:576-597 and sim/engine.py:1081-1107.
 */
export function computeVassalTributeAndOverext(geoState, idx, mods = {}, isProxyHeavy = false, forces = null) {
  if (!isValidIdx(geoState, idx) || geoState.nations[idx].status !== 'active') {
    return {
      tribute: 0,
      garrison: 0,
      overextTreasury: 0,
      overextStab: 0,
      overextHappy: 0,
      loyaltyHit: 0,
      navalDividend: 0,
      landDividend: 0,
      techSpillover: 0,
      freeSlots: VS.BASE_FREE_VASSAL_SLOTS,
      excess: 0,
    };
  }
  const geo = getWorldGeo();
  const meta = geo.countries[idx];
  const n = geoState.nations[idx];
  const effForces = forces && typeof forces === 'object' ? forces : n;
  const m = extractMods(mods);
  const rank = n.powerRank > 0 ? n.powerRank : meta.initPowerRank;
  const freeSlots = computeFreeVassalSlots(rank, m);

  const coastalPort = hasCoastalAccess(geoState, idx);
  const navalDividend = (VS.NAVAL_TRADE_DIVIDEND > 0 && coastalPort && effForces.navy >= 45)
    ? ((effForces.navy - 40) / 60) * VS.NAVAL_TRADE_DIVIDEND
    : 0;
  const landDividend = (VS.LAND_CORRIDOR_DIVIDEND > 0 && !meta.isIsland && effForces.army >= 48)
    ? ((effForces.army - 42) / 58) * VS.LAND_CORRIDOR_DIVIDEND
    : 0;

  const rawList = geoState.vassalsOf[idx] || [];
  let activeCount = 0;
  let tribute = 0;
  let techSpill = 0;
  for (let i = 0; i < rawList.length; i += 1) {
    const vn = geoState.nations[rawList[i]];
    if (!vn || vn.status !== 'active') continue;
    activeCount += 1;
    const sizeFactor = clamp(Math.log10(Math.max(1e8, vn.gdp)) - 8.5, 0.2, 4.0);
    const baseT = clamp(
      0.55 + sizeFactor * 0.45 + (vn.economy / 100) * 0.45,
      VS.VASSAL_TRIBUTE_MIN,
      VS.VASSAL_TRIBUTE_MAX,
    );
    tribute += baseT;
    if (vn.tech > n.tech * 0.7) techSpill += 0.09;
  }

  const hasModMult = m.vassal_tribute_mult !== undefined;
  const tMult = Math.max(0.5, hasModMult ? (1 + Number(m.vassal_tribute_mult || 0)) : Number(n.vassalTributeMult ?? 1));
  tribute *= tMult;

  const excess = Math.max(0, activeCount - freeSlots);
  const garrison = activeCount * VS.BASE_VASSAL_GARRISON_COST;
  const overextTreasury = (excess * VS.VASSAL_OVEREXT_TREASURY) + (excess * excess * VS.VASSAL_OVEREXT_QUAD);
  const loyaltyHit = excess * VS.VASSAL_OVEREXT_LOYALTY_HIT;

  let overextStab = 0;
  let overextHappy = 0;
  if (VS.VASSAL_OVEREXT_STAB_HIT > 0 && activeCount > 6) {
    const exV = activeCount - 6;
    const proxyFactor = isProxyHeavy ? 0.44 : 1.0;
    overextStab = exV * VS.VASSAL_OVEREXT_STAB_HIT * proxyFactor;
    overextHappy = exV * VS.VASSAL_OVEREXT_STAB_HIT * 0.65 * proxyFactor;
  }

  return {
    tribute: round3(tribute),
    garrison: round3(garrison),
    overextTreasury: round3(overextTreasury),
    overextStab: round3(overextStab),
    overextHappy: round3(overextHappy),
    loyaltyHit: round3(loyaltyHit),
    navalDividend: round3(navalDividend),
    landDividend: round3(landDividend),
    techSpillover: round3(Math.min(0.9, techSpill)),
    freeSlots,
    excess,
  };
}

/**
 * v3.9 nation power score including proj_factor and sphere_factor.
 * Exact port of sim/geopolitics.py:902-916.
 */
export function computeNationPowerV39(nation, year = 2000, vassalCount = 0, sphereGdp = 0, totalGlobalGdp = 0) {
  if (!nation || (nation.status !== undefined && nation.status !== 'active') || nation.dead === true) {
    return 0;
  }
  void sphereGdp;
  void totalGlobalGdp;

  const gdp = Math.max(1, Number(nation.gdp ?? 1));
  const pop = Math.max(1, Number(nation.pop ?? 1));
  const stab = clamp(nation.stability ?? nation.stab ?? 50, 0, 100);
  const army = clamp(nation.army ?? nation.military ?? nation.mil ?? 30, 0, 100);
  const navy = clamp(nation.navy ?? 0, 0, 100);
  const tech = Number(nation.tech ?? 0);
  const vc = Math.max(0, Number(vassalCount || 0));

  const baseMass = Math.pow(gdp, 0.54) * Math.pow(pop, 0.17);
  const stabFactor = 0.72 + (stab / 100) * 0.33;
  const projFactor = 0.88 + ((Math.max(army, navy) * 0.65 + Math.min(army, navy) * 0.35) / 100) * 0.36;
  const sphereFactor = 1.0 + Math.min(0.65, vc * 0.065);

  if (year < TL.ERA2_YEAR) {
    const techMul = 1.0 + (clamp(tech, 0, 100) / 100) * 0.32;
    return baseMass * techMul * stabFactor * projFactor * sphereFactor;
  }

  const techMul = 1.0 + 4.2 * Math.pow(clamp(tech, 0, 200) / 200, 1.32);
  const wondersCount = Number.isFinite(nation.wondersCount)
    ? Number(nation.wondersCount)
    : countEntries(nation.wonders);
  const wonderBonus = clamp(
    1.0 + Math.min(0.8, wondersCount * 0.28) + (nation.hasNukes ? 0.18 : 0),
    1.0,
    2.0,
  );
  const singMult = clamp(Number(nation.singularityMult ?? 1), 1.0, 5.0);
  return baseMass * techMul * wonderBonus * stabFactor * projFactor * sphereFactor * singMult;
}

function computeNationProsp(nation) {
  if (!nation || nation.status !== 'active') return 0;
  const ppp = Number(nation.gdp) / Math.max(1, Number(nation.pop));
  return (
    Math.log10(Math.max(100, ppp)) * 22
    + clamp(nation.tech, 0, 200) * 0.30
    + clamp(nation.happiness, 0, 100) * 0.35
    + clamp(nation.le, 35, 120) * 0.40
  );
}

function computeCoupProbInternal(geoState, att, attIdx, tg, tgIdx) {
  if (!att || !tg || att.status !== 'active' || tg.status !== 'active') return 0;
  if (attIdx === tgIdx || tg.overlordIdx === attIdx || wouldCreateCycle(geoState, attIdx, tgIdx)) return 0;
  const geo = getWorldGeo();
  const gap = (att.intel - tg.intel * 0.55 - tg.stability * 0.52) / 100;
  const sizeRatio = Math.log10(Math.max(1, att.gdp) / Math.max(1, tg.gdp));
  const sizeMod = clamp(sizeRatio * 0.14, -0.30, 0.24);
  const nukePen = tg.hasNukes ? -0.28 : 0;
  const sameBlocPen = (att.blocId && att.blocId === tg.blocId && tg.overlordIdx < 0) ? -0.20 : 0;
  const stealBonus = (tg.overlordIdx >= 0 && tg.vassalLoyalty < 45)
    ? 0.14
    : (tg.overlordIdx >= 0 ? -0.10 : 0);
  const dist = geo.distMatrix[attIdx][tgIdx];
  const reachMod = dist <= 0.18 ? 0.08 : (dist > 0.45 ? -0.04 : 0);
  return clamp(
    0.34 + gap * 0.72 + sizeMod + nukePen + sameBlocPen + stealBonus + reachMod
    + Number(att.coupBonus || 0) - Number(tg.antiCoup || 0),
    0.04,
    0.86,
  );
}

/**
 * Preview covert coup instigation success probability (0.04..0.86, or 0 if invalid).
 * Exact port of sim/geopolitics.py:600-629.
 */
export function previewCoupProb(geoState, attIdx, tgIdx) {
  if (!isValidIdx(geoState, attIdx) || !isValidIdx(geoState, tgIdx)) return 0;
  return computeCoupProbInternal(geoState, geoState.nations[attIdx], attIdx, geoState.nations[tgIdx], tgIdx);
}

function computeStrikeMarginAndProb(geoState, att, attIdx, tg, tgIdx, mode = 'army') {
  if (!att || !tg || att.status !== 'active' || tg.status !== 'active') {
    return { valid: false, margin: 0, prob: 0 };
  }
  if (attIdx === tgIdx || tg.overlordIdx === attIdx || wouldCreateCycle(geoState, attIdx, tgIdx)) {
    return { valid: false, margin: 0, prob: 0 };
  }
  const domain = mode === 'navy' ? 'navy' : 'army';
  const attStat = domain === 'navy' ? Number(att.navy) : Number(att.army);
  const defStat = domain === 'navy'
    ? (Number(tg.navy) * 0.65 + Number(tg.army) * 0.35)
    : Number(tg.army);
  const vassalAux = Math.min(14, (geoState.vassalsOf[attIdx]?.length || 0) * 1.8);

  let defBlocAid = 0;
  if (tg.blocId && tg.blocId !== att.blocId && geoState.blocs[tg.blocId]) {
    const b = geoState.blocs[tg.blocId];
    if (b.active && b.leaderIdx !== tgIdx) {
      const ld = geoState.nations[b.leaderIdx];
      if (ld) defBlocAid = (b.cohesion / 100) * (12 + ld.military * 0.14);
    }
  }
  if (tg.overlordIdx >= 0 && tg.overlordIdx !== attIdx) {
    const ov = geoState.nations[tg.overlordIdx];
    if (ov) defBlocAid = Math.max(defBlocAid, 10 + ov.military * 0.18);
  }

  const attPow = attStat * 0.72 + Math.log10(Math.max(1, att.gdp)) * 4.4 + vassalAux + Number(att.strikeBonus || 0) * 35;
  const defPow = defStat * 0.72 + Math.log10(Math.max(1, tg.gdp)) * 4.2 + tg.stability * 0.14 + defBlocAid + (tg.hasNukes ? 26 : 0);
  const margin = attPow - defPow;
  const prob = clamp(1 / (1 + Math.exp(-margin / 9)), 0.03, 0.92);
  return { valid: true, margin, prob };
}

/**
 * Preview military puppet strike win probability (0.03..0.92, or 0 if invalid).
 * Exact port of sim/geopolitics.py:660-694.
 */
export function previewStrikeProb(geoState, attIdx, tgIdx, mode = 'army') {
  if (!isValidIdx(geoState, attIdx) || !isValidIdx(geoState, tgIdx)) return 0;
  return computeStrikeMarginAndProb(
    geoState,
    geoState.nations[attIdx],
    attIdx,
    geoState.nations[tgIdx],
    tgIdx,
    mode,
  ).prob;
}

function attemptCoupVassal(geoState, attIdx, tgIdx, rng, opts = {}) {
  const { isPlayerAction = false, onNews = null } = opts;
  const att = geoState.nations[attIdx];
  const tg = geoState.nations[tgIdx];
  const prob = computeCoupProbInternal(geoState, att, attIdx, tg, tgIdx);
  if (prob <= 0) return { ok: false, prob: 0, poached: false, oldOverlordIso: null };

  const ok = rng.chance(prob);
  const oldOv = tg.overlordIdx;
  if (ok) {
    if (oldOv >= 0 && geoState.nations[oldOv]?.isPlayer) {
      geoState.nations[oldOv].pendingCoupLost += 1;
    }
    const poached = oldOv >= 0;
    const oldOvIso = poached ? geoState.nations[oldOv].iso3 : null;
    if (setVassal(geoState, attIdx, tgIdx, 57 + rng.float(0, 12), onNews)) {
      tg.stability = clamp(tg.stability - 8, 5, 100);
      if (!isPlayerAction) {
        att.prestige = clamp(att.prestige - (poached ? 3.5 : 2.2), 0, 100);
      }
      geoState.coupsThisYear += 1;
      geoState.totalCoups += 1;
      if (poached) {
        emitNews(
          onNews,
          geoState.year,
          'bloc_vassal_coup',
          'world.news.bloc_vassal_coup_poached',
          { actor: att.iso3, target: tg.iso3, oldOverlord: oldOvIso, blocId: att.blocId },
          { severity: 'major', actor: att.iso3, target: tg.iso3, blocId: att.blocId },
        );
      } else if (isPlayerAction || att.powerRank <= 15 || tg.powerRank <= 50) {
        emitNews(
          onNews,
          geoState.year,
          'bloc_vassal_coup',
          'world.news.bloc_vassal_coup',
          { actor: att.iso3, target: tg.iso3, blocId: att.blocId },
          { severity: 'minor', actor: att.iso3, target: tg.iso3, blocId: att.blocId },
        );
      }
      return { ok: true, prob, poached, oldOverlordIso: oldOvIso };
    }
  } else if (!isPlayerAction) {
    att.prestige = clamp(att.prestige - 2.8, 0, 100);
  }
  return { ok: false, prob, poached: false, oldOverlordIso: null };
}

function attemptMilitaryPuppetStrike(geoState, attIdx, tgIdx, domain, rng, opts = {}) {
  const { isPlayerAction = false, onNews = null } = opts;
  const att = geoState.nations[attIdx];
  const tg = geoState.nations[tgIdx];
  const { valid, margin, prob } = computeStrikeMarginAndProb(geoState, att, attIdx, tg, tgIdx, domain);
  if (!valid) return { ok: false, prob: 0, nuked: false, playerNuked: false };

  att.warsFought += 1;
  tg.warsFought += 1;
  geoState.warsThisYear += 1;
  geoState.doomsdayClock = clamp(geoState.doomsdayClock + 0.45, 0, 100);
  if (tg.isPlayer) tg.pendingWarHits += 1;

  // 1.8% nuclear escalation roll:
  // - Human attacking any nuclear target faces 1.8% retaliation / mutual destruction (playerNuked = true).
  // - AI vs AI matches sim/geopolitics.py:704 (att.hasNukes && tg.hasNukes).
  const canNukeRoll = isPlayerAction ? tg.hasNukes : (att.hasNukes && tg.hasNukes);
  if (canNukeRoll && rng.chance(0.018)) {
    geoState.nuclearWinter = clamp(geoState.nuclearWinter + rng.float(10, 20), 0, 100);
    geoState.doomsdayClock = clamp(geoState.doomsdayClock + 8, 0, 100);
    let playerNuked = false;
    let loserIso;
    if (isPlayerAction) {
      att.status = 'nuked';
      releaseSingularityIfHeld(geoState, att.iso3);
      playerNuked = true;
      loserIso = att.iso3;
      if (att.hasNukes) {
        tg.status = 'nuked';
        releaseSingularityIfHeld(geoState, tg.iso3);
      }
      rebuildVassalLists(geoState);
    } else {
      const loser = margin >= 0 ? tg : att;
      loser.status = 'nuked';
      releaseSingularityIfHeld(geoState, loser.iso3);
      playerNuked = Boolean(loser.isPlayer);
      loserIso = loser.iso3;
      rebuildVassalLists(geoState);
    }
    emitNews(
      onNews,
      geoState.year,
      'war_nuke',
      'world.news.war_nuke',
      {
        actor: att.iso3,
        target: tg.iso3,
        loser: loserIso,
        mutual: Boolean(isPlayerAction && att.hasNukes),
        nuclearWinter: Math.round(geoState.nuclearWinter),
      },
      { severity: 'headline', actor: att.iso3, target: tg.iso3 },
    );
    return { ok: !isPlayerAction && margin >= 0, prob, nuked: true, playerNuked };
  }

  const ok = rng.chance(prob);
  if (ok) {
    const oldOv = tg.overlordIdx;
    if (oldOv >= 0 && geoState.nations[oldOv]?.isPlayer) {
      geoState.nations[oldOv].pendingCoupLost += 1;
    }
    if (setVassal(geoState, attIdx, tgIdx, 64, onNews)) {
      tg.gdp = Math.max(1, tg.gdp * 0.94);
      tg.stability = clamp(tg.stability - 10, 5, 100);
      if (!isPlayerAction) {
        att.prestige = clamp(att.prestige - 4, 0, 100);
        att.stability = clamp(att.stability - 2, 0, 100);
      }
      geoState.totalStrikes += 1;
      if (isPlayerAction || att.powerRank <= 15 || tg.powerRank <= 45) {
        emitNews(
          onNews,
          geoState.year,
          'bloc_vassal_strike',
          'world.news.bloc_vassal_strike',
          { actor: att.iso3, target: tg.iso3, mode: domain, blocId: att.blocId },
          { severity: 'major', actor: att.iso3, target: tg.iso3, blocId: att.blocId },
        );
      }
      return { ok: true, prob, nuked: false, playerNuked: false };
    }
  } else {
    if (!isPlayerAction) {
      att.prestige = clamp(att.prestige - 5.5, 0, 100);
      att.stability = clamp(att.stability - 4.5, 0, 100);
    }
    tg.prestige = clamp(tg.prestige + 4, 0, 100);
  }
  return { ok: false, prob, nuked: false, playerNuked: false };
}

/**
 * Establish a new custom geopolitical bloc led by founderIdx.
 * Stores i18n-friendly `nameKey` and `customNameIndex` (0..11) for 13-locale rendering.
 * Exact port of sim/geopolitics.py:743-806.
 */
export function foundNewBloc(geoState, founderIdx, rng = null, opts = {}) {
  const { force = false, customNameIndex = null, onNews = null, year = geoState.year } = opts;
  if (!isValidIdx(geoState, founderIdx)) return null;
  const activeCount = Object.values(geoState.blocs).filter((b) => b.active).length;
  if (activeCount >= GP.MAX_ACTIVE_BLOCS && !force) return null;

  const f = geoState.nations[founderIdx];
  if (f.status !== 'active' || f.overlordIdx >= 0) return null;
  if (f.blocId && geoState.blocs[f.blocId]?.active && geoState.blocs[f.blocId].leaderIdx === founderIdx) {
    return f.blocId;
  }

  const safeRng = ensureRng(rng);
  const geo = getWorldGeo();
  const seq = Number.isInteger(geoState.nextCustomBlocSeq) && geoState.nextCustomBlocSeq >= 1
    ? geoState.nextCustomBlocSeq
    : 1;
  geoState.nextCustomBlocSeq = seq + 1;

  const bid = `custom_${f.iso3.toLowerCase()}_${seq}`;
  const continent = geo.countries[founderIdx].continent;
  const nameIndex = Number.isInteger(customNameIndex)
    ? ((customNameIndex % CUSTOM_BLOC_NAME_COUNT) + CUSTOM_BLOC_NAME_COUNT) % CUSTOM_BLOC_NAME_COUNT
    : ((seq - 1) % CUSTOM_BLOC_NAME_COUNT);
  const nameKey = `bloc.custom.${continent}`;

  geoState.blocs[bid] = {
    id: bid,
    nameKey,
    customNameIndex: nameIndex,
    leaderIdx: founderIdx,
    founderIso3: f.iso3,
    continent,
    foundedYear: year,
    isCustom: true,
    originalLeaderIso3: f.iso3,
    cohesion: 72,
    usurpCount: 0,
    challengerIdx: -1,
    challengerStreak: 0,
    memberCount: 0,
    vassalCount: 0,
    totalGdp: 0,
    totalPop: 0,
    totalPower: 0,
    gdpShare: 0,
    rank: 0,
    prevRank: 0,
    active: true,
    cycleMult: 1.0,
  };

  const oldBlocId = f.blocId;
  f.blocId = bid;

  let recruited = 0;
  const directVassals = geoState.vassalsOf[founderIdx] || [];
  for (let i = 0; i < directVassals.length; i += 1) {
    const vi = directVassals[i];
    if (geoState.nations[vi]?.status === 'active') {
      geoState.nations[vi].blocId = bid;
      recruited += 1;
    }
  }
  propagateBlocToVassalSubtree(geoState, founderIdx, bid);

  const dists = geo.distMatrix[founderIdx];
  const cands = [];
  for (let i = 0; i < geoState.nations.length; i += 1) {
    const n = geoState.nations[i];
    if (
      n.status === 'active'
      && n.idx !== founderIdx
      && n.blocId === null
      && n.overlordIdx < 0
      && !n.isPlayer
      && n.powerScore < f.powerScore * 0.65
    ) {
      cands.push([dists[n.idx], n.idx]);
    }
  }
  cands.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
  const take = Math.min(3, cands.length);
  for (let i = 0; i < take; i += 1) {
    if (safeRng.chance(0.58)) {
      geoState.nations[cands[i][1]].blocId = bid;
      recruited += 1;
    }
  }

  geoState.customBlocsCreated += 1;
  emitNews(
    onNews,
    year,
    'bloc_founded',
    'world.news.bloc_founded',
    {
      actor: f.iso3,
      blocId: bid,
      oldBlocId: oldBlocId && geoState.blocs[oldBlocId] ? oldBlocId : null,
      recruited,
      continent,
      customNameIndex: nameIndex,
    },
    { severity: 'headline', actor: f.iso3, blocId: bid },
  );
  return bid;
}

function checkBlocLeadershipUsurpation(geoState, onNews = null) {
  let usurpations = 0;
  const blocIds = Object.keys(geoState.blocs);
  for (let i = 0; i < blocIds.length; i += 1) {
    const bid = blocIds[i];
    const b = geoState.blocs[bid];
    if (!b || !b.active) continue;
    const ld = geoState.nations[b.leaderIdx];
    if (!ld || ld.status !== 'active' || ld.blocId !== bid || ld.overlordIdx >= 0) {
      if (handoffOrDissolveBloc(geoState, bid, b.leaderIdx, onNews)) {
        usurpations += 1;
      }
      continue;
    }

    let best = null;
    for (let j = 0; j < geoState.nations.length; j += 1) {
      const n = geoState.nations[j];
      if (n.status !== 'active' || n.blocId !== bid || n.idx === b.leaderIdx) continue;
      if (best === null || n.powerScore > best.powerScore) {
        best = n;
      }
    }
    if (!best) continue;

    const ratio = best.powerScore / Math.max(1, ld.powerScore);
    const reqRatio = best.isPlayer ? GP.USURP_PLAYER_RATIO : GP.USURP_RATIO;
    if (ratio >= reqRatio || (ratio >= GP.USURP_WEAK_RATIO && ld.stability < GP.USURP_WEAK_STAB)) {
      if (b.challengerIdx === best.idx) {
        b.challengerStreak += 1;
      } else {
        b.challengerIdx = best.idx;
        b.challengerStreak = 1;
      }
      const needed = Math.max(
        1,
        GP.USURP_STREAK - (best.isPlayer && ratio >= reqRatio + 0.12 ? 1 : 0),
      );
      if (b.challengerStreak >= needed) {
        const wasVassal = best.overlordIdx === ld.idx;
        if (best.overlordIdx >= 0) releaseVassal(geoState, best.idx);
        const oldIso = ld.iso3;
        b.leaderIdx = best.idx;
        b.challengerIdx = -1;
        b.challengerStreak = 0;
        b.usurpCount += 1;
        b.cohesion = clamp(b.cohesion - 4 + (wasVassal ? 6 : 2), 30, 96);
        geoState.totalUsurpations += 1;
        usurpations += 1;

        let mode = 'member_overtake';
        if (wasVassal && ratio >= 2.2 && !ld.hasNukes) {
          setVassal(geoState, best.idx, ld.idx, 52, onNews);
          mode = 'vassal_flip';
        } else if (wasVassal) {
          mode = 'vassal_rise';
        }
        emitNews(
          onNews,
          geoState.year,
          'bloc_leader_usurp',
          'world.news.bloc_leader_usurp',
          { actor: best.iso3, target: oldIso, blocId: bid, mode },
          { severity: 'headline', actor: best.iso3, target: oldIso, blocId: bid },
        );
      }
    } else if (b.challengerIdx === best.idx) {
      b.challengerStreak = 0;
    }
  }
  return usurpations;
}

/**
 * Recompute all 193 nations' v3.9 power/prosperity ranks and bloc rankings.
 * Applies `SIM_BLOCS_BY_ID[id].power_mult`, concave exponent, cohesion factor, and `cycleMult`.
 * Tracks `blocRank1Changes` & `prevRank1BlocId`, returning `BlocRankSnapshot[]`.
 */
export function refreshBlocRankings(geoState, year = geoState.year, onNews = null, opts = {}) {
  const y = Number.isFinite(Number(year)) ? Number(year) : geoState.year;
  geoState.year = y;
  const emitShiftNews = opts.emitShiftNews !== false;

  const active = [];
  let totGdp = 0;
  let totPop = 0;
  let playerNation = null;

  for (let i = 0; i < geoState.nations.length; i += 1) {
    const n = geoState.nations[i];
    if (n.isPlayer) playerNation = n;
    if (n.status !== 'active') {
      n.powerScore = 0;
      n.prospScore = 0;
      n.powerRank = 0;
      n.prospRank = 0;
      continue;
    }
    const vlist = geoState.vassalsOf[n.idx] || [];
    let vc = 0;
    for (let k = 0; k < vlist.length; k += 1) {
      if (geoState.nations[vlist[k]]?.status === 'active') vc += 1;
    }
    n.gdpPpp = n.gdp / Math.max(1, n.pop);
    n.powerScore = computeNationPowerV39(n, y, vc);
    n.prospScore = computeNationProsp(n);
    active.push(n);
    totGdp += n.gdp;
    totPop += n.pop;
  }

  geoState.totalGlobalGdp = Math.max(1, totGdp);
  geoState.totalGlobalPop = Math.max(1, totPop);

  const byPow = [...active].sort((a, b) => (b.powerScore - a.powerScore) || cmpAscii(a.iso3, b.iso3));
  const byPro = [...active].sort((a, b) => (b.prospScore - a.prospScore) || cmpAscii(a.iso3, b.iso3));
  for (let i = 0; i < byPow.length; i += 1) byPow[i].powerRank = i + 1;
  for (let i = 0; i < byPro.length; i += 1) byPro[i].prospRank = i + 1;

  const blocIds = Object.keys(geoState.blocs);
  for (let i = 0; i < blocIds.length; i += 1) {
    const b = geoState.blocs[blocIds[i]];
    b.memberCount = 0;
    b.vassalCount = 0;
    b.totalGdp = 0;
    b.totalPop = 0;
    b.totalPower = 0;
  }

  for (let i = 0; i < active.length; i += 1) {
    const n = active[i];
    const bid = n.blocId;
    if (bid && geoState.blocs[bid]?.active) {
      const b = geoState.blocs[bid];
      b.memberCount += 1;
      if (n.overlordIdx >= 0) b.vassalCount += 1;
      b.totalGdp += n.gdp;
      b.totalPop += n.pop;
      const weight = n.idx === b.leaderIdx
        ? GP.BLOC_LEADER_WEIGHT
        : (n.overlordIdx < 0 ? GP.BLOC_MEMBER_WEIGHT : GP.BLOC_VASSAL_WEIGHT);
      const pw = GP.BLOC_POWER_CONCAVE_EXP !== 1
        ? Math.pow(n.powerScore, GP.BLOC_POWER_CONCAVE_EXP)
        : n.powerScore;
      b.totalPower += pw * weight;
    }
  }

  const activeBlocs = [];
  for (let i = 0; i < blocIds.length; i += 1) {
    const b = geoState.blocs[blocIds[i]];
    if (!b.active || b.memberCount === 0) {
      b.active = false;
      b.rank = 0;
      continue;
    }
    b.gdpShare = b.totalGdp / geoState.totalGlobalGdp;
    const cohesionMod = 0.78 + (clamp(b.cohesion, 0, 100) / 100) * 0.34;
    const bmeta = SIM_BLOCS_BY_ID[b.id];
    const pmult = bmeta ? Number(bmeta.power_mult ?? 1) : 1;
    const cycleMult = Number.isFinite(b.cycleMult) ? Number(b.cycleMult) : 1;
    b.totalPower *= cohesionMod * pmult * cycleMult;
    activeBlocs.push(b);
  }

  const prevTop = geoState.prevRank1BlocId ?? (geoState.blocOrder[0] || null);
  activeBlocs.sort((a, b) => (b.totalPower - a.totalPower) || cmpAscii(a.id, b.id));
  geoState.blocOrder = activeBlocs.map((b) => b.id);

  if (emitShiftNews && prevTop && geoState.blocOrder.length > 0 && geoState.blocOrder[0] !== prevTop && y > 2001) {
    geoState.blocRank1Changes += 1;
  }
  geoState.prevRank1BlocId = geoState.blocOrder[0] || null;

  const snapshots = new Array(activeBlocs.length);
  for (let i = 0; i < activeBlocs.length; i += 1) {
    const b = activeBlocs[i];
    const r = i + 1;
    const oldR = b.prevRank;
    b.rank = r;
    const ld = geoState.nations[b.leaderIdx];
    const ldIso = ld?.iso3 || b.originalLeaderIso3;

    if (emitShiftNews && oldR > 0 && r < oldR && (r <= 3 || (oldR - r) >= 2)) {
      emitNews(
        onNews,
        y,
        'bloc_power_shift',
        'world.news.bloc_power_shift',
        {
          actor: ldIso,
          blocId: b.id,
          rank: r,
          oldRank: oldR,
          gdpSharePct: Math.round(b.gdpShare * 1000) / 10,
          members: b.memberCount,
          vassals: b.vassalCount,
        },
        { severity: r === 1 ? 'headline' : 'major', actor: ldIso, blocId: b.id },
      );
    }
    b.prevRank = r;

    let playerRole = 'none';
    if (playerNation && playerNation.blocId === b.id) {
      if (b.leaderIdx === playerNation.idx) playerRole = 'leader';
      else if (playerNation.overlordIdx >= 0) playerRole = 'vassal';
      else playerRole = 'member';
    }

    snapshots[i] = {
      rank: r,
      id: b.id,
      nameKey: b.nameKey,
      customNameIndex: b.customNameIndex,
      continent: b.continent,
      leader: ldIso,
      leaderIso3: ldIso,
      leaderIdx: b.leaderIdx,
      originalLeader: b.originalLeaderIso3,
      usurpCount: b.usurpCount,
      isCustom: b.isCustom,
      foundedYear: b.foundedYear,
      members: b.memberCount,
      vassals: b.vassalCount,
      gdpShare: b.gdpShare,
      gdpSharePct: round2(b.gdpShare * 100),
      totalPower: Math.round(b.totalPower * 10) / 10,
      cohesion: Math.round(b.cohesion * 10) / 10,
      cycleMult: round3(b.cycleMult),
      playerRole,
    };
  }
  return snapshots;
}

/**
 * Advance one year of AI geopolitics (vassal loyalties & revolts, bloc cohesion & macro cycle,
 * swing-state joining, great-power AI strikes & coups, custom bloc founding, AI singularities,
 * ranking refresh, leadership usurpation, nuclear winter/doomsday decay).
 * Protects `playerIso3` from AI military strikes and coups when `year <= 2026`.
 */
export function stepAiGeopoliticsYear(geoState, year, rng = null, playerIso3 = null, onNews = null, opts = {}) {
  const safeRng = ensureRng(rng);
  const geo = getWorldGeo();
  const y = Number(year);
  const includeSingularities = opts.includeSingularities !== false;

  geoState.year = y;
  geoState.warsThisYear = 0;
  geoState.coupsThisYear = 0;
  geoState.revoltsThisYear = 0;

  if (typeof playerIso3 === 'string' && playerIso3.length > 0) {
    for (let i = 0; i < geoState.nations.length; i += 1) {
      geoState.nations[i].isPlayer = geoState.nations[i].iso3 === playerIso3;
    }
  }

  let usurpations = 0;
  let customBlocsFounded = 0;

  // 1. Vassal loyalties & independence revolts (sim/geopolitics.py:1149-1187)
  for (let i = 0; i < geoState.nations.length; i += 1) {
    const n = geoState.nations[i];
    if (n.status !== 'active' || n.overlordIdx < 0) continue;
    const ov = geoState.nations[n.overlordIdx];
    if (!ov || ov.status !== 'active') {
      releaseVassal(geoState, n.idx);
      continue;
    }
    const ovVassals = (geoState.vassalsOf[ov.idx] || []).length;
    const excess = Math.max(0, ovVassals - ov.freeVassalSlots);
    const powerRatio = n.powerScore / Math.max(1, ov.powerScore);
    const delta = (
      0.35
      + (ov.prestige - 50) * 0.04
      + (ov.stability - 50) * 0.05
      + Number(ov.vassalLoyaltyBonus || 0)
      - excess * VS.VASSAL_OVEREXT_LOYALTY_HIT
      - (powerRatio > 0.35 ? powerRatio * 9.5 : 0)
      + safeRng.float(-1.8, 1.4)
    );
    n.vassalLoyalty = clamp(n.vassalLoyalty + delta, 0, 100);
    if (n.vassalLoyalty < VS.VASSAL_REVOLT_LOYALTY) {
      n.vassalRevoltStreak += 1;
    } else {
      n.vassalRevoltStreak = 0;
    }
    if (!n.isPlayer && n.vassalRevoltStreak >= VS.VASSAL_REVOLT_STREAK && safeRng.chance(0.55)) {
      const oldIso = ov.iso3;
      if (ov.isPlayer) ov.pendingRevoltLost += 1;
      releaseVassal(geoState, n.idx);
      if (safeRng.chance(0.55)) n.blocId = null;
      geoState.revoltsThisYear += 1;
      geoState.totalRevolts += 1;
      if (ov.isPlayer || ov.powerRank <= 15 || n.powerRank <= 60) {
        emitNews(
          onNews,
          y,
          'vassal_revolt',
          'world.news.vassal_revolt',
          { actor: n.iso3, target: oldIso },
          { severity: 'major', actor: n.iso3, target: oldIso },
        );
      }
    }
  }

  // 2. Bloc cohesion (with sprawl cliff) & mean-reverting macro cycle wave (sim/geopolitics.py:1190-1208)
  const blocIds = Object.keys(geoState.blocs);
  for (let i = 0; i < blocIds.length; i += 1) {
    const b = geoState.blocs[blocIds[i]];
    if (!b.active) continue;
    const ld = geoState.nations[b.leaderIdx];
    if (!ld || ld.status !== 'active') continue;
    const cDelta = (
      (ld.prestige - 52) * 0.05
      + (ld.stability - 50) * 0.04
      + Number(ld.blocCohesionBonus || 0) * 0.35
      - Math.max(0, b.memberCount - GP.BLOC_SPRAWL_COHESION_START) * GP.BLOC_SPRAWL_COHESION_PEN
      + safeRng.float(-1.2, 1.2)
    );
    b.cohesion = clamp(b.cohesion + cDelta, 18, 98);
    if (GP.BLOC_MACRO_CYCLE_AMP > 0) {
      const driftC = (1 - b.cycleMult) * 0.05 + safeRng.float(-GP.BLOC_MACRO_CYCLE_AMP, GP.BLOC_MACRO_CYCLE_AMP);
      b.cycleMult = clamp(b.cycleMult + driftC, 0.72, 1.38);
    }
  }

  // 3. Organic non-aligned swing-state joining (sim/geopolitics.py:1210-1239)
  if (safeRng.chance(GP.AI_SWING_JOIN_PROB) && geoState.blocOrder.length > 0) {
    const swing = [];
    for (let i = 0; i < geoState.nations.length; i += 1) {
      const n = geoState.nations[i];
      if (n.status === 'active' && !n.isPlayer && n.blocId === null && n.overlordIdx < 0 && n.powerRank > 22) {
        swing.push(n);
      }
    }
    if (swing.length > 0) {
      const cand = safeRng.pick(swing);
      let bestBid = null;
      let bestScore = -1;
      const topN = Math.min(8, geoState.blocOrder.length);
      for (let i = 0; i < topN; i += 1) {
        const bid = geoState.blocOrder[i];
        const b = geoState.blocs[bid];
        if (!b || !b.active) continue;
        const ld = geoState.nations[b.leaderIdx];
        const dist = geo.distMatrix[cand.idx][ld.idx];
        const sameCont = geo.countries[cand.idx].continent === geo.countries[ld.idx].continent ? 1 : 0;
        const attractBonus = SIM_BLOCS_BY_ID[bid]?.attract_bonus ?? 0;
        const s = b.cohesion * 0.4 + b.gdpShare * 90 + sameCont * 18 + (1 - dist) * 20 + ld.prestige * 0.2 + attractBonus;
        if (s > bestScore) {
          bestScore = s;
          bestBid = bid;
        }
      }
      if (bestBid && bestScore > 62 && safeRng.chance(GP.AI_SWING_ACCEPT_PROB)) {
        cand.blocId = bestBid;
        cand.diplo = 'ally_bloc';
        if (cand.powerRank <= 55) {
          emitNews(
            onNews,
            y,
            'bloc_expand_join',
            'world.news.bloc_expand_join',
            { actor: cand.iso3, blocId: bestBid },
            { severity: 'minor', actor: cand.iso3, blocId: bestBid },
          );
        }
      }
    }
  }

  // 4. Great-power AI coups & military puppet strikes (sim/geopolitics.py:1242-1308)
  const powers = [];
  for (let i = 0; i < geoState.nations.length; i += 1) {
    const n = geoState.nations[i];
    if (
      n.status === 'active'
      && !n.isPlayer
      && n.overlordIdx < 0
      && n.powerRank > 0
      && n.powerRank <= 24
      && y >= n.actionCdUntil
    ) {
      powers.push(n);
    }
  }

  let opsDone = 0;
  for (let i = 0; i < powers.length; i += 1) {
    if (opsDone >= GP.AI_OPS_MAX_PER_YEAR) break;
    const att = powers[i];
    const vCur = (geoState.vassalsOf[att.idx] || []).length;
    if (vCur >= att.freeVassalSlots + 2) continue;
    const actProb = att.powerRank <= 8 ? GP.AI_ACT_PROB_TOP8 : GP.AI_ACT_PROB_OTHER;
    if (!safeRng.chance(actProb)) continue;

    const doStrike = y >= 2008 && Math.max(att.army, att.navy) >= 56 && safeRng.chance(GP.AI_STRIKE_RATIO);
    if (doStrike) {
      const { army: armyT, navy: navyT } = getMilitaryReachable(geoState, att.idx);
      const useNavy = (att.navy >= att.army && navyT.size > 0) || (armyT.size === 0 && navyT.size > 0);
      const pool = useNavy ? navyT : armyT;
      const cands = [];
      for (const ti of pool) {
        const tn = geoState.nations[ti];
        if (
          tn.status === 'active'
          && !isSameBlocOrVassal(geoState, att.idx, ti)
          && !wouldCreateCycle(geoState, att.idx, ti)
          && tn.powerScore < att.powerScore * 0.42
          && !tn.hasNukes
          && !(tn.isPlayer && y <= 2026)
          && !(tn.isPlayer && tn.diplo === 'isolation')
        ) {
          cands.push(tn);
        }
      }
      if (cands.length > 0) {
        cands.sort((a, b) => ((a.isPlayer ? 1 : 0) - (b.isPlayer ? 1 : 0)) || (a.powerScore - b.powerScore));
        const tg = safeRng.pick(cands.slice(0, Math.min(8, cands.length)));
        if (!(tg.isPlayer && !safeRng.chance(0.18))) {
          attemptMilitaryPuppetStrike(geoState, att.idx, tg.idx, useNavy ? 'navy' : 'army', safeRng, {
            isPlayerAction: false,
            onNews,
          });
          att.actionCdUntil = y + safeRng.int(GP.AI_OP_CD_MIN, GP.AI_OP_CD_MAX);
          opsDone += 1;
        }
      }
    } else {
      const cands = [];
      for (let j = 0; j < geoState.nations.length; j += 1) {
        const n = geoState.nations[j];
        if (
          n.status === 'active'
          && n.idx !== att.idx
          && n.overlordIdx !== att.idx
          && !wouldCreateCycle(geoState, att.idx, n.idx)
          && (
            GP.FORBID_INTRA_BLOC_COUPS
              ? !isSameBlocOrVassal(geoState, att.idx, n.idx)
              : (n.blocId !== att.blocId || n.overlordIdx >= 0)
          )
          && n.powerScore < att.powerScore * 0.48
          && !n.hasNukes
          && (n.stability < 62 || (n.overlordIdx >= 0 && n.vassalLoyalty < 48))
          && !(n.isPlayer && y <= 2026)
        ) {
          cands.push(n);
        }
      }
      if (cands.length > 0) {
        cands.sort((a, b) => (
          ((a.isPlayer ? 1 : 0) - (b.isPlayer ? 1 : 0))
          || ((a.stability + geo.distMatrix[att.idx][a.idx] * 40) - (b.stability + geo.distMatrix[att.idx][b.idx] * 40))
        ));
        const tg = safeRng.pick(cands.slice(0, Math.min(10, cands.length)));
        if (!(tg.isPlayer && !safeRng.chance(0.14))) {
          attemptCoupVassal(geoState, att.idx, tg.idx, safeRng, { isPlayerAction: false, onNews });
          att.actionCdUntil = y + safeRng.int(GP.AI_OP_CD_MIN, Math.max(GP.AI_OP_CD_MIN + 1, GP.AI_OP_CD_MAX - 1));
          opsDone += 1;
        }
      }
    }
  }

  // 5. Rising non-leader AI founding custom blocs (sim/geopolitics.py:1310-1331)
  if (
    y >= GP.AI_FOUND_BLOC_START_YEAR
    && geoState.customBlocsCreated < GP.AI_FOUND_BLOC_MAX_CUSTOM
    && safeRng.chance(GP.AI_FOUND_BLOC_PROB)
  ) {
    const risers = [];
    for (let i = 0; i < geoState.nations.length; i += 1) {
      const n = geoState.nations[i];
      if (
        n.status === 'active'
        && !n.isPlayer
        && n.overlordIdx < 0
        && n.powerRank > 0
        && n.powerRank <= 16
        && n.prestige >= 60
        && (
          n.blocId === null
          || (
            geoState.blocs[n.blocId]?.active
            && geoState.blocs[n.blocId].leaderIdx !== n.idx
            && geoState.blocs[n.blocId].cohesion <= GP.AI_SECEDE_MAX_COHESION
          )
        )
        && ((geoState.vassalsOf[n.idx] || []).length >= 2 || (n.gdp / Math.max(1, geoState.totalGlobalGdp)) >= 0.022)
      ) {
        risers.push(n);
      }
    }
    if (risers.length > 0) {
      risers.sort((a, b) => ((a.blocId === null ? 0 : 1) - (b.blocId === null ? 0 : 1)) || (a.powerRank - b.powerRank));
      const chosen = risers[0];
      if (chosen.blocId === null || safeRng.chance(GP.AI_SECEDE_ALLOW_PROB)) {
        const bid = foundNewBloc(geoState, chosen.idx, safeRng, { onNews, year: y });
        if (bid) customBlocsFounded += 1;
      }
    }
  }

  // 6. AI global singularity race (3 exclusive slots: AGI, Superhuman, Star Ark)
  if (includeSingularities && y >= SG.AI_SINGULARITY_START_YEAR) {
    for (const track of ['agi', 'superhuman']) {
      if ((track === 'agi' && geoState.singularityAgi !== null)
        || (track === 'superhuman' && geoState.singularitySuperhuman !== null)) {
        continue;
      }
      const otherHolder = track === 'agi' ? geoState.singularitySuperhuman : geoState.singularityAgi;
      const cands = [];
      for (let i = 0; i < geoState.nations.length; i += 1) {
        const n = geoState.nations[i];
        if (n.status === 'active' && !n.isPlayer && n.tech >= SG.AI_SINGULARITY_TECH_REQ && n.iso3 !== otherHolder) {
          cands.push(n);
        }
      }
      if (cands.length > 0 && safeRng.chance(SG.AI_SINGULARITY_PROB)) {
        cands.sort((a, b) => (
          -(a.tech + a.economy * 0.25 + (a.regime === 'technocracy' ? 10 : 0))
          + (b.tech + b.economy * 0.25 + (b.regime === 'technocracy' ? 10 : 0))
        ));
        const win = cands[0];
        win.singularityMult = safeRng.int(3, 6);
        if (track === 'agi') geoState.singularityAgi = win.iso3;
        else geoState.singularitySuperhuman = win.iso3;
        emitNews(
          onNews,
          y,
          'singularity_claim',
          track === 'agi' ? 'world.news.singularity_agi' : 'world.news.singularity_superhuman',
          { actor: win.iso3, blocId: win.blocId, track },
          { severity: 'headline', actor: win.iso3, blocId: win.blocId },
        );
      }
    }
  }
  if (includeSingularities && y >= SG.AI_STAR_ARK_START_YEAR && geoState.singularityStarArk === null) {
    const cands = [];
    for (let i = 0; i < geoState.nations.length; i += 1) {
      const n = geoState.nations[i];
      if (n.status === 'active' && !n.isPlayer && n.tech >= SG.AI_STAR_ARK_TECH_REQ) {
        cands.push(n);
      }
    }
    if (cands.length > 0 && safeRng.chance(SG.AI_STAR_ARK_PROB)) {
      cands.sort((a, b) => (-(a.tech + a.economy * 0.25) + (b.tech + b.economy * 0.25)));
      const win = cands[0];
      geoState.singularityStarArk = win.iso3;
      win.hasStarArk = true;
      win.wondersCount += 1;
      emitNews(
        onNews,
        y,
        'singularity_claim',
        'world.news.singularity_star_ark',
        { actor: win.iso3, blocId: win.blocId, track: 'star_ark' },
        { severity: 'headline', actor: win.iso3, blocId: win.blocId },
      );
    }
  }

  // 7. Refresh rankings & check leadership usurpation (USURP_STREAK = 2)
  refreshBlocRankings(geoState, y, onNews);
  const newUsurp = checkBlocLeadershipUsurpation(geoState, onNews);
  if (newUsurp > 0) {
    usurpations += newUsurp;
    rebuildVassalLists(geoState);
    refreshBlocRankings(geoState, y, onNews);
  }

  // 8. Natural decay of nuclear winter & doomsday clock
  if (geoState.nuclearWinter > 0) {
    geoState.nuclearWinter = Math.max(0, geoState.nuclearWinter - 0.35);
  }
  geoState.doomsdayClock = clamp(geoState.doomsdayClock - 0.12, 5, 100);

  return {
    warsThisYear: geoState.warsThisYear,
    coupsThisYear: geoState.coupsThisYear,
    usurpations,
    customBlocsFounded,
    revolts: geoState.revoltsThisYear,
  };
}

function emptyCost(overrides = {}) {
  return {
    treasury: 0,
    pc: 0,
    swiss: 0,
    debt: 0,
    ...overrides,
  };
}

function resolveTargetIdx(payload) {
  const geo = getWorldGeo();
  if (Number.isInteger(payload?.targetIdx)) return payload.targetIdx;
  if (typeof payload?.targetIso3 === 'string' && geo.idxByIso3[payload.targetIso3] !== undefined) {
    return geo.idxByIso3[payload.targetIso3];
  }
  return -1;
}

function buildLiveAttackerView(st, pn, mods) {
  const army = Number.isFinite(st.army) ? Number(st.army) : Number(pn.army);
  const navy = Number.isFinite(st.navy) ? Number(st.navy) : Number(pn.navy);
  const intel = Number.isFinite(st.intel) ? Number(st.intel) : Number(pn.intel);
  const military = Number.isFinite(st.military) ? Number(st.military) : Number(pn.military);
  const gdp = Number.isFinite(st.gdp) ? Number(st.gdp) : Number(pn.gdp);
  const stability = Number.isFinite(st.stability) ? Number(st.stability) : Number(pn.stability);
  const prestige = Number.isFinite(st.prestige) ? Number(st.prestige) : Number(pn.prestige);
  const hasNukes = typeof st.hasNukes === 'boolean' ? st.hasNukes : Boolean(pn.hasNukes);
  const coupBonus = mods.coup_bonus !== undefined ? Number(mods.coup_bonus || 0) : Number(pn.coupBonus || 0);
  const strikeBonus = mods.strike_bonus !== undefined ? Number(mods.strike_bonus || 0) : Number(pn.strikeBonus || 0);
  const landHopsBonus = mods.land_hops !== undefined
    ? Math.max(0, Math.trunc(Number(mods.land_hops || 0)))
    : Math.max(0, Math.trunc(Number(pn.landHopsBonus || 0)));
  return {
    ...pn,
    army,
    navy,
    intel,
    military,
    gdp,
    stability,
    prestige,
    hasNukes,
    coupBonus,
    strikeBonus,
    landHopsBonus,
  };
}

function syncPlayerToGeoNation(st, pn, mods, geoState) {
  const view = buildLiveAttackerView(st, pn, mods);
  pn.army = view.army;
  pn.navy = view.navy;
  pn.intel = view.intel;
  pn.military = view.military;
  pn.gdp = view.gdp;
  pn.stability = view.stability;
  pn.prestige = view.prestige;
  pn.hasNukes = view.hasNukes;
  pn.coupBonus = view.coupBonus;
  pn.strikeBonus = view.strikeBonus;
  pn.landHopsBonus = view.landHopsBonus;
  const geo = getWorldGeo();
  const rank = pn.powerRank > 0 ? pn.powerRank : geo.countries[pn.idx].initPowerRank;
  pn.freeVassalSlots = computeFreeVassalSlots(rank, mods);
  const year = Number(st.year ?? geoState.year ?? 2000);
  const vc = (geoState.vassalsOf[pn.idx] || []).filter((vi) => geoState.nations[vi]?.status === 'active').length;
  pn.powerScore = computeNationPowerV39(pn, year, vc);
}

function pickBestJoinBloc(geoState, meta) {
  const geo = getWorldGeo();
  let bestBid = null;
  let bestSc = -1;
  const topN = Math.min(6, geoState.blocOrder.length);
  for (let i = 0; i < topN; i += 1) {
    const bid = geoState.blocOrder[i];
    const b = geoState.blocs[bid];
    if (!b || !b.active) continue;
    const ld = geoState.nations[b.leaderIdx];
    const sameC = geo.countries[ld.idx].continent === meta.continent ? 1 : 0;
    const sc = b.gdpShare * 100 + b.cohesion * 0.35 + sameC * 14;
    if (sc > bestSc) {
      bestSc = sc;
      bestBid = bid;
    }
  }
  return bestBid;
}

function failCheck(reasonKey, extra = {}) {
  return {
    ok: false,
    reasonKey,
    cost: emptyCost(),
    warnings: [],
    previewProb: null,
    modeOptions: [],
    summitMode: null,
    ...extra,
  };
}

/**
 * Pure non-mutating precondition, cost, warning, and probability check for all 10 strategic actions.
 * Returns `{ ok, reasonKey, cost, warnings, previewProb, modeOptions, summitMode }`.
 */
export function canExecuteStrategicAction(actionId, st, geoState, payload = {}, cardMods = null) {
  if (!st || !geoState) return failCheck('action.reason.invalid_state');
  const geo = getWorldGeo();
  const pIdx = geo.idxByIso3[st.iso3];
  if (!isValidIdx(geoState, pIdx)) return failCheck('action.reason.invalid_state');
  const pn = geoState.nations[pIdx];
  const meta = geo.countries[pIdx];
  if (st.dead || pn.status !== 'active') return failCheck('action.reason.nation_inactive');

  const safePayload = payload || {};
  const isAi = Boolean(safePayload.isAi);
  const mods = extractMods(cardMods);
  const year = Number(st.year ?? geoState.year ?? 2000);
  const era = year < TL.ERA2_YEAR ? 1 : (year < TL.ERA3_YEAR ? 2 : 3);
  const treasury = Number(st.treasury || 0);
  const pc = Number(st.pc || 0);
  const swiss = Number(st.swissFund || 0);
  const debt = Number(st.cumulativeDebt || 0);
  const prestige = Number(st.prestige ?? pn.prestige ?? 0);
  const stability = Number(st.stability ?? pn.stability ?? 0);
  const actionCdUntil = Number(st.actionCooldownUntil || 0);
  const rank = pn.powerRank > 0 ? pn.powerRank : meta.initPowerRank;

  switch (actionId) {
    case 'break_free': {
      const cost = emptyCost({ pc: 3 });
      if (pn.overlordIdx < 0) return failCheck('action.reason.not_vassal', { cost });
      if (year < 2006) return failCheck('action.reason.too_early', { cost });
      const ov = geoState.nations[pn.overlordIdx];
      if (!ov) return failCheck('action.reason.not_vassal', { cost });
      const liveAtt = buildLiveAttackerView(st, pn, mods);
      const vc = (geoState.vassalsOf[pIdx] || []).length;
      const livePower = Math.max(pn.powerScore, computeNationPowerV39(liveAtt, year, vc));
      const condPower = livePower >= ov.powerScore * 0.28 && stability >= 55 && (!isAi || pc >= 4);
      const condWeakOv = ov.stability < 36;
      const condBuyout = year >= 2022 && treasury >= 35 && (!isAi || pc >= 4);
      if (!(condPower || condWeakOv || condBuyout)) {
        return failCheck('action.reason.break_free_not_ready', { cost });
      }
      if (pc < 3) return failCheck('action.reason.insufficient_pc', { cost });
      return { ok: true, reasonKey: null, cost, warnings: [], previewProb: 1, modeOptions: [], summitMode: null };
    }

    case 'join_bloc': {
      const cost = emptyCost({ pc: 2 });
      if (pn.overlordIdx >= 0) return failCheck('action.reason.is_vassal', { cost });
      if (pn.blocId !== null) return failCheck('action.reason.already_in_bloc', { cost });
      if (year < 2004) return failCheck('action.reason.too_early', { cost });
      const bid = safePayload.blocId ?? pickBestJoinBloc(geoState, meta);
      if (!bid || !geoState.blocs[bid]?.active) return failCheck('action.reason.invalid_bloc', { cost });
      if (prestige < 40) return failCheck('action.reason.insufficient_prestige', { cost });
      if (pc < 2) return failCheck('action.reason.insufficient_pc', { cost });
      return { ok: true, reasonKey: null, cost, warnings: [], previewProb: 1, modeOptions: [], summitMode: null };
    }

    case 'switch_bloc': {
      const cost = emptyCost({ pc: 3 });
      if (pn.overlordIdx >= 0) return failCheck('action.reason.is_vassal', { cost });
      if (!pn.blocId || !geoState.blocs[pn.blocId]?.active) return failCheck('action.reason.not_in_bloc', { cost });
      const curBloc = geoState.blocs[pn.blocId];
      if (curBloc.leaderIdx === pIdx) return failCheck('action.reason.is_bloc_leader', { cost });
      if (curBloc.rank < 3) return failCheck('action.reason.bloc_rank_too_high', { cost });
      if (year < 2036) return failCheck('action.reason.too_early', { cost });
      const bid = safePayload.blocId ?? geoState.blocOrder[0];
      if (!bid || bid === pn.blocId || !geoState.blocs[bid]?.active) {
        return failCheck('action.reason.invalid_bloc', { cost });
      }
      if (prestige < 52) return failCheck('action.reason.insufficient_prestige', { cost });
      if (pc < 3) return failCheck('action.reason.insufficient_pc', { cost });
      return { ok: true, reasonKey: null, cost, warnings: [], previewProb: 1, modeOptions: [], summitMode: null };
    }

    case 'bloc_summit': {
      if (pn.overlordIdx >= 0) return failCheck('action.reason.is_vassal');
      if (!pn.blocId || !geoState.blocs[pn.blocId]?.active) return failCheck('action.reason.not_in_bloc');
      const pb = geoState.blocs[pn.blocId];
      let membersNow = 0;
      for (let i = 0; i < geoState.nations.length; i += 1) {
        const n = geoState.nations[i];
        if (n.status === 'active' && n.blocId === pb.id) membersNow += 1;
      }
      const summitMode = (membersNow >= 36 || pb.cohesion < 74) ? 'integrate' : 'recruit';
      const cost = emptyCost({ treasury: summitMode === 'integrate' ? 8 : 9, pc: 2 });
      const blocLaneCount = Number(cardMods?.laneCounts?.bloc || 0);
      const previewProb = summitMode === 'integrate'
        ? 1
        : clamp(0.46 + (prestige - 48) * 0.008 + blocLaneCount * 0.07, 0.28, 0.92);

      if (year < actionCdUntil) return failCheck('action.reason.on_cooldown', { cost, previewProb, summitMode });
      if (prestige < 48) return failCheck('action.reason.insufficient_prestige', { cost, previewProb, summitMode });
      if (summitMode === 'recruit') {
        const explicitIdx = resolveTargetIdx(safePayload);
        if (safePayload.targetIdx !== undefined || safePayload.targetIso3 !== undefined) {
          const tn = isValidIdx(geoState, explicitIdx) ? geoState.nations[explicitIdx] : null;
          if (!tn || tn.status !== 'active' || tn.idx === pIdx || tn.blocId !== null || tn.overlordIdx >= 0) {
            return failCheck('action.reason.invalid_target', { cost, previewProb, summitMode });
          }
        } else {
          const hasSwing = geoState.nations.some(
            (n) => n.status === 'active' && n.idx !== pIdx && !n.isPlayer && n.blocId === null && n.overlordIdx < 0,
          );
          if (!hasSwing) {
            return failCheck('action.reason.no_swing_targets', { cost, previewProb, summitMode });
          }
        }
      }
      const reqTreasury = isAi ? Math.max(14, cost.treasury) : cost.treasury;
      if (treasury < reqTreasury) return failCheck('action.reason.insufficient_treasury', { cost, previewProb, summitMode });
      if (pc < 2) return failCheck('action.reason.insufficient_pc', { cost, previewProb, summitMode });
      return { ok: true, reasonKey: null, cost, warnings: [], previewProb, modeOptions: [summitMode], summitMode };
    }

    case 'found_bloc': {
      const cost = emptyCost({ pc: 3 });
      if (pn.overlordIdx >= 0) return failCheck('action.reason.is_vassal', { cost });
      if (pn.blocId && geoState.blocs[pn.blocId]?.active && geoState.blocs[pn.blocId].leaderIdx === pIdx) {
        return failCheck('action.reason.already_bloc_leader', { cost });
      }
      const force = Boolean(safePayload.force);
      if (year < 2016 && !force) return failCheck('action.reason.too_early', { cost });
      const activeCount = Object.values(geoState.blocs).filter((b) => b.active).length;
      if (activeCount >= GP.MAX_ACTIVE_BLOCS && !force) {
        return failCheck('action.reason.max_blocs_reached', { cost });
      }
      const gdpShare = Number(st.gdp ?? pn.gdp) / Math.max(1, geoState.totalGlobalGdp);
      const vCount = (geoState.vassalsOf[pIdx] || []).length;
      const hasFoundFlag = hasEntry(st.flags, 'found_bloc');
      const qualifies = (
        (rank <= 18 && prestige >= 58 && (vCount >= 2 || gdpShare >= 0.018))
        || (hasFoundFlag && (rank <= 45 || prestige >= 66))
      );
      if (!qualifies && !force) return failCheck('action.reason.found_bloc_requirements', { cost });
      if (pc < 3) return failCheck('action.reason.insufficient_pc', { cost });
      return { ok: true, reasonKey: null, cost, warnings: [], previewProb: 1, modeOptions: [], summitMode: null };
    }

    case 'mediate': {
      const cost = emptyCost({ pc: 2 });
      const previewProb = clamp(
        0.32 + Number(mods.mediation_bonus || 0) + (prestige - 50) * 0.005,
        0.15,
        0.88,
      );
      if ((geoState.warsThisYear + geoState.coupsThisYear) <= 0) {
        return failCheck('action.reason.no_active_conflicts', { cost, previewProb });
      }
      if (year < actionCdUntil) return failCheck('action.reason.on_cooldown', { cost, previewProb });
      if (prestige < 45) return failCheck('action.reason.insufficient_prestige', { cost, previewProb });
      if (pc < 2) return failCheck('action.reason.insufficient_pc', { cost, previewProb });
      return { ok: true, reasonKey: null, cost, warnings: [], previewProb, modeOptions: [], summitMode: null };
    }

    case 'military_strike': {
      const cost = emptyCost({ treasury: VS.VASSAL_BASE_STRIKE_COST_TREASURY, pc: 2 });
      if (pn.overlordIdx >= 0) return failCheck('action.reason.is_vassal', { cost });
      if (year < actionCdUntil) return failCheck('action.reason.on_cooldown', { cost });
      const tgIdx = resolveTargetIdx(safePayload);
      if (!isValidIdx(geoState, tgIdx) || tgIdx === pIdx || geoState.nations[tgIdx].status !== 'active') {
        return failCheck('action.reason.invalid_target', { cost });
      }
      const tg = geoState.nations[tgIdx];
      if (tg.overlordIdx === pIdx) return failCheck('action.reason.already_vassal', { cost });
      if (wouldCreateCycle(geoState, pIdx, tgIdx)) return failCheck('action.reason.vassal_cycle', { cost });
      if (isSameBlocOrVassal(geoState, pIdx, tgIdx)) return failCheck('action.reason.same_bloc', { cost });

      const liveAtt = buildLiveAttackerView(st, pn, mods);
      const navySet = getNavyReachable(geoState, pIdx, liveAtt.navy);
      const armySet = getArmyReachable(geoState, pIdx, liveAtt.landHopsBonus, liveAtt.army, true);
      const modeOptions = [];
      if (navySet.has(tgIdx)) modeOptions.push('navy');
      if (armySet.has(tgIdx)) modeOptions.push('army');
      if (modeOptions.length === 0) return failCheck('action.reason.unreachable', { cost });

      let chosenMode;
      if (safePayload.mode === 'navy' || safePayload.mode === 'army') {
        if (!modeOptions.includes(safePayload.mode)) {
          return failCheck('action.reason.mode_unreachable', { cost, modeOptions });
        }
        chosenMode = safePayload.mode;
      } else {
        chosenMode = (modeOptions.includes('navy') && (!modeOptions.includes('army') || liveAtt.navy >= liveAtt.army))
          ? 'navy'
          : 'army';
      }

      const previewProb = computeStrikeMarginAndProb(geoState, liveAtt, pIdx, tg, tgIdx, chosenMode).prob;
      const curVassals = (geoState.vassalsOf[pIdx] || []).filter((vi) => geoState.nations[vi]?.status === 'active').length;
      const freeSlots = computeFreeVassalSlots(rank, mods);
      const livePower = computeNationPowerV39(liveAtt, year, curVassals);

      const warnings = [];
      if (tg.hasNukes) {
        if (isAi) return failCheck('action.reason.ai_avoid_nuclear', { cost, previewProb, modeOptions });
        warnings.push('nuclear_risk');
      }
      if (curVassals >= freeSlots) {
        if (isAi && curVassals >= freeSlots + 2) {
          return failCheck('action.reason.ai_over_vassal_cap', { cost, previewProb, modeOptions });
        }
        warnings.push('over_vassal_cap');
      }
      if (previewProb < 0.35 || tg.powerScore >= livePower * 0.72) {
        if (isAi && tg.powerScore >= livePower * 0.72) {
          return failCheck('action.reason.ai_target_too_strong', { cost, previewProb, modeOptions });
        }
        warnings.push('low_odds');
      }

      const reqTreasury = isAi ? (cost.treasury + 8) : cost.treasury;
      if (treasury < reqTreasury) {
        return failCheck('action.reason.insufficient_treasury', { cost, warnings, previewProb, modeOptions });
      }
      if (pc < 2) {
        return failCheck('action.reason.insufficient_pc', { cost, warnings, previewProb, modeOptions });
      }
      return { ok: true, reasonKey: null, cost, warnings, previewProb, modeOptions, summitMode: null };
    }

    case 'coup_vassal': {
      const swissCdUntil = Number(st.swissCooldownUntil || 0);
      const canSwiss = swiss >= VS.VASSAL_BASE_COUP_COST_SWISS && year >= swissCdUntil;
      const reqTr = isAi ? (VS.VASSAL_BASE_COUP_COST_TREASURY + 8) : VS.VASSAL_BASE_COUP_COST_TREASURY;
      const canTreasury = treasury >= reqTr;
      const modeOptions = [];
      if (canSwiss) modeOptions.push('swiss');
      if (canTreasury) modeOptions.push('treasury');

      let payWith = safePayload.payWith;
      if (payWith !== 'swiss' && payWith !== 'treasury') {
        payWith = canSwiss ? 'swiss' : 'treasury';
      }
      const cost = payWith === 'swiss'
        ? emptyCost({ swiss: VS.VASSAL_BASE_COUP_COST_SWISS, pc: 2 })
        : emptyCost({ treasury: VS.VASSAL_BASE_COUP_COST_TREASURY, pc: 2 });

      if (pn.overlordIdx >= 0) return failCheck('action.reason.is_vassal', { cost, modeOptions });
      if (year < actionCdUntil) return failCheck('action.reason.on_cooldown', { cost, modeOptions });
      const tgIdx = resolveTargetIdx(safePayload);
      if (!isValidIdx(geoState, tgIdx) || tgIdx === pIdx || geoState.nations[tgIdx].status !== 'active') {
        return failCheck('action.reason.invalid_target', { cost, modeOptions });
      }
      const tg = geoState.nations[tgIdx];
      if (tg.overlordIdx === pIdx) return failCheck('action.reason.already_vassal', { cost, modeOptions });
      if (wouldCreateCycle(geoState, pIdx, tgIdx)) return failCheck('action.reason.vassal_cycle', { cost, modeOptions });
      if (GP.FORBID_INTRA_BLOC_COUPS && isSameBlocOrVassal(geoState, pIdx, tgIdx)) {
        return failCheck('action.reason.same_bloc', { cost, modeOptions });
      }

      const liveAtt = buildLiveAttackerView(st, pn, mods);
      const previewProb = computeCoupProbInternal(geoState, liveAtt, pIdx, tg, tgIdx);
      const curVassals = (geoState.vassalsOf[pIdx] || []).filter((vi) => geoState.nations[vi]?.status === 'active').length;
      const freeSlots = computeFreeVassalSlots(rank, mods);
      const livePower = computeNationPowerV39(liveAtt, year, curVassals);

      const warnings = [];
      if (tg.hasNukes) {
        if (isAi) return failCheck('action.reason.ai_avoid_nuclear', { cost, previewProb, modeOptions });
        warnings.push('nuclear_risk');
      }
      if (curVassals >= freeSlots) {
        if (isAi && curVassals >= freeSlots + 2) {
          return failCheck('action.reason.ai_over_vassal_cap', { cost, previewProb, modeOptions });
        }
        warnings.push('over_vassal_cap');
      }
      if (previewProb < 0.25 || tg.powerScore >= livePower * 0.85) {
        if (isAi && tg.powerScore >= livePower * 0.85) {
          return failCheck('action.reason.ai_target_too_strong', { cost, previewProb, modeOptions });
        }
        warnings.push('low_odds');
      }

      if (payWith === 'swiss') {
        if (year < swissCdUntil) {
          return failCheck('action.reason.swiss_cooldown', { cost, warnings, previewProb, modeOptions });
        }
        if (swiss < VS.VASSAL_BASE_COUP_COST_SWISS) {
          return failCheck('action.reason.insufficient_swiss', { cost, warnings, previewProb, modeOptions });
        }
      } else if (!canTreasury) {
        return failCheck('action.reason.insufficient_treasury', { cost, warnings, previewProb, modeOptions });
      }
      if (pc < 2) {
        return failCheck('action.reason.insufficient_pc', { cost, warnings, previewProb, modeOptions });
      }
      return { ok: true, reasonKey: null, cost, warnings, previewProb, modeOptions, summitMode: null };
    }

    case 'issue_bond': {
      const cost = emptyCost({ debt: 48 });
      const bondCdUntil = Number(st.bondCooldownUntil || 0);
      const warnings = (debt + 48 > 120) ? ['high_debt_risk'] : [];
      if (year < 2022) return failCheck('action.reason.too_early', { cost, warnings });
      if (year < bondCdUntil) return failCheck('action.reason.on_cooldown', { cost, warnings });
      if (debt >= 195) return failCheck('action.reason.debt_too_high', { cost, warnings });
      return { ok: true, reasonKey: null, cost, warnings, previewProb: 1, modeOptions: [], summitMode: null };
    }

    case 'sovereign_sink': {
      if (!FI.SINK_ENABLED) return failCheck('action.reason.disabled');
      const axis = safePayload.axis || 'economic';
      if (!SINK_AXIS_SET.has(axis)) return failCheck('action.reason.invalid_axis');
      if (year < FI.SINK_MIN_YEAR) return failCheck('action.reason.too_early');

      const sinkCdUntil = Number(st.sinkCooldownUntil || 0);
      const cdReady = (year >= sinkCdUntil) || (treasury >= 445 && year >= sinkCdUntil - 3);
      if (!cdReady) return failCheck('action.reason.on_cooldown');

      const eraSinkThr = era < 3 ? FI.SINK_ERA2_THRESHOLD : FI.SINK_TREASURY_THRESHOLD;
      const eraSinkFloor = era < 3 ? FI.SINK_ERA2_FLOOR : FI.SINK_RESERVE_FLOOR;
      const picks = st.picksByPillar || {};
      const allMaxed = PILLAR_KEYS.every((pk) => Number(picks[pk] || 0) >= DR.DRAFT_MAX_PICKS_PER_PILLAR);
      const trigThr = eraSinkThr * (allMaxed ? 0.90 : 1.0);
      if (treasury < trigThr) return failCheck('action.reason.below_sink_threshold');

      const candW = SINK_WONDERS[axis] || SINK_WONDERS.fallback;
      const totalWonders = countEntries(st.wonders) + (st.activeProject ? 1 : 0);
      const alreadyHasW = hasEntry(st.wonders, candW) || (st.activeProject?.wonderId === candW);
      const canBuildWonder = (
        year >= 2042
        && totalWonders < UP.WONDER_MAX_QUOTA
        && !alreadyHasW
        && treasury >= FI.SINK_WONDER_BUILD_COST
      );

      const fracNow = treasury >= 445 ? 0.34 : FI.SINK_FRACTION;
      const rawSpend = Math.max(FI.SINK_COST, treasury * fracNow);
      const fundSpend = round2(Math.min(rawSpend, Math.max(0, treasury - eraSinkFloor)));
      const canFund = fundSpend >= 24;

      const modeOptions = [];
      if (canBuildWonder) modeOptions.push('wonder');
      if (canFund) modeOptions.push('fund');

      let chosenSinkMode;
      if (safePayload.sinkMode === 'wonder') {
        if (!canBuildWonder) return failCheck('action.reason.wonder_unavailable', { modeOptions });
        chosenSinkMode = 'wonder';
      } else if (safePayload.sinkMode === 'fund') {
        if (!canFund) return failCheck('action.reason.sink_spend_too_low', { modeOptions });
        chosenSinkMode = 'fund';
      } else if (canBuildWonder) {
        chosenSinkMode = 'wonder';
      } else if (canFund) {
        chosenSinkMode = 'fund';
      } else {
        return failCheck('action.reason.sink_spend_too_low', { modeOptions });
      }

      const cost = chosenSinkMode === 'wonder'
        ? emptyCost({ treasury: FI.SINK_WONDER_BUILD_COST, pc: 1 })
        : emptyCost({ treasury: fundSpend, pc: 0 });

      if ((chosenSinkMode === 'wonder' || isAi) && pc < 1) {
        return failCheck('action.reason.insufficient_pc', { cost, modeOptions });
      }
      return { ok: true, reasonKey: null, cost, warnings: [], previewProb: 1, modeOptions, summitMode: null };
    }

    default:
      return failCheck('action.reason.unknown_action');
  }
}

function recordSpend(st, year, amount) {
  if (!st.victoryAcc || amount <= 0) return;
  st.victoryAcc.fiscalSpentSum = Number(st.victoryAcc.fiscalSpentSum || 0) + amount;
  if (year >= TL.ERA3_YEAR) {
    st.victoryAcc.era3SpentSum = Number(st.victoryAcc.era3SpentSum || 0) + amount;
  }
}

function recordEra3Inflow(st, year, amount) {
  if (!st.victoryAcc || amount <= 0 || year < TL.ERA3_YEAR) return;
  st.victoryAcc.era3InflowSum = Number(st.victoryAcc.era3InflowSum || 0) + amount;
}

/**
 * Validate and execute one of the 10 strategic / fiscal actions.
 * Returns `{ ok, reasonKey, outcome, logKey, logVars, deltas, playerNuked }`.
 */
export function executeStrategicAction(actionId, st, geoState, payload = {}, rng = null, onNews = null, cardMods = null) {
  const check = canExecuteStrategicAction(actionId, st, geoState, payload, cardMods);
  if (!check.ok) {
    return {
      ok: false,
      reasonKey: check.reasonKey,
      outcome: 'rejected',
      logKey: null,
      logVars: {},
      deltas: {},
      playerNuked: false,
    };
  }

  const safeRng = ensureRng(rng);
  const safePayload = payload || {};
  const mods = extractMods(cardMods);
  const geo = getWorldGeo();
  const pIdx = geo.idxByIso3[st.iso3];
  const pn = geoState.nations[pIdx];
  const meta = geo.countries[pIdx];
  const year = Number(st.year ?? geoState.year ?? 2000);
  const techCap = year < TL.ERA2_YEAR ? 100 : 200;
  geoState.year = year;

  switch (actionId) {
    case 'break_free': {
      const oldOverlord = geoState.nations[pn.overlordIdx].iso3;
      releaseVassal(geoState, pIdx);
      st.pc = Number(st.pc || 0) - 3;
      st.prestige = clamp(Number(st.prestige || 0) + 4, 0, 100);
      pn.prestige = st.prestige;
      emitNews(
        onNews,
        year,
        'break_free',
        'world.news.break_free',
        { actor: st.iso3, oldOverlord },
        { severity: 'major', actor: st.iso3, target: oldOverlord },
      );
      return {
        ok: true,
        reasonKey: null,
        outcome: 'success',
        logKey: 'action.log.break_free',
        logVars: { oldOverlord },
        deltas: { pc: -3, prestige: 4 },
        playerNuked: false,
      };
    }

    case 'join_bloc': {
      const bid = safePayload.blocId ?? pickBestJoinBloc(geoState, meta);
      pn.blocId = bid;
      propagateBlocToVassalSubtree(geoState, pIdx, bid);
      st.pc = Number(st.pc || 0) - 2;
      emitNews(
        onNews,
        year,
        'bloc_expand_join',
        'world.news.bloc_expand_join',
        { actor: st.iso3, blocId: bid },
        { severity: 'minor', actor: st.iso3, blocId: bid },
      );
      return {
        ok: true,
        reasonKey: null,
        outcome: 'success',
        logKey: 'action.log.join_bloc',
        logVars: { blocId: bid },
        deltas: { pc: -2 },
        playerNuked: false,
      };
    }

    case 'switch_bloc': {
      const oldBlocId = pn.blocId;
      const bid = safePayload.blocId ?? geoState.blocOrder[0];
      pn.blocId = bid;
      propagateBlocToVassalSubtree(geoState, pIdx, bid);
      st.pc = Number(st.pc || 0) - 3;
      emitNews(
        onNews,
        year,
        'bloc_switch',
        'world.news.bloc_switch',
        { actor: st.iso3, oldBlocId, blocId: bid },
        { severity: 'major', actor: st.iso3, blocId: bid },
      );
      return {
        ok: true,
        reasonKey: null,
        outcome: 'success',
        logKey: 'action.log.switch_bloc',
        logVars: { oldBlocId, blocId: bid },
        deltas: { pc: -3 },
        playerNuked: false,
      };
    }

    case 'bloc_summit': {
      const pb = geoState.blocs[pn.blocId];
      const spend = check.cost.treasury;
      st.treasury = Number(st.treasury || 0) - spend;
      st.pc = Number(st.pc || 0) - 2;
      recordSpend(st, year, spend);
      st.actionCooldownUntil = year + VS.ACTION_COOLDOWN_YEARS;

      if (check.summitMode === 'integrate') {
        const members = geoState.nations.filter((n) => n.status === 'active' && n.blocId === pb.id).length;
        pb.cohesion = clamp(pb.cohesion + 5.5, 0, 98);
        st.prestige = clamp(Number(st.prestige || 0) + 1.8, 0, 100);
        pn.prestige = st.prestige;
        emitNews(
          onNews,
          year,
          'bloc_summit',
          'world.news.bloc_summit_integrate',
          { actor: st.iso3, blocId: pb.id, members, cohesion: Math.round(pb.cohesion) },
          { severity: 'minor', actor: st.iso3, blocId: pb.id },
        );
        return {
          ok: true,
          reasonKey: null,
          outcome: 'integrated',
          logKey: 'action.log.bloc_summit_integrate',
          logVars: { blocId: pb.id, members, cohesion: Math.round(pb.cohesion) },
          deltas: { treasury: -spend, pc: -2, cohesion: 5.5, prestige: 1.8 },
          playerNuked: false,
        };
      }

      const explicitIdx = resolveTargetIdx(safePayload);
      let cand;
      if (isValidIdx(geoState, explicitIdx)) {
        cand = geoState.nations[explicitIdx];
      } else {
        const swing = geoState.nations.filter(
          (n) => n.status === 'active' && n.idx !== pIdx && !n.isPlayer && n.blocId === null && n.overlordIdx < 0,
        );
        swing.sort((a, b) => (
          -(a.powerScore * (geo.countries[a.idx].continent === meta.continent ? 1.25 : 0.85))
          + (b.powerScore * (geo.countries[b.idx].continent === meta.continent ? 1.25 : 0.85))
        ));
        cand = safeRng.pick(swing.slice(0, Math.min(6, swing.length)));
      }

      const recruited = Boolean(cand) && safeRng.chance(check.previewProb);
      if (recruited) {
        cand.blocId = pb.id;
        cand.diplo = 'ally_bloc';
        pb.cohesion = clamp(pb.cohesion + 3, 0, 98);
        st.prestige = clamp(Number(st.prestige || 0) + 2, 0, 100);
        pn.prestige = st.prestige;
        emitNews(
          onNews,
          year,
          'bloc_summit',
          'world.news.bloc_summit_recruit',
          { actor: st.iso3, target: cand.iso3, blocId: pb.id },
          { severity: 'minor', actor: st.iso3, target: cand.iso3, blocId: pb.id },
        );
        return {
          ok: true,
          reasonKey: null,
          outcome: 'success',
          logKey: 'action.log.bloc_summit_recruit_win',
          logVars: { target: cand.iso3, blocId: pb.id, prob: Math.round(check.previewProb * 100) },
          deltas: { treasury: -spend, pc: -2, cohesion: 3, prestige: 2 },
          playerNuked: false,
        };
      }
      return {
        ok: true,
        reasonKey: null,
        outcome: 'failed',
        logKey: 'action.log.bloc_summit_recruit_fail',
        logVars: { target: cand?.iso3 || '', blocId: pb.id, prob: Math.round(check.previewProb * 100) },
        deltas: { treasury: -spend, pc: -2 },
        playerNuked: false,
      };
    }

    case 'found_bloc': {
      syncPlayerToGeoNation(st, pn, mods, geoState);
      const bid = foundNewBloc(geoState, pIdx, safeRng, {
        force: Boolean(safePayload.force),
        customNameIndex: safePayload.customNameIndex ?? null,
        onNews,
        year,
      });
      if (!bid) {
        return {
          ok: false,
          reasonKey: 'action.reason.max_blocs_reached',
          outcome: 'rejected',
          logKey: null,
          logVars: {},
          deltas: {},
          playerNuked: false,
        };
      }
      st.pc = Number(st.pc || 0) - 3;
      st.customBlocFounded = true;
      return {
        ok: true,
        reasonKey: null,
        outcome: 'success',
        logKey: 'action.log.found_bloc',
        logVars: { blocId: bid },
        deltas: { pc: -3 },
        playerNuked: false,
      };
    }

    case 'mediate': {
      st.pc = Number(st.pc || 0) - 2;
      st.actionCooldownUntil = year + VS.ACTION_COOLDOWN_YEARS;
      if (safeRng.chance(check.previewProb)) {
        if (st.victoryAcc) st.victoryAcc.mediations = Number(st.victoryAcc.mediations || 0) + 1;
        st.prestige = clamp(Number(st.prestige || 0) + 3.5, 0, 100);
        st.treasury = Number(st.treasury || 0) + 6.5;
        recordEra3Inflow(st, year, 6.5);
        st.happiness = clamp(Number(st.happiness || 0) + 1.0, 0, 100);
        pn.prestige = st.prestige;
        pn.happiness = st.happiness;
        let cohDelta = 0;
        if (pn.blocId && geoState.blocs[pn.blocId]?.active) {
          geoState.blocs[pn.blocId].cohesion = clamp(geoState.blocs[pn.blocId].cohesion + 2.2, 0, 98);
          cohDelta = 2.2;
        }
        emitNews(
          onNews,
          year,
          'mediate',
          'world.news.mediate_success',
          { actor: st.iso3, count: st.victoryAcc?.mediations ?? 1 },
          { severity: 'minor', actor: st.iso3, blocId: pn.blocId },
        );
        return {
          ok: true,
          reasonKey: null,
          outcome: 'success',
          logKey: 'action.log.mediate_success',
          logVars: { count: st.victoryAcc?.mediations ?? 1, prob: Math.round(check.previewProb * 100) },
          deltas: { pc: -2, prestige: 3.5, treasury: 6.5, happiness: 1.0, cohesion: cohDelta },
          playerNuked: false,
        };
      }
      return {
        ok: true,
        reasonKey: null,
        outcome: 'failed',
        logKey: 'action.log.mediate_fail',
        logVars: { prob: Math.round(check.previewProb * 100) },
        deltas: { pc: -2 },
        playerNuked: false,
      };
    }

    case 'military_strike': {
      syncPlayerToGeoNation(st, pn, mods, geoState);
      const tgIdx = resolveTargetIdx(safePayload);
      const tg = geoState.nations[tgIdx];
      const chosenMode = (safePayload.mode === 'navy' || safePayload.mode === 'army')
        ? safePayload.mode
        : ((check.modeOptions.includes('navy') && (!check.modeOptions.includes('army') || pn.navy >= pn.army))
          ? 'navy'
          : 'army');

      const spend = VS.VASSAL_BASE_STRIKE_COST_TREASURY;
      st.treasury = Number(st.treasury || 0) - spend;
      st.pc = Number(st.pc || 0) - 2;
      recordSpend(st, year, spend);
      st.actionCooldownUntil = year + VS.ACTION_COOLDOWN_YEARS;

      const strikeRes = attemptMilitaryPuppetStrike(geoState, pIdx, tgIdx, chosenMode, safeRng, {
        isPlayerAction: true,
        onNews,
      });

      if (strikeRes.playerNuked) {
        st.dead = true;
        st.deathReason = 'nuked';
        return {
          ok: true,
          reasonKey: null,
          outcome: 'nuked',
          logKey: 'action.log.military_strike_nuked',
          logVars: { target: tg.iso3, mode: chosenMode, prob: Math.round(strikeRes.prob * 100) },
          deltas: { treasury: -spend, pc: -2 },
          playerNuked: true,
        };
      }

      if (strikeRes.ok) {
        if (st.victoryAcc) st.victoryAcc.puppetsWonWar = Number(st.victoryAcc.puppetsWonWar || 0) + 1;
        st.treasury += VS.STRIKE_LOOT_TREASURY;
        recordEra3Inflow(st, year, VS.STRIKE_LOOT_TREASURY);
        const dStab = -(VS.STRIKE_EXHAUST_STAB + (chosenMode === 'army' ? 1.1 : 0));
        const dHappy = -((VS.STRIKE_EXHAUST_STAB + (chosenMode === 'army' ? 0.8 : 0)) * 0.65);
        st.prestige = clamp(Number(st.prestige || 0) - 2.2, 0, 100);
        st.stability = clamp(Number(st.stability || 0) + dStab, 0, 100);
        st.happiness = clamp(Number(st.happiness || 0) + dHappy, 0, 100);
        pn.prestige = st.prestige;
        pn.stability = st.stability;
        pn.happiness = st.happiness;
        return {
          ok: true,
          reasonKey: null,
          outcome: 'success',
          logKey: 'action.log.military_strike_win',
          logVars: {
            target: tg.iso3,
            mode: chosenMode,
            loot: VS.STRIKE_LOOT_TREASURY,
            prob: Math.round(strikeRes.prob * 100),
            vassals: geoState.vassalsOf[pIdx].length,
          },
          deltas: {
            treasury: VS.STRIKE_LOOT_TREASURY - spend,
            pc: -2,
            prestige: -2.2,
            stability: dStab,
            happiness: dHappy,
          },
          playerNuked: false,
        };
      }

      const dStab = -(2.4 + VS.STRIKE_EXHAUST_STAB * 0.7);
      st.stability = clamp(Number(st.stability || 0) + dStab, 0, 100);
      st.happiness = clamp(Number(st.happiness || 0) - 1.8, 0, 100);
      st.prestige = clamp(Number(st.prestige || 0) - 3.0, 0, 100);
      pn.stability = st.stability;
      pn.happiness = st.happiness;
      pn.prestige = st.prestige;
      return {
        ok: true,
        reasonKey: null,
        outcome: 'failed',
        logKey: 'action.log.military_strike_fail',
        logVars: { target: tg.iso3, mode: chosenMode, prob: Math.round(strikeRes.prob * 100) },
        deltas: { treasury: -spend, pc: -2, prestige: -3.0, stability: dStab, happiness: -1.8 },
        playerNuked: false,
      };
    }

    case 'coup_vassal': {
      syncPlayerToGeoNation(st, pn, mods, geoState);
      const tgIdx = resolveTargetIdx(safePayload);
      const tg = geoState.nations[tgIdx];
      const useSwiss = check.cost.swiss > 0;
      const payWith = useSwiss ? 'swiss' : 'treasury';

      if (useSwiss) {
        st.swissFund = Number(st.swissFund || 0) - VS.VASSAL_BASE_COUP_COST_SWISS;
        st.swissCooldownUntil = year + FI.SWISS_COOLDOWN_YEARS;
        if (Array.isArray(st.secretLedger)) {
          st.secretLedger.push({
            year,
            kind: 'coup_vassal',
            target: tg.iso3,
            amount: VS.VASSAL_BASE_COUP_COST_SWISS,
          });
        }
      } else {
        st.treasury = Number(st.treasury || 0) - VS.VASSAL_BASE_COUP_COST_TREASURY;
        recordSpend(st, year, VS.VASSAL_BASE_COUP_COST_TREASURY);
      }
      st.pc = Number(st.pc || 0) - 2;
      st.actionCooldownUntil = year + VS.ACTION_COOLDOWN_YEARS;

      const coupRes = attemptCoupVassal(geoState, pIdx, tgIdx, safeRng, {
        isPlayerAction: true,
        onNews,
      });

      if (coupRes.ok) {
        if (st.victoryAcc) st.victoryAcc.coupsSucceeded = Number(st.victoryAcc.coupsSucceeded || 0) + 1;
        st.treasury = Number(st.treasury || 0) + VS.COUP_LOOT_TREASURY;
        recordEra3Inflow(st, year, VS.COUP_LOOT_TREASURY);
        st.swissFund = Number(st.swissFund || 0) + VS.COUP_LOOT_SWISS;
        const dStab = -VS.COUP_BLOWBACK_STAB;
        const dHappy = -(VS.COUP_BLOWBACK_STAB * 0.6);
        st.prestige = clamp(Number(st.prestige || 0) - 1.6, 0, 100);
        st.stability = clamp(Number(st.stability || 0) + dStab, 0, 100);
        st.happiness = clamp(Number(st.happiness || 0) + dHappy, 0, 100);
        pn.prestige = st.prestige;
        pn.stability = st.stability;
        pn.happiness = st.happiness;
        return {
          ok: true,
          reasonKey: null,
          outcome: 'success',
          logKey: 'action.log.coup_vassal_win',
          logVars: {
            target: tg.iso3,
            payWith,
            lootTreasury: VS.COUP_LOOT_TREASURY,
            lootSwiss: VS.COUP_LOOT_SWISS,
            prob: Math.round(coupRes.prob * 100),
            vassals: geoState.vassalsOf[pIdx].length,
          },
          deltas: {
            treasury: (useSwiss ? 0 : -VS.VASSAL_BASE_COUP_COST_TREASURY) + VS.COUP_LOOT_TREASURY,
            swiss: (useSwiss ? -VS.VASSAL_BASE_COUP_COST_SWISS : 0) + VS.COUP_LOOT_SWISS,
            pc: -2,
            prestige: -1.6,
            stability: dStab,
            happiness: dHappy,
          },
          playerNuked: false,
        };
      }

      const dStab = -(VS.COUP_BLOWBACK_STAB * 1.15);
      st.prestige = clamp(Number(st.prestige || 0) - 2.2, 0, 100);
      st.stability = clamp(Number(st.stability || 0) + dStab, 0, 100);
      st.happiness = clamp(Number(st.happiness || 0) - 1.2, 0, 100);
      pn.prestige = st.prestige;
      pn.stability = st.stability;
      pn.happiness = st.happiness;
      return {
        ok: true,
        reasonKey: null,
        outcome: 'failed',
        logKey: 'action.log.coup_vassal_fail',
        logVars: { target: tg.iso3, payWith, prob: Math.round(coupRes.prob * 100) },
        deltas: {
          treasury: useSwiss ? 0 : -VS.VASSAL_BASE_COUP_COST_TREASURY,
          swiss: useSwiss ? -VS.VASSAL_BASE_COUP_COST_SWISS : 0,
          pc: -2,
          prestige: -2.2,
          stability: dStab,
          happiness: -1.2,
        },
        playerNuked: false,
      };
    }

    case 'issue_bond': {
      const bondAmt = 48;
      const cashIn = 22;
      const newDebt = Number(st.cumulativeDebt || 0) + bondAmt;
      st.cumulativeDebt = newDebt;
      st.treasury = Number(st.treasury || 0) + cashIn;
      st.economy = clamp(Number(st.economy || 0) + 2.6, 0, 100);
      const dStab = newDebt > 120 ? -2.8 : -1.3;
      const dHappy = newDebt > 120 ? -1.9 : -0.9;
      st.stability = clamp(Number(st.stability || 0) + dStab, 0, 100);
      st.happiness = clamp(Number(st.happiness || 0) + dHappy, 0, 100);
      st.gdp = Math.max(1, Number(st.gdp ?? pn.gdp) * 1.016);
      st.bondCooldownUntil = year + 4;
      st.bondsIssued = Number(st.bondsIssued || 0) + 1;
      recordEra3Inflow(st, year, cashIn);

      pn.gdp = st.gdp;
      pn.economy = st.economy;
      pn.stability = st.stability;
      pn.happiness = st.happiness;
      return {
        ok: true,
        reasonKey: null,
        outcome: 'success',
        logKey: 'action.log.issue_bond',
        logVars: { debt: bondAmt, cash: cashIn, totalDebt: newDebt, bondsIssued: st.bondsIssued },
        deltas: {
          debt: bondAmt,
          treasury: cashIn,
          economy: 2.6,
          stability: dStab,
          happiness: dHappy,
          gdpMul: 1.016,
        },
        playerNuked: false,
      };
    }

    case 'sovereign_sink': {
      const axis = safePayload.axis || 'economic';
      const isWonder = check.cost.pc === 1;
      const spend = check.cost.treasury;

      if (isWonder) {
        const candW = SINK_WONDERS[axis] || SINK_WONDERS.fallback;
        st.treasury = Number(st.treasury || 0) - spend;
        st.pc = Number(st.pc || 0) - 1;
        st.wonders = addEntry(st.wonders, candW);
        st.flags = addEntry(st.flags, `${candW}_complete`);
        st.prestige = clamp(Number(st.prestige || 0) + 4, 0, 100);
        pn.wondersCount = countEntries(st.wonders);
        pn.prestige = st.prestige;
        recordSpend(st, year, spend);
        st.sinkUses = Number(st.sinkUses || 0) + 1;
        st.sinkCooldownUntil = year + FI.SINK_COOLDOWN;
        return {
          ok: true,
          reasonKey: null,
          outcome: 'wonder_built',
          logKey: 'action.log.sovereign_sink_wonder',
          logVars: {
            wonderId: candW,
            axis,
            spend,
            wondersCount: countEntries(st.wonders),
            maxWonders: UP.WONDER_MAX_QUOTA,
          },
          deltas: { treasury: -spend, pc: -1, prestige: 4 },
          playerNuked: false,
        };
      }

      st.treasury = Number(st.treasury || 0) - spend;
      recordSpend(st, year, spend);
      st.sinkUses = Number(st.sinkUses || 0) + 1;
      st.sinkCooldownUntil = year + FI.SINK_COOLDOWN;

      const scaleF = clamp(spend / Math.max(1, FI.SINK_COST), 0.5, 2.2);
      if (!st.sinkBonusByAxis || typeof st.sinkBonusByAxis !== 'object') {
        st.sinkBonusByAxis = {};
      }
      const prevB = Number(st.sinkBonusByAxis[axis] || 0);
      if (prevB < 9.0) {
        st.sinkBonusByAxis[axis] = Math.min(9.0, prevB + FI.SINK_AXIS_BONUS * Math.min(1.3, scaleF) * 0.65);
      }

      const deltas = { treasury: -spend };
      if (axis === 'science') {
        const dTech = round3(3.2 * Math.min(1.5, scaleF));
        st.tech = clamp(Number(st.tech || 0) + dTech, 0, techCap);
        pn.tech = st.tech;
        deltas.tech = dTech;
      } else if (axis === 'bloc') {
        if (pn.blocId && geoState.blocs[pn.blocId]?.active) {
          geoState.blocs[pn.blocId].cohesion = clamp(geoState.blocs[pn.blocId].cohesion + 3, 0, 98);
          deltas.cohesion = 3;
        }
        st.prestige = clamp(Number(st.prestige || 0) + 2.5, 0, 100);
        pn.prestige = st.prestige;
        deltas.prestige = 2.5;
      } else if (axis === 'domination') {
        st.stability = clamp(Number(st.stability || 0) + 1.8, 0, 100);
        pn.stability = st.stability;
        const vlist = geoState.vassalsOf[pIdx] || [];
        for (let i = 0; i < vlist.length; i += 1) {
          const vn = geoState.nations[vlist[i]];
          if (vn && vn.status === 'active') {
            vn.vassalLoyalty = clamp(vn.vassalLoyalty + 4.5, 0, 100);
          }
        }
        deltas.stability = 1.8;
        deltas.vassalLoyalty = 4.5;
      } else if (axis === 'utopia') {
        st.ecology = clamp(Number(st.ecology || 0) + 2.2, 0, 100);
        st.happiness = clamp(Number(st.happiness || 0) + 2.2, 0, 100);
        pn.ecology = st.ecology;
        pn.happiness = st.happiness;
        deltas.ecology = 2.2;
        deltas.happiness = 2.2;
      } else if (axis === 'diplomatic') {
        st.prestige = clamp(Number(st.prestige || 0) + 2.8, 0, 100);
        st.happiness = clamp(Number(st.happiness || 0) + 1.0, 0, 100);
        pn.prestige = st.prestige;
        pn.happiness = st.happiness;
        deltas.prestige = 2.8;
        deltas.happiness = 1.0;
      } else {
        st.economy = clamp(Number(st.economy || 0) + 1.4, 0, 100);
        st.tech = clamp(Number(st.tech || 0) + 1.2, 0, techCap);
        pn.economy = st.economy;
        pn.tech = st.tech;
        deltas.economy = 1.4;
        deltas.tech = 1.2;
      }

      return {
        ok: true,
        reasonKey: null,
        outcome: 'funded',
        logKey: 'action.log.sovereign_sink_fund',
        logVars: {
          axis,
          spend,
          sinkUses: st.sinkUses,
          axisBonus: round2(st.sinkBonusByAxis[axis] || 0),
        },
        deltas,
        playerNuked: false,
      };
    }

    default:
      return {
        ok: false,
        reasonKey: 'action.reason.unknown_action',
        outcome: 'rejected',
        logKey: null,
        logVars: {},
        deltas: {},
        playerNuked: false,
      };
  }
}

/**
 * Create a clean JSON-safe deep clone snapshot of `geoState`.
 */
export function serializeGeoState(geoState) {
  const blocs = {};
  const blocKeys = Object.keys(geoState.blocs || {});
  for (let i = 0; i < blocKeys.length; i += 1) {
    const k = blocKeys[i];
    blocs[k] = { ...geoState.blocs[k] };
  }
  return {
    year: Number(geoState.year ?? TL.START_YEAR),
    nations: (geoState.nations || []).map((n) => ({ ...n })),
    blocs,
    blocOrder: [...(geoState.blocOrder || [])],
    vassalsOf: (geoState.vassalsOf || []).map((list) => [...list]),
    frontierPerCapita: Number(geoState.frontierPerCapita ?? 56000),
    nuclearWinter: Number(geoState.nuclearWinter ?? 0),
    doomsdayClock: Number(geoState.doomsdayClock ?? 12),
    singularityAgi: geoState.singularityAgi ?? null,
    singularitySuperhuman: geoState.singularitySuperhuman ?? null,
    singularityStarArk: geoState.singularityStarArk ?? null,
    totalGlobalGdp: Number(geoState.totalGlobalGdp ?? 1),
    totalGlobalPop: Number(geoState.totalGlobalPop ?? 1),
    warsThisYear: Number(geoState.warsThisYear ?? 0),
    coupsThisYear: Number(geoState.coupsThisYear ?? 0),
    revoltsThisYear: Number(geoState.revoltsThisYear ?? 0),
    aiTechBreakthroughsThisYear: Number(geoState.aiTechBreakthroughsThisYear ?? 0),
    totalUsurpations: Number(geoState.totalUsurpations ?? 0),
    customBlocsCreated: Number(geoState.customBlocsCreated ?? 0),
    totalCoups: Number(geoState.totalCoups ?? 0),
    totalStrikes: Number(geoState.totalStrikes ?? 0),
    totalRevolts: Number(geoState.totalRevolts ?? 0),
    blocRank1Changes: Number(geoState.blocRank1Changes ?? 0),
    prevRank1BlocId: geoState.prevRank1BlocId ?? null,
    nextCustomBlocSeq: Number(geoState.nextCustomBlocSeq ?? 1),
  };
}

/**
 * Restore an independent mutable `geoState` from a serialized snapshot.
 */
export function restoreGeoState(snapshot) {
  if (!snapshot || !Array.isArray(snapshot.nations)) {
    throw new Error('Invalid geoState snapshot');
  }
  const restored = serializeGeoState(snapshot);
  if (restored.vassalsOf.length !== restored.nations.length) {
    rebuildVassalLists(restored);
  }
  return restored;
}
