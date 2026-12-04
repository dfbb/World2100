import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { EVENT_ILLUSTRATION_KEYS } from '../js/data/events/index.js';
import { EVENT_CATEGORIES, OFFICIAL_ROLES, OFFICIAL_VARIANTS } from './pack_atlas.mjs';
import { formatAHashHex, hammingDistance64 } from './validate_events.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_ASSETS_DIR = path.join(ROOT_DIR, 'assets');

const OFFICIAL_W = 480;
const OFFICIAL_H = 640;
const OFFICIAL_MAX_BYTES = 180 * 1024;
const OFFICIAL_CORNER_MAX = 85;
const OFFICIAL_CORNER_WARN = 75;
const OFFICIAL_CORNER_SPREAD = 28;
const OFFICIAL_MIN_STDDEV = 12;

const EVENT_W = 1024;
const EVENT_H = 576;
const EVENT_MAX_BYTES = 400 * 1024;
const EVENT_MIN_STDDEV = 14;
const EVENT_MIN_LUMA = 22;
const EVENT_AHASH_MIN_HAMMING = 3;

const WHITE_BORDER_THRESHOLD = 240;
const VALID_ONLY = new Set(['officials', 'events', 'all']);
const VALID_BATCH_SET = new Set(EVENT_CATEGORIES);
const EDGE_LABELS = ['top', 'bottom', 'left', 'right'];

export { hammingDistance64, formatAHashHex };

/**
 * Compute 4-corner 8x8 RGB means, luminance mean/stddev, 2px edge-strip means,
 * and box-averaged 8x8 grayscale aHash from an interleaved RGB buffer.
 * @param {Buffer|Uint8Array} rgb
 * @param {number} width
 * @param {number} height
 */
export function computeRgbMetrics(pixels, width, height, channels = 3) {
  const cornerPatch = Math.min(8, width, height);
  const edgeStrip = Math.min(2, width, height);
  const cornerSums = new Float64Array(12);
  const cornerAlphaSums = new Float64Array(4);
  const cornerMinAlpha = new Uint8Array([255, 255, 255, 255]);
  const cornerCounts = new Uint32Array(4);
  const cellSums = new Float64Array(64);
  const cellCounts = new Uint32Array(64);
  const edgeSums = new Float64Array(4);
  const edgeCounts = new Uint32Array(4);
  const xBins = new Uint8Array(width);
  for (let x = 0; x < width; x += 1) {
    xBins[x] = Math.min(7, Math.floor((x * 8) / width));
  }

  let lumaSum = 0;
  let lumaSqSum = 0;
  const rightPatchStart = width - cornerPatch;
  const rightEdgeStart = width - edgeStrip;
  const stride = channels === 4 ? 4 : 3;

  for (let y = 0; y < height; y += 1) {
    const yBinBase = Math.min(7, Math.floor((y * 8) / height)) * 8;
    const inTopPatch = y < cornerPatch;
    const inBotPatch = y >= height - cornerPatch;
    const inTopEdge = y < edgeStrip;
    const inBotEdge = y >= height - edgeStrip;
    const rowBase = y * width * stride;

    for (let x = 0; x < width; x += 1) {
      const p = rowBase + x * stride;
      const r = pixels[p];
      const g = pixels[p + 1];
      const b = pixels[p + 2];
      const a = stride === 4 ? pixels[p + 3] : 255;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      lumaSum += luma;
      lumaSqSum += luma * luma;

      const cellIdx = yBinBase + xBins[x];
      cellSums[cellIdx] += luma;
      cellCounts[cellIdx] += 1;

      if (inTopPatch) {
        if (x < cornerPatch) {
          cornerSums[0] += r;
          cornerSums[1] += g;
          cornerSums[2] += b;
          cornerAlphaSums[0] += a;
          if (a < cornerMinAlpha[0]) cornerMinAlpha[0] = a;
          cornerCounts[0] += 1;
        }
        if (x >= rightPatchStart) {
          cornerSums[3] += r;
          cornerSums[4] += g;
          cornerSums[5] += b;
          cornerAlphaSums[1] += a;
          if (a < cornerMinAlpha[1]) cornerMinAlpha[1] = a;
          cornerCounts[1] += 1;
        }
      }
      if (inBotPatch) {
        if (x < cornerPatch) {
          cornerSums[6] += r;
          cornerSums[7] += g;
          cornerSums[8] += b;
          cornerAlphaSums[2] += a;
          if (a < cornerMinAlpha[2]) cornerMinAlpha[2] = a;
          cornerCounts[2] += 1;
        }
        if (x >= rightPatchStart) {
          cornerSums[9] += r;
          cornerSums[10] += g;
          cornerSums[11] += b;
          cornerAlphaSums[3] += a;
          if (a < cornerMinAlpha[3]) cornerMinAlpha[3] = a;
          cornerCounts[3] += 1;
        }
      }
      if (inTopEdge) {
        edgeSums[0] += luma;
        edgeCounts[0] += 1;
      }
      if (inBotEdge) {
        edgeSums[1] += luma;
        edgeCounts[1] += 1;
      }
      if (x < edgeStrip) {
        edgeSums[2] += luma;
        edgeCounts[2] += 1;
      }
      if (x >= rightEdgeStart) {
        edgeSums[3] += luma;
        edgeCounts[3] += 1;
      }
    }
  }

  const totalPx = Math.max(1, width * height);
  const lumaMean = lumaSum / totalPx;
  const lumaStddev = Math.sqrt(Math.max(0, lumaSqSum / totalPx - lumaMean * lumaMean));
  const cornerLabels = ['tl', 'tr', 'bl', 'br'];
  const cornerMeans = cornerLabels.map((label, idx) => {
    const cnt = Math.max(1, cornerCounts[idx]);
    const r = cornerSums[idx * 3] / cnt;
    const g = cornerSums[idx * 3 + 1] / cnt;
    const b = cornerSums[idx * 3 + 2] / cnt;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    return {
      label,
      r,
      g,
      b,
      max,
      min,
      spread: max - min,
      minAlpha: cornerMinAlpha[idx],
      meanAlpha: cornerAlphaSums[idx] / cnt,
    };
  });

  const cellMeans = new Float64Array(64);
  let cellTotal = 0;
  for (let i = 0; i < 64; i += 1) {
    const m = cellCounts[i] > 0 ? cellSums[i] / cellCounts[i] : 0;
    cellMeans[i] = m;
    cellTotal += m;
  }
  const cellAvg = cellTotal / 64;
  let aHash = 0n;
  for (let i = 0; i < 64; i += 1) {
    if (cellMeans[i] >= cellAvg) {
      aHash |= (1n << BigInt(i));
    }
  }
  const edgeMeans = [0, 1, 2, 3].map((i) => (edgeCounts[i] > 0 ? edgeSums[i] / edgeCounts[i] : 0));
  return { cornerMeans, lumaMean, lumaStddev, aHash, edgeMeans };
}

async function decodeImageWithSharp(filePath, flattenBg = null) {
  const fileBuf = fs.readFileSync(filePath);
  const sha256 = crypto.createHash('sha256').update(fileBuf).digest('hex');
  const meta = await sharp(fileBuf).metadata();

  if (flattenBg) {
    let pipe = sharp(fileBuf);
    if (meta.hasAlpha) {
      pipe = pipe.flatten({ background: flattenBg });
    }
    const { data, info } = await pipe
      .toColorspace('srgb')
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    let rgb = data;
    if (info.channels === 1) {
      rgb = Buffer.alloc(info.width * info.height * 3);
      for (let i = 0; i < info.width * info.height; i += 1) {
        const v = data[i];
        rgb[i * 3] = v;
        rgb[i * 3 + 1] = v;
        rgb[i * 3 + 2] = v;
      }
    }
    const metrics = computeRgbMetrics(rgb, info.width, info.height, 3);
    return {
      bytes: fileBuf.length,
      width: meta.width ?? info.width,
      height: meta.height ?? info.height,
      sha256,
      ...metrics,
    };
  }

  // Preserve raw alpha without flattening so transparent portrait corners are caught explicitly
  const { data, info } = await sharp(fileBuf)
    .toColorspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let rgba = data;
  if (info.channels === 2) {
    rgba = Buffer.alloc(info.width * info.height * 4);
    for (let i = 0; i < info.width * info.height; i += 1) {
      const v = data[i * 2];
      rgba[i * 4] = v;
      rgba[i * 4 + 1] = v;
      rgba[i * 4 + 2] = v;
      rgba[i * 4 + 3] = data[i * 2 + 1];
    }
  }
  const metrics = computeRgbMetrics(rgba, info.width, info.height, 4);
  return {
    bytes: fileBuf.length,
    width: meta.width ?? info.width,
    height: meta.height ?? info.height,
    sha256,
    ...metrics,
  };
}

export async function auditOfficials({ assetsDir = DEFAULT_ASSETS_DIR } = {}) {
  const failures = [];
  const warnings = [];
  const seenSha = new Map();
  let totalBytes = 0;
  let maxBytes = 0;
  let presentCount = 0;
  const keys = [];
  for (const role of OFFICIAL_ROLES) {
    for (const variant of OFFICIAL_VARIANTS) {
      keys.push(`${role}_${variant}`);
    }
  }

  const failedFiles = new Set();
  for (const key of keys) {
    const rel = `officials/${key}.png`;
    const fullPath = path.join(assetsDir, rel);
    if (!fs.existsSync(fullPath)) {
      failures.push({ file: rel, reason: 'missing file' });
      failedFiles.add(rel);
      continue;
    }
    let img;
    try {
      img = await decodeImageWithSharp(fullPath, null);
    } catch (err) {
      failures.push({ file: rel, reason: `decode error: ${err.message}` });
      failedFiles.add(rel);
      continue;
    }
    presentCount += 1;
    totalBytes += img.bytes;
    if (img.bytes > maxBytes) maxBytes = img.bytes;

    if (img.width !== OFFICIAL_W || img.height !== OFFICIAL_H) {
      failures.push({ file: rel, reason: `size ${img.width}x${img.height} != ${OFFICIAL_W}x${OFFICIAL_H}` });
      failedFiles.add(rel);
    }
    if (img.bytes > OFFICIAL_MAX_BYTES) {
      failures.push({ file: rel, reason: `bytes ${img.bytes} > ${OFFICIAL_MAX_BYTES}` });
      failedFiles.add(rel);
    }
    for (const c of img.cornerMeans) {
      if (c.minAlpha < 255) {
        failures.push({
          file: rel,
          reason: `corner ${c.label} transparent (minAlpha=${c.minAlpha}, meanAlpha=${c.meanAlpha.toFixed(1)}, expected 255)`,
        });
        failedFiles.add(rel);
      } else if (c.max > OFFICIAL_CORNER_MAX || c.spread > OFFICIAL_CORNER_SPREAD) {
        failures.push({
          file: rel,
          reason: `corner ${c.label} non-charcoal rgb(${c.r.toFixed(0)},${c.g.toFixed(0)},${c.b.toFixed(0)}) max=${c.max.toFixed(1)} spread=${c.spread.toFixed(1)}`,
        });
        failedFiles.add(rel);
      } else if (c.max > OFFICIAL_CORNER_WARN) {
        warnings.push({
          file: rel,
          reason: `corner ${c.label} bright charcoal max=${c.max.toFixed(1)} > ${OFFICIAL_CORNER_WARN}`,
        });
      }
    }
    if (img.lumaStddev < OFFICIAL_MIN_STDDEV) {
      failures.push({ file: rel, reason: `low stddev ${img.lumaStddev.toFixed(2)} < ${OFFICIAL_MIN_STDDEV}` });
      failedFiles.add(rel);
    }
    for (let e = 0; e < 4; e += 1) {
      if (img.edgeMeans[e] > WHITE_BORDER_THRESHOLD) {
        failures.push({
          file: rel,
          reason: `bright white outer border on ${EDGE_LABELS[e]} strip (mean=${img.edgeMeans[e].toFixed(1)})`,
        });
        failedFiles.add(rel);
      }
    }
    if (seenSha.has(img.sha256)) {
      failures.push({
        file: rel,
        reason: `duplicate SHA-256 of ${seenSha.get(img.sha256)} (${img.sha256.slice(0, 12)})`,
      });
      failedFiles.add(rel);
    } else {
      seenSha.set(img.sha256, rel);
    }
  }

  return {
    section: 'officials',
    label: 'officials',
    total: keys.length,
    passCount: keys.length - failedFiles.size,
    failCount: failedFiles.size,
    avgBytes: presentCount > 0 ? totalBytes / presentCount : 0,
    maxBytes,
    failures,
    warnings,
  };
}

export async function auditEvents({ assetsDir = DEFAULT_ASSETS_DIR, batches = null } = {}) {
  const batchList = batches && batches.length > 0 ? batches : null;
  const batchSet = batchList ? new Set(batchList) : null;
  const keys = batchSet
    ? EVENT_ILLUSTRATION_KEYS.filter((k) => batchSet.has(k.slice(0, k.indexOf('_'))))
    : [...EVENT_ILLUSTRATION_KEYS];

  const failures = [];
  const warnings = [];
  const seenSha = new Map();
  const decoded = [];
  const failedFiles = new Set();
  let totalBytes = 0;
  let maxBytes = 0;
  let presentCount = 0;

  for (const key of keys) {
    const rel = `events/${key}.png`;
    const fullPath = path.join(assetsDir, rel);
    if (!fs.existsSync(fullPath)) {
      failures.push({ file: rel, reason: 'missing file' });
      failedFiles.add(rel);
      continue;
    }
    let img;
    try {
      img = await decodeImageWithSharp(fullPath, { r: 0, g: 0, b: 0 });
    } catch (err) {
      failures.push({ file: rel, reason: `decode error: ${err.message}` });
      failedFiles.add(rel);
      continue;
    }
    presentCount += 1;
    totalBytes += img.bytes;
    if (img.bytes > maxBytes) maxBytes = img.bytes;

    if (img.width !== EVENT_W || img.height !== EVENT_H) {
      failures.push({ file: rel, reason: `size ${img.width}x${img.height} != ${EVENT_W}x${EVENT_H}` });
      failedFiles.add(rel);
    }
    if (img.bytes > EVENT_MAX_BYTES) {
      failures.push({ file: rel, reason: `bytes ${img.bytes} > ${EVENT_MAX_BYTES}` });
      failedFiles.add(rel);
    }
    if (img.lumaStddev < EVENT_MIN_STDDEV) {
      failures.push({ file: rel, reason: `low stddev ${img.lumaStddev.toFixed(2)} < ${EVENT_MIN_STDDEV}` });
      failedFiles.add(rel);
    }
    if (img.lumaMean < EVENT_MIN_LUMA) {
      failures.push({ file: rel, reason: `too dark lumaMean ${img.lumaMean.toFixed(2)} < ${EVENT_MIN_LUMA}` });
      failedFiles.add(rel);
    }
    for (let e = 0; e < 4; e += 1) {
      if (img.edgeMeans[e] > WHITE_BORDER_THRESHOLD) {
        failures.push({
          file: rel,
          reason: `bright white outer border on ${EDGE_LABELS[e]} strip (mean=${img.edgeMeans[e].toFixed(1)})`,
        });
        failedFiles.add(rel);
      }
    }
    if (seenSha.has(img.sha256)) {
      failures.push({
        file: rel,
        reason: `duplicate SHA-256 of ${seenSha.get(img.sha256)} (${img.sha256.slice(0, 12)})`,
      });
      failedFiles.add(rel);
    } else {
      seenSha.set(img.sha256, rel);
    }
    decoded.push({ rel, sha256: img.sha256, aHash: img.aHash });
  }

  for (let i = 0; i < decoded.length; i += 1) {
    for (let j = i + 1; j < decoded.length; j += 1) {
      if (decoded[i].sha256 === decoded[j].sha256) continue;
      const dist = hammingDistance64(decoded[i].aHash, decoded[j].aHash);
      if (dist < EVENT_AHASH_MIN_HAMMING) {
        failures.push({
          file: decoded[j].rel,
          reason: `near-duplicate aHash of ${decoded[i].rel} (hamming=${dist} <= ${EVENT_AHASH_MIN_HAMMING - 1})`,
        });
        failedFiles.add(decoded[j].rel);
      }
    }
  }

  const label = batchList ? `events [${batchList.join(',')}]` : 'events';
  return {
    section: 'events',
    label,
    total: keys.length,
    passCount: keys.length - failedFiles.size,
    failCount: failedFiles.size,
    avgBytes: presentCount > 0 ? totalBytes / presentCount : 0,
    maxBytes,
    failures,
    warnings,
  };
}

export async function auditArtV6({ only = 'all', batches = null, assetsDir = DEFAULT_ASSETS_DIR } = {}) {
  const sections = [];
  if (only === 'all' || only === 'officials') {
    sections.push(await auditOfficials({ assetsDir }));
  }
  if (only === 'all' || only === 'events') {
    sections.push(await auditEvents({ assetsDir, batches }));
  }
  const failures = sections.flatMap((s) => s.failures);
  const warnings = sections.flatMap((s) => s.warnings);
  const passCount = sections.reduce((acc, s) => acc + s.passCount, 0);
  const failCount = sections.reduce((acc, s) => acc + s.failCount, 0);
  const total = sections.reduce((acc, s) => acc + s.total, 0);
  return {
    ok: failCount === 0,
    total,
    passCount,
    failCount,
    sections,
    failures,
    warnings,
  };
}

export function formatAuditReport(result) {
  const lines = [];
  for (const s of result.sections) {
    const avgKb = (s.avgBytes / 1024).toFixed(1);
    const maxKb = (s.maxBytes / 1024).toFixed(1);
    lines.push(
      `[audit_art_v6] ${s.label}: ${s.passCount}/${s.total} PASS (${s.failCount} FAIL, ${s.warnings.length} WARN) | avg ${avgKb} KB, max ${maxKb} KB`,
    );
    for (const f of s.failures) {
      lines.push(`  FAIL ${f.file}: ${f.reason}`);
    }
    for (const w of s.warnings) {
      lines.push(`  WARN ${w.file}: ${w.reason}`);
    }
  }
  return lines.join('\n');
}

function parseCliArgs(argv) {
  let only = 'all';
  let batches = null;
  let assetsDir = DEFAULT_ASSETS_DIR;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--only' || arg.startsWith('--only=')) {
      const val = arg.startsWith('--only=') ? arg.slice(7) : argv[++i];
      if (!val || !VALID_ONLY.has(val.trim().toLowerCase())) {
        return { error: `Unsupported --only value "${val ?? ''}" (expected officials, events, or all)` };
      }
      only = val.trim().toLowerCase();
    } else if (arg === '--batch' || arg.startsWith('--batch=')) {
      const val = arg.startsWith('--batch=') ? arg.slice(8) : argv[++i];
      if (!val) return { error: 'Missing value for --batch' };
      const toks = val.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (toks.length === 0) return { error: 'Empty --batch list' };
      for (const t of toks) {
        if (!VALID_BATCH_SET.has(t)) {
          return { error: `Unsupported --batch category "${t}" (expected ${EVENT_CATEGORIES.join(', ')})` };
        }
      }
      batches = [...new Set(toks)];
    } else if (arg === '--assets-dir' || arg.startsWith('--assets-dir=')) {
      const val = arg.startsWith('--assets-dir=') ? arg.slice(13) : argv[++i];
      if (!val) return { error: 'Missing value for --assets-dir' };
      assetsDir = path.resolve(val);
    } else {
      return { error: `Unknown argument: ${arg}` };
    }
  }
  return { only, batches, assetsDir };
}

export async function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.error) {
    console.error(`[audit_art_v6] ${parsed.error}`);
    return 1;
  }
  const result = await auditArtV6(parsed);
  const report = formatAuditReport(result);
  if (result.ok) {
    console.log(report);
    return 0;
  }
  console.error(report);
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const code = await main();
  process.exit(code);
}
