import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

export function extractPlaceholders(str) {
  const matches = String(str ?? '').match(/\{[a-zA-Z0-9_]+\}/g);
  return matches ? [...new Set(matches)].sort() : [];
}

function sameArray(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function assertNonEmptyString(val, label, errors) {
  if (typeof val !== 'string' || val.trim().length === 0) {
    errors.push(`Empty or missing string at ${label}`);
    return false;
  }
  return true;
}

function comparePlaceholderParity(baseStr, targetStr, label, baseLang, targetLang, errors) {
  const basePh = extractPlaceholders(baseStr);
  const targetPh = extractPlaceholders(targetStr);
  if (!sameArray(basePh, targetPh)) {
    errors.push(
      `Placeholder mismatch at ${label}: ${baseLang}=[${basePh.join(', ')}] vs ${targetLang}=[${targetPh.join(', ')}]`,
    );
  }
}

async function loadLocaleFromDisk(langCode, localesDir) {
  const dir = path.join(localesDir, langCode);
  const files = [
    ['ui', 'UI_COPY'],
    ['events', 'EVENT_COPY'],
    ['endings', 'ENDING_COPY'],
  ];
  const bundle = {};
  for (const [modName, exportName] of files) {
    const filePath = path.join(dir, `${modName}.js`);
    if (!fs.existsSync(filePath)) {
      return { missingFile: filePath };
    }
    const mod = await import(`${new URL(`file://${filePath}`).href}?v=${Date.now()}`);
    bundle[modName] = mod[exportName] || mod.default || null;
  }
  return bundle;
}

function collectMoodKeys(moodSrcPath) {
  if (!fs.existsSync(moodSrcPath)) return [];
  const src = fs.readFileSync(moodSrcPath, 'utf8');
  return [...new Set([...src.matchAll(/['"](mood\.[a-zA-Z0-9_.]+)['"]/g)].map((m) => m[1]))];
}

function validateUiPair(baseUi, targetUi, baseLang, targetLang, moodKeys, errors) {
  if (!baseUi || typeof baseUi !== 'object') {
    errors.push(`Missing UI_COPY for ${baseLang}`);
    return 0;
  }
  if (!targetUi || typeof targetUi !== 'object') {
    errors.push(`Missing UI_COPY for ${targetLang}`);
    return 0;
  }

  const baseKeys = Object.keys(baseUi).sort();
  const targetKeys = Object.keys(targetUi).sort();
  const targetSet = new Set(targetKeys);
  const baseSet = new Set(baseKeys);

  for (const k of baseKeys) {
    assertNonEmptyString(baseUi[k], `${baseLang}.ui.${k}`, errors);
    if (!targetSet.has(k)) {
      errors.push(`Missing ${targetLang} UI translation key: ${k}`);
    } else if (assertNonEmptyString(targetUi[k], `${targetLang}.ui.${k}`, errors)) {
      comparePlaceholderParity(baseUi[k], targetUi[k], `ui.${k}`, baseLang, targetLang, errors);
    }
  }
  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      errors.push(`Extra ${targetLang} UI key not in ${baseLang}: ${k}`);
    }
  }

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

  for (const req of requiredKeys) {
    if (!Object.hasOwn(baseUi, req)) errors.push(`Missing required UI key in ${baseLang}: ${req}`);
    if (!Object.hasOwn(targetUi, req)) errors.push(`Missing required UI key in ${targetLang}: ${req}`);
  }

  return baseKeys.length;
}

function validateEventsTree(baseEvents, targetEvents, baseLang, targetLang, events, errors) {
  if (!baseEvents || typeof baseEvents !== 'object') {
    errors.push(`Missing EVENT_COPY for ${baseLang}`);
    return;
  }
  if (!targetEvents || typeof targetEvents !== 'object') {
    errors.push(`Missing EVENT_COPY for ${targetLang}`);
    return;
  }

  const baseKeys = Object.keys(baseEvents).sort();
  const targetKeys = Object.keys(targetEvents).sort();
  const baseSet = new Set(baseKeys);
  const targetSet = new Set(targetKeys);

  for (const k of baseKeys) {
    if (!targetSet.has(k)) {
      errors.push(`Missing ${targetLang} EVENT_COPY key: ${k}`);
    }
  }
  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      errors.push(`Extra ${targetLang} EVENT_COPY key not in ${baseLang}: ${k}`);
    }
  }

  if (baseEvents['media.ambient'] && targetEvents['media.ambient']) {
    for (const ch of ['state', 'market', 'tabloid']) {
      assertNonEmptyString(baseEvents['media.ambient'][ch], `${baseLang}.events.media.ambient.${ch}`, errors);
      if (assertNonEmptyString(targetEvents['media.ambient'][ch], `${targetLang}.events.media.ambient.${ch}`, errors)) {
        comparePlaceholderParity(
          baseEvents['media.ambient'][ch],
          targetEvents['media.ambient'][ch],
          `events.media.ambient.${ch}`,
          baseLang,
          targetLang,
          errors,
        );
      }
    }
  } else {
    errors.push('Missing media.ambient in EVENT_COPY');
  }

  for (const ev of events || []) {
    const b = baseEvents[ev.id];
    const t = targetEvents[ev.id];
    if (!b) {
      errors.push(`Missing ${baseLang} EVENT_COPY entry for event: ${ev.id}`);
      continue;
    }
    if (!t) {
      errors.push(`Missing ${targetLang} EVENT_COPY entry for event: ${ev.id}`);
      continue;
    }

    if (assertNonEmptyString(b.title, `${baseLang}.events.${ev.id}.title`, errors)
      && assertNonEmptyString(t.title, `${targetLang}.events.${ev.id}.title`, errors)) {
      comparePlaceholderParity(b.title, t.title, `events.${ev.id}.title`, baseLang, targetLang, errors);
    }
    if (assertNonEmptyString(b.text, `${baseLang}.events.${ev.id}.text`, errors)
      && assertNonEmptyString(t.text, `${targetLang}.events.${ev.id}.text`, errors)) {
      comparePlaceholderParity(b.text, t.text, `events.${ev.id}.text`, baseLang, targetLang, errors);
    }

    for (const ch of ['state', 'market', 'tabloid']) {
      if (assertNonEmptyString(b.media?.[ch], `${baseLang}.events.${ev.id}.media.${ch}`, errors)
        && assertNonEmptyString(t.media?.[ch], `${targetLang}.events.${ev.id}.media.${ch}`, errors)) {
        comparePlaceholderParity(
          b.media[ch],
          t.media[ch],
          `events.${ev.id}.media.${ch}`,
          baseLang,
          targetLang,
          errors,
        );
      }
    }

    const optBuckets = [
      ...(ev.options || []),
      ...(ev.actorOptions || []),
      ...(ev.targetOptions || []),
      ...(ev.externalOptions || []),
    ];
    for (const opt of optBuckets) {
      const bOpt = b.options?.[opt.key];
      const tOpt = t.options?.[opt.key];
      if (!bOpt) {
        errors.push(`Missing ${baseLang} option ${ev.id}.options.${opt.key}`);
        continue;
      }
      if (!tOpt) {
        errors.push(`Missing ${targetLang} option ${ev.id}.options.${opt.key}`);
        continue;
      }
      if (assertNonEmptyString(bOpt.label, `${baseLang}.${ev.id}.${opt.key}.label`, errors)
        && assertNonEmptyString(tOpt.label, `${targetLang}.${ev.id}.${opt.key}.label`, errors)) {
        comparePlaceholderParity(bOpt.label, tOpt.label, `${ev.id}.${opt.key}.label`, baseLang, targetLang, errors);
      }
      if (assertNonEmptyString(bOpt.outcome, `${baseLang}.${ev.id}.${opt.key}.outcome`, errors)
        && assertNonEmptyString(tOpt.outcome, `${targetLang}.${ev.id}.${opt.key}.outcome`, errors)) {
        comparePlaceholderParity(bOpt.outcome, tOpt.outcome, `${ev.id}.${opt.key}.outcome`, baseLang, targetLang, errors);
      }

      if (opt.fallbackOption) {
        const fbKey = typeof opt.fallbackOption === 'string'
          ? opt.fallbackOption
          : (opt.fallbackOption.outcomeKey || 'fallbackOutcome');
        const bFb = typeof opt.fallbackOption === 'string' ? b.options?.[fbKey]?.outcome : (bOpt[fbKey] || b[fbKey]);
        const tFb = typeof opt.fallbackOption === 'string' ? t.options?.[fbKey]?.outcome : (tOpt[fbKey] || t[fbKey]);
        if (assertNonEmptyString(bFb, `${baseLang}.${ev.id}.${opt.key}.${fbKey}`, errors)
          && assertNonEmptyString(tFb, `${targetLang}.${ev.id}.${opt.key}.${fbKey}`, errors)) {
          comparePlaceholderParity(bFb, tFb, `${ev.id}.${opt.key}.${fbKey}`, baseLang, targetLang, errors);
        }
      }

      if (typeof opt.dynamicEffects === 'function') {
        const declared = new Set(opt.dynamicEffects.toString().match(/outcome_[a-z0-9_]+/g) || []);
        for (const outKey of declared) {
          const bOut = bOpt[outKey] || b[outKey];
          const tOut = tOpt[outKey] || t[outKey];
          if (assertNonEmptyString(bOut, `${baseLang}.${ev.id}.${opt.key}.${outKey}`, errors)
            && assertNonEmptyString(tOut, `${targetLang}.${ev.id}.${opt.key}.${outKey}`, errors)) {
            comparePlaceholderParity(bOut, tOut, `${ev.id}.${opt.key}.${outKey}`, baseLang, targetLang, errors);
          }
        }
      }
    }
  }
}

function validateEndingsPair(baseEndings, targetEndings, baseLang, targetLang, endings, errors) {
  if (!baseEndings || typeof baseEndings !== 'object') {
    errors.push(`Missing ENDING_COPY for ${baseLang}`);
    return;
  }
  if (!targetEndings || typeof targetEndings !== 'object') {
    errors.push(`Missing ENDING_COPY for ${targetLang}`);
    return;
  }

  const baseKeys = Object.keys(baseEndings).sort();
  const targetKeys = Object.keys(targetEndings).sort();
  const targetSet = new Set(targetKeys);
  const baseSet = new Set(baseKeys);

  for (const k of baseKeys) {
    if (!targetSet.has(k)) errors.push(`Missing ${targetLang} ENDING_COPY key: ${k}`);
  }
  for (const k of targetKeys) {
    if (!baseSet.has(k)) errors.push(`Extra ${targetLang} ENDING_COPY key not in ${baseLang}: ${k}`);
  }

  for (const def of endings || []) {
    const b = baseEndings[def.id];
    const t = targetEndings[def.id];
    if (!b) {
      errors.push(`Missing ${baseLang} ending translation: ${def.id}`);
      continue;
    }
    if (!t) {
      errors.push(`Missing ${targetLang} ending translation: ${def.id}`);
      continue;
    }
    for (const field of ['title', 'summary', 'kw1', 'kw2', 'kw3', 'kw4']) {
      if (assertNonEmptyString(b[field], `${baseLang}.endings.${def.id}.${field}`, errors)
        && assertNonEmptyString(t[field], `${targetLang}.endings.${def.id}.${field}`, errors)) {
        comparePlaceholderParity(b[field], t[field], `endings.${def.id}.${field}`, baseLang, targetLang, errors);
      }
    }
  }
}

function validateCountryNames(countries, langsToCheck, errors) {
  for (const lang of langsToCheck) {
    for (const c of countries || []) {
      const name = countryName(c.iso2, lang);
      if (typeof name !== 'string' || name.trim().length === 0 || name === c.iso2) {
        errors.push(`Invalid or empty countryName for ${c.iso3} (${c.iso2}) in ${lang}: ${name}`);
      }
    }
  }
}

/**
 * Validate i18n key coverage, placeholder parity, and non-empty strings.
 * @param {object} [opts]
 * @returns {Promise<{ ok: boolean, stage: string, errors: string[], stats: object }>}
 */
export async function validateI18n(opts = {}) {
  const stage = String(opts.stage || 'm1').toLowerCase();
  const localesDir = opts.localesDir ?? DEFAULT_LOCALES_DIR;
  const moodSrcPath = opts.moodSrcPath ?? DEFAULT_MOOD_PATH;
  const events = opts.events ?? ALL_EVENTS;
  const endings = opts.endings ?? ENDINGS;
  const countries = opts.countries ?? COUNTRIES_193;

  const errors = [];
  if (stage !== 'm1' && stage !== 'm3') {
    errors.push(`Unsupported stage "${stage}" (expected "m1" or "m3")`);
  }

  const targetLangs = stage === 'm3'
    ? SUPPORTED_LANGS.map((l) => l.code)
    : ['zh-CN', 'en'];

  const loadedLocales = {};
  if (opts.locales && typeof opts.locales === 'object') {
    Object.assign(loadedLocales, opts.locales);
  } else {
    for (const code of targetLangs) {
      const loaded = await loadLocaleFromDisk(code, localesDir);
      if (loaded.missingFile) {
        errors.push(`Missing locale file for ${code}: ${loaded.missingFile}`);
      } else {
        loadedLocales[code] = loaded;
      }
    }
  }

  const moodKeys = collectMoodKeys(moodSrcPath);
  const zh = loadedLocales['zh-CN'];
  const en = loadedLocales.en;

  let uiKeyCount = 0;
  if (zh && en) {
    uiKeyCount = validateUiPair(zh.ui, en.ui, 'zh-CN', 'en', moodKeys, errors);
    validateEventsTree(zh.events, en.events, 'zh-CN', 'en', events, errors);
    validateEndingsPair(zh.endings, en.endings, 'zh-CN', 'en', endings, errors);
  } else {
    if (!zh) errors.push('Missing baseline locale zh-CN');
    if (!en) errors.push('Missing baseline locale en');
  }

  if (stage === 'm3' && en) {
    for (const code of targetLangs) {
      if (code === 'zh-CN' || code === 'en') continue;
      const loc = loadedLocales[code];
      if (!loc) continue;
      validateUiPair(en.ui, loc.ui, 'en', code, moodKeys, errors);
      validateEventsTree(en.events, loc.events, 'en', code, events, errors);
      validateEndingsPair(en.endings, loc.endings, 'en', code, endings, errors);
    }
  }

  validateCountryNames(countries, targetLangs, errors);

  return {
    ok: errors.length === 0,
    stage,
    errors,
    stats: {
      langsChecked: targetLangs,
      uiKeyCount,
      eventCount: Array.isArray(events) ? events.length : 0,
      endingCount: Array.isArray(endings) ? endings.length : 0,
      countryCount: Array.isArray(countries) ? countries.length : 0,
    },
  };
}

function parseCliArgs(argv) {
  let stage = 'm1';
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--stage') {
      if (i + 1 >= argv.length) return { error: 'Missing value for --stage' };
      stage = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--stage=')) {
      stage = arg.slice('--stage='.length);
    } else {
      return { error: `Unknown argument: ${arg}` };
    }
  }
  return { stage };
}

export async function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.error) {
    console.error(`[validate_i18n] ${parsed.error}`);
    return 1;
  }
  const res = await validateI18n({ stage: parsed.stage });
  if (res.ok) {
    console.log(
      `[validate_i18n:${res.stage}] PASS — langs=[${res.stats.langsChecked.join(', ')}], ${res.stats.uiKeyCount} UI keys, ${res.stats.eventCount} events, ${res.stats.endingCount} endings, ${res.stats.countryCount} country names.`,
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
