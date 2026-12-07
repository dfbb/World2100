/**
 * 1080x1440 vertical share poster builder, PNG exporter & v3.9 settlement summary renderer.
 * Includes ornamental double border, SVG flag, M2 DQ art vignettes, legacy ending title + sub-badges,
 * v3.9 primary victory route badge, Grade S-D + overallScore (rawOverall + synBonus),
 * 6-axis horizontal comparison bars, 2100 Final Bloc Leaderboard Top 5,
 * built wonders + singularities (incl. star_ark), core active lane synergies (>=2 / >=3),
 * 100-year fortune spectrum, satirical summary & verdict, era stamps, and quotes.
 */

import {
  t,
  tCard,
  tLane,
  tBloc,
  tSinkWonder,
  countryName,
  getLang,
  getDir,
  biDiIsolate,
  biDiNum,
} from '../i18n/index.js';
import { COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { CARDS_112, SINK_WONDERS } from '../data/cards_112.js';
import { evaluateEnding, ENDINGS_BY_ID } from '../data/endings.js';
import { EVENTS_BY_ID } from '../data/events/index.js';
import { computeOfficialMoods } from '../engine/mood.js';
import { buildCenturyReview } from '../engine/chronicle_review.js';
import { deriveCardMods } from '../engine/card_draft.js';
import { evaluateVictory } from '../engine/victory.js';
import { resolveBlocColor } from './world_map.js';
import {
  getAtlasFrame,
  getAtlasManifest,
  getEventArtUrl,
  getOfficialPortraitUrl,
  getWorldMapUrl,
  isM2ArtLoaded,
  resolveOfficialVariant,
} from './atlas.js';

const PALETTE = Object.freeze({
  bg: '#F5EDD8',
  paper: '#FBF6E9',
  panel: 'rgba(255, 252, 244, 0.78)',
  ink: '#1D4E5F',
  inkMuted: '#5A6068',
  gold: '#E8B04B',
  goldDeep: '#9A6700',
  red: '#B3352C',
  green: '#15803D',
  mid: '#C9BFA8',
  track: 'rgba(29, 78, 95, 0.12)',
  charcoal: '#26282e',
  frameDark: '#1a2130',
});

export const POSTER_SIX_AXES = Object.freeze([
  'science',
  'domination',
  'economic',
  'diplomatic',
  'utopia',
  'bloc',
]);

const VALID_PRIMARY_ROUTES = new Set([
  'science',
  'domination',
  'economic',
  'diplomatic',
  'utopia',
  'bloc',
  'score',
  'collapse',
]);

const VALID_GRADES = new Set(['S', 'A', 'B', 'C', 'D']);

const AXIS_COLORS = Object.freeze({
  science: '#0284c7',
  domination: '#b3352c',
  economic: '#b45309',
  diplomatic: '#0d9488',
  utopia: '#15803d',
  bloc: '#6d28d9',
});

const ROUTE_TONES = Object.freeze({
  science: { bg: 'rgba(2, 132, 199, 0.14)', stroke: '#0369a1', text: '#0c4a6e' },
  domination: { bg: 'rgba(179, 53, 44, 0.14)', stroke: '#991b1b', text: '#7f1d1d' },
  economic: { bg: 'rgba(180, 83, 9, 0.14)', stroke: '#92400e', text: '#78350f' },
  diplomatic: { bg: 'rgba(13, 148, 136, 0.14)', stroke: '#0f766e', text: '#134e4a' },
  utopia: { bg: 'rgba(21, 128, 61, 0.14)', stroke: '#166534', text: '#14532d' },
  bloc: { bg: 'rgba(109, 40, 217, 0.14)', stroke: '#5b21b6', text: '#4c1d95' },
  score: { bg: 'rgba(29, 78, 95, 0.12)', stroke: '#1D4E5F', text: '#1D4E5F' },
  collapse: { bg: 'rgba(127, 29, 29, 0.16)', stroke: '#7f1d1d', text: '#7f1d1d' },
});

const GRADE_TONES = Object.freeze({
  S: { bg: 'rgba(232, 176, 75, 0.28)', stroke: '#9a6700', text: '#5c3a00' },
  A: { bg: 'rgba(22, 101, 52, 0.14)', stroke: '#166534', text: '#14532d' },
  B: { bg: 'rgba(29, 78, 95, 0.12)', stroke: '#1D4E5F', text: '#1D4E5F' },
  C: { bg: 'rgba(180, 83, 9, 0.12)', stroke: '#92400e', text: '#78350f' },
  D: { bg: 'rgba(179, 53, 44, 0.14)', stroke: '#B3352C', text: '#7f1d1d' },
});

const MAX_DECK_SIZE = 24;

const WONDER_ID_TO_CARD_ID = Object.freeze(
  Object.fromEntries(
    CARDS_112
      .filter((c) => c && c.wonder_id)
      .map((c) => [c.wonder_id, c.id]),
  ),
);

const SINK_WONDER_ID_SET = new Set(Object.values(SINK_WONDERS || {}));

const FONT_SANS_STACK = [
  '"Noto Sans"',
  '"IBM Plex Sans"',
  '"Noto Sans CJK SC"',
  '"Noto Sans SC"',
  '"PingFang SC"',
  '"Microsoft YaHei"',
  '"Noto Sans CJK TC"',
  '"Noto Sans TC"',
  '"Noto Sans CJK JP"',
  '"Hiragino Sans"',
  '"Noto Sans CJK KR"',
  '"Malgun Gothic"',
  '"Noto Sans Devanagari"',
  '"Kohinoor Devanagari"',
  '"Noto Sans Arabic"',
  '"Tahoma"',
  '"Geeza Pro"',
  '"Liberation Sans"',
  '"DejaVu Sans"',
  'sans-serif',
].join(',');

const FONT_SERIF_STACK = [
  '"Noto Serif"',
  '"Noto Serif SC"',
  '"Source Han Serif SC"',
  '"Noto Serif CJK SC"',
  '"Noto Serif CJK TC"',
  '"Noto Serif CJK JP"',
  '"Hiragino Mincho ProN"',
  '"Noto Serif CJK KR"',
  '"Noto Serif Devanagari"',
  '"Kohinoor Devanagari"',
  '"Noto Naskh Arabic"',
  '"Noto Sans Arabic"',
  '"Tahoma"',
  '"Geeza Pro"',
  '"Liberation Serif"',
  '"DejaVu Serif"',
  'Georgia',
  'serif',
].join(',');

const FONT_MONO_STACK = [
  '"IBM Plex Mono"',
  '"JetBrains Mono"',
  '"Noto Sans Mono"',
  '"Noto Sans"',
  '"Noto Sans CJK SC"',
  '"Noto Sans Devanagari"',
  '"Noto Sans Arabic"',
  '"DejaVu Sans Mono"',
  '"DejaVu Sans"',
  'monospace',
].join(',');

const LTR_CORE = '(?:[▲▼]\\d+|#\\d+|[A-Za-z0-9$][A-Za-z0-9.,:%$+\\-–—/#]*[A-Za-z0-9%$]|[+-]?\\d+(?:[.,]\\d+)?%?|[A-Za-z0-9])';
const LTR_SPAN_RE = new RegExp(`${LTR_CORE}(?:[ \\t]+(?:[–—\\-][ \\t]+)?${LTR_CORE})*`, 'g');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function finiteOr(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function toIdArray(collection) {
  if (!collection) return [];
  const raw = collection instanceof Set
    ? Array.from(collection)
    : (Array.isArray(collection) ? collection : []);
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function localizeWonderName(wonderId) {
  const id = String(wonderId || '').trim();
  if (!id) return '';
  if (SINK_WONDER_ID_SET.has(id)) {
    const sw = tSinkWonder(id);
    if (sw?.name && sw.name !== id) return sw.name;
  }
  const cardId = WONDER_ID_TO_CARD_ID[id];
  if (cardId) {
    const cd = tCard(cardId);
    if (cd?.name && cd.name !== cardId) return cd.name;
  }
  const projKey = `policy.secretProject.${id}`;
  const projTxt = t(projKey);
  if (projTxt && projTxt !== projKey) return projTxt;
  const wonderKey = `wonder.${id}`;
  const wonderTxt = t(wonderKey);
  if (wonderTxt && wonderTxt !== wonderKey) return wonderTxt;
  return id;
}

function normalizePrimaryVictory(raw, isDead) {
  if (isDead || raw === 'collapse' || raw === 'annexed') return 'collapse';
  const key = String(raw || '').trim();
  if (VALID_PRIMARY_ROUTES.has(key)) return key;
  return 'score';
}

function normalizeGrade(raw, fallback = 'B') {
  const g = String(raw || '').trim().toUpperCase();
  return VALID_GRADES.has(g) ? g : fallback;
}

function formatScoreDecimal(val) {
  const n = Math.round(finiteOr(val, 0) * 10) / 10;
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function buildWorldCtxSafe(safeSt, safeWorld) {
  if (typeof safeWorld.getWorldCtx === 'function') {
    try {
      const ctx = safeWorld.getWorldCtx(safeSt.iso3);
      if (ctx && typeof ctx === 'object') return ctx;
    } catch {
      // Fallback safely to raw world object
    }
  }
  return safeWorld;
}

function extractBlocRankings(rawReport, fallbackReport, safeWorld, worldCtx, targetIso, lang) {
  const source = (Array.isArray(rawReport?.blocRankings) && rawReport.blocRankings.length > 0)
    ? rawReport.blocRankings
    : ((Array.isArray(fallbackReport?.blocRankings) && fallbackReport.blocRankings.length > 0)
      ? fallbackReport.blocRankings
      : ((Array.isArray(safeWorld?.blocRankings) && safeWorld.blocRankings.length > 0)
        ? safeWorld.blocRankings
        : (Array.isArray(worldCtx?.blocRankings) ? worldCtx.blocRankings : [])));

  const blocsMap = safeWorld?.blocs || safeWorld?.geoState?.blocs || worldCtx?.blocs || {};

  return source
    .filter((row) => row && row.id)
    .slice(0, 5)
    .map((row, idx) => {
      const id = String(row.id);
      const meta = blocsMap[id] || {};
      const customNameIndex = Number.isInteger(row.customNameIndex)
        ? row.customNameIndex
        : (Number.isInteger(meta.customNameIndex) ? meta.customNameIndex : null);
      const leaderIso3 = String(row.leaderIso3 || row.leader || meta.originalLeaderIso3 || '').toUpperCase();
      const leaderRef = leaderIso3 ? COUNTRIES_BY_ISO3[leaderIso3] : null;
      const leaderIso2 = leaderRef?.iso2 || 'UN';
      const gdpShare = Number.isFinite(Number(row.gdpShare))
        ? clamp(row.gdpShare, 0, 1)
        : (Number.isFinite(Number(row.gdpSharePct)) ? clamp(row.gdpSharePct / 100, 0, 1) : 0);
      const gdpSharePct = Number.isFinite(Number(row.gdpSharePct))
        ? Math.round(clamp(row.gdpSharePct, 0, 100) * 10) / 10
        : Math.round(gdpShare * 1000) / 10;
      const cohesion = Math.round(clamp(row.cohesion ?? meta.cohesion ?? 0, 0, 100) * 10) / 10;
      const members = Math.max(0, Math.round(finiteOr(row.members ?? row.memberCount, 0)));
      const vassals = Math.max(0, Math.round(finiteOr(row.vassals ?? row.vassalCount, 0)));
      const rank = Number.isFinite(Number(row.rank)) && Number(row.rank) > 0
        ? Math.trunc(Number(row.rank))
        : idx + 1;
      const loc = tBloc({ id, customNameIndex });
      let playerRole = row.playerRole || 'none';
      if (playerRole === 'none' && targetIso && leaderIso3 === targetIso) {
        playerRole = 'leader';
      }
      return {
        rank,
        id,
        name: loc.name || id,
        color: resolveBlocColor(id, customNameIndex),
        customNameIndex,
        leaderIso3,
        leaderIso2,
        leaderName: leaderRef ? countryName(leaderRef.iso2, lang) : leaderIso3,
        members,
        vassals,
        gdpShare,
        gdpSharePct,
        cohesion,
        playerRole,
      };
    });
}

function buildSafeVictoryFallback(safeSt, safeWorld, worldCtx, cardMods) {
  try {
    const geoArg = safeWorld?.geoState
      ? {
          ...safeWorld.geoState,
          blocRankings: Array.isArray(safeWorld.blocRankings) ? safeWorld.blocRankings : undefined,
          singularityHolders: safeWorld.singularityHolders || worldCtx?.singularityHolders || {},
          singularityStarArk: safeWorld.singularityStarArk ?? safeWorld.geoState.singularityStarArk ?? null,
        }
      : worldCtx;
    return evaluateVictory(safeSt, safeSt.victoryAcc || null, cardMods, geoArg);
  } catch {
    return {
      axisScores: { science: 0, domination: 0, economic: 0, diplomatic: 0, utopia: 0 },
      axisCapped: { science: 0, domination: 0, economic: 0, diplomatic: 0, utopia: 0 },
      blocScore: 0,
      blocCapped: 0,
      primaryVictory: safeSt.dead ? 'collapse' : 'score',
      leadingAxis: 'science',
      blocVictory: false,
      blocVictoryRole: 'none',
      rawOverall: 0,
      overallScore: 0,
      grade: safeSt.dead ? 'D' : 'C',
      synBonus: 0,
      legacyEndingId: safeSt.dead ? 'dissolved' : 'ordinary_century',
      blocRankings: [],
      topMargin: 0,
      subBadges: [],
    };
  }
}

/**
 * Resolve normalized v3.9 settlement summary data from `st`, `world`, and `ending`.
 * Safely handles missing or partial legacy `victoryReport` objects without throwing.
 * @param {object} st
 * @param {object} [world]
 * @param {object|null} [ending]
 * @param {{ victoryReport?: object|null, cardMods?: object|null, lang?: string }} [options]
 * @returns {object}
 */
export function resolvePosterVictorySummary(st, world = {}, ending = null, options = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeWorld = world && typeof world === 'object' ? world : {};
  const worldCtx = buildWorldCtxSafe(safeSt, safeWorld);
  const lang = options?.lang || getLang();
  const ownedIds = toIdArray(safeSt.ownedCards);
  const cardMods = options?.cardMods || deriveCardMods(ownedIds);

  const resolvedEnding = ending && typeof ending === 'object'
    ? ending
    : evaluateEnding(safeSt, worldCtx, { cardMods });
  const rawReport = (options?.victoryReport && typeof options.victoryReport === 'object')
    ? options.victoryReport
    : (resolvedEnding?.victoryReport && typeof resolvedEnding.victoryReport === 'object'
      ? resolvedEnding.victoryReport
      : null);

  const needsFallback = !rawReport
    || !rawReport.axisScores
    || !rawReport.primaryVictory
    || !Number.isFinite(Number(rawReport.overallScore))
    || !Array.isArray(rawReport.blocRankings);
  const fallbackReport = needsFallback ? buildSafeVictoryFallback(safeSt, safeWorld, worldCtx, cardMods) : null;

  const isDead = Boolean(safeSt.dead);
  const primaryVictory = normalizePrimaryVictory(
    rawReport?.primaryVictory ?? fallbackReport?.primaryVictory,
    isDead,
  );
  const rawLegacyId = String(
    resolvedEnding?.id
    || rawReport?.legacyEndingId
    || fallbackReport?.legacyEndingId
    || 'ordinary_century',
  );
  const legacyEndingId = rawLegacyId === 'annexed' ? 'dissolved' : rawLegacyId;
  const legacyDef = ENDINGS_BY_ID[legacyEndingId] || ENDINGS_BY_ID.ordinary_century;

  const blocVictoryRole = rawReport?.blocVictoryRole === 'hegemon_leader'
    || rawReport?.blocVictoryRole === 'coalition_victor'
    ? rawReport.blocVictoryRole
    : ((fallbackReport?.blocVictoryRole === 'hegemon_leader' || fallbackReport?.blocVictoryRole === 'coalition_victor')
      ? fallbackReport.blocVictoryRole
      : 'none');
  const blocVictory = Boolean(rawReport?.blocVictory ?? fallbackReport?.blocVictory ?? (primaryVictory === 'bloc'));

  const blocRoleKey = blocVictoryRole === 'hegemon_leader'
    ? 'poster.v39.role_hegemon'
    : (blocVictoryRole === 'coalition_victor' ? 'poster.v39.role_member' : null);

  const rawOverall = Math.round(Math.max(0, finiteOr(rawReport?.rawOverall, finiteOr(fallbackReport?.rawOverall, 0))) * 100) / 100;
  const overallScore = Math.round(clamp(
    rawReport?.overallScore ?? fallbackReport?.overallScore ?? rawOverall,
    0,
    100,
  ));
  const synBonus = Math.round(Math.max(0, finiteOr(rawReport?.synBonus, finiteOr(fallbackReport?.synBonus, 0))) * 100) / 100;
  const grade = normalizeGrade(rawReport?.grade ?? fallbackReport?.grade, 'C');

  const leadingAxis = VALID_PRIMARY_ROUTES.has(rawReport?.leadingAxis)
    ? rawReport.leadingAxis
    : (fallbackReport?.leadingAxis || 'science');

  const axes = POSTER_SIX_AXES.map((ax) => {
    const score = ax === 'bloc'
      ? Math.max(0, finiteOr(rawReport?.blocScore, finiteOr(fallbackReport?.blocScore, 0)))
      : Math.max(0, finiteOr(rawReport?.axisScores?.[ax], finiteOr(fallbackReport?.axisScores?.[ax], 0)));
    const capped = ax === 'bloc'
      ? Math.round(clamp(rawReport?.blocCapped ?? fallbackReport?.blocCapped ?? score, 0, 100))
      : Math.round(clamp(rawReport?.axisCapped?.[ax] ?? fallbackReport?.axisCapped?.[ax] ?? score, 0, 100));
    return {
      id: ax,
      labelKey: `axis.${ax}`,
      label: t(`axis.${ax}`),
      score: Math.round(score * 10) / 10,
      capped,
      color: AXIS_COLORS[ax] || PALETTE.ink,
      isPrimary: primaryVictory === ax,
      isLeading: leadingAxis === ax,
    };
  });

  // Singularities (agi, superhuman, star_ark)
  const iso3 = safeSt.iso3 || safeWorld.playerIso3 || null;
  const holders = safeWorld.singularityHolders || worldCtx?.singularityHolders || {};
  const gs = safeWorld.geoState || {};
  const rawWonders = toIdArray(safeSt.wonders);
  const holdsAgi = Boolean(
    !isDead && (
      safeSt.singularityTrack === 'agi'
      || (iso3 && (holders.agi === iso3 || gs.singularityAgi === iso3))
    ),
  );
  const holdsSuperhuman = Boolean(
    !isDead && (
      safeSt.singularityTrack === 'superhuman'
      || (iso3 && (holders.superhuman === iso3 || gs.singularitySuperhuman === iso3))
    ),
  );
  const holdsStarArk = Boolean(
    !isDead && (
      safeSt.singularityTrack === 'star_ark'
      || (iso3 && (
        holders.starArk === iso3
        || safeWorld.singularityStarArk === iso3
        || gs.singularityStarArk === iso3
      ))
    ),
  );

  const singularities = [];
  if (holdsAgi) singularities.push({ track: 'agi', labelKey: 'wonder.agi_dominance', name: t('wonder.agi_dominance') });
  if (holdsSuperhuman) singularities.push({ track: 'superhuman', labelKey: 'wonder.superhuman_legion', name: t('wonder.superhuman_legion') });
  if (holdsStarArk) singularities.push({ track: 'star_ark', labelKey: 'policy.secretProject.star_ark', name: t('policy.secretProject.star_ark') });

  const wonders = rawWonders
    .filter((id) => id !== 'agi_dominance' && id !== 'superhuman_legion')
    .filter((id) => !(id === 'star_ark' && holdsStarArk))
    .map((id) => ({
      id,
      kind: SINK_WONDER_ID_SET.has(id) ? 'sink' : (WONDER_ID_TO_CARD_ID[id] ? 'card' : 'legacy'),
      name: localizeWonderName(id),
    }));

  const laneCounts = cardMods?.laneCounts || {};
  const activeLaneIds = Array.isArray(cardMods?.activeLanes) ? cardMods.activeLanes : [];
  const activeLanes = activeLaneIds
    .map((laneId) => {
      const count = Math.max(2, Math.trunc(finiteOr(laneCounts[laneId], 2)));
      const tier = count >= 3 ? 3 : 2;
      const loc = tLane(laneId);
      return {
        id: laneId,
        name: loc?.name || laneId,
        count,
        stacks: count - 1,
        tier,
      };
    })
    .sort((a, b) => (b.count - a.count) || (b.tier - a.tier) || a.id.localeCompare(b.id));

  const subBadges = [];
  const rawSubs = Array.isArray(resolvedEnding?.subBadges)
    ? resolvedEnding.subBadges
    : (Array.isArray(rawReport?.subBadges) ? rawReport.subBadges : []);
  for (const item of rawSubs) {
    if (!item) continue;
    const bid = typeof item === 'string' ? item : item.id;
    if (bid === 'annexed' || bid === legacyEndingId || bid === 'ordinary_century') continue;
    if (typeof item === 'object' && item.titleKey) {
      subBadges.push({ id: bid || '', titleKey: item.titleKey, tier: item.tier || '' });
    } else if (bid && ENDINGS_BY_ID[bid] && ENDINGS_BY_ID[bid].tier !== 'collapse') {
      const def = ENDINGS_BY_ID[bid];
      subBadges.push({ id: def.id, titleKey: def.titleKey, tier: def.tier });
    }
    if (subBadges.length >= 2) break;
  }

  const topBlocs = extractBlocRankings(rawReport, fallbackReport, safeWorld, worldCtx, iso3, lang);

  return {
    ending: resolvedEnding,
    legacyEndingId,
    titleKey: resolvedEnding?.titleKey || legacyDef.titleKey,
    summaryKey: resolvedEnding?.summaryKey || legacyDef.summaryKey,
    primaryVictory,
    primaryLabelKey: `axis.${primaryVictory}`,
    leadingAxis,
    blocVictory,
    blocVictoryRole,
    blocRoleKey,
    grade,
    overallScore,
    rawOverall,
    synBonus,
    axes,
    wonders,
    singularities,
    activeLanes,
    cardsDrafted: ownedIds.length,
    maxDeckSize: MAX_DECK_SIZE,
    topBlocs,
    subBadges,
    totalStacks: Math.max(0, finiteOr(cardMods?.totalStacks, 0)),
  };
}

/**
 * Build pure semantic HTML for the v3.9 settlement showcase card (styled via logical RTL rules in `css/newspaper.css`).
 * Zero DOM dependencies — safe in headless Node tests and browser screens.
 * @param {object} st
 * @param {object} [world]
 * @param {{ ending?: object|null, victoryReport?: object|null, cardMods?: object|null, lang?: string }} [options]
 * @returns {string}
 */
export function buildSettlementSummaryHtml(st, world = {}, options = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const lang = options?.lang || getLang();
  const dir = getDir(lang);
  const summary = resolvePosterVictorySummary(safeSt, world, options?.ending || null, {
    ...options,
    lang,
  });

  const routeLabel = t(summary.primaryLabelKey);
  const roleChip = summary.primaryVictory === 'bloc' && summary.blocRoleKey
    ? `<span class="settlement-role-chip" data-bloc-role="${escapeHtml(summary.blocVictoryRole)}">${escapeHtml(t(summary.blocRoleKey))}</span>`
    : '';

  const subBadgePrefix = t('end.sub_badge_prefix');
  const subBadgesHtml = summary.subBadges.length > 0
    ? '<div class="settlement-sub-badges" data-settlement="sub-badges">'
      + `<span class="settlement-sub-label">${escapeHtml(t('end.sub_badges_label'))}</span>`
      + summary.subBadges.map((b) => (
        `<span class="settlement-chip settlement-chip--sub" data-sub-badge="${escapeHtml(b.id)}">${escapeHtml(`${subBadgePrefix}${t(b.titleKey)}`)}</span>`
      )).join('')
      + '</div>'
    : '';

  const axesHtml = summary.axes
    .map((ax) => {
      const pct = clamp(ax.capped, 0, 100);
      const cls = `settlement-axis-row${ax.isPrimary ? ' is-primary' : ''}${ax.isLeading ? ' is-leading' : ''}`;
      return (
        `<div class="${cls}" data-axis="${escapeHtml(ax.id)}">`
        + `<span class="settlement-axis-label">${escapeHtml(ax.label)}</span>`
        + `<div class="settlement-axis-track"><div class="settlement-axis-fill" style="--bar-pct:${pct}%;background:${escapeHtml(ax.color)};"></div></div>`
        + `<span class="settlement-axis-val">${biDiNum(ax.capped)}</span>`
        + '</div>'
      );
    })
    .join('');

  const blocsHtml = summary.topBlocs.length > 0
    ? summary.topBlocs
      .map((b) => {
        const cohPct = clamp(b.cohesion, 0, 100);
        const isPlayer = b.playerRole && b.playerRole !== 'none';
        const leaderFlag = b.leaderIso2
          ? `<img class="flag-icon settlement-bloc-flag" src="assets/flags/${escapeHtml(b.leaderIso2.toLowerCase())}.svg" alt="${escapeHtml(b.leaderIso3)}" />`
          : '';
        return (
          `<div class="settlement-bloc-row${isPlayer ? ' is-player-bloc' : ''}" data-bloc-id="${escapeHtml(b.id)}">`
          + '<div class="settlement-bloc-main">'
          + `<span class="settlement-bloc-rank">${biDiNum(`#${b.rank}`)}</span>`
          + `<i class="settlement-bloc-swatch" style="background:${escapeHtml(b.color)};" aria-hidden="true"></i>`
          + `<span class="settlement-bloc-name">${escapeHtml(b.name)}</span>`
          + `<span class="settlement-bloc-gdp">${biDiNum(`${b.gdpSharePct.toFixed(1)}%`)}</span>`
          + '</div>'
          + '<div class="settlement-bloc-sub">'
          + `<span class="settlement-bloc-leader">${leaderFlag}${escapeHtml(b.leaderName || b.leaderIso3)}</span>`
          + `<span class="settlement-bloc-counts">${escapeHtml(t('map.bloc.members'))} ${biDiNum(b.members)} · ${escapeHtml(t('hud.vassals'))} ${biDiNum(b.vassals)}</span>`
          + `<span class="settlement-bloc-cohesion-wrap"><span class="settlement-bloc-cohesion-bar"><i style="--bar-pct:${cohPct}%;"></i></span>${biDiNum(Math.round(cohPct))}</span>`
          + '</div>'
          + '</div>'
        );
      })
      .join('')
    : `<p class="settlement-empty">${escapeHtml(t('map.bloc.empty'))}</p>`;

  const wonderItemsHtml = [
    ...summary.singularities.map((s) => (
      `<span class="settlement-chip settlement-chip--singularity" data-singularity="${escapeHtml(s.track)}">★ ${escapeHtml(s.name)}</span>`
    )),
    ...summary.wonders.map((w) => (
      `<span class="settlement-chip settlement-chip--wonder" data-wonder="${escapeHtml(w.id)}" data-wonder-kind="${escapeHtml(w.kind)}">${escapeHtml(w.name)}</span>`
    )),
  ].join('');

  const lanesHtml = summary.activeLanes.length > 0
    ? summary.activeLanes.map((ln) => (
      `<span class="settlement-chip settlement-chip--lane-t${ln.tier}" data-lane="${escapeHtml(ln.id)}" data-lane-tier="${ln.tier}">${escapeHtml(ln.name)} ${biDiNum(`×${ln.count}`)}</span>`
    )).join('')
    : `<span class="settlement-empty">${biDiNum(`${summary.cardsDrafted}/${summary.maxDeckSize}`)}</span>`;

  const synSign = `+${formatScoreDecimal(summary.synBonus)}`;

  return (
    `<section class="settlement-v39" data-hud="settlement-v39" data-primary-victory="${escapeHtml(summary.primaryVictory)}" data-grade="${escapeHtml(summary.grade)}" dir="${escapeHtml(dir)}">`
    + '<header class="settlement-head">'
    + '<div class="settlement-route-group">'
    + `<span class="settlement-kicker">${escapeHtml(t('poster.v39.primary_victory'))}</span>`
    + `<div class="settlement-victory-badge settlement-victory-badge--${escapeHtml(summary.primaryVictory)}">`
    + `<strong>${escapeHtml(routeLabel)}</strong>${roleChip}`
    + '</div>'
    + `<h3 class="settlement-legacy-title" data-ending-id="${escapeHtml(summary.legacyEndingId)}">${escapeHtml(t(summary.titleKey))}</h3>`
    + subBadgesHtml
    + '</div>'
    + '<div class="settlement-score-card">'
    + `<div class="settlement-grade-chip settlement-grade-chip--${escapeHtml(summary.grade.toLowerCase())}">`
    + `<span class="settlement-grade-letter">${escapeHtml(summary.grade)}</span>`
    + `<span class="settlement-grade-score">${biDiNum(summary.overallScore)}</span>`
    + '</div>'
    + '<div class="settlement-score-meta">'
    + `<span>${escapeHtml(t('poster.v39.raw_score'))}: <b>${biDiNum(formatScoreDecimal(summary.rawOverall))}</b></span>`
    + `<span>${escapeHtml(t('poster.v39.syn_bonus'))}: <b>${biDiNum(synSign)}</b></span>`
    + `<span>${escapeHtml(t('poster.v39.cards_drafted'))}: <b>${biDiNum(`${summary.cardsDrafted}/${summary.maxDeckSize}`)}</b></span>`
    + '</div>'
    + '</div>'
    + '</header>'
    + '<div class="settlement-grid">'
    + '<div class="settlement-card settlement-axes-card">'
    + `<h4 class="settlement-card-title">${escapeHtml(t('poster.v39.axes_chart'))}</h4>`
    + `<div class="settlement-axes-list">${axesHtml}</div>`
    + '</div>'
    + '<div class="settlement-card settlement-blocs-card">'
    + `<h4 class="settlement-card-title">${escapeHtml(t('poster.v39.bloc_leaderboard'))}</h4>`
    + `<div class="settlement-blocs-list">${blocsHtml}</div>`
    + '</div>'
    + '</div>'
    + '<div class="settlement-chips-grid">'
    + '<div class="settlement-card settlement-wonders-card">'
    + `<h4 class="settlement-card-title">${escapeHtml(t('poster.v39.wonders_built'))}</h4>`
    + `<div class="settlement-chip-row">${wonderItemsHtml || `<span class="settlement-empty">${escapeHtml(t('poster.v39.no_wonders'))}</span>`}</div>`
    + '</div>'
    + '<div class="settlement-card settlement-lanes-card">'
    + `<h4 class="settlement-card-title">${escapeHtml(t('poster.v39.core_lanes'))}</h4>`
    + `<div class="settlement-chip-row">${lanesHtml}</div>`
    + '</div>'
    + '</div>'
    + '</section>'
  );
}

function makeFont(sizePx, { weight = '400', style = '', family = FONT_SANS_STACK } = {}) {
  const parts = [];
  if (style) parts.push(style);
  if (weight) parts.push(String(weight));
  parts.push(`${Math.round(sizePx)}px`);
  parts.push(family);
  return parts.join(' ');
}

function isolateRtlText(str, isRtl) {
  const raw = String(str ?? '');
  if (!isRtl || !raw || raw.includes('\u2066')) return raw;
  return raw.replace(LTR_SPAN_RE, (m) => biDiIsolate(m));
}

function segmentGraphemes(str) {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return [...seg.segment(str)].map((s) => s.segment);
  }
  return [...str];
}

function roundRect(ctx, px, py, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(px + rr, py);
  ctx.arcTo(px + w, py, px + w, py + h, rr);
  ctx.arcTo(px + w, py + h, px, py + h, rr);
  ctx.arcTo(px, py + h, px, py, rr);
  ctx.arcTo(px, py, px + w, py, rr);
  ctx.closePath();
}

function parseFontPx(fontStr) {
  const m = String(fontStr || '').match(/(\d+(?:\.\d+)?)px/);
  return m ? Number(m[1]) : 16;
}

function safeMeasureWidth(ctx, text, approxPx) {
  if (typeof ctx.measureText === 'function') {
    const res = ctx.measureText(text);
    if (res && Number.isFinite(res.width)) return res.width;
  }
  const px = approxPx ?? parseFontPx(ctx.font) * 0.62;
  return String(text || '').length * px;
}

function tokenizeForWrap(ctx, raw, maxWidth, approxPx) {
  if (/\s/.test(raw)) {
    const words = raw.split(/\s+/).filter(Boolean);
    const out = [];
    for (const w of words) {
      if (safeMeasureWidth(ctx, w, approxPx) <= maxWidth) {
        out.push(w);
      } else {
        let chunk = '';
        for (const g of segmentGraphemes(w)) {
          const next = chunk + g;
          if (safeMeasureWidth(ctx, next, approxPx) > maxWidth && chunk) {
            out.push(chunk);
            chunk = g;
          } else {
            chunk = next;
          }
        }
        if (chunk) out.push(chunk);
      }
    }
    return { units: out, sep: ' ' };
  }
  return { units: segmentGraphemes(raw), sep: '' };
}

function wrapTextFit(ctx, text, maxWidth, maxLines = 3, approxPx = 16) {
  const raw = String(text || '').trim();
  if (!raw) return { lines: [], truncated: false };
  const { units, sep } = tokenizeForWrap(ctx, raw, maxWidth, approxPx);

  const lines = [];
  let current = '';
  for (let i = 0; i < units.length; i += 1) {
    const unit = units[i];
    const candidate = current ? `${current}${sep}${unit}` : unit;
    if (safeMeasureWidth(ctx, candidate, approxPx) > maxWidth && current) {
      if (lines.length + 1 >= maxLines) {
        const graphemes = segmentGraphemes(current);
        while (
          graphemes.length > 1
          && safeMeasureWidth(ctx, `${graphemes.join('').trimEnd()}…`, approxPx) > maxWidth
        ) {
          graphemes.pop();
          while (graphemes.length > 1 && /^\s+$/.test(graphemes[graphemes.length - 1])) {
            graphemes.pop();
          }
        }
        const trimmed = graphemes.join('').trimEnd();
        lines.push(`${trimmed}…`);
        return { lines, truncated: true };
      }
      lines.push(current);
      current = unit;
    } else {
      current = candidate;
    }
  }
  if (current) {
    lines.push(current);
  }
  return { lines: lines.slice(0, maxLines), truncated: false };
}

function truncateSingleLine(ctx, text, maxWidth, approxPx) {
  const raw = String(text || '').trim();
  if (!raw || safeMeasureWidth(ctx, raw, approxPx) <= maxWidth) return raw;
  const graphemes = segmentGraphemes(raw);
  while (
    graphemes.length > 1
    && safeMeasureWidth(ctx, `${graphemes.join('').trimEnd()}…`, approxPx) > maxWidth
  ) {
    graphemes.pop();
    while (graphemes.length > 1 && /^\s+$/.test(graphemes[graphemes.length - 1])) {
      graphemes.pop();
    }
  }
  return `${graphemes.join('').trimEnd()}…`;
}

function fitFontToWidth(ctx, text, {
  maxSize = 24,
  minSize = 11,
  step = 1,
  maxWidth = 900,
  weight = '700',
  style = '',
  family = FONT_SANS_STACK,
} = {}) {
  const str = String(text || '');
  let chosen = minSize;
  for (let size = maxSize; size >= minSize; size -= step) {
    ctx.font = makeFont(size, { weight, style, family });
    if (safeMeasureWidth(ctx, str, size * 0.58) <= maxWidth) {
      chosen = size;
      break;
    }
  }
  ctx.font = makeFont(chosen, { weight, style, family });
  return { size: chosen, width: safeMeasureWidth(ctx, str, chosen * 0.58) };
}

function fitWrappedBlock(ctx, text, {
  maxSize = 26,
  minSize = 14,
  step = 2,
  maxWidth = 900,
  maxLines = 3,
  weight = '400',
  style = '',
  family = FONT_SERIF_STACK,
} = {}) {
  const raw = String(text || '').trim();
  if (!raw) return { size: maxSize, lines: [], truncated: false };
  let fallback = { size: minSize, lines: [], truncated: true };
  for (let size = maxSize; size >= minSize; size -= step) {
    ctx.font = makeFont(size, { weight, style, family });
    const res = wrapTextFit(ctx, raw, maxWidth, maxLines, size * 0.58);
    if (!res.truncated) {
      return { size, lines: res.lines, truncated: false };
    }
    fallback = { size, lines: res.lines, truncated: true };
  }
  ctx.font = makeFont(fallback.size, { weight, style, family });
  return fallback;
}

function fitTitleLines(ctx, text, {
  maxSize = 48,
  minSize = 22,
  maxWidth = 900,
  maxLines = 2,
  weight = '900',
  family = FONT_SERIF_STACK,
} = {}) {
  const raw = String(text || '').trim();
  if (!raw) return { size: maxSize, lines: [] };
  const singleMin = Math.max(minSize + 4, Math.round(maxSize * 0.62));
  for (let size = maxSize; size >= singleMin; size -= 2) {
    ctx.font = makeFont(size, { weight, family });
    if (safeMeasureWidth(ctx, raw, size * 0.58) <= maxWidth) {
      return { size, lines: [raw] };
    }
  }
  const wrapped = fitWrappedBlock(ctx, raw, {
    maxSize: Math.round(maxSize * 0.78),
    minSize,
    step: 2,
    maxWidth,
    maxLines,
    weight,
    family,
  });
  return { size: wrapped.size, lines: wrapped.lines };
}

function drawSubBadgesStrip(ctx, { W, innerW, topY, label, badges, isRtl }) {
  if (!Array.isArray(badges) || badges.length === 0) return null;
  const pillH = 26;
  const gap = 10;
  const padX = 20;
  const pillBg = 'rgba(232, 176, 75, 0.22)';
  const pillStroke = '#9a6700';
  const pillText = '#5c3a00';

  const drawPill = (boxX, boxY, boxW, text, fontSize) => {
    ctx.fillStyle = pillBg;
    roundRect(ctx, boxX, boxY, boxW, pillH, pillH / 2);
    ctx.fill();
    ctx.strokeStyle = pillStroke;
    ctx.lineWidth = 1.5;
    roundRect(ctx, boxX, boxY, boxW, pillH, pillH / 2);
    ctx.stroke();

    const maxTextW = Math.max(36, boxW - 14);
    ctx.font = makeFont(fontSize, { weight: '700', family: FONT_SANS_STACK });
    const safeText = truncateSingleLine(ctx, text, maxTextW, fontSize * 0.6);
    ctx.fillStyle = pillText;
    ctx.textAlign = 'center';
    ctx.fillText(safeText, boxX + boxW / 2, boxY + Math.round(pillH * 0.69), maxTextW);
  };

  const labelGap = label ? 10 : 0;
  for (let size = 15; size >= 11; size -= 1) {
    const labelPx = Math.max(10, size - 1);
    let labelW = 0;
    if (label) {
      ctx.font = makeFont(labelPx, { weight: '700', family: FONT_MONO_STACK });
      labelW = Math.ceil(safeMeasureWidth(ctx, label, labelPx * 0.6));
    }
    ctx.font = makeFont(size, { weight: '700', family: FONT_SANS_STACK });
    const pillWidths = badges.map((txt) => Math.ceil(safeMeasureWidth(ctx, txt, size * 0.6)) + padX);
    const pillsTotalW = pillWidths.reduce((acc, w) => acc + w + gap, -gap);
    const totalW = labelW + labelGap + pillsTotalW;
    if (totalW <= innerW) {
      let curX = isRtl ? (W / 2 + totalW / 2) : (W / 2 - totalW / 2);
      if (label) {
        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = makeFont(labelPx, { weight: '700', family: FONT_MONO_STACK });
        ctx.textAlign = 'center';
        const lBoxX = isRtl ? curX - labelW : curX;
        const safeLabelMaxW = Math.min(innerW, Math.max(20, labelW + 2));
        ctx.fillText(label, lBoxX + labelW / 2, topY + Math.round(pillH * 0.69), safeLabelMaxW);
        curX = isRtl ? lBoxX - labelGap : lBoxX + labelW + labelGap;
      }
      badges.forEach((txt, idx) => {
        const pw = pillWidths[idx];
        const boxX = isRtl ? curX - pw : curX;
        drawPill(boxX, topY, pw, txt, size);
        curX = isRtl ? boxX - gap : boxX + pw + gap;
      });
      return topY + pillH;
    }
  }

  let pillRowY = topY;
  if (label) {
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.textAlign = 'center';
    const lFit = fitFontToWidth(ctx, label, {
      maxSize: 12,
      minSize: 10,
      step: 1,
      maxWidth: innerW,
      weight: '700',
      family: FONT_MONO_STACK,
    });
    const safeLabel = truncateSingleLine(ctx, label, innerW, lFit.size * 0.6);
    ctx.fillText(safeLabel, W / 2, topY + lFit.size, innerW);
    pillRowY = topY + lFit.size + 6;
  }

  const maxEachW = Math.floor((innerW - gap * (badges.length - 1)) / badges.length);
  let chosenSize = 11;
  let pillWidths = badges.map(() => maxEachW);
  for (let size = 14; size >= 11; size -= 1) {
    ctx.font = makeFont(size, { weight: '700', family: FONT_SANS_STACK });
    const rawWidths = badges.map((txt) => Math.ceil(safeMeasureWidth(ctx, txt, size * 0.6)) + 16);
    const totalW = rawWidths.reduce((acc, w) => acc + w + gap, -gap);
    if (totalW <= innerW && rawWidths.every((w) => w <= innerW)) {
      chosenSize = size;
      pillWidths = rawWidths;
      break;
    }
    if (size === 11) {
      chosenSize = 11;
      pillWidths = rawWidths.map((w) => Math.min(maxEachW, Math.max(60, w)));
    }
  }
  const rowW = pillWidths.reduce((acc, w) => acc + w + gap, -gap);
  let curX = isRtl ? (W / 2 + rowW / 2) : (W / 2 - rowW / 2);
  badges.forEach((txt, idx) => {
    const pw = pillWidths[idx];
    const boxX = isRtl ? curX - pw : curX;
    drawPill(boxX, pillRowY, pw, txt, chosenSize);
    curX = isRtl ? boxX - gap : boxX + pw + gap;
  });
  return pillRowY + pillH;
}

function layoutKeywordRows(ctx, keywords, maxWidth) {
  if (!keywords.length) {
    return { rows: [], fontSize: 17, chipH: 32, rowGap: 7, padX: 26, gap: 10 };
  }
  const singleConfigs = [
    { fontSize: 18, padX: 28, gap: 11, chipH: 34 },
    { fontSize: 16, padX: 24, gap: 9, chipH: 32 },
    { fontSize: 14, padX: 20, gap: 8, chipH: 30 },
    { fontSize: 13, padX: 16, gap: 7, chipH: 28 },
  ];
  for (const cfg of singleConfigs) {
    ctx.font = makeFont(cfg.fontSize, { weight: '700', family: FONT_SANS_STACK });
    const widths = keywords.map((kw) => Math.min(maxWidth, safeMeasureWidth(ctx, kw, cfg.fontSize * 0.6) + cfg.padX));
    const totalW = widths.reduce((acc, w) => acc + w + cfg.gap, -cfg.gap);
    if (totalW <= maxWidth) {
      return {
        ...cfg,
        rowGap: 6,
        rows: [keywords.map((text, idx) => ({ text, width: widths[idx], fontSize: cfg.fontSize }))],
      };
    }
  }
  const cfg = { fontSize: 13, padX: 16, gap: 8, chipH: 28, rowGap: 6 };
  const half = Math.ceil(keywords.length / 2);
  const split = [keywords.slice(0, half), keywords.slice(half)].filter((r) => r.length > 0);
  const rows = split.map((rowKws) => {
    const maxChipW = Math.floor((maxWidth - cfg.gap * (rowKws.length - 1)) / rowKws.length);
    return rowKws.map((text) => {
      const fit = fitFontToWidth(ctx, text, {
        maxSize: cfg.fontSize,
        minSize: 10,
        step: 1,
        maxWidth: Math.max(48, maxChipW - cfg.padX),
        weight: '700',
        family: FONT_SANS_STACK,
      });
      const safeText = truncateSingleLine(ctx, text, Math.max(48, maxChipW - cfg.padX), fit.size * 0.6);
      return {
        text: safeText,
        width: Math.min(maxChipW, safeMeasureWidth(ctx, safeText, fit.size * 0.6) + cfg.padX),
        fontSize: fit.size,
      };
    });
  });
  return { ...cfg, rows };
}

function drawHorizontalPillRow(ctx, pills, { W, innerW, topY, pillH = 30, gap = 10, maxFont = 16, minFont = 10, isRtl }) {
  if (!pills.length) return topY;
  let fontPx = maxFont;
  const maxEach = Math.floor((innerW - gap * (pills.length - 1)) / pills.length);
  const measure = (px) => {
    ctx.font = makeFont(px, { weight: '800', family: FONT_SANS_STACK });
    const widths = pills.map((p) => Math.min(maxEach, Math.ceil(safeMeasureWidth(ctx, p.text, px * 0.6)) + 24));
    const total = widths.reduce((acc, w) => acc + w + gap, -gap);
    return { widths, total };
  };
  let m = measure(fontPx);
  while (fontPx > minFont && m.total > innerW) {
    fontPx -= 1;
    m = measure(fontPx);
  }
  // If raw widths still exceed individually, clamp gracefully to innerW
  const scale = m.total > innerW ? (innerW - gap * (pills.length - 1)) / Math.max(1, m.widths.reduce((a, b) => a + b, 0)) : 1;
  const finalWidths = m.widths.map((w) => Math.max(44, Math.floor(w * scale)));
  const totalW = finalWidths.reduce((acc, w) => acc + w + gap, -gap);
  let curX = isRtl ? (W / 2 + totalW / 2) : (W / 2 - totalW / 2);

  pills.forEach((pill, idx) => {
    const pw = finalWidths[idx];
    const boxX = isRtl ? curX - pw : curX;
    ctx.fillStyle = pill.tone.bg;
    roundRect(ctx, boxX, topY, pw, pillH, pillH / 2);
    ctx.fill();
    ctx.strokeStyle = pill.tone.stroke;
    ctx.lineWidth = 1.8;
    roundRect(ctx, boxX, topY, pw, pillH, pillH / 2);
    ctx.stroke();

    const maxTextW = Math.max(30, pw - 14);
    const fit = fitFontToWidth(ctx, pill.text, {
      maxSize: fontPx,
      minSize: minFont,
      step: 1,
      maxWidth: maxTextW,
      weight: '800',
      family: FONT_SANS_STACK,
    });
    const safeText = truncateSingleLine(ctx, pill.text, maxTextW, fit.size * 0.6);
    ctx.fillStyle = pill.tone.text;
    ctx.textAlign = 'center';
    ctx.fillText(safeText, boxX + pw / 2, topY + Math.round(pillH * 0.69), maxTextW);
    curX = isRtl ? boxX - gap : boxX + pw + gap;
  });
  return topY + pillH;
}

function drawSixAxisAndBlocPanel(ctx, summary, { PAD, innerW, topY, isRtl }) {
  const panelH = 176;
  const colGap = 16;
  const colW = Math.floor((innerW - colGap) / 2);
  const axesX = isRtl ? (PAD + colW + colGap) : PAD;
  const blocsX = isRtl ? PAD : (PAD + colW + colGap);

  const drawCardShell = (cx, title) => {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, cx, topY, colW, panelH, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(29, 78, 95, 0.32)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, cx, topY, colW, panelH, 8);
    ctx.stroke();

    const headText = isolateRtlText(title, isRtl);
    const maxHeadW = colW - 24;
    const hFit = fitFontToWidth(ctx, headText, {
      maxSize: 14,
      minSize: 10,
      step: 1,
      maxWidth: maxHeadW,
      weight: '800',
      family: FONT_MONO_STACK,
    });
    const safeHead = truncateSingleLine(ctx, headText, maxHeadW, hFit.size * 0.6);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.fillText(safeHead, isRtl ? (cx + colW - 12) : (cx + 12), topY + 21, maxHeadW);

    ctx.strokeStyle = 'rgba(232, 176, 75, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + 12, topY + 29);
    ctx.lineTo(cx + colW - 12, topY + 29);
    ctx.stroke();
  };

  // Start Column: 6-Axis Horizontal Comparison Bars
  drawCardShell(axesX, t('poster.v39.axes_chart'));
  const labelW = 140;
  const valW = 36;
  const padX = 12;
  const barGap = 8;
  const barW = Math.max(80, colW - padX * 2 - labelW - valW - barGap * 2);
  const rowStep = 22;
  const barH = 11;

  summary.axes.forEach((ax, i) => {
    const ry = topY + 45 + i * rowStep;
    const pct = clamp(ax.capped, 0, 100) / 100;
    const lblRaw = isolateRtlText(ax.isPrimary ? `★ ${ax.label}` : ax.label, isRtl);
    ctx.font = makeFont(12, { weight: ax.isPrimary ? '800' : '600', family: FONT_SANS_STACK });
    const safeLbl = truncateSingleLine(ctx, lblRaw, labelW, 7.2);
    ctx.fillStyle = ax.isPrimary ? PALETTE.red : PALETTE.ink;
    ctx.textAlign = isRtl ? 'right' : 'left';
    const lblX = isRtl ? (axesX + colW - padX) : (axesX + padX);
    ctx.fillText(safeLbl, lblX, ry, labelW);

    const trackX = isRtl ? (axesX + padX + valW + barGap) : (axesX + padX + labelW + barGap);
    const trackY = ry - 10;
    ctx.fillStyle = PALETTE.track;
    roundRect(ctx, trackX, trackY, barW, barH, 4);
    ctx.fill();

    const fillW = Math.max(pct > 0 ? 4 : 0, Math.round(barW * pct));
    if (fillW > 0) {
      ctx.fillStyle = ax.isPrimary ? PALETTE.goldDeep : ax.color;
      const fx = isRtl ? (trackX + barW - fillW) : trackX;
      roundRect(ctx, fx, trackY, fillW, barH, 4);
      ctx.fill();
    }

    const valTxt = isRtl ? biDiIsolate(String(ax.capped)) : String(ax.capped);
    ctx.font = makeFont(12, { weight: '700', family: FONT_MONO_STACK });
    ctx.fillStyle = ax.isPrimary ? PALETTE.red : PALETTE.inkMuted;
    ctx.textAlign = isRtl ? 'left' : 'right';
    const valX = isRtl ? (axesX + padX) : (axesX + colW - padX);
    ctx.fillText(valTxt, valX, ry, valW);
  });

  // End Column: 2100 Final Bloc Leaderboard Top 5
  drawCardShell(blocsX, t('poster.v39.bloc_leaderboard'));
  if (summary.topBlocs.length === 0) {
    const emptyTxt = isolateRtlText(t('map.bloc.empty'), isRtl);
    const maxW = colW - 28;
    ctx.font = makeFont(14, { weight: '600', style: 'italic', family: FONT_SANS_STACK });
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.textAlign = 'center';
    ctx.fillText(truncateSingleLine(ctx, emptyTxt, maxW, 8.4), blocsX + colW / 2, topY + 108, maxW);
  } else {
    const bStep = 27;
    summary.topBlocs.slice(0, 5).forEach((b, i) => {
      const by = topY + 49 + i * bStep;
      const isPlayer = b.playerRole && b.playerRole !== 'none';
      if (isPlayer) {
        ctx.fillStyle = 'rgba(232, 176, 75, 0.2)';
        roundRect(ctx, blocsX + 8, by - 16, colW - 16, 25, 4);
        ctx.fill();
      }
      const rankStr = isRtl ? biDiIsolate(`#${b.rank}`) : `#${b.rank}`;
      ctx.font = makeFont(12, { weight: '800', family: FONT_MONO_STACK });
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = isRtl ? 'right' : 'left';
      ctx.fillText(rankStr, isRtl ? (blocsX + colW - 14) : (blocsX + 14), by - 1, 26);

      // Colored swatch dot
      const dotX = isRtl ? (blocsX + colW - 44) : (blocsX + 44);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(dotX, by - 5, 5, 0, Math.PI * 2);
      ctx.fill();

      // Bloc name + leader ISO3
      const nameMaxW = Math.max(90, colW - 178);
      const bTitle = isolateRtlText(`${b.name} (${b.leaderIso3 || '—'})`, isRtl);
      ctx.font = makeFont(12, { weight: isPlayer ? '800' : '600', family: FONT_SANS_STACK });
      ctx.fillStyle = isPlayer ? PALETTE.red : PALETTE.ink;
      ctx.textAlign = isRtl ? 'right' : 'left';
      const nameX = isRtl ? (blocsX + colW - 56) : (blocsX + 56);
      ctx.fillText(truncateSingleLine(ctx, bTitle, nameMaxW, 7.2), nameX, by - 1, nameMaxW);

      // GDP share % + compact cohesion bar
      const gdpTxt = isRtl ? biDiIsolate(`${b.gdpSharePct.toFixed(1)}%`) : `${b.gdpSharePct.toFixed(1)}%`;
      ctx.font = makeFont(11, { weight: '700', family: FONT_MONO_STACK });
      ctx.fillStyle = PALETTE.inkMuted;
      ctx.textAlign = isRtl ? 'left' : 'right';
      ctx.fillText(gdpTxt, isRtl ? (blocsX + 14) : (blocsX + colW - 14), by - 1, 52);

      const miniW = 46;
      const miniH = 6;
      const miniX = isRtl ? (blocsX + 70) : (blocsX + colW - 70 - miniW);
      const miniY = by - 8;
      ctx.fillStyle = PALETTE.track;
      roundRect(ctx, miniX, miniY, miniW, miniH, 3);
      ctx.fill();
      const cPct = clamp(b.cohesion, 0, 100) / 100;
      const cFillW = Math.max(cPct > 0 ? 3 : 0, Math.round(miniW * cPct));
      if (cFillW > 0) {
        ctx.fillStyle = b.cohesion >= 72 ? PALETTE.green : (b.cohesion >= 48 ? PALETTE.goldDeep : PALETTE.red);
        roundRect(ctx, isRtl ? (miniX + miniW - cFillW) : miniX, miniY, cFillW, miniH, 3);
        ctx.fill();
      }
    });
  }

  return topY + panelH;
}

function drawWondersAndLanesStrip(ctx, summary, { PAD, innerW, topY, isRtl }) {
  const stripH = 56;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, PAD, topY, innerW, stripH, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(29, 78, 95, 0.24)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, PAD, topY, innerW, stripH, 8);
  ctx.stroke();

  const drawLabeledLine = (rowY, labelStr, valueStr, accentColor) => {
    const padX = 14;
    const lblText = isolateRtlText(`${labelStr}:`, isRtl);
    ctx.font = makeFont(12, { weight: '800', family: FONT_MONO_STACK });
    const lblW = Math.min(200, Math.ceil(safeMeasureWidth(ctx, lblText, 7.2)) + 6);
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.textAlign = isRtl ? 'right' : 'left';
    const lx = isRtl ? (PAD + innerW - padX) : (PAD + padX);
    ctx.fillText(truncateSingleLine(ctx, lblText, lblW, 7.2), lx, rowY, lblW);

    const valMaxW = Math.max(120, innerW - padX * 2 - lblW - 10);
    const valText = isolateRtlText(valueStr, isRtl);
    ctx.font = makeFont(12, { weight: '700', family: FONT_SANS_STACK });
    ctx.fillStyle = accentColor;
    ctx.textAlign = isRtl ? 'right' : 'left';
    const vx = isRtl ? (PAD + innerW - padX - lblW - 10) : (PAD + padX + lblW + 10);
    ctx.fillText(truncateSingleLine(ctx, valText, valMaxW, 7.2), vx, rowY, valMaxW);
  };

  const wonderLabels = [
    ...summary.singularities.map((s) => `★ ${s.name}`),
    ...summary.wonders.map((w) => w.name),
  ];
  const wondersText = wonderLabels.length > 0 ? wonderLabels.slice(0, 5).join(' · ') : t('poster.v39.no_wonders');
  drawLabeledLine(
    topY + 21,
    t('poster.v39.wonders_built'),
    wondersText,
    wonderLabels.length > 0 ? PALETTE.goldDeep : PALETTE.inkMuted,
  );

  const laneLabels = summary.activeLanes.slice(0, 6).map((ln) => `${ln.tier >= 3 ? '★' : '◆'} ${ln.name} ×${ln.count}`);
  const lanesText = laneLabels.length > 0
    ? laneLabels.join(' · ')
    : `${summary.cardsDrafted}/${summary.maxDeckSize}`;
  drawLabeledLine(
    topY + 43,
    t('poster.v39.core_lanes'),
    lanesText,
    summary.activeLanes.some((l) => l.tier >= 3) ? PALETTE.goldDeep : (laneLabels.length > 0 ? PALETTE.green : PALETTE.inkMuted),
  );

  return topY + stripH;
}

function buildCenturySpectrum(st) {
  const endYear = Math.max(2000, Math.min(2100, Number(st?.year ?? 2000)));
  const markByYear = new Map();
  for (const m of st?.yearMarks || []) {
    if (Number.isFinite(Number(m?.year))) markByYear.set(Number(m.year), m);
  }
  const cells = [];
  for (let y = 2000; y <= endYear; y += 1) {
    const m = markByYear.get(y);
    if (!m) {
      cells.push(PALETTE.mid);
    } else if (
      (st?.dead && y === endYear)
      || m.bankrupt
      || Number(m.stability ?? 50) < 30
      || Number(m.economy ?? 50) < 30
      || Number(m.happiness ?? 50) < 30
    ) {
      cells.push(PALETTE.red);
    } else if ((Number(m.economy ?? 50) >= 60 || Number(m.happiness ?? 50) >= 62) && Number(m.stability ?? 50) >= 45) {
      cells.push(PALETTE.gold);
    } else {
      cells.push(PALETTE.mid);
    }
  }
  return cells;
}

function isDrawableImage(img) {
  if (!img) return false;
  if (img.complete === false) return false;
  if (img.naturalWidth !== undefined && img.naturalWidth <= 0) return false;
  return true;
}

function loadSafeImage(url, timeoutMs = 2000) {
  if (typeof Image === 'undefined' || !url) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    let timer = null;
    const finish = (val) => {
      if (!settled) {
        settled = true;
        if (timer !== null && typeof clearTimeout === 'function') {
          clearTimeout(timer);
        }
        resolve(val);
      }
    };
    img.onload = () => finish(isDrawableImage(img) ? img : null);
    img.onerror = () => finish(null);
    img.src = url;
    if (!settled && typeof setTimeout === 'function') {
      timer = setTimeout(() => finish(null), timeoutMs);
    }
  });
}

function pickRepresentativeEventArt(st, ending) {
  const logs = Array.isArray(st?.historyLog) ? st.historyLog : [];
  for (let i = logs.length - 1; i >= 0; i -= 1) {
    const item = logs[i];
    if (item?.eventId && EVENTS_BY_ID[item.eventId]) {
      const ev = EVENTS_BY_ID[item.eventId];
      if (item.kind === 'event') {
        return { category: ev.category, subtype: ev.subtype };
      }
    }
  }
  const eid = String(ending?.id || '').toLowerCase();
  if (eid.includes('nuke') || st?.deathReason === 'nuked') return { category: 'war', subtype: 'nuke' };
  if (eid.includes('star') || eid.includes('space')) return { category: 'weird', subtype: 'interstellar' };
  if (eid.includes('ai') || eid.includes('cyber') || eid.includes('singularity')) return { category: 'tech', subtype: 'ai_robot' };
  if (eid.includes('bankrupt') || eid.includes('debt')) return { category: 'economy', subtype: 'crash' };
  if (eid.includes('submerged') || eid.includes('sea')) return { category: 'disaster', subtype: 'flood' };
  if (eid.includes('war')) return { category: 'war', subtype: 'worldwar' };
  return { category: 'economy', subtype: 'boom' };
}

function pickRepresentativeRole(st, ending) {
  const eid = String(ending?.id || '').toLowerCase();
  if (eid.includes('nuke') || eid.includes('war')) return 'military';
  if (eid.includes('ai') || eid.includes('star') || eid.includes('tech') || eid.includes('super')) return 'tech';
  if (eid.includes('bankrupt') || eid.includes('finance') || eid.includes('tax')) return 'finance';
  if (eid.includes('swiss') || eid.includes('broker') || eid.includes('oligarch')) return 'broker';
  if (Number(st?.tech ?? 0) >= 85) return 'tech';
  return 'diplomacy';
}

function formatPop(pop) {
  const n = Number(pop ?? 0);
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
}

function safeDrawImage(ctx, img, ...args) {
  if (!isDrawableImage(img) || typeof ctx.drawImage !== 'function') return false;
  let opts = null;
  const drawArgs = args.slice();
  if (drawArgs.length === 5 && drawArgs[4] && typeof drawArgs[4] === 'object') {
    opts = drawArgs.pop();
  }
  const usePixelArt = Boolean(opts?.pixelArt);
  try {
    if (usePixelArt) {
      ctx.imageSmoothingEnabled = false;
    }
    if (opts?.fit === 'cover' && drawArgs.length === 4) {
      const [dx, dy, dw, dh] = drawArgs;
      const srcW = Number(img.naturalWidth || img.width || 0);
      const srcH = Number(img.naturalHeight || img.height || 0);
      if (srcW > 0 && srcH > 0 && dw > 0 && dh > 0) {
        const hBias = Math.max(0, Math.min(1, Number(opts.horizontalBias ?? 0.5)));
        const vBias = Math.max(0, Math.min(1, Number(opts.verticalBias ?? 0.5)));
        const srcRatio = srcW / srcH;
        const dstRatio = dw / dh;
        let sx = 0;
        let sy = 0;
        let sw = srcW;
        let sh = srcH;
        if (Math.abs(srcRatio - dstRatio) > 1e-4) {
          if (srcRatio > dstRatio) {
            sw = srcH * dstRatio;
            sx = (srcW - sw) * hBias;
          } else {
            sh = srcW / dstRatio;
            sy = (srcH - sh) * vBias;
          }
        }
        ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
        return true;
      }
    }
    ctx.drawImage(img, ...drawArgs);
    return true;
  } catch {
    return false;
  } finally {
    if (usePixelArt) {
      ctx.imageSmoothingEnabled = true;
    }
  }
}

/**
 * Build a 1080x1440 vertical share poster Canvas.
 * Supports optional `options.canvasFactory` for headless Node testing.
 * @param {object} st
 * @param {object} [world]
 * @param {Array<{ year: number, text: string }>} [quotes]
 * @param {{ canvasFactory?: (w: number, h: number) => object, ending?: object, review?: object, victoryReport?: object }} [options]
 * @returns {Promise<HTMLCanvasElement|object>}
 */
export async function buildPosterCanvas(st, world = {}, quotes = [], options = {}) {
  const W = 1080;
  const H = 1440;
  const PAD = 72;

  const cv = typeof options.canvasFactory === 'function'
    ? options.canvasFactory(W, H)
    : document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d');

  const safeSt = st && typeof st === 'object' ? st : {};
  const safeWorld = world && typeof world === 'object' ? world : {};
  const worldCtx = buildWorldCtxSafe(safeSt, safeWorld);
  const lang = getLang();
  const dir = getDir(lang);
  const isRtl = dir === 'rtl';
  x.direction = isRtl ? 'rtl' : 'ltr';

  const vSummary = resolvePosterVictorySummary(safeSt, safeWorld, options.ending || null, {
    victoryReport: options.victoryReport || null,
    cardMods: options.cardMods || null,
    lang,
  });
  const ending = vSummary.ending;
  const review = options.review || buildCenturyReview(safeSt, safeWorld, options.peers || [], ending);

  const innerW = W - PAD * 2;
  const cName = isolateRtlText(countryName(safeSt.iso2 || safeSt.iso3 || 'UN', lang), isRtl);
  const endYear = Math.max(2000, Math.min(2100, Number(safeSt.year ?? 2000)));
  const titleText = isolateRtlText(t(vSummary.titleKey), isRtl);
  const summaryText = isolateRtlText(t(vSummary.summaryKey), isRtl);
  const keywords = (ending.keywordKeys || [])
    .map((k) => isolateRtlText(t(k), isRtl))
    .filter(Boolean)
    .slice(0, 4);
  const subBadgePrefix = t('end.sub_badge_prefix');
  const subBadges = vSummary.subBadges
    .map((b) => isolateRtlText(`${subBadgePrefix}${t(b.titleKey)}`, isRtl))
    .filter(Boolean);
  const powerRank = Number(worldCtx?.powerRank ?? safeSt.powerRank ?? 193);
  const prospRank = Number(worldCtx?.prosperityRank ?? safeSt.prosperityRank ?? 193);

  const m2Ready = isM2ArtLoaded();
  const repEv = pickRepresentativeEventArt(safeSt, ending);
  const repRole = pickRepresentativeRole(safeSt, ending);
  const repVariant = resolveOfficialVariant(safeSt);
  const officialMoods = computeOfficialMoods(safeSt, worldCtx);
  const repMood = officialMoods[repRole]?.mood || 'calm';
  const moodsManifest = m2Ready ? getAtlasManifest('icons_moods') : null;
  const moodFrame = m2Ready ? getAtlasFrame('icons_moods', repMood) : null;

  const [flagImg, mapImg, eventImg, portraitImg, moodsImg] = await Promise.all([
    loadSafeImage(safeSt.iso2 ? `assets/flags/${String(safeSt.iso2).toLowerCase()}.svg` : null),
    m2Ready ? loadSafeImage(getWorldMapUrl()) : Promise.resolve(null),
    m2Ready ? loadSafeImage(getEventArtUrl(repEv.category, repEv.subtype)) : Promise.resolve(null),
    m2Ready ? loadSafeImage(getOfficialPortraitUrl(repRole, repVariant)) : Promise.resolve(null),
    m2Ready && moodFrame ? loadSafeImage(moodsManifest?.image || 'assets/atlases/icons_moods.png') : Promise.resolve(null),
  ]);

  // Outer backdrop + inner parchment paper + subtle M2 map watermark + ornamental double border
  x.fillStyle = PALETTE.bg;
  x.fillRect(0, 0, W, H);
  x.fillStyle = PALETTE.paper;
  x.fillRect(28, 28, W - 56, H - 56);

  if (isDrawableImage(mapImg)) {
    x.save();
    x.beginPath();
    x.rect(46, 46, W - 92, H - 92);
    x.clip();
    x.globalAlpha = 0.11;
    safeDrawImage(x, mapImg, 46, 46, W - 92, 500);
    x.restore();
  }

  x.strokeStyle = PALETTE.ink;
  x.lineWidth = 4;
  x.strokeRect(44, 44, W - 88, H - 88);
  x.lineWidth = 1.5;
  x.strokeRect(56, 56, W - 112, H - 112);

  // Corner 45-deg gold diamonds
  x.fillStyle = PALETTE.gold;
  for (const [cx, cy] of [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]]) {
    x.save();
    x.translate(cx, cy);
    x.rotate(Math.PI / 4);
    x.fillRect(-9, -9, 18, 18);
    x.restore();
  }

  // Kicker header
  x.fillStyle = PALETTE.ink;
  x.textAlign = 'center';
  const kickerText = isolateRtlText(t('poster.kicker'), isRtl);
  fitFontToWidth(x, kickerText, { maxSize: 20, minSize: 14, maxWidth: innerW, weight: '700', family: FONT_MONO_STACK });
  x.fillText(kickerText, W / 2, 98, innerW);

  const subText = isolateRtlText(t('poster.subtitle'), isRtl);
  x.fillStyle = PALETTE.inkMuted;
  fitFontToWidth(x, subText, { maxSize: 16, minSize: 12, maxWidth: innerW, weight: '400', family: FONT_SANS_STACK });
  x.fillText(subText, W / 2, 124, innerW);

  // Flanking v6 16:9 Event Pixel Banner & 3:4 Charcoal Official Portrait (mirrored under RTL)
  const vw = 256;
  const vh = 144; // exact 16:9
  const vx = isRtl ? W - 108 - vw : 108;
  if (isDrawableImage(eventImg)) {
    const vy = 164;
    x.save();
    x.beginPath();
    x.rect(vx, vy, vw, vh);
    x.clip();
    x.fillStyle = PALETTE.charcoal;
    x.fillRect(vx, vy, vw, vh);
    safeDrawImage(x, eventImg, vx, vy, vw, vh, {
      fit: 'cover',
      verticalBias: 0.5,
      pixelArt: true,
    });
    x.restore();
    x.imageSmoothingEnabled = true;
    x.strokeStyle = PALETTE.frameDark;
    x.lineWidth = 4;
    x.strokeRect(vx, vy, vw, vh);
    x.strokeStyle = PALETTE.gold;
    x.lineWidth = 2;
    x.strokeRect(vx + 3, vy + 3, vw - 6, vh - 6);
  }

  // Circular Flag Crest (center)
  const crestX = W / 2;
  const crestY = 236;
  const crestR = 68;
  x.save();
  x.beginPath();
  x.arc(crestX, crestY, crestR, 0, Math.PI * 2);
  x.clip();
  x.fillStyle = '#ffffff';
  x.fillRect(crestX - crestR, crestY - crestR, crestR * 2, crestR * 2);
  if (!safeDrawImage(x, flagImg, crestX - crestR, crestY - crestR, crestR * 2, crestR * 2)) {
    x.fillStyle = PALETTE.ink;
    x.fillRect(crestX - crestR, crestY - crestR, crestR * 2, crestR);
    x.fillStyle = PALETTE.gold;
    x.fillRect(crestX - crestR, crestY - 8, crestR * 2, 16);
    x.fillStyle = '#ffffff';
    x.font = makeFont(32, { weight: '800', family: FONT_MONO_STACK });
    x.fillText(String(safeSt.iso3 || 'UN'), crestX, crestY + 10, crestR * 1.8);
  }
  x.restore();
  x.beginPath();
  x.arc(crestX, crestY, crestR, 0, Math.PI * 2);
  x.strokeStyle = PALETTE.ink;
  x.lineWidth = 4.5;
  x.stroke();

  // Flanking v6 3:4 Charcoal Official Portrait Frame + Sliced Mood Sprite
  if (isDrawableImage(portraitImg)) {
    const pw = 114;
    const ph = 152; // exact 3:4
    const px = isRtl ? 180 : W - 180 - pw;
    const py = 160;
    x.save();
    x.beginPath();
    x.rect(px, py, pw, ph);
    x.clip();
    x.fillStyle = PALETTE.charcoal;
    x.fillRect(px, py, pw, ph);
    safeDrawImage(x, portraitImg, px, py, pw, ph, {
      fit: 'cover',
      verticalBias: 0.15,
      pixelArt: true,
    });
    x.restore();
    x.imageSmoothingEnabled = true;
    x.strokeStyle = PALETTE.frameDark;
    x.lineWidth = 4;
    x.strokeRect(px, py, pw, ph);
    x.strokeStyle = PALETTE.gold;
    x.lineWidth = 2;
    x.strokeRect(px + 3, py + 3, pw - 6, ph - 6);

    if (isDrawableImage(moodsImg) && moodFrame) {
      const br = 18;
      const bx = isRtl ? px + 13 : px + pw - 13;
      const by = py + ph - 13;
      x.save();
      x.beginPath();
      x.arc(bx, by, br, 0, Math.PI * 2);
      x.fillStyle = '#fffaf0';
      x.fill();
      x.strokeStyle = PALETTE.ink;
      x.lineWidth = 2.2;
      x.stroke();
      x.beginPath();
      x.arc(bx, by, br - 2, 0, Math.PI * 2);
      x.clip();
      safeDrawImage(
        x,
        moodsImg,
        moodFrame.x,
        moodFrame.y,
        moodFrame.w,
        moodFrame.h,
        bx - (br - 3),
        by - (br - 3),
        (br - 3) * 2,
        (br - 3) * 2,
      );
      x.restore();
    }
  }

  // Country Name + Legacy Ending Title + Composite Sub-Badges (above span summary)
  x.textAlign = 'center';
  x.fillStyle = PALETTE.ink;
  let curY = 352;
  const countryFit = fitTitleLines(x, cName, {
    maxSize: 36,
    minSize: 20,
    maxWidth: innerW,
    maxLines: 2,
    weight: '900',
    family: FONT_SERIF_STACK,
  });
  const countryLineH = Math.round(countryFit.size * 1.14);
  countryFit.lines.forEach((line, idx) => {
    x.fillText(line, W / 2, curY + idx * countryLineH, innerW);
  });
  curY += countryFit.lines.length * countryLineH + 8;

  x.fillStyle = PALETTE.red;
  const titleFit = fitTitleLines(x, titleText, {
    maxSize: 44,
    minSize: 22,
    maxWidth: innerW,
    maxLines: 2,
    weight: '900',
    family: FONT_SERIF_STACK,
  });
  const titleLineH = Math.round(titleFit.size * 1.14);
  titleFit.lines.forEach((line, idx) => {
    x.fillText(line, W / 2, curY + idx * titleLineH, innerW);
  });

  if (subBadges.length > 0) {
    const lastTitleBaseline = curY + Math.max(0, titleFit.lines.length - 1) * titleLineH;
    const subTopY = lastTitleBaseline + Math.round(titleFit.size * 0.28);
    const subLabel = isolateRtlText(t('poster.sub_badges_label'), isRtl);
    const subBottomY = drawSubBadgesStrip(x, {
      W,
      innerW,
      topY: subTopY,
      label: subLabel,
      badges: subBadges,
      isRtl,
    });
    curY = (subBottomY ?? (lastTitleBaseline + titleLineH)) + 22;
  } else {
    curY += titleFit.lines.length * titleLineH + 2;
  }

  // Span & rank subhead
  const spanPrefix = isRtl ? biDiIsolate(`2000 – ${endYear}`) : `2000 – ${endYear}`;
  const rankPart = isolateRtlText(t('poster.rank_summary', {
    power: powerRank,
    prosperity: prospRank,
    pop: formatPop(safeSt.pop),
  }), isRtl);
  const spanSummary = `${spanPrefix}  ·  ${rankPart}`;
  x.fillStyle = PALETTE.inkMuted;
  fitFontToWidth(x, spanSummary, { maxSize: 18, minSize: 12, maxWidth: innerW, weight: '600', family: FONT_MONO_STACK });
  x.fillText(spanSummary, W / 2, curY, innerW);

  // Primary Victory Route + Grade S-D / overallScore + Rank Delta pill strip
  const routeTone = ROUTE_TONES[vSummary.primaryVictory] || ROUTE_TONES.score;
  const routeRoleSuffix = vSummary.primaryVictory === 'bloc' && vSummary.blocRoleKey
    ? ` · ${t(vSummary.blocRoleKey)}`
    : '';
  const routePillText = isolateRtlText(
    `${t('poster.v39.primary_victory')}: ${t(vSummary.primaryLabelKey)}${routeRoleSuffix}`,
    isRtl,
  );
  const gTone = GRADE_TONES[vSummary.grade] || GRADE_TONES.B;
  const gradePillText = isolateRtlText(
    `${t('poster.grade_label', { grade: vSummary.grade })} · ${vSummary.overallScore}`,
    isRtl,
  );
  const rDelta = Number(review.rankDelta ?? 0);
  const deltaArrow = rDelta > 0
    ? `▲${rDelta}`
    : (rDelta < 0 ? `▼${Math.abs(rDelta)}` : t('end.delta_flat'));
  const dTone = rDelta > 0
    ? { bg: 'rgba(22, 101, 52, 0.13)', stroke: '#166534', text: '#14532d' }
    : (rDelta < 0
      ? { bg: 'rgba(179, 53, 44, 0.13)', stroke: PALETTE.red, text: '#7f1d1d' }
      : { bg: 'rgba(90, 96, 104, 0.10)', stroke: PALETTE.inkMuted, text: PALETTE.inkMuted });
  const deltaPillText = isolateRtlText(t('poster.rank_delta_label', { delta: deltaArrow }), isRtl);

  const pillsBottomY = drawHorizontalPillRow(x, [
    { text: routePillText, tone: routeTone },
    { text: gradePillText, tone: gTone },
    { text: deltaPillText, tone: dTone },
  ], {
    W,
    innerW,
    topY: curY + 12,
    pillH: 30,
    gap: 10,
    maxFont: 15,
    minFont: 10,
    isRtl,
  });

  // Compact score formula breakdown: rawOverall + synBonus + cardsDrafted
  const scoreSubText = isolateRtlText(
    `${t('poster.v39.raw_score')} ${formatScoreDecimal(vSummary.rawOverall)}  ·  ${t('poster.v39.syn_bonus')} +${formatScoreDecimal(vSummary.synBonus)}  ·  ${t('poster.v39.cards_drafted')} ${vSummary.cardsDrafted}/${vSummary.maxDeckSize}`,
    isRtl,
  );
  const scoreSubY = pillsBottomY + 18;
  x.fillStyle = PALETTE.inkMuted;
  x.textAlign = 'center';
  const subFit = fitFontToWidth(x, scoreSubText, {
    maxSize: 13,
    minSize: 10,
    step: 1,
    maxWidth: innerW,
    weight: '600',
    family: FONT_MONO_STACK,
  });
  x.fillText(truncateSingleLine(x, scoreSubText, innerW, subFit.size * 0.6), W / 2, scoreSubY, innerW);

  // Ornamental Divider
  const dividerY = scoreSubY + 14;
  x.fillStyle = PALETTE.gold;
  for (let i = -2; i <= 2; i += 1) {
    x.save();
    x.translate(W / 2 + i * 32, dividerY);
    x.rotate(Math.PI / 4);
    x.fillRect(-4, -4, 8, 8);
    x.restore();
  }

  // 4 Keyword Capsules
  const kwY = dividerY + 12;
  const kwLayout = layoutKeywordRows(x, keywords, innerW);
  kwLayout.rows.forEach((rowItems, rowIdx) => {
    const rowY = kwY + rowIdx * (kwLayout.chipH + kwLayout.rowGap);
    const rowW = rowItems.reduce((acc, item) => acc + item.width + kwLayout.gap, -kwLayout.gap);
    let kx = isRtl ? (W / 2 + rowW / 2) : (W / 2 - rowW / 2);
    for (const item of rowItems) {
      const boxX = isRtl ? kx - item.width : kx;
      x.fillStyle = 'rgba(29, 78, 95, 0.08)';
      roundRect(x, boxX, rowY, item.width, kwLayout.chipH, kwLayout.chipH / 2);
      x.fill();
      x.strokeStyle = PALETTE.ink;
      x.lineWidth = 1.4;
      roundRect(x, boxX, rowY, item.width, kwLayout.chipH, kwLayout.chipH / 2);
      x.stroke();
      x.fillStyle = PALETTE.ink;
      x.textAlign = 'center';
      x.font = makeFont(item.fontSize, { weight: '700', family: FONT_SANS_STACK });
      const textMaxW = Math.max(36, item.width - 14);
      x.fillText(truncateSingleLine(x, item.text, textMaxW, item.fontSize * 0.6), boxX + item.width / 2, rowY + Math.round(kwLayout.chipH * 0.68), textMaxW);
      kx = isRtl ? boxX - kwLayout.gap : boxX + item.width + kwLayout.gap;
    }
  });
  const kwBottomY = kwLayout.rows.length > 0
    ? kwY + kwLayout.rows.length * kwLayout.chipH + (kwLayout.rows.length - 1) * kwLayout.rowGap
    : kwY;

  // Horizontal 100-year spectrum strip (RTL flows right-to-left)
  const specLabelY = kwBottomY + 22;
  x.textAlign = 'center';
  x.fillStyle = PALETTE.inkMuted;
  const specLabelText = isolateRtlText(t('poster.spectrum_label', { year: endYear }), isRtl);
  fitFontToWidth(x, specLabelText, { maxSize: 15, minSize: 11, maxWidth: innerW, weight: '700', family: FONT_MONO_STACK });
  x.fillText(specLabelText, W / 2, specLabelY, innerW);

  const cells = buildCenturySpectrum(safeSt);
  const sx = PAD;
  const sy = specLabelY + 10;
  const sw = innerW;
  const sh = 24;
  const cw = sw / Math.max(1, cells.length);
  for (let i = 0; i < cells.length; i += 1) {
    x.fillStyle = cells[i];
    const cellX = isRtl ? sx + sw - (i + 1) * cw : sx + i * cw;
    x.fillRect(cellX, sy, Math.max(1.5, cw - 1), sh);
  }
  x.strokeStyle = PALETTE.ink;
  x.lineWidth = 1.6;
  x.strokeRect(sx, sy, sw, sh);

  x.fillStyle = PALETTE.inkMuted;
  x.font = makeFont(13, { family: FONT_MONO_STACK });
  const startLabel = isRtl ? biDiIsolate('2000') : '2000';
  const endLabel = isRtl ? biDiIsolate(endYear) : String(endYear);
  x.textAlign = isRtl ? 'right' : 'left';
  x.fillText(startLabel, isRtl ? sx + sw : sx, sy + sh + 16, 120);
  x.textAlign = isRtl ? 'left' : 'right';
  x.fillText(endLabel, isRtl ? sx : sx + sw, sy + sh + 16, 120);

  // Two-column v3.9 panel: 6-Axis Horizontal Bars + 2100 Final Bloc Leaderboard Top 5
  const dataPanelBottomY = drawSixAxisAndBlocPanel(x, vSummary, {
    PAD,
    innerW,
    topY: sy + sh + 26,
    isRtl,
  });

  // Wonders + Singularities & Core Active Lane Synergies strip
  const wlBottomY = drawWondersAndLanesStrip(x, vSummary, {
    PAD,
    innerW,
    topY: dataPanelBottomY + 10,
    isRtl,
  });

  // Satirical summary lines (auto-wrapped & grapheme-safe truncated)
  x.textAlign = 'center';
  x.fillStyle = PALETTE.ink;
  const summaryStartY = wlBottomY + 28;
  const summaryFit = fitWrappedBlock(x, summaryText, {
    maxSize: 19,
    minSize: 13,
    step: 1,
    maxWidth: innerW,
    maxLines: 3,
    weight: '400',
    family: FONT_SERIF_STACK,
  });
  const summaryLineH = Math.round(summaryFit.size * 1.32);
  summaryFit.lines.forEach((line, idx) => {
    x.fillText(line, W / 2, summaryStartY + idx * summaryLineH, innerW);
  });
  const summaryBottomY = summaryFit.lines.length > 0
    ? summaryStartY + (summaryFit.lines.length - 1) * summaryLineH
    : wlBottomY;

  // Compact 1-line satirical verdict from century review engine
  let verdictBottomY = summaryBottomY;
  const rawOneLiner = review.posterOneLinerKey
    ? t(review.posterOneLinerKey, review.posterOneLinerParams || {})
    : '';
  if (rawOneLiner && rawOneLiner !== review.posterOneLinerKey) {
    const verdictText = isolateRtlText(`✦ ${rawOneLiner} ✦`, isRtl);
    const vBoxW = innerW;
    const vFit = fitWrappedBlock(x, verdictText, {
      maxSize: 16,
      minSize: 11,
      step: 1,
      maxWidth: vBoxW - 32,
      maxLines: 2,
      weight: '700',
      style: 'italic',
      family: FONT_SERIF_STACK,
    });
    const vLineH = Math.round(vFit.size * 1.28);
    const vBoxH = vFit.lines.length * vLineH + 14;
    const vBoxY = summaryBottomY + 14;
    x.fillStyle = 'rgba(232, 176, 75, 0.14)';
    roundRect(x, PAD, vBoxY, vBoxW, vBoxH, 8);
    x.fill();
    x.strokeStyle = PALETTE.gold;
    x.lineWidth = 1.4;
    roundRect(x, PAD, vBoxY, vBoxW, vBoxH, 8);
    x.stroke();
    x.fillStyle = PALETTE.red;
    x.textAlign = 'center';
    x.font = makeFont(vFit.size, { weight: '700', style: 'italic', family: FONT_SERIF_STACK });
    vFit.lines.forEach((line, idx) => {
      x.fillText(line, W / 2, vBoxY + 9 + vFit.size * 0.85 + idx * vLineH, vBoxW - 28);
    });
    verdictBottomY = vBoxY + vBoxH;
  }

  // Reserve guaranteed space for player reflection quotes before footer
  const allQuotes = Array.isArray(quotes) && quotes.length > 0
    ? quotes
    : (Array.isArray(safeSt.reflectionQuotes) ? safeSt.reflectionQuotes : []);
  const footerTopY = H - 120;
  const quoteReserve = allQuotes.length > 0 ? (24 + Math.min(2, allQuotes.length) * 26) : 0;

  // Era Stamps line (drawn when enough room remains above quotes & footer)
  const stamps = Array.isArray(safeSt.eraStamps) ? safeSt.eraStamps : [];
  let sectionY = verdictBottomY + 24;
  if (stamps.length > 0 && sectionY + 42 + quoteReserve <= footerTopY) {
    x.fillStyle = PALETTE.inkMuted;
    x.textAlign = 'center';
    const eraLabel = isolateRtlText(t('poster.era_marks_label'), isRtl);
    fitFontToWidth(x, eraLabel, { maxSize: 14, minSize: 11, maxWidth: innerW, weight: '700', family: FONT_MONO_STACK });
    x.fillText(eraLabel, W / 2, sectionY, innerW);

    let picks = stamps.slice(0, 6);
    const fmtStamp = (s) => {
      const yTok = isRtl ? biDiIsolate(s.year) : String(s.year);
      const eTok = isolateRtlText(t(`era.${s.era || 1}`).split('·')[0].trim(), isRtl);
      return `${yTok}·${eTok}`;
    };
    const fmtLine = (arr) => arr.map(fmtStamp).join('  ✦  ');
    let line = fmtLine(picks);
    x.font = makeFont(15, { weight: '600', family: FONT_SANS_STACK });
    while (safeMeasureWidth(x, line, 10) > innerW && picks.length > 1) {
      picks = picks.slice(0, -1);
      line = fmtLine(picks);
    }
    fitFontToWidth(x, line, { maxSize: 15, minSize: 11, maxWidth: innerW, weight: '600', family: FONT_SANS_STACK });
    x.fillStyle = PALETTE.goldDeep;
    x.fillText(line, W / 2, sectionY + 22, innerW);
    sectionY += 46;
  }

  // Player reflection quotes (always drawn if provided)
  if (allQuotes.length > 0) {
    const qHeadY = Math.min(sectionY, footerTopY - quoteReserve + 12);
    x.fillStyle = PALETTE.inkMuted;
    x.textAlign = 'center';
    const quotesLabel = isolateRtlText(t('poster.quotes_label'), isRtl);
    fitFontToWidth(x, quotesLabel, { maxSize: 14, minSize: 11, maxWidth: innerW, weight: '700', family: FONT_MONO_STACK });
    x.fillText(quotesLabel, W / 2, qHeadY, innerW);

    x.fillStyle = PALETTE.ink;
    let qY = qHeadY + 24;
    for (const q of allQuotes.slice(0, 2)) {
      if (qY > footerTopY - 4) break;
      const rawTxt = String(q?.text || '').trim().slice(0, 84);
      const rawYear = q?.year ?? '';
      const hasYear = rawYear !== '' && String(rawYear).trim() !== '';
      const qYear = hasYear ? (isRtl ? biDiIsolate(rawYear) : String(rawYear).trim()) : '';
      const snippet = hasYear
        ? isolateRtlText(`“${rawTxt}” — `, isRtl) + qYear
        : isolateRtlText(`“${rawTxt}”`, isRtl);
      const qFit = fitFontToWidth(x, snippet, {
        maxSize: 17,
        minSize: 11,
        maxWidth: innerW,
        weight: '400',
        style: 'italic',
        family: FONT_SERIF_STACK,
      });
      x.fillText(snippet, W / 2, qY, innerW);
      qY += Math.round(qFit.size * 1.48);
    }
  }

  // Footer
  x.fillStyle = PALETTE.ink;
  x.textAlign = 'center';
  const footerNote = isolateRtlText(t('poster.footer_note'), isRtl);
  fitFontToWidth(x, footerNote, { maxSize: 18, minSize: 12, maxWidth: innerW, weight: '700', family: FONT_SANS_STACK });
  x.fillText(footerNote, W / 2, H - 98, innerW);

  x.fillStyle = PALETTE.inkMuted;
  const footerSubRaw = `${safeSt.iso3 || 'UN'} · 2000–${endYear}`;
  const footerSub = isRtl ? biDiIsolate(footerSubRaw) : footerSubRaw;
  fitFontToWidth(x, footerSub, { maxSize: 15, minSize: 11, maxWidth: innerW, weight: '400', family: FONT_MONO_STACK });
  x.fillText(footerSub, W / 2, H - 72, innerW);

  return cv;
}

/**
 * Generate and trigger browser download of the 1080x1440 PNG poster.
 * @param {object} st
 * @param {object} [world]
 * @param {Array} [quotes]
 * @param {object} [options]
 * @returns {Promise<HTMLCanvasElement|object>}
 */
export async function downloadPoster(st, world = {}, quotes = [], options = {}) {
  const cv = await buildPosterCanvas(st, world, quotes, options);
  const fileName = `world2100-${String(st?.iso3 || 'UN').toLowerCase()}-${st?.year ?? 2100}.png`;
  if (typeof cv.toBlob === 'function' && typeof document !== 'undefined') {
    await new Promise((resolve) => {
      cv.toBlob((blob) => {
        if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          const a = document.createElement('a');
          const url = URL.createObjectURL(blob);
          a.href = url;
          a.download = fileName;
          a.click();
          if (typeof setTimeout === 'function') {
            setTimeout(() => URL.revokeObjectURL(url), 3000);
          }
        }
        resolve();
      }, 'image/png');
    });
  }
  return cv;
}
