import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { FACTION_IDS } from '../js/data/factions.js';
import { createCountryState } from '../js/engine/sim.js';
import { createWorldState } from '../js/engine/world_sim.js';
import {
  ALL_EVENTS,
  AUTHORED_EVENTS,
  EVENTS_BY_ID,
  EVENT_ILLUSTRATION_KEYS,
} from '../js/data/events/index.js';
import {
  CULTURE_IDS,
  RESOURCE_TAGS,
  ALL_SKELETONS,
  SKELETONS_BY_KEY,
  GENERATED_EVENTS,
} from '../js/data/events/cul_choice_engine.js';
import {
  getPoolIndex,
  pickYearlyEvents,
  resolveEventOption,
  computeEventWeight,
  isNuclearOrCollapseEvent,
  applyAmbientLog,
} from '../js/engine/event_runner.js';
import { validateOptionBalance } from '../scripts/validate_events.mjs';
import { initI18n, setLang, t, tEvent, biDiIsolate } from '../js/i18n/index.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VALID_ROLES = new Set(['finance', 'military', 'tech', 'diplomacy', 'interior', 'broker']);
const VALID_FACTIONS = new Set(FACTION_IDS);
const MACRO_KEYS = ['economy', 'happiness', 'liberty', 'stability', 'tech', 'military', 'prestige', 'ecology'];
const NO_ERA1_SUBTYPES = new Set([
  'weird_interstellar',
  'tech_terraform',
  'tech_nanotech',
  'tech_clone',
  'tech_bci',
  'tech_ocean_city',
  'war_spacewar',
  'weird_moon_land',
]);

describe('cul_choice_engine deterministic expansion (255 skeletons -> 4,970 generated / 5,476 total)', () => {
  it('exports exact frozen CULTURE_IDS (22), RESOURCE_TAGS (6), ALL_SKELETONS (255), and SKELETONS_BY_KEY', () => {
    const expectedCultures = [...new Set(COUNTRIES_193.map((c) => c.culture))].sort();
    assert.equal(CULTURE_IDS.length, 22);
    assert.deepEqual([...CULTURE_IDS].sort(), expectedCultures);
    assert.ok(Object.isFrozen(CULTURE_IDS));

    assert.deepEqual([...RESOURCE_TAGS], ['island', 'landlocked', 'microstate', 'minerals', 'oil', 'populous']);
    assert.ok(Object.isFrozen(RESOURCE_TAGS));

    assert.equal(ALL_SKELETONS.length, 255);
    assert.equal(Object.keys(SKELETONS_BY_KEY).length, 255);

    const cultureChoices = ALL_SKELETONS.filter((s) => s.packType === 'culture' && s.type === 'choice');
    const cultureLogs = ALL_SKELETONS.filter((s) => s.packType === 'culture' && s.type === 'log');
    const resourceChoices = ALL_SKELETONS.filter((s) => s.packType === 'resource' && s.type === 'choice');
    const resourceLogs = ALL_SKELETONS.filter((s) => s.packType === 'resource' && s.type === 'log');

    assert.equal(cultureChoices.length, 120);
    assert.equal(cultureLogs.length, 95);
    assert.equal(resourceChoices.length, 20);
    assert.equal(resourceLogs.length, 20);

    const seenKeys = new Set();
    for (const skel of ALL_SKELETONS) {
      assert.ok(typeof skel.templateKey === 'string' && /^[a-z0-9_]+$/.test(skel.templateKey), `Invalid templateKey: ${skel.templateKey}`);
      assert.equal(seenKeys.has(skel.templateKey), false, `Duplicate templateKey: ${skel.templateKey}`);
      seenKeys.add(skel.templateKey);
      assert.equal(SKELETONS_BY_KEY[skel.templateKey], skel);
      assert.ok(typeof skel.topic === 'string' && skel.topic.trim().length > 0, `Missing topic hint on ${skel.templateKey}`);
      assert.ok(/^[\x20-\x7E]+$/.test(skel.topic), `Non-ASCII topic hint on ${skel.templateKey}: ${skel.topic}`);
      assert.ok(VALID_ROLES.has(skel.speakerRole), `Invalid speakerRole on ${skel.templateKey}: ${skel.speakerRole}`);
      assert.ok(Array.isArray(skel.eras) && skel.eras.length >= 1, `Missing eras on ${skel.templateKey}`);
      assert.ok(skel.eras.includes(skel.era), `Primary era ${skel.era} not in eras for ${skel.templateKey}`);
    }
  });

  it('expands deterministically to 4,970 generated events and 5,476 total unique events with strict ID & field schemas', () => {
    assert.equal(AUTHORED_EVENTS.length, 506);
    assert.equal(GENERATED_EVENTS.length, 4970);
    assert.equal(ALL_EVENTS.length, 5476);
    assert.equal(Object.keys(EVENTS_BY_ID).length, 5476);

    const seenIds = new Set();
    for (const ev of ALL_EVENTS) {
      assert.equal(seenIds.has(ev.id), false, `Duplicate event id: ${ev.id}`);
      seenIds.add(ev.id);
    }

    const cultureSet = new Set(CULTURE_IDS);
    const resSet = new Set(RESOURCE_TAGS);

    for (const ev of GENERATED_EVENTS) {
      assert.ok(ev.templateKey && SKELETONS_BY_KEY[ev.templateKey], `Missing skeleton ref for ${ev.id}`);
      assert.equal(ev.once, true, `${ev.id} must have once: true`);
      assert.equal(ev.cooldown, 24, `${ev.id} must have cooldown: 24`);
      assert.equal(ev.kind, ev.templateKey, `${ev.id} kind must equal templateKey`);
      assert.ok(Array.isArray(ev.eras) && ev.eras.length >= 1, `${ev.id} must have eras array`);

      if (ev.packType === 'culture') {
        assert.ok(cultureSet.has(ev.packId), `${ev.id} invalid culture packId ${ev.packId}`);
        assert.equal(ev.cultureTag, ev.packId);
        const prefix = ev.type === 'choice' ? 'gen_c_' : 'gen_l_';
        assert.equal(ev.id, `${prefix}${ev.templateKey}__${ev.packId}`);
        assert.equal(ev.cond({ culture: ev.packId }), true);
        assert.equal(ev.cond({ culture: '__other__' }), false);
      } else if (ev.packType === 'resource') {
        assert.ok(resSet.has(ev.packId), `${ev.id} invalid resource packId ${ev.packId}`);
        assert.equal(ev.resourceReq, ev.packId);
        assert.equal(ev.id, `gen_r_${ev.templateKey}__${ev.packId}`);
        assert.equal(ev.cond({ resourceTag: [ev.packId] }), true);
        assert.equal(ev.cond({ resourceTag: ['__other__'] }), false);
        assert.equal(ev.cond({ resourceTag: null }), false);
      } else {
        assert.fail(`Unexpected packType on ${ev.id}: ${ev.packType}`);
      }

      if (ev.type === 'choice') {
        assert.equal(ev.presentation, 'newspaper');
        assert.equal(ev.options.length, 2);
        assert.deepEqual(ev.options.map((o) => o.key), ['opt_a', 'opt_b']);
        assert.ok(ev.weight >= 0.55 && ev.weight <= 0.85, `${ev.id} choice weight ${ev.weight} outside [0.55, 0.85]`);
      } else {
        assert.equal(ev.type, 'log');
        assert.equal(ev.presentation, 'ticker');
        assert.deepEqual(ev.options, []);
        assert.ok(ev.ambientEffects && typeof ev.ambientEffects === 'object', `${ev.id} missing ambientEffects`);
        for (const [k, v] of Object.entries(ev.ambientEffects)) {
          assert.ok(Number.isFinite(v), `${ev.id} non-finite ambientEffect ${k}=${v}`);
          if (MACRO_KEYS.includes(k)) {
            assert.ok(v >= -2 && v <= 2, `${ev.id} ambientEffects.${k}=${v} outside [-2, 2]`);
          } else if (k === 'treasury') {
            assert.ok(v >= -4 && v <= 4, `${ev.id} ambientEffects.treasury=${v} outside [-4, 4]`);
          } else if (k === 'le') {
            assert.ok(v >= -1 && v <= 1, `${ev.id} ambientEffects.le=${v} outside [-1, 1]`);
          } else {
            assert.fail(`${ev.id} unexpected ambientEffects key: ${k}`);
          }
        }
      }
    }

    // Smoke-check applyAmbientLog on a generated log event
    const sampleLog = GENERATED_EVENTS.find((e) => e.type === 'log');
    const st = createCountryState('BRA', makeRng(1));
    const { deltas } = applyAmbientLog(st, sampleLog);
    assert.ok(Object.keys(deltas).length >= 1);
  });

  it('covers all 140 EVENT_ILLUSTRATION_KEYS strictly 1-to-1 with choice skeletons and >= 25 total events per subtype', () => {
    assert.equal(EVENT_ILLUSTRATION_KEYS.length, 140);
    const choiceCounts = Object.fromEntries(EVENT_ILLUSTRATION_KEYS.map((k) => [k, 0]));
    for (const skel of ALL_SKELETONS) {
      const key = `${skel.category}_${skel.subtype}`;
      assert.ok(Object.hasOwn(choiceCounts, key), `Skeleton ${skel.templateKey} has unknown key ${key}`);
      if (skel.type === 'choice') {
        choiceCounts[key] += 1;
      }
    }
    for (const key of EVENT_ILLUSTRATION_KEYS) {
      assert.equal(choiceCounts[key], 1, `Subtype ${key} expected strictly 1 choice skeleton, got ${choiceCounts[key]}`);
    }

    const totalCounts = Object.fromEntries(EVENT_ILLUSTRATION_KEYS.map((k) => [k, 0]));
    for (const ev of ALL_EVENTS) {
      const key = `${ev.category}_${ev.subtype}`;
      totalCounts[key] = (totalCounts[key] || 0) + 1;
    }
    const under25 = Object.entries(totalCounts).filter(([, c]) => c < 25);
    assert.deepEqual(
      under25,
      [],
      `Subtypes below 25 total events: ${under25.map(([k, c]) => `${k}:${c}`).join(', ')}`,
    );
  });

  it('keeps late-era sci-fi subtypes out of Era 1 and enforces classroomMode damping on nuke/worldwar/collapse', () => {
    const eraBuckets = new Set();
    for (const skel of ALL_SKELETONS) {
      const key = `${skel.category}_${skel.subtype}`;
      eraBuckets.add(skel.eras.join(','));
      if (NO_ERA1_SUBTYPES.has(key)) {
        assert.equal(skel.eras.includes(1), false, `Late-era subtype ${key} (${skel.templateKey}) must not fire in Era 1`);
        assert.ok(skel.minYear >= 2026, `Late-era skeleton ${skel.templateKey} minYear=${skel.minYear} must be >= 2026`);
      }
    }
    for (const combo of ['1', '2', '3', '1,2', '2,3', '1,2,3']) {
      assert.ok(eraBuckets.has(combo), `Expected skeleton coverage for eras=[${combo}]`);
    }

    const stClass = createCountryState('USA', makeRng(5));
    stClass.classroomMode = true;
    const genExtreme = GENERATED_EVENTS.filter((e) => (
      e.subtype === 'nuke' || e.subtype === 'worldwar' || e.subtype === 'collapse'
    ));
    assert.ok(genExtreme.length >= 66, `Expected >= 66 generated extreme events, got ${genExtreme.length}`);
    for (const ev of genExtreme) {
      assert.equal(isNuclearOrCollapseEvent(ev), true, `${ev.id} should be classified as nuclear/collapse`);
      const w = computeEventWeight(ev, stClass, { year: ev.minYear, classroomMode: true });
      assert.ok(w <= 0.1, `${ev.id} classroomMode weight ${w} exceeds 0.1`);
    }
  });

  it('validates balance across all 3,210 interactive events with zero dual-treasury phantom debt and clean fallbacks', () => {
    const interactive = ALL_EVENTS.filter((ev) => ev.type !== 'log');
    assert.equal(interactive.length, 3210, `Expected 3,210 interactive events, got ${interactive.length}`);

    const balanceErrors = [];
    for (const ev of interactive) {
      validateOptionBalance(ev, balanceErrors);
    }
    assert.deepEqual(
      balanceErrors.slice(0, 20),
      [],
      `Found ${balanceErrors.length} balance error(s): ${balanceErrors.slice(0, 5).join(' | ')}`,
    );

    const choiceSkeletons = ALL_SKELETONS.filter((s) => s.type === 'choice');
    for (const skel of choiceSkeletons) {
      for (const opt of skel.options) {
        const hasTreasuryCost = Number(opt.cost?.treasury ?? 0) > 0;
        const hasTreasuryGain = Number(opt.effects?.treasury ?? 0) > 0;
        assert.equal(
          hasTreasuryCost && hasTreasuryGain,
          false,
          `${skel.templateKey}.${opt.key}: dual-treasury phantom debt (cost.treasury and effects.treasury both > 0)`,
        );
        if (opt.factions) {
          for (const fid of Object.keys(opt.factions)) {
            assert.ok(VALID_FACTIONS.has(fid), `${skel.templateKey}.${opt.key}: unknown faction "${fid}"`);
          }
        }
        const needsFb = typeof opt.cond === 'function'
          || Number(opt.cost?.pc ?? 0) > 0
          || Number(opt.cost?.swissFund ?? 0) > 0;
        if (needsFb) {
          const fb = opt.fallbackOption;
          assert.ok(fb && typeof fb === 'object', `${skel.templateKey}.${opt.key}: expected object fallbackOption`);
          assert.equal(fb.cond, undefined, `${skel.templateKey}.${opt.key}: fallbackOption must be unconditional`);
          assert.equal(Number(fb.cost?.pc ?? 0) > 0, false, `${skel.templateKey}.${opt.key}: fallbackOption cannot require cost.pc`);
          assert.equal(Number(fb.cost?.swissFund ?? 0) > 0, false, `${skel.templateKey}.${opt.key}: fallbackOption cannot require cost.swissFund`);
          const sampleEv = GENERATED_EVENTS.find((e) => e.templateKey === skel.templateKey);
          const stLow = createCountryState('BRA', makeRng(99));
          stLow.year = sampleEv.minYear;
          stLow.pc = 0;
          stLow.swissFund = 0;
          stLow.economy = 5;
          stLow.tech = 5;
          stLow.military = 5;
          stLow.stability = 5;
          stLow.secretLedger = [];
          const res = resolveEventOption(stLow, { year: sampleEv.minYear }, sampleEv, opt.key);
          assert.equal(res.usedFallback, true, `${skel.templateKey}.${opt.key}: expected fallback on shortfall`);
          assert.equal(stLow.secretLedger.length, 0, `${skel.templateKey}.${opt.key}: fallback leaked into secretLedger`);
        }
      }
    }
  });

  it('has zero hardcoded Chinese characters across all js/data/events/*.js modules', () => {
    const eventDir = path.join(ROOT_DIR, 'js', 'data', 'events');
    const files = fs.readdirSync(eventDir).filter((f) => f.endsWith('.js')).sort();
    for (const name of files) {
      const content = fs.readFileSync(path.join(eventDir, name), 'utf8');
      const m = content.match(/[\u4e00-\u9fff]/);
      assert.equal(m, null, `Hardcoded Chinese character "${m?.[0]}" found in js/data/events/${name}`);
    }
  });
});

describe('event_runner WeakMap pre-bucketed pool index', () => {
  it('isolates custom eventPool arrays, handles in-place length mutation, and preserves legacy global cultureTag eligibility', () => {
    const idxAll1 = getPoolIndex(ALL_EVENTS);
    const idxAll2 = getPoolIndex(ALL_EVENTS);
    assert.equal(idxAll1, idxAll2, 'Same pool reference should reuse cached WeakMap index');

    for (const era of [1, 2, 3]) {
      const b = idxAll1.eras[era];
      assert.ok(Array.isArray(b.majorGlobal));
      assert.ok(b.majorByCulture && typeof b.majorByCulture === 'object');
      assert.ok(b.majorByResource && typeof b.majorByResource === 'object');
      assert.ok(b.majorByCountry && typeof b.majorByCountry === 'object');
      assert.ok(Array.isArray(b.logGlobal));
      assert.ok(b.logByCulture && typeof b.logByCulture === 'object');
      assert.ok(b.logByResource && typeof b.logByResource === 'object');
      assert.ok(b.logByCountry && typeof b.logByCountry === 'object');
    }

    const customPoolA = [
      {
        id: 'custom_legacy_boost',
        era: 2,
        eras: [2],
        category: 'economy',
        subtype: 'boom',
        type: 'choice',
        presentation: 'newspaper',
        kind: 'custom_legacy',
        weight: 1,
        speakerRole: 'finance',
        cultureTag: 'sinic', // legacy boost-only without packType:'culture'
        options: [
          { key: 'opt_a', effects: { economy: 3, ecology: -1 } },
          { key: 'opt_b', effects: { ecology: 3, economy: -1 } },
        ],
      },
    ];
    const customPoolB = [];
    const idxA = getPoolIndex(customPoolA);
    const idxB = getPoolIndex(customPoolB);
    assert.notEqual(idxA, idxB);
    assert.notEqual(idxA, idxAll1);
    assert.equal(idxA.eras[2].majorGlobal.length, 1);

    // Non-sinic nation must still be able to draw legacy cultureTag boost event
    const bra = createCountryState('BRA', makeRng(7));
    bra.year = 2040;
    const res = pickYearlyEvents(bra, { year: 2040 }, makeRng(7), customPoolA, { forceMajor: true });
    assert.equal(res.majorEvent?.id, 'custom_legacy_boost');

    // In-place length mutation invalidates cached index
    customPoolA.push({
      id: 'custom_strict_sinic',
      era: 2,
      eras: [2],
      packType: 'culture',
      packId: 'sinic',
      cultureTag: 'sinic',
      category: 'economy',
      subtype: 'boom',
      type: 'log',
      presentation: 'ticker',
      kind: 'custom_sinic_log',
      weight: 1,
      speakerRole: 'finance',
      cond: (st) => st?.culture === 'sinic',
      ambientEffects: { economy: 1 },
      options: [],
    });
    const idxA2 = getPoolIndex(customPoolA);
    assert.notEqual(idxA2, idxA);
    assert.equal(idxA2.eras[2].logByCulture.sinic?.length, 1);
  });

  it('deduplicates multi-resourceTag candidates for island+microstate nations (ATG)', () => {
    const dualResLog = {
      id: 'custom_dual_res_log',
      era: 2,
      eras: [2],
      packType: 'resource',
      packId: 'island',
      resourceReq: ['island', 'microstate'],
      category: 'economy',
      subtype: 'tourism',
      type: 'log',
      presentation: 'ticker',
      kind: 'custom_dual_res_log',
      weight: 1,
      speakerRole: 'finance',
      once: false,
      cooldown: 0,
      ambientEffects: { happiness: 1 },
      options: [],
    };
    const pool = [dualResLog];
    const atg = createCountryState('ATG', makeRng(42));
    assert.ok(atg.resourceTag.includes('island') && atg.resourceTag.includes('microstate'));
    atg.year = 2040;
    atg.lastMajorEventYear = 2039; // quiet year (asks for 1-2 logs)

    // With only 1 event in pool (indexed in both island and microstate), logs must NEVER duplicate it
    for (let s = 1; s <= 40; s += 1) {
      const res = pickYearlyEvents(atg, { year: 2040 }, makeRng(s), pool);
      assert.equal(res.logs.length, 1, `Duplicate log drawn for multi-resource nation on seed=${s}`);
      assert.equal(res.logs[0].id, 'custom_dual_res_log');
    }

    // Also run full 100y against ALL_EVENTS for ATG confirming no duplicate fired once-events or same-year log duplicates
    const atgFull = createCountryState('ATG', makeRng(101));
    const world = createWorldState('ATG', makeRng(101));
    const rng = makeRng(102);
    const seenOnce = new Set();
    for (let y = 2001; y <= 2100; y += 1) {
      atgFull.year = y;
      world.year = y;
      const res = pickYearlyEvents(atgFull, world, rng, ALL_EVENTS);
      const yearLogIds = res.logs.map((l) => l.id);
      assert.equal(new Set(yearLogIds).size, yearLogIds.length, `Duplicate log ID in year ${y}`);
      if (res.majorEvent?.once) {
        assert.equal(seenOnce.has(res.majorEvent.id), false, `Repeated once majorEvent ${res.majorEvent.id}`);
        seenOnce.add(res.majorEvent.id);
      }
      for (const l of res.logs) {
        if (l.once) {
          assert.equal(seenOnce.has(l.id), false, `Repeated once log ${l.id}`);
          seenOnce.add(l.id);
        }
      }
    }
  });

  it('runs a full 100-year pickYearlyEvents loop across 5,476 events in < 15ms', () => {
    // Warm up index and JIT
    getPoolIndex(ALL_EVENTS);
    const warmSt = createCountryState('USA', makeRng(1));
    const warmW = createWorldState('USA', makeRng(1));
    const warmRng = makeRng(2);
    for (let y = 2001; y <= 2100; y += 1) {
      warmSt.year = y;
      warmW.year = y;
      pickYearlyEvents(warmSt, warmW, warmRng, ALL_EVENTS);
    }

    const runs = 5;
    const sampleIsos = ['USA', 'BRA', 'ATG', 'CHN', 'KEN'];
    let totalMs = 0;
    for (let i = 0; i < runs; i += 1) {
      const iso = sampleIsos[i];
      const st = createCountryState(iso, makeRng(500 + i));
      const world = createWorldState(iso, makeRng(600 + i));
      const rng = makeRng(700 + i);
      const t0 = performance.now();
      for (let y = 2001; y <= 2100; y += 1) {
        st.year = y;
        world.year = y;
        pickYearlyEvents(st, world, rng, ALL_EVENTS);
      }
      totalMs += performance.now() - t0;
    }
    const meanMs = totalMs / runs;
    assert.ok(meanMs < 15, `Expected 100-year pickYearlyEvents mean < 15ms, got ${meanMs.toFixed(2)}ms`);
  });
});

const REQUIRED_CULTURE_SLOTS = [
  'metroHub', 'civicLandmark', 'flagshipIndustry', 'exportGood', 'foodRitual',
  'festival', 'civicDrink', 'bureaucracyProp', 'mediaTrope', 'youthTrend',
  'infraBottleneck', 'energySource', 'climateStress', 'heritageGuild', 'marketHub',
  'transitMode', 'sportObsession', 'satireTitle', 'sciFiTwist', 'transitCorridor',
];

const REQUIRED_RESOURCE_SLOTS = [
  'geoFeature', 'asset', 'chokePoint', 'localLobby', 'exportPartner',
  'crisisTrigger', 'megaproject', 'folkSaying', 'globalNiche', 'era3Dream',
];

const BANNED_CITIES_EN = /\b(Paris|London|Tokyo|Beijing|Shanghai|Seoul|Moscow|New York|Washington|Delhi|Mumbai|Cairo|Riyadh|Nairobi|Lagos|Sydney|Melbourne|Rio|S[aã]o Paulo|Berlin|Munich|Rome|Milan|Madrid|Barcelona|Istanbul|Ankara|Tehran|Jakarta|Bangkok|Singapore|Manila|Warsaw|Prague|Vienna|Zurich|Geneva|Lisbon|Dublin|Athens|Belgrade|Zagreb|Sofia|Bucharest|Budapest|Kyiv|Kiev|Minsk|Stockholm|Oslo|Copenhagen|Helsinki|Amsterdam|Brussels|Ottawa|Toronto|Auckland|Buenos Aires|Lima|Bogot[aá]|Santiago|Mexico City|Havana|Caracas|Pretoria|Johannesburg|Cape Town|Addis Ababa|Algiers|Rabat|Casablanca|Tunis|Tripoli|Dhaka|Karachi|Islamabad|Kathmandu|Colombo|Hanoi|Saigon|Yangon|Phnom Penh|Vientiane|Kuala Lumpur|Doha|Dubai|Abu Dhabi|Baghdad|Damascus|Amman|Beirut|Muscat|Sanaa|Kabul|Baku|Tbilisi|Yerevan|Astana|Almaty|Tashkent|Accra|Dakar|Abidjan|Kinshasa|Luanda|Maputo|Harare|Lusaka|Kampala|Kigali|Dar es Salaam|Suva|Kingston|Nassau|Pyongyang|Ulaanbaatar|Hong Kong|Taipei|Shenzhen|Guangzhou|Osaka|Kyoto|Busan|Jerusalem|Tel Aviv|Los Angeles|Chicago|San Francisco|Silicon Valley|Hollywood|Wall Street|Broadway|Akihabara|Shibuya|Gangnam|Bollywood|Nollywood|Kremlin|Pentagon|Westminster|White House)\b/i;

const BANNED_CITIES_ZH = [
  '巴黎', '伦敦', '东京', '北京', '上海', '首尔', '莫斯科', '纽约', '华盛顿', '德里', '孟买',
  '开罗', '利雅得', '内罗毕', '拉各斯', '悉尼', '墨尔本', '里约', '圣保罗', '柏林', '慕尼黑',
  '罗马', '米兰', '马德里', '巴塞罗那', '伊斯坦布尔', '安卡拉', '德黑兰', '雅加达', '曼谷',
  '新加坡', '马尼拉', '华沙', '布拉格', '维也纳', '苏黎世', '日内瓦', '里斯本', '都柏林',
  '雅典', '贝尔格莱德', '萨格勒布', '索非亚', '布加勒斯特', '布达佩斯', '基辅', '明斯克',
  '斯德哥尔摩', '奥斯陆', '哥本哈根', '赫尔辛基', '阿姆斯特丹', '布鲁塞尔', '渥太华', '多伦多',
  '奥克兰', '布宜诺斯艾利斯', '利马', '波哥大', '圣地亚哥', '墨西哥城', '哈瓦那', '加拉加斯',
  '比勒陀利亚', '约翰内斯堡', '开普敦', '亚的斯亚贝巴', '阿尔及尔', '拉巴特', '卡萨布兰卡',
  '突尼斯市', '的黎波里', '达卡', '卡拉奇', '伊斯兰堡', '加德满都', '科伦坡', '河内', '西贡',
  '仰光', '金边', '万象', '吉隆坡', '多哈', '迪拜', '阿布扎比', '巴格达', '大马士革', '安曼',
  '贝鲁特', '马斯喀特', '萨那', '喀布尔', '巴库', '第比利斯', '埃里温', '阿斯塔纳', '阿拉木图',
  '塔什干', '阿克拉', '达喀尔', '阿比让', '金沙萨', '罗安达', '马普托', '哈拉雷', '卢萨卡',
  '坎帕拉', '基加利', '达累斯萨拉姆', '苏瓦', '金斯敦', '拿骚', '平壤', '乌兰巴托', '香港',
  '台北', '深圳', '广州', '大阪', '京都', '釜山', '耶路撒冷', '特拉维夫', '洛杉矶', '芝加哥',
  '旧金山', '硅谷', '好莱坞', '华尔街', '百老汇', '秋叶原', '涩谷', '宝莱坞', '诺莱坞',
  '克里姆林', '五角大楼', '威斯敏斯特', '白宫', '故宫',
];

function collectStrings(node, pathPrefix = '', out = []) {
  if (typeof node === 'string') {
    out.push([pathPrefix, node]);
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      collectStrings(v, pathPrefix ? `${pathPrefix}.${k}` : k, out);
    }
  }
  return out;
}

function normalizePrefix40(str) {
  return String(str || '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 40);
}

describe('tEvent lazy runtime interpolation, LRU-256 cache, and zh-CN/en expansion packs', () => {
  it('expands sample culture choice, log, resource, and fallback events cleanly in zh-CN and en', async () => {
    await initI18n('en');
    assert.equal(t('subtype.disaster_other'), 'Anomaly');

    for (const lang of ['zh-CN', 'en']) {
      await setLang(lang);
      const choiceCopy = tEvent('gen_c_dis_flood_levee__sinic', { country: lang === 'zh-CN' ? '日本' : 'Japan', year: 2032 });
      assert.equal(choiceCopy.id, 'gen_c_dis_flood_levee__sinic');
      assert.ok(choiceCopy.title.trim().length > 0, `${lang} choice missing title`);
      assert.ok(choiceCopy.text.trim().length > 0, `${lang} choice missing text`);
      assert.ok(choiceCopy.media?.state?.trim().length > 0, `${lang} choice missing media.state`);
      assert.ok(choiceCopy.media?.market?.trim().length > 0, `${lang} choice missing media.market`);
      assert.ok(choiceCopy.media?.tabloid?.trim().length > 0, `${lang} choice missing media.tabloid`);
      assert.ok(choiceCopy.options?.opt_a?.label?.trim().length > 0, `${lang} opt_a.label missing`);
      assert.ok(choiceCopy.options?.opt_a?.outcome?.trim().length > 0, `${lang} opt_a.outcome missing`);
      assert.ok(choiceCopy.options?.opt_b?.label?.trim().length > 0, `${lang} opt_b.label missing`);
      assert.ok(choiceCopy.options?.opt_b?.outcome?.trim().length > 0, `${lang} opt_b.outcome missing`);
      for (const [field, val] of collectStrings(choiceCopy)) {
        assert.equal(/\{[^}]+\}/.test(val), false, `${lang} choice leftover token in ${field}: ${val}`);
      }

      const sampleLog = GENERATED_EVENTS.find((e) => e.packType === 'culture' && e.type === 'log' && e.packId === 'sinic');
      const logCopy = tEvent(sampleLog.id, { country: 'Testland', year: 2038 });
      assert.ok(logCopy.title.trim().length > 0 && logCopy.text.trim().length > 0);
      assert.ok(logCopy.media?.state && logCopy.media?.market && logCopy.media?.tabloid);
      for (const [field, val] of collectStrings(logCopy)) {
        assert.equal(/\{[^}]+\}/.test(val), false, `${lang} log leftover token in ${field}: ${val}`);
      }

      const sampleRes = GENERATED_EVENTS.find((e) => e.packType === 'resource' && e.type === 'choice' && e.packId === 'landlocked');
      const resCopy = tEvent(sampleRes.id, { country: 'Testland', year: 2045 });
      assert.ok(resCopy.title.trim().length > 0 && resCopy.text.trim().length > 0);
      assert.ok(resCopy.options?.opt_a?.label && resCopy.options?.opt_b?.outcome);

      // All 6 fallbackOption skeletons must carry non-empty fallbackOutcome
      const fbPairs = [
        ['pol_parliament_filibuster', 'opt_a'],
        ['pol_scandal_invoice', 'opt_b'],
        ['pol_coup_rumor', 'opt_a'],
        ['war_spy_cipher', 'opt_a'],
        ['dip_spy_swap_bridge', 'opt_a'],
        ['tech_bci_license', 'opt_b'],
      ];
      for (const [key, optKey] of fbPairs) {
        const copy = tEvent(`gen_c_${key}__anglo`, { country: 'Testland', year: 2040 });
        const fbOut = copy.options?.[optKey]?.fallbackOutcome || '';
        assert.ok(fbOut.trim().length > 0, `${lang} missing fallbackOutcome on ${key}.${optKey}`);
        assert.equal(/\{[^}]+\}/.test(fbOut), false, `${lang} leftover token in fallbackOutcome ${key}.${optKey}: ${fbOut}`);
      }

      // Boomerang originTitle lookup through t() resolves generated inertia options cleanly
      const originKey = 'gen_c_dis_flood_levee__sinic.options.opt_a.originTitle';
      const resolvedOrigin = t(originKey);
      assert.notEqual(resolvedOrigin, originKey, `${lang} t() failed to resolve generated originTitle`);
      assert.equal(/\{[^}]+\}/.test(resolvedOrigin), false, `${lang} leftover token in originTitle: ${resolvedOrigin}`);

      // biDiIsolate compatibility inside interpolated vars
      const isolatedYear = biDiIsolate(2042);
      const isoCopy = tEvent('gen_c_dis_flood_levee__sinic', { country: 'Testland', year: isolatedYear });
      assert.ok(isoCopy.text.length > 0);
      assert.equal(/\{[^}]+\}/.test(isoCopy.text), false);
    }
  });

  it('expands localized generated events in fr with zero leftover placeholders after M3 translation', async () => {
    await initI18n('en');
    const enChoice = tEvent('gen_c_dis_flood_levee__sinic', { country: 'France', year: 2035 });
    const enRes = tEvent('gen_r_res_econ_mining_royalty__oil', { country: 'France', year: 2041 });
    assert.ok(enChoice.text.length > 0);
    assert.ok(enRes.text.length > 0);

    await setLang('fr');
    const frChoice = tEvent('gen_c_dis_flood_levee__sinic', { country: 'France', year: 2035 });
    const frRes = tEvent('gen_r_res_econ_mining_royalty__oil', { country: 'France', year: 2041 });
    assert.ok(frChoice.text.length > 0 && frChoice.text !== enChoice.text);
    assert.ok(frRes.text.length > 0 && frRes.text !== enRes.text);
    for (const [, val] of [...collectStrings(frChoice), ...collectStrings(frRes)]) {
      assert.equal(/\{[^}]+\}/.test(val), false, `fr expanded leftover token: ${val}`);
    }
  });

  it('maintains bounded LRU-256 cache hits, eviction ordering, and extra-var isolation', async () => {
    await setLang('en');
    const vars = { country: 'Testland', year: 2040 };
    const e0 = GENERATED_EVENTS[0].id;
    const e1 = GENERATED_EVENTS[1].id;

    const ref0 = tEvent(e0, vars);
    assert.equal(tEvent(e0, vars), ref0, 'Repeated call should hit LRU cache');
    assert.ok(Object.isFrozen(ref0), 'Cached tEvent object should be frozen against mutation');

    const ref1 = tEvent(e1, vars);
    // Fill 254 more entries (total 256: e0, e1, 2..255)
    for (let i = 2; i < 256; i += 1) {
      tEvent(GENERATED_EVENTS[i].id, vars);
    }
    // Touch e0 to promote it as most-recently-used; e1 is now least-recently-used
    assert.equal(tEvent(e0, vars), ref0, 'e0 should still be in LRU-256');
    // Insert 1 more event -> must evict e1, NOT e0
    tEvent(GENERATED_EVENTS[256].id, vars);
    assert.equal(tEvent(e0, vars), ref0, 'Promoted e0 must survive eviction');
    const ref1After = tEvent(e1, vars);
    assert.notEqual(ref1After, ref1, 'Evicted e1 should be recomputed');
    assert.deepEqual(ref1After, ref1, 'Recomputed e1 must match original output');

    // Different year / country / extra vars must never collide with cached entry
    const diffCountry = tEvent(e0, { country: 'Otherland', year: 2040 });
    assert.notEqual(diffCountry, ref0);
    const extraVars = tEvent(e0, { country: 'Testland', year: 2040, customTag: 'extra' });
    assert.notEqual(extraVars, ref0);
    assert.equal(tEvent(e0, vars), ref0);
  });

  it('validates pack schemas and bans single-country city names in zh-CN & en packs', async () => {
    for (const lang of ['zh-CN', 'en']) {
      const [{ CULTURE_PACKS }, { RESOURCE_PACKS }, { EVENT_SKELETONS }] = await Promise.all([
        import(`../js/i18n/locales/${lang}/culture_packs.js`),
        import(`../js/i18n/locales/${lang}/resource_packs.js`),
        import(`../js/i18n/locales/${lang}/event_skeletons.js`),
      ]);
      assert.deepEqual(Object.keys(CULTURE_PACKS).sort(), [...CULTURE_IDS].sort(), `${lang} CULTURE_PACKS key mismatch`);
      assert.deepEqual(Object.keys(RESOURCE_PACKS).sort(), [...RESOURCE_TAGS].sort(), `${lang} RESOURCE_PACKS key mismatch`);
      assert.equal(Object.keys(EVENT_SKELETONS).length, 255, `${lang} EVENT_SKELETONS count must be 255`);

      for (const cid of CULTURE_IDS) {
        const pack = CULTURE_PACKS[cid];
        assert.deepEqual(Object.keys(pack).sort(), [...REQUIRED_CULTURE_SLOTS].sort(), `${lang} ${cid} slot mismatch`);
        for (const [slot, val] of Object.entries(pack)) {
          assert.ok(typeof val === 'string' && val.trim().length > 0, `${lang} ${cid}.${slot} empty`);
          assert.equal(/\{[^}]+\}/.test(val), false, `${lang} ${cid}.${slot} must not contain placeholders`);
          if (lang === 'en') {
            const m = val.match(BANNED_CITIES_EN);
            assert.equal(m, null, `en CULTURE_PACKS.${cid}.${slot} contains banned city "${m?.[0]}": ${val}`);
          } else {
            for (const city of BANNED_CITIES_ZH) {
              assert.equal(val.includes(city), false, `zh-CN CULTURE_PACKS.${cid}.${slot} contains banned city "${city}": ${val}`);
            }
          }
        }
      }

      for (const rid of RESOURCE_TAGS) {
        const pack = RESOURCE_PACKS[rid];
        assert.deepEqual(Object.keys(pack).sort(), [...REQUIRED_RESOURCE_SLOTS].sort(), `${lang} ${rid} slot mismatch`);
        for (const [slot, val] of Object.entries(pack)) {
          assert.ok(typeof val === 'string' && val.trim().length > 0, `${lang} ${rid}.${slot} empty`);
          assert.equal(/\{[^}]+\}/.test(val), false, `${lang} ${rid}.${slot} must not contain placeholders`);
          if (lang === 'en') {
            const m = val.match(BANNED_CITIES_EN);
            assert.equal(m, null, `en RESOURCE_PACKS.${rid}.${slot} contains banned city "${m?.[0]}": ${val}`);
          } else {
            for (const city of BANNED_CITIES_ZH) {
              assert.equal(val.includes(city), false, `zh-CN RESOURCE_PACKS.${rid}.${slot} contains banned city "${city}": ${val}`);
            }
          }
        }
      }

      if (lang === 'en') {
        for (const [skelKey, skelCopy] of Object.entries(EVENT_SKELETONS)) {
          for (const [field, val] of collectStrings(skelCopy)) {
            const m = val.match(/\b(a|an)\s+\{(?!country\}|year\})([a-zA-Z0-9_]+)\}/i);
            assert.equal(m, null, `en EVENT_SKELETONS.${skelKey}.${field} has indefinite article before pack slot "${m?.[0]}": ${val}`);
          }
        }
      }
    }
  });

  it('has 0 leftover placeholders and 100% unique 40-char text prefixes across all 5,476 events in zh-CN & en', async () => {
    for (const lang of ['zh-CN', 'en']) {
      await setLang(lang);
      const renderedPrefixes = new Map();
      const rawPrefixes = new Map();
      const dupsRendered = [];
      const dupsRaw = [];
      const tokenErrors = [];

      for (const ev of ALL_EVENTS) {
        const copy = tEvent(ev.id, { country: 'Testland', year: 2040 });
        assert.ok(copy.title && copy.title.trim().length > 0, `${lang} empty title: ${ev.id}`);
        assert.ok(copy.text && copy.text.trim().length > 0, `${lang} empty text: ${ev.id}`);
        assert.ok(copy.media?.state && copy.media?.market && copy.media?.tabloid, `${lang} incomplete media: ${ev.id}`);

        if (ev.type === 'choice' && ev.templateKey) {
          for (const optKey of ['opt_a', 'opt_b']) {
            assert.ok(copy.options?.[optKey]?.label?.trim().length > 0, `${lang} missing ${optKey}.label on ${ev.id}`);
            assert.ok(copy.options?.[optKey]?.outcome?.trim().length > 0, `${lang} missing ${optKey}.outcome on ${ev.id}`);
          }
        }

        for (const [field, val] of collectStrings(copy)) {
          if (/\{[^}]+\}/.test(val)) {
            tokenErrors.push(`${ev.id}.${field}: ${val}`);
          }
        }

        const pRen = normalizePrefix40(copy.text);
        if (renderedPrefixes.has(pRen)) {
          dupsRendered.push(`${ev.id} == ${renderedPrefixes.get(pRen)} ("${pRen}")`);
        } else {
          renderedPrefixes.set(pRen, ev.id);
        }

        const rawCopy = tEvent(ev.id);
        const pRaw = normalizePrefix40(rawCopy.text);
        if (rawPrefixes.has(pRaw)) {
          dupsRaw.push(`${ev.id} == ${rawPrefixes.get(pRaw)} ("${pRaw}")`);
        } else {
          rawPrefixes.set(pRaw, ev.id);
        }
      }

      assert.deepEqual(tokenErrors.slice(0, 10), [], `${lang} leftover tokens (${tokenErrors.length}): ${tokenErrors.slice(0, 5).join(' | ')}`);
      assert.equal(renderedPrefixes.size, 5476, `${lang} rendered 40-char collisions (${dupsRendered.length}): ${dupsRendered.slice(0, 8).join(' | ')}`);
      assert.equal(rawPrefixes.size, 5476, `${lang} raw 40-char collisions (${dupsRaw.length}): ${dupsRaw.slice(0, 8).join(' | ')}`);
    }
  });
});
