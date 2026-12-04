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
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const DEFAULT_CHARCOAL_BG = Object.freeze({ r: 38, g: 40, b: 46 });
const VALID_ONLY_TARGETS = new Set(['events', 'map', 'officials', 'atlases']);
const VALID_PORTRAIT_MODES = new Set(['charcoal-frame', 'chroma-key']);

export const EVENT_CATEGORIES = Object.freeze([
  'disaster',
  'economy',
  'politics',
  'war',
  'diplomacy',
  'tech',
  'weird',
]);
const VALID_EVENT_CATEGORY_SET = new Set(EVENT_CATEGORIES);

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

  const drainQueue = () => {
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
  };

  drainQueue();

  const [bgR, bgG, bgB] = bgColor || [255, 0, 255];
  const bgMagentaGap = bgColor ? Math.min(bgR, bgB) - bgG : 0;
  const isMagentaBg = Boolean(bgColor && bgMagentaGap >= 90);

  // Key enclosed neutral pure-magenta pockets (e.g. arm/collar gaps) unreachable from outer borders
  if (isMagentaBg && opts.keyInteriorHoles !== false) {
    const interiorTol = Math.min(bgTolerance, 48);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const idx = y * width + x;
        if (visited[idx]) continue;
        const o = idx * 4;
        if (out[o + 3] < 16) continue;
        const r = out[o];
        const g = out[o + 1];
        const b = out[o + 2];
        if (
          rgbDist(r, g, b, bgR, bgG, bgB) <= interiorTol &&
          Math.abs(r - b) <= 34 &&
          Math.min(r, b) - g >= 115
        ) {
          tryEnqueue(x, y);
          drainQueue();
        }
      }
    }
  }

  if (opts.defringe === false || !bgColor) {
    return out;
  }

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
        } else if (mGap >= 45 && Math.abs(r - b) <= 45) {
          const cap = clampByte(g + Math.min(14, Math.round(mGap * 0.12)));
          out[o] = Math.min(r, cap);
          out[o + 2] = Math.min(b, cap);
          if (mGap >= 65) {
            const t = Math.max(0.15, Math.min(1, 1 - mGap / Math.max(1, bgMagentaGap)));
            out[o + 3] = clampByte(out[o + 3] * t);
          }
        }
      }
    }

    // Ring-2 despill: neutralize 2nd-pixel neutral-magenta contour bleeding while preserving alpha
    const isRing1Contour = (nx, ny) => {
      const nIdx = ny * width + nx;
      return !visited[nIdx] && out[nIdx * 4 + 3] > 0 && hasClearedNeighbor4(nx, ny);
    };
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const idx = y * width + x;
        if (visited[idx] || hasClearedNeighbor4(x, y)) continue;
        const o = idx * 4;
        if (out[o + 3] === 0) continue;
        const nearRing1 =
          (x > 0 && isRing1Contour(x - 1, y)) ||
          (x + 1 < width && isRing1Contour(x + 1, y)) ||
          (y > 0 && isRing1Contour(x, y - 1)) ||
          (y + 1 < height && isRing1Contour(x, y + 1));
        if (!nearRing1) continue;
        const r = out[o];
        const g = out[o + 1];
        const b = out[o + 2];
        const mGap = Math.min(r, b) - g;
        if (mGap >= 50 && Math.abs(r - b) <= 45) {
          const cap = clampByte(g + Math.min(14, Math.round(mGap * 0.12)));
          out[o] = Math.min(r, cap);
          out[o + 2] = Math.min(b, cap);
        }
      }
    }
  }

  return out;
}

function collectValleyBoundarySeeds(rgbaBuffer, width, height, segments, bgColor, bgTolerance) {
  if (!bgColor) return [];
  const [bgR, bgG, bgB] = bgColor;
  const strictTol = Math.min(bgTolerance, 42);
  const seeds = [];
  for (const { x0, y0, x1, y1 } of segments) {
    if (x1 <= x0 || y1 <= y0) continue;
    for (let x = x0; x < x1; x += 1) {
      for (const y of [y0, y1 - 1]) {
        const o = (y * width + x) * 4;
        if (rgbaBuffer[o + 3] >= 16 && rgbDist(rgbaBuffer[o], rgbaBuffer[o + 1], rgbaBuffer[o + 2], bgR, bgG, bgB) <= strictTol) {
          seeds.push([x, y]);
        }
      }
    }
    for (let y = y0; y < y1; y += 1) {
      for (const x of [x0, x1 - 1]) {
        const o = (y * width + x) * 4;
        if (rgbaBuffer[o + 3] >= 16 && rgbDist(rgbaBuffer[o], rgbaBuffer[o + 1], rgbaBuffer[o + 2], bgR, bgG, bgB) <= strictTol) {
          seeds.push([x, y]);
        }
      }
    }
  }
  return seeds;
}

function splitAxisIntoSegments(density, start, end, count) {
  if (count <= 1) {
    let minP = end;
    let maxP = start - 1;
    for (let p = start; p < end; p += 1) {
      if (density[p] > 0) {
        if (p < minP) minP = p;
        if (p > maxP) maxP = p;
      }
    }
    return minP <= maxP ? [{ start: minP, end: maxP + 1 }] : [{ start, end }];
  }

  const runs = [];
  let inRun = false;
  let runStart = start;
  for (let p = start; p < end; p += 1) {
    if (density[p] > 0 && !inRun) {
      inRun = true;
      runStart = p;
    } else if (density[p] === 0 && inRun) {
      inRun = false;
      runs.push({ start: runStart, end: p });
    }
  }
  if (inRun) runs.push({ start: runStart, end });

  if (runs.length === 0) {
    return Array.from({ length: count }, (_, i) => ({
      start: start + Math.round((i * (end - start)) / count),
      end: start + Math.round(((i + 1) * (end - start)) / count),
    }));
  }

  const firstFg = runs[0].start;
  const lastFg = runs[runs.length - 1].end;
  const fullSpan = Math.max(1, end - start);
  const fullNominal = fullSpan / count;
  const leadingEmpty = firstFg - start;
  const trailingEmpty = end - lastFg;

  // Keep leading/trailing empty span in bounds only when an entire end cell looks missing
  const activeStart = leadingEmpty >= 0.75 * fullNominal ? start : firstFg;
  const activeEnd = trailingEmpty >= 0.75 * fullNominal ? end : lastFg;
  const activeSpan = Math.max(1, activeEnd - activeStart);
  const nominalCell = activeSpan / count;

  const gaps = [];
  if (activeStart < firstFg) {
    gaps.push({
      start: activeStart,
      end: firstFg,
      width: firstFg - activeStart,
      mid: Math.floor((activeStart + firstFg) / 2),
      isOuter: true,
    });
  }
  for (let i = 0; i < runs.length - 1; i += 1) {
    const gs = runs[i].end;
    const ge = runs[i + 1].start;
    gaps.push({
      start: gs,
      end: ge,
      width: ge - gs,
      mid: Math.floor((gs + ge) / 2),
      isOuter: false,
    });
  }
  if (lastFg < activeEnd) {
    gaps.push({
      start: lastFg,
      end: activeEnd,
      width: activeEnd - lastFg,
      mid: Math.floor((lastFg + activeEnd) / 2),
      isOuter: true,
    });
  }

  // Case A: Exact number of non-oversized zero gaps (or outer gaps matching missing ends)
  const hasOversizedEmptyGap = gaps.some((g) => g.width >= 1.1 * nominalCell);
  const maxRunWidth = runs.reduce((m, r) => Math.max(m, r.end - r.start), 0);

  // When fewer blobs exist than target count AND there is an oversized empty gap without merged blobs,
  // subdivide empty gaps along nominal slots so missing cells stay cleanly empty.
  if (runs.length < count && (hasOversizedEmptyGap || maxRunWidth <= 1.25 * nominalCell)) {
    const cuts = [];
    for (const g of gaps) {
      if (g.width >= 1.05 * nominalCell) {
        const extraCuts = Math.max(1, Math.round(g.width / nominalCell));
        for (let k = 1; k <= extraCuts; k += 1) {
          cuts.push(Math.round(g.start + (k * g.width) / (extraCuts + 1)));
        }
      } else if (!g.isOuter) {
        cuts.push(g.mid);
      }
    }
    if (cuts.length >= count - 1) {
      const chosenCuts = cuts.slice(0, count - 1).sort((a, b) => a - b);
      const out = [];
      let prev = activeStart;
      for (const c of chosenCuts) {
        out.push({ start: prev, end: c });
        prev = c;
      }
      out.push({ start: prev, end: activeEnd });
      return out;
    }
  }

  const interiorGaps = gaps.filter((g) => !g.isOuter);
  if (interiorGaps.length === count - 1 && !hasOversizedEmptyGap) {
    const out = [];
    let prev = activeStart;
    for (const g of interiorGaps) {
      out.push({ start: prev, end: g.mid });
      prev = g.mid;
    }
    out.push({ start: prev, end: activeEnd });
    return out;
  }

  // Case B: Extra interior zero-density gaps (e.g. disconnected accent within an icon) -> DP choose count-1 cuts
  if (interiorGaps.length > count - 1) {
    const cutsCount = count - 1;
    const prefixMass = new Int32Array(activeSpan + 1);
    for (let p = activeStart; p < activeEnd; p += 1) {
      prefixMass[p - activeStart + 1] = prefixMass[p - activeStart] + density[p];
    }
    const massBetween = (a, b) => prefixMass[Math.max(0, b - activeStart)] - prefixMass[Math.max(0, a - activeStart)];

    const solveDp = (minSegW) => {
      const G = interiorGaps.length;
      const negInf = -1e15;
      const dp = Array.from({ length: cutsCount }, () => new Float64Array(G).fill(negInf));
      const parent = Array.from({ length: cutsCount }, () => new Int32Array(G).fill(-1));

      for (let i = 0; i < G; i += 1) {
        const g = interiorGaps[i];
        const segW = g.mid - activeStart;
        if (segW >= minSegW && massBetween(activeStart, g.mid) > 0) {
          const nom = activeStart + nominalCell;
          dp[0][i] = Math.min(g.width, 48) * 12 - Math.abs(g.mid - nom) * 0.05;
        }
      }

      for (let k = 1; k < cutsCount; k += 1) {
        const nom = activeStart + (k + 1) * nominalCell;
        for (let i = k; i < G; i += 1) {
          const gi = interiorGaps[i];
          const gapScore = Math.min(gi.width, 48) * 12 - Math.abs(gi.mid - nom) * 0.05;
          for (let j = k - 1; j < i; j += 1) {
            if (dp[k - 1][j] <= negInf / 2) continue;
            const gj = interiorGaps[j];
            if (gi.mid - gj.mid < minSegW || massBetween(gj.mid, gi.mid) <= 0) continue;
            const cand = dp[k - 1][j] + gapScore;
            if (cand > dp[k][i]) {
              dp[k][i] = cand;
              parent[k][i] = j;
            }
          }
        }
      }

      let bestEnd = -1;
      let bestScore = negInf;
      for (let i = cutsCount - 1; i < G; i += 1) {
        if (dp[cutsCount - 1][i] <= negInf / 2) continue;
        const gi = interiorGaps[i];
        if (activeEnd - gi.mid < minSegW || massBetween(gi.mid, activeEnd) <= 0) continue;
        if (dp[cutsCount - 1][i] > bestScore) {
          bestScore = dp[cutsCount - 1][i];
          bestEnd = i;
        }
      }
      if (bestEnd === -1) return null;

      const chosen = new Array(cutsCount);
      let cur = bestEnd;
      for (let k = cutsCount - 1; k >= 0; k -= 1) {
        chosen[k] = interiorGaps[cur].mid;
        cur = parent[k][cur];
      }
      const out = [];
      let prev = activeStart;
      for (const c of chosen) {
        out.push({ start: prev, end: c });
        prev = c;
      }
      out.push({ start: prev, end: activeEnd });
      return out;
    };

    const dpRes = solveDp(Math.max(8, Math.floor(nominalCell * 0.16))) || solveDp(4);
    if (dpRes) return dpRes;
  }

  // Case C: Fewer interior zero gaps than count-1 -> start from existing interior gaps and split merged blobs at lowest-density valleys
  const segments = [];
  let prev = activeStart;
  for (const g of interiorGaps) {
    segments.push({ start: prev, end: g.mid });
    prev = g.mid;
  }
  segments.push({ start: prev, end: activeEnd });

  while (segments.length < count) {
    let splitIdx = -1;
    let bestWidth = -1;
    for (let i = 0; i < segments.length; i += 1) {
      const w = segments[i].end - segments[i].start;
      if (w > bestWidth) {
        bestWidth = w;
        splitIdx = i;
      }
    }
    const target = segments[splitIdx];
    const segW = target.end - target.start;
    if (segW < 8) break;

    const margin = Math.max(4, Math.min(Math.floor(segW * 0.25), Math.round(segW * 0.28)));
    const searchStart = target.start + margin;
    const searchEnd = target.end - margin;
    const segMid = Math.floor((target.start + target.end) / 2);

    let bestCut = segMid;
    let bestCost = Infinity;
    for (let p = searchStart; p <= searchEnd; p += 1) {
      const cost = density[p] * 1000 + Math.abs(p - segMid);
      if (cost < bestCost) {
        bestCost = cost;
        bestCut = p;
      }
    }
    segments.splice(splitIdx, 1, { start: target.start, end: bestCut }, { start: bestCut, end: target.end });
  }

  return segments;
}

function segmentGridCells(cleanedRgba, width, height, cols, rows) {
  const globalBbox = findAlphaBbox(cleanedRgba, width, 0, 0, width, height, 16);
  if (!globalBbox) {
    return Array.from({ length: cols * rows }, () => ({ x0: 0, y0: 0, x1: 0, y1: 0 }));
  }

  const gx0 = globalBbox.minX;
  const gx1 = globalBbox.maxX + 1;
  const gy0 = globalBbox.minY;
  const gy1 = globalBbox.maxY + 1;

  const rowDensity = new Int32Array(height);
  for (let y = gy0; y < gy1; y += 1) {
    let c = 0;
    for (let x = gx0; x < gx1; x += 1) {
      if (cleanedRgba[(y * width + x) * 4 + 3] >= 16) c += 1;
    }
    rowDensity[y] = c;
  }

  const rowBands = splitAxisIntoSegments(rowDensity, gy0, gy1, rows);
  const cells = [];

  for (let r = 0; r < rows; r += 1) {
    const band = rowBands[r] || { start: gy0, end: gy1 };
    const colDensity = new Int32Array(width);
    for (let y = band.start; y < band.end; y += 1) {
      for (let x = gx0; x < gx1; x += 1) {
        if (cleanedRgba[(y * width + x) * 4 + 3] >= 16) colDensity[x] += 1;
      }
    }
    const colSegs = splitAxisIntoSegments(colDensity, gx0, gx1, cols);
    for (let c = 0; c < cols; c += 1) {
      const seg = colSegs[c] || { start: gx0, end: gx1 };
      cells.push({
        x0: seg.start,
        y0: band.start,
        x1: seg.end,
        y1: band.end,
      });
    }
  }
  return cells;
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

const DEFAULT_PIXEL_ART_QUALITY_CASCADE = Object.freeze([100, 92, 84, 76, 66, 55, 42, 30, 20, 14, 10, 6, 4, 3, 2, 1]);

async function writePngWithinBudget(sharpInstanceFactory, outputPng, maxBytes = null, options = {}) {
  fs.mkdirSync(path.dirname(outputPng), { recursive: true });
  const {
    preferPalette = true,
    pixelArt = false,
    qualityCascade = DEFAULT_PIXEL_ART_QUALITY_CASCADE,
  } = options;
  const attempts = pixelArt
    ? [
        { compressionLevel: 9, palette: false, effort: 8 },
        ...qualityCascade.map((quality) => ({
          compressionLevel: 9,
          palette: true,
          dither: 0,
          effort: 9,
          quality,
        })),
      ]
    : preferPalette
      ? [
          { compressionLevel: 9, palette: true, quality: 95, effort: 8, dither: 0.5 },
          { compressionLevel: 9, palette: true, quality: 88, effort: 9, dither: 0.4, colours: 256 },
          { compressionLevel: 9, palette: true, quality: 80, effort: 9, dither: 0.3, colours: 192 },
          { compressionLevel: 9, palette: true, quality: 72, effort: 10, dither: 0.25, colours: 128 },
          { compressionLevel: 9, palette: true, quality: 65, effort: 10, dither: 0.2, colours: 96 },
          { compressionLevel: 9, palette: true, quality: 55, effort: 10, dither: 0.2, colours: 64 },
        ]
      : [
          { compressionLevel: 9, palette: false, effort: 8 },
          { compressionLevel: 9, palette: true, quality: 92, effort: 9, dither: 0.4, colours: 256 },
          { compressionLevel: 9, palette: true, quality: 82, effort: 9, dither: 0.3, colours: 192 },
          { compressionLevel: 9, palette: true, quality: 72, effort: 10, dither: 0.25, colours: 128 },
          { compressionLevel: 9, palette: true, quality: 64, effort: 10, dither: 0.2, colours: 96 },
          { compressionLevel: 9, palette: true, quality: 55, effort: 10, dither: 0.2, colours: 64 },
        ];

  let smallestBytes = Infinity;
  for (const cfg of attempts) {
    const buf = await sharpInstanceFactory().png(cfg).toBuffer();
    if (buf.length < smallestBytes) smallestBytes = buf.length;
    if (!maxBytes || buf.length <= maxBytes) {
      fs.writeFileSync(outputPng, buf);
      return buf.length;
    }
  }
  throw new Error(`PNG output ${outputPng} exceeds byte budget (${smallestBytes} > ${maxBytes} bytes)`);
}

function isExactIntegerScale(srcW, srcH, dstW, dstH) {
  if (srcW === dstW && srcH === dstH) return true;
  if (srcW >= dstW && srcH >= dstH && srcW % dstW === 0 && srcH % dstH === 0) {
    return (srcW / dstW) === (srcH / dstH);
  }
  if (dstW >= srcW && dstH >= srcH && dstW % srcW === 0 && dstH % srcH === 0) {
    return (dstW / srcW) === (dstH / srcH);
  }
  return false;
}

async function extractCoverRgbBuffer({
  inputPath,
  width,
  height,
  verticalBias = 0.5,
  flattenBg = DEFAULT_CHARCOAL_BG,
  pixelArt = true,
}) {
  const meta = await sharp(inputPath).metadata();
  const srcW = meta.width;
  const srcH = meta.height;
  if (!srcW || !srcH) {
    throw new Error(`Unable to read image dimensions for ${inputPath}`);
  }

  const srcRatio = srcW / srcH;
  const dstRatio = width / height;
  let left = 0;
  let top = 0;
  let cropW = srcW;
  let cropH = srcH;

  if (Math.abs(srcRatio - dstRatio) > 1e-6) {
    if (srcRatio > dstRatio) {
      cropH = srcH;
      cropW = Math.max(1, Math.min(srcW, Math.round(srcH * dstRatio)));
      left = Math.floor((srcW - cropW) / 2);
    } else {
      cropW = srcW;
      cropH = Math.max(1, Math.min(srcH, Math.round(srcW / dstRatio)));
      const bias = Math.max(0, Math.min(1, verticalBias));
      top = Math.max(0, Math.min(srcH - cropH, Math.round((srcH - cropH) * bias)));
    }
  }

  let pipeline = sharp(inputPath);
  if (meta.hasAlpha) {
    pipeline = pipeline.flatten({ background: flattenBg });
  }
  if (left !== 0 || top !== 0 || cropW !== srcW || cropH !== srcH) {
    pipeline = pipeline.extract({ left, top, width: cropW, height: cropH });
  }
  if (cropW !== width || cropH !== height) {
    const kernel = pixelArt && isExactIntegerScale(cropW, cropH, width, height) ? 'nearest' : 'mitchell';
    pipeline = pipeline.resize(width, height, { kernel });
  }

  const { data, info } = await pipeline
    .toColorspace('srgb')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (info.channels === 3) {
    return data;
  }
  if (info.channels === 1) {
    const rgb = Buffer.alloc(width * height * 3);
    for (let i = 0; i < width * height; i += 1) {
      const v = data[i];
      rgb[i * 3] = v;
      rgb[i * 3 + 1] = v;
      rgb[i * 3 + 2] = v;
    }
    return rgb;
  }
  throw new Error(`Unexpected channel count ${info.channels} while decoding ${inputPath}`);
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

  const { data: resizedBuf, info } = await sharp(cropBuf, {
    raw: { width: bbox.bw, height: bbox.bh, channels: 4 },
  })
    .resize(scaledW, scaledH, { kernel: 'mitchell' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < resizedBuf.length; i += 4) {
    const a = resizedBuf[i + 3];
    if (a < 18) {
      resizedBuf[i] = 0;
      resizedBuf[i + 1] = 0;
      resizedBuf[i + 2] = 0;
      resizedBuf[i + 3] = 0;
    } else if (a < 220) {
      const r = resizedBuf[i];
      const g = resizedBuf[i + 1];
      const b = resizedBuf[i + 2];
      if (Math.min(r, b) - g >= 40 && Math.abs(r - b) <= 50) {
        const cap = clampByte(g + 16);
        resizedBuf[i] = Math.min(r, cap);
        resizedBuf[i + 2] = Math.min(b, cap);
      }
    }
  }

  return { data: resizedBuf, info };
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
  let cleaned = removeChromaKeyBfs(raw, info.width, info.height, { bgTolerance, bgColor });
  const cellRegions = segmentGridCells(cleaned, info.width, info.height, cols, rows);

  // Seed only along verified valley cut edges matching strict bgColor to clear any trapped inner pockets
  const extraSeeds = collectValleyBoundarySeeds(raw, info.width, info.height, cellRegions, bgColor, bgTolerance);
  if (extraSeeds.length > 0) {
    cleaned = removeChromaKeyBfs(raw, info.width, info.height, { bgTolerance, bgColor, extraSeeds });
  }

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
    if (!bbox) {
      throw new Error(`packGridAtlas: cell "${key}" (col=${col}, row=${row}) is empty after chroma-key removal`);
    }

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
    { preferPalette: false },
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
    size,
    width,
    height,
    mode,
    bgTolerance = 55,
    verticalBias = 0.18,
    maxBytes = 180 * 1024,
  } = opts || {};

  if (!inputPath || !outputPng) {
    throw new Error('cleanPortrait requires inputPath and outputPng');
  }

  let resolvedMode;
  if (mode !== undefined) {
    if (!VALID_PORTRAIT_MODES.has(mode)) {
      throw new Error(`Unsupported cleanPortrait mode "${mode}" (expected "charcoal-frame" or "chroma-key")`);
    }
    resolvedMode = mode;
  } else if (size !== undefined && width === undefined && height === undefined) {
    // Legacy compatibility: cleanPortrait({ inputPath, outputPng, size: 512 }) uses chroma-key
    resolvedMode = 'chroma-key';
  } else {
    resolvedMode = 'charcoal-frame';
  }

  if (resolvedMode === 'charcoal-frame') {
    const outW = width ?? 480;
    const outH = height ?? 640;
    const rawRgb = await extractCoverRgbBuffer({
      inputPath,
      width: outW,
      height: outH,
      verticalBias,
      flattenBg: DEFAULT_CHARCOAL_BG,
      pixelArt: true,
    });
    const bytes = await writePngWithinBudget(
      () => sharp(rawRgb, { raw: { width: outW, height: outH, channels: 3 } }),
      outputPng,
      maxBytes,
      { pixelArt: true, qualityCascade: DEFAULT_PIXEL_ART_QUALITY_CASCADE },
    );
    return { width: outW, height: outH, bytes, mode: 'charcoal-frame' };
  }

  const outSize = size ?? 512;
  const { data: raw, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const cleaned = removeChromaKeyBfs(raw, info.width, info.height, { bgTolerance });
  const bbox = findAlphaBbox(cleaned, info.width, 0, 0, info.width, info.height, 16);
  const canvas = Buffer.alloc(outSize * outSize * 4, 0);

  if (bbox) {
    const maxW = Math.round(outSize * 0.84);
    const maxH = Math.round(outSize * 0.88);
    const { data: resizedBuf, info: resInfo } = await fitCropIntoCanvas(
      cleaned,
      info.width,
      bbox,
      maxW,
      maxH,
    );

    const topMargin = Math.round(outSize * 0.05);
    const bottomMargin = Math.round(outSize * 0.04);
    const destX = Math.floor((outSize - resInfo.width) / 2);
    const idealY = Math.round((outSize - resInfo.height) * 0.55);
    const destY = Math.max(topMargin, Math.min(outSize - bottomMargin - resInfo.height, idealY));
    blitRgba(resizedBuf, resInfo.width, resInfo.height, canvas, outSize, outSize, destX, destY);
  }

  const bytes = await writePngWithinBudget(
    () => sharp(canvas, { raw: { width: outSize, height: outSize, channels: 4 } }),
    outputPng,
    maxBytes,
    { preferPalette: false },
  );

  return { width: outSize, height: outSize, bytes, mode: 'chroma-key' };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function normalizeUiSlices(slices, cleanedRgba, srcW, srcH, dstW, dstH, cols, rows) {
  if (!slices) {
    const cellRegions = segmentGridCells(cleanedRgba, srcW, srcH, cols, rows);
    const out = [];
    for (let i = 0; i < UI_SLICE_KEYS.length; i += 1) {
      const key = UI_SLICE_KEYS[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const srcRect = cellRegions[i] || { x0: 0, y0: 0, x1: 0, y1: 0 };
      out.push({
        key,
        srcRect,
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

  const autoKeys = [];
  const explicitSlots = [];
  for (const [key, spec] of entries) {
    const hasDst = spec && [spec.x, spec.y, spec.w, spec.h].every((v) => typeof v === 'number' && Number.isFinite(v));
    if (hasDst) {
      explicitSlots.push({
        x: Math.max(0, Math.round(Number(spec.x))),
        y: Math.max(0, Math.round(Number(spec.y))),
        w: Math.max(1, Math.round(Number(spec.w))),
        h: Math.max(1, Math.round(Number(spec.h))),
      });
    } else {
      autoKeys.push(key);
    }
  }

  const autoSlotMap = new Map();
  if (autoKeys.length > 0) {
    const n = autoKeys.length;
    const autoCols = Math.max(1, Math.min(n, Math.ceil(Math.sqrt((n * dstW) / Math.max(1, dstH)))));
    const autoRows = Math.ceil(n / autoCols);
    if (explicitSlots.length === 0) {
      for (let i = 0; i < n; i += 1) {
        const col = i % autoCols;
        const row = Math.floor(i / autoCols);
        autoSlotMap.set(autoKeys[i], {
          x: Math.round((col * dstW) / autoCols),
          y: Math.round((row * dstH) / autoRows),
          w: Math.round(((col + 1) * dstW) / autoCols) - Math.round((col * dstW) / autoCols),
          h: Math.round(((row + 1) * dstH) / autoRows) - Math.round((row * dstH) / autoRows),
        });
      }
    } else {
      // Shelf/grid search for non-overlapping slots around explicit rects
      const cellW = Math.max(32, Math.floor(dstW / autoCols));
      const cellH = Math.max(32, Math.floor(dstH / Math.max(autoRows, 2)));
      const occupied = [...explicitSlots];
      for (const k of autoKeys) {
        let placed = null;
        for (let sy = 0; sy + cellH <= dstH && !placed; sy += Math.max(16, Math.floor(cellH / 2))) {
          for (let sx = 0; sx + cellW <= dstW && !placed; sx += Math.max(16, Math.floor(cellW / 2))) {
            const cand = { x: sx, y: sy, w: cellW, h: cellH };
            if (!occupied.some((occ) => rectsOverlap(occ, cand))) {
              placed = cand;
              occupied.push(cand);
            }
          }
        }
        if (!placed) {
          throw new Error(`packUiAtlas: unable to allocate non-overlapping destination slot for "${k}"`);
        }
        autoSlotMap.set(k, placed);
      }
    }
  }

  return entries.map(([key, spec]) => {
    const autoSlot = autoSlotMap.get(key);
    const dstSlot = autoSlot || {
      x: Math.max(0, Math.round(Number(spec.x))),
      y: Math.max(0, Math.round(Number(spec.y))),
      w: Math.max(1, Math.round(Number(spec.w))),
      h: Math.max(1, Math.round(Number(spec.h))),
    };
    const srcObj = spec?.src && typeof spec.src === 'object' ? spec.src : null;
    const rawSx = srcObj?.x ?? spec?.srcX ?? spec?.sx;
    const rawSy = srcObj?.y ?? spec?.srcY ?? spec?.sy;
    const rawSw = srcObj?.w ?? spec?.srcW ?? spec?.sw;
    const rawSh = srcObj?.h ?? spec?.srcH ?? spec?.sh;

    const sx = Number(rawSx ?? Math.round(dstSlot.x * scaleX));
    const sy = Number(rawSy ?? Math.round(dstSlot.y * scaleY));
    const sw = Number(rawSw ?? Math.round(dstSlot.w * scaleX));
    const sh = Number(rawSh ?? Math.round(dstSlot.h * scaleY));
    return {
      key,
      srcRect: {
        x0: Math.max(0, sx),
        y0: Math.max(0, sy),
        x1: Math.min(srcW, sx + sw),
        y1: Math.min(srcH, sy + sh),
      },
      dstSlot,
      nineSliceRatios: spec?.nineSliceRatios || DEFAULT_UI_NINE_SLICE_RATIOS[key] || null,
      nineSlicePx: spec?.nineSlice || null,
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

  const bgColor = detectBorderBgColor(raw, info.width, info.height);
  let cleaned = removeChromaKeyBfs(raw, info.width, info.height, { bgTolerance, bgColor });
  const normalized = normalizeUiSlices(slices, cleaned, info.width, info.height, width, height, cols, rows);
  const extraSeeds = collectValleyBoundarySeeds(
    raw,
    info.width,
    info.height,
    normalized.map((s) => s.srcRect),
    bgColor,
    bgTolerance,
  );
  if (extraSeeds.length > 0) {
    cleaned = removeChromaKeyBfs(raw, info.width, info.height, { bgTolerance, bgColor, extraSeeds });
  }

  const canvas = Buffer.alloc(width * height * 4, 0);
  const frames = {};
  const nineSlice = {};

  for (const item of normalized) {
    const { key, srcRect, dstSlot, nineSliceRatios, nineSlicePx } = item;
    const bbox = findAlphaBbox(cleaned, info.width, srcRect.x0, srcRect.y0, srcRect.x1, srcRect.y1, 16);
    const maxW = Math.max(8, dstSlot.w - 2 * padPx);
    const maxH = Math.max(8, dstSlot.h - 2 * padPx);

    if (!bbox) {
      throw new Error(`packUiAtlas: UI slice "${key}" is empty after chroma-key removal`);
    }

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
    { preferPalette: false },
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
 * Cover-resize and compress an event illustration banner to 1024x576 <= 400 KB (pixel-art mode by default).
 * @param {object} opts
 * @returns {Promise<{ width: number, height: number, bytes: number }>}
 */
export async function packEventBanner(opts) {
  const {
    inputPath,
    outputPng,
    width = 1024,
    height = 576,
    maxBytes = 400 * 1024,
    pixelArt = true,
  } = opts || {};

  if (!inputPath || !outputPng) {
    throw new Error('packEventBanner requires inputPath and outputPng');
  }
  if (!pixelArt) {
    return packCoverImage({ inputPath, outputPng, width, height, maxBytes });
  }
  const rawRgb = await extractCoverRgbBuffer({
    inputPath,
    width,
    height,
    verticalBias: 0.5,
    flattenBg: { r: 0, g: 0, b: 0 },
    pixelArt: true,
  });
  const bytes = await writePngWithinBudget(
    () => sharp(rawRgb, { raw: { width, height, channels: 3 } }),
    outputPng,
    maxBytes,
    { pixelArt: true, qualityCascade: DEFAULT_PIXEL_ART_QUALITY_CASCADE },
  );
  return { width, height, bytes };
}

function isValidPngFile(filePath) {
  if (!fs.existsSync(filePath)) return false;
  let fd;
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size < 33) return false;
    const head = Buffer.alloc(8);
    fd = fs.openSync(filePath, 'r');
    const bytesRead = fs.readSync(fd, head, 0, 8, 0);
    return bytesRead === 8 && head.equals(PNG_SIGNATURE);
  } catch {
    return false;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/**
 * Write or update assets/events/manifest.json containing every valid PNG present in eventsDir,
 * sorted strictly in canonical EVENT_ILLUSTRATION_KEYS order.
 * @param {string} eventsDir
 * @param {string} manifestOut
 * @returns {{ version: number, available: string[] }}
 */
export function writeEventsManifest(eventsDir, manifestOut) {
  const available = EVENT_ILLUSTRATION_KEYS.filter((key) =>
    isValidPngFile(path.join(eventsDir, `${key}.png`)),
  );
  const payload = { version: 6, available };
  fs.mkdirSync(path.dirname(manifestOut), { recursive: true });
  fs.writeFileSync(manifestOut, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

function resolveRawWithFallback(subDir, flatDir, stem) {
  return resolveRawInput(subDir, stem) || resolveRawInput(flatDir, stem);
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

async function runEventsBatch(rawDir, outDir, { batches = null, manifestOut = null } = {}) {
  const srcDir = path.join(rawDir, 'events');
  const dstDir = path.join(outDir, 'events');
  const missing = [];
  let count = 0;

  if (Array.isArray(batches) && batches.length === 0) {
    throw new Error('runEventsBatch received empty --batch filter (expected event categories)');
  }
  const batchSet = batches ? new Set(batches) : null;
  const targetKeys = batchSet
    ? EVENT_ILLUSTRATION_KEYS.filter((key) => batchSet.has(key.slice(0, key.indexOf('_'))))
    : EVENT_ILLUSTRATION_KEYS;

  for (const key of targetKeys) {
    const rawPath = resolveRawWithFallback(srcDir, rawDir, key);
    if (!rawPath) {
      missing.push(path.join(srcDir, `${key}.{png,jpg,webp}`));
      continue;
    }
    await packEventBanner({
      inputPath: rawPath,
      outputPng: path.join(dstDir, `${key}.png`),
    });
    count += 1;
  }
  let manifestCount = null;
  if (manifestOut) {
    const manifest = writeEventsManifest(dstDir, manifestOut);
    manifestCount = manifest.available.length;
  }
  return { count, missing, manifestCount };
}

async function runMapBatch(rawDir, outDir) {
  const srcDir = path.join(rawDir, 'map');
  const dstDir = path.join(outDir, 'map');
  const rawPath = resolveRawWithFallback(srcDir, rawDir, 'world_blur_dq');
  if (!rawPath) {
    return { count: 0, missing: [path.join(srcDir, 'world_blur_dq.{png,jpg,webp}')] };
  }
  await packWorldMap({
    inputPath: rawPath,
    outputPng: path.join(dstDir, 'world_blur_dq.png'),
  });
  return { count: 1, missing: [] };
}

async function runOfficialsBatch(rawDir, outDir, { mode = 'charcoal-frame' } = {}) {
  const srcDir = path.join(rawDir, 'officials');
  const dstDir = path.join(outDir, 'officials');
  const missing = [];
  let count = 0;

  for (const role of OFFICIAL_ROLES) {
    for (const variant of OFFICIAL_VARIANTS) {
      const stem = `${role}_${variant}`;
      const rawPath = resolveRawWithFallback(srcDir, rawDir, stem);
      if (!rawPath) {
        missing.push(path.join(srcDir, `${stem}.{png,jpg,webp}`));
        continue;
      }
      if (mode === 'chroma-key') {
        await cleanPortrait({
          inputPath: rawPath,
          outputPng: path.join(dstDir, `${stem}.png`),
          mode: 'chroma-key',
          size: 512,
        });
      } else {
        await cleanPortrait({
          inputPath: rawPath,
          outputPng: path.join(dstDir, `${stem}.png`),
          mode: 'charcoal-frame',
          width: 480,
          height: 640,
          maxBytes: 180 * 1024,
        });
      }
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

function readFlagValue(argv, index, flagName) {
  const arg = argv[index];
  if (arg.startsWith(`${flagName}=`)) {
    const value = arg.slice(flagName.length + 1);
    if (value.trim() === '') {
      return { error: `Empty value for ${flagName}` };
    }
    return { value, nextIndex: index };
  }
  if (index + 1 >= argv.length) {
    return { error: `Missing value for ${flagName}` };
  }
  const value = argv[index + 1];
  if (value.trim() === '') {
    return { error: `Empty value for ${flagName}` };
  }
  return { value, nextIndex: index + 1 };
}

function parseCliArgs(argv) {
  const opts = {
    events: false,
    map: false,
    officials: false,
    atlases: false,
    rawDir: DEFAULT_RAW_DIR,
    outDir: DEFAULT_OUT_DIR,
    mode: 'charcoal-frame',
    batches: null,
    manifestOut: null,
    promptsPath: null,
  };
  let sawBatchFlag = false;
  let sawOfficialsBatch = false;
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
    } else if (arg === '--only' || arg.startsWith('--only=')) {
      const res = readFlagValue(argv, i, '--only');
      if (res.error) return res;
      i = res.nextIndex;
      const tokens = res.value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (tokens.length === 0) {
        return { error: 'Empty --only filter (expected officials, events, map, atlases)' };
      }
      for (const tok of tokens) {
        if (!VALID_ONLY_TARGETS.has(tok)) {
          return { error: `Unsupported --only target "${tok}" (expected officials, events, map, atlases)` };
        }
        opts[tok] = true;
      }
    } else if (arg === '--batch' || arg.startsWith('--batch=')) {
      const res = readFlagValue(argv, i, '--batch');
      if (res.error) return res;
      i = res.nextIndex;
      const tokens = res.value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (tokens.length === 0) {
        return { error: `Empty --batch filter (expected ${EVENT_CATEGORIES.join(', ')})` };
      }
      sawBatchFlag = true;
      const eventCats = [];
      for (const tok of tokens) {
        if (tok === 'officials') {
          sawOfficialsBatch = true;
          continue;
        }
        if (!VALID_EVENT_CATEGORY_SET.has(tok)) {
          return { error: `Unsupported --batch category "${tok}" (expected ${EVENT_CATEGORIES.join(', ')})` };
        }
        if (!eventCats.includes(tok)) eventCats.push(tok);
      }
      opts.batches = opts.batches ? [...new Set([...opts.batches, ...eventCats])] : eventCats;
    } else if (arg === '--mode' || arg.startsWith('--mode=')) {
      const res = readFlagValue(argv, i, '--mode');
      if (res.error) return res;
      i = res.nextIndex;
      const modeVal = res.value.trim().toLowerCase();
      if (!VALID_PORTRAIT_MODES.has(modeVal)) {
        return { error: `Unsupported --mode "${modeVal}" (expected charcoal-frame or chroma-key)` };
      }
      opts.mode = modeVal;
    } else if (arg === '--manifest-out' || arg.startsWith('--manifest-out=')) {
      const res = readFlagValue(argv, i, '--manifest-out');
      if (res.error) return res;
      i = res.nextIndex;
      opts.manifestOut = path.resolve(res.value);
    } else if (arg === '--prompts' || arg.startsWith('--prompts=')) {
      const res = readFlagValue(argv, i, '--prompts');
      if (res.error) return res;
      i = res.nextIndex;
      opts.promptsPath = path.resolve(res.value);
    } else if (arg === '--raw-dir' || arg.startsWith('--raw-dir=')) {
      const res = readFlagValue(argv, i, '--raw-dir');
      if (res.error) return res;
      i = res.nextIndex;
      opts.rawDir = path.resolve(res.value);
    } else if (arg === '--out-dir' || arg.startsWith('--out-dir=')) {
      const res = readFlagValue(argv, i, '--out-dir');
      if (res.error) return res;
      i = res.nextIndex;
      opts.outDir = path.resolve(res.value);
    } else {
      return { error: `Unknown argument: ${arg}` };
    }
  }
  if (!opts.events && !opts.map && !opts.officials && !opts.atlases) {
    return { error: 'Specify at least one target: --only, --events, --map, --officials, --atlases, or --all' };
  }
  if (sawOfficialsBatch && !opts.officials) {
    return {
      error: `Invalid --batch "officials" without officials target (expected event categories: ${EVENT_CATEGORIES.join(', ')})`,
    };
  }
  if (opts.events && sawBatchFlag && (!opts.batches || opts.batches.length === 0)) {
    return {
      error: `Invalid --batch filter for events target: contains no event categories (expected ${EVENT_CATEGORIES.join(', ')})`,
    };
  }
  return opts;
}

export async function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.error) {
    console.error(`[pack_atlas] ${parsed.error}`);
    return 1;
  }

  if (parsed.promptsPath) {
    if (!fs.existsSync(parsed.promptsPath)) {
      console.error(`[pack_atlas] Prompts file not found: ${parsed.promptsPath}`);
      return 1;
    }
    try {
      JSON.parse(fs.readFileSync(parsed.promptsPath, 'utf8'));
    } catch (err) {
      console.error(`[pack_atlas] Invalid prompts JSON ${parsed.promptsPath}: ${err.message}`);
      return 1;
    }
  }

  const missingAll = [];
  const summary = [];

  if (parsed.events) {
    const r = await runEventsBatch(parsed.rawDir, parsed.outDir, {
      batches: parsed.batches,
      manifestOut: parsed.manifestOut,
    });
    const batchTag = parsed.batches && parsed.batches.length > 0 ? `[${parsed.batches.join(',')}]` : '';
    summary.push(`events${batchTag}:${r.count}`);
    if (r.manifestCount !== null) summary.push(`manifest:${r.manifestCount}`);
    missingAll.push(...r.missing);
  }
  if (parsed.map) {
    const r = await runMapBatch(parsed.rawDir, parsed.outDir);
    summary.push(`map:${r.count}`);
    missingAll.push(...r.missing);
  }
  if (parsed.officials) {
    const r = await runOfficialsBatch(parsed.rawDir, parsed.outDir, { mode: parsed.mode });
    summary.push(`officials(${parsed.mode}):${r.count}`);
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
