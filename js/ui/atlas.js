/**
 * Atlas & art resource adapter (Ruling 7 contract).
 * M1 mode returns crisp inline SVG/Emoji placeholders with zero missing-image network errors.
 * M2 mode loads assets/atlases/*.json manifests, slices ui_dq_atlas 9-slice tokens, and swaps cleanly to packed PNG assets.
 */

import { EVENT_ILLUSTRATION_KEYS, LEGACY_EVENT_ILLUSTRATION_KEYS } from '../data/events/index.js';

const VALID_EVENT_KEYS = new Set(EVENT_ILLUSTRATION_KEYS);
const DEFAULT_AVAILABLE_EVENT_KEYS = new Set(LEGACY_EVENT_ILLUSTRATION_KEYS);

const SPRITE_GLYPHS = {
  icons_moods: {
    happy: '😊',
    ecstatic: '🤩',
    rich_smug: '🤑',
    calm: '😌',
    slacking: '🥱',
    nervous: '😰',
    confused: '😵‍💫',
    clown: '🤡',
    angry: '😠',
    riot: '🪧',
    sad: '😢',
    crash_shock: '🤯',
    sick_mask: '😷',
    radiation: '☢️',
    hyped_tech: '🌟',
    scheme: '😎',
  },
  icons_metrics: {
    treasury: '💰',
    pc: '🏛️',
    swissFund: '🕶️',
    economy: '📈',
    happiness: '🎉',
    liberty: '🕊️',
    stability: '🛡️',
    tech: '🔬',
    military: '⚔️',
    prestige: '🌐',
    ecology: '🌿',
    crown: '👑',
    debt: '📉',
    pop: '👥',
    nuke: '☢️',
    doomsday: '⏳',
  },
  icons_actions: {
    industry: '🏭',
    tech_gamble: '🧪',
    welfare: '🎁',
    military: '🎖️',
    tax_haven: '🏝️',
    parliament: '🗳️',
    strongman: '🦁',
    technocracy: '⚙️',
    oligarchy: '💼',
    commune: '🌾',
    monarchy: '👑',
    neutral: '🕊️',
    ally_bloc: '🤝',
    wolf_diplomacy: '📢',
    isolation: '🚧',
    secret_gear: '🗝️',
  },
  icons_tech_status: {
    ai: '🤖',
    robotics: '🦾',
    biotech: '🧬',
    fusion: '⚛️',
    space: '🚀',
    interstellar: '🛸',
    new_physics: '🌌',
    era_1: '📜',
    era_2: '💠',
    era_3: '✨',
    war_flame: '🔥',
    sanctions_chain: '⛓️',
    ultimatum_hourglass: '⌛',
    faction_happy: '😄',
    faction_angry: '💢',
    sea_level_alert: '🌊',
  },
};

const CATEGORY_VISUALS = {
  disaster: { bg: '#d9ccb3', fg: '#5a2e16', badge: '🌪️', label: 'DISASTER' },
  economy: { bg: '#dfd8be', fg: '#2b4f2f', badge: '💹', label: 'ECONOMY' },
  politics: { bg: '#e6dcc5', fg: '#6b1d24', badge: '🏛️', label: 'POLITICS' },
  war: { bg: '#d6c6bd', fg: '#5d1414', badge: '⚔️', label: 'CRISIS' },
  diplomacy: { bg: '#d3dce2', fg: '#1c3e5e', badge: '🌐', label: 'DIPLOMACY' },
  tech: { bg: '#cfd9e6', fg: '#13315c', badge: '🛸', label: 'FRONTIER' },
  weird: { bg: '#dfd1de', fg: '#44224f', badge: '🃏', label: 'SPECIAL' },
};

const ROLE_STYLES = {
  finance: { coat: '#1e4d3b', prop: '🧮', label: 'FIN' },
  military: { coat: '#3c4a2e', prop: '🎖️', label: 'MIL' },
  tech: { coat: '#244b7a', prop: '🥽', label: 'SCI' },
  diplomacy: { coat: '#572b4e', prop: '🎙️', label: 'DIP' },
  interior: { coat: '#4f3b28', prop: '📜', label: 'INT' },
  broker: { coat: '#23262e', prop: '🕶️', label: 'BRK' },
};

const VARIANT_SKIN = {
  east_asia: '#f3d0b5',
  western: '#f5d7c4',
  mena_south_asia: '#d4a17a',
  africa_latam: '#8c5a3c',
};

const CULTURE_VARIANT = Object.freeze({
  sinic: 'east_asia',
  'sea-mainland': 'east_asia',
  'sea-maritime': 'east_asia',
  'sas-indic': 'mena_south_asia',
  'sas-islam': 'mena_south_asia',
  persia: 'mena_south_asia',
  'arab-core': 'mena_south_asia',
  'turkic-caucasus': 'mena_south_asia',
  maghreb: 'mena_south_asia',
  anglo: 'western',
  'west-north-euro': 'western',
  'east-euro': 'western',
  balkan: 'western',
  'hispanic-latam': 'africa_latam',
  caribbean: 'africa_latam',
  'central-africa': 'africa_latam',
  'east-africa': 'africa_latam',
  'west-africa': 'africa_latam',
  'southern-africa': 'africa_latam',
  horn: 'africa_latam',
  oceania: 'africa_latam',
});

const UI_CSS_PROP_MAP = Object.freeze({
  panel_blue_9slice: ['--dq-panel-blue-img', '--dq-panel-blue-slice'],
  scroll_parchment_9slice: ['--dq-scroll-parchment-img', '--dq-scroll-parchment-slice'],
  btn_normal: ['--dq-btn-normal-img', '--dq-btn-normal-slice'],
  btn_hover: ['--dq-btn-hover-img', '--dq-btn-hover-slice'],
  btn_pressed: ['--dq-btn-pressed-img', '--dq-btn-pressed-slice'],
  progress_frame: ['--dq-progress-frame-img', '--dq-progress-frame-slice'],
  progress_fill: ['--dq-progress-fill-img', '--dq-progress-fill-slice'],
  ribbon_gold: ['--dq-ribbon-gold-img', '--dq-ribbon-gold-slice'],
  seal_stamp: ['--dq-seal-stamp-img', null],
  scrollbar_thumb: ['--dq-scrollbar-thumb-img', '--dq-scrollbar-thumb-slice'],
});

const ATLAS_NAMES = ['icons_metrics', 'icons_actions', 'icons_tech_status', 'icons_moods', 'ui_dq_atlas'];
const atlasManifests = new Map();
const uiSliceDataUrls = new Map();
let m2ArtLoaded = false;
let availableEventArt = new Set(DEFAULT_AVAILABLE_EVENT_KEYS);

/**
 * Override the set of available event banner PNG keys (filtered to valid 140 keys).
 * Pass null/undefined to reset to the 28 legacy baseline keys.
 * @param {Iterable<string>|null|undefined} keys
 */
export function setAvailableEventArt(keys) {
  if (keys == null || typeof keys === 'string' || typeof keys[Symbol.iterator] !== 'function') {
    availableEventArt = new Set(DEFAULT_AVAILABLE_EVENT_KEYS);
    return;
  }
  const next = new Set();
  for (const k of keys) {
    if (typeof k === 'string' && VALID_EVENT_KEYS.has(k)) {
      next.add(k);
    }
  }
  availableEventArt = next;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function encodeSvgDataUri(svgText) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
}

function shouldAttemptNetworkFetch(options) {
  if (options?.fetchManifests === true) return true;
  if (typeof globalThis !== 'undefined' && globalThis.__WORLD2100_M2_READY__ === true) return true;
  if (typeof document !== 'undefined' && typeof document.querySelector === 'function') {
    const meta = document.querySelector('meta[name="world2100-m2-art"][content="true"]');
    if (meta) return true;
  }
  return false;
}

function clearUiThemeVars() {
  uiSliceDataUrls.clear();
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.documentElement.classList?.remove('m2-art-ready');
  const style = document.documentElement.style;
  if (style && typeof style.removeProperty === 'function') {
    for (const [imgProp, sliceProp] of Object.values(UI_CSS_PROP_MAP)) {
      if (imgProp) style.removeProperty(imgProp);
      if (sliceProp) style.removeProperty(sliceProp);
    }
  }
}

function loadImageElement(src, timeoutMs = 2500) {
  if (typeof Image === 'undefined' || !src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (val) => {
      if (!settled) {
        settled = true;
        resolve(val);
      }
    };
    img.onload = () => {
      if (img.naturalWidth === undefined || img.naturalWidth > 0) finish(img);
      else finish(null);
    };
    img.onerror = () => finish(null);
    img.src = src;
    if (typeof setTimeout === 'function') {
      setTimeout(() => finish(null), timeoutMs);
    }
  });
}

async function hydrateUiAtlasCssVars(uiManifest) {
  if (!uiManifest?.frames || typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return false;
  }
  const imgUrl = uiManifest.image || 'assets/atlases/ui_dq_atlas.png';
  const img = await loadImageElement(imgUrl);
  if (!img) return false;

  const rootStyle = document.documentElement?.style;
  let slicedAny = false;

  for (const [key, rect] of Object.entries(uiManifest.frames)) {
    if (!rect || rect.w <= 0 || rect.h <= 0) continue;
    const cv = document.createElement('canvas');
    cv.width = rect.w;
    cv.height = rect.h;
    const ctx = typeof cv.getContext === 'function' ? cv.getContext('2d') : null;
    if (!ctx || typeof ctx.drawImage !== 'function' || typeof cv.toDataURL !== 'function') continue;

    ctx.clearRect(0, 0, rect.w, rect.h);
    ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
    const dataUrl = cv.toDataURL('image/png');
    uiSliceDataUrls.set(key, dataUrl);
    slicedAny = true;

    const propPair = UI_CSS_PROP_MAP[key];
    if (propPair && rootStyle && typeof rootStyle.setProperty === 'function') {
      const [imgProp, sliceProp] = propPair;
      if (imgProp) rootStyle.setProperty(imgProp, `url("${dataUrl}")`);
      const ns = uiManifest.nineSlice?.[key];
      if (sliceProp && ns) {
        rootStyle.setProperty(sliceProp, `${ns.top} ${ns.right} ${ns.bottom} ${ns.left} fill`);
      }
    }
  }

  if (slicedAny && document.documentElement?.classList) {
    document.documentElement.classList.add('m2-art-ready');
  }
  return slicedAny;
}

/**
 * Initialize sprite atlas manifests (M1 skips network probing unless M2 ready flag or manifests are supplied).
 * @param {{ manifests?: Record<string, object>, basePath?: string, fetchManifests?: boolean, reset?: boolean, sliceUiAtlas?: boolean }} [options]
 * @returns {Promise<boolean>}
 */
export async function initAtlasManifests(options = {}) {
  if (options?.reset) {
    atlasManifests.clear();
    m2ArtLoaded = false;
    availableEventArt = new Set(DEFAULT_AVAILABLE_EVENT_KEYS);
    clearUiThemeVars();
    return false;
  }

  if (options?.manifests && typeof options.manifests === 'object') {
    atlasManifests.clear();
    clearUiThemeVars();
    if (options.eventArtAvailable !== undefined) {
      setAvailableEventArt(options.eventArtAvailable);
    }
    for (const [name, manifest] of Object.entries(options.manifests)) {
      if (manifest && typeof manifest === 'object') {
        atlasManifests.set(name, manifest);
      }
    }
    m2ArtLoaded = atlasManifests.size > 0;
    if (m2ArtLoaded && options.sliceUiAtlas !== false && atlasManifests.has('ui_dq_atlas')) {
      await hydrateUiAtlasCssVars(atlasManifests.get('ui_dq_atlas'));
    }
    return m2ArtLoaded;
  }

  if (!shouldAttemptNetworkFetch(options) || typeof fetch !== 'function') {
    m2ArtLoaded = atlasManifests.size > 0;
    return m2ArtLoaded;
  }

  const basePath = (options.basePath || 'assets/atlases').replace(/\/+$/, '');
  const eventsManifestUrl = options.eventsManifestUrl || (
    basePath.endsWith('/atlases')
      ? `${basePath.slice(0, -'/atlases'.length)}/events/manifest.json`
      : 'assets/events/manifest.json'
  );
  const [results, evManifestResult] = await Promise.all([
    Promise.allSettled(
      ATLAS_NAMES.map(async (name) => {
        const res = await fetch(`${basePath}/${name}.json`);
        if (!res.ok) return null;
        const json = await res.json();
        return [name, json];
      }),
    ),
    fetch(eventsManifestUrl)
      .then(async (res) => (res && res.ok ? res.json() : null))
      .catch(() => null),
  ]);

  if (Array.isArray(evManifestResult?.available)) {
    setAvailableEventArt(evManifestResult.available);
  } else {
    availableEventArt = new Set(DEFAULT_AVAILABLE_EVENT_KEYS);
  }

  atlasManifests.clear();
  clearUiThemeVars();
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value) {
      const [name, data] = r.value;
      if (data && typeof data === 'object' && data.frames && typeof data.frames === 'object') {
        atlasManifests.set(name, data);
      }
    }
  }
  m2ArtLoaded = atlasManifests.size > 0;
  if (m2ArtLoaded && options.sliceUiAtlas !== false && atlasManifests.has('ui_dq_atlas')) {
    await hydrateUiAtlasCssVars(atlasManifests.get('ui_dq_atlas'));
  }
  return m2ArtLoaded;
}

/**
 * Report whether M2 packed atlas manifests are currently active.
 * @returns {boolean}
 */
export function isM2ArtLoaded() {
  return m2ArtLoaded;
}

/**
 * Retrieve loaded manifest object for an atlas name, if available.
 * @param {string} atlasName
 * @returns {object|null}
 */
export function getAtlasManifest(atlasName) {
  return atlasManifests.get(atlasName) || null;
}

/**
 * Retrieve frame coordinates { x, y, w, h } from a loaded atlas manifest.
 * @param {string} atlasName
 * @param {string} key
 * @returns {{ x: number, y: number, w: number, h: number }|null}
 */
export function getAtlasFrame(atlasName, key) {
  const manifest = atlasManifests.get(atlasName);
  return manifest?.frames?.[key] || manifest?.sprites?.[key] || null;
}

/**
 * Retrieve sliced UI data URI from ui_dq_atlas when running in browser M2 mode.
 * @param {string} key
 * @returns {string|null}
 */
export function getUiSliceUrl(key) {
  return uiSliceDataUrls.get(key) || null;
}

/**
 * Resolve deterministic regional variant key for an official portrait.
 * @param {object} [st]
 * @returns {'east_asia'|'western'|'mena_south_asia'|'africa_latam'}
 */
export function resolveOfficialVariant(st) {
  const region = String(st?.region || st?.continent || '').toLowerCase();
  const culture = String(st?.culture || '').toLowerCase();

  if (culture === 'brazil-luso') {
    return region === 'europe' ? 'western' : 'africa_latam';
  }
  if (Object.prototype.hasOwnProperty.call(CULTURE_VARIANT, culture)) {
    return CULTURE_VARIANT[culture];
  }

  if (
    culture.includes('south-asia')
    || culture.includes('indic')
    || culture.includes('sas-')
    || culture.includes('persia')
    || culture.includes('arab')
    || culture.includes('turkic')
    || culture.includes('maghreb')
    || culture.includes('islam')
  ) {
    return 'mena_south_asia';
  }
  if (culture.includes('sinic') || culture.includes('confucian') || culture.includes('east-asia') || culture.includes('sea-')) {
    return 'east_asia';
  }
  if (culture.includes('anglo') || culture.includes('north-america') || culture.includes('euro') || culture.includes('balkan')) {
    return 'western';
  }
  if (culture.includes('africa') || culture.includes('latam') || culture.includes('caribbean') || culture.includes('horn')) {
    return 'africa_latam';
  }

  if (region === 'mena') return 'mena_south_asia';
  if (region === 'asia') return 'east_asia';
  if (region === 'africa' || region === 'americas') return 'africa_latam';
  return 'western';
}

/**
 * Render an inline sprite element: M1 vector/emoji placeholder or M2 atlas-sliced sprite.
 * @param {string} atlasName
 * @param {string} key
 * @param {number} [sizePx=24]
 * @returns {string}
 */
export function renderSpriteHtml(atlasName, key, sizePx = 24) {
  const safeSize = Math.max(12, Math.min(256, Math.round(Number(sizePx) || 24)));
  const safeAtlas = escapeAttr(atlasName || 'icons_moods');
  const safeKey = escapeAttr(key || 'calm');
  const manifest = atlasManifests.get(atlasName);
  const frame = manifest?.frames?.[key] || manifest?.sprites?.[key];

  if (m2ArtLoaded && manifest && frame) {
    const imgPath = escapeAttr(manifest.image || `assets/atlases/${atlasName}.png`);
    const sheetW = Number(manifest.width || 1024);
    const sheetH = Number(manifest.height || 1024);
    const frameW = Math.max(1, Number(frame.w || 256));
    const frameH = Math.max(1, Number(frame.h || 256));
    const boxW = frameW === frameH ? safeSize : Math.max(12, Math.round((safeSize * frameW) / frameH));
    const boxH = safeSize;
    const scaleX = boxW / frameW;
    const scaleY = boxH / frameH;
    const bgW = Math.round(sheetW * scaleX);
    const bgH = Math.round(sheetH * scaleY);
    const bgX = -Math.round(Number(frame.x || 0) * scaleX);
    const bgY = -Math.round(Number(frame.y || 0) * scaleY);
    return (
      `<span class="dq-sprite dq-sprite--atlas" data-atlas="${safeAtlas}" data-key="${safeKey}" `
      + `role="img" aria-label="${safeKey}" `
      + `style="width:${boxW}px;height:${boxH}px;background-image:url('${imgPath}');`
      + `background-size:${bgW}px ${bgH}px;background-position:${bgX}px ${bgY}px;"></span>`
    );
  }

  const glyph = SPRITE_GLYPHS[atlasName]?.[key] || '🎭';
  const fontSize = Math.max(11, Math.round(safeSize * 0.72));
  return (
    `<span class="dq-sprite dq-sprite--placeholder" data-atlas="${safeAtlas}" data-key="${safeKey}" `
    + `role="img" aria-label="${safeKey}" `
    + `style="width:${safeSize}px;height:${safeSize}px;font-size:${fontSize}px;">${glyph}</span>`
  );
}

/**
 * Render an RTL-safe corner mood badge using icons_moods atlas slice or M1 placeholder.
 * @param {string} moodKey
 * @param {number} [sizePx=24]
 * @param {{ title?: string, ariaLabel?: string }} [opts]
 * @returns {string}
 */
export function renderMoodBadge(moodKey, sizePx = 24, opts = {}) {
  const sprite = renderSpriteHtml('icons_moods', moodKey || 'calm', sizePx);
  const titleAttr = opts.title ? ` title="${escapeAttr(opts.title)}"` : '';
  const ariaAttr = opts.ariaLabel ? ` aria-label="${escapeAttr(opts.ariaLabel)}"` : '';
  return `<span class="official-mood-badge" style="inset-inline-end:4px;inset-block-end:4px;"${titleAttr}${ariaAttr}>${sprite}</span>`;
}

/**
 * Build deterministic 16:9 inline SVG data URI fallback for an event category/subtype.
 * @param {string} category
 * @param {string} subtype
 * @returns {string}
 */
export function getEventArtFallbackDataUri(category, subtype) {
  const safeCat = CATEGORY_VISUALS[category] ? category : 'weird';
  const vis = CATEGORY_VISUALS[safeCat];
  const subLabel = escapeXml(String(subtype || 'other').replace(/_/g, ' ').toUpperCase());
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">',
    `<rect width="640" height="360" fill="${vis.bg}"/>`,
    `<rect x="14" y="14" width="612" height="332" fill="none" stroke="${vis.fg}" stroke-width="4" stroke-dasharray="10 4"/>`,
    `<circle cx="320" cy="156" r="84" fill="none" stroke="${vis.fg}" stroke-width="3" opacity="0.32"/>`,
    `<circle cx="320" cy="156" r="62" fill="${vis.fg}" opacity="0.12"/>`,
    `<text x="320" y="178" text-anchor="middle" font-size="72">${vis.badge}</text>`,
    `<text x="320" y="294" text-anchor="middle" font-family="Georgia,serif" font-size="24" font-weight="700" fill="${vis.fg}">${vis.label} · ${subLabel}</text>`,
    '</svg>',
  ].join('');
  return encodeSvgDataUri(svg);
}

/**
 * Get illustration URL for an event category/subtype (M1 engraving SVG data URI or M2 PNG path).
 * @param {string} category
 * @param {string} subtype
 * @returns {string}
 */
export function getEventArtUrl(category, subtype) {
  const safeCat = CATEGORY_VISUALS[category] ? category : 'weird';
  const candidate = `${safeCat}_${subtype || 'other'}`;
  const resolvedKey = VALID_EVENT_KEYS.has(candidate) ? candidate : `${safeCat}_other`;

  if (m2ArtLoaded) {
    const finalKey = availableEventArt.has(resolvedKey) ? resolvedKey : `${safeCat}_other`;
    return `assets/events/${finalKey}.png`;
  }

  return getEventArtFallbackDataUri(safeCat, subtype);
}

/**
 * Get 3:4 vertical official portrait URL (M1 charcoal inline SVG or M2/v6 PNG path).
 * @param {string} role
 * @param {string} [variant='western']
 * @returns {string}
 */
export function getOfficialPortraitUrl(role, variant = 'western') {
  const safeRole = ROLE_STYLES[role] ? role : 'interior';
  const safeVariant = VARIANT_SKIN[variant] ? variant : 'western';

  if (m2ArtLoaded) {
    return `assets/officials/${safeRole}_${safeVariant}.png`;
  }

  const style = ROLE_STYLES[safeRole];
  const skin = VARIANT_SKIN[safeVariant];
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320">',
    '<rect width="240" height="320" fill="#26282e"/>',
    `<path d="M32 320 C32 222 208 222 208 320 Z" fill="${style.coat}" stroke="#12141a" stroke-width="5"/>`,
    '<path d="M96 226 L120 264 L144 226 Z" fill="#ebe3cf" stroke="#12141a" stroke-width="3"/>',
    `<circle cx="120" cy="128" r="56" fill="${skin}" stroke="#12141a" stroke-width="5"/>`,
    '<path d="M66 112 C72 62 168 62 174 112 C150 92 90 92 66 112 Z" fill="#1b1c22"/>',
    '<circle cx="100" cy="132" r="5" fill="#12141a"/>',
    '<circle cx="140" cy="132" r="5" fill="#12141a"/>',
    '<path d="M106 154 Q120 164 134 154" fill="none" stroke="#12141a" stroke-width="4" stroke-linecap="round"/>',
    `<text x="44" y="286" font-size="34">${style.prop}</text>`,
    `<text x="218" y="34" text-anchor="end" font-family="monospace" font-size="18" font-weight="700" fill="#e8b04b">${style.label}</text>`,
    '</svg>',
  ].join('');
  return encodeSvgDataUri(svg);
}

/**
 * Get stylized parchment world map backdrop URL (M1 SVG or M2 PNG path).
 * @returns {string}
 */
export function getWorldMapUrl() {
  if (m2ArtLoaded) {
    return 'assets/map/world_blur_dq.png';
  }
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">',
    '<rect width="1600" height="900" fill="#d9e5dc"/>',
    '<g fill="#c2d2b5" stroke="#96ab8c" stroke-width="4" opacity="0.9">',
    '<ellipse cx="360" cy="300" rx="190" ry="125"/>',
    '<ellipse cx="470" cy="610" rx="115" ry="165"/>',
    '<ellipse cx="830" cy="240" rx="145" ry="85"/>',
    '<ellipse cx="835" cy="520" rx="135" ry="175"/>',
    '<ellipse cx="1160" cy="320" rx="220" ry="145"/>',
    '<ellipse cx="1310" cy="670" rx="105" ry="70"/>',
    '</g>',
    '</svg>',
  ].join('');
  return encodeSvgDataUri(svg);
}
