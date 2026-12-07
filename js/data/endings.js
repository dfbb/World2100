/**
 * 29-ending historical epithet catalog bridged to sim-v3.9 multi-axis evaluateVictory().
 * All 29 legacy IDs (including historical `annexed` for i18n key compatibility) are preserved;
 * `annexed` is NEVER emitted at runtime.
 * Pure logic-only: returns i18n keys (titleKey, summaryKey, keywords) plus full `victoryReport`.
 */

import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from './countries_193.js';
import { SMALL_NATION_POP_THRESHOLD } from './factions.js';
import { evaluateVictory } from '../engine/victory.js';
import { deriveCardMods } from '../engine/card_draft.js';

const SORTED_BY_INIT_POP_ASC = [...COUNTRIES_193].sort((a, b) => a.init2000.pop - b.init2000.pop);
export const BOTTOM_50_POP_ISO3 = new Set(SORTED_BY_INIT_POP_ASC.slice(0, 50).map((c) => c.iso3));
export const BOTTOM_50_POP_CUTOFF = SORTED_BY_INIT_POP_ASC[49]?.init2000?.pop ?? 0;

function hasCollectionItem(collection, item) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(item);
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function hasFlag(st, flag) {
  return hasCollectionItem(st?.flags, flag);
}

function hasWonder(st, wonder) {
  return hasCollectionItem(st?.wonders, wonder);
}

function getPolicy(st, slot) {
  return st?.policies?.[slot] ?? null;
}

function getTechLevel(st, track) {
  const val = st?.techLevels?.[track];
  return Number.isFinite(val) ? val : 0;
}

function getDebtRatio(st) {
  return Number(st?.cumulativeDebt ?? 0) / 100;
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

function hasExclusiveSingularity(st, world, track) {
  const holders = world?.singularityHolders;
  if (holders && Object.hasOwn(holders, track)) {
    const holder = holders[track];
    return typeof holder === 'string' && holder.length > 0 && holder === st?.iso3 && !(st?.singularityMult < 3);
  }
  const geoProp = track === 'agi' ? 'singularityAgi' : 'singularitySuperhuman';
  const geoHolder = world?.geoState?.[geoProp] ?? world?.[geoProp];
  if (typeof geoHolder === 'string' && geoHolder.length > 0) {
    return geoHolder === st?.iso3;
  }
  const mult = Number(st?.singularityMult ?? 1);
  if (st?.singularityTrack === track && mult >= 3) return true;
  const wonderId = track === 'agi' ? 'agi_dominance' : 'superhuman_legion';
  return hasWonder(st, wonderId) && mult >= 3;
}

function qualifiesStarPioneer(st, world) {
  const starHolder = world?.singularityStarArk
    ?? world?.geoState?.singularityStarArk
    ?? world?.singularityHolders?.starArk;
  if (typeof starHolder === 'string' && starHolder.length > 0) {
    return starHolder === st?.iso3;
  }
  return hasWonder(st, 'star_ark')
    || (getTechLevel(st, 'interstellar') >= 4 && Number(st.tech ?? 0) >= 170);
}

function makeEnding(id, tier, priority, match) {
  const keywords = [
    `ending.${id}.kw1`,
    `ending.${id}.kw2`,
    `ending.${id}.kw3`,
    `ending.${id}.kw4`,
  ];
  return {
    id,
    tier,
    priority,
    titleKey: `ending.${id}.title`,
    summaryKey: `ending.${id}.summary`,
    keywords,
    keywordKeys: keywords,
    match,
  };
}

export const ENDINGS = [
  // Tier 1: Early-death collapse interrupts (1..4; `annexed` kept strictly for historical i18n key compatibility)
  makeEnding('nuked', 'collapse', 1, (st) => Boolean(st.dead) && st.deathReason === 'nuked'),
  makeEnding('submerged', 'collapse', 2, (st) => Boolean(st.dead) && st.deathReason === 'submerged'),
  makeEnding('annexed', 'collapse', 3, () => false),
  makeEnding('dissolved', 'collapse', 4, (st) => Boolean(st.dead)),

  // Tier 2: True Wonder & global exclusive singularities (5..7)
  makeEnding(
    'star_pioneer',
    'singularity',
    5,
    (st, ctx) => qualifiesStarPioneer(st, ctx.world),
  ),
  makeEnding(
    'superhuman_island',
    'singularity',
    6,
    (st, ctx) =>
      isSmallNation(st)
      && hasExclusiveSingularity(st, ctx.world, 'superhuman')
      && ctx.powerRank !== null
      && ctx.powerRank <= 20,
  ),
  makeEnding(
    'agi_hegemon',
    'singularity',
    7,
    (st, ctx) => hasExclusiveSingularity(st, ctx.world, 'agi'),
  ),

  // Tier 3: Small-nation prosperity & expansion comebacks (8..11)
  makeEnding(
    'mini_juggernaut',
    'comeback',
    8,
    (st, ctx) =>
      isBottom50Pop(st, ctx.world)
      && ctx.prosperityRank !== null
      && ctx.prosperityRank <= 5,
  ),
  makeEnding(
    'cloud_republic',
    'comeback',
    9,
    (st) => Boolean(st.seaLevelRisk) && (hasFlag(st, 'cloud_nation') || hasFlag(st, 'digital_ark')),
  ),
  makeEnding(
    'small_rich_paradise',
    'comeback',
    10,
    (st, ctx) =>
      isSmallNation(st)
      && ctx.prosperityRank !== null
      && ctx.prosperityRank <= 30
      && Number(st.happiness ?? 0) >= 65,
  ),
  makeEnding(
    'iron_conqueror',
    'comeback',
    11,
    (st, ctx) =>
      Number(st.victoryAcc?.puppetsWonWar ?? 0) >= 4
      || (hasFlag(st, 'conquered_rivals') && ctx.powerRank !== null && ctx.powerRank <= 20)
      || (getPolicy(st, 'diploStance') === 'expansion' && Number(st.military ?? 0) >= 75 && ctx.powerRank !== null && ctx.powerRank <= 20),
  ),

  // Tier 4: Great power & geopolitical standings (12..15)
  makeEnding(
    'century_superpower',
    'hegemon',
    12,
    (st, ctx) => ctx.powerRank === 1 && Number(st.stability ?? 0) >= 55,
  ),
  makeEnding(
    'nuclear_deterrence_empire',
    'hegemon',
    13,
    (st) =>
      Boolean(st.hasNukes)
      && Number(st.military ?? 0) >= 75
      && (Number(st.liberty ?? 50) < 40 || getPolicy(st, 'diploStance') === 'wolf_diplomacy'),
  ),
  makeEnding(
    'diplomatic_grand_mediator',
    'hegemon',
    14,
    (st) =>
      Number(st.prestige ?? 0) >= 78
      && Number(st.warsFought ?? 0) === 0
      && Number(st.stability ?? 0) >= 60,
  ),
  makeEnding(
    'green_ark_guardian',
    'hegemon',
    15,
    (st) =>
      (hasWonder(st, 'eden_biosphere') || Number(st.ecology ?? 0) >= 78)
      && Number(st.happiness ?? 0) >= 60
      && Number(st.economy ?? 0) >= 45,
  ),

  // Tier 5: Satirical regimes, financial magic & crisis survivors (16..22)
  makeEnding(
    'iou_perpetual',
    'satire',
    16,
    (st) => Number(st.bankruptCount ?? 0) >= 3 || (Number(st.bankruptCount ?? 0) >= 2 && getDebtRatio(st) > 1.2),
  ),
  makeEnding(
    'tax_haven_monarch',
    'satire',
    17,
    (st) =>
      getPolicy(st, 'regimeTrack') === 'monarchy'
      && (getPolicy(st, 'budgetFocus') === 'tax_haven' || Number(st.swissFund ?? 0) >= 80),
  ),
  makeEnding(
    'financial_magician',
    'satire',
    18,
    (st) =>
      (getPolicy(st, 'budgetFocus') === 'tax_haven' || hasFlag(st, 'money_printer'))
      && Number(st.treasury ?? 0) >= 60
      && Number(st.economy ?? 0) >= 45,
  ),
  makeEnding(
    'shadow_kleptocracy',
    'satire',
    19,
    (st) => Number(st.swissFund ?? 0) >= 120 || (Array.isArray(st.secretLedger) && st.secretLedger.length >= 6),
  ),
  makeEnding(
    'cyber_dystopia_censor',
    'satire',
    20,
    (st) => Number(st.liberty ?? 50) < 25 && Number(st.stability ?? 0) >= 50 && Number(st.tech ?? 0) >= 60,
  ),
  makeEnding(
    'oligarch_shareholder_state',
    'satire',
    21,
    (st) => getPolicy(st, 'regimeTrack') === 'oligarchy' && Number(st.economy ?? 0) >= 55 && Number(st.happiness ?? 50) < 55,
  ),
  makeEnding(
    'commune_dreamer',
    'satire',
    22,
    (st) => getPolicy(st, 'regimeTrack') === 'commune' && Number(st.happiness ?? 0) >= 58,
  ),

  // Tier 5b: Non-exclusive Lv.3+ tech / wonder endings (23..26)
  makeEnding(
    'cyber_deity',
    'singularity',
    23,
    (st) => (hasWonder(st, 'ai_overlord') || getTechLevel(st, 'ai') >= 3) && Number(st.happiness ?? 0) >= 64,
  ),
  makeEnding(
    'immortal_aristocracy',
    'singularity',
    24,
    (st) => (hasWonder(st, 'immortality') || getTechLevel(st, 'biotech') >= 3) && Number(st.le ?? 0) >= 86,
  ),
  makeEnding(
    'orbital_ascension',
    'singularity',
    25,
    (st) =>
      (hasWonder(st, 'space_elevator') || hasWonder(st, 'warp_array') || getTechLevel(st, 'space') >= 3)
      && Number(st.prestige ?? 0) >= 62,
  ),
  makeEnding(
    'fusion_utopia',
    'singularity',
    26,
    (st) =>
      (hasWonder(st, 'artificial_sun') || getTechLevel(st, 'fusion') >= 3)
      && Number(st.ecology ?? 0) >= 55
      && Number(st.economy ?? 0) >= 58,
  ),

  // Tier 5c: Mild / generic survival fallbacks (27..28)
  makeEnding(
    'chill_island_watcher',
    'satire',
    27,
    (st) => Number(st.warsFought ?? 0) === 0 && Number(st.bankruptCount ?? 0) === 0,
  ),
  makeEnding(
    'turbulent_survivor',
    'satire',
    28,
    (st) =>
      hasFlag(st, 'underground_revolt_active')
      || Number(st.bankruptCount ?? 0) >= 1
      || Number(st.stability ?? 50) < 38
      || Number(st.happiness ?? 50) < 38,
  ),

  // Tier 6: Default fallback (29)
  makeEnding('ordinary_century', 'default', 29, () => true),
];

export const ENDINGS_BY_ID = Object.freeze(
  Object.fromEntries(ENDINGS.map((e) => [e.id, e])),
);

function buildGeoAdapter(world) {
  if (!world || typeof world !== 'object') {
    return { bottom50PopIso3: BOTTOM_50_POP_ISO3 };
  }
  const bottom50 = world.bottom50PopIso3 instanceof Set ? world.bottom50PopIso3 : BOTTOM_50_POP_ISO3;
  if (!world.geoState || typeof world.geoState !== 'object') {
    return { ...world, bottom50PopIso3: bottom50 };
  }
  const gs = world.geoState;
  const holders = world.singularityHolders || {};
  return {
    ...gs,
    bottom50PopIso3: bottom50,
    powerRanks: Array.isArray(world.powerRanks) && world.powerRanks.length > 0 ? world.powerRanks : undefined,
    prosperityRanks: Array.isArray(world.prosperityRanks) && world.prosperityRanks.length > 0 ? world.prosperityRanks : undefined,
    singularityHolders: holders,
    singularityAgi: gs.singularityAgi ?? holders.agi ?? null,
    singularitySuperhuman: gs.singularitySuperhuman ?? holders.superhuman ?? null,
    singularityStarArk: world.singularityStarArk ?? gs.singularityStarArk ?? holders.starArk ?? null,
    blocRankings: Array.isArray(world.blocRankings) ? world.blocRankings : undefined,
  };
}

/**
 * Evaluate multi-axis victory via `evaluateVictory()` and map its `legacyEndingId`
 * onto the canonical 29-entry `ENDINGS` catalog (`annexed` is never emitted at runtime).
 * Attaches the full frozen `victoryReport` to the returned ending object.
 *
 * @param {object} [st]
 * @param {object} [world]
 * @param {{ cardMods?: object|null, acc?: object|null }} [opts]
 * @returns {{ id: string, tier: string, priority: number, titleKey: string, summaryKey: string, keywords: string[], keywordKeys: string[], subBadges: Array<{ id: string, titleKey: string, tier: string }>, victoryReport: object }}
 */
export function evaluateEnding(st = {}, world = {}, opts = {}) {
  if (!st || typeof st !== 'object') {
    const fallback = ENDINGS_BY_ID.ordinary_century;
    const emptyReport = evaluateVictory(
      { stability: 55, happiness: 55, warsFought: 1 },
      {},
      deriveCardMods([]),
      buildGeoAdapter(null),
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
  const safeWorld = world && typeof world === 'object' ? world : {};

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
  const geoArg = buildGeoAdapter(safeWorld);

  const victoryReport = evaluateVictory(stForEval, acc, cardMods, geoArg);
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
