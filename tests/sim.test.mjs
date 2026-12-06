import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { createWorldState } from '../js/engine/world_sim.js';
import { autoMaintainPolicies } from '../js/engine/auto_agent.js';
import {
  createCountryState,
  switchPolicy,
  spendSwissFund,
  getSwissCooldownRemaining,
  stepCountryYear,
  getPendingInertiaHints,
  addInertia,
  applyEffects,
  computeScandalLeakProb,
  computeScandalLeakScale,
  computeScandalLeakPenalty,
  SWISS_COOLDOWN_YEARS,
  serializeCountryState,
  restoreCountryState,
  updateRankTelemetry,
  recordHighlight,
  WORLD_VAULT_MIN_STREAK,
  TAX_HAVEN_FLIGHT_MIN_STREAK,
  UBI_POLICY_COST,
  canEnactUbi,
  enactUbiPolicy,
  RUSH_PROJECT_COST,
  getRushCooldownRemaining,
  canAccelerateSecretProject,
  accelerateSecretProject,
  getTechUpgradeCost,
  getTechCostDiscount,
  getTechTrackSum,
} from '../js/engine/sim.js';

function makeWorldCtx(overrides = {}) {
  return {
    year: 2030,
    frontierPerCapita: 80_000,
    globalNuclearWinter: 0,
    powerRank: 25,
    prosperityRank: 25,
    ...overrides,
  };
}

describe('sim.js country state initialization and 193-nation safety', () => {
  it('rejects non-UN entities and initializes all 193 UN nations without NaN or Infinity', () => {
    for (const forbidden of ['TWN', 'HKG', 'PSE', 'VAT', 'XKX']) {
      assert.throws(() => createCountryState(forbidden, makeRng(1)));
    }

    const rng = makeRng(42);
    for (const c of COUNTRIES_193) {
      const st = createCountryState(c.iso3, rng);
      assert.equal(st.iso3, c.iso3);
      assert.equal(st.year, 2000);
      assert.equal(st.dead, false);
      assert.ok(Number.isFinite(st.pop) && st.pop > 0, `${c.iso3} invalid pop`);
      assert.ok(Number.isFinite(st.gdp) && st.gdp > 0, `${c.iso3} invalid gdp`);
      assert.ok(Number.isFinite(st.treasury) && st.treasury >= 60 && st.treasury <= 140, `${c.iso3} treasury=${st.treasury}`);
      assert.ok(Number.isInteger(st.pc) && st.pc >= 0 && st.pc <= 10);
      assert.ok(Number.isFinite(st.swissFund) && st.swissFund >= 0 && st.swissFund <= 999);
      assert.ok(st.initPowerRank >= 1 && st.initPowerRank <= 193);
      assert.ok(st.initProsperityRank >= 1 && st.initProsperityRank <= 193);
      assert.ok(st.flags instanceof Set);
      assert.ok(st.wonders instanceof Set);
      assert.ok(st.onceFired instanceof Set);
      assert.ok(Array.isArray(st.secretLedger));
      assert.ok(Array.isArray(st.inertiaQueue));
      assert.equal(st.warsFought, 0);
      assert.equal(st.annexedCount, 0);
      for (const k of ['economy', 'happiness', 'liberty', 'stability', 'tech', 'military', 'prestige', 'ecology']) {
        assert.ok(Number.isFinite(st[k]) && st[k] >= 0 && st[k] <= 100, `${c.iso3}.${k}=${st[k]}`);
      }
      for (const fVal of Object.values(st.factions)) {
        assert.ok(Number.isFinite(fVal) && fVal >= 0 && fVal <= 100);
      }
    }

    const tuv = createCountryState('TUV', makeRng(7));
    assert.equal(tuv.seaLevelRisk, true);
    assert.equal(tuv.isEstimated, true);
    assert.ok(tuv.pop > 0 && tuv.gdp > 0);

    for (const estIso of ['CUB', 'ERI', 'PRK', 'LIE', 'MCO', 'SSD', 'VEN', 'YEM']) {
      const est = createCountryState(estIso, makeRng(9));
      assert.equal(est.isEstimated, true);
      assert.ok(Number.isFinite(est.gdp / est.pop) && est.gdp > 0);
    }
  });
});

describe('sim.js policy hard constraints', () => {
  it('enforces PC costs, 2-year diplo cooldown, small-nation regime discount (blocked in Top 10), and secretProject reset', () => {
    const isl = createCountryState('ISL', makeRng(11));
    isl.pc = 10;
    const budgetRes = switchPolicy(isl, 'budgetFocus', 'industry');
    assert.equal(budgetRes.ok, true);
    assert.equal(isl.pc, 9);
    assert.equal(isl.policies.budgetFocus, 'industry');

    // Same policy is rejected
    assert.equal(switchPolicy(isl, 'budgetFocus', 'industry').ok, false);

    // Diplo stance: 2 PC + 2-year cooldown
    const diplo1 = switchPolicy(isl, 'diploStance', 'ally_bloc');
    assert.equal(diplo1.ok, true);
    assert.equal(isl.pc, 7);
    assert.equal(isl.diploCooldownUntil, 2002);

    const diploBlockedSameYear = switchPolicy(isl, 'diploStance', 'isolation');
    assert.equal(diploBlockedSameYear.ok, false);
    assert.equal(diploBlockedSameYear.reason, 'cooldown');

    isl.year = 2001;
    const diploBlockedYear1 = switchPolicy(isl, 'diploStance', 'isolation');
    assert.equal(diploBlockedYear1.ok, false);
    assert.equal(diploBlockedYear1.reason, 'cooldown');

    isl.year = 2002;
    const diploAllowed = switchPolicy(isl, 'diploStance', 'isolation');
    assert.equal(diploAllowed.ok, true);
    assert.equal(isl.pc, 5);

    // ISL (< 15M pop, non-top-10) regime switch costs 4 PC and imposes 3-year pain
    const islRegime = switchPolicy(isl, 'regimeTrack', 'technocracy');
    assert.equal(islRegime.ok, true);
    assert.equal(isl.pc, 1);
    assert.equal(isl.regimePainUntil, 2005);
    assert.equal(isl.regimePainYearsRemaining, 3);

    // USA (>= 15M pop) regime switch costs 5 PC
    const usa = createCountryState('USA', makeRng(12));
    usa.pc = 5;
    const usaRegime = switchPolicy(usa, 'regimeTrack', 'technocracy');
    assert.equal(usaRegime.ok, true);
    assert.equal(usa.pc, 0);
    assert.equal(usa.regimePainUntil, 2003);
    assert.equal(usa.regimePainYearsRemaining, 3);

    // Top 10 removes small-nation discount (SGP at powerRank <= 10 pays 5 PC, fails with 4 PC)
    const sgp = createCountryState('SGP', makeRng(13));
    sgp.powerRank = 5;
    sgp.pc = 4;
    const sgpDenied = switchPolicy(sgp, 'regimeTrack', 'parliament');
    assert.equal(sgpDenied.ok, false);
    assert.equal(sgpDenied.reason, 'insufficient_pc');
    sgp.pc = 5;
    assert.equal(switchPolicy(sgp, 'regimeTrack', 'parliament').ok, true);
    assert.equal(sgp.pc, 0);

    // secretProject: era lock, tech gate, already_completed guard, and zeroing secretProgress on switch
    usa.pc = 10;
    usa.year = 2025;
    usa.secretProgress = 42;
    const usaLedgerBefore = usa.secretLedger.length;
    const nukeAlreadyOwned = switchPolicy(usa, 'secretProject', 'nuke');
    assert.equal(nukeAlreadyOwned.ok, false);
    assert.equal(nukeAlreadyOwned.reason, 'already_completed');
    assert.equal(usa.pc, 10);
    assert.equal(usa.secretLedger.length, usaLedgerBefore);
    assert.equal(usa.secretProgress, 42);

    const techState = createCountryState('JPN', makeRng(14));
    techState.pc = 10;
    techState.year = 2025;
    techState.techLevels.space = 3;
    const lockedEra = switchPolicy(techState, 'secretProject', 'space_elevator');
    assert.equal(lockedEra.ok, false);
    assert.equal(lockedEra.reason, 'era_locked');

    // Era 2 Wave 2 gating (#5): space_elevator stays locked through 2033, unlocks in 2034
    techState.year = 2033;
    const lockedWave2 = switchPolicy(techState, 'secretProject', 'space_elevator');
    assert.equal(lockedWave2.ok, false);
    assert.equal(lockedWave2.reason, 'era_locked');

    techState.year = 2034;
    techState.techLevels.biotech = 3;
    assert.equal(switchPolicy(techState, 'secretProject', 'space_elevator').ok, true);
    techState.secretProgress = 65;
    assert.equal(switchPolicy(techState, 'secretProject', 'immortality').ok, true);
    assert.equal(techState.secretProgress, 0);
    assert.equal(techState.policies.secretProject, 'immortality');

    // Completed wonder cannot be re-selected
    techState.wonders.add('space_elevator');
    techState.pc = 8;
    techState.secretProgress = 30;
    const wonderAlreadyOwned = switchPolicy(techState, 'secretProject', 'space_elevator');
    assert.equal(wonderAlreadyOwned.ok, false);
    assert.equal(wonderAlreadyOwned.reason, 'already_completed');
    assert.equal(techState.pc, 8);
    assert.equal(techState.secretProgress, 30);
    assert.equal(techState.policies.secretProject, 'immortality');
  });

  it('applies regime transition pain for exactly 3 consecutive years (and after coup_reset) with 0 pain in year 4', () => {
    const baseline = createCountryState('FRA', makeRng(15));
    baseline.policies.regimeTrack = 'technocracy';
    baseline.regimePainYearsRemaining = 0;
    baseline.cumulativeDebt = 0;

    const switched = createCountryState('FRA', makeRng(15));
    switched.cumulativeDebt = 0;
    switched.pc = 10;
    const sw = switchPolicy(switched, 'regimeTrack', 'technocracy');
    assert.equal(sw.ok, true);
    assert.equal(switched.regimePainYearsRemaining, 3);

    // Step 4 consecutive years: 2001, 2002, 2003 (pain active), 2004 (no pain)
    const deltasVsBaseline = [];
    for (let y = 2001; y <= 2004; y++) {
      // Align dynamic state before each step except pain counter to isolate exact per-year pain delta
      switched.stability = baseline.stability;
      switched.happiness = baseline.happiness;
      switched.treasury = baseline.treasury;
      switched.cumulativeDebt = baseline.cumulativeDebt;
      switched.economy = baseline.economy;
      switched.tech = baseline.tech;

      stepCountryYear(baseline, makeWorldCtx({ year: y, powerRank: 20 }));
      stepCountryYear(switched, makeWorldCtx({ year: y, powerRank: 20 }));

      deltasVsBaseline.push({
        year: y,
        remainingAfter: switched.regimePainYearsRemaining,
        stabilityDiff: Number((switched.stability - baseline.stability).toFixed(4)),
        happinessDiff: Number((switched.happiness - baseline.happiness).toFixed(4)),
        treasuryDiff: Number((switched.treasury - baseline.treasury).toFixed(4)),
      });
    }

    assert.equal(deltasVsBaseline[0].remainingAfter, 2);
    assert.equal(deltasVsBaseline[1].remainingAfter, 1);
    assert.equal(deltasVsBaseline[2].remainingAfter, 0);
    assert.equal(deltasVsBaseline[3].remainingAfter, 0);

    // Years 1..3 each apply 1/3 of technocracy.transitionPainDeltas ({ stability: -4, happiness: -3, treasury: -4 })
    const totalStab = deltasVsBaseline.slice(0, 3).reduce((acc, d) => acc + d.stabilityDiff, 0);
    const totalHappy = deltasVsBaseline.slice(0, 3).reduce((acc, d) => acc + d.happinessDiff, 0);
    const totalTreas = deltasVsBaseline.slice(0, 3).reduce((acc, d) => acc + d.treasuryDiff, 0);
    assert.ok(Math.abs(totalStab - (-4)) < 0.01, `expected cumulative stability pain -4, got ${totalStab}`);
    assert.ok(Math.abs(totalHappy - (-3)) < 0.01, `expected cumulative happiness pain -3, got ${totalHappy}`);
    assert.ok(Math.abs(totalTreas - (-4)) < 0.05, `expected cumulative treasury pain -4, got ${totalTreas}`);

    // Year 4 applies zero transition pain
    assert.equal(deltasVsBaseline[3].stabilityDiff, 0);
    assert.equal(deltasVsBaseline[3].happinessDiff, 0);
    assert.equal(deltasVsBaseline[3].treasuryDiff, 0);

    // Coup reset also grants exact 3 full years of transition pain on subsequent steps
    const coupSt = createCountryState('BRA', makeRng(16));
    coupSt.year = 2030;
    coupSt.activeUltimatums.hawks = { issuedYear: 2028, deadlineYear: 2030 };
    coupSt.factions.hawks = 10;
    stepCountryYear(coupSt, makeWorldCtx({ year: 2031 }));
    assert.equal(coupSt.policies.regimeTrack, 'strongman');
    assert.equal(coupSt.regimePainYearsRemaining, 3);
    stepCountryYear(coupSt, makeWorldCtx({ year: 2032 }));
    assert.equal(coupSt.regimePainYearsRemaining, 2);
    stepCountryYear(coupSt, makeWorldCtx({ year: 2033 }));
    assert.equal(coupSt.regimePainYearsRemaining, 1);
    stepCountryYear(coupSt, makeWorldCtx({ year: 2034 }));
    assert.equal(coupSt.regimePainYearsRemaining, 0);
  });
});

describe('sim.js catch-up GDP growth and per-capita cap', () => {
  it('grants catch-up bonus below frontier, zeroes it at frontier, and enforces 1.6x cap for TUV and SGP', () => {
    const frontier = 80_000;

    // TUV starts far below frontier -> positive catch-up bonus
    const tuv = createCountryState('TUV', makeRng(21));
    tuv.year = 2030;
    tuv.tech = 105;
    tuv.stability = 85;
    tuv.economy = 80;
    const stepTuvBelow = stepCountryYear(tuv, makeWorldCtx({ year: 2031, frontierPerCapita: frontier, powerRank: 180 }));
    assert.equal(stepTuvBelow.dead, false);
    assert.ok(tuv.lastCatchupBonus > 0, `expected TUV catch-up bonus > 0, got ${tuv.lastCatchupBonus}`);
    assert.ok(tuv.gdp / tuv.pop <= frontier * 1.6);

    // SGP & TUV at or above frontier -> catchupBonus === 0 and strict 1.6x ceiling holds
    const sgp = createCountryState('SGP', makeRng(22));
    sgp.year = 2035;
    sgp.tech = 135;
    sgp.economy = 95;
    sgp.stability = 95;
    sgp.gdp = sgp.pop * frontier * 1.1;

    tuv.gdp = tuv.pop * frontier * 1.05;

    for (let y = 2036; y <= 2075; y++) {
      stepCountryYear(sgp, makeWorldCtx({ year: y, frontierPerCapita: frontier, powerRank: 20 }));
      assert.equal(sgp.lastCatchupBonus, 0, `SGP catchupBonus must be 0 at/above frontier (year ${y})`);
      assert.ok(
        sgp.gdp / sgp.pop <= frontier * 1.6,
        `SGP per-capita ${sgp.gdp / sgp.pop} exceeded 1.6x frontier ${frontier * 1.6}`,
      );

      if (y < 2070) {
        stepCountryYear(tuv, makeWorldCtx({ year: y, frontierPerCapita: frontier, powerRank: 170 }));
        assert.equal(tuv.lastCatchupBonus, 0, `TUV catchupBonus must be 0 at/above frontier (year ${y})`);
        assert.ok(
          tuv.gdp / tuv.pop <= frontier * 1.6,
          `TUV per-capita ${tuv.gdp / tuv.pop} exceeded 1.6x frontier ${frontier * 1.6}`,
        );
      }
    }
  });
});

describe('sim.js normalized treasury, debt ratio, and recoverable bankruptcy', () => {
  it('triggers recoverable bankruptcy on 3 consecutive years with debtRatio > 1.8 without killing state', () => {
    const st = createCountryState('ARG', makeRng(31));
    st.year = 2030;
    st.treasury = 5;
    st.cumulativeDebt = 210; // debtRatio = 2.1 > 1.8

    const r1 = stepCountryYear(st, makeWorldCtx({ year: 2031 }));
    assert.equal(r1.bankrupt, false);
    assert.equal(st.debtHighStreak, 1);

    const r2 = stepCountryYear(st, makeWorldCtx({ year: 2032 }));
    assert.equal(r2.bankrupt, false);
    assert.equal(st.debtHighStreak, 2);

    const r3 = stepCountryYear(st, makeWorldCtx({ year: 2033 }));
    assert.equal(r3.bankrupt, true);
    assert.equal(r3.dead, false);
    assert.equal(st.dead, false);
    assert.equal(st.bankruptCount, 1);
    assert.equal(st.debtHighStreak, 0);
    assert.ok(st.cumulativeDebt < 100, `IMF restructuring should lower debt < 100, got ${st.cumulativeDebt}`);
    assert.ok(st.treasury >= 15);
  });
});

describe('sim.js black-money isolation and secretLedger leak scaling', () => {
  it('prevents transferring swissFund to treasury, logs every spend to secretLedger, and increases leak chance', () => {
    const st = createCountryState('CHE', makeRng(41));
    st.swissFund = 100;
    const initialTreasury = st.treasury;

    assert.equal(computeScandalLeakProb(st), 0);

    const fail = spendSwissFund(st, 150, 'bribe.impossible');
    assert.equal(fail.ok, false);
    assert.equal(st.swissFund, 100);
    assert.equal(st.secretLedger.length, 0);

    assert.equal(st.swissCooldownUntil, 0);
    assert.equal(getSwissCooldownRemaining(st), 0);
    assert.equal(getSwissCooldownRemaining(null), 0);

    const firstSpend = spendSwissFund(st, 20, 'bribe.hawks');
    assert.equal(firstSpend.ok, true);
    assert.equal(firstSpend.cooldownUntil, 2000 + SWISS_COOLDOWN_YEARS);
    assert.equal(st.swissCooldownUntil, 2002);
    assert.equal(getSwissCooldownRemaining(st), 2);
    assert.equal(st.swissFund, 80);
    assert.equal(st.treasury, initialTreasury);
    assert.equal(st.secretLedger.length, 1);
    assert.equal(st.secretLedger[0].reasonKey, 'bribe.hawks');

    // Cooldown refuses back-to-back spends in year 2000 and 2001 without touching balance or ledger
    const cdSameYear = spendSwissFund(st, 15, 'bribe.blocked_0');
    assert.equal(cdSameYear.ok, false);
    assert.equal(cdSameYear.reason, 'swiss_cooldown');
    assert.equal(cdSameYear.cooldownRemaining, 2);
    assert.equal(st.swissFund, 80);
    assert.equal(st.secretLedger.length, 1);

    st.year = 2001;
    assert.equal(getSwissCooldownRemaining(st), 1);
    const cdNextYear = spendSwissFund(st, 15, 'bribe.blocked_1');
    assert.equal(cdNextYear.ok, false);
    assert.equal(cdNextYear.reason, 'swiss_cooldown');
    assert.equal(cdNextYear.cooldownRemaining, 1);
    assert.equal(st.swissFund, 80);
    assert.equal(st.secretLedger.length, 1);

    const prob1 = computeScandalLeakProb(st);
    assert.ok(prob1 > 0);

    st.year = 2002;
    assert.equal(getSwissCooldownRemaining(st), 0);
    assert.equal(spendSwissFund(st, 15, 'bribe.media').ok, true);
    st.year = 2004;
    assert.equal(spendSwissFund(st, 15, 'bribe.audit').ok, true);
    st.year = 2006;
    assert.equal(spendSwissFund(st, 15, 'bribe.union').ok, true);
    assert.equal(st.swissFund, 35);
    assert.equal(st.treasury, initialTreasury);
    assert.equal(st.secretLedger.length, 4);

    // Serialize/restore preserves swissCooldownUntil and safely defaults legacy missing field to 0
    const restored = restoreCountryState(serializeCountryState(st));
    assert.equal(restored.swissCooldownUntil, 2008);
    const legacySnap = serializeCountryState(st);
    delete legacySnap.swissCooldownUntil;
    assert.equal(restoreCountryState(legacySnap).swissCooldownUntil, 0);

    const prob4 = computeScandalLeakProb(st);
    assert.ok(prob4 > prob1, `leak probability must increase monotonically (${prob4} > ${prob1})`);

    // Monte Carlo check: 0 entries -> 0 leaks; 5 entries -> significantly more leaks than 1 entry
    let leaks0 = 0;
    let leaks1 = 0;
    let leaks5 = 0;
    for (let i = 1; i <= 250; i++) {
      const s0 = createCountryState('FRA', makeRng(i));
      s0.year = 2030;
      if (stepCountryYear(s0, makeWorldCtx({ year: 2031 })).scandalLeaked) leaks0 += 1;

      const s1 = createCountryState('FRA', makeRng(i));
      s1.year = 2030;
      s1.swissFund = 200;
      spendSwissFund(s1, 10, 'bribe.1');
      if (stepCountryYear(s1, makeWorldCtx({ year: 2031 })).scandalLeaked) leaks1 += 1;

      const s5 = createCountryState('FRA', makeRng(i));
      s5.swissFund = 200;
      for (let k = 0; k < 5; k++) {
        s5.year = 2022 + k * 2;
        assert.equal(spendSwissFund(s5, 10, `bribe.${k}`).ok, true);
      }
      assert.equal(s5.year, 2030);
      if (stepCountryYear(s5, makeWorldCtx({ year: 2031 })).scandalLeaked) leaks5 += 1;
    }
    assert.equal(leaks0, 0);
    assert.ok(leaks5 > leaks1 && leaks1 > 0, `expected leaks5 (${leaks5}) > leaks1 (${leaks1}) > 0`);
  });

  it('scales scandal leak penalty monotonically with secretLedger length and caps at 2.0x', () => {
    assert.equal(computeScandalLeakScale(0), 1.0);
    assert.equal(computeScandalLeakScale(1), 1.0);
    assert.equal(computeScandalLeakScale(2), 1.25);
    assert.equal(computeScandalLeakScale(3), 1.5);
    assert.equal(computeScandalLeakScale(4), 1.75);
    assert.equal(computeScandalLeakScale(5), 2.0);
    assert.equal(computeScandalLeakScale(12), 2.0);

    assert.deepEqual(computeScandalLeakPenalty(1), { prestige: -6, stability: -5, happiness: -4 });
    assert.deepEqual(computeScandalLeakPenalty(2), { prestige: -8, stability: -6, happiness: -5 });
    assert.deepEqual(computeScandalLeakPenalty(3), { prestige: -9, stability: -8, happiness: -6 });
    assert.deepEqual(computeScandalLeakPenalty(4), { prestige: -11, stability: -9, happiness: -7 });
    assert.deepEqual(computeScandalLeakPenalty(5), { prestige: -12, stability: -10, happiness: -8 });
    assert.deepEqual(computeScandalLeakPenalty(9), { prestige: -12, stability: -10, happiness: -8 });

    // Live stepCountryYear comparison on identical seed where both ledger=1, ledger=5, ledger=9 leak
    let testedSeed = null;
    for (let seed = 1; seed <= 200; seed++) {
      const mkState = (entries) => {
        const s = createCountryState('FRA', makeRng(seed));
        s.year = 2030;
        s.prestige = 70;
        s.stability = 70;
        s.happiness = 70;
        s.liberty = 80;
        for (let k = 0; k < entries; k++) {
          s.secretLedger.push({ year: 2010 + k * 2, amount: 8, kind: 'bribe', type: 'bribe', reasonKey: `b.${k}` });
        }
        return s;
      };
      const s0 = mkState(0);
      const s1 = mkState(1);
      const s5 = mkState(5);
      const s9 = mkState(9);
      const ctx = makeWorldCtx({ year: 2031 });
      const r0 = stepCountryYear(s0, ctx);
      const r1 = stepCountryYear(s1, ctx);
      const r5 = stepCountryYear(s5, ctx);
      const r9 = stepCountryYear(s9, ctx);
      if (!r0.scandalLeaked && r1.scandalLeaked && r5.scandalLeaked && r9.scandalLeaked) {
        testedSeed = seed;
        assert.equal(Number((s1.prestige - s0.prestige).toFixed(4)), -6);
        assert.equal(Number((s1.stability - s0.stability).toFixed(4)), -5);
        assert.equal(Number((s1.happiness - s0.happiness).toFixed(4)), -4);
        assert.equal(Number((s5.prestige - s0.prestige).toFixed(4)), -12);
        assert.equal(Number((s5.stability - s0.stability).toFixed(4)), -10);
        assert.equal(Number((s5.happiness - s0.happiness).toFixed(4)), -8);
        assert.equal(s9.prestige, s5.prestige);
        assert.equal(s9.stability, s5.stability);
        assert.equal(s9.happiness, s5.happiness);
        const log5 = s5.historyLog.find((e) => e.kind === 'scandal_leak');
        assert.equal(log5.scale, 2.0);
        assert.deepEqual(log5.penalty, { prestige: -12, stability: -10, happiness: -8 });
        break;
      }
    }
    assert.ok(testedSeed !== null, 'expected at least one seed triggering scandal leak for ledger 1, 5, and 9');
  });
});

describe('sim.js orthogonal liberty < 25 redline and Top 10 endogenous brake', () => {
  it('triggers underground_revolt_active when liberty < 25 even if happiness === 100', () => {
    const st = createCountryState('SGP', makeRng(51));
    st.year = 2030;
    st.happiness = 100;
    st.liberty = 18;
    st.stability = 80;

    stepCountryYear(st, makeWorldCtx({ year: 2031 }));
    // Keep liberty < 25 and happiness === 100 on consecutive steps
    st.happiness = 100;
    st.liberty = 18;
    stepCountryYear(st, makeWorldCtx({ year: 2032 }));

    assert.equal(st.flags.has('underground_revolt_active'), true);
  });

  it('computes positive bureaucracyDrag for Top 10 powers and zero outside Top 10', () => {
    const usa = createCountryState('USA', makeRng(52));
    usa.year = 2030;
    stepCountryYear(usa, makeWorldCtx({ year: 2031, powerRank: 1 }));
    const dragRank1 = usa.bureaucracyDrag;
    assert.ok(dragRank1 > 0);

    stepCountryYear(usa, makeWorldCtx({ year: 2032, powerRank: 8 }));
    const dragRank8 = usa.bureaucracyDrag;
    assert.ok(dragRank8 > 0 && dragRank1 > dragRank8);

    stepCountryYear(usa, makeWorldCtx({ year: 2033, powerRank: 15 }));
    assert.equal(usa.bureaucracyDrag, 0);
  });
});

describe('sim.js InertiaQueue historical attribution and pending hints', () => {
  it('exposes pending hints in 2036 and triggers exact record with originYear 2034 in 2038', () => {
    const st = createCountryState('DEU', makeRng(61));
    st.year = 2034;

    addInertia(st, {
      targetYear: 2038,
      originYear: 2034,
      originKey: 'event.robot_boom',
      originTitle: 'event.robot_boom.title',
      deltas: { happiness: -10, stability: -8 },
      factionDeltas: { workers: -12 },
    });

    stepCountryYear(st, makeWorldCtx({ year: 2035 }));
    const r2036 = stepCountryYear(st, makeWorldCtx({ year: 2036 }));
    assert.equal(r2036.triggeredInertia.length, 0);

    const hints = getPendingInertiaHints(st);
    assert.equal(hints.happiness.netDelta, -10);
    assert.equal(hints.stability.netDelta, -8);
    assert.equal(hints.happiness.items.length, 1);
    assert.equal(hints.happiness.items[0].originYear, 2034);
    assert.equal(hints.happiness.items[0].originKey, 'event.robot_boom');

    const r2037 = stepCountryYear(st, makeWorldCtx({ year: 2037 }));
    assert.equal(r2037.triggeredInertia.length, 0);

    const happyBefore = st.happiness;
    const workersBefore = st.factions.workers;
    const r2038 = stepCountryYear(st, makeWorldCtx({ year: 2038 }));
    assert.equal(r2038.triggeredInertia.length, 1);
    assert.equal(r2038.triggeredInertia[0].originYear, 2034);
    assert.equal(r2038.triggeredInertia[0].originKey, 'event.robot_boom');
    assert.ok(st.happiness < happyBefore - 5);
    assert.ok(st.factions.workers < workersBefore - 5);

    const hintsAfter = getPendingInertiaHints(st);
    assert.equal(hintsAfter.happiness.items.length, 0);
    assert.equal(hintsAfter.happiness.netDelta, 0);
  });
});

describe('sim.js 2000-2026 zero annexation, seaLevelRisk survival, ultimatums, tech cap, and serialization', () => {
  it('never annexes or dissolves any nation during 2000-2026', () => {
    const st = createCountryState('POL', makeRng(71));
    st.year = 2024;
    st.military = 0;
    st.stability = 0;
    st.warsFought = 3;
    st.flags.add('at_war');

    const r2025 = stepCountryYear(st, makeWorldCtx({ year: 2025, annexed: true }));
    assert.equal(r2025.dead, false);
    assert.notEqual(r2025.deathReason, 'annexed');
    assert.equal(st.dead, false);

    const r2026 = stepCountryYear(st, makeWorldCtx({ year: 2026, annexed: true }));
    assert.equal(r2026.dead, false);

    const r2030 = stepCountryYear(st, makeWorldCtx({ year: 2030, annexed: true }));
    assert.equal(r2030.dead, true);
    assert.equal(r2030.deathReason, 'annexed');
  });

  it('submerges unprotected seaLevelRisk islands by 2070 and spares ones with cloud_nation / seawall / floating_city', () => {
    const doomed = createCountryState('TUV', makeRng(72));
    doomed.year = 2069;
    const res = stepCountryYear(doomed, makeWorldCtx({ year: 2070 }));
    assert.equal(res.dead, true);
    assert.equal(res.deathReason, 'submerged');

    for (const survivalFlag of ['cloud_nation', 'super_seawall', 'floating_city']) {
      const saved = createCountryState('MDV', makeRng(73));
      saved.year = 2069;
      saved.flags.add(survivalFlag);
      const savedRes = stepCountryYear(saved, makeWorldCtx({ year: 2070 }));
      assert.equal(savedRes.dead, false, `${survivalFlag} should save seaLevelRisk island`);
    }

    const wonderSaved = createCountryState('KIR', makeRng(74));
    wonderSaved.year = 2069;
    wonderSaved.wonders.add('space_elevator');
    assert.equal(stepCountryYear(wonderSaved, makeWorldCtx({ year: 2070 })).dead, false);
  });

  it('triggers faction ultimatums after 2 years < 20, unlocks tech up to 200 from 2026, and round-trips serialization', () => {
    const st = createCountryState('BRA', makeRng(75));
    st.year = 2024;
    applyEffects(st, { tech: 80 });
    assert.equal(st.tech, 100);

    st.year = 2026;
    applyEffects(st, { tech: 50 });
    assert.equal(st.tech, 150);

    st.factions.workers = 10;
    st.policies.regimeTrack = 'oligarchy';
    st.policies.budgetFocus = 'tax_haven';
    st.happiness = 15;
    const u1 = stepCountryYear(st, makeWorldCtx({ year: 2027 }));
    assert.equal(u1.triggeredUltimatums.includes('workers'), false);

    st.factions.workers = 12;
    const u2 = stepCountryYear(st, makeWorldCtx({ year: 2028 }));
    assert.equal(u2.triggeredUltimatums.includes('workers'), true);

    st.flags.add('ubi');
    st.wonders.add('space_elevator');
    const cloned = restoreCountryState(JSON.parse(JSON.stringify(serializeCountryState(st))));
    assert.ok(cloned.flags instanceof Set && cloned.flags.has('ubi'));
    assert.ok(cloned.wonders instanceof Set && cloned.wonders.has('space_elevator'));
    assert.equal(cloned.iso3, 'BRA');
  });

  it('runs a full 100-year century cleanly for USA, CHN, SGP, CUB, and cloud-saved TUV without NaN or leaks', () => {
    const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
    const simSrc = fs.readFileSync(path.join(rootDir, 'js/engine/sim.js'), 'utf8');
    assert.equal(/[\u4e00-\u9fff]/.test(simSrc), false, 'sim.js must remain logic-only without hardcoded Chinese strings');
    assert.equal(/swissFund\s*->\s*treasury|transferSwiss/i.test(simSrc), false);

    for (const [iso3, rank] of [['USA', 1], ['CHN', 2], ['SGP', 25], ['CUB', 90], ['TUV', 190]]) {
      const st = createCountryState(iso3, makeRng(100 + rank));
      if (iso3 === 'TUV') st.flags.add('cloud_nation');
      for (let y = 2001; y <= 2100; y++) {
        const frontier = 50_000 * Math.pow(1.015, y - 2000);
        const res = stepCountryYear(st, makeWorldCtx({ year: y, frontierPerCapita: frontier, powerRank: rank }));
        assert.equal(res.dead, false, `${iso3} died unexpectedly in ${y}: ${res.deathReason}`);
        assert.ok(Number.isFinite(st.gdp) && st.gdp > 0);
        assert.ok(Number.isFinite(st.pop) && st.pop > 0);
        assert.ok(st.gdp / st.pop <= frontier * 1.6);
        assert.ok(Number.isFinite(st.treasury) && st.treasury >= 0);
      }
      assert.equal(st.year, 2100);
      assert.deepEqual(st.eraStamps.map((e) => e.era), [1, 2, 3]);
    }
  });

  it('handles dissolved, nuked, and zero-division adversarial inputs safely', () => {
    const nukedSt = createCountryState('FRA', makeRng(88));
    nukedSt.year = 2035;
    const nukedRes = stepCountryYear(nukedSt, makeWorldCtx({ year: 2036, nuked: true }));
    assert.equal(nukedRes.dead, true);
    assert.equal(nukedRes.deathReason, 'nuked');

    const collapseSt = createCountryState('FRA', makeRng(89));
    collapseSt.year = 2035;
    collapseSt.pop = 0; // adversarial zero pop
    collapseSt.flags = []; // array instead of Set
    for (let i = 1; i <= 4; i++) {
      collapseSt.stability = 0;
      collapseSt.liberty = 10;
      collapseSt.happiness = 0;
      collapseSt.factions.workers = 5;
      collapseSt.factions.scholars = 5;
      stepCountryYear(collapseSt, { year: 2035 + i, frontierPerCapita: 0 });
    }
    assert.equal(collapseSt.dead, true);
    assert.equal(collapseSt.deathReason, 'dissolved');
  });
});

describe('sim.js century telemetry, highlights priority, and legacy snapshot backfill', () => {
  it('initializes and tracks century telemetry and tolerates legacy snapshots without new fields', () => {
    const st = createCountryState('USA', makeRng(7));
    assert.equal(st.initGdp, st.gdp);
    assert.equal(st.initGdpPpp, st.gdpPpp);
    assert.equal(st.initMetrics.economy, st.economy);
    assert.equal(Object.keys(st.initMetrics).length, 8);
    assert.equal(st.lastMajorEventYear, 1997);
    assert.equal(st.majorEventCount, 0);
    assert.equal(st.lastUltimatumPopupYear, 1990);
    assert.equal(st.peakPowerRank, st.initPowerRank);
    assert.equal(st.peakPowerYear, 2000);
    assert.equal(st.peakProsperityRank, st.initProsperityRank);
    assert.equal(st.peakProsperityYear, 2000);
    assert.equal(st.peakGdp, st.gdp);
    assert.equal(st.peakGdpYear, 2000);
    assert.equal(st.choiceCount, 0);
    assert.equal(st.policySwitchCount, 0);
    assert.equal(st.crisisSurvived, 0);
    assert.deepEqual(st.regimeChanges, []);
    updateRankTelemetry(st, 3, 5, 2030);
    assert.equal(st.worstPowerRank, Math.max(st.initPowerRank, 3));
    assert.equal(st.worstPowerYear, 2030);
    for (let i = 0; i < 16; i += 1) recordHighlight(st, { year: 2010 + i, kind: 'choice', eventId: `e${i}` });
    assert.equal(st.highlights.length, 12);
    const raw = serializeCountryState(st);
    raw.initMetrics.economy = -999;
    raw.regimeChanges.push({ year: 2099, from: 'parliament', to: 'monarchy' });
    raw.highlights[0].kind = 'mutated';
    assert.notEqual(st.initMetrics.economy, -999);
    assert.equal(st.regimeChanges.length, 0);
    assert.notEqual(st.highlights[0].kind, 'mutated');

    delete raw.initGdp;
    delete raw.initGdpPpp;
    delete raw.initMetrics;
    delete raw.peakPowerRank;
    delete raw.peakPowerYear;
    delete raw.worstPowerRank;
    delete raw.worstPowerYear;
    delete raw.peakProsperityRank;
    delete raw.peakProsperityYear;
    delete raw.peakGdp;
    delete raw.peakGdpYear;
    delete raw.regimeChanges;
    delete raw.choiceCount;
    delete raw.policySwitchCount;
    delete raw.crisisSurvived;
    delete raw.highlights;
    delete raw.lastMajorEventYear;
    delete raw.majorEventCount;
    delete raw.lastUltimatumPopupYear;

    const restored = restoreCountryState(raw);
    assert.ok(Number.isFinite(restored.initGdp));
    assert.ok(Number.isFinite(restored.initGdpPpp));
    assert.equal(Object.keys(restored.initMetrics).length, 8);
    assert.ok(Number.isFinite(restored.peakPowerRank));
    assert.ok(Number.isFinite(restored.peakProsperityRank));
    assert.ok(Number.isFinite(restored.peakGdp));
    assert.ok(Array.isArray(restored.regimeChanges));
    assert.ok(Array.isArray(restored.highlights));
    assert.equal(restored.choiceCount, 0);
    assert.equal(restored.policySwitchCount, 0);
    assert.equal(restored.crisisSurvived, 0);
    assert.equal(restored.lastMajorEventYear, 1997);
    assert.equal(restored.majorEventCount, 0);
    assert.equal(restored.lastUltimatumPopupYear, 1990);
  });

  it('records policySwitchCount, regimeChanges, peakGdp, crisisSurvived, and prioritizes critical highlights', () => {
    const st = createCountryState('BRA', makeRng(19));
    st.pc = 10;
    const budgetRes = switchPolicy(st, 'budgetFocus', 'industry');
    assert.equal(budgetRes.ok, true);
    assert.equal(st.policySwitchCount, 1);
    assert.deepEqual(st.regimeChanges, []);

    const prevRegime = st.policies.regimeTrack;
    const nextRegime = prevRegime === 'technocracy' ? 'parliament' : 'technocracy';
    const regimeRes = switchPolicy(st, 'regimeTrack', nextRegime);
    assert.equal(regimeRes.ok, true);
    assert.equal(st.policySwitchCount, 2);
    assert.deepEqual(st.regimeChanges, [{ year: 2000, from: prevRegime, to: nextRegime }]);

    // Critical highlight is retained even after 16 mundane choice highlights
    recordHighlight(st, { year: 2012, kind: 'singularity', labelKey: 'agi' });
    for (let i = 0; i < 16; i += 1) {
      recordHighlight(st, { year: 2020 + i, kind: 'choice', eventId: `c${i}` });
    }
    assert.equal(st.highlights.length, 12);
    assert.ok(st.highlights.some((h) => h.kind === 'singularity' && h.year === 2012));

    // Step year updates peakGdp & crisisSurvived on bankruptcy recovery and ultimatum clear
    st.year = 2030;
    st.treasury = 0;
    st.cumulativeDebt = 250;
    st.debtHighStreak = 2; // triggers recoverable bankruptcy on next step
    st.activeUltimatums = { workers: { issuedYear: 2029, deadlineYear: 2032 } };
    st.factions.workers = 85;
    st.economy = 95;
    st.stability = 90;
    stepCountryYear(st, makeWorldCtx({ year: 2031, powerRank: 8, prosperityRank: 12 }));
    assert.ok(st.peakGdp >= st.initGdp);
    if (st.gdp === st.peakGdp) {
      assert.equal(st.peakGdpYear, 2031);
    }
    assert.ok(st.crisisSurvived >= 2);

    const world = createWorldState('USA', makeRng(21));
    assert.ok(world.nations.USA.initProsperityRank >= 1 && world.nations.USA.initProsperityRank <= 193);
    assert.equal(world.nations.USA.initGdp, world.nations.USA.gdp);
    assert.equal(world.nations.USA.initPop, world.nations.USA.pop);
  });

  it('enforces tax_haven 2-year world_vault ramp and queues 2-year capital flight after >=3 years', () => {
    const st = createCountryState('SGP', makeRng(301));
    st.pc = 10;
    st.prestige = 65;
    st.cumulativeDebt = 10;
    st.debtHighStreak = 0;
    assert.equal(st.taxHavenStreak, 0);
    assert.equal(WORLD_VAULT_MIN_STREAK, 2);
    assert.equal(TAX_HAVEN_FLIGHT_MIN_STREAK, 3);

    assert.equal(switchPolicy(st, 'budgetFocus', 'tax_haven').ok, true);
    stepCountryYear(st, makeWorldCtx({ year: 2001 }));
    assert.equal(st.activeSynergies.includes('world_vault'), false);
    assert.equal(st.taxHavenStreak, 1);

    stepCountryYear(st, makeWorldCtx({ year: 2002 }));
    assert.equal(st.activeSynergies.includes('world_vault'), false);
    assert.equal(st.taxHavenStreak, 2);

    stepCountryYear(st, makeWorldCtx({ year: 2003 }));
    assert.equal(st.activeSynergies.includes('world_vault'), true);
    assert.equal(st.taxHavenStreak, 3);

    // Switching away after 3 years queues 2-year capital flight inertia and resets streak
    const beforeQueue = st.inertiaQueue.length;
    assert.equal(switchPolicy(st, 'budgetFocus', 'tech_gamble').ok, true);
    assert.equal(st.taxHavenStreak, 0);
    const flightItems = st.inertiaQueue.slice(beforeQueue).filter((x) => x.originKey === 'inertia.capital_flight');
    assert.equal(flightItems.length, 2);
    assert.deepEqual(flightItems.map((x) => x.targetYear), [2004, 2005]);
    assert.deepEqual(flightItems[0].deltas, { treasury: -2.0, economy: -0.5 });

    // Switching away before 3 years triggers no capital flight
    const stShort = createCountryState('SGP', makeRng(302));
    stShort.pc = 10;
    switchPolicy(stShort, 'budgetFocus', 'tax_haven');
    stepCountryYear(stShort, makeWorldCtx({ year: 2001 }));
    stepCountryYear(stShort, makeWorldCtx({ year: 2002 }));
    assert.equal(stShort.taxHavenStreak, 2);
    switchPolicy(stShort, 'budgetFocus', 'balanced');
    assert.equal(stShort.inertiaQueue.filter((x) => x.originKey === 'inertia.capital_flight').length, 0);
  });

  it('supports player-enacted UBI legislation and 3-year welfare passive UBI grant', () => {
    const st = createCountryState('KOR', makeRng(303));
    st.year = 2040;
    st.pc = 6;
    st.treasury = 50;
    assert.equal(canEnactUbi(st).ok, false);
    assert.equal(canEnactUbi(st).reason, 'tech_locked');

    st.techLevels.robotics = 2;
    st.pc = 3;
    assert.equal(canEnactUbi(st).reason, 'insufficient_pc');
    st.pc = 6;
    st.treasury = 20;
    assert.equal(canEnactUbi(st).reason, 'insufficient_treasury');

    st.treasury = 60;
    const workersBefore = st.factions.workers;
    const capBefore = st.factions.capitalists;
    const res = enactUbiPolicy(st);
    assert.equal(res.ok, true);
    assert.equal(st.pc, 6 - UBI_POLICY_COST.pc);
    assert.equal(st.treasury, 60 - UBI_POLICY_COST.treasury);
    assert.equal(st.flags.has('ubi'), true);
    assert.ok(st.factions.workers > workersBefore);
    assert.ok(st.factions.capitalists < capBefore);
    assert.ok(st.historyLog.some((h) => h.kind === 'policy_ubi' && h.year === 2040));
    assert.equal(canEnactUbi(st).reason, 'already_enacted');

    // Passive welfare route: 3 consecutive years with robotics>=2 & economy>=55
    const wSt = createCountryState('SWE', makeRng(304));
    wSt.year = 2040;
    wSt.pc = 10;
    wSt.treasury = 120;
    wSt.economy = 70;
    wSt.techLevels.robotics = 2;
    switchPolicy(wSt, 'budgetFocus', 'welfare');
    stepCountryYear(wSt, makeWorldCtx({ year: 2041 }));
    assert.equal(wSt.flags.has('ubi'), false);
    assert.equal(wSt.welfareUbiStreak, 1);
    stepCountryYear(wSt, makeWorldCtx({ year: 2042 }));
    assert.equal(wSt.flags.has('ubi'), false);
    assert.equal(wSt.welfareUbiStreak, 2);
    stepCountryYear(wSt, makeWorldCtx({ year: 2043 }));
    assert.equal(wSt.flags.has('ubi'), true);
    assert.ok(wSt.historyLog.some((h) => h.kind === 'policy_ubi' && h.via === 'welfare'));
  });

  it('accelerates active secret projects with cooldown and attaches project field on completion highlights', () => {
    const st = createCountryState('USA', makeRng(305));
    st.year = 2060;
    st.pc = 10;
    st.treasury = 150;
    st.techLevels.interstellar = 3;
    assert.equal(canAccelerateSecretProject(st).reason, 'no_active_project');

    assert.equal(switchPolicy(st, 'secretProject', 'star_ark').ok, true);
    st.pc = 10;
    const rush1 = accelerateSecretProject(st);
    assert.equal(rush1.ok, true);
    assert.equal(rush1.completed, false);
    assert.equal(st.pc, 10 - RUSH_PROJECT_COST.pc);
    assert.equal(st.treasury, 150 - RUSH_PROJECT_COST.treasury);
    assert.equal(st.secretProgress, 25); // 2/8 years = 25%
    assert.equal(getRushCooldownRemaining(st), 2);
    assert.equal(canAccelerateSecretProject(st).reason, 'rush_cooldown');

    // Finish project via rush once off cooldown
    st.year = 2062;
    st.pc = 10;
    st.secretProgress = 80;
    const rush2 = accelerateSecretProject(st);
    assert.equal(rush2.ok, true);
    assert.equal(rush2.completed, true);
    assert.equal(st.wonders.has('star_ark'), true);
    assert.ok(st.historyLog.some((h) => h.kind === 'secret_project_complete' && h.projectId === 'star_ark' && h.project === 'star_ark'));
    assert.ok(st.highlights.some((h) => h.kind === 'secret_project_complete' && h.projectId === 'star_ark' && h.project === 'star_ark'));

    // Re-exported tech discount helpers & passive tech_gamble ceiling check
    const tg = createCountryState('FRA', makeRng(306));
    tg.year = 2035;
    tg.tech = 92;
    tg.policies.budgetFocus = 'tech_gamble';
    tg.policies.diploStance = 'ally_bloc';
    assert.equal(getTechCostDiscount(tg), 0.2);
    assert.equal(getTechUpgradeCost(tg, 'ai'), Math.round(8 * 0.8));
    assert.equal(getTechTrackSum(tg), 0);
    const beforeTech = tg.tech;
    stepCountryYear(tg, makeWorldCtx({ year: 2036 }));
    assert.ok(tg.tech - beforeTech <= 0.6, `expected attenuated tech_gamble gain above soft ceiling, got ${tg.tech - beforeTech}`);
    assert.equal(tg.allyBlocYears, 1);
  });

  it('defaults new balance streak fields when restoring legacy snapshots', () => {
    const raw = serializeCountryState(createCountryState('JPN', makeRng(307)));
    delete raw.taxHavenStreak;
    delete raw.allyBlocYears;
    delete raw.welfareUbiStreak;
    delete raw.lastTechUpgradeYear;
    delete raw.rushCooldownUntil;
    delete raw.techTrackSum;
    const restored = restoreCountryState(raw);
    assert.equal(restored.taxHavenStreak, 0);
    assert.equal(restored.allyBlocYears, 0);
    assert.equal(restored.welfareUbiStreak, 0);
    assert.equal(restored.lastTechUpgradeYear, 2026);
    assert.equal(restored.rushCooldownUntil, 0);
    assert.equal(restored.techTrackSum, 0);
  });

  it('aligns auto_agent with 8-swiss/+14 ultimatum relief, allied discount, UBI guard, and project rushing', () => {
    const st = createCountryState('DEU', makeRng(308));
    st.year = 2040;
    st.tech = 90;
    st.pc = 10;
    st.treasury = 140;
    st.swissFund = 12;
    st.policies.budgetFocus = 'tech_gamble';
    st.policies.diploStance = 'ally_bloc';
    st.policies.secretProject = 'ai_overlord';
    st.techLevels = { ai: 5, fusion: 5, biotech: 5, space: 5, robotics: 2, interstellar: 0 };
    st.activeUltimatums = { workers: { issuedYear: 2039, deadlineYear: 2041 } };
    st.factions.workers = 18;

    autoMaintainPolicies(st, { year: 2040 }, 'tech', makeRng(309));
    // Enacted UBI (+8 workers -> 26) before raising robotics to Lv.3
    assert.equal(st.flags.has('ubi'), true);
    assert.equal(st.techLevels.robotics, 3);
    // Spent 8 swiss for +14 workers approval (26 -> 40) and cleared ultimatum at >= 30
    assert.equal(st.swissFund, 4);
    assert.equal(st.factions.workers, 40);
    assert.equal(st.activeUltimatums.workers, undefined);
    // Rushed secret project only when pc >= 8 after UBI; test explicit rush path when already holding UBI
    const stRush = createCountryState('DEU', makeRng(310));
    stRush.year = 2060;
    stRush.pc = 9;
    stRush.treasury = 120;
    stRush.policies.budgetFocus = 'tech_gamble';
    stRush.policies.diploStance = 'ally_bloc';
    stRush.policies.regimeTrack = 'technocracy';
    stRush.policies.secretProject = 'star_ark';
    stRush.techLevels.interstellar = 2;
    autoMaintainPolicies(stRush, { year: 2060 }, 'tech', makeRng(311));
    assert.ok(stRush.secretProgress >= 25);
  });
});
