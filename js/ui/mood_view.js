/**
 * Cabinet official portrait + corner mood badge overlay and 10x10 public mood grid view.
 * Slicing uses atlas.js (M1 inline SVG/Emoji placeholders -> M2 packed PNG sprite sheets).
 */

import { t, biDiNum } from '../i18n/index.js';
import { computeOfficialMoods, computePublicMoodGrid } from '../engine/mood.js';
import {
  getOfficialPortraitUrl,
  renderSpriteHtml,
  resolveOfficialVariant,
} from './atlas.js';

const OFFICIAL_ROLES = Object.freeze([
  'finance',
  'military',
  'tech',
  'diplomacy',
  'interior',
  'broker',
]);

const DEFAULT_ROLE_REASON_KEYS = Object.freeze({
  finance: 'mood.reason.finance.balanced',
  military: 'mood.reason.military.garrison_ready',
  tech: 'mood.reason.tech.steady_lab',
  diplomacy: 'mood.reason.diplomacy.protocol_ok',
  interior: 'mood.reason.interior.paperwork_normal',
  broker: 'mood.reason.broker.watching',
});

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveVariantArg(cultureOrState, explicitVariant) {
  if (explicitVariant) return explicitVariant;
  if (cultureOrState && typeof cultureOrState === 'object') {
    return resolveOfficialVariant(cultureOrState);
  }
  if (typeof cultureOrState === 'string' && cultureOrState.trim()) {
    return resolveOfficialVariant({ culture: cultureOrState });
  }
  return 'western';
}

function normalizeMoodObj(role, moodObj) {
  const defaultReason = DEFAULT_ROLE_REASON_KEYS[role] || DEFAULT_ROLE_REASON_KEYS.interior;
  if (moodObj && typeof moodObj === 'object') {
    return {
      mood: typeof moodObj.mood === 'string' && moodObj.mood ? moodObj.mood : 'calm',
      reasonKey: typeof moodObj.reasonKey === 'string' && moodObj.reasonKey ? moodObj.reasonKey : defaultReason,
    };
  }
  if (typeof moodObj === 'string' && moodObj) {
    return { mood: moodObj, reasonKey: defaultReason };
  }
  return { mood: 'calm', reasonKey: defaultReason };
}

/**
 * Render an official's 512x512 scaled portrait card with a bottom-end JS-sliced mood badge.
 * @param {string} role
 * @param {string|object} [culture]
 * @param {{ mood: string, reasonKey?: string }|string} [moodObj]
 * @param {string} [variant]
 * @returns {string}
 */
export function renderOfficialWithMood(role, culture = 'western', moodObj = null, variant = null) {
  const safeRole = DEFAULT_ROLE_REASON_KEYS[role] ? role : 'interior';
  const resolvedVariant = resolveVariantArg(culture, variant);
  const resolvedMood = normalizeMoodObj(safeRole, moodObj);

  const portraitUrl = getOfficialPortraitUrl(safeRole, resolvedVariant);
  const roleLabel = t(`official.${safeRole}`);
  const moodLabel = t(`mood.label.${resolvedMood.mood}`);
  const reasonText = t(resolvedMood.reasonKey);
  const badgeSprite = renderSpriteHtml('icons_moods', resolvedMood.mood, 28);

  return (
    `<div class="official-card" data-role="${escapeHtml(safeRole)}" data-mood="${escapeHtml(resolvedMood.mood)}">`
    + '<div class="official-portrait-wrap">'
    + `<img class="official-portrait-img" src="${escapeHtml(portraitUrl)}" width="512" height="512" alt="${escapeHtml(roleLabel)}" />`
    + `<span class="official-mood-badge" style="inset-inline-end:4px;inset-block-end:4px;" title="${escapeHtml(`${moodLabel}: ${reasonText}`)}" aria-label="${escapeHtml(moodLabel)}">${badgeSprite}</span>`
    + '</div>'
    + '<div class="official-meta">'
    + `<div class="official-role-name">${escapeHtml(roleLabel)}</div>`
    + `<div class="official-mood-tag">${escapeHtml(moodLabel)}</div>`
    + `<div class="official-mood-reason" title="${escapeHtml(reasonText)}">${escapeHtml(reasonText)}</div>`
    + '</div>'
    + '</div>'
  );
}

/**
 * Render exact 100-cell 10x10 public mood grid (1 cell = 1% citizen) plus legend.
 * @param {{ breakdown?: Array<{ mood: string, pct: number, reasonKey?: string }>, grid100?: string[] }} gridResult
 * @returns {string}
 */
export function renderPublicMoodGrid10x10(gridResult) {
  const breakdown = Array.isArray(gridResult?.breakdown) ? gridResult.breakdown : [];
  const rawGrid = Array.isArray(gridResult?.grid100) ? gridResult.grid100 : [];
  const cells100 = new Array(100);
  for (let i = 0; i < 100; i += 1) {
    cells100[i] = rawGrid[i] || breakdown[0]?.mood || 'calm';
  }

  const infoMap = new Map();
  for (const item of breakdown) {
    if (!item?.mood) continue;
    const label = t(`mood.label.${item.mood}`);
    const reason = item.reasonKey ? t(item.reasonKey) : t(`mood.public.${item.mood}`);
    infoMap.set(item.mood, { pct: item.pct ?? 0, label, reason });
  }

  const cellsHtml = cells100
    .map((moodKey, idx) => {
      const info = infoMap.get(moodKey) || {
        pct: 1,
        label: t(`mood.label.${moodKey}`),
        reason: t(`mood.public.${moodKey}`),
      };
      const tip = `${info.label} (${info.pct}%) — ${info.reason}`;
      const sprite = renderSpriteHtml('icons_moods', moodKey, 18);
      return `<span class="mood-cell mood-grid-cell" data-idx="${idx}" data-mood="${escapeHtml(moodKey)}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">${sprite}</span>`;
    })
    .join('');

  const legendHtml = breakdown
    .filter((item) => Number(item?.pct ?? 0) > 0)
    .map((item) => {
      const label = t(`mood.label.${item.mood}`);
      const reason = item.reasonKey ? t(item.reasonKey) : t(`mood.public.${item.mood}`);
      const sprite = renderSpriteHtml('icons_moods', item.mood, 16);
      return (
        `<div class="mood-legend-item" title="${escapeHtml(reason)}">`
        + `${sprite}`
        + `<span class="mood-legend-name">${escapeHtml(label)}</span>`
        + `<span class="mood-legend-pct">${biDiNum(`${item.pct}%`)}</span>`
        + `<span class="mood-legend-desc">${escapeHtml(reason)}</span>`
        + '</div>'
      );
    })
    .join('');

  return (
    '<div class="public-mood-widget">'
    + `<div class="mood-grid-100" role="img" aria-label="${escapeHtml(t('game.public_mood_toggle'))}">${cellsHtml}</div>`
    + `<div class="mood-legend">${legendHtml}</div>`
    + '</div>'
  );
}

/**
 * Render all 6 cabinet officials with live mood overlays and collapsible 10x10 public mood grid.
 * @param {object} st
 * @param {object} [worldCtx]
 * @param {{ openPublicGrid?: boolean }} [opts]
 * @returns {string}
 */
export function renderCabinetMoodStrip(st, worldCtx = {}, opts = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const officialMoods = computeOfficialMoods(safeSt, worldCtx);
  const publicGrid = computePublicMoodGrid(safeSt, worldCtx);
  const variant = resolveOfficialVariant(safeSt);

  const officialsHtml = OFFICIAL_ROLES
    .map((role) => renderOfficialWithMood(role, safeSt, officialMoods[role], variant))
    .join('');

  const openAttr = opts.openPublicGrid === false ? '' : ' open';

  return (
    '<div class="cabinet-mood-strip">'
    + `<div class="cabinet-subhead">${escapeHtml(t('game.cabinet_mood'))}</div>`
    + `<div class="cabinet-officials-grid">${officialsHtml}</div>`
    + `<details class="mood-public-collapse"${openAttr}>`
    + `<summary class="mood-public-summary">${escapeHtml(t('game.public_mood_toggle'))}</summary>`
    + renderPublicMoodGrid10x10(publicGrid)
    + '</details>'
    + '</div>'
  );
}
