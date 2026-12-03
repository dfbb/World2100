/**
 * Dynamic 5-stage national skyline SVG banner:
 * agrarian village -> industrial smokestacks -> modern skyscrapers -> fusion dome -> orbital starport.
 */

import { t, countryName, getLang } from '../i18n/index.js';

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hasItem(collection, key) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(key);
  if (Array.isArray(collection)) return collection.includes(key);
  return Boolean(collection[key]);
}

/**
 * Determine current visual skyline stage from economy, tech, era, and wonders.
 * @param {object} st
 * @returns {'agrarian'|'industrial'|'modern'|'fusion'|'orbital'}
 */
export function getSceneStage(st) {
  const safe = st && typeof st === 'object' ? st : {};
  const year = Number(safe.year ?? 2000);
  const era = year < 2026 ? 1 : (year < 2060 ? 2 : 3);
  const econ = Number(safe.economy ?? 40);
  const tech = Number(safe.tech ?? 30);
  const urban = Number(safe.urban ?? 35);
  const lvls = safe.techLevels || {};

  if (
    hasItem(safe.wonders, 'star_ark')
    || hasItem(safe.wonders, 'space_elevator')
    || hasItem(safe.flags, 'star_ark_complete')
    || hasItem(safe.flags, 'space_elevator_complete')
    || Number(lvls.interstellar ?? 0) >= 2
    || Number(lvls.space ?? 0) >= 3
    || (tech >= 135 && era >= 3)
  ) {
    return 'orbital';
  }

  if (
    hasItem(safe.wonders, 'ai_overlord')
    || hasItem(safe.wonders, 'immortality')
    || hasItem(safe.flags, 'ai_overlord_complete')
    || hasItem(safe.flags, 'immortality_complete')
    || Number(lvls.fusion ?? 0) >= 2
    || tech >= 95
    || (era >= 3 && econ >= 60)
  ) {
    return 'fusion';
  }

  if ((econ >= 62 && tech >= 50) || (era >= 2 && tech >= 55) || urban >= 65) {
    return 'modern';
  }

  if (econ >= 35 || tech >= 30 || urban >= 35 || era >= 2) {
    return 'industrial';
  }

  return 'agrarian';
}

function renderStageSky(stage, isAsh) {
  if (isAsh) {
    return (
      '<defs><linearGradient id="sbSky" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="#2c3135"/><stop offset="100%" stop-color="#5d5852"/>'
      + '</linearGradient></defs>'
      + '<rect width="800" height="180" fill="url(#sbSky)"/>'
      + '<circle cx="120" cy="48" r="20" fill="#a89f91" opacity="0.55"/>'
      + '<g fill="#d6d3d1" opacity="0.35">'
      + '<circle cx="210" cy="36" r="2"/><circle cx="340" cy="58" r="1.5"/><circle cx="520" cy="28" r="2"/>'
      + '<circle cx="640" cy="48" r="1.8"/><circle cx="710" cy="24" r="1.5"/>'
      + '</g>'
    );
  }
  const palettes = {
    agrarian: ['#9fd3e8', '#e6ecd6', '#fde68a', '#6ca965'],
    industrial: ['#8fa6b8', '#d9cbb8', '#f5b971', '#78716c'],
    modern: ['#1b4965', '#62b6cb', '#fef08a', '#334155'],
    fusion: ['#0c1c3d', '#1d4ed8', '#67e8f9', '#1e293b'],
    orbital: ['#050816', '#161b3c', '#facc15', '#0f172a'],
  };
  const [top, bot, sun] = palettes[stage] || palettes.agrarian;
  const stars = (stage === 'fusion' || stage === 'orbital')
    ? '<g fill="#fef9c3" opacity="0.8"><circle cx="90" cy="28" r="1.5"/><circle cx="180" cy="18" r="1.2"/><circle cx="285" cy="34" r="1.8"/><circle cx="430" cy="20" r="1.3"/><circle cx="585" cy="32" r="1.6"/><circle cx="720" cy="24" r="1.4"/></g>'
    : '';
  return (
    `<defs><linearGradient id="sbSky" x1="0" y1="0" x2="0" y2="1">`
    + `<stop offset="0%" stop-color="${top}"/><stop offset="100%" stop-color="${bot}"/>`
    + '</linearGradient></defs>'
    + '<rect width="800" height="180" fill="url(#sbSky)"/>'
    + stars
    + `<circle cx="110" cy="46" r="22" fill="${sun}" opacity="0.9"/>`
  );
}

function renderStageStructures(stage, seaLevelRisk) {
  const ground = seaLevelRisk
    ? '<rect y="140" width="800" height="40" fill="#1e6091"/><path d="M0 144 Q40 136 80 144 T160 144 T240 144 T320 144 T400 144 T480 144 T560 144 T640 144 T720 144 T800 144 L800 180 L0 180 Z" fill="#2b7a9b" opacity="0.65"/>'
    : '<rect y="142" width="800" height="38" fill="#4f7748"/>';

  if (stage === 'agrarian') {
    return (
      '<path d="M0 142 Q180 98 370 142 Z" fill="#7aa067" opacity="0.8"/>'
      + '<path d="M310 142 Q560 88 800 142 Z" fill="#6b9158" opacity="0.85"/>'
      + ground
      + '<g>'
      + '<rect x="190" y="114" width="38" height="28" fill="#ebd9b4" stroke="#5c4028" stroke-width="2"/>'
      + '<polygon points="184,114 209,94 234,114" fill="#9b2226"/>'
      + '<rect x="260" y="118" width="34" height="24" fill="#e6cfa3" stroke="#5c4028" stroke-width="2"/>'
      + '<polygon points="255,118 277,100 299,118" fill="#b45309"/>'
      + '<rect x="468" y="96" width="16" height="46" fill="#d6c29f" stroke="#5c4028" stroke-width="2"/>'
      + '<line x1="476" y1="96" x2="454" y2="74" stroke="#5c4028" stroke-width="3"/>'
      + '<line x1="476" y1="96" x2="498" y2="74" stroke="#5c4028" stroke-width="3"/>'
      + '<line x1="476" y1="96" x2="454" y2="118" stroke="#5c4028" stroke-width="3"/>'
      + '<line x1="476" y1="96" x2="498" y2="118" stroke="#5c4028" stroke-width="3"/>'
      + '<circle cx="385" cy="116" r="14" fill="#3a6b35"/><rect x="382" y="128" width="6" height="14" fill="#6b4226"/>'
      + '<circle cx="620" cy="112" r="16" fill="#2d5a27"/><rect x="617" y="126" width="6" height="16" fill="#6b4226"/>'
      + '</g>'
    );
  }

  if (stage === 'industrial') {
    return (
      '<path d="M0 142 Q260 112 520 142 Z" fill="#6c757d" opacity="0.4"/>'
      + ground
      + '<g>'
      + '<rect x="140" y="98" width="84" height="44" fill="#7c5d45" stroke="#292524" stroke-width="2"/>'
      + '<polygon points="140,98 168,82 168,98 196,82 196,98 224,82 224,98" fill="#57534e"/>'
      + '<rect x="155" y="54" width="12" height="44" fill="#44403c"/>'
      + '<rect x="200" y="48" width="14" height="50" fill="#44403c"/>'
      + '<circle cx="164" cy="40" r="9" fill="#d6d3d1" opacity="0.7"/><circle cx="176" cy="29" r="11" fill="#e7e5e4" opacity="0.55"/>'
      + '<circle cx="212" cy="34" r="10" fill="#d6d3d1" opacity="0.75"/><circle cx="228" cy="22" r="13" fill="#e7e5e4" opacity="0.55"/>'
      + '<rect x="340" y="88" width="52" height="54" fill="#9ca3af" stroke="#1f2937" stroke-width="2"/>'
      + '<rect x="405" y="102" width="66" height="40" fill="#78716c" stroke="#1f2937" stroke-width="2"/>'
      + '<rect x="550" y="76" width="18" height="66" fill="#52525b"/>'
      + '<rect x="576" y="104" width="76" height="38" fill="#a8a29e" stroke="#1f2937" stroke-width="2"/>'
      + '</g>'
    );
  }

  if (stage === 'modern') {
    return (
      ground
      + '<g>'
      + '<rect x="140" y="68" width="38" height="74" fill="#475569" stroke="#1e293b" stroke-width="2"/>'
      + '<rect x="188" y="42" width="46" height="100" fill="#334155" stroke="#0f172a" stroke-width="2"/>'
      + '<rect x="244" y="56" width="36" height="86" fill="#64748b" stroke="#1e293b" stroke-width="2"/>'
      + '<rect x="296" y="28" width="52" height="114" fill="#1e3a5f" stroke="#0f172a" stroke-width="2"/>'
      + '<line x1="322" y1="28" x2="322" y2="10" stroke="#94a3b8" stroke-width="3"/>'
      + '<rect x="360" y="74" width="48" height="68" fill="#475569" stroke="#1e293b" stroke-width="2"/>'
      + '<rect x="424" y="50" width="42" height="92" fill="#3b82f6" opacity="0.85" stroke="#0f172a" stroke-width="2"/>'
      + '<rect x="480" y="84" width="54" height="58" fill="#334155" stroke="#0f172a" stroke-width="2"/>'
      + '<rect x="560" y="64" width="44" height="78" fill="#475569" stroke="#1e293b" stroke-width="2"/>'
      + '<g fill="#fde047" opacity="0.85">'
      + '<rect x="196" y="52" width="6" height="8"/><rect x="208" y="52" width="6" height="8"/><rect x="220" y="52" width="6" height="8"/>'
      + '<rect x="306" y="40" width="8" height="10"/><rect x="320" y="40" width="8" height="10"/><rect x="334" y="40" width="8" height="10"/>'
      + '<rect x="306" y="62" width="8" height="10"/><rect x="320" y="62" width="8" height="10"/><rect x="434" y="62" width="7" height="9"/>'
      + '</g>'
      + '</g>'
    );
  }

  if (stage === 'fusion') {
    return (
      ground
      + '<g>'
      + '<rect x="120" y="72" width="40" height="70" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>'
      + '<rect x="172" y="52" width="44" height="90" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>'
      + '<path d="M270 142 A130 98 0 0 1 530 142 Z" fill="#0ea5e9" fill-opacity="0.28" stroke="#67e8f9" stroke-width="3"/>'
      + '<path d="M315 142 A85 64 0 0 1 485 142 Z" fill="#38bdf8" fill-opacity="0.32" stroke="#bae6fd" stroke-width="2"/>'
      + '<circle cx="400" cy="112" r="18" fill="#e0f2fe" stroke="#22d3ee" stroke-width="3"/>'
      + '<rect x="564" y="62" width="48" height="80" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>'
      + '<rect x="626" y="84" width="54" height="58" fill="#0f172a" stroke="#22d3ee" stroke-width="1.5"/>'
      + '</g>'
    );
  }

  // orbital: Orbital elevator tether + docked starport + fusion city
  return (
    ground
    + '<g>'
    + '<line x1="400" y1="0" x2="400" y2="142" stroke="#facc15" stroke-width="4" stroke-dasharray="6 3"/>'
    + '<line x1="395" y1="0" x2="395" y2="142" stroke="#38bdf8" stroke-width="1.5" opacity="0.7"/>'
    + '<line x1="405" y1="0" x2="405" y2="142" stroke="#38bdf8" stroke-width="1.5" opacity="0.7"/>'
    + '<rect x="348" y="18" width="104" height="16" rx="6" fill="#334155" stroke="#facc15" stroke-width="2"/>'
    + '<polygon points="484,26 518,16 518,36" fill="#e2e8f0"/>'
    + '<path d="M310 142 A90 62 0 0 1 490 142 Z" fill="#f59e0b" fill-opacity="0.22" stroke="#facc15" stroke-width="2.5"/>'
    + '<rect x="160" y="64" width="42" height="78" fill="#1e1b4b" stroke="#a78bfa" stroke-width="1.5"/>'
    + '<rect x="216" y="46" width="46" height="96" fill="#1e1b4b" stroke="#facc15" stroke-width="1.5"/>'
    + '<rect x="538" y="54" width="48" height="88" fill="#1e1b4b" stroke="#facc15" stroke-width="1.5"/>'
    + '<rect x="602" y="74" width="44" height="68" fill="#1e1b4b" stroke="#38bdf8" stroke-width="1.5"/>'
    + '</g>'
  );
}

/**
 * Render an evolving national skyline SVG banner.
 * @param {object} st
 * @param {object} [worldCtx]
 * @returns {string}
 */
export function renderSceneBannerSVG(st, worldCtx = {}) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const stage = getSceneStage(safeSt);
  const nuclearWinter = Number(worldCtx?.globalNuclearWinter ?? worldCtx?.nuclearWinter ?? 0);
  const isAsh = nuclearWinter >= 20 || hasItem(safeSt.flags, 'nuke_strike');
  const stageLabel = t(`scene.stage.${stage}`);
  const country = countryName(safeSt.iso2 || safeSt.iso3 || 'UN', getLang());
  const caption = t('scene.caption', {
    country,
    stage: stageLabel,
    le: Math.round(Number(safeSt.le ?? 70)),
  });

  const svg = (
    `<svg class="scene-banner-svg" viewBox="0 0 800 180" width="100%" height="180" role="img" aria-label="${escapeXml(caption)}" data-stage="${escapeXml(stage)}">`
    + renderStageSky(stage, isAsh)
    + renderStageStructures(stage, Boolean(safeSt.seaLevelRisk))
    + '<rect x="12" y="12" width="260" height="28" rx="6" fill="rgba(15,23,42,0.72)"/>'
    + `<text x="24" y="31" font-size="13" font-weight="700" fill="#fef3c7" font-family="sans-serif">${escapeXml(stageLabel)}</text>`
    + '</svg>'
  );

  return (
    `<div class="scene-banner-wrap" data-stage="${escapeXml(stage)}">`
    + svg
    + `<div class="scene-banner-caption">${escapeXml(caption)}</div>`
    + '</div>'
  );
}
