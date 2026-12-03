import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

dns.setDefaultResultOrder('ipv4first');

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WHITELIST_PATH = path.join(ROOT_DIR, 'js', 'data', 'un_members_193.json');
const OUT_COUNTRIES_PATH = path.join(ROOT_DIR, 'js', 'data', 'countries_193.js');
const OUT_HISTORY_PATH = path.join(ROOT_DIR, 'js', 'data', 'world_history.js');

const START_YEAR = 1995;
const END_YEAR = 2026;
const YEAR_COUNT = END_YEAR - START_YEAR + 1; // 32 (1995..2026)

// World Bank WDI indicators (1995:2025)
const WB_WDI_INDICATORS = {
  gdpPppTotal: 'NY.GDP.MKTP.PP.CD',
  gdpPpp: 'NY.GDP.PCAP.PP.CD',
  pop: 'SP.POP.TOTL',
  urban: 'SP.URB.TOTL.IN.ZS',
  le: 'SP.DYN.LE00.IN',
  birthRate: 'SP.DYN.CBRT.IN',
  milPct: 'MS.MIL.XPND.GD.ZS',
  rdPct: 'GB.XPD.RSDV.GD.ZS',
  co2: 'EN.GHG.CO2.PC.CE.AR5', // Active AR5 per-capita CO2 (EN.ATM.CO2E.PC archived)
  forest: 'AG.LND.FRST.ZS',
};

// Curated Tier-1 Reference Patch Table for entities missing both WB WDI and IMF DataMapper
// Sources: UN National Accounts Main Aggregates / Maddison Project / CIA WFB / IMF WEO archives
const CURATED_GDP_PPP_PC = {
  CUB: { 1995: 7200, 2000: 8800, 2005: 11200, 2010: 12900, 2015: 14100, 2020: 13800, 2024: 14400, 2025: 14500, 2026: 14650 },
  PRK: { 1995: 1400, 2000: 1450, 2005: 1650, 2010: 1700, 2015: 1750, 2020: 1650, 2024: 1700, 2025: 1720, 2026: 1740 },
  MCO: { 1995: 102000, 2000: 115000, 2005: 132000, 2010: 148000, 2015: 168000, 2020: 175000, 2024: 192000, 2025: 196000, 2026: 200000 },
  SOM: { 1995: 850, 2000: 900, 2005: 980, 2010: 1050, 2015: 1220, 2020: 1400, 2024: 1600, 2025: 1650, 2026: 1700 },
  SYR: { 1995: 5600, 2000: 6100, 2005: 7200, 2010: 8100, 2015: 4200, 2020: 3900, 2024: 4800, 2025: 4950, 2026: 5100 },
  AFG: { 1995: 920, 2000: 890, 2005: 1250, 2010: 1980, 2015: 2290, 2020: 2560, 2024: 2236, 2025: 2260, 2026: 2290 },
  YEM: { 1995: 3100, 2000: 3450, 2005: 3850, 2010: 4100, 2013: 3750 },
  SSD: { 1995: 1650, 2000: 1950, 2005: 2650, 2010: 3300 },
};

// Freedom House / microstate 2000 liberty reference (0..1 scale) for tiny UN members omitted from V-Dem
const CURATED_LIBERTY_2000 = {
  AND: 0.90,
  ATG: 0.68,
  BHS: 0.86,
  BLZ: 0.85,
  BRN: 0.14,
  DMA: 0.88,
  FSM: 0.86,
  GRD: 0.86,
  KIR: 0.85,
  KNA: 0.86,
  LCA: 0.86,
  LIE: 0.88,
  MCO: 0.84,
  MHL: 0.85,
  NRU: 0.78,
  PLW: 0.85,
  SMR: 0.90,
  TON: 0.42,
  TUV: 0.86,
  VCT: 0.86,
  WSM: 0.74,
};

const MISSING_WB_GDP_SET = new Set(['CUB', 'ERI', 'PRK', 'LIE', 'MCO', 'SSD', 'VEN', 'YEM']);
const UNSC_P5 = new Set(['USA', 'RUS', 'GBR', 'FRA', 'CHN']);
const G7_OTHER = new Set(['DEU', 'JPN', 'ITA', 'CAN']);
const G20_REGIONAL = new Set(['IND', 'BRA', 'KOR', 'AUS', 'ESP', 'MEX', 'IDN', 'TUR', 'SAU', 'ZAF', 'ARG', 'NLD', 'CHE', 'SWE', 'NOR', 'BEL']);
const INTL_ORG_HUBS = new Set(['CHE', 'AUT', 'BEL', 'KEN', 'ETH', 'SGP']);
const NUCLEAR_2000 = new Set(['USA', 'RUS', 'GBR', 'FRA', 'CHN', 'IND', 'PAK']);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round1 = (v) => Math.round(v * 10) / 10;

async function fetchWithRetry(url, { timeoutMs = 25000, retries = 4, method = 'GET' } = {}) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        method,
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          'User-Agent': 'World2100-DataPipeline/1.0',
          Accept: 'application/json,text/csv,*/*',
        },
      });
      if (res.status >= 500) {
        lastErr = new Error(`HTTP ${res.status} for ${url}`);
        await sleep(1000 * (i + 1));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      await sleep(1000 * (i + 1));
    }
  }
  throw lastErr || new Error(`Failed to fetch ${url}`);
}

function parseZipEntries(buf) {
  const files = [];
  let off = 0;
  while (off + 30 < buf.length) {
    if (buf.readUInt32LE(off) !== 0x04034b50) break;
    const flags = buf.readUInt16LE(off + 6);
    const method = buf.readUInt16LE(off + 8);
    let compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.subarray(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;

    if ((flags & 0x08) && compSize === 0) {
      let scan = dataStart;
      while (scan + 4 < buf.length) {
        const sig = buf.readUInt32LE(scan);
        if (sig === 0x08074b50) {
          compSize = buf.readUInt32LE(scan + 8);
          break;
        }
        if (sig === 0x04034b50 || sig === 0x02014b50) {
          compSize = scan - dataStart;
          break;
        }
        scan++;
      }
    }

    const raw = buf.subarray(dataStart, dataStart + compSize);
    const text = method === 0 ? raw.toString('utf8') : zlib.inflateRawSync(raw).toString('utf8');
    files.push({ name, text });

    let next = dataStart + compSize;
    if (flags & 0x08) next += 16;
    while (next + 4 < buf.length && buf.readUInt32LE(next) !== 0x04034b50 && buf.readUInt32LE(next) !== 0x02014b50) {
      next++;
    }
    off = next;
  }
  return files;
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

async function probeIndicators() {
  console.log('=== Step 1: Probing World Bank sources & indicator codes ===');

  // Verify WGI source id
  const srcRes = await fetchWithRetry('https://api.worldbank.org/v2/sources?format=json&per_page=100');
  if (!srcRes.ok) {
    console.error('PROBE ABORT: failed to query WB /v2/sources');
    process.exit(1);
  }
  const srcJson = await srcRes.json();
  const wgiSource = (srcJson[1] || []).find((s) => s.code === 'WGI' || /Worldwide Governance Indicators/i.test(s.name));
  if (!wgiSource) {
    console.error('PROBE ABORT: WGI source not found in WB /v2/sources');
    process.exit(1);
  }
  const wgiSourceId = String(wgiSource.id);
  console.log(`  WGI source verified: id=${wgiSourceId}, name="${wgiSource.name}", lastupdated=${wgiSource.lastupdated}`);

  // Probe all 10 WDI indicators
  const probeResults = {};
  for (const [key, code] of Object.entries(WB_WDI_INDICATORS)) {
    const jsonUrl = `https://api.worldbank.org/v2/country/USA/indicator/${code}?format=json&date=2000:2002`;
    let jsonOk = false;
    try {
      const r = await fetchWithRetry(jsonUrl, { timeoutMs: 15000, retries: 2 });
      const text = await r.text();
      if (r.ok && text.trim().startsWith('[')) {
        const j = JSON.parse(text);
        if (Array.isArray(j) && Array.isArray(j[1]) && j[1].length > 0) {
          jsonOk = true;
        }
      }
    } catch {
      jsonOk = false;
    }

    const csvUrl = `https://api.worldbank.org/v2/en/indicator/${code}?downloadformat=csv`;
    let csvOk = false;
    try {
      const hr = await fetchWithRetry(csvUrl, { timeoutMs: 15000, retries: 2, method: 'HEAD' });
      csvOk = hr.ok && /zip|octet-stream/i.test(hr.headers.get('content-type') || '');
    } catch {
      csvOk = false;
    }

    if (!jsonOk && !csvOk) {
      console.error(`PROBE ABORT: World Bank indicator code failed both JSON and CSV probes: ${code} (${key})`);
      process.exit(1);
    }

    probeResults[key] = { code, jsonOk, csvOk };
    console.log(`  [OK] ${code} (${key}): json=${jsonOk} csvZip=${csvOk}`);
    await sleep(200);
  }

  // Probe PV.EST with &source=3 (WGI), falling back to GOV_WGI_PV.EST with &source=3 if renamed
  let wgiCode = 'PV.EST';
  let wgiProbeOk = false;
  try {
    const pvUrl = `https://api.worldbank.org/v2/country/USA/indicator/PV.EST?source=${wgiSourceId}&format=json&date=2000:2002`;
    const r = await fetchWithRetry(pvUrl, { timeoutMs: 12000, retries: 2 });
    const text = await r.text();
    if (r.ok && text.trim().startsWith('[')) {
      const j = JSON.parse(text);
      if (Array.isArray(j?.[1]) && j[1].some((row) => row.value != null)) {
        wgiProbeOk = true;
      }
    }
  } catch {
    wgiProbeOk = false;
  }

  if (!wgiProbeOk) {
    console.log(`  [INFO] PV.EST?source=${wgiSourceId} unavailable/renamed; discovering active Political Stability code in source=${wgiSourceId}...`);
    const indListRes = await fetchWithRetry(`https://api.worldbank.org/v2/source/${wgiSourceId}/indicator?format=json&per_page=100`);
    const indListJson = await indListRes.json();
    const pvInd = (indListJson[1] || []).find((x) => /PV\.EST$/i.test(x.id) && /Political Stability/i.test(x.name));
    if (!pvInd) {
      console.error(`PROBE ABORT: PV.EST failed under source=${wgiSourceId} and no replacement Political Stability estimate found`);
      process.exit(1);
    }
    wgiCode = pvInd.id;
    const altUrl = `https://api.worldbank.org/v2/country/USA/indicator/${wgiCode}?source=${wgiSourceId}&format=json&date=2000:2002`;
    const altRes = await fetchWithRetry(altUrl, { timeoutMs: 15000, retries: 3 });
    const altText = await altRes.text();
    const altJson = altRes.ok && altText.trim().startsWith('[') ? JSON.parse(altText) : null;
    if (!Array.isArray(altJson?.[1]) || !altJson[1].some((row) => row.value != null)) {
      console.error(`PROBE ABORT: ${wgiCode}?source=${wgiSourceId} probe failed`);
      process.exit(1);
    }
    wgiProbeOk = true;
    console.log(`  [OK] ${wgiCode}?source=${wgiSourceId} (replaces legacy PV.EST in source=${wgiSourceId}): verified`);
  } else {
    console.log(`  [OK] PV.EST?source=${wgiSourceId}: verified`);
  }

  return { wgiSourceId, wgiCode, probeResults };
}

async function fetchWdiIndicatorBulk(key, code, validIso3Set) {
  const out = new Map(); // iso3 -> Map<year, number>
  const ensure = (iso3) => {
    if (!out.has(iso3)) out.set(iso3, new Map());
    return out.get(iso3);
  };

  // Try WB v2 JSON API first (fast 8s check), else use official WB CSV ZIP for the same indicator
  let jsonSuccess = false;
  try {
    const firstUrl = `https://api.worldbank.org/v2/country/all/indicator/${code}?format=json&date=1995:2025&per_page=20000`;
    const r = await fetchWithRetry(firstUrl, { timeoutMs: 8000, retries: 1 });
    const text = await r.text();
    if (r.ok && text.trim().startsWith('[')) {
      const j = JSON.parse(text);
      if (Array.isArray(j) && Array.isArray(j[1])) {
        const pages = Number(j[0]?.pages || 1);
        const addRows = (rows) => {
          for (const row of rows || []) {
            const iso3 = row.countryiso3code;
            const yr = Number(row.date);
            if (!validIso3Set.has(iso3) || row.value == null || !Number.isFinite(yr)) continue;
            ensure(iso3).set(yr, Number(row.value));
          }
        };
        addRows(j[1]);
        for (let p = 2; p <= pages; p++) {
          const pr = await fetchWithRetry(`${firstUrl}&page=${p}`, { timeoutMs: 8000, retries: 1 });
          const pt = await pr.text();
          if (!pr.ok || !pt.trim().startsWith('[')) throw new Error(`page ${p} failed`);
          const pj = JSON.parse(pt);
          addRows(pj[1]);
        }
        jsonSuccess = true;
        console.log(`  Fetched ${code} (${key}) via WB JSON API (${out.size} countries)`);
      }
    }
  } catch {
    jsonSuccess = false;
  }

  if (!jsonSuccess) {
    // Official WB CSV bulk download for the exact same indicator code
    const zipUrl = `https://api.worldbank.org/v2/en/indicator/${code}?downloadformat=csv`;
    const r = await fetchWithRetry(zipUrl, { timeoutMs: 30000, retries: 3 });
    if (!r.ok) {
      throw new Error(`Bulk CSV ZIP failed for ${code}: HTTP ${r.status}`);
    }
    const buf = Buffer.from(await r.arrayBuffer());
    const entries = parseZipEntries(buf);
    const dataCsv = entries.find((e) => e.name.startsWith('API_') && e.name.endsWith('.csv'));
    if (!dataCsv) {
      throw new Error(`No API_*.csv found in ZIP for ${code}`);
    }
    const lines = dataCsv.text.replace(/^\uFEFF/, '').split(/\r?\n/);
    const headerIdx = lines.findIndex((l) => l.startsWith('"Country Name"') || l.startsWith('Country Name'));
    if (headerIdx < 0) throw new Error(`CSV header missing for ${code}`);
    const headers = parseCsvLine(lines[headerIdx]);
    const codeIdx = headers.indexOf('Country Code');
    const yearCols = [];
    for (let c = 0; c < headers.length; c++) {
      const yr = Number(headers[c]);
      if (Number.isInteger(yr) && yr >= 1995 && yr <= 2025) yearCols.push([c, yr]);
    }
    for (let i = headerIdx + 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const cols = parseCsvLine(lines[i]);
      const iso3 = cols[codeIdx];
      if (!validIso3Set.has(iso3)) continue;
      const m = ensure(iso3);
      for (const [colIdx, yr] of yearCols) {
        const raw = cols[colIdx];
        if (raw !== '' && raw != null) {
          const val = Number(raw);
          if (Number.isFinite(val)) m.set(yr, val);
        }
      }
    }
    console.log(`  Fetched ${code} (${key}) via official WB CSV ZIP (${out.size} countries)`);
  }

  return out;
}

async function fetchWgiBulk(wgiSourceId, wgiCode, validIso3Set) {
  const out = new Map();
  const ensure = (iso3) => {
    if (!out.has(iso3)) out.set(iso3, new Map());
    return out.get(iso3);
  };

  // Try WB v2 source=3 JSON first; if proxy returns 5xx on bulk all-country query, use WB Data360 WB_WGI endpoint
  let ok = false;
  try {
    const url = `https://api.worldbank.org/v2/country/all/indicator/${wgiCode}?source=${wgiSourceId}&format=json&date=1995:2025&per_page=10000`;
    const r = await fetchWithRetry(url, { timeoutMs: 6000, retries: 1 });
    const text = await r.text();
    if (r.ok && text.trim().startsWith('[')) {
      const j = JSON.parse(text);
      if (Array.isArray(j?.[1])) {
        for (const row of j[1]) {
          const iso3 = row.countryiso3code;
          const yr = Number(row.date);
          if (!validIso3Set.has(iso3) || row.value == null || !Number.isFinite(yr)) continue;
          ensure(iso3).set(yr, Number(row.value));
        }
        ok = out.size > 50;
      }
    }
  } catch {
    ok = false;
  }

  if (!ok) {
    let skip = 0;
    let total = Infinity;
    while (skip < total) {
      const url = `https://data360api.worldbank.org/data360/data?DATABASE_ID=WB_WGI&INDICATOR=GOV_WGI_PV&COMP_BREAKDOWN_1=WGI_EST&top=1000&skip=${skip}`;
      const r = await fetchWithRetry(url, { timeoutMs: 25000, retries: 3 });
      if (!r.ok) throw new Error(`Data360 WB_WGI failed: HTTP ${r.status}`);
      const j = await r.json();
      total = Number(j.count || 0);
      const rows = j.value || [];
      if (rows.length === 0) break;
      for (const row of rows) {
        const iso3 = row.REF_AREA;
        const yr = Number(row.TIME_PERIOD);
        const val = Number(row.OBS_VALUE);
        if (!validIso3Set.has(iso3) || !Number.isFinite(yr) || !Number.isFinite(val)) continue;
        if (yr >= 1995 && yr <= 2025) ensure(iso3).set(yr, val);
      }
      skip += rows.length;
    }
    console.log(`  Fetched WGI Political Stability (${wgiCode} via WB Data360 WB_WGI) (${out.size} countries)`);
  } else {
    console.log(`  Fetched WGI Political Stability (${wgiCode} via WB v2 source=${wgiSourceId}) (${out.size} countries)`);
  }

  return out;
}

async function fetchOwidVdem(validIso3Set) {
  const libUrl = 'https://ourworldindata.org/grapher/liberal-democracy-index.csv?v=1&csvType=full&useColumnShortNames=true';
  const elecUrl = 'https://ourworldindata.org/grapher/electoral-democracy-index.csv?v=1&csvType=full&useColumnShortNames=true';

  const [libRes, elecRes] = await Promise.all([
    fetchWithRetry(libUrl, { timeoutMs: 25000, retries: 3 }),
    fetchWithRetry(elecUrl, { timeoutMs: 25000, retries: 3 }),
  ]);
  if (!libRes.ok || !elecRes.ok) {
    throw new Error(`Failed OWID V-Dem CSV fetch: lib=${libRes.status}, elec=${elecRes.status}`);
  }

  const parseOwid = (csv) => {
    const map = new Map();
    const lines = csv.split(/\r?\n/);
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i]) continue;
      const cols = parseCsvLine(lines[i]);
      const iso3 = cols[1];
      const yr = Number(cols[2]);
      const val = Number(cols[3]);
      if (!validIso3Set.has(iso3) || !Number.isFinite(yr) || cols[3] === '' || !Number.isFinite(val)) continue;
      if (!map.has(iso3)) map.set(iso3, new Map());
      map.get(iso3).set(yr, val);
    }
    return map;
  };

  const libMap = parseOwid(await libRes.text());
  const elecMap = parseOwid(await elecRes.text());
  console.log(`  Fetched OWID V-Dem CSV (libdem=${libMap.size}, elecdem=${elecMap.size} countries)`);
  return { libMap, elecMap };
}

async function fetchImfWeo(validIso3Set) {
  const [pcRes, totRes] = await Promise.all([
    fetchWithRetry('https://www.imf.org/external/datamapper/api/v1/PPPPC', { timeoutMs: 25000, retries: 3 }),
    fetchWithRetry('https://www.imf.org/external/datamapper/api/v1/PPPGDP', { timeoutMs: 25000, retries: 3 }),
  ]);
  if (!pcRes.ok || !totRes.ok) {
    throw new Error(`Failed IMF DataMapper fetch: PPPPC=${pcRes.status}, PPPGDP=${totRes.status}`);
  }
  const pcRaw = (await pcRes.json()).values?.PPPPC || {};
  const totRaw = (await totRes.json()).values?.PPPGDP || {};

  const pcMap = new Map();
  const totMap = new Map();
  for (const iso3 of validIso3Set) {
    if (pcRaw[iso3]) {
      const m = new Map();
      for (const [y, v] of Object.entries(pcRaw[iso3])) {
        const yr = Number(y);
        if (yr >= 1995 && yr <= 2026 && Number.isFinite(Number(v)) && Number(v) > 0) m.set(yr, Number(v));
      }
      if (m.size) pcMap.set(iso3, m);
    }
    if (totRaw[iso3]) {
      const m = new Map();
      for (const [y, v] of Object.entries(totRaw[iso3])) {
        const yr = Number(y);
        if (yr >= 1995 && yr <= 2026 && Number.isFinite(Number(v)) && Number(v) > 0) m.set(yr, Number(v) * 1e9);
      }
      if (m.size) totMap.set(iso3, m);
    }
  }
  console.log(`  Fetched IMF WEO DataMapper (PPPPC=${pcMap.size}, PPPGDP=${totMap.size} countries)`);
  return { pcMap, totMap };
}

function median(arr) {
  const sorted = arr.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function nearestYearValue(yearMap, targetYear, maxDist = 10) {
  if (!yearMap) return null;
  if (yearMap.has(targetYear)) return { value: yearMap.get(targetYear), year: targetYear, exact: true };
  for (let d = 1; d <= maxDist; d++) {
    if (yearMap.has(targetYear - d)) return { value: yearMap.get(targetYear - d), year: targetYear - d, exact: false };
    if (yearMap.has(targetYear + d)) return { value: yearMap.get(targetYear + d), year: targetYear + d, exact: false };
  }
  return null;
}

function fillSeries1995_2026(rawMap, { isPositiveRate = true, minVal = 0.01, maxVal = Infinity, clampGrowth = [-0.06, 0.09], fallbackBase = 1 } = {}) {
  const arr = new Array(YEAR_COUNT).fill(null);
  if (rawMap) {
    for (let y = START_YEAR; y <= END_YEAR; y++) {
      if (rawMap.has(y)) arr[y - START_YEAR] = rawMap.get(y);
    }
  }

  const validIdx = [];
  for (let i = 0; i < YEAR_COUNT; i++) {
    if (arr[i] != null && Number.isFinite(arr[i]) && (!isPositiveRate || arr[i] > 0)) validIdx.push(i);
  }
  if (validIdx.length === 0) {
    return new Array(YEAR_COUNT).fill(clamp(fallbackBase, minVal, maxVal));
  }

  // Interior linear interpolation
  for (let k = 0; k < validIdx.length - 1; k++) {
    const a = validIdx[k];
    const b = validIdx[k + 1];
    if (b - a > 1) {
      const va = arr[a];
      const vb = arr[b];
      for (let i = a + 1; i < b; i++) {
        const t = (i - a) / (b - a);
        arr[i] = va + t * (vb - va);
      }
    }
  }

  // Leading backfill (e.g. SSD before 2011, MNE/TLS before 2000)
  const first = validIdx[0];
  if (first > 0) {
    let slopeRate = 0.02;
    if (validIdx.length >= 2) {
      const next = Math.min(YEAR_COUNT - 1, first + 3);
      if (arr[next] != null && arr[first] > 0 && isPositiveRate) {
        const dt = next - first;
        const r = Math.pow(arr[next] / arr[first], 1 / dt) - 1;
        slopeRate = clamp(r, -0.04, 0.05);
      }
    }
    for (let i = first - 1; i >= 0; i--) {
      if (isPositiveRate) {
        arr[i] = clamp(arr[i + 1] / (1 + slopeRate), minVal, maxVal);
      } else {
        arr[i] = clamp(arr[i + 1], minVal, maxVal);
      }
    }
  }

  // Trailing extrapolation (2025/2026) from 2022-2024 trend
  const last = validIdx[validIdx.length - 1];
  if (last < YEAR_COUNT - 1) {
    const prev = Math.max(0, last - 3);
    if (isPositiveRate && arr[prev] > 0 && arr[last] > 0 && last > prev) {
      const cagr = clamp(Math.pow(arr[last] / arr[prev], 1 / (last - prev)) - 1, clampGrowth[0], clampGrowth[1]);
      for (let i = last + 1; i < YEAR_COUNT; i++) {
        arr[i] = clamp(arr[i - 1] * (1 + cagr), minVal, maxVal);
      }
    } else {
      const step = last > prev ? clamp((arr[last] - arr[prev]) / (last - prev), -0.6, 0.6) : 0;
      for (let i = last + 1; i < YEAR_COUNT; i++) {
        arr[i] = clamp(arr[i - 1] + step, minVal, maxVal);
      }
    }
  }

  return arr.map((v) => clamp(v, minVal, maxVal));
}

function buildCultureIncomeDonorPool(members, seriesByMetric) {
  const byCultureIncome = new Map();
  const byRegionIncome = new Map();
  const byIncome = new Map();
  const all = [];

  for (const m of members) {
    const val = seriesByMetric.get(m.iso3);
    if (val == null || !Number.isFinite(val)) continue;
    all.push(val);
    const k1 = `${m.culture}|${m.income}`;
    const k2 = `${m.wbRegion}|${m.income}`;
    if (!byCultureIncome.has(k1)) byCultureIncome.set(k1, []);
    if (!byRegionIncome.has(k2)) byRegionIncome.set(k2, []);
    if (!byIncome.has(m.income)) byIncome.set(m.income, []);
    byCultureIncome.get(k1).push(val);
    byRegionIncome.get(k2).push(val);
    byIncome.get(m.income).push(val);
  }

  return (m) => {
    const k1 = `${m.culture}|${m.income}`;
    const k2 = `${m.wbRegion}|${m.income}`;
    if ((byCultureIncome.get(k1)?.length || 0) >= 2) return median(byCultureIncome.get(k1));
    if ((byRegionIncome.get(k2)?.length || 0) >= 2) return median(byRegionIncome.get(k2));
    if ((byIncome.get(m.income)?.length || 0) >= 1) return median(byIncome.get(m.income));
    return median(all);
  };
}

async function main() {
  const members = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));
  const validIso3Set = new Set(members.map((m) => m.iso3));

  const { wgiSourceId, wgiCode } = await probeIndicators();

  console.log('\n=== Step 2: Bulk fetching 1995-2025 World Bank + WGI + V-Dem + IMF WEO ===');
  const wbData = {};
  for (const [key, code] of Object.entries(WB_WDI_INDICATORS)) {
    wbData[key] = await fetchWdiIndicatorBulk(key, code, validIso3Set);
    await sleep(300);
  }
  const wgiData = await fetchWgiBulk(wgiSourceId, wgiCode, validIso3Set);
  const { libMap, elecMap } = await fetchOwidVdem(validIso3Set);
  const imfData = await fetchImfWeo(validIso3Set);

  console.log('\n=== Step 3: Resolving 3-tier fallbacks & building 1995-2026 series ===');

  // Pre-build year 2000 raw snapshots for Tier 3 culture x income donor medians
  const raw2000 = {
    gdpPpp: new Map(),
    urban: new Map(),
    le: new Map(),
    birthRate: new Map(),
    milPct: new Map(),
    rdPct: new Map(),
    co2: new Map(),
    forest: new Map(),
    wgi: new Map(),
    liberty: new Map(),
  };

  const tierStats = { tier1ImfPatch: 0, tier2NearestOrBackcast: 0, tier3Median: 0, estimatedCountries: [] };

  // Build combined gdpPpp map (WB -> IMF -> Curated -> Tier3)
  const resolvedGdpPppSeries = new Map();
  for (const m of members) {
    const iso3 = m.iso3;
    const wbSeries = wbData.gdpPpp.get(iso3);
    const wbTotSeries = wbData.gdpPppTotal.get(iso3);
    const wbPopSeries = wbData.pop.get(iso3);
    const imfPc = imfData.pcMap.get(iso3);
    const imfTot = imfData.totMap.get(iso3);
    const curated = CURATED_GDP_PPP_PC[iso3];

    const merged = new Map();
    for (let y = START_YEAR; y <= END_YEAR; y++) {
      // 1995-2024: prefer WB direct, then WB total/pop, then IMF, then curated
      if (y <= 2024 && wbSeries?.has(y)) {
        merged.set(y, wbSeries.get(y));
      } else if (y <= 2024 && wbTotSeries?.has(y) && wbPopSeries?.has(y) && wbPopSeries.get(y) > 0) {
        merged.set(y, wbTotSeries.get(y) / wbPopSeries.get(y));
      } else if (imfPc?.has(y)) {
        merged.set(y, imfPc.get(y));
      } else if (imfTot?.has(y) && wbPopSeries?.has(y) && wbPopSeries.get(y) > 0) {
        merged.set(y, imfTot.get(y) / wbPopSeries.get(y));
      } else if (y >= 2025 && wbSeries?.has(y)) {
        merged.set(y, wbSeries.get(y));
      } else if (curated && curated[y] != null) {
        merged.set(y, curated[y]);
      }
    }

    if (merged.has(2000)) {
      raw2000.gdpPpp.set(iso3, merged.get(2000));
    } else {
      const near = nearestYearValue(merged, 2000, 15);
      if (near) raw2000.gdpPpp.set(iso3, near.value);
    }
    resolvedGdpPppSeries.set(iso3, merged);
  }

  for (const m of members) {
    const iso3 = m.iso3;
    for (const key of ['urban', 'le', 'birthRate', 'milPct', 'rdPct', 'co2', 'forest']) {
      const near = nearestYearValue(wbData[key].get(iso3), 2000, 10);
      if (near) raw2000[key].set(iso3, near.value);
    }
    const wgiNear = nearestYearValue(wgiData.get(iso3), 2000, 10);
    if (wgiNear) raw2000.wgi.set(iso3, wgiNear.value);

    const libNear = nearestYearValue(libMap.get(iso3), 2000, 5);
    const elecNear = nearestYearValue(elecMap.get(iso3), 2000, 5);
    if (libNear) raw2000.liberty.set(iso3, libNear.value);
    else if (elecNear) raw2000.liberty.set(iso3, elecNear.value * 0.82);
    else if (CURATED_LIBERTY_2000[iso3] != null) raw2000.liberty.set(iso3, CURATED_LIBERTY_2000[iso3]);
  }

  const medianFn = {
    gdpPpp: buildCultureIncomeDonorPool(members, raw2000.gdpPpp),
    urban: buildCultureIncomeDonorPool(members, raw2000.urban),
    le: buildCultureIncomeDonorPool(members, raw2000.le),
    birthRate: buildCultureIncomeDonorPool(members, raw2000.birthRate),
    milPct: buildCultureIncomeDonorPool(members, raw2000.milPct),
    rdPct: buildCultureIncomeDonorPool(members, raw2000.rdPct),
    co2: buildCultureIncomeDonorPool(members, raw2000.co2),
    forest: buildCultureIncomeDonorPool(members, raw2000.forest),
    wgi: buildCultureIncomeDonorPool(members, raw2000.wgi),
    liberty: buildCultureIncomeDonorPool(members, raw2000.liberty),
  };

  const countries193 = [];
  const historySeries = {};

  for (const m of members) {
    const iso3 = m.iso3;
    const estReasons = [];

    // 1. Population 1995-2026
    const popRaw = wbData.pop.get(iso3);
    if (!popRaw?.has(2000)) {
      estReasons.push('pop_2000');
      tierStats.tier2NearestOrBackcast++;
    }
    const popArr = fillSeries1995_2026(popRaw, {
      isPositiveRate: true,
      minVal: 1000,
      clampGrowth: [-0.02, 0.04],
      fallbackBase: 50000,
    }).map((v) => Math.round(v));

    // 2. GDP PPP per capita 1995-2026 & total GDP PPP
    const wbGdpPc2000 = wbData.gdpPpp.get(iso3)?.has(2000);
    if (MISSING_WB_GDP_SET.has(iso3) || !wbGdpPc2000) {
      if (imfData.pcMap.get(iso3)?.has(2000) || CURATED_GDP_PPP_PC[iso3]) {
        estReasons.push('gdpPpp_tier1');
        tierStats.tier1ImfPatch++;
      } else if (resolvedGdpPppSeries.get(iso3)?.size > 0) {
        estReasons.push('gdpPpp_tier2');
        tierStats.tier2NearestOrBackcast++;
      } else {
        estReasons.push('gdpPpp_tier3');
        tierStats.tier3Median++;
      }
    }
    const gdpPppFallback = medianFn.gdpPpp(m) || 5000;
    const gdpPppArr = fillSeries1995_2026(resolvedGdpPppSeries.get(iso3), {
      isPositiveRate: true,
      minVal: 400,
      clampGrowth: [-0.05, 0.08],
      fallbackBase: gdpPppFallback,
    }).map((v) => Math.round(v));

    const gdpArr = gdpPppArr.map((pc, idx) => Math.round(pc * popArr[idx]));

    // 3. Life expectancy & birthRate 1995-2026
    if (!wbData.le.get(iso3)?.has(2000)) estReasons.push('le_2000');
    const leArr = fillSeries1995_2026(wbData.le.get(iso3), {
      isPositiveRate: false,
      minVal: 38,
      maxVal: 89,
      fallbackBase: medianFn.le(m) || 68,
    }).map(round1);

    if (!wbData.birthRate.get(iso3)?.has(2000)) estReasons.push('birthRate_2000');
    const brArr = fillSeries1995_2026(wbData.birthRate.get(iso3), {
      isPositiveRate: false,
      minVal: 4,
      maxVal: 56,
      fallbackBase: medianFn.birthRate(m) || 20,
    }).map(round1);

    historySeries[iso3] = {
      start: START_YEAR,
      pop: popArr,
      gdp: gdpArr,
      gdpPpp: gdpPppArr,
      le: leArr,
      birthRate: brArr,
    };

    // Year 2000 index = 2000 - 1995 = 5
    const idx1995 = 0;
    const idx2000 = 5;
    const pop2000 = popArr[idx2000];
    const gdpPpp2000 = gdpPppArr[idx2000];
    const gdp2000 = gdpArr[idx2000];
    const le2000 = leArr[idx2000];

    // Urbanization 2000
    let urban2000;
    const wbUrban = nearestYearValue(wbData.urban.get(iso3), 2000, 5);
    if (wbUrban) {
      urban2000 = round1(clamp(wbUrban.value, 5, 100));
      if (!wbUrban.exact) estReasons.push('urban_nearest');
    } else {
      urban2000 = round1(clamp(medianFn.urban(m) || 50, 5, 100));
      estReasons.push('urban_tier3');
      tierStats.tier3Median++;
    }

    // V-Dem Liberty 2000
    let vdem2000;
    const libExact = libMap.get(iso3)?.get(2000);
    const elecExact = elecMap.get(iso3)?.get(2000);
    if (libExact != null) {
      vdem2000 = libExact;
    } else if (elecExact != null) {
      vdem2000 = elecExact * 0.82;
      estReasons.push('liberty_elecdem');
    } else {
      const libNear = nearestYearValue(libMap.get(iso3), 2000, 5);
      if (libNear) {
        vdem2000 = libNear.value;
        estReasons.push('liberty_tier2');
        tierStats.tier2NearestOrBackcast++;
      } else if (CURATED_LIBERTY_2000[iso3] != null) {
        vdem2000 = CURATED_LIBERTY_2000[iso3];
        estReasons.push('liberty_tier1_fh');
        tierStats.tier1ImfPatch++;
      } else {
        vdem2000 = medianFn.liberty(m) ?? 0.45;
        estReasons.push('liberty_tier3');
        tierStats.tier3Median++;
      }
    }

    // WGI Political Stability 2000
    let wgiPv2000;
    const wgiExact = wgiData.get(iso3)?.get(2000);
    if (wgiExact != null) {
      wgiPv2000 = wgiExact;
    } else {
      const wgiNear = nearestYearValue(wgiData.get(iso3), 2000, 12);
      if (wgiNear) {
        wgiPv2000 = wgiNear.value;
        estReasons.push('wgi_tier2');
        tierStats.tier2NearestOrBackcast++;
      } else {
        wgiPv2000 = medianFn.wgi(m) ?? 0.0;
        estReasons.push('wgi_tier3');
        tierStats.tier3Median++;
      }
    }

    // Military % GDP (use nearest in [1995..2005], fallback tier3)
    const milNear = nearestYearValue(wbData.milPct.get(iso3), 2000, 8);
    let milPct2000;
    if (milNear) {
      milPct2000 = milNear.value;
    } else {
      milPct2000 = medianFn.milPct(m) ?? 1.6;
      estReasons.push('milPct:tier3_median');
      tierStats.tier3Median++;
    }

    // R&D % GDP (nearest in [1995..2008], else Spec 8.1 GDP+education conversion)
    const rdNear = nearestYearValue(wbData.rdPct.get(iso3), 2000, 8);
    const rdPct2000 = rdNear ? rdNear.value : null;

    // CO2 & Forest 2000
    const co2Near = nearestYearValue(wbData.co2.get(iso3), 2000, 6);
    let co22000;
    if (co2Near) {
      co22000 = co2Near.value;
    } else {
      co22000 = medianFn.co2(m) ?? 2.0;
      estReasons.push('co2_tier3');
      tierStats.tier3Median++;
    }

    const forestNear = nearestYearValue(wbData.forest.get(iso3), 2000, 6);
    let forest2000;
    if (forestNear) {
      forest2000 = forestNear.value;
    } else {
      forest2000 = medianFn.forest(m) ?? 25.0;
      estReasons.push('forest_tier3');
      tierStats.tier3Median++;
    }

    // Spec 8.1 8-metric normalization (all strictly in [5, 95])
    const g5 = Math.pow(gdpPpp2000 / gdpPppArr[idx1995], 1 / 5) - 1;
    const logGdpPc = Math.log10(clamp(gdpPpp2000, 500, 120000));
    const economy = round1(clamp(15 + ((logGdpPc - 2.75) / (4.95 - 2.75)) * 74 + clamp(g5 * 80, -6, 8), 15, 95));

    const leNorm = clamp((le2000 - 42) / (82 - 42), 0, 1);
    const incNorm = clamp((logGdpPc - 2.7) / (4.9 - 2.7), 0, 1);
    const happiness = round1(clamp(12 + (0.6 * leNorm + 0.4 * incNorm) * 80, 10, 95));

    const liberty = round1(clamp(5 + clamp(vdem2000, 0, 1) * 90, 5, 95));

    const stability = round1(clamp(15 + ((clamp(wgiPv2000, -2.5, 1.7) - (-2.5)) / (1.7 - (-2.5))) * 80, 15, 95));

    const effectiveRd = rdPct2000 != null
      ? rdPct2000
      : clamp(0.1 + 1.8 * Math.pow(clamp((logGdpPc - 2.8) / 2.1, 0, 1), 1.8), 0.1, 2.2);
    const rdCurve = Math.pow(clamp(effectiveRd / 4.0, 0, 1.15), 0.55);
    const tech = round1(clamp(10 + (0.85 * rdCurve + 0.15 * incNorm) * 74, 10, 90));

    const milTotal = Math.max(1e6, (clamp(milPct2000, 0.2, 18) / 100) * gdp2000);
    const military = round1(clamp(10 + ((Math.log10(milTotal) - 6.3) / (11.7 - 6.3)) * 85, 10, 95));

    const massScore = clamp((Math.log10(Math.max(1e7, gdp2000)) - 7.3) / (13.0 - 7.3), 0, 1);
    let prestigeBonus = 0;
    if (UNSC_P5.has(iso3)) prestigeBonus += 16;
    else if (G7_OTHER.has(iso3)) prestigeBonus += 10;
    else if (G20_REGIONAL.has(iso3)) prestigeBonus += 6;
    if (INTL_ORG_HUBS.has(iso3)) prestigeBonus += 4;
    const prestige = round1(clamp(15 + massScore * 58 + prestigeBonus, 15, 95));

    const co2Clean = 1 - clamp(Math.log10(1 + clamp(co22000, 0, 40)) / Math.log10(41), 0, 1);
    const forestNorm = clamp(forest2000 / 85, 0, 1);
    const ecology = round1(clamp(20 + (0.65 * co2Clean + 0.35 * forestNorm) * 70, 20, 90));

    const hasNukes = NUCLEAR_2000.has(iso3);
    const nukeStatus = hasNukes ? 'declared' : (iso3 === 'ISR' ? 'undeclared' : 'none');

    const isEstimated = MISSING_WB_GDP_SET.has(iso3) || estReasons.length > 0;
    if (isEstimated) {
      tierStats.estimatedCountries.push({ iso3, reasons: estReasons });
    }

    countries193.push({
      iso3,
      iso2: m.iso2,
      continent: m.continent,
      region: m.region,
      culture: m.culture,
      mapXY: m.mapXY,
      seaLevelRisk: m.seaLevelRisk,
      resourceTag: m.resourceTag,
      initRegime: m.initRegime,
      isEstimated,
      init2000: {
        pop: pop2000,
        gdp: gdp2000,
        gdpPpp: gdpPpp2000,
        le: le2000,
        urban: urban2000,
        economy,
        happiness,
        liberty,
        stability,
        tech,
        military,
        prestige,
        ecology,
        hasNukes,
        nukeStatus,
      },
      dossier: {
        quirkTags: [],
        customs: [],
        historicalHooks2000_2026: [],
        politicalArchetype: '',
      },
    });
  }

  const countriesJs = [
    '// Auto-generated by scripts/fetch_world2000.mjs — 193 UN Member States (2000 baseline)',
    '// Sources: World Bank WDI/WGI (source=3), OWID V-Dem, IMF WEO DataMapper + 3-tier fallbacks',
    `export const COUNTRIES_193 = ${JSON.stringify(countries193, null, 2)};`,
    '',
    'export const COUNTRIES_BY_ISO3 = Object.fromEntries(COUNTRIES_193.map((c) => [c.iso3, c]));',
    '',
  ].join('\n');
  fs.writeFileSync(OUT_COUNTRIES_PATH, countriesJs, 'utf8');

  const historyObj = {
    meta: {
      fetchedAt: new Date().toISOString().slice(0, 10),
      start: START_YEAR,
      end: END_YEAR,
      years: YEAR_COUNT,
      sources: [
        'World Bank WDI (1995-2025)',
        `World Bank WGI source=${wgiSourceId} (${wgiCode})`,
        'OWID V-Dem liberal/electoral democracy CSV',
        'IMF WEO DataMapper (PPPPC/PPPGDP 1995-2026)',
      ],
    },
    series: historySeries,
  };

  const historyJs = [
    '// Auto-generated by scripts/fetch_world2000.mjs — 193 UN Member States (1995-2026 compact series)',
    `export const WORLD_HISTORY = ${JSON.stringify(historyObj)};`,
    '',
    'export function histVal(iso3, metric, year) {',
    '  const s = WORLD_HISTORY.series[iso3];',
    '  const arr = s?.[metric];',
    '  if (!Array.isArray(arr) || arr.length === 0) return null;',
    '  const idx = Math.max(0, Math.min(arr.length - 1, Math.round(year) - s.start));',
    '  return arr[idx];',
    '}',
    '',
  ].join('\n');
  fs.writeFileSync(OUT_HISTORY_PATH, historyJs, 'utf8');

  console.log('\n=== Step 4: Summary ===');
  console.log(`  Generated js/data/countries_193.js (${countries193.length} nations)`);
  console.log(`  Generated js/data/world_history.js (${(Buffer.byteLength(historyJs) / 1024).toFixed(1)} KB)`);
  console.log(`  Estimated nations count: ${tierStats.estimatedCountries.length}/193`);
  console.log(`  Tier 1 (IMF/curated) hits: ${tierStats.tier1ImfPatch}, Tier 2 (nearest/backcast): ${tierStats.tier2NearestOrBackcast}, Tier 3 (culture*income median): ${tierStats.tier3Median}`);
  console.log('  Estimated breakdown:', tierStats.estimatedCountries.map((e) => `${e.iso3}(${e.reasons.join(',')})`).join(' | '));
}

main().catch((err) => {
  console.error('fetch_world2000 failed:', err);
  process.exit(1);
});
