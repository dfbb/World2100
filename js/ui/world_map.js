/**
 * World Situation Map modal & borderless fuzzy Canvas projection:
 * - Zero border lines or disputed territory lines
 * - 193 nation bubbles scaled by PowerScore, colored by bloc / war / nuclear / singularity / fallen
 * - Toggleable Top 15 PowerScore vs ProsperityScore leaderboard + Doomsday Clock gauge
 */

import { COUNTRIES_193 } from '../data/countries_193.js';
import { t, countryName, getLang, getDir, biDiNum } from '../i18n/index.js';
import { computePowerScore, computeProsperityScore } from '../engine/world_sim.js';
import { getWorldMapUrl, renderSpriteHtml } from './atlas.js';

let activeWorldMapState = null;

const BLOC_COLORS = Object.freeze({
  atlantic: '#2563eb',
  continental: '#ea580c',
  non_aligned: '#059669',
  isolated: '#7c3aed',
  collectivist: '#db2777',
  sovereign: '#ca8a04',
  multipolar: '#0891b2',
});

const LAND_BLOBS = Object.freeze([
  // [cxNorm, cyNorm, rxNorm, ryNorm, rotRad, fill] — fuzzy borderless landmasses
  [0.215, 0.31, 0.125, 0.155, -0.18, 'rgba(186, 206, 174, 0.78)'],
  [0.295, 0.65, 0.075, 0.185, 0.12, 'rgba(182, 202, 170, 0.78)'],
  [0.515, 0.25, 0.088, 0.095, -0.06, 'rgba(190, 208, 176, 0.78)'],
  [0.528, 0.56, 0.088, 0.195, 0.05, 'rgba(194, 206, 168, 0.78)'],
  [0.725, 0.35, 0.145, 0.175, 0.08, 'rgba(184, 204, 172, 0.78)'],
  [0.825, 0.73, 0.068, 0.082, -0.15, 'rgba(188, 206, 176, 0.78)'],
]);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveNationColor(nation, world) {
  if (!nation || nation.status === 'fallen' || nation.status === 'dissolved' || nation.status === 'submerged') {
    return 'rgba(115, 125, 138, 0.45)';
  }
  if (nation.status === 'nuked') {
    return '#dc2626';
  }
  const holders = world?.singularityHolders || {};
  if (holders.agi === nation.iso3 || holders.superhuman === nation.iso3 || nation.singularityTrack) {
    return '#f59e0b';
  }
  if (nation.atWarWith) {
    return '#ef4444';
  }
  return BLOC_COLORS[nation.bloc] || '#0d9488';
}

function buildSortedEntries(world, rankMode) {
  const year = Number(world?.year ?? 2000);
  const nations = world?.nations || {};
  const list = COUNTRIES_193.map((c) => {
    const n = nations[c.iso3] || {
      iso3: c.iso3,
      iso2: c.iso2,
      gdp: c.init2000.gdp,
      pop: c.init2000.pop,
      gdpPpp: c.init2000.gdpPpp,
      tech: c.init2000.tech,
      stability: c.init2000.stability,
      happiness: c.init2000.happiness,
      le: c.init2000.le,
      status: 'active',
      powerRank: 193,
      prosperityRank: 193,
      initProsperityRank: 193,
    };
    const powerScore = Number(n.powerScore) > 0 ? Number(n.powerScore) : computePowerScore(n, year);
    const prosperityScore = Number(n.prosperityScore) > 0 ? Number(n.prosperityScore) : computeProsperityScore(n);
    return {
      iso3: c.iso3,
      iso2: c.iso2,
      status: n.status || 'active',
      powerScore,
      prosperityScore,
      powerRank: Number(n.powerRank) || 0,
      prosperityRank: Number(n.prosperityRank) || 0,
      atWarWith: n.atWarWith || null,
      singularityTrack: n.singularityTrack || null,
      hasNukes: Boolean(n.hasNukes),
      isPeer: Boolean(n.isPeer),
    };
  });

  const isProsperity = rankMode === 'prosperity';
  list.sort((a, b) => {
    const aActive = a.status === 'active' ? 1 : 0;
    const bActive = b.status === 'active' ? 1 : 0;
    if (bActive !== aActive) return bActive - aActive;
    return isProsperity
      ? b.prosperityScore - a.prosperityScore
      : b.powerScore - a.powerScore;
  });

  return list.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    score: isProsperity ? item.prosperityScore : item.powerScore,
  }));
}

/**
 * Build pure data model for the world situation modal (Top 15 + Doomsday Clock).
 * @param {object} world
 * @param {string} [playerIso3]
 * @param {'power'|'prosperity'} [rankMode='power']
 * @returns {object}
 */
export function buildWorldMapModel(world, playerIso3 = null, rankMode = 'power') {
  const safeWorld = world && typeof world === 'object' ? world : { year: 2000, era: 1, nations: {} };
  const mode = rankMode === 'prosperity' ? 'prosperity' : 'power';
  const sorted = buildSortedEntries(safeWorld, mode);
  const top15 = sorted.slice(0, 15);
  const targetIso = playerIso3 || safeWorld.playerIso3 || null;
  const playerEntry = targetIso ? sorted.find((e) => e.iso3 === targetIso) || null : null;

  let activeCount = 0;
  for (const item of sorted) {
    if (item.status === 'active') activeCount += 1;
  }

  const doomsdayClock = Math.max(5, Math.min(100, Number(safeWorld.doomsdayClock ?? 15)));
  const minutesToMidnight = Math.max(0.5, Number(((105 - doomsdayClock) * 0.14).toFixed(1)));
  const nuclearWinter = Math.max(0, Number(safeWorld.nuclearWinter ?? 0));

  let playerRankDelta = 0;
  if (playerEntry && targetIso) {
    const initNation = safeWorld.nations?.[targetIso];
    const baseRank = mode === 'prosperity'
      ? Number(initNation?.initProsperityRank || playerEntry.rank)
      : Number(initNation?.initPowerRank || playerEntry.rank);
    playerRankDelta = baseRank - playerEntry.rank;
  }

  return {
    year: Number(safeWorld.year ?? 2000),
    era: Number(safeWorld.era ?? 1),
    rankMode: mode,
    doomsdayClock,
    minutesToMidnight,
    nuclearWinter,
    activeCount,
    top15,
    playerEntry,
    playerRankDelta,
    dir: getDir(),
  };
}

function drawFuzzyBlob(ctx, cx, cy, rx, ry, rot, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
  } else {
    ctx.arc(cx, cy, (rx + ry) * 0.5, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

/**
 * Render abstract borderless fuzzy world map + 193 nation bubbles onto a 2D Canvas.
 * @param {HTMLCanvasElement|object} canvas
 * @param {object} world
 * @param {string|null} [playerIso3]
 * @param {{ backdropImage?: object }} [options]
 */
export function drawWorldMapCanvas(canvas, world, playerIso3 = null, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return false;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const w = Number(canvas.width || 960);
  const h = Number(canvas.height || 540);
  const year = Number(world?.year ?? 2000);
  const nuclearWinter = Number(world?.nuclearWinter ?? 0);

  const hasBackdropImg = Boolean(
    options.backdropImage
    && (options.backdropImage.naturalWidth === undefined || options.backdropImage.naturalWidth > 0)
    && options.backdropImage.complete !== false,
  );

  // Soft parchment ocean backdrop (ash tone during nuclear winter)
  ctx.fillStyle = nuclearWinter >= 20 ? '#31373d' : '#cfe2e8';
  ctx.fillRect(0, 0, w, h);

  if (hasBackdropImg) {
    ctx.save();
    ctx.globalAlpha = nuclearWinter >= 20 ? 0.65 : 0.96;
    try {
      ctx.drawImage(options.backdropImage, 0, 0, w, h);
    } catch {
      // Fallback safely if image cannot be drawn
    }
    ctx.restore();
    if (nuclearWinter >= 20) {
      ctx.save();
      ctx.fillStyle = 'rgba(28, 32, 38, 0.36)';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  // Gentle grid graticules (non-political)
  ctx.save();
  ctx.strokeStyle = nuclearWinter >= 20 ? 'rgba(200,210,220,0.1)' : 'rgba(29, 78, 95, 0.1)';
  ctx.lineWidth = 1;
  for (let gx = 1; gx < 6; gx += 1) {
    ctx.beginPath();
    ctx.moveTo((w * gx) / 6, 0);
    ctx.lineTo((w * gx) / 6, h);
    ctx.stroke();
  }
  for (let gy = 1; gy < 4; gy += 1) {
    ctx.beginPath();
    ctx.moveTo(0, (h * gy) / 4);
    ctx.lineTo(w, (h * gy) / 4);
    ctx.stroke();
  }
  ctx.restore();

  // M1 fallback fuzzy organic borderless continents (omitted when M2 cartoon map backdrop is loaded)
  if (!hasBackdropImg) {
    for (const [cxn, cyn, rxn, ryn, rot, fill] of LAND_BLOBS) {
      const blobFill = nuclearWinter >= 20 ? 'rgba(110, 114, 108, 0.65)' : fill;
      drawFuzzyBlob(ctx, cxn * w, cyn * h, rxn * w, ryn * h, rot, blobFill);
      drawFuzzyBlob(ctx, cxn * w, cyn * h, rxn * w * 1.12, ryn * h * 1.12, rot, 'rgba(180, 198, 165, 0.22)');
    }
  }

  const nations = world?.nations || {};
  const scores = COUNTRIES_193.map((c) => {
    const n = nations[c.iso3];
    const s = n ? (Number(n.powerScore) || computePowerScore(n, year)) : computePowerScore({ ...c.init2000, status: 'active' }, year);
    return s;
  });
  const maxScore = Math.max(1, ...scores);

  const sortedForLabels = [];
  const activeTarget = playerIso3 || world?.playerIso3 || null;

  for (let i = 0; i < COUNTRIES_193.length; i += 1) {
    const c = COUNTRIES_193[i];
    const n = nations[c.iso3] || { iso3: c.iso3, status: 'active', bloc: 'non_aligned' };
    const score = scores[i];
    const x = Math.max(12, Math.min(w - 12, Number(c.mapXY?.[0] ?? 0.5) * w));
    const y = Math.max(12, Math.min(h - 12, Number(c.mapXY?.[1] ?? 0.5) * h));
    const rel = Math.pow(Math.max(0.0001, score) / maxScore, 0.22);
    const radius = n.status === 'active' ? (3.2 + rel * 16.5) : 3.2;
    const color = resolveNationColor(n, world);
    const isPlayer = c.iso3 === activeTarget;

    if (isPlayer) {
      ctx.save();
      ctx.strokeStyle = '#9b2226';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, radius + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = n.status === 'active' ? 0.84 : 0.45;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = isPlayer ? 2.2 : 1;
    ctx.strokeStyle = isPlayer ? '#ffffff' : 'rgba(15, 23, 42, 0.35)';
    ctx.stroke();
    ctx.restore();

    if (n.status === 'active') {
      sortedForLabels.push({ iso3: c.iso3, iso2: c.iso2, x, y, radius, score, isPlayer });
    }
  }

  // Draw crisp labels for player + top 5 powers only to avoid clutter
  sortedForLabels.sort((a, b) => b.score - a.score);
  const labelPicks = new Map();
  for (const item of sortedForLabels.slice(0, 5)) {
    labelPicks.set(item.iso3, item);
  }
  const playerItem = sortedForLabels.find((i) => i.isPlayer);
  if (playerItem) labelPicks.set(playerItem.iso3, playerItem);

  ctx.save();
  ctx.font = '700 11px sans-serif';
  ctx.textAlign = 'center';
  for (const item of labelPicks.values()) {
    const label = item.isPlayer ? `★ ${item.iso3}` : item.iso3;
    ctx.fillStyle = item.isPlayer ? '#9b2226' : '#1e293b';
    ctx.fillText(label, item.x, Math.max(12, item.y - item.radius - 4));
  }
  ctx.restore();
  return true;
}

const DOOMSDAY_CLOCK_SENTINEL = '__DOOMSDAY_CLOCK_TOKEN__';

function resolveClockColor(doomsdayClock) {
  return doomsdayClock >= 70
    ? '#dc2626'
    : (doomsdayClock >= 40 ? '#d97706' : '#16a34a');
}

function splitDoomsdayMetaParts(model) {
  const clock = Math.max(5, Math.min(100, Number(model?.doomsdayClock ?? 15)));
  const mins = model?.minutesToMidnight ?? Math.max(0.5, Number(((105 - clock) * 0.14).toFixed(1)));
  const raw = t('world.minutes_to_midnight', { mins, clock: DOOMSDAY_CLOCK_SENTINEL });
  const idx = raw.indexOf(DOOMSDAY_CLOCK_SENTINEL);
  if (idx < 0) return { prefix: raw, suffix: '' };
  return {
    prefix: raw.slice(0, idx),
    suffix: raw.slice(idx + DOOMSDAY_CLOCK_SENTINEL.length),
  };
}

function buildTop15RowsHtml(model) {
  const lang = getLang();
  return (model?.top15 || [])
    .map((row) => {
      const isPlayer = model.playerEntry?.iso3 === row.iso3;
      const isPeer = !isPlayer && Boolean(row.isPeer);
      const name = countryName(row.iso2, lang);
      const statusBadge = row.status !== 'active'
        ? `<span class="world-row-status">${escapeHtml(t(`game.status_${row.status}`))}</span>`
        : (row.singularityTrack
          ? renderSpriteHtml('icons_tech_status', 'era_3', 14)
          : (row.atWarWith ? renderSpriteHtml('icons_tech_status', 'war_flame', 14) : ''));
      const peerBadge = isPeer
        ? ` <span class="rank-badge rank-badge--peer">${escapeHtml(t('end.badge_peer'))}</span>`
        : '';
      const scoreDisp = model.rankMode === 'prosperity'
        ? row.score.toFixed(1)
        : Math.round(row.score).toLocaleString();
      return (
        `<div class="world-rank-row${isPlayer ? ' is-player' : ''}${isPeer ? ' is-peer' : ''}" data-iso3="${escapeHtml(row.iso3)}">`
        + `<span class="world-rank-num">${biDiNum(`#${row.rank}`)}</span>`
        + `<img class="flag-icon" src="assets/flags/${escapeHtml(row.iso2.toLowerCase())}.svg" alt="${escapeHtml(row.iso3)}" />`
        + `<span class="world-rank-name">${escapeHtml(name)}${peerBadge}</span>`
        + `<span class="world-rank-score">${biDiNum(scoreDisp)} ${statusBadge}</span>`
        + '</div>'
      );
    })
    .join('');
}

function formatPlayerRankBannerText(model) {
  if (!model?.playerEntry) return '';
  const deltaStr = model.playerRankDelta > 0
    ? `▲${model.playerRankDelta}`
    : (model.playerRankDelta < 0 ? `▼${Math.abs(model.playerRankDelta)}` : '—');
  return t('world.player_rank_delta', { rank: model.playerEntry.rank, delta: deltaStr });
}

function buildDoomsdayHtml(model, compact = false) {
  const clock = Math.max(5, Math.min(100, Number(model?.doomsdayClock ?? 15)));
  const clockDisplay = Math.max(5, Math.min(100, Math.round(clock)));
  const activeCount = Number(model?.activeCount ?? 193);
  const clockColor = resolveClockColor(clock);
  const { prefix, suffix } = splitDoomsdayMetaParts(model);
  const cls = compact ? 'world-doomsday world-doomsday--compact' : 'world-doomsday panel-card';
  return (
    `<div class="${cls}">`
    + `<div class="panel-title"><span>${renderSpriteHtml('icons_metrics', 'doomsday', 18)} ${escapeHtml(t('world.doomsday_clock'))}</span><span><bdi dir="ltr" data-num-key="activeNations" data-num-fmt="active_nations">${escapeHtml(t('world.active_nations', { active: activeCount }))}</bdi></span></div>`
    + `<div class="dq-bar"><div class="dq-bar__fill" style="--bar-pct:${clock}%;background:${clockColor};"></div></div>`
    + `<div class="world-doomsday-meta"><span class="world-doomsday-prefix">${escapeHtml(prefix)}</span><bdi dir="ltr" data-num-key="doomsdayClock">${escapeHtml(clockDisplay)}</bdi><span class="world-doomsday-suffix">${escapeHtml(suffix)}</span></div>`
    + '</div>'
  );
}

function buildCanvasColHtml() {
  return (
    '<div class="world-map-canvas-col">'
    + '<canvas class="world-map-canvas" width="960" height="540"></canvas>'
    + '<div class="world-legend-row">'
    + `<span class="pill-badge"><i class="wl-dot wl-dot--active"></i>${escapeHtml(t('world.legend_active'))}</span>`
    + `<span class="pill-badge"><i class="wl-dot wl-dot--war"></i>${escapeHtml(t('world.legend_war'))}</span>`
    + `<span class="pill-badge"><i class="wl-dot wl-dot--nuked"></i>${escapeHtml(t('world.legend_nuked'))}</span>`
    + `<span class="pill-badge"><i class="wl-dot wl-dot--sing"></i>${escapeHtml(t('world.legend_singularity'))}</span>`
    + `<span class="pill-badge"><i class="wl-dot wl-dot--fallen"></i>${escapeHtml(t('world.legend_fallen'))}</span>`
    + '</div>'
    + '</div>'
  );
}

function buildLeaderboardHtml(model) {
  const mode = model?.rankMode === 'prosperity' ? 'prosperity' : 'power';
  const topTitle = mode === 'prosperity' ? t('world.top15_prosperity') : t('world.top15');
  const playerBannerText = formatPlayerRankBannerText(model);
  const playerBanner = playerBannerText
    ? `<div class="world-player-rank">${escapeHtml(playerBannerText)}</div>`
    : '';
  return (
    '<div class="world-leaderboard panel-card">'
    + '<div class="world-tab-row">'
    + `<button type="button" class="dq-btn world-tab-btn${mode === 'power' ? ' dq-btn--primary' : ' dq-btn--ghost'}" data-rank-mode="power">${escapeHtml(t('world.tab_power'))}</button>`
    + `<button type="button" class="dq-btn world-tab-btn${mode === 'prosperity' ? ' dq-btn--primary' : ' dq-btn--ghost'}" data-rank-mode="prosperity">${escapeHtml(t('world.tab_prosperity'))}</button>`
    + '</div>'
    + `<h3 class="world-top-heading">${escapeHtml(topTitle)}</h3>`
    + playerBanner
    + `<div class="world-rank-list dq-scroll">${buildTop15RowsHtml(model)}</div>`
    + '</div>'
  );
}

/**
 * Build reusable HTML for either the embedded inline world situation panel
 * or the inner body of the modal dialog.
 * @param {object} model
 * @param {{ embedded?: boolean }} [opts]
 * @returns {string}
 */
export function buildWorldMapPanelHtml(model, opts = {}) {
  const safeModel = model && typeof model === 'object' ? model : buildWorldMapModel(null);
  const embedded = Boolean(opts?.embedded);
  const dir = escapeHtml(safeModel.dir || getDir());
  const yearHtml = `<bdi dir="ltr" data-num-key="mapYear">${escapeHtml(Number(safeModel.year ?? 2000))}</bdi>`;

  if (embedded) {
    return (
      `<section class="panel-card world-map-inline" data-hud="world-map-inline" dir="${dir}">`
      + '<header class="world-map-header world-map-header--inline">'
      + '<div class="world-map-header-info">'
      + `<h3 class="world-map-title">${escapeHtml(t('world.title'))}</h3>`
      + `<p class="world-map-sub">${escapeHtml(t('world.no_borders_note'))} · ${yearHtml}</p>`
      + '</div>'
      + buildDoomsdayHtml(safeModel, true)
      + '</header>'
      + '<div class="world-map-grid world-map-grid--inline">'
      + buildCanvasColHtml()
      + `<aside class="world-map-side">${buildLeaderboardHtml(safeModel)}</aside>`
      + '</div>'
      + '</section>'
    );
  }

  return (
    '<header class="world-map-header">'
    + `<div><h2 class="world-map-title">${escapeHtml(t('world.title'))}</h2><p class="world-map-sub">${escapeHtml(t('world.no_borders_note'))} · ${yearHtml}</p></div>`
    + `<button type="button" class="dq-btn dq-btn--ghost world-close-btn">${escapeHtml(t('ui.close'))}</button>`
    + '</header>'
    + '<div class="world-map-grid">'
    + buildCanvasColHtml()
    + `<aside class="world-map-side">${buildDoomsdayHtml(safeModel, false)}${buildLeaderboardHtml(safeModel)}</aside>`
    + '</div>'
  );
}

function buildWorldModalHtml(model) {
  const dir = escapeHtml(model?.dir || getDir());
  return (
    `<div class="world-map-modal newspaper-backdrop is-open" role="dialog" aria-modal="true" dir="${dir}">`
    + `<article class="world-map-sheet panel-card">${buildWorldMapPanelHtml(model, { embedded: false })}</article>`
    + '</div>'
  );
}

function paintCanvasNode(canvas, world, playerIso3, opts = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return;
  const explicitImg = opts?.backdropImage;
  const cachedImg = !explicitImg && canvas._worldBackdropImg && canvas._worldBackdropImg.complete !== false
    && (canvas._worldBackdropImg.naturalWidth === undefined || canvas._worldBackdropImg.naturalWidth > 0)
    ? canvas._worldBackdropImg
    : null;
  const backdropImg = explicitImg || cachedImg;

  if (backdropImg) {
    drawWorldMapCanvas(canvas, world, playerIso3, { backdropImage: backdropImg });
    return;
  }

  const drawn = drawWorldMapCanvas(canvas, world, playerIso3);
  if (!drawn) return;

  canvas._worldLatestPaintArgs = { world, playerIso3 };
  if (typeof Image !== 'undefined' && !canvas._worldBackdropLoading) {
    canvas._worldBackdropLoading = true;
    const img = new Image();
    const mapUrl = getWorldMapUrl();
    img.onload = () => {
      canvas._worldBackdropLoading = false;
      if (img.naturalWidth !== undefined && img.naturalWidth <= 0) return;
      canvas._worldBackdropImg = img;
      if (canvas.dataset) {
        canvas.dataset.backdropLoaded = '1';
        canvas.dataset.backdropWidth = String(img.naturalWidth || 1600);
        canvas.dataset.backdropHeight = String(img.naturalHeight || 900);
        canvas.dataset.backdropSrc = mapUrl;
      }
      const latest = canvas._worldLatestPaintArgs || { world, playerIso3 };
      drawWorldMapCanvas(canvas, latest.world, latest.playerIso3, { backdropImage: img });
    };
    img.onerror = () => {
      canvas._worldBackdropLoading = false;
    };
    img.src = mapUrl;
  }
}

/**
 * Synchronize an existing world-map panel DOM node in place (preserving <canvas> and [data-num-key] nodes).
 * Safe in headless Node when panelEl or Canvas 2D context is absent.
 * @param {Element|object|null} panelEl
 * @param {object} world
 * @param {string|null} [playerIso3]
 * @param {'power'|'prosperity'} [rankMode='power']
 * @param {{ skipCanvas?: boolean, backdropImage?: object }} [opts]
 * @returns {object}
 */
export function syncWorldMapPanel(panelEl, world, playerIso3 = null, rankMode = 'power', opts = {}) {
  const mode = rankMode === 'prosperity' ? 'prosperity' : 'power';
  const model = buildWorldMapModel(world, playerIso3, mode);
  if (!panelEl || typeof panelEl.querySelector !== 'function') {
    return model;
  }

  const mapYearEl = panelEl.querySelector('[data-num-key="mapYear"]');
  if (mapYearEl) {
    mapYearEl.textContent = String(model.year);
  }

  const activeEl = panelEl.querySelector('[data-num-key="activeNations"]');
  if (activeEl) {
    activeEl.textContent = t('world.active_nations', { active: model.activeCount });
  }

  const clockColor = resolveClockColor(model.doomsdayClock);
  const barFillEl = panelEl.querySelector('.world-doomsday .dq-bar__fill')
    || panelEl.querySelector('.dq-bar__fill');
  if (barFillEl) {
    if (barFillEl.style && typeof barFillEl.style.setProperty === 'function') {
      barFillEl.style.setProperty('--bar-pct', `${model.doomsdayClock}%`);
      barFillEl.style.background = clockColor;
    } else {
      if (barFillEl.style && typeof barFillEl.style === 'object') {
        barFillEl.style['--bar-pct'] = `${model.doomsdayClock}%`;
        barFillEl.style.background = clockColor;
      }
      barFillEl.setAttribute?.('style', `--bar-pct:${model.doomsdayClock}%;background:${clockColor};`);
    }
  }

  const { prefix, suffix } = splitDoomsdayMetaParts(model);
  const prefixEl = panelEl.querySelector('.world-doomsday-prefix');
  const suffixEl = panelEl.querySelector('.world-doomsday-suffix');
  const clockEl = panelEl.querySelector('[data-num-key="doomsdayClock"]');
  const metaEl = panelEl.querySelector('.world-doomsday-meta');
  if (prefixEl) prefixEl.textContent = prefix;
  if (suffixEl) suffixEl.textContent = suffix;
  const clockDisplay = Math.max(5, Math.min(100, Math.round(Number(model.doomsdayClock ?? 15) || 0)));
  if (clockEl) {
    clockEl.textContent = String(clockDisplay);
  } else if (metaEl && !prefixEl && !suffixEl) {
    metaEl.textContent = t('world.minutes_to_midnight', {
      mins: model.minutesToMidnight,
      clock: clockDisplay,
    });
  }

  const headingEl = panelEl.querySelector('.world-top-heading');
  if (headingEl) {
    headingEl.textContent = mode === 'prosperity' ? t('world.top15_prosperity') : t('world.top15');
  }

  const playerRankEl = panelEl.querySelector('.world-player-rank');
  if (playerRankEl) {
    const bannerText = formatPlayerRankBannerText(model);
    playerRankEl.textContent = bannerText;
    if ('hidden' in playerRankEl) {
      playerRankEl.hidden = !bannerText;
    }
  }

  const tabBtns = panelEl.querySelectorAll?.('.world-tab-btn') || [];
  for (const btn of tabBtns) {
    const m = btn.getAttribute?.('data-rank-mode') || btn.dataset?.rankMode;
    btn.className = `dq-btn world-tab-btn${m === mode ? ' dq-btn--primary' : ' dq-btn--ghost'}`;
  }

  const listEl = panelEl.querySelector('.world-rank-list');
  if (listEl) {
    listEl.innerHTML = buildTop15RowsHtml(model);
  }

  if (!opts?.skipCanvas) {
    const canvas = panelEl.querySelector('.world-map-canvas');
    paintCanvasNode(canvas, world, playerIso3, opts);
  }

  return model;
}

export function closeWorldMapModal() {
  if (!activeWorldMapState) return;
  const { backdrop, doc, onKeyDown, onClose } = activeWorldMapState;
  activeWorldMapState = null;
  if (doc && typeof doc.removeEventListener === 'function' && onKeyDown) {
    doc.removeEventListener('keydown', onKeyDown);
  }
  if (backdrop && typeof backdrop.remove === 'function') {
    backdrop.remove();
  }
  if (typeof onClose === 'function') {
    onClose();
  }
}

/**
 * Open the World Situation Map modal (works cleanly in browser DOM and headless Node).
 * @param {object} world
 * @param {string|null} [playerIso3]
 * @param {{ document?: object, container?: object, rankMode?: 'power'|'prosperity', onClose?: () => void }} [handlers]
 * @returns {{ mounted: boolean, html: string, model: object, close: () => void }}
 */
export function openWorldMapModal(world, playerIso3 = null, handlers = {}) {
  let currentMode = handlers.rankMode === 'prosperity' ? 'prosperity' : 'power';
  const model = buildWorldMapModel(world, playerIso3, currentMode);
  const html = buildWorldModalHtml(model);
  const doc = handlers.document || (typeof document !== 'undefined' ? document : null);
  const mountTarget = handlers.container || doc?.body || null;

  if (!doc || typeof doc.createElement !== 'function' || !mountTarget || typeof mountTarget.appendChild !== 'function') {
    return { mounted: false, html, model, close: closeWorldMapModal };
  }

  closeWorldMapModal();

  const wrapper = doc.createElement('div');
  wrapper.innerHTML = html;
  const backdrop = wrapper.children?.[0] || wrapper.firstElementChild || wrapper;

  const paintCanvas = () => {
    paintCanvasNode(backdrop.querySelector?.('.world-map-canvas'), world, playerIso3);
  };

  const rebind = () => {
    const closeBtn = backdrop.querySelector?.('.world-close-btn');
    if (closeBtn) {
      closeBtn.onclick = closeWorldMapModal;
    }
    const tabBtns = backdrop.querySelectorAll?.('.world-tab-btn') || [];
    for (const btn of tabBtns) {
      btn.onclick = () => {
        const nextMode = btn.getAttribute?.('data-rank-mode') || btn.dataset?.rankMode;
        if (!nextMode || nextMode === currentMode) return;
        currentMode = nextMode === 'prosperity' ? 'prosperity' : 'power';
        syncWorldMapPanel(backdrop, world, playerIso3, currentMode, { skipCanvas: true });
      };
    }
  };

  const onKeyDown = (evt) => {
    if (evt?.key === 'Escape') {
      closeWorldMapModal();
    }
  };
  if (typeof doc.addEventListener === 'function') {
    doc.addEventListener('keydown', onKeyDown);
  }

  activeWorldMapState = { backdrop, doc, onKeyDown, onClose: handlers.onClose };
  mountTarget.appendChild(backdrop);
  paintCanvas();
  rebind();

  return { mounted: true, html, model, element: backdrop, close: closeWorldMapModal };
}
