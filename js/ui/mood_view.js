/**
 * Cabinet official portrait + corner mood badge overlay and 10x10 public mood grid view.
 * Slicing uses atlas.js (M1 inline SVG/Emoji placeholders -> M2 packed PNG sprite sheets).
 */

import { t, biDiNum } from '../i18n/index.js';
import { computeOfficialMoods, computePublicMoodGrid } from '../engine/mood.js';
import {
  getOfficialPortraitUrl,
  renderMoodBadge,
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
 * Render an official's 3:4 (480x640) portrait card as a valid HTML5 button with
 * bottom-end JS-sliced mood badge and optional cabinet advisor alert metadata.
 * @param {string} role
 * @param {string|object} [culture]
 * @param {{ mood: string, reasonKey?: string }|string} [moodObj]
 * @param {string} [variant]
 * @param {{ urgency?: string, alertKey?: string|null, isShaking?: boolean, isOpen?: boolean }|null} [advisorMeta]
 * @returns {string}
 */
export function renderOfficialWithMood(role, culture = 'western', moodObj = null, variant = null, advisorMeta = null) {
  const safeRole = DEFAULT_ROLE_REASON_KEYS[role] ? role : 'interior';
  const resolvedVariant = resolveVariantArg(culture, variant);
  const resolvedMood = normalizeMoodObj(safeRole, moodObj);

  const portraitUrl = getOfficialPortraitUrl(safeRole, resolvedVariant);
  const roleLabel = t(`official.${safeRole}`);
  const moodLabel = t(`mood.label.${resolvedMood.mood}`);
  const reasonText = t(resolvedMood.reasonKey);
  const badgeHtml = renderMoodBadge(resolvedMood.mood, 20, {
    title: `${moodLabel}: ${reasonText}`,
    ariaLabel: moodLabel,
  });

  const rawUrgency = advisorMeta?.urgency;
  const safeUrgency = rawUrgency === 'urgent' || rawUrgency === 'advisory' ? rawUrgency : 'steady';
  const alertKey = typeof advisorMeta?.alertKey === 'string' && advisorMeta.alertKey ? advisorMeta.alertKey : '';
  const isShaking = Boolean(advisorMeta?.isShaking);
  const isOpen = Boolean(advisorMeta?.isOpen);
  const cardCls = `official-card${isShaking ? ' is-advisor-shaking' : ''}${isOpen ? ' is-advisor-open' : ''}`;
  const alertAttr = alertKey ? ` data-advisor-alert="${escapeHtml(alertKey)}"` : '';
  const dotHiddenAttr = safeUrgency === 'urgent' ? '' : ' hidden';
  const cardTitle = `${roleLabel} · ${t('advisor.card_hint')}`;

  return (
    `<button type="button" class="${cardCls}" data-role="${escapeHtml(safeRole)}" data-mood="${escapeHtml(resolvedMood.mood)}" data-advisor-role="${escapeHtml(safeRole)}" data-advisor-urgency="${escapeHtml(safeUrgency)}"${alertAttr} aria-expanded="${isOpen ? 'true' : 'false'}" aria-controls="cabinet-advisor-popover" title="${escapeHtml(cardTitle)}">`
    + `<span class="official-alert-dot" aria-hidden="true"${dotHiddenAttr}></span>`
    + '<span class="official-portrait-wrap">'
    + `<img class="official-portrait-img" src="${escapeHtml(portraitUrl)}" width="480" height="640" alt="${escapeHtml(roleLabel)}" />`
    + badgeHtml
    + '</span>'
    + '<span class="official-meta">'
    + `<span class="official-role-name">${escapeHtml(roleLabel)}</span>`
    + `<span class="official-mood-tag">${escapeHtml(moodLabel)}</span>`
    + `<span class="official-mood-reason" title="${escapeHtml(reasonText)}">${escapeHtml(reasonText)}</span>`
    + '</span>'
    + '</button>'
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
 * @param {{ openPublicGrid?: boolean, advisorData?: object|null, activeAdvisorRole?: string|null, shakeFlags?: Record<string, boolean>|null, popoverHtml?: string }} [opts]
 * @returns {string}
 */
export function renderCabinetMoodStrip(st, worldCtx = {}, opts = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const officialMoods = computeOfficialMoods(safeSt, worldCtx);
  const publicGrid = computePublicMoodGrid(safeSt, worldCtx);
  const variant = resolveOfficialVariant(safeSt);

  const byRole = opts?.advisorData?.byRole || null;
  const shakeFlags = opts?.shakeFlags || null;
  const activeRole = typeof opts?.activeAdvisorRole === 'string' ? opts.activeAdvisorRole : null;

  const officialsHtml = OFFICIAL_ROLES
    .map((role) => {
      const adv = byRole?.[role] || null;
      const advisorMeta = adv
        ? {
            urgency: adv.urgency || 'steady',
            alertKey: adv.alert?.alertKey || null,
            isShaking: Boolean(shakeFlags?.[role]),
            isOpen: activeRole === role,
          }
        : null;
      return renderOfficialWithMood(role, safeSt, officialMoods[role], variant, advisorMeta);
    })
    .join('');

  const openAttr = opts.openPublicGrid === false ? '' : ' open';
  const popoverHtml = typeof opts?.popoverHtml === 'string' ? opts.popoverHtml : '';

  return (
    '<div class="cabinet-mood-strip">'
    + `<div class="cabinet-subhead">${escapeHtml(t('game.cabinet_mood'))}</div>`
    + `<div class="cabinet-officials-grid">${officialsHtml}</div>`
    + popoverHtml
    + `<details class="mood-public-collapse"${openAttr}>`
    + `<summary class="mood-public-summary">${escapeHtml(t('game.public_mood_toggle'))}</summary>`
    + renderPublicMoodGrid10x10(publicGrid)
    + '</details>'
    + '</div>'
  );
}
