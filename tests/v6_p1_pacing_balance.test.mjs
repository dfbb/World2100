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
} from '../js/engine/event_runner.js';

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
