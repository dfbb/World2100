/**
 * Three-era CSS theme drifting (2000-2026 / 2026-2060 / 2060-2100) + nuclear winter cold ash mode.
 * Safe in both browser DOM and headless Node environments.
 */

export const NUCLEAR_WINTER_THEME_THRESHOLD = 20;

export const ERA_THEME_CLASSES = Object.freeze([
  'era-1',
  'era-2',
  'era-3',
  'era-nuclear',
]);

export const ERA_THEME_TOKENS = Object.freeze({
  'era-1': Object.freeze({
    '--era-bg': '#efe9dc',
    '--era-surface': '#faf6ed',
    '--era-surface-alt': '#e6decd',
    '--era-ink': '#182226',
    '--era-ink-muted': '#536066',
    '--era-border': '#c5baa4',
    '--era-accent': '#9b2226',
    '--era-badge-bg': '#efe1c6',
  }),
  'era-2': Object.freeze({
    '--era-bg': '#0c1424',
    '--era-surface': '#132036',
    '--era-surface-alt': '#1a2c48',
    '--era-ink': '#e4f0ff',
    '--era-ink-muted': '#93b0d4',
    '--era-border': '#2a4770',
    '--era-accent': '#1bc5d8',
    '--era-badge-bg': '#173558',
  }),
  'era-3': Object.freeze({
    '--era-bg': '#080912',
    '--era-surface': '#121528',
    '--era-surface-alt': '#1c213d',
    '--era-ink': '#f4edd9',
    '--era-ink-muted': '#b6ab92',
    '--era-border': '#433c59',
    '--era-accent': '#e5b94c',
    '--era-badge-bg': '#262344',
  }),
  'era-nuclear': Object.freeze({
    '--era-bg': '#171a1c',
    '--era-surface': '#212529',
    '--era-surface-alt': '#2b3035',
    '--era-ink': '#d5dcde',
    '--era-ink-muted': '#939ea3',
    '--era-border': '#464e54',
    '--era-accent': '#df773c',
    '--era-badge-bg': '#352922',
  }),
});

const REDUCED_MOTION_STORAGE_KEY = 'world2100_reduced_motion';

/**
 * Determine canonical theme class name from simulation year and global nuclear winter severity.
 * @param {number} [year=2000]
 * @param {number} [nuclearWinter=0]
 * @returns {'era-1'|'era-2'|'era-3'|'era-nuclear'}
 */
export function resolveEraTheme(year = 2000, nuclearWinter = 0) {
  const safeWinter = Number(nuclearWinter ?? 0);
  if (Number.isFinite(safeWinter) && safeWinter >= NUCLEAR_WINTER_THEME_THRESHOLD) {
    return 'era-nuclear';
  }
  const safeYear = Number(year ?? 2000);
  if (safeYear < 2026) return 'era-1';
  if (safeYear < 2060) return 'era-2';
  return 'era-3';
}

function applyClassesAndTokens(el, theme, tokens) {
  if (!el) return;
  if (el.classList && typeof el.classList.remove === 'function') {
    el.classList.remove(...ERA_THEME_CLASSES);
    el.classList.add(theme);
  }
  if (el.dataset) {
    el.dataset.era = theme;
  }
  if (typeof el.setAttribute === 'function') {
    el.setAttribute('data-era', theme);
  }
  if (el.style && typeof el.style.setProperty === 'function' && tokens) {
    for (const [prop, val] of Object.entries(tokens)) {
      el.style.setProperty(prop, val);
    }
  }
}

function resolveTargetDoc(targetRoot) {
  if (targetRoot && targetRoot.documentElement) return targetRoot;
  if (targetRoot && targetRoot.ownerDocument) return targetRoot.ownerDocument;
  return typeof document !== 'undefined' ? document : null;
}

/**
 * Switch global era CSS classes and custom properties on documentElement and body.
 * @param {number} [year=2000]
 * @param {number} [nuclearWinter=0]
 * @param {object} [targetRoot]
 * @returns {'era-1'|'era-2'|'era-3'|'era-nuclear'}
 */
export function applyEraTheme(year = 2000, nuclearWinter = 0, targetRoot = null) {
  const theme = resolveEraTheme(year, nuclearWinter);
  const tokens = ERA_THEME_TOKENS[theme];
  const doc = resolveTargetDoc(targetRoot);

  if (doc?.documentElement) {
    applyClassesAndTokens(doc.documentElement, theme, tokens);
  }
  if (doc?.body) {
    applyClassesAndTokens(doc.body, theme, tokens);
  }
  if (targetRoot && targetRoot !== doc?.documentElement && targetRoot !== doc?.body) {
    applyClassesAndTokens(targetRoot, theme, tokens);
  }
  return theme;
}

/**
 * Read whether reduced motion is active via explicit class, storage, or prefers-reduced-motion.
 * @param {object} [targetRoot]
 * @returns {boolean}
 */
export function isReducedMotion(targetRoot = null) {
  const doc = resolveTargetDoc(targetRoot);
  if (targetRoot?.classList?.contains?.('reduced-motion')) return true;
  if (doc?.documentElement?.classList?.contains?.('reduced-motion')) return true;
  if (doc?.body?.classList?.contains?.('reduced-motion')) return true;
  try {
    if (typeof localStorage !== 'undefined' && localStorage?.getItem?.(REDUCED_MOTION_STORAGE_KEY) === '1') {
      return true;
    }
  } catch {
    // Ignore storage errors
  }
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
    }
  } catch {
    // Ignore matchMedia errors
  }
  return false;
}

/**
 * Toggle explicit reduced-motion class and persist user preference.
 * @param {boolean} enabled
 * @param {object} [targetRoot]
 * @returns {boolean}
 */
export function setReducedMotion(enabled, targetRoot = null) {
  const flag = Boolean(enabled);
  const doc = resolveTargetDoc(targetRoot);
  for (const el of [doc?.documentElement, doc?.body, targetRoot]) {
    if (el?.classList) {
      if (flag) el.classList.add('reduced-motion');
      else el.classList.remove('reduced-motion');
    }
  }
  try {
    if (typeof localStorage !== 'undefined' && localStorage?.setItem) {
      localStorage.setItem(REDUCED_MOTION_STORAGE_KEY, flag ? '1' : '0');
    }
  } catch {
    // Ignore storage errors
  }
  return flag;
}
