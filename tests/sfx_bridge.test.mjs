import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Capture whether AudioContext is touched on module import (before installing any mock).
let importAudioCtorCalls = 0;
const origAudioContext = globalThis.AudioContext;
const origWebkitAudioContext = globalThis.webkitAudioContext;
const origLocalStorage = globalThis.localStorage;

globalThis.AudioContext = class GuardAudioContext {
  constructor() {
    importAudioCtorCalls += 1;
    throw new Error('AudioContext must NOT be constructed during module import');
  }
};
delete globalThis.webkitAudioContext;

const zzfxMod = await import('../js/vendor/zzfx/zzfx.js');
const sfxMod = await import('../js/ui/sfx_bridge.js');

// Immediately remove import guard so subsequent tests manage their own AudioContext state.
restoreGlobals();

const {
  ZZFX_SAMPLE_RATE,
  ZZFX_DEFAULT_VOLUME,
  getMasterVolume,
  setMasterVolume,
  getAudioContext,
  unlockAudioContext,
  resetAudioContext,
  zzfxG,
  zzfxP,
  zzfx,
} = zzfxMod;

const {
  SFX_STORAGE_KEY,
  SFX_PRESETS,
  SFX_SEQUENCES,
  SFX_COOLDOWNS_MS,
  renderPresetSamples,
  initSfx,
  unlockSfx,
  playSfx,
  isSfxEnabled,
  setSfxEnabled,
  toggleSfx,
  resetSfxState,
} = sfxMod;

const EXPECTED_PRESET_BOUNDS = Object.freeze({
  ui_click: [0.04, 0.07],
  policy_stamp: [0.1, 0.18],
  tech_upgrade: [0.2, 0.32],
  swiss_clink: [0.16, 0.26],
  advisor_alert: [0.18, 0.28],
  event_news: [0.16, 0.26],
  milestone_fanfare: [0.35, 0.65],
  era_bell: [0.4, 0.7],
  crisis_alarm: [0.28, 0.45],
  ending_chord: [0.55, 0.95],
});

function restoreGlobals() {
  if (origAudioContext === undefined) {
    delete globalThis.AudioContext;
  } else {
    globalThis.AudioContext = origAudioContext;
  }
  if (origWebkitAudioContext === undefined) {
    delete globalThis.webkitAudioContext;
  } else {
    globalThis.webkitAudioContext = origWebkitAudioContext;
  }
  if (origLocalStorage === undefined) {
    delete globalThis.localStorage;
  } else {
    globalThis.localStorage = origLocalStorage;
  }
}

function createMockAudioContextClass(opts = {}) {
  const instances = [];

  class MockAudioContext {
    constructor() {
      if (opts.throwOnConstruct) {
        throw new Error('AudioContext blocked');
      }
      this.state = opts.initialState ?? 'suspended';
      this.destination = { kind: 'destination' };
      this.resumeCalls = 0;
      this.buffers = [];
      this.sources = [];
      instances.push(this);
    }

    resume() {
      this.resumeCalls += 1;
      if (opts.throwOnResume) {
        throw new Error('resume threw synchronously');
      }
      if (opts.rejectResume) {
        return Promise.reject(new Error('autoplay rejected'));
      }
      this.state = 'running';
      return Promise.resolve();
    }

    createBuffer(channels, length, sampleRate) {
      const channelArrays = Array.from({ length: channels }, () => new Float32Array(length));
      const buf = {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData(idx) {
          return channelArrays[idx];
        },
        _channels: channelArrays,
      };
      this.buffers.push(buf);
      return buf;
    }

    createBufferSource() {
      if (opts.throwOnSource) {
        throw new Error('createBufferSource failed');
      }
      const src = {
        buffer: null,
        connectedTo: null,
        started: false,
        connect(dest) {
          this.connectedTo = dest;
          return dest;
        },
        start() {
          this.started = true;
        },
      };
      this.sources.push(src);
      return src;
    }
  }

  return { MockAudioContext, instances };
}

function createMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  const writes = [];
  return {
    map,
    writes,
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      const str = String(value);
      map.set(key, str);
      writes.push([key, str]);
    },
  };
}

function createMockEventTarget() {
  const listeners = new Map();
  let addCalls = 0;
  let removeCalls = 0;

  return {
    get addCalls() {
      return addCalls;
    },
    get removeCalls() {
      return removeCalls;
    },
    count(type) {
      return listeners.get(type)?.length ?? 0;
    },
    totalCount() {
      let total = 0;
      for (const list of listeners.values()) total += list.length;
      return total;
    },
    addEventListener(type, fn, opts) {
      addCalls += 1;
      const list = listeners.get(type) || [];
      list.push({ fn, opts });
      listeners.set(type, list);
    },
    removeEventListener(type, fn) {
      removeCalls += 1;
      const list = listeners.get(type);
      if (!list) return;
      const idx = list.findIndex((entry) => entry.fn === fn);
      if (idx >= 0) list.splice(idx, 1);
    },
    dispatch(type) {
      const list = [...(listeners.get(type) || [])];
      for (const entry of list) {
        if (entry.opts?.once) {
          this.removeEventListener(type, entry.fn);
        }
        entry.fn({ type });
      }
    },
  };
}

function measureSamples(samples) {
  let peak = 0;
  let sumSq = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const v = samples[i];
    assert.ok(Number.isFinite(v), `Sample ${i} is not finite: ${v}`);
    const a = Math.abs(v);
    if (a > peak) peak = a;
    sumSq += v * v;
  }
  return {
    durationSec: samples.length / ZZFX_SAMPLE_RATE,
    peak,
    rms: Math.sqrt(sumSq / Math.max(1, samples.length)),
  };
}

afterEach(() => {
  resetSfxState();
  resetAudioContext();
  setMasterVolume(ZZFX_DEFAULT_VOLUME);
  restoreGlobals();
});

describe('vendored ZzFX v1.4.0 lazy wrapper & compliance', () => {
  it('never instantiates AudioContext on module import', () => {
    assert.equal(importAudioCtorCalls, 0);
    assert.equal(ZZFX_SAMPLE_RATE, 44100);
    assert.ok(ZZFX_DEFAULT_VOLUME >= 0.22 && ZZFX_DEFAULT_VOLUME <= 0.28);
    assert.equal(zzfxMod.zzfxV, ZZFX_DEFAULT_VOLUME);
    assert.equal(getMasterVolume(), ZZFX_DEFAULT_VOLUME);
  });

  it('stays headless-safe with zero AudioContext and clamps master volume', () => {
    delete globalThis.AudioContext;
    delete globalThis.webkitAudioContext;
    assert.equal(getAudioContext(), null);
    assert.equal(unlockAudioContext(), false);
    assert.equal(zzfxP(new Float32Array([0.1, -0.1])), null);
    assert.equal(zzfx(1, 0, 440, 0.01, 0.02, 0.05), null);

    // Pure synthesis works without AudioContext
    const buf = zzfxG(0.8, 0, 440, 0.005, 0.02, 0.05, 0);
    assert.ok(buf instanceof Float32Array);
    assert.ok(buf.length > 0);
    const m = measureSamples(buf);
    assert.ok(m.rms > 0.01);

    // Zero volume with delay must not produce NaN (guards upstream 0/0 edge case)
    const silentDelay = zzfxG(0, 0, 440, 0.005, 0.01, 0.04, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0.02);
    assert.ok(silentDelay.length > 0);
    const ms = measureSamples(silentDelay);
    assert.equal(ms.peak, 0);

    // Master volume clamping & live binding sync
    assert.equal(setMasterVolume(2.5), 1);
    assert.equal(zzfxMod.zzfxV, 1);
    assert.equal(setMasterVolume(-0.4), 0);
    assert.equal(zzfxMod.zzfxV, 0);
    assert.equal(setMasterVolume(Number.NaN), 0);
    assert.equal(setMasterVolume(0.25), 0.25);
  });

  it('supports webkitAudioContext fallback, re-creates closed context, and swallows resume rejections', async () => {
    delete globalThis.AudioContext;
    const { MockAudioContext, instances } = createMockAudioContextClass({
      initialState: 'suspended',
      rejectResume: true,
    });
    globalThis.webkitAudioContext = MockAudioContext;

    assert.equal(instances.length, 0);
    assert.equal(unlockAudioContext(), true);
    assert.equal(instances.length, 1);
    assert.equal(instances[0].resumeCalls, 1);

    // Let rejected promise settle cleanly without unhandledRejection
    await new Promise((resolve) => setTimeout(resolve, 10));

    // Closed context is lazily replaced on next getAudioContext()
    instances[0].state = 'closed';
    const nextCtx = getAudioContext();
    assert.equal(instances.length, 2);
    assert.equal(nextCtx, instances[1]);

    // Constructor throw returns null safely
    resetAudioContext();
    const failing = createMockAudioContextClass({ throwOnConstruct: true });
    globalThis.webkitAudioContext = failing.MockAudioContext;
    assert.equal(getAudioContext(), null);
    assert.equal(unlockAudioContext(), false);
  });

  it('ships verbatim MIT LICENSE and zero hardcoded CJK in vendor/bridge source', () => {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const root = path.resolve(dir, '..');
    const license = fs.readFileSync(path.join(root, 'js/vendor/zzfx/LICENSE'), 'utf8');
    const vendorSrc = fs.readFileSync(path.join(root, 'js/vendor/zzfx/zzfx.js'), 'utf8');
    const bridgeSrc = fs.readFileSync(path.join(root, 'js/ui/sfx_bridge.js'), 'utf8');

    assert.match(license, /^MIT License\n/);
    assert.match(license, /Copyright \(c\) 2019 Frank Force/);
    assert.match(vendorSrc, /v1\.4\.0/);

    const cjkRegex = /[\u3400-\u9fff\uf900-\ufaff]/;
    assert.equal(cjkRegex.test(license), false);
    assert.equal(cjkRegex.test(vendorSrc), false);
    assert.equal(cjkRegex.test(bridgeSrc), false);
  });
});

describe('sfx_bridge.js 10 retro DQ presets & pure sample synthesis', () => {
  it('exposes exact 10 frozen 21-parameter presets with matching cooldowns', () => {
    const expectedNames = Object.keys(EXPECTED_PRESET_BOUNDS).sort();
    const actualNames = Object.keys(SFX_PRESETS).sort();
    assert.equal(actualNames.length, 10);
    assert.deepEqual(actualNames, expectedNames);
    assert.ok(Object.isFrozen(SFX_PRESETS));
    assert.ok(Object.isFrozen(SFX_SEQUENCES));
    assert.ok(Object.isFrozen(SFX_COOLDOWNS_MS));

    for (const name of expectedNames) {
      const preset = SFX_PRESETS[name];
      assert.ok(Array.isArray(preset), `${name} must be an array`);
      assert.ok(Object.isFrozen(preset), `${name} must be frozen`);
      assert.equal(preset.length, 21, `${name} must have 21 ZzFX v1.4.0 params`);
      for (const p of preset) {
        assert.equal(typeof p, 'number', `${name} param must be number`);
        assert.ok(Number.isFinite(p), `${name} param must be finite`);
      }
      assert.ok(
        Number.isFinite(SFX_COOLDOWNS_MS[name]) && SFX_COOLDOWNS_MS[name] >= 40,
        `${name} missing positive cooldown`,
      );
    }
  });

  it('generates finite, non-silent, duration- and amplitude-bounded samples for all 10 presets', () => {
    for (const [name, [minSec, maxSec]] of Object.entries(EXPECTED_PRESET_BOUNDS)) {
      const single = zzfxG(...SFX_PRESETS[name]);
      assert.ok(single instanceof Float32Array);
      assert.ok(single.length > 0, `${name} single buffer empty`);
      const sStats = measureSamples(single);
      assert.ok(
        sStats.durationSec >= minSec && sStats.durationSec <= maxSec,
        `${name} single duration ${sStats.durationSec.toFixed(3)}s outside [${minSec}, ${maxSec}]`,
      );
      assert.ok(sStats.rms >= 0.01, `${name} single RMS too quiet: ${sStats.rms}`);
      assert.ok(sStats.peak <= 0.5, `${name} single peak too hot at default vol: ${sStats.peak}`);

      const mixed = renderPresetSamples(name);
      assert.ok(mixed instanceof Float32Array);
      assert.ok(mixed.length > 0, `${name} mixed buffer empty`);
      const mStats = measureSamples(mixed);
      assert.ok(
        mStats.durationSec >= minSec && mStats.durationSec <= maxSec,
        `${name} mixed duration ${mStats.durationSec.toFixed(3)}s outside [${minSec}, ${maxSec}]`,
      );
      assert.ok(mStats.rms >= 0.015, `${name} mixed RMS too quiet: ${mStats.rms}`);
      assert.ok(mStats.peak <= 0.5, `${name} mixed peak too hot at default vol: ${mStats.peak}`);
    }

    // Worst-case master volume 1.0 must stay strictly bounded <= 1.0 across all presets
    setMasterVolume(1);
    for (const name of Object.keys(EXPECTED_PRESET_BOUNDS)) {
      const sStats = measureSamples(zzfxG(...SFX_PRESETS[name]));
      const mStats = measureSamples(renderPresetSamples(name));
      assert.ok(sStats.peak <= 1, `${name} single clips at vol=1: ${sStats.peak}`);
      assert.ok(mStats.peak <= 0.9501, `${name} mixed clips at vol=1: ${mStats.peak}`);
    }

    assert.equal(renderPresetSamples('not_a_preset'), null);
    assert.equal(renderPresetSamples('toString'), null);
  });
});

describe('sfx_bridge.js lazy AudioContext, gesture unlock, storage & debounce', () => {
  it('defaults ON when missing, corrupted, or throwing; parses 0/false and 1/true; writes 1/0', () => {
    assert.equal(SFX_STORAGE_KEY, 'world2100_sfx_enabled');

    // Missing key -> default ON
    const empty = createMockStorage();
    initSfx({ target: null, storage: empty });
    assert.equal(isSfxEnabled(), true);

    // Explicit false tokens
    initSfx({ target: null, storage: createMockStorage({ [SFX_STORAGE_KEY]: '0' }) });
    assert.equal(isSfxEnabled(), false);

    initSfx({ target: null, storage: createMockStorage({ [SFX_STORAGE_KEY]: 'false' }) });
    assert.equal(isSfxEnabled(), false);

    initSfx({ target: null, storage: createMockStorage({ [SFX_STORAGE_KEY]: ' FALSE ' }) });
    assert.equal(isSfxEnabled(), false);

    // Explicit true tokens
    initSfx({ target: null, storage: createMockStorage({ [SFX_STORAGE_KEY]: '1' }) });
    assert.equal(isSfxEnabled(), true);

    initSfx({ target: null, storage: createMockStorage({ [SFX_STORAGE_KEY]: 'true' }) });
    assert.equal(isSfxEnabled(), true);

    // Corrupted values fallback to default ON
    initSfx({ target: null, storage: createMockStorage({ [SFX_STORAGE_KEY]: '{broken' }) });
    assert.equal(isSfxEnabled(), true);

    // Throwing storage never throws and falls back to default ON
    const throwingStorage = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    initSfx({ target: null, storage: throwingStorage });
    assert.equal(isSfxEnabled(), true);
    assert.equal(setSfxEnabled(false, throwingStorage), false);
    assert.equal(isSfxEnabled(), false);
    assert.equal(toggleSfx(throwingStorage), true);
    assert.equal(isSfxEnabled(), true);

    // Toggle persistence uses exact '1' / '0' string convention
    const store = createMockStorage();
    assert.equal(setSfxEnabled(false, store), false);
    assert.equal(store.map.get(SFX_STORAGE_KEY), '0');
    assert.equal(toggleSfx(store), true);
    assert.equal(store.map.get(SFX_STORAGE_KEY), '1');
    assert.equal(toggleSfx(store), false);
    assert.equal(store.map.get(SFX_STORAGE_KEY), '0');
  });

  it('attaches idempotent one-shot passive gesture listeners and unlocks suspended AudioContext', () => {
    const { MockAudioContext, instances } = createMockAudioContextClass({
      initialState: 'suspended',
    });
    globalThis.AudioContext = MockAudioContext;

    const target = createMockEventTarget();
    const teardown1 = initSfx({ target, storage: createMockStorage() });
    assert.equal(instances.length, 0, 'initSfx must not create AudioContext eagerly');
    assert.equal(target.count('pointerdown'), 1);
    assert.equal(target.count('keydown'), 1);

    // Idempotent second call on same target must not duplicate listeners
    const teardown2 = initSfx({ target, storage: createMockStorage() });
    assert.equal(teardown1, teardown2);
    assert.equal(target.addCalls, 2);
    assert.equal(target.totalCount(), 2);

    // First gesture unlocks AudioContext & removes sibling listener
    target.dispatch('pointerdown');
    assert.equal(instances.length, 1);
    assert.equal(instances[0].resumeCalls, 1);
    assert.equal(instances[0].state, 'running');
    assert.equal(target.totalCount(), 0);

    // Calling teardown again is a safe no-op
    teardown1();
    assert.equal(target.totalCount(), 0);

    // Keydown unlock path on a fresh target
    resetAudioContext();
    const target2 = createMockEventTarget();
    const teardownKey = initSfx({ target: target2, storage: createMockStorage() });
    assert.equal(target2.totalCount(), 2);
    target2.dispatch('keydown');
    assert.equal(instances.length, 2);
    assert.equal(instances[1].state, 'running');
    assert.equal(target2.totalCount(), 0);
    teardownKey();

    // Teardown before gesture cleanly removes both listeners
    const target3 = createMockEventTarget();
    const td3 = initSfx({ target: target3, storage: createMockStorage() });
    assert.equal(target3.totalCount(), 2);
    td3();
    assert.equal(target3.totalCount(), 0);
  });

  it('dispatches lazily via Web Audio, blocks unknown/disabled/headless, and honors debounce + density cap', () => {
    // Headless mode returns false without throwing and without poisoning debounce
    delete globalThis.AudioContext;
    delete globalThis.webkitAudioContext;
    assert.equal(playSfx('ui_click', { now: () => 1000 }), false);

    // Install mock AudioContext
    const { MockAudioContext, instances } = createMockAudioContextClass({
      initialState: 'suspended',
    });
    globalThis.AudioContext = MockAudioContext;

    let clock = 1000;
    const now = () => clock;

    // Unknown preset / prototype keys return false without constructing AudioContext
    assert.equal(playSfx('nonexistent', { now }), false);
    assert.equal(playSfx('constructor', { now }), false);
    assert.equal(playSfx('', { now }), false);
    assert.equal(instances.length, 0);

    // Disabled SFX returns false without constructing AudioContext
    setSfxEnabled(false, null);
    assert.equal(playSfx('ui_click', { now }), false);
    assert.equal(instances.length, 0);

    // Re-enable and play: lazy construction + automatic resume + single started source
    setSfxEnabled(true, null);
    assert.equal(playSfx('ui_click', { now }), true);
    assert.equal(instances.length, 1);
    assert.equal(instances[0].resumeCalls, 1);
    assert.equal(instances[0].sources.length, 1);
    assert.equal(instances[0].sources[0].started, true);
    assert.equal(instances[0].sources[0].connectedTo, instances[0].destination);
    assert.equal(instances[0].buffers[0].sampleRate, ZZFX_SAMPLE_RATE);

    // Per-preset debounce blocks rapid repeat before 45ms
    clock = 1044;
    assert.equal(playSfx('ui_click', { now }), false);
    assert.equal(instances[0].sources.length, 1);

    // force: true bypasses debounce
    assert.equal(playSfx('ui_click', { now, force: true }), true);
    assert.equal(instances[0].sources.length, 2);

    // Allowed again once cooldown elapses
    clock = 1089;
    assert.equal(playSfx('ui_click', { now }), true);
    assert.equal(instances[0].sources.length, 3);

    // Global density cap (5 plays per 300ms window) dampens rapid 3x bursts of distinct SFX
    clock = 2000;
    assert.equal(playSfx('ui_click', { now }), true);
    assert.equal(playSfx('policy_stamp', { now }), true);
    assert.equal(playSfx('tech_upgrade', { now }), true);
    assert.equal(playSfx('swiss_clink', { now }), true);
    assert.equal(playSfx('advisor_alert', { now }), true);
    // 6th distinct SFX within 300ms is capped unless forced
    assert.equal(playSfx('event_news', { now }), false);
    assert.equal(playSfx('event_news', { now, force: true }), true);

    // After 300ms window slides past, playback resumes cleanly
    clock = 2300;
    assert.equal(playSfx('era_bell', { now }), true);

    // Backwards wall-clock jump does not permanently lock out a preset
    clock = 100;
    assert.equal(playSfx('era_bell', { now }), true);

    // Zero volume scale returns false safely
    clock = 5000;
    assert.equal(playSfx('ending_chord', { now, volume: 0 }), false);

    // Custom reduced volume scales waveform down cleanly
    assert.equal(playSfx('ending_chord', { now, volume: 0.5 }), true);
    const scaledBuf = instances[0].buffers.at(-1)._channels[0];
    const scaledStats = measureSamples(scaledBuf);
    assert.ok(scaledStats.peak > 0 && scaledStats.peak < 0.15);

    // Web Audio error inside createBufferSource never throws
    resetAudioContext();
    const broken = createMockAudioContextClass({ throwOnSource: true });
    globalThis.AudioContext = broken.MockAudioContext;
    clock = 9000;
    assert.equal(playSfx('milestone_fanfare', { now }), false);

    // Independent of global unlock call throwing no error when resume throws synchronously
    resetAudioContext();
    const syncThrow = createMockAudioContextClass({
      initialState: 'suspended',
      throwOnResume: true,
    });
    globalThis.AudioContext = syncThrow.MockAudioContext;
    assert.equal(unlockSfx(), false);
  });

  it('routes sim-v3.9 card draft, wonder, coup, strike, and summit events onto the exact 10 presets', () => {
    const { SFX_V39_EVENT_MAP, playV39EventSfx } = sfxMod;
    assert.equal(Object.keys(SFX_PRESETS).length, 10);
    assert.ok(Object.isFrozen(SFX_V39_EVENT_MAP));
    for (const [evKey, presetName] of Object.entries(SFX_V39_EVENT_MAP)) {
      assert.ok(Object.hasOwn(SFX_PRESETS, presetName), `${evKey} must route to one of the 10 curated presets`);
    }

    const { MockAudioContext, instances } = createMockAudioContextClass({ initialState: 'running' });
    globalThis.AudioContext = MockAudioContext;
    resetAudioContext();
    resetSfxState();
    let clock = 1000;
    const now = () => clock;
    assert.equal(playV39EventSfx('card_draft', { now }), true);
    clock += 500;
    assert.equal(playV39EventSfx('wonder_built', { now }), true);
    clock += 500;
    assert.equal(playV39EventSfx('coup_win', { now }), true);
    clock += 500;
    assert.equal(playV39EventSfx('strike_fail', { now }), true);
    clock += 500;
    assert.equal(playV39EventSfx('summit', { now }), true);
    assert.equal(instances[0].sources.length, 5);
    assert.equal(playV39EventSfx('unknown_event_xyz', { now }), false);
  });
});
