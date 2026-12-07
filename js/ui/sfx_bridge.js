/**
 * Lightweight retro DQ-style procedural SFX adapter backed by vendored MIT ZzFX v1.4.0.
 * Manages lazy gesture unlock, localStorage toggle persistence, per-preset debounce,
 * and a sliding-window density cap for fast simulation speeds.
 *
 * Audio preference is intentionally independent of prefers-reduced-motion:
 * reducedMotion never silences SFX; players control audio solely via the SFX toggle.
 */

import {
  ZZFX_SAMPLE_RATE,
  zzfxG,
  zzfxP,
  getAudioContext,
  unlockAudioContext,
} from '../vendor/zzfx/zzfx.js';

export const SFX_STORAGE_KEY = 'world2100_sfx_enabled';

const DENSITY_WINDOW_MS = 300;
const DENSITY_MAX_PLAYS = 5;
const MIX_PEAK_CEILING = 0.95;

/**
 * 10 curated 21-parameter ZzFX v1.4.0 presets tuned for retro statecraft UI & events.
 * Parameter order:
 * [volume, randomness, frequency, attack, sustain, release, shape, shapeCurve,
 *  slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation,
 *  bitCrush, delay, sustainVolume, decay, tremolo, filter]
 * Every entry is directly playable via zzfxG(...SFX_PRESETS[name]).
 */
export const SFX_PRESETS = Object.freeze({
  // Crisp soft woodblock / menu cursor pip (~0.052s)
  ui_click: Object.freeze([
    0.65, 0.02, 660, 0.002, 0.006, 0.032, 1, 1,
    -14, 0, 0, 0, 0, 0, 0, 0, 0, 0.35, 0.012, 0, -1800,
  ]),

  // Decisive low-mid bureau stamp thud (~0.140s)
  policy_stamp: Object.freeze([
    0.92, 0.03, 175, 0.002, 0.018, 0.085, 1, 1.1,
    -26, 0, 0, 0, 0, 0.14, 0, 0, 0, 0.42, 0.035, 0, -680,
  ]),

  // Bright ascending 8-bit chiptune chime (~0.264s)
  tech_upgrade: Object.freeze([
    0.7, 0.01, 523.25, 0.004, 0.085, 0.1, 5, 0.5,
    0, 0, 136, 0.065, 0.075, 0, 0, 0, 0.045, 0.65, 0.03, 0, -2200,
  ]),

  // Metallic discreet gold coin clink (~0.217s)
  swiss_clink: Object.freeze([
    0.58, 0.02, 1174.66, 0.002, 0.015, 0.125, 0, 1,
    0, 0, 393, 0.042, 0, 0, 0, 0, 0.035, 0.45, 0.04, 0.12, 320,
  ]),

  // Subtle low urgent pulse for shaking minister alert (~0.223s)
  advisor_alert: Object.freeze([
    0.78, 0.015, 293.66, 0.008, 0.06, 0.11, 1, 1.15,
    0, 0, 36, 0.085, 0.11, 0, 0, 0, 0, 0.55, 0.045, 0.35, -850,
  ]),

  // Brisk typewriter / telegraph headline flourish (~0.212s)
  event_news: Object.freeze([
    0.62, 0.015, 783.99, 0.002, 0.075, 0.075, 5, 0.35,
    0, 0, 196, 0.055, 0.055, 0.08, 0, 0, 0.035, 0.55, 0.025, 0, -2100,
  ]),

  // Upbeat retro DQ brass/square triumph motif (~0.506s)
  milestone_fanfare: Object.freeze([
    0.48, 0, 523.25, 0.006, 0.22, 0.18, 5, 0.55,
    0, 0, 136, 0.09, 0.095, 0, 0, 0, 0.05, 0.72, 0.05, 0, -1850,
  ]),

  // Resonant solemn century / era chime (~0.598s)
  era_bell: Object.freeze([
    0.96, 0, 440, 0.008, 0.06, 0.3, 0, 1.1,
    0, 0, 0, 0, 0.18, 0, 0, 0, 0.07, 0.4, 0.16, 0.12, 0,
  ]),

  // Tense two-tone warning for bankruptcy / coup / ultimatum (~0.368s)
  crisis_alarm: Object.freeze([
    0.52, 0, 466.16, 0.008, 0.21, 0.11, 2, 1,
    0, 0, -117, 0.16, 0, 0, 0, 0, 0, 0.72, 0.04, 0, -1100,
  ]),

  // Dignified concluding retro cadence tone (~0.820s)
  ending_chord: Object.freeze([
    0.8, 0, 261.63, 0.025, 0.22, 0.34, 1, 1,
    0, 0, 0, 0, 0, 0, 0, 0, 0.055, 0.58, 0.18, 0, -1200,
  ]),
});

/**
 * Multi-voice sample-accurate sequences layered via zzfxG into a single mono buffer
 * during playback so musical motifs (fanfare, bell, alarm, chord) stay crisp & jitter-free.
 */
export const SFX_SEQUENCES = Object.freeze({
  policy_stamp: Object.freeze([
    // Crisp mechanical seal snap
    Object.freeze({
      offsetSec: 0,
      params: Object.freeze([
        0.28, 0.04, 1400, 0.001, 0.004, 0.018, 4, 1,
        -40, 0, 0, 0, 0, 0.45, 0, 0, 0, 0.25, 0.006, 0, -1600,
      ]),
    }),
    // Warm bureau thud
    Object.freeze({
      offsetSec: 0.006,
      params: SFX_PRESETS.policy_stamp,
    }),
  ]),

  tech_upgrade: Object.freeze([
    // C5 -> E5 -> G5 ascending NES 25% pulse chime
    Object.freeze({
      offsetSec: 0,
      params: Object.freeze([
        0.4, 0.005, 523.25, 0.003, 0.032, 0.048, 5, 0.5,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.65, 0.014, 0, -2100,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.058,
      params: Object.freeze([
        0.42, 0.005, 659.25, 0.003, 0.034, 0.052, 5, 0.5,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.68, 0.015, 0, -2200,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.116,
      params: Object.freeze([
        0.46, 0.005, 783.99, 0.004, 0.05, 0.095, 5, 0.5,
        0, 0, 0, 0, 0, 0, 0, 0, 0.02, 0.6, 0.025, 0, -2400,
      ]),
    }),
  ]),

  swiss_clink: Object.freeze([
    // B5 -> E6 discreet dual metallic ping
    Object.freeze({
      offsetSec: 0,
      params: Object.freeze([
        0.48, 0.015, 987.77, 0.001, 0.01, 0.068, 0, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.4, 0.018, 0, 280,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.046,
      params: Object.freeze([
        0.54, 0.015, 1318.51, 0.001, 0.014, 0.115, 0, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 0.022, 0.42, 0.028, 0, 320,
      ]),
    }),
  ]),

  event_news: Object.freeze([
    // Telegraph extra: dit-dit-dah! (G5 - G5 - C6)
    Object.freeze({
      offsetSec: 0,
      params: Object.freeze([
        0.48, 0.01, 783.99, 0.001, 0.018, 0.022, 5, 0.35,
        0, 0, 0, 0, 0, 0.05, 0, 0, 0, 0.55, 0.008, 0, -2000,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.05,
      params: Object.freeze([
        0.5, 0.01, 783.99, 0.001, 0.018, 0.022, 5, 0.35,
        0, 0, 0, 0, 0, 0.05, 0, 0, 0, 0.55, 0.008, 0, -2000,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.104,
      params: Object.freeze([
        0.58, 0.01, 1046.5, 0.002, 0.042, 0.065, 5, 0.4,
        0, 0, 0, 0, 0, 0.03, 0, 0, 0.015, 0.52, 0.016, 0, -2200,
      ]),
    }),
  ]),

  milestone_fanfare: Object.freeze([
    // Retro DQ rising triad fanfare: C5 - E5 - G5 - C6 (+ E5 harmony)
    Object.freeze({
      offsetSec: 0,
      params: Object.freeze([
        0.44, 0, 523.25, 0.004, 0.044, 0.032, 5, 0.55,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.72, 0.012, 0, -1750,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.082,
      params: Object.freeze([
        0.46, 0, 659.25, 0.004, 0.044, 0.032, 5, 0.55,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.72, 0.012, 0, -1850,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.164,
      params: Object.freeze([
        0.48, 0, 783.99, 0.004, 0.046, 0.034, 5, 0.55,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.74, 0.012, 0, -1950,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.248,
      params: Object.freeze([
        0.5, 0, 1046.5, 0.006, 0.115, 0.145, 5, 0.5,
        0, 0, 0, 0, 0.09, 0, 0, 0, 0.025, 0.62, 0.035, 0.08, -2100,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.248,
      params: Object.freeze([
        0.3, 0, 659.25, 0.008, 0.1, 0.135, 1, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.55, 0.035, 0, -1600,
      ]),
    }),
  ]),

  era_bell: Object.freeze([
    // Fundamental A4 bell
    Object.freeze({
      offsetSec: 0,
      params: Object.freeze([
        0.86, 0, 440, 0.006, 0.055, 0.31, 0, 1.08,
        0, 0, 0, 0, 0.16, 0, 0, 0, 0.055, 0.38, 0.155, 0.1, 0,
      ]),
    }),
    // Soft octave overtone A5
    Object.freeze({
      offsetSec: 0,
      params: Object.freeze([
        0.3, 0, 880, 0.003, 0.02, 0.22, 0, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.3, 0.09, 0, 0,
      ]),
    }),
    // Gentle fifth shimmer E5
    Object.freeze({
      offsetSec: 0.014,
      params: Object.freeze([
        0.26, 0, 659.25, 0.008, 0.035, 0.29, 0, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 0.03, 0.32, 0.12, 0, 0,
      ]),
    }),
  ]),

  crisis_alarm: Object.freeze([
    // Tense two-tone warning: Bb4 -> E4 (+ subtle E3 triangle weight)
    Object.freeze({
      offsetSec: 0,
      params: Object.freeze([
        0.46, 0, 466.16, 0.005, 0.072, 0.048, 2, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.72, 0.018, 0, -1050,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.155,
      params: Object.freeze([
        0.48, 0, 329.63, 0.005, 0.095, 0.095, 2, 1,
        -6, 0, 0, 0, 0, 0, 0, 0, 0, 0.65, 0.024, 0, -950,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.155,
      params: Object.freeze([
        0.3, 0, 164.81, 0.006, 0.085, 0.095, 1, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.02, 0, -500,
      ]),
    }),
  ]),

  ending_chord: Object.freeze([
    // Stately rolled C major concluding cadence: C4 - G4 - C5 - E5 + warm G3 bass
    Object.freeze({
      offsetSec: 0,
      params: Object.freeze([
        0.38, 0, 196.0, 0.024, 0.26, 0.36, 1, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0.58, 0.16, 0, -700,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.012,
      params: Object.freeze([
        0.44, 0, 261.63, 0.022, 0.25, 0.36, 1, 1.05,
        0, 0, 0, 0, 0, 0, 0, 0, 0.03, 0.56, 0.16, 0, -1100,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.045,
      params: Object.freeze([
        0.36, 0, 392.0, 0.02, 0.23, 0.35, 0, 1,
        0, 0, 0, 0, 0, 0, 0, 0, 0.03, 0.54, 0.15, 0, 0,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.075,
      params: Object.freeze([
        0.3, 0, 523.25, 0.018, 0.22, 0.35, 5, 0.55,
        0, 0, 0, 0, 0, 0, 0, 0, 0.03, 0.45, 0.14, 0, -1250,
      ]),
    }),
    Object.freeze({
      offsetSec: 0.105,
      params: Object.freeze([
        0.26, 0, 659.25, 0.02, 0.2, 0.34, 0, 1,
        0, 0, 0, 0, 0.18, 0, 0, 0, 0.03, 0.48, 0.14, 0.06, 0,
      ]),
    }),
  ]),
});

/** Per-preset debounce cooldowns in milliseconds. */
export const SFX_COOLDOWNS_MS = Object.freeze({
  ui_click: 45,
  policy_stamp: 110,
  tech_upgrade: 160,
  swiss_clink: 140,
  advisor_alert: 240,
  event_news: 220,
  milestone_fanfare: 320,
  era_bell: 400,
  crisis_alarm: 280,
  ending_chord: 500,
});

let sfxEnabled = true;
const lastPlayedAt = new Map();
let recentPlayTimestamps = [];
let activeBinding = null;

function hasOwn(obj, key) {
  return Boolean(key) && Object.prototype.hasOwnProperty.call(obj, key);
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage;
  try {
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
  } catch {
    // Ignore restricted storage environments (private browsing / sandboxed iframes)
  }
  return null;
}

function parseStoredEnabled(raw) {
  if (raw === null || raw === undefined) return true;
  if (typeof raw !== 'string') return true;
  const normalized = raw.trim().toLowerCase();
  if (normalized === '0' || normalized === 'false') return false;
  if (normalized === '1' || normalized === 'true') return true;
  return true;
}

function readStoredEnabled(storage) {
  const store = resolveStorage(storage);
  if (!store || typeof store.getItem !== 'function') return true;
  try {
    return parseStoredEnabled(store.getItem(SFX_STORAGE_KEY));
  } catch {
    return true;
  }
}

function writeStoredEnabled(enabled, storage) {
  const store = resolveStorage(storage);
  if (!store || typeof store.setItem !== 'function') return;
  try {
    store.setItem(SFX_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore quota / security errors cleanly
  }
}

function resolveNowMs(opts) {
  if (typeof opts?.now === 'function') {
    const value = Number(opts.now());
    if (Number.isFinite(value)) return value;
  } else if (typeof opts?.now === 'number' && Number.isFinite(opts.now)) {
    return opts.now;
  }
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

/**
 * Pure sample renderer for any preset in SFX_PRESETS (safe in headless Node, zero AudioContext).
 * Mixes multi-voice sequences when defined in SFX_SEQUENCES, otherwise calls zzfxG directly.
 *
 * @param {string} name
 * @returns {Float32Array | null}
 */
export function renderPresetSamples(name) {
  if (!hasOwn(SFX_PRESETS, name)) return null;

  if (!hasOwn(SFX_SEQUENCES, name)) {
    return zzfxG(...SFX_PRESETS[name]);
  }

  const voices = SFX_SEQUENCES[name];
  const rendered = [];
  let totalLength = 0;

  for (let i = 0; i < voices.length; i += 1) {
    const voice = voices[i];
    const offsetSamples = Math.max(0, Math.round((voice.offsetSec || 0) * ZZFX_SAMPLE_RATE));
    const samples = zzfxG(...voice.params);
    rendered.push({ offsetSamples, samples });
    const end = offsetSamples + samples.length;
    if (end > totalLength) totalLength = end;
  }

  const mixed = new Float32Array(totalLength);
  let peak = 0;

  for (let v = 0; v < rendered.length; v += 1) {
    const { offsetSamples, samples } = rendered[v];
    for (let i = 0; i < samples.length; i += 1) {
      const next = mixed[offsetSamples + i] + samples[i];
      mixed[offsetSamples + i] = next;
      const absVal = Math.abs(next);
      if (absVal > peak) peak = absVal;
    }
  }

  if (peak > MIX_PEAK_CEILING) {
    const gain = MIX_PEAK_CEILING / peak;
    for (let i = 0; i < mixed.length; i += 1) {
      mixed[i] *= gain;
    }
  }

  return mixed;
}

/**
 * Report whether procedural SFX playback is currently enabled (default ON).
 * @returns {boolean}
 */
export function isSfxEnabled() {
  return sfxEnabled;
}

/**
 * Enable or disable procedural SFX and persist using `'1'` / `'0'` string convention.
 * @param {boolean} enabled
 * @param {Storage | null} [storage]
 * @returns {boolean}
 */
export function setSfxEnabled(enabled, storage) {
  sfxEnabled = Boolean(enabled);
  writeStoredEnabled(sfxEnabled, storage);
  return sfxEnabled;
}

/**
 * Flip procedural SFX enabled state, persist it, and return the new boolean state.
 * @param {Storage | null} [storage]
 * @returns {boolean}
 */
export function toggleSfx(storage) {
  return setSfxEnabled(!sfxEnabled, storage);
}

/**
 * Lazily unlock / resume the shared Web Audio context without throwing.
 * @returns {boolean}
 */
export function unlockSfx() {
  try {
    return unlockAudioContext();
  } catch {
    return false;
  }
}

/**
 * Read persisted SFX preference and attach idempotent one-shot passive gesture listeners
 * (`pointerdown` and `keydown`) to unlock Web Audio on first user interaction.
 *
 * @param {{ target?: EventTarget | null, storage?: Storage | null }} [options]
 * @returns {() => void} Teardown function removing any pending gesture listeners.
 */
export function initSfx(options = {}) {
  sfxEnabled = readStoredEnabled(options?.storage);

  const target =
    options && Object.prototype.hasOwnProperty.call(options, 'target')
      ? options.target
      : (typeof window !== 'undefined' ? window : null);

  if (!target || typeof target.addEventListener !== 'function') {
    if (activeBinding) {
      activeBinding.teardown();
    }
    return () => {};
  }

  if (activeBinding && activeBinding.target === target && !activeBinding.cleaned) {
    return activeBinding.teardown;
  }

  if (activeBinding) {
    activeBinding.teardown();
  }

  let cleaned = false;
  const listenerOpts = { once: true, passive: true };

  const teardown = () => {
    if (cleaned) return;
    cleaned = true;
    if (activeBinding && activeBinding.teardown === teardown) {
      activeBinding = null;
    }
    if (typeof target.removeEventListener === 'function') {
      try {
        target.removeEventListener('pointerdown', onGesture, listenerOpts);
        target.removeEventListener('keydown', onGesture, listenerOpts);
      } catch {
        // Ignore listener removal errors in torn-down hosts
      }
    }
  };

  function onGesture() {
    teardown();
    unlockSfx();
  }

  try {
    target.addEventListener('pointerdown', onGesture, listenerOpts);
    target.addEventListener('keydown', onGesture, listenerOpts);
    activeBinding = {
      target,
      get cleaned() {
        return cleaned;
      },
      teardown,
    };
  } catch {
    cleaned = true;
    activeBinding = null;
  }

  return teardown;
}

/**
 * Play one of the 10 curated procedural SFX presets.
 * Never throws; returns true only when audio was actually dispatched to Web Audio.
 *
 * @param {string} name Key in SFX_PRESETS.
 * @param {{
 *   force?: boolean,
 *   cooldownMs?: number,
 *   volume?: number,
 *   now?: number | (() => number),
 * }} [opts]
 * @returns {boolean}
 */
export function playSfx(name, opts = {}) {
  try {
    if (!sfxEnabled) return false;
    if (!hasOwn(SFX_PRESETS, name)) return false;

    const volumeScale =
      opts?.volume !== undefined ? Number(opts.volume) : 1;
    if (!Number.isFinite(volumeScale) || volumeScale <= 0) return false;
    const clampedScale = Math.min(1, volumeScale);

    const nowMs = resolveNowMs(opts);
    const force = Boolean(opts?.force);

    if (!force) {
      const cooldown =
        typeof opts?.cooldownMs === 'number' && Number.isFinite(opts.cooldownMs) && opts.cooldownMs >= 0
          ? opts.cooldownMs
          : (SFX_COOLDOWNS_MS[name] ?? 0);

      const prevMs = lastPlayedAt.get(name);
      if (prevMs !== undefined && nowMs >= prevMs && nowMs - prevMs < cooldown) {
        return false;
      }

      // Prune expired sliding-window timestamps and guard against rapid 3x bursts
      const cutoff = nowMs - DENSITY_WINDOW_MS;
      recentPlayTimestamps = recentPlayTimestamps.filter((ts) => ts > cutoff && ts <= nowMs);
      if (recentPlayTimestamps.length >= DENSITY_MAX_PLAYS) {
        return false;
      }
    }

    // Check AudioContext lazily before synthesizing so headless mode avoids wasted work
    if (!getAudioContext()) return false;

    const samples = renderPresetSamples(name);
    if (!samples || samples.length === 0) return false;

    if (clampedScale < 1) {
      for (let i = 0; i < samples.length; i += 1) {
        samples[i] *= clampedScale;
      }
    }

    const source = zzfxP(samples);
    if (!source) return false;

    lastPlayedAt.set(name, nowMs);
    recentPlayTimestamps.push(nowMs);
    if (recentPlayTimestamps.length > DENSITY_MAX_PLAYS * 4) {
      recentPlayTimestamps = recentPlayTimestamps.slice(-DENSITY_MAX_PLAYS * 2);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Tasteful v3.9 event-to-preset routing map reusing the exact 10 curated ZzFX presets.
 */
export const SFX_V39_EVENT_MAP = Object.freeze({
  card_draft: 'policy_stamp',
  card_draft_tech: 'tech_upgrade',
  card_draft_rare: 'tech_upgrade',
  draft_reroll: 'ui_click',
  project_started: 'tech_upgrade',
  wonder_built: 'milestone_fanfare',
  coup_win: 'swiss_clink',
  coup_fail: 'crisis_alarm',
  strike_win: 'policy_stamp',
  strike_fail: 'crisis_alarm',
  strike_nuked: 'crisis_alarm',
  summit: 'event_news',
  summit_integrate: 'event_news',
  summit_recruit_win: 'milestone_fanfare',
  summit_recruit_fail: 'ui_click',
  bloc_founded: 'milestone_fanfare',
  break_free: 'era_bell',
  mediate_win: 'event_news',
  mediate_fail: 'ui_click',
  bond_issued: 'swiss_clink',
  sink_wonder: 'milestone_fanfare',
  sink_fund: 'tech_upgrade',
});

/**
 * Play the matching procedural SFX preset for a sim-v3.9 card draft or strategic event.
 * Never alters SFX_PRESETS (10-preset invariant preserved).
 * @param {string} eventKind Key in SFX_V39_EVENT_MAP or SFX_PRESETS.
 * @param {object} [opts]
 * @returns {boolean}
 */
export function playV39EventSfx(eventKind, opts = {}) {
  const mapped = hasOwn(SFX_V39_EVENT_MAP, eventKind)
    ? SFX_V39_EVENT_MAP[eventKind]
    : eventKind;
  return playSfx(mapped, opts);
}

/**
 * Reset debounce timers, global density window, gesture listeners, and default enabled state.
 * Primarily intended for deterministic unit test isolation.
 */
export function resetSfxState() {
  if (activeBinding) {
    activeBinding.teardown();
  }
  activeBinding = null;
  lastPlayedAt.clear();
  recentPlayTimestamps = [];
  sfxEnabled = true;
}
