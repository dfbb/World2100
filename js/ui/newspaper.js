/**
 * Vintage EXTRA! newspaper modal with spinning zoom-in animation and reduced-motion degradation.
 * Renders masthead, 193-nation SVG flag, headline, M1/M2 art slot, official portrait with
 * corner mood badge, seal-style decision buttons (PC / $ / S$ & fallback), and 3-media reactions.
 */

import { t, tEvent, countryName, biDiNum, getLang, getDir } from '../i18n/index.js';
import { COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { getAvailableOptions, pickMediaKeys } from '../engine/event_runner.js';
import {
  getEventArtUrl,
  getOfficialPortraitUrl,
  getUiSliceUrl,
  isM2ArtLoaded,
  renderMoodBadge,
  resolveOfficialVariant,
} from './atlas.js';
import { isReducedMotion } from './era_themes.js';

let activeModalState = null;

const FALLBACK_FLAG_DATA_URI =
  'data:image/svg+xml;charset=utf-8,'
  + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 16"><rect width="24" height="16" rx="2" fill="#E8DFCA" stroke="#B7A98B"/><circle cx="12" cy="8" r="4" fill="none" stroke="#1D4E5F" stroke-width="1.5"/></svg>');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const DEFAULT_ROLE_REASON_KEYS = Object.freeze({
  finance: 'mood.reason.finance.balanced',
  military: 'mood.reason.military.garrison_ready',
  tech: 'mood.reason.tech.steady_lab',
  diplomacy: 'mood.reason.diplomacy.protocol_ok',
  interior: 'mood.reason.interior.paperwork_normal',
  broker: 'mood.reason.broker.watching',
});

function resolveSpeakerMood(officialMood, role) {
  const safeRole = DEFAULT_ROLE_REASON_KEYS[role] ? role : 'interior';
  const defaultReasonKey = DEFAULT_ROLE_REASON_KEYS[safeRole];
  if (officialMood && typeof officialMood === 'object') {
    if (typeof officialMood.mood === 'string') {
      return {
        ...officialMood,
        reasonKey: officialMood.reasonKey || defaultReasonKey,
      };
    }
    if (officialMood[safeRole] && typeof officialMood[safeRole].mood === 'string') {
      return {
        ...officialMood[safeRole],
        reasonKey: officialMood[safeRole].reasonKey || defaultReasonKey,
      };
    }
  }
  return { mood: 'calm', reasonKey: defaultReasonKey };
}

function resolveFallbackBadgeText(reason) {
  if (reason === 'pc') return t('newspaper.fallback_reason.pc');
  if (reason === 'swissFund') return t('newspaper.fallback_reason.swissFund');
  if (reason === 'cond') return t('newspaper.fallback_reason.cond');
  return t('newspaper.fallback_badge');
}

function formatOptionCosts(opt) {
  const pills = [];
  const pcCost = Number(opt?.cost?.pc ?? 0);
  const treasuryCost = Number(opt?.cost?.treasury ?? 0);
  const swissCost = Number(opt?.cost?.swissFund ?? 0);
  if (pcCost > 0) pills.push({ type: 'pc', text: t('newspaper.cost_pc', { cost: pcCost }) });
  if (treasuryCost > 0) pills.push({ type: 'treasury', text: t('newspaper.cost_treasury', { cost: treasuryCost }) });
  if (swissCost > 0) pills.push({ type: 'swiss', text: t('newspaper.cost_swiss', { cost: swissCost }) });
  return pills;
}

/**
 * Build pure data view-model for the newspaper modal (DOM-free).
 * @param {object} ev
 * @param {object} st
 * @param {object} [officialMood]
 * @param {object} [opts]
 * @returns {object}
 */
export function buildNewspaperModel(ev, st, officialMood = null, opts = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeWorld = opts.world && typeof opts.world === 'object' ? opts.world : {};
  const year = Number(safeSt.year ?? safeWorld.year ?? 2000);
  const iso3Upper = safeSt.iso3 ? String(safeSt.iso3).trim().toUpperCase() : '';
  const resolvedIso2 = safeSt.iso2 || COUNTRIES_BY_ISO3[iso3Upper]?.iso2 || '';
  const iso2Lower = String(resolvedIso2).trim().toLowerCase();
  const country = countryName(resolvedIso2 || safeSt.iso3 || 'UN', getLang());
  const role = ev?.speakerRole || 'interior';
  const variant = resolveOfficialVariant(safeSt);
  const speakerMood = resolveSpeakerMood(officialMood, role);
  const issueNum = Number(opts.issueNumber ?? (Math.max(1, year - 1999)));

  const evCopy = tEvent(ev?.id || '', { country, year });
  const roleTagKey =
    ev?.roleMode === 'actor'
      ? 'newspaper.role_actor'
      : ev?.roleMode === 'target'
        ? 'newspaper.role_target'
        : ev?.roleMode === 'external'
          ? 'newspaper.role_external'
          : null;

  const rawOptions = getAvailableOptions(safeSt, safeWorld, ev);
  const options = rawOptions.length > 0
    ? rawOptions.map((opt) => {
        const optCopy = evCopy.options?.[opt.key] || {};
        return {
          key: opt.key,
          label: optCopy.label || opt.key,
          enabled: opt.enabled,
          willFallback: opt.willFallback,
          fallbackReason: opt.fallbackReason || null,
          fallbackBadgeText: opt.willFallback ? resolveFallbackBadgeText(opt.fallbackReason) : null,
          canAfford: opt.canAfford,
          costPills: formatOptionCosts(opt),
          raw: opt,
        };
      })
    : [
        {
          key: '__ack__',
          label: t('newspaper.ack'),
          enabled: true,
          willFallback: false,
          fallbackReason: null,
          fallbackBadgeText: null,
          canAfford: true,
          costPills: [],
          raw: { key: '__ack__' },
        },
      ];

  const fallbackMediaKeys = pickMediaKeys(safeSt, safeWorld, ev);
  const media = {
    state: evCopy.media?.state || t(fallbackMediaKeys.state),
    market: evCopy.media?.market || t(fallbackMediaKeys.market),
    tabloid: evCopy.media?.tabloid || t(fallbackMediaKeys.tabloid),
  };

  const reducedMotion = opts.reducedMotion !== undefined
    ? Boolean(opts.reducedMotion)
    : isReducedMotion(opts.document?.documentElement || opts.container || null);
  const moodReason = t(speakerMood.reasonKey || 'mood.reason.interior.paperwork_normal');
  const moodLabel = t(`mood.label.${speakerMood.mood}`);

  return {
    eventId: ev?.id || 'unknown',
    year,
    issueNum,
    dir: getDir(),
    country,
    flagUrl: iso2Lower && iso2Lower !== 'un' ? `assets/flags/${iso2Lower}.svg` : FALLBACK_FLAG_DATA_URI,
    masthead: t('newspaper.masthead', { country }),
    extraBadge: t('newspaper.extra_badge'),
    issueText: t('newspaper.issue', { year, issue: issueNum }),
    roleTag: roleTagKey ? t(roleTagKey) : null,
    headline: evCopy.title || ev?.id || '',
    text: evCopy.text || '',
    artUrl: getEventArtUrl(ev?.category || 'weird', ev?.subtype || 'other'),
    role,
    roleLabel: t(`official.${role}`),
    portraitUrl: getOfficialPortraitUrl(role, variant),
    moodKey: speakerMood.mood,
    moodBadgeHtml: renderMoodBadge(speakerMood.mood, 24, { title: moodReason, ariaLabel: moodLabel }),
    moodReason,
    m2ArtLoaded: isM2ArtLoaded(),
    hasRibbonSlice: Boolean(getUiSliceUrl('ribbon_gold')),
    hasSealSlice: Boolean(getUiSliceUrl('seal_stamp')),
    options,
    media,
    reducedMotion,
  };
}

function buildHeaderAndBodyHtml(m) {
  const roleTagHtml = m.roleTag
    ? `<span class="newspaper-fallback-pill">${escapeHtml(m.roleTag)}</span>`
    : '';
  const ribbonCls = m.m2ArtLoaded && m.hasRibbonSlice ? ' is-m2-ribbon' : '';
  const sealAccentHtml = m.m2ArtLoaded && m.hasSealSlice
    ? '<span class="newspaper-seal-accent" aria-hidden="true"></span>'
    : '';
  return (
    sealAccentHtml
    + '<header class="newspaper-masthead">'
    + '<div class="newspaper-masthead-top">'
    + `<span class="newspaper-extra-tag${ribbonCls}">${escapeHtml(m.extraBadge)}</span>`
    + `<div class="newspaper-issue-meta">${biDiNum(m.issueText)}${roleTagHtml}</div>`
    + '</div>'
    + '<div class="newspaper-title-row">'
    + `<img class="newspaper-flag" src="${escapeHtml(m.flagUrl)}" alt="${escapeHtml(m.country)}" />`
    + `<div class="newspaper-paper-name">${escapeHtml(m.masthead)}</div>`
    + '</div>'
    + '</header>'
    + `<h2 class="newspaper-headline">${escapeHtml(m.headline)}</h2>`
    + '<div class="newspaper-body-grid">'
    + '<div class="newspaper-story-col">'
    + `<div class="newspaper-art-slot"><img src="${escapeHtml(m.artUrl)}" width="1024" height="576" alt="${escapeHtml(m.headline)}" /></div>`
    + `<p class="newspaper-text">${escapeHtml(m.text)}</p>`
    + '</div>'
    + '<aside class="newspaper-official-panel">'
    + '<div class="newspaper-official-head">'
    + '<div class="newspaper-official-portrait">'
    + `<img src="${escapeHtml(m.portraitUrl)}" width="480" height="640" alt="${escapeHtml(m.roleLabel)}" />`
    + m.moodBadgeHtml
    + '</div>'
    + `<div class="newspaper-official-role">${escapeHtml(t('newspaper.official_brief', { role: m.roleLabel }))}</div>`
    + '</div>'
    + `<blockquote class="newspaper-official-quote">${escapeHtml(m.moodReason)}</blockquote>`
    + '</aside>'
    + '</div>'
  );
}

function buildMediaCardsHtml(m) {
  return (
    `<div class="newspaper-media-card"><div class="newspaper-media-outlet">${escapeHtml(t('media.state'))}</div><div>${escapeHtml(m.media.state)}</div></div>`
    + `<div class="newspaper-media-card"><div class="newspaper-media-outlet">${escapeHtml(t('media.market'))}</div><div>${escapeHtml(m.media.market)}</div></div>`
    + `<div class="newspaper-media-card"><div class="newspaper-media-outlet">${escapeHtml(t('media.tabloid'))}</div><div>${escapeHtml(m.media.tabloid)}</div></div>`
  );
}

/**
 * Render semantic HTML markup for the vintage EXTRA! newspaper modal.
 * @param {object} ev
 * @param {object} st
 * @param {object} [officialMood]
 * @param {object} [opts]
 * @returns {string}
 */
export function renderNewspaperMarkup(m) {
  const motionClass = m.reducedMotion ? ' reduced-motion' : '';

  const optionsHtml = m.options
    .map((opt) => {
      const pills = opt.costPills
        .map((p) => `<span class="newspaper-cost-pill">${biDiNum(p.text)}</span>`)
        .join('');
      const fb = opt.willFallback
        ? `<span class="newspaper-fallback-pill newspaper-fallback-pill--gentle" data-fallback-reason="${escapeHtml(opt.fallbackReason || 'cond')}">${escapeHtml(opt.fallbackBadgeText || resolveFallbackBadgeText(opt.fallbackReason))}</span>`
        : '';
      const insuf = !opt.enabled
        ? `<span class="newspaper-cost-pill">${escapeHtml(t('newspaper.insufficient'))}</span>`
        : '';
      const btnCls = opt.willFallback ? 'newspaper-choice-btn newspaper-choice-btn--fallback' : 'newspaper-choice-btn';
      const fbAttr = opt.willFallback ? ` data-will-fallback="true" data-fallback-reason="${escapeHtml(opt.fallbackReason || 'cond')}"` : '';
      const disabledAttr = opt.enabled ? '' : ' disabled aria-disabled="true"';
      return (
        `<button type="button" class="${btnCls}" data-option-key="${escapeHtml(opt.key)}"${fbAttr}${disabledAttr}>`
        + `<span class="newspaper-choice-label">${escapeHtml(opt.label)}</span>`
        + `<span class="newspaper-choice-meta">${pills}${fb}${insuf}</span>`
        + '</button>'
      );
    })
    .join('');

  return (
    `<div class="newspaper-backdrop is-open${motionClass}" role="dialog" aria-modal="true" dir="${escapeHtml(m.dir)}" data-motion="${m.reducedMotion ? 'reduced' : 'spin'}" data-event-id="${escapeHtml(m.eventId)}">`
    + '<article class="newspaper-sheet">'
    + buildHeaderAndBodyHtml(m)
    + `<div class="newspaper-actions">${optionsHtml}</div>`
    + `<section class="newspaper-media-strip" aria-label="${escapeHtml(t('game.media_strip_title'))}">`
    + buildMediaCardsHtml(m)
    + '</section>'
    + '</article>'
    + '</div>'
  );
}

/**
 * Render semantic HTML markup for the vintage EXTRA! newspaper modal.
 * @param {object} ev
 * @param {object} st
 * @param {object} [officialMood]
 * @param {object} [opts]
 * @returns {string}
 */
export function buildNewspaperHtml(ev, st, officialMood = null, opts = {}) {
  return renderNewspaperMarkup(buildNewspaperModel(ev, st, officialMood, opts));
}

/**
 * Close any currently open newspaper modal and detach global listeners.
 */
export function closeNewspaperModal() {
  if (!activeModalState) return;
  const { backdrop, doc, onKeyDown } = activeModalState;
  activeModalState = null;
  if (doc && typeof doc.removeEventListener === 'function' && onKeyDown) {
    doc.removeEventListener('keydown', onKeyDown);
  }
  if (backdrop && typeof backdrop.remove === 'function') {
    backdrop.remove();
  }
}

function buildChoiceButtonElement(doc, opt, onSelect) {
  const btn = doc.createElement('button');
  btn.className = opt.willFallback ? 'newspaper-choice-btn newspaper-choice-btn--fallback' : 'newspaper-choice-btn';
  btn.setAttribute('type', 'button');
  btn.setAttribute('data-option-key', opt.key);
  if (btn.dataset) btn.dataset.optionKey = opt.key;
  if (opt.willFallback) {
    const reason = opt.fallbackReason || 'cond';
    btn.setAttribute('data-will-fallback', 'true');
    btn.setAttribute('data-fallback-reason', reason);
    if (btn.dataset) {
      btn.dataset.willFallback = 'true';
      btn.dataset.fallbackReason = reason;
    }
  }
  if (!opt.enabled) {
    btn.disabled = true;
    btn.setAttribute('aria-disabled', 'true');
  }

  const labelEl = doc.createElement('span');
  labelEl.className = 'newspaper-choice-label';
  labelEl.textContent = opt.label;
  btn.appendChild(labelEl);

  const metaEl = doc.createElement('span');
  metaEl.className = 'newspaper-choice-meta';
  for (const p of opt.costPills) {
    const pill = doc.createElement('span');
    pill.className = 'newspaper-cost-pill';
    pill.innerHTML = biDiNum(p.text);
    metaEl.appendChild(pill);
  }
  if (opt.willFallback) {
    const fb = doc.createElement('span');
    fb.className = 'newspaper-fallback-pill newspaper-fallback-pill--gentle';
    fb.setAttribute('data-fallback-reason', opt.fallbackReason || 'cond');
    fb.textContent = opt.fallbackBadgeText || resolveFallbackBadgeText(opt.fallbackReason);
    metaEl.appendChild(fb);
  }
  if (!opt.enabled) {
    const ins = doc.createElement('span');
    ins.className = 'newspaper-cost-pill';
    ins.textContent = t('newspaper.insufficient');
    metaEl.appendChild(ins);
  }
  btn.appendChild(metaEl);

  if (typeof btn.addEventListener === 'function') {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      onSelect(opt, btn);
    });
  }
  return btn;
}

/**
 * Mount and display the vintage EXTRA! newspaper modal.
 * Safe in headless Node tests (returns rendered HTML and model without throwing when DOM is absent).
 * @param {object} ev
 * @param {object} st
 * @param {object} [officialMood]
 * @param {(optionKey: string, optionMeta?: object, btnEl?: object) => void} [onPick]
 * @param {object} [opts]
 * @returns {{ mounted: boolean, html: string, model: object, element?: object, choiceButtons?: Array<object>, close: () => void }}
 */
export function showNewspaperModal(ev, st, officialMood, onPick, opts = {}) {
  const model = buildNewspaperModel(ev, st, officialMood, opts);
  const html = renderNewspaperMarkup(model);
  const doc = opts.document || (typeof document !== 'undefined' ? document : null);
  const mountTarget = opts.container || doc?.body || null;

  if (!doc || typeof doc.createElement !== 'function' || !mountTarget || typeof mountTarget.appendChild !== 'function') {
    return { mounted: false, html, model, close: closeNewspaperModal };
  }

  closeNewspaperModal();

  const backdrop = doc.createElement('div');
  backdrop.className = model.reducedMotion ? 'newspaper-backdrop is-open reduced-motion' : 'newspaper-backdrop is-open';
  if (backdrop.classList) {
    backdrop.classList.add('newspaper-backdrop', 'is-open');
    if (model.reducedMotion) backdrop.classList.add('reduced-motion');
  }
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('dir', model.dir);
  backdrop.setAttribute('data-motion', model.reducedMotion ? 'reduced' : 'spin');
  backdrop.setAttribute('data-event-id', model.eventId);

  const sheet = doc.createElement('article');
  sheet.className = 'newspaper-sheet';
  sheet.innerHTML = buildHeaderAndBodyHtml(model);

  const actions = doc.createElement('div');
  actions.className = 'newspaper-actions';
  const choiceButtons = [];
  const handleSelect = (opt, btnEl = null) => {
    const rect = typeof btnEl?.getBoundingClientRect === 'function' ? btnEl.getBoundingClientRect() : null;
    closeNewspaperModal();
    if (typeof onPick === 'function') {
      onPick(opt.key, opt.raw, rect);
    }
  };
  for (const opt of model.options) {
    const btn = buildChoiceButtonElement(doc, opt, handleSelect);
    choiceButtons.push(btn);
    actions.appendChild(btn);
  }
  sheet.appendChild(actions);

  const mediaSection = doc.createElement('section');
  mediaSection.className = 'newspaper-media-strip';
  mediaSection.setAttribute('aria-label', 'media');
  mediaSection.innerHTML = buildMediaCardsHtml(model);
  sheet.appendChild(mediaSection);
  backdrop.appendChild(sheet);

  const isAckOnly =
    model.options.length === 1
    && model.options[0]?.key === '__ack__'
    && Boolean(model.options[0]?.enabled);
  const onKeyDown = (evt) => {
    if (evt?.key === 'Escape' && isAckOnly) {
      handleSelect(model.options[0], choiceButtons[0] || null);
    }
  };
  if (typeof doc.addEventListener === 'function') {
    doc.addEventListener('keydown', onKeyDown);
  }

  activeModalState = { backdrop, doc, onKeyDown };
  mountTarget.appendChild(backdrop);

  if (choiceButtons[0] && typeof choiceButtons[0].focus === 'function') {
    choiceButtons[0].focus();
  }

  return {
    mounted: true,
    html,
    model,
    element: backdrop,
    choiceButtons,
    close: closeNewspaperModal,
  };
}
