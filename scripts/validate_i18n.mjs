import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { ENDINGS } from '../js/data/endings.js';
import { POLICY_SLOTS, FACTION_PAIRS, FACTIONS_BY_ID } from '../js/data/factions.js';
import { TECH_TRACKS, SINGULARITY_WONDERS } from '../js/data/techs.js';
import { SYNERGY_RULES } from '../js/data/causal_graph.js';
import { ALL_EVENTS } from '../js/data/events/index.js';
import { MOOD_KEYS } from '../js/engine/mood.js';
import { SUPPORTED_LANGS, countryName } from '../js/i18n/index.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_LOCALES_DIR = path.join(ROOT_DIR, 'js', 'i18n', 'locales');
const DEFAULT_MOOD_PATH = path.join(ROOT_DIR, 'js', 'engine', 'mood.js');
const DEFAULT_REVIEW_ENGINE_PATH = path.join(ROOT_DIR, 'js', 'engine', 'chronicle_review.js');
const HARDCODED_CJK_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;
const SUPPORTED_CODE_SET = new Set(SUPPORTED_LANGS.map((l) => l.code));
const CJK_LANGS = new Set(['zh-CN', 'zh-TW', 'ja', 'ko']);
const NON_LATIN_LANGS = new Set(['zh-CN', 'zh-TW', 'ja', 'ko', 'hi', 'ar', 'ru']);

const DEFAULT_ALLOWLIST = new Set([
  'AI', 'GDP', 'GNP', 'PC', 'UN', 'EU', 'NATO', 'BRICS', 'AGI', 'ISO',
  'IMF', 'WTO', 'WHO', 'UNESCO', 'OECD', 'OPEC', 'G7', 'G20', 'APEC', 'ASEAN',
  'CO2', 'CEO', 'IPO', 'IT', 'VR', 'AR', 'XR', 'DNA', 'RNA', 'USB',
  'SaaS', 'App', 'Wi-Fi', 'WiFi', '5G', '6G', 'Lv', 'S$', 'USD', 'EUR',
  'RMB', 'CNY', 'PPP', 'ESG', 'EV', 'ICBM', 'GPS', 'SIM', 'API', 'CPU',
  'GPU', 'LLM', 'KPI', 'ROI', 'PR', 'HR', 'NGO', 'R&D', 'IQ', 'EQ',
  'TV', 'VIP', 'UFO', 'OK', 'No', 'VS', 'EXTRA', 'World2100', 'Dr',
]);

export function extractPlaceholders(str) {
  const matches = String(str ?? '').match(/\{([a-zA-Z0-9_]+)\}/g);
  return matches ? [...new Set(matches)].sort() : [];
}

function extractBraceTokens(str) {
  const raw = String(str ?? '');
  const tokens = raw.match(/\{[^}\n]*\}/g) || [];
  const openCount = (raw.match(/\{/g) || []).length;
  const closeCount = (raw.match(/\}/g) || []).length;
  const set = new Set(tokens);
  if (openCount !== closeCount) {
    set.add('<unbalanced_brace>');
  }
  return [...set].sort();
}

function sameArray(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function collectMoodKeys(moodSrcPath) {
  if (!fs.existsSync(moodSrcPath)) return [];
  const src = fs.readFileSync(moodSrcPath, 'utf8');
  return [...new Set([...src.matchAll(/['"](mood\.[a-zA-Z0-9_.]+)['"]/g)].map((m) => m[1]))];
}

function buildRequiredUiKeys(moodKeys) {
  const requiredKeys = new Set(moodKeys);
  for (const mKey of MOOD_KEYS) {
    requiredKeys.add(`mood.label.${mKey}`);
    requiredKeys.add(`mood.public.${mKey}`);
  }
  for (const slot of Object.values(POLICY_SLOTS)) {
    requiredKeys.add(slot.labelKey);
    for (const opt of Object.values(slot.options)) {
      requiredKeys.add(opt.labelKey);
    }
  }
  for (const pair of FACTION_PAIRS) requiredKeys.add(pair.labelKey);
  for (const faction of Object.values(FACTIONS_BY_ID)) requiredKeys.add(faction.labelKey);
  for (const track of Object.values(TECH_TRACKS)) requiredKeys.add(track.labelKey);
  for (const wonder of Object.values(SINGULARITY_WONDERS)) requiredKeys.add(wonder.labelKey);
  for (const syn of SYNERGY_RULES) requiredKeys.add(`synergy.${syn.id}`);
  return requiredKeys;
}

function stripAllowlistedTokens(str, extraAllowlist) {
  let cleaned = String(str ?? '').replace(/\{[^}]+\}/g, ' ');
  const tokens = cleaned.split(/(\s+|[.,!?;:'"()[\]/\\–—\-+%$€£¥×·@#&*+=<>|~`]+)/);
  cleaned = tokens
    .map((tok) => {
      if (!tok) return '';
      if (DEFAULT_ALLOWLIST.has(tok) || extraAllowlist.has(tok)) return ' ';
      return tok;
    })
    .join('');
  return cleaned
    .replace(/[\d\s.,!?;:'"()[\]/\\–—\-+%$€£¥×·@#&*+=<>|~`]+/g, ' ')
    .trim();
}

function maybeWarnUntranslated(baseStr, targetStr, label, baseLang, targetLang, extraAllowlist, untranslatedWarnings) {
  if (!baseLang || !targetLang || baseLang === targetLang) return;
  if (targetLang === 'zh-TW' && baseLang === 'zh-CN') return;
  if (targetStr !== baseStr) return;

  const residual = stripAllowlistedTokens(targetStr, extraAllowlist);
  if (!residual || residual.length < 3) return;

  const words = residual.split(/\s+/).filter(Boolean);
  if (NON_LATIN_LANGS.has(targetLang) || words.length >= 2 || residual.length >= 10) {
    untranslatedWarnings.push(`Possible untranslated string at ${targetLang}.${label} (identical to ${baseLang})`);
  }
}

function checkStringEntry(ctx, baseStr, targetStr, label, kind = 'generic') {
  const {
    baseLang,
    lang,
    missingKeys,
    emptyKeys,
    placeholderMismatches,
    lengthWarnings,
    untranslatedWarnings,
    errors,
    mediaMaxChars,
    uiMaxChars,
    uiBloatRatio,
    extraAllowlist,
  } = ctx;

  if (targetStr === undefined) {
    missingKeys.push(label);
    errors.push(`Missing ${lang} translation key: ${label}`);
    return;
  }
  if (typeof targetStr !== 'string' || targetStr.trim().length === 0) {
    emptyKeys.push(label);
    errors.push(`Empty or missing string at ${lang}.${label}`);
    return;
  }
  if (typeof baseStr !== 'string' || baseStr.trim().length === 0) {
    return;
  }

  const expected = extractPlaceholders(baseStr);
  const actual = extractBraceTokens(targetStr);
  if (!sameArray(expected, actual)) {
    placeholderMismatches.push({ key: label, expected, actual });
    errors.push(
      `Placeholder mismatch at ${label}: ${baseLang}=[${expected.join(', ')}] vs ${lang}=[${actual.join(', ')}]`,
    );
  }

  if (kind === 'media' && targetStr.length > mediaMaxChars) {
    lengthWarnings.push(
      `Media comment length warning at ${lang}.${label}: ${targetStr.length} chars > ${mediaMaxChars}`,
    );
  } else if (kind === 'ui') {
    const allowedLen = Math.max(36, Math.ceil(baseStr.length * uiBloatRatio));
    if (targetStr.length > uiMaxChars || targetStr.length > allowedLen) {
      lengthWarnings.push(
        `UI length bloat warning at ${lang}.${label}: ${targetStr.length} chars (base=${baseStr.length}, limit=${Math.min(uiMaxChars, allowedLen)})`,
      );
    }
  }

  maybeWarnUntranslated(baseStr, targetStr, label, baseLang, lang, extraAllowlist, untranslatedWarnings);
}

function validateUiSection(ctx, baseUi, targetUi, requiredKeys) {
  if (!baseUi || typeof baseUi !== 'object') {
    ctx.missingKeys.push('ui');
    ctx.errors.push(`Missing UI_COPY for ${ctx.baseLang}`);
    return 0;
  }
  if (!targetUi || typeof targetUi !== 'object') {
    ctx.missingKeys.push('ui');
    ctx.errors.push(`Missing UI_COPY for ${ctx.lang}`);
    return 0;
  }

  const baseKeys = Object.keys(baseUi).sort();
  const targetKeys = Object.keys(targetUi).sort();
  const baseSet = new Set(baseKeys);

  for (const k of baseKeys) {
    const bVal = baseUi[k];
    if (typeof bVal !== 'string' || bVal.trim().length === 0) {
      ctx.emptyKeys.push(`base.ui.${k}`);
      ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.ui.${k}`);
    }
    const tVal = Object.hasOwn(targetUi, k) ? targetUi[k] : undefined;
    checkStringEntry(ctx, bVal, tVal, `ui.${k}`, 'ui');
  }

  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} UI key not in ${ctx.baseLang}: ${k}`);
    }
  }

  for (const req of requiredKeys || []) {
    if (!Object.hasOwn(baseUi, req)) {
      ctx.errors.push(`Missing required UI key in ${ctx.baseLang}: ${req}`);
    }
    if (!Object.hasOwn(targetUi, req)) {
      ctx.missingKeys.push(`ui.${req}`);
      ctx.errors.push(`Missing required UI key in ${ctx.lang}: ${req}`);
    }
  }

  return baseKeys.length;
}

function validateEventsSection(ctx, baseEvents, targetEvents, eventDefs, enforceFullSchema) {
  if (!baseEvents || typeof baseEvents !== 'object') {
    ctx.missingKeys.push('events');
    ctx.errors.push(`Missing EVENT_COPY for ${ctx.baseLang}`);
    return;
  }
  if (!targetEvents || typeof targetEvents !== 'object') {
    ctx.missingKeys.push('events');
    ctx.errors.push(`Missing EVENT_COPY for ${ctx.lang}`);
    return;
  }

  const baseKeys = Object.keys(baseEvents).sort();
  const targetKeys = Object.keys(targetEvents).sort();
  const baseSet = new Set(baseKeys);
  const targetSet = new Set(targetKeys);

  for (const k of baseKeys) {
    if (!targetSet.has(k)) {
      ctx.missingKeys.push(`events.${k}`);
      ctx.errors.push(`Missing ${ctx.lang} EVENT_COPY key: ${k}`);
    }
  }
  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} EVENT_COPY key not in ${ctx.baseLang}: ${k}`);
    }
  }

  if (baseEvents['media.ambient'] || enforceFullSchema) {
    const bAmb = baseEvents['media.ambient'];
    const tAmb = targetEvents['media.ambient'];
    if (bAmb && tAmb) {
      for (const ch of ['state', 'market', 'tabloid']) {
        if (typeof bAmb[ch] !== 'string' || bAmb[ch].trim().length === 0) {
          ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.events.media.ambient.${ch}`);
        }
        checkStringEntry(ctx, bAmb[ch], tAmb[ch], `events.media.ambient.${ch}`, 'media');
      }
    } else {
      if (!tAmb) ctx.missingKeys.push('events.media.ambient');
      ctx.errors.push('Missing media.ambient in EVENT_COPY');
    }
  }

  const defById = new Map((eventDefs || []).map((ev) => [ev.id, ev]));
  const eventIds = eventDefs
    ? eventDefs.map((ev) => ev.id)
    : baseKeys.filter((k) => k !== 'media.ambient');

  for (const evId of eventIds) {
    const b = baseEvents[evId];
    const t = targetEvents[evId];
    if (!b) {
      ctx.errors.push(`Missing ${ctx.baseLang} EVENT_COPY entry for event: ${evId}`);
      continue;
    }
    if (!t) {
      if (!ctx.missingKeys.includes(`events.${evId}`)) {
        ctx.missingKeys.push(`events.${evId}`);
        ctx.errors.push(`Missing ${ctx.lang} EVENT_COPY entry for event: ${evId}`);
      }
      continue;
    }

    if (typeof b.title !== 'string' || b.title.trim().length === 0) {
      ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.events.${evId}.title`);
    }
    checkStringEntry(ctx, b.title, t.title, `events.${evId}.title`);

    if (typeof b.text !== 'string' || b.text.trim().length === 0) {
      ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.events.${evId}.text`);
    }
    checkStringEntry(ctx, b.text, t.text, `events.${evId}.text`);

    for (const ch of ['state', 'market', 'tabloid']) {
      if (typeof b.media?.[ch] !== 'string' || b.media[ch].trim().length === 0) {
        ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.events.${evId}.media.${ch}`);
      }
      checkStringEntry(ctx, b.media?.[ch], t.media?.[ch], `events.${evId}.media.${ch}`, 'media');
    }

    const evDef = defById.get(evId);
    const optBuckets = evDef
      ? [
          ...(evDef.options || []),
          ...(evDef.actorOptions || []),
          ...(evDef.targetOptions || []),
          ...(evDef.externalOptions || []),
        ]
      : Object.keys(b.options || {}).map((key) => ({ key }));

    for (const opt of optBuckets) {
      const bOpt = b.options?.[opt.key];
      const tOpt = t.options?.[opt.key];
      if (!bOpt) {
        ctx.errors.push(`Missing ${ctx.baseLang} option ${evId}.options.${opt.key}`);
        continue;
      }
      if (!tOpt) {
        ctx.missingKeys.push(`events.${evId}.options.${opt.key}`);
        ctx.errors.push(`Missing ${ctx.lang} option ${evId}.options.${opt.key}`);
        continue;
      }

      if (typeof bOpt.label !== 'string' || bOpt.label.trim().length === 0) {
        ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${evId}.${opt.key}.label`);
      }
      checkStringEntry(ctx, bOpt.label, tOpt.label, `events.${evId}.${opt.key}.label`, 'ui');

      if (typeof bOpt.outcome !== 'string' || bOpt.outcome.trim().length === 0) {
        ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${evId}.${opt.key}.outcome`);
      }
      checkStringEntry(ctx, bOpt.outcome, tOpt.outcome, `events.${evId}.${opt.key}.outcome`);

      if (opt.fallbackOption) {
        const fbKey = typeof opt.fallbackOption === 'string'
          ? opt.fallbackOption
          : (opt.fallbackOption.outcomeKey || 'fallbackOutcome');
        const bFb = typeof opt.fallbackOption === 'string' ? b.options?.[fbKey]?.outcome : (bOpt[fbKey] || b[fbKey]);
        const tFb = typeof opt.fallbackOption === 'string' ? t.options?.[fbKey]?.outcome : (tOpt[fbKey] || t[fbKey]);
        if (typeof bFb !== 'string' || bFb.trim().length === 0) {
          ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${evId}.${opt.key}.${fbKey}`);
        }
        checkStringEntry(ctx, bFb, tFb, `events.${evId}.${opt.key}.${fbKey}`);
      }

      if (typeof opt.dynamicEffects === 'function') {
        const declared = new Set(opt.dynamicEffects.toString().match(/outcome_[a-z0-9_]+/g) || []);
        for (const outKey of declared) {
          const bOut = bOpt[outKey] || b[outKey];
          const tOut = tOpt[outKey] || t[outKey];
          if (typeof bOut !== 'string' || bOut.trim().length === 0) {
            ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${evId}.${opt.key}.${outKey}`);
          }
          checkStringEntry(ctx, bOut, tOut, `events.${evId}.${opt.key}.${outKey}`);
        }
      }
    }
  }
}

function validateEndingsSection(ctx, baseEndings, targetEndings, endingDefs) {
  if (!baseEndings || typeof baseEndings !== 'object') {
    ctx.missingKeys.push('endings');
    ctx.errors.push(`Missing ENDING_COPY for ${ctx.baseLang}`);
    return;
  }
  if (!targetEndings || typeof targetEndings !== 'object') {
    ctx.missingKeys.push('endings');
    ctx.errors.push(`Missing ENDING_COPY for ${ctx.lang}`);
    return;
  }

  const baseKeys = Object.keys(baseEndings).sort();
  const targetKeys = Object.keys(targetEndings).sort();
  const baseSet = new Set(baseKeys);
  const targetSet = new Set(targetKeys);

  for (const k of baseKeys) {
    if (!targetSet.has(k)) {
      ctx.missingKeys.push(`endings.${k}`);
      ctx.errors.push(`Missing ${ctx.lang} ENDING_COPY key: ${k}`);
    }
  }
  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} ENDING_COPY key not in ${ctx.baseLang}: ${k}`);
    }
  }

  const endingIds = endingDefs ? endingDefs.map((d) => d.id) : baseKeys;
  for (const endId of endingIds) {
    const b = baseEndings[endId];
    const t = targetEndings[endId];
    if (!b) {
      ctx.errors.push(`Missing ${ctx.baseLang} ending translation: ${endId}`);
      continue;
    }
    if (!t) {
      if (!ctx.missingKeys.includes(`endings.${endId}`)) {
        ctx.missingKeys.push(`endings.${endId}`);
        ctx.errors.push(`Missing ${ctx.lang} ending translation: ${endId}`);
      }
      continue;
    }
    for (const field of ['title', 'summary', 'kw1', 'kw2', 'kw3', 'kw4']) {
      if (typeof b[field] !== 'string' || b[field].trim().length === 0) {
        ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.endings.${endId}.${field}`);
      }
      checkStringEntry(ctx, b[field], t[field], `endings.${endId}.${field}`);
    }
  }
}

function validateReviewSection(ctx, baseReview, targetReview) {
  if (!baseReview || typeof baseReview !== 'object') {
    ctx.missingKeys.push('review');
    ctx.errors.push(`Missing REVIEW_COPY for ${ctx.baseLang}`);
    return 0;
  }
  if (!targetReview || typeof targetReview !== 'object') {
    ctx.missingKeys.push('review');
    ctx.errors.push(`Missing REVIEW_COPY for ${ctx.lang}`);
    return 0;
  }

  const baseKeys = Object.keys(baseReview).sort();
  const targetKeys = Object.keys(targetReview).sort();
  const baseSet = new Set(baseKeys);

  for (const k of baseKeys) {
    const bVal = baseReview[k];
    if (typeof bVal !== 'string' || bVal.trim().length === 0) {
      ctx.emptyKeys.push(`base.review.${k}`);
      ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.review.${k}`);
    }
    const tVal = Object.hasOwn(targetReview, k) ? targetReview[k] : undefined;
    checkStringEntry(ctx, bVal, tVal, `review.${k}`, 'generic');
  }

  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} REVIEW_COPY key not in ${ctx.baseLang}: ${k}`);
    }
  }

  return baseKeys.length;
}

/**
 * Validate a single target locale bundle against a baseline bundle synchronously.
 * @param {string} lang
 * @param {object} baseline - `{ ui, events, endings }` or locales map `{ [lang]: bundle }`
 * @param {object} [opts]
 * @returns {{ ok: boolean, lang: string, missingKeys: string[], emptyKeys: string[], placeholderMismatches: Array<{ key: string, expected: string[], actual: string[] }>, lengthWarnings: string[], untranslatedWarnings: string[] }}
 */
export function validateLocale(lang, baseline, opts = {}) {
  const isMapShape = baseline && !baseline.ui && !baseline.events && !baseline.endings
    && (baseline.en || baseline['zh-CN']);
  const baseLang = opts.baseLang || (isMapShape ? (baseline.en ? 'en' : 'zh-CN') : 'en');
  const baseBundle = isMapShape ? baseline[baseLang] : baseline;
  const targetBundle = opts.target ?? opts.locale ?? opts.locales?.[lang] ?? (isMapShape ? baseline[lang] : null);

  const missingKeys = [];
  const emptyKeys = [];
  const placeholderMismatches = [];
  const lengthWarnings = [];
  const untranslatedWarnings = [];
  const errors = [];

  if (!baseBundle || typeof baseBundle !== 'object') {
    errors.push(`Missing baseline locale ${baseLang}`);
    return { ok: false, lang, missingKeys, emptyKeys, placeholderMismatches, lengthWarnings, untranslatedWarnings };
  }

  if (!targetBundle || typeof targetBundle !== 'object') {
    missingKeys.push('ui', 'events', 'endings');
    return { ok: false, lang, missingKeys, emptyKeys, placeholderMismatches, lengthWarnings, untranslatedWarnings };
  }

  const isCjk = CJK_LANGS.has(lang);
  const mediaMaxChars = opts.mediaMaxChars ?? (isCjk ? 50 : 120);
  const uiMaxChars = opts.uiMaxChars ?? 240;
  const uiBloatRatio = opts.uiBloatRatio ?? (baseLang === 'zh-CN' && !isCjk ? 6.0 : 1.8);
  const extraAllowlist = new Set(opts.allowlist || []);

  const ctx = {
    baseLang,
    lang,
    missingKeys,
    emptyKeys,
    placeholderMismatches,
    lengthWarnings,
    untranslatedWarnings,
    errors,
    mediaMaxChars,
    uiMaxChars,
    uiBloatRatio,
    extraAllowlist,
  };

  const enforceFullSchema = Boolean(opts.enforceFullSchema);
  const requiredUiKeys = enforceFullSchema ? buildRequiredUiKeys(opts.moodKeys || []) : [];

  const uiKeyCount = validateUiSection(ctx, baseBundle.ui, targetBundle.ui, requiredUiKeys);
  validateEventsSection(
    ctx,
    baseBundle.events,
    targetBundle.events,
    opts.events ?? null,
    enforceFullSchema,
  );
  validateEndingsSection(
    ctx,
    baseBundle.endings,
    targetBundle.endings,
    opts.endings ?? null,
  );
  const shouldValidateReview = Boolean(
    opts.requireReview || baseBundle.review !== undefined || targetBundle.review !== undefined,
  );
  const reviewKeyCount = shouldValidateReview
    ? validateReviewSection(ctx, baseBundle.review, targetBundle.review)
    : 0;

  // Attach non-enumerable internals for validateI18n without polluting public result keys
  const result = {
    ok: missingKeys.length === 0 && emptyKeys.length === 0 && placeholderMismatches.length === 0 && errors.length === 0,
    lang,
    missingKeys,
    emptyKeys,
    placeholderMismatches,
    lengthWarnings,
    untranslatedWarnings,
  };
  Object.defineProperties(result, {
    _errors: { value: errors, enumerable: false },
    _uiKeyCount: { value: uiKeyCount, enumerable: false },
    _reviewKeyCount: { value: reviewKeyCount, enumerable: false },
  });
  return result;
}

async function loadLocaleFromDisk(langCode, localesDir) {
  const dir = path.join(localesDir, langCode);
  const files = [
    ['ui', 'UI_COPY'],
    ['events', 'EVENT_COPY'],
    ['endings', 'ENDING_COPY'],
    ['review', 'REVIEW_COPY'],
  ];
  const bundle = {};
  for (const [modName, exportName] of files) {
    const filePath = path.join(dir, `${modName}.js`);
    if (!fs.existsSync(filePath)) {
      return { missingFile: filePath };
    }
    const mod = await import(`${pathToFileURL(filePath).href}?v=${Date.now()}`);
    bundle[modName] = mod[exportName] || mod.default || null;
  }
  return bundle;
}

function validateCountryNames(countries, langsToCheck, errors) {
  for (const lang of langsToCheck) {
    for (const c of countries || []) {
      const name = countryName(c.iso2, lang);
      if (typeof name !== 'string' || name.trim().length === 0 || name === c.iso2 || name === c.iso3) {
        errors.push(`Invalid or empty countryName for ${c.iso3} (${c.iso2}) in ${lang}: ${name}`);
      }
    }
  }
}

function parseLangsInput(rawLangs) {
  if (!rawLangs) return null;
  const list = Array.isArray(rawLangs)
    ? rawLangs
    : String(rawLangs).split(',');
  const cleaned = list.map((s) => String(s).trim()).filter(Boolean);
  return cleaned.length > 0 ? [...new Set(cleaned)] : null;
}

/**
 * Validate i18n key coverage, placeholder parity, non-empty strings, and 193-country names.
 * @param {object} [opts]
 * @returns {Promise<{ ok: boolean, stage: string, errors: string[], warnings: string[], stats: object }>}
 */
export async function validateI18n(opts = {}) {
  const stage = String(opts.stage || 'm1').toLowerCase();
  const localesDir = opts.localesDir ?? DEFAULT_LOCALES_DIR;
  const moodSrcPath = opts.moodSrcPath ?? DEFAULT_MOOD_PATH;
  const reviewSrcPath = opts.reviewSrcPath ?? DEFAULT_REVIEW_ENGINE_PATH;
  const events = opts.events ?? ALL_EVENTS;
  const endings = opts.endings ?? ENDINGS;
  const countries = opts.countries ?? COUNTRIES_193;
  const explicitLangs = parseLangsInput(opts.langs);

  const errors = [];
  const warnings = [];
  if (stage !== 'm1' && stage !== 'm3') {
    errors.push(`Unsupported stage "${stage}" (expected "m1" or "m3")`);
  }

  let targetLangs;
  if (explicitLangs) {
    for (const code of explicitLangs) {
      if (!SUPPORTED_CODE_SET.has(code)) {
        errors.push(`Unsupported language code in --langs: "${code}"`);
      }
    }
    targetLangs = explicitLangs;
  } else {
    targetLangs = stage === 'm3'
      ? SUPPORTED_LANGS.map((l) => l.code)
      : ['zh-CN', 'en'];
  }

  const langsToLoad = [...new Set(['zh-CN', 'en', ...targetLangs])];
  const loadedLocales = {};
  if (opts.locales && typeof opts.locales === 'object') {
    Object.assign(loadedLocales, opts.locales);
  } else {
    for (const code of langsToLoad) {
      if (!SUPPORTED_CODE_SET.has(code)) continue;
      const loaded = await loadLocaleFromDisk(code, localesDir);
      if (loaded.missingFile) {
        if (targetLangs.includes(code) || code === 'zh-CN' || code === 'en') {
          errors.push(`Missing locale file for ${code}: ${loaded.missingFile}`);
        }
      } else {
        loadedLocales[code] = loaded;
      }
    }
  }

  const moodKeys = collectMoodKeys(moodSrcPath);
  const zh = loadedLocales['zh-CN'];
  const en = loadedLocales.en;

  const requireReview = Boolean(opts.requireReview ?? (!opts.locales || zh?.review !== undefined || en?.review !== undefined));
  let uiKeyCount = 0;
  let reviewKeyCount = 0;
  if (zh && en) {
    const baseRes = validateLocale('en', zh, {
      target: en,
      baseLang: 'zh-CN',
      events,
      endings,
      moodKeys,
      enforceFullSchema: true,
      requireReview,
    });
    uiKeyCount = baseRes._uiKeyCount;
    reviewKeyCount = baseRes._reviewKeyCount;
    errors.push(...baseRes._errors);
    warnings.push(...baseRes.lengthWarnings, ...baseRes.untranslatedWarnings);
  } else {
    if (!zh) errors.push('Missing baseline locale zh-CN');
    if (!en) errors.push('Missing baseline locale en');
  }

  if (en && (stage === 'm3' || explicitLangs)) {
    for (const code of targetLangs) {
      if (code === 'zh-CN' || code === 'en') continue;
      const loc = loadedLocales[code];
      if (!loc) continue;
      const res = validateLocale(code, en, {
        target: loc,
        baseLang: 'en',
        events,
        endings,
        moodKeys,
        enforceFullSchema: true,
        requireReview,
      });
      errors.push(...res._errors);
      warnings.push(...res.lengthWarnings, ...res.untranslatedWarnings);
    }
  }

  if (reviewSrcPath && fs.existsSync(reviewSrcPath)) {
    const revSrc = fs.readFileSync(reviewSrcPath, 'utf8');
    const cjkMatch = revSrc.match(HARDCODED_CJK_RE);
    if (cjkMatch) {
      errors.push(`Hardcoded Chinese character "${cjkMatch[0]}" found in ${reviewSrcPath}`);
    }
  }

  const countryLangs = (stage === 'm3' || explicitLangs)
    ? SUPPORTED_LANGS.map((l) => l.code)
    : targetLangs;
  validateCountryNames(countries, countryLangs, errors);

  return {
    ok: errors.length === 0,
    stage: explicitLangs ? `langs:${targetLangs.join(',')}` : stage,
    errors,
    warnings,
    stats: {
      langsChecked: targetLangs,
      countryLangsChecked: countryLangs.length,
      uiKeyCount,
      reviewKeyCount,
      eventCount: Array.isArray(events) ? events.length : 0,
      endingCount: Array.isArray(endings) ? endings.length : 0,
      countryCount: Array.isArray(countries) ? countries.length : 0,
      warningCount: warnings.length,
    },
  };
}

function parseCliArgs(argv) {
  let stage = 'm1';
  let langs = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--stage') {
      if (i + 1 >= argv.length) return { error: 'Missing value for --stage' };
      stage = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--stage=')) {
      stage = arg.slice('--stage='.length);
    } else if (arg === '--langs') {
      if (i + 1 >= argv.length) return { error: 'Missing value for --langs' };
      langs = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--langs=')) {
      langs = arg.slice('--langs='.length);
    } else {
      return { error: `Unknown argument: ${arg}` };
    }
  }
  return { stage, langs };
}

export async function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.error) {
    console.error(`[validate_i18n] ${parsed.error}`);
    return 1;
  }
  const res = await validateI18n({ stage: parsed.stage, langs: parsed.langs });
  if (res.ok) {
    console.log(
      `[validate_i18n:${res.stage}] PASS — langs=[${res.stats.langsChecked.join(', ')}], ${res.stats.uiKeyCount} UI keys, ${res.stats.reviewKeyCount} review keys, ${res.stats.eventCount} events, ${res.stats.endingCount} endings, ${res.stats.countryLangsChecked}x${res.stats.countryCount} country names, ${res.warnings.length} warning(s).`,
    );
    return 0;
  }
  console.error(`[validate_i18n:${res.stage}] FAIL — ${res.errors.length} error(s):`);
  for (const err of res.errors.slice(0, 40)) {
    console.error(`  - ${err}`);
  }
  if (res.errors.length > 40) {
    console.error(`  ... and ${res.errors.length - 40} more errors.`);
  }
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const code = await main();
  process.exit(code);
}
