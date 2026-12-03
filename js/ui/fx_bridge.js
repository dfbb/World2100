/**
 * Lightweight adapter bridging 6 selected pixelfx effects onto #fx-root (pointer-events: none).
 * Respects top-bar FX toggle + prefers-reduced-motion, auto-cancels RAF on finish, and clears canvas state.
 */

import { createFrame, clearFrame, createFx, composite } from '../vendor/pixelfx/core/index.js';
import * as nukeFx from '../vendor/pixelfx/fx/explosions/nuke.js';
import * as bigExplosionFx from '../vendor/pixelfx/fx/explosions/big-explosion.js';
import * as cartoonPowFx from '../vendor/pixelfx/fx/explosions/cartoon-pow.js';
import * as fireworkBurstFx from '../vendor/pixelfx/fx/explosions/firework-burst.js';
import * as plasmaExplosionFx from '../vendor/pixelfx/fx/explosions/plasma-explosion.js';
import * as meteorFx from '../vendor/pixelfx/fx/fire/meteor.js';
import { isReducedMotion } from './era_themes.js';

export const FX_CATALOG = Object.freeze({
  'explosions/nuke': nukeFx,
  'explosions/big-explosion': bigExplosionFx,
  'explosions/cartoon-pow': cartoonPowFx,
  'explosions/firework-burst': fireworkBurstFx,
  'explosions/plasma-explosion': plasmaExplosionFx,
  'fire/meteor': meteorFx,
});

let fxEnabled = true;
const activeRuns = new Set();

function resolveRaf(options) {
  if (typeof options?.raf === 'function') return options.raf;
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame;
  if (typeof setTimeout === 'function') return (fn) => setTimeout(() => fn(Date.now()), 33);
  return null;
}

function resolveCancelRaf(options) {
  if (typeof options?.cancelRaf === 'function') return options.cancelRaf;
  if (typeof cancelAnimationFrame === 'function') return cancelAnimationFrame;
  if (typeof clearTimeout === 'function') return clearTimeout;
  return () => {};
}

function resolveNow(options) {
  if (typeof options?.now === 'function') return options.now;
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return () => performance.now();
  }
  return () => Date.now();
}

function ensureOverlayCanvas(doc, fxRoot, w, h) {
  let canvas = fxRoot.querySelector?.('.fx-bridge-canvas') || null;
  const isNew = !canvas;
  if (!canvas) {
    canvas = doc.createElement('canvas');
    canvas.className = 'fx-bridge-canvas';
    if (typeof canvas.setAttribute === 'function') {
      canvas.setAttribute('aria-hidden', 'true');
    }
  }
  const ctx = canvas.getContext?.('2d') || null;
  if (!ctx) return null;

  if (isNew) {
    fxRoot.appendChild(canvas);
  }
  if (fxRoot.style) {
    fxRoot.style.pointerEvents = 'none';
  }
  canvas.width = w;
  canvas.height = h;
  if (canvas.style) {
    canvas.style.pointerEvents = 'none';
    canvas.style.position = 'fixed';
    canvas.style.top = '0px';
    canvas.style.left = '0px';
    canvas.style.imageRendering = 'pixelated';
    canvas.style.display = 'block';
  }
  if (canvas.dataset) {
    canvas.dataset.fxActive = '1';
  }
  return { canvas, ctx };
}

function positionOverlayCanvas(canvas, w, h, ox, oy, fxKey, targetRect) {
  if (!canvas.style) return;
  const vw = typeof window !== 'undefined' && Number.isFinite(window.innerWidth) ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' && Number.isFinite(window.innerHeight) ? window.innerHeight : 800;

  const baseScale = fxKey === 'explosions/cartoon-pow' ? 2.1 : 1.55;
  const maxScaleW = (vw * 0.92) / w;
  const maxScaleH = (vh * 0.86) / h;
  const scale = Math.max(0.6, Math.min(baseScale, maxScaleW, maxScaleH));
  const dispW = Math.round(w * scale);
  const dispH = Math.round(h * scale);

  const hasRect =
    targetRect
    && Number.isFinite(Number(targetRect.left))
    && Number.isFinite(Number(targetRect.top))
    && Number.isFinite(Number(targetRect.width))
    && Number.isFinite(Number(targetRect.height));

  const cx = hasRect ? Number(targetRect.left) + Number(targetRect.width) * 0.5 : vw * 0.5;
  const cy = hasRect
    ? Number(targetRect.top) + Number(targetRect.height) * (oy > h * 0.72 ? 0.74 : 0.5)
    : vh * (oy > h * 0.72 ? 0.62 : 0.48);

  const rawLeft = cx - (ox / w) * dispW;
  const rawTop = cy - (oy / h) * dispH;
  const clampedLeft = Math.max(4, Math.min(Math.max(4, vw - dispW - 4), rawLeft));
  const clampedTop = Math.max(4, Math.min(Math.max(4, vh - dispH - 4), rawTop));

  canvas.style.width = `${dispW}px`;
  canvas.style.height = `${dispH}px`;
  canvas.style.transform = `translate3d(${Math.round(clampedLeft)}px, ${Math.round(clampedTop)}px, 0)`;
}

/**
 * Enable or disable optional pixel FX globally; disabling immediately halts active FX & clears #fx-root.
 * @param {boolean} enabled
 * @returns {boolean}
 */
export function setFxEnabled(enabled) {
  fxEnabled = Boolean(enabled);
  if (!fxEnabled) {
    stopAllFx();
  }
  return fxEnabled;
}

/**
 * Report whether optional pixel FX are currently enabled.
 * @returns {boolean}
 */
export function isFxEnabled() {
  return fxEnabled;
}

/**
 * Report number of currently active FX animations (for lifecycle verification/tests).
 * @returns {number}
 */
export function getActiveFxCount() {
  return activeRuns.size;
}

/**
 * Immediately stop all active FX loops, cancel pending frames, and clear canvas contents.
 */
export function stopAllFx() {
  for (const run of [...activeRuns]) {
    run.stop();
  }
  activeRuns.clear();
}

/**
 * Play one of the 6 curated pixelfx effects on #fx-root (safe no-op when disabled, reduced-motion, unknown, or non-DOM).
 * @param {string} fxKey
 * @param {{ left?: number, top?: number, width?: number, height?: number }|null} [targetRect]
 * @param {object} [options]
 * @returns {{ stop: () => void, active: boolean, key?: string }}
 */
export function playFx(fxKey, targetRect = null, options = {}) {
  const noop = { stop() {}, active: false };
  if (!fxEnabled) return noop;

  const mod = fxKey && Object.prototype.hasOwnProperty.call(FX_CATALOG, fxKey) ? FX_CATALOG[fxKey] : null;
  if (!mod) return noop;

  const doc = options.document || (typeof document !== 'undefined' ? document : null);
  const reduced = options.reducedMotion !== undefined
    ? Boolean(options.reducedMotion)
    : isReducedMotion(doc?.documentElement || null);
  if (reduced) return noop;

  const fxRoot = options.fxRoot || doc?.getElementById?.('fx-root') || null;
  if (!doc || !fxRoot || typeof doc.createElement !== 'function') {
    return noop;
  }

  const raf = resolveRaf(options);
  const cancelRaf = resolveCancelRaf(options);
  const now = resolveNow(options);
  if (!raf) return noop;

  // Replace any prior canvas run cleanly so RAF callbacks never stack or leak
  stopAllFx();

  const [w, h] = mod.meta?.size || [240, 200];
  const [ox, oy] = mod.meta?.origin || [Math.floor(w / 2), Math.floor(h / 2)];
  const overlay = ensureOverlayCanvas(doc, fxRoot, w, h);
  if (!overlay) return noop;
  const { canvas, ctx } = overlay;

  positionOverlayCanvas(canvas, w, h, ox, oy, fxKey, targetRect);

  const frame = createFrame(w, h, 0, 0);
  const fx = createFx(mod, { x: ox, y: oy, ...(options.fxOptions || {}) });
  const imgData = typeof ImageData !== 'undefined'
    ? new ImageData(w, h)
    : (typeof ctx.createImageData === 'function'
      ? ctx.createImageData(w, h)
      : { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });

  let rafId = null;
  let lastTs = now();
  let stopped = false;

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    if (rafId !== null) {
      cancelRaf(rafId);
      rafId = null;
    }
    activeRuns.delete(runHandle);
    try {
      ctx.clearRect(0, 0, w, h);
    } catch {
      // Ignore context cleanup errors in torn-down DOMs
    }
    if (canvas.dataset) canvas.dataset.fxActive = '0';
    if (canvas.style) canvas.style.display = 'none';
  };

  const runHandle = {
    active: true,
    key: fxKey,
    stop: cleanup,
  };
  activeRuns.add(runHandle);

  const speed = Math.max(0.25, Number(options.speed ?? 1) || 1);
  const tick = (ts) => {
    if (stopped) return;
    const curTs = Number.isFinite(ts) ? ts : now();
    const rawDt = Math.max(0.001, (curTs - lastTs) / 1000);
    lastTs = curTs;
    const dt = Math.min(0.05, rawDt) * speed;

    fx.update(dt);
    clearFrame(frame);
    fx.draw(frame);
    composite(frame, imgData.data, null);
    ctx.putImageData(imgData, 0, 0);

    if (fx.done() || !fxEnabled) {
      cleanup();
      return;
    }
    rafId = raf(tick);
  };

  rafId = raf(tick);
  return {
    key: fxKey,
    get active() {
      return !stopped;
    },
    stop: cleanup,
  };
}
