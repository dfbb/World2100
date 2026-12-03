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
  if (Number.isFinite(st?.initPopOrder)) {
    return st.initPopOrder >= 143;
  }
  if (st?.iso3 && COUNTRIES_BY_ISO3[st.iso3]) {
    return BOTTOM_50_POP_ISO3.has(st.iso3);
  }
  if (Number.isFinite(st?.initPop) && st.initPop > 0) {
    return st.initPop <= BOTTOM_50_POP_CUTOFF;
  }
  return false;
}

function hasExclusiveSingularity(st, world, track) {
  const holder = world?.singularityHolders?.[track];
  if (typeof holder === 'string' && holder.length > 0) {
    return holder === st?.iso3;
  }
  if (st?.singularityTrack === track) return true;
  const wonderId = track === 'agi' ? 'agi_dominance' : 'superhuman_legion';
  return hasWonder(st, wonderId) && Number(st?.singularityMult ?? 1) >= 3;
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

  // Tier 2: Super sci-fi & exclusive singularity comebacks (5..11)
  makeEnding(
    'star_pioneer',
    'singularity',
    5,
    (st) => hasWonder(st, 'star_ark') || (getTechLevel(st, 'interstellar') >= 4 && Number(st.tech ?? 0) >= 130),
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
  makeEnding(
    'cyber_deity',
    'singularity',
    8,
    (st) =>
      (getPolicy(st, 'secretProject') === 'ai_overlord'
        || hasWonder(st, 'ai_overlord')
        || hasFlag(st, 'ai_overlord')
        || getTechLevel(st, 'ai') >= 4)
      && Number(st.happiness ?? 0) >= 75,
  ),
  makeEnding(
    'immortal_aristocracy',
    'singularity',
    9,
    (st) =>
      (hasWonder(st, 'immortality') || hasFlag(st, 'immortality') || getTechLevel(st, 'biotech') >= 4)
      && Number(st.le ?? 0) >= 88,
  ),
  makeEnding(
    'orbital_ascension',
    'singularity',
    10,
    (st) =>
      (hasWonder(st, 'space_elevator') || hasFlag(st, 'space_elevator') || getTechLevel(st, 'space') >= 4)
      && Number(st.prestige ?? 0) >= 70,
  ),
  makeEnding(
    'fusion_utopia',
    'singularity',
    11,
    (st) =>
      getTechLevel(st, 'fusion') >= 4
      && Number(st.ecology ?? 0) >= 65
      && Number(st.economy ?? 0) >= 65,
  ),

  // Tier 3: Small-nation prosperity & expansion comebacks (12..15)
  makeEnding(
    'mini_juggernaut',
    'comeback',
    12,
    (st, ctx) =>
      isBottom50Pop(st, ctx.world)
      && ctx.prosperityRank !== null
      && ctx.prosperityRank <= 5,
  ),
  makeEnding(
    'cloud_republic',
    'comeback',
    13,
    (st) => Boolean(st.seaLevelRisk) && (hasFlag(st, 'cloud_nation') || hasFlag(st, 'digital_ark')),
  ),
  makeEnding(
    'small_rich_paradise',
    'comeback',
    14,
    (st, ctx) =>
      isSmallNation(st)
      && ctx.prosperityRank !== null
      && ctx.prosperityRank <= 30
      && Number(st.happiness ?? 0) >= 65,
  ),
  makeEnding(
    'iron_conqueror',
    'comeback',
    15,
    (st, ctx) =>
      Number(st.annexedCount ?? 0) >= 2
      || (hasFlag(st, 'conquered_rivals') && ctx.powerRank !== null && ctx.powerRank <= 20)
      || (getPolicy(st, 'diploStance') === 'expansion' && Number(st.military ?? 0) >= 75 && ctx.powerRank !== null && ctx.powerRank <= 20),
  ),

  // Tier 4: Great power & geopolitical standings (16..19)
  makeEnding(
    'century_superpower',
    'hegemon',
    16,
    (st, ctx) => ctx.powerRank === 1 && Number(st.stability ?? 0) >= 55,
  ),
  makeEnding(
    'nuclear_deterrence_empire',
    'hegemon',
    17,
    (st) =>
      Boolean(st.hasNukes)
      && Number(st.military ?? 0) >= 75
      && (Number(st.liberty ?? 50) < 40 || getPolicy(st, 'diploStance') === 'wolf_diplomacy'),
  ),
  makeEnding(
    'diplomatic_grand_mediator',
    'hegemon',
    18,
    (st) =>
      Number(st.prestige ?? 0) >= 78
      && Number(st.warsFought ?? 0) === 0
      && !hasFlag(st, 'ever_at_war')
      && Number(st.stability ?? 0) >= 60,
  ),
  makeEnding(
    'green_ark_guardian',
    'hegemon',
    19,
    (st) =>
      Number(st.ecology ?? 0) >= 82
      && Number(st.happiness ?? 0) >= 60
      && Number(st.economy ?? 0) >= 50,
  ),

  // Tier 5: Satirical regimes, financial magic & crisis survivors (20..28)
  makeEnding(
    'iou_perpetual',
    'satire',
    20,
    (st) => Number(st.bankruptCount ?? 0) >= 3 || (Number(st.bankruptCount ?? 0) >= 2 && getDebtRatio(st) > 1.2),
  ),
  makeEnding(
    'tax_haven_monarch',
    'satire',
    21,
    (st) =>
      getPolicy(st, 'regimeTrack') === 'monarchy'
      && (getPolicy(st, 'budgetFocus') === 'tax_haven' || Number(st.swissFund ?? 0) >= 80),
  ),
  makeEnding(
    'financial_magician',
    'satire',
    22,
    (st) =>
      (getPolicy(st, 'budgetFocus') === 'tax_haven' || hasFlag(st, 'money_printer'))
      && Number(st.treasury ?? 0) >= 60
      && Number(st.economy ?? 0) >= 45,
  ),
  makeEnding(
    'shadow_kleptocracy',
    'satire',
    23,
    (st) => Number(st.swissFund ?? 0) >= 120 || (Array.isArray(st.secretLedger) && st.secretLedger.length >= 6),
  ),
  makeEnding(
    'cyber_dystopia_censor',
    'satire',
    24,
    (st) => Number(st.liberty ?? 50) < 25 && Number(st.stability ?? 0) >= 50 && Number(st.tech ?? 0) >= 60,
  ),
  makeEnding(
    'oligarch_shareholder_state',
    'satire',
    25,
    (st) => getPolicy(st, 'regimeTrack') === 'oligarchy' && Number(st.economy ?? 0) >= 55 && Number(st.happiness ?? 50) < 55,
  ),
  makeEnding(
    'commune_dreamer',
    'satire',
    26,
    (st) => getPolicy(st, 'regimeTrack') === 'commune' && Number(st.happiness ?? 0) >= 55,
  ),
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

/**
 * Evaluate waterfall priority endings for a CountryState against WorldState.
 * @param {object} st
 * @param {object} [world]
 * @returns {{ id: string, tier: string, priority: number, titleKey: string, summaryKey: string, keywords: string[], keywordKeys: string[] }}
 */
export function evaluateEnding(st = {}, world = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeWorld = world && typeof world === 'object' ? world : {};
  const { powerRank, prosperityRank } = resolveRanks(safeSt, safeWorld);
  const ctx = { world: safeWorld, powerRank, prosperityRank };

  for (const def of ENDINGS) {
    if (def.match(safeSt, ctx)) {
      return {
        id: def.id,
        tier: def.tier,
        priority: def.priority,
        titleKey: def.titleKey,
        summaryKey: def.summaryKey,
        keywords: [...def.keywords],
        keywordKeys: [...def.keywordKeys],
      };
    }
  }

  const fallback = ENDINGS[ENDINGS.length - 1];
  return {
    id: fallback.id,
    tier: fallback.tier,
    priority: fallback.priority,
    titleKey: fallback.titleKey,
    summaryKey: fallback.summaryKey,
    keywords: [...fallback.keywords],
    keywordKeys: [...fallback.keywordKeys],
  };
}
