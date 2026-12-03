import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { ALL_EVENTS, EVENT_ILLUSTRATION_KEYS } from '../js/data/events/index.js';
import { MOOD_KEYS } from '../js/engine/mood.js';
import {
  ATLAS_KEY_SETS,
  OFFICIAL_ROLES,
  OFFICIAL_VARIANTS,
  UI_SLICE_KEYS,
} from './pack_atlas.mjs';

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
const VALID_ROLES = new Set(OFFICIAL_ROLES);
const ATLAS_NAMES = ['icons_metrics', 'icons_actions', 'icons_tech_status', 'icons_moods', 'ui_dq_atlas'];
const VALID_ONLY_TARGETS = new Set(['events', 'map', 'officials', 'atlases']);
const MAX_EVENT_BYTES = 450 * 1024;
const MAX_MAP_BYTES = 600 * 1024;
const MAX_OFFICIAL_BYTES = 180 * 1024;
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

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function samplesPerPixelForColorType(colorType) {
  if (colorType === 6) return 4;
  if (colorType === 4) return 2;
  if (colorType === 2) return 3;
  if (colorType === 3 || colorType === 0) return 1;
  return 0;
}

function readRowPixelAlpha(rowBuf, x, colorType, bitDepth, trnsBuf) {
  if (colorType === 6) {
    return bitDepth === 16 ? rowBuf[x * 8 + 6] : rowBuf[x * 4 + 3];
  }
  if (colorType === 4) {
    return bitDepth === 16 ? rowBuf[x * 4 + 2] : rowBuf[x * 2 + 1];
  }
  if (colorType === 3) {
    let idx = 0;
    if (bitDepth === 8) {
      idx = rowBuf[x];
    } else if (bitDepth === 4) {
      idx = (rowBuf[x >> 1] >> ((1 - (x & 1)) * 4)) & 0x0f;
    } else if (bitDepth === 2) {
      idx = (rowBuf[x >> 2] >> ((3 - (x & 3)) * 2)) & 0x03;
    } else if (bitDepth === 1) {
      idx = (rowBuf[x >> 3] >> (7 - (x & 7))) & 0x01;
    }
    if (!trnsBuf) return 255;
    return idx < trnsBuf.length ? trnsBuf[idx] : 255;
  }
  return 255;
}

function inspectPngFile(filePath, { decodeCorners = false, decodePixels = false } = {}) {
  const needIdat = decodeCorners || decodePixels;
  let buf;
  try {
    buf = fs.readFileSync(filePath);
  } catch (err) {
    return { error: `Unable to read PNG ${filePath}: ${err.message}` };
  }
  if (buf.length < 33 || !buf.subarray(0, 8).equals(PNG_SIG)) {
    return { error: `Invalid PNG signature in ${filePath}` };
  }

  let offset = 8;
  let ihdr = null;
  let trnsBuf = null;
  const idatChunks = [];

  while (offset + 12 <= buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > buf.length) {
      return { error: `Truncated PNG chunk "${type}" in ${filePath}` };
    }
    const chunkData = buf.subarray(dataStart, dataEnd);
    if (type === 'IHDR') {
      if (len < 13) return { error: `Malformed IHDR in ${filePath}` };
      ihdr = {
        width: chunkData.readUInt32BE(0),
        height: chunkData.readUInt32BE(4),
        bitDepth: chunkData[8],
        colorType: chunkData[9],
        interlace: chunkData[12],
      };
    } else if (type === 'tRNS') {
      trnsBuf = Buffer.from(chunkData);
    } else if (type === 'IDAT') {
      if (!needIdat) break;
      idatChunks.push(chunkData);
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  if (!ihdr) {
    return { error: `Missing IHDR chunk in ${filePath}` };
  }

  const hasAlpha =
    ihdr.colorType === 6
    || ihdr.colorType === 4
    || ((ihdr.colorType === 3 || ihdr.colorType === 2 || ihdr.colorType === 0) && Boolean(trnsBuf));

  if (!needIdat) {
    return { ...ihdr, hasAlpha, corners: null, alphaGrid: null };
  }

  if (ihdr.interlace !== 0) {
    return { error: `Interlaced PNG not supported for alpha inspection: ${filePath}` };
  }
  const samples = samplesPerPixelForColorType(ihdr.colorType);
  if (!samples) {
    return { error: `Unsupported PNG colorType ${ihdr.colorType} in ${filePath}` };
  }

  let inflated;
  try {
    inflated = zlib.inflateSync(Buffer.concat(idatChunks));
  } catch (err) {
    return { error: `Corrupt PNG IDAT stream in ${filePath}: ${err.message}` };
  }

  const rowBytes = Math.ceil((ihdr.width * samples * ihdr.bitDepth) / 8);
  const stride = 1 + rowBytes;
  if (inflated.length < ihdr.height * stride) {
    return { error: `Incomplete PNG scanlines in ${filePath}` };
  }

  const filterBpp = Math.max(1, Math.ceil((samples * ihdr.bitDepth) / 8));
  let prevRow = Buffer.alloc(rowBytes, 0);
  let curRow = Buffer.alloc(rowBytes, 0);
  const alphaGrid = decodePixels ? new Uint8Array(ihdr.width * ihdr.height) : null;
  let tl = 255;
  let tr = 255;
  let bl = 255;
  let br = 255;

  for (let y = 0; y < ihdr.height; y += 1) {
    const rowStart = y * stride;
    const filterType = inflated[rowStart];
    const scan = inflated.subarray(rowStart + 1, rowStart + 1 + rowBytes);
    for (let i = 0; i < rowBytes; i += 1) {
      const xByte = scan[i];
      const a = i >= filterBpp ? curRow[i - filterBpp] : 0;
      const b = prevRow[i];
      const c = i >= filterBpp ? prevRow[i - filterBpp] : 0;
      if (filterType === 0) curRow[i] = xByte;
      else if (filterType === 1) curRow[i] = (xByte + a) & 0xff;
      else if (filterType === 2) curRow[i] = (xByte + b) & 0xff;
      else if (filterType === 3) curRow[i] = (xByte + ((a + b) >> 1)) & 0xff;
      else if (filterType === 4) curRow[i] = (xByte + paethPredictor(a, b, c)) & 0xff;
      else return { error: `Unknown PNG filter type ${filterType} in ${filePath}` };
    }
    if (decodePixels) {
      const rowOffset = y * ihdr.width;
      for (let x = 0; x < ihdr.width; x += 1) {
        alphaGrid[rowOffset + x] = readRowPixelAlpha(curRow, x, ihdr.colorType, ihdr.bitDepth, trnsBuf);
      }
    }
    if (y === 0) {
      tl = readRowPixelAlpha(curRow, 0, ihdr.colorType, ihdr.bitDepth, trnsBuf);
      tr = readRowPixelAlpha(curRow, ihdr.width - 1, ihdr.colorType, ihdr.bitDepth, trnsBuf);
    }
    if (y === ihdr.height - 1) {
      bl = readRowPixelAlpha(curRow, 0, ihdr.colorType, ihdr.bitDepth, trnsBuf);
      br = readRowPixelAlpha(curRow, ihdr.width - 1, ihdr.colorType, ihdr.bitDepth, trnsBuf);
    }
    const swap = prevRow;
    prevRow = curRow;
    curRow = swap;
  }

  return { ...ihdr, hasAlpha, corners: [tl, tr, bl, br], alphaGrid };
}

function validateM2EventBanners(assetsDir, errors) {
  for (const key of EVENT_ILLUSTRATION_KEYS) {
    const rel = path.join('events', `${key}.png`);
    const fullPath = path.join(assetsDir, rel);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing M2 event illustration: assets/${rel}`);
      continue;
    }
    const size = fs.statSync(fullPath).size;
    if (size > MAX_EVENT_BYTES) {
      errors.push(`M2 event illustration assets/${rel} exceeds 450 KB (${size} bytes)`);
    }
    const png = inspectPngFile(fullPath);
    if (png.error) {
      errors.push(png.error);
    } else if (png.width !== 1024 || png.height !== 640) {
      errors.push(`M2 event illustration assets/${rel} must be 1024x640, got ${png.width}x${png.height}`);
    }
  }
}

function validateM2WorldMap(assetsDir, errors) {
  const mapRel = path.join('map', 'world_blur_dq.png');
  const fullPath = path.join(assetsDir, mapRel);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing M2 blurred world map: assets/${mapRel}`);
    return;
  }
  const size = fs.statSync(fullPath).size;
  if (size > MAX_MAP_BYTES) {
    errors.push(`M2 blurred world map assets/${mapRel} exceeds 600 KB (${size} bytes)`);
  }
  const png = inspectPngFile(fullPath);
  if (png.error) {
    errors.push(png.error);
  } else if (png.width !== 1600 || png.height !== 900) {
    errors.push(`M2 blurred world map assets/${mapRel} must be 1600x900, got ${png.width}x${png.height}`);
  }
}

function validateM2Officials(assetsDir, errors) {
  for (const role of VALID_ROLES) {
    for (const variant of OFFICIAL_VARIANTS) {
      const rel = path.join('officials', `${role}_${variant}.png`);
      const fullPath = path.join(assetsDir, rel);
      if (!fs.existsSync(fullPath)) {
        errors.push(`Missing M2 official portrait: assets/${rel}`);
        continue;
      }
      const size = fs.statSync(fullPath).size;
      if (size > MAX_OFFICIAL_BYTES) {
        errors.push(`M2 official portrait assets/${rel} exceeds 180 KB (${size} bytes)`);
      }
      const png = inspectPngFile(fullPath, { decodeCorners: true });
      if (png.error) {
        errors.push(png.error);
        continue;
      }
      if (png.width !== 512 || png.height !== 512) {
        errors.push(`M2 official portrait assets/${rel} must be 512x512, got ${png.width}x${png.height}`);
      }
      if (!png.hasAlpha) {
        errors.push(`M2 official portrait assets/${rel} must have an alpha channel`);
      } else if (png.corners && png.corners.some((a) => a !== 0)) {
        errors.push(`M2 official portrait assets/${rel} corners must be transparent (alpha=0), got [${png.corners.join(',')}]`);
      }
    }
  }
}

function validateM2Atlases(assetsDir, errors) {
  for (const atlas of ATLAS_NAMES) {
    const pngRel = path.join('atlases', `${atlas}.png`);
    const jsonRel = path.join('atlases', `${atlas}.json`);
    const pngPath = path.join(assetsDir, pngRel);
    const jsonPath = path.join(assetsDir, jsonRel);
    const expectedW = atlas === 'ui_dq_atlas' ? 2048 : 1024;
    const expectedH = 1024;

    let png = null;
    if (!fs.existsSync(pngPath)) {
      errors.push(`Missing M2 atlas image: assets/${pngRel}`);
    } else {
      png = inspectPngFile(pngPath, { decodePixels: true });
      if (png.error) {
        errors.push(png.error);
        png = null;
      } else {
        if (png.width !== expectedW || png.height !== expectedH) {
          errors.push(`M2 atlas image assets/${pngRel} must be ${expectedW}x${expectedH}, got ${png.width}x${png.height}`);
        }
        if (!png.hasAlpha) {
          errors.push(`M2 atlas image assets/${pngRel} must have an alpha channel`);
        }
      }
    }

    if (!fs.existsSync(jsonPath)) {
      errors.push(`Missing M2 atlas manifest: assets/${jsonRel}`);
      continue;
    }

    let data;
    try {
      data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    } catch (err) {
      errors.push(`Unparseable JSON in assets/${jsonRel}: ${err.message}`);
      continue;
    }

    const width = Number(data?.width ?? 0);
    const height = Number(data?.height ?? 0);
    const framesObj = data?.frames && typeof data.frames === 'object' ? data.frames : null;
    const frames = framesObj ? Object.entries(framesObj) : [];

    if (!Number.isFinite(width) || !Number.isFinite(height) || width !== expectedW || height !== expectedH || frames.length === 0) {
      errors.push(`Invalid M2 atlas manifest dimensions/frames in assets/${jsonRel} (expected ${expectedW}x${expectedH})`);
    }
    if (typeof data?.image !== 'string' || !data.image.trim()) {
      errors.push(`Missing image path in assets/${jsonRel}`);
    }

    for (const [fname, rect] of frames) {
      const x = typeof rect?.x === 'number' ? rect.x : NaN;
      const y = typeof rect?.y === 'number' ? rect.y : NaN;
      const w = typeof rect?.w === 'number' ? rect.w : NaN;
      const h = typeof rect?.h === 'number' ? rect.h : NaN;
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h)
        || x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > width || y + h > height) {
        errors.push(`Out-of-bounds frame "${fname}" in assets/${jsonRel}`);
        continue;
      }
      if (png?.alphaGrid && x + w <= png.width && y + h <= png.height) {
        const ix0 = Math.floor(x);
        const iy0 = Math.floor(y);
        const ix1 = Math.ceil(x + w);
        const iy1 = Math.ceil(y + h);
        let nonTransparent = 0;
        for (let py = iy0; py < iy1 && nonTransparent === 0; py += 1) {
          const rowBase = py * png.width;
          for (let px = ix0; px < ix1; px += 1) {
            if (png.alphaGrid[rowBase + px] > 0) {
              nonTransparent += 1;
              break;
            }
          }
        }
        if (nonTransparent === 0) {
          errors.push(`Empty transparent frame "${fname}" in assets/${pngRel} (0 non-transparent pixels)`);
        }
      }
    }

    const expectedKeys = atlas === 'ui_dq_atlas'
      ? UI_SLICE_KEYS
      : atlas === 'icons_moods'
        ? MOOD_KEYS
        : ATLAS_KEY_SETS[atlas];

    for (const reqKey of expectedKeys || []) {
      if (!framesObj || !Object.prototype.hasOwnProperty.call(framesObj, reqKey)) {
        errors.push(`Missing required sprite key "${reqKey}" in assets/${jsonRel}`);
      }
    }

    if (atlas === 'ui_dq_atlas') {
      const ns = data?.nineSlice;
      if (!ns || typeof ns !== 'object') {
        errors.push(`Missing nineSlice metadata in assets/${jsonRel}`);
      } else {
        for (const reqNs of ['panel_blue_9slice', 'scroll_parchment_9slice']) {
          if (!ns[reqNs]) {
            errors.push(`Missing nineSlice rect for "${reqNs}" in assets/${jsonRel}`);
          }
        }
        for (const [nsKey, inset] of Object.entries(ns)) {
          const frame = framesObj?.[nsKey];
          if (!frame) continue;
          const top = typeof inset?.top === 'number' ? inset.top : NaN;
          const right = typeof inset?.right === 'number' ? inset.right : NaN;
          const bottom = typeof inset?.bottom === 'number' ? inset.bottom : NaN;
          const left = typeof inset?.left === 'number' ? inset.left : NaN;
          if (![top, right, bottom, left].every(Number.isFinite)
            || top < 0 || right < 0 || bottom < 0 || left < 0
            || left + right >= frame.w || top + bottom >= frame.h) {
            errors.push(`Invalid nineSlice insets for "${nsKey}" in assets/${jsonRel}`);
          }
        }
      }
    }
  }
}

function validateM2ArtAssets(assetsDir, onlySet, errors) {
  if (onlySet.has('events')) validateM2EventBanners(assetsDir, errors);
  if (onlySet.has('map')) validateM2WorldMap(assetsDir, errors);
  if (onlySet.has('officials')) validateM2Officials(assetsDir, errors);
  if (onlySet.has('atlases')) validateM2Atlases(assetsDir, errors);
}

function resolveOnlyTargets(onlyOpt, errors) {
  if (onlyOpt == null) {
    return new Set(VALID_ONLY_TARGETS);
  }
  const rawList = Array.isArray(onlyOpt)
    ? onlyOpt
    : String(onlyOpt).split(',');
  const tokens = rawList.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
  if (tokens.length === 0) {
    errors.push('Empty --only filter (expected events, map, officials, atlases)');
    return new Set();
  }
  const selected = new Set();
  for (const tok of tokens) {
    if (!VALID_ONLY_TARGETS.has(tok)) {
      errors.push(`Unsupported --only target "${tok}" (expected events, map, officials, atlases)`);
    } else {
      selected.add(tok);
    }
  }
  return selected;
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

  const onlySet = resolveOnlyTargets(opts.only ?? null, errors);

  const flagCount = validateCountriesAndFlags(countries, flagsDir, errors);
  validateEventsCollection(events, errors);
  validateNoHardcodedChinese(logicFiles, logicSourceOverrides, errors);

  if (stage === 'm2') {
    validateM2ArtAssets(assetsDir, onlySet, errors);
  }

  return {
    ok: errors.length === 0,
    stage,
    only: [...onlySet],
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
  let only = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--stage') {
      if (i + 1 >= argv.length) return { error: 'Missing value for --stage' };
      stage = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--stage=')) {
      stage = arg.slice('--stage='.length);
    } else if (arg === '--only') {
      if (i + 1 >= argv.length) return { error: 'Missing value for --only' };
      only = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--only=')) {
      only = arg.slice('--only='.length);
    } else {
      return { error: `Unknown argument: ${arg}` };
    }
  }
  return { stage, only };
}

export function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.error) {
    console.error(`[validate_events] ${parsed.error}`);
    return 1;
  }
  const res = validateEvents({ stage: parsed.stage, only: parsed.only });
  if (res.ok) {
    const scopeTag = res.stage === 'm2' && res.only.length < 4 ? ` [${res.only.join(',')}]` : '';
    console.log(
      `[validate_events:${res.stage}${scopeTag}] PASS — ${res.stats.countryCount} UN nations, ${res.stats.flagCount} SVG flags, ${res.stats.eventCount} events, ${res.stats.illustrationKeyCount} illustration keys.`,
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
