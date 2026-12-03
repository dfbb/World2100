import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { ALL_EVENTS, EVENT_ILLUSTRATION_KEYS } from '../js/data/events/index.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_FLAGS_DIR = path.join(ROOT_DIR, 'assets', 'flags');
const DEFAULT_ASSETS_DIR = path.join(ROOT_DIR, 'assets');

const FORBIDDEN_NON_UN = new Set([
  'PSE', 'VAT', 'XKX', 'PRI', 'HKG', 'MAC', 'VGB', 'CHI', 'TWN',
  'ABW', 'ASM', 'BMU', 'CYM', 'CUW', 'FRO', 'GIB', 'GRL', 'GUM',
  'IMN', 'MNP', 'NCL', 'PYF', 'SXM', 'TCA', 'VIR', 'MAF',
]);

const SEA_LEVEL_RISK_COUNTRIES = ['TUV', 'MDV', 'KIR', 'MHL', 'NRU', 'PLW', 'FSM', 'BHS', 'SYC'];
const VALID_CONTINENTS = new Set(['asia', 'europe', 'africa', 'americas', 'oceania']);
const VALID_REGIONS = new Set(['asia', 'europe', 'africa', 'americas', 'mena', 'oceania']);
const VALID_TYPES = new Set(['log', 'choice', 'ultimatum', 'chain']);
const VALID_PRESENTATIONS = new Set(['newspaper', 'ticker']);
const VALID_ROLES = new Set(['finance', 'military', 'tech', 'diplomacy', 'interior', 'broker']);
const OFFICIAL_VARIANTS = ['east_asia', 'western', 'mena_south_asia', 'africa_latam'];
const ATLAS_NAMES = ['icons_metrics', 'icons_actions', 'icons_tech_status', 'icons_moods', 'ui_dq_atlas'];
const METRIC_KEYS = ['economy', 'happiness', 'liberty', 'stability', 'tech', 'military', 'prestige', 'ecology'];

function getDefaultLogicFiles(rootDir = ROOT_DIR) {
  const eventDir = path.join(rootDir, 'js', 'data', 'events');
  const engineDir = path.join(rootDir, 'js', 'engine');
  const eventFiles = fs.existsSync(eventDir)
    ? fs.readdirSync(eventDir).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(eventDir, f))
    : [];
  const engineFiles = fs.existsSync(engineDir)
    ? fs.readdirSync(engineDir).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(engineDir, f))
    : [];
  const ruleFiles = ['causal_graph.js', 'endings.js', 'factions.js', 'techs.js']
    .map((f) => path.join(rootDir, 'js', 'data', f))
    .filter((p) => fs.existsSync(p));
  return [...eventFiles, ...ruleFiles, ...engineFiles];
}

function isEra1HistoricalEvent(ev) {
  return (
    (ev.era === 1 && !Array.isArray(ev.eras))
    || Boolean(ev.id?.startsWith('hist_'))
    || Array.isArray(ev.actors)
    || Array.isArray(ev.targets)
  );
}

function validateCountriesAndFlags(countries, flagsDir, errors) {
  if (!Array.isArray(countries) || countries.length !== 193) {
    errors.push(`Expected strictly 193 UN member states, got ${Array.isArray(countries) ? countries.length : 0}`);
  }

  const iso3Set = new Set();
  const iso2Set = new Set();
  for (const c of countries || []) {
    if (!c || typeof c.iso3 !== 'string' || !/^[A-Z]{3}$/.test(c.iso3)) {
      errors.push(`Invalid country iso3: ${c?.iso3}`);
      continue;
    }
    if (FORBIDDEN_NON_UN.has(c.iso3)) {
      errors.push(`Forbidden non-UN entity present: ${c.iso3}`);
    }
    if (iso3Set.has(c.iso3)) errors.push(`Duplicate country iso3: ${c.iso3}`);
    iso3Set.add(c.iso3);

    if (typeof c.iso2 !== 'string' || !/^[A-Z]{2}$/.test(c.iso2)) {
      errors.push(`${c.iso3} invalid iso2: ${c.iso2}`);
    } else if (iso2Set.has(c.iso2)) {
      errors.push(`Duplicate country iso2: ${c.iso2}`);
    } else {
      iso2Set.add(c.iso2);
    }

    if (!VALID_CONTINENTS.has(c.continent)) errors.push(`${c.iso3} invalid continent: ${c.continent}`);
    if (!VALID_REGIONS.has(c.region)) errors.push(`${c.iso3} invalid region: ${c.region}`);
    if (typeof c.culture !== 'string' || !c.culture) errors.push(`${c.iso3} missing culture`);
    if (!Array.isArray(c.mapXY) || c.mapXY.length !== 2 || c.mapXY.some((v) => !Number.isFinite(v) || v < 0 || v > 1)) {
      errors.push(`${c.iso3} invalid mapXY`);
    }
    if (typeof c.seaLevelRisk !== 'boolean') errors.push(`${c.iso3} seaLevelRisk must be boolean`);

    const m = c.init2000;
    if (!m || !Number.isFinite(m.pop) || m.pop <= 0 || !Number.isFinite(m.gdp) || m.gdp <= 0 || !Number.isFinite(m.gdpPpp) || m.gdpPpp <= 0) {
      errors.push(`${c.iso3} invalid init2000 macro baselines`);
    } else {
      for (const mk of METRIC_KEYS) {
        if (!Number.isFinite(m[mk]) || m[mk] < 5 || m[mk] > 95) {
          errors.push(`${c.iso3} init2000.${mk} out of [5,95]: ${m[mk]}`);
        }
      }
    }
  }

  for (const iso3 of SEA_LEVEL_RISK_COUNTRIES) {
    const found = (countries || []).find((c) => c.iso3 === iso3);
    if (!found || found.seaLevelRisk !== true) {
      errors.push(`Sea-level risk country ${iso3} must exist with seaLevelRisk=true`);
    }
  }

  let flagCount = 0;
  if (!fs.existsSync(flagsDir)) {
    errors.push(`Missing flags directory: ${flagsDir}`);
  } else {
    const svgFiles = fs.readdirSync(flagsDir).filter((f) => f.endsWith('.svg'));
    flagCount = svgFiles.length;
    if (svgFiles.length !== 193) {
      errors.push(`Expected 193 flag SVG files in ${flagsDir}, found ${svgFiles.length}`);
    }
    for (const c of countries || []) {
      if (!c?.iso2) continue;
      const flagPath = path.join(flagsDir, `${c.iso2.toLowerCase()}.svg`);
      if (!fs.existsSync(flagPath)) {
        errors.push(`Missing SVG flag for ${c.iso3}: ${flagPath}`);
      } else {
        const svgText = fs.readFileSync(flagPath, 'utf8');
        if (!svgText.includes('<svg')) {
          errors.push(`Invalid SVG content for ${c.iso3}: ${flagPath}`);
        }
      }
    }
  }
  return flagCount;
}

function validateEventsCollection(events, errors) {
  if (!Array.isArray(events) || events.length === 0) {
    errors.push('ALL_EVENTS must be a non-empty array');
    return;
  }
  if (EVENT_ILLUSTRATION_KEYS.length !== 28) {
    errors.push(`Expected exactly 28 EVENT_ILLUSTRATION_KEYS, got ${EVENT_ILLUSTRATION_KEYS.length}`);
  }
  const validIllust = new Set(EVENT_ILLUSTRATION_KEYS);
  const seenIds = new Set();
  const byId = new Map();

  for (let i = 0; i < events.length; i += 1) {
    const ev = events[i];
    if (!ev || typeof ev.id !== 'string' || ev.id.trim().length === 0) {
      errors.push(`Event at index ${i} missing valid string id`);
      continue;
    }
    if (seenIds.has(ev.id)) {
      errors.push(`Duplicate event id: ${ev.id}`);
    }
    seenIds.add(ev.id);
    byId.set(ev.id, ev);

    if (![1, 2, 3].includes(ev.era)) errors.push(`${ev.id}: invalid era ${ev.era}`);
    const illustKey = `${ev.category}_${ev.subtype}`;
    if (!validIllust.has(illustKey)) {
      errors.push(`${ev.id}: invalid category_subtype "${illustKey}" (not in 28 EVENT_ILLUSTRATION_KEYS)`);
    }
    if (!VALID_TYPES.has(ev.type)) errors.push(`${ev.id}: invalid type "${ev.type}"`);
    if (!VALID_PRESENTATIONS.has(ev.presentation)) errors.push(`${ev.id}: invalid presentation "${ev.presentation}"`);
    if (typeof ev.kind !== 'string' || ev.kind.trim().length === 0) errors.push(`${ev.id}: missing kind`);
    if (!Number.isFinite(ev.weight) || ev.weight <= 0) errors.push(`${ev.id}: invalid weight ${ev.weight}`);
    if (!VALID_ROLES.has(ev.speakerRole)) errors.push(`${ev.id}: invalid speakerRole "${ev.speakerRole}"`);

    if (isEra1HistoricalEvent(ev)) {
      if (ev.era !== 1) errors.push(`${ev.id}: historical event must have era === 1`);
      if (!Array.isArray(ev.actors)) errors.push(`${ev.id}: Era 1 historical event missing actors array`);
      if (!Array.isArray(ev.targets)) errors.push(`${ev.id}: Era 1 historical event missing targets array`);
      if (!Array.isArray(ev.options) || ev.options.length === 0) {
        errors.push(`${ev.id}: Era 1 historical event missing options`);
      } else {
        for (const opt of ev.options) {
          if (typeof opt?.cond !== 'function') {
            errors.push(`${ev.id}.${opt?.key}: Era 1 option missing cond() function`);
          }
          if (!opt?.fallbackOption) {
            errors.push(`${ev.id}.${opt?.key}: Era 1 option missing fallbackOption (Contextual Fallback)`);
          }
        }
      }
      if (Array.isArray(ev.actors) && ev.actors.length > 0) {
        if (!Array.isArray(ev.actorOptions) || ev.actorOptions.length < 2) {
          errors.push(`${ev.id}: Era 1 actor event missing actorOptions (>=2)`);
        } else if (!ev.actorOptions.some((o) => /refuse|decline|abstain|stay_out/i.test(o.key || ''))) {
          errors.push(`${ev.id}: Era 1 actorOptions missing refuse/decline option`);
        }
      }
      if (Array.isArray(ev.targets) && ev.targets.length > 0) {
        if (!Array.isArray(ev.targetOptions) || ev.targetOptions.length < 1) {
          errors.push(`${ev.id}: Era 1 target event missing targetOptions`);
        } else if (!ev.targetOptions.some((o) => typeof o.dynamicEffects === 'function')) {
          errors.push(`${ev.id}: Era 1 targetOptions missing dynamicEffects branch`);
        }
      }
    }
  }

  for (const warnYear of [2035, 2050, 2062]) {
    const warnId = `sea_level_warning_${warnYear}`;
    const ev = byId.get(warnId);
    if (!ev) {
      errors.push(`Missing mandatory seaLevelRisk warning event: ${warnId}`);
      continue;
    }
    if (ev.forceOnYear !== warnYear) {
      errors.push(`${warnId}: forceOnYear must be ${warnYear}, got ${ev.forceOnYear}`);
    }
    if (typeof ev.cond !== 'function') {
      errors.push(`${warnId}: missing seaLevelRisk cond() guard`);
    }
    const keys = new Set((ev.options || []).map((o) => o.key));
    for (const requiredOpt of ['cloud_nation', 'super_seawall', 'floating_city']) {
      if (!keys.has(requiredOpt)) {
        errors.push(`${warnId}: missing required sea-level survival option "${requiredOpt}"`);
      }
    }
  }
}

function validateNoHardcodedChinese(logicFiles, overrides, errors) {
  const checked = new Map();
  for (const fp of logicFiles || []) {
    if (fs.existsSync(fp)) {
      checked.set(fp, fs.readFileSync(fp, 'utf8'));
    }
  }
  if (overrides && typeof overrides === 'object') {
    for (const [label, src] of Object.entries(overrides)) {
      checked.set(label, String(src ?? ''));
    }
  }
  for (const [label, content] of checked.entries()) {
    const m = content.match(/[\u4e00-\u9fff]/);
    if (m) {
      errors.push(`Hardcoded Chinese character "${m[0]}" found in logic module ${label}`);
    }
  }
}

function validateM2ArtAssets(assetsDir, errors) {
  for (const key of EVENT_ILLUSTRATION_KEYS) {
    const rel = path.join('events', `${key}.png`);
    if (!fs.existsSync(path.join(assetsDir, rel))) {
      errors.push(`Missing M2 event illustration: assets/${rel}`);
    }
  }
  for (const role of VALID_ROLES) {
    for (const variant of OFFICIAL_VARIANTS) {
      const rel = path.join('officials', `${role}_${variant}.png`);
      if (!fs.existsSync(path.join(assetsDir, rel))) {
        errors.push(`Missing M2 official portrait: assets/${rel}`);
      }
    }
  }
  for (const atlas of ATLAS_NAMES) {
    const pngRel = path.join('atlases', `${atlas}.png`);
    const jsonRel = path.join('atlases', `${atlas}.json`);
    const pngPath = path.join(assetsDir, pngRel);
    const jsonPath = path.join(assetsDir, jsonRel);
    if (!fs.existsSync(pngPath)) errors.push(`Missing M2 atlas image: assets/${pngRel}`);
    if (!fs.existsSync(jsonPath)) {
      errors.push(`Missing M2 atlas manifest: assets/${jsonRel}`);
      continue;
    }
    try {
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      const width = Number(data?.width ?? 0);
      const height = Number(data?.height ?? 0);
      const frames = data?.frames && typeof data.frames === 'object' ? Object.entries(data.frames) : [];
      if (width <= 0 || height <= 0 || frames.length === 0) {
        errors.push(`Invalid M2 atlas manifest dimensions/frames: assets/${jsonRel}`);
      }
      for (const [fname, rect] of frames) {
        const x = Number(rect?.x ?? -1);
        const y = Number(rect?.y ?? -1);
        const w = Number(rect?.w ?? 0);
        const h = Number(rect?.h ?? 0);
        if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > width || y + h > height) {
          errors.push(`Out-of-bounds frame "${fname}" in assets/${jsonRel}`);
        }
      }
    } catch (err) {
      errors.push(`Unparseable JSON in assets/${jsonRel}: ${err.message}`);
    }
  }
  const mapRel = path.join('map', 'world_blur_dq.png');
  if (!fs.existsSync(path.join(assetsDir, mapRel))) {
    errors.push(`Missing M2 blurred world map: assets/${mapRel}`);
  }
}

/**
 * Validate UN-193 countries, SVG flags, event schemas, Era 1 hooks, seaLevelRisk warnings,
 * zero hardcoded Chinese in logic modules, and (for stage 'm2') M2 art assets.
 * @param {object} [opts]
 * @returns {{ ok: boolean, stage: string, errors: string[], warnings: string[], stats: object }}
 */
export function validateEvents(opts = {}) {
  const stage = String(opts.stage || 'm1').toLowerCase();
  const countries = opts.countries ?? COUNTRIES_193;
  const events = opts.events ?? ALL_EVENTS;
  const flagsDir = opts.flagsDir ?? DEFAULT_FLAGS_DIR;
  const assetsDir = opts.assetsDir ?? DEFAULT_ASSETS_DIR;
  const logicFiles = opts.logicFiles ?? getDefaultLogicFiles(ROOT_DIR);
  const logicSourceOverrides = opts.logicSourceOverrides ?? null;

  const errors = [];
  const warnings = [];

  if (stage !== 'm1' && stage !== 'm2') {
    errors.push(`Unsupported stage "${stage}" (expected "m1" or "m2")`);
  }

  const flagCount = validateCountriesAndFlags(countries, flagsDir, errors);
  validateEventsCollection(events, errors);
  validateNoHardcodedChinese(logicFiles, logicSourceOverrides, errors);

  if (stage === 'm2') {
    validateM2ArtAssets(assetsDir, errors);
  }

  return {
    ok: errors.length === 0,
    stage,
    errors,
    warnings,
    stats: {
      countryCount: Array.isArray(countries) ? countries.length : 0,
      flagCount,
      eventCount: Array.isArray(events) ? events.length : 0,
      illustrationKeyCount: EVENT_ILLUSTRATION_KEYS.length,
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

export function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.error) {
    console.error(`[validate_events] ${parsed.error}`);
    return 1;
  }
  const res = validateEvents({ stage: parsed.stage });
  if (res.ok) {
    console.log(
      `[validate_events:${res.stage}] PASS — ${res.stats.countryCount} UN nations, ${res.stats.flagCount} SVG flags, ${res.stats.eventCount} events, ${res.stats.illustrationKeyCount} illustration keys.`,
    );
    return 0;
  }
  console.error(`[validate_events:${res.stage}] FAIL — ${res.errors.length} error(s):`);
  for (const err of res.errors) {
    console.error(`  - ${err}`);
  }
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
