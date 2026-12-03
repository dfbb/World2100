import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { EVENT_ILLUSTRATION_KEYS } from '../js/data/events/index.js';
import { MOOD_KEYS } from '../js/engine/mood.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_RAW_DIR = path.join(ROOT_DIR, 'assets', 'raw');
const DEFAULT_OUT_DIR = path.join(ROOT_DIR, 'assets');
const RAW_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.PNG', '.JPG', '.JPEG', '.WEBP'];

export const OFFICIAL_ROLES = Object.freeze([
  'finance',
  'military',
  'tech',
  'diplomacy',
  'interior',
  'broker',
]);

export const OFFICIAL_VARIANTS = Object.freeze([
  'east_asia',
  'western',
  'mena_south_asia',
  'africa_latam',
]);

export const ATLAS_KEY_SETS = Object.freeze({
  icons_metrics: Object.freeze([
    'treasury', 'pc', 'swissFund', 'economy',
    'happiness', 'liberty', 'stability', 'tech',
    'military', 'prestige', 'ecology', 'crown',
    'debt', 'pop', 'nuke', 'doomsday',
  ]),
  icons_actions: Object.freeze([
    'industry', 'tech_gamble', 'welfare', 'military',
    'tax_haven', 'parliament', 'strongman', 'technocracy',
    'oligarchy', 'commune', 'monarchy', 'neutral',
    'ally_bloc', 'wolf_diplomacy', 'isolation', 'secret_gear',
  ]),
  icons_tech_status: Object.freeze([
    'ai', 'robotics', 'biotech', 'fusion',
    'space', 'interstellar', 'new_physics', 'era_1',
    'era_2', 'era_3', 'war_flame', 'sanctions_chain',
    'ultimatum_hourglass', 'faction_happy', 'faction_angry', 'sea_level_alert',
  ]),
  icons_moods: MOOD_KEYS,
});

export const UI_SLICE_KEYS = Object.freeze([
  'panel_blue_9slice',
  'scroll_parchment_9slice',
  'btn_normal',
  'btn_hover',
  'btn_pressed',
  'progress_frame',
  'progress_fill',
  'ribbon_gold',
  'seal_stamp',
  'scrollbar_thumb',
]);

const DEFAULT_UI_NINE_SLICE_RATIOS = Object.freeze({
  panel_blue_9slice: { top: 0.14, right: 0.14, bottom: 0.14, left: 0.14 },
  scroll_parchment_9slice: { top: 0.16, right: 0.16, bottom: 0.16, left: 0.16 },
  btn_normal: { top: 0.22, right: 0.12, bottom: 0.22, left: 0.12 },
  btn_hover: { top: 0.22, right: 0.12, bottom: 0.22, left: 0.12 },
  btn_pressed: { top: 0.22, right: 0.12, bottom: 0.22, left: 0.12 },
  progress_frame: { top: 0.24, right: 0.08, bottom: 0.24, left: 0.08 },
  progress_fill: { top: 0.2, right: 0.06, bottom: 0.2, left: 0.06 },
  ribbon_gold: { top: 0.2, right: 0.14, bottom: 0.2, left: 0.14 },
  scrollbar_thumb: { top: 0.16, right: 0.2, bottom: 0.16, left: 0.2 },
});

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbDist(r1, g1, b1, r2, g2, b2) {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function parseBgColorOpt(bgColor) {
  if (Array.isArray(bgColor) && bgColor.length >= 3) {
    return [clampByte(bgColor[0]), clampByte(bgColor[1]), clampByte(bgColor[2])];
  }
  if (typeof bgColor === 'string') {
    const hex = bgColor.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(hex)) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
  }
  return null;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

/**
 * Resolve raw image path accepting .png, .jpg, .jpeg, .webp seamlessly.
 * @param {string} dir
 * @param {string} basename
 * @returns {string|null}
 */
export function resolveRawInput(dir, basename) {
  if (!dir || !basename) return null;
  const direct = path.join(dir, basename);
  if (path.extname(basename) && fs.existsSync(direct)) {
    return direct;
  }
  const stem = basename.replace(/\.(png|jpe?g|webp)$/i, '');
  for (const ext of RAW_EXTENSIONS) {
    const candidate = path.join(dir, `${stem}${ext}`);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

/**
 * Sample the 4 corners and perimeter pixels to determine the consensus solid background color.
 * @param {Buffer|Uint8Array} rgbaBuffer
 * @param {number} width
 * @param {number} height
 * @returns {[number, number, number]|null}
 */
export function detectBorderBgColor(rgbaBuffer, width, height) {
  const corners = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
  ];
  const samples = [];
  const pushSample = (x, y, weight = 1) => {
    const o = (y * width + x) * 4;
    if (rgbaBuffer[o + 3] < 128) return;
    for (let i = 0; i < weight; i += 1) {
      samples.push([rgbaBuffer[o], rgbaBuffer[o + 1], rgbaBuffer[o + 2]]);
    }
  };

  for (const [cx, cy] of corners) {
    pushSample(cx, cy, 4);
  }
  const stepX = Math.max(1, Math.floor(width / 32));
  const stepY = Math.max(1, Math.floor(height / 32));
  for (let x = 0; x < width; x += stepX) {
    pushSample(x, 0, 1);
    pushSample(x, height - 1, 1);
  }
  for (let y = 0; y < height; y += stepY) {
    pushSample(0, y, 1);
    pushSample(width - 1, y, 1);
  }

  if (samples.length === 0) return null;

  // Quantize into 8x8x8 bins to find dominant cluster, then take median of cluster members
  const buckets = new Map();
  for (const s of samples) {
    const key = `${s[0] >> 3}:${s[1] >> 3}:${s[2] >> 3}`;
    const entry = buckets.get(key) || { count: 0, sample: s };
    entry.count += 1;
    buckets.set(key, entry);
  }
  let best = null;
  for (const entry of buckets.values()) {
    if (!best || entry.count > best.count) best = entry;
  }
  const seed = best.sample;
  const cluster = samples.filter((s) => rgbDist(s[0], s[1], s[2], seed[0], seed[1], seed[2]) <= 40);
  const chosen = cluster.length > 0 ? cluster : [seed];
  return [
    clampByte(median(chosen.map((c) => c[0]))),
    clampByte(median(chosen.map((c) => c[1]))),
    clampByte(median(chosen.map((c) => c[2]))),
  ];
}

function distToSegmentSq(pr, pg, pb, ar, ag, ab, br, bg, bb) {
  const vx = br - ar;
  const vy = bg - ag;
  const vz = bb - ab;
  const wx = pr - ar;
  const wy = pg - ag;
  const wz = pb - ab;
  const lenSq = vx * vx + vy * vy + vz * vz;
  if (lenSq < 1e-6) return wx * wx + wy * wy + wz * wz;
  const t = Math.max(0, Math.min(1, (wx * vx + wy * vy + wz * vz) / lenSq));
  const dx = pr - (ar + t * vx);
  const dy = pg - (ag + t * vy);
  const dz = pb - (ab + t * vz);
  return dx * dx + dy * dy + dz * dz;
}

/**
 * Strip outer solid background via 4-neighbor border BFS + gentle JPEG/anti-alias edge defringe.
 * Returns a fresh RGBA Buffer with transparent background pixels zeroed to [0,0,0,0].
 * @param {Buffer|Uint8Array} rgbaBuffer
 * @param {number} width
 * @param {number} height
 * @param {{ bgTolerance?: number, bgColor?: string|number[], extraSeeds?: Array<[number, number]>, defringe?: boolean }} [opts]
 * @returns {Buffer}
 */
export function removeChromaKeyBfs(rgbaBuffer, width, height, opts = {}) {
  const total = width * height;
  const out = Buffer.from(rgbaBuffer);
  if (total === 0) return out;

  const bgTolerance = Number.isFinite(opts.bgTolerance) ? opts.bgTolerance : 55;
  const explicitBg = parseBgColorOpt(opts.bgColor);
  const bgColor = explicitBg || detectBorderBgColor(out, width, height);
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const matchesBg = (idx) => {
    const o = idx * 4;
    if (out[o + 3] < 16) return true;
    if (!bgColor) return false;
    return rgbDist(out[o], out[o + 1], out[o + 2], bgColor[0], bgColor[1], bgColor[2]) <= bgTolerance;
  };

  const tryEnqueue = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    if (!matchesBg(idx)) return;
    visited[idx] = 1;
    queue[tail] = idx;
    tail += 1;
  };

  for (let x = 0; x < width; x += 1) {
    tryEnqueue(x, 0);
    tryEnqueue(x, height - 1);
  }
  for (let y = 1; y < height - 1; y += 1) {
    tryEnqueue(0, y);
    tryEnqueue(width - 1, y);
  }
  if (Array.isArray(opts.extraSeeds)) {
    for (const [sx, sy] of opts.extraSeeds) {
      tryEnqueue(sx, sy);
    }
  }

  while (head < tail) {
    const idx = queue[head];
    head += 1;
    const o = idx * 4;
    out[o] = 0;
    out[o + 1] = 0;
    out[o + 2] = 0;
    out[o + 3] = 0;

    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) tryEnqueue(x - 1, y);
    if (x + 1 < width) tryEnqueue(x + 1, y);
    if (y > 0) tryEnqueue(x, y - 1);
    if (y + 1 < height) tryEnqueue(x, y + 1);
  }

  if (opts.defringe === false || !bgColor) {
    return out;
  }

  const [bgR, bgG, bgB] = bgColor;
  const bgMagentaGap = Math.min(bgR, bgB) - bgG;
  const isMagentaBg = bgMagentaGap >= 90;

  const hasClearedNeighbor4 = (x, y) => {
    if (x > 0 && visited[y * width + x - 1]) return true;
    if (x + 1 < width && visited[y * width + x + 1]) return true;
    if (y > 0 && visited[(y - 1) * width + x]) return true;
    if (y + 1 < height && visited[(y + 1) * width + x]) return true;
    return false;
  };

  // Pass 1 & 2: strip 1-2px JPEG 4:2:0 ringing / halo pixels touching cleared background
  const passes = isMagentaBg ? 2 : 1;
  for (let pass = 0; pass < passes; pass += 1) {
    const toClear = [];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const idx = y * width + x;
        if (visited[idx] || !hasClearedNeighbor4(x, y)) continue;
        const o = idx * 4;
        const r = out[o];
        const g = out[o + 1];
        const b = out[o + 2];
        const dist = rgbDist(r, g, b, bgR, bgG, bgB);
        if (isMagentaBg) {
          const mGap = Math.min(r, b) - g;
          if (dist <= bgTolerance * 1.75 && mGap >= 95 && Math.abs(r - b) <= 70) {
            toClear.push(idx);
          }
        } else if (dist <= bgTolerance * 1.2) {
          toClear.push(idx);
        }
      }
    }
    for (const idx of toClear) {
      visited[idx] = 1;
      const o = idx * 4;
      out[o] = 0;
      out[o + 1] = 0;
      out[o + 2] = 0;
      out[o + 3] = 0;
    }
  }

  // Final 1px edge unmixing / despill on anti-aliased sprite contour
  if (isMagentaBg) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const idx = y * width + x;
        if (visited[idx] || !hasClearedNeighbor4(x, y)) continue;
        const o = idx * 4;
        const r = out[o];
        const g = out[o + 1];
        const b = out[o + 2];
        const mGap = Math.min(r, b) - g;
        if (mGap < 24) continue;

        let bestQ = null;
        let bestSegSq = Infinity;
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
            const nIdx = ny * width + nx;
            if (visited[nIdx]) continue;
            const no = nIdx * 4;
            if (out[no + 3] < 200) continue;
            const nGap = Math.min(out[no], out[no + 2]) - out[no + 1];
            if (nGap >= 20) continue;
            const segSq = distToSegmentSq(r, g, b, bgR, bgG, bgB, out[no], out[no + 1], out[no + 2]);
            if (segSq < bestSegSq) {
              bestSegSq = segSq;
              bestQ = [out[no], out[no + 1], out[no + 2]];
            }
          }
        }

        if (bestQ && bestSegSq < 36 * 36) {
          const t = Math.max(0.05, Math.min(1, 1 - mGap / Math.max(1, bgMagentaGap)));
          if (t < 0.16) {
            out[o] = 0;
            out[o + 1] = 0;
            out[o + 2] = 0;
            out[o + 3] = 0;
            visited[idx] = 1;
          } else {
            out[o] = clampByte((r - (1 - t) * bgR) / t);
            out[o + 1] = clampByte((g - (1 - t) * bgG) / t);
            out[o + 2] = clampByte((b - (1 - t) * bgB) / t);
            out[o + 3] = clampByte(out[o + 3] * t);
          }
        } else if (mGap >= 60 && rgbDist(r, g, b, bgR, bgG, bgB) <= bgTolerance * 2.4) {
          // Mild residual magenta despill on isolated outer halo
          const cap = Math.max(g + 12, Math.min(r, b) - Math.round(mGap * 0.75));
          out[o] = Math.min(r, cap);
          out[o + 2] = Math.min(b, cap);
        }
      }
    }
  }

  return out;
}

function collectCellBoundarySeeds(rgbaBuffer, width, height, regions, bgColor, bgTolerance) {
  if (!bgColor) return [];
  const [bgR, bgG, bgB] = bgColor;
  const seeds = [];
  for (const { x0, y0, x1, y1 } of regions) {
    for (let x = x0; x < x1; x += 1) {
      for (const y of [y0, y1 - 1]) {
        const o = (y * width + x) * 4;
        if (rgbDist(rgbaBuffer[o], rgbaBuffer[o + 1], rgbaBuffer[o + 2], bgR, bgG, bgB) <= bgTolerance) {
          seeds.push([x, y]);
        }
      }
    }
    for (let y = y0; y < y1; y += 1) {
      for (const x of [x0, x1 - 1]) {
        const o = (y * width + x) * 4;
        if (rgbDist(rgbaBuffer[o], rgbaBuffer[o + 1], rgbaBuffer[o + 2], bgR, bgG, bgB) <= bgTolerance) {
          seeds.push([x, y]);
        }
      }
    }
  }
  return seeds;
}

function findAlphaBbox(rgbaBuffer, width, x0, y0, x1, y1, alphaThreshold = 16) {
  let minX = x1;
  let minY = y1;
  let maxX = x0 - 1;
  let maxY = y0 - 1;
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const a = rgbaBuffer[(y * width + x) * 4 + 3];
      if (a > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return { minX, minY, maxX, maxY, bw: maxX - minX + 1, bh: maxY - minY + 1 };
}

function extractCropRgba(rgbaBuffer, width, bbox) {
  const { minX, minY, bw, bh } = bbox;
  const crop = Buffer.alloc(bw * bh * 4);
  for (let row = 0; row < bh; row += 1) {
    const srcStart = ((minY + row) * width + minX) * 4;
    const dstStart = row * bw * 4;
    rgbaBuffer.copy(crop, dstStart, srcStart, srcStart + bw * 4);
  }
  return crop;
}

function blitRgba(src, srcW, srcH, dst, dstW, dstH, dstX, dstY) {
  for (let y = 0; y < srcH; y += 1) {
    const ty = dstY + y;
    if (ty < 0 || ty >= dstH) continue;
    for (let x = 0; x < srcW; x += 1) {
      const tx = dstX + x;
      if (tx < 0 || tx >= dstW) continue;
      const so = (y * srcW + x) * 4;
      const a = src[so + 3];
      if (a === 0) continue;
      const doff = (ty * dstW + tx) * 4;
      dst[doff] = src[so];
      dst[doff + 1] = src[so + 1];
      dst[doff + 2] = src[so + 2];
      dst[doff + 3] = a;
    }
  }
}

async function writePngWithinBudget(sharpInstanceFactory, outputPng, maxBytes = null, options = {}) {
  fs.mkdirSync(path.dirname(outputPng), { recursive: true });
  const { preferPalette = true } = options;
  const attempts = preferPalette
    ? [
        { compressionLevel: 9, palette: true, quality: 95, effort: 8 },
        { compressionLevel: 9, palette: true, quality: 88, effort: 9 },
        { compressionLevel: 9, palette: true, quality: 80, effort: 9, colours: 224 },
        { compressionLevel: 9, palette: true, quality: 70, effort: 9, colours: 160 },
        { compressionLevel: 9, palette: true, quality: 60, effort: 10, colours: 128 },
      ]
    : [
        { compressionLevel: 9, palette: false, effort: 8 },
        { compressionLevel: 9, palette: true, quality: 92, effort: 9 },
        { compressionLevel: 9, palette: true, quality: 82, effort: 9 },
        { compressionLevel: 9, palette: true, quality: 72, effort: 9, colours: 192 },
        { compressionLevel: 9, palette: true, quality: 60, effort: 10, colours: 128 },
      ];

  let lastBuf = null;
  for (const cfg of attempts) {
    const buf = await sharpInstanceFactory().png(cfg).toBuffer();
    lastBuf = buf;
    if (!maxBytes || buf.length <= maxBytes) {
      fs.writeFileSync(outputPng, buf);
      return buf.length;
    }
  }
  fs.writeFileSync(outputPng, lastBuf);
  return lastBuf.length;
}

function defaultManifestImagePath(outputPng) {
  const rel = path.relative(ROOT_DIR, path.resolve(outputPng));
  if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) {
    return rel.split(path.sep).join('/');
  }
  return `assets/atlases/${path.basename(outputPng)}`;
}

async function fitCropIntoCanvas(cleaned, srcW, bbox, maxW, maxH) {
  const scale = Math.min(maxW / bbox.bw, maxH / bbox.bh);
  const scaledW = Math.max(1, Math.min(maxW, Math.round(bbox.bw * scale)));
  const scaledH = Math.max(1, Math.min(maxH, Math.round(bbox.bh * scale)));
  const cropBuf = extractCropRgba(cleaned, srcW, bbox);

  return sharp(cropBuf, {
    raw: { width: bbox.bw, height: bbox.bh, channels: 4 },
  })
    .resize(scaledW, scaledH, { kernel: 'lanczos3' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
}

async function packCoverImage({ inputPath, outputPng, width, height, maxBytes }) {
  const rawResized = await sharp(inputPath)
    .resize(width, height, { fit: 'cover', position: 'centre' })
    .removeAlpha()
    .raw()
    .toBuffer();

  const bytes = await writePngWithinBudget(
    () => sharp(rawResized, { raw: { width, height, channels: 3 } }),
    outputPng,
    maxBytes,
    { preferPalette: true },
  );

  return { width, height, bytes };
}

/**
 * Strip chroma-key background, crop each cell's opaque bounding box, center-align into
 * strict cellSize x cellSize tiles, and emit atlas PNG + JSON manifest.
 * @param {object} opts
 * @returns {Promise<{ image: string, width: number, height: number, cols: number, rows: number, cellSize: number, frames: Record<string, { x: number, y: number, w: number, h: number }> }>}
 */
export async function packGridAtlas(opts) {
  const {
    inputPath,
    outputPng,
    outputJson,
    cols = 4,
    rows = 4,
    cellSize = 256,
    keys,
    bgTolerance = 55,
    padRatio = 0.08,
    maxBytes = null,
    image = null,
  } = opts || {};

  if (!inputPath || !outputPng || !outputJson) {
    throw new Error('packGridAtlas requires inputPath, outputPng, and outputJson');
  }
  if (!Array.isArray(keys) || keys.length === 0 || keys.length > cols * rows) {
    throw new Error(`packGridAtlas keys must have 1..${cols * rows} items`);
  }

  const { data: raw, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const bgColor = detectBorderBgColor(raw, info.width, info.height);
  const cellRegions = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      cellRegions.push({
        x0: Math.round((c * info.width) / cols),
        y0: Math.round((r * info.height) / rows),
        x1: Math.round(((c + 1) * info.width) / cols),
        y1: Math.round(((r + 1) * info.height) / rows),
      });
    }
  }
  const extraSeeds = collectCellBoundarySeeds(raw, info.width, info.height, cellRegions, bgColor, bgTolerance);
  const cleaned = removeChromaKeyBfs(raw, info.width, info.height, { bgTolerance, bgColor, extraSeeds });

  const outW = cols * cellSize;
  const outH = rows * cellSize;
  const canvas = Buffer.alloc(outW * outH * 4, 0);
  const targetInner = Math.max(8, Math.floor(cellSize * (1 - 2 * padRatio)));
  const frames = {};

  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cellX = col * cellSize;
    const cellY = row * cellSize;
    const { x0, y0, x1, y1 } = cellRegions[i];

    frames[key] = { x: cellX, y: cellY, w: cellSize, h: cellSize };

    const bbox = findAlphaBbox(cleaned, info.width, x0, y0, x1, y1, 16);
    if (!bbox) continue;

    const { data: resizedBuf, info: resInfo } = await fitCropIntoCanvas(
      cleaned,
      info.width,
      bbox,
      targetInner,
      targetInner,
    );

    const destX = cellX + Math.floor((cellSize - resInfo.width) / 2);
    const destY = cellY + Math.floor((cellSize - resInfo.height) / 2);
    blitRgba(resizedBuf, resInfo.width, resInfo.height, canvas, outW, outH, destX, destY);
  }

  await writePngWithinBudget(
    () => sharp(canvas, { raw: { width: outW, height: outH, channels: 4 } }),
    outputPng,
    maxBytes,
    { preferPalette: true },
  );

  const manifest = {
    image: image || defaultManifestImagePath(outputPng),
    width: outW,
    height: outH,
    cols,
    rows,
    cellSize,
    frames,
  };
  fs.mkdirSync(path.dirname(outputJson), { recursive: true });
  fs.writeFileSync(outputJson, `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

/**
 * Chroma-key solid background and frame portrait onto a transparent square PNG
 * preserving aspect ratio, headroom, and bottom-corner breathing room for mood badges.
 * @param {object} opts
 * @returns {Promise<{ width: number, height: number, bytes: number }>}
 */
export async function cleanPortrait(opts) {
  const {
    inputPath,
    outputPng,
    size = 512,
    bgTolerance = 55,
    maxBytes = 180 * 1024,
  } = opts || {};

  if (!inputPath || !outputPng) {
    throw new Error('cleanPortrait requires inputPath and outputPng');
  }

  const { data: raw, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const cleaned = removeChromaKeyBfs(raw, info.width, info.height, { bgTolerance });
  const bbox = findAlphaBbox(cleaned, info.width, 0, 0, info.width, info.height, 16);
  const canvas = Buffer.alloc(size * size * 4, 0);

  if (bbox) {
    const maxW = Math.round(size * 0.84);
    const maxH = Math.round(size * 0.88);
    const { data: resizedBuf, info: resInfo } = await fitCropIntoCanvas(
      cleaned,
      info.width,
      bbox,
      maxW,
      maxH,
    );

    const topMargin = Math.round(size * 0.05);
    const bottomMargin = Math.round(size * 0.04);
    const destX = Math.floor((size - resInfo.width) / 2);
    const idealY = Math.round((size - resInfo.height) * 0.55);
    const destY = Math.max(topMargin, Math.min(size - bottomMargin - resInfo.height, idealY));
    blitRgba(resizedBuf, resInfo.width, resInfo.height, canvas, size, size, destX, destY);
  }

  const bytes = await writePngWithinBudget(
    () => sharp(canvas, { raw: { width: size, height: size, channels: 4 } }),
    outputPng,
    maxBytes,
    { preferPalette: true },
  );

  return { width: size, height: size, bytes };
}

function normalizeUiSlices(slices, srcW, srcH, dstW, dstH, cols, rows) {
  if (!slices) {
    const out = [];
    for (let i = 0; i < UI_SLICE_KEYS.length; i += 1) {
      const key = UI_SLICE_KEYS[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      out.push({
        key,
        srcRect: {
          x0: Math.round((col * srcW) / cols),
          y0: Math.round((row * srcH) / rows),
          x1: Math.round(((col + 1) * srcW) / cols),
          y1: Math.round(((row + 1) * srcH) / rows),
        },
        dstSlot: {
          x: Math.round((col * dstW) / cols),
          y: Math.round((row * dstH) / rows),
          w: Math.round(((col + 1) * dstW) / cols) - Math.round((col * dstW) / cols),
          h: Math.round(((row + 1) * dstH) / rows) - Math.round((row * dstH) / rows),
        },
        nineSliceRatios: DEFAULT_UI_NINE_SLICE_RATIOS[key] || null,
        nineSlicePx: null,
      });
    }
    return out;
  }

  const entries = Array.isArray(slices)
    ? slices.map((s) => [s.key || s.name, s])
    : Object.entries(slices);
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;

  return entries.map(([key, spec]) => {
    const sx = Number(spec.srcX ?? Math.round((spec.x ?? 0) * scaleX));
    const sy = Number(spec.srcY ?? Math.round((spec.y ?? 0) * scaleY));
    const sw = Number(spec.srcW ?? Math.round((spec.w ?? dstW) * scaleX));
    const sh = Number(spec.srcH ?? Math.round((spec.h ?? dstH) * scaleY));
    return {
      key,
      srcRect: {
        x0: Math.max(0, sx),
        y0: Math.max(0, sy),
        x1: Math.min(srcW, sx + sw),
        y1: Math.min(srcH, sy + sh),
      },
      dstSlot: {
        x: Math.max(0, Math.round(spec.x ?? 0)),
        y: Math.max(0, Math.round(spec.y ?? 0)),
        w: Math.max(1, Math.round(spec.w ?? dstW)),
        h: Math.max(1, Math.round(spec.h ?? dstH)),
      },
      nineSliceRatios: spec.nineSliceRatios || DEFAULT_UI_NINE_SLICE_RATIOS[key] || null,
      nineSlicePx: spec.nineSlice || null,
    };
  });
}

function clampNineSlice(rawNs, frameW, frameH) {
  const maxX = Math.max(1, Math.floor((frameW - 2) / 2));
  const maxY = Math.max(1, Math.floor((frameH - 2) / 2));
  return {
    top: Math.max(1, Math.min(maxY, Math.round(rawNs.top))),
    right: Math.max(1, Math.min(maxX, Math.round(rawNs.right))),
    bottom: Math.max(1, Math.min(maxY, Math.round(rawNs.bottom))),
    left: Math.max(1, Math.min(maxX, Math.round(rawNs.left))),
  };
}

/**
 * Clean, slice, and pack UI element sheet into 2048x1024 transparent PNG + JSON with frames and nineSlice.
 * @param {object} opts
 * @returns {Promise<{ image: string, width: number, height: number, frames: Record<string, object>, nineSlice: Record<string, object> }>}
 */
export async function packUiAtlas(opts) {
  const {
    inputPath,
    outputPng,
    outputJson,
    slices = null,
    width = 2048,
    height = 1024,
    cols = 5,
    rows = 2,
    bgTolerance = 55,
    padPx = 14,
    maxBytes = null,
    image = null,
  } = opts || {};

  if (!inputPath || !outputPng || !outputJson) {
    throw new Error('packUiAtlas requires inputPath, outputPng, and outputJson');
  }

  const { data: raw, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const normalized = normalizeUiSlices(slices, info.width, info.height, width, height, cols, rows);
  const bgColor = detectBorderBgColor(raw, info.width, info.height);
  const extraSeeds = collectCellBoundarySeeds(
    raw,
    info.width,
    info.height,
    normalized.map((s) => s.srcRect),
    bgColor,
    bgTolerance,
  );
  const cleaned = removeChromaKeyBfs(raw, info.width, info.height, { bgTolerance, bgColor, extraSeeds });

  const canvas = Buffer.alloc(width * height * 4, 0);
  const frames = {};
  const nineSlice = {};

  for (const item of normalized) {
    const { key, srcRect, dstSlot, nineSliceRatios, nineSlicePx } = item;
    const bbox = findAlphaBbox(cleaned, info.width, srcRect.x0, srcRect.y0, srcRect.x1, srcRect.y1, 16);
    const maxW = Math.max(8, dstSlot.w - 2 * padPx);
    const maxH = Math.max(8, dstSlot.h - 2 * padPx);

    if (!bbox) {
      frames[key] = {
        x: dstSlot.x + padPx,
        y: dstSlot.y + padPx,
        w: maxW,
        h: maxH,
      };
    } else {
      const { data: resizedBuf, info: resInfo } = await fitCropIntoCanvas(
        cleaned,
        info.width,
        bbox,
        maxW,
        maxH,
      );

      const destX = Math.max(0, Math.min(width - resInfo.width, dstSlot.x + Math.floor((dstSlot.w - resInfo.width) / 2)));
      const destY = Math.max(0, Math.min(height - resInfo.height, dstSlot.y + Math.floor((dstSlot.h - resInfo.height) / 2)));
      blitRgba(resizedBuf, resInfo.width, resInfo.height, canvas, width, height, destX, destY);

      frames[key] = { x: destX, y: destY, w: resInfo.width, h: resInfo.height };
    }

    const f = frames[key];
    if (nineSlicePx) {
      nineSlice[key] = clampNineSlice(nineSlicePx, f.w, f.h);
    } else if (nineSliceRatios) {
      nineSlice[key] = clampNineSlice(
        {
          top: f.h * nineSliceRatios.top,
          right: f.w * nineSliceRatios.right,
          bottom: f.h * nineSliceRatios.bottom,
          left: f.w * nineSliceRatios.left,
        },
        f.w,
        f.h,
      );
    }
  }

  await writePngWithinBudget(
    () => sharp(canvas, { raw: { width, height, channels: 4 } }),
    outputPng,
    maxBytes,
    { preferPalette: true },
  );

  const manifest = {
    image: image || defaultManifestImagePath(outputPng),
    width,
    height,
    frames,
    nineSlice,
  };
  fs.mkdirSync(path.dirname(outputJson), { recursive: true });
  fs.writeFileSync(outputJson, `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

/**
 * Cover-resize and compress an event illustration banner to 1024x640 <= 450 KB.
 * @param {object} opts
 * @returns {Promise<{ width: number, height: number, bytes: number }>}
 */
export async function packEventBanner(opts) {
  const {
    inputPath,
    outputPng,
    width = 1024,
    height = 640,
    maxBytes = 450 * 1024,
  } = opts || {};

  if (!inputPath || !outputPng) {
    throw new Error('packEventBanner requires inputPath and outputPng');
  }
  return packCoverImage({ inputPath, outputPng, width, height, maxBytes });
}

/**
 * Cover-resize and compress the borderless cartoon world map to 1600x900 <= 600 KB.
 * @param {object} opts
 * @returns {Promise<{ width: number, height: number, bytes: number }>}
 */
export async function packWorldMap(opts) {
  const {
    inputPath,
    outputPng,
    width = 1600,
    height = 900,
    maxBytes = 600 * 1024,
  } = opts || {};

  if (!inputPath || !outputPng) {
    throw new Error('packWorldMap requires inputPath and outputPng');
  }
  return packCoverImage({ inputPath, outputPng, width, height, maxBytes });
}

async function runEventsBatch(rawDir, outDir) {
  const srcDir = path.join(rawDir, 'events');
  const dstDir = path.join(outDir, 'events');
  const missing = [];
  let count = 0;

  for (const key of EVENT_ILLUSTRATION_KEYS) {
    const rawPath = resolveRawInput(srcDir, key);
    if (!rawPath) {
      missing.push(path.join(srcDir, `${key}.{png,jpg}`));
      continue;
    }
    await packEventBanner({
      inputPath: rawPath,
      outputPng: path.join(dstDir, `${key}.png`),
    });
    count += 1;
  }
  return { count, missing };
}

async function runMapBatch(rawDir, outDir) {
  const srcDir = path.join(rawDir, 'map');
  const dstDir = path.join(outDir, 'map');
  const rawPath = resolveRawInput(srcDir, 'world_blur_dq');
  if (!rawPath) {
    return { count: 0, missing: [path.join(srcDir, 'world_blur_dq.{png,jpg}')] };
  }
  await packWorldMap({
    inputPath: rawPath,
    outputPng: path.join(dstDir, 'world_blur_dq.png'),
  });
  return { count: 1, missing: [] };
}

async function runOfficialsBatch(rawDir, outDir) {
  const srcDir = path.join(rawDir, 'officials');
  const dstDir = path.join(outDir, 'officials');
  const missing = [];
  let count = 0;

  for (const role of OFFICIAL_ROLES) {
    for (const variant of OFFICIAL_VARIANTS) {
      const stem = `${role}_${variant}`;
      const rawPath = resolveRawInput(srcDir, stem);
      if (!rawPath) {
        missing.push(path.join(srcDir, `${stem}.{png,jpg}`));
        continue;
      }
      await cleanPortrait({
        inputPath: rawPath,
        outputPng: path.join(dstDir, `${stem}.png`),
        size: 512,
      });
      count += 1;
    }
  }
  return { count, missing };
}

async function runAtlasesBatch(rawDir, outDir) {
  const srcDir = path.join(rawDir, 'atlases');
  const dstDir = path.join(outDir, 'atlases');
  const missing = [];
  let count = 0;

  for (const [name, keys] of Object.entries(ATLAS_KEY_SETS)) {
    const rawPath = resolveRawInput(srcDir, name);
    if (!rawPath) {
      missing.push(path.join(srcDir, `${name}.{png,jpg}`));
      continue;
    }
    await packGridAtlas({
      inputPath: rawPath,
      outputPng: path.join(dstDir, `${name}.png`),
      outputJson: path.join(dstDir, `${name}.json`),
      cols: 4,
      rows: 4,
      cellSize: 256,
      keys,
    });
    count += 1;
  }

  const uiRawPath = resolveRawInput(srcDir, 'ui_dq_atlas');
  if (!uiRawPath) {
    missing.push(path.join(srcDir, 'ui_dq_atlas.{png,jpg}'));
  } else {
    await packUiAtlas({
      inputPath: uiRawPath,
      outputPng: path.join(dstDir, 'ui_dq_atlas.png'),
      outputJson: path.join(dstDir, 'ui_dq_atlas.json'),
    });
    count += 1;
  }
  return { count, missing };
}

function parseCliArgs(argv) {
  const opts = {
    events: false,
    map: false,
    officials: false,
    atlases: false,
    rawDir: DEFAULT_RAW_DIR,
    outDir: DEFAULT_OUT_DIR,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--events') opts.events = true;
    else if (arg === '--map') opts.map = true;
    else if (arg === '--officials') opts.officials = true;
    else if (arg === '--atlases') opts.atlases = true;
    else if (arg === '--all') {
      opts.events = true;
      opts.map = true;
      opts.officials = true;
      opts.atlases = true;
    } else if (arg === '--raw-dir' && i + 1 < argv.length) {
      opts.rawDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--out-dir' && i + 1 < argv.length) {
      opts.outDir = path.resolve(argv[i + 1]);
      i += 1;
    } else {
      return { error: `Unknown argument: ${arg}` };
    }
  }
  if (!opts.events && !opts.map && !opts.officials && !opts.atlases) {
    return { error: 'Specify at least one target: --events, --map, --officials, --atlases, or --all' };
  }
  return opts;
}

export async function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.error) {
    console.error(`[pack_atlas] ${parsed.error}`);
    return 1;
  }

  const missingAll = [];
  const summary = [];

  if (parsed.events) {
    const r = await runEventsBatch(parsed.rawDir, parsed.outDir);
    summary.push(`events:${r.count}`);
    missingAll.push(...r.missing);
  }
  if (parsed.map) {
    const r = await runMapBatch(parsed.rawDir, parsed.outDir);
    summary.push(`map:${r.count}`);
    missingAll.push(...r.missing);
  }
  if (parsed.officials) {
    const r = await runOfficialsBatch(parsed.rawDir, parsed.outDir);
    summary.push(`officials:${r.count}`);
    missingAll.push(...r.missing);
  }
  if (parsed.atlases) {
    const r = await runAtlasesBatch(parsed.rawDir, parsed.outDir);
    summary.push(`atlases:${r.count}`);
    missingAll.push(...r.missing);
  }

  if (missingAll.length > 0) {
    console.error(`[pack_atlas] FAIL — packed (${summary.join(', ')}), missing ${missingAll.length} raw file(s):`);
    for (const m of missingAll) console.error(`  - ${m}`);
    return 1;
  }

  console.log(`[pack_atlas] PASS — packed ${summary.join(', ')}`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const code = await main();
  process.exit(code);
}
