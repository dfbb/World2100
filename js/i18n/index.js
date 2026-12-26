/**
 * Lazy ESM i18n core: 13 supported languages, RTL document direction toggle,
 * English fallback chain, variable interpolation, and 193-UN-member country names.
 */

import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { EVENTS_BY_ID } from '../data/events/index.js';

export const SUPPORTED_LANGS = Object.freeze([
  Object.freeze({ code: 'zh-CN', label: '简体中文', nativeLabel: '简体中文', dir: 'ltr', m1Ready: true, m3Ready: true }),
  Object.freeze({ code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr', m1Ready: true, m3Ready: true }),
  Object.freeze({ code: 'zh-TW', label: '繁體中文', nativeLabel: '繁體中文', dir: 'ltr', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'es', label: 'Español', nativeLabel: 'Español', dir: 'ltr', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'pt', label: 'Português', nativeLabel: 'Português', dir: 'ltr', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'fr', label: 'Français', nativeLabel: 'Français', dir: 'ltr', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'ja', label: '日本語', nativeLabel: '日本語', dir: 'ltr', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'ko', label: '한국어', nativeLabel: '한국어', dir: 'ltr', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'de', label: 'Deutsch', nativeLabel: 'Deutsch', dir: 'ltr', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'hi', label: 'हिन्दी', nativeLabel: 'हिन्दी', dir: 'ltr', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'id', label: 'Bahasa Indonesia', nativeLabel: 'Bahasa Indonesia', dir: 'ltr', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'ar', label: 'العربية', nativeLabel: 'العربية', dir: 'rtl', m1Ready: false, m3Ready: true }),
  Object.freeze({ code: 'ru', label: 'Русский', nativeLabel: 'Русский', dir: 'ltr', m1Ready: false, m3Ready: true }),
]);

const LANG_MAP = new Map(SUPPORTED_LANGS.map((entry) => [entry.code, entry]));
const LANG_LOWER_MAP = new Map(SUPPORTED_LANGS.map((entry) => [entry.code.toLowerCase(), entry.code]));
const STORAGE_KEY = 'world2100_lang';

const LOCALE_CACHE = new Map();
const INFLIGHT_LOADS = new Map();
const WARNED_LOCALES = new Set();
const DISPLAY_NAME_CACHE = new Map();
const EVENT_LRU_MAX = 256;
const EVENT_LRU_CACHE = new Map();
const ABSENT_VAR = '\x01';

const ISO2_TO_ENGLISH_FALLBACK = Object.freeze(
  Object.fromEntries(COUNTRIES_193.map((c) => [c.iso2.toUpperCase(), c.iso3])),
);

// UN official naming overrides (applied on top of Intl.DisplayNames for uniform UN conventions)
const UN_COUNTRY_OVERRIDES = {
  en: {
    MM: 'Myanmar',
    CV: 'Cabo Verde',
    SZ: 'Eswatini',
    CZ: 'Czechia',
    MK: 'North Macedonia',
    TR: 'Türkiye',
    TL: 'Timor-Leste',
    CG: 'Republic of the Congo',
    CD: 'Democratic Republic of the Congo',
    BN: 'Brunei Darussalam',
    LA: 'Lao PDR',
  },
  'zh-CN': {
    TL: '东帝汶',
    CV: '佛得角',
    SZ: '斯威士兰',
    CZ: '捷克',
    MK: '北马其顿',
    TR: '土耳其',
    MM: '缅甸',
  },
  'zh-TW': {
    TL: '東帝汶',
    CV: '維德角',
    SZ: '史瓦帝尼',
    CZ: '捷克',
    MK: '北馬其頓',
    TR: '土耳其',
    MM: '緬甸',
  },
  es: {
    MM: 'Myanmar',
    CV: 'Cabo Verde',
    SZ: 'Esuatini',
    CZ: 'Chequia',
    MK: 'Macedonia del Norte',
    TR: 'Türkiye',
    TL: 'Timor-Leste',
  },
  pt: {
    MM: 'Mianmar',
    CV: 'Cabo Verde',
    SZ: 'Essuatíni',
    CZ: 'Tchéquia',
    MK: 'Macedônia do Norte',
    TR: 'Türkiye',
    TL: 'Timor-Leste',
  },
  fr: {
    MM: 'Myanmar',
    CV: 'Cabo Verde',
    SZ: 'Eswatini',
    CZ: 'Tchéquie',
    MK: 'Macédoine du Nord',
    TR: 'Türkiye',
    TL: 'Timor-Leste',
  },
  ja: {
    MM: 'ミャンマー',
    CV: 'カーボベルデ',
    SZ: 'エスワティニ',
    CZ: 'チェコ',
    MK: '北マケドニア',
    TR: 'トルコ',
    TL: '東ティモール',
  },
  ko: {
    MM: '미얀마',
    CV: '카보베르데',
    SZ: '에스와티니',
    CZ: '체코',
    MK: '북마케도니아',
    TR: '튀르키예',
    TL: '동티모르',
  },
  de: {
    MM: 'Myanmar',
    CV: 'Cabo Verde',
    SZ: 'Eswatini',
    CZ: 'Tschechien',
    MK: 'Nordmazedonien',
    TR: 'Türkiye',
    TL: 'Timor-Leste',
  },
  hi: {
    MM: 'म्यांमार',
    CV: 'काबो वर्डे',
    SZ: 'एस्वाटिनी',
    CZ: 'चेकिया',
    MK: 'उत्तरी मकदूनिया',
    TR: 'तुर्किये',
    TL: 'तिमोर-लेस्ते',
  },
  id: {
    MM: 'Myanmar',
    CV: 'Cabo Verde',
    SZ: 'Eswatini',
    CZ: 'Ceko',
    MK: 'Makedonia Utara',
    TR: 'Türkiye',
    TL: 'Timor-Leste',
  },
  ar: {
    MM: 'ميانمار',
    CV: 'كابو فيردي',
    SZ: 'إسواتيني',
    CZ: 'التشيك',
    MK: 'مقدونيا الشمالية',
    TR: 'تركيا',
    TL: 'تيمور الشرقية',
  },
  ru: {
    MM: 'Мьянма',
    CV: 'Кабо-Верде',
    SZ: 'Эсватини',
    CZ: 'Чехия',
    MK: 'Северная Македония',
    TR: 'Турция',
    TL: 'Восточный Тимор',
  },
};

let currentLang = 'en';

/**
 * Match a raw BCP-47 locale tag to one of the 13 supported codes, or null if unmatched.
 * @param {string} rawCode
 * @returns {string|null}
 */
export function matchSupportedLang(rawCode) {
  if (!rawCode || typeof rawCode !== 'string') return null;
  const trimmed = rawCode.trim();
  if (!trimmed) return null;
  if (LANG_MAP.has(trimmed)) return trimmed;
  const lower = trimmed.toLowerCase().replace(/_/g, '-');
  if (LANG_LOWER_MAP.has(lower)) return LANG_LOWER_MAP.get(lower);

  if (lower === 'zh' || lower.startsWith('zh-')) {
    if (/(?:^|-)hans(?:-|$)/.test(lower)) return 'zh-CN';
    return /(?:^|-)(tw|hk|mo|hant)(?:-|$)/.test(lower) ? 'zh-TW' : 'zh-CN';
  }
  const base = lower.split('-')[0];
  if (LANG_LOWER_MAP.has(base)) return LANG_LOWER_MAP.get(base);
  return null;
}

/**
 * Detect preferred supported locale from browser navigator languages, falling back to 'en'.
 * @param {{ languages?: readonly string[], language?: string, userLanguage?: string } | null} [nav]
 * @returns {string}
 */
export function detectBrowserLang(nav = (typeof navigator !== 'undefined' ? navigator : null)) {
  if (!nav || typeof nav !== 'object') return 'en';
  const candidates = Array.isArray(nav.languages) ? [...nav.languages] : [];
  if (nav.language) candidates.push(nav.language);
  if (nav.userLanguage) candidates.push(nav.userLanguage);
  for (const item of candidates) {
    const matched = matchSupportedLang(item);
    if (matched) return matched;
  }
  return 'en';
}

function normalizeLangCode(rawCode) {
  return matchSupportedLang(rawCode) || 'en';
}

function readStoredLang() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage?.getItem) {
      return localStorage.getItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage access restrictions
  }
  return null;
}

function writeStoredLang(code) {
  try {
    if (typeof localStorage !== 'undefined' && localStorage?.setItem) {
      localStorage.setItem(STORAGE_KEY, code);
    }
  } catch {
    // Ignore storage access restrictions
  }
}

function applyDocumentLocale(meta) {
  if (typeof document === 'undefined' || !document?.documentElement) return;
  const root = document.documentElement;
  root.lang = meta.code;
  root.dir = meta.dir;
  if (typeof root.setAttribute === 'function') {
    root.setAttribute('lang', meta.code);
    root.setAttribute('dir', meta.dir);
  }
  if (document.body?.setAttribute) {
    document.body.setAttribute('dir', meta.dir);
  }
  try {
    const title = t('ui.app_title');
    if (title && title !== 'ui.app_title') {
      document.title = title;
    }
  } catch {
    // Ignore read-only document.title in restricted/mock environments
  }
}

function flattenEndingsIntoDict(endingCopy, target) {
  if (!endingCopy || typeof endingCopy !== 'object') return;
  for (const [id, entry] of Object.entries(endingCopy)) {
    if (typeof entry === 'string') {
      target[id] = entry;
      continue;
    }
    if (!entry || typeof entry !== 'object') continue;
    if (typeof entry.title === 'string') target[`ending.${id}.title`] = entry.title;
    if (typeof entry.summary === 'string') target[`ending.${id}.summary`] = entry.summary;
    const kwList = Array.isArray(entry.keywords) ? entry.keywords : [];
    for (let i = 1; i <= 4; i += 1) {
      const kw = entry[`kw${i}`] ?? kwList[i - 1];
      if (typeof kw === 'string') target[`ending.${id}.kw${i}`] = kw;
    }
  }
}

function resolveEventKeyFromDict(eventsDict, key) {
  if (!eventsDict || typeof eventsDict !== 'object' || !key) return null;
  if (key.startsWith('media.ambient.') && eventsDict['media.ambient']) {
    const channel = key.slice('media.ambient.'.length);
    const val = eventsDict['media.ambient']?.[channel];
    return typeof val === 'string' ? val : null;
  }
  const parts = key.split('.');
  if (parts.length < 2) return null;
  let cur = eventsDict;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && Object.hasOwn(cur, part)) {
      cur = cur[part];
    } else {
      return null;
    }
  }
  return typeof cur === 'string' ? cur : null;
}

export const LOCALE_BUNDLE_VERSION = '20261206d';

/**
 * Extract a locale slice object from a dynamically imported locale module.
 * @param {object} mod
 * @param {string} exportName
 * @param {string} sliceKey
 * @returns {object | null}
 */
export function normalizeLocaleSliceModule(mod, exportName, sliceKey) {
  if (!mod || typeof mod !== 'object') return null;
  if (mod[exportName]) return mod[exportName];
  if (mod.default && typeof mod.default === 'object') return mod.default;
  if (sliceKey === 'cards' && mod.cards && typeof mod.cards === 'object') {
    return {
      cards: mod.cards,
      lanes: mod.lanes || {},
      blocs: mod.blocs || {},
      sinkWonders: mod.sinkWonders || {},
      customBlocNames: Array.isArray(mod.customBlocNames) ? mod.customBlocNames : [],
    };
  }
  return null;
}

async function importOptionalLocale(pathSuffix, exportName, langCode) {
  try {
    const mod = await import(`./locales/${langCode}/${pathSuffix}.js?v=${LOCALE_BUNDLE_VERSION}`);
    return normalizeLocaleSliceModule(mod, exportName, pathSuffix) ?? {};
  } catch {
    if (!WARNED_LOCALES.has(langCode) && langCode !== 'en' && langCode !== 'zh-CN') {
      WARNED_LOCALES.add(langCode);
    }
    return {};
  }
}

async function loadLocaleBundle(rawCode) {
  const code = normalizeLangCode(rawCode);
  if (LOCALE_CACHE.has(code)) return LOCALE_CACHE.get(code);
  if (INFLIGHT_LOADS.has(code)) return INFLIGHT_LOADS.get(code);

  const promise = (async () => {
    const [ui, events, endings, review, eventSkeletons, culturePacks, resourcePacks, cards] = await Promise.all([
      importOptionalLocale('ui', 'UI_COPY', code),
      importOptionalLocale('events', 'EVENT_COPY', code),
      importOptionalLocale('endings', 'ENDING_COPY', code),
      importOptionalLocale('review', 'REVIEW_COPY', code),
      importOptionalLocale('event_skeletons', 'EVENT_SKELETONS', code),
      importOptionalLocale('culture_packs', 'CULTURE_PACKS', code),
      importOptionalLocale('resource_packs', 'RESOURCE_PACKS', code),
      importOptionalLocale('cards', 'CARD_COPY', code),
    ]);
    const flat = { ...ui, ...review };
    flattenEndingsIntoDict(endings, flat);
    const bundle = { code, ui, events, endings, review, eventSkeletons, culturePacks, resourcePacks, cards, flat };
    LOCALE_CACHE.set(code, bundle);
    INFLIGHT_LOADS.delete(code);
    return bundle;
  })();

  INFLIGHT_LOADS.set(code, promise);
  return promise;
}

function interpolate(template, vars) {
  if (typeof template !== 'string') return '';
  if (!vars || typeof vars !== 'object') return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => {
    if (!Object.hasOwn(vars, name) || vars[name] === undefined || vars[name] === null) {
      return match;
    }
    return String(vars[name]);
  });
}

function interpolateDeep(node, vars) {
  if (typeof node === 'string') return interpolate(node, vars);
  if (Array.isArray(node)) return node.map((item) => interpolateDeep(item, vars));
  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      out[k] = interpolateDeep(v, vars);
    }
    return out;
  }
  return node;
}

function mergeStringMap(fallbackMap, primaryMap) {
  const out = { ...(fallbackMap || {}) };
  if (primaryMap && typeof primaryMap === 'object') {
    for (const [k, v] of Object.entries(primaryMap)) {
      if (typeof v === 'string' && v.length > 0) {
        out[k] = v;
      }
    }
  }
  return out;
}

function mergeDefinedFields(baseObj, topObj) {
  const out = { ...(baseObj || {}) };
  if (topObj && typeof topObj === 'object') {
    for (const [k, v] of Object.entries(topObj)) {
      if (v !== undefined && v !== null && (typeof v !== 'string' || v.length > 0)) {
        out[k] = v;
      }
    }
  }
  return out;
}

function mergeEventObjects(fallbackObj, primaryObj) {
  if (!fallbackObj && !primaryObj) return null;
  const base = fallbackObj || {};
  const top = primaryObj || {};
  const mergedOptions = {};
  const optKeys = new Set([
    ...Object.keys(base.options || {}),
    ...Object.keys(top.options || {}),
  ]);
  for (const key of optKeys) {
    mergedOptions[key] = mergeDefinedFields(base.options?.[key], top.options?.[key]);
  }
  return {
    ...mergeDefinedFields(base, top),
    media: mergeStringMap(base.media, top.media),
    options: mergedOptions,
  };
}

function deepFreeze(node) {
  if (node && typeof node === 'object' && !Object.isFrozen(node)) {
    Object.freeze(node);
    for (const v of Object.values(node)) {
      deepFreeze(v);
    }
  }
  return node;
}

function hasOnlyStandardEventVars(vars) {
  if (vars === undefined || vars === null) return true;
  if (typeof vars !== 'object') return false;
  for (const k of Object.keys(vars)) {
    if (k !== 'country' && k !== 'year') return false;
  }
  return true;
}

function lruGet(key) {
  if (!EVENT_LRU_CACHE.has(key)) return undefined;
  const val = EVENT_LRU_CACHE.get(key);
  EVENT_LRU_CACHE.delete(key);
  EVENT_LRU_CACHE.set(key, val);
  return val;
}

function lruSet(key, val) {
  if (EVENT_LRU_CACHE.has(key)) {
    EVENT_LRU_CACHE.delete(key);
  } else if (EVENT_LRU_CACHE.size >= EVENT_LRU_MAX) {
    const oldestKey = EVENT_LRU_CACHE.keys().next().value;
    EVENT_LRU_CACHE.delete(oldestKey);
  }
  EVENT_LRU_CACHE.set(key, val);
}

/**
 * Initialize i18n: loads English fallback plus initial language and sets HTML lang/dir.
 * @param {string} [preferredLang]
 * @returns {Promise<string>}
 */
export async function initI18n(preferredLang) {
  let code = null;
  if (preferredLang) {
    code = normalizeLangCode(preferredLang);
  } else {
    code = matchSupportedLang(readStoredLang());
  }
  if (!code && typeof window !== 'undefined' && typeof navigator !== 'undefined') {
    code = detectBrowserLang(navigator);
  }
  const resolved = code || 'en';
  await setLang(resolved, { persist: false });
  return resolved;
}

/**
 * Switch active language dynamically, ensuring English fallback remains loaded.
 * Updates <html lang dir> and persists choice to localStorage when available.
 * @param {string} code
 * @param {{ persist?: boolean }} [options]
 * @returns {Promise<string>}
 */
export async function setLang(code, options = {}) {
  const { persist = true } = options;
  const normalized = normalizeLangCode(code);
  await loadLocaleBundle('en');
  if (normalized !== 'en') {
    await loadLocaleBundle(normalized);
  }
  currentLang = normalized;
  const meta = LANG_MAP.get(normalized) || LANG_MAP.get('en');
  applyDocumentLocale(meta);
  if (persist) {
    writeStoredLang(meta.code);
  }
  return meta.code;
}

/**
 * Get the currently active language code.
 * @returns {string}
 */
export function getLang() {
  return currentLang;
}

/**
 * Get metadata for a supported language (defaults to current active language).
 * @param {string} [code]
 * @returns {{ code: string, label: string, nativeLabel: string, dir: 'ltr'|'rtl', m1Ready: boolean, m3Ready: boolean }}
 */
export function getLangMeta(code = currentLang) {
  const normalized = normalizeLangCode(code);
  return LANG_MAP.get(normalized) || LANG_MAP.get('en');
}

/**
 * Get layout direction ('ltr' or 'rtl') for a language.
 * @param {string} [code]
 * @returns {'ltr'|'rtl'}
 */
export function getDir(code = currentLang) {
  return getLangMeta(code).dir;
}

/**
 * Translate a UI / ending / event key with optional variable interpolation and English fallback.
 * @param {string} key
 * @param {Record<string, string|number>} [vars]
 * @returns {string}
 */
export function t(key, vars) {
  if (typeof key !== 'string' || !key) return '';
  const activeBundle = LOCALE_CACHE.get(currentLang);
  const enBundle = LOCALE_CACHE.get('en');

  let raw = activeBundle?.flat?.[key];
  if (typeof raw !== 'string' || raw.length === 0) {
    raw = resolveEventKeyFromDict(activeBundle?.events, key);
  }
  if (typeof raw !== 'string' || raw.length === 0) {
    raw = enBundle?.flat?.[key];
  }
  if (typeof raw !== 'string' || raw.length === 0) {
    raw = resolveEventKeyFromDict(enBundle?.events, key);
  }
  if (typeof raw !== 'string' || raw.length === 0) {
    const dotIdx = key.indexOf('.');
    const head = dotIdx > 0 ? key.slice(0, dotIdx) : '';
    if (head && EVENTS_BY_ID[head]?.templateKey) {
      const evCopy = tEvent(head, vars);
      const resolved = resolveEventKeyFromDict({ [head]: evCopy }, key);
      if (typeof resolved === 'string' && resolved.length > 0) return resolved;
      const parts = key.split('.');
      if (parts.length === 4 && parts[1] === 'options' && parts[3] === 'originTitle') {
        const fallbackLabel = evCopy.options?.[parts[2]]?.label || evCopy.title;
        if (typeof fallbackLabel === 'string' && fallbackLabel.length > 0) return fallbackLabel;
      }
    }
    return key;
  }
  return interpolate(raw, vars);
}

/**
 * Retrieve localized event copy merged with English fallback and optional interpolation.
 * @param {string} id
 * @param {Record<string, string|number>} [vars]
 * @returns {{ id: string, title: string, text: string, media: { state?: string, market?: string, tabloid?: string }, options: Record<string, any> }}
 */
export function tEvent(id, vars) {
  const activeBundle = LOCALE_CACHE.get(currentLang);
  const enBundle = LOCALE_CACHE.get('en');
  const staticBase = enBundle?.events?.[id];
  const staticTop = activeBundle?.events?.[id];
  if (staticBase || staticTop) {
    const merged = mergeEventObjects(staticBase, staticTop);
    const withId = { id, ...merged };
    return vars ? interpolateDeep(withId, vars) : withId;
  }

  const evMeta = id ? EVENTS_BY_ID[id] : null;
  if (evMeta && evMeta.templateKey) {
    const cacheable = hasOnlyStandardEventVars(vars);
    let cacheKey = '';
    if (cacheable) {
      const cPart = vars && Object.hasOwn(vars, 'country') && vars.country !== undefined && vars.country !== null
        ? String(vars.country)
        : ABSENT_VAR;
      const yPart = vars && Object.hasOwn(vars, 'year') && vars.year !== undefined && vars.year !== null
        ? String(vars.year)
        : ABSENT_VAR;
      cacheKey = `${currentLang}\0${id}\0${cPart}\0${yPart}`;
      const cached = lruGet(cacheKey);
      if (cached) return cached;
    }

    const skel = mergeEventObjects(
      enBundle?.eventSkeletons?.[evMeta.templateKey],
      activeBundle?.eventSkeletons?.[evMeta.templateKey],
    );
    if (skel) {
      const packField = evMeta.packType === 'resource' ? 'resourcePacks' : 'culturePacks';
      const mergedPack = mergeStringMap(
        enBundle?.[packField]?.[evMeta.packId],
        activeBundle?.[packField]?.[evMeta.packId],
      );
      const mergedVars = vars && typeof vars === 'object'
        ? { ...mergedPack, ...vars }
        : mergedPack;
      const expanded = interpolateDeep({ id, ...skel }, mergedVars);
      if (cacheable) {
        deepFreeze(expanded);
        lruSet(cacheKey, expanded);
      }
      return expanded;
    }
  }

  return {
    id: String(id || ''),
    title: String(id || ''),
    text: '',
    media: {},
    options: {},
  };
}

/**
 * Retrieve localized ending copy merged with English fallback and optional interpolation.
 * @param {string} id
 * @param {Record<string, string|number>} [vars]
 * @returns {{ id: string, title: string, summary: string, keywords: string[] }}
 */
export function tEnding(id, vars) {
  const activeBundle = LOCALE_CACHE.get(currentLang);
  const enBundle = LOCALE_CACHE.get('en');
  const base = enBundle?.endings?.[id] || {};
  const top = activeBundle?.endings?.[id] || {};
  const merged = {
    id,
    title: top.title || base.title || String(id || ''),
    summary: top.summary || base.summary || '',
    keywords: Array.isArray(top.keywords) && top.keywords.length === 4
      ? [...top.keywords]
      : (Array.isArray(base.keywords) ? [...base.keywords] : []),
  };
  return vars ? interpolateDeep(merged, vars) : merged;
}

function pickLocalizedField(top, base, field, fallback = '') {
  const tVal = top?.[field];
  if (typeof tVal === 'string' && tVal.length > 0) return tVal;
  const bVal = base?.[field];
  if (typeof bVal === 'string' && bVal.length > 0) return bVal;
  return fallback;
}

/**
 * Retrieve localized 4-pillar draft card copy with English fallback.
 * @param {string} id
 * @returns {{ name: string, tagline: string, upside: string, tradeoff: string, synergy_hint: string }}
 */
export function tCard(id) {
  const activeBundle = LOCALE_CACHE.get(currentLang);
  const enBundle = LOCALE_CACHE.get('en');
  const key = id === undefined || id === null ? '' : String(id);
  const base = (key && enBundle?.cards?.cards?.[key]) || null;
  const top = (key && activeBundle?.cards?.cards?.[key]) || null;
  return {
    name: pickLocalizedField(top, base, 'name', key),
    tagline: pickLocalizedField(top, base, 'tagline', ''),
    upside: pickLocalizedField(top, base, 'upside', ''),
    tradeoff: pickLocalizedField(top, base, 'tradeoff', ''),
    synergy_hint: pickLocalizedField(top, base, 'synergy_hint', ''),
  };
}

/**
 * Retrieve localized synergy lane copy with English fallback.
 * @param {string} lane
 * @returns {{ name: string, desc: string }}
 */
export function tLane(lane) {
  const activeBundle = LOCALE_CACHE.get(currentLang);
  const enBundle = LOCALE_CACHE.get('en');
  const key = lane === undefined || lane === null ? '' : String(lane);
  const base = (key && enBundle?.cards?.lanes?.[key]) || null;
  const top = (key && activeBundle?.cards?.lanes?.[key]) || null;
  return {
    name: pickLocalizedField(top, base, 'name', key),
    desc: pickLocalizedField(top, base, 'desc', ''),
  };
}

/**
 * Retrieve the 12 localized satirical custom bloc names with per-slot English fallback.
 * @returns {string[]}
 */
export function tCustomBlocNames() {
  const activeBundle = LOCALE_CACHE.get(currentLang);
  const enBundle = LOCALE_CACHE.get('en');
  const baseList = Array.isArray(enBundle?.cards?.customBlocNames) ? enBundle.cards.customBlocNames : [];
  const topList = Array.isArray(activeBundle?.cards?.customBlocNames) ? activeBundle.cards.customBlocNames : [];
  const len = Math.max(baseList.length, topList.length);
  const out = [];
  for (let i = 0; i < len; i += 1) {
    const tItem = topList[i];
    const bItem = baseList[i];
    if (typeof tItem === 'string' && tItem.length > 0) {
      out.push(tItem);
    } else if (typeof bItem === 'string' && bItem.length > 0) {
      out.push(bItem);
    }
  }
  return out;
}

function resolveCustomBlocIndex(id, explicitIndex, count) {
  if (count <= 0) return -1;
  if (Number.isInteger(explicitIndex)) {
    return ((explicitIndex % count) + count) % count;
  }
  const seqMatch = /_(\d+)$/.exec(id);
  if (seqMatch) {
    const seq = Number.parseInt(seqMatch[1], 10);
    if (Number.isFinite(seq) && seq >= 1) {
      return (seq - 1) % count;
    }
  }
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash % count;
}

/**
 * Retrieve localized power-bloc name & doctrine with English fallback.
 * Supports dynamic custom blocs (e.g. `custom_bra_1`, optional `customNameIndex`, or bloc record object)
 * backed by `tCustomBlocNames()`.
 * @param {string | { id?: string, customNameIndex?: number|null }} blocId
 * @param {number | { customNameIndex?: number|null }} [extra]
 * @returns {{ name: string, doctrine: string }}
 */
export function tBloc(blocId, extra) {
  const activeBundle = LOCALE_CACHE.get(currentLang);
  const enBundle = LOCALE_CACHE.get('en');
  let key = '';
  let explicitIndex = null;
  if (blocId && typeof blocId === 'object') {
    key = blocId.id === undefined || blocId.id === null ? '' : String(blocId.id);
    if (Number.isInteger(blocId.customNameIndex)) explicitIndex = blocId.customNameIndex;
  } else {
    key = blocId === undefined || blocId === null ? '' : String(blocId);
  }
  if (Number.isInteger(extra)) {
    explicitIndex = extra;
  } else if (extra && typeof extra === 'object' && Number.isInteger(extra.customNameIndex)) {
    explicitIndex = extra.customNameIndex;
  }

  const base = (key && enBundle?.cards?.blocs?.[key]) || null;
  const top = (key && activeBundle?.cards?.blocs?.[key]) || null;
  if (base || top) {
    return {
      name: pickLocalizedField(top, base, 'name', key),
      doctrine: pickLocalizedField(top, base, 'doctrine', ''),
    };
  }

  if (key.startsWith('custom_') || Number.isInteger(explicitIndex)) {
    const names = tCustomBlocNames();
    const idx = resolveCustomBlocIndex(key, explicitIndex, names.length);
    const customName = idx >= 0 ? names[idx] : key;
    const rawDoc = t('map.bloc.custom_doctrine');
    return {
      name: customName || key,
      doctrine: rawDoc && rawDoc !== 'map.bloc.custom_doctrine' ? rawDoc : '',
    };
  }

  return { name: key, doctrine: '' };
}

/**
 * Retrieve localized sovereign-sink wonder copy with English fallback.
 * @param {string} wonderId
 * @returns {{ name: string, desc: string }}
 */
export function tSinkWonder(wonderId) {
  const activeBundle = LOCALE_CACHE.get(currentLang);
  const enBundle = LOCALE_CACHE.get('en');
  const key = wonderId === undefined || wonderId === null ? '' : String(wonderId);
  const base = (key && enBundle?.cards?.sinkWonders?.[key]) || null;
  const top = (key && activeBundle?.cards?.sinkWonders?.[key]) || null;
  return {
    name: pickLocalizedField(top, base, 'name', key),
    desc: pickLocalizedField(top, base, 'desc', ''),
  };
}

function getDisplayNamesFor(langCode) {
  if (DISPLAY_NAME_CACHE.has(langCode)) return DISPLAY_NAME_CACHE.get(langCode);
  let dn = null;
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      dn = new Intl.DisplayNames([langCode], { type: 'region' });
    }
  } catch {
    dn = null;
  }
  DISPLAY_NAME_CACHE.set(langCode, dn);
  return dn;
}

/**
 * Resolve localized country name for any of the 193 UN member states (ISO2 or ISO3).
 * Uses Intl.DisplayNames + UN official overrides with guaranteed non-empty fallback.
 * @param {string} iso2OrIso3
 * @param {string} [lang]
 * @returns {string}
 */
export function countryName(iso2OrIso3, lang = currentLang) {
  if (!iso2OrIso3 || typeof iso2OrIso3 !== 'string') return '';
  let code = iso2OrIso3.trim().toUpperCase();
  if (code.length === 3 && COUNTRIES_BY_ISO3[code]) {
    code = COUNTRIES_BY_ISO3[code].iso2;
  }
  const targetLang = normalizeLangCode(lang);
  const override = UN_COUNTRY_OVERRIDES[targetLang]?.[code];
  if (override) return override;

  const dn = getDisplayNamesFor(targetLang);
  if (dn) {
    try {
      const localized = dn.of(code);
      if (localized && localized !== code) return localized;
    } catch {
      // Fall through to English DisplayNames / static fallback
    }
  }

  if (targetLang !== 'en') {
    const enOverride = UN_COUNTRY_OVERRIDES.en?.[code];
    if (enOverride) return enOverride;
    const enDn = getDisplayNamesFor('en');
    if (enDn) {
      try {
        const enName = enDn.of(code);
        if (enName && enName !== code) return enName;
      } catch {
        // Ignore
      }
    }
  }

  return ISO2_TO_ENGLISH_FALLBACK[code] || code;
}

function escapeBdi(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Wrap numeric/metric tokens in <bdi dir="ltr"> for clean bidirectional rendering under RTL locales.
 * @param {string|number} val
 * @returns {string}
 */
export function biDiNum(val) {
  const safe = val === undefined || val === null ? '' : escapeBdi(val);
  return `<bdi dir="ltr">${safe}</bdi>`;
}

/**
 * Wrap plain-text numeric/rank/year tokens with Unicode LTR isolation marks (LRI/PDI: \u2066...\u2069)
 * for non-HTML contexts (e.g., Canvas posters or SVG text under RTL locales).
 * @param {string|number} val
 * @returns {string}
 */
export function biDiIsolate(val) {
  const safe = val === undefined || val === null ? '' : String(val);
  return `\u2066${safe}\u2069`;
}
