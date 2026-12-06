/**
 * 29-ending waterfall evaluator (4 early-collapse + sci-fi/comeback + hegemon + satire + default).
 * Pure logic-only: returns i18n keys (titleKey, summaryKey, keywords).
 */

import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from './countries_193.js';
import { SMALL_NATION_POP_THRESHOLD } from './factions.js';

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

function resolveRanks(st, world) {
  let powerRank = null;
  if (Array.isArray(world?.powerRanks) && st?.iso3) {
    const idx = world.powerRanks.indexOf(st.iso3);
    if (idx >= 0) powerRank = idx + 1;
  } else if (Number.isFinite(world?.powerRank) && world.powerRank > 0) {
    powerRank = world.powerRank;
  } else if (Number.isFinite(st?.powerRank) && st.powerRank > 0) {
    powerRank = st.powerRank;
  }

  let prosperityRank = null;
  if (Array.isArray(world?.prosperityRanks) && st?.iso3) {
    const idx = world.prosperityRanks.indexOf(st.iso3);
    if (idx >= 0) prosperityRank = idx + 1;
  } else if (Number.isFinite(world?.prosperityRank) && world.prosperityRank > 0) {
    prosperityRank = world.prosperityRank;
  } else if (Number.isFinite(st?.prosperityRank) && st.prosperityRank > 0) {
    prosperityRank = st.prosperityRank;
  }

  return { powerRank, prosperityRank };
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
  const mult = Number(st?.singularityMult ?? 1);
  if (st?.singularityTrack === track && mult >= 3) return true;
  const wonderId = track === 'agi' ? 'agi_dominance' : 'superhuman_legion';
  return hasWonder(st, wonderId) && mult >= 3;
}

function qualifiesStarPioneer(st, world) {
  const holders = world?.singularityHolders;
  if (holders && Object.hasOwn(holders, 'starArk')) {
    const holder = holders.starArk;
    return typeof holder === 'string' && holder.length > 0 && holder === st?.iso3;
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
  // Tier 1: Early-death collapse interrupts (1..4)
  makeEnding('nuked', 'collapse', 1, (st) => Boolean(st.dead) && st.deathReason === 'nuked'),
  makeEnding('submerged', 'collapse', 2, (st) => Boolean(st.dead) && st.deathReason === 'submerged'),
  makeEnding('annexed', 'collapse', 3, (st) => Boolean(st.dead) && st.deathReason === 'annexed'),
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
      Number(st.annexedCount ?? 0) >= 2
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
      Number(st.prestige ?? 0) >= 80
      && Number(st.warsFought ?? 0) === 0
      && !hasFlag(st, 'ever_at_war')
      && Number(st.stability ?? 0) >= 65
      && (Number(st.allyBlocYears ?? 0) >= 10 || Number(st.policySwitchCount ?? 0) >= 4),
  ),
  makeEnding(
    'green_ark_guardian',
    'hegemon',
    15,
    (st) =>
      Number(st.ecology ?? 0) >= 82
      && Number(st.happiness ?? 0) >= 60
      && Number(st.economy ?? 0) >= 50,
  ),

  // Tier 5: Satirical regimes, financial magic & crisis survivors (16..24)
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
    (st) => getPolicy(st, 'regimeTrack') === 'commune' && Number(st.happiness ?? 0) >= 55,
  ),

  // Tier 5b: Demoted non-exclusive Lv.4 tech / Era-2 project endings (23..26)
  // Below strong-identity Tier 3-5 endings (8..22), above generic survival fallbacks (27..29).
  makeEnding(
    'cyber_deity',
    'singularity',
    23,
    (st) =>
      (hasWonder(st, 'ai_overlord')
        || hasFlag(st, 'ai_overlord')
        || hasFlag(st, 'ai_overlord_complete')
        || getTechLevel(st, 'ai') >= 4)
      && Number(st.happiness ?? 0) >= 75,
  ),
  makeEnding(
    'immortal_aristocracy',
    'singularity',
    24,
    (st) =>
      (hasWonder(st, 'immortality') || hasFlag(st, 'immortality') || getTechLevel(st, 'biotech') >= 4)
      && Number(st.le ?? 0) >= 88,
  ),
  makeEnding(
    'orbital_ascension',
    'singularity',
    25,
    (st) =>
      (hasWonder(st, 'space_elevator') || hasFlag(st, 'space_elevator') || getTechLevel(st, 'space') >= 4)
      && Number(st.prestige ?? 0) >= 70,
  ),
  makeEnding(
    'fusion_utopia',
    'singularity',
    26,
    (st) =>
      getTechLevel(st, 'fusion') >= 4
      && Number(st.ecology ?? 0) >= 65
      && Number(st.economy ?? 0) >= 65,
  ),

  // Tier 5c: Mild / generic survival fallbacks (27..28)
  makeEnding(
    'chill_island_watcher',
    'satire',
    27,
    (st) =>
      Number(st.warsFought ?? 0) === 0
      && !hasFlag(st, 'ever_at_war')
      && getPolicy(st, 'diploStance') === 'neutral'
      && Number(st.tech ?? 0) < 85
      && Number(st.bankruptCount ?? 0) === 0,
  ),
  makeEnding(
    'turbulent_survivor',
    'satire',
    28,
    (st) =>
      hasFlag(st, 'underground_revolt_active')
      || Number(st.bankruptCount ?? 0) >= 1
      || Number(st.stability ?? 50) < 35
      || Number(st.happiness ?? 50) < 35,
  ),

  // Tier 6: Default fallback (29)
  makeEnding('ordinary_century', 'default', 29, () => true),
];

const COLLAPSE_INCOMPATIBLE_BADGES = new Set([
  'turbulent_survivor',
  'chill_island_watcher',
  'cloud_republic',
]);

const MUTUALLY_EXCLUSIVE_BADGE_PAIRS = {
  turbulent_survivor: new Set(['chill_island_watcher']),
  chill_island_watcher: new Set(['turbulent_survivor']),
  diplomatic_grand_mediator: new Set(['iron_conqueror', 'nuclear_deterrence_empire']),
  iron_conqueror: new Set(['diplomatic_grand_mediator']),
  nuclear_deterrence_empire: new Set(['diplomatic_grand_mediator']),
};

const MILD_FALLBACK_BADGES = new Set(['chill_island_watcher', 'turbulent_survivor']);
const MAX_SUB_BADGES = 2;

function isCompatibleSubBadge(primary, candidate, chosen) {
  if (!candidate || candidate.id === primary.id) return false;
  if (candidate.id === 'ordinary_century') return false;
  if (candidate.tier === 'collapse') return false;
  if (primary.tier === 'collapse' && COLLAPSE_INCOMPATIBLE_BADGES.has(candidate.id)) return false;
  if (MUTUALLY_EXCLUSIVE_BADGE_PAIRS[primary.id]?.has(candidate.id)) return false;
  for (const prev of chosen) {
    if (MUTUALLY_EXCLUSIVE_BADGE_PAIRS[prev.id]?.has(candidate.id)) return false;
  }
  return true;
}

function selectSubBadges(primary, matches) {
  const strong = [];
  const mild = [];
  for (const def of matches) {
    if (def.id === primary.id || def.id === 'ordinary_century' || def.tier === 'collapse') continue;
    if (MILD_FALLBACK_BADGES.has(def.id)) {
      mild.push(def);
    } else {
      strong.push(def);
    }
  }
  const chosen = [];
  for (const def of [...strong, ...mild]) {
    if (chosen.length >= MAX_SUB_BADGES) break;
    if (isCompatibleSubBadge(primary, def, chosen)) {
      chosen.push({
        id: def.id,
        titleKey: def.titleKey,
        tier: def.tier,
      });
    }
  }
  return chosen;
}

/**
 * Evaluate waterfall priority endings and up to 2 compatible secondary epithet badges
 * for a CountryState against WorldState.
 * @param {object} st
 * @param {object} [world]
 * @returns {{ id: string, tier: string, priority: number, titleKey: string, summaryKey: string, keywords: string[], keywordKeys: string[], subBadges: Array<{ id: string, titleKey: string, tier: string }> }}
 */
export function evaluateEnding(st = {}, world = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeWorld = world && typeof world === 'object' ? world : {};
  const { powerRank, prosperityRank } = resolveRanks(safeSt, safeWorld);
  const ctx = { world: safeWorld, powerRank, prosperityRank };

  const matches = [];
  for (const def of ENDINGS) {
    if (def.match(safeSt, ctx)) {
      matches.push(def);
    }
  }

  const primary = matches[0] || ENDINGS[ENDINGS.length - 1];
  return {
    id: primary.id,
    tier: primary.tier,
    priority: primary.priority,
    titleKey: primary.titleKey,
    summaryKey: primary.summaryKey,
    keywords: [...primary.keywords],
    keywordKeys: [...primary.keywordKeys],
    subBadges: selectSubBadges(primary, matches),
  };
}
