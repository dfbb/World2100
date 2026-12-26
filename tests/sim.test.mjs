import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { createWorldState, getWorldCtx } from '../js/engine/world_sim.js';
import { SIM_BALANCE } from '../js/data/sim_design.js';
import { autoMaintainPolicies } from '../js/engine/auto_agent.js';
import * as simModule from '../js/engine/sim.js';
import {
  createCountryState,
  switchPolicy,
  spendSwissFund,
  getSwissCooldownRemaining,
  stepCountryYear,
  forecastCabinetYear,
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
  EVENT_DELTA_SCALE,
  FACTION_COUP_SCALE,
  UBI_WELFARE_MIN_ROBOTICS,
  hasSeaLevelSurvival,
  getTechTrackSum,
} from '../js/engine/sim.js';
import { openOrGetPendingDraft } from '../js/engine/card_draft.js';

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
      assert.ok(Number.isFinite(st.treasury) && st.treasury >= 16 && st.treasury <= 52, `${c.iso3} treasury=${st.treasury}`);
      assert.equal(st.cumulativeDebt, 0, `${c.iso3} cumulativeDebt=${st.cumulativeDebt}`);
      assert.equal(st.pc, 4, `${c.iso3} pc=${st.pc}`);
      assert.ok(Number.isFinite(st.swissFund) && st.swissFund >= 5 && st.swissFund <= 22, `${c.iso3} swiss=${st.swissFund}`);
      assert.ok(Number.isFinite(st.army) && st.army >= 0 && st.army <= 100);
      assert.ok(Number.isFinite(st.navy) && st.navy >= 0 && st.navy <= 100);
      assert.ok(Number.isFinite(st.intel) && st.intel >= 5 && st.intel <= 100);
      assert.equal('secretProject' in st.policies, false);
      assert.ok(Array.isArray(st.ownedCards) && st.ownedCards.length === 0);
      assert.ok(st.victoryAcc && typeof st.victoryAcc === 'object');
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

    // secretProject policy slot removed in sim-v3.9 -> invalid_slot
    usa.pc = 10;
    usa.year = 2035;
    const removedSlot = switchPolicy(usa, 'secretProject', 'space_elevator');
    assert.equal(removedSlot.ok, false);
    assert.equal(removedSlot.reason, 'invalid_slot');
    assert.equal(usa.pc, 10);
    assert.equal(EVENT_DELTA_SCALE, 0.55);
    assert.equal(FACTION_COUP_SCALE, 1.0);
    for (const removed of [
      'UBI_POLICY_COST',
      'RUSH_PROJECT_COST',
      'canEnactUbi',
      'canAccelerateSecretProject',
      'getTechCostDiscount',
      'getTechUpgradeCost',
    ]) {
      assert.equal(removed in simModule, false, `Expected ${removed} to be removed from sim.js`);
    }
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
        economyDiff: Number((switched.economy - baseline.economy).toFixed(4)),
        treasuryDiff: Number((switched.treasury - baseline.treasury).toFixed(4)),
      });
    }

    assert.equal(deltasVsBaseline[0].remainingAfter, 2);
    assert.equal(deltasVsBaseline[1].remainingAfter, 1);
    assert.equal(deltasVsBaseline[2].remainingAfter, 0);
    assert.equal(deltasVsBaseline[3].remainingAfter, 0);

    // Years 1..3 each apply 1/3 of sim/engine.py transitionPainDeltas ({ stability: -4.8, economy: -3.0, treasury: -3.6 })
    const totalStab = deltasVsBaseline.slice(0, 3).reduce((acc, d) => acc + d.stabilityDiff, 0);
    const totalEcon = deltasVsBaseline.slice(0, 3).reduce((acc, d) => acc + d.economyDiff, 0);
    const totalTreas = deltasVsBaseline.slice(0, 3).reduce((acc, d) => acc + d.treasuryDiff, 0);
    assert.ok(Math.abs(totalStab - (-4.8)) < 0.05, `expected cumulative stability pain -4.8, got ${totalStab}`);
    assert.ok(Math.abs(totalEcon - (-3.0)) < 0.05, `expected cumulative economy pain -3.0, got ${totalEcon}`);
    assert.ok(Math.abs(totalTreas - (-3.6)) < 0.1, `expected cumulative treasury pain -3.6, got ${totalTreas}`);

    // Year 4 applies zero transition pain
    assert.equal(deltasVsBaseline[3].stabilityDiff, 0);
    assert.equal(deltasVsBaseline[3].economyDiff, 0);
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

  it('scales scandal leak penalty monotonically with secretLedger length and caps at 1.8x (SIM_BALANCE.fiscal)', () => {
    assert.equal(computeScandalLeakScale(0), 1.0);
    assert.equal(computeScandalLeakScale(1), 1.0);
    assert.equal(computeScandalLeakScale(2), 1.22);
    assert.equal(computeScandalLeakScale(3), 1.44);
    assert.equal(computeScandalLeakScale(4), 1.66);
    assert.equal(computeScandalLeakScale(5), 1.8);
    assert.equal(computeScandalLeakScale(12), 1.8);

    const p1 = computeScandalLeakPenalty(1);
    const p5 = computeScandalLeakPenalty(5);
    const p9 = computeScandalLeakPenalty(9);
    assert.equal(p1.prestige, -5.5);
    assert.equal(p5.prestige, -9.9);
    assert.deepEqual(p9, p5);

    // Live stepCountryYear comparison on identical seed where ledger=1, ledger=5, ledger=9 leak
    let testedSeed = null;
    for (let seed = 1; seed <= 400; seed++) {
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
        assert.equal(Number((s1.prestige - s0.prestige).toFixed(2)), p1.prestige);
        assert.equal(Number((s1.stability - s0.stability).toFixed(2)), p1.stability);
        assert.equal(Number((s1.happiness - s0.happiness).toFixed(2)), p1.happiness);
        assert.equal(Number((s5.prestige - s0.prestige).toFixed(2)), p5.prestige);
        assert.equal(Number((s5.stability - s0.stability).toFixed(2)), p5.stability);
        assert.equal(Number((s5.happiness - s0.happiness).toFixed(2)), p5.happiness);
        assert.equal(s9.prestige, s5.prestige);
        assert.equal(s9.stability, s5.stability);
        assert.equal(s9.happiness, s5.happiness);
        const log5 = s5.historyLog.find((e) => e.kind === 'scandal_leak');
        assert.equal(log5.scale, 1.8);
        assert.deepEqual(log5.penalty, p5);
        break;
      }
    }
    assert.ok(testedSeed !== null, 'expected at least one seed triggering scandal leak for ledger 1, 5, and 9');
  });
});

describe('sim.js orthogonal liberty < 25 redline and Top 10 endogenous brake', () => {
  it('honors y<=2028 early liberty reform grace and triggers underground_revolt_active after 3 years < 25 post-2028 even if happiness === 100', () => {
    const graceSt = createCountryState('PRK', makeRng(50));
    graceSt.year = 2025;
    graceSt.liberty = 10;
    graceSt.happiness = 100;
    for (let y = 2026; y <= 2028; y++) {
      graceSt.liberty = 10;
      stepCountryYear(graceSt, makeWorldCtx({ year: y }));
    }
    assert.equal(graceSt.lowLibertyStreak, 0);
    assert.equal(graceSt.flags.has('underground_revolt_active'), false);

    const st = createCountryState('SGP', makeRng(51));
    st.year = 2030;
    for (let y = 2031; y <= 2033; y++) {
      st.happiness = 100;
      st.liberty = 18;
      st.stability = 80;
      stepCountryYear(st, makeWorldCtx({ year: y }));
    }

    assert.equal(st.lowLibertyStreak, 3);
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

    // Zero annexation invariant: even post-2026 annexed flag NEVER causes deathReason='annexed'
    const r2030 = stepCountryYear(st, makeWorldCtx({ year: 2030, annexed: true }));
    assert.equal(r2030.dead, false);
    assert.notEqual(r2030.deathReason, 'annexed');
  });

  it('submerges unprotected seaLevelRisk islands by 2070 and spares ones with cloud_nation / seawall / floating_city', () => {
    const doomed = createCountryState('TUV', makeRng(72));
    doomed.year = 2069;
    const res = stepCountryYear(doomed, makeWorldCtx({ year: 2070 }));
    assert.equal(res.dead, true);
    assert.equal(res.deathReason, 'submerged');

    for (const survivalFlag of ['cloud_nation', 'digital_ark', 'super_seawall', 'floating_city']) {
      const saved = createCountryState('MDV', makeRng(73));
      saved.year = 2069;
      saved.flags.add(survivalFlag);
      assert.equal(hasSeaLevelSurvival(saved), true);
      const savedRes = stepCountryYear(saved, makeWorldCtx({ year: 2070 }));
      assert.equal(savedRes.dead, false, `${survivalFlag} should save seaLevelRisk island`);
    }

    for (const cardId of ['s_space_elevator', 's_star_ark', 's_deep_sea_dome', 's_zero_carbon_dome', 'd_eden_charter']) {
      const cardSaved = createCountryState('KIR', makeRng(74));
      cardSaved.year = 2069;
      cardSaved.ownedCards.push(cardId);
      assert.equal(hasSeaLevelSurvival(cardSaved), true, `${cardId} card must grant sea-level survival`);
      assert.equal(stepCountryYear(cardSaved, makeWorldCtx({ year: 2070 })).dead, false);
    }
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
    // 6-year stability <= 2 collapse -> dissolved (not dead at year 5, dead at year 6)
    for (let i = 1; i <= 5; i++) {
      collapseSt.stability = 1.5;
      collapseSt.liberty = 10;
      collapseSt.happiness = 10;
      collapseSt.factions.workers = 5;
      collapseSt.factions.scholars = 5;
      stepCountryYear(collapseSt, { year: 2035 + i, frontierPerCapita: 0 });
    }
    assert.equal(collapseSt.dead, false);
    collapseSt.stability = 1.5;
    collapseSt.happiness = 10;
    stepCountryYear(collapseSt, { year: 2041, frontierPerCapita: 0 });
    assert.equal(collapseSt.dead, true);
    assert.equal(collapseSt.deathReason, 'dissolved');

    // Aggressive low-prestige nuclear power triggers 40% nuclear retaliation on collapse
    const aggressiveSt = createCountryState('USA', makeRng(90));
    aggressiveSt.year = 2040;
    aggressiveSt.hasNukes = true;
    aggressiveSt.prestige = 15;
    aggressiveSt.victoryAcc.puppetsWonWar = 7;
    aggressiveSt.zeroStabilityStreak = 5;
    aggressiveSt.stability = 0;
    aggressiveSt.happiness = 10;
    const forceRetaliateRng = { chance: () => true, float: () => 0, int: (a) => a };
    const retRes = stepCountryYear(aggressiveSt, { year: 2041, rng: forceRetaliateRng });
    assert.equal(retRes.dead, true);
    assert.equal(retRes.deathReason, 'nuked');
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

  it('supports 3-year welfare passive UBI grant using UBI_WELFARE_MIN_ROBOTICS', () => {
    assert.equal(UBI_WELFARE_MIN_ROBOTICS, 2);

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

  it('advances timed activeProject via stepCountryYear, charges upkeep, and claims unique star_ark on completion', () => {
    const world = createWorldState('USA', makeRng(305));
    world.year = 2065;
    const st = createCountryState('USA', makeRng(305));
    st.year = 2065;
    st.treasury = 150;
    st.activeProject = {
      cardId: 's_star_ark',
      wonderId: 'star_ark',
      yearsLeft: 1,
      totalYears: 4,
      progress: 80,
    };

    const tick = stepCountryYear(st, { ...getWorldCtx(world, 'USA'), year: 2066 });
    assert.equal(tick.projectCompleted?.completed, true);
    assert.equal(st.activeProject, null);
    assert.equal(st.wonders.has('star_ark'), true);
    assert.equal(world.singularityHolders.starArk, 'USA');
    assert.ok(st.historyLog.some((h) => h.kind === 'secret_project_complete' && h.projectId === 'star_ark'));
    assert.ok(st.highlights.some((h) => h.kind === 'secret_project_complete' && h.projectId === 'star_ark'));

    // Deprecated tech discount helper returns 0 & passive tech_gamble attenuates above soft ceiling
    const tg = createCountryState('FRA', makeRng(306));
    tg.year = 2035;
    tg.tech = 92;
    tg.policies.budgetFocus = 'tech_gamble';
    tg.policies.diploStance = 'ally_bloc';
    assert.equal(getTechTrackSum(tg), 0);
    const beforeTech = tg.tech;
    stepCountryYear(tg, makeWorldCtx({ year: 2036 }));
    assert.ok(tg.tech - beforeTech <= 1.0, `expected attenuated tech_gamble gain above soft ceiling, got ${tg.tech - beforeTech}`);
    assert.equal(tg.allyBlocYears, 1);
  });

  it('applies >82 positive delta 0.55x high-end friction (sim/engine.py:1138)', () => {
    const low = createCountryState('SWE', makeRng(320));
    low.year = 2030;
    low.happiness = 60;
    low.economy = 50;
    low.ecology = 50;
    low.stability = 60;
    low.policies.budgetFocus = 'welfare';
    low.policies.regimeTrack = 'parliament';
    low.policies.diploStance = 'neutral';

    const high = createCountryState('SWE', makeRng(320));
    high.year = 2030;
    high.happiness = 86;
    high.economy = 50;
    high.ecology = 50;
    high.stability = 60;
    high.policies.budgetFocus = 'welfare';
    high.policies.regimeTrack = 'parliament';
    high.policies.diploStance = 'neutral';

    stepCountryYear(low, makeWorldCtx({ year: 2031 }));
    stepCountryYear(high, makeWorldCtx({ year: 2031 }));
    const lowGain = low.happiness - 60;
    const highGain = high.happiness - 86;
    assert.ok(lowGain > 0 && highGain > 0);
    assert.ok(Math.abs(highGain / lowGain - 0.55) < 0.02, `expected 0.55x friction above 82, got ${highGain}/${lowGain}`);
  });

  it('Review Focus #5: lossless deep round-trip of all sim-v3.9 fields via serializeCountryState / restoreCountryState', () => {
    const st = createCountryState('SGP', makeRng(330));
    st.year = 2044;
    st.ownedCards = ['t_stem_reform', 't_open_weights'];
    st.picksByPillar = { tech: 2, secret: 1, domestic: 0, diplomacy: 1 };
    st.lastDraftYear = 2042;
    st.lastDraftYearByPillar = { tech: 2042, secret: 2038, domestic: 1995, diplomacy: 2040 };
    st.discardCooldown = { t_smr_reactors: 2, d_ubi_charter: 1 };
    st.pityStreak = 2;
    openOrGetPendingDraft(st, 'tech', { isCoastal: true, isIsland: true }, makeRng(331));
    openOrGetPendingDraft(st, 'domestic', { isCoastal: true, isIsland: true }, makeRng(332));
    assert.ok(st.pendingDraft?.byPillar?.tech && st.pendingDraft?.byPillar?.domestic);
    st.activeProject = {
      cardId: 's_space_elevator',
      wonderId: 'space_elevator',
      yearsLeft: 2,
      totalYears: 3,
      progress: 33.33,
    };
    st.army = 61.25;
    st.navy = 88.5;
    st.intel = 73.1;
    st.sinkCooldownUntil = 2049;
    st.sinkUses = 2;
    st.sinkBonusByAxis = { science: 2.8, economic: 1.4 };
    st.bondCooldownUntil = 2048;
    st.bondsIssued = 3;
    st.actionCooldownUntil = 2047;
    st.customBlocFounded = true;
    st.victoryAcc.years = 44;
    st.victoryAcc.era3InflowSum = 123.45;
    st.victoryAcc.coupsSucceeded = 4;
    st.victoryAcc.peakVassals = 5;
    st.wonders.add('artificial_sun');
    st.flags.add('debt_leverage');
    st.onceFired.add('ev_test_once');

    const world = createWorldState('SGP', makeRng(333));
    world.year = 2044;
    stepCountryYear(createCountryState('SGP', makeRng(334)), getWorldCtx(world, 'SGP'));
    const snap = serializeCountryState(st);
    const jsonSafe = JSON.parse(JSON.stringify(snap));
    const restored = restoreCountryState(jsonSafe);

    assert.deepEqual(restored.ownedCards, ['t_stem_reform', 't_open_weights']);
    assert.deepEqual(restored.picksByPillar, st.picksByPillar);
    assert.equal(restored.lastDraftYear, 2042);
    assert.deepEqual(restored.lastDraftYearByPillar, st.lastDraftYearByPillar);
    assert.deepEqual(restored.discardCooldown, { t_smr_reactors: 2, d_ubi_charter: 1 });
    assert.equal(restored.pityStreak, 2);
    assert.deepEqual(restored.pendingDraft, st.pendingDraft);
    assert.deepEqual(restored.activeProject, st.activeProject);
    assert.equal(restored.army, 61.25);
    assert.equal(restored.navy, 88.5);
    assert.equal(restored.intel, 73.1);
    assert.equal(restored.sinkCooldownUntil, 2049);
    assert.equal(restored.sinkUses, 2);
    assert.deepEqual(restored.sinkBonusByAxis, { science: 2.8, economic: 1.4 });
    assert.equal(restored.bondCooldownUntil, 2048);
    assert.equal(restored.bondsIssued, 3);
    assert.equal(restored.actionCooldownUntil, 2047);
    assert.equal(restored.customBlocFounded, true);
    assert.equal(restored.victoryAcc.era3InflowSum, 123.45);
    assert.equal(restored.victoryAcc.coupsSucceeded, 4);
    assert.equal(restored.victoryAcc.peakVassals, 5);
    assert.ok(restored.wonders instanceof Set && restored.wonders.has('artificial_sun'));
    assert.ok(restored.flags instanceof Set && restored.flags.has('debt_leverage'));
    assert.ok(restored.onceFired instanceof Set && restored.onceFired.has('ev_test_once'));

    // Independence check: mutating restored never touches original
    restored.ownedCards.push('t_smr_reactors');
    restored.pendingDraft.byPillar.tech.optionIds.push('fake');
    restored.victoryAcc.era3InflowSum = 999;
    assert.equal(st.ownedCards.length, 2);
    assert.equal(st.pendingDraft.byPillar.tech.optionIds.includes('fake'), false);
    assert.equal(st.victoryAcc.era3InflowSum, 123.45);
  });

  it('defaults new sim-v3.9 and streak fields when restoring legacy snapshots', () => {
    const raw = serializeCountryState(createCountryState('JPN', makeRng(307)));
    delete raw.taxHavenStreak;
    delete raw.allyBlocYears;
    delete raw.welfareUbiStreak;
    delete raw.lastTechUpgradeYear;
    delete raw.techTrackSum;
    delete raw.ownedCards;
    delete raw.picksByPillar;
    delete raw.victoryAcc;
    delete raw.army;
    raw.policies.secretProject = 'none';
    const restored = restoreCountryState(raw);
    assert.equal(restored.taxHavenStreak, 0);
    assert.equal(restored.allyBlocYears, 0);
    assert.equal(restored.welfareUbiStreak, 0);
    assert.equal(restored.lastTechUpgradeYear, 2026);
    assert.equal(restored.techTrackSum, 0);
    assert.deepEqual(restored.ownedCards, []);
    assert.equal('secretProject' in restored.policies, false);
    assert.ok(Number.isFinite(restored.army));
    assert.equal(restored.victoryAcc.years, 0);
  });

  it('aligns auto_agent with 4-pillar card drafting and 8-swiss/+14 ultimatum relief', () => {
    const world = createWorldState('DEU', makeRng(308));
    world.year = 2040;
    const st = createCountryState('DEU', makeRng(308));
    st.year = 2040;
    st.tech = 90;
    st.pc = 10;
    st.treasury = 140;
    st.swissFund = 12;
    st.activeUltimatums = { workers: { issuedYear: 2039, deadlineYear: 2041 } };
    st.factions.workers = 18;

    autoMaintainPolicies(st, world, 'tech', makeRng(309));
    // Drafted a card in 2040 (or started a timed wonder project)
    assert.ok(st.ownedCards.length >= 1 || st.activeProject !== null);
    assert.equal(st.lastDraftYear, 2040);
    // Spent 8 swiss for +14 workers approval (18 -> 32) and cleared ultimatum at >= 30
    assert.equal(st.swissFund, 4);
    assert.equal(st.factions.workers, 32);
    assert.equal(st.activeUltimatums.workers, undefined);
  });

  it('evaluates collapse nuclear retaliation using nuclearWinter without ReferenceError', () => {
    const st = createCountryState('USA', makeRng(9055));
    st.year = 2030;
    st.stability = 0;
    st.happiness = 10;
    st.prestige = 10;
    st.hasNukes = false;
    st.zeroStabilityStreak = 5;
    st.bankruptCount = 2;
    st.victoryAcc.puppetsWonWar = 6;
    const res = stepCountryYear(st, { year: 2031, globalNuclearWinter: 10, rng: makeRng(9056) });
    assert.equal(res.dead, true);
    assert.ok(res.deathReason === 'nuked' || res.deathReason === 'dissolved');
  });
});

describe('sim.js forecastCabinetYear deterministic parity', () => {
  const METRICS = ['economy', 'happiness', 'liberty', 'stability', 'tech', 'military', 'prestige', 'ecology'];

  it('never mutates st or world and never consumes RNG', () => {
    const world = createWorldState('USA', makeRng(701));
    const st = createCountryState('USA', makeRng(701));
    st.year = 2030;
    st.secretLedger = [];
    const stBefore = structuredClone(st);
    const worldBefore = JSON.stringify(world);
    const rng = makeRng(702);
    const expectedNext = makeRng(702).int(1, 1000000);

    const est = forecastCabinetYear(st, { ...getWorldCtx(world, 'USA'), year: 2030, world, rng });
    assert.deepEqual(st, stBefore);
    assert.equal(JSON.stringify(world), worldBefore);
    assert.equal(rng.int(1, 1000000), expectedNext);
    assert.ok(Number.isFinite(est.netFiscal));
  });

  it('matches side-effect-free stepCountryYear across bounds, liberty 24/26, happiness 74/76, due inertia, and rank1Streak=2', () => {
    const makeNeutral = (overrides = {}) => {
      const s = createCountryState('POL', makeRng(710));
      s.year = 2030;
      s.powerRank = 25;
      s.rank1Streak = 0;
      s.economy = 55;
      s.happiness = 55;
      s.liberty = 55;
      s.stability = 60;
      s.tech = 55;
      s.military = 50;
      s.prestige = 55;
      s.ecology = 55;
      s.regimePainYearsRemaining = 0;
      s.secretLedger = [];
      s.activeProject = null;
      return Object.assign(s, overrides);
    };

    const cases = [
      ['bounds_0_100', makeNeutral({ year: 2025, economy: 0, happiness: 100, stability: 100, liberty: 0, ecology: 0 }), { year: 2025, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 }],
      ['liberty_24', makeNeutral({ liberty: 24, lowLibertyStreak: 2 }), { year: 2030, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 }],
      ['liberty_26', makeNeutral({ liberty: 26, lowLibertyStreak: 2 }), { year: 2030, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 }],
      ['happiness_74', makeNeutral({ happiness: 74 }), { year: 2030, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 }],
      ['happiness_76', makeNeutral({ happiness: 76 }), { year: 2030, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 }],
      ['due_inertia', makeNeutral({
        inertiaQueue: [{ targetYear: 2030, originYear: 2028, originKey: 'test', originTitle: 'Test', deltas: { economy: 2.5, treasury: -3.2 }, factionDeltas: {} }],
      }), { year: 2030, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 }],
      ['rank1_streak_2', makeNeutral({ powerRank: 1, rank1Streak: 2 }), { year: 2030, powerRank: 1, prosperityRank: 10, globalNuclearWinter: 0 }],
    ];

    for (const [label, st, ctx] of cases) {
      const est = forecastCabinetYear(st, ctx);
      const sim = structuredClone(st);
      const pre = Object.fromEntries(METRICS.map((k) => [k, sim[k]]));
      const preT = sim.treasury;
      const preD = sim.cumulativeDebt;
      stepCountryYear(sim, { ...ctx, rng: makeRng(711) });
      for (const k of METRICS) {
        const actual = sim[k] - pre[k];
        assert.ok(
          Math.abs(est.deltas[k] - actual) < 1e-4,
          `${label}.${k}: forecast=${est.deltas[k]} vs actual=${actual}`,
        );
      }
      const actualFiscal = (sim.treasury - preT) - (sim.cumulativeDebt - preD);
      assert.ok(
        Math.abs(est.netFiscal - actualFiscal) < 0.01,
        `${label}.netFiscal: forecast=${est.netFiscal} vs actual=${actualFiscal}`,
      );
    }
  });

  it('computes calibrated sim-v3.9 2000 netFiscal and bureaucracyDrag matching stepCountryYear for BRA, IND, USA, and CHE', () => {
    for (const [iso, expectedDrag] of [['BRA', 0.3], ['IND', 0.48], ['USA', 0.6], ['CHE', 0]]) {
      const st = createCountryState(iso, makeRng(1));
      const est = forecastCabinetYear(st, { year: 2000 });
      assert.equal(est.bureaucracyDrag, expectedDrag, `${iso} bureaucracyDrag`);

      const sim = createCountryState(iso, makeRng(1));
      const preT = sim.treasury;
      const preD = sim.cumulativeDebt;
      stepCountryYear(sim, { year: 2000, powerRank: sim.initPowerRank, prosperityRank: sim.initProsperityRank, globalNuclearWinter: 0 });
      const actualFiscal = (sim.treasury - preT) - (sim.cumulativeDebt - preD);
      assert.ok(
        Math.abs(est.netFiscal - actualFiscal) < 0.01,
        `${iso} netFiscal=${est.netFiscal} vs stepCountryYear=${actualFiscal}`,
      );
    }
  });

  it('matches nuclearWinter, liberty < 25 grace & streak, protestActive, upkeep, OECD decay, and regime pain', () => {
    const base = createCountryState('POL', makeRng(5));
    base.year = 2030;
    base.powerRank = 25;
    base.rank1Streak = 0;
    base.happiness = 60;
    base.liberty = 60;
    base.stability = 60;
    base.ecology = 60;
    base.economy = 60;
    base.prestige = 60;
    base.regimePainYearsRemaining = 0;
    base.secretLedger = [];

    const clean = forecastCabinetYear(base, { year: 2030, globalNuclearWinter: 0 });
    const winter = forecastCabinetYear(base, { year: 2030, globalNuclearWinter: 20 });
    assert.ok(Math.abs((winter.deltas.ecology - clean.deltas.ecology) - (-4.4)) < 1e-4);
    assert.ok(Math.abs((winter.deltas.happiness - clean.deltas.happiness) - (-2.8)) < 1e-4);

    const lowLibGrace = { ...base, year: 2025, liberty: 20, lowLibertyStreak: 0 };
    const tGrace = forecastCabinetYear(lowLibGrace, { year: 2025 });
    const simGrace = structuredClone(lowLibGrace);
    stepCountryYear(simGrace, { year: 2025, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 });
    assert.ok(Math.abs((simGrace.stability - lowLibGrace.stability) - tGrace.deltas.stability) < 1e-3);
    assert.ok(Math.abs((simGrace.prestige - lowLibGrace.prestige) - tGrace.deltas.prestige) < 1e-3);

    const lowLib0 = { ...base, liberty: 20, lowLibertyStreak: 0 };
    const lowLib2 = { ...base, liberty: 20, lowLibertyStreak: 2 };
    const tLow0 = forecastCabinetYear(lowLib0, { year: 2030 });
    const tLow2 = forecastCabinetYear(lowLib2, { year: 2030 });
    assert.ok(Math.abs((tLow2.deltas.happiness - tLow0.deltas.happiness) - (-0.22)) < 1e-4);

    const happyHigh = { ...base, happiness: 80 };
    const tHappy = forecastCabinetYear(happyHigh, { year: 2030 });
    assert.ok(Math.abs((tHappy.deltas.stability - clean.deltas.stability) - (-0.4)) < 1e-4);

    // rank1Streak increments before protest check (matches stepCountryYear): streak 2->3 and 3->4 both trigger -0.4
    const r1Base = { ...base, powerRank: 1, rank1Streak: 2 };
    const r1Protest = { ...base, powerRank: 1, rank1Streak: 3 };
    const tR1Base = forecastCabinetYear(r1Base, { year: 2030, powerRank: 1 });
    const tR1Protest = forecastCabinetYear(r1Protest, { year: 2030, powerRank: 1 });
    assert.ok(Math.abs((tR1Base.deltas.stability - clean.deltas.stability) - (-0.4)) < 1e-4);
    assert.equal(tR1Protest.deltas.stability, tR1Base.deltas.stability);
    assert.ok(Math.abs((tR1Base.deltas.economy - clean.deltas.economy) - (-0.6 * 1.4)) < 1e-4);

    const inPain = { ...base, regimePainYearsRemaining: 2, policies: { ...base.policies, regimeTrack: 'parliament' } };
    const tPain = forecastCabinetYear(inPain, { year: 2030 });
    assert.ok(Math.abs((tPain.deltas.stability - clean.deltas.stability) - (-4.8 / 3)) < 1e-3);
    assert.ok(Math.abs((tPain.deltas.economy - clean.deltas.economy) - (-3.0 / 3)) < 1e-3);
    assert.ok(Math.abs((tPain.netFiscal - clean.netFiscal) - (-3.6 / 3)) < 1e-3);

    const withCards = {
      ...base,
      ownedCards: ['t_stem_reform', 't_sovereign_cloud'],
      activeProject: { cardId: 's_space_elevator', wonderId: 'space_elevator', yearsLeft: 2, totalYears: 3, progress: 34 },
      wonders: new Set(['immortality']),
    };
    const tCards = forecastCabinetYear(withCards, { year: 2030 });
    assert.equal(tCards.cardUpkeep, 0.5);
    assert.equal(tCards.wonderUpkeep, SIM_BALANCE.upkeep.WONDER_ANNUAL_UPKEEP);
    assert.equal(tCards.projUpkeep, SIM_BALANCE.upkeep.PROJECT_ANNUAL_UPKEEP);

    const vaultRaw = { ...base, policies: { ...base.policies, budgetFocus: 'tax_haven', diploStance: 'neutral' }, taxHavenStreak: 16 };
    const vaultShield = { ...vaultRaw, ownedCards: ['s_crypto_darkpool'] };
    const tVaultRaw = forecastCabinetYear(vaultRaw, { year: 2030 });
    const tVaultShield = forecastCabinetYear(vaultShield, { year: 2030 });
    assert.ok(tVaultShield.worldVaultDeltas.treasury > tVaultRaw.worldVaultDeltas.treasury);
    assert.equal(tVaultRaw.worldVaultDeltas.prestige, -0.45);

    const highTrack = { ...base, techLevels: { ai: 5, robotics: 5, biotech: 5, fusion: 5, space: 5, interstellar: 5 } };
    const tHighTrack = forecastCabinetYear(highTrack, { year: 2030 });
    assert.equal(tHighTrack.deltas.tech, clean.deltas.tech);
    assert.equal(tHighTrack.netFiscal, clean.netFiscal);

    const withInertia = createCountryState('POL', makeRng(5));
    addInertia(withInertia, { targetYear: 2005, originYear: 2001, originKey: 'test', deltas: { economy: 2 } });
    const tInertia = forecastCabinetYear(withInertia, { year: 2002 });
    assert.deepEqual(tInertia.inertiaHints, getPendingInertiaHints(withInertia));
  });
});
