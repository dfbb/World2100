import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { ENDINGS } from '../js/data/endings.js';
import { ALL_EVENTS, EVENT_ILLUSTRATION_KEYS, HISTORY_EVENTS, LEGACY_EVENT_ILLUSTRATION_KEYS } from '../js/data/events/index.js';
import { MOOD_KEYS } from '../js/engine/mood.js';
import { ATLAS_KEY_SETS, OFFICIAL_ROLES, OFFICIAL_VARIANTS, UI_SLICE_KEYS } from '../scripts/pack_atlas.mjs';
import { UI_COPY as UI_ZH } from '../js/i18n/locales/zh-CN/ui.js';
import { UI_COPY as UI_EN } from '../js/i18n/locales/en/ui.js';
import { EVENT_COPY as EVENTS_ZH } from '../js/i18n/locales/zh-CN/events.js';
import { EVENT_COPY as EVENTS_EN } from '../js/i18n/locales/en/events.js';
import { ENDING_COPY as ENDINGS_ZH } from '../js/i18n/locales/zh-CN/endings.js';
import { ENDING_COPY as ENDINGS_EN } from '../js/i18n/locales/en/endings.js';

import {
  validateEvents,
  computeOptionVector,
  validateOptionBalance,
} from '../scripts/validate_events.mjs';
import { validateI18n, validateIndexHtmlParity } from '../scripts/validate_i18n.mjs';

function makeLocalesClone() {
  return {
    'zh-CN': {
      ui: structuredClone(UI_ZH),
      events: structuredClone(EVENTS_ZH),
      endings: structuredClone(ENDINGS_ZH),
    },
    en: {
      ui: structuredClone(UI_EN),
      events: structuredClone(EVENTS_EN),
      endings: structuredClone(ENDINGS_EN),
    },
  };
}

describe('validate_events.mjs', () => {
  it('passes cleanly on the repository M1 baseline', () => {
    const res = validateEvents({ stage: 'm1' });
    assert.equal(res.ok, true, `Expected M1 validateEvents pass, got errors: ${res.errors.join('; ')}`);
    assert.equal(res.errors.length, 0);
    assert.equal(res.stats.countryCount, 193);
    assert.equal(res.stats.flagCount, 193);
    assert.ok(res.stats.eventCount >= 5060);
    assert.equal(res.stats.illustrationKeyCount, 140);
  });

  it('passes cleanly on the full repository v6 asset baseline (24 officials + 140 events + map + atlases)', () => {
    const res = validateEvents({ stage: 'v6' });
    assert.equal(res.ok, true, `Expected repo v6 validateEvents pass, got errors: ${res.errors.join('; ')}`);
    assert.equal(res.errors.length, 0);
    assert.equal(res.stats.countryCount, 193);
    assert.equal(res.stats.flagCount, 193);
    assert.equal(res.stats.eventCount, 5476);
    assert.equal(res.stats.illustrationKeyCount, 140);
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'assets/events/manifest.json'), 'utf8'));
    assert.equal(manifest.available.length, 140);
  });

  it('exports 140 frozen EVENT_ILLUSTRATION_KEYS (7x20) preserving all 28 legacy keys and zh-CN/en subtype UI labels', () => {
    assert.equal(Object.isFrozen(EVENT_ILLUSTRATION_KEYS), true);
    assert.equal(EVENT_ILLUSTRATION_KEYS.length, 140);
    assert.equal(new Set(EVENT_ILLUSTRATION_KEYS).size, 140);
    assert.equal(LEGACY_EVENT_ILLUSTRATION_KEYS.length, 28);

    const categories = ['disaster', 'economy', 'politics', 'war', 'diplomacy', 'tech', 'weird'];
    for (const cat of categories) {
      const catKeys = EVENT_ILLUSTRATION_KEYS.filter((k) => k.startsWith(`${cat}_`));
      assert.equal(catKeys.length, 20, `Expected 20 subtypes for ${cat}, got ${catKeys.length}`);
      const legacyCatKeys = LEGACY_EVENT_ILLUSTRATION_KEYS.filter((k) => k.startsWith(`${cat}_`));
      assert.equal(legacyCatKeys.length, 4);
      assert.deepEqual(catKeys.slice(0, 4), legacyCatKeys, `${cat} must keep legacy 4 keys first`);
    }

    for (const key of EVENT_ILLUSTRATION_KEYS) {
      assert.equal(typeof UI_ZH[`subtype.${key}`], 'string', `Missing zh-CN subtype.${key}`);
      assert.ok(UI_ZH[`subtype.${key}`].trim().length > 0, `Empty zh-CN subtype.${key}`);
      assert.equal(typeof UI_EN[`subtype.${key}`], 'string', `Missing en subtype.${key}`);
      assert.ok(UI_EN[`subtype.${key}`].trim().length > 0, `Empty en subtype.${key}`);
    }
  });

  it('validates --stage p2 manifest contract and rejects missing, invalid, duplicate, incomplete, or dangling entries', async () => {
    const repoP2 = validateEvents({ stage: 'p2' });
    assert.equal(repoP2.ok, true, `Expected P2 validateEvents pass, got: ${repoP2.errors.join('; ')}`);
    assert.equal(repoP2.stats.illustrationKeyCount, 140);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'world2100-p2-manifest-'));
    try {
      const evDir = path.join(tmpDir, 'events');
      fs.mkdirSync(evDir, { recursive: true });
      const evBuf = await sharp({
        create: { width: 1024, height: 640, channels: 3, background: { r: 210, g: 190, b: 145 } },
      }).png().toBuffer();
      for (const key of LEGACY_EVENT_ILLUSTRATION_KEYS) {
        fs.writeFileSync(path.join(evDir, `${key}.png`), evBuf);
      }

      // Missing manifest.json
      const noManifest = validateEvents({ stage: 'p2', assetsDir: tmpDir });
      assert.equal(noManifest.ok, false);
      assert.ok(noManifest.errors.some((e) => e.includes('manifest.json')));

      // Unknown key in manifest
      const manifestPath = path.join(evDir, 'manifest.json');
      fs.writeFileSync(manifestPath, JSON.stringify({ version: 6, available: [...LEGACY_EVENT_ILLUSTRATION_KEYS, 'economy_bogus'] }));
      const badKey = validateEvents({ stage: 'p2', assetsDir: tmpDir });
      assert.equal(badKey.ok, false);
      assert.ok(badKey.errors.some((e) => e.includes('economy_bogus')));

      // Duplicate key in manifest
      fs.writeFileSync(manifestPath, JSON.stringify({ version: 6, available: [...LEGACY_EVENT_ILLUSTRATION_KEYS, 'economy_boom'] }));
      const dupKey = validateEvents({ stage: 'p2', assetsDir: tmpDir });
      assert.equal(dupKey.ok, false);
      assert.ok(dupKey.errors.some((e) => /duplicate/i.test(e) && e.includes('economy_boom')));

      // Missing legacy key in manifest
      fs.writeFileSync(manifestPath, JSON.stringify({ version: 6, available: LEGACY_EVENT_ILLUSTRATION_KEYS.slice(1) }));
      const missingLegacy = validateEvents({ stage: 'p2', assetsDir: tmpDir });
      assert.equal(missingLegacy.ok, false);
      assert.ok(missingLegacy.errors.some((e) => e.includes(LEGACY_EVENT_ILLUSTRATION_KEYS[0])));

      // Valid new key listed but PNG missing on disk
      fs.writeFileSync(manifestPath, JSON.stringify({ version: 6, available: [...LEGACY_EVENT_ILLUSTRATION_KEYS, 'economy_chips'] }));
      const dangling = validateEvents({ stage: 'p2', assetsDir: tmpDir });
      assert.equal(dangling.ok, false);
      assert.ok(dangling.errors.some((e) => e.includes('economy_chips.png')));

      // Adding the PNG makes it pass
      fs.writeFileSync(path.join(evDir, 'economy_chips.png'), evBuf);
      const okExtra = validateEvents({ stage: 'p2', assetsDir: tmpDir });
      assert.equal(okExtra.ok, true, `Expected pass with economy_chips.png present, got: ${okExtra.errors.join('; ')}`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('detects duplicate event IDs', () => {
    const dupEvents = [...ALL_EVENTS, { ...ALL_EVENTS[0] }];
    const res = validateEvents({ stage: 'm1', events: dupEvents });
    assert.equal(res.ok, false);
    assert.ok(
      res.errors.some((e) => e.includes(ALL_EVENTS[0].id) && /duplicate/i.test(e)),
      `Expected duplicate id error, got: ${res.errors.join('; ')}`,
    );
  });

  it('detects forbidden non-UN country codes and country count deviations', () => {
    const badCountries = [
      ...COUNTRIES_193.slice(0, 192),
      { ...COUNTRIES_193[192], iso3: 'PSE', iso2: 'PS' },
    ];
    const res = validateEvents({ stage: 'm1', countries: badCountries });
    assert.equal(res.ok, false);
    assert.ok(
      res.errors.some((e) => e.includes('PSE')),
      `Expected PSE rejection, got: ${res.errors.join('; ')}`,
    );
  });

  it('detects invalid category_subtype illustration keys', () => {
    const badEvent = {
      ...ALL_EVENTS.find((e) => e.era === 2),
      id: 'bad_illust_event_test',
      category: 'tech',
      subtype: 'nonexistent_art_key',
    };
    const res = validateEvents({ stage: 'm1', events: [...ALL_EVENTS, badEvent] });
    assert.equal(res.ok, false);
    assert.ok(
      res.errors.some((e) => e.includes('bad_illust_event_test')),
      `Expected invalid illustration key error, got: ${res.errors.join('; ')}`,
    );
  });

  it('detects missing seaLevelRisk 2035/2050/2062 warnings or survival options (3-year union + 2-opt split)', () => {
    const without2050 = ALL_EVENTS.filter((e) => e.id !== 'sea_level_warning_2050');
    const res1 = validateEvents({ stage: 'm1', events: without2050 });
    assert.equal(res1.ok, false);
    assert.ok(res1.errors.some((e) => e.includes('sea_level_warning_2050')));

    const makeSplitWarn = (year, key, costTreasury, waitEffects) => ({
      id: `sea_level_warning_${year}`,
      era: year < 2060 ? 2 : 3,
      category: 'disaster',
      subtype: 'flood',
      type: 'choice',
      presentation: 'newspaper',
      forceOnYear: year,
      kind: `sea_level_warning_${year}`,
      weight: 10,
      speakerRole: 'interior',
      cond: (st) => Boolean(st?.seaLevelRisk),
      options: [
        {
          key,
          cost: { treasury: costTreasury },
          effects: { stability: 1, ecology: -2 },
          setFlags: key === 'cloud_nation' ? ['cloud_nation', 'digital_ark'] : [key],
        },
        {
          key: 'wait_and_see',
          effects: waitEffects,
        },
      ],
    });

    const splitValid = [
      makeSplitWarn(2035, 'super_seawall', 20, { stability: -2, happiness: 2 }),
      makeSplitWarn(2050, 'cloud_nation', 20, { stability: -2, happiness: 2 }),
      makeSplitWarn(2062, 'floating_city', 20, { stability: -2, happiness: 2 }),
    ];
    const passRes = validateEvents({ stage: 'm1', events: splitValid });
    assert.equal(passRes.ok, true, `Expected 2-opt union split to pass, got: ${passRes.errors.join('; ')}`);

    const missingFloating = [
      splitValid[0],
      splitValid[1],
      makeSplitWarn(2062, 'coastal_trust', 20, { stability: -2, happiness: 2 }),
    ];
    const res2 = validateEvents({ stage: 'm1', events: missingFloating });
    assert.equal(res2.ok, false);
    assert.ok(
      res2.errors.some((e) => e.includes('floating_city')),
      `Expected missing floating_city union error, got: ${res2.errors.join('; ')}`,
    );

    const threeOpt2035 = [
      {
        ...splitValid[0],
        options: [
          ...splitValid[0].options,
          { key: 'extra_plan', effects: { prestige: 2, treasury: -8 } },
        ],
      },
      splitValid[1],
      splitValid[2],
    ];
    const res3 = validateEvents({ stage: 'm1', events: threeOpt2035 });
    assert.equal(res3.ok, false);
    assert.ok(res3.errors.some((e) => e.includes('sea_level_warning_2035')));
  });

  it('validates 11-dim strict 2-option balance rules via validateOptionBalance', () => {
    const baseEv = {
      id: 'synth_balance_ev',
      era: 2,
      category: 'economy',
      subtype: 'boom',
      type: 'choice',
      presentation: 'newspaper',
      kind: 'synth',
      weight: 1,
      speakerRole: 'finance',
    };

    // 1. Single-option interactive event fails
    const singleErrs = [];
    validateOptionBalance(
      { ...baseEv, options: [{ key: 'only_one', effects: { economy: 2 } }] },
      singleErrs,
    );
    assert.ok(singleErrs.length > 0, 'Expected single-option interactive event to fail');

    // 2. Pure disaster loss pair passes strict relative trade-off + |dS| <= 6
    const disasterErrs = [];
    validateOptionBalance(
      {
        ...baseEv,
        options: [
          { key: 'rescue', effects: { stability: -1, treasury: -20 } },
          { key: 'austerity', effects: { stability: -6, treasury: 0 } },
        ],
      },
      disasterErrs,
    );
    assert.deepEqual(disasterErrs, []);

    // 3. Pareto-dominated pair fails
    const domErrs = [];
    validateOptionBalance(
      {
        ...baseEv,
        options: [
          { key: 'better', effects: { economy: 5, stability: 3 } },
          { key: 'worse', effects: { economy: 2, stability: 1 } },
        ],
      },
      domErrs,
    );
    assert.ok(domErrs.length > 0, 'Expected Pareto-dominated pair to fail');

    // 4. |dS| = 9.5 fails even with valid relative trade-off
    const gapErrs = [];
    validateOptionBalance(
      {
        ...baseEv,
        options: [
          { key: 'high', effects: { economy: 8, tech: 4, ecology: -2 } },
          { key: 'low', effects: { economy: 0, tech: 0, ecology: 0.5 } },
        ],
      },
      gapErrs,
    );
    assert.ok(gapErrs.some((e) => e.includes('9.50') || e.includes('6.0')), `Got: ${gapErrs.join('; ')}`);

    // 5. cost.swissFund without fallbackOption fails; with fallbackOption passes (exempt from Pareto parity)
    const noFbErrs = [];
    validateOptionBalance(
      {
        ...baseEv,
        options: [
          { key: 'bribe', cost: { swissFund: 10 }, effects: { stability: 5, prestige: -2 } },
          { key: 'reform', effects: { stability: -2, prestige: 4 } },
        ],
      },
      noFbErrs,
    );
    assert.ok(noFbErrs.some((e) => /fallbackOption/i.test(e)), `Got: ${noFbErrs.join('; ')}`);

    const withFbErrs = [];
    validateOptionBalance(
      {
        ...baseEv,
        options: [
          {
            key: 'bribe',
            cost: { swissFund: 10 },
            effects: { stability: 5, prestige: -2 },
            fallbackOption: { key: 'bribe', effects: { stability: -12, prestige: -12 } },
          },
          { key: 'reform', effects: { stability: -2, prestige: 4 } },
        ],
      },
      withFbErrs,
    );
    assert.deepEqual(withFbErrs, []);

    // 6. computeOptionVector returns all 11 canonical keys
    const v = computeOptionVector({ key: 'probe', effects: { economy: 3, treasury: 8 } });
    assert.equal(v.economy, 3);
    assert.equal(v.fiscal, 2);
    assert.equal(Object.keys(v).length, 11);
  });

  it('detects Era 1 historical events missing actors/targets or fallbackOption', () => {
    const targetHistId = HISTORY_EVENTS[0].id;
    const brokenEvents = ALL_EVENTS.map((e) => {
      if (e.id !== targetHistId) return e;
      return {
        ...e,
        options: e.options.map((o, idx) => (idx === 0 ? { ...o, fallbackOption: undefined } : o)),
      };
    });
    const res = validateEvents({ stage: 'm1', events: brokenEvents });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes(targetHistId) && /fallbackOption/i.test(e)));
  });

  it('detects hardcoded Chinese in logic module sources', () => {
    const res = validateEvents({
      stage: 'm1',
      logicSourceOverrides: { 'js/engine/sim.js': 'const label = "测试中文";' },
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('sim.js') && /Chinese/i.test(e)));
  });

  it('rejects missing M2 art assets in --stage m2 and unknown stage flags', () => {
    const emptyTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'world2100-m2-empty-'));
    try {
      const m2Res = validateEvents({ stage: 'm2', assetsDir: emptyTmpDir });
      assert.equal(m2Res.ok, false);
      assert.ok(m2Res.errors.some((e) => e.includes('assets/')));
    } finally {
      fs.rmSync(emptyTmpDir, { recursive: true, force: true });
    }

    const badStage = validateEvents({ stage: 'invalid_stage' });
    assert.equal(badStage.ok, false);

    const badOnly = validateEvents({ stage: 'm2', only: 'unknown_bucket' });
    assert.equal(badOnly.ok, false);
    assert.ok(badOnly.errors.some((e) => e.includes('unknown_bucket')));
  });

  it('enforces M2 --only scoping, dimensions, transparent portrait corners, file size caps, and strict atlas keys', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'world2100-m2-val-'));
    try {
      for (const sub of ['events', 'map', 'officials', 'atlases']) {
        fs.mkdirSync(path.join(tmpDir, sub), { recursive: true });
      }

      const evBuf = await sharp({
        create: { width: 1024, height: 640, channels: 3, background: { r: 210, g: 190, b: 145 } },
      }).png().toBuffer();
      for (const key of EVENT_ILLUSTRATION_KEYS) {
        fs.writeFileSync(path.join(tmpDir, 'events', `${key}.png`), evBuf);
      }
      await sharp({
        create: { width: 1600, height: 900, channels: 3, background: { r: 205, g: 220, b: 200 } },
      }).png().toFile(path.join(tmpDir, 'map', 'world_blur_dq.png'));

      const offBuf = await sharp({
        create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
      }).png().toBuffer();
      for (const role of OFFICIAL_ROLES) {
        for (const variant of OFFICIAL_VARIANTS) {
          fs.writeFileSync(path.join(tmpDir, 'officials', `${role}_${variant}.png`), offBuf);
        }
      }

      const gridRaw = Buffer.alloc(1024 * 1024 * 4, 0);
      for (let i = 0; i < 16; i += 1) {
        const cx = (i % 4) * 256 + 128;
        const cy = Math.floor(i / 4) * 256 + 128;
        for (let dy = -20; dy <= 20; dy += 1) {
          for (let dx = -20; dx <= 20; dx += 1) {
            const o = ((cy + dy) * 1024 + (cx + dx)) * 4;
            gridRaw[o] = 50;
            gridRaw[o + 1] = 130;
            gridRaw[o + 2] = 220;
            gridRaw[o + 3] = 255;
          }
        }
      }
      const gridPng = await sharp(gridRaw, { raw: { width: 1024, height: 1024, channels: 4 } }).png().toBuffer();
      for (const [atlasName, keys] of Object.entries(ATLAS_KEY_SETS)) {
        fs.writeFileSync(path.join(tmpDir, 'atlases', `${atlasName}.png`), gridPng);
        const frames = Object.fromEntries(
          keys.map((k, idx) => [k, { x: (idx % 4) * 256, y: Math.floor(idx / 4) * 256, w: 256, h: 256 }]),
        );
        fs.writeFileSync(
          path.join(tmpDir, 'atlases', `${atlasName}.json`),
          JSON.stringify({ image: `assets/atlases/${atlasName}.png`, width: 1024, height: 1024, frames }),
        );
      }

      const uiRaw = Buffer.alloc(2048 * 1024 * 4, 0);
      const uiFrames = Object.fromEntries(
        UI_SLICE_KEYS.map((k, idx) => {
          const rx = (idx % 5) * 400 + 16;
          const ry = Math.floor(idx / 5) * 500 + 16;
          for (let dy = 20; dy < 400; dy += 1) {
            for (let dx = 20; dx < 320; dx += 1) {
              const o = ((ry + dy) * 2048 + (rx + dx)) * 4;
              uiRaw[o] = 24;
              uiRaw[o + 1] = 64;
              uiRaw[o + 2] = 148;
              uiRaw[o + 3] = 255;
            }
          }
          return [k, { x: rx, y: ry, w: 360, h: 440 }];
        }),
      );
      await sharp(uiRaw, { raw: { width: 2048, height: 1024, channels: 4 } })
        .png()
        .toFile(path.join(tmpDir, 'atlases', 'ui_dq_atlas.png'));
      const uiJsonPath = path.join(tmpDir, 'atlases', 'ui_dq_atlas.json');
      fs.writeFileSync(
        uiJsonPath,
        JSON.stringify({
          image: 'assets/atlases/ui_dq_atlas.png',
          width: 2048,
          height: 1024,
          frames: uiFrames,
          nineSlice: {
            panel_blue_9slice: { top: 40, right: 40, bottom: 40, left: 40 },
            scroll_parchment_9slice: { top: 40, right: 40, bottom: 40, left: 40 },
          },
        }),
      );

      assert.equal(validateEvents({ stage: 'm2', assetsDir: tmpDir }).ok, true);
      assert.equal(validateEvents({ stage: 'm2', only: 'events,map', assetsDir: tmpDir }).ok, true);
      assert.equal(validateEvents({ stage: 'm2', only: 'officials', assetsDir: tmpDir }).ok, true);
      assert.equal(validateEvents({ stage: 'm2', only: 'atlases', assetsDir: tmpDir }).ok, true);

      // Reject NaN/string nineSlice inset values
      const badNsJson = JSON.parse(fs.readFileSync(uiJsonPath, 'utf8'));
      badNsJson.nineSlice.panel_blue_9slice.top = 'not-a-number';
      fs.writeFileSync(uiJsonPath, JSON.stringify(badNsJson));
      const badNsRes = validateEvents({ stage: 'm2', only: 'atlases', assetsDir: tmpDir });
      assert.equal(badNsRes.ok, false);
      assert.ok(badNsRes.errors.some((e) => e.includes('Invalid nineSlice insets')));

      // Restore valid ui_dq_atlas.json, then make frame (0,0) in icons_metrics.png completely transparent -> reject empty frame
      badNsJson.nineSlice.panel_blue_9slice.top = 40;
      fs.writeFileSync(uiJsonPath, JSON.stringify(badNsJson));
      const emptyCellRaw = Buffer.from(gridRaw);
      for (let y = 0; y < 256; y += 1) {
        for (let x = 0; x < 256; x += 1) {
          const o = (y * 1024 + x) * 4;
          emptyCellRaw[o] = 0;
          emptyCellRaw[o + 1] = 0;
          emptyCellRaw[o + 2] = 0;
          emptyCellRaw[o + 3] = 0;
        }
      }
      await sharp(emptyCellRaw, { raw: { width: 1024, height: 1024, channels: 4 } })
        .png()
        .toFile(path.join(tmpDir, 'atlases', 'icons_metrics.png'));
      const emptyFrameRes = validateEvents({ stage: 'm2', only: 'atlases', assetsDir: tmpDir });
      assert.equal(emptyFrameRes.ok, false);
      assert.ok(emptyFrameRes.errors.some((e) => e.includes('Empty transparent frame') && e.includes('treasury')));

      // Break one event dimension -> fails events check, but --only officials still passes
      await sharp({
        create: { width: 1024, height: 600, channels: 3, background: { r: 0, g: 0, b: 0 } },
      }).png().toFile(path.join(tmpDir, 'events', `${EVENT_ILLUSTRATION_KEYS[0]}.png`));
      const badEv = validateEvents({ stage: 'm2', only: 'events,map', assetsDir: tmpDir });
      assert.equal(badEv.ok, false);
      assert.ok(badEv.errors.some((e) => e.includes('1024x640')));
      assert.equal(validateEvents({ stage: 'm2', only: 'officials', assetsDir: tmpDir }).ok, true);

      // Break one official opaque corner -> fails officials check
      await sharp({
        create: { width: 512, height: 512, channels: 4, background: { r: 255, g: 0, b: 255, alpha: 1 } },
      }).png().toFile(path.join(tmpDir, 'officials', 'finance_east_asia.png'));
      const badOff = validateEvents({ stage: 'm2', only: 'officials', assetsDir: tmpDir });
      assert.equal(badOff.ok, false);
      assert.ok(badOff.errors.some((e) => e.includes('alpha=0')));

      // Remove a mood key from icons_moods.json -> fails atlases check
      const moodsJsonPath = path.join(tmpDir, 'atlases', 'icons_moods.json');
      const moodsJson = JSON.parse(fs.readFileSync(moodsJsonPath, 'utf8'));
      delete moodsJson.frames[MOOD_KEYS[MOOD_KEYS.length - 1]];
      fs.writeFileSync(moodsJsonPath, JSON.stringify(moodsJson));
      const badAtlas = validateEvents({ stage: 'm2', only: 'atlases', assetsDir: tmpDir });
      assert.equal(badAtlas.ok, false);
      assert.ok(badAtlas.errors.some((e) => e.includes(MOOD_KEYS[MOOD_KEYS.length - 1])));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('enforces >=5060 total events, >=25 events per subtype, >=1 choice skeleton per subtype, and scans expansion logic files', async () => {
    const targetKey = 'economy_crash';
    const prunedSubtype = ALL_EVENTS.filter((e) => `${e.category}_${e.subtype}` !== targetKey);
    const keep10 = ALL_EVENTS.filter((e) => `${e.category}_${e.subtype}` === targetKey).slice(0, 10);
    const resLowSubtype = validateEvents({
      stage: 'p2',
      events: [...prunedSubtype, ...keep10],
      checkExpansionCoverage: true,
    });
    assert.equal(resLowSubtype.ok, false);
    assert.ok(
      resLowSubtype.errors.some((e) => e.includes(targetKey) && e.includes('25')),
      `Expected <25 subtype error for ${targetKey}, got: ${resLowSubtype.errors.join('; ')}`,
    );

    const resLowTotal = validateEvents({
      stage: 'm1',
      events: ALL_EVENTS.slice(0, 600),
      checkExpansionCoverage: true,
    });
    assert.equal(resLowTotal.ok, false);
    assert.ok(
      resLowTotal.errors.some((e) => e.includes('5060')),
      `Expected >=5060 total events error, got: ${resLowTotal.errors.slice(0, 5).join('; ')}`,
    );

    const resNoChoiceSkel = validateEvents({
      stage: 'p2',
      skeletons: [],
      checkExpansionCoverage: true,
    });
    assert.equal(resNoChoiceSkel.ok, false);
    assert.ok(
      resNoChoiceSkel.errors.some((e) => /choice skeleton/i.test(e)),
      `Expected missing choice skeleton error, got: ${resNoChoiceSkel.errors.slice(0, 5).join('; ')}`,
    );

    const mod = await import('../scripts/validate_events.mjs');
    assert.equal(typeof mod.getDefaultLogicFiles, 'function');
    const scanned = mod.getDefaultLogicFiles().map((p) => path.basename(p));
    for (const requiredFile of [
      'cul_choice_engine.js',
      'skeleton_defs_a.js',
      'skeleton_defs_b.js',
      'skeleton_defs_logs.js',
      'skeleton_defs_res.js',
    ]) {
      assert.ok(scanned.includes(requiredFile), `Expected getDefaultLogicFiles to include ${requiredFile}`);
    }
  });

  it('enforces --stage v6 dimensions, charcoal portrait corners, palette PNG decoding, manifest 140/140, variance, SHA-256, and 8x8 aHash uniqueness', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'world2100-v6-val-'));
    try {
      for (const sub of ['events', 'map', 'officials', 'atlases']) {
        fs.mkdirSync(path.join(tmpDir, sub), { recursive: true });
      }

      // Generate 140 distinct 1024x576 event PNGs (first 2 palette-indexed colorType=3 to verify PLTE decode!)
      const masks = [];
      let st = 0x517cc1b727220a95n;
      const popcnt = (v) => {
        let c = 0;
        for (let x = v; x > 0n; x &= x - 1n) c += 1;
        return c;
      };
      while (masks.length < EVENT_ILLUSTRATION_KEYS.length) {
        st = (st * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n);
        if (popcnt(st) >= 22 && popcnt(st) <= 42 && masks.every((m) => popcnt(m ^ st) >= 12)) {
          masks.push(st);
        }
      }
      const makePatternPng = async (mask, { palette = false, width = 1024, height = 576 } = {}) => {
        const tiny = Buffer.alloc(8 * 8 * 3);
        for (let b = 0; b < 64; b += 1) {
          const hi = ((mask >> BigInt(b)) & 1n) === 1n;
          tiny[b * 3] = hi ? 212 : 44;
          tiny[b * 3 + 1] = hi ? 172 : 62;
          tiny[b * 3 + 2] = hi ? 96 : 114;
        }
        const pipe = sharp(tiny, { raw: { width: 8, height: 8, channels: 3 } })
          .resize(width, height, { fit: 'fill', kernel: 'nearest' });
        return palette
          ? pipe.png({ palette: true, colours: 16, dither: 0, compressionLevel: 1 }).toBuffer()
          : pipe.png({ compressionLevel: 1 }).toBuffer();
      };

      await Promise.all(EVENT_ILLUSTRATION_KEYS.map(async (key, idx) => {
        const buf = await makePatternPng(masks[idx], { palette: idx < 2 });
        fs.writeFileSync(path.join(tmpDir, 'events', `${key}.png`), buf);
      }));
      const manifestPath = path.join(tmpDir, 'events', 'manifest.json');
      fs.writeFileSync(
        manifestPath,
        JSON.stringify({ version: 6, available: [...EVENT_ILLUSTRATION_KEYS] }, null, 2),
      );

      // 24 valid 480x640 charcoal portraits (first one palette-indexed colorType=3)
      const offRaw = Buffer.alloc(480 * 640 * 3);
      for (let y = 0; y < 640; y += 1) {
        for (let x = 0; x < 480; x += 1) {
          const o = (y * 480 + x) * 3;
          const body = x >= 120 && x < 360 && y >= 130 && y < 580;
          offRaw[o] = body ? 215 : 38;
          offRaw[o + 1] = body ? 168 : 40;
          offRaw[o + 2] = body ? 120 : 46;
        }
      }
      const offRgbBuf = await sharp(offRaw, { raw: { width: 480, height: 640, channels: 3 } })
        .png({ compressionLevel: 1 })
        .toBuffer();
      const offPalBuf = await sharp(offRaw, { raw: { width: 480, height: 640, channels: 3 } })
        .png({ palette: true, colours: 16, dither: 0, compressionLevel: 1 })
        .toBuffer();
      let offCount = 0;
      for (const role of OFFICIAL_ROLES) {
        for (const variant of OFFICIAL_VARIANTS) {
          fs.writeFileSync(
            path.join(tmpDir, 'officials', `${role}_${variant}.png`),
            offCount === 0 ? offPalBuf : offRgbBuf,
          );
          offCount += 1;
        }
      }

      // World map + 5 atlases
      await sharp({
        create: { width: 1600, height: 900, channels: 3, background: { r: 205, g: 220, b: 200 } },
      }).png({ compressionLevel: 1 }).toFile(path.join(tmpDir, 'map', 'world_blur_dq.png'));

      const gridRaw = Buffer.alloc(1024 * 1024 * 4, 0);
      for (let i = 0; i < 16; i += 1) {
        const cx = (i % 4) * 256 + 128;
        const cy = Math.floor(i / 4) * 256 + 128;
        for (let dy = -16; dy <= 16; dy += 1) {
          for (let dx = -16; dx <= 16; dx += 1) {
            const o = ((cy + dy) * 1024 + (cx + dx)) * 4;
            gridRaw[o] = 60;
            gridRaw[o + 1] = 140;
            gridRaw[o + 2] = 220;
            gridRaw[o + 3] = 255;
          }
        }
      }
      const gridPng = await sharp(gridRaw, { raw: { width: 1024, height: 1024, channels: 4 } })
        .png({ compressionLevel: 1 })
        .toBuffer();
      for (const [atlasName, keys] of Object.entries(ATLAS_KEY_SETS)) {
        fs.writeFileSync(path.join(tmpDir, 'atlases', `${atlasName}.png`), gridPng);
        const frames = Object.fromEntries(
          keys.map((k, idx) => [k, { x: (idx % 4) * 256, y: Math.floor(idx / 4) * 256, w: 256, h: 256 }]),
        );
        fs.writeFileSync(
          path.join(tmpDir, 'atlases', `${atlasName}.json`),
          JSON.stringify({ image: `assets/atlases/${atlasName}.png`, width: 1024, height: 1024, frames }),
        );
      }
      const uiRaw = Buffer.alloc(2048 * 1024 * 4, 0);
      const uiFrames = Object.fromEntries(
        UI_SLICE_KEYS.map((k, idx) => {
          const rx = (idx % 5) * 400 + 16;
          const ry = Math.floor(idx / 5) * 500 + 16;
          for (let dy = 20; dy < 120; dy += 1) {
            for (let dx = 20; dx < 120; dx += 1) {
              const o = ((ry + dy) * 2048 + (rx + dx)) * 4;
              uiRaw[o] = 24;
              uiRaw[o + 1] = 64;
              uiRaw[o + 2] = 148;
              uiRaw[o + 3] = 255;
            }
          }
          return [k, { x: rx, y: ry, w: 360, h: 440 }];
        }),
      );
      await sharp(uiRaw, { raw: { width: 2048, height: 1024, channels: 4 } })
        .png({ compressionLevel: 1 })
        .toFile(path.join(tmpDir, 'atlases', 'ui_dq_atlas.png'));
      fs.writeFileSync(
        path.join(tmpDir, 'atlases', 'ui_dq_atlas.json'),
        JSON.stringify({
          image: 'assets/atlases/ui_dq_atlas.png',
          width: 2048,
          height: 1024,
          frames: uiFrames,
          nineSlice: {
            panel_blue_9slice: { top: 40, right: 40, bottom: 40, left: 40 },
            scroll_parchment_9slice: { top: 40, right: 40, bottom: 40, left: 40 },
          },
        }),
      );

      const passAll = validateEvents({ stage: 'v6', assetsDir: tmpDir });
      assert.equal(passAll.ok, true, `Expected v6 full pass, got: ${passAll.errors.join('; ')}`);
      assert.equal(validateEvents({ stage: 'v6', only: 'officials', assetsDir: tmpDir }).ok, true);
      assert.equal(validateEvents({ stage: 'v6', only: 'events', assetsDir: tmpDir }).ok, true);

      // 1. Wrong official dimension (512x512)
      const offTarget = path.join(tmpDir, 'officials', 'finance_east_asia.png');
      await sharp({ create: { width: 512, height: 512, channels: 3, background: { r: 38, g: 40, b: 46 } } })
        .png({ compressionLevel: 1 })
        .toFile(offTarget);
      const badOffSize = validateEvents({ stage: 'v6', only: 'officials', assetsDir: tmpDir });
      assert.equal(badOffSize.ok, false);
      assert.ok(badOffSize.errors.some((e) => e.includes('480x640')));

      // 2. Bright non-charcoal portrait corner (#ffffff)
      const whiteCornerRaw = Buffer.from(offRaw);
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const o = (y * 480 + x) * 3;
          whiteCornerRaw[o] = 255;
          whiteCornerRaw[o + 1] = 255;
          whiteCornerRaw[o + 2] = 255;
        }
      }
      await sharp(whiteCornerRaw, { raw: { width: 480, height: 640, channels: 3 } })
        .png({ compressionLevel: 1 })
        .toFile(offTarget);
      const badCorner = validateEvents({ stage: 'v6', only: 'officials', assetsDir: tmpDir });
      assert.equal(badCorner.ok, false);
      assert.ok(badCorner.errors.some((e) => /charcoal|corner/i.test(e)));

      // 3. Saturated dark corner (spread > 28)
      const satCornerRaw = Buffer.from(offRaw);
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const o = (y * 480 + x) * 3;
          satCornerRaw[o] = 75;
          satCornerRaw[o + 1] = 20;
          satCornerRaw[o + 2] = 20;
        }
      }
      await sharp(satCornerRaw, { raw: { width: 480, height: 640, channels: 3 } })
        .png({ compressionLevel: 1 })
        .toFile(offTarget);
      const badSat = validateEvents({ stage: 'v6', only: 'officials', assetsDir: tmpDir });
      assert.equal(badSat.ok, false);
      assert.ok(badSat.errors.some((e) => /charcoal|corner/i.test(e)));

      // 4. Blank solid charcoal portrait
      await sharp({ create: { width: 480, height: 640, channels: 3, background: { r: 38, g: 40, b: 46 } } })
        .png({ compressionLevel: 1 })
        .toFile(offTarget);
      const blankOff = validateEvents({ stage: 'v6', only: 'officials', assetsDir: tmpDir });
      assert.equal(blankOff.ok, false);
      assert.ok(blankOff.errors.some((e) => /blank|stddev|variance/i.test(e)));

      // 4b. Transparent RGBA corners (0,0,0,0) and (255,0,255,0) and tRNS palette transparency must fail
      const transpRgba = Buffer.alloc(480 * 640 * 4);
      for (let i = 0; i < 480 * 640; i += 1) {
        transpRgba[i * 4] = offRaw[i * 3];
        transpRgba[i * 4 + 1] = offRaw[i * 3 + 1];
        transpRgba[i * 4 + 2] = offRaw[i * 3 + 2];
        transpRgba[i * 4 + 3] = 255;
      }
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const o = (y * 480 + x) * 4;
          transpRgba[o] = 0;
          transpRgba[o + 1] = 0;
          transpRgba[o + 2] = 0;
          transpRgba[o + 3] = 0;
        }
      }
      await sharp(transpRgba, { raw: { width: 480, height: 640, channels: 4 } })
        .png({ compressionLevel: 1 })
        .toFile(offTarget);
      const transpZeroRes = validateEvents({ stage: 'v6', only: 'officials', assetsDir: tmpDir });
      assert.equal(transpZeroRes.ok, false, 'Expected rgba(0,0,0,0) portrait corner to fail v6 validation');
      assert.ok(transpZeroRes.errors.some((e) => /opaque|alpha|transparen/i.test(e)));

      // Indexed colorType=3 with tRNS alpha=0 corner
      await sharp(transpRgba, { raw: { width: 480, height: 640, channels: 4 } })
        .png({ palette: true, dither: 0, compressionLevel: 1 })
        .toFile(offTarget);
      const transpTrnsRes = validateEvents({ stage: 'v6', only: 'officials', assetsDir: tmpDir });
      assert.equal(transpTrnsRes.ok, false, 'Expected tRNS-indexed transparent portrait corner to fail v6 validation');
      assert.ok(transpTrnsRes.errors.some((e) => /opaque|alpha|transparen/i.test(e)));

      // Semi-transparent gray+alpha (colorType=4) corner
      const transpGa = Buffer.alloc(480 * 640 * 2);
      for (let i = 0; i < 480 * 640; i += 1) {
        transpGa[i * 2] = offRaw[i * 3];
        transpGa[i * 2 + 1] = 255;
      }
      transpGa[1] = 0;
      await sharp(transpGa, { raw: { width: 480, height: 640, channels: 2 } })
        .toColorspace('b-w')
        .png({ compressionLevel: 1 })
        .toFile(offTarget);
      const transpGaRes = validateEvents({ stage: 'v6', only: 'officials', assetsDir: tmpDir });
      assert.equal(transpGaRes.ok, false, 'Expected GA transparent portrait corner to fail v6 validation');
      assert.ok(transpGaRes.errors.some((e) => /opaque|alpha|transparen/i.test(e)));
      fs.writeFileSync(offTarget, offPalBuf);

      // 5. Wrong event dimension (1024x640)
      const ev0 = path.join(tmpDir, 'events', `${EVENT_ILLUSTRATION_KEYS[0]}.png`);
      const ev0Orig = fs.readFileSync(ev0);
      fs.writeFileSync(ev0, await makePatternPng(masks[0], { width: 1024, height: 640 }));
      const badEvSize = validateEvents({ stage: 'v6', only: 'events', assetsDir: tmpDir });
      assert.equal(badEvSize.ok, false);
      assert.ok(badEvSize.errors.some((e) => e.includes('1024x576')));
      fs.writeFileSync(ev0, ev0Orig);

      // 6. Exact duplicate event PNG (SHA-256)
      const ev1 = path.join(tmpDir, 'events', `${EVENT_ILLUSTRATION_KEYS[1]}.png`);
      const ev1Orig = fs.readFileSync(ev1);
      fs.writeFileSync(ev1, ev0Orig);
      const dupEv = validateEvents({ stage: 'v6', only: 'events', assetsDir: tmpDir });
      assert.equal(dupEv.ok, false);
      assert.ok(dupEv.errors.some((e) => /duplicate|sha-256/i.test(e)));

      // 7. Near-duplicate event PNG (different SHA-256, exact aHash Hamming = 1 <= 2)
      fs.writeFileSync(ev1, await makePatternPng(masks[0] ^ (1n << 27n), { palette: true }));
      const nearEv = validateEvents({ stage: 'v6', only: 'events', assetsDir: tmpDir });
      assert.equal(nearEv.ok, false);
      assert.ok(nearEv.errors.some((e) => /hamming=1/i.test(e)));
      fs.writeFileSync(ev1, ev1Orig);

      // 8. Incomplete manifest (< 140 keys)
      fs.writeFileSync(
        manifestPath,
        JSON.stringify({ version: 6, available: EVENT_ILLUSTRATION_KEYS.slice(0, 28) }),
      );
      const shortManifest = validateEvents({ stage: 'v6', only: 'events', assetsDir: tmpDir });
      assert.equal(shortManifest.ok, false);
      assert.ok(shortManifest.errors.some((e) => /manifest/i.test(e)));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('validate_i18n.mjs', () => {
  it('passes cleanly on the repository M1 baseline', async () => {
    const res = await validateI18n({ stage: 'm1' });
    assert.equal(res.ok, true, `Expected M1 validateI18n pass, got errors: ${res.errors.join('; ')}`);
    assert.equal(res.errors.length, 0);
    assert.equal(res.stats.countryCount, 193);
    assert.equal(res.stats.endingCount, ENDINGS.length);
  });

  it('detects missing en translation key across ui, events, and endings', async () => {
    const localesUi = makeLocalesClone();
    delete localesUi.en.ui['ui.year_label'];
    const resUi = await validateI18n({ stage: 'm1', locales: localesUi });
    assert.equal(resUi.ok, false);
    assert.ok(resUi.errors.some((e) => e.includes('ui.year_label')));

    const localesEv = makeLocalesClone();
    const firstEvId = ALL_EVENTS[0].id;
    delete localesEv.en.events[firstEvId];
    const resEv = await validateI18n({ stage: 'm1', locales: localesEv });
    assert.equal(resEv.ok, false);
    assert.ok(resEv.errors.some((e) => e.includes(firstEvId)));

    const localesEnd = makeLocalesClone();
    delete localesEnd.en.endings[ENDINGS[0].id];
    const resEnd = await validateI18n({ stage: 'm1', locales: localesEnd });
    assert.equal(resEnd.ok, false);
    assert.ok(resEnd.errors.some((e) => e.includes(ENDINGS[0].id)));
  });

  it('detects mismatched {year} placeholders between zh-CN and en', async () => {
    const localesUi = makeLocalesClone();
    localesUi.en.ui['ui.year_label'] = 'Year {yr}';
    const resUi = await validateI18n({ stage: 'm1', locales: localesUi });
    assert.equal(resUi.ok, false);
    assert.ok(
      resUi.errors.some((e) => e.includes('ui.year_label') && e.includes('{year}')),
      `Expected {year} placeholder mismatch error, got: ${resUi.errors.join('; ')}`,
    );

    const localesEv = makeLocalesClone();
    const targetEv = ALL_EVENTS[0];
    localesEv['zh-CN'].events[targetEv.id].text += ' ({year})';
    const resEv = await validateI18n({ stage: 'm1', locales: localesEv });
    assert.equal(resEv.ok, false);
    assert.ok(resEv.errors.some((e) => e.includes(targetEv.id) && e.includes('{year}')));
  });

  it('detects empty strings and missing mood keys', async () => {
    const locales = makeLocalesClone();
    locales.en.ui['ui.year_label'] = '   ';
    const resEmpty = await validateI18n({ stage: 'm1', locales });
    assert.equal(resEmpty.ok, false);
    assert.ok(resEmpty.errors.some((e) => e.includes('ui.year_label') && /empty/i.test(e)));

    const localesMood = makeLocalesClone();
    delete localesMood['zh-CN'].ui['mood.public.happy'];
    delete localesMood.en.ui['mood.public.happy'];
    const resMood = await validateI18n({ stage: 'm1', locales: localesMood });
    assert.equal(resMood.ok, false);
    assert.ok(resMood.errors.some((e) => e.includes('mood.public.happy')));

    const localesSubtype = makeLocalesClone();
    delete localesSubtype['zh-CN'].ui['subtype.economy_chips'];
    delete localesSubtype.en.ui['subtype.economy_chips'];
    const resSubtype = await validateI18n({ stage: 'm1', locales: localesSubtype });
    assert.equal(resSubtype.ok, false);
    assert.ok(resSubtype.errors.some((e) => e.includes('subtype.economy_chips')));
  });

  it('passes --stage m3 on 13/13 repo locales and reports missing M3 bundles in isolated temp dir', async () => {
    const resM3 = await validateI18n({ stage: 'm3' });
    assert.equal(resM3.ok, true, `Expected 13/13 validateI18n pass, got: ${resM3.errors.join('; ')}`);
    assert.equal(resM3.stats.langsChecked.length, 13);

    const tmpLocales = fs.mkdtempSync(path.join(os.tmpdir(), 'w2100-val-m3-'));
    try {
      for (const base of ['zh-CN', 'en']) {
        fs.cpSync(path.join(ROOT_DIR, 'js/i18n/locales', base), path.join(tmpLocales, base), { recursive: true });
      }
      const missingM3 = await validateI18n({ stage: 'm3', localesDir: tmpLocales });
      assert.equal(missingM3.ok, false);
      assert.ok(missingM3.errors.some((e) => e.includes('ar')));
      assert.ok(missingM3.errors.some((e) => e.includes('zh-TW')));
    } finally {
      fs.rmSync(tmpLocales, { recursive: true, force: true });
    }
  });

  it('validates index.html parity for bundle version, supported langs, and RTL set', () => {
    const repoHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    assert.deepEqual(validateIndexHtmlParity(repoHtml), []);

    const badVersion = repoHtml.replace('?v=20261206d', '?v=x');
    const verErrors = validateIndexHtmlParity(badVersion);
    assert.ok(verErrors.length > 0 && verErrors.some((e) => e.includes('?v=x')));

    const missingOneVersion = repoHtml.replace('?v=20261206d', '');
    const missingVerErrors = validateIndexHtmlParity(missingOneVersion);
    assert.ok(missingVerErrors.some((e) => e.includes('expected 4') && e.includes('3')));

    const missingKo = repoHtml.replace(", 'ko'", '');
    const langErrors = validateIndexHtmlParity(missingKo);
    assert.ok(langErrors.length > 0 && langErrors.some((e) => e.includes('ko')));

    const badRtl = repoHtml.replace("resolved === 'ar'", "resolved === 'he'");
    const rtlErrors = validateIndexHtmlParity(badRtl);
    assert.ok(rtlErrors.length > 0 && rtlErrors.some((e) => /rtl/i.test(e)));
  });
});
