/**
 * 1080x1440 vertical share poster builder & PNG exporter.
 * Includes ornamental double border, SVG flag, title + satirical summary,
 * 4 keyword capsules, 100-year spectrum strip, era stamps, and reflection quotes.
 */

import { t, countryName, getLang } from '../i18n/index.js';
import { evaluateEnding } from '../data/endings.js';

const PALETTE = Object.freeze({
  bg: '#F5EDD8',
  paper: '#FBF6E9',
  ink: '#1D4E5F',
  inkMuted: '#5A6068',
  gold: '#E8B04B',
  red: '#B3352C',
  mid: '#C9BFA8',
});

function roundRect(ctx, px, py, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(px + r, py);
  ctx.arcTo(px + w, py, px + w, py + h, r);
  ctx.arcTo(px + w, py + h, px, py + h, r);
  ctx.arcTo(px, py + h, px, py, r);
  ctx.arcTo(px, py, px + w, py, r);
  ctx.closePath();
}

function safeMeasureWidth(ctx, text, approxPx = 16) {
  if (typeof ctx.measureText === 'function') {
    const res = ctx.measureText(text);
    if (res && Number.isFinite(res.width)) return res.width;
  }
  return String(text || '').length * approxPx;
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 3) {
  const raw = String(text || '').trim();
  if (!raw) return [];
  const hasSpaces = /\s/.test(raw) && raw.split(/\s+/).length > 4;
  const units = hasSpaces ? raw.split(/\s+/) : [...raw];
  const sep = hasSpaces ? ' ' : '';

  const lines = [];
  let current = '';
  for (const unit of units) {
    const candidate = current ? `${current}${sep}${unit}` : unit;
    if (safeMeasureWidth(ctx, candidate, 16) > maxWidth && current) {
      lines.push(current);
      current = unit;
      if (lines.length >= maxLines) break;
    } else {
      current = candidate;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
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

function loadFlagImage(iso2) {
  if (typeof Image === 'undefined' || !iso2) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (val) => {
      if (!settled) {
        settled = true;
        resolve(val);
      }
    };
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = `assets/flags/${String(iso2).toLowerCase()}.svg`;
    if (typeof setTimeout === 'function') {
      setTimeout(() => finish(null), 1500);
    }
  });
}

function formatPop(pop) {
  const n = Number(pop ?? 0);
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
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

  const lang = getLang();
  const cName = countryName(safeSt.iso2 || safeSt.iso3 || 'UN', lang);
  const endYear = Math.max(2000, Math.min(2100, Number(safeSt.year ?? 2000)));
  const titleText = t(ending.titleKey);
  const summaryText = t(ending.summaryKey);
  const keywords = (ending.keywordKeys || []).map((k) => t(k)).filter(Boolean).slice(0, 4);
  const powerRank = Number(worldCtx?.powerRank ?? safeSt.powerRank ?? 193);
  const prospRank = Number(worldCtx?.prosperityRank ?? safeSt.prosperityRank ?? 193);

  // Outer backdrop + inner parchment paper + ornamental double border
  x.fillStyle = PALETTE.bg;
  x.fillRect(0, 0, W, H);
  x.fillStyle = PALETTE.paper;
  x.fillRect(28, 28, W - 56, H - 56);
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
  x.font = '700 22px "IBM Plex Mono",monospace';
  x.fillText('WORLD 2100 · CENTURY ARCHIVE', W / 2, 118);
  x.fillStyle = PALETTE.inkMuted;
  x.font = '18px "Noto Sans",sans-serif';
  x.fillText(t('poster.subtitle'), W / 2, 150);

  // Circular Flag Crest
  const crestX = W / 2;
  const crestY = 264;
  const crestR = 84;
  const flagImg = await loadFlagImage(safeSt.iso2);
  x.save();
  x.beginPath();
  x.arc(crestX, crestY, crestR, 0, Math.PI * 2);
  x.clip();
  x.fillStyle = '#ffffff';
  x.fillRect(crestX - crestR, crestY - crestR, crestR * 2, crestR * 2);
  if (flagImg) {
    x.drawImage(flagImg, crestX - crestR, crestY - crestR, crestR * 2, crestR * 2);
  } else {
    x.fillStyle = PALETTE.ink;
    x.fillRect(crestX - crestR, crestY - crestR, crestR * 2, crestR);
    x.fillStyle = PALETTE.gold;
    x.fillRect(crestX - crestR, crestY - 10, crestR * 2, 20);
    x.fillStyle = '#ffffff';
    x.font = '800 38px "IBM Plex Mono",monospace';
    x.fillText(String(safeSt.iso3 || 'UN'), crestX, crestY + 12);
  }
  x.restore();
  x.beginPath();
  x.arc(crestX, crestY, crestR, 0, Math.PI * 2);
  x.strokeStyle = PALETTE.ink;
  x.lineWidth = 5;
  x.stroke();

  // Country Name + Ending Title + Rank Subhead
  x.fillStyle = PALETTE.ink;
  x.font = '900 44px "Noto Serif","Noto Serif SC",serif';
  x.fillText(cName, W / 2, 412);

  x.fillStyle = PALETTE.red;
  x.font = '900 54px "Noto Serif","Noto Serif SC",serif';
  x.fillText(titleText, W / 2, 480);

  x.fillStyle = PALETTE.inkMuted;
  x.font = '600 22px "IBM Plex Mono",sans-serif';
  const spanSummary = `2000 – ${endYear}  ·  ${t('poster.rank_summary', {
    power: powerRank,
    prosperity: prospRank,
    pop: formatPop(safeSt.pop),
  })}`;
  x.fillText(spanSummary, W / 2, 526);

  // Ornamental Divider
  x.fillStyle = PALETTE.gold;
  for (let i = -2; i <= 2; i += 1) {
    x.save();
    x.translate(W / 2 + i * 34, 568);
    x.rotate(Math.PI / 4);
    x.fillRect(-5, -5, 10, 10);
    x.restore();
  }

  // 4 Keyword Capsules
  x.font = '700 24px "Noto Sans",sans-serif';
  const kwY = 612;
  const chipH = 50;
  const chipWidths = keywords.map((kw) => safeMeasureWidth(x, kw, 20) + 44);
  const totalW = chipWidths.reduce((acc, w) => acc + w + 14, -14);
  let curX = W / 2 - totalW / 2;
  for (let i = 0; i < keywords.length; i += 1) {
    const kw = keywords[i];
    const cw = chipWidths[i];
    x.fillStyle = 'rgba(29, 78, 95, 0.08)';
    roundRect(x, curX, kwY, cw, chipH, 25);
    x.fill();
    x.strokeStyle = PALETTE.ink;
    x.lineWidth = 1.6;
    roundRect(x, curX, kwY, cw, chipH, 25);
    x.stroke();
    x.fillStyle = PALETTE.ink;
    x.textAlign = 'center';
    x.fillText(kw, curX + cw / 2, kwY + 33);
    curX += cw + 14;
  }

  // Horizontal 100-year spectrum strip
  x.textAlign = 'center';
  x.fillStyle = PALETTE.inkMuted;
  x.font = '700 20px "IBM Plex Mono",sans-serif';
  x.fillText(t('poster.spectrum_label', { year: endYear }), W / 2, 718);

  const cells = buildCenturySpectrum(safeSt);
  const sx = PAD;
  const sy = 738;
  const sw = W - PAD * 2;
  const sh = 44;
  const cw = sw / Math.max(1, cells.length);
  for (let i = 0; i < cells.length; i += 1) {
    x.fillStyle = cells[i];
    x.fillRect(sx + i * cw, sy, Math.max(1.5, cw - 1), sh);
  }
  x.strokeStyle = PALETTE.ink;
  x.lineWidth = 2;
  x.strokeRect(sx, sy, sw, sh);

  x.fillStyle = PALETTE.inkMuted;
  x.font = '17px "IBM Plex Mono",monospace';
  x.textAlign = 'left';
  x.fillText('2000', sx, sy + sh + 26);
  x.textAlign = 'right';
  x.fillText(String(endYear), sx + sw, sy + sh + 26);

  // Satirical summary lines
  x.textAlign = 'center';
  x.fillStyle = PALETTE.ink;
  x.font = '26px "Noto Serif","Noto Serif SC",serif';
  const summaryLines = wrapTextLines(x, summaryText, W - PAD * 2, 3);
  summaryLines.forEach((line, idx) => {
    x.fillText(line, W / 2, 874 + idx * 42);
  });

  // Era Stamps line
  const stamps = Array.isArray(safeSt.eraStamps) ? safeSt.eraStamps : [];
  if (stamps.length > 0) {
    x.fillStyle = PALETTE.inkMuted;
    x.font = '700 20px "IBM Plex Mono",sans-serif';
    x.fillText(t('poster.era_marks_label'), W / 2, 1032);
    x.font = '600 20px "Noto Sans",sans-serif';
    let picks = stamps.slice(0, 6);
    const fmtLine = (arr) => arr.map((s) => `${s.year}·${t(`era.${s.era || 1}`).split('·')[0].trim()}`).join('  ✦  ');
    let line = fmtLine(picks);
    while (safeMeasureWidth(x, line, 16) > W - PAD * 2 && picks.length > 1) {
      picks = picks.slice(0, -1);
      line = fmtLine(picks);
    }
    x.fillStyle = PALETTE.gold;
    x.fillText(line, W / 2, 1068);
  }

  // Player reflection quotes
  const allQuotes = Array.isArray(quotes) && quotes.length > 0
    ? quotes
    : (Array.isArray(safeSt.reflectionQuotes) ? safeSt.reflectionQuotes : []);
  if (allQuotes.length > 0) {
    x.fillStyle = PALETTE.inkMuted;
    x.font = '700 20px "IBM Plex Mono",sans-serif';
    x.fillText(t('poster.quotes_label'), W / 2, 1138);
    x.fillStyle = PALETTE.ink;
    x.font = 'italic 22px "Noto Serif","Noto Serif SC",serif';
    allQuotes.slice(0, 2).forEach((q, idx) => {
      const snippet = `“${String(q.text || '').slice(0, 44)}” — ${q.year}`;
      x.fillText(snippet, W / 2, 1178 + idx * 38);
    });
  }

  // Footer
  x.fillStyle = PALETTE.ink;
  x.font = '700 22px "Noto Sans",sans-serif';
  x.fillText(t('poster.footer_note'), W / 2, H - 122);
  x.fillStyle = PALETTE.inkMuted;
  x.font = '18px "IBM Plex Mono",monospace';
  x.fillText(`${safeSt.iso3 || 'UN'} · 2000–${endYear}`, W / 2, H - 88);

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
