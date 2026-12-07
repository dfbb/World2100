/**
 * Five-screen DOM & HTML renderer (home, dossier, game, end) plus reflection & archive modals.
 * Strictly decoupled from prose: every visible label routes through i18n/index.js.
 */

import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { makeRng } from '../rng.js';
import { createWorldState } from '../engine/world_sim.js';
import { POLICY_SLOTS, FACTION_PAIRS } from '../data/factions.js';
import { SINGULARITY_WONDERS } from '../data/techs.js';
import { PILLARS, CARDS_BY_ID, VICTORY_AXES } from '../data/cards_112.js';
import { SIM_BALANCE } from '../data/sim_design.js';
import { evaluatePolicySynergies } from '../data/causal_graph.js';
import { evaluateEnding } from '../data/endings.js';
import { EVENTS_BY_ID } from '../data/events/index.js';
import {
  METRIC_KEYS,
  ANNUAL_REVENUE_BASE,
  getPendingInertiaHints,
} from '../engine/sim.js';
import { deriveCardMods, getDraftablePillars } from '../engine/card_draft.js';
import { getWorldGeo, computeFreeVassalSlots } from '../engine/geopolitics.js';
import { evaluateVictory } from '../engine/victory.js';
import {
  buildCenturyReview,
  buildDetailedRankings,
  SORT_DIMENSIONS,
} from '../engine/chronicle_review.js';
import {
  SUPPORTED_LANGS,
  t,
  tEvent,
  tCard,
  tBloc,
  tSinkWonder,
  countryName,
  getLang,
  getDir,
  biDiNum,
} from '../i18n/index.js';
import { isReducedMotion } from './era_themes.js';
import {
  renderSpriteHtml,
  renderMoodBadge,
  getEventArtUrl,
  getEventArtFallbackDataUri,
  resolveOfficialVariant,
  getOfficialPortraitUrl,
} from './atlas.js';
import { computeOfficialMoods, computePublicMoodGrid } from '../engine/mood.js';
import { renderCabinetMoodStrip } from './mood_view.js';
import { renderSceneBannerSVG } from './scene_banner.js';
import { renderNationWheelSVG } from './nation_wheel.js';
import {
  computePolicyPcCost,
  buildWorldVaultRampHint,
  buildWorldVaultDecayHint,
  buildPolicyBriefModel,
  buildSwissBriefModel,
  formatSignedNumber,
} from './policy_brief.js';
import {
  syncCardDraftOverlay,
  teardownCardDraftOverlay,
} from './card_draft_modal.js';
import {
  hasHighValueStrategicAction,
  syncStrategicDrawerOverlay,
  teardownStrategicDrawerOverlay,
  selectStrategicTargetIso3,
} from './strategic_drawer.js';
import { isSfxEnabled } from './sfx_bridge.js';
import {
  ADVISOR_ROLES,
  buildAllCabinetAdvice,
  syncAdvisorShakeState,
  acknowledgeAdvisorShake,
} from './cabinet_advisor.js';
import {
  buildWorldMapModel,
  buildWorldMapPanelHtml,
  syncWorldMapPanel,
} from './world_map.js';
import { buildSettlementSummaryHtml } from './poster.js';
import {
  computeYearProgressPct,
  resetHudFx,
  syncGameHudFx,
  showOfficialBubble,
  schedulePreviewBubble,
  scheduleHidePreviewBubble,
  hideOfficialBubble,
  emitAnchorWarnFloat,
  animateEndEntrance,
  createTouchArmState,
  resolveDeltaPolarity,
  resolveBlockReasonText,
  shortMetricLabel,
} from './hud_fx.js';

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

const REGISTRAR_COUNT = 5;

const KNOWN_EVENT_CATEGORIES = new Set([
  'economy',
  'politics',
  'war',
  'disaster',
  'tech',
  'diplomacy',
  'weird',
]);

const POLICY_MENU_KEYS = Object.freeze([
  'budgetFocus',
  'diploStance',
  'regimeTrack',
]);

const MAX_DECK_CARDS = PILLARS.length * SIM_BALANCE.draft.DRAFT_MAX_PICKS_PER_PILLAR;
const MAX_WONDER_QUOTA = SIM_BALANCE.upkeep.WONDER_MAX_QUOTA;
const SIX_VICTORY_AXES = Object.freeze([...VICTORY_AXES, 'bloc']);

const GAME_UI_STATES = new WeakMap();

let activeSimpleModal = null;
let endRankRunKey = null;
let endRankState = createDefaultEndRankState();

function createDefaultEndRankState() {
  return {
    sortBy: 'power',
    continent: 'all',
    status: 'all',
    query: '',
    viewMode: 'top20',
  };
}

function getEndRunKey(st) {
  if (!st) return null;
  return `${st.iso3 || 'UN'}:${st.year ?? 2100}:${st.dead ? 1 : 0}:${st.choiceCount ?? 0}`;
}

function resolveEndRankState(st, override = null) {
  const key = getEndRunKey(st);
  if (key && key !== endRankRunKey) {
    endRankRunKey = key;
    endRankState = createDefaultEndRankState();
  }
  if (override && typeof override === 'object') {
    return {
      ...createDefaultEndRankState(),
      ...override,
    };
  }
  return endRankState;
}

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
  if (world?.nations) {
    const sample = world.nations.USA || Object.values(world.nations)[0];
    if (sample && Number(sample.initPowerRank) > 0 && Number(sample.initProsperityRank) > 0) {
      const powerRankMap = {};
      const prosperityRankMap = {};
      for (const [iso3, n] of Object.entries(world.nations)) {
        if (!n) continue;
        powerRankMap[iso3] = Number(n.initPowerRank) || 193;
        prosperityRankMap[iso3] = Number(n.initProsperityRank) || 193;
      }
      return { powerRankMap, prosperityRankMap };
    }
  }
  if (cachedInitRankPreview2000) return cachedInitRankPreview2000;
  const baseline = createWorldState('USA', makeRng(1));
  const powerRankMap = {};
  const prosperityRankMap = {};
  for (const [iso3, n] of Object.entries(baseline.nations || {})) {
    powerRankMap[iso3] = Number(n.initPowerRank) || Number(baseline.powerRankMap?.[iso3]) || 193;
    prosperityRankMap[iso3] = Number(n.initProsperityRank) || Number(baseline.prosperityRankMap?.[iso3]) || 193;
  }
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
  const sfxEnabled = vm.sfxEnabled !== undefined ? Boolean(vm.sfxEnabled) : isSfxEnabled();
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
    + `<button id="btn-sfx" type="button" class="dq-btn dq-btn--ghost" data-action="toggle-sfx" aria-pressed="${sfxEnabled ? 'true' : 'false'}">${escapeHtml(t(sfxEnabled ? 'ui.theme_sfx_on' : 'ui.theme_sfx_off'))}</button>`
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
  const registrar = t(`dossier.registrar.${(c.iso3.charCodeAt(0) + c.iso3.charCodeAt(2)) % REGISTRAR_COUNT}`);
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
    + `<div class="dossier-stat"><i>${escapeHtml(t('dossier.nukes'))}</i><b>${escapeHtml(c.init2000.hasNukes ? t('dossier.nukes_yes', { status: t(`dossier.nuke_status.${c.init2000.nukeStatus || 'none'}`) }) : t('dossier.nukes_no'))}</b></div>`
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
  void slotId;
  if (optionVal === 'balanced') return 'parliament';
  if (optionVal === 'expansion') return 'military';
  return optionVal || 'parliament';
}

function renderTokenizedText(i18nKey, params, tokenMap) {
  let out = escapeHtml(t(i18nKey, params));
  for (const [token, html] of Object.entries(tokenMap)) {
    out = out.replace(token, html);
  }
  return out;
}

function resolveYearProgressState(yearClock) {
  if (!yearClock) {
    return { cls: 'is-paused', statusKey: 'hud.year_state_paused' };
  }
  if (yearClock.ended) {
    return { cls: 'is-ended', statusKey: 'hud.year_state_ended' };
  }
  if (yearClock.waiting) {
    return { cls: 'is-waiting', statusKey: 'hud.year_state_waiting' };
  }
  if (yearClock.stepping) {
    return { cls: 'is-stepping', statusKey: 'hud.year_state_stepping' };
  }
  if (yearClock.autoPaused) {
    return { cls: 'is-paused is-auto-paused', statusKey: 'game.year_auto_paused' };
  }
  if (yearClock.running) {
    return { cls: 'is-running', statusKey: 'hud.year_state_running' };
  }
  return { cls: 'is-paused', statusKey: 'hud.year_state_paused' };
}

function renderYearProgressHtml(vm, st) {
  const year = Number(st?.year ?? 2000);
  const yc = vm?.yearClock || {
    year,
    running: !vm?.paused && !st?.dead && year < 2100,
    paused: Boolean(vm?.paused),
    autoPaused: Boolean(vm?.autoPaused),
    waiting: Boolean(vm?.awaitChoice),
    stepping: false,
    ended: Boolean(st?.dead || year >= 2100),
    speed: Number(vm?.speed ?? 1),
    baseProgress: 0,
    startedAt: null,
    durationMs: 2500,
  };
  const pct = computeYearProgressPct(yc);
  const pctInt = Math.round(pct);
  const { cls, statusKey } = resolveYearProgressState(yc);
  const statusText = t(statusKey, { speed: Number(yc.speed) || 1, pct: pctInt });
  const ariaLabel = t('hud.year_progress_aria', { year, pct: pctInt });

  return (
    `<div class="year-progress ${cls}" data-hud="year-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pctInt}" aria-label="${escapeHtml(ariaLabel)}">`
    + '<div class="year-progress__meta">'
    + `<bdi dir="ltr" class="year-progress__year" data-num-key="barYear" data-num-fmt="year_label">${escapeHtml(t('ui.year_label', { year }))}</bdi>`
    + `<span class="year-progress__status" data-hud="year-progress-status">${escapeHtml(statusText)}</span>`
    + '</div>'
    + '<div class="year-progress__track">'
    + `<div class="year-progress__fill" data-hud="year-progress-fill" data-pct="${pct.toFixed(1)}" style="--bar-pct:${pct.toFixed(2)}%;"></div>`
    + '</div>'
    + '</div>'
  );
}

function renderInlineSynergyBadgeHtml(badge) {
  if (!badge || !badge.labelKey) return '';
  const tone = badge.tone === 'pos' || badge.tone === 'neg' ? badge.tone : 'mixed';
  const deltasHtml = (Array.isArray(badge.netDeltas) ? badge.netDeltas : [])
    .slice(0, 2)
    .map((d) => {
      const polarity = resolveDeltaPolarity(d.metric, d.value, {});
      const label = shortMetricLabel(`metric.${d.metric}`);
      const signed = formatSignedNumber(d.value);
      return `<span class="inline-syn-delta is-${escapeHtml(polarity)}">${escapeHtml(label)} <bdi dir="ltr">${escapeHtml(signed)}</bdi></span>`;
    })
    .join('');
  return (
    `<span class="inline-syn-badge is-${escapeHtml(tone)}" data-synergy-badge="${escapeHtml(badge.kind || '')}" data-synergy-tone="${escapeHtml(tone)}">`
    + `<span class="inline-syn-badge__label">${escapeHtml(t(badge.labelKey))}</span>`
    + (deltasHtml ? `<span class="inline-syn-badge__deltas">${deltasHtml}</span>` : '')
    + '</span>'
  );
}

function countCollectionEntries(collection) {
  if (!collection) return 0;
  if (collection instanceof Set) return collection.size;
  if (Array.isArray(collection)) return collection.length;
  if (typeof collection === 'object') return Object.keys(collection).filter((k) => collection[k]).length;
  return 0;
}

function renderWorldVaultRampBadgeHtml(ramp) {
  if (!ramp || !ramp.labelKey) return '';
  return `<span class="inline-tech-badge is-ramp" data-world-vault-ramp="${escapeHtml(`${ramp.cur}/${ramp.need}`)}">${escapeHtml(t(ramp.labelKey, ramp.labelParams || { cur: ramp.cur, need: ramp.need }))}</span>`;
}

function renderWorldVaultDecayBadgeHtml(decay) {
  if (!decay || !decay.labelKey) return '';
  return `<span class="inline-tech-badge is-locked" data-world-vault-decay="${escapeHtml(String(decay.years))}">${escapeHtml(t(decay.labelKey, decay.labelParams || {}))}</span>`;
}

function renderPolicyChipMetaHtml(model, isActive) {
  if (!model) return '';
  if (isActive) {
    const activeParts = [];
    if (model.worldVaultRamp) activeParts.push(renderWorldVaultRampBadgeHtml(model.worldVaultRamp));
    if (model.worldVaultDecay) activeParts.push(renderWorldVaultDecayBadgeHtml(model.worldVaultDecay));
    return activeParts.join('');
  }
  const parts = [];
  const minYear = Number(model.minYear ?? 0);
  if (model.status === 'era_locked' && Number.isFinite(minYear) && minYear > 0) {
    parts.push(
      `<span class="inline-tech-badge is-locked" data-policy-lock-year="${escapeHtml(minYear)}" data-min-year="${escapeHtml(minYear)}">${escapeHtml(t('tech.badge.locked_year', { year: minYear }))}</span>`,
    );
  }
  if (model.synergyBadge) {
    parts.push(renderInlineSynergyBadgeHtml(model.synergyBadge));
  }
  if (model.worldVaultRamp) {
    parts.push(renderWorldVaultRampBadgeHtml(model.worldVaultRamp));
  }
  if (model.worldVaultDecay) {
    parts.push(renderWorldVaultDecayBadgeHtml(model.worldVaultDecay));
  }
  return parts.join('');
}

function buildPolicySlotMetaHtml(st, slot) {
  const year = Number(st.year ?? 2000);
  const pcCost = computePolicyPcCost(slot, st);
  const cdYears = slot.cooldownYears > 0 ? Math.max(0, Number(st.diploCooldownUntil ?? 0) - year) : 0;
  const painYears = slot.id === 'regimeTrack' ? Math.max(0, Number(st.regimePainYearsRemaining ?? 0)) : 0;
  return [
    `<span class="pill-badge">${biDiNum(t('policy.cost_pc', { cost: pcCost }))}</span>`,
    cdYears > 0 ? `<span class="pill-badge pill-badge--warn">${biDiNum(t('policy.cooldown_years', { years: cdYears }))}</span>` : '',
    painYears > 0 ? `<span class="pill-badge pill-badge--warn">${biDiNum(t('policy.pain_years', { years: painYears }))}</span>` : '',
  ].filter(Boolean).join('');
}

function renderPolicyPopoverSlotHtml(st, slot, cardMods = null) {
  if (!slot || !slot.options) return '';
  const current = st.policies?.[slot.id];
  const chipsHtml = Object.values(slot.options).map((opt) => {
    const model = buildPolicyBriefModel(st, slot.id, opt.id, { cardMods });
    const isActive = model.status === 'current';
    const isBlocked = model.status !== 'ready' && model.status !== 'current';
    const cls = [
      'quick-chip',
      'dq-btn',
      isActive ? 'dq-btn--primary is-active' : 'dq-btn--ghost',
      isBlocked ? 'is-disabled' : '',
    ].filter(Boolean).join(' ');
    const ariaDis = isBlocked ? ` aria-disabled="true" data-block-reason="${escapeHtml(model.status)}"` : '';
    const chipMetaHtml = renderPolicyChipMetaHtml(model, isActive);
    return (
      `<button type="button" class="${cls}" data-quick-policy-slot="${escapeHtml(slot.id)}" data-quick-policy-value="${escapeHtml(opt.id)}" aria-pressed="${isActive ? 'true' : 'false'}"${ariaDis}>`
      + `<span class="quick-chip__main">${renderSpriteHtml('icons_actions', resolveActionIconKey(slot.id, opt.id), 14)}<span>${escapeHtml(t(opt.labelKey))}</span></span>`
      + `<span class="quick-chip__meta" data-chip-meta="${escapeHtml(opt.id)}">${chipMetaHtml}</span>`
      + '</button>'
    );
  }).join('');

  const closeLabel = escapeHtml(t('ui.close'));
  const headIconKey = resolveActionIconKey(slot.id, current);
  return (
    `<div class="quick-popover-head"><strong data-qp-icon="${escapeHtml(headIconKey)}">${renderSpriteHtml('icons_actions', headIconKey, 16)} ${escapeHtml(t(slot.labelKey))}</strong>`
    + `<div class="quick-popover-head-end"><div class="pill-row quick-popover-meta" data-popover-meta="${escapeHtml(slot.id)}">${buildPolicySlotMetaHtml(st, slot)}</div>`
    + `<button type="button" class="dq-btn dq-btn--ghost quick-popover-close" data-action="close-policy-popover" aria-label="${closeLabel}" title="${closeLabel}">×</button></div></div>`
    + `<div class="quick-chip-group" data-quick-slot="${escapeHtml(slot.id)}">${chipsHtml}</div>`
  );
}

function resolvePlayerGeoSummary(st, world, cardMods) {
  const gs = world?.geoState || null;
  const geo = getWorldGeo();
  const pIdx = st?.iso3 ? geo.idxByIso3[st.iso3] : -1;
  const pn = gs && pIdx >= 0 ? gs.nations?.[pIdx] : null;
  const blocId = pn?.blocId ?? st?.blocId ?? world?.nations?.[st?.iso3]?.blocId ?? null;
  const blocObj = blocId && gs?.blocs?.[blocId]?.active ? gs.blocs[blocId] : null;
  const isBlocLeader = Boolean(blocObj && pIdx >= 0 && blocObj.leaderIdx === pIdx);
  const overlordIso3 = pn && pn.overlordIdx >= 0 ? (gs.nations[pn.overlordIdx]?.iso3 || null) : null;
  const powerRank = Number(world?.powerRankMap?.[st?.iso3] ?? pn?.powerRank ?? st?.powerRank ?? 193);
  const vassalCount = gs && pIdx >= 0
    ? (gs.vassalsOf?.[pIdx] || []).filter((vi) => gs.nations[vi]?.status === 'active').length
    : countCollectionEntries(st?.vassals);
  const freeVassalSlots = computeFreeVassalSlots(powerRank, cardMods?.mods || {});
  const wondersCount = countCollectionEntries(st?.wonders);
  return {
    blocId: blocObj ? blocObj.id : blocId,
    blocObj,
    blocRank: blocObj?.rank ?? null,
    isBlocLeader,
    overlordIso3,
    vassalCount,
    freeVassalSlots,
    wondersCount,
    army: Math.round(Number(st?.army ?? pn?.army ?? st?.military ?? 0)),
    navy: Math.round(Number(st?.navy ?? pn?.navy ?? 0)),
    intel: Math.round(Number(st?.intel ?? pn?.intel ?? 0)),
  };
}

function computeDraftStripSummary(st, world, cardMods) {
  const blocId = resolvePlayerGeoSummary(st, world, cardMods).blocId;
  const draftable = getDraftablePillars(st, cardMods, {
    blocId,
    lockSecretDuringProject: false,
  });
  const ownedCount = countCollectionEntries(st?.ownedCards);
  return {
    draftable,
    draftableCount: draftable.length,
    defaultPillar: draftable[0] || 'tech',
    ownedCount,
  };
}

function renderQuickPolicyStrip(st, activeMenu = null, world = null) {
  const year = Number(st.year ?? 2000);
  const safeMenu = POLICY_MENU_KEYS.includes(activeMenu) ? activeMenu : null;
  const curBudget = st.policies?.budgetFocus || 'balanced';
  const curDiplo = st.policies?.diploStance || 'neutral';
  const curRegime = st.policies?.regimeTrack || 'parliament';
  const cdYears = Math.max(0, Number(st.diploCooldownUntil ?? 0) - year);
  const painYears = Math.max(0, Number(st.regimePainYearsRemaining ?? 0));
  const cardMods = deriveCardMods(st.ownedCards || []);
  const draftInfo = computeDraftStripSummary(st, world, cardMods);
  const highValueAction = hasHighValueStrategicAction(st, world, cardMods);

  const inlineButtons = [
    {
      key: 'budgetFocus',
      iconKey: resolveActionIconKey('budgetFocus', curBudget),
      icon: renderSpriteHtml('icons_actions', resolveActionIconKey('budgetFocus', curBudget), 15),
      title: t('game.quick_budget_label'),
      badge: '',
      valueHtml: `<span class="qp-val-text">${escapeHtml(t(`policy.budgetFocus.${curBudget}`))}</span>`,
    },
    {
      key: 'diploStance',
      iconKey: resolveActionIconKey('diploStance', curDiplo),
      icon: renderSpriteHtml('icons_actions', resolveActionIconKey('diploStance', curDiplo), 15),
      title: t('game.quick_diplo_label'),
      badge: cdYears > 0 ? `<bdi class="qp-badge qp-badge--warn">${escapeHtml(t('game.quick_cd_badge', { years: cdYears }))}</bdi>` : '',
      valueHtml: `<span class="qp-val-text">${escapeHtml(t(`policy.diploStance.${curDiplo}`))}</span>`,
    },
    {
      key: 'regimeTrack',
      iconKey: resolveActionIconKey('regimeTrack', curRegime),
      icon: renderSpriteHtml('icons_actions', resolveActionIconKey('regimeTrack', curRegime), 15),
      title: t('game.drawer_tab_regime'),
      badge: painYears > 0 ? `<bdi dir="ltr" class="qp-badge qp-badge--warn">! ${painYears}</bdi>` : '',
      valueHtml: `<span class="qp-val-text">${escapeHtml(t(`policy.regimeTrack.${curRegime}`))}</span>`,
    },
  ].map((m) => {
    const isOpen = safeMenu === m.key;
    const cls = `dq-btn quick-policy-menu-btn${isOpen ? ' dq-btn--primary is-open' : ' dq-btn--ghost'}`;
    return (
      `<button type="button" class="${cls}" data-policy-menu="${escapeHtml(m.key)}" aria-expanded="${isOpen ? 'true' : 'false'}" aria-controls="quick-policy-panel-${escapeHtml(m.key)}">`
      + `<span class="qp-head"><span class="qp-icon" data-qp-icon="${escapeHtml(m.iconKey)}">${m.icon}</span><span class="qp-label">${escapeHtml(m.title)}</span><span class="qp-head-badge" data-qp-badge="${escapeHtml(m.key)}">${m.badge}</span></span>`
      + `<span class="qp-val">${m.valueHtml}</span>`
      + '</button>'
    );
  }).join('');

  const draftReady = draftInfo.draftableCount > 0;
  const draftBtnHtml = (
    `<button type="button" class="dq-btn dq-btn--ghost quick-policy-menu-btn quick-policy-menu-btn--draft${draftReady ? ' is-draft-ready' : ''}" data-policy-menu="draft" data-action="open-draft-modal" data-default-pillar="${escapeHtml(draftInfo.defaultPillar)}" aria-haspopup="dialog">`
    + `<span class="qp-head"><span class="qp-icon" aria-hidden="true">★</span><span class="qp-label">${escapeHtml(t('policy.menu.draft'))}</span><span class="qp-head-badge" data-qp-badge="draft"><bdi dir="ltr" class="qp-badge qp-badge--draft"${draftReady ? '' : ' hidden'}>${draftInfo.draftableCount}</bdi></span></span>`
    + `<span class="qp-val"><bdi dir="ltr" class="qp-val-text" data-hud="draft-deck-count">${draftInfo.ownedCount}/${MAX_DECK_CARDS}</bdi></span>`
    + '</button>'
  );

  const actionsBtnHtml = (
    `<button type="button" class="dq-btn dq-btn--ghost quick-policy-menu-btn quick-policy-menu-btn--actions${highValueAction ? ' is-action-ready' : ''}" data-policy-menu="actions" data-action="open-strategic-drawer" aria-haspopup="dialog">`
    + `<span class="qp-head"><span class="qp-icon" aria-hidden="true">⚔</span><span class="qp-label">${escapeHtml(t('policy.menu.actions'))}</span><span class="qp-head-badge" data-qp-badge="actions"><span class="qp-dot"${highValueAction ? '' : ' hidden'} aria-hidden="true"></span></span></span>`
    + `<span class="qp-val"><span class="qp-val-text">${escapeHtml(t('action.group.diplo'))}</span></span>`
    + '</button>'
  );

  const panesHtml = [
    `<div id="quick-policy-panel-budgetFocus" class="quick-popover-panel" data-policy-panel="budgetFocus" role="region"${safeMenu === 'budgetFocus' ? '' : ' hidden'}>${renderPolicyPopoverSlotHtml(st, POLICY_SLOTS.budgetFocus, cardMods)}</div>`,
    `<div id="quick-policy-panel-diploStance" class="quick-popover-panel" data-policy-panel="diploStance" role="region"${safeMenu === 'diploStance' ? '' : ' hidden'}>${renderPolicyPopoverSlotHtml(st, POLICY_SLOTS.diploStance, cardMods)}</div>`,
    `<div id="quick-policy-panel-regimeTrack" class="quick-popover-panel" data-policy-panel="regimeTrack" role="region"${safeMenu === 'regimeTrack' ? '' : ' hidden'}>${renderPolicyPopoverSlotHtml(st, POLICY_SLOTS.regimeTrack, cardMods)}</div>`,
  ].join('');

  return (
    '<section class="panel-card quick-policy-panel" data-hud="quick-policy-panel">'
    + `<div class="quick-policy-bar" role="toolbar" aria-label="${escapeHtml(t('game.quick_focus_label'))}">${inlineButtons}${draftBtnHtml}${actionsBtnHtml}</div>`
    + `<div class="quick-policy-popover panel-card" data-hud="quick-policy-popover"${safeMenu ? '' : ' hidden'}>${panesHtml}</div>`
    + '</section>'
  );
}

function buildInertiaArrowHtml(key, hints, country, year) {
  const hint = hints?.[key];
  if (!hint || hint.netDelta === 0) return '';
  const up = hint.netDelta > 0;
  const tipLines = hint.items.map((it) => {
    const originLabel = it.originTitle && it.originTitle.includes('.')
      ? t(it.originTitle, { country, year: it.originYear ?? year })
      : (it.originTitle || t('inertia.unknown'));
    const deltaStr = `${it.delta > 0 ? '+' : ''}${it.delta}`;
    return t(up ? 'metric.inertia_up' : 'metric.inertia_down', {
      delta: deltaStr,
      year: it.originYear,
      origin: originLabel,
    });
  }).join(' | ');
  return `<span class="inertia-arrow ${up ? 'inertia-arrow--up' : 'inertia-arrow--down'}" title="${escapeHtml(tipLines)}">${up ? '▲' : '▼'}</span>`;
}

function buildSynergyStripPayload(st, cardMods = null) {
  const liveSynergies = evaluatePolicySynergies(st, cardMods);
  const ramp = buildWorldVaultRampHint(st);
  const decay = buildWorldVaultDecayHint(st, cardMods);
  if (liveSynergies.length === 0 && !ramp) return null;
  const sigParts = [];
  if (liveSynergies.length > 0) sigParts.push(liveSynergies.map((s) => s.id).join(','));
  if (ramp) sigParts.push(`ramp:${ramp.cur}/${ramp.need}`);
  if (decay) sigParts.push(`decay:${decay.years}:${decay.netTreasury}`);
  const parts = liveSynergies.map((s) => t(`synergy.${s.id}`));
  if (ramp) parts.push(t(ramp.labelKey, ramp.labelParams));
  if (decay) parts.push(t(decay.labelKey, decay.labelParams));
  const text = liveSynergies.length > 0
    ? t('game.synergies', { list: parts.join(' · ') })
    : t(ramp.labelKey, ramp.labelParams);
  return {
    sig: sigParts.join('|'),
    text,
    ramp,
    decay,
    isRampOnly: liveSynergies.length === 0 && Boolean(ramp),
  };
}

function renderSynergyStripHtml(st, cardMods = null) {
  const payload = buildSynergyStripPayload(st, cardMods);
  if (!payload) return '';
  const cls = `synergy-strip${payload.isRampOnly ? ' is-ramp' : ''}`;
  const rampAttr = payload.ramp ? ` data-world-vault-ramp="${escapeHtml(`${payload.ramp.cur}/${payload.ramp.need}`)}"` : '';
  return `<div class="${cls}" data-hud="synergy-strip" data-synergy-sig="${escapeHtml(payload.sig)}"${rampAttr}>${escapeHtml(payload.text)}</div>`;
}

function safeEvaluateVictorySnapshot(st, world, cardMods = null) {
  if (!st || typeof st !== 'object') return null;
  try {
    const mods = cardMods || deriveCardMods(st.ownedCards || []);
    const geoArg = world?.geoState
      ? {
          ...world.geoState,
          blocRankings: Array.isArray(world.blocRankings) ? world.blocRankings : undefined,
          singularityHolders: world.singularityHolders || {},
          singularityStarArk: world.singularityStarArk ?? world.geoState.singularityStarArk ?? null,
        }
      : null;
    return evaluateVictory(st, st.victoryAcc || null, mods, geoArg);
  } catch {
    return st?.lastVictorySnapshot || st?.victorySnapshot || null;
  }
}

function buildV39SummaryRowsHtml(st, world, cardMods, lang) {
  const geoSum = resolvePlayerGeoSummary(st, world, cardMods);
  let blocText = t('hud.non_aligned');
  let blocCls = '';
  if (geoSum.overlordIso3) {
    const ovMeta = resolveWorldCountryMeta(geoSum.overlordIso3, lang);
    blocText = t('hud.vassal_of', { overlord: ovMeta.name });
    blocCls = ' pill-badge--warn';
  } else if (geoSum.blocId) {
    const bName = tBloc(geoSum.blocObj || geoSum.blocId).name;
    const rankStr = geoSum.blocRank ? ` #${geoSum.blocRank}` : '';
    const leadStr = geoSum.isBlocLeader ? ` · ${t('hud.bloc_leader')}` : '';
    blocText = `${bName}${rankStr}${leadStr}`;
  }
  const overVassals = geoSum.vassalCount > geoSum.freeVassalSlots;
  const activeProj = st?.activeProject || null;
  const projHtml = activeProj?.cardId
    ? `<div class="v39-active-proj-pill" data-hud="v39-active-project">⚒ ${escapeHtml(t('draft.active_project', {
        name: tCard(activeProj.cardId).name,
        years: Math.max(1, Math.round(Number(activeProj.yearsLeft ?? 1))),
      }))}</div>`
    : '';
  return (
    '<div class="v39-summary-pills">'
    + `<span class="pill-badge${blocCls}" data-hud="v39-bloc">${escapeHtml(t('hud.bloc'))}: <strong>${escapeHtml(blocText)}</strong></span>`
    + `<span class="pill-badge${overVassals ? ' pill-badge--danger' : ''}" data-hud="v39-vassals">${escapeHtml(t('hud.vassals'))}: <bdi dir="ltr">${geoSum.vassalCount}/${geoSum.freeVassalSlots}</bdi></span>`
    + `<span class="pill-badge" data-hud="v39-wonders">${escapeHtml(t('hud.wonders'))}: <bdi dir="ltr">${geoSum.wondersCount}/${MAX_WONDER_QUOTA}</bdi></span>`
    + '</div>'
    + projHtml
  );
}

function buildSixAxesBarsHtml(st, world, cardMods = null) {
  const report = safeEvaluateVictorySnapshot(st, world, cardMods);
  const leading = report?.primaryVictory === 'bloc' ? 'bloc' : (report?.leadingAxis || '');
  return SIX_VICTORY_AXES.map((axis) => {
    const rawScore = axis === 'bloc'
      ? Number(report?.blocCapped ?? report?.blocScore ?? 0)
      : Number(report?.axisCapped?.[axis] ?? report?.axisScores?.[axis] ?? 0);
    const val = Number.isFinite(rawScore) ? Math.max(0, Math.round(rawScore)) : 0;
    const pct = Math.max(0, Math.min(100, val));
    const isLead = leading === axis && val > 0;
    return (
      `<div class="axis-mini-row${isLead ? ' is-leading' : ''}" data-axis-row="${escapeHtml(axis)}">`
      + `<div class="axis-mini-head"><span>${isLead ? '★ ' : ''}${escapeHtml(t(`axis.${axis}`))}</span><bdi dir="ltr" data-axis-val="${escapeHtml(axis)}">${val}</bdi></div>`
      + `<div class="dq-bar dq-bar--mini"><div class="dq-bar__fill" data-bar-key="axis:${escapeHtml(axis)}" style="--bar-pct:${pct}%;"></div></div>`
      + '</div>'
    );
  }).join('');
}

function renderMetricsBlock(st, world = null) {
  const hints = getPendingInertiaHints(st);
  const year = Number(st.year ?? 2000);
  const lang = getLang();
  const country = countryName(st.iso2 || st.iso3, lang);
  const cardMods = deriveCardMods(st.ownedCards || []);
  const geoSum = resolvePlayerGeoSummary(st, world, cardMods);

  const milSubHtml = (
    '<details class="mil-sub-collapse" data-hud="mil-sub-bars">'
    + `<summary class="mil-sub-summary">${escapeHtml(t('hud.army'))} <bdi dir="ltr">${geoSum.army}</bdi> · ${escapeHtml(t('hud.navy'))} <bdi dir="ltr">${geoSum.navy}</bdi> · ${escapeHtml(t('hud.intel'))} <bdi dir="ltr">${geoSum.intel}</bdi></summary>`
    + '<div class="mil-sub-list">'
    + [
        ['army', geoSum.army],
        ['navy', geoSum.navy],
        ['intel', geoSum.intel],
      ].map(([k, v]) => {
        const p = Math.max(0, Math.min(100, v));
        return (
          `<div class="mil-sub-row" data-sub-metric="${k}">`
          + `<span class="mil-sub-label">${escapeHtml(t(`hud.${k}`))}</span>`
          + `<div class="dq-bar dq-bar--mini"><div class="dq-bar__fill" data-bar-key="metric:${k}" style="--bar-pct:${p}%;"></div></div>`
          + `<bdi dir="ltr" class="mil-sub-val" data-num-key="${k}">${v}</bdi>`
          + '</div>'
        );
      }).join('')
    + '</div>'
    + '</details>'
  );

  const rows = METRIC_KEYS.map((key) => {
    const val = Number(st[key] ?? 0);
    const cap = key === 'tech' && year >= 2026 ? 200 : 100;
    const pct = Math.max(0, Math.min(100, (val / cap) * 100));
    const arrowHtml = buildInertiaArrowHtml(key, hints, country, year);
    return (
      `<div class="metric-row" data-metric="${escapeHtml(key)}">`
      + `<div class="metric-row-head"><span>${renderSpriteHtml('icons_metrics', key, 16)} ${escapeHtml(t(`metric.${key}`))}</span><span class="metric-row-val"><bdi dir="ltr" data-num-key="${escapeHtml(key)}">${Math.round(val)}</bdi><span class="metric-inertia-slot" data-metric-inertia="${escapeHtml(key)}">${arrowHtml}</span></span></div>`
      + `<div class="dq-bar"><div class="dq-bar__fill" data-bar-key="metric:${escapeHtml(key)}" style="--bar-pct:${pct.toFixed(1)}%;"></div></div>`
      + (key === 'military' ? milSubHtml : '')
      + '</div>'
    );
  }).join('');

  return (
    '<section class="panel-card resident-block" data-hud="metrics-panel">'
    + `<div class="panel-title"><span>📊 ${escapeHtml(t('game.metrics_group'))}</span></div>`
    + `<div class="metric-list">${rows}</div>`
    + `<div class="v39-hud-summary" data-hud="v39-summary">${buildV39SummaryRowsHtml(st, world, cardMods, lang)}</div>`
    + '<details class="axes-collapse" data-hud="v39-axes">'
    + `<summary class="axes-collapse__summary">🏆 ${escapeHtml(t('hud.axes_title'))}</summary>`
    + `<div class="axes-mini-list" data-hud="v39-axes-list">${buildSixAxesBarsHtml(st, world)}</div>`
    + '</details>'
    + renderSynergyStripHtml(st, cardMods)
    + '</section>'
  );
}

function buildFactionActionsHtml(f, ult, warn, swissFund, swissCooldown = 0) {
  const ultBadge = ult
    ? `<span class="pill-badge pill-badge--danger">${renderSpriteHtml('icons_tech_status', 'ultimatum_hourglass', 14)} ${escapeHtml(t('faction.ultimatum_warning', { faction: t(f.labelKey), year: ult.deadlineYear }))}</span>`
    : '';
  let appeaseBtn = '';
  if (warn) {
    const cdYears = Math.max(0, Number(swissCooldown ?? 0));
    const isCooldown = Number.isFinite(cdYears) && cdYears > 0;
    const isLow = Number(swissFund ?? 0) < 8;
    const disabled = isCooldown || isLow;
    const blockReason = isCooldown ? 'swiss_cooldown' : (isLow ? 'insufficient_swiss' : '');
    const cls = `dq-btn dq-btn--ghost faction-appease-btn${disabled ? ' is-disabled' : ''}`;
    const ariaDis = disabled ? ` aria-disabled="true" data-block-reason="${escapeHtml(blockReason)}"` : '';
    const cdBadge = isCooldown
      ? `<span class="pill-badge pill-badge--warn swiss-cooldown-badge" data-faction-cooldown="${escapeHtml(f.id)}">${escapeHtml(t('policy.swiss_cooldown_badge', { years: cdYears }))}</span>`
      : '';
    appeaseBtn = `<button type="button" class="${cls}" data-appease-faction="${escapeHtml(f.id)}"${ariaDis}>${escapeHtml(t('game.appease_swiss'))}</button>${cdBadge}`;
  }
  return `${ultBadge}${appeaseBtn}`;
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
      + `<span class="pair-icon-slot" data-pair-icon="${escapeHtml(pair.id)}">${icon}</span>`
      + ` <span class="pair-label-text">${escapeHtml(t(pair.labelKey))}</span> `
      + `<bdi dir="ltr" class="pair-nums"><span data-num-key="pair:${escapeHtml(pair.id)}:left">${lVal}</span>/<span data-num-key="pair:${escapeHtml(pair.id)}:right">${rVal}</span></bdi>`
      + '</span>'
    );
  }).join('');

  const swissCooldown = buildSwissBriefModel(st, null, 8).cooldownRemaining;
  const detailsRows = FACTION_PAIRS.flatMap((pair) => [pair.leftDef, pair.rightDef]).map((f) => {
    const val = Math.round(Number(factions[f.id] ?? 50));
    const ult = ultimatums[f.id];
    const warn = val < 30 || Boolean(ult);
    return (
      `<div class="faction-detail-row${warn ? ' is-warning' : ''}" data-faction="${escapeHtml(f.id)}">`
      + `<div class="metric-row-head"><span>${escapeHtml(t(f.labelKey))}</span><bdi dir="ltr" data-num-key="faction:${escapeHtml(f.id)}">${val}</bdi></div>`
      + `<div class="dq-bar"><div class="dq-bar__fill" data-bar-key="faction:${escapeHtml(f.id)}" style="--bar-pct:${val}%;"></div></div>`
      + `<div class="faction-actions-slot" data-faction-actions="${escapeHtml(f.id)}">${buildFactionActionsHtml(f, ult, warn, st.swissFund, swissCooldown)}</div>`
      + '</div>'
    );
  }).join('');

  const alertHtml = hasAlert
    ? `<div class="faction-alert-banner" data-hud="faction-alert">⚠️ ${escapeHtml(t('game.factions_alert', { count: Math.max(lowList.length, Object.keys(ultimatums).length) }))}</div>`
    : '<div class="faction-alert-banner" data-hud="faction-alert" hidden></div>';

  return (
    '<section class="panel-card factions-block" data-hud="factions-panel">'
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
    const statusHtml = peer.dead
      ? biDiNum(t('game.peers_dead', {
          year: peer.deathYear || peer.state?.year,
          reason: t(`game.status_${peer.deathReason === 'annexed' ? 'fallen' : (peer.deathReason || 'dissolved')}`),
        }))
      : `<bdi dir="ltr" data-num-key="peerRank:${escapeHtml(iso3)}" data-num-fmt="peers_alive">${escapeHtml(t('game.peers_alive', { rank }))}</bdi>`;
    return (
      `<div class="peer-mini-row${peer.dead ? ' is-dead' : ''}" data-peer="${escapeHtml(iso3)}" data-peer-rank="${rank}">`
      + `<img class="flag-icon" src="assets/flags/${escapeHtml((c?.iso2 || 'un').toLowerCase())}.svg" alt="${escapeHtml(name)}" />`
      + `<span class="peer-mini-name">${escapeHtml(name)}</span>`
      + `<span class="peer-mini-status">${statusHtml}</span>`
      + '</div>'
    );
  }).join('');

  return (
    '<section class="panel-card peers-mini-panel" data-hud="peers-panel">'
    + `<div class="panel-title"><span>🧭 ${escapeHtml(t('game.peers_group'))}</span></div>`
    + `<div class="peers-mini-list">${rows}</div>`
    + '</section>'
  );
}

function buildCenturyGridCells(st) {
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
    const isCurrent = curYear >= 2001 && y === curYear;
    cells.push({ y, tone, isCurrent });
  }
  return cells;
}

function renderCenturyGridHtml(st) {
  const curYear = Number(st.year ?? 2000);
  const cells = buildCenturyGridCells(st)
    .map(({ y, tone, isCurrent }) => (
      `<span class="century-cell century-cell--${tone}${isCurrent ? ' is-current' : ''}" data-year="${y}" title="${y}"></span>`
    ))
    .join('');
  const elapsed = Math.max(0, Math.min(100, curYear - 2000));
  return (
    '<section class="panel-card century-grid-panel" data-hud="century-panel">'
    + `<div class="panel-title"><span>🗓️ ${escapeHtml(t('game.century_grid'))}</span><span class="pill-badge"><bdi dir="ltr" data-num-key="centuryElapsed" data-num-fmt="century_progress">${escapeHtml(t('game.century_progress', { years: elapsed }))}</bdi></span></div>`
    + `<div class="century-grid">${cells}</div>`
    + '</section>'
  );
}

function resolveLatestSceneEvent(vm, st) {
  const pendingId = vm?.pendingMedia?.eventId;
  if (pendingId && EVENTS_BY_ID[pendingId]?.category) {
    const ev = EVENTS_BY_ID[pendingId];
    return {
      eventId: pendingId,
      category: ev.category,
      subtype: ev.subtype || 'other',
      year: Number(st?.year ?? 2000),
    };
  }
  const log = Array.isArray(st?.historyLog) ? st.historyLog : [];
  for (let i = log.length - 1; i >= 0; i -= 1) {
    const entry = log[i];
    if (!entry || typeof entry !== 'object') continue;
    const evMeta = entry.eventId ? EVENTS_BY_ID[entry.eventId] : null;
    const category = entry.category || evMeta?.category || null;
    if (!category) continue;
    return {
      eventId: entry.eventId || null,
      category,
      subtype: entry.subtype || evMeta?.subtype || 'other',
      year: Number(entry.year ?? st?.year ?? 2000),
    };
  }
  return null;
}

function renderSceneBannerStageHtml(vm, st, worldCtx, country) {
  const latest = resolveLatestSceneEvent(vm, st);
  if (!latest) {
    return renderSceneBannerSVG(st, worldCtx);
  }
  const cat = String(latest.category).trim().toLowerCase();
  const sub = String(latest.subtype || 'other').trim();
  const artUrl = getEventArtUrl(cat, sub);
  const fallbackUrl = getEventArtFallbackDataUri(cat, sub);
  const fallbackAttr = artUrl !== fallbackUrl ? ` data-fallback-src="${escapeHtml(fallbackUrl)}"` : '';
  let altText = '';
  if (latest.eventId) {
    const evCopy = tEvent(latest.eventId, { country, year: latest.year });
    if (evCopy?.title && evCopy.title !== `${latest.eventId}.title`) {
      altText = evCopy.title;
    }
  }
  if (!altText) {
    const subKey = `subtype.${cat}_${sub}`;
    const subLabel = t(subKey);
    const catLabel = KNOWN_EVENT_CATEGORIES.has(cat) ? t(`game.cat.${cat}`) : cat;
    altText = subLabel && subLabel !== subKey ? `${catLabel} · ${subLabel}` : `${catLabel} · ${sub.replace(/_/g, ' ')}`;
  }
  const catPill = renderCategorySubtypePill(cat, sub);
  const yearBadge = `<span class="scene-banner-art__year">${biDiNum(t('game.year_entry', { year: latest.year }))}</span>`;
  const evAttr = latest.eventId ? ` data-event-id="${escapeHtml(latest.eventId)}"` : '';
  return (
    `<figure class="scene-banner-art"${evAttr} data-category="${escapeHtml(cat)}" data-subtype="${escapeHtml(sub)}">`
    + `<img src="${escapeHtml(artUrl)}" data-art-url="${escapeHtml(artUrl)}"${fallbackAttr} width="1024" height="576" loading="eager" decoding="async" alt="${escapeHtml(altText)}" />`
    + `<figcaption class="scene-banner-art__caption">${catPill}${yearBadge}</figcaption>`
    + '</figure>'
  );
}

function renderCategorySubtypePill(rawCategory, rawSubtype) {
  const cat = rawCategory ? String(rawCategory).trim().toLowerCase() : '';
  const sub = rawSubtype ? String(rawSubtype).trim() : '';
  if (!cat && !sub) return '';
  let catLabel = '';
  if (KNOWN_EVENT_CATEGORIES.has(cat)) {
    catLabel = t(`game.cat.${cat}`);
  } else if (cat === 'culture') {
    catLabel = t('dossier.hook_kind.culture');
  } else if (cat) {
    catLabel = cat;
  }
  const subKey = cat && sub ? `subtype.${cat}_${sub}` : '';
  const subTranslated = subKey ? t(subKey) : '';
  const subPart = sub
    ? `<span class="chronicle-subtype">${subTranslated && subTranslated !== subKey ? escapeHtml(subTranslated) : biDiNum(sub.replace(/_/g, ' '))}</span>`
    : '';
  const sep = catLabel && subPart ? '<span class="chronicle-cat-sep">·</span>' : '';
  return (
    `<span class="chronicle-cat-pill${cat ? ` chronicle-cat-pill--${escapeHtml(cat)}` : ''}"`
    + (cat ? ` data-category="${escapeHtml(cat)}"` : '')
    + (sub ? ` data-subtype="${escapeHtml(sub)}"` : '')
    + `>${escapeHtml(catLabel)}${sep}${subPart}</span>`
  );
}

function renderDeltaChipsHtml(deltas) {
  if (!deltas || typeof deltas !== 'object') return '';
  const chips = [];
  for (const [key, rawVal] of Object.entries(deltas)) {
    const val = Number(rawVal);
    if (!Number.isFinite(val) || val === 0) continue;
    const rounded = Math.round(val * 10) / 10;
    if (rounded === 0) continue;
    const pos = rounded > 0;
    const metricKey = `metric.${key}`;
    const labelRaw = t(metricKey);
    const label = labelRaw === metricKey ? key : labelRaw.replace(/\s*\([^)]*\)\s*$/, '');
    const signStr = `${pos ? '+' : ''}${rounded}`;
    chips.push(
      `<span class="delta-chip ${pos ? 'delta-chip--pos' : 'delta-chip--neg'}" data-delta-key="${escapeHtml(key)}">`
      + `${escapeHtml(label)} ${biDiNum(signStr)}`
      + '</span>',
    );
  }
  return chips.length > 0 ? `<div class="chronicle-deltas">${chips.join('')}</div>` : '';
}

function buildChronicleCardHtml({
  cls = '',
  kind = '',
  entrySig = '',
  extraClass = '',
  metaHtml = '',
  bodyHtml = '',
}) {
  const fullCls = ['chronicle-item', cls, extraClass].filter(Boolean).join(' ');
  const kindAttr = kind ? ` data-kind="${escapeHtml(kind)}"` : '';
  const sigAttr = entrySig ? ` data-entry-sig="${escapeHtml(entrySig)}"` : '';
  return (
    `<div class="${fullCls}"${kindAttr}${sigAttr}>`
    + `<div class="chronicle-meta-row">${metaHtml}</div>`
    + `<div class="chronicle-body">${bodyHtml}</div>`
    + '</div>'
  );
}

function formatChronicleItem(item, country, lang, entrySig = '', extraClass = '') {
  const yearBadge = `<span class="chronicle-year">${biDiNum(t('game.year_entry', { year: item.year }))}</span>`;
  if (item.kind === 'inertia') {
    const originTitle = item.originTitle && item.originTitle.includes('.')
      ? t(item.originTitle, { country, year: item.originYear ?? item.year })
      : (item.originTitle || t('inertia.unknown'));
    const boomerangText = t('inertia.boomerang_prefix', {
      year: item.originYear ?? item.year,
      origin: originTitle,
    });
    return buildChronicleCardHtml({
      cls: 'chronicle-item--inertia',
      kind: 'inertia',
      entrySig,
      extraClass,
      metaHtml: yearBadge,
      bodyHtml: `<span class="boomerang-tag">${escapeHtml(boomerangText)}</span>${renderDeltaChipsHtml(item.deltas)}`,
    });
  }
  if (item.kind === 'world_headline') {
    const evMeta = item.eventId ? EVENTS_BY_ID[item.eventId] : null;
    const copy = tEvent(item.eventId, { country, year: item.year });
    const catPill = renderCategorySubtypePill(item.category || evMeta?.category, item.subtype || evMeta?.subtype);
    const tag = `<span class="chronicle-tag chronicle-tag--headline">${escapeHtml(t('game.world_headline_tag'))}</span>`;
    return buildChronicleCardHtml({
      cls: 'chronicle-item--headline',
      kind: 'world_headline',
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}${tag}${catPill}`,
      bodyHtml: `<div class="chronicle-title"><strong>${escapeHtml(copy.title)}</strong></div>`
        + (copy.text ? `<p class="chronicle-text chronicle-text--headline">${escapeHtml(copy.text)}</p>` : ''),
    });
  }
  if (item.kind === 'event' || item.kind === 'ambient') {
    const evMeta = item.eventId ? EVENTS_BY_ID[item.eventId] : null;
    const cat = item.category || evMeta?.category || null;
    const sub = item.subtype || evMeta?.subtype || null;
    const evType = item.eventType || evMeta?.type || null;
    const copy = tEvent(item.eventId, { country, year: item.year });
    const optCopy = item.optionKey ? copy.options?.[item.optionKey] : null;
    const outcomeField = item.outcomeKey || (item.usedFallback ? 'fallbackOutcome' : 'outcome');
    const detail = optCopy?.[outcomeField] || optCopy?.outcome || copy.text || '';
    const isCrisis = item.kind === 'event' && (evType === 'ultimatum' || cat === 'war' || cat === 'disaster');
    const itemCls = item.kind === 'ambient'
      ? 'chronicle-item--ambient'
      : (isCrisis ? 'chronicle-item--choice chronicle-item--warn' : 'chronicle-item--choice');
    const tag = item.kind === 'ambient'
      ? `<span class="chronicle-tag chronicle-tag--ambient">${escapeHtml(t('game.ambient_tag'))}</span>`
      : `<span class="chronicle-tag ${isCrisis ? 'chronicle-tag--crisis' : 'chronicle-tag--choice'}">${escapeHtml(t(isCrisis ? 'game.crisis_tag' : 'game.choice_tag'))}</span>`;
    const catPill = renderCategorySubtypePill(cat, sub);
    const deltaHtml = renderDeltaChipsHtml(item.deltas);
    return buildChronicleCardHtml({
      cls: itemCls,
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}${tag}${catPill}`,
      bodyHtml: `<div class="chronicle-title"><strong>${escapeHtml(copy.title)}</strong></div>`
        + (detail ? `<p class="chronicle-text">${escapeHtml(detail)}</p>` : '')
        + deltaHtml,
    });
  }
  if (item.kind === 'bankruptcy') {
    return buildChronicleCardHtml({
      cls: 'chronicle-item--warn',
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('hud.float_bankrupt'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(t('sim.bankruptcy_log', { count: item.bankruptCount ?? 1 }))}</p>`,
    });
  }
  if (item.kind === 'ultimatum') {
    return buildChronicleCardHtml({
      cls: 'chronicle-item--warn',
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('game.crisis_tag'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(t('sim.ultimatum_log', { faction: t(`faction.${item.factionId}`) }))}</p>`,
    });
  }
  if (item.kind === 'coup_reset') {
    return buildChronicleCardHtml({
      cls: 'chronicle-item--warn',
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('game.crisis_tag'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(t('sim.coup_reset_log', { faction: t(`faction.${item.factionId}`), regime: t(`policy.regimeTrack.${item.regime}`) }))}</p>`,
    });
  }
  if (item.kind === 'scandal_leak') {
    return buildChronicleCardHtml({
      cls: 'chronicle-item--warn',
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('game.crisis_tag'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(t('sim.scandal_leak_log', { count: item.ledgerCount ?? 1 }))}</p>`,
    });
  }
  if (item.kind === 'secret_project_complete') {
    return buildChronicleCardHtml({
      cls: 'chronicle-item--gold',
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="chronicle-tag chronicle-tag--gold">${escapeHtml(t('game.drawer_tab_project'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(t('sim.project_complete_log', { project: t(`policy.secretProject.${item.projectId}`) }))}</p>`,
    });
  }
  if (item.kind === 'reflect') {
    return buildChronicleCardHtml({
      cls: 'chronicle-item--gold',
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="pill-badge">${escapeHtml(t('game.reflect_tag'))}</span>`,
      bodyHtml: `<p class="chronicle-text">“${escapeHtml(item.text)}”</p>`,
    });
  }
  if (item.kind === 'policy') {
    return buildChronicleCardHtml({
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="pill-badge">${escapeHtml(t('game.policy_tag'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(t(`policy.slot.${item.slot}`))} → <strong>${escapeHtml(t(`policy.${item.slot}.${item.value}`))}</strong></p>`,
    });
  }
  if (item.kind === 'tech_upgrade') {
    return buildChronicleCardHtml({
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="pill-badge">${escapeHtml(t('game.tech_tag'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(t(`tech.track.${item.trackId}`))} ${biDiNum(`Lv.${item.level}`)}</p>`,
    });
  }
  if (item.kind === 'policy_ubi') {
    return buildChronicleCardHtml({
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="pill-badge">${escapeHtml(t('game.policy_tag'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(t('policy.action.ubi_enacted'))}</p>`,
    });
  }
  if (item.kind === 'card_draft') {
    const cardName = item.cardId ? tCard(item.cardId).name : '';
    const pillarLabel = item.pillar ? t(`pillar.${item.pillar}`) : t('policy.menu.draft');
    const cardDef = item.cardId ? CARDS_BY_ID[item.cardId] : null;
    let bodyText = t('draft.log.picked', { pillar: pillarLabel, card: cardName });
    let cls = 'chronicle-item--choice';
    if (item.wonderCompleted) {
      bodyText = t('draft.log.wonder_completed', { wonder: cardName || item.wonderCompleted });
      cls = 'chronicle-item--gold';
    } else if (item.projectStarted) {
      const pYears = Number(cardDef?.project_years ?? item.years ?? 1);
      bodyText = t('draft.log.project_started', { card: cardName, years: pYears });
      cls = 'chronicle-item--gold';
    }
    return buildChronicleCardHtml({
      cls,
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="chronicle-tag ${item.wonderCompleted ? 'chronicle-tag--gold' : 'chronicle-tag--choice'}">${escapeHtml(pillarLabel)}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(bodyText)}</p>`,
    });
  }
  if (item.kind === 'wonder_completed') {
    const wName = item.cardId ? tCard(item.cardId).name : (item.wonderId ? tSinkWonder(item.wonderId).name : '');
    return buildChronicleCardHtml({
      cls: 'chronicle-item--gold',
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="chronicle-tag chronicle-tag--gold">${escapeHtml(t('hud.wonders'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(t('draft.log.wonder_completed', { wonder: wName }))}</p>`,
    });
  }
  if (item.kind === 'strategic_action') {
    const vars = localizeStructuredLogVars(item.logVars, lang);
    const bodyText = item.logKey ? t(item.logKey, vars) : t(`action.${item.actionId || 'mediate'}.title`);
    const isWarn = item.outcome === 'fail' || item.outcome === 'nuked';
    const isGold = item.actionId === 'found_bloc' || Boolean(item.logVars?.wonderId);
    const cls = isWarn ? 'chronicle-item--warn' : (isGold ? 'chronicle-item--gold' : 'chronicle-item--choice');
    return buildChronicleCardHtml({
      cls,
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="pill-badge">${escapeHtml(t('policy.menu.actions'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(bodyText)}</p>`,
    });
  }
  if (item.kind === 'project_rush') {
    const pid = item.projectId || item.project || '';
    const prefix = pid && pid !== 'none' ? `${t(`policy.secretProject.${pid}`)} · ` : '';
    const rushText = t('policy.action.rush_done_toast', { years: Number(item.years ?? 1) });
    return buildChronicleCardHtml({
      kind: item.kind,
      entrySig,
      extraClass,
      metaHtml: `${yearBadge}<span class="pill-badge">${escapeHtml(t('game.drawer_tab_project'))}</span>`,
      bodyHtml: `<p class="chronicle-text">${escapeHtml(`${prefix}${rushText}`)}</p>`,
    });
  }
  return buildChronicleCardHtml({
    kind: item.kind || 'entry',
    entrySig,
    extraClass,
    metaHtml: yearBadge,
    bodyHtml: `<p class="chronicle-text">${escapeHtml(countryName(country, lang))}</p>`,
  });
}

function localizeStructuredLogVars(rawVars, lang) {
  if (!rawVars || typeof rawVars !== 'object') return {};
  const out = { ...rawVars };
  for (const codeKey of ['actor', 'target', 'oldOverlord', 'loser', 'victor', 'attacker', 'defender']) {
    if (typeof out[codeKey] === 'string' && out[codeKey].length > 0) {
      out[codeKey] = resolveWorldCountryMeta(out[codeKey], lang).name;
    }
  }
  for (const blocKey of ['blocId', 'oldBlocId']) {
    if (typeof out[blocKey] === 'string' && out[blocKey].length > 0) {
      out[blocKey] = tBloc(out[blocKey]).name;
    }
  }
  if (out.mode === 'navy' || out.mode === 'army') {
    out.mode = t(`action.strike_mode.${out.mode}`);
  }
  if (out.payWith === 'swiss' || out.payWith === 'treasury') {
    out.payWith = t(`action.coup_pay.${out.payWith}`);
  }
  if (typeof out.usurpMode === 'string' && out.usurpMode.length > 0) {
    const uKey = `world.news.usurp_mode.${out.usurpMode}`;
    const uText = t(uKey);
    if (uText !== uKey) out.usurpMode = uText;
  }
  if (typeof out.axis === 'string' && SIX_VICTORY_AXES.includes(out.axis)) {
    out.axis = t(`axis.${out.axis}`);
  }
  if (typeof out.wonderId === 'string' && out.wonderId.length > 0) {
    out.wonderId = tSinkWonder(out.wonderId).name;
  }
  return out;
}

function resolveWorldCountryMeta(iso3, lang) {
  const c = COUNTRIES_BY_ISO3[iso3] || null;
  const name = c ? countryName(c.iso2, lang) : String(iso3 || '');
  const iso2 = (c?.iso2 || 'un').toLowerCase();
  const flagHtml = c
    ? `<img class="flag-icon worldlog-flag" src="assets/flags/${escapeHtml(iso2)}.svg" width="18" height="13" alt="${escapeHtml(name)}" loading="lazy" />`
    : '';
  return {
    name,
    pillHtml: `<span class="worldlog-country">${flagHtml}<span class="worldlog-country-name">${escapeHtml(name)}</span></span>`,
  };
}

function resolveSingularityWonderLabel(item) {
  const wonderKey = item.wonder || item.track;
  const wonder = Object.values(SINGULARITY_WONDERS).find((w) => w.track === item.track || w.id === wonderKey);
  if (wonder?.labelKey) return t(wonder.labelKey);
  return String(wonderKey || '');
}

/**
 * Format a single world.worldLog entry into two-tier chronicle HTML.
 * Supports all 17 worldLog kinds, 18x13 flags, peer badges, and XSS escaping.
 * @param {object} item
 * @param {string} [lang]
 * @param {string} [playerCountry]
 * @param {string} [entrySig]
 * @param {string} [extraClass]
 * @returns {string}
 */
export function formatWorldLogItem(item, lang = getLang(), playerCountry = '', entrySig = '', extraClass = '') {
  if (!item || typeof item !== 'object') return '';
  if (item.kind === 'world_headline') {
    const resolvedCountry = playerCountry || resolveWorldCountryMeta(item.iso3 || 'UN', lang).name;
    return formatChronicleItem(item, resolvedCountry, lang, entrySig, extraClass);
  }

  const yearBadge = `<span class="chronicle-year">${biDiNum(t('game.year_entry', { year: item.year }))}</span>`;
  const isPeer = Boolean(item.isPeer || item.involvesPeer);
  const peerBadge = isPeer
    ? `<span class="chronicle-tag chronicle-tag--peer">${escapeHtml(t('game.peer_tag'))}</span>`
    : '';
  const peerCls = isPeer ? 'chronicle-item--peer' : '';

  let severityCls = 'chronicle-item--ambient';
  let tagHtml = '';
  let countryHtml = '';
  let text = '';

  switch (item.kind) {
    case 'war_start': {
      const att = resolveWorldCountryMeta(item.attacker, lang);
      const def = resolveWorldCountryMeta(item.defender, lang);
      severityCls = 'chronicle-item--warn';
      tagHtml = `<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('game.cat.war'))}</span>`;
      countryHtml = `${att.pillHtml}<span class="worldlog-vs" aria-hidden="true">⚔️</span>${def.pillHtml}`;
      text = t('worldlog.war_start', { attacker: att.name, defender: def.name });
      break;
    }
    case 'war_treaty': {
      const vic = resolveWorldCountryMeta(item.victor, lang);
      const los = resolveWorldCountryMeta(item.loser, lang);
      severityCls = 'chronicle-item--ambient';
      tagHtml = `<span class="chronicle-tag chronicle-tag--ambient">${escapeHtml(t('game.cat.diplomacy'))}</span>`;
      countryHtml = `${vic.pillHtml}<span class="worldlog-vs" aria-hidden="true">·</span>${los.pillHtml}`;
      text = t('worldlog.war_treaty', { victor: vic.name, loser: los.name });
      break;
    }
    case 'war_annex': {
      const vic = resolveWorldCountryMeta(item.victor, lang);
      const los = resolveWorldCountryMeta(item.loser, lang);
      severityCls = 'chronicle-item--crisis';
      tagHtml = `<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('game.cat.war'))}</span>`;
      countryHtml = `${vic.pillHtml}<span class="worldlog-vs" aria-hidden="true">→</span>${los.pillHtml}`;
      text = t('worldlog.war_annex', { victor: vic.name, loser: los.name });
      break;
    }
    case 'war_nuke': {
      const attIso = item.victor || item.actor || item.vars?.actor;
      const tgtIso = item.target || item.vars?.target;
      const vic = resolveWorldCountryMeta(attIso, lang);
      const tgt = resolveWorldCountryMeta(tgtIso, lang);
      severityCls = 'chronicle-item--crisis';
      tagHtml = `<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('subtype.war_nuke'))}</span>`;
      countryHtml = `${vic.pillHtml}<span class="worldlog-vs" aria-hidden="true">☢️</span>${tgt.pillHtml}`;
      if (typeof item.key === 'string' && item.key.startsWith('world.news.')) {
        const rendered = t(item.key, localizeStructuredLogVars(item.vars || {
          actor: attIso,
          target: tgtIso,
          loser: item.loser || tgtIso,
          nuclearWinter: item.nuclearWinter ?? item.winter ?? 0,
        }, lang));
        text = rendered !== item.key
          ? rendered
          : t('worldlog.war_nuke', { victor: vic.name, target: tgt.name, winter: item.winter ?? item.nuclearWinter ?? 0 });
      } else {
        text = t('worldlog.war_nuke', { victor: vic.name, target: tgt.name, winter: item.winter ?? item.nuclearWinter ?? 0 });
      }
      break;
    }
    case 'singularity': {
      const cm = resolveWorldCountryMeta(item.iso3 || item.actor || item.vars?.actor, lang);
      severityCls = 'chronicle-item--gold';
      tagHtml = `<span class="chronicle-tag chronicle-tag--gold">${escapeHtml(t('game.cat.tech'))}</span>`;
      countryHtml = cm.pillHtml;
      text = t('worldlog.singularity', { country: cm.name, wonder: resolveSingularityWonderLabel(item) });
      break;
    }
    case 'nation_submerged': {
      const cm = resolveWorldCountryMeta(item.iso3 || item.actor || item.vars?.actor, lang);
      severityCls = 'chronicle-item--crisis';
      tagHtml = `<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('game.status_submerged'))}</span>`;
      countryHtml = cm.pillHtml;
      text = t('worldlog.submerged', { country: cm.name });
      break;
    }
    case 'nation_dissolved': {
      const cm = resolveWorldCountryMeta(item.iso3 || item.actor || item.vars?.actor, lang);
      severityCls = 'chronicle-item--warn';
      tagHtml = `<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('game.status_dissolved'))}</span>`;
      countryHtml = cm.pillHtml;
      text = t('worldlog.dissolved', { country: cm.name });
      break;
    }
    case 'global_alert': {
      severityCls = 'chronicle-item--crisis';
      tagHtml = `<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('game.crisis_tag'))}</span>`;
      text = item.alertKind === 'nuclear_winter_20'
        ? t('worldlog.alert_nuclear_winter', { level: item.value ?? 20 })
        : t('worldlog.alert_doomsday', { clock: item.value ?? 50 });
      break;
    }
    case 'peer_bankruptcy': {
      const cm = resolveWorldCountryMeta(item.iso3, lang);
      severityCls = 'chronicle-item--warn';
      countryHtml = cm.pillHtml;
      text = t('worldlog.peer_bankrupt', { country: cm.name, count: item.bankruptCount ?? 1 });
      break;
    }
    case 'peer_coup': {
      const cm = resolveWorldCountryMeta(item.iso3, lang);
      severityCls = 'chronicle-item--warn';
      countryHtml = cm.pillHtml;
      text = t('worldlog.peer_coup', {
        country: cm.name,
        faction: t(`faction.${item.factionId}`),
        regime: formatRegimeLabel(item.regime),
      });
      break;
    }
    case 'peer_ultimatum': {
      const cm = resolveWorldCountryMeta(item.iso3, lang);
      severityCls = 'chronicle-item--warn';
      countryHtml = cm.pillHtml;
      text = t('worldlog.peer_ultimatum', {
        country: cm.name,
        faction: t(`faction.${item.factionId}`),
      });
      break;
    }
    case 'peer_scandal': {
      const cm = resolveWorldCountryMeta(item.iso3, lang);
      severityCls = 'chronicle-item--warn';
      countryHtml = cm.pillHtml;
      text = t('worldlog.peer_scandal', { country: cm.name, count: item.ledgerCount ?? 1 });
      break;
    }
    case 'peer_project': {
      const cm = resolveWorldCountryMeta(item.iso3, lang);
      severityCls = 'chronicle-item--gold';
      countryHtml = cm.pillHtml;
      text = t('worldlog.peer_project', {
        country: cm.name,
        project: t(`policy.secretProject.${item.projectId}`),
      });
      break;
    }
    case 'peer_regime': {
      const cm = resolveWorldCountryMeta(item.iso3, lang);
      severityCls = 'chronicle-item--info';
      countryHtml = cm.pillHtml;
      text = t('worldlog.peer_regime', {
        country: cm.name,
        from: formatRegimeLabel(item.from),
        to: formatRegimeLabel(item.to),
      });
      break;
    }
    case 'peer_rank_jump': {
      const cm = resolveWorldCountryMeta(item.iso3, lang);
      const before = Number(item.rankBefore ?? 193);
      const after = Number(item.rankAfter ?? 193);
      const isUp = after < before;
      severityCls = isUp ? 'chronicle-item--gold' : 'chronicle-item--warn';
      countryHtml = cm.pillHtml;
      text = t(isUp ? 'worldlog.peer_rank_up' : 'worldlog.peer_rank_down', {
        country: cm.name,
        from: before,
        to: after,
      });
      break;
    }
    case 'peer_death': {
      const cm = resolveWorldCountryMeta(item.iso3, lang);
      severityCls = 'chronicle-item--crisis';
      countryHtml = cm.pillHtml;
      text = t('worldlog.peer_death', {
        country: cm.name,
        reason: t(getStatusLabelKey(item.reason)),
      });
      break;
    }
    default: {
      if (typeof item.key === 'string' && item.key.length > 0) {
        const rawVars = item.vars && typeof item.vars === 'object' ? item.vars : {};
        const actorIso = item.actor || rawVars.actor || item.iso3 || '';
        const targetIso = item.target || rawVars.target || '';
        const actorMeta = actorIso ? resolveWorldCountryMeta(actorIso, lang) : null;
        const targetMeta = targetIso ? resolveWorldCountryMeta(targetIso, lang) : null;
        if (actorMeta && targetMeta) {
          countryHtml = `${actorMeta.pillHtml}<span class="worldlog-vs" aria-hidden="true">·</span>${targetMeta.pillHtml}`;
        } else if (actorMeta) {
          countryHtml = actorMeta.pillHtml;
        }
        const k = item.key;
        if (k.includes('singularity') || k.includes('bloc_founded') || k.includes('bloc_power_shift')) {
          severityCls = 'chronicle-item--gold';
          tagHtml = `<span class="chronicle-tag chronicle-tag--gold">${escapeHtml(t(k.includes('singularity') ? 'game.cat.tech' : 'hud.bloc'))}</span>`;
        } else if (k.includes('war_nuke')) {
          severityCls = 'chronicle-item--crisis';
          tagHtml = `<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t('game.cat.war'))}</span>`;
        } else if (k.includes('strike') || k.includes('coup') || k.includes('revolt') || k.includes('dissolved') || k.includes('usurp')) {
          severityCls = 'chronicle-item--warn';
          tagHtml = `<span class="chronicle-tag chronicle-tag--crisis">${escapeHtml(t(k.includes('strike') ? 'game.cat.war' : 'hud.bloc'))}</span>`;
        } else {
          severityCls = 'chronicle-item--info';
          tagHtml = `<span class="chronicle-tag chronicle-tag--ambient">${escapeHtml(t('game.cat.diplomacy'))}</span>`;
        }
        const localized = localizeStructuredLogVars(rawVars, lang);
        const translated = t(k, localized);
        text = translated !== k ? translated : (actorMeta?.name || '');
      } else {
        const cm = resolveWorldCountryMeta(item.iso3 || 'UN', lang);
        countryHtml = cm.pillHtml;
        text = cm.name;
      }
      break;
    }
  }

  return buildChronicleCardHtml({
    cls: `${severityCls}${peerCls ? ` ${peerCls}` : ''}`,
    kind: item.kind,
    entrySig,
    extraClass,
    metaHtml: `${yearBadge}${countryHtml}${peerBadge}${tagHtml}`,
    bodyHtml: `<p class="chronicle-text">${escapeHtml(text)}</p>`,
  });
}

function buildEntrySigBase(item) {
  return [
    item.year ?? '',
    item.kind ?? '',
    item.key ?? item.eventId ?? item.cardId ?? item.actionId ?? item.iso3 ?? item.slot ?? item.trackId ?? item.alertKind ?? item.factionId ?? item.projectId ?? '',
    item.actor ?? item.vars?.actor ?? item.attacker ?? item.victor ?? item.from ?? '',
    item.target ?? item.vars?.target ?? item.defender ?? item.loser ?? item.to ?? '',
    item.blocId ?? item.vars?.blocId ?? item.rankAfter ?? item.bankruptCount ?? item.level ?? item.value ?? item.optionKey ?? item.outcome ?? '',
  ].join(':');
}

function attachEntrySigs(itemsChronological) {
  const recent = itemsChronological.slice(-120);
  const counts = new Map();
  const withSigs = recent.map((item) => {
    const base = buildChronicleSigSafe(item);
    const occ = counts.get(base) || 0;
    counts.set(base, occ + 1);
    return { item, sig: `${base}#${occ}` };
  });
  return withSigs.reverse();
}

function buildChronicleSigSafe(item) {
  if (!item || typeof item !== 'object') return 'invalid';
  return buildEntrySigBase(item);
}

function buildDualChronicleLists(st, world) {
  const playerChrono = [];
  const seenHeadlines = new Set();
  const mergedWorld = [];

  for (const item of world?.worldLog || []) {
    if (!item || typeof item !== 'object') continue;
    if (item.kind === 'world_headline') {
      const dKey = `${item.year}:${item.eventId || ''}`;
      if (seenHeadlines.has(dKey)) continue;
      seenHeadlines.add(dKey);
    }
    mergedWorld.push(item);
  }

  for (const item of st?.historyLog || []) {
    if (!item || typeof item !== 'object') continue;
    if (item.kind === 'world_headline') {
      const dKey = `${item.year}:${item.eventId || ''}`;
      if (!seenHeadlines.has(dKey)) {
        seenHeadlines.add(dKey);
        mergedWorld.push(item);
      }
    } else {
      playerChrono.push(item);
    }
  }

  mergedWorld.sort((a, b) => Number(a.year ?? 0) - Number(b.year ?? 0));

  return {
    playerCount: playerChrono.length,
    worldCount: mergedWorld.length,
    playerItems: attachEntrySigs(playerChrono),
    worldItems: attachEntrySigs(mergedWorld),
  };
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

function annotateMoodLegendHtml(html) {
  return String(html || '').replace(
    /(<div class="mood-legend-item"[^>]*>[\s\S]*?data-key="([a-z0-9_]+)"[\s\S]*?<span class="mood-legend-pct">)(?:<bdi[^>]*>)?([^<]*)(?:<\/bdi>)?(<\/span>)/g,
    (_, p1, moodKey, inner, p4) => `${p1}<bdi dir="ltr" data-num-key="moodLegend:${escapeHtml(moodKey)}" data-num-fmt="pct">${inner}</bdi>${p4}`,
  );
}

function buildGameRunBaseKey(vm) {
  const iso3 = vm?.st?.iso3 || 'UN';
  const token = vm?.runToken ?? 0;
  const depth = (vm?.selfStack || []).length;
  return `${iso3}:${token}:${depth}`;
}

function buildGameRunKey(vm, lang = getLang(), dir = getDir(lang)) {
  const iso3 = vm?.st?.iso3 || 'UN';
  const token = vm?.runToken ?? 0;
  const depth = (vm?.selfStack || []).length;
  return `${iso3}:${token}:${lang}:${dir}:${depth}`;
}

function computeCabinetAdviceForVm(st, world, worldCtx) {
  const countryMeta = COUNTRIES_BY_ISO3[st?.iso3] || null;
  const stYear = Number(st?.year);
  const safeCtx = Number.isFinite(stYear)
    ? { ...(worldCtx && typeof worldCtx === 'object' ? worldCtx : {}), year: stYear }
    : (worldCtx || {});
  return buildAllCabinetAdvice(st, safeCtx, { world, countryMeta });
}

function resolveAdvisorTextParams(params) {
  if (!params || typeof params !== 'object') return {};
  let out = null;
  if (typeof params.factionKey === 'string' && params.factionKey) {
    out = { ...(out || params), faction: t(params.factionKey) };
  }
  if (typeof params.synergyKey === 'string' && params.synergyKey) {
    out = { ...(out || params), synergy: t(params.synergyKey) };
  }
  if (typeof params.metricKey === 'string' && params.metricKey) {
    out = { ...(out || params), metric: t(params.metricKey) };
  }
  return out || params;
}

function resolveUiBlockReasonText(model, rec = null) {
  if (rec?.disabledReasonKey) {
    return t(rec.disabledReasonKey, resolveAdvisorTextParams(rec.disabledReasonParams));
  }
  const status = model?.status;
  if (status === 'swiss_cooldown' || (model?.kind === 'swiss' && status === 'cooldown')) {
    const years = Math.max(0, Number(rec?.cooldownRemaining ?? model?.cooldownRemaining ?? 0));
    return t('hud.reason_swiss_cooldown', { years: Number.isFinite(years) ? years : 0 });
  }
  return resolveBlockReasonText(model);
}

function formatLeakDeltaPct(raw) {
  const n = Number(raw ?? 0);
  if (!Number.isFinite(n)) return '0%';
  const rounded = Number(n.toFixed(1));
  const safe = Object.is(rounded, -0) ? 0 : rounded;
  return safe > 0 ? `+${safe}%` : `${safe}%`;
}

function formatPctNumber(raw) {
  const n = Number(raw ?? 0);
  if (!Number.isFinite(n)) return '0';
  const rounded = Number(n.toFixed(1));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function renderAdvisorTradeoffsHtml(tradeoffs) {
  if (!Array.isArray(tradeoffs) || tradeoffs.length === 0) return '';
  const items = [];
  for (const item of tradeoffs) {
    if (!item || typeof item !== 'object') continue;
    if (item.kind === 'metric' && item.metric) {
      const label = shortMetricLabel(`metric.${item.metric}`);
      const signed = formatSignedNumber(item.delta);
      items.push(
        `<span class="advisor-tradeoff-chip is-metric" data-tradeoff-kind="metric">${escapeHtml(label)} <bdi dir="ltr">${escapeHtml(signed)}</bdi></span>`,
      );
    } else if (item.kind === 'faction' && item.factionId) {
      const faction = t(`faction.${item.factionId}`);
      const text = t('advisor.tradeoff.faction_down', { faction });
      items.push(
        `<span class="advisor-tradeoff-chip is-faction${item.strong ? ' is-strong' : ''}" data-tradeoff-kind="faction">${escapeHtml(text)}</span>`,
      );
    } else if (item.kind === 'anti_synergy' && item.synergyId) {
      const synergy = t(`synergy.${item.synergyId}`);
      const text = t('advisor.tradeoff.anti_synergy', { synergy });
      items.push(
        `<span class="advisor-tradeoff-chip is-danger" data-tradeoff-kind="anti_synergy">${escapeHtml(text)}</span>`,
      );
    } else if (item.kind === 'lost_synergy' && item.synergyId) {
      const synergy = t(`synergy.${item.synergyId}`);
      const text = t('advisor.tradeoff.lost_synergy', { synergy });
      items.push(
        `<span class="advisor-tradeoff-chip is-warn" data-tradeoff-kind="lost_synergy">${escapeHtml(text)}</span>`,
      );
    } else if (item.kind === 'leak_prob') {
      const delta = formatLeakDeltaPct(item.deltaPct);
      const pct = formatPctNumber(item.afterPct);
      const text = t('advisor.tradeoff.leak_prob', { delta, pct });
      items.push(
        `<span class="advisor-tradeoff-chip is-warn" data-tradeoff-kind="leak_prob">${escapeHtml(text)}</span>`,
      );
    } else if (item.kind === 'cost') {
      const key = item.currency === 'swiss' ? 'advisor.tradeoff.cost_swiss' : 'advisor.tradeoff.cost_treasury';
      const text = t(key, { amount: item.amount ?? 0 });
      items.push(
        `<span class="advisor-tradeoff-chip is-cost" data-tradeoff-kind="cost">${escapeHtml(text)}</span>`,
      );
    }
  }
  if (items.length === 0) return '';
  return (
    '<div class="advisor-rec__tradeoffs" data-advisor-tradeoffs="1">'
    + `<span class="advisor-tradeoffs__label">${escapeHtml(t('advisor.tradeoff_label'))}</span>`
    + `<div class="advisor-tradeoffs__list">${items.join('')}</div>`
    + '</div>'
  );
}

function renderAdvisorDissentHtml(dissent) {
  if (!dissent || !dissent.key || !dissent.role) return '';
  const roleName = t(`official.${dissent.role}`);
  const labelText = t('advisor.dissent_label', { role: roleName });
  const bodyText = t(dissent.key, resolveAdvisorTextParams(dissent.params));
  return (
    `<div class="advisor-rec__dissent" data-advisor-dissent-role="${escapeHtml(dissent.role)}" data-advisor-dissent-key="${escapeHtml(dissent.key)}">`
    + `<strong class="advisor-dissent__role">${escapeHtml(labelText)}</strong> `
    + `<span class="advisor-dissent__text">${escapeHtml(bodyText)}</span>`
    + '</div>'
  );
}

function resolveAdvisorGoalPillData(goal) {
  const layer = goal?.layer === 'crisis' || goal?.layer === 'warning' ? goal.layer : 'baseline';
  const goalId = goal?.goalId || 'base_balanced_rise';
  const baselineGoalId = goal?.baselineGoalId || goalId;
  const layerLabel = t(`advisor.layer.${layer}`);
  const goalLabel = t(`advisor.goal.${goalId}`);
  const baselineLabel = t(`advisor.goal.${baselineGoalId}`);
  const icon = layer === 'crisis' ? '🚨' : (layer === 'warning' ? '⚠️' : '🎯');
  const text = layer === 'baseline'
    ? t('advisor.goal_pill_baseline', { goal: goalLabel })
    : t('advisor.goal_pill_crisis', { layer: layerLabel, goal: goalLabel, baseline: baselineLabel });
  return { layer, goalId, baselineGoalId, icon, text };
}

function renderAdvisorGoalPillHtml(goal) {
  if (!goal) return '';
  const { layer, goalId, baselineGoalId, icon, text } = resolveAdvisorGoalPillData(goal);
  return (
    `<div class="advisor-goal-pill advisor-goal-pill--${escapeHtml(layer)}" data-hud="advisor-goal-pill" data-goal-layer="${escapeHtml(layer)}" data-goal-id="${escapeHtml(goalId)}" data-baseline-goal-id="${escapeHtml(baselineGoalId)}">`
    + `<span class="advisor-goal-pill__icon" aria-hidden="true">${icon}</span>`
    + `<span class="advisor-goal-pill__text">${escapeHtml(text)}</span>`
    + '</div>'
  );
}

function renderAdvisorDeltaChipHtml(key, val, perYear) {
  const polarity = resolveDeltaPolarity(key, val, {});
  const signed = formatSignedNumber(val);
  const label = shortMetricLabel(`metric.${key}`);
  const text = perYear ? t('hud.per_year', { delta: `${label} ${signed}` }) : `${label} ${signed}`;
  return `<span class="official-bubble__chip advisor-chip is-${escapeHtml(polarity)}">${escapeHtml(text)}</span>`;
}

function renderAdvisorRecCardHtml(rec, idx) {
  const model = rec?.briefModel || {};
  const badgeKey = idx === 0 ? 'advisor.rec_badge' : 'advisor.rec_alt';
  let titleLabel = '';
  let costHtml = '';
  let execLabel = '';
  let execAttrs = 'data-advisor-exec="1"';

  if (rec.kind === 'policy') {
    titleLabel = t(model.labelKey || `policy.${rec.slot}.${rec.optionId}`);
    costHtml = `<span class="advisor-rec__cost">${biDiNum(`${model.pcCost ?? 0} PC`)}</span>`;
    execLabel = t('advisor.exec_policy', { label: titleLabel });
    execAttrs += ` data-exec-kind="policy" data-exec-slot="${escapeHtml(rec.slot)}" data-exec-value="${escapeHtml(rec.optionId)}"`;
  } else if (rec.kind === 'open_draft') {
    const pillar = PILLARS.includes(rec.pillar) ? rec.pillar : 'tech';
    const ctaKey = rec.ctaKey || rec.labelKey || `advisor.cta.open_draft_${pillar}`;
    titleLabel = t(rec.titleKey || `pillar.${pillar}`);
    if (rec.cost && (Number(rec.cost.treasury) > 0 || Number(rec.cost.pc) > 0)) {
      costHtml = `<span class="advisor-rec__cost">${biDiNum(t('draft.cost', { cost: Math.round(Number(rec.cost.treasury || 0)), pc: Number(rec.cost.pc || 0) }))}</span>`;
    }
    execLabel = t(ctaKey, rec.ctaParams || {});
    execAttrs += ` data-exec-kind="open_draft" data-exec-pillar="${escapeHtml(pillar)}"`;
  } else if (rec.kind === 'open_strategic') {
    const tab = rec.tab === 'diplo' ? 'bloc' : (rec.tab === 'military' || rec.tab === 'fiscal' ? rec.tab : 'bloc');
    const ctaKey = rec.ctaKey || rec.labelKey || `advisor.cta.open_action_${tab === 'bloc' ? 'diplo' : tab}`;
    const groupKey = tab === 'bloc' ? 'action.group.diplo' : `action.group.${tab}`;
    titleLabel = t(rec.titleKey || groupKey);
    execLabel = t(ctaKey, rec.ctaParams || {});
    execAttrs += ` data-exec-kind="open_strategic" data-exec-tab="${escapeHtml(tab)}"`;
  } else if (rec.kind === 'tech') {
    const trackLabel = t(model.labelKey || `tech.track.${rec.trackId}`);
    const nextLvl = Number(model.nextLevel ?? (Number(model.level ?? 0) + 1));
    titleLabel = `${trackLabel} Lv.${nextLvl}`;
    costHtml = `<span class="advisor-rec__cost">${biDiNum(`${model.treasuryCost ?? 0} $`)}</span>`;
    execLabel = t('advisor.cta.open_draft_tech');
    execAttrs += ' data-exec-kind="open_draft" data-exec-pillar="tech"';
  } else if (rec.kind === 'swiss') {
    costHtml = `<span class="advisor-rec__cost">${biDiNum(`${model.cost ?? rec.amount ?? 8} S$`)}</span>`;
    if (rec.factionId) {
      const facLabel = t(`faction.${rec.factionId}`);
      titleLabel = facLabel;
      execLabel = t('advisor.exec_swiss_faction', { faction: facLabel });
      execAttrs += ` data-exec-kind="swiss" data-exec-faction="${escapeHtml(rec.factionId)}"`;
    } else {
      titleLabel = t('game.swiss_action');
      execLabel = t('advisor.exec_swiss_auto');
      execAttrs += ' data-exec-kind="swiss"';
    }
  }

  const chips = [];
  if (rec.kind === 'policy') {
    for (const d of model.annualDeltas || []) {
      chips.push(renderAdvisorDeltaChipHtml(d.key, d.value, true));
    }
    if (model.pcRecovery !== null && model.pcRecovery !== undefined) {
      chips.push(`<span class="official-bubble__chip advisor-chip is-pos">${escapeHtml(t('hud.pc_recovery', { val: model.pcRecovery }))}</span>`);
    }
    if (model.taxEfficiency) {
      const cls = model.taxEfficiency.annualDelta >= 0 ? 'is-pos' : 'is-neg';
      chips.push(`<span class="official-bubble__chip advisor-chip ${cls}">${escapeHtml(t('hud.tax_efficiency', { pct: model.taxEfficiency.pct, delta: formatSignedNumber(model.taxEfficiency.annualDelta) }))}</span>`);
    }
    if (model.birthBonus !== null && model.birthBonus !== undefined) {
      chips.push(`<span class="official-bubble__chip advisor-chip is-pos">${escapeHtml(t('hud.birth_bonus', { val: model.birthBonus }))}</span>`);
    }
    if (model.projectDurationYears) {
      chips.push(`<span class="official-bubble__chip advisor-chip">${escapeHtml(t('hud.project_duration', { years: model.projectDurationYears }))}</span>`);
    }
  } else if (rec.kind === 'tech') {
    for (const d of model.passiveDeltas || []) {
      chips.push(renderAdvisorDeltaChipHtml(d.key, d.value, true));
    }
  } else if (rec.kind === 'swiss') {
    for (const d of model.immediateDeltas || []) {
      chips.push(renderAdvisorDeltaChipHtml(d.key, d.value, false));
    }
    if (model.targetFactionId && model.factionGain) {
      chips.push(`<span class="official-bubble__chip advisor-chip is-pos">${escapeHtml(`${t(`faction.${model.targetFactionId}`)} +${model.factionGain}`)}</span>`);
    }
  }

  for (const a of model.factionAffinities || []) {
    const arrows = a.dir === 'up' ? (a.strong ? '↑↑' : '↑') : (a.strong ? '↓↓' : '↓');
    const cls = a.dir === 'up' ? 'is-pos' : 'is-neg';
    chips.push(`<span class="official-bubble__chip advisor-chip ${cls}">${escapeHtml(`${t(`faction.${a.id}`)} ${arrows}`)}</span>`);
  }

  const lines = [];
  for (const s of model.gainedSynergies || []) {
    const cls = s.positive ? 'is-pos' : 'is-neg';
    lines.push(`<div class="official-bubble__line advisor-syn-line ${cls}">${escapeHtml(t('hud.synergy_gain', { name: t(`synergy.${s.id}`) }))}</div>`);
  }
  for (const s of model.lostSynergies || []) {
    const cls = s.positive ? 'is-neg' : 'is-pos';
    lines.push(`<div class="official-bubble__line advisor-syn-line ${cls}">${escapeHtml(t('hud.synergy_lose', { name: t(`synergy.${s.id}`) }))}</div>`);
  }

  const warnSeen = new Set();
  const warnBadges = [];
  const pushWarn = (kind, cls, text) => {
    if (warnSeen.has(kind)) return;
    warnSeen.add(kind);
    warnBadges.push(`<span class="advisor-warn-badge ${cls}" data-advisor-warn="${escapeHtml(kind)}">${escapeHtml(text)}</span>`);
  };
  const emitWarnItem = (w) => {
    if (w.kind === 'reset_secret') {
      const pct = w.pct ?? model.resetProgressPct ?? 0;
      if (pct > 0) pushWarn('reset_secret', 'is-warn', t('hud.project_reset_pct', { pct }));
    } else if (w.kind === 'nuke_ledger') {
      pushWarn('nuke_ledger', 'is-warn', t('hud.nuke_ledger_warn'));
    } else if (w.kind === 'regime_pain') {
      const years = w.years ?? model.transitionPain?.years ?? 3;
      const painList = (model.transitionPain?.deltas || [])
        .map((d) => `${shortMetricLabel(`metric.${d.key}`)} ${formatSignedNumber(d.value)}`)
        .join(' · ');
      pushWarn('regime_pain', 'is-neg', t('hud.pain_summary', { years, deltas: painList }));
    } else if (w.kind === 'scandal_risk') {
      pushWarn('scandal_risk', 'is-warn', t('advisor.warn_scandal_prob', { pct: w.pct ?? 0 }));
    }
  };
  for (const w of rec.warnings || []) emitWarnItem(w);
  if (model.resetProgressPct > 0) emitWarnItem({ kind: 'reset_secret', pct: model.resetProgressPct });
  if (model.logsNukeLedger) emitWarnItem({ kind: 'nuke_ledger' });
  if (model.transitionPain?.deltas?.length) emitWarnItem({ kind: 'regime_pain', years: model.transitionPain.years });

  const stanceHtml = (rec.stance === 'cautious' || rec.stance === 'bold')
    ? `<span class="advisor-rec__stance is-${escapeHtml(rec.stance)}" data-advisor-stance="${escapeHtml(rec.stance)}">${escapeHtml(t(`advisor.stance.${rec.stance}`))}</span>`
    : '';
  const tradeoffsHtml = renderAdvisorTradeoffsHtml(rec.tradeoffs);
  const dissentHtml = renderAdvisorDissentHtml(rec.dissent);

  const rawCd = Number(rec.cooldownRemaining ?? model.cooldownRemaining ?? 0);
  const cooldownRemaining = Number.isFinite(rawCd) ? Math.max(0, rawCd) : 0;
  const isSwissCooldown = rec.kind === 'swiss'
    && (model.status === 'cooldown' || (rec.executable === false && cooldownRemaining > 0));
  const cooldownPillHtml = isSwissCooldown
    ? `<span class="pill-badge pill-badge--warn advisor-cooldown-pill" data-advisor-cooldown="${escapeHtml(cooldownRemaining)}">${escapeHtml(t('policy.swiss_cooldown_badge', { years: cooldownRemaining }))}</span>`
    : '';

  const isNavCta = rec.kind === 'open_draft' || rec.kind === 'open_strategic';
  const executable = isNavCta
    ? rec.executable !== false
    : Boolean(rec.executable && model.status === 'ready' && !isSwissCooldown);
  const blockCode = isNavCta ? (executable ? '' : (rec.disabledReasonKey || 'blocked')) : (isSwissCooldown ? 'swiss_cooldown' : (model.status || ''));
  const reasonText = executable
    ? ''
    : (isSwissCooldown && !rec.disabledReasonKey
      ? t('advisor.swiss_cooldown', { years: cooldownRemaining })
      : resolveUiBlockReasonText(model, rec));
  const blockAttr = executable ? '' : ` aria-disabled="true" data-block-reason="${escapeHtml(blockCode)}"`;
  const btnCls = `dq-btn ${executable ? 'dq-btn--primary' : 'dq-btn--ghost is-disabled'} advisor-exec-btn`;

  return (
    `<div class="advisor-rec-card" data-advisor-rec-idx="${idx}">`
    + '<div class="advisor-rec__head">'
    + `<span class="advisor-rec__badge">${escapeHtml(t(badgeKey))}</span>`
    + stanceHtml
    + `<strong class="advisor-rec__title">${escapeHtml(titleLabel)}</strong>`
    + cooldownPillHtml
    + costHtml
    + '</div>'
    + (chips.length > 0 ? `<div class="advisor-rec__chips">${chips.join('')}</div>` : '')
    + (lines.length > 0 ? `<div class="advisor-rec__synergies">${lines.join('')}</div>` : '')
    + tradeoffsHtml
    + (warnBadges.length > 0 ? `<div class="advisor-rec__warnings">${warnBadges.join('')}</div>` : '')
    + dissentHtml
    + (reasonText ? `<div class="advisor-rec__reason" data-block-reason="${escapeHtml(blockCode)}">${escapeHtml(reasonText)}</div>` : '')
    + `<button type="button" class="${btnCls}" ${execAttrs}${blockAttr}>⚡ ${escapeHtml(execLabel)}</button>`
    + '</div>'
  );
}

function renderAdvisorPopoverBodyHtml(st, advisorData, role) {
  if (!role || !ADVISOR_ROLES.includes(role)) return '';
  const advice = advisorData?.byRole?.[role];
  if (!advice) return '';
  const goal = advice.goal || advisorData?.goal || null;
  const layer = goal?.layer === 'crisis' || goal?.layer === 'warning' ? goal.layer : 'baseline';
  const variant = resolveOfficialVariant(st);
  const portraitUrl = getOfficialPortraitUrl(role, variant);
  const roleLabel = t(`official.${role}`);
  const closeLabel = escapeHtml(t('ui.close'));

  const goalHtml = goal
    ? (
      '<div class="advisor-popover__goal">'
      + `<div class="advisor-goal-row"><span class="advisor-goal-row__label">${escapeHtml(t('advisor.goal_label'))}</span>`
      + `<span class="advisor-layer-tag is-${escapeHtml(layer)}">${escapeHtml(t(`advisor.layer.${layer}`))}</span>`
      + `<strong data-advisor-goal="${escapeHtml(goal.goalId)}">${escapeHtml(t(`advisor.goal.${goal.goalId}`))}</strong></div>`
      + (goal.goalId !== goal.baselineGoalId
        ? `<div class="advisor-goal-row advisor-goal-row--base"><span class="advisor-goal-row__label">${escapeHtml(t('advisor.baseline_label'))}</span><span data-advisor-baseline="${escapeHtml(goal.baselineGoalId)}">${escapeHtml(t(`advisor.goal.${goal.baselineGoalId}`))}</span></div>`
        : '')
      + '</div>'
    )
    : '';

  const mc = advice.metricChip;
  const metricChipHtml = mc
    ? `<div class="advisor-metric-chip" data-hud="advisor-metric-chip">${escapeHtml(t('advisor.margin_chip', { metric: t(mc.metricKey), val: mc.val, cliff: mc.cliff, margin: mc.margin }))}</div>`
    : '';

  const diagText = t(advice.diagnosisKey, resolveAdvisorTextParams(advice.diagnosisParams));
  const recs = Array.isArray(advice.recommendations) ? advice.recommendations : [];
  const bodyHtml = recs.length > 0
    ? `<div class="advisor-recs">${recs.map((rec, i) => renderAdvisorRecCardHtml(rec, i)).join('')}</div>`
    : (advice.holdKey
      ? `<div class="advisor-hold-box" data-advisor-hold="${escapeHtml(advice.holdKey)}">${escapeHtml(t(advice.holdKey, resolveAdvisorTextParams(advice.holdParams)))}</div>`
      : '');

  return (
    '<div class="advisor-popover__head">'
    + `<span class="advisor-popover__avatar"><img src="${escapeHtml(portraitUrl)}" width="36" height="48" alt="${escapeHtml(roleLabel)}" /></span>`
    + '<div class="advisor-popover__title">'
    + `<div class="advisor-popover__name-row"><strong class="advisor-popover__role">${escapeHtml(roleLabel)}</strong>`
    + `<span class="advisor-urgency-badge is-${escapeHtml(advice.urgency)}">${escapeHtml(t(`advisor.urgency.${advice.urgency}`))}</span></div>`
    + `<span class="advisor-popover__domain" data-advisor-domain="${escapeHtml(advice.domainKey)}">${escapeHtml(t(advice.domainKey))}</span>`
    + '</div>'
    + `<button type="button" class="dq-btn dq-btn--ghost advisor-popover-close" data-action="close-advisor-popover" aria-label="${closeLabel}" title="${closeLabel}">×</button>`
    + '</div>'
    + goalHtml
    + metricChipHtml
    + `<p class="advisor-popover__diag" data-advisor-diag="${escapeHtml(advice.diagnosisKey)}">${escapeHtml(diagText)}</p>`
    + bodyHtml
  );
}

function renderAdvisorPopoverHtml(st, advisorData, activeRole = null) {
  const safeRole = ADVISOR_ROLES.includes(activeRole) ? activeRole : null;
  const inner = safeRole ? renderAdvisorPopoverBodyHtml(st, advisorData, safeRole) : '';
  return (
    `<div id="cabinet-advisor-popover" class="advisor-popover panel-card" data-hud="advisor-popover" data-advisor-open-role="${escapeHtml(safeRole || '')}" role="region" aria-label="${escapeHtml(t('advisor.panel_aria'))}" style="--advisor-anchor-y:28px;"${safeRole ? '' : ' hidden'}>${inner}</div>`
  );
}

function renderGameScreen(vm, opts = {}) {
  const st = vm.st;
  const world = vm.world || {};
  const lang = getLang();
  const dir = getDir(lang);
  const runKey = buildGameRunKey(vm, lang, dir);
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
  const sfxEnabled = vm.sfxEnabled !== undefined ? Boolean(vm.sfxEnabled) : isSfxEnabled();
  const swissModel = buildSwissBriefModel(st, null, 8);
  const swissBlocked = swissModel.status !== 'ready';
  const swissBlockReason = swissModel.status === 'cooldown'
    ? 'swiss_cooldown'
    : (swissBlocked ? swissModel.status : '');
  const swissCdYears = swissModel.cooldownRemaining;

  const experienceBanner = (vm.selfStack && vm.selfStack.length > 0)
    ? `<div class="experience-banner"><span>🧭 ${escapeHtml(t('game.experience_banner', { country, year }))}</span><button type="button" class="dq-btn dq-btn--gold" data-action="exit-experience">← ${escapeHtml(t('end.return_self'))}</button></div>`
    : '';

  const speedButtons = [1, 2, 4, 8].map((sp) => {
    const isSelected = Number(vm.speed) === sp;
    const cls = isSelected && !vm.paused ? 'dq-btn dq-btn--primary' : 'dq-btn dq-btn--ghost';
    return `<button type="button" class="${cls}" data-speed="${sp}" aria-pressed="${isSelected ? 'true' : 'false'}">${escapeHtml(t('ui.speed_x', { speed: sp }))}</button>`;
  }).join('');

  const { playerCount, worldCount, playerItems, worldItems } = buildDualChronicleLists(st, world);
  const playerChronicleHtml = playerItems.length > 0
    ? playerItems.map(({ item, sig }) => formatChronicleItem(item, country, lang, sig)).join('')
    : `<div class="chronicle-empty">${escapeHtml(t('game.chronicle_empty'))}</div>`;
  const worldChronicleHtml = worldItems.length > 0
    ? worldItems.map(({ item, sig }) => formatWorldLogItem(item, lang, country, sig)).join('')
    : `<div class="chronicle-empty">${escapeHtml(t('game.world_chronicle_empty'))}</div>`;

  const media = resolveMediaBarStrings(vm.pendingMedia, st);
  const mediaSig = `${media.state}\n${media.market}\n${media.tabloid}`;

  const rankBadgeHtml = renderTokenizedText(
    'game.rank_badge',
    { power: '__POWER_TOKEN__', prosperity: '__PROSP_TOKEN__' },
    {
      __POWER_TOKEN__: `<bdi dir="ltr" data-num-key="powerRank" data-num-fmt="int">${powerRank}</bdi>`,
      __PROSP_TOKEN__: `<bdi dir="ltr" data-num-key="prosperityRank" data-num-fmt="int">${prospRank}</bdi>`,
    },
  );

  const worldMapModel = buildWorldMapModel(world, st.iso3, opts.worldMapRankMode || vm.worldMapRankMode || 'power');
  const worldMapHtml = buildWorldMapPanelHtml(worldMapModel, { embedded: true });
  const advisorData = opts.advisorData || computeCabinetAdviceForVm(st, world, worldCtx);
  const shakeFlags = opts.shakeFlags || {};
  const activeAdvisorRole = ADVISOR_ROLES.includes(opts.activeAdvisorRole) ? opts.activeAdvisorRole : null;
  const advisorPopoverHtml = renderAdvisorPopoverHtml(st, advisorData, activeAdvisorRole);

  return (
    `<div class="screen-game" data-run-key="${escapeHtml(runKey)}" dir="${escapeHtml(dir)}">`
    + experienceBanner
    + '<header class="topbar">'
    + '<div class="topbar-group">'
    + `<div class="flag-badge"><img class="flag-icon" src="assets/flags/${escapeHtml((st.iso2 || 'un').toLowerCase())}.svg" alt="${escapeHtml(country)}" /><span>${escapeHtml(country)}</span></div>`
    + `<span class="pill-badge"><bdi dir="ltr" data-num-key="year" data-num-fmt="year_label">${escapeHtml(t('ui.year_label', { year }))}</bdi></span>`
    + `<span class="pill-badge" data-hud="era-badge" data-era-key="${escapeHtml(eraKey)}">${renderSpriteHtml('icons_tech_status', eraSpriteKey, 16)} ${escapeHtml(t(eraKey))}</span>`
    + `<span class="pill-badge" data-hud="regime-badge" data-regime-key="${escapeHtml(regimeKey)}">${renderSpriteHtml('icons_actions', regimeKey, 16)} ${escapeHtml(t(`policy.regimeTrack.${regimeKey}`))}</span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'crown', 16)} ${rankBadgeHtml}</span>`
    + '</div>'
    + '<div class="topbar-group">'
    + `<button type="button" class="dq-btn dq-btn--ghost" data-action="toggle-pause" aria-pressed="${vm.paused ? 'true' : 'false'}">${escapeHtml(t(vm.paused ? 'ui.play' : 'ui.pause'))}</button>`
    + speedButtons
    + `<button type="button" class="dq-btn dq-btn--ghost" data-action="step-choice">⏩ ${escapeHtml(t('ui.skip_next'))}</button>`
    + `<button type="button" class="dq-btn ${vm.autoMode ? 'dq-btn--gold' : 'dq-btn--ghost'}" data-action="toggle-auto">🤖 ${escapeHtml(t('ui.auto_rule'))}</button>`
    + buildLangSelectHtml(lang)
    + `<button id="btn-fx" type="button" class="dq-btn dq-btn--ghost" data-action="toggle-fx" aria-pressed="${fxEnabled ? 'true' : 'false'}">${escapeHtml(t(fxEnabled ? 'ui.theme_fx_on' : 'ui.theme_fx_off'))}</button>`
    + `<button id="btn-sfx" type="button" class="dq-btn dq-btn--ghost" data-action="toggle-sfx" aria-pressed="${sfxEnabled ? 'true' : 'false'}">${escapeHtml(t(sfxEnabled ? 'ui.theme_sfx_on' : 'ui.theme_sfx_off'))}</button>`
    + `<button type="button" class="dq-btn dq-btn--ghost" data-action="toggle-motion">${escapeHtml(t(reduced ? 'ui.reduced_motion_on' : 'ui.reduced_motion_off'))}</button>`
    + '</div>'
    + '</header>'
    + '<main class="app-shell app-shell--game game-layout">'
    + `<aside class="game-col game-col--left sidebar-stack" aria-label="${escapeHtml(t('game.col_left_title'))}">`
    + `<div class="game-col-kicker">${escapeHtml(t('game.col_left_title'))}</div>`
    + '<section class="panel-card resident-block" data-hud="resources-panel">'
    + `<div class="panel-title"><span>💼 ${escapeHtml(t('game.resources_group'))}</span><span class="pill-badge"><bdi dir="ltr" data-num-key="secretLedgerCount" data-num-fmt="secret_ledger_count">${escapeHtml(t('game.secret_ledger_count', { count: (st.secretLedger || []).length }))}</bdi></span></div>`
    + '<div class="resource-trio">'
    + `<div class="resource-cell"><i>${escapeHtml(t('metric.treasury'))}</i><b>${renderSpriteHtml('icons_metrics', 'treasury', 16)} <bdi dir="ltr" data-num-key="treasury">${Math.round(st.treasury ?? 0)}</bdi></b></div>`
    + `<div class="resource-cell"><i>${escapeHtml(t('metric.pc'))}</i><b>${renderSpriteHtml('icons_metrics', 'pc', 16)} <bdi dir="ltr" data-num-key="pc">${Math.round(st.pc ?? 0)}</bdi></b></div>`
    + `<div class="resource-cell"><i>${escapeHtml(t('metric.swissFund'))}</i><b>${renderSpriteHtml('icons_metrics', 'swissFund', 16)} <bdi dir="ltr" data-num-key="swissFund">${Math.round(st.swissFund ?? 0)}</bdi></b></div>`
    + '</div>'
    + `<div class="pill-row" data-hud="resource-debt-row"><span class="pill-badge${debtRatioPct >= 100 ? ' is-debt-danger' : ''}" data-hud="debt-badge">${renderSpriteHtml('icons_metrics', 'debt', 14)} ${escapeHtml(t('metric.debtRatio'))} <bdi dir="ltr" data-num-key="debtRatio" data-num-fmt="pct">${debtRatioPct}%</bdi></span>${Number(st.bankruptCount ?? 0) > 0 ? `<span class="pill-badge pill-badge--danger" data-hud="bankrupt-badge"><bdi dir="ltr" data-num-key="bankruptCount" data-num-fmt="bankrupt_badge">${escapeHtml(t('game.bankrupt_badge', { count: st.bankruptCount }))}</bdi></span>` : ''}</div>`
    + `<div class="swiss-action-row"><div class="swiss-action-bar"><button type="button" class="dq-btn dq-btn--ghost${swissBlocked ? ' is-disabled' : ''}" data-action="spend-swiss"${swissBlocked ? ` aria-disabled="true" data-block-reason="${escapeHtml(swissBlockReason)}"` : ''}>🕶️ ${escapeHtml(t('game.swiss_action'))}</button><span class="pill-badge pill-badge--warn swiss-cooldown-badge" data-hud="swiss-cooldown-badge"${swissCdYears > 0 ? '' : ' hidden'}>${swissCdYears > 0 ? escapeHtml(t('policy.swiss_cooldown_badge', { years: swissCdYears })) : ''}</span></div><small class="muted-text">${escapeHtml(t('game.swiss_action_desc'))}</small></div>`
    + '</section>'
    + renderMetricsBlock(st, world)
    + renderFactionsBlock(st)
    + '</aside>'
    + `<section class="game-col game-col--center chronicle-stack" aria-label="${escapeHtml(t('game.col_center_title'))}">`
    + `<div class="game-col-kicker">${escapeHtml(t('game.col_center_title'))}</div>`
    + '<div class="panel-card scene-panel">'
    + `<div class="scene-banner-stage" data-hud="scene-stage">${renderSceneBannerStageHtml(vm, st, worldCtx, country)}</div>`
    + '<div class="pill-row macro-pills">'
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'economy', 14)} ${escapeHtml(t('metric.gdp'))}: <bdi dir="ltr" data-num-key="gdp" data-num-fmt="compact_usd">$${escapeHtml(formatCompactNumber(st.gdp))}</bdi></span>`
    + `<span class="pill-badge">${escapeHtml(t('metric.gdpPpp'))}: <bdi dir="ltr" data-num-key="gdpPpp" data-num-fmt="compact_usd">$${escapeHtml(formatCompactNumber(st.gdpPpp))}</bdi></span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'pop', 14)} ${escapeHtml(t('metric.pop'))}: <bdi dir="ltr" data-num-key="pop" data-num-fmt="compact">${escapeHtml(formatCompactNumber(st.pop))}</bdi></span>`
    + `<span class="pill-badge">${escapeHtml(t('metric.le'))}: <bdi dir="ltr" data-num-key="le">${Math.round(st.le ?? 70)}</bdi></span>`
    + '</div>'
    + renderYearProgressHtml(vm, st)
    + '</div>'
    + renderQuickPolicyStrip(st, opts.activePolicyMenu || null, world)
    + '<section class="chronicle-dual-grid" data-hud="chronicle-dual-grid">'
    + '<section class="panel-card chronicle-panel chronicle-panel--player" data-hud="chronicle-player">'
    + `<div class="panel-title"><span>📜 ${escapeHtml(t('game.chronicle_group'))}</span><span class="pill-badge"><bdi dir="ltr" data-num-key="chroniclePlayerCount" data-num-fmt="chronicle_count">${escapeHtml(t('game.chronicle_count', { count: playerCount }))}</bdi></span></div>`
    + `<div class="chronicle-list chronicle-list--player dq-scroll" data-chronicle-scroll="player">${playerChronicleHtml}</div>`
    + '</section>'
    + '<section class="panel-card chronicle-panel chronicle-panel--world" data-hud="chronicle-world">'
    + `<div class="panel-title"><span>🌐 ${escapeHtml(t('game.world_chronicle_group'))}</span><span class="pill-badge"><bdi dir="ltr" data-num-key="chronicleWorldCount" data-num-fmt="chronicle_count">${escapeHtml(t('game.chronicle_count', { count: worldCount }))}</bdi></span></div>`
    + `<div class="chronicle-list chronicle-list--world dq-scroll" data-chronicle-scroll="world">${worldChronicleHtml}</div>`
    + '</section>'
    + '</section>'
    + '<section class="panel-card game-media-section" data-hud="media-section">'
    + `<div class="game-media-title">${escapeHtml(t('game.media_strip_title'))}</div>`
    + `<div class="game-media-bar" data-media-sig="${escapeHtml(mediaSig)}">`
    + `<div class="newspaper-media-card" data-media-slot="state"><div class="newspaper-media-outlet">${escapeHtml(t('media.state'))}</div><div class="media-card-text">${escapeHtml(media.state)}</div></div>`
    + `<div class="newspaper-media-card" data-media-slot="market"><div class="newspaper-media-outlet">${escapeHtml(t('media.market'))}</div><div class="media-card-text">${escapeHtml(media.market)}</div></div>`
    + `<div class="newspaper-media-card" data-media-slot="tabloid"><div class="newspaper-media-outlet">${escapeHtml(t('media.tabloid'))}</div><div class="media-card-text">${escapeHtml(media.tabloid)}</div></div>`
    + '</div>'
    + '</section>'
    + worldMapHtml
    + '</section>'
    + `<aside class="game-col game-col--right" aria-label="${escapeHtml(t('game.col_right_title'))}">`
    + `<div class="game-col-kicker">${escapeHtml(t('game.col_right_title'))}</div>`
    + '<section class="panel-card mood-wall-panel" data-hud="mood-wall-panel">'
    + `<div class="panel-title"><span>🎭 ${escapeHtml(t('game.mood_wall_title'))}</span></div>`
    + renderAdvisorGoalPillHtml(advisorData.goal)
    + annotateMoodLegendHtml(renderCabinetMoodStrip(st, worldCtx, {
      openPublicGrid: false,
      advisorData,
      activeAdvisorRole,
      shakeFlags,
      popoverHtml: advisorPopoverHtml,
    }))
    + '</section>'
    + renderPeersMiniBar(vm.peers, world)
    + renderCenturyGridHtml(st)
    + '</aside>'
    + '</main>'
    + '</div>'
  );
}

function formatSignedNum(val) {
  const n = Number(val ?? 0);
  if (!Number.isFinite(n) || n === 0) return '0';
  return n > 0 ? `+${n}` : `${n}`;
}

function formatRankDeltaBadge(delta) {
  const n = Number(delta ?? 0);
  if (!Number.isFinite(n) || n === 0) {
    return `<span class="rank-delta rank-delta--flat">${escapeHtml(t('end.delta_flat'))}</span>`;
  }
  if (n > 0) {
    return `<span class="rank-delta rank-delta--up">${biDiNum(`▲${n}`)}</span>`;
  }
  return `<span class="rank-delta rank-delta--down">${biDiNum(`▼${Math.abs(n)}`)}</span>`;
}

function getStatusLabelKey(status) {
  if (!status || status === 'active') return 'game.status_active';
  if (status === 'annexed' || status === 'fallen') return 'game.status_fallen';
  if (status === 'nuked') return 'game.status_nuked';
  if (status === 'submerged') return 'game.status_submerged';
  return 'game.status_dissolved';
}

function formatRegimeLabel(regime) {
  const key = `policy.regimeTrack.${regime || 'parliament'}`;
  const label = t(key);
  return label === key ? String(regime || 'parliament') : label;
}

function renderEndSummaryStrip(fullRankings, world, lang) {
  const holders = [];
  const agiIso = world?.singularityHolders?.agi;
  const supIso = world?.singularityHolders?.superhuman;
  if (agiIso) {
    const c = COUNTRIES_BY_ISO3[agiIso];
    holders.push(`${countryName(c?.iso2 || agiIso, lang)} (${t('end.badge_singularity_agi')})`);
  }
  if (supIso) {
    const c = COUNTRIES_BY_ISO3[supIso];
    holders.push(`${countryName(c?.iso2 || supIso, lang)} (${t('end.badge_singularity_superhuman')})`);
  }
  const holderStr = holders.length > 0 ? holders.join(' · ') : t('end.summary_singularity_none');
  const nucLevel = Math.round(Number(world?.nuclearWinter ?? 0));

  return (
    '<div class="end-summary-strip" role="region">'
    + `<span class="pill-badge end-sum-pill"><bdi dir="ltr" data-num-key="endSurvived" data-num-fmt="summary_survived" data-num-target="${fullRankings.totalActive}">${escapeHtml(t('end.summary_survived', { active: fullRankings.totalActive }))}</bdi></span>`
    + `<span class="pill-badge end-sum-pill${fullRankings.totalFallen > 0 ? ' pill-badge--warn' : ''}"><bdi dir="ltr" data-num-key="endFallen" data-num-fmt="summary_fallen" data-num-target="${fullRankings.totalFallen}">${escapeHtml(t('end.summary_fallen', { fallen: fullRankings.totalFallen }))}</bdi></span>`
    + `<span class="pill-badge end-sum-pill${nucLevel >= 20 ? ' pill-badge--danger' : ''}"><bdi dir="ltr" data-num-key="endNuclear" data-num-fmt="summary_nuclear" data-num-target="${nucLevel}">${escapeHtml(t('end.summary_nuclear', { level: nucLevel }))}</bdi></span>`
    + `<span class="pill-badge end-sum-pill">${escapeHtml(t('end.summary_singularity', { holders: holderStr }))}</span>`
    + `<span class="pill-badge end-sum-pill"><bdi dir="ltr" data-num-key="endContinentRank" data-num-fmt="summary_continent_rank" data-num-target="${fullRankings.continentRank}" data-num-total="${fullRankings.continentTotal}">${escapeHtml(t('end.summary_continent_rank', { rank: fullRankings.continentRank, total: fullRankings.continentTotal }))}</bdi></span>`
    + `<span class="pill-badge end-sum-pill"><bdi dir="ltr" data-num-key="endSizePct" data-num-fmt="summary_size_pct" data-num-target="${fullRankings.sizeGroupPercentile}">${escapeHtml(t('end.summary_size_pct', { pct: fullRankings.sizeGroupPercentile }))}</bdi></span>`
    + '</div>'
  );
}

function renderEndReviewPanel(review) {
  const overallCls = String(review.overallGrade || 'B').toLowerCase();
  const arcLabel = review.arcKey ? t(review.arcKey) : '';
  const deltaHtml = formatRankDeltaBadge(review.rankDelta);

  const gradesHtml = (review.grades || []).map((g) => {
    const gCls = String(g.grade || 'B').toLowerCase();
    const score = Math.max(0, Math.min(100, Math.round(Number(g.score ?? 0))));
    return (
      `<div class="review-grade-card" data-grade-dim="${escapeHtml(g.id)}" data-grade="${escapeHtml(g.grade)}">`
      + '<div class="review-grade-head">'
      + `<span class="review-grade-label">${escapeHtml(t(g.labelKey))}</span>`
      + `<span class="grade-badge grade-badge--${escapeHtml(gCls)}">${biDiNum(g.grade)}</span>`
      + '</div>'
      + `<div class="review-grade-bar-row"><div class="dq-bar"><div class="dq-bar__fill" data-bar-key="reviewGrade:${escapeHtml(g.id)}" style="--bar-pct:${score}%;"></div></div><span class="review-grade-score"><bdi dir="ltr" data-num-key="reviewScore:${escapeHtml(g.id)}" data-num-target="${score}">${score}</bdi></span></div>`
      + `<p class="review-grade-comment">${escapeHtml(t(g.commentKey, g.params || {}))}</p>`
      + '</div>'
    );
  }).join('');

  const tpItems = Array.isArray(review.turningPoints) ? review.turningPoints : [];
  const tpListHtml = tpItems.length > 0
    ? `<ul class="review-tp-list">${tpItems.map((tp) => {
        const rawParams = tp?.params && typeof tp.params === 'object' ? tp.params : {};
        const tpParams = typeof rawParams.projectKey === 'string' && rawParams.projectKey
          ? { ...rawParams, project: t(rawParams.projectKey) }
          : rawParams;
        return `<li class="review-tp-item" data-tp-kind="${escapeHtml(tp.kind)}"><span class="review-tp-year">${biDiNum(tp.year)}</span><span class="review-tp-text">${escapeHtml(t(tp.labelKey, tpParams))}</span></li>`;
      }).join('')}</ul>`
    : `<p class="muted-text">${escapeHtml(t('end.review_turning_points_empty'))}</p>`;

  const ps = review.peerSummary || { total: 0, survived: 0, aheadCount: 0, avgRankDelta: 0 };
  const peerStatHtml = ps.total > 0
    ? `<div class="pill-row review-peer-stat-row"><span class="pill-badge">${biDiNum(t('end.review_peers_stat', { survived: ps.survived, total: ps.total, ahead: ps.aheadCount, avgDelta: formatSignedNum(ps.avgRankDelta) }))}</span></div>`
    : '';

  const oneLiner = review.posterOneLinerKey
    ? t(review.posterOneLinerKey, review.posterOneLinerParams || {})
    : '';

  const sectionsHtml = (review.sections || []).map((sec) => {
    const title = t(sec.titleKey);
    const body = t(sec.bodyKey, sec.params || {});
    if (sec.id === 'turning_points') {
      return (
        '<article class="review-card review-card--wide" data-review-section="turning_points">'
        + `<h4>${escapeHtml(title)}</h4>`
        + `<p class="review-card-body">${escapeHtml(body)}</p>`
        + tpListHtml
        + '</article>'
      );
    }
    if (sec.id === 'scorecard') {
      return (
        '<article class="review-card review-card--wide" data-review-section="scorecard">'
        + `<h4>${escapeHtml(title)}</h4>`
        + `<p class="review-card-body">${escapeHtml(body)}</p>`
        + `<div class="review-grades-grid">${gradesHtml}</div>`
        + '</article>'
      );
    }
    if (sec.id === 'peers') {
      return (
        '<article class="review-card review-card--wide" data-review-section="peers">'
        + `<h4>${escapeHtml(title)}</h4>`
        + `<p class="review-card-body">${escapeHtml(body)}</p>`
        + peerStatHtml
        + '</article>'
      );
    }
    if (sec.id === 'verdict') {
      return (
        '<article class="review-card review-card--wide review-verdict-card" data-review-section="verdict">'
        + `<h4>${escapeHtml(title)}</h4>`
        + `<p class="review-verdict-body">${escapeHtml(body)}</p>`
        + (oneLiner && oneLiner !== review.posterOneLinerKey ? `<blockquote class="review-verdict-oneliner">“${escapeHtml(oneLiner)}”</blockquote>` : '')
        + '</article>'
      );
    }
    return (
      `<article class="review-card" data-review-section="${escapeHtml(sec.id)}">`
      + `<h4>${escapeHtml(title)}</h4>`
      + `<p class="review-card-body">${escapeHtml(body)}</p>`
      + '</article>'
    );
  }).join('');

  return (
    '<section class="end-section end-review-panel">'
    + '<div class="end-review-header">'
    + '<div class="end-review-title-group">'
    + `<h3>${escapeHtml(t('end.review_title'))}</h3>`
    + '<div class="pill-row">'
    + (arcLabel ? `<span class="pill-badge">${escapeHtml(arcLabel)}</span>` : '')
    + `<span class="pill-badge">${deltaHtml}</span>`
    + '</div>'
    + '</div>'
    + '<div class="end-overall-grade">'
    + `<span class="end-overall-grade-label">${escapeHtml(t('end.review_overall_grade'))}</span>`
    + `<span class="grade-badge grade-badge--lg grade-badge--${escapeHtml(overallCls)}">${biDiNum(review.overallGrade)}</span>`
    + '</div>'
    + '</div>'
    + `<div class="review-sections-grid">${sectionsHtml}</div>`
    + '</section>'
  );
}

function computeVisibleRankingSlice(rankingRes, state) {
  const rows = rankingRes.rows || [];
  const total = rows.length;
  const hasQuery = String(state.query || '').trim().length > 0;
  if (hasQuery || state.viewMode === 'all') {
    return {
      slice: rows,
      total,
      countText: t('end.showing_count', { shown: rows.length, total }),
    };
  }
  if (state.viewMode === 'window' && rankingRes.playerIndex >= 0) {
    const start = Math.max(0, rankingRes.playerIndex - 5);
    const end = Math.min(total, rankingRes.playerIndex + 6);
    const slice = rows.slice(start, end);
    return {
      slice,
      total,
      countText: t('end.showing_window', { shown: slice.length, total }),
    };
  }
  const slice = rows.slice(0, 20);
  return {
    slice,
    total,
    countText: t('end.showing_count', { shown: slice.length, total }),
  };
}

function renderEndRankingTableHtml(rankingRes, state) {
  const { slice } = computeVisibleRankingSlice(rankingRes, state);
  if (slice.length === 0) {
    return `<div class="end-rank-empty">${escapeHtml(t('end.no_ranking_matches'))}</div>`;
  }
  const sortBy = state.sortBy || 'power';
  const colCls = (dim) => (sortBy === dim ? ' is-sorted-col' : '');

  const rowsHtml = slice.map((r) => {
    const badges = [
      r.isPlayer ? `<span class="rank-badge rank-badge--player">${escapeHtml(t('end.badge_player'))}</span>` : '',
      r.isPeer ? `<span class="rank-badge rank-badge--peer">${escapeHtml(t('end.badge_peer'))}</span>` : '',
      r.singularityTrack === 'agi' ? `<span class="rank-badge rank-badge--sing">${escapeHtml(t('end.badge_singularity_agi'))}</span>` : '',
      r.singularityTrack === 'superhuman' ? `<span class="rank-badge rank-badge--sing">${escapeHtml(t('end.badge_singularity_superhuman'))}</span>` : '',
    ].filter(Boolean).join('');

    const isFallen = r.status && r.status !== 'active';
    const rowCls = [
      'rank-row',
      r.isPlayer ? 'is-player' : '',
      r.isPeer ? 'is-peer' : '',
      isFallen ? 'is-fallen' : '',
    ].filter(Boolean).join(' ');

    return (
      `<tr class="${rowCls}" data-iso3="${escapeHtml(r.iso3)}">`
      + `<td class="rank-cell rank-cell--rank" data-label="${escapeHtml(t('end.col.rank'))}">${biDiNum(`#${r.globalRank}`)}</td>`
      + `<td class="rank-cell rank-cell--delta" data-label="${escapeHtml(t('end.col.delta'))}">${formatRankDeltaBadge(r.rankDelta)}</td>`
      + `<td class="rank-cell rank-cell--country" data-label="${escapeHtml(t('end.col.country'))}">`
      + '<div class="rank-country-wrap">'
      + `<img class="flag-icon" src="assets/flags/${escapeHtml((r.iso2 || 'un').toLowerCase())}.svg" alt="${escapeHtml(r.name)}" loading="lazy" />`
      + `<span class="rank-country-name">${escapeHtml(r.name)}</span>`
      + (badges ? `<span class="rank-badges-inline">${badges}</span>` : '')
      + '</div></td>'
      + `<td class="rank-cell rank-cell--num${colCls('power')}" data-label="${escapeHtml(t('end.col.power'))}">${biDiNum(Math.round(r.powerScore ?? 0))}</td>`
      + `<td class="rank-cell rank-cell--num${colCls('prosperity')}" data-label="${escapeHtml(t('end.col.prosperity'))}">${biDiNum(Math.round(r.prosperityScore ?? 0))}</td>`
      + `<td class="rank-cell rank-cell--num${colCls('gdp')}" data-label="${escapeHtml(t('end.col.gdp'))}">${biDiNum(`$${formatCompactNumber(r.gdp)}`)}</td>`
      + `<td class="rank-cell rank-cell--num${colCls('pop')}" data-label="${escapeHtml(t('end.col.pop'))}">${biDiNum(formatCompactNumber(r.pop))}</td>`
      + `<td class="rank-cell rank-cell--num${colCls('tech')}" data-label="${escapeHtml(t('end.col.tech'))}">${biDiNum(Math.round(r.tech ?? 0))}</td>`
      + `<td class="rank-cell rank-cell--num${colCls('military')}" data-label="${escapeHtml(t('end.col.military'))}">${biDiNum(Math.round(r.military ?? 0))}</td>`
      + `<td class="rank-cell rank-cell--num${colCls('happiness')}" data-label="${escapeHtml(t('end.col.happiness'))}">${biDiNum(Math.round(r.happiness ?? 0))}</td>`
      + `<td class="rank-cell rank-cell--meta" data-label="${escapeHtml(t('end.col.regime'))}">${escapeHtml(formatRegimeLabel(r.regime))}</td>`
      + `<td class="rank-cell rank-cell--status" data-label="${escapeHtml(t('end.col.status'))}"><span class="rank-status-tag${isFallen ? ' is-fallen' : ''}">${escapeHtml(t(getStatusLabelKey(r.status)))}</span></td>`
      + '</tr>'
    );
  }).join('');

  return (
    '<div class="end-rankings-table-scroll">'
    + `<table class="end-rankings-table" data-sort-by="${escapeHtml(sortBy)}">`
    + '<thead><tr>'
    + `<th scope="col">${escapeHtml(t('end.col.rank'))}</th>`
    + `<th scope="col">${escapeHtml(t('end.col.delta'))}</th>`
    + `<th scope="col">${escapeHtml(t('end.col.country'))}</th>`
    + `<th scope="col" class="${colCls('power').trim()}">${escapeHtml(t('end.col.power'))}</th>`
    + `<th scope="col" class="${colCls('prosperity').trim()}">${escapeHtml(t('end.col.prosperity'))}</th>`
    + `<th scope="col" class="${colCls('gdp').trim()}">${escapeHtml(t('end.col.gdp'))}</th>`
    + `<th scope="col" class="${colCls('pop').trim()}">${escapeHtml(t('end.col.pop'))}</th>`
    + `<th scope="col" class="${colCls('tech').trim()}">${escapeHtml(t('end.col.tech'))}</th>`
    + `<th scope="col" class="${colCls('military').trim()}">${escapeHtml(t('end.col.military'))}</th>`
    + `<th scope="col" class="${colCls('happiness').trim()}">${escapeHtml(t('end.col.happiness'))}</th>`
    + `<th scope="col">${escapeHtml(t('end.col.regime'))}</th>`
    + `<th scope="col">${escapeHtml(t('end.col.status'))}</th>`
    + '</tr></thead>'
    + `<tbody>${rowsHtml}</tbody>`
    + '</table>'
    + '</div>'
  );
}

function renderEndRankingsSection(filteredRankings, state) {
  const { countText, total } = computeVisibleRankingSlice(filteredRankings, state);
  const tabsHtml = SORT_DIMENSIONS.map((dim) => {
    const active = state.sortBy === dim;
    return `<button type="button" class="dq-btn end-rank-tab${active ? ' dq-btn--primary is-active' : ' dq-btn--ghost'}" data-rank-sort="${escapeHtml(dim)}" role="tab" aria-selected="${active ? 'true' : 'false'}">${escapeHtml(t(`end.rank_tab.${dim}`))}</button>`;
  }).join('');

  const contOptsHtml = CONTINENT_IDS.map((cid) => {
    const label = cid === 'all' ? t('home.region_all') : t(`region.${cid}`);
    return `<option value="${escapeHtml(cid)}"${state.continent === cid ? ' selected' : ''}>${escapeHtml(label)}</option>`;
  }).join('');

  const statusOptsHtml = [
    ['all', 'end.status_all'],
    ['active', 'end.status_active'],
    ['fallen', 'end.status_fallen'],
  ].map(([sid, key]) => (
    `<option value="${sid}"${state.status === sid ? ' selected' : ''}>${escapeHtml(t(key))}</option>`
  )).join('');

  const isExpanded = state.viewMode === 'all';
  const expandLabel = isExpanded ? t('end.show_top20') : t('end.show_all_193', { count: total });

  return (
    '<section class="end-section end-rankings-section">'
    + '<div class="end-rankings-head">'
    + `<h3>${escapeHtml(t('end.rankings_title'))}</h3>`
    + `<span id="end-ranking-count" class="pill-badge">${biDiNum(countText)}</span>`
    + '</div>'
    + `<div class="end-rank-tabs" role="tablist">${tabsHtml}</div>`
    + '<div class="end-rank-toolbar">'
    + `<select id="end-rank-continent" class="dq-select end-rank-select" data-rank-filter="continent" aria-label="${escapeHtml(t('end.filter_continent'))}">${contOptsHtml}</select>`
    + `<select id="end-rank-status" class="dq-select end-rank-select" data-rank-filter="status" aria-label="${escapeHtml(t('end.filter_status'))}">${statusOptsHtml}</select>`
    + `<input id="end-rank-search" type="search" class="dq-input end-rank-search" data-rank-search placeholder="${escapeHtml(t('end.search_placeholder'))}" aria-label="${escapeHtml(t('end.search_placeholder'))}" value="${escapeHtml(state.query || '')}" />`
    + `<button type="button" class="dq-btn dq-btn--gold end-rank-btn" data-rank-action="jump-player">${escapeHtml(t('end.jump_player'))}</button>`
    + `<button type="button" class="dq-btn dq-btn--ghost end-rank-btn" data-rank-action="toggle-expand" aria-pressed="${isExpanded ? 'true' : 'false'}">${escapeHtml(expandLabel)}</button>`
    + '</div>'
    + `<div id="end-ranking-table-wrap">${renderEndRankingTableHtml(filteredRankings, state)}</div>`
    + '</section>'
  );
}

function renderEndScreen(vm) {
  const st = vm.st;
  const world = vm.world || {};
  const peers = vm.peers || [];
  const lang = getLang();
  const dir = getDir(lang);
  const country = countryName(st.iso2 || st.iso3, lang);
  const year = Number(st.year ?? 2100);
  const worldCtx = typeof world.getWorldCtx === 'function' ? world.getWorldCtx(st.iso3) : { year };
  const ending = vm.ending || evaluateEnding(st, worldCtx);
  const powerRank = Number(world.powerRankMap?.[st.iso3] ?? st.powerRank ?? 193);
  const prospRank = Number(world.prosperityRankMap?.[st.iso3] ?? st.prosperityRank ?? 193);
  const observer = t(`dossier.registrar.${(year + st.iso3.charCodeAt(0)) % REGISTRAR_COUNT}`);
  const rankState = resolveEndRankState(st, vm.endRankState);

  const review = buildCenturyReview(st, world, peers, ending);
  const fullRankings = buildDetailedRankings(world, st, peers, { sortBy: rankState.sortBy, lang });
  const isUnfiltered = rankState.continent === 'all' && rankState.status === 'all' && !String(rankState.query || '').trim();
  const filteredRankings = isUnfiltered
    ? fullRankings
    : buildDetailedRankings(world, st, peers, {
        sortBy: rankState.sortBy,
        continent: rankState.continent,
        status: rankState.status,
        query: rankState.query,
        lang,
      });

  const reasonText = st.dead
    ? t(`end.death_reason.${st.deathReason || 'dissolved'}`, { year })
    : t('end.survived_reason');

  const keywordsHtml = (ending.keywordKeys || [])
    .map((k) => `<span class="dq-seal end-kw-pill">${escapeHtml(t(k))}</span>`)
    .join('');

  const eraStampsHtml = (st.eraStamps || [])
    .map((s) => (
      '<div class="era-stamp-item">'
      + `<span class="era-stamp-year">${biDiNum(s.year)}</span>`
      + `<strong>${escapeHtml(t(`era.${s.era || 1}`))}</strong>`
      + `<small>${biDiNum(t('end.era_stamps_count', { gdp: `$${formatCompactNumber(s.gdp)}`, tech: Math.round(s.tech ?? 0) }))} · ${escapeHtml(formatRegimeLabel(s.regime))}</small>`
      + '</div>'
    ))
    .join('');

  const quotes = Array.isArray(st.reflectionQuotes) ? st.reflectionQuotes : [];
  const quotesHtml = quotes.length > 0
    ? `<div class="end-section"><h3>${escapeHtml(t('end.quotes_title'))}</h3><div class="end-quotes-list">${quotes.map((q) => `<blockquote class="end-quote-card"><b>${biDiNum(q.year)}</b> “${escapeHtml(q.text)}”</blockquote>`).join('')}</div></div>`
    : '';

  const peersHtml = peers.map((peer) => {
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
      ? t('game.peers_dead', { year: peer.deathYear, reason: t(getStatusLabelKey(peer.deathReason)) })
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
    `<div class="screen-end app-shell app-shell--end" dir="${escapeHtml(dir)}">`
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
    + (() => {
      const subBadges = (Array.isArray(ending?.subBadges) ? ending.subBadges : [])
        .filter((b) => b && b.titleKey)
        .slice(0, 2);
      if (subBadges.length === 0) return '';
      const prefix = t('end.sub_badge_prefix');
      return (
        '<div class="pill-row end-sub-badges" data-hud="end-sub-badges">'
        + `<span class="end-sub-badges__label">${escapeHtml(t('end.sub_badges_label'))}</span>`
        + subBadges.map((b) => (
          `<span class="pill-badge end-sub-badge" data-sub-badge="${escapeHtml(b.id || '')}" data-sub-tier="${escapeHtml(b.tier || '')}">${escapeHtml(`${prefix}${t(b.titleKey)}`)}</span>`
        )).join('')
        + '</div>'
      );
    })()
    + `<p class="end-ending-summary">${escapeHtml(t(ending.summaryKey))}</p>`
    + `<div class="pill-row end-kw-row">${keywordsHtml}</div>`
    + '</div>'
    + renderEndSummaryStrip(fullRankings, world, lang)
    + buildSettlementSummaryHtml(st, world, { ending })
    + '<div class="end-grid-two">'
    + `<div class="end-section">${renderNationWheelSVG(st)}</div>`
    + '<div class="end-section">'
    + `<h3>${escapeHtml(t('end.era_stamps_title', { count: (st.eraStamps || []).length }))}</h3>`
    + `<div class="era-stamps-timeline">${eraStampsHtml}</div>`
    + quotesHtml
    + '</div>'
    + '</div>'
    + renderEndReviewPanel(review)
    + renderEndRankingsSection(filteredRankings, rankState)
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

function setElHidden(el, hidden) {
  if (!el) return;
  if ('hidden' in el) el.hidden = Boolean(hidden);
  if (hidden) el.setAttribute?.('hidden', '');
  else el.removeAttribute?.('hidden');
}

function setBtnDisabled(btn, blocked, reason = '') {
  if (!btn) return;
  btn.classList?.toggle('is-disabled', Boolean(blocked));
  if (blocked) {
    btn.setAttribute?.('aria-disabled', 'true');
    if (reason) btn.setAttribute?.('data-block-reason', reason);
  } else {
    btn.removeAttribute?.('aria-disabled');
    btn.removeAttribute?.('data-block-reason');
  }
}

function triggerAnimClass(uiState, el, cls, durationMs = 450) {
  if (!el?.classList) return;
  el.classList.remove(cls);
  el.classList.add(cls);
  if (!uiState) return;
  const tid = setTimeout(() => {
    uiState.animTimers?.delete(tid);
    el.classList?.remove(cls);
  }, durationMs);
  uiState.animTimers?.add(tid);
}

function clearTouchArm(appEl, uiState) {
  uiState?.touchArm?.clear();
  for (const el of appEl?.querySelectorAll?.('.is-touch-armed') || []) {
    el.classList?.remove('is-touch-armed');
  }
}

function applyPolicyMenuDom(appEl, safeNext) {
  const popover = appEl?.querySelector?.('[data-hud="quick-policy-popover"]');
  if (popover) setElHidden(popover, !safeNext);
  for (const btn of appEl?.querySelectorAll?.('[data-policy-menu]') || []) {
    const k = btn.dataset?.policyMenu || btn.getAttribute?.('data-policy-menu');
    if (!POLICY_MENU_KEYS.includes(k)) continue;
    const isOpen = k === safeNext;
    btn.setAttribute?.('aria-expanded', isOpen ? 'true' : 'false');
    btn.classList?.toggle('is-open', isOpen);
    btn.classList?.toggle('dq-btn--primary', isOpen);
    btn.classList?.toggle('dq-btn--ghost', !isOpen);
  }
  for (const pane of appEl?.querySelectorAll?.('[data-policy-panel]') || []) {
    const k = pane.dataset?.policyPanel || pane.getAttribute?.('data-policy-panel');
    setElHidden(pane, k !== safeNext);
  }
}

function syncAdvisorPopoverAnchorY(appEl, role) {
  const popover = appEl?.querySelector?.('[data-hud="advisor-popover"]');
  if (!popover?.style) return;
  let anchorY = 28;
  if (role) {
    const panel = appEl.querySelector?.('[data-hud="mood-wall-panel"]');
    const card = appEl.querySelector?.(`.official-card[data-role="${role}"]`);
    const cardTop = Number(card?.offsetTop);
    if (Number.isFinite(cardTop) && cardTop > 0) {
      const panelH = Number(panel?.clientHeight);
      const popH = Number(popover?.offsetHeight);
      let maxY = cardTop;
      if (Number.isFinite(panelH) && panelH > 0) {
        const estPopH = Number.isFinite(popH) && popH > 0 ? Math.min(popH, 420) : 260;
        maxY = Math.max(12, panelH - Math.min(estPopH * 0.45, 180));
      }
      anchorY = Math.max(12, Math.min(cardTop, maxY));
      const win = appEl.ownerDocument?.defaultView;
      const vh = Number(win?.innerHeight || 0);
      if (vh > 0 && typeof panel?.getBoundingClientRect === 'function') {
        const pRect = panel.getBoundingClientRect();
        const estH = Number.isFinite(popH) && popH > 0 ? popH : Math.min(vh * 0.76, 460);
        const maxByViewport = vh - Number(pRect?.top || 0) - estH - 12;
        if (Number.isFinite(maxByViewport)) {
          anchorY = Math.max(12, Math.min(anchorY, Math.max(12, maxByViewport)));
        }
      }
    }
  }
  const val = `${Math.round(anchorY)}px`;
  if (typeof popover.style.setProperty === 'function') {
    popover.style.setProperty('--advisor-anchor-y', val);
  } else {
    popover.style['--advisor-anchor-y'] = val;
  }
}

function applyAdvisorPopoverDom(appEl, uiState, safeNext, advisorDataOverride = null) {
  for (const card of appEl?.querySelectorAll?.('.official-card[data-role]') || []) {
    const role = card.getAttribute?.('data-role') || card.dataset?.role;
    const isOpen = Boolean(safeNext && role === safeNext);
    card.setAttribute?.('aria-expanded', isOpen ? 'true' : 'false');
    card.classList?.toggle('is-advisor-open', isOpen);
    if (isOpen) {
      card.classList?.remove('is-advisor-shaking');
    }
  }
  const popover = appEl?.querySelector?.('[data-hud="advisor-popover"]');
  if (!popover) return;
  if (!safeNext) {
    popover.setAttribute?.('data-advisor-open-role', '');
    setElHidden(popover, true);
    return;
  }
  const vm = uiState?.vmRef?.current;
  const st = vm?.st;
  const world = vm?.world || {};
  let advisorData = advisorDataOverride || uiState?.lastAdvisorData || null;
  if (!advisorData && st) {
    const year = Number(st.year ?? 2000);
    const nuclearWinter = Number(world.nuclearWinter ?? 0);
    const worldCtx = typeof world.getWorldCtx === 'function' ? world.getWorldCtx(st.iso3) : { year, globalNuclearWinter: nuclearWinter };
    advisorData = computeCabinetAdviceForVm(st, world, worldCtx);
    if (uiState) uiState.lastAdvisorData = advisorData;
  }
  if (st && advisorData) {
    popover.innerHTML = renderAdvisorPopoverBodyHtml(st, advisorData, safeNext);
  }
  popover.setAttribute?.('data-advisor-open-role', safeNext);
  setElHidden(popover, false);
  syncAdvisorPopoverAnchorY(appEl, safeNext);
}

function setActivePolicyMenu(appEl, uiState, nextMenu, { manageAutoPause = true, silent = false } = {}) {
  const safeNext = POLICY_MENU_KEYS.includes(nextMenu) ? nextMenu : null;
  const hadMenu = Boolean(uiState.activePolicyMenu);
  const actions = uiState.actionsRef?.current || {};

  uiState.activePolicyMenu = safeNext;
  applyPolicyMenuDom(appEl, safeNext);

  if (safeNext) {
    if (!hadMenu && manageAutoPause) {
      actions.onAutoPauseAcquire?.('policy-popover', { silent });
    }
    if (uiState.activeAdvisorRole) {
      uiState.activeAdvisorRole = null;
      applyAdvisorPopoverDom(appEl, uiState, null);
      if (manageAutoPause) {
        actions.onAutoPauseRelease?.('advisor-popover', { silent });
      }
    }
    return false;
  }
  if (hadMenu && manageAutoPause) {
    return Boolean(actions.onAutoPauseRelease?.('policy-popover', { silent }));
  }
  return false;
}

function setActiveAdvisorRole(appEl, uiState, nextRole, { manageAutoPause = true, silent = false } = {}) {
  const safeNext = ADVISOR_ROLES.includes(nextRole) ? nextRole : null;
  const hadAdvisor = Boolean(uiState.activeAdvisorRole);
  const actions = uiState.actionsRef?.current || {};

  if (safeNext) {
    acknowledgeAdvisorShake(uiState.advisorShakeMap, safeNext);
  }
  uiState.activeAdvisorRole = safeNext;
  applyAdvisorPopoverDom(appEl, uiState, safeNext);

  if (safeNext) {
    if (!hadAdvisor && manageAutoPause) {
      actions.onAutoPauseAcquire?.('advisor-popover', { silent });
    }
    if (uiState.activePolicyMenu) {
      uiState.activePolicyMenu = null;
      applyPolicyMenuDom(appEl, null);
      if (manageAutoPause) {
        actions.onAutoPauseRelease?.('policy-popover', { silent });
      }
    }
    return false;
  }
  if (hadAdvisor && manageAutoPause) {
    return Boolean(actions.onAutoPauseRelease?.('advisor-popover', { silent }));
  }
  return false;
}

function closeOpenPopoversWithoutRelease(appEl, uiState) {
  if (uiState.activePolicyMenu) {
    uiState.activePolicyMenu = null;
    applyPolicyMenuDom(appEl, null);
  }
  if (uiState.activeAdvisorRole) {
    uiState.activeAdvisorRole = null;
    applyAdvisorPopoverDom(appEl, uiState, null);
  }
  uiState.hoveredTarget = null;
  clearTouchArm(appEl, uiState);
  hideOfficialBubble(appEl, false);
}

function bindSceneImageFallback(appEl) {
  const sceneImg = appEl?.querySelector?.('.scene-banner-art img[data-fallback-src]');
  if (!sceneImg) return;
  sceneImg.onerror = () => {
    const fb = sceneImg.dataset?.fallbackSrc || sceneImg.getAttribute?.('data-fallback-src');
    sceneImg.onerror = null;
    if (fb && sceneImg.src !== fb) sceneImg.src = fb;
  };
}

function parseHtmlNodes(doc, htmlStr) {
  const wrapper = doc.createElement('div');
  wrapper.innerHTML = htmlStr;
  return [...(wrapper.children || [])];
}

function resolveBubbleControl(target) {
  if (!target?.closest) return null;
  const policyBtn = target.closest('[data-quick-policy-slot]');
  if (policyBtn) {
    const slot = policyBtn.dataset?.quickPolicySlot || policyBtn.getAttribute?.('data-quick-policy-slot');
    const val = policyBtn.dataset?.quickPolicyValue || policyBtn.getAttribute?.('data-quick-policy-value');
    if (!slot || !val) return null;
    return {
      el: policyBtn,
      kind: 'policy',
      slot,
      val,
      armId: `policy:${slot}:${val}`,
      buildModel: (curSt) => buildPolicyBriefModel(curSt, slot, val),
    };
  }
  const swissBtn = target.closest('[data-action="spend-swiss"]');
  if (swissBtn) {
    return {
      el: swissBtn,
      kind: 'swiss',
      factionId: null,
      armId: 'swiss:auto',
      buildModel: (curSt) => buildSwissBriefModel(curSt, null, 8),
    };
  }
  const appeaseBtn = target.closest('[data-appease-faction]');
  if (appeaseBtn) {
    const factionId = appeaseBtn.dataset?.appeaseFaction || appeaseBtn.getAttribute?.('data-appease-faction');
    if (!factionId) return null;
    return {
      el: appeaseBtn,
      kind: 'swiss',
      factionId,
      armId: `swiss:${factionId}`,
      buildModel: (curSt) => buildSwissBriefModel(curSt, factionId, 8),
    };
  }
  return null;
}

function teardownGameUi(appEl) {
  const uiState = GAME_UI_STATES.get(appEl);
  if (!uiState) return false;
  let didResume = false;
  const releaseFn = uiState.actionsRef?.current?.onAutoPauseRelease;
  if (uiState.activePolicyMenu) {
    uiState.activePolicyMenu = null;
    if (typeof releaseFn === 'function' && releaseFn('policy-popover', { silent: true }) === true) {
      didResume = true;
    }
  }
  if (uiState.activeAdvisorRole) {
    uiState.activeAdvisorRole = null;
    if (typeof releaseFn === 'function' && releaseFn('advisor-popover', { silent: true }) === true) {
      didResume = true;
    }
  }
  if (typeof uiState.cleanupListeners === 'function') {
    uiState.cleanupListeners();
    uiState.cleanupListeners = null;
  }
  if (uiState.modalRootRef?.current) {
    teardownCardDraftOverlay(uiState.modalRootRef.current);
    teardownStrategicDrawerOverlay(uiState.modalRootRef.current);
  }
  for (const tid of uiState.animTimers || []) {
    clearTimeout(tid);
  }
  uiState.animTimers?.clear();
  uiState.hoveredTarget = null;
  uiState.lastPanelClickEvt = null;
  uiState.lastMoodPanelClickEvt = null;
  uiState.touchArm?.clear();
  uiState.runKey = null;
  return didResume;
}

function getOrCreateGameUiState(appEl, actions, vm, modalRoot) {
  let uiState = GAME_UI_STATES.get(appEl);
  if (!uiState) {
    uiState = {
      runKey: null,
      runBaseKey: null,
      actionsRef: { current: actions || {} },
      vmRef: { current: vm || {} },
      modalRootRef: { current: modalRoot || null },
      activePolicyMenu: null,
      activeAdvisorRole: null,
      advisorShakeMap: {},
      lastShakeAlertKeys: {},
      lastAdvisorData: null,
      worldMapRankMode: 'power',
      touchArm: createTouchArmState(),
      lastPointerType: '',
      hoveredTarget: null,
      lastPanelClickEvt: null,
      lastMoodPanelClickEvt: null,
      cleanupListeners: null,
      animTimers: new Set(),
      lastSceneStageSig: '',
      lastOfficialVariant: '',
      lastDoomsdayClock: null,
      lastYear: null,
    };
    GAME_UI_STATES.set(appEl, uiState);
  }
  uiState.actionsRef.current = actions || {};
  uiState.vmRef.current = vm || {};
  uiState.modalRootRef.current = modalRoot || null;
  return uiState;
}

function resolveLiveControlAnchor(appEl, ctrl) {
  const el = ctrl?.el || null;
  if (el && (!('isConnected' in el) || el.isConnected)) {
    return el;
  }
  if (ctrl?.kind === 'tech' && ctrl.trackId) {
    return appEl?.querySelector?.(`[data-tech-action-slot="${ctrl.trackId}"]`)
      || appEl?.querySelector?.(`[data-tech-row="${ctrl.trackId}"]`)
      || el;
  }
  if (ctrl?.kind === 'swiss') {
    if (ctrl.factionId) {
      const slotEl = appEl?.querySelector?.(`[data-faction-actions="${ctrl.factionId}"]`);
      const slotRect = typeof slotEl?.getBoundingClientRect === 'function' ? slotEl.getBoundingClientRect() : null;
      if (slotEl && (!slotRect || (Number(slotRect.width) > 0 && Number(slotRect.height) > 0))) {
        return slotEl;
      }
      return appEl?.querySelector?.(`.faction-detail-row[data-faction="${ctrl.factionId}"]`)
        || slotEl
        || el;
    }
    return appEl?.querySelector?.('[data-action="spend-swiss"]') || el;
  }
  return el;
}

function patchSwissCooldownBubbleReason(appEl, modalRoot, msg) {
  if (!msg) return;
  const doc = appEl?.ownerDocument || modalRoot?.ownerDocument || (typeof document !== 'undefined' ? document : null);
  const root = doc?.getElementById?.('hud-fx-root')
    || modalRoot?.parentNode?.querySelector?.('#hud-fx-root')
    || doc?.body?.querySelector?.('#hud-fx-root')
    || null;
  const reasonEl = root?.querySelector?.('.official-bubble__reason');
  if (reasonEl) reasonEl.textContent = msg;
}

function scheduleSwissCooldownBubblePatch(appEl, uiState, model, targetEl = null) {
  if (!model || model.kind !== 'swiss' || model.status !== 'cooldown') return;
  const years = Math.max(0, Number(model.cooldownRemaining ?? 0));
  const msg = t('hud.reason_swiss_cooldown', { years: Number.isFinite(years) ? years : 0 });
  if (typeof setTimeout !== 'function') return;
  const expectedTarget = targetEl ?? uiState.hoveredTarget ?? null;
  const tid = setTimeout(() => {
    uiState.animTimers?.delete(tid);
    if (expectedTarget && uiState.hoveredTarget !== expectedTarget) return;
    patchSwissCooldownBubbleReason(appEl, uiState.modalRootRef.current, msg);
  }, 95);
  uiState.animTimers?.add(tid);
}

function handleActionFailureFeedback(appEl, uiState, btn, model, resReason = null, resObj = null) {
  const modalRoot = uiState.modalRootRef.current;
  const vm = uiState.vmRef.current;
  const effectiveReason = resReason || model?.status || '';
  const isSwissCooldown = effectiveReason === 'swiss_cooldown'
    || (model?.kind === 'swiss' && (effectiveReason === 'cooldown' || model?.status === 'cooldown'));
  const warnModel = model ? { ...model } : null;
  if (warnModel && isSwissCooldown) {
    warnModel.status = 'cooldown';
    warnModel.blockReason = 'swiss_cooldown';
    if (resObj && Number.isFinite(Number(resObj.cooldownRemaining))) {
      warnModel.cooldownRemaining = Number(resObj.cooldownRemaining);
    }
  } else if (warnModel && effectiveReason && (warnModel.status === 'ready' || warnModel.status === 'current')) {
    warnModel.status = effectiveReason === 'insufficient_swiss_fund' ? 'insufficient_swiss' : effectiveReason;
    warnModel.blockReason = warnModel.status;
  }
  triggerAnimClass(uiState, btn, 'anim-shake-x', 420);
  if (warnModel) {
    showOfficialBubble(appEl, modalRoot, warnModel, 'warn', btn, vm);
  }
  if (isSwissCooldown) {
    const years = Math.max(0, Number(resObj?.cooldownRemaining ?? warnModel?.cooldownRemaining ?? 0));
    const msg = t('hud.reason_swiss_cooldown', { years: Number.isFinite(years) ? years : 0 });
    patchSwissCooldownBubbleReason(appEl, modalRoot, msg);
    if (!resObj) {
      emitAnchorWarnFloat(appEl, modalRoot, '[data-num-key="swissFund"]', msg, getLang());
    }
  } else if (effectiveReason === 'insufficient_pc' || warnModel?.status === 'insufficient_pc') {
    emitAnchorWarnFloat(appEl, modalRoot, '[data-num-key="pc"]', t('hud.float_pc_short'), getLang());
  }
}

function bindGameScreenDelegation(appEl, uiState) {
  const doc = appEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (typeof uiState.cleanupListeners === 'function') {
    uiState.cleanupListeners();
    uiState.cleanupListeners = null;
  }
  if (typeof appEl.addEventListener !== 'function') return;

  const onAppPointerDown = (evt) => {
    uiState.lastPointerType = evt?.pointerType || '';
  };

  const onAppPointerOver = (evt) => {
    if (evt?.pointerType === 'touch') return;
    if (evt?.pointerType) {
      uiState.lastPointerType = evt.pointerType;
    } else if (uiState.lastPointerType === 'touch') {
      return;
    }
    const vm = uiState.vmRef.current;
    if (vm?.screen !== 'game' || !vm?.st) return;
    const ctrl = resolveBubbleControl(evt?.target);
    if (!ctrl) {
      if (uiState.hoveredTarget) {
        uiState.hoveredTarget = null;
        scheduleHidePreviewBubble(appEl, 140);
      }
      return;
    }
    if (ctrl.el === uiState.hoveredTarget) return;
    uiState.hoveredTarget = ctrl.el;
    const model = ctrl.buildModel(vm.st);
    schedulePreviewBubble(appEl, uiState.modalRootRef.current, model, ctrl.el, vm, false);
    scheduleSwissCooldownBubblePatch(appEl, uiState, model, ctrl.el);
  };

  const onAppPointerOut = (evt) => {
    if (evt?.pointerType === 'touch') return;
    if (evt?.pointerType) {
      uiState.lastPointerType = evt.pointerType;
    } else if (uiState.lastPointerType === 'touch') {
      return;
    }
    if (!uiState.hoveredTarget) return;
    const rel = evt?.relatedTarget;
    if (rel && typeof uiState.hoveredTarget.contains === 'function' && uiState.hoveredTarget.contains(rel)) {
      return;
    }
    uiState.hoveredTarget = null;
    scheduleHidePreviewBubble(appEl, 140);
  };

  const onAppFocusIn = (evt) => {
    const vm = uiState.vmRef.current;
    if (vm?.screen !== 'game' || !vm?.st) return;
    const ctrl = resolveBubbleControl(evt?.target);
    if (!ctrl) return;
    const model = ctrl.buildModel(vm.st);
    schedulePreviewBubble(appEl, uiState.modalRootRef.current, model, ctrl.el, vm, true);
    if (model?.kind === 'swiss' && model?.status === 'cooldown') {
      const years = Math.max(0, Number(model.cooldownRemaining ?? 0));
      patchSwissCooldownBubbleReason(
        appEl,
        uiState.modalRootRef.current,
        t('hud.reason_swiss_cooldown', { years: Number.isFinite(years) ? years : 0 }),
      );
    }
  };

  const onAppFocusOut = () => {
    scheduleHidePreviewBubble(appEl, 140);
  };

  const onAppChange = (evt) => {
    const target = evt?.target;
    const sel = target?.closest?.('[data-action="lang-select"]');
    if (sel) {
      uiState.actionsRef.current?.onLangChange?.(sel.value);
    }
  };

  const onAppClick = (evt) => {
    const target = evt?.target;
    if (!target) return;
    if (evt?.pointerType) {
      uiState.lastPointerType = evt.pointerType;
    } else if (evt?.detail === 0) {
      uiState.lastPointerType = '';
    }
    const panelEl = appEl.querySelector?.('[data-hud="quick-policy-panel"]');
    if (panelEl && typeof panelEl.contains === 'function' && panelEl.contains(target)) {
      uiState.lastPanelClickEvt = evt;
    }
    const moodPanelEl = appEl.querySelector?.('[data-hud="mood-wall-panel"]');
    if (moodPanelEl && typeof moodPanelEl.contains === 'function' && moodPanelEl.contains(target)) {
      uiState.lastMoodPanelClickEvt = evt;
    }
    const vm = uiState.vmRef.current;
    const actions = uiState.actionsRef.current || {};
    const modalRoot = uiState.modalRootRef.current;

    const actionEl = target.closest?.('[data-action], [data-speed], [data-policy-menu], [data-rank-mode], [data-advisor-exec], .official-card[data-advisor-role]');
    const ctrl = resolveBubbleControl(target);

    // Clear touch arm when tapping unrelated targets
    if (!ctrl || !uiState.touchArm.isArmed(ctrl.armId)) {
      if (!ctrl || uiState.lastPointerType !== 'touch') {
        clearTouchArm(appEl, uiState);
      }
    }

    if (ctrl && vm?.st) {
      const model = ctrl.buildModel(vm.st);
      const isAriaDisabled = ctrl.el.getAttribute?.('aria-disabled') === 'true';

      if (ctrl.kind === 'policy' && model.status === 'current') {
        clearTouchArm(appEl, uiState);
        showOfficialBubble(appEl, modalRoot, model, 'preview', ctrl.el, vmRefSafe(vm));
        return;
      }

      if (isAriaDisabled || (model.status !== 'ready' && model.status !== 'current')) {
        clearTouchArm(appEl, uiState);
        handleActionFailureFeedback(appEl, uiState, ctrl.el, model, model.status);
        return;
      }

      if (uiState.lastPointerType === 'touch') {
        if (!uiState.touchArm.isArmed(ctrl.armId)) {
          clearTouchArm(appEl, uiState);
          uiState.touchArm.arm(ctrl.armId);
          ctrl.el.classList?.add('is-touch-armed');
          showOfficialBubble(appEl, modalRoot, model, 'preview', ctrl.el, { ...vm, touchArmed: true });
          return;
        }
        clearTouchArm(appEl, uiState);
      }

      let res = null;
      if (ctrl.kind === 'policy') {
        res = actions.onSwitchPolicy?.(ctrl.slot, ctrl.val);
      } else if (ctrl.kind === 'swiss') {
        res = ctrl.factionId
          ? actions.onAppeaseFaction?.(ctrl.factionId)
          : actions.onSpendSwiss?.();
      }

      const liveAnchor = resolveLiveControlAnchor(appEl, ctrl);

      if (res && res.ok === false) {
        handleActionFailureFeedback(appEl, uiState, liveAnchor, model, res.reason, res);
        return;
      }

      if (ctrl.kind === 'policy') {
        const hadMenu = Boolean(uiState.activePolicyMenu);
        uiState.activePolicyMenu = null;
        applyPolicyMenuDom(appEl, null);
        const menuAnchor = appEl.querySelector?.(`[data-policy-menu="${ctrl.slot}"]`) || liveAnchor;
        triggerAnimClass(uiState, menuAnchor, 'anim-pop', 320);
        showOfficialBubble(appEl, modalRoot, model, 'confirm', menuAnchor, uiState.vmRef.current);
        if (hadMenu) actions.onAutoPauseRelease?.('policy-popover');
        return;
      }

      triggerAnimClass(uiState, liveAnchor, 'anim-pop', 320);
      showOfficialBubble(appEl, modalRoot, model, 'confirm', liveAnchor, uiState.vmRef.current);
      return;
    }

    if (!actionEl) {
      uiState.hoveredTarget = null;
      hideOfficialBubble(appEl, false);
      return;
    }

    // One-click Cabinet Advisor recommendation execution (single click/tap on both desktop & touch, D2)
    const advisorExecBtn = target.closest?.('[data-advisor-exec]');
    if (advisorExecBtn && vm?.st) {
      clearTouchArm(appEl, uiState);
      const kind = advisorExecBtn.getAttribute?.('data-exec-kind') || '';
      const isAriaDisabled = advisorExecBtn.getAttribute?.('aria-disabled') === 'true';

      if (kind === 'open_draft' || kind === 'open_strategic') {
        if (isAriaDisabled) {
          triggerAnimClass(uiState, advisorExecBtn, 'anim-shake-x', 420);
          return;
        }
        const hadAdvisor = Boolean(uiState.activeAdvisorRole);
        const hadPolicy = Boolean(uiState.activePolicyMenu);
        // Acquire destination overlay lock first so the clock stays seamlessly paused
        if (kind === 'open_draft') {
          const pillar = advisorExecBtn.getAttribute?.('data-exec-pillar') || 'tech';
          actions.onOpenDraftModal?.(PILLARS.includes(pillar) ? pillar : 'tech');
        } else {
          const rawTab = advisorExecBtn.getAttribute?.('data-exec-tab') || 'bloc';
          const tab = rawTab === 'diplo' ? 'bloc' : (rawTab === 'military' || rawTab === 'fiscal' ? rawTab : 'bloc');
          actions.onOpenStrategicDrawer?.(tab);
        }
        uiState.activeAdvisorRole = null;
        applyAdvisorPopoverDom(appEl, uiState, null);
        if (hadPolicy) {
          uiState.activePolicyMenu = null;
          applyPolicyMenuDom(appEl, null);
          actions.onAutoPauseRelease?.('policy-popover', { silent: true });
        }
        if (hadAdvisor) actions.onAutoPauseRelease?.('advisor-popover', { silent: true });
        hideOfficialBubble(appEl, false);
        return;
      }

      const slot = advisorExecBtn.getAttribute?.('data-exec-slot') || '';
      const val = advisorExecBtn.getAttribute?.('data-exec-value') || '';
      const factionId = advisorExecBtn.getAttribute?.('data-exec-faction') || null;

      let model = null;
      if (kind === 'policy' && slot && val) model = buildPolicyBriefModel(vm.st, slot, val);
      else if (kind === 'swiss') model = buildSwissBriefModel(vm.st, factionId, 8);
      if (!model) return;

      if (isAriaDisabled || model.status !== 'ready') {
        handleActionFailureFeedback(appEl, uiState, advisorExecBtn, model, model.status);
        return;
      }

      let res = null;
      if (kind === 'policy') {
        res = actions.onSwitchPolicy?.(slot, val);
      } else if (kind === 'swiss') {
        res = factionId
          ? actions.onAppeaseFaction?.(factionId)
          : actions.onSpendSwiss?.();
      }

      if (res && res.ok === false) {
        const liveBtn = (!('isConnected' in advisorExecBtn) || advisorExecBtn.isConnected)
          ? advisorExecBtn
          : ([...(appEl.querySelectorAll?.('[data-advisor-exec]') || [])].find((btn) => {
              if ((btn.getAttribute?.('data-exec-kind') || '') !== kind) return false;
              if (kind === 'policy') {
                return (btn.getAttribute?.('data-exec-slot') || '') === slot
                  && (btn.getAttribute?.('data-exec-value') || '') === val;
              }
              if (kind === 'swiss') {
                return (btn.getAttribute?.('data-exec-faction') || '') === (factionId || '');
              }
              return false;
            }) || advisorExecBtn);
        handleActionFailureFeedback(appEl, uiState, liveBtn, model, res.reason, res);
        return;
      }

      const openRole = uiState.activeAdvisorRole || model.role || 'interior';
      const hadAdvisor = Boolean(uiState.activeAdvisorRole);
      uiState.activeAdvisorRole = null;
      applyAdvisorPopoverDom(appEl, uiState, null);
      const cardAnchor = appEl.querySelector?.(`.official-card[data-role="${openRole}"]`)
        || appEl.querySelector?.(`.official-card[data-role="${model.role}"]`)
        || null;
      if (cardAnchor) triggerAnimClass(uiState, cardAnchor, 'anim-pop', 320);
      const bubbleModel = openRole && model.role !== openRole ? { ...model, role: openRole } : model;
      showOfficialBubble(appEl, modalRoot, bubbleModel, 'confirm', cardAnchor, uiState.vmRef.current);
      if (hadAdvisor) actions.onAutoPauseRelease?.('advisor-popover');
      return;
    }

    const officialCardBtn = target.closest?.('.official-card[data-advisor-role]');
    if (officialCardBtn) {
      actions.onUiClick?.();
      const role = officialCardBtn.getAttribute?.('data-advisor-role') || officialCardBtn.getAttribute?.('data-role');
      const nextRole = uiState.activeAdvisorRole === role ? null : role;
      setActiveAdvisorRole(appEl, uiState, nextRole);
      uiState.hoveredTarget = null;
      clearTouchArm(appEl, uiState);
      hideOfficialBubble(appEl, false);
      return;
    }

    const policyMenuBtn = target.closest?.('[data-policy-menu]');
    if (policyMenuBtn) {
      const nextKey = policyMenuBtn.dataset?.policyMenu || policyMenuBtn.getAttribute?.('data-policy-menu');
      if (nextKey === 'draft') {
        const hadPolicy = Boolean(uiState.activePolicyMenu);
        const hadAdvisor = Boolean(uiState.activeAdvisorRole);
        const defaultPillar = policyMenuBtn.getAttribute?.('data-default-pillar') || 'tech';
        actions.onOpenDraftModal?.(PILLARS.includes(defaultPillar) ? defaultPillar : 'tech');
        if (hadPolicy) {
          uiState.activePolicyMenu = null;
          applyPolicyMenuDom(appEl, null);
          actions.onAutoPauseRelease?.('policy-popover', { silent: true });
        }
        if (hadAdvisor) {
          uiState.activeAdvisorRole = null;
          applyAdvisorPopoverDom(appEl, uiState, null);
          actions.onAutoPauseRelease?.('advisor-popover', { silent: true });
        }
        uiState.hoveredTarget = null;
        clearTouchArm(appEl, uiState);
        hideOfficialBubble(appEl, false);
        return;
      }
      if (nextKey === 'actions') {
        const hadPolicy = Boolean(uiState.activePolicyMenu);
        const hadAdvisor = Boolean(uiState.activeAdvisorRole);
        actions.onOpenStrategicDrawer?.('bloc');
        if (hadPolicy) {
          uiState.activePolicyMenu = null;
          applyPolicyMenuDom(appEl, null);
          actions.onAutoPauseRelease?.('policy-popover', { silent: true });
        }
        if (hadAdvisor) {
          uiState.activeAdvisorRole = null;
          applyAdvisorPopoverDom(appEl, uiState, null);
          actions.onAutoPauseRelease?.('advisor-popover', { silent: true });
        }
        uiState.hoveredTarget = null;
        clearTouchArm(appEl, uiState);
        hideOfficialBubble(appEl, false);
        return;
      }
      actions.onUiClick?.();
      const next = uiState.activePolicyMenu === nextKey ? null : nextKey;
      setActivePolicyMenu(appEl, uiState, next);
      uiState.hoveredTarget = null;
      clearTouchArm(appEl, uiState);
      hideOfficialBubble(appEl, false);
      return;
    }

    const rankTabBtn = target.closest?.('.world-tab-btn[data-rank-mode]');
    if (rankTabBtn) {
      actions.onUiClick?.();
      const mode = rankTabBtn.dataset?.rankMode || rankTabBtn.getAttribute?.('data-rank-mode');
      uiState.worldMapRankMode = mode === 'prosperity'
        ? 'prosperity'
        : (mode === 'blocs' ? 'blocs' : 'power');
      const worldMapEl = appEl.querySelector?.('[data-hud="world-map-inline"]');
      if (worldMapEl && vm?.st) {
        syncWorldMapPanel(worldMapEl, vm.world, vm.st.iso3, uiState.worldMapRankMode, {
          skipCanvas: true,
          onSelectTarget: (iso3) => handleWorldMapSelectTarget(uiState, iso3),
        });
      }
      return;
    }

    const spdBtn = target.closest?.('[data-speed]');
    if (spdBtn) {
      closeOpenPopoversWithoutRelease(appEl, uiState);
      actions.onSetSpeed?.(Number(spdBtn.dataset?.speed || spdBtn.getAttribute?.('data-speed')));
      return;
    }

    const act = actionEl.dataset?.action || actionEl.getAttribute?.('data-action');
    if (act === 'close-policy-popover') {
      actions.onUiClick?.();
      const prevMenu = uiState.activePolicyMenu;
      setActivePolicyMenu(appEl, uiState, null);
      uiState.hoveredTarget = null;
      clearTouchArm(appEl, uiState);
      hideOfficialBubble(appEl, false);
      if (prevMenu) appEl.querySelector?.(`[data-policy-menu="${prevMenu}"]`)?.focus?.();
    } else if (act === 'close-advisor-popover') {
      actions.onUiClick?.();
      const prevRole = uiState.activeAdvisorRole;
      setActiveAdvisorRole(appEl, uiState, null);
      uiState.hoveredTarget = null;
      clearTouchArm(appEl, uiState);
      hideOfficialBubble(appEl, false);
      if (prevRole) appEl.querySelector?.(`.official-card[data-role="${prevRole}"]`)?.focus?.();
    } else if (act === 'toggle-fx') actions.onToggleFx?.();
    else if (act === 'toggle-sfx') actions.onToggleSfx?.();
    else if (act === 'toggle-motion') actions.onToggleReducedMotion?.();
    else if (act === 'toggle-pause') {
      closeOpenPopoversWithoutRelease(appEl, uiState);
      actions.onTogglePause?.();
    } else if (act === 'step-choice') {
      closeOpenPopoversWithoutRelease(appEl, uiState);
      actions.onStepToChoice?.();
    } else if (act === 'toggle-auto') actions.onToggleAuto?.();
    else if (act === 'exit-experience') actions.onExitExperience?.();
  };

  const onDocClick = (evt) => {
    const target = evt?.target;
    const panelEl = appEl.querySelector?.('[data-hud="quick-policy-panel"]');
    const moodPanelEl = appEl.querySelector?.('[data-hud="mood-wall-panel"]');
    const inQuickPanel = Boolean(
      (uiState.lastPanelClickEvt && uiState.lastPanelClickEvt === evt)
      || (panelEl && typeof panelEl.contains === 'function' && panelEl.contains(target)),
    );
    const inMoodPanel = Boolean(
      (uiState.lastMoodPanelClickEvt && uiState.lastMoodPanelClickEvt === evt)
      || (moodPanelEl && typeof moodPanelEl.contains === 'function' && moodPanelEl.contains(target)),
    );
    uiState.lastPanelClickEvt = null;
    uiState.lastMoodPanelClickEvt = null;

    if (!inQuickPanel && uiState.activePolicyMenu) {
      setActivePolicyMenu(appEl, uiState, null);
    }
    if (!inMoodPanel && uiState.activeAdvisorRole) {
      setActiveAdvisorRole(appEl, uiState, null);
    }
    if (!inQuickPanel && !inMoodPanel) {
      clearTouchArm(appEl, uiState);
      hideOfficialBubble(appEl, false);
      return;
    }
    if (inQuickPanel && uiState.touchArm.getArmedId()) {
      const armedEl = appEl.querySelector?.('.is-touch-armed');
      if (!armedEl || (typeof armedEl.contains === 'function' && !armedEl.contains(target))) {
        clearTouchArm(appEl, uiState);
        hideOfficialBubble(appEl, false);
      }
    }
  };

  const onDocKeydown = (evt) => {
    if (evt?.key !== 'Escape') return;
    const activeEl = doc?.activeElement || evt?.target || null;
    const advisorPopover = appEl.querySelector?.('[data-hud="advisor-popover"]');
    const inAdvisor = Boolean(activeEl && typeof advisorPopover?.contains === 'function' && advisorPopover.contains(activeEl));
    const prevAdvisor = uiState.activeAdvisorRole;
    const prevPolicy = uiState.activePolicyMenu;

    if (prevAdvisor) {
      setActiveAdvisorRole(appEl, uiState, null);
    }
    if (prevPolicy) {
      setActivePolicyMenu(appEl, uiState, null);
    }
    if (uiState.touchArm.getArmedId()) {
      clearTouchArm(appEl, uiState);
    }
    hideOfficialBubble(appEl, false);

    if (prevAdvisor && (inAdvisor || !prevPolicy)) {
      appEl.querySelector?.(`.official-card[data-role="${prevAdvisor}"]`)?.focus?.();
    } else if (prevPolicy) {
      appEl.querySelector?.(`[data-policy-menu="${prevPolicy}"]`)?.focus?.();
    }
  };

  appEl.addEventListener('pointerdown', onAppPointerDown);
  appEl.addEventListener('pointerover', onAppPointerOver);
  appEl.addEventListener('pointerout', onAppPointerOut);
  appEl.addEventListener('focusin', onAppFocusIn);
  appEl.addEventListener('focusout', onAppFocusOut);
  appEl.addEventListener('change', onAppChange);
  appEl.addEventListener('click', onAppClick);
  if (doc && typeof doc.addEventListener === 'function') {
    doc.addEventListener('click', onDocClick);
    doc.addEventListener('keydown', onDocKeydown);
  }

  uiState.cleanupListeners = () => {
    appEl.removeEventListener?.('pointerdown', onAppPointerDown);
    appEl.removeEventListener?.('pointerover', onAppPointerOver);
    appEl.removeEventListener?.('pointerout', onAppPointerOut);
    appEl.removeEventListener?.('focusin', onAppFocusIn);
    appEl.removeEventListener?.('focusout', onAppFocusOut);
    appEl.removeEventListener?.('change', onAppChange);
    appEl.removeEventListener?.('click', onAppClick);
    if (doc && typeof doc.removeEventListener === 'function') {
      doc.removeEventListener('click', onDocClick);
      doc.removeEventListener('keydown', onDocKeydown);
    }
  };
}

function vmRefSafe(vm) {
  return vm && typeof vm === 'object' ? vm : {};
}

function patchChronicleScroll(doc, listEl, itemsWithSigs, renderItemFn, emptyKey) {
  if (!listEl) return;
  const prevScrollTop = Number(listEl.scrollTop || 0);
  if (itemsWithSigs.length === 0) {
    listEl.innerHTML = `<div class="chronicle-empty">${escapeHtml(t(emptyKey))}</div>`;
    listEl.scrollTop = 0;
    return;
  }

  const existingChildren = [...(listEl.children || [])].filter((el) => !el.classList?.contains('chronicle-empty'));
  const existingTopSig = existingChildren[0]?.dataset?.entrySig || existingChildren[0]?.getAttribute?.('data-entry-sig') || null;

  let prependCount = -1;
  if (existingTopSig) {
    for (let i = 0; i < Math.min(13, itemsWithSigs.length); i += 1) {
      if (itemsWithSigs[i].sig === existingTopSig) {
        prependCount = i;
        break;
      }
    }
  } else if (existingChildren.length === 0 && itemsWithSigs.length <= 12) {
    prependCount = itemsWithSigs.length;
  }

  if (prependCount === 0) {
    listEl.scrollTop = prevScrollTop;
    return;
  }

  if (prependCount > 0 && prependCount <= 12) {
    for (const emptyEl of [...(listEl.children || [])].filter((el) => el.classList?.contains('chronicle-empty'))) {
      emptyEl.remove?.();
    }
    for (const oldEl of existingChildren) {
      oldEl.classList?.remove('is-new-entry');
    }
    const newHtml = itemsWithSigs
      .slice(0, prependCount)
      .map(({ item, sig }) => renderItemFn(item, sig, 'is-new-entry'))
      .join('');
    const newNodes = parseHtmlNodes(doc, newHtml);
    const firstExisting = listEl.firstChild || listEl.children?.[0] || null;
    for (const node of newNodes) {
      if (typeof listEl.insertBefore === 'function') {
        listEl.insertBefore(node, firstExisting);
      } else {
        listEl.appendChild?.(node);
      }
    }
    while (listEl.children.length > 120) {
      const last = listEl.children[listEl.children.length - 1];
      if (!last) break;
      last.remove?.();
    }
    listEl.scrollTop = prevScrollTop;
    return;
  }

  listEl.innerHTML = itemsWithSigs
    .map(({ item, sig }) => renderItemFn(item, sig, ''))
    .join('');
  listEl.scrollTop = prevScrollTop;
}

function patchSceneBanner(doc, appEl, uiState, vm, st, worldCtx, country, reduced) {
  const stageEl = appEl.querySelector?.('[data-hud="scene-stage"]');
  if (!stageEl) return;
  const latest = resolveLatestSceneEvent(vm, st);

  if (!latest) {
    const svgStageSig = `svg:${Math.round(Number(st.year ?? 2000) < 2026 ? 1 : (Number(st.year ?? 2000) < 2060 ? 2 : 3))}:${Number(worldCtx?.globalNuclearWinter ?? 0) >= 20 ? 1 : 0}:${Math.round(Number(st.le ?? 70))}`;
    if (uiState.lastSceneStageSig !== svgStageSig || stageEl.querySelector?.('.scene-banner-art')) {
      stageEl.innerHTML = renderSceneBannerSVG(st, worldCtx);
      uiState.lastSceneStageSig = svgStageSig;
      if (!reduced) triggerAnimClass(uiState, stageEl, 'is-media-swap', 380);
    }
    return;
  }

  const cat = String(latest.category).trim().toLowerCase();
  const sub = String(latest.subtype || 'other').trim();
  const artUrl = getEventArtUrl(cat, sub);
  const existingFig = stageEl.querySelector?.('.scene-banner-art');
  const existingImg = existingFig?.querySelector?.('img');
  const existingArtUrl = existingImg?.dataset?.artUrl || existingImg?.getAttribute?.('data-art-url') || existingImg?.getAttribute?.('src');

  if (existingFig && existingImg && existingArtUrl === artUrl) {
    if (latest.eventId) existingFig.setAttribute?.('data-event-id', latest.eventId);
    else existingFig.removeAttribute?.('data-event-id');
    existingFig.setAttribute?.('data-category', cat);
    existingFig.setAttribute?.('data-subtype', sub);
    const captionEl = existingFig.querySelector?.('.scene-banner-art__caption');
    const nextCapSig = `${cat}:${sub}:${latest.year}`;
    if (captionEl && uiState.lastSceneStageSig !== nextCapSig) {
      const catPill = renderCategorySubtypePill(cat, sub);
      const yearBadge = `<span class="scene-banner-art__year">${biDiNum(t('game.year_entry', { year: latest.year }))}</span>`;
      captionEl.innerHTML = `${catPill}${yearBadge}`;
    }
    uiState.lastSceneStageSig = nextCapSig;
    return;
  }

  stageEl.innerHTML = renderSceneBannerStageHtml(vm, st, worldCtx, country);
  uiState.lastSceneStageSig = `art:${artUrl}:${latest.year}`;
  bindSceneImageFallback(appEl);
  if (!reduced) triggerAnimClass(uiState, stageEl, 'is-media-swap', 380);
}

function handleWorldMapSelectTarget(uiState, iso3) {
  if (!iso3 || !uiState) return;
  const modalRoot = uiState.modalRootRef?.current;
  const vm = uiState.vmRef?.current;
  const actions = uiState.actionsRef?.current || {};
  selectStrategicTargetIso3(modalRoot, iso3);
  if (typeof actions.onSelectTarget === 'function') {
    actions.onSelectTarget(iso3);
  } else if (vm?.st && iso3 !== vm.st.iso3 && vm.strategicDrawer?.open && vm.strategicDrawer.tab !== 'military') {
    actions.onOpenStrategicDrawer?.('military');
  }
}

function patchQuickPolicyPanel(appEl, uiState, st, world = null) {
  const year = Number(st.year ?? 2000);
  const curBudget = st.policies?.budgetFocus || 'balanced';
  const curDiplo = st.policies?.diploStance || 'neutral';
  const curRegime = st.policies?.regimeTrack || 'parliament';
  const cdYears = Math.max(0, Number(st.diploCooldownUntil ?? 0) - year);
  const painYears = Math.max(0, Number(st.regimePainYearsRemaining ?? 0));
  const cardMods = deriveCardMods(st.ownedCards || []);
  const draftInfo = computeDraftStripSummary(st, world, cardMods);
  const highValueAction = hasHighValueStrategicAction(st, world, cardMods);

  const menuUpdates = {
    budgetFocus: { val: t(`policy.budgetFocus.${curBudget}`), icon: resolveActionIconKey('budgetFocus', curBudget), badge: '' },
    diploStance: {
      val: t(`policy.diploStance.${curDiplo}`),
      icon: resolveActionIconKey('diploStance', curDiplo),
      badge: cdYears > 0 ? `<bdi class="qp-badge qp-badge--warn">${escapeHtml(t('game.quick_cd_badge', { years: cdYears }))}</bdi>` : '',
    },
    regimeTrack: {
      val: t(`policy.regimeTrack.${curRegime}`),
      icon: resolveActionIconKey('regimeTrack', curRegime),
      badge: painYears > 0 ? `<bdi dir="ltr" class="qp-badge qp-badge--warn">! ${painYears}</bdi>` : '',
    },
  };

  for (const btn of appEl.querySelectorAll?.('[data-policy-menu]') || []) {
    const key = btn.dataset?.policyMenu || btn.getAttribute?.('data-policy-menu');
    if (key === 'draft') {
      const draftReady = draftInfo.draftableCount > 0;
      btn.classList?.toggle('is-draft-ready', draftReady);
      btn.setAttribute?.('data-default-pillar', draftInfo.defaultPillar);
      const badgeEl = btn.querySelector?.('.qp-badge--draft');
      if (badgeEl) {
        badgeEl.textContent = String(draftInfo.draftableCount);
        setElHidden(badgeEl, !draftReady);
      }
      const deckEl = btn.querySelector?.('[data-hud="draft-deck-count"]');
      if (deckEl) deckEl.textContent = `${draftInfo.ownedCount}/${MAX_DECK_CARDS}`;
      continue;
    }
    if (key === 'actions') {
      btn.classList?.toggle('is-action-ready', highValueAction);
      const dotEl = btn.querySelector?.('.qp-dot');
      if (dotEl) setElHidden(dotEl, !highValueAction);
      continue;
    }
    const info = menuUpdates[key];
    if (!info) continue;
    const isOpen = uiState.activePolicyMenu === key;
    btn.setAttribute?.('aria-expanded', isOpen ? 'true' : 'false');
    btn.classList?.toggle('is-open', isOpen);
    btn.classList?.toggle('dq-btn--primary', isOpen);
    btn.classList?.toggle('dq-btn--ghost', !isOpen);

    if (info.val !== null) {
      const valEl = btn.querySelector?.('.qp-val-text');
      if (valEl) valEl.textContent = info.val;
    }
    const iconSlot = btn.querySelector?.('.qp-icon');
    if (iconSlot && iconSlot.getAttribute?.('data-qp-icon') !== info.icon) {
      iconSlot.setAttribute?.('data-qp-icon', info.icon);
      iconSlot.innerHTML = renderSpriteHtml('icons_actions', info.icon, 15);
    }
    const badgeSlot = btn.querySelector?.(`[data-qp-badge="${key}"]`);
    if (badgeSlot && info.badge !== null) badgeSlot.innerHTML = info.badge;
  }

  for (const slotId of POLICY_MENU_KEYS) {
    const slot = POLICY_SLOTS[slotId];
    if (!slot) continue;
    const curVal = st.policies?.[slotId] || Object.keys(slot.options || {})[0] || '';
    const headIconKey = resolveActionIconKey(slotId, curVal);
    const headStrong = appEl.querySelector?.(`[data-policy-panel="${slotId}"] .quick-popover-head strong`);
    if (headStrong && headStrong.getAttribute?.('data-qp-icon') !== headIconKey) {
      headStrong.setAttribute?.('data-qp-icon', headIconKey);
      headStrong.innerHTML = `${renderSpriteHtml('icons_actions', headIconKey, 16)} ${escapeHtml(t(slot.labelKey))}`;
    }
    const metaEl = appEl.querySelector?.(`[data-popover-meta="${slotId}"]`);
    if (metaEl) metaEl.innerHTML = buildPolicySlotMetaHtml(st, slot);

    for (const chip of appEl.querySelectorAll?.(`[data-quick-policy-slot="${slotId}"]`) || []) {
      const optId = chip.dataset?.quickPolicyValue || chip.getAttribute?.('data-quick-policy-value');
      if (!optId) continue;
      const model = buildPolicyBriefModel(st, slotId, optId, { cardMods });
      const isActive = model.status === 'current';
      const isBlocked = model.status !== 'ready' && model.status !== 'current';
      chip.setAttribute?.('aria-pressed', isActive ? 'true' : 'false');
      chip.classList?.toggle('is-active', isActive);
      chip.classList?.toggle('dq-btn--primary', isActive);
      chip.classList?.toggle('dq-btn--ghost', !isActive);
      setBtnDisabled(chip, isBlocked, isBlocked ? model.status : '');
      const chipMetaEl = chip.querySelector?.('[data-chip-meta]');
      if (chipMetaEl) {
        const nextMetaHtml = renderPolicyChipMetaHtml(model, isActive);
        if (chipMetaEl.innerHTML !== nextMetaHtml) chipMetaEl.innerHTML = nextMetaHtml;
      }
    }
  }
}

function patchMoodWall(appEl, uiState, st, world, worldCtx, reduced) {
  const officialMoods = computeOfficialMoods(st, worldCtx);
  const variant = resolveOfficialVariant(st);
  const variantChanged = Boolean(uiState.lastOfficialVariant && uiState.lastOfficialVariant !== variant);
  uiState.lastOfficialVariant = variant;

  const year = Number(st?.year ?? 2000);
  const advisorData = computeCabinetAdviceForVm(st, world, worldCtx);
  const shakeFlags = syncAdvisorShakeState(uiState.advisorShakeMap, advisorData.byRole, year);
  uiState.lastAdvisorData = advisorData;
  const prevShakeKeys = uiState.lastShakeAlertKeys || {};
  const nextShakeKeys = {};
  const newlyShakingRoles = [];
  for (const role of ADVISOR_ROLES) {
    const adv = advisorData.byRole?.[role];
    const activeKey = shakeFlags[role] && adv?.urgency === 'urgent'
      ? (uiState.advisorShakeMap[role]?.alertKey || role)
      : null;
    nextShakeKeys[role] = activeKey;
    if (activeKey && prevShakeKeys[role] !== activeKey) {
      newlyShakingRoles.push(role);
    }
  }
  uiState.lastShakeAlertKeys = nextShakeKeys;
  if (newlyShakingRoles.length > 0 && !uiState.vmRef.current?.autoMode) {
    uiState.actionsRef.current?.onAdvisorAlert?.(newlyShakingRoles);
  }

  const goalPillEl = appEl.querySelector?.('[data-hud="advisor-goal-pill"]');
  if (goalPillEl && advisorData.goal) {
    const pill = resolveAdvisorGoalPillData(advisorData.goal);
    goalPillEl.className = `advisor-goal-pill advisor-goal-pill--${pill.layer}`;
    goalPillEl.setAttribute?.('data-goal-layer', pill.layer);
    goalPillEl.setAttribute?.('data-goal-id', pill.goalId);
    goalPillEl.setAttribute?.('data-baseline-goal-id', pill.baselineGoalId);
    const iconEl = goalPillEl.querySelector?.('.advisor-goal-pill__icon');
    if (iconEl) iconEl.textContent = pill.icon;
    const textEl = goalPillEl.querySelector?.('.advisor-goal-pill__text');
    if (textEl) textEl.textContent = pill.text;
  }

  for (const card of appEl.querySelectorAll?.('.official-card[data-role]') || []) {
    const role = card.dataset?.role || card.getAttribute?.('data-role');
    if (!role) continue;
    const rawMood = officialMoods[role];
    const nextMoodKey = (rawMood && typeof rawMood === 'object' ? rawMood.mood : rawMood) || 'calm';
    const nextReasonKey = (rawMood && typeof rawMood === 'object' ? rawMood.reasonKey : null) || `mood.reason.${role}.balanced`;
    const prevMoodKey = card.dataset?.mood || card.getAttribute?.('data-mood');

    if (variantChanged) {
      const img = card.querySelector?.('.official-portrait-img');
      if (img) img.src = getOfficialPortraitUrl(role, variant);
    }

    const moodLabel = t(`mood.label.${nextMoodKey}`);
    const reasonText = t(nextReasonKey);

    if (prevMoodKey !== nextMoodKey) {
      card.setAttribute?.('data-mood', nextMoodKey);
      const wrap = card.querySelector?.('.official-portrait-wrap');
      const oldBadge = wrap?.querySelector?.('.official-mood-badge');
      const badgeHtml = renderMoodBadge(nextMoodKey, 20, {
        title: `${moodLabel}: ${reasonText}`,
        ariaLabel: moodLabel,
      });
      if (oldBadge && wrap) {
        const doc = appEl.ownerDocument;
        const nodes = doc ? parseHtmlNodes(doc, badgeHtml) : [];
        if (nodes[0]) {
          oldBadge.remove?.();
          wrap.appendChild?.(nodes[0]);
          if (!reduced) triggerAnimClass(uiState, nodes[0], 'is-mood-pop', 380);
        }
      }
    }

    const tagEl = card.querySelector?.('.official-mood-tag');
    if (tagEl) tagEl.textContent = moodLabel;
    const reasonEl = card.querySelector?.('.official-mood-reason');
    if (reasonEl) {
      reasonEl.textContent = reasonText;
      reasonEl.setAttribute?.('title', reasonText);
    }

    const adv = advisorData.byRole?.[role] || null;
    const urgency = adv?.urgency === 'urgent' || adv?.urgency === 'advisory' ? adv.urgency : 'steady';
    const alertKey = adv?.alert?.alertKey || '';
    const isShaking = Boolean(shakeFlags[role]);
    const isOpen = uiState.activeAdvisorRole === role;

    card.setAttribute?.('data-advisor-urgency', urgency);
    if (alertKey) {
      card.setAttribute?.('data-advisor-alert', alertKey);
    } else {
      card.removeAttribute?.('data-advisor-alert');
      if (card.dataset) delete card.dataset.advisorAlert;
    }
    card.setAttribute?.('aria-expanded', isOpen ? 'true' : 'false');
    card.classList?.toggle('is-advisor-open', isOpen);
    card.classList?.toggle('is-advisor-shaking', isShaking);

    const dotEl = card.querySelector?.('.official-alert-dot');
    if (dotEl) setElHidden(dotEl, urgency !== 'urgent');
  }

  if (uiState.activeAdvisorRole) {
    applyAdvisorPopoverDom(appEl, uiState, uiState.activeAdvisorRole, advisorData);
  } else {
    const advPopover = appEl.querySelector?.('[data-hud="advisor-popover"]');
    if (advPopover && !advPopover.hidden) {
      applyAdvisorPopoverDom(appEl, uiState, null, advisorData);
    }
  }

  const publicGrid = computePublicMoodGrid(st, worldCtx);
  const cells = appEl.querySelectorAll?.('.mood-grid-cell') || [];
  const rawGrid = Array.isArray(publicGrid?.grid100) ? publicGrid.grid100 : [];
  for (let i = 0; i < cells.length; i += 1) {
    const cell = cells[i];
    const nextMood = rawGrid[i] || publicGrid?.breakdown?.[0]?.mood || 'calm';
    if (cell.getAttribute?.('data-mood') !== nextMood) {
      cell.setAttribute?.('data-mood', nextMood);
      cell.innerHTML = renderSpriteHtml('icons_moods', nextMood, 18);
      if (!reduced) triggerAnimClass(uiState, cell, 'is-cell-flash', 350);
    }
  }

  const legendEl = appEl.querySelector?.('.mood-legend');
  if (legendEl) {
    const activeItems = (publicGrid?.breakdown || []).filter((item) => Number(item?.pct ?? 0) > 0);
    const existingLegendKeys = [...(legendEl.querySelectorAll?.('[data-num-key^="moodLegend:"]') || [])]
      .map((n) => n.dataset?.numKey || n.getAttribute?.('data-num-key') || '');
    const nextLegendKeys = activeItems.map((item) => `moodLegend:${item.mood}`);
    const sameKeys = existingLegendKeys.length === nextLegendKeys.length
      && existingLegendKeys.every((k, idx) => k === nextLegendKeys[idx]);
    if (!sameKeys) {
      legendEl.innerHTML = activeItems.map((item) => {
        const label = t(`mood.label.${item.mood}`);
        const reason = item.reasonKey ? t(item.reasonKey) : t(`mood.public.${item.mood}`);
        const sprite = renderSpriteHtml('icons_moods', item.mood, 16);
        return (
          `<div class="mood-legend-item" title="${escapeHtml(reason)}">`
          + `${sprite}`
          + `<span class="mood-legend-name">${escapeHtml(label)}</span>`
          + `<span class="mood-legend-pct"><bdi dir="ltr" data-num-key="moodLegend:${escapeHtml(item.mood)}" data-num-fmt="pct">${item.pct}%</bdi></span>`
          + `<span class="mood-legend-desc">${escapeHtml(reason)}</span>`
          + '</div>'
        );
      }).join('');
    }
  }
}

function applyAutoResumeToVm(vm, didResume) {
  if (!didResume || !vm) return vm;
  return {
    ...vm,
    paused: false,
    autoPaused: false,
    yearClock: vm.yearClock
      ? {
          ...vm.yearClock,
          paused: false,
          autoPaused: false,
          running: Boolean(!vm.awaitChoice && !vm.yearClock.waiting && !vm.yearClock.ended),
        }
      : vm.yearClock,
  };
}

/**
 * Incrementally patch .screen-game DOM in place when runKey matches,
 * preserving scene <img> (when src unchanged), 6 official portrait <img>s, <canvas>,
 * activePolicyMenu, worldMapRankMode, <details>.open, and both chronicle scrollTops.
 * @param {Element} appEl
 * @param {Element|null} modalRoot
 * @param {object} vm
 * @param {object} [actions]
 */
export function patchGameScreen(appEl, modalRoot, vm, actions = {}) {
  if (!appEl || !vm?.st) return;
  const doc = appEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (!doc || typeof doc.createElement !== 'function') return;

  const uiState = getOrCreateGameUiState(appEl, actions, vm, modalRoot);
  let didResume = false;
  if (vm.awaitChoice) {
    if (uiState.activePolicyMenu && setActivePolicyMenu(appEl, uiState, null, { silent: true })) {
      didResume = true;
    }
    if (uiState.activeAdvisorRole && setActiveAdvisorRole(appEl, uiState, null, { silent: true })) {
      didResume = true;
    }
  }
  const effectiveVm = applyAutoResumeToVm(vm, didResume);
  uiState.vmRef.current = effectiveVm;
  const st = effectiveVm.st;
  const world = effectiveVm.world || {};
  const lang = getLang();
  const dir = getDir(lang);
  const runKey = buildGameRunKey(effectiveVm, lang, dir);
  const country = countryName(st.iso2 || st.iso3, lang);
  const year = Number(st.year ?? 2000);
  const nuclearWinter = Number(world.nuclearWinter ?? 0);
  const eraNum = year < 2026 ? 1 : (year < 2060 ? 2 : 3);
  const eraKey = nuclearWinter >= 20 ? 'era.nuclear' : `era.${eraNum}`;
  const eraSpriteKey = nuclearWinter >= 20 ? 'war_flame' : `era_${eraNum}`;
  const regimeKey = st.policies?.regimeTrack || 'parliament';
  const worldCtx = typeof world.getWorldCtx === 'function' ? world.getWorldCtx(st.iso3) : { year, globalNuclearWinter: nuclearWinter };
  const debtRatioPct = Math.round((Number(st.cumulativeDebt ?? 0) / ANNUAL_REVENUE_BASE) * 100);
  const reduced = effectiveVm.reducedMotion !== undefined ? Boolean(effectiveVm.reducedMotion) : isReducedMotion();
  const fxEnabled = effectiveVm.fxEnabled !== false;
  const sfxEnabled = effectiveVm.sfxEnabled !== undefined ? Boolean(effectiveVm.sfxEnabled) : isSfxEnabled();

  // 1. Experience banner & Topbar controls
  const expSpan = appEl.querySelector?.('.experience-banner span');
  if (expSpan) expSpan.textContent = `🧭 ${t('game.experience_banner', { country, year })}`;

  const pauseBtn = appEl.querySelector?.('[data-action="toggle-pause"]');
  if (pauseBtn) {
    pauseBtn.textContent = t(effectiveVm.paused ? 'ui.play' : 'ui.pause');
    pauseBtn.setAttribute?.('aria-pressed', effectiveVm.paused ? 'true' : 'false');
  }

  for (const spdBtn of appEl.querySelectorAll?.('[data-speed]') || []) {
    const sp = Number(spdBtn.dataset?.speed || spdBtn.getAttribute?.('data-speed'));
    const isSelected = Number(effectiveVm.speed) === sp;
    spdBtn.setAttribute?.('aria-pressed', isSelected ? 'true' : 'false');
    spdBtn.classList?.toggle('dq-btn--primary', isSelected && !effectiveVm.paused);
    spdBtn.classList?.toggle('dq-btn--ghost', !isSelected || Boolean(effectiveVm.paused));
  }

  const autoBtn = appEl.querySelector?.('[data-action="toggle-auto"]');
  if (autoBtn) {
    autoBtn.classList?.toggle('dq-btn--gold', Boolean(effectiveVm.autoMode));
    autoBtn.classList?.toggle('dq-btn--ghost', !effectiveVm.autoMode);
  }
  const fxBtn = appEl.querySelector?.('[data-action="toggle-fx"]');
  if (fxBtn) {
    fxBtn.setAttribute?.('aria-pressed', fxEnabled ? 'true' : 'false');
    fxBtn.textContent = t(fxEnabled ? 'ui.theme_fx_on' : 'ui.theme_fx_off');
  }
  const sfxBtn = appEl.querySelector?.('[data-action="toggle-sfx"]');
  if (sfxBtn) {
    sfxBtn.setAttribute?.('aria-pressed', sfxEnabled ? 'true' : 'false');
    sfxBtn.textContent = t(sfxEnabled ? 'ui.theme_sfx_on' : 'ui.theme_sfx_off');
  }
  const motionBtn = appEl.querySelector?.('[data-action="toggle-motion"]');
  if (motionBtn) motionBtn.textContent = t(reduced ? 'ui.reduced_motion_on' : 'ui.reduced_motion_off');

  const eraBadge = appEl.querySelector?.('[data-hud="era-badge"]');
  if (eraBadge && eraBadge.getAttribute?.('data-era-key') !== eraKey) {
    eraBadge.setAttribute?.('data-era-key', eraKey);
    eraBadge.innerHTML = `${renderSpriteHtml('icons_tech_status', eraSpriteKey, 16)} ${escapeHtml(t(eraKey))}`;
  }
  const regimeBadge = appEl.querySelector?.('[data-hud="regime-badge"]');
  if (regimeBadge && regimeBadge.getAttribute?.('data-regime-key') !== regimeKey) {
    regimeBadge.setAttribute?.('data-regime-key', regimeKey);
    regimeBadge.innerHTML = `${renderSpriteHtml('icons_actions', regimeKey, 16)} ${escapeHtml(t(`policy.regimeTrack.${regimeKey}`))}`;
  }

  // 2. Left column: Resources, Metrics + pure-display Synergies, Factions
  const debtBadge = appEl.querySelector?.('[data-hud="debt-badge"]');
  if (debtBadge) debtBadge.classList?.toggle('is-debt-danger', debtRatioPct >= 100);

  const debtRow = appEl.querySelector?.('[data-hud="resource-debt-row"]');
  if (debtRow) {
    const existingBankrupt = debtRow.querySelector?.('[data-hud="bankrupt-badge"]');
    const bCount = Number(st.bankruptCount ?? 0);
    if (bCount > 0 && !existingBankrupt) {
      const nodes = parseHtmlNodes(
        doc,
        `<span class="pill-badge pill-badge--danger" data-hud="bankrupt-badge"><bdi dir="ltr" data-num-key="bankruptCount" data-num-fmt="bankrupt_badge">${escapeHtml(t('game.bankrupt_badge', { count: bCount }))}</bdi></span>`,
      );
      if (nodes[0]) debtRow.appendChild?.(nodes[0]);
    } else if (bCount <= 0 && existingBankrupt) {
      existingBankrupt.remove?.();
    }
  }

  const swissModel = buildSwissBriefModel(st, null, 8);
  const swissBtn = appEl.querySelector?.('[data-action="spend-swiss"]');
  if (swissBtn) {
    const swissBlocked = swissModel.status !== 'ready';
    const swissReason = swissModel.status === 'cooldown'
      ? 'swiss_cooldown'
      : (swissBlocked ? swissModel.status : '');
    setBtnDisabled(swissBtn, swissBlocked, swissReason);
  }
  const swissCdBadge = appEl.querySelector?.('[data-hud="swiss-cooldown-badge"]');
  if (swissCdBadge) {
    const cdYears = swissModel.cooldownRemaining;
    setElHidden(swissCdBadge, cdYears <= 0);
    swissCdBadge.textContent = cdYears > 0 ? t('policy.swiss_cooldown_badge', { years: cdYears }) : '';
  }

  const hints = getPendingInertiaHints(st);
  for (const key of METRIC_KEYS) {
    const val = Number(st[key] ?? 0);
    const cap = key === 'tech' && year >= 2026 ? 200 : 100;
    const pct = Math.max(0, Math.min(100, (val / cap) * 100));
    const fill = appEl.querySelector?.(`[data-bar-key="metric:${key}"]`);
    if (fill) fill.style?.setProperty?.('--bar-pct', `${pct.toFixed(1)}%`);
    const inertiaSlot = appEl.querySelector?.(`[data-metric-inertia="${key}"]`);
    if (inertiaSlot) {
      const nextArrow = buildInertiaArrowHtml(key, hints, country, year);
      if (inertiaSlot.innerHTML !== nextArrow) {
        inertiaSlot.innerHTML = nextArrow;
      }
    }
  }

  const cardModsForHud = deriveCardMods(st.ownedCards || []);
  const geoSumHud = resolvePlayerGeoSummary(st, world, cardModsForHud);
  const milSubSummary = appEl.querySelector?.('[data-hud="mil-sub-bars"] .mil-sub-summary');
  if (milSubSummary) {
    const nextMilSummary = `${escapeHtml(t('hud.army'))} <bdi dir="ltr">${geoSumHud.army}</bdi> · ${escapeHtml(t('hud.navy'))} <bdi dir="ltr">${geoSumHud.navy}</bdi> · ${escapeHtml(t('hud.intel'))} <bdi dir="ltr">${geoSumHud.intel}</bdi>`;
    if (milSubSummary.innerHTML !== nextMilSummary) milSubSummary.innerHTML = nextMilSummary;
  }
  for (const [subK, subV] of [['army', geoSumHud.army], ['navy', geoSumHud.navy], ['intel', geoSumHud.intel]]) {
    const subFill = appEl.querySelector?.(`[data-bar-key="metric:${subK}"]`);
    if (subFill) subFill.style?.setProperty?.('--bar-pct', `${Math.max(0, Math.min(100, subV))}%`);
  }
  const v39SummaryEl = appEl.querySelector?.('[data-hud="v39-summary"]');
  if (v39SummaryEl) {
    const nextSumHtml = buildV39SummaryRowsHtml(st, world, cardModsForHud, lang);
    if (v39SummaryEl.innerHTML !== nextSumHtml) v39SummaryEl.innerHTML = nextSumHtml;
  }
  const axesListEl = appEl.querySelector?.('[data-hud="v39-axes-list"]');
  if (axesListEl) {
    const nextAxesHtml = buildSixAxesBarsHtml(st, world);
    if (axesListEl.innerHTML !== nextAxesHtml) axesListEl.innerHTML = nextAxesHtml;
  }

  const metricsPanel = appEl.querySelector?.('[data-hud="metrics-panel"]');
  if (metricsPanel) {
    const payload = buildSynergyStripPayload(st, cardModsForHud);
    const curStrip = metricsPanel.querySelector?.('[data-hud="synergy-strip"]');
    const prevSig = curStrip?.getAttribute?.('data-synergy-sig') || '';
    if (!payload) {
      if (curStrip) curStrip.remove?.();
    } else if (!curStrip) {
      const nodes = parseHtmlNodes(doc, renderSynergyStripHtml(st, cardModsForHud));
      if (nodes[0]) {
        metricsPanel.appendChild?.(nodes[0]);
        if (!reduced) triggerAnimClass(uiState, nodes[0], 'is-synergy-pulse', 450);
      }
    } else if (prevSig !== payload.sig) {
      curStrip.setAttribute?.('data-synergy-sig', payload.sig);
      curStrip.classList?.toggle('is-ramp', payload.isRampOnly);
      if (payload.ramp) {
        curStrip.setAttribute?.('data-world-vault-ramp', `${payload.ramp.cur}/${payload.ramp.need}`);
      } else {
        curStrip.removeAttribute?.('data-world-vault-ramp');
      }
      curStrip.textContent = payload.text;
      if (!reduced) triggerAnimClass(uiState, curStrip, 'is-synergy-pulse', 450);
    }
  }

  const factions = st.factions || {};
  const ultimatums = st.activeUltimatums || {};
  const lowList = Object.entries(factions).filter(([, v]) => Number(v) < 30);
  const hasAlert = lowList.length > 0 || Object.keys(ultimatums).length > 0;
  const alertBanner = appEl.querySelector?.('[data-hud="faction-alert"]');
  if (alertBanner) {
    setElHidden(alertBanner, !hasAlert);
    if (hasAlert) {
      alertBanner.textContent = `⚠️ ${t('game.factions_alert', { count: Math.max(lowList.length, Object.keys(ultimatums).length) })}`;
    }
  }
  for (const pair of FACTION_PAIRS) {
    const lVal = Math.round(Number(factions[pair.left] ?? 50));
    const rVal = Math.round(Number(factions[pair.right] ?? 50));
    const warn = lVal < 30 || rVal < 30 || Boolean(ultimatums[pair.left]) || Boolean(ultimatums[pair.right]);
    const badge = appEl.querySelector?.(`[data-pair="${pair.id}"]`);
    if (badge) {
      const wasWarn = badge.classList?.contains('pill-badge--danger');
      badge.classList?.toggle('pill-badge--danger', warn);
      if (wasWarn !== warn) {
        const iconSlot = badge.querySelector?.(`[data-pair-icon="${pair.id}"]`);
        if (iconSlot) {
          iconSlot.innerHTML = warn
            ? renderSpriteHtml('icons_tech_status', 'faction_angry', 16)
            : renderSpriteHtml('icons_tech_status', 'faction_happy', 16);
        }
      }
    }
  }
  for (const pair of FACTION_PAIRS) {
    for (const f of [pair.leftDef, pair.rightDef]) {
      const val = Math.round(Number(factions[f.id] ?? 50));
      const ult = ultimatums[f.id];
      const warn = val < 30 || Boolean(ult);
      const row = appEl.querySelector?.(`.faction-detail-row[data-faction="${f.id}"]`);
      if (row) row.classList?.toggle('is-warning', warn);
      const barFill = appEl.querySelector?.(`[data-bar-key="faction:${f.id}"]`);
      if (barFill) barFill.style?.setProperty?.('--bar-pct', `${val}%`);
      const actSlot = appEl.querySelector?.(`[data-faction-actions="${f.id}"]`);
      if (actSlot) {
        const nextHtml = buildFactionActionsHtml(f, ult, warn, st.swissFund, swissModel.cooldownRemaining);
        if (actSlot.innerHTML !== nextHtml || (!nextHtml && (actSlot.children?.length || 0) > 0)) {
          actSlot.innerHTML = nextHtml;
        }
      }
    }
  }

  // 3. Center column: Scene banner, Quick Policy Bar + Popover, Dual Chronicles, Media Strip, Inline World Map
  patchSceneBanner(doc, appEl, uiState, effectiveVm, st, worldCtx, country, reduced);
  patchQuickPolicyPanel(appEl, uiState, st, world);

  const { playerCount, worldCount, playerItems, worldItems } = buildDualChronicleLists(st, world);
  const playerScrollEl = appEl.querySelector?.('.chronicle-list--player');
  const worldScrollEl = appEl.querySelector?.('.chronicle-list--world');
  patchChronicleScroll(
    doc,
    playerScrollEl,
    playerItems,
    (item, sig, extraCls) => formatChronicleItem(item, country, lang, sig, extraCls),
    'game.chronicle_empty',
  );
  patchChronicleScroll(
    doc,
    worldScrollEl,
    worldItems,
    (item, sig, extraCls) => formatWorldLogItem(item, lang, country, sig, extraCls),
    'game.world_chronicle_empty',
  );

  const media = resolveMediaBarStrings(effectiveVm.pendingMedia, st);
  const mediaSig = `${media.state}\n${media.market}\n${media.tabloid}`;
  const mediaBar = appEl.querySelector?.('.game-media-bar');
  if (mediaBar && mediaBar.getAttribute?.('data-media-sig') !== mediaSig) {
    mediaBar.setAttribute?.('data-media-sig', mediaSig);
    for (const [slotName, txt] of [['state', media.state], ['market', media.market], ['tabloid', media.tabloid]]) {
      const slotText = mediaBar.querySelector?.(`[data-media-slot="${slotName}"] .media-card-text`);
      if (slotText) slotText.textContent = txt;
    }
    if (!reduced) triggerAnimClass(uiState, mediaBar, 'is-media-swap', 380);
  }

  const worldMapEl = appEl.querySelector?.('[data-hud="world-map-inline"]');
  if (worldMapEl) {
    const isStepping = Boolean(effectiveVm.yearClock?.stepping);
    const skipCanvas = isStepping && (year % 2 === 1);
    const mapModel = syncWorldMapPanel(worldMapEl, world, st.iso3, uiState.worldMapRankMode, {
      skipCanvas,
      onSelectTarget: (iso3) => handleWorldMapSelectTarget(uiState, iso3),
    });
    const doomsdayEl = worldMapEl.querySelector?.('.world-doomsday');
    const clock = Math.round(Number(mapModel?.doomsdayClock ?? world?.doomsdayClock ?? 15));
    if (doomsdayEl) {
      doomsdayEl.classList?.toggle('is-doomsday-alert', clock >= 50);
      if (!reduced && uiState.lastDoomsdayClock !== null && clock > uiState.lastDoomsdayClock) {
        triggerAnimClass(uiState, doomsdayEl, 'anim-shake-x', 420);
      }
    }
    uiState.lastDoomsdayClock = clock;
  }

  // 4. Right column: Mood wall, Peers, Century 100 grid
  patchMoodWall(appEl, uiState, st, world, worldCtx, reduced);

  for (const peer of effectiveVm.peers || []) {
    const iso3 = peer.iso3 || peer.state?.iso3;
    const row = appEl.querySelector?.(`.peer-mini-row[data-peer="${iso3}"]`);
    if (!row) continue;
    const rank = world?.powerRankMap?.[iso3] || peer.state?.powerRank || 193;
    if (peer.dead) {
      const wasDead = row.classList?.contains('is-dead');
      row.classList?.add('is-dead');
      if (!wasDead) {
        const statusSpan = row.querySelector?.('.peer-mini-status');
        if (statusSpan) {
          statusSpan.innerHTML = biDiNum(t('game.peers_dead', {
            year: peer.deathYear || peer.state?.year,
            reason: t(`game.status_${peer.deathReason === 'annexed' ? 'fallen' : (peer.deathReason || 'dissolved')}`),
          }));
        }
      }
    } else {
      const prevRank = Number(row.getAttribute?.('data-peer-rank') ?? rank);
      row.setAttribute?.('data-peer-rank', String(rank));
      if (!reduced && prevRank !== rank) {
        triggerAnimClass(uiState, row, 'is-rank-flash', 420);
      }
    }
  }

  const yearAdvanced = uiState.lastYear !== null && year > uiState.lastYear;
  uiState.lastYear = year;
  const cells = buildCenturyGridCells(st);
  for (const { y, tone, isCurrent } of cells) {
    const cell = appEl.querySelector?.(`.century-cell[data-year="${y}"]`);
    if (!cell) continue;
    cell.className = `century-cell century-cell--${tone}${isCurrent ? ' is-current' : ''}`;
    if (!reduced && isCurrent && yearAdvanced) {
      triggerAnimClass(uiState, cell, 'is-year-ping', 460);
    }
  }

  // 5. Coordinate v3.9 overlays (4-pillar card draft, p_bloc_founder choice, strategic drawer)
  syncCardDraftOverlay(modalRoot, effectiveVm, actions);
  syncStrategicDrawerOverlay(modalRoot, effectiveVm, actions);

  // 6. Coordinate with independent #hud-fx-root overlay (rolling counters, floats, year bar)
  syncGameHudFx(appEl, modalRoot, effectiveVm, {
    runKey,
    chroniclePlayerCount: playerCount,
    chronicleWorldCount: worldCount,
  });
}

/**
 * Mount rendered screen into #app (or incrementally patch .screen-game) and bind handlers cleanly.
 */
export function renderApp(appEl, modalRoot, fxRoot, vm, actions = {}) {
  if (!appEl) return;
  const hasRealDom = typeof appEl.ownerDocument?.createElement === 'function';
  const lang = getLang();
  const dir = getDir(lang);

  if (vm.screen === 'home') {
    endRankRunKey = null;
    endRankState = createDefaultEndRankState();
  }

  if (vm.screen === 'game' && vm.st && hasRealDom) {
    const runKey = buildGameRunKey(vm, lang, dir);
    const existingScreen = appEl.querySelector?.('.screen-game');
    const existingKey = existingScreen?.dataset?.runKey || existingScreen?.getAttribute?.('data-run-key');
    if (existingScreen && existingKey === runKey) {
      patchGameScreen(appEl, modalRoot, vm, actions);
      return;
    }

    const didResume = teardownGameUi(appEl);
    resetHudFx(appEl);
    const effectiveVm = applyAutoResumeToVm(vm, didResume);
    const uiState = getOrCreateGameUiState(appEl, actions, effectiveVm, modalRoot);
    const nextRunBaseKey = buildGameRunBaseKey(effectiveVm);
    if (uiState.runBaseKey !== nextRunBaseKey) {
      uiState.runBaseKey = nextRunBaseKey;
      uiState.advisorShakeMap = {};
      uiState.lastShakeAlertKeys = {};
    }
    uiState.activePolicyMenu = null;
    uiState.activeAdvisorRole = null;
    uiState.worldMapRankMode = effectiveVm.worldMapRankMode || 'power';
    uiState.runKey = runKey;
    uiState.lastOfficialVariant = resolveOfficialVariant(effectiveVm.st);
    uiState.lastYear = Number(effectiveVm.st.year ?? 2000);
    uiState.lastDoomsdayClock = Math.round(Number(effectiveVm.world?.doomsdayClock ?? 15));

    const mountWorld = effectiveVm.world || {};
    const mountYear = Number(effectiveVm.st.year ?? 2000);
    const mountWinter = Number(mountWorld.nuclearWinter ?? 0);
    const mountWorldCtx = typeof mountWorld.getWorldCtx === 'function'
      ? mountWorld.getWorldCtx(effectiveVm.st.iso3)
      : { year: mountYear, globalNuclearWinter: mountWinter };
    const advisorData = computeCabinetAdviceForVm(effectiveVm.st, mountWorld, mountWorldCtx);
    const shakeFlags = syncAdvisorShakeState(uiState.advisorShakeMap, advisorData.byRole, mountYear);
    uiState.lastAdvisorData = advisorData;
    const seededShakeKeys = {};
    for (const role of ADVISOR_ROLES) {
      const adv = advisorData.byRole?.[role];
      seededShakeKeys[role] = shakeFlags[role] && adv?.urgency === 'urgent'
        ? (uiState.advisorShakeMap[role]?.alertKey || role)
        : null;
    }
    uiState.lastShakeAlertKeys = seededShakeKeys;

    appEl.innerHTML = renderGameScreen(effectiveVm, {
      activePolicyMenu: uiState.activePolicyMenu,
      activeAdvisorRole: uiState.activeAdvisorRole,
      advisorData,
      shakeFlags,
      worldMapRankMode: uiState.worldMapRankMode,
    });
    bindGameScreenDelegation(appEl, uiState);
    bindSceneImageFallback(appEl);

    const worldMapEl = appEl.querySelector?.('[data-hud="world-map-inline"]');
    if (worldMapEl) {
      const clock = Math.round(Number(effectiveVm.world?.doomsdayClock ?? 15));
      worldMapEl.querySelector?.('.world-doomsday')?.classList?.toggle('is-doomsday-alert', clock >= 50);
      syncWorldMapPanel(worldMapEl, effectiveVm.world, effectiveVm.st.iso3, uiState.worldMapRankMode, {
        onSelectTarget: (iso3) => handleWorldMapSelectTarget(uiState, iso3),
      });
    }

    syncCardDraftOverlay(modalRoot, effectiveVm, actions);
    syncStrategicDrawerOverlay(modalRoot, effectiveVm, actions);

    const { playerCount, worldCount } = buildDualChronicleLists(effectiveVm.st, effectiveVm.world);
    syncGameHudFx(appEl, modalRoot, effectiveVm, {
      runKey,
      chroniclePlayerCount: playerCount,
      chronicleWorldCount: worldCount,
    });
    return;
  }

  teardownGameUi(appEl);
  const existingUiState = GAME_UI_STATES.get(appEl);
  if (existingUiState) {
    existingUiState.runBaseKey = null;
    existingUiState.advisorShakeMap = {};
    existingUiState.lastShakeAlertKeys = {};
    existingUiState.lastAdvisorData = null;
  }
  if (vm.screen !== 'game' && vm.screen !== 'end') {
    resetHudFx(appEl);
  }

  const prevScrollPlayer = appEl.querySelector?.('.chronicle-list--player')?.scrollTop
    || appEl.querySelector?.('.chronicle-list')?.scrollTop || 0;
  const prevScrollWorld = appEl.querySelector?.('.chronicle-list--world')?.scrollTop || 0;
  const prevOpen = {
    factions: appEl.querySelector?.('.factions-collapse')?.open,
    mood: appEl.querySelector?.('.mood-public-collapse')?.open,
  };

  appEl.innerHTML = renderScreenHtml(vm.screen, vm);

  const playerChronicle = appEl.querySelector?.('.chronicle-list--player') || appEl.querySelector?.('.chronicle-list');
  if (playerChronicle && prevScrollPlayer > 0) playerChronicle.scrollTop = prevScrollPlayer;
  const worldChronicle = appEl.querySelector?.('.chronicle-list--world');
  if (worldChronicle && prevScrollWorld > 0) worldChronicle.scrollTop = prevScrollWorld;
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
  const sfxBtn = appEl.querySelector('[data-action="toggle-sfx"]');
  if (sfxBtn) sfxBtn.onclick = () => actions.onToggleSfx?.();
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
    // Stub-DOM fallback when appEl.ownerDocument.createElement is unavailable
    const pauseBtn = appEl.querySelector('[data-action="toggle-pause"]');
    if (pauseBtn) pauseBtn.onclick = () => actions.onTogglePause?.();
    for (const spdBtn of appEl.querySelectorAll('[data-speed]')) {
      spdBtn.onclick = () => actions.onSetSpeed?.(Number(spdBtn.dataset.speed));
    }
    const stepBtn = appEl.querySelector('[data-action="step-choice"]');
    if (stepBtn) stepBtn.onclick = () => actions.onStepToChoice?.();
    const autoBtn = appEl.querySelector('[data-action="toggle-auto"]');
    if (autoBtn) autoBtn.onclick = () => actions.onToggleAuto?.();
    const exitExpBtn = appEl.querySelector('[data-action="exit-experience"]');
    if (exitExpBtn) exitExpBtn.onclick = () => actions.onExitExperience?.();
    const swissBtn = appEl.querySelector('[data-action="spend-swiss"]');
    if (swissBtn) {
      swissBtn.onclick = () => {
        if (swissBtn.getAttribute?.('aria-disabled') === 'true') return;
        actions.onSpendSwiss?.();
      };
    }
    const ubiBtn = appEl.querySelector('[data-action="enact-ubi"]');
    if (ubiBtn) {
      ubiBtn.onclick = () => {
        if (ubiBtn.getAttribute?.('aria-disabled') === 'true') return;
        actions.onEnactUbi?.();
      };
    }
    const rushBtn = appEl.querySelector('[data-action="rush-project"]');
    if (rushBtn) {
      rushBtn.onclick = () => {
        if (rushBtn.getAttribute?.('aria-disabled') === 'true') return;
        actions.onRushProject?.(
          typeof rushBtn.getBoundingClientRect === 'function' ? rushBtn.getBoundingClientRect() : null,
        );
      };
    }
    for (const qBtn of appEl.querySelectorAll('[data-quick-policy-slot]')) {
      qBtn.onclick = () => {
        if (qBtn.getAttribute?.('aria-disabled') === 'true') return;
        const slot = qBtn.dataset.quickPolicySlot;
        const val = qBtn.dataset.quickPolicyValue;
        if (!slot || !val || vm.st?.policies?.[slot] === val) return;
        actions.onSwitchPolicy?.(slot, val);
      };
    }
    for (const techBtn of appEl.querySelectorAll('[data-upgrade-tech]')) {
      techBtn.onclick = () => {
        if (techBtn.getAttribute?.('aria-disabled') === 'true') return;
        actions.onUpgradeTech?.(
          techBtn.dataset.upgradeTech,
          typeof techBtn.getBoundingClientRect === 'function' ? techBtn.getBoundingClientRect() : null,
        );
      };
    }
    for (const appBtn of appEl.querySelectorAll('[data-appease-faction]')) {
      appBtn.onclick = () => {
        if (appBtn.getAttribute?.('aria-disabled') === 'true') return;
        actions.onAppeaseFaction?.(appBtn.dataset.appeaseFaction);
      };
    }
    bindSceneImageFallback(appEl);
    return;
  }

  if (vm.screen === 'end') {
    animateEndEntrance(appEl, vm);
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
    const rankState = resolveEndRankState(vm.st);
    const updateEndRankingsDom = ({ scrollToPlayer = false } = {}) => {
      const lang = getLang();
      const res = buildDetailedRankings(vm.world || {}, vm.st, vm.peers || [], {
        sortBy: rankState.sortBy,
        continent: rankState.continent,
        status: rankState.status,
        query: rankState.query,
        lang,
      });
      const { countText, total } = computeVisibleRankingSlice(res, rankState);
      const wrapEl = appEl.querySelector('#end-ranking-table-wrap');
      if (wrapEl) wrapEl.innerHTML = renderEndRankingTableHtml(res, rankState);
      const countEl = appEl.querySelector('#end-ranking-count');
      if (countEl) countEl.innerHTML = biDiNum(countText);
      for (const tab of appEl.querySelectorAll('[data-rank-sort]')) {
        const isAct = tab.dataset.rankSort === rankState.sortBy;
        tab.setAttribute('aria-selected', isAct ? 'true' : 'false');
        if (tab.classList) {
          tab.classList.toggle('is-active', isAct);
          tab.classList.toggle('dq-btn--primary', isAct);
          tab.classList.toggle('dq-btn--ghost', !isAct);
        }
      }
      const expandBtn = appEl.querySelector('[data-rank-action="toggle-expand"]');
      if (expandBtn) {
        const isExp = rankState.viewMode === 'all';
        expandBtn.setAttribute('aria-pressed', isExp ? 'true' : 'false');
        expandBtn.textContent = isExp ? t('end.show_top20') : t('end.show_all_193', { count: total });
      }
      if (scrollToPlayer && wrapEl) {
        const playerRow = wrapEl.querySelector('tr.is-player');
        if (playerRow && typeof playerRow.scrollIntoView === 'function') {
          playerRow.scrollIntoView({ block: 'nearest' });
        }
      }
    };

    for (const tabBtn of appEl.querySelectorAll('[data-rank-sort]')) {
      tabBtn.onclick = () => {
        const dim = tabBtn.dataset.rankSort;
        if (!SORT_DIMENSIONS.includes(dim)) return;
        rankState.sortBy = dim;
        updateEndRankingsDom();
      };
    }
    const contSel = appEl.querySelector('[data-rank-filter="continent"]');
    if (contSel) {
      contSel.onchange = (e) => {
        rankState.continent = e.target.value || 'all';
        if (rankState.viewMode === 'window') rankState.viewMode = 'top20';
        updateEndRankingsDom();
      };
    }
    const statusSel = appEl.querySelector('[data-rank-filter="status"]');
    if (statusSel) {
      statusSel.onchange = (e) => {
        rankState.status = e.target.value || 'all';
        if (rankState.viewMode === 'window') rankState.viewMode = 'top20';
        updateEndRankingsDom();
      };
    }
    const rankSearch = appEl.querySelector('#end-rank-search');
    if (rankSearch) {
      rankSearch.oninput = (e) => {
        rankState.query = e.target.value;
        updateEndRankingsDom();
      };
    }
    const jumpBtn = appEl.querySelector('[data-rank-action="jump-player"]');
    if (jumpBtn) {
      jumpBtn.onclick = () => {
        rankState.query = '';
        if (rankSearch) rankSearch.value = '';
        const probe = buildDetailedRankings(vm.world || {}, vm.st, vm.peers || [], {
          sortBy: rankState.sortBy,
          continent: rankState.continent,
          status: rankState.status,
          query: '',
          lang: getLang(),
        });
        if (probe.playerIndex < 0) {
          rankState.continent = 'all';
          rankState.status = 'all';
          if (contSel) contSel.value = 'all';
          if (statusSel) statusSel.value = 'all';
        }
        rankState.viewMode = 'window';
        updateEndRankingsDom({ scrollToPlayer: true });
      };
    }
    const expandBtn = appEl.querySelector('[data-rank-action="toggle-expand"]');
    if (expandBtn) {
      expandBtn.onclick = () => {
        if (String(rankState.query || '').trim().length > 0) {
          rankState.query = '';
          if (rankSearch) rankSearch.value = '';
        }
        rankState.viewMode = rankState.viewMode === 'all' ? 'top20' : 'all';
        updateEndRankingsDom();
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
