import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { POLICY_SLOTS } from '../js/data/factions.js';
import { TECH_TRACK_IDS } from '../js/data/techs.js';
import { createCountryState, stepCountryYear } from '../js/engine/sim.js';
import { createWorldState, stepWorldYear } from '../js/engine/world_sim.js';
import {
  ALL_EVENTS,
  AUTHORED_EVENTS,
  GENERATED_EVENTS,
  EVENTS_BY_ID,
  EVENT_ILLUSTRATION_KEYS,
  HISTORY_EVENTS,
  COMMON_EVENTS,
  CHOICE_EVENTS,
  FUTURE_TECH_EVENTS,
  CULTURE_SMALL_EVENTS,
  NATIONS_TOP20_EVENTS,
  CHAIN_EVENTS,
} from '../js/data/events/index.js';
import {
  pickYearlyEvents,
  resolveEventOption,
  getAvailableOptions,
  pickMediaKeys,
  computeEventWeight,
  isNuclearOrCollapseEvent,
} from '../js/engine/event_runner.js';
import {
  chooseAutoOption,
  autoDraftCard,
  autoStrategicAction,
  autoMaintainPolicies,
} from '../js/engine/auto_agent.js';
import { AGENT_PROFILES, CORE_BUILD_IDS } from '../js/data/agent_profiles.js';
import { EVENT_COPY as EVENT_COPY_ZH } from '../js/i18n/locales/zh-CN/events.js';
import { EVENT_COPY as EVENT_COPY_EN } from '../js/i18n/locales/en/events.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const BLACKLIST_PATTERNS = [
  /\b(?:George\s+(?:W\.?\s+)?)?Bush\b/i,
  /\b(?:Barack\s+)?Obama\b/i,
  /\b(?:Donald\s+)?Trump\b/i,
  /\b(?:Joe\s+)?Biden\b/i,
  /\b(?:Bill|Hillary)\s+Clinton\b/i,
  /\b(?:Vladimir\s+)?Putin\b/i,
  /\bXi\s+Jinping\b/i,
  /\bHu\s+Jintao\b/i,
  /\bJiang\s+Zemin\b/i,
  /\b(?:Tony\s+)?Blair\b/i,
  /\bBoris\s+Johnson\b/i,
  /\b(?:Angela\s+)?Merkel\b/i,
  /\b(?:Emmanuel\s+)?Macron\b/i,
  /\b(?:Shinzo\s+)?Abe\b/i,
  /\bKim\s+(?:Jong-il|Jong-un|Dae-jung)\b/i,
  /\b(?:Narendra\s+)?Modi\b/i,
  /\b(?:Jair\s+)?Bolsonaro\b/i,
  /\b(?:Recep\s+Tayyip\s+)?Erdo(?:ğ|g)an\b/i,
  /\b(?:Benjamin\s+)?Netanyahu\b/i,
  /\b(?:Saddam\s+Hussein|Muammar\s+(?:Gaddafi|Qaddafi)|Bashar\s+al-Assad|Osama\s+bin\s+Laden)\b/i,
  /\b(?:Volodymyr\s+)?Zelenskyy?\b/i,
  /\b(?:Javier\s+)?Milei\b/i,
  /小?布什|奥巴马|特朗普|川普|拜登|克林顿|普京|习近平|胡锦涛|江泽民|布莱尔|鲍里斯·?约翰逊|默克尔|马克龙|安倍晋三|金正日|金正恩|莫迪|卢拉|博索纳罗|埃尔多安|内塔尼亚胡|萨达姆|卡扎菲|阿萨德|泽连斯基|米莱|本·?拉登/,
  /\b(?:nigger|nigga|chink|gook|spic|wetback|kike|raghead|towelhead|redskin|faggot|dyke|tranny|retard|bitch|whore|slut|cunt|genocide)\b/i,
  /黑鬼|支那|鬼子|棒子|阿三|白皮猪|绿教|缠头|娘炮|婊子|贱人|傻逼|弱智|智障|种族灭绝/,
];

function extractPlaceholders(str) {
  const matches = String(str || '').match(/\{[a-zA-Z0-9_]+\}/g);
  return matches ? [...new Set(matches)].sort() : [];
}

function collectStrings(obj, prefix = '', out = []) {
  if (typeof obj === 'string') {
    out.push({ path: prefix, text: obj });
  } else if (Array.isArray(obj)) {
    obj.forEach((v, idx) => collectStrings(v, `${prefix}[${idx}]`, out));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      collectStrings(v, prefix ? `${prefix}.${k}` : k, out);
    }
  }
  return out;
}

describe('events library inventory & i18n decoupling', () => {
  it('provides 5,476 unique events (506 authored + 4,970 generated) covering valid 140 illustration keys and zero hardcoded Chinese in logic', () => {
    assert.equal(AUTHORED_EVENTS.length, 506, `Expected 506 authored events, got ${AUTHORED_EVENTS.length}`);
    assert.equal(GENERATED_EVENTS.length, 4970, `Expected 4,970 generated events, got ${GENERATED_EVENTS.length}`);
    assert.equal(ALL_EVENTS.length, 5476, `Expected 5,476 total events, got ${ALL_EVENTS.length}`);
    assert.equal(Object.keys(EVENTS_BY_ID).length, ALL_EVENTS.length, 'Duplicate event IDs detected');
    assert.equal(EVENT_ILLUSTRATION_KEYS.length, 140);

    const validIllust = new Set(EVENT_ILLUSTRATION_KEYS);
    const seenIds = new Set();
    for (const ev of ALL_EVENTS) {
      assert.ok(typeof ev.id === 'string' && ev.id.length > 0);
      assert.equal(seenIds.has(ev.id), false, `Duplicate id: ${ev.id}`);
      seenIds.add(ev.id);
      assert.ok([1, 2, 3].includes(ev.era), `${ev.id} invalid era: ${ev.era}`);
      assert.ok(validIllust.has(`${ev.category}_${ev.subtype}`), `${ev.id} invalid category_subtype: ${ev.category}_${ev.subtype}`);
      assert.ok(['log', 'choice', 'ultimatum', 'chain'].includes(ev.type), `${ev.id} invalid type: ${ev.type}`);
      assert.ok(['newspaper', 'ticker'].includes(ev.presentation), `${ev.id} invalid presentation: ${ev.presentation}`);
      assert.ok(typeof ev.kind === 'string' && ev.kind.length > 0, `${ev.id} missing kind`);
      assert.ok(Number.isFinite(ev.weight) && ev.weight > 0, `${ev.id} invalid weight: ${ev.weight}`);
      assert.ok(['finance', 'military', 'tech', 'diplomacy', 'interior', 'broker'].includes(ev.speakerRole), `${ev.id} invalid speakerRole`);
    }

    // Check zero Chinese characters in js/data/events/*.js and js/engine/{event_runner,auto_agent}.js
    const eventDir = path.join(ROOT_DIR, 'js', 'data', 'events');
    const filesToCheck = [
      ...fs.readdirSync(eventDir).filter((f) => f.endsWith('.js')).map((f) => path.join(eventDir, f)),
      path.join(ROOT_DIR, 'js', 'engine', 'event_runner.js'),
      path.join(ROOT_DIR, 'js', 'engine', 'auto_agent.js'),
    ];
    for (const fp of filesToCheck) {
      const content = fs.readFileSync(fp, 'utf8');
      const m = content.match(/[\u4e00-\u9fff]/);
      assert.equal(m, null, `Hardcoded Chinese character found in ${fp}: "${m?.[0]}"`);
    }
  });

  it('has 100% key and placeholder parity between zh-CN and en EVENT_COPY with zero politician names or slurs', () => {
    // Generated events (4,970) resolve via lazy tEvent() skeleton/pack i18n in P2 Tasks 3-4.
    const violations = [];
    for (const ev of AUTHORED_EVENTS) {
      const zh = EVENT_COPY_ZH[ev.id];
      const en = EVENT_COPY_EN[ev.id];
      assert.ok(zh, `Missing zh-CN EVENT_COPY for ${ev.id}`);
      assert.ok(en, `Missing en EVENT_COPY for ${ev.id}`);

      assert.ok(typeof zh.title === 'string' && zh.title.trim().length > 0, `zh ${ev.id} missing title`);
      assert.ok(typeof en.title === 'string' && en.title.trim().length > 0, `en ${ev.id} missing title`);
      assert.ok(typeof zh.text === 'string' && zh.text.trim().length > 0, `zh ${ev.id} missing text`);
      assert.ok(typeof en.text === 'string' && en.text.trim().length > 0, `en ${ev.id} missing text`);
      if (ev.presentation === 'newspaper') {
        const txtLen = zh.text.trim().length;
        assert.ok(txtLen >= 80 && txtLen <= 160, `zh ${ev.id} newspaper text length ${txtLen} outside [80, 160]`);
      }
      assert.deepEqual(extractPlaceholders(zh.text), extractPlaceholders(en.text), `${ev.id} text placeholders mismatch`);

      for (const perspective of ['state', 'market', 'tabloid']) {
        assert.ok(typeof zh.media?.[perspective] === 'string' && zh.media[perspective].trim().length > 0, `zh ${ev.id} missing media.${perspective}`);
        assert.ok(typeof en.media?.[perspective] === 'string' && en.media[perspective].trim().length > 0, `en ${ev.id} missing media.${perspective}`);
        assert.ok(zh.media[perspective].length <= 20, `zh ${ev.id} media.${perspective} too long (${zh.media[perspective].length})`);
      }

      const optionBuckets = [
        ...(ev.options || []),
        ...(ev.actorOptions || []),
        ...(ev.targetOptions || []),
        ...(ev.externalOptions || []),
      ];
      for (const opt of optionBuckets) {
        const zhOpt = zh.options?.[opt.key];
        const enOpt = en.options?.[opt.key];
        assert.ok(zhOpt, `zh ${ev.id} missing option ${opt.key}`);
        assert.ok(enOpt, `en ${ev.id} missing option ${opt.key}`);
        assert.ok(typeof zhOpt.label === 'string' && zhOpt.label.trim().length > 0);
        assert.ok(typeof enOpt.label === 'string' && enOpt.label.trim().length > 0);
        assert.ok(typeof zhOpt.outcome === 'string' && zhOpt.outcome.trim().length > 0);
        assert.ok(typeof enOpt.outcome === 'string' && enOpt.outcome.trim().length > 0);
        assert.deepEqual(extractPlaceholders(zhOpt.outcome), extractPlaceholders(enOpt.outcome), `${ev.id}.${opt.key} placeholders mismatch`);

        if (opt.fallbackOption) {
          const fbKey = typeof opt.fallbackOption === 'string'
            ? opt.fallbackOption
            : (opt.fallbackOption.outcomeKey || 'fallbackOutcome');
          const zhFb = typeof opt.fallbackOption === 'string'
            ? zh.options?.[fbKey]?.outcome
            : (zhOpt[fbKey] || zh[fbKey]);
          const enFb = typeof opt.fallbackOption === 'string'
            ? en.options?.[fbKey]?.outcome
            : (enOpt[fbKey] || en[fbKey]);
          assert.ok(typeof zhFb === 'string' && zhFb.trim().length > 0, `zh ${ev.id}.${opt.key} missing ${fbKey}`);
          assert.ok(typeof enFb === 'string' && enFb.trim().length > 0, `en ${ev.id}.${opt.key} missing ${fbKey}`);
          assert.deepEqual(extractPlaceholders(zhFb), extractPlaceholders(enFb), `${ev.id}.${opt.key}.${fbKey} placeholders mismatch`);
        }

        if (typeof opt.dynamicEffects === 'function') {
          const declaredOutcomes = new Set(opt.dynamicEffects.toString().match(/outcome_[a-z0-9_]+/g) || []);
          const probeLow = opt.dynamicEffects({ economy: 10, military: 10, tech: 10, treasury: 5, stability: 10, ecology: 10, prestige: 10, cumulativeDebt: 150, hasNukes: false, policies: { diploStance: 'neutral' } }, {});
          const probeHigh = opt.dynamicEffects({ economy: 90, military: 90, tech: 90, treasury: 200, stability: 90, ecology: 90, prestige: 90, cumulativeDebt: 0, hasNukes: true, policies: { diploStance: 'ally_bloc' } }, {});
          for (const p of [probeLow, probeHigh]) {
            if (p?.outcomeKey) declaredOutcomes.add(p.outcomeKey);
          }
          assert.ok(declaredOutcomes.size >= 2, `${ev.id}.${opt.key} dynamicEffects should produce >= 2 distinct outcome keys`);
          for (const outKey of declaredOutcomes) {
            const zhOut = zhOpt[outKey] || zh[outKey];
            const enOut = enOpt[outKey] || en[outKey];
            assert.ok(typeof zhOut === 'string' && zhOut.trim().length > 0, `zh ${ev.id}.${opt.key} missing ${outKey}`);
            assert.ok(typeof enOut === 'string' && enOut.trim().length > 0, `en ${ev.id}.${opt.key} missing ${outKey}`);
            assert.deepEqual(extractPlaceholders(zhOut), extractPlaceholders(enOut), `${ev.id}.${opt.key}.${outKey} placeholders mismatch`);
          }
        }
      }

      for (const item of [...collectStrings(zh, `zh.${ev.id}`), ...collectStrings(en, `en.${ev.id}`)]) {
        for (const pat of BLACKLIST_PATTERNS) {
          const hit = item.text.match(pat);
          if (hit) {
            violations.push(`${item.path} matched ${pat}: "${hit[0]}"`);
          }
        }
      }
    }
    assert.deepEqual(violations, [], `Compliance violations: ${violations.slice(0, 10).join('; ')}`);
  });

  it('covers all 22 cultures, 6 regimes, 15 multi-act chains, and Era 1 actors/targets/fallback schema', () => {
    const allCultures = new Set(COUNTRIES_193.map((c) => c.culture));
    assert.equal(allCultures.size, 22);
    const coveredCultures = new Set();
    for (const ev of CULTURE_SMALL_EVENTS) {
      if (ev.cultureTag) coveredCultures.add(ev.cultureTag);
      if (Array.isArray(ev.cultures)) ev.cultures.forEach((c) => coveredCultures.add(c));
    }
    for (const c of allCultures) {
      assert.ok(coveredCultures.has(c), `Missing culture event coverage for: ${c}`);
    }

    const coveredRegimes = new Set(CULTURE_SMALL_EVENTS.filter((e) => e.regimeTag).map((e) => e.regimeTag));
    for (const r of Object.keys(POLICY_SLOTS.regimeTrack.options)) {
      assert.ok(coveredRegimes.has(r), `Missing regime event coverage for: ${r}`);
    }

    const chainRoots = CHAIN_EVENTS.filter((e) => !e.chainOnly);
    assert.ok(chainRoots.length >= 15, `Expected >= 15 story chains, got ${chainRoots.length}`);
    assert.ok(CHAIN_EVENTS.length >= 40, `Expected >= 40 chain nodes, got ${CHAIN_EVENTS.length}`);

    assert.ok(HISTORY_EVENTS.length >= 30);
    assert.ok(COMMON_EVENTS.length >= 100);
    assert.ok(CHOICE_EVENTS.length >= 100);
    assert.ok(FUTURE_TECH_EVENTS.length >= 85);
    assert.ok(NATIONS_TOP20_EVENTS.length >= 40);

    for (const ev of HISTORY_EVENTS) {
      assert.equal(ev.era, 1, `${ev.id} must be era 1`);
      assert.ok(Array.isArray(ev.actors), `${ev.id} missing actors array`);
      assert.ok(Array.isArray(ev.targets), `${ev.id} missing targets array`);
      assert.ok(Array.isArray(ev.options) && ev.options.length > 0, `${ev.id} missing options`);
      for (const opt of ev.options) {
        assert.equal(typeof opt.cond, 'function', `${ev.id}.${opt.key} missing cond function`);
        assert.ok(opt.fallbackOption, `${ev.id}.${opt.key} missing fallbackOption`);
      }
      if (ev.actors.length > 0) {
        assert.ok(Array.isArray(ev.actorOptions) && ev.actorOptions.length >= 2, `${ev.id} missing actorOptions`);
        assert.ok(ev.actorOptions.some((o) => /refuse|decline|abstain|stay_out/i.test(o.key)), `${ev.id} actorOptions missing refuse option`);
      }
      if (ev.targets.length > 0) {
        assert.ok(Array.isArray(ev.targetOptions) && ev.targetOptions.length >= 1, `${ev.id} missing targetOptions`);
        assert.ok(ev.targetOptions.some((o) => typeof o.dynamicEffects === 'function'), `${ev.id} targetOptions missing dynamicEffects`);
      }
    }
  });
});

describe('event_runner scheduler and resolution rules', () => {
  it('never repeats once:true events and applies 0.1x weight penalty to same kind within 8 years', () => {
    const st = createCountryState('FRA', makeRng(7));
    st.year = 2035;
    const world = createWorldState('FRA', makeRng(7));
    world.year = 2035;

    const onceEv = FUTURE_TECH_EVENTS.find((e) => e.once === true && e.era === 2 && !e.chainOnly);
    assert.ok(onceEv);
    st.onceFired.add(onceEv.id);

    const rng = makeRng(11);
    for (let i = 0; i < 60; i++) {
      const res = pickYearlyEvents(st, world, rng, ALL_EVENTS, { forceMajor: true });
      if (res.majorEvent) {
        assert.notEqual(res.majorEvent.id, onceEv.id);
      }
      assert.equal(res.logs.some((l) => l.id === onceEv.id), false);
    }

    const baseEv = {
      id: 'test_kind_weight',
      era: 2,
      category: 'economy',
      subtype: 'boom',
      type: 'choice',
      presentation: 'newspaper',
      kind: 'market_rally',
      weight: 4,
      speakerRole: 'finance',
    };
    const wFresh = computeEventWeight(baseEv, st, world);
    st.kindCooldown.market_rally = 2030;
    const wWithin8 = computeEventWeight(baseEv, st, world);
    assert.ok(Math.abs(wWithin8 - wFresh * 0.1) < 1e-6, `Expected 0.1x penalty: fresh=${wFresh}, recent=${wWithin8}`);

    st.kindCooldown.market_rally = 2027; // 2035 - 2027 = 8 years -> penalty expired
    const wAfter8 = computeEventWeight(baseEv, st, world);
    assert.equal(wAfter8, wFresh);
  });

  it('handles Era 1 actors (refusable choice), targets (dynamic settlement), and bystander external shock + fallbackOption', () => {
    const gulfEv = HISTORY_EVENTS.find((e) => e.actors.includes('USA') && e.targets.includes('IRQ'));
    assert.ok(gulfEv, 'Missing 2003 Gulf intervention historical event');

    // 1. Actor (USA in 2003) -> must be choice and refusable
    const usa = createCountryState('USA', makeRng(1));
    usa.year = 2003;
    const worldUsa = createWorldState('USA', makeRng(1));
    worldUsa.year = 2003;
    const pickedUsa = pickYearlyEvents(usa, worldUsa, makeRng(2));
    assert.ok(pickedUsa.majorEvent);
    assert.equal(pickedUsa.majorEvent.id, gulfEv.id);
    assert.equal(pickedUsa.majorEvent.type, 'choice');
    const refuseOpt = pickedUsa.majorEvent.options.find((o) => /refuse|decline|abstain|stay_out/i.test(o.key));
    assert.ok(refuseOpt, 'Actor must have a refuse option');
    const usaRes = resolveEventOption(usa, worldUsa, pickedUsa.majorEvent, refuseOpt.key);
    assert.equal(usaRes.ok, true);
    assert.equal(usa.flags.has('at_war'), false);

    // 2. Target (IRQ in 2003) -> dynamic settlement branch reacts to military/nuke readiness
    const irqWeak = createCountryState('IRQ', makeRng(3));
    irqWeak.year = 2003;
    irqWeak.military = 20;
    const worldIrq = createWorldState('IRQ', makeRng(3));
    worldIrq.year = 2003;
    const pickedWeak = pickYearlyEvents(irqWeak, worldIrq, makeRng(4));
    assert.equal(pickedWeak.majorEvent.id, gulfEv.id);
    const resWeak = resolveEventOption(irqWeak, worldIrq, pickedWeak.majorEvent, pickedWeak.majorEvent.options[0].key);

    const irqStrong = createCountryState('IRQ', makeRng(3));
    irqStrong.year = 2003;
    irqStrong.military = 92;
    irqStrong.hasNukes = true;
    const pickedStrong = pickYearlyEvents(irqStrong, worldIrq, makeRng(4));
    const resStrong = resolveEventOption(irqStrong, worldIrq, pickedStrong.majorEvent, pickedStrong.majorEvent.options[0].key);
    assert.notEqual(resWeak.outcomeKey, resStrong.outcomeKey);
    assert.ok(EVENT_COPY_ZH[gulfEv.id].options[resWeak.optionKey][resWeak.outcomeKey]);
    assert.ok(EVENT_COPY_EN[gulfEv.id].options[resStrong.optionKey][resStrong.outcomeKey]);

    // 3. Bystander (BRA in 2003) -> external shock & fallbackOption when cond fails
    const bra = createCountryState('BRA', makeRng(5));
    bra.year = 2003;
    bra.economy = 10;
    bra.policies.regimeTrack = 'commune';
    const worldBra = createWorldState('BRA', makeRng(5));
    worldBra.year = 2003;
    const pickedBra = pickYearlyEvents(bra, worldBra, makeRng(6));
    assert.equal(pickedBra.majorEvent.id, gulfEv.id);
    assert.equal(pickedBra.majorEvent.roleMode, 'external');
    const gatedOpt = pickedBra.majorEvent.options.find((o) => typeof o.cond === 'function' && !o.cond(bra, worldBra));
    assert.ok(gatedOpt, 'Expected at least one option whose cond fails under adverse bystander state');
    const fbRes = resolveEventOption(bra, worldBra, pickedBra.majorEvent, gatedOpt.key);
    assert.equal(fbRes.usedFallback, true);
    assert.equal(fbRes.outcomeKey, 'fallbackOutcome');
    assert.ok(EVENT_COPY_ZH[gulfEv.id].options[fbRes.optionKey].fallbackOutcome);
    assert.ok(EVENT_COPY_EN[gulfEv.id].options[fbRes.optionKey].fallbackOutcome);

    // 4. Era 1 interval scheduling (2000-2025) includes multi-year events (2000 dotcom, 2009 debt crisis, 2020 pandemic)
    const grc = createCountryState('GRC', makeRng(7));
    grc.year = 2009;
    const pickedGrc = pickYearlyEvents(grc, createWorldState('GRC', makeRng(7)), makeRng(7));
    assert.equal(pickedGrc.majorEvent?.id, 'hist_2009_sovereign_spread_panic');
    assert.equal(pickedGrc.majorEvent?.roleMode, 'actor');
    assert.ok(pickedGrc.majorEvent.options.some((o) => /refuse/i.test(o.key)));

    const braSweep = createCountryState('BRA', makeRng(8));
    const worldSweep = createWorldState('BRA', makeRng(8));
    for (let y = 2000; y <= 2025; y++) {
      braSweep.year = y;
      worldSweep.year = y;
      const py = pickYearlyEvents(braSweep, worldSweep, makeRng(y), ALL_EVENTS, { forceMajor: true });
      assert.ok(py.majorEvent?.id?.startsWith('hist_'), `Expected Era 1 historical shock in ${y}, got ${py.majorEvent?.id}`);
    }
  });

  it('forces 3 escalating warnings on seaLevelRisk nations (TUV) in 2035, 2050, 2062 with 2-option split union', () => {
    const tuv = createCountryState('TUV', makeRng(9));
    const world = createWorldState('TUV', makeRng(9));

    const expectedPrimary = {
      2035: 'super_seawall',
      2050: 'cloud_nation',
      2062: 'floating_city',
    };
    const seenIds = [];
    const unionKeys = new Set();
    for (const y of [2035, 2050, 2062]) {
      tuv.year = y;
      world.year = y;
      const picked = pickYearlyEvents(tuv, world, makeRng(y));
      assert.ok(picked.majorEvent, `Expected mandatory seaLevelRisk warning in ${y}`);
      assert.equal(picked.majorEvent.id, `sea_level_warning_${y}`);
      seenIds.push(picked.majorEvent.id);

      const keys = picked.majorEvent.options.map((o) => o.key);
      assert.deepEqual(keys, [expectedPrimary[y], 'wait_and_see'], `${y} should offer 2-option split`);
      for (const k of keys) unionKeys.add(k);
    }
    assert.deepEqual(seenIds, ['sea_level_warning_2035', 'sea_level_warning_2050', 'sea_level_warning_2062']);
    assert.ok(unionKeys.has('super_seawall'));
    assert.ok(unionKeys.has('cloud_nation'));
    assert.ok(unionKeys.has('floating_city'));

    // Choosing cloud_nation in 2050 saves TUV past 2070 in sim.js
    tuv.year = 2050;
    tuv.onceFired.delete('sea_level_warning_2050');
    const w2050 = pickYearlyEvents(tuv, world, makeRng(2050)).majorEvent;
    resolveEventOption(tuv, world, w2050, 'cloud_nation');
    assert.equal(tuv.flags.has('cloud_nation'), true);
    tuv.year = 2070;
    const step2070 = stepCountryYear(tuv, { year: 2070 });
    assert.equal(step2070.dead, false);
  });

  it('reduces nuclear and extreme collapse event weights to <= 0.1 in classroomMode', () => {
    const st = createCountryState('RUS', makeRng(12));
    st.year = 2045;
    st.classroomMode = true;
    const world = createWorldState('RUS', makeRng(12), { classroomMode: true });
    world.year = 2045;

    const nukeAndCollapse = ALL_EVENTS.filter((e) => isNuclearOrCollapseEvent(e));
    assert.ok(nukeAndCollapse.length >= 6, 'Expected nuclear/collapse events in library');
    for (const ev of nukeAndCollapse) {
      const w = computeEventWeight(ev, st, world);
      assert.ok(w <= 0.1, `${ev.id} weight in classroomMode was ${w} (> 0.1)`);
    }

    const apocalypseMerch = EVENTS_BY_ID.hist_2012_calendar_apocalypse_merch;
    assert.ok(apocalypseMerch, 'Expected hist_2012_calendar_apocalypse_merch');
    assert.equal(isNuclearOrCollapseEvent(apocalypseMerch), false);
    assert.ok(computeEventWeight(apocalypseMerch, st, world) > 0.1);
    const warDoomsday = EVENTS_BY_ID.com_war_doomsday_bomber_telemetry_glitches;
    assert.ok(warDoomsday, 'Expected com_war_doomsday_bomber_telemetry_glitches');
    assert.equal(isNuclearOrCollapseEvent(warDoomsday), true);
  });

  it('triggers underground revolt under liberty < 25, logs swissFund spends to secretLedger, and fires scheduled chains', () => {
    const st = createCountryState('SGP', makeRng(21));
    st.year = 2036;
    st.liberty = 15;
    st.happiness = 95;
    st.flags.add('underground_revolt_active');
    const world = createWorldState('SGP', makeRng(21));
    world.year = 2036;

    const revoltEvents = CHOICE_EVENTS.filter((e) => e.requiresLowLiberty === true || e.kind === 'underground_revolt');
    assert.ok(revoltEvents.length >= 5);
    assert.ok(revoltEvents.some((e) => !e.cond || e.cond(st, world)));

    const bribeEv = CHOICE_EVENTS.find((e) => e.options?.some((o) => (o.cost?.swissFund ?? 0) > 0));
    assert.ok(bribeEv);
    const bribeOpt = bribeEv.options.find((o) => (o.cost?.swissFund ?? 0) > 0);
    const prevTreasury = st.treasury;
    const prevSwiss = st.swissFund;
    const prevLedger = st.secretLedger.length;
    const bRes = resolveEventOption(st, world, bribeEv, bribeOpt.key);
    assert.equal(bRes.ok, true);
    assert.equal(st.treasury, prevTreasury);
    assert.equal(st.swissFund, prevSwiss - bribeOpt.cost.swissFund);
    assert.equal(st.secretLedger.length, prevLedger + 1);

    // Chain scheduling & firing
    const chainRoot = CHAIN_EVENTS.find((e) => !e.chainOnly && e.options?.some((o) => o.scheduleChain));
    assert.ok(chainRoot);
    const chainOpt = chainRoot.options.find((o) => o.scheduleChain);
    const cRes = resolveEventOption(st, world, chainRoot, chainOpt.key);
    assert.ok(cRes.chainScheduled);
    const scheduled = st.scheduledChains.find((c) => c.id === cRes.chainScheduled);
    assert.ok(scheduled);
    st.year = scheduled.dueYear;
    world.year = scheduled.dueYear;
    const nextPick = pickYearlyEvents(st, world, makeRng(33));
    assert.equal(nextPick.majorEvent?.id, cRes.chainScheduled);
  });

  it('runs auto_agent strategies and policy maintenance cleanly without exceptions', () => {
    const strategies = ['random', 'tech', 'military', 'tax_haven', 'balanced', 'expansion', 'targeted'];
    const tuv = createCountryState('TUV', makeRng(40));
    const worldTuv = createWorldState('TUV', makeRng(40));
    tuv.year = 2035;
    worldTuv.year = 2035;
    const warn = pickYearlyEvents(tuv, worldTuv, makeRng(40)).majorEvent;
    const pickedOpt = chooseAutoOption(tuv, worldTuv, warn, 'balanced', makeRng(40));
    assert.ok(['cloud_nation', 'super_seawall', 'floating_city'].includes(pickedOpt.key));

    for (const strat of strategies) {
      const st = createCountryState('BRA', makeRng(50));
      const world = createWorldState('BRA', makeRng(50));
      const rng = makeRng(51);
      for (let y = 2001; y <= 2040; y++) {
        st.year = y;
        world.year = y;
        autoMaintainPolicies(st, world, strat, rng);
        const ev = pickYearlyEvents(st, world, rng).majorEvent;
        if (ev && ev.options?.length) {
          const opt = chooseAutoOption(st, world, ev, strat, rng);
          assert.ok(opt && opt.key);
          resolveEventOption(st, world, ev, opt.key);
        }
        stepCountryYear(st, { year: y });
        for (const k of ['economy', 'happiness', 'liberty', 'stability', 'tech', 'military', 'prestige', 'ecology']) {
          assert.ok(Number.isFinite(st[k]), `${strat} ${y} ${k} non-finite`);
        }
      }
    }
  });
});

describe('event_runner.js Review Focus #4 — EVENT_DELTA_SCALE & gentle structural reward translation', () => {
  it('scales effects, treasury, swissFund, cost.treasury, inertia, and gdpMul/popMul by 0.55 while leaving factions/flags/techLevels/chains unscaled', () => {
    const st = createCountryState('FRA', makeRng(401));
    const world = createWorldState('FRA', makeRng(402));
    st.year = 2065;
    world.year = 2065;
    st.treasury = 50;
    st.swissFund = 10;
    st.economy = 50;
    st.stability = 50;
    st.gdp = 1_000_000;
    st.pop = 1_000_000;
    st.factions.workers = 50;
    st.victoryAcc.era3InflowSum = 0;

    const ev = {
      id: 'rf4_scale_check',
      type: 'choice',
      options: [
        {
          key: 'a',
          cost: { treasury: 20, pc: 1 },
          effects: {
            economy: 10,
            treasury: 10,
            swissFund: 10,
            gdpMul: 0.10,
            popMul: 0.02,
          },
          factions: { workers: 8 },
          setFlags: ['rf4_flag'],
          techLevels: { interstellar: 1 },
          inertia: [
            {
              delayYears: 3,
              deltas: { treasury: -10, stability: -4 },
              factionDeltas: { workers: -6 },
            },
          ],
          scheduleChain: { id: 'rf4_next', delay: 2 },
        },
        { key: 'b', effects: { stability: 1 } },
      ],
    };

    const res = resolveEventOption(st, world, ev, 'a');
    assert.equal(res.ok, true);
    assert.equal(res.scaledTreasuryCost, 11); // 20 * 0.55
    assert.equal(st.economy, 55.5); // 50 + 10 * 0.55
    assert.equal(st.treasury, 44.5); // 50 - 11 + 5.5
    assert.equal(st.swissFund, 15.5); // 10 + 10 * 0.55
    assert.equal(st.gdp, 1_055_000); // 1_000_000 * (1 + 0.10 * 0.55)
    assert.equal(st.pop, 1_011_000); // 1_000_000 * (1 + 0.02 * 0.55)
    assert.equal(st.factions.workers, 58); // unscaled
    assert.equal(st.flags.has('rf4_flag'), true);
    assert.equal(st.techLevels.interstellar, 1); // unscaled
    assert.equal(st.scheduledChains.length, 1);
    assert.equal(st.victoryAcc.era3InflowSum, 5.5); // positive event treasury in Era 3 tracked

    assert.equal(st.inertiaQueue.length, 1);
    assert.equal(st.inertiaQueue[0].deltas.treasury, -5.5); // -10 * 0.55
    assert.equal(st.inertiaQueue[0].deltas.stability, -2.2); // -4 * 0.55
    assert.equal(st.inertiaQueue[0].factionDeltas.workers, -6); // unscaled
  });

  it('never writes claimSingularity into st.wonders, requires science >= 4 cards, enforces 4x mult (overriding 5x), and translates gracefully otherwise', () => {
    const world = createWorldState('USA', makeRng(410));
    world.year = 2045;
    const stLow = createCountryState('USA', makeRng(411));
    stLow.year = 2045;
    stLow.tech = 100;
    stLow.prestige = 50;
    stLow.ownedCards = ['t_stem_reform', 't_open_weights', 't_public_genomics']; // only 3 science cards

    const singEv5x = {
      id: 'rf4_sing_5x',
      type: 'choice',
      options: [
        { key: 'claim', claimSingularity: { track: 'agi', mult: 5 } },
        { key: 'pass', effects: { stability: 1 } },
      ],
    };

    const rLow = resolveEventOption(stLow, world, singEv5x, 'claim');
    assert.equal(rLow.ok, true);
    assert.equal(rLow.singularityClaimed, false);
    assert.equal(rLow.singularityTranslated, true);
    assert.equal(world.singularityHolders.agi, null);
    assert.equal(stLow.wonders.size, 0);
    assert.equal(stLow.tech, 106); // +6 compensation
    assert.equal(stLow.prestige, 54); // +4 compensation

    // Now grant 4th science card: claim succeeds with standard 4x (not 5x) and NEVER enters st.wonders
    stLow.ownedCards.push('t_sovereign_cloud');
    const rOk = resolveEventOption(stLow, world, singEv5x, 'claim');
    assert.equal(rOk.ok, true);
    assert.equal(rOk.singularityClaimed, true);
    assert.equal(stLow.singularityTrack, 'agi');
    assert.equal(stLow.singularityMult, 4);
    assert.equal(world.nations.USA.singularityMult, 4);
    assert.equal(world.singularityHolders.agi, 'USA');
    assert.equal(stLow.wonders.has('agi_dominance'), false);
    assert.equal(stLow.wonders.size, 0);

    // Second claim when slot taken translates gently to tech +6, prestige +4
    const stOther = createCountryState('CHN', makeRng(412));
    stOther.year = 2045;
    stOther.tech = 100;
    stOther.prestige = 50;
    stOther.ownedCards = ['t_stem_reform', 't_open_weights', 't_public_genomics', 't_sovereign_cloud'];
    const rTaken = resolveEventOption(stOther, world, singEv5x, 'claim');
    assert.equal(rTaken.singularityClaimed, false);
    assert.equal(rTaken.singularityTranslated, true);
    assert.equal(stOther.tech, 106);
    assert.equal(stOther.prestige, 54);
  });

  it('caps addWonders at 2 including activeProject and translates overflow to prestige +4, tech +4, and +1y activeProject advance', () => {
    const world = createWorldState('DEU', makeRng(420));
    world.year = 2050;
    const st = createCountryState('DEU', makeRng(421));
    st.year = 2050;
    st.tech = 90;
    st.prestige = 50;
    st.wonders.add('artificial_sun');
    st.activeProject = {
      cardId: 's_space_elevator',
      wonderId: 'space_elevator',
      yearsLeft: 3,
      totalYears: 3,
      progress: 0,
    };

    const wonderEv = {
      id: 'rf4_wonder_overflow',
      type: 'choice',
      options: [
        { key: 'build', addWonders: ['ai_overlord'] },
        { key: 'skip', effects: { stability: 1 } },
      ],
    };

    const res = resolveEventOption(st, world, wonderEv, 'build');
    assert.equal(res.ok, true);
    assert.equal(st.wonders.size, 1);
    assert.equal(st.wonders.has('ai_overlord'), false);
    assert.deepEqual(res.translatedWonders, ['ai_overlord']);
    assert.equal(st.prestige, 54);
    assert.equal(st.tech, 94);
    assert.equal(st.activeProject.yearsLeft, 2);
    assert.ok(st.historyLog.some((e) => e.kind === 'wonder_translated' && e.wonderId === 'ai_overlord'));
  });
});

describe('auto_agent profile dispatch and string-strategy regression (T17)', () => {
  it('preserves balanced string strategy behavior deterministically', () => {
    const world = createWorldState('DEU', makeRng(1701));
    const st = createCountryState('DEU', makeRng(1702));
    st.year = 2030;
    world.year = 2030;
    st.treasury = 120;
    st.pc = 10;
    const rng = makeRng(1703);
    autoMaintainPolicies(st, world, 'balanced', rng);
    const snap = {
      budgetFocus: st.policies.budgetFocus,
      diploStance: st.policies.diploStance,
      lastDraftYear: st.lastDraftYear,
      ownedCards: [...st.ownedCards],
      activeProjectCard: st.activeProject?.cardId ?? null,
      treasury: st.treasury,
      pc: st.pc,
    };
    const ev = {
      id: 't17_ev',
      options: [
        { key: 'a', effects: { economy: 2, stability: 1 } },
        { key: 'b', effects: { military: 4, liberty: -2 } },
      ],
    };
    const picked = chooseAutoOption(st, world, ev, 'balanced', rng);
    // Locked pre-T17 characterization snapshot
    assert.deepEqual(snap, {
      budgetFocus: 'balanced',
      diploStance: 'neutral',
      lastDraftYear: 2030,
      ownedCards: ['t_sovereign_cloud'],
      activeProjectCard: null,
      treasury: 108,
      pc: 9,
    });
    assert.equal(picked?.key, 'a');
  });

  it('drives all 11 CORE_BUILD_IDS profile objects for 10 years without error and drafts cards', () => {
    const byId = Object.fromEntries(AGENT_PROFILES.map((p) => [p.id, p]));
    for (const id of CORE_BUILD_IDS) {
      const profile = byId[id];
      const world = createWorldState('USA', makeRng(1710));
      const st = createCountryState('USA', makeRng(1711));
      st.year = 2030;
      world.year = 2030;
      st.treasury = 220;
      st.pc = 15;
      const rng = makeRng(1712);
      for (let y = 2030; y < 2040; y += 1) {
        st.year = y;
        world.year = y;
        autoMaintainPolicies(st, world, profile, rng);
        stepCountryYear(st, { year: y + 1, world, rng });
      }
      assert.ok(
        st.ownedCards.length >= 1 || st.activeProject !== null,
        `profile ${id} failed to draft any card over 10 years`,
      );
      if (id === 'science_singularity') {
        assert.equal(st.policies.budgetFocus, 'tech_gamble');
      }
      if (id === 'dom_navy' || id === 'dom_army') {
        assert.equal(st.policies.diploStance, 'expansion');
      }
      const ev = {
        id: 't17_prof_ev',
        options: [
          { key: 'sci', strategyTag: 'science', effects: { tech: 2 } },
          { key: 'dom', strategyTag: 'domination', effects: { military: 2 } },
        ],
      };
      const picked = chooseAutoOption(st, world, ev, profile, rng);
      assert.ok(picked && (picked.key === 'sci' || picked.key === 'dom'));
      assert.doesNotThrow(() => autoDraftCard(st, world, profile, rng));
      assert.doesNotThrow(() => autoStrategicAction(st, world, profile, rng));
    }
  });
});
