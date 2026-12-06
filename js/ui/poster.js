/**
 * 1080x1440 vertical share poster builder & PNG exporter.
 * Includes ornamental double border, SVG flag, M2 DQ art vignettes (blurred map backdrop,
 * representative event illustration, cabinet official portrait + sliced mood badge),
 * title + satirical summary, 4 keyword capsules, 100-year spectrum strip, era stamps, and quotes.
 */

import { t, countryName, getLang, getDir, biDiIsolate } from '../i18n/index.js';
import { evaluateEnding } from '../data/endings.js';
import { EVENTS_BY_ID } from '../data/events/index.js';
import { computeOfficialMoods } from '../engine/mood.js';
import { buildCenturyReview } from '../engine/chronicle_review.js';
import {
  getAtlasFrame,
  getAtlasManifest,
  getEventArtUrl,
  getOfficialPortraitUrl,
  getWorldMapUrl,
  isM2ArtLoaded,
  resolveOfficialVariant,
} from './atlas.js';

const PALETTE = Object.freeze({
  bg: '#F5EDD8',
  paper: '#FBF6E9',
  ink: '#1D4E5F',
  inkMuted: '#5A6068',
  gold: '#E8B04B',
  red: '#B3352C',
  mid: '#C9BFA8',
  charcoal: '#26282e',
  frameDark: '#1a2130',
});

const FONT_SANS_STACK = [
  '"Noto Sans"',
  '"IBM Plex Sans"',
  '"Noto Sans CJK SC"',
  '"Noto Sans SC"',
  '"PingFang SC"',
  '"Microsoft YaHei"',
  '"Noto Sans CJK TC"',
  '"Noto Sans TC"',
  '"Noto Sans CJK JP"',
  '"Hiragino Sans"',
  '"Noto Sans CJK KR"',
  '"Malgun Gothic"',
  '"Noto Sans Devanagari"',
  '"Kohinoor Devanagari"',
  '"Noto Sans Arabic"',
  '"Tahoma"',
  '"Geeza Pro"',
  '"Liberation Sans"',
  '"DejaVu Sans"',
  'sans-serif',
].join(',');

const FONT_SERIF_STACK = [
  '"Noto Serif"',
  '"Noto Serif SC"',
  '"Source Han Serif SC"',
  '"Noto Serif CJK SC"',
  '"Noto Serif CJK TC"',
  '"Noto Serif CJK JP"',
  '"Hiragino Mincho ProN"',
  '"Noto Serif CJK KR"',
  '"Noto Serif Devanagari"',
  '"Kohinoor Devanagari"',
  '"Noto Naskh Arabic"',
  '"Noto Sans Arabic"',
  '"Tahoma"',
  '"Geeza Pro"',
  '"Liberation Serif"',
  '"DejaVu Serif"',
  'Georgia',
  'serif',
].join(',');

const FONT_MONO_STACK = [
  '"IBM Plex Mono"',
  '"JetBrains Mono"',
  '"Noto Sans Mono"',
  '"Noto Sans"',
  '"Noto Sans CJK SC"',
  '"Noto Sans Devanagari"',
  '"Noto Sans Arabic"',
  '"DejaVu Sans Mono"',
  '"DejaVu Sans"',
  'monospace',
].join(',');

const LTR_CORE = '(?:[▲▼]\\d+|#\\d+|[A-Za-z0-9$][A-Za-z0-9.,:%$+\\-–—/#]*[A-Za-z0-9%$]|[+-]?\\d+(?:[.,]\\d+)?%?|[A-Za-z0-9])';
const LTR_SPAN_RE = new RegExp(`${LTR_CORE}(?:[ \\t]+(?:[–—\\-][ \\t]+)?${LTR_CORE})*`, 'g');

function makeFont(sizePx, { weight = '400', style = '', family = FONT_SANS_STACK } = {}) {
  const parts = [];
  if (style) parts.push(style);
  if (weight) parts.push(String(weight));
  parts.push(`${Math.round(sizePx)}px`);
  parts.push(family);
  return parts.join(' ');
}

function isolateRtlText(str, isRtl) {
  const raw = String(str ?? '');
  if (!isRtl || !raw || raw.includes('\u2066')) return raw;
  return raw.replace(LTR_SPAN_RE, (m) => biDiIsolate(m));
}

function segmentGraphemes(str) {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return [...seg.segment(str)].map((s) => s.segment);
  }
  return [...str];
}

function roundRect(ctx, px, py, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(px + r, py);
  ctx.arcTo(px + w, py, px + w, py + h, r);
  ctx.arcTo(px + w, py + h, px, py + h, r);
  ctx.arcTo(px, py + h, px, py, r);
  ctx.arcTo(px, py, px + w, py, r);
  ctx.closePath();
}

function parseFontPx(fontStr) {
  const m = String(fontStr || '').match(/(\d+(?:\.\d+)?)px/);
  return m ? Number(m[1]) : 16;
}

function safeMeasureWidth(ctx, text, approxPx) {
  if (typeof ctx.measureText === 'function') {
    const res = ctx.measureText(text);
    if (res && Number.isFinite(res.width)) return res.width;
  }
  const px = approxPx ?? parseFontPx(ctx.font) * 0.62;
  return String(text || '').length * px;
}

function tokenizeForWrap(ctx, raw, maxWidth, approxPx) {
  if (/\s/.test(raw)) {
    const words = raw.split(/\s+/).filter(Boolean);
    const out = [];
    for (const w of words) {
      if (safeMeasureWidth(ctx, w, approxPx) <= maxWidth) {
        out.push(w);
      } else {
        let chunk = '';
        for (const g of segmentGraphemes(w)) {
          const next = chunk + g;
          if (safeMeasureWidth(ctx, next, approxPx) > maxWidth && chunk) {
            out.push(chunk);
            chunk = g;
          } else {
            chunk = next;
          }
        }
        if (chunk) out.push(chunk);
      }
    }
    return { units: out, sep: ' ' };
  }
  return { units: segmentGraphemes(raw), sep: '' };
}

function wrapTextFit(ctx, text, maxWidth, maxLines = 3, approxPx = 16) {
  const raw = String(text || '').trim();
  if (!raw) return { lines: [], truncated: false };
  const { units, sep } = tokenizeForWrap(ctx, raw, maxWidth, approxPx);

  const lines = [];
  let current = '';
  for (let i = 0; i < units.length; i += 1) {
    const unit = units[i];
    const candidate = current ? `${current}${sep}${unit}` : unit;
    if (safeMeasureWidth(ctx, candidate, approxPx) > maxWidth && current) {
      if (lines.length + 1 >= maxLines) {
        const graphemes = segmentGraphemes(current);
        while (
          graphemes.length > 1
          && safeMeasureWidth(ctx, `${graphemes.join('').trimEnd()}…`, approxPx) > maxWidth
        ) {
          graphemes.pop();
          while (graphemes.length > 1 && /^\s+$/.test(graphemes[graphemes.length - 1])) {
            graphemes.pop();
          }
        }
        const trimmed = graphemes.join('').trimEnd();
        lines.push(`${trimmed}…`);
        return { lines, truncated: true };
      }
      lines.push(current);
      current = unit;
    } else {
      current = candidate;
    }
  }
  if (current) {
    lines.push(current);
  }
  return { lines: lines.slice(0, maxLines), truncated: false };
}

function truncateSingleLine(ctx, text, maxWidth, approxPx) {
  const raw = String(text || '').trim();
  if (!raw || safeMeasureWidth(ctx, raw, approxPx) <= maxWidth) return raw;
  const graphemes = segmentGraphemes(raw);
  while (
    graphemes.length > 1
    && safeMeasureWidth(ctx, `${graphemes.join('').trimEnd()}…`, approxPx) > maxWidth
  ) {
    graphemes.pop();
    while (graphemes.length > 1 && /^\s+$/.test(graphemes[graphemes.length - 1])) {
      graphemes.pop();
    }
  }
  return `${graphemes.join('').trimEnd()}…`;
}

function drawSubBadgesStrip(ctx, {
  W,
  innerW,
  topY,
  label,
  badges,
  isRtl,
}) {
  if (!Array.isArray(badges) || badges.length === 0) return null;
  const pillH = 30;
  const gap = 10;
  const padX = 22;
  const pillBg = 'rgba(232, 176, 75, 0.22)';
  const pillStroke = '#9a6700';
  const pillText = '#5c3a00';

  const drawPill = (boxX, boxY, boxW, text, fontSize) => {
    ctx.fillStyle = pillBg;
    roundRect(ctx, boxX, boxY, boxW, pillH, pillH / 2);
    ctx.fill();
    ctx.strokeStyle = pillStroke;
    ctx.lineWidth = 1.6;
    roundRect(ctx, boxX, boxY, boxW, pillH, pillH / 2);
    ctx.stroke();

    const maxTextW = Math.max(36, boxW - 14);
    ctx.font = makeFont(fontSize, { weight: '700', family: FONT_SANS_STACK });
    const safeText = truncateSingleLine(ctx, text, maxTextW, fontSize * 0.6);
    ctx.fillStyle = pillText;
    ctx.textAlign = 'center';
    ctx.fillText(safeText, boxX + boxW / 2, boxY + Math.round(pillH * 0.68), maxTextW);
  };

  // 1. Try crisp single-line inline row: [label] [pill 1] [pill 2] (RTL-mirrored when dir=rtl)
  const labelGap = label ? 12 : 0;
  for (let size = 16; size >= 12; size -= 1) {
    const labelPx = Math.max(11, size - 1);
    let labelW = 0;
    if (label) {
      ctx.font = makeFont(labelPx, { weight: '700', family: FONT_MONO_STACK });
      labelW = Math.ceil(safeMeasureWidth(ctx, label, labelPx * 0.6));
    }
    ctx.font = makeFont(size, { weight: '700', family: FONT_SANS_STACK });
    const pillWidths = badges.map((txt) => Math.ceil(safeMeasureWidth(ctx, txt, size * 0.6)) + padX);
    const pillsTotalW = pillWidths.reduce((acc, w) => acc + w + gap, -gap);
    const totalW = labelW + labelGap + pillsTotalW;
    if (totalW <= innerW) {
      let curX = isRtl ? (W / 2 + totalW / 2) : (W / 2 - totalW / 2);
      if (label) {
        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = makeFont(labelPx, { weight: '700', family: FONT_MONO_STACK });
        ctx.textAlign = 'center';
        const lBoxX = isRtl ? curX - labelW : curX;
        const safeLabelMaxW = Math.min(innerW, Math.max(20, labelW + 2));
        ctx.fillText(label, lBoxX + labelW / 2, topY + Math.round(pillH * 0.68), safeLabelMaxW);
        curX = isRtl ? lBoxX - labelGap : lBoxX + labelW + labelGap;
      }
      badges.forEach((txt, idx) => {
        const pw = pillWidths[idx];
        const boxX = isRtl ? curX - pw : curX;
        drawPill(boxX, topY, pw, txt, size);
        curX = isRtl ? boxX - gap : boxX + pw + gap;
      });
      return topY + pillH;
    }
  }

  // 2. Fallback compact stacked layout: tiny centered label + auto-shrunk/truncated pill row
  let pillRowY = topY;
  if (label) {
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.textAlign = 'center';
    const lFit = fitFontToWidth(ctx, label, {
      maxSize: 13,
      minSize: 11,
      step: 1,
      maxWidth: innerW,
      weight: '700',
      family: FONT_MONO_STACK,
    });
    const safeLabel = truncateSingleLine(ctx, label, innerW, lFit.size * 0.6);
    ctx.fillText(safeLabel, W / 2, topY + lFit.size, innerW);
    pillRowY = topY + lFit.size + 8;
  }

  const maxEachW = Math.floor((innerW - gap * (badges.length - 1)) / badges.length);
  let chosenSize = 11;
  let pillWidths = badges.map(() => maxEachW);
  for (let size = 15; size >= 11; size -= 1) {
    ctx.font = makeFont(size, { weight: '700', family: FONT_SANS_STACK });
    const rawWidths = badges.map((txt) => Math.ceil(safeMeasureWidth(ctx, txt, size * 0.6)) + 18);
    const totalW = rawWidths.reduce((acc, w) => acc + w + gap, -gap);
    if (totalW <= innerW && rawWidths.every((w) => w <= innerW)) {
      chosenSize = size;
      pillWidths = rawWidths;
      break;
    }
    if (size === 11) {
      chosenSize = 11;
      pillWidths = rawWidths.map((w) => Math.min(maxEachW, Math.max(60, w)));
    }
  }
  const rowW = pillWidths.reduce((acc, w) => acc + w + gap, -gap);
  let curX = isRtl ? (W / 2 + rowW / 2) : (W / 2 - rowW / 2);
  badges.forEach((txt, idx) => {
    const pw = pillWidths[idx];
    const boxX = isRtl ? curX - pw : curX;
    drawPill(boxX, pillRowY, pw, txt, chosenSize);
    curX = isRtl ? boxX - gap : boxX + pw + gap;
  });
  return pillRowY + pillH;
}

function fitFontToWidth(ctx, text, {
  maxSize = 24,
  minSize = 14,
  step = 2,
  maxWidth = 900,
  weight = '700',
  style = '',
  family = FONT_SANS_STACK,
} = {}) {
  const str = String(text || '');
  let chosen = minSize;
  for (let size = maxSize; size >= minSize; size -= step) {
    ctx.font = makeFont(size, { weight, style, family });
    if (safeMeasureWidth(ctx, str, size * 0.58) <= maxWidth) {
      chosen = size;
      break;
    }
  }
  ctx.font = makeFont(chosen, { weight, style, family });
  return { size: chosen, width: safeMeasureWidth(ctx, str, chosen * 0.58) };
}

function fitWrappedBlock(ctx, text, {
  maxSize = 26,
  minSize = 17,
  step = 2,
  maxWidth = 900,
  maxLines = 3,
  weight = '400',
  style = '',
  family = FONT_SERIF_STACK,
} = {}) {
  const raw = String(text || '').trim();
  if (!raw) return { size: maxSize, lines: [], truncated: false };
  let fallback = { size: minSize, lines: [], truncated: true };
  for (let size = maxSize; size >= minSize; size -= step) {
    ctx.font = makeFont(size, { weight, style, family });
    const res = wrapTextFit(ctx, raw, maxWidth, maxLines, size * 0.58);
    if (!res.truncated) {
      return { size, lines: res.lines, truncated: false };
    }
    fallback = { size, lines: res.lines, truncated: true };
  }
  ctx.font = makeFont(fallback.size, { weight, style, family });
  return fallback;
}

function fitTitleLines(ctx, text, {
  maxSize = 54,
  minSize = 24,
  maxWidth = 900,
  maxLines = 2,
  weight = '900',
  family = FONT_SERIF_STACK,
} = {}) {
  const raw = String(text || '').trim();
  if (!raw) return { size: maxSize, lines: [] };
  const singleMin = Math.max(minSize + 4, Math.round(maxSize * 0.62));
  for (let size = maxSize; size >= singleMin; size -= 2) {
    ctx.font = makeFont(size, { weight, family });
    if (safeMeasureWidth(ctx, raw, size * 0.58) <= maxWidth) {
      return { size, lines: [raw] };
    }
  }
  const wrapped = fitWrappedBlock(ctx, raw, {
    maxSize: Math.round(maxSize * 0.78),
    minSize,
    step: 2,
    maxWidth,
    maxLines,
    weight,
    family,
  });
  return { size: wrapped.size, lines: wrapped.lines };
}

function layoutKeywordRows(ctx, keywords, maxWidth) {
  if (!keywords.length) {
    return { rows: [], fontSize: 22, chipH: 48, rowGap: 10, padX: 40, gap: 14 };
  }
  const singleConfigs = [
    { fontSize: 24, padX: 42, gap: 14, chipH: 50 },
    { fontSize: 21, padX: 34, gap: 12, chipH: 46 },
    { fontSize: 19, padX: 28, gap: 10, chipH: 44 },
    { fontSize: 17, padX: 22, gap: 8, chipH: 42 },
  ];
  for (const cfg of singleConfigs) {
    ctx.font = makeFont(cfg.fontSize, { weight: '700', family: FONT_SANS_STACK });
    const widths = keywords.map((kw) => Math.min(maxWidth, safeMeasureWidth(ctx, kw, cfg.fontSize * 0.6) + cfg.padX));
    const totalW = widths.reduce((acc, w) => acc + w + cfg.gap, -cfg.gap);
    if (totalW <= maxWidth) {
      return {
        ...cfg,
        rowGap: 10,
        rows: [keywords.map((text, idx) => ({ text, width: widths[idx], fontSize: cfg.fontSize }))],
      };
    }
  }
  const multiConfigs = [
    { fontSize: 20, padX: 30, gap: 12, chipH: 44, rowGap: 10 },
    { fontSize: 18, padX: 24, gap: 10, chipH: 40, rowGap: 10 },
    { fontSize: 16, padX: 20, gap: 8, chipH: 38, rowGap: 8 },
  ];
  for (const cfg of multiConfigs) {
    ctx.font = makeFont(cfg.fontSize, { weight: '700', family: FONT_SANS_STACK });
    const items = keywords.map((text) => ({
      text,
      width: Math.min(maxWidth, safeMeasureWidth(ctx, text, cfg.fontSize * 0.6) + cfg.padX),
      fontSize: cfg.fontSize,
    }));
    const rows = [];
    let curRow = [];
    let curW = 0;
    for (const item of items) {
      const addW = curRow.length > 0 ? cfg.gap + item.width : item.width;
      if (curRow.length > 0 && curW + addW > maxWidth) {
        rows.push(curRow);
        curRow = [item];
        curW = item.width;
      } else {
        curRow.push(item);
        curW += addW;
      }
    }
    if (curRow.length > 0) rows.push(curRow);
    if (rows.length <= 2) {
      return { ...cfg, rows };
    }
  }
  const cfg = { fontSize: 15, padX: 18, gap: 8, chipH: 38, rowGap: 8 };
  const half = Math.ceil(keywords.length / 2);
  const split = [keywords.slice(0, half), keywords.slice(half)].filter((r) => r.length > 0);
  const rows = split.map((rowKws) => {
    const maxChipW = Math.floor((maxWidth - cfg.gap * (rowKws.length - 1)) / rowKws.length);
    return rowKws.map((text) => {
      const fit = fitFontToWidth(ctx, text, {
        maxSize: cfg.fontSize,
        minSize: 12,
        step: 1,
        maxWidth: Math.max(60, maxChipW - cfg.padX),
        weight: '700',
        family: FONT_SANS_STACK,
      });
      return {
        text,
        width: Math.min(maxChipW, safeMeasureWidth(ctx, text, fit.size * 0.6) + cfg.padX),
        fontSize: fit.size,
      };
    });
  });
  return { ...cfg, rows };
}

function buildCenturySpectrum(st) {
  const endYear = Math.max(2000, Math.min(2100, Number(st?.year ?? 2000)));
  const markByYear = new Map();
  for (const m of st?.yearMarks || []) {
    if (Number.isFinite(Number(m?.year))) markByYear.set(Number(m.year), m);
  }
  const cells = [];
  for (let y = 2000; y <= endYear; y += 1) {
    const m = markByYear.get(y);
    if (!m) {
      cells.push(PALETTE.mid);
    } else if (
      (st?.dead && y === endYear)
      || m.bankrupt
      || Number(m.stability ?? 50) < 30
      || Number(m.economy ?? 50) < 30
      || Number(m.happiness ?? 50) < 30
    ) {
      cells.push(PALETTE.red);
    } else if ((Number(m.economy ?? 50) >= 60 || Number(m.happiness ?? 50) >= 62) && Number(m.stability ?? 50) >= 45) {
      cells.push(PALETTE.gold);
    } else {
      cells.push(PALETTE.mid);
    }
  }
  return cells;
}

function isDrawableImage(img) {
  if (!img) return false;
  if (img.complete === false) return false;
  if (img.naturalWidth !== undefined && img.naturalWidth <= 0) return false;
  return true;
}

function loadSafeImage(url, timeoutMs = 2000) {
  if (typeof Image === 'undefined' || !url) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    let timer = null;
    const finish = (val) => {
      if (!settled) {
        settled = true;
        if (timer !== null && typeof clearTimeout === 'function') {
          clearTimeout(timer);
        }
        resolve(val);
      }
    };
    img.onload = () => finish(isDrawableImage(img) ? img : null);
    img.onerror = () => finish(null);
    img.src = url;
    if (!settled && typeof setTimeout === 'function') {
      timer = setTimeout(() => finish(null), timeoutMs);
    }
  });
}

function pickRepresentativeEventArt(st, ending) {
  const logs = Array.isArray(st?.historyLog) ? st.historyLog : [];
  for (let i = logs.length - 1; i >= 0; i -= 1) {
    const item = logs[i];
    if (item?.eventId && EVENTS_BY_ID[item.eventId]) {
      const ev = EVENTS_BY_ID[item.eventId];
      if (item.kind === 'event') {
        return { category: ev.category, subtype: ev.subtype };
      }
    }
  }
  const eid = String(ending?.id || '').toLowerCase();
  if (eid.includes('nuke') || st?.deathReason === 'nuked') return { category: 'war', subtype: 'nuke' };
  if (eid.includes('star') || eid.includes('space')) return { category: 'weird', subtype: 'interstellar' };
  if (eid.includes('ai') || eid.includes('cyber') || eid.includes('singularity')) return { category: 'tech', subtype: 'ai_robot' };
  if (eid.includes('bankrupt') || eid.includes('debt')) return { category: 'economy', subtype: 'crash' };
  if (eid.includes('submerged') || eid.includes('sea')) return { category: 'disaster', subtype: 'flood' };
  if (eid.includes('annexed') || eid.includes('war')) return { category: 'war', subtype: 'worldwar' };
  return { category: 'economy', subtype: 'boom' };
}

function pickRepresentativeRole(st, ending) {
  const eid = String(ending?.id || '').toLowerCase();
  if (eid.includes('nuke') || eid.includes('war') || eid.includes('annexed')) return 'military';
  if (eid.includes('ai') || eid.includes('star') || eid.includes('tech') || eid.includes('super')) return 'tech';
  if (eid.includes('bankrupt') || eid.includes('finance') || eid.includes('tax')) return 'finance';
  if (eid.includes('swiss') || eid.includes('broker') || eid.includes('oligarch')) return 'broker';
  if (Number(st?.tech ?? 0) >= 85) return 'tech';
  return 'diplomacy';
}

function formatPop(pop) {
  const n = Number(pop ?? 0);
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
}

function safeDrawImage(ctx, img, ...args) {
  if (!isDrawableImage(img) || typeof ctx.drawImage !== 'function') return false;
  let opts = null;
  const drawArgs = args.slice();
  if (drawArgs.length === 5 && drawArgs[4] && typeof drawArgs[4] === 'object') {
    opts = drawArgs.pop();
  }
  const usePixelArt = Boolean(opts?.pixelArt);
  try {
    if (usePixelArt) {
      ctx.imageSmoothingEnabled = false;
    }
    if (opts?.fit === 'cover' && drawArgs.length === 4) {
      const [dx, dy, dw, dh] = drawArgs;
      const srcW = Number(img.naturalWidth || img.width || 0);
      const srcH = Number(img.naturalHeight || img.height || 0);
      if (srcW > 0 && srcH > 0 && dw > 0 && dh > 0) {
        const hBias = Math.max(0, Math.min(1, Number(opts.horizontalBias ?? 0.5)));
        const vBias = Math.max(0, Math.min(1, Number(opts.verticalBias ?? 0.5)));
        const srcRatio = srcW / srcH;
        const dstRatio = dw / dh;
        let sx = 0;
        let sy = 0;
        let sw = srcW;
        let sh = srcH;
        if (Math.abs(srcRatio - dstRatio) > 1e-4) {
          if (srcRatio > dstRatio) {
            sw = srcH * dstRatio;
            sx = (srcW - sw) * hBias;
          } else {
            sh = srcW / dstRatio;
            sy = (srcH - sh) * vBias;
          }
        }
        ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
        return true;
      }
    }
    ctx.drawImage(img, ...drawArgs);
    return true;
  } catch {
    return false;
  } finally {
    if (usePixelArt) {
      ctx.imageSmoothingEnabled = true;
    }
  }
}

/**
 * Build a 1080x1440 vertical share poster Canvas.
 * Supports optional `options.canvasFactory` for headless Node testing.
 * @param {object} st
 * @param {object} [world]
 * @param {Array<{ year: number, text: string }>} [quotes]
 * @param {{ canvasFactory?: (w: number, h: number) => object, ending?: object }} [options]
 * @returns {Promise<HTMLCanvasElement|object>}
 */
export async function buildPosterCanvas(st, world = {}, quotes = [], options = {}) {
  const W = 1080;
  const H = 1440;
  const PAD = 72;

  const cv = typeof options.canvasFactory === 'function'
    ? options.canvasFactory(W, H)
    : document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d');

  const safeSt = st && typeof st === 'object' ? st : {};
  const safeWorld = world && typeof world === 'object' ? world : {};
  const worldCtx = typeof safeWorld.getWorldCtx === 'function'
    ? safeWorld.getWorldCtx(safeSt.iso3)
    : safeWorld;
  const ending = options.ending || evaluateEnding(safeSt, worldCtx);
  const review = options.review || buildCenturyReview(safeSt, safeWorld, options.peers || [], ending);

  const lang = getLang();
  const dir = getDir(lang);
  const isRtl = dir === 'rtl';
  x.direction = isRtl ? 'rtl' : 'ltr';

  const innerW = W - PAD * 2;
  const cName = isolateRtlText(countryName(safeSt.iso2 || safeSt.iso3 || 'UN', lang), isRtl);
  const endYear = Math.max(2000, Math.min(2100, Number(safeSt.year ?? 2000)));
  const titleText = isolateRtlText(t(ending.titleKey), isRtl);
  const summaryText = isolateRtlText(t(ending.summaryKey), isRtl);
  const keywords = (ending.keywordKeys || [])
    .map((k) => isolateRtlText(t(k), isRtl))
    .filter(Boolean)
    .slice(0, 4);
  const subBadgePrefix = t('end.sub_badge_prefix');
  const subBadges = (Array.isArray(ending.subBadges) ? ending.subBadges : [])
    .filter((b) => b && b.titleKey)
    .slice(0, 2)
    .map((b) => isolateRtlText(`${subBadgePrefix}${t(b.titleKey)}`, isRtl))
    .filter(Boolean);
  const powerRank = Number(worldCtx?.powerRank ?? safeSt.powerRank ?? 193);
  const prospRank = Number(worldCtx?.prosperityRank ?? safeSt.prosperityRank ?? 193);

  const m2Ready = isM2ArtLoaded();
  const repEv = pickRepresentativeEventArt(safeSt, ending);
  const repRole = pickRepresentativeRole(safeSt, ending);
  const repVariant = resolveOfficialVariant(safeSt);
  const officialMoods = computeOfficialMoods(safeSt, worldCtx);
  const repMood = officialMoods[repRole]?.mood || 'calm';
  const moodsManifest = m2Ready ? getAtlasManifest('icons_moods') : null;
  const moodFrame = m2Ready ? getAtlasFrame('icons_moods', repMood) : null;

  const [flagImg, mapImg, eventImg, portraitImg, moodsImg] = await Promise.all([
    loadSafeImage(safeSt.iso2 ? `assets/flags/${String(safeSt.iso2).toLowerCase()}.svg` : null),
    m2Ready ? loadSafeImage(getWorldMapUrl()) : Promise.resolve(null),
    m2Ready ? loadSafeImage(getEventArtUrl(repEv.category, repEv.subtype)) : Promise.resolve(null),
    m2Ready ? loadSafeImage(getOfficialPortraitUrl(repRole, repVariant)) : Promise.resolve(null),
    m2Ready && moodFrame ? loadSafeImage(moodsManifest?.image || 'assets/atlases/icons_moods.png') : Promise.resolve(null),
  ]);

  // Outer backdrop + inner parchment paper + subtle M2 map watermark + ornamental double border
  x.fillStyle = PALETTE.bg;
  x.fillRect(0, 0, W, H);
  x.fillStyle = PALETTE.paper;
  x.fillRect(28, 28, W - 56, H - 56);

  if (isDrawableImage(mapImg)) {
    x.save();
    x.beginPath();
    x.rect(46, 46, W - 92, H - 92);
    x.clip();
    x.globalAlpha = 0.11;
    safeDrawImage(x, mapImg, 46, 46, W - 92, 540);
    x.restore();
  }

  x.strokeStyle = PALETTE.ink;
  x.lineWidth = 4;
  x.strokeRect(44, 44, W - 88, H - 88);
  x.lineWidth = 1.5;
  x.strokeRect(56, 56, W - 112, H - 112);

  // Corner 45-deg gold diamonds
  x.fillStyle = PALETTE.gold;
  for (const [cx, cy] of [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]]) {
    x.save();
    x.translate(cx, cy);
    x.rotate(Math.PI / 4);
    x.fillRect(-9, -9, 18, 18);
    x.restore();
  }

  // Kicker header
  x.fillStyle = PALETTE.ink;
  x.textAlign = 'center';
  const kickerText = isolateRtlText(t('poster.kicker'), isRtl);
  fitFontToWidth(x, kickerText, { maxSize: 22, minSize: 15, maxWidth: innerW, weight: '700', family: FONT_MONO_STACK });
  x.fillText(kickerText, W / 2, 114, innerW);

  const subText = isolateRtlText(t('poster.subtitle'), isRtl);
  x.fillStyle = PALETTE.inkMuted;
  fitFontToWidth(x, subText, { maxSize: 18, minSize: 13, maxWidth: innerW, weight: '400', family: FONT_SANS_STACK });
  x.fillText(subText, W / 2, 146, innerW);

  // Flanking v6 16:9 Event Pixel Banner & 3:4 Charcoal Official Portrait (mirrored under RTL)
  const vw = 288;
  const vh = 162; // exact 16:9
  const vx = isRtl ? W - 104 - vw : 104;
  if (isDrawableImage(eventImg)) {
    const vy = 179;
    x.save();
    x.beginPath();
    x.rect(vx, vy, vw, vh);
    x.clip();
    x.fillStyle = PALETTE.charcoal;
    x.fillRect(vx, vy, vw, vh);
    safeDrawImage(x, eventImg, vx, vy, vw, vh, {
      fit: 'cover',
      verticalBias: 0.5,
      pixelArt: true,
    });
    x.restore();
    x.imageSmoothingEnabled = true;
    x.strokeStyle = PALETTE.frameDark;
    x.lineWidth = 4;
    x.strokeRect(vx, vy, vw, vh);
    x.strokeStyle = PALETTE.gold;
    x.lineWidth = 2;
    x.strokeRect(vx + 3, vy + 3, vw - 6, vh - 6);
  }

  // Circular Flag Crest (center)
  const crestX = W / 2;
  const crestY = 260;
  const crestR = 84;
  x.save();
  x.beginPath();
  x.arc(crestX, crestY, crestR, 0, Math.PI * 2);
  x.clip();
  x.fillStyle = '#ffffff';
  x.fillRect(crestX - crestR, crestY - crestR, crestR * 2, crestR * 2);
  if (!safeDrawImage(x, flagImg, crestX - crestR, crestY - crestR, crestR * 2, crestR * 2)) {
    x.fillStyle = PALETTE.ink;
    x.fillRect(crestX - crestR, crestY - crestR, crestR * 2, crestR);
    x.fillStyle = PALETTE.gold;
    x.fillRect(crestX - crestR, crestY - 10, crestR * 2, 20);
    x.fillStyle = '#ffffff';
    x.font = makeFont(38, { weight: '800', family: FONT_MONO_STACK });
    x.fillText(String(safeSt.iso3 || 'UN'), crestX, crestY + 12);
  }
  x.restore();
  x.beginPath();
  x.arc(crestX, crestY, crestR, 0, Math.PI * 2);
  x.strokeStyle = PALETTE.ink;
  x.lineWidth = 5;
  x.stroke();

  // Flanking v6 3:4 Charcoal Official Portrait Frame + Sliced Mood Sprite
  if (isDrawableImage(portraitImg)) {
    const pw = 132;
    const ph = 176; // exact 3:4
    const px = isRtl ? 182 : W - 182 - pw;
    const py = 172;
    x.save();
    x.beginPath();
    x.rect(px, py, pw, ph);
    x.clip();
    x.fillStyle = PALETTE.charcoal;
    x.fillRect(px, py, pw, ph);
    safeDrawImage(x, portraitImg, px, py, pw, ph, {
      fit: 'cover',
      verticalBias: 0.15,
      pixelArt: true,
    });
    x.restore();
    x.imageSmoothingEnabled = true;
    x.strokeStyle = PALETTE.frameDark;
    x.lineWidth = 4;
    x.strokeRect(px, py, pw, ph);
    x.strokeStyle = PALETTE.gold;
    x.lineWidth = 2;
    x.strokeRect(px + 3, py + 3, pw - 6, ph - 6);

    if (isDrawableImage(moodsImg) && moodFrame) {
      const br = 20;
      const bx = isRtl ? px + 14 : px + pw - 14;
      const by = py + ph - 14;
      x.save();
      x.beginPath();
      x.arc(bx, by, br, 0, Math.PI * 2);
      x.fillStyle = '#fffaf0';
      x.fill();
      x.strokeStyle = PALETTE.ink;
      x.lineWidth = 2.5;
      x.stroke();
      x.beginPath();
      x.arc(bx, by, br - 2, 0, Math.PI * 2);
      x.clip();
      safeDrawImage(
        x,
        moodsImg,
        moodFrame.x,
        moodFrame.y,
        moodFrame.w,
        moodFrame.h,
        bx - (br - 3),
        by - (br - 3),
        (br - 3) * 2,
        (br - 3) * 2,
      );
      x.restore();
    }
  }

  // Country Name + Ending Title + Rank Subhead (auto-fitted & multi-line safe)
  x.textAlign = 'center';
  x.fillStyle = PALETTE.ink;
  let curY = 404;
  const countryFit = fitTitleLines(x, cName, {
    maxSize: 44,
    minSize: 24,
    maxWidth: innerW,
    maxLines: 2,
    weight: '900',
    family: FONT_SERIF_STACK,
  });
  const countryLineH = Math.round(countryFit.size * 1.18);
  countryFit.lines.forEach((line, idx) => {
    x.fillText(line, W / 2, curY + idx * countryLineH, innerW);
  });
  curY += countryFit.lines.length * countryLineH + (countryFit.lines.length > 1 ? 10 : 14);

  x.fillStyle = PALETTE.red;
  const titleFit = fitTitleLines(x, titleText, {
    maxSize: 54,
    minSize: 26,
    maxWidth: innerW,
    maxLines: 2,
    weight: '900',
    family: FONT_SERIF_STACK,
  });
  const titleLineH = Math.round(titleFit.size * 1.18);
  titleFit.lines.forEach((line, idx) => {
    x.fillText(line, W / 2, curY + idx * titleLineH, innerW);
  });
  if (subBadges.length > 0) {
    const lastTitleBaseline = curY + Math.max(0, titleFit.lines.length - 1) * titleLineH;
    const subTopY = lastTitleBaseline + Math.round(titleFit.size * 0.34);
    const subLabel = isolateRtlText(t('poster.sub_badges_label'), isRtl);
    const subBottomY = drawSubBadgesStrip(x, {
      W,
      innerW,
      topY: subTopY,
      label: subLabel,
      badges: subBadges,
      isRtl,
    });
    curY = (subBottomY ?? (lastTitleBaseline + titleLineH)) + 28;
  } else {
    curY += titleFit.lines.length * titleLineH + (titleFit.lines.length > 1 ? 2 : -8);
  }

  const spanPrefix = isRtl ? biDiIsolate(`2000 – ${endYear}`) : `2000 – ${endYear}`;
  const rankPart = isolateRtlText(t('poster.rank_summary', {
    power: powerRank,
    prosperity: prospRank,
    pop: formatPop(safeSt.pop),
  }), isRtl);
  const spanSummary = `${spanPrefix}  ·  ${rankPart}`;
  x.fillStyle = PALETTE.inkMuted;
  fitFontToWidth(x, spanSummary, { maxSize: 22, minSize: 14, maxWidth: innerW, weight: '600', family: FONT_MONO_STACK });
  x.fillText(spanSummary, W / 2, curY, innerW);

  // Compact Overall Grade + Rank Delta badge strip (auto-fitted, RTL-ordered)
  const gradeToneMap = {
    S: { bg: 'rgba(232, 176, 75, 0.28)', stroke: '#9a6700', text: '#5c3a00' },
    A: { bg: 'rgba(22, 101, 52, 0.14)', stroke: '#166534', text: '#14532d' },
    B: { bg: 'rgba(29, 78, 95, 0.12)', stroke: PALETTE.ink, text: PALETTE.ink },
    C: { bg: 'rgba(180, 83, 9, 0.12)', stroke: '#92400e', text: '#78350f' },
    D: { bg: 'rgba(179, 53, 44, 0.14)', stroke: PALETTE.red, text: '#7f1d1d' },
  };
  const gradeKey = String(review.overallGrade || 'B').toUpperCase();
  const gTone = gradeToneMap[gradeKey] || gradeToneMap.B;
  const rDelta = Number(review.rankDelta ?? 0);
  const deltaArrow = rDelta > 0
    ? `▲${rDelta}`
    : (rDelta < 0 ? `▼${Math.abs(rDelta)}` : t('end.delta_flat'));
  const dTone = rDelta > 0
    ? { bg: 'rgba(22, 101, 52, 0.13)', stroke: '#166534', text: '#14532d' }
    : (rDelta < 0
      ? { bg: 'rgba(179, 53, 44, 0.13)', stroke: PALETTE.red, text: '#7f1d1d' }
      : { bg: 'rgba(90, 96, 104, 0.10)', stroke: PALETTE.inkMuted, text: PALETTE.inkMuted });
  const gradePillText = isolateRtlText(t('poster.grade_label', { grade: gradeKey }), isRtl);
  const deltaPillText = isolateRtlText(t('poster.rank_delta_label', { delta: deltaArrow }), isRtl);
  const metaPills = [
    { text: gradePillText, tone: gTone },
    { text: deltaPillText, tone: dTone },
  ];
  const pillGap = 16;
  const pillH = 36;
  const pillY = curY + 16;
  let pillFontPx = 19;
  const measureMetaRow = (px) => {
    x.font = makeFont(px, { weight: '800', family: FONT_SANS_STACK });
    const widths = metaPills.map((p) => Math.min(Math.floor((innerW - pillGap) / 2), Math.ceil(safeMeasureWidth(x, p.text, px * 0.6)) + 32));
    return { widths, total: widths[0] + widths[1] + pillGap };
  };
  let metaMetrics = measureMetaRow(pillFontPx);
  while (pillFontPx > 12 && metaMetrics.total > innerW) {
    pillFontPx -= 1;
    metaMetrics = measureMetaRow(pillFontPx);
  }
  let mpX = isRtl ? (W / 2 + metaMetrics.total / 2) : (W / 2 - metaMetrics.total / 2);
  metaPills.forEach((pill, idx) => {
    const pw = metaMetrics.widths[idx];
    const boxX = isRtl ? mpX - pw : mpX;
    x.fillStyle = pill.tone.bg;
    roundRect(x, boxX, pillY, pw, pillH, pillH / 2);
    x.fill();
    x.strokeStyle = pill.tone.stroke;
    x.lineWidth = 2;
    roundRect(x, boxX, pillY, pw, pillH, pillH / 2);
    x.stroke();
    x.fillStyle = pill.tone.text;
    x.textAlign = 'center';
    const maxTextW = Math.max(40, pw - 16);
    fitFontToWidth(x, pill.text, { maxSize: pillFontPx, minSize: 11, maxWidth: maxTextW, weight: '800', family: FONT_SANS_STACK });
    x.fillText(pill.text, boxX + pw / 2, pillY + Math.round(pillH * 0.67), maxTextW);
    mpX = isRtl ? boxX - pillGap : boxX + pw + pillGap;
  });

  // Ornamental Divider
  const dividerY = pillY + pillH + 22;
  x.fillStyle = PALETTE.gold;
  for (let i = -2; i <= 2; i += 1) {
    x.save();
    x.translate(W / 2 + i * 34, dividerY);
    x.rotate(Math.PI / 4);
    x.fillRect(-5, -5, 10, 10);
    x.restore();
  }

  // 4 Keyword Capsules (1 or 2 auto-fitted centered rows, RTL-ordered when dir=rtl)
  const kwY = dividerY + 22;
  const kwLayout = layoutKeywordRows(x, keywords, innerW);
  kwLayout.rows.forEach((rowItems, rowIdx) => {
    const rowY = kwY + rowIdx * (kwLayout.chipH + kwLayout.rowGap);
    const rowW = rowItems.reduce((acc, item) => acc + item.width + kwLayout.gap, -kwLayout.gap);
    let curX = isRtl ? (W / 2 + rowW / 2) : (W / 2 - rowW / 2);
    for (const item of rowItems) {
      const boxX = isRtl ? curX - item.width : curX;
      x.fillStyle = 'rgba(29, 78, 95, 0.08)';
      roundRect(x, boxX, rowY, item.width, kwLayout.chipH, kwLayout.chipH / 2);
      x.fill();
      x.strokeStyle = PALETTE.ink;
      x.lineWidth = 1.6;
      roundRect(x, boxX, rowY, item.width, kwLayout.chipH, kwLayout.chipH / 2);
      x.stroke();
      x.fillStyle = PALETTE.ink;
      x.textAlign = 'center';
      x.font = makeFont(item.fontSize, { weight: '700', family: FONT_SANS_STACK });
      const textMaxW = Math.max(40, item.width - 16);
      x.fillText(item.text, boxX + item.width / 2, rowY + Math.round(kwLayout.chipH * 0.66), textMaxW);
      curX = isRtl ? boxX - kwLayout.gap : boxX + item.width + kwLayout.gap;
    }
  });
  const kwBottomY = kwLayout.rows.length > 0
    ? kwY + kwLayout.rows.length * kwLayout.chipH + (kwLayout.rows.length - 1) * kwLayout.rowGap
    : kwY;

  // Horizontal 100-year spectrum strip (RTL flows right-to-left)
  const specLabelY = Math.max(702, kwBottomY + 32);
  x.textAlign = 'center';
  x.fillStyle = PALETTE.inkMuted;
  const specLabelText = isolateRtlText(t('poster.spectrum_label', { year: endYear }), isRtl);
  fitFontToWidth(x, specLabelText, { maxSize: 20, minSize: 14, maxWidth: innerW, weight: '700', family: FONT_MONO_STACK });
  x.fillText(specLabelText, W / 2, specLabelY, innerW);

  const cells = buildCenturySpectrum(safeSt);
  const sx = PAD;
  const sy = specLabelY + 20;
  const sw = innerW;
  const sh = 42;
  const cw = sw / Math.max(1, cells.length);
  for (let i = 0; i < cells.length; i += 1) {
    x.fillStyle = cells[i];
    const cellX = isRtl ? sx + sw - (i + 1) * cw : sx + i * cw;
    x.fillRect(cellX, sy, Math.max(1.5, cw - 1), sh);
  }
  x.strokeStyle = PALETTE.ink;
  x.lineWidth = 2;
  x.strokeRect(sx, sy, sw, sh);

  x.fillStyle = PALETTE.inkMuted;
  x.font = makeFont(17, { family: FONT_MONO_STACK });
  const startLabel = isRtl ? biDiIsolate('2000') : '2000';
  const endLabel = isRtl ? biDiIsolate(endYear) : String(endYear);
  x.textAlign = isRtl ? 'right' : 'left';
  x.fillText(startLabel, isRtl ? sx + sw : sx, sy + sh + 26);
  x.textAlign = isRtl ? 'left' : 'right';
  x.fillText(endLabel, isRtl ? sx : sx + sw, sy + sh + 26);

  // Satirical summary lines (auto-wrapped & auto-shrunk within available budget)
  x.textAlign = 'center';
  x.fillStyle = PALETTE.ink;
  const summaryStartY = sy + sh + 54;
  const summaryFit = fitWrappedBlock(x, summaryText, {
    maxSize: 25,
    minSize: 16,
    step: 2,
    maxWidth: innerW,
    maxLines: 4,
    weight: '400',
    family: FONT_SERIF_STACK,
  });
  const summaryLineH = Math.round(summaryFit.size * 1.42);
  summaryFit.lines.forEach((line, idx) => {
    x.fillText(line, W / 2, summaryStartY + idx * summaryLineH, innerW);
  });
  const summaryBottomY = summaryStartY + Math.max(0, summaryFit.lines.length - 1) * summaryLineH;

  // Compact 1-line satirical verdict from century review engine (auto-fit / wrap up to 2 lines)
  let verdictBottomY = summaryBottomY;
  const rawOneLiner = review.posterOneLinerKey
    ? t(review.posterOneLinerKey, review.posterOneLinerParams || {})
    : '';
  if (rawOneLiner && rawOneLiner !== review.posterOneLinerKey) {
    const verdictText = isolateRtlText(`✦ ${rawOneLiner} ✦`, isRtl);
    const vBoxW = Math.min(innerW, W - PAD * 2);
    const vFit = fitWrappedBlock(x, verdictText, {
      maxSize: 20,
      minSize: 13,
      step: 1,
      maxWidth: vBoxW - 36,
      maxLines: 2,
      weight: '700',
      style: 'italic',
      family: FONT_SERIF_STACK,
    });
    const vLineH = Math.round(vFit.size * 1.32);
    const vBoxH = vFit.lines.length * vLineH + 18;
    const vBoxY = summaryBottomY + 20;
    x.fillStyle = 'rgba(232, 176, 75, 0.14)';
    roundRect(x, PAD, vBoxY, vBoxW, vBoxH, 10);
    x.fill();
    x.strokeStyle = PALETTE.gold;
    x.lineWidth = 1.6;
    roundRect(x, PAD, vBoxY, vBoxW, vBoxH, 10);
    x.stroke();
    x.fillStyle = PALETTE.red;
    x.textAlign = 'center';
    x.font = makeFont(vFit.size, { weight: '700', style: 'italic', family: FONT_SERIF_STACK });
    vFit.lines.forEach((line, idx) => {
      x.fillText(line, W / 2, vBoxY + 12 + vFit.size * 0.85 + idx * vLineH, vBoxW - 32);
    });
    verdictBottomY = vBoxY + vBoxH;
  }

  // Era Stamps line
  const stamps = Array.isArray(safeSt.eraStamps) ? safeSt.eraStamps : [];
  let sectionY = Math.max(1056, verdictBottomY + 34);
  if (stamps.length > 0 && sectionY < H - 220) {
    x.fillStyle = PALETTE.inkMuted;
    const eraLabel = isolateRtlText(t('poster.era_marks_label'), isRtl);
    fitFontToWidth(x, eraLabel, { maxSize: 20, minSize: 14, maxWidth: innerW, weight: '700', family: FONT_MONO_STACK });
    x.fillText(eraLabel, W / 2, sectionY, innerW);

    let picks = stamps.slice(0, 6);
    const fmtStamp = (s) => {
      const yTok = isRtl ? biDiIsolate(s.year) : String(s.year);
      const eTok = isolateRtlText(t(`era.${s.era || 1}`).split('·')[0].trim(), isRtl);
      return `${yTok}·${eTok}`;
    };
    const fmtLine = (arr) => arr.map(fmtStamp).join('  ✦  ');
    let line = fmtLine(picks);
    x.font = makeFont(20, { weight: '600', family: FONT_SANS_STACK });
    while (safeMeasureWidth(x, line, 14) > innerW && picks.length > 1) {
      picks = picks.slice(0, -1);
      line = fmtLine(picks);
    }
    fitFontToWidth(x, line, { maxSize: 20, minSize: 13, maxWidth: innerW, weight: '600', family: FONT_SANS_STACK });
    x.fillStyle = PALETTE.gold;
    x.fillText(line, W / 2, sectionY + 30, innerW);
    sectionY += 72;
  }

  // Player reflection quotes
  const allQuotes = Array.isArray(quotes) && quotes.length > 0
    ? quotes
    : (Array.isArray(safeSt.reflectionQuotes) ? safeSt.reflectionQuotes : []);
  if (allQuotes.length > 0 && sectionY < H - 180) {
    x.fillStyle = PALETTE.inkMuted;
    const quotesLabel = isolateRtlText(t('poster.quotes_label'), isRtl);
    fitFontToWidth(x, quotesLabel, { maxSize: 20, minSize: 14, maxWidth: innerW, weight: '700', family: FONT_MONO_STACK });
    x.fillText(quotesLabel, W / 2, sectionY, innerW);

    x.fillStyle = PALETTE.ink;
    let qY = sectionY + 38;
    for (const q of allQuotes.slice(0, 2)) {
      if (qY > H - 155) break;
      const rawTxt = String(q?.text || '').trim().slice(0, 84);
      const rawYear = q?.year ?? '';
      const hasYear = rawYear !== '' && String(rawYear).trim() !== '';
      const qYear = hasYear ? (isRtl ? biDiIsolate(rawYear) : String(rawYear).trim()) : '';
      const snippet = hasYear
        ? isolateRtlText(`“${rawTxt}” — `, isRtl) + qYear
        : isolateRtlText(`“${rawTxt}”`, isRtl);
      const qFit = fitFontToWidth(x, snippet, {
        maxSize: 22,
        minSize: 14,
        maxWidth: innerW,
        weight: '400',
        style: 'italic',
        family: FONT_SERIF_STACK,
      });
      x.fillText(snippet, W / 2, qY, innerW);
      qY += Math.round(qFit.size * 1.65);
    }
  }

  // Footer
  x.fillStyle = PALETTE.ink;
  const footerNote = isolateRtlText(t('poster.footer_note'), isRtl);
  fitFontToWidth(x, footerNote, { maxSize: 22, minSize: 14, maxWidth: innerW, weight: '700', family: FONT_SANS_STACK });
  x.fillText(footerNote, W / 2, H - 122, innerW);

  x.fillStyle = PALETTE.inkMuted;
  const footerSubRaw = `${safeSt.iso3 || 'UN'} · 2000–${endYear}`;
  const footerSub = isRtl ? biDiIsolate(footerSubRaw) : footerSubRaw;
  fitFontToWidth(x, footerSub, { maxSize: 18, minSize: 13, maxWidth: innerW, weight: '400', family: FONT_MONO_STACK });
  x.fillText(footerSub, W / 2, H - 88, innerW);

  return cv;
}

/**
 * Generate and trigger browser download of the 1080x1440 PNG poster.
 * @param {object} st
 * @param {object} [world]
 * @param {Array} [quotes]
 * @param {object} [options]
 * @returns {Promise<HTMLCanvasElement|object>}
 */
export async function downloadPoster(st, world = {}, quotes = [], options = {}) {
  const cv = await buildPosterCanvas(st, world, quotes, options);
  const fileName = `world2100-${String(st?.iso3 || 'UN').toLowerCase()}-${st?.year ?? 2100}.png`;
  if (typeof cv.toBlob === 'function' && typeof document !== 'undefined') {
    await new Promise((resolve) => {
      cv.toBlob((blob) => {
        if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          const a = document.createElement('a');
          const url = URL.createObjectURL(blob);
          a.href = url;
          a.download = fileName;
          a.click();
          if (typeof setTimeout === 'function') {
            setTimeout(() => URL.revokeObjectURL(url), 3000);
          }
        }
        resolve();
      }, 'image/png');
    });
  }
  return cv;
}
