import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { makeRng } from '../js/rng.js';
import { createCountryState } from '../js/engine/sim.js';
import {
  MOOD_KEYS,
  computeOfficialMoods,
  computePublicMoodGrid,
} from '../js/engine/mood.js';

const EXPECTED_MOOD_KEYS = [
  'happy',
  'ecstatic',
  'rich_smug',
  'calm',
  'slacking',
  'nervous',
  'confused',
  'clown',
  'angry',
  'riot',
  'sad',
  'crash_shock',
  'sick_mask',
  'radiation',
  'hyped_tech',
  'scheme',
];

const OFFICIAL_ROLES = [
  'finance',
  'military',
  'tech',
  'diplomacy',
  'interior',
  'broker',
];

function makeState(iso3 = 'USA', overrides = {}) {
  const st = createCountryState(iso3, makeRng(12345));
  Object.assign(st, overrides);
  return st;
}

describe('mood.js MOOD_KEYS contract', () => {
  it('exports the exact 16 MOOD_KEYS matching icons_moods.png', () => {
    assert.equal(MOOD_KEYS.length, 16);
    assert.deepEqual([...MOOD_KEYS], EXPECTED_MOOD_KEYS);
  });
});

describe('computeOfficialMoods', () => {
  it('returns valid mood and non-Chinese i18n reasonKey for all 6 officials', () => {
    const st = makeState('JPN');
    const moods = computeOfficialMoods(st, { year: 2010 });

    assert.deepEqual(Object.keys(moods).sort(), [...OFFICIAL_ROLES].sort());
    for (const role of OFFICIAL_ROLES) {
      assert.ok(MOOD_KEYS.includes(moods[role].mood), `${role} mood invalid: ${moods[role].mood}`);
      assert.equal(typeof moods[role].reasonKey, 'string');
      assert.ok(moods[role].reasonKey.startsWith('mood.reason.'), `${role} reasonKey must be i18n key`);
      assert.ok(!/[\u4e00-\u9fff]/.test(moods[role].reasonKey), 'no hardcoded Chinese UI strings');
    }
  });

  it('sets finance mood to crash_shock or sad on bankruptcy / severe debt', () => {
    const stFlag = makeState('GRC', { treasury: 15, cumulativeDebt: 160, bankruptCount: 1 });
    stFlag.flags.add('bankrupt');
    const moodsFlag = computeOfficialMoods(stFlag, { year: 2015 });
    assert.ok(['crash_shock', 'sad'].includes(moodsFlag.finance.mood));

    const stHighDebt = makeState('ITA', { treasury: 5, cumulativeDebt: 240, bankruptCount: 2 });
    const moodsDebt = computeOfficialMoods(stHighDebt, { year: 2020 });
    assert.ok(['crash_shock', 'sad'].includes(moodsDebt.finance.mood));

    const stCleared = makeState('ITA', { treasury: 15, cumulativeDebt: 0, bankruptCount: 2, economy: 60 });
    const moodsCleared = computeOfficialMoods(stCleared, { year: 2045 });
    assert.equal(moodsCleared.finance.mood, 'nervous');

    const stBoom = makeState('NOR', { treasury: 180, cumulativeDebt: 10, economy: 85 });
    const moodsBoom = computeOfficialMoods(stBoom, { year: 2025 });
    assert.equal(moodsBoom.finance.mood, 'rich_smug');
  });

  it('sets broker mood to scheme/rich_smug on high swissFund without leak, and nervous on high secretLedger or leak', () => {
    const stScheme = makeState('SGP', { swissFund: 35, secretLedger: [{ id: 'deal_1' }] });
    const moodsScheme = computeOfficialMoods(stScheme, { year: 2030 });
    assert.ok(['scheme', 'rich_smug'].includes(moodsScheme.broker.mood));

    const stSmug = makeState('CHE', { swissFund: 75, secretLedger: [] });
    const moodsSmug = computeOfficialMoods(stSmug, { year: 2030 });
    assert.ok(['scheme', 'rich_smug'].includes(moodsSmug.broker.mood));

    const stHighLedger = makeState('SGP', {
      swissFund: 60,
      secretLedger: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
    });
    const moodsLedger = computeOfficialMoods(stHighLedger, { year: 2030 });
    assert.equal(moodsLedger.broker.mood, 'nervous');

    const stLeaked = makeState('SGP', { swissFund: 60, secretLedger: [{ id: 'a' }], lastScandalYear: 2030 });
    stLeaked.flags.add('scandal_exposed');
    const moodsLeaked = computeOfficialMoods(stLeaked, { year: 2031 });
    assert.equal(moodsLeaked.broker.mood, 'nervous');
  });

  it('sets tech mood to hyped_tech on high tech or breakthrough', () => {
    const stHighTech = makeState('KOR', { tech: 96, singularityTrack: 'agi', singularityMult: 4 });
    const moodsHighTech = computeOfficialMoods(stHighTech, { year: 2055 });
    assert.equal(moodsHighTech.tech.mood, 'hyped_tech');

    const stTrack = makeState('EST', { tech: 75 });
    stTrack.techLevels.ai = 5;
    const moodsTrack = computeOfficialMoods(stTrack, { year: 2045 });
    assert.equal(moodsTrack.tech.mood, 'hyped_tech');

    for (const wonderKey of ['ai_overlord', 'immortality', 'agi_dominance', 'superhuman_legion']) {
      const stWonder = makeState('JPN', { tech: 50, singularityTrack: null, singularityMult: 1 });
      stWonder.wonders.add(wonderKey);
      const moodsWonder = computeOfficialMoods(stWonder, { year: 2050 });
      assert.equal(moodsWonder.tech.mood, 'hyped_tech', `Expected hyped_tech for wonder ${wonderKey}`);
    }
  });

  it('reacts cleanly to nuclear winter, pandemic, low liberty, and war for military/diplomacy/interior', () => {
    const stCrisis = makeState('FRA', { liberty: 18, stability: 15, ecology: 20, prestige: 20 });
    stCrisis.flags.add('pandemic');
    stCrisis.flags.add('at_war');
    const moods = computeOfficialMoods(stCrisis, { year: 2040, globalNuclearWinter: 60, atWar: true });

    assert.equal(moods.military.mood, 'radiation');
    assert.equal(moods.interior.mood, 'sick_mask');
    assert.equal(moods.diplomacy.mood, 'crash_shock');
  });
});

describe('computePublicMoodGrid', () => {
  it('always returns exact 100-cell grid and integer breakdown summing to 100 across 50 extreme combined states', () => {
    const rng = makeRng(2026);
    const extremeStates = [];

    // 1. All 0 state
    extremeStates.push({
      st: makeState('TUV', {
        economy: 0,
        happiness: 0,
        liberty: 0,
        stability: 0,
        tech: 0,
        military: 0,
        prestige: 0,
        ecology: 0,
        treasury: 0,
        cumulativeDebt: 0,
        bankruptCount: 0,
        swissFund: 0,
      }),
      ctx: { year: 2030, globalNuclearWinter: 0 },
    });

    // 2. All 100 state
    extremeStates.push({
      st: makeState('USA', {
        economy: 100,
        happiness: 100,
        liberty: 100,
        stability: 100,
        tech: 100,
        military: 100,
        prestige: 100,
        ecology: 100,
        treasury: 300,
        cumulativeDebt: 0,
        bankruptCount: 0,
      }),
      ctx: { year: 2080, globalNuclearWinter: 0 },
    });

    // 3. Nuclear winter
    extremeStates.push({
      st: makeState('RUS', {
        economy: 12,
        happiness: 8,
        liberty: 10,
        stability: 14,
        tech: 55,
        ecology: 0,
      }),
      ctx: { year: 2065, globalNuclearWinter: 95, nuked: true },
    });

    // 4. Pandemic
    const stPandemic = makeState('BRA', {
      economy: 35,
      happiness: 25,
      liberty: 40,
      stability: 30,
      ecology: 18,
    });
    stPandemic.flags.add('pandemic');
    extremeStates.push({
      st: stPandemic,
      ctx: { year: 2035, pandemic: true },
    });

    // 5. Bankrupt + high happiness paradox
    const stBankruptHappy = makeState('ARG', {
      economy: 15,
      happiness: 92,
      liberty: 75,
      stability: 22,
      treasury: 0,
      cumulativeDebt: 260,
      bankruptCount: 3,
    });
    stBankruptHappy.flags.add('bankrupt');
    stBankruptHappy.flags.add('imf_restructured');
    extremeStates.push({
      st: stBankruptHappy,
      ctx: { year: 2042 },
    });

    // 6..50: 45 randomized extreme / boundary combinations
    for (let i = 0; i < 45; i++) {
      const pickExtreme = (max = 100) => {
        const r = rng.next();
        if (r < 0.25) return 0;
        if (r < 0.5) return max;
        if (r < 0.75) return rng.int(1, 15);
        return rng.int(max - 15, max);
      };
      const st = makeState('IND', {
        economy: pickExtreme(100),
        happiness: pickExtreme(100),
        liberty: pickExtreme(100),
        stability: pickExtreme(100),
        tech: pickExtreme(200),
        military: pickExtreme(100),
        prestige: pickExtreme(100),
        ecology: pickExtreme(100),
        treasury: rng.chance(0.3) ? 0 : rng.int(1, 300),
        cumulativeDebt: rng.chance(0.3) ? rng.int(180, 400) : rng.int(0, 60),
        bankruptCount: rng.chance(0.3) ? rng.int(1, 4) : 0,
        singularityTrack: rng.chance(0.2) ? 'agi' : null,
      });
      if (rng.chance(0.25)) st.flags.add('bankrupt');
      if (rng.chance(0.25)) st.flags.add('pandemic');
      if (rng.chance(0.25)) st.flags.add('at_war');
      if (rng.chance(0.25)) st.flags.add('protest_votes_active');
      if (rng.chance(0.25)) st.flags.add('underground_revolt_active');

      extremeStates.push({
        st,
        ctx: {
          year: rng.int(2000, 2100),
          globalNuclearWinter: rng.chance(0.25) ? rng.int(40, 100) : 0,
          atWar: rng.chance(0.25),
          pandemic: rng.chance(0.25),
        },
      });
    }

    assert.equal(extremeStates.length, 50);

    for (let idx = 0; idx < extremeStates.length; idx++) {
      const { st, ctx } = extremeStates[idx];
      const { breakdown, grid100 } = computePublicMoodGrid(st, ctx);

      assert.equal(grid100.length, 100, `case ${idx} grid100.length !== 100`);
      assert.ok(
        breakdown.length >= 6 && breakdown.length <= 8,
        `case ${idx} breakdown.length=${breakdown.length} outside [6, 8]`,
      );

      let pctSum = 0;
      const expectedCounts = {};
      for (const item of breakdown) {
        assert.ok(MOOD_KEYS.includes(item.mood), `case ${idx} invalid mood ${item.mood}`);
        assert.ok(Number.isInteger(item.pct) && item.pct >= 0, `case ${idx} invalid pct ${item.pct}`);
        pctSum += item.pct;
        if (item.pct > 0) {
          expectedCounts[item.mood] = (expectedCounts[item.mood] || 0) + item.pct;
        }
      }
      assert.equal(pctSum, 100, `case ${idx} breakdown pct sum !== 100`);

      const actualCounts = {};
      for (const cell of grid100) {
        assert.ok(MOOD_KEYS.includes(cell), `case ${idx} invalid grid100 cell ${cell}`);
        actualCounts[cell] = (actualCounts[cell] || 0) + 1;
      }
      assert.deepEqual(actualCounts, expectedCounts, `case ${idx} grid100 counts mismatch breakdown`);
      for (const item of breakdown) {
        assert.equal(actualCounts[item.mood] || 0, item.pct, `case ${idx} mood ${item.mood} count mismatch`);
      }

      // Verify grid100 clusters identical moods into contiguous runs
      const seenClosed = new Set();
      let prevCell = null;
      for (const cell of grid100) {
        if (cell !== prevCell) {
          assert.ok(!seenClosed.has(cell), `case ${idx} grid100 mood ${cell} is fragmented`);
          if (prevCell !== null) seenClosed.add(prevCell);
          prevCell = cell;
        }
      }
    }
  });

  it('produces responsive mood distributions for nuclear winter, pandemic, and boom states', () => {
    const winter = computePublicMoodGrid(
      makeState('DEU', { economy: 20, happiness: 15, ecology: 5, stability: 25 }),
      { year: 2070, globalNuclearWinter: 80 },
    );
    const radEntry = winter.breakdown.find((x) => x.mood === 'radiation');
    assert.ok(radEntry && radEntry.pct > 0, 'nuclear winter should include radiation mood');

    const stFlu = makeState('ESP', { economy: 45, happiness: 35, ecology: 20 });
    stFlu.flags.add('pandemic');
    const pandemic = computePublicMoodGrid(stFlu, { year: 2032, pandemic: true });
    const maskEntry = pandemic.breakdown.find((x) => x.mood === 'sick_mask');
    assert.ok(maskEntry && maskEntry.pct > 0, 'pandemic should include sick_mask mood');

    const stBoom = makeState('SGP', { economy: 95, happiness: 90, liberty: 85, stability: 90, tech: 130 });
    const boom = computePublicMoodGrid(stBoom, { year: 2050 });
    const positivePct = boom.breakdown
      .filter((x) => ['ecstatic', 'happy', 'hyped_tech', 'calm'].includes(x.mood))
      .reduce((acc, x) => acc + x.pct, 0);
    assert.ok(positivePct >= 60, `boom state positivePct=${positivePct} should dominate`);
  });
});
