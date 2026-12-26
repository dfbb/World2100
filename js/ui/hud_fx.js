/**
 * Independent HUD feedback & animation overlay controller (#hud-fx-root, z-index: 850).
 * Drives the shared rAF loop (intra-year progress bar + in-place rolling counters),
 * throttled combat delta floats, non-focus official speech bubbles, and touch double-tap arming.
 * Safe in headless Node environments with null or stubbed DOM/timing globals.
 */

import { t, tCard, tSinkWonder, getLang, getDir, biDiNum } from '../i18n/index.js';
import { ANNUAL_REVENUE_BASE, METRIC_KEYS } from '../engine/sim.js';
import { FACTION_PAIRS, FACTION_IDS } from '../data/factions.js';
import { TECH_TRACK_IDS } from '../data/techs.js';
import { computePublicMoodGrid } from '../engine/mood.js';
import { isWorld, getWorldCtx } from '../engine/world_sim.js';
import { getOfficialPortraitUrl, resolveOfficialVariant } from './atlas.js';
import { isReducedMotion } from './era_themes.js';
import { clamp, escapeHtml } from '../data/contracts.js';
import { formatSignedNumber } from './policy_brief.js';

const SYM_PC = 'PC';
const SYM_TREASURY = '$';
const SYM_SWISS = 'S$';

const MAX_FLOATS_PER_FRAME = 10;
const MAX_ALIVE_FLOATS = 28;
const ANCHOR_STAGGER_WINDOW_MS = 350;
const ANCHOR_STAGGER_DELAY_MS = 70;
const ROLLOVER_FLASH_MS = 180;
const BUBBLE_PREVIEW_DELAY_MS = 80;
const BUBBLE_CONFIRM_MS = 3800;
const BUBBLE_WARN_MS = 2600;
const FLOAT_BASE_LIFETIME_MS = 950;
const RESOURCE_FLASH_MS = 520;
const DESKTOP_CARD_ANCHOR_MIN_VW = 1120;

const VALID_ROLES = new Set([
  'finance',
  'military',
  'tech',
  'diplomacy',
  'interior',
  'broker',
]);

const INVERSE_POLARITY_KEYS = new Set([
  'debtRatio',
  'bankruptCount',
  'doomsdayClock',
  'powerRank',
  'prosperityRank',
]);

const RESOURCE_KEYS = new Set(['treasury', 'pc', 'swissFund']);
const RANK_KEYS = new Set(['powerRank', 'prosperityRank']);
const MACRO_KEYS = new Set(['gdp', 'gdpPpp', 'pop']);
const METRIC_SET = new Set(METRIC_KEYS);
const FACTION_SET = new Set(FACTION_IDS);

const FACTION_PAIR_BY_ID = new Map(
  FACTION_PAIRS.flatMap((pair) => [
    [pair.left, pair.id],
    [pair.right, pair.id],
  ]),
);

const APP_STATES = new WeakMap();

function escapeAttrSelector(str) {
  return String(str ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function defaultNowMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    const n = performance.now();
    if (Number.isFinite(n)) return n;
  }
  return Date.now();
}

function formatCompactNumber(num) {
  const n = Number(num ?? 0);
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) >= 1e12) return `${(n / 1e12).toFixed(2)}T`;
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(Math.round(n));
}

function easeOutCubic(p) {
  const inv = 1 - clamp(p, 0, 1);
  return 1 - inv * inv * inv;
}

function setClass(el, cls, active) {
  if (!el?.classList) return;
  if (active) {
    el.classList.add?.(cls);
  } else {
    el.classList.remove?.(cls);
  }
}

function setStyleProp(el, prop, val) {
  if (!el?.style) return;
  const str = String(val);
  if (prop.startsWith('--')) {
    if (typeof el.style.setProperty === 'function') {
      el.style.setProperty(prop, str);
    } else {
      el.style[prop] = str;
    }
    return;
  }
  el.style[prop] = str;
  if (typeof el.style.setProperty === 'function') {
    const kebab = prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    el.style.setProperty(kebab, str);
  }
}

function removeNode(el) {
  if (!el) return;
  if (typeof el.remove === 'function') {
    el.remove();
    return;
  }
  if (el.parentNode && typeof el.parentNode.removeChild === 'function') {
    el.parentNode.removeChild(el);
    return;
  }
  if (el.parentNode && Array.isArray(el.parentNode.children)) {
    const idx = el.parentNode.children.indexOf(el);
    if (idx >= 0) el.parentNode.children.splice(idx, 1);
    el.parentNode = null;
  }
}

function getOrCreateAppState(appEl) {
  let state = APP_STATES.get(appEl);
  if (!state) {
    state = {
      snapshot: null,
      lastRunKey: null,
      activeRolls: new Map(),
      rollDisplays: new Map(),
      rafId: null,
      rafFn: null,
      cancelRafFn: null,
      nowFn: null,
      setTimeoutFn: (...a) => globalThis.setTimeout(...a),
      clearTimeoutFn: (...a) => globalThis.clearTimeout(...a),
      yearClock: null,
      lastYear: null,
      rolloverTimerId: null,
      floats: [],
      anchorStagger: new Map(),
      bubbleEl: null,
      bubbleMode: null,
      bubbleModel: null,
      bubbleAnchor: null,
      bubbleTimers: {
        showTimer: null,
        hideTimer: null,
        autoHideTimer: null,
      },
      touchArm: createTouchArmState(),
      speakingRole: null,
      endAnimatedKey: null,
      lastActionRef: null,
      miscTimers: new Set(),
    };
    APP_STATES.set(appEl, state);
  }
  return state;
}

function applyTimingOpts(state, opts) {
  if (!opts || typeof opts !== 'object') return;
  if (typeof opts.nowFn === 'function') state.nowFn = opts.nowFn;
  if (typeof opts.raf === 'function') state.rafFn = opts.raf;
  if (typeof opts.cancelRaf === 'function') state.cancelRafFn = opts.cancelRaf;
  if (typeof opts.setTimeout === 'function') state.setTimeoutFn = opts.setTimeout;
  if (typeof opts.clearTimeout === 'function') state.clearTimeoutFn = opts.clearTimeout;
}

function resolveNow(state, rafTs) {
  if (typeof state?.nowFn === 'function') {
    const n = Number(state.nowFn());
    if (Number.isFinite(n)) return n;
  }
  const cur = defaultNowMs();
  if (Number.isFinite(rafTs) && Math.abs(rafTs - cur) < 5000) {
    return rafTs;
  }
  return cur;
}

function resolveRaf(state) {
  if (typeof state?.rafFn === 'function') return state.rafFn;
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame;
  return null;
}

function resolveCancelRaf(state) {
  if (typeof state?.cancelRafFn === 'function') return state.cancelRafFn;
  if (typeof cancelAnimationFrame === 'function') return cancelAnimationFrame;
  return () => {};
}

function getViewportSize(doc, win) {
  const w = Number(win?.innerWidth ?? doc?.documentElement?.clientWidth ?? 1280);
  const h = Number(win?.innerHeight ?? doc?.documentElement?.clientHeight ?? 800);
  return {
    vw: Number.isFinite(w) && w > 0 ? w : 1280,
    vh: Number.isFinite(h) && h > 0 ? h : 800,
  };
}

function getVisibleAnchorRect(el, vw, vh) {
  if (!el || typeof el.getBoundingClientRect !== 'function') return null;
  const rect = el.getBoundingClientRect();
  if (!rect) return null;
  const left = Number(rect.left);
  const top = Number(rect.top);
  const width = Number(rect.width);
  const height = Number(rect.height);
  if (!Number.isFinite(left) || !Number.isFinite(top) || !Number.isFinite(width) || !Number.isFinite(height)) {
    return null;
  }
  if (width <= 0 || height <= 0) return null;
  const right = Number.isFinite(Number(rect.right)) ? Number(rect.right) : left + width;
  const bottom = Number.isFinite(Number(rect.bottom)) ? Number(rect.bottom) : top + height;
  if (right <= 0 || bottom <= 0 || left >= vw || top >= vh) return null;
  return { left, top, right, bottom, width, height };
}

function hasActiveModal(modalRoot, doc) {
  if (modalRoot) {
    const children = modalRoot.children;
    if (children && children.length > 0) {
      for (const child of children) {
        if (child && !child.hidden && child.getAttribute?.('hidden') === null) {
          return true;
        }
      }
    }
  }
  const openModal = doc?.querySelector?.('.newspaper-backdrop.is-open, [role="dialog"][aria-modal="true"]');
  return Boolean(openModal);
}

export function shortMetricLabel(i18nKey) {
  const raw = t(i18nKey);
  if (!raw || raw === i18nKey) return i18nKey.split('.').pop() || '';
  return raw.replace(/\s*\([^)]*\)\s*$/, '');
}

function formatNumValue(val, fmt, el) {
  const n = Number(val ?? 0);
  const safeN = Number.isFinite(n) ? n : 0;
  const rounded = Object.is(Math.round(safeN), -0) ? 0 : Math.round(safeN);
  switch (fmt) {
    case 'pct':
      return `${rounded}%`;
    case 'rank':
      return `#${rounded}`;
    case 'compact':
      return formatCompactNumber(safeN);
    case 'compact_usd':
      return `$${formatCompactNumber(safeN)}`;
    case 'lv':
      return `Lv.${rounded}`;
    case 'year_label':
      return t('ui.year_label', { year: rounded });
    case 'century_progress':
      return t('game.century_progress', { years: rounded });
    case 'chronicle_count':
      return t('game.chronicle_count', { count: rounded });
    case 'secret_ledger_count':
      return t('game.secret_ledger_count', { count: rounded });
    case 'active_nations':
      return t('world.active_nations', { active: rounded });
    case 'project_progress':
      return t('game.project_progress', { pct: rounded });
    case 'bankrupt_badge':
      return t('game.bankrupt_badge', { count: rounded });
    case 'peers_alive':
      return t('game.peers_alive', { rank: rounded });
    case 'summary_survived':
      return t('end.summary_survived', { active: rounded });
    case 'summary_fallen':
      return t('end.summary_fallen', { fallen: rounded });
    case 'summary_nuclear':
      return t('end.summary_nuclear', { level: rounded });
    case 'summary_size_pct':
      return t('end.summary_size_pct', { pct: rounded });
    case 'summary_continent_rank': {
      const total = Number(el?.dataset?.numTotal ?? el?.getAttribute?.('data-num-total') ?? 0) || rounded;
      return t('end.summary_continent_rank', { rank: rounded, total });
    }
    default:
      return String(rounded);
  }
}

function writeNumElement(el, val, fmt) {
  if (!el) return;
  const effectiveFmt = fmt || el.dataset?.numFmt || el.getAttribute?.('data-num-fmt') || 'int';
  const formatted = formatNumValue(val, effectiveFmt, el);
  if (el.tagName !== 'BDI' && el.children?.length === 1 && el.children[0]?.tagName === 'BDI') {
    el.children[0].textContent = formatted;
    return;
  }
  el.textContent = formatted;
}

function updateNumElements(appEl, key, val, highlightDir = 0) {
  const nodes = appEl.querySelectorAll?.(`[data-num-key="${escapeAttrSelector(key)}"]`) || [];
  for (const el of nodes) {
    writeNumElement(el, val);
    if (highlightDir > 0) {
      setClass(el, 'is-num-up', true);
      setClass(el, 'is-num-down', false);
    } else if (highlightDir < 0) {
      setClass(el, 'is-num-up', false);
      setClass(el, 'is-num-down', true);
    } else {
      setClass(el, 'is-num-up', false);
      setClass(el, 'is-num-down', false);
    }
  }
}

function normalizeFloatKey(key) {
  const str = String(key || '');
  if (FACTION_SET.has(str) || str === 'faction' || str === 'factions') return 'faction';
  if (str.startsWith('faction:') || str.startsWith('faction.') || str.startsWith('pair:')) return 'faction';
  return str;
}

function isCostKeyForAction(key, lastActionMeta) {
  const kind = lastActionMeta?.kind;
  if (kind === 'policy' && key === 'pc') return true;
  if (kind === 'tech' && key === 'treasury') return true;
  if (kind === 'swiss' && key === 'swissFund') return true;
  if (kind === 'choice' && (key === 'pc' || key === 'swissFund')) return true;
  if ((kind === 'draft_pick' || kind === 'draft_reroll') && (key === 'pc' || key === 'treasury')) return true;
  if (kind === 'strategic_action' && (key === 'pc' || key === 'treasury' || key === 'swissFund')) return true;
  return false;
}

// ---------- Pure Testable Helpers ----------

/**
 * Compute continuous intra-year progress percentage (0..100) from GameController yearClock telemetry.
 * @param {object|null|undefined} yearClock
 * @param {number} [nowMs]
 * @returns {number}
 */
export function computeYearProgressPct(yearClock, nowMs) {
  if (!yearClock || typeof yearClock !== 'object') return 0;
  if (yearClock.ended) return 100;
  if (yearClock.waiting) return 0;

  const base = clamp(Number(yearClock.baseProgress ?? 0), 0, 1);
  if (!yearClock.running || yearClock.stepping) {
    return clamp(base * 100, 0, 100);
  }

  if (
    yearClock.startedAt === null
    || yearClock.startedAt === undefined
    || yearClock.startedAt === ''
    || yearClock.durationMs === null
    || yearClock.durationMs === undefined
    || yearClock.durationMs === ''
  ) {
    return clamp(base * 100, 0, 100);
  }
  const startedAt = Number(yearClock.startedAt);
  const durationMs = Number(yearClock.durationMs);
  const now = Number.isFinite(Number(nowMs)) ? Number(nowMs) : defaultNowMs();
  if (!Number.isFinite(startedAt) || !Number.isFinite(durationMs) || durationMs <= 0) {
    return clamp(base * 100, 0, 100);
  }

  const elapsedFrac = clamp((now - startedAt) / durationMs, 0, 1);
  const progress01 = clamp(base + (1 - base) * elapsedFrac, 0, 1);
  return clamp(progress01 * 100, 0, 100);
}

/**
 * Compute adaptive roll animation duration in ms across action/speed/end/reduced-motion modes.
 * @param {number} absDelta
 * @param {{ isAction?: boolean, speed?: number, isCompact?: boolean, isEnd?: boolean, reducedMotion?: boolean, stepping?: boolean }} [opts]
 * @returns {number}
 */
export function getRollDurationMs(absDelta, opts = {}) {
  const {
    isAction = false,
    speed = 1,
    isCompact = false,
    isEnd = false,
    reducedMotion = false,
    stepping = false,
  } = opts || {};

  if (reducedMotion || stepping) return 0;
  if (isEnd) return 550;

  const mag = Math.max(0, Number(absDelta) || 0);
  const factor = isCompact ? 0.55 : Math.min(1, Math.sqrt(mag) / 6);

  if (isAction) {
    return Math.round(240 + factor * (420 - 240));
  }

  const spd = Number(speed) || 1;
  if (spd >= 8) return 110;
  if (spd >= 4) return Math.round(150 + factor * (210 - 150));
  if (spd >= 2) return Math.round(200 + factor * (320 - 200));
  return Math.round(260 + factor * (480 - 260));
}

/**
 * Interpolate a rolling counter value. Small integer steps (|Δ| <= 6) use a linear curve
 * so every single-digit step ticks crisply without decimals; larger/compact counters use easeOutCubic.
 * @param {number} from
 * @param {number} to
 * @param {number} progress01
 * @param {{ isCompact?: boolean }} [opts]
 * @returns {number}
 */
export function interpolateRollValue(from, to, progress01, opts = {}) {
  const isCompact = Boolean(opts?.isCompact);
  const start = Number(from);
  const end = Number(to);
  if (!Number.isFinite(start)) return Number.isFinite(end) ? end : 0;
  if (!Number.isFinite(end)) return start;

  const p = clamp(progress01, 0, 1);
  if (p <= 0) return isCompact ? start : (Object.is(Math.round(start), -0) ? 0 : Math.round(start));
  if (p >= 1) return isCompact ? end : (Object.is(Math.round(end), -0) ? 0 : Math.round(end));

  const diff = end - start;
  if (isCompact) {
    return start + diff * easeOutCubic(p);
  }

  const useLinear = Math.abs(diff) <= 6;
  const curve = useLinear ? p : easeOutCubic(p);
  const raw = Math.round(start + diff * curve);
  const lo = Math.min(Math.round(start), Math.round(end));
  const hi = Math.max(Math.round(start), Math.round(end));
  const clamped = Math.min(hi, Math.max(lo, raw));
  return Object.is(clamped, -0) ? 0 : clamped;
}

/**
 * Resolve semantic visual polarity for a numeric delta, inverting lower-is-better metrics.
 * @param {string} key
 * @param {number} delta
 * @param {{ isCostAction?: boolean, warn?: boolean }} [opts]
 * @returns {'pos'|'neg'|'cost'|'warn'}
 */
export function resolveDeltaPolarity(key, delta, opts = {}) {
  if (opts?.warn) return 'warn';
  const d = Number(delta) || 0;
  if (opts?.isCostAction && d < 0) return 'cost';
  if (INVERSE_POLARITY_KEYS.has(key)) {
    return d < 0 ? 'pos' : 'neg';
  }
  return d >= 0 ? 'pos' : 'neg';
}

/**
 * Evaluate whether a delta clears the speed/context noise-gate threshold for spawning a combat float.
 * @param {string} key
 * @param {number} absDelta
 * @param {number} pctDelta
 * @param {{ isAction?: boolean, speed?: number, expanded?: boolean, stepping?: boolean, reducedMotion?: boolean, awaitChoice?: boolean, textChanged?: boolean }} [opts]
 * @returns {boolean}
 */
export function shouldEmitCombatFloat(key, absDelta, pctDelta, opts = {}) {
  const {
    isAction = false,
    speed = 1,
    expanded = false,
    stepping = false,
    reducedMotion = false,
    awaitChoice = false,
    textChanged = false,
  } = opts || {};

  if (reducedMotion || stepping || awaitChoice) return false;

  const normKey = normalizeFloatKey(key);
  const abs = Math.abs(Number(absDelta) || 0);
  const pct = Math.abs(Number(pctDelta) || 0);
  const spd = Number(speed) || 1;

  if (normKey === 'bankruptCount') {
    return abs >= 1;
  }

  if (isAction) {
    if (MACRO_KEYS.has(normKey)) {
      return Boolean(textChanged || abs > 0 || pct > 0);
    }
    if (normKey === 'debtRatio') {
      return Math.max(abs, pct) >= 1;
    }
    return abs >= 1;
  }

  if (MACRO_KEYS.has(normKey)) {
    if (spd >= 8) return pct >= 6;
    if (spd >= 4) return pct >= 4;
    return pct >= 2;
  }

  if (normKey === 'debtRatio') {
    const val = Math.max(abs, pct);
    if (spd >= 8) return val >= 12;
    if (spd >= 4) return val >= 8;
    return val >= 5;
  }

  if (normKey === 'faction') {
    if (spd >= 8) return abs >= (expanded ? 6 : 8);
    if (spd >= 4) return abs >= (expanded ? 3 : 4);
    return abs >= (expanded ? 2 : 3);
  }

  if (normKey === 'le') {
    return spd >= 8 ? abs >= 2 : abs >= 1;
  }

  if (normKey === 'doomsdayClock') {
    return spd >= 8 ? abs >= 2 : abs >= 1;
  }

  if (RESOURCE_KEYS.has(normKey) || RANK_KEYS.has(normKey)) {
    return spd >= 8 ? abs >= 3 : abs >= 1;
  }

  if (METRIC_SET.has(normKey)) {
    if (spd >= 8) return abs >= 4;
    if (spd >= 4) return abs >= 2;
    return abs >= 1;
  }

  if (spd >= 8) return abs >= 4;
  if (spd >= 4) return abs >= 2;
  return abs >= 1;
}

/**
 * Create a lightweight two-tap touch confirmation tracker.
 * @returns {{ arm: (id: string|null) => string|null, isArmed: (id: string|null) => boolean, clear: () => void, getArmedId: () => string|null }}
 */
export function createTouchArmState() {
  let armedId = null;
  return {
    arm(id) {
      if (id === null || id === undefined || id === '') {
        armedId = null;
        return null;
      }
      armedId = String(id);
      return armedId;
    },
    isArmed(id) {
      if (armedId === null || id === null || id === undefined) return false;
      return armedId === String(id);
    },
    clear() {
      armedId = null;
    },
    getArmedId() {
      return armedId;
    },
  };
}

// ---------- Stage & Overlay Management ----------

/**
 * Lazily create #hud-fx-root inserted immediately before #modal-root (without aria-hidden)
 * and containing an internal .hud-fx-stage[dir="ltr"] coordinate stage.
 * @param {Document|object|null} doc
 * @param {Element|object|null} modalRoot
 * @returns {{ root: Element, stage: Element }|null}
 */
export function ensureHudFxStage(doc, modalRoot) {
  const targetDoc = doc || (typeof document !== 'undefined' ? document : null);
  if (!targetDoc || typeof targetDoc.createElement !== 'function') return null;

  const resolvedModal = modalRoot || targetDoc.getElementById?.('modal-root') || null;
  const parent = resolvedModal?.parentNode || targetDoc.body || targetDoc.documentElement || null;

  let root = targetDoc.getElementById?.('hud-fx-root') || null;
  if (!root && parent) {
    root = parent.querySelector?.('#hud-fx-root')
      || (Array.isArray(parent.children) ? parent.children.find((c) => c?.id === 'hud-fx-root') : null)
      || null;
  }

  if (!root) {
    root = targetDoc.createElement('div');
    root.id = 'hud-fx-root';
    setStyleProp(root, 'position', 'fixed');
    setStyleProp(root, 'inset', '0');
    setStyleProp(root, 'zIndex', '850');
    setStyleProp(root, 'pointerEvents', 'none');
    setStyleProp(root, 'overflow', 'hidden');

    if (parent) {
      if (resolvedModal && resolvedModal.parentNode === parent && typeof parent.insertBefore === 'function') {
        parent.insertBefore(root, resolvedModal);
      } else if (resolvedModal && resolvedModal.parentNode && typeof resolvedModal.parentNode.insertBefore === 'function') {
        resolvedModal.parentNode.insertBefore(root, resolvedModal);
      } else if (resolvedModal && Array.isArray(parent.children)) {
        const idx = parent.children.indexOf(resolvedModal);
        root.parentNode = parent;
        if (idx >= 0) parent.children.splice(idx, 0, root);
        else parent.children.push(root);
      } else {
        parent.appendChild?.(root);
      }
    }
  } else if (
    parent
    && resolvedModal
    && resolvedModal.parentNode === parent
    && Array.isArray(parent.children)
    && parent.children.indexOf(root) > parent.children.indexOf(resolvedModal)
  ) {
    if (typeof parent.insertBefore === 'function') {
      parent.insertBefore(root, resolvedModal);
    } else {
      const rIdx = parent.children.indexOf(root);
      if (rIdx >= 0) parent.children.splice(rIdx, 1);
      const mIdx = parent.children.indexOf(resolvedModal);
      parent.children.splice(mIdx >= 0 ? mIdx : parent.children.length, 0, root);
    }
  }

  let stage = root.querySelector?.('.hud-fx-stage')
    || (Array.isArray(root.children)
      ? root.children.find((c) => c?.classList?.contains?.('hud-fx-stage') || String(c?.className || '').includes('hud-fx-stage'))
      : null)
    || null;

  if (!stage) {
    stage = targetDoc.createElement('div');
    stage.className = 'hud-fx-stage';
    stage.setAttribute?.('dir', 'ltr');
    stage.dir = 'ltr';
    setStyleProp(stage, 'position', 'relative');
    setStyleProp(stage, 'inlineSize', '100%');
    setStyleProp(stage, 'blockSize', '100%');
    setStyleProp(stage, 'pointerEvents', 'none');
    root.appendChild?.(stage);
  } else {
    stage.setAttribute?.('dir', 'ltr');
    stage.dir = 'ltr';
  }

  return { root, stage };
}

function clearBubbleTimers(state) {
  const timers = state.bubbleTimers;
  if (timers.showTimer !== null) {
    state.clearTimeoutFn(timers.showTimer);
    timers.showTimer = null;
  }
  if (timers.hideTimer !== null) {
    state.clearTimeoutFn(timers.hideTimer);
    timers.hideTimer = null;
  }
  if (timers.autoHideTimer !== null) {
    state.clearTimeoutFn(timers.autoHideTimer);
    timers.autoHideTimer = null;
  }
}

function clearSpeakingClass(appEl, state) {
  const speakingCards = appEl?.querySelectorAll?.('.official-card.is-speaking') || [];
  for (const card of speakingCards) {
    setClass(card, 'is-speaking', false);
  }
  if (state) state.speakingRole = null;
}

/**
 * Cancel active rAF loops/timers, clear floating overlay nodes, reset snapshot and touch-arm state.
 * @param {Element|object|null} appEl
 */
export function resetHudFx(appEl) {
  if (!appEl || typeof appEl !== 'object') return;
  const state = APP_STATES.get(appEl);
  if (!state) return;

  if (state.rafId !== null) {
    resolveCancelRaf(state)(state.rafId);
    state.rafId = null;
  }
  if (state.rolloverTimerId !== null) {
    state.clearTimeoutFn(state.rolloverTimerId);
    state.rolloverTimerId = null;
  }
  for (const tId of state.miscTimers) {
    state.clearTimeoutFn(tId);
  }
  state.miscTimers.clear();

  clearBubbleTimers(state);

  for (const f of state.floats) {
    if (f.timerId !== null) state.clearTimeoutFn(f.timerId);
    removeNode(f.el);
  }
  state.floats.length = 0;
  state.anchorStagger.clear();

  if (state.bubbleEl) {
    removeNode(state.bubbleEl);
  }
  state.bubbleEl = null;
  state.bubbleMode = null;
  state.bubbleModel = null;
  state.bubbleAnchor = null;
  state.lastActionRef = null;

  clearSpeakingClass(appEl, state);

  const armedEls = appEl.querySelectorAll?.('.is-touch-armed') || [];
  for (const el of armedEls) {
    setClass(el, 'is-touch-armed', false);
  }
  state.touchArm.clear();

  state.activeRolls.clear();
  state.rollDisplays.clear();
  state.snapshot = null;
  state.lastRunKey = null;
  state.yearClock = null;
  state.lastYear = null;
  state.endAnimatedKey = null;
}

// ---------- Year Progress & Shared rAF Loop ----------

function resolveYearProgressStatusText(yearClock, pctInt) {
  if (!yearClock) return '';
  if (yearClock.ended) return t('hud.year_state_ended');
  if (yearClock.waiting) return t('hud.year_state_waiting');
  if (yearClock.stepping) return t('hud.year_state_stepping');
  if (yearClock.autoPaused) return t('game.year_auto_paused', { pct: pctInt });
  if (yearClock.paused || !yearClock.running) return t('hud.year_state_paused', { pct: pctInt });
  return t('hud.year_state_running', { speed: Number(yearClock.speed) || 1, pct: pctInt });
}

function syncYearProgressDom(appEl, state, vm, nowMs) {
  const yc = state.yearClock || vm?.yearClock || null;
  if (!yc) return false;
  const wrap = appEl.querySelector?.('[data-hud="year-progress"]');
  const fill = appEl.querySelector?.('[data-hud="year-progress-fill"]');
  const statusEl = appEl.querySelector?.('[data-hud="year-progress-status"]');
  const pct = computeYearProgressPct(yc, nowMs);
  const pctInt = Math.round(pct);

  if (wrap) {
    setClass(wrap, 'is-running', Boolean(yc.running && !yc.ended && !yc.waiting && !yc.stepping));
    setClass(wrap, 'is-paused', Boolean(!yc.running && !yc.ended && !yc.waiting && !yc.stepping));
    setClass(wrap, 'is-auto-paused', Boolean(yc.autoPaused && !yc.ended && !yc.waiting && !yc.stepping));
    setClass(wrap, 'is-waiting', Boolean(yc.waiting && !yc.ended));
    setClass(wrap, 'is-stepping', Boolean(yc.stepping && !yc.ended));
    setClass(wrap, 'is-ended', Boolean(yc.ended));
    wrap.setAttribute?.('aria-valuenow', String(pctInt));
    wrap.setAttribute?.('aria-label', t('hud.year_progress_aria', { year: Number(yc.year ?? 2000), pct: pctInt }));
  }

  if (fill) {
    setStyleProp(fill, '--bar-pct', `${pct.toFixed(2)}%`);
    if (fill.dataset) fill.dataset.pct = pct.toFixed(1);
  }

  if (statusEl) {
    statusEl.textContent = resolveYearProgressStatusText(yc, pctInt);
  }

  return Boolean(yc.running && !yc.ended && !yc.waiting && !yc.stepping);
}

function triggerRolloverFlash(appEl, state) {
  const wrap = appEl.querySelector?.('[data-hud="year-progress"]');
  if (!wrap) return;
  if (state.rolloverTimerId !== null) {
    state.clearTimeoutFn(state.rolloverTimerId);
    state.rolloverTimerId = null;
  }
  setClass(wrap, 'is-year-rollover', true);
  state.rolloverTimerId = state.setTimeoutFn(() => {
    state.rolloverTimerId = null;
    setClass(wrap, 'is-year-rollover', false);
  }, ROLLOVER_FLASH_MS);
}

function ensureRafRunning(appEl, state) {
  const needProgress = Boolean(
    state.yearClock
    && state.yearClock.running
    && !state.yearClock.ended
    && !state.yearClock.waiting
    && !state.yearClock.stepping,
  );
  const needRolls = state.activeRolls.size > 0;
  if (!needProgress && !needRolls) {
    if (state.rafId !== null) {
      resolveCancelRaf(state)(state.rafId);
      state.rafId = null;
    }
    return;
  }

  const raf = resolveRaf(state);
  if (!raf) {
    // Headless Node without rAF: snap active rolls synchronously so values stay exact
    for (const [key, roll] of state.activeRolls) {
      state.rollDisplays.set(key, roll.to);
      updateNumElements(appEl, key, roll.to, 0);
    }
    state.activeRolls.clear();
    return;
  }

  if (state.rafId !== null) return;

  const tick = (ts) => {
    state.rafId = null;
    const now = resolveNow(state, ts);
    let keepRunning = syncYearProgressDom(appEl, state, null, now);

    for (const [key, roll] of [...state.activeRolls.entries()]) {
      const elapsed = now - roll.startMs - (roll.delayMs || 0);
      if (elapsed < 0) {
        keepRunning = true;
        continue;
      }
      const p = roll.durationMs > 0 ? clamp(elapsed / roll.durationMs, 0, 1) : 1;
      const val = interpolateRollValue(roll.from, roll.to, p, { isCompact: roll.isCompact });
      state.rollDisplays.set(key, val);

      if (p >= 1) {
        state.activeRolls.delete(key);
        state.rollDisplays.set(key, roll.to);
        updateNumElements(appEl, key, roll.to, 0);
      } else {
        const dirHint = resolveDeltaPolarity(key, roll.to - roll.from, {}) === 'pos' ? 1 : -1;
        updateNumElements(appEl, key, val, dirHint);
        keepRunning = true;
      }
    }

    if (keepRunning) {
      state.rafId = raf(tick);
    }
  };

  state.rafId = raf(tick);
}

function getLiveMidpoint(state, key, fallback, now) {
  const active = state.activeRolls.get(key);
  if (active) {
    const elapsed = now - active.startMs - (active.delayMs || 0);
    if (elapsed <= 0) return active.from;
    const p = active.durationMs > 0 ? clamp(elapsed / active.durationMs, 0, 1) : 1;
    const val = interpolateRollValue(active.from, active.to, p, { isCompact: active.isCompact });
    state.rollDisplays.set(key, val);
    return val;
  }
  if (state.rollDisplays.has(key)) {
    return state.rollDisplays.get(key);
  }
  return fallback;
}

function scheduleCounterRoll(appEl, state, key, prevVal, nextVal, { durationMs, isCompact, now, delayMs = 0 }) {
  const fromVal = getLiveMidpoint(state, key, prevVal, now);
  if (fromVal === nextVal || durationMs <= 0) {
    state.activeRolls.delete(key);
    state.rollDisplays.set(key, nextVal);
    updateNumElements(appEl, key, nextVal, 0);
    return;
  }

  state.activeRolls.set(key, {
    key,
    from: fromVal,
    to: nextVal,
    startMs: now,
    durationMs,
    delayMs,
    isCompact: Boolean(isCompact),
  });
  const dirHint = resolveDeltaPolarity(key, nextVal - fromVal, {}) === 'pos' ? 1 : -1;
  updateNumElements(appEl, key, fromVal, dirHint);
}

// ---------- Snapshot Extraction & Combat Floats ----------

function countActiveNations(world) {
  const nations = world?.nations;
  if (!nations || typeof nations !== 'object') return 193;
  const values = Object.values(nations);
  if (values.length === 0) return 193;
  let active = 0;
  for (const n of values) {
    if (!n?.status || n.status === 'active') active += 1;
  }
  return active;
}

function countChronicles(st, world) {
  const seenHeadlines = new Set();
  let worldCount = 0;
  const worldLogs = Array.isArray(world?.worldLog) ? world.worldLog : [];
  for (const item of worldLogs) {
    if (!item || typeof item !== 'object') continue;
    if (item.kind === 'world_headline') {
      const dedupKey = `${item.year}:${item.eventId || ''}`;
      if (seenHeadlines.has(dedupKey)) continue;
      seenHeadlines.add(dedupKey);
    }
    worldCount += 1;
  }
  const playerLogs = Array.isArray(st?.historyLog) ? st.historyLog : [];
  let playerCount = 0;
  for (const item of playerLogs) {
    if (!item || typeof item !== 'object') continue;
    if (item.kind === 'world_headline') {
      const dedupKey = `${item.year}:${item.eventId || ''}`;
      if (!seenHeadlines.has(dedupKey)) {
        seenHeadlines.add(dedupKey);
        worldCount += 1;
      }
    } else {
      playerCount += 1;
    }
  }
  return { playerCount, worldCount };
}

function extractSnapshot(appEl, vm, opts) {
  const st = vm.st;
  const world = vm.world || {};
  const year = Number(st.year ?? 2000);
  const gdp = Number(st.gdp ?? 0);
  const gdpPpp = Number(st.gdpPpp ?? 0);
  const pop = Number(st.pop ?? 0);

  const metrics = {};
  for (const k of METRIC_KEYS) {
    metrics[k] = Math.round(Number(st[k] ?? 0));
  }

  const factions = {};
  for (const id of FACTION_IDS) {
    factions[id] = Math.round(Number(st.factions?.[id] ?? 50));
  }

  const techLevels = {};
  let techTotalLevel = 0;
  for (const id of TECH_TRACK_IDS) {
    const lv = Math.round(Number(st.techLevels?.[id] ?? 0));
    techLevels[id] = lv;
    techTotalLevel += lv;
  }

  const peerRanks = {};
  for (const peer of vm.peers || []) {
    const iso3 = peer?.iso3 || peer?.state?.iso3;
    if (!iso3) continue;
    peerRanks[iso3] = Math.round(Number(world.powerRankMap?.[iso3] ?? peer.state?.powerRank ?? 193));
  }

  const counts = countChronicles(st, world);
  const chroniclePlayerCount = Number.isFinite(Number(opts?.chroniclePlayerCount))
    ? Number(opts.chroniclePlayerCount)
    : counts.playerCount;
  const chronicleWorldCount = Number.isFinite(Number(opts?.chronicleWorldCount))
    ? Number(opts.chronicleWorldCount)
    : counts.worldCount;

  const moodLegend = {};
  const hasMoodNodes = (appEl.querySelectorAll?.('[data-num-key^="moodLegend:"]') || []).length > 0;
  if (hasMoodNodes) {
    const worldCtx = isWorld(world)
      ? getWorldCtx(world, st.iso3)
      : { year, globalNuclearWinter: Number(world.nuclearWinter ?? 0) };
    const grid = computePublicMoodGrid(st, worldCtx);
    for (const item of grid?.breakdown || []) {
      if (item?.mood) moodLegend[item.mood] = Math.round(Number(item.pct ?? 0));
    }
  }

  return {
    year,
    mapYear: Math.round(Number(world.year ?? year)),
    powerRank: Math.round(Number(world.powerRankMap?.[st.iso3] ?? st.powerRank ?? 193)),
    prosperityRank: Math.round(Number(world.prosperityRankMap?.[st.iso3] ?? st.prosperityRank ?? 193)),
    gdp,
    gdpStr: formatCompactNumber(gdp),
    gdpPpp,
    gdpPppStr: formatCompactNumber(gdpPpp),
    pop,
    popStr: formatCompactNumber(pop),
    le: Math.round(Number(st.le ?? 70)),
    treasury: Math.round(Number(st.treasury ?? 0)),
    pc: Math.round(Number(st.pc ?? 0)),
    swissFund: Math.round(Number(st.swissFund ?? 0)),
    debtRatio: Math.round((Number(st.cumulativeDebt ?? 0) / ANNUAL_REVENUE_BASE) * 100),
    bankruptCount: Math.round(Number(st.bankruptCount ?? 0)),
    secretLedgerCount: Array.isArray(st.secretLedger) ? st.secretLedger.length : 0,
    secretProgress: Math.round(Number(st.secretProgress ?? 0)),
    doomsdayClock: clamp(Math.round(Number(world.doomsdayClock ?? 15)), 5, 100),
    activeNations: countActiveNations(world),
    centuryElapsed: clamp(year - 2000, 0, 100),
    techTotalLevel,
    army: Math.round(Number(st.army ?? st.military ?? 0)),
    navy: Math.round(Number(st.navy ?? 0)),
    intel: Math.round(Number(st.intel ?? 0)),
    chroniclePlayerCount,
    chronicleWorldCount,
    metrics,
    factions,
    techLevels,
    peerRanks,
    moodLegend,
  };
}

function seedRollDisplays(state, snap) {
  const flatPairs = [
    ['year', snap.year],
    ['barYear', snap.year],
    ['mapYear', snap.mapYear],
    ['powerRank', snap.powerRank],
    ['prosperityRank', snap.prosperityRank],
    ['gdp', snap.gdp],
    ['gdpPpp', snap.gdpPpp],
    ['pop', snap.pop],
    ['le', snap.le],
    ['treasury', snap.treasury],
    ['pc', snap.pc],
    ['swissFund', snap.swissFund],
    ['debtRatio', snap.debtRatio],
    ['bankruptCount', snap.bankruptCount],
    ['secretLedgerCount', snap.secretLedgerCount],
    ['secretProgress', snap.secretProgress],
    ['doomsdayClock', snap.doomsdayClock],
    ['activeNations', snap.activeNations],
    ['centuryElapsed', snap.centuryElapsed],
    ['techTotalLevel', snap.techTotalLevel],
    ['chroniclePlayerCount', snap.chroniclePlayerCount],
    ['chronicleWorldCount', snap.chronicleWorldCount],
  ];
  for (const [k, v] of flatPairs) state.rollDisplays.set(k, v);
  for (const [k, v] of Object.entries(snap.metrics)) state.rollDisplays.set(k, v);
  for (const [k, v] of Object.entries(snap.factions)) state.rollDisplays.set(`faction:${k}`, v);
  for (const pair of FACTION_PAIRS) {
    state.rollDisplays.set(`pair:${pair.id}:left`, snap.factions[pair.left]);
    state.rollDisplays.set(`pair:${pair.id}:right`, snap.factions[pair.right]);
  }
  for (const [k, v] of Object.entries(snap.techLevels)) state.rollDisplays.set(`techLevel:${k}`, v);
  for (const [k, v] of Object.entries(snap.peerRanks)) state.rollDisplays.set(`peerRank:${k}`, v);
  for (const [k, v] of Object.entries(snap.moodLegend)) state.rollDisplays.set(`moodLegend:${k}`, v);
}

function formatFloatContent(key, delta, pctDelta) {
  if (key === 'bankruptCount') {
    return escapeHtml(t('hud.float_bankrupt'));
  }
  if (key === 'pc') {
    return `${biDiNum(formatSignedNumber(delta))} ${escapeHtml(SYM_PC)}`;
  }
  if (key === 'treasury') {
    return `${biDiNum(formatSignedNumber(delta))} ${escapeHtml(SYM_TREASURY)}`;
  }
  if (key === 'swissFund') {
    return `${biDiNum(formatSignedNumber(delta))} ${escapeHtml(SYM_SWISS)}`;
  }
  if (key === 'debtRatio') {
    return `${biDiNum(`${formatSignedNumber(delta)}%`)} ${escapeHtml(shortMetricLabel('metric.debtRatio'))}`;
  }
  if (RANK_KEYS.has(key)) {
    const arrow = delta < 0 ? '▲' : '▼';
    return `${biDiNum(`${arrow}${Math.abs(delta)}`)} ${escapeHtml(shortMetricLabel(`metric.${key}`))}`;
  }
  if (key === 'doomsdayClock') {
    return `${biDiNum(formatSignedNumber(delta))} ${escapeHtml(shortMetricLabel('world.doomsday_clock'))}`;
  }
  if (key === 'gdp' || key === 'gdpPpp') {
    const sign = delta >= 0 ? '+' : '-';
    return `${biDiNum(`${sign}${SYM_TREASURY}${formatCompactNumber(Math.abs(delta))}`)} ${escapeHtml(shortMetricLabel(`metric.${key}`))}`;
  }
  if (key === 'pop') {
    const sign = delta >= 0 ? '+' : '-';
    return `${biDiNum(`${sign}${formatCompactNumber(Math.abs(delta))}`)} ${escapeHtml(shortMetricLabel('metric.pop'))}`;
  }
  if (key.startsWith('faction:')) {
    const fid = key.slice('faction:'.length);
    return `${biDiNum(formatSignedNumber(delta))} ${escapeHtml(t(`faction.${fid}`))}`;
  }
  void pctDelta;
  return `${biDiNum(formatSignedNumber(delta))} ${escapeHtml(shortMetricLabel(`metric.${key}`))}`;
}

function spawnCombatFloatEl(state, doc, modalRoot, win, {
  anchorKey,
  rect,
  htmlContent,
  polarity,
  size,
  dir,
  now,
}) {
  const stageRes = ensureHudFxStage(doc, modalRoot);
  if (!stageRes?.stage) return false;
  const { stage } = stageRes;
  const { vw, vh } = getViewportSize(doc, win);

  while (state.floats.length >= MAX_ALIVE_FLOATS) {
    const oldest = state.floats.shift();
    if (oldest) {
      if (oldest.timerId !== null) state.clearTimeoutFn(oldest.timerId);
      removeNode(oldest.el);
    }
  }

  let idx = 0;
  const prevStagger = state.anchorStagger.get(anchorKey);
  if (prevStagger && now - prevStagger.lastAt <= ANCHOR_STAGGER_WINDOW_MS) {
    idx = prevStagger.count;
    prevStagger.count += 1;
    prevStagger.lastAt = now;
  } else {
    state.anchorStagger.set(anchorKey, { lastAt: now, count: 1 });
  }

  const dx = idx === 0 ? 0 : (idx % 2 === 1 ? -10 : 10);
  const dy = idx === 0 ? 0 : (Math.ceil(idx / 2) * 18 * (idx % 2 === 1 ? -1 : 1));
  const delayMs = Math.min(idx, 6) * ANCHOR_STAGGER_DELAY_MS;

  const floatEl = doc.createElement('div');
  floatEl.className = `combat-float is-${polarity} combat-float--${size}`;
  floatEl.setAttribute?.('aria-hidden', 'true');
  floatEl.setAttribute?.('dir', dir);
  floatEl.dir = dir;
  floatEl.innerHTML = `<bdi dir="${escapeHtml(dir)}">${htmlContent}</bdi>`;

  const estW = 136;
  const estH = 28;
  const rawX = rect.left + rect.width * 0.5 - estW * 0.5 + dx;
  const rawY = rect.top - estH - 4 + dy;
  const x = clamp(rawX, 8, Math.max(8, vw - estW - 8));
  const y = clamp(rawY, 8, Math.max(8, vh - estH - 8));

  setStyleProp(floatEl, 'position', 'absolute');
  setStyleProp(floatEl, 'insetInlineStart', '0px');
  setStyleProp(floatEl, 'insetBlockStart', '0px');
  setStyleProp(floatEl, 'pointerEvents', 'none');
  setStyleProp(floatEl, 'animationDelay', `${delayMs}ms`);
  setStyleProp(floatEl, 'transform', `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`);

  stage.appendChild?.(floatEl);

  const measured = typeof floatEl.getBoundingClientRect === 'function' ? floatEl.getBoundingClientRect() : null;
  if (measured && Number(measured.width) > 0 && Number(measured.height) > 0) {
    const fw = Number(measured.width);
    const fh = Number(measured.height);
    const fx = clamp(rect.left + rect.width * 0.5 - fw * 0.5 + dx, 8, Math.max(8, vw - fw - 8));
    const fy = clamp(rect.top - fh - 4 + dy, 8, Math.max(8, vh - fh - 8));
    setStyleProp(floatEl, 'transform', `translate3d(${Math.round(fx)}px, ${Math.round(fy)}px, 0)`);
  }

  const record = { el: floatEl, createdAt: now, timerId: null };
  record.timerId = state.setTimeoutFn(() => {
    const pos = state.floats.indexOf(record);
    if (pos >= 0) state.floats.splice(pos, 1);
    removeNode(floatEl);
  }, FLOAT_BASE_LIFETIME_MS + delayMs);
  state.floats.push(record);
  return true;
}

function triggerResourceFlash(appEl, state, key, polarity, reduced) {
  if (reduced || !RESOURCE_KEYS.has(key)) return;
  const el = appEl.querySelector?.(`[data-num-key="${key}"]`);
  const cell = el?.closest?.('.resource-cell') || null;
  if (!cell) return;
  const flashCls = `flash-${polarity === 'cost' ? 'cost' : (polarity === 'pos' ? 'pos' : 'neg')}`;
  setClass(cell, 'flash-pos', false);
  setClass(cell, 'flash-neg', false);
  setClass(cell, 'flash-cost', false);
  setClass(cell, flashCls, true);
  const tid = state.setTimeoutFn(() => {
    state.miscTimers.delete(tid);
    setClass(cell, flashCls, false);
  }, RESOURCE_FLASH_MS);
  state.miscTimers.add(tid);
}

function findFloatAnchor(appEl, key, factionsExpanded, vw, vh) {
  const exact = appEl.querySelector?.(`[data-num-key="${escapeAttrSelector(key)}"]`);
  const exactRect = getVisibleAnchorRect(exact, vw, vh);
  if (exactRect) return { anchorKey: key, rect: exactRect };

  if (key.startsWith('faction:')) {
    const fid = key.slice('faction:'.length);
    const pairId = FACTION_PAIR_BY_ID.get(fid);
    if (pairId && !factionsExpanded) {
      const pairBadge = appEl.querySelector?.(`[data-pair="${escapeAttrSelector(pairId)}"]`);
      const pairRect = getVisibleAnchorRect(pairBadge, vw, vh);
      if (pairRect) return { anchorKey: `pair:${pairId}`, rect: pairRect };
    }
  }

  if (METRIC_SET.has(key)) {
    const row = appEl.querySelector?.(`[data-metric="${escapeAttrSelector(key)}"]`);
    const rowRect = getVisibleAnchorRect(row, vw, vh);
    if (rowRect) return { anchorKey: key, rect: rowRect };
  }

  return null;
}

/**
 * Synchronize game-screen HUD animations: rolling counters, throttled combat floats,
 * intra-year progress bar, rollover flash, and active-modal bubble auto-hide.
 * @param {Element|object|null} appEl
 * @param {Element|object|null} modalRoot
 * @param {object|null} vm
 * @param {object} [opts]
 */
export function syncGameHudFx(appEl, modalRoot, vm, opts = {}) {
  if (!appEl || typeof appEl !== 'object') return;
  if (!vm || vm.screen !== 'game' || !vm.st) return;

  const state = getOrCreateAppState(appEl);
  applyTimingOpts(state, opts);

  const doc = appEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
  const win = doc?.defaultView || (typeof window !== 'undefined' ? window : null);
  const lang = opts.lang || getLang();
  const dir = getDir(lang);
  const reduced = vm.reducedMotion !== undefined ? Boolean(vm.reducedMotion) : isReducedMotion(appEl);
  const now = resolveNow(state);

  const runKey = opts.runKey || `${vm.st.iso3 || 'UN'}:${vm.runToken ?? 0}:${lang}:${dir}:${(vm.selfStack || []).length}`;
  if (state.lastRunKey !== null && state.lastRunKey !== runKey) {
    resetHudFx(appEl);
  }
  state.lastRunKey = runKey;

  if (doc && typeof doc.createElement === 'function') {
    ensureHudFxStage(doc, modalRoot);
  }

  if (vm.awaitChoice || hasActiveModal(modalRoot, doc)) {
    hideOfficialBubble(appEl, true);
  }

  const speed = Number(vm.yearClock?.speed ?? vm.speed ?? 1);
  const barMs = speed >= 8 ? '100ms' : (speed >= 4 ? '140ms' : (speed >= 2 ? '200ms' : '340ms'));
  setStyleProp(appEl, '--hud-bar-ms', barMs);

  state.yearClock = vm.yearClock || null;
  syncYearProgressDom(appEl, state, vm, now);

  const curYear = Number(vm.st.year ?? 2000);
  if (state.lastYear !== null && curYear > state.lastYear && !vm.yearClock?.stepping && !reduced) {
    triggerRolloverFlash(appEl, state);
  }
  state.lastYear = curYear;

  const nextSnap = extractSnapshot(appEl, vm, opts);

  if (state.snapshot === null) {
    state.snapshot = nextSnap;
    seedRollDisplays(state, nextSnap);
    ensureRafRunning(appEl, state);
    return;
  }

  const prevSnap = state.snapshot;
  const actionKind = vm.lastActionMeta?.kind;
  const isAction = opts.isAction !== undefined
    ? Boolean(opts.isAction)
    : (
        actionKind === 'policy'
        || actionKind === 'tech'
        || actionKind === 'swiss'
        || actionKind === 'choice'
        || actionKind === 'reflect'
        || actionKind === 'draft_pick'
        || actionKind === 'draft_reroll'
        || actionKind === 'strategic_action'
        || actionKind === 'bloc_founder_resolved'
      );
  const stepping = Boolean(vm.yearClock?.stepping);
  const awaitChoice = Boolean(vm.awaitChoice || vm.yearClock?.waiting);

  // 1. Schedule rolling counters for all changed visible numeric keys
  const rollItems = [
    ['year', prevSnap.year, nextSnap.year, false],
    ['barYear', prevSnap.year, nextSnap.year, false],
    ['mapYear', prevSnap.mapYear, nextSnap.mapYear, false],
    ['powerRank', prevSnap.powerRank, nextSnap.powerRank, false],
    ['prosperityRank', prevSnap.prosperityRank, nextSnap.prosperityRank, false],
    ['gdp', prevSnap.gdp, nextSnap.gdp, true],
    ['gdpPpp', prevSnap.gdpPpp, nextSnap.gdpPpp, true],
    ['pop', prevSnap.pop, nextSnap.pop, true],
    ['le', prevSnap.le, nextSnap.le, false],
    ['treasury', prevSnap.treasury, nextSnap.treasury, false],
    ['pc', prevSnap.pc, nextSnap.pc, false],
    ['swissFund', prevSnap.swissFund, nextSnap.swissFund, false],
    ['debtRatio', prevSnap.debtRatio, nextSnap.debtRatio, false],
    ['bankruptCount', prevSnap.bankruptCount, nextSnap.bankruptCount, false],
    ['secretLedgerCount', prevSnap.secretLedgerCount, nextSnap.secretLedgerCount, false],
    ['secretProgress', prevSnap.secretProgress, nextSnap.secretProgress, false],
    ['doomsdayClock', prevSnap.doomsdayClock, nextSnap.doomsdayClock, false],
    ['activeNations', prevSnap.activeNations, nextSnap.activeNations, false],
    ['centuryElapsed', prevSnap.centuryElapsed, nextSnap.centuryElapsed, false],
    ['techTotalLevel', prevSnap.techTotalLevel, nextSnap.techTotalLevel, false],
    ['army', prevSnap.army, nextSnap.army, false],
    ['navy', prevSnap.navy, nextSnap.navy, false],
    ['intel', prevSnap.intel, nextSnap.intel, false],
    ['chroniclePlayerCount', prevSnap.chroniclePlayerCount, nextSnap.chroniclePlayerCount, false],
    ['chronicleWorldCount', prevSnap.chronicleWorldCount, nextSnap.chronicleWorldCount, false],
  ];
  for (const k of METRIC_KEYS) {
    rollItems.push([k, prevSnap.metrics[k], nextSnap.metrics[k], false]);
  }
  for (const id of FACTION_IDS) {
    rollItems.push([`faction:${id}`, prevSnap.factions[id], nextSnap.factions[id], false]);
  }
  for (const pair of FACTION_PAIRS) {
    rollItems.push([`pair:${pair.id}:left`, prevSnap.factions[pair.left], nextSnap.factions[pair.left], false]);
    rollItems.push([`pair:${pair.id}:right`, prevSnap.factions[pair.right], nextSnap.factions[pair.right], false]);
  }
  for (const id of TECH_TRACK_IDS) {
    rollItems.push([`techLevel:${id}`, prevSnap.techLevels[id], nextSnap.techLevels[id], false]);
  }
  for (const [iso3, rank] of Object.entries(nextSnap.peerRanks)) {
    const prevRank = prevSnap.peerRanks[iso3] ?? rank;
    rollItems.push([`peerRank:${iso3}`, prevRank, rank, false]);
  }
  for (const [mood, pct] of Object.entries(nextSnap.moodLegend)) {
    const prevPct = prevSnap.moodLegend[mood] ?? pct;
    rollItems.push([`moodLegend:${mood}`, prevPct, pct, false]);
  }

  if ((reduced || stepping) && state.activeRolls.size > 0) {
    for (const [key, roll] of state.activeRolls) {
      state.rollDisplays.set(key, roll.to);
      updateNumElements(appEl, key, roll.to, 0);
    }
    state.activeRolls.clear();
  }

  for (const [key, prevVal, nextVal, isCompact] of rollItems) {
    if (prevVal === nextVal) {
      if (!state.activeRolls.has(key)) {
        state.rollDisplays.set(key, nextVal);
      }
      continue;
    }
    const curLive = getLiveMidpoint(state, key, prevVal, now);
    const dur = getRollDurationMs(Math.abs(nextVal - curLive), {
      isAction,
      speed,
      isCompact,
      isEnd: false,
      reducedMotion: reduced,
      stepping,
    });
    scheduleCounterRoll(appEl, state, key, prevVal, nextVal, { durationMs: dur, isCompact, now });
  }

  // 2. Collect & emit throttled combat floats
  if (!reduced && !stepping && !awaitChoice && doc) {
    const { vw, vh } = getViewportSize(doc, win);
    const facDetails = appEl.querySelector?.('.factions-collapse');
    const factionsExpanded = Boolean(facDetails?.open);

    const floatSpecs = [
      { key: 'bankruptCount', prev: prevSnap.bankruptCount, next: nextSnap.bankruptCount, prio: 1, forcePositiveOnly: true },
      { key: 'pc', prev: prevSnap.pc, next: nextSnap.pc, prio: 1 },
      { key: 'treasury', prev: prevSnap.treasury, next: nextSnap.treasury, prio: 1 },
      { key: 'swissFund', prev: prevSnap.swissFund, next: nextSnap.swissFund, prio: 1 },
      { key: 'powerRank', prev: prevSnap.powerRank, next: nextSnap.powerRank, prio: 1 },
      { key: 'prosperityRank', prev: prevSnap.prosperityRank, next: nextSnap.prosperityRank, prio: 1 },
      { key: 'doomsdayClock', prev: prevSnap.doomsdayClock, next: nextSnap.doomsdayClock, prio: 1 },
      ...METRIC_KEYS.map((k) => ({ key: k, prev: prevSnap.metrics[k], next: nextSnap.metrics[k], prio: 2 })),
      { key: 'debtRatio', prev: prevSnap.debtRatio, next: nextSnap.debtRatio, prio: 3 },
      { key: 'le', prev: prevSnap.le, next: nextSnap.le, prio: 3 },
      { key: 'gdp', prev: prevSnap.gdp, next: nextSnap.gdp, prevStr: prevSnap.gdpStr, nextStr: nextSnap.gdpStr, prio: 3 },
      { key: 'gdpPpp', prev: prevSnap.gdpPpp, next: nextSnap.gdpPpp, prevStr: prevSnap.gdpPppStr, nextStr: nextSnap.gdpPppStr, prio: 3 },
      { key: 'pop', prev: prevSnap.pop, next: nextSnap.pop, prevStr: prevSnap.popStr, nextStr: nextSnap.popStr, prio: 3 },
      ...FACTION_IDS.map((id) => ({
        key: `faction:${id}`,
        prev: prevSnap.factions[id],
        next: nextSnap.factions[id],
        prio: 4,
      })),
    ];

    const candidates = [];
    for (const spec of floatSpecs) {
      const delta = spec.next - spec.prev;
      if (delta === 0) continue;
      if (spec.forcePositiveOnly && delta < 0) continue;
      const absDelta = Math.abs(delta);
      const pctDelta = spec.prev !== 0 ? (absDelta / Math.abs(spec.prev)) * 100 : (absDelta > 0 ? 100 : 0);
      const textChanged = spec.prevStr !== undefined && spec.prevStr !== spec.nextStr;

      if (!shouldEmitCombatFloat(spec.key, absDelta, pctDelta, {
        isAction,
        speed,
        expanded: factionsExpanded,
        stepping,
        reducedMotion: reduced,
        awaitChoice,
        textChanged,
      })) {
        continue;
      }

      const isCostAction = isAction && delta < 0 && isCostKeyForAction(spec.key, vm.lastActionMeta);
      const polarity = resolveDeltaPolarity(spec.key, delta, { isCostAction });
      triggerResourceFlash(appEl, state, spec.key, polarity, reduced);

      const anchor = findFloatAnchor(appEl, spec.key, factionsExpanded, vw, vh);
      if (!anchor) continue;

      const size = (isAction || absDelta >= 5 || pctDelta >= 5 || spec.key === 'bankruptCount') ? 'lg' : 'md';
      candidates.push({
        prio: spec.prio,
        score: Math.max(absDelta, pctDelta),
        anchorKey: anchor.anchorKey,
        rect: anchor.rect,
        htmlContent: formatFloatContent(spec.key, delta, pctDelta),
        polarity,
        size,
      });
    }

    candidates.sort((a, b) => a.prio - b.prio || b.score - a.score);
    const batch = candidates.slice(0, MAX_FLOATS_PER_FRAME);
    for (const item of batch) {
      spawnCombatFloatEl(state, doc, modalRoot, win, {
        anchorKey: item.anchorKey,
        rect: item.rect,
        htmlContent: item.htmlContent,
        polarity: item.polarity,
        size: item.size,
        dir,
        now,
      });
    }

    if (vm.lastActionMeta && vm.lastActionMeta !== state.lastActionRef) {
      state.lastActionRef = vm.lastActionMeta;
      emitActionEventFloat(appEl, modalRoot, vm.lastActionMeta, lang);
    }
  } else if (vm.lastActionMeta && vm.lastActionMeta !== state.lastActionRef) {
    state.lastActionRef = vm.lastActionMeta;
  }

  state.snapshot = nextSnap;
  ensureRafRunning(appEl, state);
}

// ---------- Official Speech Bubble ----------

export function resolveBlockReasonText(model) {
  const status = model?.status;
  if (!status || status === 'ready' || status === 'current') return '';
  if (status === 'insufficient_pc') {
    return t('hud.reason_insufficient_pc', {
      need: model.pcCost ?? 0,
      have: model.currentPc ?? 0,
    });
  }
  if (status === 'cooldown') {
    return t('hud.reason_cooldown', { years: model.cooldownRemaining ?? 0 });
  }
  if (status === 'era_locked') {
    return t('hud.reason_era_locked', { year: model.minYear ?? 2026 });
  }
  if (status === 'tech_locked') {
    const reqs = (model.missingTechs || [])
      .map((m) => `${t(`tech.track.${m.track}`)} Lv.${m.required}`)
      .join(' · ');
    return t('hud.reason_tech_locked', { reqs });
  }
  if (status === 'already_completed') {
    return t('hud.reason_already_completed');
  }
  if (status === 'max') {
    return t('game.tech_max');
  }
  if (status === 'tech_low') {
    return t('hud.reason_insufficient_tech', { need: model.reqTech ?? 0 });
  }
  if (status === 'treasury_low') {
    return t('hud.reason_insufficient_treasury', { need: model.treasuryCost ?? 0 });
  }
  if (status === 'insufficient_swiss') {
    return t('hud.reason_insufficient_swiss', { need: model.cost ?? 0 });
  }
  return '';
}

function renderDeltaPillHtml(key, val, perYear) {
  const polarity = resolveDeltaPolarity(key, val, {});
  const signed = formatSignedNumber(val);
  const label = shortMetricLabel(`metric.${key}`);
  const text = perYear ? t('hud.per_year', { delta: `${label} ${signed}` }) : `${label} ${signed}`;
  return `<span class="official-bubble__chip is-${polarity}">${escapeHtml(text)}</span>`;
}

function buildOfficialBubbleHtml(model, mode, { showMiniPortrait, portraitUrl, roleLabel, touchArmed, dir = 'ltr' }) {
  const safeRoleLabel = escapeHtml(roleLabel);
  const optionTitle = model.labelKey ? t(model.labelKey) : '';
  const quipText = model.quipKey ? t(model.quipKey) : '';
  const reasonText = resolveBlockReasonText(model);

  let badgeKey = 'hud.bubble_preview';
  if (mode === 'confirm') badgeKey = 'hud.bubble_confirmed';
  else if (mode === 'warn') badgeKey = 'hud.bubble_blocked';
  else if (model.status === 'current') badgeKey = 'hud.bubble_active';

  let costHtml = '';
  if (model.kind === 'policy' && model.status !== 'current') {
    costHtml = `<span class="official-bubble__cost">${biDiNum(`${model.pcCost ?? 0} ${SYM_PC}`)}</span>`;
  } else if (model.kind === 'tech' && model.status !== 'max') {
    costHtml = `<span class="official-bubble__cost">${biDiNum(`${model.treasuryCost ?? 0} ${SYM_TREASURY}`)}</span>`;
  } else if (model.kind === 'swiss') {
    costHtml = `<span class="official-bubble__cost">${biDiNum(`${model.cost ?? 0} ${SYM_SWISS}`)}</span>`;
  }

  const portraitHtml = showMiniPortrait
    ? (
      '<div class="official-bubble__portrait">'
      + `<img src="${escapeHtml(portraitUrl)}" width="36" height="48" alt="${safeRoleLabel}" />`
      + '</div>'
    )
    : '';

  const chips = [];
  const warnings = [];

  if (model.kind === 'policy') {
    for (const d of model.annualDeltas || []) {
      chips.push(renderDeltaPillHtml(d.key, d.value, true));
    }
    if (model.pcRecovery !== null && model.pcRecovery !== undefined) {
      chips.push(`<span class="official-bubble__chip is-pos">${escapeHtml(t('hud.pc_recovery', { val: model.pcRecovery }))}</span>`);
    }
    if (model.taxEfficiency) {
      const cls = model.taxEfficiency.annualDelta >= 0 ? 'is-pos' : 'is-neg';
      chips.push(`<span class="official-bubble__chip ${cls}">${escapeHtml(t('hud.tax_efficiency', { pct: model.taxEfficiency.pct, delta: formatSignedNumber(model.taxEfficiency.annualDelta) }))}</span>`);
    }
    if (model.birthBonus !== null && model.birthBonus !== undefined) {
      chips.push(`<span class="official-bubble__chip is-pos">${escapeHtml(t('hud.birth_bonus', { val: model.birthBonus }))}</span>`);
    }
    if (model.projectDurationYears) {
      chips.push(`<span class="official-bubble__chip">${escapeHtml(t('hud.project_duration', { years: model.projectDurationYears }))}</span>`);
    }
    if (chips.length === 0 && !model.transitionPain && !model.factionAffinities?.length) {
      chips.push(`<span class="official-bubble__chip">${escapeHtml(t('hud.no_annual_delta'))}</span>`);
    }
    if (model.worldVaultDecay?.labelKey) {
      warnings.push(`<div class="official-bubble__line is-warn">${escapeHtml(t(model.worldVaultDecay.labelKey, model.worldVaultDecay.labelParams || {}))}</div>`);
    }
    if (model.transitionPain?.deltas?.length) {
      const painList = model.transitionPain.deltas
        .map((d) => `${shortMetricLabel(`metric.${d.key}`)} ${formatSignedNumber(d.value)}`)
        .join(' · ');
      warnings.push(`<div class="official-bubble__line is-neg">${escapeHtml(t('hud.pain_summary', { years: model.transitionPain.years, deltas: painList }))}</div>`);
    }
    if (model.resetProgressPct > 0) {
      warnings.push(`<div class="official-bubble__line is-warn">${escapeHtml(t('hud.project_reset_pct', { pct: model.resetProgressPct }))}</div>`);
    }
    if (model.logsNukeLedger) {
      warnings.push(`<div class="official-bubble__line is-warn">${escapeHtml(t('hud.nuke_ledger_warn'))}</div>`);
    }
  } else if (model.kind === 'tech') {
    for (const d of model.passiveDeltas || []) {
      chips.push(renderDeltaPillHtml(d.key, d.value, true));
    }
  } else if (model.kind === 'swiss') {
    for (const d of model.immediateDeltas || []) {
      chips.push(renderDeltaPillHtml(d.key, d.value, false));
    }
    if (model.targetFactionId && model.factionGain) {
      chips.push(`<span class="official-bubble__chip is-pos">${escapeHtml(`${t(`faction.${model.targetFactionId}`)} +${model.factionGain}`)}</span>`);
    }
  }

  for (const a of model.factionAffinities || []) {
    const arrows = a.dir === 'up' ? (a.strong ? '↑↑' : '↑') : (a.strong ? '↓↓' : '↓');
    const cls = a.dir === 'up' ? 'is-pos' : 'is-neg';
    chips.push(`<span class="official-bubble__chip ${cls}">${escapeHtml(`${t(`faction.${a.id}`)} ${arrows}`)}</span>`);
  }

  for (const s of model.gainedSynergies || []) {
    const cls = s.positive ? 'is-pos' : 'is-neg';
    warnings.push(`<div class="official-bubble__line ${cls}">${escapeHtml(t('hud.synergy_gain', { name: t(`synergy.${s.id}`) }))}</div>`);
  }
  for (const s of model.lostSynergies || []) {
    const cls = s.positive ? 'is-neg' : 'is-pos';
    warnings.push(`<div class="official-bubble__line ${cls}">${escapeHtml(t('hud.synergy_lose', { name: t(`synergy.${s.id}`) }))}</div>`);
  }

  const quipCls = mode === 'confirm' ? 'official-bubble__quip is-strong' : 'official-bubble__quip';
  const reasonHtml = reasonText
    ? `<div class="official-bubble__reason">${escapeHtml(reasonText)}</div>`
    : '';
  const touchHtml = touchArmed && mode === 'preview'
    ? `<div class="official-bubble__touch-hint">${escapeHtml(t('hud.touch_confirm_hint'))}</div>`
    : '';

  return (
    `<div class="official-bubble__inner" dir="${escapeHtml(dir)}">`
    + `${portraitHtml}`
    + '<div class="official-bubble__body">'
    + '<div class="official-bubble__head">'
    + `<strong class="official-bubble__role">${safeRoleLabel}</strong>`
    + (optionTitle ? `<span class="official-bubble__title">${escapeHtml(optionTitle)}</span>` : '')
    + `<span class="official-bubble__badge is-${escapeHtml(mode)}">${escapeHtml(t(badgeKey))}</span>`
    + `${costHtml}`
    + '</div>'
    + (quipText ? `<p class="${quipCls}">${escapeHtml(quipText)}</p>` : '')
    + reasonHtml
    + (chips.length > 0 ? `<div class="official-bubble__chips">${chips.join('')}</div>` : '')
    + warnings.join('')
    + touchHtml
    + '</div>'
    + '</div>'
  );
}

/**
 * Show (or refresh) the non-focus official consequence / confirmation / warning speech bubble.
 * Anchors to the inline-start edge of visible .official-card[data-role] on desktop (> 1120px),
 * or falls back to a floating 36x48 mini-portrait bubble near anchorEl on narrow/off-viewport layouts.
 * @param {Element|object|null} appEl
 * @param {Element|object|null} modalRoot
 * @param {object|null} model
 * @param {'preview'|'confirm'|'warn'} mode
 * @param {Element|object|null} anchorEl
 * @param {object|null} vm
 */
export function showOfficialBubble(appEl, modalRoot, model, mode = 'preview', anchorEl = null, vm = null) {
  if (!appEl || typeof appEl !== 'object' || !model) return;
  const doc = appEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (!doc || typeof doc.createElement !== 'function') return;

  const state = getOrCreateAppState(appEl);
  clearBubbleTimers(state);

  if (hasActiveModal(modalRoot, doc)) {
    hideOfficialBubble(appEl, true);
    return;
  }

  const stageRes = ensureHudFxStage(doc, modalRoot);
  if (!stageRes?.stage) return;
  const { stage } = stageRes;
  const win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
  const { vw, vh } = getViewportSize(doc, win);
  const lang = getLang();
  const dir = getDir(lang);
  const reduced = vm?.reducedMotion !== undefined ? Boolean(vm.reducedMotion) : isReducedMotion(appEl);

  const safeMode = mode === 'confirm' || mode === 'warn' ? mode : 'preview';
  const role = VALID_ROLES.has(model.role) ? model.role : 'interior';
  const roleLabel = t(`official.${role}`);
  const variant = resolveOfficialVariant(vm?.st);
  const portraitUrl = getOfficialPortraitUrl(role, variant);

  clearSpeakingClass(appEl, state);

  let anchored = false;
  let cardRect = null;
  if (vw > DESKTOP_CARD_ANCHOR_MIN_VW) {
    const cardEl = appEl.querySelector?.(`.official-card[data-role="${role}"]`);
    cardRect = getVisibleAnchorRect(cardEl, vw, vh);
    if (cardEl && cardRect) {
      anchored = true;
      setClass(cardEl, 'is-speaking', true);
      state.speakingRole = role;
    }
  }

  if (state.bubbleEl) {
    removeNode(state.bubbleEl);
    state.bubbleEl = null;
  }

  const touchArmed = Boolean(
    vm?.touchArmed
    || model?.touchArmed
    || anchorEl?.classList?.contains?.('is-touch-armed'),
  );

  const bubble = doc.createElement('div');
  bubble.className = [
    'official-bubble',
    `is-${safeMode}`,
    anchored ? 'official-bubble--anchored' : 'official-bubble--floating',
    reduced ? 'is-reduced' : '',
  ].filter(Boolean).join(' ');
  bubble.setAttribute?.('role', 'status');
  bubble.setAttribute?.('aria-live', 'polite');
  bubble.setAttribute?.('dir', dir);
  bubble.dir = dir;
  if (bubble.dataset) {
    bubble.dataset.role = role;
    bubble.dataset.mode = safeMode;
  }
  bubble.innerHTML = buildOfficialBubbleHtml(model, safeMode, {
    showMiniPortrait: !anchored,
    portraitUrl,
    roleLabel,
    touchArmed,
    dir,
  });

  const anchorRect = getVisibleAnchorRect(anchorEl, vw, vh);
  const placeBubble = (bw, bh) => {
    let rawX;
    let rawY;
    let arrow = 'bottom';
    if (anchored && cardRect) {
      rawX = dir === 'rtl' ? (cardRect.right + 12) : (cardRect.left - bw - 12);
      rawY = cardRect.top + 8;
      arrow = dir === 'rtl' ? 'inline-start' : 'inline-end';
    } else if (anchorRect) {
      rawX = anchorRect.left + anchorRect.width * 0.5 - bw * 0.5;
      if (anchorRect.top - bh - 10 >= 8) {
        rawY = anchorRect.top - bh - 10;
        arrow = 'bottom';
      } else {
        rawY = anchorRect.bottom + 10;
        arrow = 'top';
      }
    } else {
      rawX = (vw - bw) * 0.5;
      rawY = 84;
      arrow = 'top';
    }
    const x = clamp(rawX, 8, Math.max(8, vw - bw - 8));
    const y = clamp(rawY, 8, Math.max(8, vh - bh - 8));
    bubble.setAttribute?.('data-arrow', arrow);
    setStyleProp(bubble, 'position', 'absolute');
    setStyleProp(bubble, 'insetInlineStart', '0px');
    setStyleProp(bubble, 'insetBlockStart', '0px');
    setStyleProp(bubble, 'pointerEvents', 'none');
    setStyleProp(bubble, 'transform', `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`);
  };

  placeBubble(300, anchored ? 160 : 185);
  stage.appendChild?.(bubble);

  const measured = typeof bubble.getBoundingClientRect === 'function' ? bubble.getBoundingClientRect() : null;
  if (measured && Number(measured.width) > 0 && Number(measured.height) > 0) {
    placeBubble(Number(measured.width), Number(measured.height));
  }

  state.bubbleEl = bubble;
  state.bubbleMode = safeMode;
  state.bubbleModel = model;
  state.bubbleAnchor = anchorEl;

  if (safeMode === 'confirm') {
    state.bubbleTimers.autoHideTimer = state.setTimeoutFn(() => {
      hideOfficialBubble(appEl, true);
    }, BUBBLE_CONFIRM_MS);
  } else if (safeMode === 'warn') {
    state.bubbleTimers.autoHideTimer = state.setTimeoutFn(() => {
      hideOfficialBubble(appEl, true);
    }, BUBBLE_WARN_MS);
  }
}

/**
 * Schedule a preview speech bubble (80ms hover debounce, or 0ms immediate for keyboard focus).
 * @param {Element|object|null} appEl
 * @param {Element|object|null} modalRoot
 * @param {object|null} model
 * @param {Element|object|null} anchorEl
 * @param {object|null} vm
 * @param {boolean} [immediate=false]
 */
export function schedulePreviewBubble(appEl, modalRoot, model, anchorEl, vm, immediate = false) {
  if (!appEl || typeof appEl !== 'object' || !model) return;
  const state = getOrCreateAppState(appEl);
  if (state.bubbleTimers.showTimer !== null) {
    state.clearTimeoutFn(state.bubbleTimers.showTimer);
    state.bubbleTimers.showTimer = null;
  }
  if (state.bubbleTimers.hideTimer !== null) {
    state.clearTimeoutFn(state.bubbleTimers.hideTimer);
    state.bubbleTimers.hideTimer = null;
  }
  if (immediate) {
    showOfficialBubble(appEl, modalRoot, model, 'preview', anchorEl, vm);
    return;
  }
  state.bubbleTimers.showTimer = state.setTimeoutFn(() => {
    state.bubbleTimers.showTimer = null;
    showOfficialBubble(appEl, modalRoot, model, 'preview', anchorEl, vm);
  }, BUBBLE_PREVIEW_DELAY_MS);
}

/**
 * Schedule hiding an active preview bubble after delayMs (confirm/warn bubbles stay untouched).
 * @param {Element|object|null} appEl
 * @param {number} [delayMs=140]
 */
export function scheduleHidePreviewBubble(appEl, delayMs = 140) {
  if (!appEl || typeof appEl !== 'object') return;
  const state = APP_STATES.get(appEl);
  if (!state) return;
  if (state.bubbleTimers.showTimer !== null) {
    state.clearTimeoutFn(state.bubbleTimers.showTimer);
    state.bubbleTimers.showTimer = null;
  }
  if (state.bubbleTimers.hideTimer !== null) {
    state.clearTimeoutFn(state.bubbleTimers.hideTimer);
    state.bubbleTimers.hideTimer = null;
  }
  if (state.bubbleMode && state.bubbleMode !== 'preview') return;

  const wait = Math.max(0, Number(delayMs) || 0);
  state.bubbleTimers.hideTimer = state.setTimeoutFn(() => {
    state.bubbleTimers.hideTimer = null;
    hideOfficialBubble(appEl, false);
  }, wait);
}

/**
 * Hide the active official bubble immediately (unless non-preview and force is false).
 * @param {Element|object|null} appEl
 * @param {boolean} [force=false]
 */
export function hideOfficialBubble(appEl, force = false) {
  if (!appEl || typeof appEl !== 'object') return;
  const state = APP_STATES.get(appEl);
  if (!state) return;
  if (state.bubbleTimers.showTimer !== null) {
    state.clearTimeoutFn(state.bubbleTimers.showTimer);
    state.bubbleTimers.showTimer = null;
  }
  if (state.bubbleTimers.hideTimer !== null) {
    state.clearTimeoutFn(state.bubbleTimers.hideTimer);
    state.bubbleTimers.hideTimer = null;
  }
  if (!force && state.bubbleMode && state.bubbleMode !== 'preview') {
    return;
  }
  if (state.bubbleTimers.autoHideTimer !== null) {
    state.clearTimeoutFn(state.bubbleTimers.autoHideTimer);
    state.bubbleTimers.autoHideTimer = null;
  }
  if (state.bubbleEl) {
    removeNode(state.bubbleEl);
  }
  state.bubbleEl = null;
  state.bubbleMode = null;
  state.bubbleModel = null;
  state.bubbleAnchor = null;
  clearSpeakingClass(appEl, state);
}

// ---------- Anchor Warn Floats & End Screen Entrance ----------

/**
 * Resolve floating banner feedback descriptor for sim-v3.9 draft / strategic actions.
 * Pure helper safe to unit test without a DOM.
 * @param {object|null} actionMeta
 * @returns {null | { selector: string, text: string, polarity: 'pos'|'neg'|'warn'|'cost' }}
 */
export function resolveActionEventFloat(actionMeta) {
  if (!actionMeta || typeof actionMeta !== 'object') return null;
  const kind = actionMeta.kind;
  if (kind === 'draft_pick') {
    const cardName = actionMeta.cardId ? tCard(actionMeta.cardId).name : '';
    if (actionMeta.wonderCompleted) {
      return {
        selector: '[data-hud="v39-wonders"], [data-policy-menu="draft"]',
        text: `★ ${cardName || t('hud.wonders')}`,
        polarity: 'pos',
      };
    }
    if (actionMeta.projectStarted) {
      return {
        selector: '[data-hud="v39-wonders"], [data-policy-menu="draft"]',
        text: `⚒ ${cardName || t('policy.menu.draft')}`,
        polarity: 'pos',
      };
    }
    return {
      selector: '[data-policy-menu="draft"], [data-hud="quick-policy-panel"]',
      text: `✦ ${cardName || t('policy.menu.draft')}`,
      polarity: 'pos',
    };
  }
  if (kind === 'strategic_action') {
    const aid = actionMeta.actionId;
    const outcome = actionMeta.outcome || '';
    const isFail = outcome === 'fail' || outcome === 'nuked';
    if (aid === 'sovereign_sink') {
      const wonderId = actionMeta.logVars?.wonderId;
      const wName = wonderId ? tSinkWonder(wonderId).name : '';
      return {
        selector: wonderId ? '[data-hud="v39-wonders"], [data-policy-menu="actions"]' : '[data-policy-menu="actions"]',
        text: wName ? `★ ${wName}` : `✦ ${t('action.sovereign_sink.title')}`,
        polarity: 'pos',
      };
    }
    if (aid === 'coup_vassal') {
      return {
        selector: '[data-policy-menu="actions"], [data-hud="v39-vassals"]',
        text: `${isFail ? '!' : '🕶️'} ${t('action.coup_vassal.title')}`,
        polarity: isFail ? 'warn' : 'pos',
      };
    }
    if (aid === 'military_strike') {
      return {
        selector: '[data-policy-menu="actions"], [data-hud="v39-vassals"]',
        text: `${isFail ? '!' : '⚔️'} ${t('action.military_strike.title')}`,
        polarity: outcome === 'nuked' ? 'neg' : (isFail ? 'warn' : 'pos'),
      };
    }
    if (aid === 'bloc_summit') {
      return {
        selector: '[data-policy-menu="actions"], [data-hud="v39-bloc"]',
        text: `🤝 ${t('action.bloc_summit.title')}`,
        polarity: isFail ? 'warn' : 'pos',
      };
    }
    if (aid === 'found_bloc' || aid === 'break_free' || aid === 'mediate' || aid === 'issue_bond') {
      return {
        selector: '[data-policy-menu="actions"], [data-hud="quick-policy-panel"]',
        text: `${isFail ? '!' : '✦'} ${t(`action.${aid}.title`)}`,
        polarity: isFail ? 'warn' : 'pos',
      };
    }
  }
  return null;
}

/**
 * Emit a tasteful floating banner for sim-v3.9 draft picks, wonders, coups, strikes, or summits.
 * @param {Element|object|null} appEl
 * @param {Element|object|null} modalRoot
 * @param {object|null} actionMeta
 * @param {string} [lang]
 */
export function emitActionEventFloat(appEl, modalRoot, actionMeta, lang = getLang()) {
  if (!appEl || typeof appEl !== 'object' || !actionMeta) return false;
  if (isReducedMotion(appEl)) return false;
  const spec = resolveActionEventFloat(actionMeta);
  if (!spec) return false;
  const doc = appEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (!doc || typeof doc.createElement !== 'function') return false;

  const win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
  const { vw, vh } = getViewportSize(doc, win);
  const anchorEl = appEl.querySelector?.(spec.selector) || null;
  const rect = getVisibleAnchorRect(anchorEl, vw, vh);
  if (!rect) return false;

  const state = getOrCreateAppState(appEl);
  const dir = getDir(lang);
  return spawnCombatFloatEl(state, doc, modalRoot, win, {
    anchorKey: `v39:${actionMeta.kind}:${actionMeta.actionId || actionMeta.cardId || ''}`,
    rect,
    htmlContent: escapeHtml(spec.text),
    polarity: spec.polarity,
    size: 'lg',
    dir,
    now: resolveNow(state),
  });
}

/**
 * Emit a warning float (e.g. ! PC) above the matched visible anchor selector.
 * @param {Element|object|null} appEl
 * @param {Element|object|null} modalRoot
 * @param {string} selector
 * @param {string} text
 * @param {string} [lang]
 */
export function emitAnchorWarnFloat(appEl, modalRoot, selector, text, lang = getLang()) {
  if (!appEl || typeof appEl !== 'object' || !selector || !text) return;
  if (isReducedMotion(appEl)) return;
  const doc = appEl.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (!doc || typeof doc.createElement !== 'function') return;

  const win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
  const { vw, vh } = getViewportSize(doc, win);
  const anchorEl = appEl.querySelector?.(selector) || null;
  const rect = getVisibleAnchorRect(anchorEl, vw, vh);
  if (!rect) return;

  const state = getOrCreateAppState(appEl);
  const dir = getDir(lang);
  spawnCombatFloatEl(state, doc, modalRoot, win, {
    anchorKey: `warn:${selector}`,
    rect,
    htmlContent: escapeHtml(text),
    polarity: 'warn',
    size: 'lg',
    dir,
    now: resolveNow(state),
  });
}

/**
 * Run one-shot 550ms staggered numeric entrance animation on first arrival per run end screen.
 * @param {Element|object|null} appEl
 * @param {object|null} vm
 * @param {object} [opts]
 */
export function animateEndEntrance(appEl, vm, opts = {}) {
  if (!appEl || typeof appEl !== 'object' || !vm?.st) return;
  const state = getOrCreateAppState(appEl);
  applyTimingOpts(state, opts);

  const st = vm.st;
  const endKey = opts.endKey
    || `${st.iso3 || 'UN'}:${vm.runToken ?? 0}:${st.year ?? 2100}:${st.dead ? 1 : 0}:${st.choiceCount ?? 0}`;
  if (state.endAnimatedKey === endKey) return;
  resetHudFx(appEl);
  state.endAnimatedKey = endKey;

  const reduced = vm.reducedMotion !== undefined ? Boolean(vm.reducedMotion) : isReducedMotion(appEl);
  if (reduced) return;

  const nodes = appEl.querySelectorAll?.('[data-num-key]') || [];
  if (nodes.length === 0) return;

  const now = resolveNow(state);
  const dur = getRollDurationMs(100, { isEnd: true, reducedMotion: false, stepping: false });
  if (dur <= 0 || !resolveRaf(state)) return;

  let idx = 0;
  for (const el of nodes) {
    const key = el.dataset?.numKey || el.getAttribute?.('data-num-key');
    if (!key) continue;
    const fmt = el.dataset?.numFmt || el.getAttribute?.('data-num-fmt') || 'int';
    const rawTarget = el.dataset?.numTarget ?? el.getAttribute?.('data-num-target');
    let target = (rawTarget !== null && rawTarget !== undefined && String(rawTarget).trim() !== '')
      ? Number(rawTarget)
      : NaN;
    if (!Number.isFinite(target)) {
      const m = String(el.textContent || '').match(/-?\d+(?:\.\d+)?/);
      target = m ? Number(m[0]) : NaN;
    }
    if (!Number.isFinite(target) || target <= 0) continue;

    const isCompact = fmt === 'compact' || fmt === 'compact_usd';
    scheduleCounterRoll(appEl, state, key, 0, target, {
      durationMs: dur,
      isCompact,
      now,
      delayMs: Math.min(idx, 10) * 40,
    });
    idx += 1;
  }

  ensureRafRunning(appEl, state);
}
