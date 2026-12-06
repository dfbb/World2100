/**
 * Dynamic Century Chronicle Review Engine & 193-Nation Detailed Ranking Model.
 * Pure ES Module, zero runtime dependencies, strictly logic-only (zero hardcoded Chinese).
 * All display text lives in js/i18n/locales/<lang>/review.js and ui.js.
 */

import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { POLICY_SLOTS, SMALL_NATION_POP_THRESHOLD } from '../data/factions.js';
import { evaluateEnding } from '../data/endings.js';
import { computePowerScore, computeProsperityScore } from './world_sim.js';
import { countryName, getLang } from '../i18n/index.js';

const LARGE_NATION_POP_THRESHOLD = 80_000_000;

export const SORT_DIMENSIONS = [
  'power',
  'prosperity',
  'gdp',
  'tech',
  'military',
  'pop',
  'happiness',
];

const SORT_DIM_SET = new Set(SORT_DIMENSIONS);

export const VERDICT_KEYS = [
  'review.verdict.collapse_nuked',
  'review.verdict.collapse_submerged',
  'review.verdict.collapse_annexed',
  'review.verdict.collapse_dissolved_corrupt',
  'review.verdict.collapse_speedrun',
  'review.verdict.collapse_dissolved',
  'review.verdict.star_ark_escape',
  'review.verdict.singularity_clean',
  'review.verdict.singularity_shady',
  'review.verdict.ascendant_clean',
  'review.verdict.ascendant_shady',
  'review.verdict.ascendant_chaotic',
  'review.verdict.hegemon_offshore',
  'review.verdict.hegemon_iron',
  'review.verdict.hegemon_velvet',
  'review.verdict.serial_bankrupt',
  'review.verdict.offshore_syndicate',
  'review.verdict.revolving_regime',
  'review.verdict.graceful_decline',
  'review.verdict.prosperity_oasis',
  'review.verdict.bureaucratic_survivor',
  'review.verdict.ordinary_footnote',
];

const TURNING_POINT_LIMIT = 8;
const TURNING_POINT_PER_KIND_SOFT_CAP = 2;

const KNOWN_SECRET_PROJECT_IDS = new Set(
  Object.keys(POLICY_SLOTS?.secretProject?.options || {}).filter((id) => id && id !== 'none'),
);

function resolveKnownSecretProjectId(entry) {
  for (const candidate of [entry?.project, entry?.projectId]) {
    if (typeof candidate !== 'string') continue;
    const trimmed = candidate.trim();
    if (KNOWN_SECRET_PROJECT_IDS.has(trimmed)) return trimmed;
  }
  return '';
}

const TP_PRIORITY = {
  death: 120,
  singularity: 110,
  nuke: 100,
  bankruptcy: 90,
  scandal: 85,
  coup_reset: 82,
  regime_change: 78,
  wonder: 74,
  secret_project_complete: 72,
  peak_power: 68,
  worst_power: 64,
  rank_jump: 62,
  war: 58,
  peak_gdp: 52,
  crisis: 48,
  choice: 30,
  origin: 10,
};

function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function firstFinite(...candidates) {
  for (let i = 0; i < candidates.length; i += 1) {
    const raw = candidates[i];
    if (raw === null || raw === undefined || raw === '' || typeof raw === 'boolean') continue;
    const n = Number(raw);
    if (Number.isFinite(n)) return n;
  }
  return 0;
}

function firstValidRank(...candidates) {
  for (let i = 0; i < candidates.length; i += 1) {
    const raw = candidates[i];
    if (raw === null || raw === undefined || raw === '' || typeof raw === 'boolean') continue;
    const n = Math.round(Number(raw));
    if (Number.isFinite(n) && n >= 1 && n <= 193) return n;
  }
  return 100;
}

function countCollection(col) {
  if (!col) return 0;
  if (col instanceof Set) return col.size;
  if (Array.isArray(col)) return new Set(col).size;
  if (typeof col === 'object') return Object.values(col).filter(Boolean).length;
  return 0;
}

function normalizeDeathStatus(reason) {
  if (reason === 'annexed' || reason === 'fallen') return 'fallen';
  if (reason === 'nuked' || reason === 'submerged' || reason === 'dissolved') return reason;
  return 'dissolved';
}

function normalizeDeathReason(reason) {
  if (reason === 'fallen' || reason === 'annexed') return 'annexed';
  if (reason === 'nuked' || reason === 'submerged' || reason === 'dissolved') return reason;
  return 'dissolved';
}

function getSizeBucket(initPop) {
  const p = firstFinite(initPop, 1);
  if (p < SMALL_NATION_POP_THRESHOLD) return 'small';
  if (p < LARGE_NATION_POP_THRESHOLD) return 'medium';
  return 'large';
}

function fmtSigned(num) {
  const n = firstFinite(num, 0);
  const clean = Math.abs(n) < 0.0001 ? 0 : n;
  const rounded = Number.isInteger(clean) ? clean : Number(clean.toFixed(1));
  if (rounded > 0) return `+${rounded}`;
  if (rounded < 0) return `${rounded}`;
  return '0';
}

function fmtRatio(ratio) {
  const r = clamp(ratio, 0.01, 9999);
  if (r >= 100) return `${r.toFixed(0)}×`;
  if (r >= 10) return `${r.toFixed(1)}×`;
  return `${r.toFixed(2)}×`;
}

function fmtGdp(amount) {
  const v = Math.max(0, firstFinite(amount, 0));
  if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`;
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(0)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(1)}K`;
  return `$${Math.round(v)}`;
}

function scoreToGrade(score) {
  const s = clamp(Math.round(score), 0, 100);
  if (s >= 86) return 'S';
  if (s >= 70) return 'A';
  if (s >= 52) return 'B';
  if (s >= 34) return 'C';
  return 'D';
}

function capGrade(grade, maxGrade) {
  const order = ['D', 'C', 'B', 'A', 'S'];
  const gi = order.indexOf(grade);
  const mi = order.indexOf(maxGrade);
  if (gi < 0 || mi < 0) return grade;
  return order[Math.min(gi, mi)];
}

function buildInitialRankMaps() {
  const maps = {};
  for (const dim of SORT_DIMENSIONS) {
    const scored = COUNTRIES_193.map((c) => {
      const m = c.init2000;
      let val = 0;
      if (dim === 'power') val = computePowerScore(m, 2000, false);
      else if (dim === 'prosperity') val = computeProsperityScore(m);
      else val = firstFinite(m[dim], 0);
      return { iso3: c.iso3, val };
    });
    scored.sort((a, b) => (b.val - a.val) || a.iso3.localeCompare(b.iso3));
    const rankMap = {};
    for (let i = 0; i < scored.length; i += 1) {
      rankMap[scored[i].iso3] = i + 1;
    }
    maps[dim] = rankMap;
  }
  return maps;
}

const INIT_RANK_MAPS = buildInitialRankMaps();

function extractPeerIsoSet(peers) {
  const set = new Set();
  if (!Array.isArray(peers)) return set;
  for (let i = 0; i < peers.length; i += 1) {
    const p = peers[i];
    if (typeof p === 'string' && p) set.add(p);
    else if (p?.iso3) set.add(p.iso3);
    else if (p?.state?.iso3) set.add(p.state.iso3);
  }
  return set;
}

function sortMetricValue(row, sortBy) {
  if (sortBy === 'power') return row.powerScore;
  if (sortBy === 'prosperity') return row.prosperityScore;
  return firstFinite(row[sortBy], 0);
}

function compareRows(a, b, sortBy) {
  const aActive = a.status === 'active' ? 1 : 0;
  const bActive = b.status === 'active' ? 1 : 0;
  if (aActive !== bActive) return bActive - aActive;
  const diff = sortMetricValue(b, sortBy) - sortMetricValue(a, sortBy);
  if (Math.abs(diff) > 1e-9) return diff;
  return a.iso3.localeCompare(b.iso3);
}

function getInitRankForDim(dim, iso3, wn) {
  if (dim === 'power' && Number.isFinite(Number(wn?.initPowerRank)) && Number(wn.initPowerRank) >= 1) {
    return Math.round(Number(wn.initPowerRank));
  }
  if (dim === 'prosperity' && Number.isFinite(Number(wn?.initProsperityRank)) && Number(wn.initProsperityRank) >= 1) {
    return Math.round(Number(wn.initProsperityRank));
  }
  return INIT_RANK_MAPS[dim]?.[iso3] ?? 193;
}

/**
 * Build filterable, sortable 193-nation final ranking model with live player synchronization.
 * Never mutates the input world or player state.
 * @param {object} world
 * @param {object} st
 * @param {Array<object>} [peers=[]]
 * @param {{ sortBy?: string, continent?: string, status?: string, query?: string, lang?: string }} [opts]
 * @returns {{ rows: Array<object>, totalActive: number, totalFallen: number, playerIndex: number, continentRank: number, continentTotal: number, sizeGroupPercentile: number }}
 */
export function buildDetailedRankings(world, st, peers = [], opts = {}) {
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const sortBy = SORT_DIM_SET.has(safeOpts.sortBy) ? safeOpts.sortBy : 'power';
  const continentFilter = String(safeOpts.continent || 'all').trim().toLowerCase();
  const statusFilter = String(safeOpts.status || 'all').trim().toLowerCase();
  const query = String(safeOpts.query || '').trim().toLowerCase();
  const lang = safeOpts.lang || getLang() || 'en';

  const evalYear = clamp(Math.round(firstFinite(st?.year, world?.year, 2000)), 2000, 2100);
  const playerIso3 = st?.iso3 || world?.playerIso3 || null;
  const peerIsoSet = extractPeerIsoSet(peers);

  const allRows = new Array(COUNTRIES_193.length);
  let totalActive = 0;
  let totalFallen = 0;

  for (let i = 0; i < COUNTRIES_193.length; i += 1) {
    const c = COUNTRIES_193[i];
    const m = c.init2000;
    const wn = world?.nations?.[c.iso3] || null;
    const isPlayer = Boolean(playerIso3 && c.iso3 === playerIso3);
    const isPeer = !isPlayer && (peerIsoSet.has(c.iso3) || Boolean(wn?.isPeer));

    let status = wn?.status || 'active';
    let fallenTo = wn?.fallenTo ?? null;
    let gdp = Math.max(1, firstFinite(wn?.gdp, m.gdp, 1));
    let pop = Math.max(1, firstFinite(wn?.pop, m.pop, 1));
    let gdpPpp = Math.max(1, firstFinite(wn?.gdpPpp, Math.round(gdp / pop), m.gdpPpp, 1));
    let tech = clamp(firstFinite(wn?.tech, m.tech, 0), 0, 200);
    let military = clamp(firstFinite(wn?.military, wn?.mil, m.military, 0), 0, 100);
    let happiness = clamp(firstFinite(wn?.happiness, m.happiness, 0), 0, 100);
    let stability = clamp(firstFinite(wn?.stability, wn?.stab, m.stability, 50), 0, 100);
    let le = clamp(firstFinite(wn?.le, m.le, 70), 35, 120);
    let regime = wn?.regime || c.initRegime || 'parliament';
    let singularityTrack = wn?.singularityTrack ?? null;
    let singularityMult = firstFinite(wn?.singularityMult, 1);
    let hasNukes = Boolean(wn?.hasNukes ?? m.hasNukes);
    let wondersRaw = wn?.wonders || [];
    let powerScore = firstFinite(wn?.powerScore, 0);
    let prosperityScore = firstFinite(wn?.prosperityScore, 0);
    let recomputeScores = !wn || powerScore <= 0 || prosperityScore <= 0;

    if (isPlayer && st && typeof st === 'object') {
      status = st.dead ? normalizeDeathStatus(st.deathReason) : 'active';
      fallenTo = st.dead ? (st.fallenTo ?? wn?.fallenTo ?? null) : null;
      gdp = Math.max(1, firstFinite(st.gdp, gdp));
      pop = Math.max(1, firstFinite(st.pop, pop));
      gdpPpp = Math.max(1, Math.round(gdp / pop));
      tech = clamp(firstFinite(st.tech, tech), 0, 200);
      military = clamp(firstFinite(st.military, military), 0, 100);
      happiness = clamp(firstFinite(st.happiness, happiness), 0, 100);
      stability = clamp(firstFinite(st.stability, stability), 0, 100);
      le = clamp(firstFinite(st.le, le), 35, 120);
      regime = st.policies?.regimeTrack || regime;
      singularityTrack = st.dead ? null : (st.singularityTrack ?? singularityTrack);
      singularityMult = st.dead ? 1 : firstFinite(st.singularityMult, singularityMult, 1);
      hasNukes = Boolean(st.hasNukes ?? hasNukes);
      wondersRaw = st.wonders ?? wondersRaw;
      recomputeScores = true;
    }

    const isActive = status === 'active';
    if (isActive) {
      totalActive += 1;
      if (recomputeScores) {
        const holdsSingularity = Boolean(
          world?.singularityHolders?.agi === c.iso3
          || world?.singularityHolders?.superhuman === c.iso3
          || (singularityTrack && singularityMult >= 3),
        );
        const snap = {
          gdp,
          pop,
          gdpPpp,
          tech,
          stability,
          happiness,
          le,
          hasNukes,
          wonders: wondersRaw instanceof Set ? Array.from(wondersRaw) : wondersRaw,
          singularityTrack,
          singularityMult: holdsSingularity ? singularityMult : 1,
          status: 'active',
        };
        powerScore = computePowerScore(snap, evalYear, holdsSingularity);
        prosperityScore = computeProsperityScore(snap);
      }
    } else {
      totalFallen += 1;
      powerScore = 0;
      prosperityScore = 0;
    }

    const initGdp = Math.max(1, firstFinite(isPlayer ? st?.initGdp : undefined, wn?.initGdp, m.gdp, 1));
    const initPop = Math.max(1, firstFinite(isPlayer ? st?.initPop : undefined, wn?.initPop, m.pop, 1));
    const gdpRatio = Number((gdp / initGdp).toFixed(2));
    const wondersCount = countCollection(wondersRaw);

    allRows[i] = {
      iso3: c.iso3,
      iso2: c.iso2,
      continent: c.continent,
      name: countryName(c.iso2, lang),
      rank: 0,
      globalRank: 0,
      initRank: getInitRankForDim(sortBy, c.iso3, wn),
      rankDelta: 0,
      powerRank: 0,
      prosperityRank: 0,
      powerScore: Number(powerScore.toFixed(2)),
      prosperityScore: Number(prosperityScore.toFixed(2)),
      gdp,
      initGdp,
      gdpRatio: Number.isFinite(gdpRatio) ? gdpRatio : 1,
      gdpPpp,
      pop,
      tech: Number(tech.toFixed(1)),
      military: Number(military.toFixed(1)),
      happiness: Number(happiness.toFixed(1)),
      regime,
      status,
      fallenTo,
      singularityTrack,
      wondersCount,
      isPlayer,
      isPeer,
      _initPop: initPop,
    };
  }

  // Compute global active powerRank & prosperityRank across all 193 nations
  const activeOnly = allRows.filter((r) => r.status === 'active');
  const byPower = [...activeOnly].sort((a, b) => (b.powerScore - a.powerScore) || a.iso3.localeCompare(b.iso3));
  for (let i = 0; i < byPower.length; i += 1) {
    byPower[i].powerRank = i + 1;
  }
  const byProsp = [...activeOnly].sort((a, b) => (b.prosperityScore - a.prosperityScore) || a.iso3.localeCompare(b.iso3));
  for (let i = 0; i < byProsp.length; i += 1) {
    byProsp[i].prosperityRank = i + 1;
  }

  // Size-group percentile by power ordering within initial 2000 population bucket
  const playerRowRef = playerIso3 ? allRows.find((r) => r.iso3 === playerIso3) : null;
  let sizeGroupPercentile = 0;
  if (playerRowRef) {
    const bucketKey = getSizeBucket(playerRowRef._initPop);
    const bucketRows = allRows
      .filter((r) => getSizeBucket(r._initPop) === bucketKey)
      .sort((a, b) => compareRows(a, b, 'power'));
    const pos = bucketRows.findIndex((r) => r.iso3 === playerRowRef.iso3);
    if (pos >= 0 && bucketRows.length > 0) {
      sizeGroupPercentile = clamp(Math.round(((bucketRows.length - pos) / bucketRows.length) * 100), 1, 100);
    } else {
      sizeGroupPercentile = 1;
    }
  }

  // Sort all 193 rows by active sortBy and stamp globalRank + rankDelta
  allRows.sort((a, b) => compareRows(a, b, sortBy));
  for (let i = 0; i < allRows.length; i += 1) {
    const r = allRows[i];
    r.globalRank = i + 1;
    r.rankDelta = r.initRank - r.globalRank;
  }

  // Continent rank of player in active sortBy ordering
  let continentRank = 0;
  let continentTotal = 0;
  if (playerRowRef) {
    const sameContinent = allRows.filter((r) => r.continent === playerRowRef.continent);
    continentTotal = sameContinent.length;
    const cIdx = sameContinent.findIndex((r) => r.iso3 === playerRowRef.iso3);
    continentRank = cIdx >= 0 ? cIdx + 1 : 0;
  }

  // Apply continent, status, and search filters without mutating globalRank/rankDelta
  const filtered = [];
  for (let i = 0; i < allRows.length; i += 1) {
    const r = allRows[i];
    if (continentFilter && continentFilter !== 'all' && r.continent !== continentFilter) continue;
    if (statusFilter === 'active' && r.status !== 'active') continue;
    if (statusFilter === 'fallen' && r.status === 'active') continue;
    if (query) {
      const hayName = String(r.name || '').toLowerCase();
      const hayIso3 = r.iso3.toLowerCase();
      const hayIso2 = r.iso2.toLowerCase();
      if (!hayName.includes(query) && !hayIso3.includes(query) && !hayIso2.includes(query)) {
        continue;
      }
    }
    const { _initPop, ...publicRow } = r;
    publicRow.rank = filtered.length + 1;
    filtered.push(publicRow);
  }

  const playerIndex = filtered.findIndex((r) => r.isPlayer);

  return {
    rows: filtered,
    totalActive,
    totalFallen,
    playerIndex,
    continentRank,
    continentTotal,
    sizeGroupPercentile,
  };
}

function computeGrades(ctx) {
  const {
    isDead,
    deathReason,
    endYear,
    gdpRatio,
    gdpPppRatio,
    finalGdp,
    economy,
    happiness,
    le,
    liberty,
    ecology,
    tech,
    initTech,
    techTrackSum,
    wondersCount,
    hasSingularity,
    treasury,
    debt,
    bankruptCount,
    prestige,
    warsFought,
    annexedCount,
    nuclearWinter,
    swissFund,
    ledgerCount,
    lastScandalYear,
    rankDelta,
    prospDelta,
  } = ctx;

  const econRaw =
    26
    + Math.log2(Math.max(0.25, gdpRatio)) * 12
    + Math.log2(Math.max(0.25, gdpPppRatio)) * 8
    + economy * 0.42
    + clamp(rankDelta, -30, 40) * 0.3
    - (isDead ? 20 : 0);
  const econScore = Math.round(clamp(econRaw, 0, 100));

  const leNorm = clamp((le - 48) / 48, 0, 1) * 28;
  const welfareRaw =
    happiness * 0.44
    + leNorm
    + liberty * 0.14
    + ecology * 0.18
    + clamp(prospDelta, -25, 30) * 0.2
    - (isDead ? 18 : 0);
  const welfareScore = Math.round(clamp(welfareRaw, 0, 100));

  const techDenom = endYear >= 2060 ? 150 : endYear >= 2026 ? 105 : 80;
  const techRaw =
    clamp((tech / techDenom) * 68, 0, 76)
    + Math.min(24, techTrackSum * 1.4)
    + Math.min(18, wondersCount * 8)
    + (hasSingularity ? 16 : 0)
    - (isDead ? 12 : 0);
  const techScore = Math.round(clamp(techRaw, 0, 100));

  const rawCashAdj = clamp((treasury - 60) * 0.22, -26, 22);
  const lowDebtReserve = bankruptCount === 0 && debt <= 10 && treasury >= 10;
  const cashAdj = (lowDebtReserve && rawCashAdj < 0) ? rawCashAdj * 0.35 : rawCashAdj;
  const capexScale = (bankruptCount === 0 && debt <= 40) ? clamp((40 - debt) / 40, 0, 1) : 0;
  const capexCredit = Math.min(18, techTrackSum * 0.45 + wondersCount * 2.5) * capexScale;
  const fiscalRaw =
    72
    + cashAdj
    + capexCredit
    - clamp((debt - 30) * 0.48, -10, 44)
    - bankruptCount * 22
    - (isDead ? 20 : 0);
  const fiscalScore = Math.round(clamp(fiscalRaw, 0, 100));

  const warAdj = warsFought === 0 ? 22 : Math.max(-26, 10 - warsFought * 6);
  const annexAdj = annexedCount > 0 ? -Math.min(18, annexedCount * 7) : 4;
  const diploDeathPenalty = isDead ? ((deathReason === 'nuked' || deathReason === 'annexed') ? 28 : 12) : 0;
  const diploRaw =
    prestige * 0.62
    + warAdj
    + annexAdj
    - Math.min(16, nuclearWinter * 0.25)
    - diploDeathPenalty;
  const diploScore = Math.round(clamp(diploRaw, 0, 100));

  const hasScandal = lastScandalYear !== null;
  const excessSwiss = Math.max(0, swissFund - 15);
  const recentScandalPenalty = hasScandal && (endYear - lastScandalYear) <= 20 ? 4 : 0;
  const integrityRaw =
    96
    - Math.min(44, excessSwiss * 0.55)
    - Math.min(42, ledgerCount * 10)
    - (hasScandal ? 18 + recentScandalPenalty : 0)
    - (liberty < 25 ? 6 : 0)
    + (ledgerCount === 0 && !hasScandal && swissFund <= 20 ? 4 : 0);
  const integrityScore = Math.round(clamp(integrityRaw, 0, 100));

  const makeGrade = (id, score, params) => {
    const grade = scoreToGrade(score);
    return {
      id,
      grade,
      score,
      labelKey: `review.grade.${id}.label`,
      commentKey: `review.grade.${id}.comment_${grade.toLowerCase()}`,
      params,
    };
  };

  return [
    makeGrade('economy', econScore, {
      gdpRatio: fmtRatio(gdpRatio),
      economy: Math.round(economy),
      gdpFmt: fmtGdp(finalGdp),
    }),
    makeGrade('welfare', welfareScore, {
      happiness: Math.round(happiness),
      le: Math.round(le),
      ecology: Math.round(ecology),
    }),
    makeGrade('tech', techScore, {
      tech: Math.round(tech),
      techGain: fmtSigned(Math.round(tech - initTech)),
      wondersCount,
    }),
    makeGrade('fiscal', fiscalScore, {
      debt: Math.round(debt),
      bankruptCount,
      treasury: Math.round(treasury),
    }),
    makeGrade('diplomacy', diploScore, {
      prestige: Math.round(prestige),
      warsFought,
      annexedCount,
    }),
    makeGrade('integrity', integrityScore, {
      swissFund: Math.round(swissFund),
      ledgerCount,
    }),
  ];
}

function buildTurningPoints(st, ctx) {
  const {
    isDead,
    deathReason,
    endYear,
    yearsElapsed,
    initPowerRank,
    peakPowerRank,
    peakPowerYear,
    worstPowerRank,
    worstPowerYear,
    initGdp,
    peakGdp,
    peakGdpYear,
    bankruptCount,
    regimeChanges,
    hasSingularity,
    singularityTrack,
    lastScandalYear,
    ledgerCount,
  } = ctx;

  const items = [];
  const seen = new Set();
  const pushUnique = (entry, customDedupKey = null) => {
    const y = clamp(Math.round(firstFinite(entry.year, endYear)), 2000, 2100);
    const dedup = customDedupKey || `${y}:${entry.kind}`;
    if (seen.has(dedup)) return;
    seen.add(dedup);
    items.push({ ...entry, year: y });
  };

  const highlights = Array.isArray(st?.highlights) ? st.highlights : [];
  let regimeIdx = 0;
  let bankruptSeen = 0;
  let singularitySeen = false;

  for (let i = 0; i < highlights.length; i += 1) {
    const h = highlights[i];
    if (!h || typeof h !== 'object') continue;
    const y = clamp(Math.round(firstFinite(h.year, endYear)), 2000, 2100);
    const kind = String(h.kind || 'choice');
    if (kind === 'regime_change') {
      regimeIdx += 1;
      pushUnique({
        year: y,
        kind: 'regime_change',
        labelKey: 'review.tp.regime_change',
        params: { year: y, index: regimeIdx },
      });
    } else if (kind === 'coup_reset') {
      pushUnique({ year: y, kind: 'coup_reset', labelKey: 'review.tp.coup_reset', params: { year: y } });
    } else if (kind === 'bankruptcy') {
      bankruptSeen += 1;
      const count = Math.max(bankruptSeen, Math.round(firstFinite(h.bankruptCount, bankruptSeen)));
      pushUnique({ year: y, kind: 'bankruptcy', labelKey: 'review.tp.bankruptcy', params: { year: y, count } });
    } else if (kind === 'rank_jump' && Number.isFinite(Number(h.rankBefore)) && Number.isFinite(Number(h.rankAfter))) {
      pushUnique({
        year: y,
        kind: 'rank_jump',
        labelKey: 'review.tp.rank_jump',
        params: { year: y, rankBefore: Math.round(Number(h.rankBefore)), rankAfter: Math.round(Number(h.rankAfter)) },
      });
    } else if (kind === 'singularity') {
      singularitySeen = true;
      const trackKey = h.track === 'superhuman' ? 'review.tp.singularity_superhuman' : 'review.tp.singularity_agi';
      pushUnique({ year: y, kind: 'singularity', labelKey: trackKey, params: { year: y } });
    } else if (kind === 'wonder') {
      pushUnique({ year: y, kind: 'wonder', labelKey: 'review.tp.wonder', params: { year: y } });
    } else if (kind === 'secret_project_complete') {
      const projId = resolveKnownSecretProjectId(h);
      if (projId) {
        pushUnique(
          {
            year: y,
            kind: 'secret_project_complete',
            labelKey: 'review.tp.secret_project_complete_named',
            params: { year: y, project: projId, projectKey: `policy.secretProject.${projId}` },
          },
          `${y}:secret_project_complete:${projId}`,
        );
      } else {
        pushUnique({ year: y, kind: 'secret_project_complete', labelKey: 'review.tp.secret_project_complete', params: { year: y } });
      }
    } else if (kind === 'war') {
      pushUnique({ year: y, kind: 'war', labelKey: 'review.tp.war', params: { year: y } });
    } else if (kind === 'nuke') {
      pushUnique({ year: y, kind: 'nuke', labelKey: 'review.tp.nuke', params: { year: y } });
    } else if (kind === 'crisis' || kind === 'ultimatum') {
      pushUnique({ year: y, kind: 'crisis', labelKey: 'review.tp.crisis', params: { year: y } });
    } else {
      pushUnique({ year: y, kind: 'choice', labelKey: 'review.tp.choice', params: { year: y } });
    }
  }

  // Synthesize telemetry turning points not already captured
  for (let i = 0; i < Math.min(2, regimeChanges.length); i += 1) {
    const rc = regimeChanges[i];
    if (!rc) continue;
    const y = clamp(Math.round(firstFinite(rc.year, endYear)), 2000, 2100);
    if (!seen.has(`${y}:regime_change`)) {
      regimeIdx += 1;
      pushUnique({ year: y, kind: 'regime_change', labelKey: 'review.tp.regime_change', params: { year: y, index: regimeIdx } });
    }
  }
  if (bankruptCount > 0 && bankruptSeen === 0) {
    pushUnique({ year: endYear, kind: 'bankruptcy', labelKey: 'review.tp.bankruptcy', params: { year: endYear, count: bankruptCount } });
  }
  if (hasSingularity && !singularitySeen) {
    const trackKey = singularityTrack === 'superhuman' ? 'review.tp.singularity_superhuman' : 'review.tp.singularity_agi';
    pushUnique({ year: endYear, kind: 'singularity', labelKey: trackKey, params: { year: endYear } });
  }
  if (lastScandalYear !== null) {
    pushUnique({
      year: lastScandalYear,
      kind: 'scandal',
      labelKey: 'review.tp.scandal',
      params: { year: lastScandalYear, ledgerCount: Math.max(1, ledgerCount) },
    });
  }
  if ((peakPowerYear > 2000 && peakPowerRank < initPowerRank) || (yearsElapsed >= 15 && peakPowerYear > 2000)) {
    pushUnique({
      year: peakPowerYear,
      kind: 'peak_power',
      labelKey: 'review.tp.peak_power',
      params: { year: peakPowerYear, rank: peakPowerRank },
    });
  }
  if (worstPowerYear > 2000 && worstPowerRank > initPowerRank + 4) {
    pushUnique({
      year: worstPowerYear,
      kind: 'worst_power',
      labelKey: 'review.tp.worst_power',
      params: { year: worstPowerYear, rank: worstPowerRank },
    });
  }
  if (peakGdpYear > 2000 && peakGdp > initGdp * 1.15) {
    pushUnique({
      year: peakGdpYear,
      kind: 'peak_gdp',
      labelKey: 'review.tp.peak_gdp',
      params: { year: peakGdpYear, gdpFmt: fmtGdp(peakGdp) },
    });
  }
  if (isDead) {
    pushUnique({
      year: endYear,
      kind: 'death',
      labelKey: `review.tp.death_${deathReason}`,
      params: { year: endYear },
    });
  }
  if (items.length === 0) {
    pushUnique({
      year: 2000,
      kind: 'origin',
      labelKey: 'review.tp.origin',
      params: { year: 2000, rank: initPowerRank },
    });
  }

  if (items.length > TURNING_POINT_LIMIT) {
    items.sort((a, b) => ((TP_PRIORITY[b.kind] ?? 10) - (TP_PRIORITY[a.kind] ?? 10)) || (a.year - b.year));
    const kept = [];
    const overflow = [];
    const kindCounts = new Map();
    for (const item of items) {
      const used = kindCounts.get(item.kind) || 0;
      if (used < TURNING_POINT_PER_KIND_SOFT_CAP) {
        kindCounts.set(item.kind, used + 1);
        kept.push(item);
        if (kept.length >= TURNING_POINT_LIMIT) break;
      } else {
        overflow.push(item);
      }
    }
    for (let i = 0; i < overflow.length && kept.length < TURNING_POINT_LIMIT; i += 1) {
      kept.push(overflow[i]);
    }
    items.length = 0;
    items.push(...kept);
  }
  items.sort((a, b) => (a.year - b.year) || ((TP_PRIORITY[b.kind] ?? 10) - (TP_PRIORITY[a.kind] ?? 10)));
  return items;
}

function summarizePeers(peers, world, playerCtx) {
  if (!Array.isArray(peers) || peers.length === 0) {
    return { total: 0, survived: 0, aheadCount: 0, avgRankDelta: 0 };
  }
  const { isDead, endYear, finalPowerRank } = playerCtx;
  let total = 0;
  let survived = 0;
  let aheadCount = 0;
  let sumDelta = 0;

  for (let i = 0; i < peers.length; i += 1) {
    const p = peers[i];
    if (!p) continue;
    const pIso3 = typeof p === 'string' ? p : (p.iso3 || p.state?.iso3);
    if (!pIso3) continue;
    const pState = p.state || (p.gdp !== undefined ? p : null);
    const pWorld = world?.nations?.[pIso3] || null;
    const pDead = Boolean(p.dead || pState?.dead || (pWorld && pWorld.status && pWorld.status !== 'active'));
    const pInitRank = firstValidRank(pState?.initPowerRank, pWorld?.initPowerRank, INIT_RANK_MAPS.power[pIso3], 100);
    const pFinalRank = pDead
      ? 193
      : firstValidRank(world?.powerRankMap?.[pIso3], pWorld?.powerRank, pState?.powerRank, pInitRank);
    const pDelta = pInitRank - pFinalRank;

    total += 1;
    sumDelta += pDelta;
    if (!pDead) survived += 1;

    if (!isDead) {
      if (pDead || finalPowerRank < pFinalRank) aheadCount += 1;
    } else if (pDead) {
      const pDeathYear = firstFinite(p.deathYear, pState?.year, 2100);
      if (endYear > pDeathYear) aheadCount += 1;
    }
  }

  if (total === 0) {
    return { total: 0, survived: 0, aheadCount: 0, avgRankDelta: 0 };
  }
  const rawAvg = Math.round((sumDelta / total) * 10) / 10;
  return {
    total,
    survived,
    aheadCount,
    avgRankDelta: Object.is(rawAvg, -0) ? 0 : rawAvg,
  };
}

function selectVerdictAndPoster(ctx) {
  const {
    isDead,
    deathReason,
    endYear,
    endingId,
    endingTier,
    hasSingularity,
    rankDelta,
    initPowerRank,
    finalPowerRank,
    finalProspRank,
    happiness,
    liberty,
    warsFought,
    annexedCount,
    bankruptCount,
    regimeChangeCount,
    corruptTier,
  } = ctx;

  if (isDead) {
    if (deathReason === 'nuked') {
      return { verdictKey: 'review.verdict.collapse_nuked', posterOneLinerKey: 'review.poster.collapse_nuked' };
    }
    if (deathReason === 'submerged') {
      return { verdictKey: 'review.verdict.collapse_submerged', posterOneLinerKey: 'review.poster.collapse_submerged' };
    }
    if (deathReason === 'annexed') {
      return { verdictKey: 'review.verdict.collapse_annexed', posterOneLinerKey: 'review.poster.collapse_annexed' };
    }
    if (corruptTier === 'heavy') {
      return { verdictKey: 'review.verdict.collapse_dissolved_corrupt', posterOneLinerKey: 'review.poster.shady' };
    }
    if (endYear <= 2026) {
      return { verdictKey: 'review.verdict.collapse_speedrun', posterOneLinerKey: 'review.poster.collapse_dissolved' };
    }
    return { verdictKey: 'review.verdict.collapse_dissolved', posterOneLinerKey: 'review.poster.collapse_dissolved' };
  }

  if (endingId === 'star_pioneer') {
    return { verdictKey: 'review.verdict.star_ark_escape', posterOneLinerKey: 'review.poster.singularity' };
  }

  if (endingTier === 'singularity' || hasSingularity) {
    return {
      verdictKey: corruptTier === 'clean' ? 'review.verdict.singularity_clean' : 'review.verdict.singularity_shady',
      posterOneLinerKey: 'review.poster.singularity',
    };
  }

  if (rankDelta >= 20 || (endingTier === 'comeback' && rankDelta >= 5)) {
    if (corruptTier !== 'clean') {
      return { verdictKey: 'review.verdict.ascendant_shady', posterOneLinerKey: 'review.poster.shady' };
    }
    if (bankruptCount >= 1 || regimeChangeCount >= 2) {
      return { verdictKey: 'review.verdict.ascendant_chaotic', posterOneLinerKey: 'review.poster.ascendant' };
    }
    return { verdictKey: 'review.verdict.ascendant_clean', posterOneLinerKey: 'review.poster.ascendant' };
  }

  if (finalPowerRank <= 8 && (initPowerRank <= 12 || endingTier === 'hegemon')) {
    if (corruptTier === 'heavy') {
      return { verdictKey: 'review.verdict.hegemon_offshore', posterOneLinerKey: 'review.poster.shady' };
    }
    if (warsFought >= 2 || annexedCount >= 1 || liberty < 38) {
      return { verdictKey: 'review.verdict.hegemon_iron', posterOneLinerKey: 'review.poster.hegemon' };
    }
    return { verdictKey: 'review.verdict.hegemon_velvet', posterOneLinerKey: 'review.poster.hegemon' };
  }

  if (bankruptCount >= 2) {
    return { verdictKey: 'review.verdict.serial_bankrupt', posterOneLinerKey: 'review.poster.bankrupt' };
  }

  if (corruptTier === 'heavy') {
    return { verdictKey: 'review.verdict.offshore_syndicate', posterOneLinerKey: 'review.poster.shady' };
  }

  if (regimeChangeCount >= 3) {
    return { verdictKey: 'review.verdict.revolving_regime', posterOneLinerKey: 'review.poster.decline' };
  }

  if (rankDelta <= -15) {
    return { verdictKey: 'review.verdict.graceful_decline', posterOneLinerKey: 'review.poster.decline' };
  }

  if (finalProspRank <= 25 && happiness >= 68 && warsFought === 0) {
    return { verdictKey: 'review.verdict.prosperity_oasis', posterOneLinerKey: 'review.poster.oasis' };
  }

  if (Math.abs(rankDelta) < 12 && bankruptCount === 0 && regimeChangeCount <= 1) {
    return { verdictKey: 'review.verdict.bureaucratic_survivor', posterOneLinerKey: 'review.poster.steady' };
  }

  return { verdictKey: 'review.verdict.ordinary_footnote', posterOneLinerKey: 'review.poster.steady' };
}

/**
 * Build a dynamic 6-section, 6-grade satirical century review from final telemetry.
 * Language-independent: returns i18n keys + finite numeric/formatted interpolation params.
 * @param {object} st
 * @param {object} [world]
 * @param {Array<object>} [peers=[]]
 * @param {object|null} [ending=null]
 */
export function buildCenturyReview(st, world = null, peers = [], ending = null) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeWorld = world && typeof world === 'object' ? world : {};
  const iso3 = safeSt.iso3 || safeWorld.playerIso3 || null;
  const countryRef = iso3 ? COUNTRIES_BY_ISO3[iso3] : null;
  const wn = iso3 && safeWorld.nations?.[iso3] ? safeWorld.nations[iso3] : null;
  const init2000 = countryRef?.init2000 || {};

  const isDead = Boolean(safeSt.dead || (wn && wn.status && wn.status !== 'active'));
  const deathReason = isDead ? normalizeDeathReason(safeSt.deathReason || wn?.status) : null;
  const endYear = clamp(Math.round(firstFinite(safeSt.year, safeWorld.year, 2000)), 2000, 2100);
  const yearsElapsed = Math.max(0, endYear - 2000);

  const initPowerRank = firstValidRank(safeSt.initPowerRank, wn?.initPowerRank, iso3 ? INIT_RANK_MAPS.power[iso3] : undefined, 100);
  const initProspRank = firstValidRank(safeSt.initProsperityRank, wn?.initProsperityRank, iso3 ? INIT_RANK_MAPS.prosperity[iso3] : undefined, 100);
  const finalPowerRank = isDead
    ? 193
    : firstValidRank(iso3 ? safeWorld.powerRankMap?.[iso3] : undefined, wn?.powerRank, safeSt.powerRank, initPowerRank);
  const finalProspRank = isDead
    ? 193
    : firstValidRank(iso3 ? safeWorld.prosperityRankMap?.[iso3] : undefined, wn?.prosperityRank, safeSt.prosperityRank, initProspRank);

  const rankDelta = Math.round(initPowerRank - finalPowerRank);
  const prospDelta = Math.round(initProspRank - finalProspRank);

  const initPop = Math.max(1, firstFinite(safeSt.initPop, wn?.initPop, init2000.pop, 1e6));
  const finalPop = Math.max(1, firstFinite(safeSt.pop, wn?.pop, initPop));
  const initGdp = Math.max(1, firstFinite(safeSt.initGdp, wn?.initGdp, init2000.gdp, 1e9));
  const finalGdp = Math.max(1, firstFinite(safeSt.gdp, wn?.gdp, initGdp));
  const gdpRatio = finalGdp / initGdp;
  const initGdpPpp = Math.max(1, firstFinite(safeSt.initGdpPpp, init2000.gdpPpp, initGdp / initPop));
  const finalGdpPpp = Math.max(1, firstFinite(safeSt.gdpPpp, wn?.gdpPpp, finalGdp / finalPop));
  const gdpPppRatio = finalGdpPpp / initGdpPpp;

  const initMetrics = safeSt.initMetrics && typeof safeSt.initMetrics === 'object' ? safeSt.initMetrics : init2000;
  const initTech = clamp(firstFinite(initMetrics.tech, init2000.tech, 30), 0, 200);
  const economy = clamp(firstFinite(safeSt.economy, wn?.economy, init2000.economy, 50), 0, 100);
  const happiness = clamp(firstFinite(safeSt.happiness, wn?.happiness, init2000.happiness, 50), 0, 100);
  const liberty = clamp(firstFinite(safeSt.liberty, wn?.liberty, init2000.liberty, 50), 0, 100);
  const stability = clamp(firstFinite(safeSt.stability, wn?.stability, init2000.stability, 50), 0, 100);
  const tech = clamp(firstFinite(safeSt.tech, wn?.tech, initTech), 0, 200);
  const prestige = clamp(firstFinite(safeSt.prestige, wn?.prestige, init2000.prestige, 50), 0, 100);
  const ecology = clamp(firstFinite(safeSt.ecology, wn?.ecology, init2000.ecology, 50), 0, 100);
  const le = clamp(firstFinite(safeSt.le, wn?.le, init2000.le, 70), 35, 120);

  const treasury = firstFinite(safeSt.treasury, 60);
  const debt = Math.max(0, firstFinite(safeSt.cumulativeDebt, 30));
  const swissFund = Math.max(0, firstFinite(safeSt.swissFund, 0));
  const ledgerCount = Array.isArray(safeSt.secretLedger) ? safeSt.secretLedger.length : 0;
  const rawScandal = safeSt.lastScandalYear;
  const lastScandalYear = (rawScandal !== null && rawScandal !== undefined && Number.isFinite(Number(rawScandal)))
    ? clamp(Math.round(Number(rawScandal)), 2000, 2100)
    : null;
  const hasScandal = lastScandalYear !== null;

  const bankruptCount = Math.max(0, Math.round(firstFinite(safeSt.bankruptCount, 0)));
  const warsFought = Math.max(0, Math.round(firstFinite(safeSt.warsFought, 0)));
  const annexedCount = Math.max(0, Math.round(firstFinite(safeSt.annexedCount, 0)));
  const regimeChanges = Array.isArray(safeSt.regimeChanges) ? safeSt.regimeChanges : [];
  const regimeChangeCount = regimeChanges.length;
  const choiceCount = Math.max(0, Math.round(firstFinite(safeSt.choiceCount, 0)));
  const policySwitchCount = Math.max(0, Math.round(firstFinite(safeSt.policySwitchCount, 0)));
  const crisisSurvived = Math.max(0, Math.round(firstFinite(safeSt.crisisSurvived, 0)));
  const wondersCount = countCollection(safeSt.wonders ?? wn?.wonders);
  const singularityTrack = isDead ? null : (safeSt.singularityTrack || wn?.singularityTrack || null);
  const hasSingularity = Boolean(singularityTrack);
  const nuclearWinter = Math.max(0, firstFinite(safeWorld.nuclearWinter, 0));

  let techTrackSum = 0;
  if (safeSt.techLevels && typeof safeSt.techLevels === 'object') {
    for (const v of Object.values(safeSt.techLevels)) {
      if (Number.isFinite(Number(v))) techTrackSum += Math.max(0, Number(v));
    }
  }

  const peakPowerRank = Math.min(
    firstValidRank(safeSt.peakPowerRank, initPowerRank),
    isDead ? initPowerRank : finalPowerRank,
  );
  const peakPowerYear = clamp(Math.round(firstFinite(safeSt.peakPowerYear, 2000)), 2000, endYear);
  const worstPowerRank = Math.max(
    firstValidRank(safeSt.worstPowerRank, initPowerRank),
    isDead ? 193 : finalPowerRank,
  );
  const worstPowerYear = clamp(Math.round(firstFinite(safeSt.worstPowerYear, isDead ? endYear : 2000)), 2000, endYear);
  const peakGdp = Math.max(initGdp, finalGdp, firstFinite(safeSt.peakGdp, finalGdp));
  const peakGdpYear = clamp(Math.round(firstFinite(safeSt.peakGdpYear, endYear)), 2000, endYear);

  const resolvedEnding = ending && ending.id ? ending : evaluateEnding(safeSt, safeWorld);
  const endingId = resolvedEnding?.id || 'ordinary_century';
  const endingTier = resolvedEnding?.tier || 'default';

  const corruptTier = (swissFund >= 55 || ledgerCount >= 3 || (hasScandal && (swissFund >= 35 || ledgerCount >= 2)))
    ? 'heavy'
    : (swissFund >= 32 || ledgerCount >= 1 || hasScandal)
      ? 'moderate'
      : 'clean';

  let arcKey = 'review.arc.quiet_decline';
  if (isDead) {
    arcKey = 'review.arc.early_exit';
  } else if (rankDelta >= 20 || (prospDelta >= 25 && rankDelta >= 5) || hasSingularity) {
    arcKey = 'review.arc.ascendant';
  } else if (initPowerRank <= 12 && finalPowerRank <= 12 && rankDelta >= -6) {
    arcKey = 'review.arc.hegemon_guard';
  } else if (Math.abs(rankDelta) < 12 && bankruptCount === 0 && regimeChangeCount <= 1) {
    arcKey = 'review.arc.steady_pillar';
  } else if (rankDelta >= -15 && (bankruptCount >= 1 || regimeChangeCount >= 2 || (worstPowerRank - peakPowerRank) >= 25)) {
    arcKey = 'review.arc.turbulent_ride';
  }

  const ctx = {
    isDead,
    deathReason,
    endYear,
    yearsElapsed,
    initPowerRank,
    finalPowerRank,
    initProspRank,
    finalProspRank,
    rankDelta,
    prospDelta,
    initGdp,
    finalGdp,
    gdpRatio,
    initGdpPpp,
    finalGdpPpp,
    gdpPppRatio,
    economy,
    happiness,
    liberty,
    stability,
    tech,
    initTech,
    techTrackSum,
    prestige,
    ecology,
    le,
    treasury,
    debt,
    swissFund,
    ledgerCount,
    lastScandalYear,
    bankruptCount,
    warsFought,
    annexedCount,
    regimeChanges,
    regimeChangeCount,
    choiceCount,
    policySwitchCount,
    crisisSurvived,
    wondersCount,
    singularityTrack,
    hasSingularity,
    nuclearWinter,
    peakPowerRank,
    peakPowerYear,
    worstPowerRank,
    worstPowerYear,
    peakGdp,
    peakGdpYear,
    endingId,
    endingTier,
    corruptTier,
  };

  const grades = computeGrades(ctx);
  const weights = [0.22, 0.20, 0.18, 0.16, 0.14, 0.10];
  let weighted = 0;
  let sCount = 0;
  let dCount = 0;
  for (let i = 0; i < grades.length; i += 1) {
    weighted += grades[i].score * weights[i];
    if (grades[i].grade === 'S') sCount += 1;
    if (grades[i].grade === 'D') dCount += 1;
  }
  const overallScore = Math.round(clamp(weighted - (isDead ? 18 : 0), 0, 100));
  let overallGrade = scoreToGrade(overallScore);
  if (isDead) {
    overallGrade = capGrade(overallGrade, endYear <= 2025 ? 'D' : 'C');
  }

  const turningPoints = buildTurningPoints(safeSt, ctx);
  const peerSummary = summarizePeers(peers, safeWorld, ctx);
  const { verdictKey, posterOneLinerKey } = selectVerdictAndPoster(ctx);

  const verdictParams = {
    endYear,
    yearsElapsed,
    initPowerRank,
    finalPowerRank,
    rankDeltaSigned: fmtSigned(rankDelta),
    gdpRatio: fmtRatio(gdpRatio),
    bankruptCount,
    regimeChangeCount,
    swissFund: Math.round(swissFund),
    ledgerCount,
    warsFought,
    overallGrade,
  };

  const posterOneLinerParams = {
    endYear,
    initPowerRank,
    finalPowerRank,
    rankDeltaSigned: fmtSigned(rankDelta),
    overallGrade,
    swissFund: Math.round(swissFund),
    bankruptCount,
  };

  // Era-arc ratios from st.eraStamps
  const stamps = Array.isArray(safeSt.eraStamps)
    ? [...safeSt.eraStamps].filter((s) => s && typeof s === 'object').sort((a, b) => firstFinite(a.year, 2000) - firstFinite(b.year, 2000))
    : [];
  const s2000 = stamps.find((s) => firstFinite(s.year, 2000) <= 2005) || { gdp: initGdp, tech: initTech };
  const s2026 = stamps.find((s) => firstFinite(s.year, 0) >= 2020 && firstFinite(s.year, 0) <= 2035) || null;
  const s2060 = stamps.find((s) => firstFinite(s.year, 0) >= 2055 && firstFinite(s.year, 0) <= 2070) || null;
  const g0 = Math.max(1, firstFinite(s2000.gdp, initGdp));
  const g1 = Math.max(1, firstFinite(s2026?.gdp, finalGdp));
  const g2 = Math.max(1, firstFinite(s2060?.gdp, finalGdp));

  let eraBodyKey = 'review.section.era_arc.body_full';
  if (endYear <= 2026 || (!s2026 && stamps.length <= 1)) {
    eraBodyKey = 'review.section.era_arc.body_era1_only';
  } else if (endYear <= 2060 || !s2060) {
    eraBodyKey = 'review.section.era_arc.body_two_eras';
  }

  const originBodyKey = isDead
    ? 'review.section.origin.body_dead'
    : (rankDelta > 0
      ? 'review.section.origin.body_up'
      : rankDelta < 0
        ? 'review.section.origin.body_down'
        : 'review.section.origin.body_flat');

  const tpBodyKey = isDead
    ? 'review.section.turning_points.body_dead'
    : (bankruptCount > 0 || crisisSurvived >= 3 || regimeChangeCount >= 2)
      ? 'review.section.turning_points.body_stormy'
      : 'review.section.turning_points.body_steady';

  let peersBodyKey = 'review.section.peers.body_trailing';
  if (peerSummary.total === 0) peersBodyKey = 'review.section.peers.body_none';
  else if (isDead) peersBodyKey = 'review.section.peers.body_dead';
  else if (peerSummary.aheadCount === peerSummary.total) peersBodyKey = 'review.section.peers.body_sweep';
  else if (peerSummary.aheadCount > peerSummary.total / 2) peersBodyKey = 'review.section.peers.body_ahead';

  const sections = [
    {
      id: 'origin',
      titleKey: 'review.section.origin.title',
      bodyKey: originBodyKey,
      params: {
        initPowerRank,
        finalPowerRank,
        rankDeltaAbs: Math.abs(rankDelta),
        rankDeltaSigned: fmtSigned(rankDelta),
        initProspRank,
        finalProspRank,
        prospDeltaSigned: fmtSigned(prospDelta),
        initGdpFmt: fmtGdp(initGdp),
        finalGdpFmt: fmtGdp(finalGdp),
        gdpRatio: fmtRatio(gdpRatio),
        initGdpPppFmt: fmtGdp(initGdpPpp),
        finalGdpPppFmt: fmtGdp(finalGdpPpp),
        endYear,
        yearsElapsed,
      },
    },
    {
      id: 'era_arc',
      titleKey: 'review.section.era_arc.title',
      bodyKey: eraBodyKey,
      params: {
        endYear,
        era1Ratio: fmtRatio(g1 / g0),
        era2Ratio: fmtRatio(g2 / g1),
        era3Ratio: fmtRatio(finalGdp / g2),
        techStart: Math.round(initTech),
        techEnd: Math.round(tech),
        techGain: fmtSigned(Math.round(tech - initTech)),
        regimeChangeCount,
        choiceCount,
      },
    },
    {
      id: 'turning_points',
      titleKey: 'review.section.turning_points.title',
      bodyKey: tpBodyKey,
      params: {
        peakPowerRank,
        peakPowerYear,
        worstPowerRank,
        worstPowerYear,
        peakGdpFmt: fmtGdp(peakGdp),
        peakGdpYear,
        bankruptCount,
        crisisSurvived,
        regimeChangeCount,
        warsFought,
        turningPointCount: turningPoints.length,
        endYear,
      },
    },
    {
      id: 'scorecard',
      titleKey: 'review.section.scorecard.title',
      bodyKey: 'review.section.scorecard.body',
      params: {
        overallGrade,
        overallScore,
        sCount,
        dCount,
        choiceCount,
        policySwitchCount,
      },
    },
    {
      id: 'peers',
      titleKey: 'review.section.peers.title',
      bodyKey: peersBodyKey,
      params: {
        total: peerSummary.total,
        survived: peerSummary.survived,
        fallen: peerSummary.total - peerSummary.survived,
        aheadCount: peerSummary.aheadCount,
        avgRankDelta: fmtSigned(peerSummary.avgRankDelta),
        playerDelta: fmtSigned(rankDelta),
        endYear,
      },
    },
    {
      id: 'verdict',
      titleKey: 'review.section.verdict.title',
      bodyKey: verdictKey,
      params: verdictParams,
    },
  ];

  return {
    arcKey,
    rankDelta,
    prospDelta,
    overallGrade,
    sections,
    grades,
    turningPoints,
    peerSummary,
    verdictKey,
    verdictParams,
    posterOneLinerKey,
    posterOneLinerParams,
  };
}
