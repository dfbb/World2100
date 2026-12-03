/**
 * Concentric century fortune wheel SVG:
 * Every 10 years = 1 concentric ring, golden prosperity / crisis red / calm grey year arcs,
 * white turning-point dots, and golden eraStamps markers.
 */

import { t, biDiNum } from '../i18n/index.js';

const WHEEL_COLORS = Object.freeze({
  pos: '#E8B04B',
  neg: '#B3352C',
  base: '#bfb6a2',
  mark: '#1D4E5F',
  text: '#5a6068',
});

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, r, degStart, degEnd) {
  const [x1, y1] = polar(cx, cy, r, degStart);
  const [x2, y2] = polar(cx, cy, r, degEnd);
  const large = degEnd - degStart > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function resolveYearTone(mark, stYear, isDead) {
  if (!mark) return 'base';
  if (isDead && Number(mark.year) === Number(stYear)) return 'neg';
  if (
    mark.bankrupt
    || Number(mark.stability ?? 50) < 30
    || Number(mark.economy ?? 50) < 30
    || Number(mark.happiness ?? 50) < 30
  ) {
    return 'neg';
  }
  if (
    (Number(mark.economy ?? 50) >= 60 || Number(mark.happiness ?? 50) >= 62)
    && Number(mark.stability ?? 50) >= 45
  ) {
    return 'pos';
  }
  return 'base';
}

function extractTurningPoints(st) {
  const notableKinds = new Set(['bankruptcy', 'ultimatum', 'coup_reset', 'secret_project_complete', 'scandal_leak', 'inertia']);
  const seenYears = new Set();
  const points = [];
  for (const entry of st?.historyLog || []) {
    const y = Number(entry?.year);
    if (!Number.isFinite(y) || y < 2000 || y > 2100) continue;
    if (notableKinds.has(entry.kind) && !seenYears.has(y)) {
      seenYears.add(y);
      points.push({ year: y, kind: entry.kind, eventId: entry.eventId || null });
    }
  }
  return points.slice(0, 12);
}

/**
 * Render the concentric century fortune wheel SVG and legend.
 * @param {object} st
 * @returns {string}
 */
export function renderNationWheelSVG(st) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const endYear = Math.max(2000, Math.min(2100, Number(safeSt.year ?? 2000)));
  const steppedCount = Math.max(0, endYear - 2000);
  const rings = Math.max(1, Math.min(10, Math.ceil(Math.max(1, steppedCount) / 10)));

  const size = 360;
  const cx = size / 2;
  const cy = size / 2 + 6;
  const rMin = 30;
  const rStep = 13;

  const markByYear = new Map();
  for (const m of safeSt.yearMarks || []) {
    if (Number.isFinite(Number(m?.year))) {
      markByYear.set(Number(m.year), m);
    }
  }

  let svg = `<svg viewBox="0 0 ${size} ${size}" width="100%" class="nation-wheel-svg" role="img" aria-label="${escapeXml(t('wheel.span', { start: 2000, end: endYear }))}">`;

  // Decade concentric guide rings
  for (let i = 0; i < rings; i += 1) {
    const r = rMin + i * rStep;
    svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e4dcc8" stroke-width="1"/>`;
  }

  // Per-year arcs for exact 100 simulation years (2001..2100 -> ring 0..9, slot 0..9)
  for (let y = 2001; y <= endYear; y += 1) {
    const idx = Math.min(99, Math.max(0, y - 2001));
    const ring = Math.floor(idx / 10);
    const slot = idx % 10;
    const r = rMin + ring * rStep;
    const d0 = slot * 36;
    const d1 = (slot + 1) * 36;
    const tone = resolveYearTone(markByYear.get(y), endYear, Boolean(safeSt.dead));
    const width = tone === 'base' ? 5 : 9;
    svg += `<path d="${arcPath(cx, cy, r, d0 + 1.5, d1 - 1.5)}" stroke="${WHEEL_COLORS[tone]}" stroke-width="${width}" fill="none" stroke-linecap="butt"><title>${y}</title></path>`;
  }

  // Final year anchor dot
  const [endX, endY] = endYear > 2000
    ? (() => {
        const lastIdx = Math.min(99, endYear - 2001);
        return polar(cx, cy, rMin + Math.floor(lastIdx / 10) * rStep, (lastIdx % 10) * 36 + 18);
      })()
    : polar(cx, cy, rMin, 0);
  svg += `<circle cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="4" fill="${WHEEL_COLORS.mark}"/>`;

  // White turning-point dots
  const turningPoints = extractTurningPoints(safeSt);
  for (const tp of turningPoints) {
    const [mx, my] = tp.year > 2000
      ? (() => {
          const idx = Math.min(99, Math.max(0, tp.year - 2001));
          return polar(cx, cy, rMin + Math.floor(idx / 10) * rStep, (idx % 10) * 36 + 18);
        })()
      : polar(cx, cy, rMin - 9, 0);
    svg += `<circle class="wheel-turning-dot" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="3.6" fill="#ffffff" stroke="${WHEEL_COLORS.mark}" stroke-width="1.6"><title>${escapeXml(`${tp.year} · ${tp.kind}`)}</title></circle>`;
  }

  // Golden eraStamps marks (slightly offset to prevent colliding with turning-point dots)
  const eraStamps = Array.isArray(safeSt.eraStamps) ? safeSt.eraStamps : [];
  for (const stamp of eraStamps) {
    const y = Number(stamp?.year);
    if (!Number.isFinite(y) || y < 2000 || y > endYear) continue;
    const [ex, ey] = y > 2000
      ? (() => {
          const idx = Math.min(99, Math.max(0, y - 2001));
          return polar(cx, cy, rMin + Math.floor(idx / 10) * rStep, (idx % 10) * 36 + 24);
        })()
      : polar(cx, cy, rMin - 9, 6);
    const title = t(`era.${stamp.era || 1}`);
    svg += `<circle class="wheel-era-dot" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="3.1" fill="${WHEEL_COLORS.pos}" stroke="#ffffff" stroke-width="0.9"><title>${escapeXml(`${y} · ${title}`)}</title></circle>`;
  }

  svg += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" fill="${WHEEL_COLORS.text}" font-family="monospace">${escapeXml(t('wheel.start_label'))}</text>`;
  svg += `<text x="${cx}" y="${cy - (rMin + rings * rStep) - 8}" text-anchor="middle" font-size="12" fill="${WHEEL_COLORS.text}" font-family="monospace">${escapeXml(t('wheel.span', { start: 2000, end: endYear }))}</text>`;
  svg += '</svg>';

  const legend = (
    '<div class="wheel-legend">'
    + `<span class="wheel-key-item"><i class="wheel-swatch wheel-swatch--pos"></i>${escapeXml(t('wheel.prosperity'))}</span>`
    + `<span class="wheel-key-item"><i class="wheel-swatch wheel-swatch--neg"></i>${escapeXml(t('wheel.crisis'))}</span>`
    + `<span class="wheel-key-item"><i class="wheel-swatch wheel-swatch--base"></i>${escapeXml(t('wheel.calm'))}</span>`
    + `<span class="wheel-key-item"><i class="wheel-swatch wheel-swatch--turn"></i>${escapeXml(t('wheel.turning_point'))}</span>`
    + `<span class="wheel-key-item"><i class="wheel-swatch wheel-swatch--era"></i>${escapeXml(t('wheel.era_stamp'))} ${biDiNum(eraStamps.length)}</span>`
    + '</div>'
  );

  return `<div class="nation-wheel-wrap">${svg}${legend}</div>`;
}
