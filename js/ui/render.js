/**
 * Five-screen DOM & HTML renderer (home, dossier, game, end) plus reflection & archive modals.
 * Strictly decoupled from prose: every visible label routes through i18n/index.js.
 */

import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { POLICY_SLOTS, FACTION_PAIRS, SMALL_NATION_POP_THRESHOLD } from '../data/factions.js';
import { TECH_TRACKS, TECH_TRACK_IDS, isTechTrackUnlocked } from '../data/techs.js';
import { evaluateEnding } from '../data/endings.js';
import { METRIC_KEYS, ANNUAL_REVENUE_BASE, getPendingInertiaHints } from '../engine/sim.js';
import {
  SUPPORTED_LANGS,
  t,
  tEvent,
  countryName,
  getLang,
  getDir,
  biDiNum,
} from '../i18n/index.js';
import { isReducedMotion } from './era_themes.js';
import { renderSpriteHtml } from './atlas.js';
import { renderCabinetMoodStrip } from './mood_view.js';
import { renderSceneBannerSVG } from './scene_banner.js';
import { renderNationWheelSVG } from './nation_wheel.js';

const COMEBACK_PICKS = Object.freeze([
  'SGP',
  'ISL',
  'BTN',
  'TUV',
  'RWA',
  'EST',
  'CRI',
  'LUX',
]);

const CONTINENT_IDS = Object.freeze([
  'all',
  'asia',
  'africa',
  'europe',
  'americas',
  'oceania',
]);

const REGISTRARS = Object.freeze([
  'Lin Mo',
  'Elena Vance',
  'Tariq Al-Mansoor',
  'Kenji Sato',
  'Sofia Morales',
]);

let activeSimpleModal = null;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatCompactNumber(num) {
  const n = Number(num ?? 0);
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) >= 1e12) return `${(n / 1e12).toFixed(2)}T`;
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
}

function buildLangSelectHtml(currentLang) {
  const options = SUPPORTED_LANGS.map((l) => {
    const sel = l.code === currentLang ? ' selected' : '';
    const isReady = Boolean(l.m1Ready || l.m3Ready);
    const suffix = isReady ? '' : ' (EN)';
    return `<option value="${escapeHtml(l.code)}"${sel}>${escapeHtml(`${l.nativeLabel}${suffix}`)}</option>`;
  }).join('');
  return (
    `<label class="lang-picker-label">`
    + `<span class="visually-hidden">${escapeHtml(t('ui.lang_label'))}</span>`
    + `<select class="dq-select" data-action="lang-select" aria-label="${escapeHtml(t('ui.lang_label'))}">${options}</select>`
    + '</label>'
  );
}

let cachedInitRankPreview2000 = null;

function getInitRankPreview(world) {
  if (world?.powerRankMap && world?.prosperityRankMap && Number(world.year ?? 2000) === 2000) {
    return { powerRankMap: world.powerRankMap, prosperityRankMap: world.prosperityRankMap };
  }
  if (cachedInitRankPreview2000) return cachedInitRankPreview2000;
  const pScore = [...COUNTRIES_193]
    .map((c) => {
      const m = c.init2000;
      const mass = Math.pow(Math.max(1, m.gdp), 0.55) * Math.pow(Math.max(1, m.pop), 0.18);
      return { iso3: c.iso3, s: mass * (1 + (m.tech / 100) * 0.3) * (0.7 + (m.stability / 100) * 0.35) };
    })
    .sort((a, b) => b.s - a.s);
  const prScore = [...COUNTRIES_193]
    .map((c) => {
      const m = c.init2000;
      return { iso3: c.iso3, s: Math.log10(Math.max(100, m.gdpPpp)) * 22 + m.tech * 0.3 + m.happiness * 0.35 + m.le * 0.4 };
    })
    .sort((a, b) => b.s - a.s);
  const powerRankMap = {};
  const prosperityRankMap = {};
  pScore.forEach((x, idx) => { powerRankMap[x.iso3] = idx + 1; });
  prScore.forEach((x, idx) => { prosperityRankMap[x.iso3] = idx + 1; });
  cachedInitRankPreview2000 = { powerRankMap, prosperityRankMap };
  return cachedInitRankPreview2000;
}

function buildDossierCopy(c, lang) {
  const isZh = lang === 'zh-CN';
  if (isZh) {
    return {
      quirks: [...(c.dossier?.quirkTags || [])],
      archetype: c.dossier?.politicalArchetype || '',
      customs: [...(c.dossier?.customs || [])],
      hooks: (c.dossier?.historicalHooks2000_2026 || []).map((h) => ({ year: h.year, text: h.summary })),
    };
  }
  const regionLabel = t(`region.${c.continent}`);
  const cultureLabel = t(`culture.${c.culture}`);
  const regimeLabel = t(`policy.regimeTrack.${c.initRegime || 'parliament'}`);
  const tagLabels = [
    ...(c.resourceTag || []).map((tag) => t(`tag.${tag}`)),
    ...(c.seaLevelRisk ? [t('home.sea_level_risk')] : []),
  ];
  const quirks = [...tagLabels, regionLabel, cultureLabel].filter(Boolean);
  const archetype = t('dossier.archetype_template', {
    region: regionLabel,
    culture: cultureLabel,
    regime: regimeLabel,
  });
  const customs = [
    t('dossier.custom_profile_1', { urban: Math.round(c.init2000?.urban ?? 50), culture: cultureLabel }),
    t('dossier.custom_profile_2', {
      le: Math.round(c.init2000?.le ?? 65),
      tags: tagLabels.length > 0 ? tagLabels.join(' · ') : regionLabel,
    }),
  ];
  const hooks = (c.dossier?.historicalHooks2000_2026 || []).map((h) => ({
    year: h.year,
    text: t('dossier.hook_template', {
      kind: t(`dossier.hook_kind.${h.kind || 'politics'}`),
    }),
  }));
  return { quirks, archetype, customs, hooks };
}

function filterCountries(regionFilter = 'all', searchQuery = '') {
  const q = String(searchQuery || '').trim().toLowerCase();
  const activeLang = getLang();
  return COUNTRIES_193.filter((c) => {
    if (regionFilter && regionFilter !== 'all' && c.continent !== regionFilter) {
      return false;
    }
    if (!q) return true;
    const names = [
      c.iso3,
      c.iso2,
      countryName(c.iso2, activeLang),
      countryName(c.iso2, 'zh-CN'),
      countryName(c.iso2, 'en'),
    ];
    return names.some((n) => String(n || '').toLowerCase().includes(q));
  });
}

function renderCountryCard(c, ranks, lang, isComeback = false) {
  const name = countryName(c.iso2, lang);
  const power = ranks.powerRankMap[c.iso3] || 193;
  const prosp = ranks.prosperityRankMap[c.iso3] || 193;
  const estBadge = c.isEstimated
    ? `<span class="pill-badge pill-badge--warn">${escapeHtml(t('ui.estimated_badge'))}</span>`
    : '';
  const seaBadge = c.seaLevelRisk
    ? `<span class="pill-badge pill-badge--sea">${renderSpriteHtml('icons_tech_status', 'sea_level_alert', 14)} ${escapeHtml(t('home.sea_level_risk'))}</span>`
    : '';
  const cardCls = isComeback ? 'comeback-card dq-parchment' : 'country-card panel-card';
  const archetype = lang === 'zh-CN' && c.dossier?.politicalArchetype
    ? `<div class="country-archetype">${escapeHtml(c.dossier.politicalArchetype)}</div>`
    : '';

  return (
    `<button type="button" class="${cardCls}" data-select-iso="${escapeHtml(c.iso3)}" data-iso3="${escapeHtml(c.iso3)}">`
    + '<div class="country-card__head">'
    + `<img class="flag-icon" src="assets/flags/${escapeHtml(c.iso2.toLowerCase())}.svg" alt="${escapeHtml(name)}" />`
    + `<span class="country-card__name">${escapeHtml(name)}</span>`
    + `<span class="country-iso-tag">${escapeHtml(c.iso3)}</span>`
    + '</div>'
    + `<div class="country-card__meta">${biDiNum(t('home.rank_preview', { power, prosperity: prosp }))}</div>`
    + `<div class="country-card__stats">${escapeHtml(t('metric.pop'))} ${biDiNum(formatCompactNumber(c.init2000.pop))} · ${escapeHtml(t('metric.gdpPpp'))} ${biDiNum(`$${formatCompactNumber(c.init2000.gdpPpp)}`)}</div>`
    + archetype
    + `<div class="pill-row">${estBadge}${seaBadge}</div>`
    + '</button>'
  );
}

export function renderHomeCountriesHtml(regionFilter = 'all', searchQuery = '', world = null) {
  const lang = getLang();
  const ranks = getInitRankPreview(world);
  const filtered = filterCountries(regionFilter, searchQuery);
  if (filtered.length === 0) {
    return `<div class="panel-card empty-state">${escapeHtml(t('home.no_matches'))}</div>`;
  }
  return filtered.map((c) => renderCountryCard(c, ranks, lang, false)).join('');
}

function renderHomeScreen(vm) {
  const lang = getLang();
  const dir = getDir(lang);
  const ranks = getInitRankPreview(vm.world);
  const regionFilter = vm.regionFilter || 'all';
  const searchQuery = vm.searchQuery || '';
  const filtered = filterCountries(regionFilter, searchQuery);
  const reduced = vm.reducedMotion !== undefined ? Boolean(vm.reducedMotion) : isReducedMotion();
  const fxEnabled = vm.fxEnabled !== false;
  const classroom = Boolean(vm.classroomMode);
  const allLangsReady = SUPPORTED_LANGS.every((l) => l.m1Ready || l.m3Ready);

  const comebackCards = COMEBACK_PICKS
    .map((iso3) => COUNTRIES_BY_ISO3[iso3])
    .filter(Boolean)
    .map((c) => renderCountryCard(c, ranks, lang, true))
    .join('');

  const regionButtons = CONTINENT_IDS
    .map((rid) => {
      const label = rid === 'all' ? t('home.region_all') : t(`region.${rid}`);
      const active = regionFilter === rid ? ' dq-btn--primary' : ' dq-btn--ghost';
      return `<button type="button" class="dq-btn${active}" data-region="${escapeHtml(rid)}">${escapeHtml(label)}</button>`;
    })
    .join('');

  return (
    `<div class="screen-home app-shell" dir="${escapeHtml(dir)}">`
    + '<header class="home-hero dq-parchment">'
    + '<div class="home-hero-top">'
    + `<div><div class="dq-ribbon">${escapeHtml(t('ui.app_title'))}</div><p class="home-subtitle">${escapeHtml(t('ui.app_subtitle'))}</p></div>`
    + '<div class="home-toolbar">'
    + buildLangSelectHtml(lang)
    + `<button id="btn-fx" type="button" class="dq-btn dq-btn--ghost" data-action="toggle-fx" aria-pressed="${fxEnabled ? 'true' : 'false'}">${escapeHtml(t(fxEnabled ? 'ui.theme_fx_on' : 'ui.theme_fx_off'))}</button>`
    + `<button type="button" class="dq-btn dq-btn--ghost" data-action="toggle-motion">${escapeHtml(t(reduced ? 'ui.reduced_motion_on' : 'ui.reduced_motion_off'))}</button>`
    + '</div>'
    + '</div>'
    + `<p class="home-note">${escapeHtml(t('home.un_193_note'))}</p>`
    + (allLangsReady ? '' : `<p class="home-note home-lang-note">${escapeHtml(t('home.m1_lang_note'))}</p>`)
    + '<div class="home-actions-row">'
    + `<button type="button" class="dq-btn dq-btn--gold" data-action="random-country">🎲 ${escapeHtml(t('home.start_random'))}</button>`
    + '<label class="classroom-toggle">'
    + `<input type="checkbox" data-action="toggle-classroom"${classroom ? ' checked' : ''} />`
    + `<span><strong>${escapeHtml(t('ui.classroom_mode'))}</strong> — ${escapeHtml(t('ui.classroom_mode_desc'))}</span>`
    + '</label>'
    + '</div>'
    + `<div class="is-estimated-note pill-badge">ℹ️ ${escapeHtml(t('home.estimated_note'))}</div>`
    + '</header>'
    + '<section class="home-comeback-section panel-card">'
    + `<div class="panel-title"><span>✨ ${escapeHtml(t('home.comeback_picks'))}</span><span class="muted-text">${escapeHtml(t('home.comeback_desc'))}</span></div>`
    + `<div class="comeback-grid">${comebackCards}</div>`
    + '</section>'
    + '<section class="home-directory panel-card">'
    + `<div class="panel-title"><span>🌍 ${escapeHtml(t('home.pick_country'))}</span><span id="home-country-count" class="pill-badge">${biDiNum(t('home.country_count', { shown: filtered.length, total: COUNTRIES_193.length }))}</span></div>`
    + '<div class="home-filters">'
    + `<input id="home-search-input" class="dq-input" type="search" value="${escapeHtml(searchQuery)}" placeholder="${escapeHtml(t('home.search_country'))}" data-action="search-country" />`
    + `<div class="pill-row">${regionButtons}</div>`
    + '</div>'
    + `<div id="home-country-grid" class="country-grid">${renderHomeCountriesHtml(regionFilter, searchQuery, vm.world)}</div>`
    + '</section>'
    + '</div>'
  );
}

function renderDossierSealsSvg() {
  return (
    '<svg class="dossier-seal" viewBox="0 0 120 120" aria-hidden="true">'
    + '<defs><filter id="dossier-seal-worn"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter></defs>'
    + '<g filter="url(#dossier-seal-worn)">'
    + '<circle cx="60" cy="60" r="54" fill="none" stroke="var(--accent)" stroke-width="3.5"/>'
    + '<circle cx="60" cy="60" r="43" fill="none" stroke="var(--accent)" stroke-width="1.2"/>'
    + '<path d="M60 30 L67 50 L88 50 L71 63 L78 84 L60 71 L42 84 L49 63 L32 50 L53 50 Z" fill="var(--accent)"/>'
    + '<path id="dossier-seal-arc" d="M60 60 m-37 0 a37 37 0 1 1 74 0 a37 37 0 1 1 -74 0" fill="none"/>'
    + `<text font-size="9.5" font-weight="700" fill="var(--accent)" letter-spacing="1.8"><textPath href="#dossier-seal-arc" startOffset="2%">${escapeHtml(t('dossier.seal_text'))}</textPath></text>`
    + '</g></svg>'
    + '<svg class="dossier-riding-seal" viewBox="0 0 120 120" aria-hidden="true">'
    + '<g>'
    + '<circle cx="60" cy="60" r="52" fill="none" stroke="#1d4e5f" stroke-width="3.8"/>'
    + '<circle cx="60" cy="60" r="41" fill="none" stroke="#1d4e5f" stroke-width="1.3"/>'
    + '<path id="dossier-riding-arc" d="M60 60 m-35 0 a35 35 0 1 1 70 0 a35 35 0 1 1 -70 0" fill="none"/>'
    + `<text font-size="9.5" font-weight="700" fill="#1d4e5f" letter-spacing="1.6"><textPath href="#dossier-riding-arc" startOffset="6%">${escapeHtml(t('dossier.riding_seal_text'))}</textPath></text>`
    + '</g></svg>'
    + '<svg class="dossier-emboss" viewBox="0 0 150 150" aria-hidden="true">'
    + '<defs><filter id="dossier-emb"><feDropShadow dx="1.8" dy="1.8" stdDeviation="1.3" flood-color="#fff" flood-opacity="0.9"/><feDropShadow dx="-1.5" dy="-1.5" stdDeviation="1.2" flood-color="#8b958e" flood-opacity="0.9"/></filter></defs>'
    + '<g filter="url(#dossier-emb)" fill="none" stroke="#bfc7c0" stroke-width="1.6">'
    + '<circle cx="75" cy="75" r="62"/><circle cx="75" cy="75" r="51" stroke-width="1"/>'
    + '<path d="M75 38 L82 60 L105 60 L86.5 73.5 L94 96 L75 81.5 L56 96 L63.5 73.5 L45 60 L68 60 Z"/>'
    + '</g></svg>'
  );
}

function renderDossierScreen(vm) {
  const iso3 = vm.selectedIso3 || vm.st?.iso3 || 'SGP';
  const c = COUNTRIES_BY_ISO3[iso3] || COUNTRIES_193[0];
  const lang = getLang();
  const dir = getDir(lang);
  const name = countryName(c.iso2, lang);
  const ranks = getInitRankPreview(vm.world);
  const power = ranks.powerRankMap[c.iso3] || 193;
  const prosp = ranks.prosperityRankMap[c.iso3] || 193;
  const registrar = REGISTRARS[(c.iso3.charCodeAt(0) + c.iso3.charCodeAt(2)) % REGISTRARS.length];
  const cardNo = `UN-${c.iso3}-2000`;

  const dCopy = buildDossierCopy(c, lang);
  const resourceBadges = (c.resourceTag || [])
    .map((tag) => `<span class="pill-badge">${escapeHtml(t(`tag.${tag}`))}</span>`)
    .join('');
  const quirksHtml = dCopy.quirks
    .map((qt) => `<span class="pill-badge">${escapeHtml(qt)}</span>`)
    .join('');
  const customsHtml = dCopy.customs
    .map((item) => `<li class="dossier-list-item">${escapeHtml(item)}</li>`)
    .join('');
  const hooksHtml = dCopy.hooks
    .map((h) => `<li class="dossier-list-item"><strong>${biDiNum(h.year)}</strong> · ${escapeHtml(h.text)}</li>`)
    .join('');

  return (
    `<div class="screen-dossier app-shell" dir="${escapeHtml(dir)}">`
    + '<article class="dossier-card dq-parchment">'
    + renderDossierSealsSvg()
    + '<div class="dossier-head">'
    + `<span class="dq-ribbon">${escapeHtml(t('dossier.title'))}</span>`
    + `<span class="dossier-card-no">${biDiNum(t('dossier.card_no', { no: cardNo }))}</span>`
    + '</div>'
    + '<div class="dossier-title-row">'
    + `<img class="dossier-flag" src="assets/flags/${escapeHtml(c.iso2.toLowerCase())}.svg" alt="${escapeHtml(name)}" />`
    + '<div>'
    + `<h1 class="dossier-country-name">${escapeHtml(name)} <span class="dossier-iso">(${escapeHtml(c.iso3)})</span></h1>`
    + `<div class="dossier-sub">${escapeHtml(t('dossier.archive_tag'))} · ${escapeHtml(t(`region.${c.continent}`))}</div>`
    + '</div>'
    + (c.isEstimated ? `<span class="pill-badge pill-badge--warn">${escapeHtml(t('ui.estimated_badge'))}</span>` : '')
    + '</div>'
    + '<div class="dossier-stats-grid">'
    + `<div class="dossier-stat"><i>${escapeHtml(t('metric.pop'))}</i><b>${biDiNum(formatCompactNumber(c.init2000.pop))}</b></div>`
    + `<div class="dossier-stat"><i>${escapeHtml(t('metric.gdp'))}</i><b>${biDiNum(`$${formatCompactNumber(c.init2000.gdp)}`)}</b></div>`
    + `<div class="dossier-stat"><i>${escapeHtml(t('metric.gdpPpp'))}</i><b>${biDiNum(`$${c.init2000.gdpPpp.toLocaleString()}`)}</b></div>`
    + `<div class="dossier-stat"><i>${escapeHtml(t('metric.le'))}</i><b>${biDiNum(c.init2000.le)}</b></div>`
    + `<div class="dossier-stat"><i>${escapeHtml(t('dossier.rank_init'))}</i><b>${biDiNum(t('home.rank_preview', { power, prosperity: prosp }))}</b></div>`
    + `<div class="dossier-stat"><i>${escapeHtml(t('dossier.regime_init'))}</i><b>${escapeHtml(t(`policy.regimeTrack.${c.initRegime || 'parliament'}`))}</b></div>`
    + `<div class="dossier-stat"><i>${escapeHtml(t('dossier.culture'))}</i><b>${escapeHtml(t(`culture.${c.culture}`))}</b></div>`
    + `<div class="dossier-stat"><i>${escapeHtml(t('dossier.nukes'))}</i><b>${escapeHtml(c.init2000.hasNukes ? t('dossier.nukes_yes', { status: c.init2000.nukeStatus }) : t('dossier.nukes_no'))}</b></div>`
    + '</div>'
    + (resourceBadges ? `<div class="dossier-section"><div class="dossier-label">${escapeHtml(t('dossier.resources'))}</div><div class="pill-row">${resourceBadges}</div></div>` : '')
    + (quirksHtml ? `<div class="dossier-section"><div class="dossier-label">${escapeHtml(t('dossier.quirk_tags'))}</div><div class="pill-row">${quirksHtml}</div></div>` : '')
    + (dCopy.archetype ? `<div class="dossier-section"><div class="dossier-label">${escapeHtml(t('dossier.archetype'))}</div><p class="dossier-archetype">${escapeHtml(dCopy.archetype)}</p></div>` : '')
    + (customsHtml ? `<div class="dossier-section"><div class="dossier-label">${escapeHtml(t('dossier.customs'))}</div><ul class="dossier-list">${customsHtml}</ul></div>` : '')
    + (hooksHtml ? `<div class="dossier-section"><div class="dossier-label">${escapeHtml(t('dossier.hooks_title'))}</div><ul class="dossier-list">${hooksHtml}</ul></div>` : '')
    + '<div class="dossier-handwrite">'
    + `<span>${escapeHtml(t('dossier.reg_date'))}</span>`
    + `<span>${escapeHtml(t('dossier.registrar_label', { name: registrar }))}</span>`
    + '</div>'
    + '<div class="dossier-actions">'
    + `<button type="button" class="dq-btn dq-btn--ghost" data-action="go-home">← ${escapeHtml(t('ui.back'))}</button>`
    + `<button type="button" class="dq-btn dq-btn--primary" data-action="accept-seal">🖋️ ${escapeHtml(t('dossier.seal_start'))}</button>`
    + '</div>'
    + '</article>'
    + '</div>'
  );
}

function resolveActionIconKey(slotId, optionVal) {
  if (slotId === 'secretProject') return 'secret_gear';
  if (optionVal === 'balanced') return 'parliament';
  if (optionVal === 'expansion') return 'military';
  return optionVal || 'parliament';
}

function renderPolicySlotsBlock(st, world) {
  const year = Number(st.year ?? 2000);
  const isSmall = Number(st.initPop ?? st.pop ?? 0) < SMALL_NATION_POP_THRESHOLD;
  const powerRank = Number(st.powerRank ?? st.initPowerRank ?? 999);

  const slotsHtml = Object.values(POLICY_SLOTS).map((slot) => {
    const current = st.policies?.[slot.id];
    const actionIcon = renderSpriteHtml('icons_actions', resolveActionIconKey(slot.id, current), 18);
    let pcCost = slot.pcCost;
    if (slot.smallNationPcDiscount > 0 && isSmall && powerRank > 10) {
      pcCost = Math.max(0, pcCost - slot.smallNationPcDiscount);
    }
    const cdYears = slot.cooldownYears > 0 ? Math.max(0, Number(st.diploCooldownUntil ?? 0) - year) : 0;
    const painYears = slot.id === 'regimeTrack' ? Math.max(0, Number(st.regimePainYearsRemaining ?? 0)) : 0;

    const tags = [
      `<span class="pill-badge">${biDiNum(t('policy.cost_pc', { cost: pcCost }))}</span>`,
      cdYears > 0 ? `<span class="pill-badge pill-badge--warn">${biDiNum(t('policy.cooldown_years', { years: cdYears }))}</span>` : '',
      painYears > 0 ? `<span class="pill-badge pill-badge--warn">${biDiNum(t('policy.pain_years', { years: painYears }))}</span>` : '',
    ].filter(Boolean).join('');

    const optionsHtml = Object.values(slot.options).map((opt) => {
      const selected = current === opt.id ? ' selected' : '';
      let locked = year < (opt.minYear ?? 2000);
      if (!locked && opt.requiredTech) {
        for (const [track, lvl] of Object.entries(opt.requiredTech)) {
          if (Number(st.techLevels?.[track] ?? 0) < lvl) locked = true;
        }
      }
      if (!locked && slot.id === 'secretProject' && opt.id !== 'none') {
        if ((opt.id === 'nuke' && st.hasNukes) || st.wonders?.has?.(opt.id)) locked = true;
      }
      const disabledAttr = locked && current !== opt.id ? ' disabled' : '';
      return `<option value="${escapeHtml(opt.id)}"${selected}${disabledAttr}>${escapeHtml(t(opt.labelKey))}</option>`;
    }).join('');

    const slotDisabled = cdYears > 0 ? ' disabled' : '';
    const extraSecretBar = slot.id === 'secretProject' && current && current !== 'none'
      ? `<div class="secret-progress-wrap"><div class="dq-bar"><div class="dq-bar__fill" style="--bar-pct:${Math.round(st.secretProgress || 0)}%;"></div></div><small>${escapeHtml(t('game.project_progress', { pct: Math.round(st.secretProgress || 0) }))} · ${escapeHtml(t('game.project_reset_warn'))}</small></div>`
      : '';

    return (
      `<div class="policy-slot-row" data-slot="${escapeHtml(slot.id)}">`
      + `<div class="policy-slot-head"><strong>${actionIcon} ${escapeHtml(t(slot.labelKey))}</strong><div class="pill-row">${tags}</div></div>`
      + `<select class="dq-select policy-select" data-policy-slot="${escapeHtml(slot.id)}"${slotDisabled}>${optionsHtml}</select>`
      + extraSecretBar
      + '</div>'
    );
  }).join('');

  const techHtml = TECH_TRACK_IDS.map((trackId) => {
    const track = TECH_TRACKS[trackId];
    const lvl = Number(st.techLevels?.[trackId] ?? 0);
    const unlocked = isTechTrackUnlocked(trackId, year);
    let btnHtml = '';
    if (lvl >= track.maxLevel) {
      btnHtml = `<span class="pill-badge">${escapeHtml(t('game.tech_max'))}</span>`;
    } else {
      const reqTech = track.minTechByLevel[lvl];
      const cost = track.treasuryCostByLevel[lvl];
      const canBuy = unlocked && Number(st.tech ?? 0) >= reqTech && Number(st.treasury ?? 0) >= cost;
      const label = unlocked
        ? t('game.tech_upgrade', { cost, reqTech })
        : t('game.tech_locked', { year: track.minYear, reqTech });
      btnHtml = `<button type="button" class="dq-btn dq-btn--ghost tech-upgrade-btn" data-upgrade-tech="${escapeHtml(trackId)}"${canBuy ? '' : ' disabled'}>${escapeHtml(label)}</button>`;
    }
    return (
      `<div class="tech-track-row">`
      + `<span>${renderSpriteHtml('icons_tech_status', trackId, 16)} ${escapeHtml(t(track.labelKey))} <strong>${biDiNum(t('game.tech_level', { lvl }))}</strong></span>`
      + btnHtml
      + '</div>'
    );
  }).join('');

  const clock = Math.round(Number(world?.doomsdayClock ?? 15));

  return (
    '<section class="panel-card resident-block">'
    + `<div class="panel-title"><span>${renderSpriteHtml('icons_actions', 'secret_gear', 18)} ${escapeHtml(t('game.resources_group'))}</span><button type="button" class="dq-btn dq-btn--gold" data-action="open-world-map">${renderSpriteHtml('icons_metrics', clock >= 50 ? 'doomsday' : 'prestige', 16)} ${escapeHtml(t('game.world_map_btn'))} (${biDiNum(clock)})</button></div>`
    + `<div class="policy-slots-list">${slotsHtml}</div>`
    + `<details class="tech-tracks-collapse"><summary>${escapeHtml(t('game.tech_tracks'))}</summary><div class="tech-tracks-list">${techHtml}</div></details>`
    + '</section>'
  );
}

function renderMetricsBlock(st) {
  const hints = getPendingInertiaHints(st);
  const year = Number(st.year ?? 2000);
  const rows = METRIC_KEYS.map((key) => {
    const val = Number(st[key] ?? 0);
    const cap = key === 'tech' && year >= 2026 ? 200 : 100;
    const pct = Math.max(0, Math.min(100, (val / cap) * 100));
    const hint = hints[key];
    let arrowHtml = '';
    if (hint && hint.netDelta !== 0) {
      const up = hint.netDelta > 0;
      const tipLines = hint.items.map((it) => {
        const originLabel = it.originTitle && it.originTitle.includes('.') ? t(it.originTitle) : (it.originTitle || t('inertia.unknown'));
        const deltaStr = `${it.delta > 0 ? '+' : ''}${it.delta}`;
        return t(up ? 'metric.inertia_up' : 'metric.inertia_down', {
          delta: deltaStr,
          year: it.originYear,
          origin: originLabel,
        });
      }).join(' | ');
      arrowHtml = `<span class="inertia-arrow ${up ? 'inertia-arrow--up' : 'inertia-arrow--down'}" title="${escapeHtml(tipLines)}">${up ? '▲' : '▼'}</span>`;
    }
    return (
      `<div class="metric-row" data-metric="${escapeHtml(key)}">`
      + `<div class="metric-row-head"><span>${renderSpriteHtml('icons_metrics', key, 16)} ${escapeHtml(t(`metric.${key}`))}</span><span>${biDiNum(Math.round(val))}${arrowHtml}</span></div>`
      + `<div class="dq-bar"><div class="dq-bar__fill" style="--bar-pct:${pct.toFixed(1)}%;"></div></div>`
      + '</div>'
    );
  }).join('');

  const synergiesHtml = Array.isArray(st.activeSynergies) && st.activeSynergies.length > 0
    ? `<div class="synergy-strip">${escapeHtml(t('game.synergies', { list: st.activeSynergies.map((id) => t(`synergy.${id}`)).join(' · ') }))}</div>`
    : '';

  return (
    '<section class="panel-card resident-block">'
    + `<div class="panel-title"><span>📊 ${escapeHtml(t('game.metrics_group'))}</span></div>`
    + `<div class="metric-list">${rows}</div>`
    + synergiesHtml
    + '</section>'
  );
}

function renderFactionsBlock(st) {
  const factions = st.factions || {};
  const ultimatums = st.activeUltimatums || {};
  const lowList = Object.entries(factions).filter(([, v]) => Number(v) < 30);
  const hasAlert = lowList.length > 0 || Object.keys(ultimatums).length > 0;

  const pairBadges = FACTION_PAIRS.map((pair) => {
    const lVal = Math.round(Number(factions[pair.left] ?? 50));
    const rVal = Math.round(Number(factions[pair.right] ?? 50));
    const warn = lVal < 30 || rVal < 30 || ultimatums[pair.left] || ultimatums[pair.right];
    const icon = warn ? renderSpriteHtml('icons_tech_status', 'faction_angry', 16) : renderSpriteHtml('icons_tech_status', 'faction_happy', 16);
    return (
      `<span class="pill-badge${warn ? ' pill-badge--danger' : ''}" data-pair="${escapeHtml(pair.id)}">`
      + `${icon} ${escapeHtml(t(pair.labelKey))} ${biDiNum(`${lVal}/${rVal}`)}`
      + '</span>'
    );
  }).join('');

  const detailsRows = FACTION_PAIRS.flatMap((pair) => [pair.leftDef, pair.rightDef]).map((f) => {
    const val = Math.round(Number(factions[f.id] ?? 50));
    const ult = ultimatums[f.id];
    const warn = val < 30 || Boolean(ult);
    const ultBadge = ult
      ? `<span class="pill-badge pill-badge--danger">${renderSpriteHtml('icons_tech_status', 'ultimatum_hourglass', 14)} ${escapeHtml(t('faction.ultimatum_warning', { faction: t(f.labelKey), year: ult.deadlineYear }))}</span>`
      : '';
    const appeaseBtn = warn && Number(st.swissFund ?? 0) >= 8
      ? `<button type="button" class="dq-btn dq-btn--ghost faction-appease-btn" data-appease-faction="${escapeHtml(f.id)}">${escapeHtml(t('game.appease_swiss'))}</button>`
      : '';
    return (
      `<div class="faction-detail-row${warn ? ' is-warning' : ''}">`
      + `<div class="metric-row-head"><span>${escapeHtml(t(f.labelKey))}</span><span>${biDiNum(val)}</span></div>`
      + `<div class="dq-bar"><div class="dq-bar__fill" style="--bar-pct:${val}%;"></div></div>`
      + `${ultBadge}${appeaseBtn}`
      + '</div>'
    );
  }).join('');

  const alertHtml = hasAlert
    ? `<div class="faction-alert-banner">⚠️ ${escapeHtml(t('game.factions_alert', { count: Math.max(lowList.length, Object.keys(ultimatums).length) }))}</div>`
    : '';

  return (
    '<section class="panel-card factions-block">'
    + `<div class="panel-title"><span>⚖️ ${escapeHtml(t('game.factions_group'))}</span></div>`
    + alertHtml
    + `<div class="pill-row">${pairBadges}</div>`
    + `<details class="factions-collapse"${hasAlert ? ' open' : ''}>`
    + `<summary>${escapeHtml(t('game.factions_expand'))}</summary>`
    + `<div class="faction-details-list">${detailsRows}</div>`
    + '</details>'
    + '</section>'
  );
}

function renderPeersMiniBar(peers, world) {
  const lang = getLang();
  const rows = (peers || []).map((peer) => {
    const iso3 = peer.iso3 || peer.state?.iso3;
    const c = COUNTRIES_BY_ISO3[iso3];
    const name = countryName(c?.iso2 || iso3, lang);
    const rank = world?.powerRankMap?.[iso3] || peer.state?.powerRank || 193;
    const statusText = peer.dead
      ? t('game.peers_dead', { year: peer.deathYear || peer.state?.year, reason: t(`game.status_${peer.deathReason === 'annexed' ? 'fallen' : (peer.deathReason || 'dissolved')}`) })
      : t('game.peers_alive', { rank });
    return (
      `<div class="peer-mini-row${peer.dead ? ' is-dead' : ''}" data-peer="${escapeHtml(iso3)}">`
      + `<img class="flag-icon" src="assets/flags/${escapeHtml((c?.iso2 || 'un').toLowerCase())}.svg" alt="${escapeHtml(name)}" />`
      + `<span class="peer-mini-name">${escapeHtml(name)}</span>`
      + `<span class="peer-mini-status">${biDiNum(statusText)}</span>`
      + '</div>'
    );
  }).join('');

  return (
    '<section class="panel-card peers-mini-panel">'
    + `<div class="panel-title"><span>🧭 ${escapeHtml(t('game.peers_group'))}</span></div>`
    + `<div class="peers-mini-list">${rows}</div>`
    + '</section>'
  );
}

function renderCenturyGridHtml(st) {
  const curYear = Number(st.year ?? 2000);
  const markByYear = new Map();
  for (const m of st.yearMarks || []) {
    if (Number.isFinite(Number(m?.year))) markByYear.set(Number(m.year), m);
  }
  const cells = [];
  for (let i = 0; i < 100; i += 1) {
    const y = 2001 + i;
    const m = markByYear.get(y);
    let tone = 'future';
    if (y <= curYear) {
      if (!m) {
        tone = 'calm';
      } else if (
        (st.dead && y === curYear)
        || m.bankrupt
        || Number(m.stability ?? 50) < 30
        || Number(m.economy ?? 50) < 30
        || Number(m.happiness ?? 50) < 30
      ) {
        tone = 'crisis';
      } else if ((Number(m.economy ?? 50) >= 60 || Number(m.happiness ?? 50) >= 62) && Number(m.stability ?? 50) >= 45) {
        tone = 'boom';
      } else {
        tone = 'calm';
      }
    }
    const isCurrent = curYear >= 2001 && y === curYear ? ' is-current' : '';
    cells.push(`<span class="century-cell century-cell--${tone}${isCurrent}" data-year="${y}" title="${y}"></span>`);
  }
  const elapsed = Math.max(0, Math.min(100, curYear - 2000));
  return (
    '<section class="panel-card century-grid-panel">'
    + `<div class="panel-title"><span>🗓️ ${escapeHtml(t('game.century_grid'))}</span><span class="pill-badge">${biDiNum(t('game.century_progress', { years: elapsed }))}</span></div>`
    + `<div class="century-grid">${cells.join('')}</div>`
    + '</section>'
  );
}

function formatChronicleItem(item, country, lang) {
  const yearBadge = `<span class="chronicle-year">${biDiNum(t('game.year_entry', { year: item.year }))}</span>`;
  if (item.kind === 'inertia') {
    const originTitle = item.originTitle && item.originTitle.includes('.')
      ? t(item.originTitle)
      : (item.originTitle || t('inertia.unknown'));
    const boomerangText = t('inertia.boomerang_prefix', {
      year: item.originYear ?? item.year,
      origin: originTitle,
    });
    return (
      `<div class="chronicle-item chronicle-item--inertia" data-kind="inertia">`
      + `${yearBadge}<div class="chronicle-body"><span class="boomerang-tag">${escapeHtml(boomerangText)}</span></div>`
      + '</div>'
    );
  }
  if (item.kind === 'event' || item.kind === 'ambient') {
    const copy = tEvent(item.eventId, { country, year: item.year });
    const optCopy = item.optionKey ? copy.options?.[item.optionKey] : null;
    const outcomeField = item.outcomeKey || (item.usedFallback ? 'fallbackOutcome' : 'outcome');
    const detail = optCopy?.[outcomeField] || optCopy?.outcome || copy.text || '';
    const tag = item.kind === 'ambient' ? `<span class="pill-badge">${escapeHtml(t('game.ambient_tag'))}</span>` : '';
    return (
      `<div class="chronicle-item" data-kind="${escapeHtml(item.kind)}">`
      + `${yearBadge}<div class="chronicle-body"><div class="chronicle-title">${tag} <strong>${escapeHtml(copy.title)}</strong></div><p>${escapeHtml(detail)}</p></div>`
      + '</div>'
    );
  }
  if (item.kind === 'bankruptcy') {
    return `<div class="chronicle-item chronicle-item--warn">${yearBadge}<div class="chronicle-body">${escapeHtml(t('sim.bankruptcy_log', { count: item.bankruptCount ?? 1 }))}</div></div>`;
  }
  if (item.kind === 'ultimatum') {
    return `<div class="chronicle-item chronicle-item--warn">${yearBadge}<div class="chronicle-body">${escapeHtml(t('sim.ultimatum_log', { faction: t(`faction.${item.factionId}`) }))}</div></div>`;
  }
  if (item.kind === 'coup_reset') {
    return `<div class="chronicle-item chronicle-item--warn">${yearBadge}<div class="chronicle-body">${escapeHtml(t('sim.coup_reset_log', { faction: t(`faction.${item.factionId}`), regime: t(`policy.regimeTrack.${item.regime}`) }))}</div></div>`;
  }
  if (item.kind === 'scandal_leak') {
    return `<div class="chronicle-item chronicle-item--warn">${yearBadge}<div class="chronicle-body">${escapeHtml(t('sim.scandal_leak_log', { count: item.ledgerCount ?? 1 }))}</div></div>`;
  }
  if (item.kind === 'secret_project_complete') {
    return `<div class="chronicle-item chronicle-item--gold">${yearBadge}<div class="chronicle-body">${escapeHtml(t('sim.project_complete_log', { project: t(`policy.secretProject.${item.projectId}`) }))}</div></div>`;
  }
  if (item.kind === 'reflect') {
    return `<div class="chronicle-item chronicle-item--gold">${yearBadge}<div class="chronicle-body"><span class="pill-badge">${escapeHtml(t('game.reflect_tag'))}</span> “${escapeHtml(item.text)}”</div></div>`;
  }
  if (item.kind === 'policy') {
    return `<div class="chronicle-item">${yearBadge}<div class="chronicle-body"><span class="pill-badge">${escapeHtml(t('game.policy_tag'))}</span> ${escapeHtml(t(`policy.slot.${item.slot}`))} → <strong>${escapeHtml(t(`policy.${item.slot}.${item.value}`))}</strong></div></div>`;
  }
  if (item.kind === 'tech_upgrade') {
    return `<div class="chronicle-item">${yearBadge}<div class="chronicle-body"><span class="pill-badge">${escapeHtml(t('game.tech_tag'))}</span> ${escapeHtml(t(`tech.track.${item.trackId}`))} ${biDiNum(`Lv.${item.level}`)}</div></div>`;
  }
  return `<div class="chronicle-item">${yearBadge}<div class="chronicle-body">${escapeHtml(countryName(country, lang))}</div></div>`;
}

function resolveMediaBarStrings(pendingMedia, st) {
  const keys = pendingMedia?.keys || {
    state: 'media.ambient.state',
    market: 'media.ambient.market',
    tabloid: 'media.ambient.tabloid',
  };
  const country = countryName(st.iso2 || st.iso3, getLang());
  if (pendingMedia?.eventId) {
    const copy = tEvent(pendingMedia.eventId, { country, year: st.year });
    return {
      state: copy.media?.state || t(keys.state),
      market: copy.media?.market || t(keys.market),
      tabloid: copy.media?.tabloid || t(keys.tabloid),
    };
  }
  return {
    state: t(keys.state),
    market: t(keys.market),
    tabloid: t(keys.tabloid),
  };
}

function renderGameScreen(vm) {
  const st = vm.st;
  const world = vm.world || {};
  const lang = getLang();
  const dir = getDir(lang);
  const country = countryName(st.iso2 || st.iso3, lang);
  const year = Number(st.year ?? 2000);
  const nuclearWinter = Number(world.nuclearWinter ?? 0);
  const eraNum = year < 2026 ? 1 : (year < 2060 ? 2 : 3);
  const eraKey = nuclearWinter >= 20 ? 'era.nuclear' : `era.${eraNum}`;
  const eraSpriteKey = nuclearWinter >= 20 ? 'war_flame' : `era_${eraNum}`;
  const regimeKey = st.policies?.regimeTrack || 'parliament';
  const powerRank = Number(world.powerRankMap?.[st.iso3] ?? st.powerRank ?? 193);
  const prospRank = Number(world.prosperityRankMap?.[st.iso3] ?? st.prosperityRank ?? 193);
  const worldCtx = typeof world.getWorldCtx === 'function' ? world.getWorldCtx(st.iso3) : { year, globalNuclearWinter: nuclearWinter };
  const debtRatioPct = Math.round((Number(st.cumulativeDebt ?? 0) / ANNUAL_REVENUE_BASE) * 100);
  const reduced = vm.reducedMotion !== undefined ? Boolean(vm.reducedMotion) : isReducedMotion();
  const fxEnabled = vm.fxEnabled !== false;

  const experienceBanner = (vm.selfStack && vm.selfStack.length > 0)
    ? `<div class="experience-banner"><span>🧭 ${escapeHtml(t('game.experience_banner', { country, year }))}</span><button type="button" class="dq-btn dq-btn--gold" data-action="exit-experience">← ${escapeHtml(t('end.return_self'))}</button></div>`
    : '';

  const speedButtons = [1, 2, 4, 8].map((sp) => {
    const cls = Number(vm.speed) === sp && !vm.paused ? 'dq-btn dq-btn--primary' : 'dq-btn dq-btn--ghost';
    return `<button type="button" class="${cls}" data-speed="${sp}">${escapeHtml(t('ui.speed_x', { speed: sp }))}</button>`;
  }).join('');

  const reversedLogs = [...(st.historyLog || [])].reverse().slice(0, 120);
  const chronicleHtml = reversedLogs.length > 0
    ? reversedLogs.map((item) => formatChronicleItem(item, country, lang)).join('')
    : `<div class="chronicle-empty">${escapeHtml(t('game.chronicle_empty'))}</div>`;

  const media = resolveMediaBarStrings(vm.pendingMedia, st);

  return (
    `<div class="screen-game" dir="${escapeHtml(dir)}">`
    + experienceBanner
    + '<header class="topbar">'
    + '<div class="topbar-group">'
    + `<div class="flag-badge"><img class="flag-icon" src="assets/flags/${escapeHtml((st.iso2 || 'un').toLowerCase())}.svg" alt="${escapeHtml(country)}" /><span>${escapeHtml(country)}</span></div>`
    + `<span class="pill-badge">${biDiNum(t('ui.year_label', { year }))}</span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_tech_status', eraSpriteKey, 16)} ${escapeHtml(t(eraKey))}</span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_actions', regimeKey, 16)} ${escapeHtml(t(`policy.regimeTrack.${regimeKey}`))}</span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'crown', 16)} ${biDiNum(t('game.rank_badge', { power: powerRank, prosperity: prospRank }))}</span>`
    + '</div>'
    + '<div class="topbar-group">'
    + `<button type="button" class="dq-btn dq-btn--ghost" data-action="toggle-pause">${escapeHtml(t(vm.paused ? 'ui.play' : 'ui.pause'))}</button>`
    + speedButtons
    + `<button type="button" class="dq-btn dq-btn--ghost" data-action="step-choice">⏩ ${escapeHtml(t('ui.skip_next'))}</button>`
    + `<button type="button" class="dq-btn ${vm.autoMode ? 'dq-btn--gold' : 'dq-btn--ghost'}" data-action="toggle-auto">🤖 ${escapeHtml(t('ui.auto_rule'))}</button>`
    + buildLangSelectHtml(lang)
    + `<button id="btn-fx" type="button" class="dq-btn dq-btn--ghost" data-action="toggle-fx" aria-pressed="${fxEnabled ? 'true' : 'false'}">${escapeHtml(t(fxEnabled ? 'ui.theme_fx_on' : 'ui.theme_fx_off'))}</button>`
    + `<button type="button" class="dq-btn dq-btn--ghost" data-action="toggle-motion">${escapeHtml(t(reduced ? 'ui.reduced_motion_on' : 'ui.reduced_motion_off'))}</button>`
    + '</div>'
    + '</header>'
    + '<main class="app-shell game-layout">'
    + '<aside class="sidebar-stack">'
    + '<section class="panel-card resident-block">'
    + `<div class="panel-title"><span>💼 ${escapeHtml(t('metric.treasury'))} / PC / S$</span><span class="pill-badge">${biDiNum(t('game.secret_ledger_count', { count: (st.secretLedger || []).length }))}</span></div>`
    + '<div class="resource-trio">'
    + `<div class="resource-cell"><i>${escapeHtml(t('metric.treasury'))}</i><b>${renderSpriteHtml('icons_metrics', 'treasury', 18)} ${biDiNum(Math.round(st.treasury ?? 0))}</b></div>`
    + `<div class="resource-cell"><i>${escapeHtml(t('metric.pc'))}</i><b>${renderSpriteHtml('icons_metrics', 'pc', 18)} ${biDiNum(Math.round(st.pc ?? 0))}</b></div>`
    + `<div class="resource-cell"><i>${escapeHtml(t('metric.swissFund'))}</i><b>${renderSpriteHtml('icons_metrics', 'swissFund', 18)} ${biDiNum(Math.round(st.swissFund ?? 0))}</b></div>`
    + '</div>'
    + `<div class="pill-row"><span class="pill-badge">${renderSpriteHtml('icons_metrics', 'debt', 14)} ${escapeHtml(t('metric.debtRatio'))} ${biDiNum(`${debtRatioPct}%`)}</span>${Number(st.bankruptCount ?? 0) > 0 ? `<span class="pill-badge pill-badge--danger">${biDiNum(t('game.bankrupt_badge', { count: st.bankruptCount }))}</span>` : ''}</div>`
    + `<div class="swiss-action-row"><button type="button" class="dq-btn dq-btn--ghost" data-action="spend-swiss"${Number(st.swissFund ?? 0) >= 8 ? '' : ' disabled'}>🕶️ ${escapeHtml(t('game.swiss_action'))}</button><small class="muted-text">${escapeHtml(t('game.swiss_action_desc'))}</small></div>`
    + '</section>'
    + renderPolicySlotsBlock(st, world)
    + renderMetricsBlock(st)
    + renderFactionsBlock(st)
    + '<section class="panel-card">'
    + `<div class="panel-title"><span>🎭 ${escapeHtml(t('game.mood_group'))}</span></div>`
    + renderCabinetMoodStrip(st, worldCtx)
    + '</section>'
    + renderPeersMiniBar(vm.peers, world)
    + '</aside>'
    + '<section class="chronicle-stack">'
    + '<div class="panel-card scene-panel">'
    + renderSceneBannerSVG(st, worldCtx)
    + '<div class="pill-row macro-pills">'
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'economy', 14)} ${escapeHtml(t('metric.gdp'))}: ${biDiNum(`$${formatCompactNumber(st.gdp)}`)}</span>`
    + `<span class="pill-badge">${escapeHtml(t('metric.gdpPpp'))}: ${biDiNum(`$${formatCompactNumber(st.gdpPpp)}`)}</span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'pop', 14)} ${escapeHtml(t('metric.pop'))}: ${biDiNum(formatCompactNumber(st.pop))}</span>`
    + `<span class="pill-badge">${escapeHtml(t('metric.le'))}: ${biDiNum(Math.round(st.le ?? 70))}</span>`
    + '</div>'
    + '</div>'
    + renderCenturyGridHtml(st)
    + '<section class="panel-card chronicle-panel">'
    + `<div class="panel-title"><span>📜 ${escapeHtml(t('game.chronicle_group'))}</span><span class="pill-badge">${biDiNum(t('game.chronicle_count', { count: (st.historyLog || []).length }))}</span></div>`
    + `<div class="chronicle-list dq-scroll">${chronicleHtml}</div>`
    + '<div class="game-media-bar">'
    + `<div class="newspaper-media-card"><div class="newspaper-media-outlet">${escapeHtml(t('media.state'))}</div><div>${escapeHtml(media.state)}</div></div>`
    + `<div class="newspaper-media-card"><div class="newspaper-media-outlet">${escapeHtml(t('media.market'))}</div><div>${escapeHtml(media.market)}</div></div>`
    + `<div class="newspaper-media-card"><div class="newspaper-media-outlet">${escapeHtml(t('media.tabloid'))}</div><div>${escapeHtml(media.tabloid)}</div></div>`
    + '</div>'
    + '</section>'
    + '</section>'
    + '</main>'
    + '</div>'
  );
}

function renderEndScreen(vm) {
  const st = vm.st;
  const world = vm.world || {};
  const lang = getLang();
  const dir = getDir(lang);
  const country = countryName(st.iso2 || st.iso3, lang);
  const year = Number(st.year ?? 2100);
  const worldCtx = typeof world.getWorldCtx === 'function' ? world.getWorldCtx(st.iso3) : { year };
  const ending = vm.ending || evaluateEnding(st, worldCtx);
  const powerRank = Number(world.powerRankMap?.[st.iso3] ?? st.powerRank ?? 193);
  const prospRank = Number(world.prosperityRankMap?.[st.iso3] ?? st.prosperityRank ?? 193);
  const observer = REGISTRARS[(year + st.iso3.charCodeAt(0)) % REGISTRARS.length];

  const reasonText = st.dead
    ? t(`end.death_reason.${st.deathReason || 'dissolved'}`, { year })
    : t('end.survived_reason');

  const keywordsHtml = (ending.keywordKeys || [])
    .map((k) => `<span class="dq-seal end-kw-pill">${escapeHtml(t(k))}</span>`)
    .join('');

  const eraStampsHtml = (st.eraStamps || [])
    .map((s) => (
      `<div class="era-stamp-item">`
      + `<span class="era-stamp-year">${biDiNum(s.year)}</span>`
      + `<strong>${escapeHtml(t(`era.${s.era || 1}`))}</strong>`
      + `<small>${biDiNum(t('end.era_stamps_count', { gdp: `$${formatCompactNumber(s.gdp)}`, tech: Math.round(s.tech ?? 0) }))} · ${escapeHtml(t(`policy.regimeTrack.${s.regime || 'parliament'}`))}</small>`
      + '</div>'
    ))
    .join('');

  const quotes = Array.isArray(st.reflectionQuotes) ? st.reflectionQuotes : [];
  const quotesHtml = quotes.length > 0
    ? `<div class="end-section"><h3>${escapeHtml(t('end.quotes_title'))}</h3><div class="end-quotes-list">${quotes.map((q) => `<blockquote class="end-quote-card"><b>${biDiNum(q.year)}</b> “${escapeHtml(q.text)}”</blockquote>`).join('')}</div></div>`
    : '';

  const top10Html = (world.powerRanks || COUNTRIES_193.slice(0, 10).map((c) => c.iso3))
    .slice(0, 10)
    .map((iso3, idx) => {
      const c = COUNTRIES_BY_ISO3[iso3];
      const name = countryName(c?.iso2 || iso3, lang);
      const isMe = iso3 === st.iso3;
      return `<div class="end-top10-row${isMe ? ' is-player' : ''}"><span>${biDiNum(`#${idx + 1}`)}</span><img class="flag-icon" src="assets/flags/${escapeHtml((c?.iso2 || 'un').toLowerCase())}.svg" alt="${escapeHtml(name)}" /><span>${escapeHtml(name)}</span></div>`;
    })
    .join('');

  const peersHtml = (vm.peers || []).map((peer) => {
    const iso3 = peer.iso3 || peer.state?.iso3;
    const c = COUNTRIES_BY_ISO3[iso3];
    const name = countryName(c?.iso2 || iso3, lang);
    const snapYears = peer.snapshots instanceof Map
      ? [...peer.snapshots.keys()].filter((y) => Number.isFinite(y) && y >= 2026 && y < 2100).sort((a, b) => a - b)
      : [];
    const canTakeover = snapYears.length > 0;
    const preDeathYear = peer.dead && Number.isFinite(peer.deathYear) ? peer.deathYear - 1 : null;
    const targetSnapYear = preDeathYear && preDeathYear >= 2026 && preDeathYear < 2100 && snapYears.includes(preDeathYear)
      ? preDeathYear
      : (snapYears.length > 0 ? Math.max(...snapYears) : null);

    const statusLabel = peer.dead
      ? t('game.peers_dead', { year: peer.deathYear, reason: t(`game.status_${peer.deathReason === 'annexed' ? 'fallen' : (peer.deathReason || 'dissolved')}`) })
      : t('game.peers_alive', { rank: world.powerRankMap?.[iso3] || peer.state?.powerRank || 193 });

    const yearSelectHtml = canTakeover
      ? `<select class="dq-select peer-year-select" data-peer-year="${escapeHtml(iso3)}" aria-label="${escapeHtml(t('end.takeover'))}">${snapYears.map((y) => `<option value="${y}"${y === targetSnapYear ? ' selected' : ''}>${escapeHtml(t('end.takeover_snapshot_label', { year: y }))}</option>`).join('')}</select>`
      : '';

    const actionBtn = canTakeover
      ? `<div class="peer-takeover-controls">${yearSelectHtml}<button type="button" class="dq-btn dq-btn--gold" data-experience-peer="${escapeHtml(iso3)}">${escapeHtml(t('end.takeover_year', { year: targetSnapYear }))}</button></div>`
      : `<button type="button" class="dq-btn dq-btn--ghost" data-preview-peer="${escapeHtml(iso3)}" title="${escapeHtml(t('end.archive_only'))}">${escapeHtml(t('end.view_archive'))}</button>`;

    return (
      `<div class="end-peer-row" data-peer="${escapeHtml(iso3)}">`
      + `<div class="end-peer-id"><img class="flag-icon" src="assets/flags/${escapeHtml((c?.iso2 || 'un').toLowerCase())}.svg" alt="${escapeHtml(name)}" /><strong>${escapeHtml(name)}</strong><span>${biDiNum(statusLabel)}</span></div>`
      + actionBtn
      + '</div>'
    );
  }).join('');

  return (
    `<div class="screen-end app-shell" dir="${escapeHtml(dir)}">`
    + '<article class="end-card dq-parchment">'
    + '<svg class="end-emboss" viewBox="0 0 150 150" aria-hidden="true">'
    + '<defs><filter id="end-emb"><feDropShadow dx="1.8" dy="1.8" stdDeviation="1.3" flood-color="#fff" flood-opacity="0.9"/><feDropShadow dx="-1.5" dy="-1.5" stdDeviation="1.2" flood-color="#8b958e" flood-opacity="0.9"/></filter></defs>'
    + '<g filter="url(#end-emb)" fill="none" stroke="#bfc7c0" stroke-width="1.6">'
    + '<circle cx="75" cy="75" r="62"/><circle cx="75" cy="75" r="51" stroke-width="1"/>'
    + '<path d="M75 38 L82 60 L105 60 L86.5 73.5 L94 96 L75 81.5 L56 96 L63.5 73.5 L45 60 L68 60 Z"/>'
    + '</g></svg>'
    + '<div class="end-head">'
    + `<span class="dq-ribbon">${escapeHtml(st.dead ? t('end.death_banner') : t('end.victory_banner'))}</span>`
    + `<span>${biDiNum(t('end.span_label', { year, power: powerRank, prosperity: prospRank }))}</span>`
    + '</div>'
    + '<div class="end-hero">'
    + `<img class="dossier-flag" src="assets/flags/${escapeHtml((st.iso2 || 'un').toLowerCase())}.svg" alt="${escapeHtml(country)}" />`
    + `<div class="end-country-name">${escapeHtml(country)} · ${escapeHtml(reasonText)}</div>`
    + `<h1 class="end-ending-title">${escapeHtml(t(ending.titleKey))}</h1>`
    + `<p class="end-ending-summary">${escapeHtml(t(ending.summaryKey))}</p>`
    + `<div class="pill-row end-kw-row">${keywordsHtml}</div>`
    + '</div>'
    + '<div class="end-grid-two">'
    + `<div class="end-section">${renderNationWheelSVG(st)}</div>`
    + '<div class="end-section">'
    + `<h3>${escapeHtml(t('end.era_stamps_title', { count: (st.eraStamps || []).length }))}</h3>`
    + `<div class="era-stamps-timeline">${eraStampsHtml}</div>`
    + quotesHtml
    + '</div>'
    + '</div>'
    + `<div class="end-section"><h3>${escapeHtml(t('end.top10_title'))}</h3><div class="end-top10-grid">${top10Html}</div></div>`
    + `<div class="end-section"><h3>${escapeHtml(t('end.peers_title'))}</h3><div class="end-peers-list">${peersHtml}</div></div>`
    + `<div class="dossier-handwrite"><span>${biDiNum(`2000–${year}`)}</span><span>${escapeHtml(t('end.observer_label', { name: observer }))}</span></div>`
    + '<div class="end-foot">'
    + ((vm.selfStack && vm.selfStack.length > 0) ? `<button type="button" class="dq-btn dq-btn--gold" data-action="exit-experience">← ${escapeHtml(t('end.return_self'))}</button>` : '')
    + `<button type="button" class="dq-btn dq-btn--primary" data-action="export-poster">🖼️ ${escapeHtml(t('end.export_poster'))}</button>`
    + `<button type="button" class="dq-btn dq-btn--ghost" data-action="go-home">${escapeHtml(t('end.play_again'))}</button>`
    + '</div>'
    + '</article>'
    + '</div>'
  );
}

/**
 * Pure screen HTML renderer (DOM-free testable).
 * @param {'home'|'dossier'|'game'|'end'} screen
 * @param {object} vm
 * @returns {string}
 */
export function renderScreenHtml(screen, vm = {}) {
  if (screen === 'dossier') return renderDossierScreen(vm);
  if (screen === 'game' && vm.st) return renderGameScreen(vm);
  if (screen === 'end' && vm.st) return renderEndScreen(vm);
  return renderHomeScreen(vm);
}

export function closeSimpleModal() {
  if (!activeSimpleModal) return;
  const { backdrop } = activeSimpleModal;
  activeSimpleModal = null;
  if (backdrop && typeof backdrop.remove === 'function') {
    backdrop.remove();
  }
}

/**
 * Show 2025 / 2050 / 2075 quarter-century reflection quote modal.
 * @param {number} year
 * @param {object} st
 * @param {(text: string) => void} onDone
 * @param {{ document?: object, container?: object }} [opts]
 */
export function showReflectModal(year, st, onDone, opts = {}) {
  const doc = opts.document || (typeof document !== 'undefined' ? document : null);
  const mountTarget = opts.container || doc?.body || null;
  const qKey = year === 2025 ? 'reflect.q_2025' : (year === 2050 ? 'reflect.q_2050' : 'reflect.q_2075');
  const country = countryName(st?.iso2 || st?.iso3 || 'UN', getLang());
  const html = (
    `<div class="newspaper-backdrop is-open reflect-modal" role="dialog" aria-modal="true" dir="${escapeHtml(getDir())}">`
    + '<article class="reflect-card dq-parchment">'
    + `<div class="panel-title"><span>⏳ ${escapeHtml(t('reflect.title', { year }))}</span><span class="pill-badge">${escapeHtml(country)}</span></div>`
    + `<p class="reflect-q">${escapeHtml(t(qKey))}</p>`
    + `<p class="reflect-prompt">${escapeHtml(t('reflect.prompt'))}</p>`
    + `<textarea id="reflect-input" class="dq-textarea" rows="3" maxlength="140" placeholder="${escapeHtml(t('reflect.placeholder'))}"></textarea>`
    + `<p class="reflect-note">${escapeHtml(t('reflect.saved_note'))}</p>`
    + '<div class="reflect-actions">'
    + `<button type="button" class="dq-btn dq-btn--ghost" data-reflect-skip>${escapeHtml(t('reflect.skip'))}</button>`
    + `<button type="button" class="dq-btn dq-btn--primary" data-reflect-submit>${escapeHtml(t('reflect.submit'))}</button>`
    + '</div>'
    + '</article>'
    + '</div>'
  );

  if (!doc || typeof doc.createElement !== 'function' || !mountTarget) {
    return { mounted: false, html };
  }

  closeSimpleModal();
  const wrapper = doc.createElement('div');
  wrapper.innerHTML = html;
  const backdrop = wrapper.firstElementChild || wrapper.children?.[0];
  activeSimpleModal = { backdrop };
  mountTarget.appendChild(backdrop);

  const input = backdrop.querySelector('#reflect-input');
  const finish = (txt) => {
    closeSimpleModal();
    if (typeof onDone === 'function') onDone(txt);
  };
  const submitBtn = backdrop.querySelector('[data-reflect-submit]');
  const skipBtn = backdrop.querySelector('[data-reflect-skip]');
  if (submitBtn) submitBtn.onclick = () => finish(input?.value || '');
  if (skipBtn) skipBtn.onclick = () => finish('');
  if (input && typeof input.focus === 'function') input.focus();

  return { mounted: true, html, element: backdrop };
}

/**
 * Show read-only archive modal for pre-2026 peers where takeover is disallowed.
 * @param {object} peerOrIso3
 * @param {{ document?: object, container?: object }} [opts]
 */
export function showPeerArchiveModal(peerOrIso3, opts = {}) {
  const iso3 = typeof peerOrIso3 === 'string' ? peerOrIso3 : (peerOrIso3?.iso3 || peerOrIso3?.state?.iso3);
  const c = COUNTRIES_BY_ISO3[iso3] || COUNTRIES_193[0];
  const lang = getLang();
  const country = countryName(c.iso2, lang);
  const dCopy = buildDossierCopy(c, lang);
  const quirks = dCopy.quirks.map((q) => `<span class="pill-badge">${escapeHtml(q)}</span>`).join('');
  const customs = dCopy.customs.map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  const html = (
    `<div class="newspaper-backdrop is-open peer-archive-modal" role="dialog" aria-modal="true" dir="${escapeHtml(getDir())}">`
    + '<article class="reflect-card dq-parchment">'
    + `<div class="panel-title"><span>📁 ${escapeHtml(t('end.archive_modal_title', { country }))}</span><button type="button" class="dq-btn dq-btn--ghost" data-archive-close>${escapeHtml(t('ui.close'))}</button></div>`
    + `<p class="pill-badge pill-badge--warn">${escapeHtml(t('end.archive_only'))}</p>`
    + (quirks ? `<div class="pill-row">${quirks}</div>` : '')
    + (dCopy.archetype ? `<p class="dossier-archetype">${escapeHtml(dCopy.archetype)}</p>` : '')
    + (customs ? `<ul class="dossier-list">${customs}</ul>` : '')
    + '</article>'
    + '</div>'
  );
  const doc = opts.document || (typeof document !== 'undefined' ? document : null);
  const mountTarget = opts.container || doc?.body || null;
  if (!doc || typeof doc.createElement !== 'function' || !mountTarget) {
    return { mounted: false, html };
  }
  closeSimpleModal();
  const wrapper = doc.createElement('div');
  wrapper.innerHTML = html;
  const backdrop = wrapper.firstElementChild || wrapper.children?.[0];
  activeSimpleModal = { backdrop };
  mountTarget.appendChild(backdrop);
  const closeBtn = backdrop.querySelector('[data-archive-close]');
  if (closeBtn) closeBtn.onclick = closeSimpleModal;
  return { mounted: true, html, element: backdrop };
}

/**
 * Trigger full-screen end transition veil (ink-veil / nuke-flash / victory-confetti).
 * @param {HTMLElement|null} fxRoot
 * @param {'ink-veil'|'nuke-flash'|'victory-confetti'} kind
 * @param {boolean} reducedMotion
 */
export function triggerEndTransitionFx(fxRoot, kind, reducedMotion = false) {
  if (!fxRoot || typeof document === 'undefined' || reducedMotion) return;
  for (const oldVeil of fxRoot.querySelectorAll?.('.end-fx-veil') || []) {
    oldVeil.remove();
  }
  const veil = document.createElement('div');
  veil.className = `end-fx-veil end-fx-${kind}`;
  if (kind === 'victory-confetti') {
    const pieces = new Array(24).fill(0).map((_, i) => `<i class="confetti-bit" style="--c-idx:${i};"></i>`).join('');
    veil.innerHTML = pieces;
  }
  fxRoot.appendChild(veil);
  setTimeout(() => {
    if (veil.parentNode) veil.remove();
  }, 1900);
}

/**
 * Mount rendered screen into #app and bind interactive handlers cleanly.
 */
export function renderApp(appEl, modalRoot, fxRoot, vm, actions = {}) {
  if (!appEl) return;
  const prevScroll = appEl.querySelector?.('.chronicle-list')?.scrollTop || 0;
  const prevOpen = {
    tech: appEl.querySelector?.('.tech-tracks-collapse')?.open,
    factions: appEl.querySelector?.('.factions-collapse')?.open,
    mood: appEl.querySelector?.('.mood-public-collapse')?.open,
  };
  appEl.innerHTML = renderScreenHtml(vm.screen, vm);

  const chronicleList = appEl.querySelector?.('.chronicle-list');
  if (chronicleList && prevScroll > 0) {
    chronicleList.scrollTop = prevScroll;
  }
  const techDetails = appEl.querySelector?.('.tech-tracks-collapse');
  if (techDetails && typeof prevOpen.tech === 'boolean') techDetails.open = prevOpen.tech;
  const facDetails = appEl.querySelector?.('.factions-collapse');
  if (facDetails && typeof prevOpen.factions === 'boolean' && !appEl.querySelector?.('.faction-alert-banner')) {
    facDetails.open = prevOpen.factions;
  }
  const moodDetails = appEl.querySelector?.('.mood-public-collapse');
  if (moodDetails && typeof prevOpen.mood === 'boolean') moodDetails.open = prevOpen.mood;

  // Bind common controls
  const langSelect = appEl.querySelector('[data-action="lang-select"]');
  if (langSelect) {
    langSelect.onchange = (e) => actions.onLangChange?.(e.target.value);
  }
  const fxBtn = appEl.querySelector('[data-action="toggle-fx"]');
  if (fxBtn) fxBtn.onclick = () => actions.onToggleFx?.();
  const motionBtn = appEl.querySelector('[data-action="toggle-motion"]');
  if (motionBtn) motionBtn.onclick = () => actions.onToggleReducedMotion?.();

  if (vm.screen === 'home') {
    const searchInput = appEl.querySelector('#home-search-input');
    if (searchInput) {
      searchInput.oninput = (e) => {
        const val = e.target.value;
        actions.onSearchChange?.(val);
        const gridEl = appEl.querySelector('#home-country-grid');
        const countEl = appEl.querySelector('#home-country-count');
        const currentFilter = actions.getRegionFilter?.() || vm.regionFilter || 'all';
        if (gridEl) {
          gridEl.innerHTML = renderHomeCountriesHtml(currentFilter, val, vm.world);
          bindHomeCards();
        }
        if (countEl) {
          const shown = filterCountries(currentFilter, val).length;
          countEl.innerHTML = biDiNum(t('home.country_count', { shown, total: COUNTRIES_193.length }));
        }
      };
    }

    const bindHomeCards = () => {
      for (const btn of appEl.querySelectorAll('[data-select-iso]')) {
        btn.onclick = () => actions.onSelectCountry?.(btn.dataset.selectIso);
      }
    };
    bindHomeCards();

    for (const rBtn of appEl.querySelectorAll('[data-region]')) {
      rBtn.onclick = () => actions.onRegionChange?.(rBtn.dataset.region);
    }
    const randBtn = appEl.querySelector('[data-action="random-country"]');
    if (randBtn) randBtn.onclick = () => actions.onRandomCountry?.();
    const classBox = appEl.querySelector('[data-action="toggle-classroom"]');
    if (classBox) classBox.onchange = (e) => actions.onToggleClassroom?.(Boolean(e.target.checked));
    return;
  }

  if (vm.screen === 'dossier') {
    const backBtn = appEl.querySelector('[data-action="go-home"]');
    if (backBtn) backBtn.onclick = () => actions.onGoHome?.();
    const sealBtn = appEl.querySelector('[data-action="accept-seal"]');
    if (sealBtn) sealBtn.onclick = () => actions.onAcceptSeal?.();
    return;
  }

  if (vm.screen === 'game') {
    const pauseBtn = appEl.querySelector('[data-action="toggle-pause"]');
    if (pauseBtn) pauseBtn.onclick = () => actions.onTogglePause?.();
    for (const spdBtn of appEl.querySelectorAll('[data-speed]')) {
      spdBtn.onclick = () => actions.onSetSpeed?.(Number(spdBtn.dataset.speed));
    }
    const stepBtn = appEl.querySelector('[data-action="step-choice"]');
    if (stepBtn) stepBtn.onclick = () => actions.onStepToChoice?.();
    const autoBtn = appEl.querySelector('[data-action="toggle-auto"]');
    if (autoBtn) autoBtn.onclick = () => actions.onToggleAuto?.();
    const mapBtn = appEl.querySelector('[data-action="open-world-map"]');
    if (mapBtn) mapBtn.onclick = () => actions.onOpenWorldMap?.();
    const exitExpBtn = appEl.querySelector('[data-action="exit-experience"]');
    if (exitExpBtn) exitExpBtn.onclick = () => actions.onExitExperience?.();
    const swissBtn = appEl.querySelector('[data-action="spend-swiss"]');
    if (swissBtn) swissBtn.onclick = () => actions.onSpendSwiss?.();

    for (const sel of appEl.querySelectorAll('[data-policy-slot]')) {
      sel.onchange = (e) => {
        const res = actions.onSwitchPolicy?.(sel.dataset.policySlot, e.target.value);
        if (res && res.ok === false && vm.st?.policies?.[sel.dataset.policySlot]) {
          sel.value = vm.st.policies[sel.dataset.policySlot];
        }
      };
    }
    for (const techBtn of appEl.querySelectorAll('[data-upgrade-tech]')) {
      techBtn.onclick = () => actions.onUpgradeTech?.(
        techBtn.dataset.upgradeTech,
        typeof techBtn.getBoundingClientRect === 'function' ? techBtn.getBoundingClientRect() : null,
      );
    }
    for (const appBtn of appEl.querySelectorAll('[data-appease-faction]')) {
      appBtn.onclick = () => actions.onAppeaseFaction?.(appBtn.dataset.appeaseFaction);
    }
    return;
  }

  if (vm.screen === 'end') {
    const homeBtn = appEl.querySelector('[data-action="go-home"]');
    if (homeBtn) homeBtn.onclick = () => actions.onGoHome?.();
    const exitExpBtn = appEl.querySelector('[data-action="exit-experience"]');
    if (exitExpBtn) exitExpBtn.onclick = () => actions.onExitExperience?.();
    const posterBtn = appEl.querySelector('[data-action="export-poster"]');
    if (posterBtn) {
      posterBtn.onclick = async () => {
        posterBtn.disabled = true;
        posterBtn.textContent = t('end.poster_generating');
        try {
          await actions.onExportPoster?.();
          posterBtn.textContent = t('end.poster_saved');
        } catch {
          posterBtn.textContent = t('end.poster_failed');
        }
        setTimeout(() => {
          posterBtn.disabled = false;
          posterBtn.textContent = `🖼️ ${t('end.export_poster')}`;
        }, 2500);
      };
    }
    for (const sel of appEl.querySelectorAll('[data-peer-year]')) {
      sel.onchange = () => {
        const iso = sel.dataset.peerYear;
        const btn = appEl.querySelector(`[data-experience-peer="${iso}"]`);
        if (btn) btn.textContent = t('end.takeover_year', { year: Number(sel.value) });
      };
    }
    for (const btn of appEl.querySelectorAll('[data-experience-peer]')) {
      btn.onclick = () => {
        const iso = btn.dataset.experiencePeer;
        const sel = appEl.querySelector(`[data-peer-year="${iso}"]`);
        const reqYear = sel ? Number(sel.value) : undefined;
        actions.onExperiencePeer?.(iso, Number.isFinite(reqYear) ? reqYear : undefined);
      };
    }
    for (const btn of appEl.querySelectorAll('[data-preview-peer]')) {
      btn.onclick = () => actions.onPreviewPeerArchive?.(btn.dataset.previewPeer);
    }
  }
}
