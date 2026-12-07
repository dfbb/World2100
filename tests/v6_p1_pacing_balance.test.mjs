import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { makeRng } from '../js/rng.js';
import { createCountryState } from '../js/engine/sim.js';
import { createWorldState } from '../js/engine/world_sim.js';
import { ALL_EVENTS, EVENTS_BY_ID } from '../js/data/events/index.js';
import {
  REGULAR_MAJOR_PROB_BY_GAP,
  pickYearlyEvents,
  applyAmbientLog,
  getAvailableOptions,
  resolveEventOption,
} from '../js/engine/event_runner.js';
import {
  computeOptionVector,
  validateOptionBalance,
  validateEvents,
} from '../scripts/validate_events.mjs';

describe('v6-P1 one-in-8b pacing gate & applyAmbientLog', () => {
  it('exports the exact REGULAR_MAJOR_PROB_BY_GAP table', () => {
    assert.deepEqual(REGULAR_MAJOR_PROB_BY_GAP, {
      2: 0.18,
      3: 0.38,
      4: 0.62,
      5: 0.85,
      6: 1.0,
    });
  });

  it('keeps 20-seed 100-year non-reflection majorEvent mean inside [24, 38] across USA/BRA/KEN/CHE/TUV', () => {
    const sampleCountries = ['USA', 'BRA', 'KEN', 'CHE', 'TUV'];
    const seeds = 20;
    const allCounts = [];

    for (const iso3 of sampleCountries) {
      const counts = [];
      for (let s = 0; s < seeds; s += 1) {
        const seed = 10000 + s * 97 + iso3.charCodeAt(0);
        const st = createCountryState(iso3, makeRng(seed));
        const world = createWorldState(iso3, makeRng(seed + 1));
        const rng = makeRng(seed + 2);
        let majorHits = 0;

        for (let y = 2001; y <= 2100; y += 1) {
          st.year = y;
          world.year = y;
          const res = pickYearlyEvents(st, world, rng);
          assert.ok(Array.isArray(res.worldHeadlines), 'worldHeadlines must be an array');
          if (res.majorEvent) {
            majorHits += 1;
            assert.equal(st.lastMajorEventYear, y);
            assert.ok(
              res.logs.length <= 1,
              `${iso3} seed=${s} year=${y}: major year must draw 0-1 logs, got ${res.logs.length}`,
            );
          } else {
            assert.ok(
              res.logs.length >= 1 && res.logs.length <= 2,
              `${iso3} seed=${s} year=${y}: quiet year must draw 1-2 logs, got ${res.logs.length}`,
            );
          }
        }
        assert.equal(st.majorEventCount, majorHits);
        counts.push(majorHits);
        allCounts.push(majorHits);
      }

      const mean = counts.reduce((acc, v) => acc + v, 0) / counts.length;
      assert.ok(
        mean >= 24 && mean <= 38,
        `${iso3} 20-seed majorEvent mean ${mean.toFixed(2)} outside [24, 38]`,
      );
    }

    const overallMean = allCounts.reduce((acc, v) => acc + v, 0) / allCounts.length;
    assert.ok(
      overallMean >= 24 && overallMean <= 38,
      `Overall 100-run majorEvent mean ${overallMean.toFixed(2)} outside [24, 38]`,
    );
  });

  it('suppresses regular popups for gap < 2, guarantees popup at gap >= 6, and honors forceMajor & Layer 1 mandatory overrides', () => {
    // gap < 2 suppresses regular non-mandatory popup in Era 2
    for (let s = 1; s <= 50; s += 1) {
      const st = createCountryState('BRA', makeRng(s));
      const world = createWorldState('BRA', makeRng(s));
      st.year = 2040;
      world.year = 2040;
      st.lastMajorEventYear = 2039; // gap = 1
      const res = pickYearlyEvents(st, world, makeRng(s * 13));
      assert.equal(res.majorEvent, null, `Expected suppressed popup at gap=1 for seed=${s}`);
      assert.ok(res.logs.length >= 1 && res.logs.length <= 2);
    }

    // forceMajor bypasses gap < 2
    const forcedSt = createCountryState('BRA', makeRng(77));
    const forcedWorld = createWorldState('BRA', makeRng(77));
    forcedSt.year = 2040;
    forcedWorld.year = 2040;
    forcedSt.lastMajorEventYear = 2039;
    const forcedRes = pickYearlyEvents(forcedSt, forcedWorld, makeRng(77), ALL_EVENTS, { forceMajor: true });
    assert.ok(forcedRes.majorEvent, 'Expected forceMajor to override gap < 2');

    // gap >= 6 guarantees popup when eligible pool is non-empty
    for (let s = 1; s <= 30; s += 1) {
      const st = createCountryState('KEN', makeRng(s));
      const world = createWorldState('KEN', makeRng(s));
      st.year = 2045;
      world.year = 2045;
      st.lastMajorEventYear = 2039; // gap = 6
      const res = pickYearlyEvents(st, world, makeRng(s * 31));
      assert.ok(res.majorEvent, `Expected guaranteed popup at gap=6 for seed=${s}`);
    }

    // Layer 1: seaLevelRisk mandatory warnings fire at 2035/2050/2062 even with gap === 1 and survival flag already set
    const tuv = createCountryState('TUV', makeRng(9));
    const tuvWorld = createWorldState('TUV', makeRng(9));
    tuv.flags.add('super_seawall');
    for (const y of [2035, 2050, 2062]) {
      tuv.year = y;
      tuvWorld.year = y;
      tuv.lastMajorEventYear = y - 1;
      const res = pickYearlyEvents(tuv, tuvWorld, makeRng(y));
      assert.equal(res.majorEvent?.id, `sea_level_warning_${y}`);
    }

    // Layer 1: activeUltimatums triggers when year - lastUltimatumPopupYear >= 2, updating lastUltimatumPopupYear,
    // and does NOT force-trigger again within < 2 years
    const ultSt = createCountryState('FRA', makeRng(15));
    const ultWorld = createWorldState('FRA', makeRng(15));
    ultSt.year = 2042;
    ultWorld.year = 2042;
    ultSt.lastMajorEventYear = 2041; // gap = 1 (regular suppressed)
    ultSt.lastUltimatumPopupYear = 2040; // diff = 2 -> allowed
    ultSt.factions.workers = 10;
    ultSt.activeUltimatums = { workers: { issuedYear: 2042, deadlineYear: 2044 } };
    const ultRes = pickYearlyEvents(ultSt, ultWorld, makeRng(15));
    assert.equal(ultRes.majorEvent?.type, 'ultimatum');
    assert.equal(ultSt.lastUltimatumPopupYear, 2042);

    ultSt.year = 2043;
    ultWorld.year = 2043;
    ultSt.lastMajorEventYear = 2042; // gap = 1
    // diff = 2043 - 2042 = 1 < 2 -> suppressed
    const ultCooldownRes = pickYearlyEvents(ultSt, ultWorld, makeRng(16));
    assert.equal(ultCooldownRes.majorEvent, null);

    // Era 1 global exact bonus at gap === 2 uses 0.28 probability
    const era1Pool = [
      {
        id: 'test_era1_global_exact',
        era: 1,
        category: 'economy',
        subtype: 'boom',
        type: 'choice',
        presentation: 'newspaper',
        minYear: 2012,
        maxYear: 2012,
        actors: ['USA'],
        targets: [],
        once: false,
        cooldown: 0,
        weight: 3,
        options: [{ key: 'a', effects: {} }, { key: 'b', effects: {} }],
      },
    ];
    let era1Hits = 0;
    const trials = 1000;
    const probRng = makeRng(202612);
    for (let i = 0; i < trials; i += 1) {
      const st = createCountryState('BRA', makeRng(1));
      st.year = 2012;
      st.lastMajorEventYear = 2010; // gap = 2
      const res = pickYearlyEvents(st, { year: 2012 }, probRng, era1Pool);
      if (res.majorEvent) era1Hits += 1;
    }
    const hitRate = era1Hits / trials;
    assert.ok(
      hitRate > 0.23 && hitRate < 0.34,
      `Expected Era 1 exact gap=2 hitRate near 0.28, got ${hitRate.toFixed(3)}`,
    );
  });

  it('resolves Era 1 same-year exact direct-party collision (USA 2025) by weight and routes remainder to worldHeadlines + onceFired', () => {
    const usa = createCountryState('USA', makeRng(2025));
    const world = createWorldState('USA', makeRng(2025));
    usa.year = 2025;
    world.year = 2025;
    usa.lastMajorEventYear = 2024; // gap = 1 (direct-party exact allowed when gap >= 1)

    const res = pickYearlyEvents(usa, world, makeRng(99));
    assert.equal(res.majorEvent?.id, 'hist_2025_sovereign_ai_grid_crunch');
    assert.equal(res.worldHeadlines.length, 1);
    assert.equal(res.worldHeadlines[0].id, 'hist_2025_lunar_south_pole_race');
    assert.equal(usa.onceFired.has('hist_2025_sovereign_ai_grid_crunch'), true);
    assert.equal(usa.onceFired.has('hist_2025_lunar_south_pole_race'), true);

    // Unfired Era 1 global exact event on a quiet year goes to worldHeadlines & marks onceFired
    const bra = createCountryState('BRA', makeRng(2003));
    const braWorld = createWorldState('BRA', makeRng(2003));
    bra.year = 2003;
    braWorld.year = 2003;
    bra.lastMajorEventYear = 2002; // gap = 1 -> quiet year for bystander
    const quietRes = pickYearlyEvents(bra, braWorld, makeRng(42));
    assert.equal(quietRes.majorEvent, null);
    assert.ok(quietRes.worldHeadlines.length >= 1, 'Expected unfired Era 1 exact global event in worldHeadlines');
    for (const h of quietRes.worldHeadlines) {
      if (h.once) {
        assert.equal(bra.onceFired.has(h.id), true, `Expected ${h.id} recorded in onceFired`);
      }
    }
  });

  it('applyAmbientLog mutates CountryState, clamps macro metrics to [-2, +2] and treasury to [-6, +6], and omits zero deltas', () => {
    const st = createCountryState('CHE', makeRng(88));
    st.economy = 50;
    st.happiness = 50;
    st.liberty = 50;
    st.stability = 50;
    st.tech = 40;
    st.military = 40;
    st.prestige = 50;
    st.ecology = 50;
    st.treasury = 30;

    // 1. Reads ambientEffects directly and clamps extremes + omits zeros
    const res1 = applyAmbientLog(st, {
      id: 'synthetic_ambient',
      ambientEffects: {
        economy: 9,
        happiness: -7,
        liberty: 0,
        stability: 1,
        tech: -2,
        military: 4,
        prestige: -5,
        ecology: Number.NaN,
        treasury: 15,
      },
    });
    assert.deepEqual(res1.deltas, {
      economy: 2,
      happiness: -2,
      stability: 1,
      tech: -2,
      military: 2,
      prestige: -2,
      treasury: 6,
    });
    assert.equal(st.economy, 52);
    assert.equal(st.happiness, 48);
    assert.equal(st.liberty, 50);
    assert.equal(st.stability, 51);
    assert.equal(st.tech, 38);
    assert.equal(st.military, 42);
    assert.equal(st.prestige, 48);
    assert.equal(st.treasury, 36);

    // 2. Falls back to options[0].effects on real LOG_EVENTS
    const realLog = EVENTS_BY_ID.log_bubble_tea_chain_ipo;
    assert.ok(realLog);
    const prevEco = st.economy;
    const prevTreasury = st.treasury;
    const res2 = applyAmbientLog(st, realLog);
    assert.deepEqual(res2.deltas, { economy: 2, treasury: 2 });
    assert.equal(st.economy, prevEco + 2);
    assert.equal(st.treasury, prevTreasury + 2);
  });
});

describe('v6-P1 11-dim option balance validator & zero-disabled fallback resolver', () => {
  it('computeOptionVector computes all 11 dims accurately including inertia 0.70 discount and special weights', () => {
    const vec = computeOptionVector({
      key: 'full_spec',
      cost: { treasury: 12, pc: 2, swissFund: 5 },
      effects: {
        economy: 4,
        happiness: -2,
        liberty: 1,
        stability: 3,
        tech: 2,
        military: -1,
        prestige: 5,
        ecology: -3,
        treasury: 4,
        cumulativeDebt: 10,
        pc: 1,
        swissFund: 10,
      },
      factions: { workers: 10, capitalists: -4 },
      inertia: [
        {
          delayYears: 8, // must NOT multiply by delayYears; one-shot 0.70 discount only
          deltas: { economy: 10, treasury: -8, cumulativeDebt: -10 },
          factionDeltas: { scholars: 20 },
        },
      ],
      techLevels: { ai: 1, space: 1 },
      scheduleChain: { id: 'chain_next', delay: 3 },
      clearUltimatums: true,
      claimSingularity: { track: 'agi', mult: 4 },
      setHasNukes: true,
      setFlags: ['cloud_nation', 'digital_ark', 'floating_city'], // survival flag counted ONCE (+6)
      secretProgress: 20,
      addWonder: 'star_ark',
      addWonders: ['star_ark', 'space_elevator'], // deduplicated -> 2 wonders (+12)
      worldEffects: { globalNuclearWinter: 10 },
    });

    assert.equal(vec.economy, 4 + 10 * 0.7);
    assert.equal(vec.happiness, -2);
    assert.equal(vec.liberty, 1);
    assert.equal(vec.stability, 3);
    assert.equal(vec.tech, 2);
    assert.equal(vec.military, -1);
    assert.equal(vec.prestige, 5);
    assert.equal(vec.ecology, -3);

    // fiscal: (4-12)*0.25 + 10*(-0.30) + (1-2)*1.2 + (10-5)*0.20 + 0.70*((-8)*0.25 + (-10)*(-0.30))
    //       = -2 - 3 - 1.2 + 1 + 0.70*(-2 + 3) = -5.2 + 0.7 = -4.5
    assert.equal(vec.fiscal, -4.5);

    // faction: (10-4)*0.15 + 0.70*(20*0.15) = 0.9 + 2.1 = 3.0
    assert.equal(vec.faction, 3);

    // special: techLevels(2*3=6) + scheduleChain(1.5) + clearUltimatums(4) + claimSingularity(8)
    //        + setHasNukes(6) + survivalFlags(6 ONCE) + secretProgress(20*0.15=3)
    //        + wonders(2*6=12) + globalNuclearWinter(10*-0.4=-4) = 42.5
    assert.equal(vec.special, 42.5);

    // Single-object addInertia & nuclearWinterDelta alias
    const aliasVec = computeOptionVector({
      key: 'alias_check',
      addInertia: { delayYears: 5, deltas: { stability: -4 }, factionDeltas: { hawks: 10 } },
      worldEffects: { nuclearWinterDelta: 5 },
      setFlags: ['super_seawall'],
    });
    assert.equal(aliasVec.stability, -2.8);
    assert.equal(aliasVec.faction, 1.05);
    assert.equal(aliasVec.special, 6 - 2);
  });

  it('computeOptionVector computes probabilistic chance/outcomes EV and 3-fixture dynamicEffects mean', () => {
    // 1. chance + 2-element outcomes array
    const evArr = computeOptionVector({
      key: 'gamble_arr',
      cost: { treasury: 8 },
      chance: 0.6,
      outcomes: [
        { effects: { economy: 10 }, setFlags: ['cloud_nation'] },
        { effects: { economy: -5, stability: -4 } },
      ],
    });
    assert.equal(evArr.fiscal, -2);
    assert.equal(evArr.economy, 4); // 0.6*10 + 0.4*(-5)
    assert.equal(evArr.stability, -1.6); // 0.4*(-4)
    assert.equal(evArr.special, 3.6); // 0.6*6

    // 2. chance + { win, lose } object
    const evObj = computeOptionVector({
      key: 'gamble_obj',
      chance: 0.25,
      outcomes: {
        win: { effects: { tech: 8 } },
        lose: { effects: { tech: -4 } },
      },
    });
    assert.equal(evObj.tech, -1); // 0.25*8 + 0.75*(-4)

    // 3. outcomes array with per-item prob
    const evProb = computeOptionVector({
      key: 'gamble_prob',
      outcomes: [
        { prob: 0.2, effects: { prestige: 10 } },
        { prob: 0.5, effects: { prestige: 2 } },
        { prob: 0.3, effects: { prestige: -10 } },
      ],
    });
    assert.equal(evProb.prestige, 0);

    // 4. dynamicEffects default 3-fixture ['TUV', 'BRA', 'USA'] mean
    // economy baselines: TUV < 50, BRA in [50, 70), USA >= 70
    const seenIso = [];
    const dynOpt = {
      key: 'dyn_sample',
      dynamicEffects: (st) => {
        seenIso.push(st.iso3);
        if (st.economy >= 70) return { effects: { economy: 6 } };
        if (st.economy >= 50) return { effects: { economy: 0 } };
        return { effects: { economy: -3 } };
      },
    };
    const dynVec = computeOptionVector(dynOpt);
    assert.deepEqual(seenIso, ['TUV', 'BRA', 'USA']);
    assert.equal(dynVec.economy, 1); // (6 + 0 - 3) / 3

    // 5. balanceHint validation inside validateOptionBalance (|score(hint) - score(sampled)| <= 4)
    const hintOkErrs = [];
    validateOptionBalance(
      {
        id: 'dyn_hint_ok',
        type: 'choice',
        options: [
          { ...dynOpt, balanceHint: 4.5 }, // |4.5 - 1| = 3.5 <= 4
          { key: 'alt', effects: { economy: -2, stability: 3 } },
        ],
      },
      hintOkErrs,
    );
    assert.deepEqual(hintOkErrs, []);

    const hintBadErrs = [];
    validateOptionBalance(
      {
        id: 'dyn_hint_bad',
        type: 'choice',
        options: [
          { ...dynOpt, balanceHint: { economy: 6 } }, // |6 - 1| = 5 > 4
          { key: 'alt', effects: { economy: -2, stability: 3 } },
        ],
      },
      hintBadErrs,
    );
    assert.ok(hintBadErrs.some((e) => /balanceHint/i.test(e)), `Got: ${hintBadErrs.join('; ')}`);
  });

  it('validateOptionBalance enforces strict 2-opt, trade-off >= 1.5, |dS| <= 6, fallback rules, and all option groups', () => {
    const mk = (overrides) => ({ id: 'bal_test', type: 'choice', ...overrides });

    // log event skipped
    const logErrs = [];
    validateOptionBalance({ id: 'log_1', type: 'log', options: [{ key: 'only', effects: { economy: 1 } }] }, logErrs);
    assert.deepEqual(logErrs, []);

    // Pure disaster loss pair passes
    const lossErrs = [];
    validateOptionBalance(
      mk({
        options: [
          { key: 'a', effects: { stability: -1, treasury: -20 } },
          { key: 'b', effects: { stability: -6, treasury: 0 } },
        ],
      }),
      lossErrs,
    );
    assert.deepEqual(lossErrs, []);

    // Exact boundary: max(A-B)=1.5, max(B-A)=1.5, |dS|=6.0 passes
    const boundOk = [];
    validateOptionBalance(
      mk({
        options: [
          { key: 'a', effects: { economy: 1.5, stability: 1.5, tech: 1.5, prestige: 1.5, happiness: 1.5, liberty: 0 } },
          { key: 'b', effects: { economy: 0, stability: 0, tech: 0, prestige: 0, happiness: 0, liberty: 1.5 } },
        ],
      }),
      boundOk,
    );
    assert.deepEqual(boundOk, []);

    // Just below trade-off threshold (max(B-A) = 1.4 < 1.5) fails
    const tradeFail = [];
    validateOptionBalance(
      mk({
        options: [
          { key: 'a', effects: { economy: 3, liberty: 0 } },
          { key: 'b', effects: { economy: 0, liberty: 1.4 } },
        ],
      }),
      tradeFail,
    );
    assert.ok(tradeFail.length > 0);

    // cost.pc > 0 and cond require fallbackOption; cost.treasury > 0 does NOT
    const reqFbErrs = [];
    validateOptionBalance(
      mk({
        options: [
          { key: 'pc_opt', cost: { pc: 2 }, effects: { stability: 4, economy: -1 } },
          { key: 'cond_opt', cond: () => true, cost: { treasury: 8 }, effects: { economy: 4, stability: -1 } },
        ],
      }),
      reqFbErrs,
    );
    assert.equal(reqFbErrs.filter((e) => /fallbackOption/i.test(e)).length, 2);

    // treasury-only cost does NOT require fallbackOption
    const treasOk = [];
    validateOptionBalance(
      mk({
        options: [
          { key: 'spend', cost: { treasury: 16 }, effects: { stability: 4 } },
          { key: 'save', effects: { stability: -2, treasury: 8 } },
        ],
      }),
      treasOk,
    );
    assert.deepEqual(treasOk, []);

    // actorOptions / targetOptions / externalOptions all checked
    const groupErrs = [];
    validateOptionBalance(
      mk({
        options: [
          { key: 'a', effects: { economy: 3, ecology: -2 } },
          { key: 'b', effects: { economy: -2, ecology: 3 } },
        ],
        actorOptions: [{ key: 'only_actor', effects: { military: 2 } }],
        targetOptions: [
          { key: 't1', effects: { stability: 4 } },
          { key: 't2', effects: { stability: 1 } }, // dominated
        ],
        externalOptions: [
          { key: 'e1', cost: { swissFund: 5 }, effects: { prestige: 3 } }, // missing fallback
          { key: 'e2', effects: { economy: 3, prestige: -1 } },
        ],
      }),
      groupErrs,
    );
    assert.ok(groupErrs.some((e) => e.includes('actorOptions')));
    assert.ok(groupErrs.some((e) => e.includes('targetOptions')));
    assert.ok(groupErrs.some((e) => e.includes('externalOptions') && /fallbackOption/i.test(e)));

    // sea_level_warning union passes valid 2-opt split & rejects missing floating_city
    const mkWarn = (year, key) => ({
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
        { key, cost: { treasury: 20 }, effects: { stability: 1, ecology: -2 }, setFlags: [key] },
        { key: 'wait_and_see', effects: { stability: -2, happiness: 2 } },
      ],
    });
    assert.equal(
      validateEvents({
        stage: 'm1',
        events: [mkWarn(2035, 'super_seawall'), mkWarn(2050, 'cloud_nation'), mkWarn(2062, 'floating_city')],
      }).ok,
      true,
    );
    const badUnion = validateEvents({
      stage: 'm1',
      events: [mkWarn(2035, 'super_seawall'), mkWarn(2050, 'cloud_nation'), mkWarn(2062, 'evacuate_trust')],
    });
    assert.equal(badUnion.ok, false);
    assert.ok(badUnion.errors.some((e) => e.includes('floating_city')));
  });

  it('getAvailableOptions keeps fallback-backed options enabled with fallbackReason priority (cond > pc > swissFund) and never blocks treasury', () => {
    const st = createCountryState('BRA', makeRng(12));
    st.treasury = 1;
    st.pc = 1;
    st.swissFund = 0;

    const ev = {
      id: 'opt_status_test',
      type: 'choice',
      options: [
        {
          key: 'treasury_short',
          cost: { treasury: 40 },
          effects: { economy: 3 },
        },
        {
          key: 'swiss_fb',
          cost: { swissFund: 10 },
          effects: { stability: 5 },
          fallbackOption: { key: 'swiss_fb', effects: { stability: -3 } },
        },
        {
          key: 'pc_fb',
          cost: { pc: 3, swissFund: 10 }, // both pc & swiss fail -> 'pc' wins
          effects: { prestige: 4 },
          fallbackOption: { key: 'pc_fb', effects: { prestige: -2 } },
        },
        {
          key: 'cond_fb',
          cond: () => false,
          cost: { pc: 3, swissFund: 10 }, // all 3 fail -> 'cond' wins
          effects: { tech: 4 },
          fallbackOption: { key: 'cond_fb', effects: { tech: -1 } },
        },
        {
          key: 'swiss_no_fb',
          cost: { swissFund: 10 },
          effects: { stability: 5 },
        },
      ],
    };

    const annotated = getAvailableOptions(st, { year: 2030 }, ev);
    assert.equal(annotated[0].enabled, true);
    assert.equal(annotated[0].willFallback, false);
    assert.equal(annotated[0].fallbackReason, null);
    assert.equal(annotated[0].canAfford, true);

    assert.equal(annotated[1].enabled, true);
    assert.equal(annotated[1].willFallback, true);
    assert.equal(annotated[1].fallbackReason, 'swissFund');
    assert.equal(annotated[1].canAfford, false);

    assert.equal(annotated[2].enabled, true);
    assert.equal(annotated[2].willFallback, true);
    assert.equal(annotated[2].fallbackReason, 'pc');
    assert.equal(annotated[2].canAfford, false);

    assert.equal(annotated[3].enabled, true);
    assert.equal(annotated[3].willFallback, true);
    assert.equal(annotated[3].fallbackReason, 'cond');
    assert.equal(annotated[3].canAfford, false);

    assert.equal(annotated[4].enabled, false);
    assert.equal(annotated[4].willFallback, false);
    assert.equal(annotated[4].fallbackReason, null);
    assert.equal(annotated[4].canAfford, false);
  });

  it('resolveEventOption enforces Gate 7 swissFund isolation, pc fallback without leaking primary effects, treasury debt rollover, and fallback cost guards', () => {
    // 1. Gate 7: swissFund = 0 with cost.swissFund = 10 -> runs fallbackOption cleanly, no ledger entry, no leak
    const st1 = createCountryState('CHE', makeRng(50));
    st1.swissFund = 0;
    st1.stability = 50;
    st1.prestige = 50;
    st1.secretLedger = [];

    const swissEv = {
      id: 'gate7_swiss_ev',
      type: 'choice',
      options: [
        {
          key: 'bribe',
          cost: { swissFund: 10 },
          triggersScandal: true,
          effects: { stability: 9, prestige: 5 },
          setFlags: ['main_bribe_applied'],
          fallbackOption: {
            key: 'bribe',
            outcomeKey: 'fallbackOutcome',
            effects: { stability: -4, prestige: -3 },
            setFlags: ['fallback_audit_applied'],
          },
        },
        { key: 'confess', effects: { stability: -2, prestige: 4 } },
      ],
    };

    const res1 = resolveEventOption(st1, { year: 2035 }, swissEv, 'bribe');
    assert.equal(res1.ok, true);
    assert.equal(res1.usedFallback, true);
    assert.equal(res1.fallbackReason, 'swissFund');
    assert.equal(res1.outcomeKey, 'fallbackOutcome');
    assert.equal(res1.scandalTriggered, false);
    assert.equal(st1.swissFund, 0);
    assert.equal(st1.secretLedger.length, 0);
    assert.equal(st1.stability, 47.8);
    assert.equal(st1.prestige, 48.35);
    assert.equal(st1.flags.has('main_bribe_applied'), false);
    assert.equal(st1.flags.has('fallback_audit_applied'), true);

    // 2. Unaffordable pc with affordable swissFund -> falls back on 'pc', deducts NEITHER pc nor swissFund
    const st2 = createCountryState('FRA', makeRng(51));
    st2.pc = 1;
    st2.swissFund = 20;
    st2.economy = 50;
    st2.secretLedger = [];

    const pcEv = {
      id: 'pc_fallback_ev',
      type: 'choice',
      options: [
        {
          key: 'push_bill',
          cost: { pc: 4, swissFund: 5 },
          effects: { economy: 10 },
          setFlags: ['bill_passed'],
          fallbackOption: {
            key: 'push_bill',
            outcomeKey: 'fallbackOutcome',
            effects: { economy: -2 },
            setFlags: ['bill_stalled'],
          },
        },
        { key: 'wait', effects: { economy: -1, stability: 2 } },
      ],
    };

    const res2 = resolveEventOption(st2, { year: 2036 }, pcEv, 'push_bill');
    assert.equal(res2.ok, true);
    assert.equal(res2.usedFallback, true);
    assert.equal(res2.fallbackReason, 'pc');
    assert.equal(st2.pc, 1);
    assert.equal(st2.swissFund, 20);
    assert.equal(st2.secretLedger.length, 0);
    assert.equal(st2.economy, 48.9);
    assert.equal(st2.flags.has('bill_passed'), false);
    assert.equal(st2.flags.has('bill_stalled'), true);

    // 3. Short treasury executes primary and rolls shortfall into cumulativeDebt
    const st3 = createCountryState('BRA', makeRng(52));
    st3.treasury = 5;
    st3.cumulativeDebt = 10;
    st3.stability = 50;
    const treasEv = {
      id: 'treas_rollover_ev',
      type: 'choice',
      options: [
        { key: 'build', cost: { treasury: 25 }, effects: { stability: 4 } },
        { key: 'skip', effects: { stability: -2 } },
      ],
    };
    const res3 = resolveEventOption(st3, { year: 2037 }, treasEv, 'build');
    assert.equal(res3.ok, true);
    assert.equal(res3.usedFallback, false);
    assert.equal(st3.treasury, 0);
    // cost.treasury = 25 * EVENT_DELTA_SCALE (0.55) = 13.75; 5 - 13.75 -> 8.75 shortfall rolled into debt 10
    assert.equal(st3.cumulativeDebt, 18.75);
    assert.equal(st3.stability, 52.2);

    // 4. Fallback with its own unaffordable cost.pc / cost.swissFund never drives values negative
    const st4 = createCountryState('JPN', makeRng(53));
    st4.pc = 1;
    st4.swissFund = 2;
    st4.stability = 50;
    st4.secretLedger = [];

    const fbPcEv = {
      id: 'fb_pc_guard_ev',
      type: 'choice',
      options: [
        {
          key: 'act',
          cost: { pc: 5 },
          effects: { stability: 8 },
          fallbackOption: {
            key: 'act',
            cost: { pc: 3 }, // still exceeds st4.pc = 1
            effects: { stability: -2 },
          },
        },
        { key: 'pass', effects: { stability: -1 } },
      ],
    };
    const res4a = resolveEventOption(st4, { year: 2038 }, fbPcEv, 'act');
    assert.equal(res4a.ok, true);
    assert.equal(res4a.usedFallback, true);
    assert.equal(st4.pc, 1);
    assert.ok(st4.pc >= 0);
    assert.equal(st4.stability, 48.9);

    const fbSwissEv = {
      id: 'fb_swiss_guard_ev',
      type: 'choice',
      options: [
        {
          key: 'bribe',
          cost: { swissFund: 10 },
          effects: { stability: 8 },
          fallbackOption: {
            key: 'bribe',
            cost: { swissFund: 5 }, // exceeds st4.swissFund = 2 -> refused safely
            effects: { stability: -2 },
          },
        },
        { key: 'pass', effects: { stability: -1 } },
      ],
    };
    const res4b = resolveEventOption(st4, { year: 2038 }, fbSwissEv, 'bribe');
    assert.equal(res4b.ok, false);
    assert.equal(res4b.reason, 'insufficient_swiss_fund');
    assert.equal(st4.swissFund, 2);
    assert.equal(st4.secretLedger.length, 0);
    assert.equal(st4.stability, 48.9);

    // 5. Primary unaffordable pc without fallbackOption fails cleanly without mutating state
    const st5 = createCountryState('KEN', makeRng(54));
    st5.pc = 1;
    st5.economy = 40;
    const noFbPc = {
      id: 'no_fb_pc',
      type: 'choice',
      options: [
        { key: 'costly', cost: { pc: 4 }, effects: { economy: 8 } },
        { key: 'free', effects: { economy: 1 } },
      ],
    };
    const res5 = resolveEventOption(st5, { year: 2039 }, noFbPc, 'costly');
    assert.equal(res5.ok, false);
    assert.equal(res5.reason, 'insufficient_pc');
    assert.equal(st5.pc, 1);
    assert.equal(st5.economy, 40);
  });
});
