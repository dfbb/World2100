import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../js/data/countries_193.js';
import { POLICY_CAUSAL_EFFECTS } from '../js/data/causal_graph.js';
import { SIM_BALANCE } from '../js/data/sim_design.js';
import { createWorldState } from '../js/engine/world_sim.js';
import { setVassal, getWorldGeo } from '../js/engine/geopolitics.js';
import {
  createCountryState,
  stepCountryYear,
  getPendingInertiaHints,
  addInertia,
  computeScandalLeakProb,
  hasSeaLevelSurvival,
  EARLY_LIBERTY_GRACE_END_YEAR,
  COLLAPSE_STABILITY_STREAK,
} from '../js/engine/sim.js';
import {
  ADVISOR_ROLES,
  ADVISOR_I18N_KEYS,
  estimateAnnualTrends,
  detectCabinetAlerts,
  inferNationalGoal,
  buildMinisterAdvice,
  buildAllCabinetAdvice,
  syncAdvisorShakeState,
  acknowledgeAdvisorShake,
} from '../js/ui/cabinet_advisor.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ADVISOR_SRC_PATH = path.resolve(__dirname, '../js/ui/cabinet_advisor.js');

const EXPECTED_BASELINE_DIST_2000 = {
  base_great_power: 21,
  base_island_haven: 58,
  base_prosperity_hub: 17,
  base_resource_transition: 31,
  base_developing_catchup: 46,
  base_balanced_rise: 20,
};

const REQUIRED_POPOVER_UI_KEYS = [
  'advisor.goal_label',
  'advisor.baseline_label',
  'advisor.layer.crisis',
  'advisor.layer.warning',
  'advisor.layer.baseline',
  'advisor.panel_aria',
  'advisor.card_hint',
  'advisor.urgency.urgent',
  'advisor.urgency.advisory',
  'advisor.urgency.steady',
  'advisor.rec_badge',
  'advisor.rec_alt',
  'advisor.exec_policy',
  'advisor.exec_swiss_faction',
  'advisor.exec_swiss_auto',
  'advisor.cta.open_draft_tech',
  'advisor.cta.open_draft_secret',
  'advisor.cta.open_draft_domestic',
  'advisor.cta.open_draft_diplomacy',
  'advisor.cta.open_action_diplo',
  'advisor.cta.open_action_military',
  'advisor.cta.open_action_fiscal',
  'advisor.warn_scandal_prob',
  'advisor.margin_chip',
  'advisor.goal_pill_crisis',
  'advisor.goal_pill_baseline',
];

const FORBIDDEN_REC_STATUSES = new Set(['current', 'already_completed', 'max']);

function actionSignature(rec) {
  return [
    rec.kind ?? '',
    rec.slot ?? '',
    rec.optionId ?? '',
    rec.pillar ?? '',
    rec.tab ?? '',
    rec.factionId ?? '',
  ].join('|');
}

function assertValidAdviceKeys(result, keySet, label) {
  assert.ok(keySet.has(`advisor.goal.${result.goal.goalId}`), `${label}: missing goal key ${result.goal.goalId}`);
  assert.ok(
    keySet.has(`advisor.goal.${result.goal.baselineGoalId}`),
    `${label}: missing baselineGoal key ${result.goal.baselineGoalId}`,
  );
  assert.ok(keySet.has(`advisor.layer.${result.goal.layer}`), `${label}: missing layer key ${result.goal.layer}`);
  for (const role of ADVISOR_ROLES) {
    const adv = result.byRole[role];
    assert.ok(adv, `${label}: missing advice for ${role}`);
    assert.equal(adv.role, role);
    assert.ok(['urgent', 'advisory', 'steady'].includes(adv.urgency), `${label}.${role}: bad urgency ${adv.urgency}`);
    assert.ok(keySet.has(adv.domainKey), `${label}.${role}: missing domainKey ${adv.domainKey}`);
    assert.ok(keySet.has(adv.diagnosisKey), `${label}.${role}: missing diagnosisKey ${adv.diagnosisKey}`);
    assert.ok(adv.diagnosisParams && typeof adv.diagnosisParams === 'object');
    assert.ok(Array.isArray(adv.recommendations) && adv.recommendations.length <= 2);
    if (adv.holdKey !== null) {
      assert.ok(keySet.has(adv.holdKey), `${label}.${role}: missing holdKey ${adv.holdKey}`);
    }
    for (const rec of adv.recommendations) {
      assert.ok(
        !FORBIDDEN_REC_STATUSES.has(rec.briefModel?.status),
        `${label}.${role}: forbidden status ${rec.briefModel?.status}`,
      );
      assert.equal(rec.executable, rec.briefModel?.status === 'ready');
      assert.ok(Array.isArray(rec.warnings));
      assert.ok(
        ['policy', 'swiss', 'open_draft', 'open_strategic'].includes(rec.kind),
        `${label}.${role}: unexpected rec.kind ${rec.kind}`,
      );
      if (rec.kind === 'policy') {
        assert.notEqual(rec.slot, 'secretProject', `${label}.${role}: legacy secretProject emitted`);
      }
      if (rec.kind === 'open_draft') {
        assert.ok(['tech', 'secret', 'domestic', 'diplomacy'].includes(rec.pillar), `${label}.${role}: bad pillar ${rec.pillar}`);
        assert.ok(keySet.has(rec.labelKey), `${label}.${role}: missing open_draft labelKey ${rec.labelKey}`);
      }
      if (rec.kind === 'open_strategic') {
        assert.ok(['bloc', 'military', 'fiscal'].includes(rec.tab), `${label}.${role}: bad strategic tab ${rec.tab}`);
        assert.ok(keySet.has(rec.labelKey), `${label}.${role}: missing open_strategic labelKey ${rec.labelKey}`);
      }
      if (rec.kind === 'policy' && rec.slot === 'regimeTrack') {
        assert.ok(
          rec.warnings.some((w) => w.kind === 'regime_pain' && w.years === 3),
          `${label}.${role}: regimeTrack ${rec.optionId} missing regime_pain warning`,
        );
      }
      assert.ok(
        Array.isArray(rec.tradeoffs) && rec.tradeoffs.length <= 3,
        `${label}.${role}: tradeoffs must be array of length <= 3`,
      );
      for (const tr of rec.tradeoffs) {
        assert.ok(
          ['metric', 'faction', 'anti_synergy', 'lost_synergy', 'leak_prob', 'cost'].includes(tr.kind),
          `${label}.${role}: unexpected tradeoff kind ${tr.kind}`,
        );
      }
      if (rec.dissent !== null) {
        assert.equal(typeof rec.dissent, 'object', `${label}.${role}: invalid dissent`);
        assert.ok(ADVISOR_ROLES.includes(rec.dissent.role), `${label}.${role}: invalid dissent.role ${rec.dissent.role}`);
        assert.notEqual(rec.dissent.role, role, `${label}.${role}: dissent.role must differ from speaker`);
        assert.ok(keySet.has(rec.dissent.key), `${label}.${role}: unlisted dissent key ${rec.dissent.key}`);
        assert.ok(rec.dissent.params && typeof rec.dissent.params === 'object');
      }
      assert.ok(
        rec.stance === null || rec.stance === 'cautious' || rec.stance === 'bold',
        `${label}.${role}: invalid stance ${rec.stance}`,
      );
    }
    if (adv.recommendations.length < 2) {
      for (const rec of adv.recommendations) {
        assert.equal(rec.stance, null, `${label}.${role}: single rec must have stance null`);
      }
    }
  }
}

function assertDisjointCabinetActions(result, label) {
  const seen = new Map();
  for (const role of ADVISOR_ROLES) {
    for (const rec of result.byRole[role].recommendations) {
      const sig = actionSignature(rec);
      assert.equal(
        seen.has(sig),
        false,
        `${label}: duplicate action ${sig} emitted by ${seen.get(sig)} and ${role}`,
      );
      seen.set(sig, role);
    }
  }
}

function makeWarringWorld(warringCount, extraOverrides = {}) {
  const nations = {};
  for (let i = 0; i < warringCount; i += 1) {
    const a = COUNTRIES_193[i].iso3;
    const b = COUNTRIES_193[i % 2 === 0 ? i + 1 : i - 1]?.iso3 || 'USA';
    nations[a] = { iso3: a, status: 'active', atWarWith: b };
  }
  for (const [iso3, val] of Object.entries(extraOverrides)) {
    nations[iso3] = val;
  }
  return { year: 2030, nations, nuclearWinter: 0, doomsdayClock: 25 };
}

describe('cabinet_advisor.js exports and zero-DOM purity', () => {
  it('exports frozen ADVISOR_ROLES and unique frozen ADVISOR_I18N_KEYS covering popover UI labels', () => {
    assert.deepEqual(ADVISOR_ROLES, ['finance', 'military', 'tech', 'diplomacy', 'interior', 'broker']);
    assert.ok(Object.isFrozen(ADVISOR_ROLES));
    assert.ok(Array.isArray(ADVISOR_I18N_KEYS));
    assert.ok(Object.isFrozen(ADVISOR_I18N_KEYS));
    const keySet = new Set(ADVISOR_I18N_KEYS);
    assert.equal(keySet.size, ADVISOR_I18N_KEYS.length, 'ADVISOR_I18N_KEYS must not contain duplicates');
    for (const k of ADVISOR_I18N_KEYS) {
      assert.ok(
        typeof k === 'string' && (k.startsWith('advisor.') || k === 'synergy.oecd_decay_hint'),
        `unexpected key format: ${k}`,
      );
    }
    for (const reqKey of REQUIRED_POPOVER_UI_KEYS) {
      assert.ok(keySet.has(reqKey), `missing required popover UI key: ${reqKey}`);
    }
  });

  it('contains zero hardcoded CJK characters, zero DOM globals, and zero legacy secretProject/upgrade_tech leftovers', () => {
    const src = fs.readFileSync(ADVISOR_SRC_PATH, 'utf8');
    assert.equal(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/.test(src), false, 'hardcoded CJK found');
    assert.equal(/\b(document|window|HTMLElement)\b/.test(src), false, 'DOM global found');
    assert.equal(/\bsecretProject\b/.test(src), false, 'legacy secretProject leftover found');
    assert.equal(/\bupgrade_tech\b/.test(src), false, 'legacy upgrade_tech leftover found');
    assert.equal(/\brush_project\b/.test(src), false, 'legacy rush_project leftover found');
    assert.equal(/\benact_ubi\b/.test(src), false, 'legacy enact_ubi leftover found');
    assert.equal(/\bpassiveDeltasPerLevel\b/.test(src), false, 'legacy passiveDeltasPerLevel leftover found');
    assert.equal(/\bbuildTechBriefModel\b/.test(src), false, 'legacy buildTechBriefModel leftover found');
  });

  it('reuses exported hasSeaLevelSurvival from sim.js', () => {
    assert.equal(typeof hasSeaLevelSurvival, 'function');
    const tuv = createCountryState('TUV', makeRng(1));
    assert.equal(hasSeaLevelSurvival(tuv), false);
    tuv.wonders.add('space_elevator');
    assert.equal(hasSeaLevelSurvival(tuv), true);
  });
});

describe('1. 193-country year-2000 baseline coverage and singularity sprint', () => {
  it('covers all 193 UN nations with exact 2000 baseline distribution summing to 193', () => {
    const keySet = new Set(ADVISOR_I18N_KEYS);
    const dist = {};
    for (const c of COUNTRIES_193) {
      const st = createCountryState(c.iso3, makeRng(10));
      const all = buildAllCabinetAdvice(st, { year: 2000 });
      assertValidAdviceKeys(all, keySet, c.iso3);
      assertDisjointCabinetActions(all, `${c.iso3}@2000`);
      const bg = all.goal.baselineGoalId;
      dist[bg] = (dist[bg] || 0) + 1;
    }
    const total = Object.values(dist).reduce((sum, n) => sum + n, 0);
    assert.equal(total, 193);
    assert.deepEqual(dist, EXPECTED_BASELINE_DIST_2000);
  });

  it('promotes Era II+ high-tech prosperous non-great-power to base_singularity_sprint only when a slot is open', () => {
    const che = createCountryState('CHE', makeRng(2));
    che.year = 2030;
    che.tech = 82;
    che.powerRank = 36;
    che.prosperityRank = 5;

    const openBoth = inferNationalGoal(che, {
      year: 2030,
      singularityHolders: { agi: null, superhuman: null },
    });
    assert.equal(openBoth.baselineGoalId, 'base_singularity_sprint');

    const openOne = inferNationalGoal(che, {
      year: 2030,
      singularityHolders: { agi: 'USA', superhuman: null },
    });
    assert.equal(openOne.baselineGoalId, 'base_singularity_sprint');

    const full = inferNationalGoal(che, {
      year: 2030,
      singularityHolders: { agi: 'USA', superhuman: 'CHN' },
    });
    assert.notEqual(full.baselineGoalId, 'base_singularity_sprint');
    assert.equal(full.baselineGoalId, 'base_prosperity_hub');

    const usa = createCountryState('USA', makeRng(2));
    usa.year = 2030;
    usa.tech = 95;
    const usaGoal = inferNationalGoal(usa, {
      year: 2030,
      singularityHolders: { agi: null, superhuman: null },
    });
    assert.equal(usaGoal.baselineGoalId, 'base_great_power');
  });
});

describe('2. Year-2000 zero false-positive shake calibration', () => {
  it('emits zero urgent alerts for USA, JPN, FRA, BRA, IND, DEU, CHE, TUV in year 2000', () => {
    for (const iso3 of ['USA', 'JPN', 'FRA', 'BRA', 'IND', 'DEU', 'CHE', 'TUV']) {
      const st = createCountryState(iso3, makeRng(3));
      const all = buildAllCabinetAdvice(st, { year: 2000 });
      for (const role of ADVISOR_ROLES) {
        assert.notEqual(
          all.byRole[role].urgency,
          'urgent',
          `${iso3}.${role} unexpectedly urgent: ${all.byRole[role].alert?.alertKey}`,
        );
        assert.equal(all.byRole[role].alert, null);
      }
    }
  });

  it('respects year <= 2028 liberty redline grace for CHN and triggers stability_critical for AFG in year 2000', () => {
    const chn = createCountryState('CHN', makeRng(3));
    const chn2000 = buildAllCabinetAdvice(chn, { year: 2000 });
    assert.equal(chn2000.byRole.interior.alert, null, 'CHN year 2000 must be inside liberty grace period');
    assert.notEqual(chn2000.byRole.interior.urgency, 'urgent');

    chn.year = EARLY_LIBERTY_GRACE_END_YEAR;
    const chn2028 = buildAllCabinetAdvice(chn, { year: EARLY_LIBERTY_GRACE_END_YEAR });
    assert.equal(chn2028.byRole.interior.alert, null, 'CHN year 2028 boundary must remain inside liberty grace period');

    chn.year = EARLY_LIBERTY_GRACE_END_YEAR + 1;
    const chn2029 = buildAllCabinetAdvice(chn, { year: EARLY_LIBERTY_GRACE_END_YEAR + 1 });
    assert.equal(chn2029.byRole.interior.urgency, 'urgent');
    assert.equal(chn2029.byRole.interior.alert?.alertKey, 'interior:liberty_redline');
    assert.equal(chn2029.goal.layer, 'warning');
    assert.equal(chn2029.goal.goalId, 'warn_liberty_cliff');

    const afg = createCountryState('AFG', makeRng(3));
    const afgAdv = buildAllCabinetAdvice(afg, { year: 2000 });
    assert.equal(afgAdv.byRole.interior.urgency, 'urgent');
    assert.equal(afgAdv.byRole.interior.alert?.alertKey, 'interior:stability_critical');
    assert.equal(afgAdv.goal.layer, 'crisis');
    assert.equal(afgAdv.goal.goalId, 'crisis_regime_stability');
  });
});

describe('3. estimateAnnualTrends matches all deterministic stepCountryYear deductions', () => {
  it('computes calibrated sim-v3.9 2000 netFiscal and bureaucracyDrag matching stepCountryYear for BRA, IND, and USA', () => {
    for (const [iso, expectedDrag] of [['BRA', 0.3], ['IND', 0.48], ['USA', 0.6], ['CHE', 0]]) {
      const st = createCountryState(iso, makeRng(1));
      const est = estimateAnnualTrends(st, { year: 2000 });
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

  it('matches nuclearWinter, liberty < 25 (with y <= 2028 grace & streak >= 3), protestActive, card/project upkeep, OECD decay, and regime pain', () => {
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

    const clean = estimateAnnualTrends(base, { year: 2030, globalNuclearWinter: 0 });

    // nuclearWinter deduction (sim-v3.9: ecology -0.22x, happiness -0.14x)
    const winter = estimateAnnualTrends(base, { year: 2030, globalNuclearWinter: 20 });
    assert.ok(Math.abs((winter.deltas.ecology - clean.deltas.ecology) - (-4.4)) < 1e-4);
    assert.ok(Math.abs((winter.deltas.happiness - clean.deltas.happiness) - (-2.8)) < 1e-4);

    // liberty < 25 inside grace period (year <= 2028): no redline stability/prestige hit
    const lowLibGrace = { ...base, year: 2025, liberty: 20, lowLibertyStreak: 0 };
    const tGrace = estimateAnnualTrends(lowLibGrace, { year: 2025 });
    const simGrace = structuredClone(lowLibGrace);
    simGrace.flags = new Set();
    simGrace.wonders = new Set();
    simGrace.onceFired = new Set();
    stepCountryYear(simGrace, { year: 2025, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 });
    assert.ok(Math.abs((simGrace.stability - lowLibGrace.stability) - tGrace.deltas.stability) < 1e-3);
    assert.ok(Math.abs((simGrace.prestige - lowLibGrace.prestige) - tGrace.deltas.prestige) < 1e-3);

    // liberty < 25 AFTER grace period (year 2030): -0.20 stab, -0.28 prestige, and -0.22 happiness when nextStreak >= 3
    const lowLib0 = { ...base, liberty: 20, lowLibertyStreak: 0 };
    const lowLib2 = { ...base, liberty: 20, lowLibertyStreak: 2 };
    const tLow0 = estimateAnnualTrends(lowLib0, { year: 2030 });
    const tLow2 = estimateAnnualTrends(lowLib2, { year: 2030 });
    const simLow0 = structuredClone(lowLib0);
    simLow0.flags = new Set();
    simLow0.wonders = new Set();
    simLow0.onceFired = new Set();
    stepCountryYear(simLow0, { year: 2030, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 });
    assert.ok(Math.abs((simLow0.stability - lowLib0.stability) - tLow0.deltas.stability) < 1e-3);
    assert.ok(Math.abs((simLow0.prestige - lowLib0.prestige) - tLow0.deltas.prestige) < 1e-3);

    assert.ok(Math.abs((tLow2.deltas.happiness - tLow0.deltas.happiness) - (-0.22)) < 1e-4);
    const simLow2 = structuredClone(lowLib2);
    simLow2.flags = new Set();
    simLow2.wonders = new Set();
    simLow2.onceFired = new Set();
    stepCountryYear(simLow2, { year: 2030, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 });
    assert.ok(Math.abs((simLow2.happiness - lowLib2.happiness) - tLow2.deltas.happiness) < 1e-3);

    // protestActive via happiness > 75
    const happyHigh = { ...base, happiness: 80 };
    const tHappy = estimateAnnualTrends(happyHigh, { year: 2030 });
    assert.ok(Math.abs((tHappy.deltas.stability - clean.deltas.stability) - (-0.4)) < 1e-4);

    // protestActive via rank1Streak >= 3 and bureaucracy drag (-1.4x economy)
    const r1Base = { ...base, powerRank: 1, rank1Streak: 2 };
    const r1Protest = { ...base, powerRank: 1, rank1Streak: 3 };
    const tR1Base = estimateAnnualTrends(r1Base, { year: 2030, powerRank: 1 });
    const tR1Protest = estimateAnnualTrends(r1Protest, { year: 2030, powerRank: 1 });
    assert.ok(Math.abs((tR1Protest.deltas.stability - tR1Base.deltas.stability) - (-0.4)) < 1e-4);
    assert.ok(Math.abs((tR1Base.deltas.economy - clean.deltas.economy) - (-0.6 * 1.4)) < 1e-4);

    // regimePainYearsRemaining > 0 (sim-v3.9 pain: stability -4.8, economy -3.0, treasury -3.6 divided by 3)
    const inPain = { ...base, regimePainYearsRemaining: 2, policies: { ...base.policies, regimeTrack: 'parliament' } };
    const tPain = estimateAnnualTrends(inPain, { year: 2030 });
    assert.ok(Math.abs((tPain.deltas.stability - clean.deltas.stability) - (-4.8 / 3)) < 1e-3);
    assert.ok(Math.abs((tPain.deltas.economy - clean.deltas.economy) - (-3.0 / 3)) < 1e-3);
    assert.ok(Math.abs((tPain.netFiscal - clean.netFiscal) - (-3.6 / 3)) < 1e-3);

    // Card annual yields + upkeep + activeProject upkeep + world_vault OECD decay (with oecd_shield)
    const withCards = {
      ...base,
      ownedCards: ['t_stem_reform', 't_sovereign_cloud'],
      activeProject: { cardId: 's_space_elevator', wonderId: 'space_elevator', yearsLeft: 2, totalYears: 3, progress: 34 },
      wonders: new Set(['immortality']),
    };
    const tCards = estimateAnnualTrends(withCards, { year: 2030 });
    assert.equal(tCards.cardUpkeep, 0.5);
    assert.equal(tCards.wonderUpkeep, SIM_BALANCE.upkeep.WONDER_ANNUAL_UPKEEP);
    assert.equal(tCards.projUpkeep, SIM_BALANCE.upkeep.PROJECT_ANNUAL_UPKEEP);
    const simCards = structuredClone(withCards);
    simCards.flags = new Set();
    simCards.wonders = new Set(['immortality']);
    simCards.onceFired = new Set();
    const preT = simCards.treasury;
    const preD = simCards.cumulativeDebt;
    stepCountryYear(simCards, { year: 2030, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 });
    assert.ok(Math.abs(tCards.netFiscal - ((simCards.treasury - preT) - (simCards.cumulativeDebt - preD))) < 0.01);

    // OECD decay reduced by oecd_shield card (s_crypto_darkpool: 0.44 shield)
    const vaultRaw = { ...base, policies: { ...base.policies, budgetFocus: 'tax_haven', diploStance: 'neutral' }, taxHavenStreak: 16 };
    const vaultShield = { ...vaultRaw, ownedCards: ['s_crypto_darkpool'] };
    const tVaultRaw = estimateAnnualTrends(vaultRaw, { year: 2030 });
    const tVaultShield = estimateAnnualTrends(vaultShield, { year: 2030 });
    assert.ok(tVaultShield.worldVaultDeltas.treasury > tVaultRaw.worldVaultDeltas.treasury);
    assert.equal(tVaultRaw.worldVaultDeltas.prestige, -0.45);

    // Tech track passiveDeltasPerLevel is NOT double-counted
    const highTrack = { ...base, techLevels: { ai: 5, robotics: 5, biotech: 5, fusion: 5, space: 5, interstellar: 5 } };
    const tHighTrack = estimateAnnualTrends(highTrack, { year: 2030 });
    assert.equal(tHighTrack.deltas.tech, clean.deltas.tech);
    assert.equal(tHighTrack.netFiscal, clean.netFiscal);

    // inertiaHints forwarded without mutating state
    const withInertia = createCountryState('POL', makeRng(5));
    addInertia(withInertia, { targetYear: 2005, originYear: 2001, originKey: 'test', deltas: { economy: 2 } });
    const tInertia = estimateAnnualTrends(withInertia, { year: 2002 });
    assert.deepEqual(tInertia.inertiaHints, getPendingInertiaHints(withInertia));
  });
});

describe('4. Permanent event flags are time-bounded and imf_restructured is ignored', () => {
  it('expires pandemic_active after window both with and without historyLog', () => {
    const withLog = createCountryState('FRA', makeRng(6));
    withLog.flags.add('pandemic_active');
    withLog.historyLog.push({
      year: 2021,
      kind: 'event',
      eventId: 'hist_2020_global_pandemic',
      optionKey: 'strict_quarantine_masks',
    });
    assert.equal(inferNationalGoal({ ...withLog, year: 2021 }, { year: 2021 }).goalId, 'crisis_ecology_pandemic');
    assert.equal(inferNationalGoal({ ...withLog, year: 2025 }, { year: 2025 }).goalId, 'crisis_ecology_pandemic');
    assert.notEqual(inferNationalGoal({ ...withLog, year: 2026 }, { year: 2026 }).goalId, 'crisis_ecology_pandemic');
    assert.notEqual(inferNationalGoal({ ...withLog, year: 2055 }, { year: 2055 }).goalId, 'crisis_ecology_pandemic');

    const noLog = createCountryState('FRA', makeRng(6));
    noLog.flags.add('pandemic_active');
    assert.equal(inferNationalGoal({ ...noLog, year: 2021 }, { year: 2021 }).goalId, 'crisis_ecology_pandemic');
    assert.equal(inferNationalGoal({ ...noLog, year: 2024 }, { year: 2024 }).goalId, 'crisis_ecology_pandemic');
    assert.notEqual(inferNationalGoal({ ...noLog, year: 2026 }, { year: 2026 }).goalId, 'crisis_ecology_pandemic');
    assert.notEqual(inferNationalGoal({ ...noLog, year: 2055 }, { year: 2055 }).goalId, 'crisis_ecology_pandemic');
  });

  it('expires sanctioned after 6-year window both with and without historyLog', () => {
    const withLog = createCountryState('DEU', makeRng(7));
    withLog.flags.add('sanctioned');
    withLog.historyLog.push({
      year: 2022,
      kind: 'event',
      eventId: 'hist_2022_grain_gas_bottleneck',
      optionKey: 'reroute_eastbound_pipes',
    });
    assert.equal(
      detectCabinetAlerts({ ...withLog, year: 2024 }, { year: 2024 }).byRole.diplomacy?.alertKey,
      'diplomacy:sanctioned',
    );
    assert.equal(
      detectCabinetAlerts({ ...withLog, year: 2028 }, { year: 2028 }).byRole.diplomacy?.alertKey,
      'diplomacy:sanctioned',
    );
    assert.equal(
      detectCabinetAlerts({ ...withLog, year: 2029 }, { year: 2029 }).byRole.diplomacy,
      null,
    );
    assert.equal(
      detectCabinetAlerts({ ...withLog, year: 2055 }, { year: 2055 }).byRole.diplomacy,
      null,
    );

    // Late-game sanction event in 2040
    const lateLog = createCountryState('DEU', makeRng(7));
    lateLog.flags.add('sanctioned');
    lateLog.historyLog.push({ year: 2040, kind: 'event', eventId: 'evt_sanction_trade', optionKey: 'defy' });
    assert.equal(
      detectCabinetAlerts({ ...lateLog, year: 2046 }, { year: 2046 }).byRole.diplomacy?.alertKey,
      'diplomacy:sanctioned',
    );
    assert.equal(
      detectCabinetAlerts({ ...lateLog, year: 2047 }, { year: 2047 }).byRole.diplomacy,
      null,
    );

    const noLog = createCountryState('DEU', makeRng(7));
    noLog.flags.add('sanctioned');
    assert.equal(
      detectCabinetAlerts({ ...noLog, year: 2025 }, { year: 2025 }).byRole.diplomacy?.alertKey,
      'diplomacy:sanctioned',
    );
    assert.equal(
      detectCabinetAlerts({ ...noLog, year: 2029 }, { year: 2029 }).byRole.diplomacy,
      null,
    );
  });

  it('never triggers crisis_fiscal_rescue from imf_restructured alone', () => {
    const st = createCountryState('BRA', makeRng(8));
    st.year = 2055;
    st.flags.add('imf_restructured');
    st.cumulativeDebt = 40;
    st.debtHighStreak = 0;
    st.treasury = 90;
    const goal = inferNationalGoal(st, { year: 2055 });
    assert.notEqual(goal.goalId, 'crisis_fiscal_rescue');
    assert.equal(detectCabinetAlerts(st, { year: 2055 }).byRole.finance, null);
  });
});

describe('5. Read-only war and globalWorldWar derivation', () => {
  it('derives atWar from _world_war_active or world.nations[iso3].atWarWith without mutation', () => {
    const stFlag = createCountryState('FRA', makeRng(9));
    stFlag.year = 2032;
    stFlag.flags.add('_world_war_active');
    const flagRes = buildAllCabinetAdvice(stFlag, { year: 2032 });
    assert.equal(flagRes.goal.goalId, 'crisis_war_defense');
    assert.equal(flagRes.byRole.military.alert?.alertKey, 'military:war_active');

    const stWorld = createCountryState('FRA', makeRng(9));
    stWorld.year = 2032;
    const world = makeWarringWorld(0, { FRA: { iso3: 'FRA', status: 'active', atWarWith: 'DEU' } });
    const worldRes = buildAllCabinetAdvice(stWorld, { year: 2032 }, { world });
    assert.equal(worldRes.goal.goalId, 'crisis_war_defense');
    assert.equal(worldRes.byRole.military.alert?.alertKey, 'military:war_active');
    assert.equal(stWorld.flags.has('_world_war_active'), false);
    assert.equal(stWorld.flags.has('at_war'), false);
  });

  it('derives globalWorldWar only when >= 12 nations have atWarWith', () => {
    const che = createCountryState('CHE', makeRng(9));
    che.year = 2035;
    che.policies.diploStance = 'wolf_diplomacy';

    const w11 = makeWarringWorld(11, { CHE: { iso3: 'CHE', status: 'active', atWarWith: null } });
    const res11 = buildAllCabinetAdvice(che, { year: 2035 }, { world: w11 });
    assert.notEqual(res11.goal.goalId, 'crisis_war_defense');
    assert.equal(res11.byRole.military.alert, null);
    assert.equal(res11.byRole.diplomacy.alert, null);

    const w12 = makeWarringWorld(12, { CHE: { iso3: 'CHE', status: 'active', atWarWith: null } });
    const res12 = buildAllCabinetAdvice(che, { year: 2035 }, { world: w12 });
    assert.equal(res12.goal.goalId, 'crisis_war_defense');
    assert.equal(res12.byRole.military.alert?.alertKey, 'military:war_active');
    assert.equal(res12.byRole.diplomacy.alert?.alertKey, 'diplomacy:war_stance_exposure');
  });
});

describe('6. Strictly disjoint six-minister action pools', () => {
  it('never emits duplicate actions across any two ministers in crisis, synergy, guns_over_butter, and singularity states', () => {
    const keySet = new Set(ADVISOR_I18N_KEYS);
    const scenarios = [
      {
        name: 'fiscal_bankruptcy',
        build: () => {
          const st = createCountryState('USA', makeRng(11));
          st.year = 2035;
          st.cumulativeDebt = 210;
          st.debtHighStreak = 1;
          st.treasury = 10;
          st.policies.budgetFocus = 'welfare';
          st.activeProject = { cardId: 's_space_elevator', wonderId: 'space_elevator', yearsLeft: 2, totalYears: 3, progress: 34 };
          return { st, ctx: { year: 2035 } };
        },
      },
      {
        name: 'guns_over_butter_era1',
        build: () => {
          const st = createCountryState('IND', makeRng(12));
          st.year = 2015;
          st.economy = 28;
          st.policies.budgetFocus = 'military';
          return { st, ctx: { year: 2015 } };
        },
      },
      {
        name: 'guns_over_butter_era2',
        build: () => {
          const st = createCountryState('IND', makeRng(12));
          st.year = 2035;
          st.economy = 28;
          st.tech = 70;
          st.policies.budgetFocus = 'military';
          return { st, ctx: { year: 2035 } };
        },
      },
      {
        name: 'superhuman_sprint_era2',
        build: () => {
          const st = createCountryState('CHE', makeRng(13));
          st.year = 2040;
          st.tech = 95;
          st.treasury = 120;
          st.techLevels.biotech = 4;
          st.techLevels.robotics = 1;
          return {
            st,
            ctx: { year: 2040, singularityHolders: { agi: 'USA', superhuman: null } },
          };
        },
      },
      {
        name: 'multi_synergy_chaos',
        build: () => {
          const st = createCountryState('FRA', makeRng(14));
          st.year = 2055;
          st.policies.budgetFocus = 'tax_haven';
          st.policies.diploStance = 'isolation';
          st.policies.regimeTrack = 'commune';
          st.techLevels.robotics = 3;
          st.ecology = 20;
          st.stability = 26;
          st.activeUltimatums = { workers: { issuedYear: 2054, deadlineYear: 2056 } };
          st.factions.workers = 16;
          return { st, ctx: { year: 2055, globalNuclearWinter: 25, doomsdayClock: 80 } };
        },
      },
      {
        name: 'sea_level_2055',
        build: () => {
          const st = createCountryState('TUV', makeRng(15));
          st.year = 2055;
          st.tech = 60;
          st.treasury = 80;
          return { st, ctx: { year: 2055 } };
        },
      },
      {
        name: 'v39_all_six_ministers_active',
        build: () => {
          const st = createCountryState('DEU', makeRng(16));
          st.year = 2045;
          st.treasury = 240;
          st.tech = 120;
          st.policies.diploStance = 'ally_bloc';
          st.policies.regimeTrack = 'strongman';
          st.liberty = 80;
          st.stability = 45;
          st.intel = 16;
          st.hasNukes = false;
          return {
            st,
            ctx: {
              year: 2045,
              vassals: [{ iso3: 'AUT', vassalLoyalty: 18 }],
              blocId: 'eu_bloc',
              blocs: { eu_bloc: { id: 'eu_bloc', active: true, cohesion: 66, memberCount: 38 } },
            },
          };
        },
      },
    ];

    for (const sc of scenarios) {
      const { st, ctx } = sc.build();
      const all = buildAllCabinetAdvice(st, ctx);
      assertValidAdviceKeys(all, keySet, sc.name);
      assertDisjointCabinetActions(all, sc.name);
    }
  });
});

describe('7. Safety valves, risk badges, honest blocked status, and no invalid recommendations', () => {
  it('never emits legacy secretProject or manual tech-upgrade CTAs even with high doomsday and activeProject', () => {
    const st = createCountryState('DEU', makeRng(20));
    st.year = 2035;
    st.hasNukes = false;
    st.activeProject = { cardId: 's_space_elevator', wonderId: 'space_elevator', yearsLeft: 2, totalYears: 3, progress: 34 };
    st.cumulativeDebt = 20;
    st.tech = 100;
    const all = buildAllCabinetAdvice(st, { year: 2035, doomsdayClock: 80 });
    for (const role of ADVISOR_ROLES) {
      for (const rec of all.byRole[role].recommendations) {
        assert.notEqual(rec.slot, 'secretProject', `${role} emitted legacy secretProject`);
        assert.notEqual(rec.kind, 'tech', `${role} emitted legacy manual tech upgrade`);
      }
    }
    assert.equal(all.byRole.tech.diagnosisKey, 'advisor.diag.tech.project_active');
    assert.equal(all.byRole.tech.diagnosisParams.cardId, 's_space_elevator');
    assert.equal(all.byRole.tech.diagnosisParams.years, 2);
  });

  it('pushes welfare instead of regimeTrack when stability < 28 without liberty redline or regime_schizophrenia', () => {
    const st = createCountryState('FRA', makeRng(21));
    st.year = 2015;
    st.stability = 22;
    st.liberty = 60;
    st.happiness = 45;
    st.policies.regimeTrack = 'parliament';
    st.policies.budgetFocus = 'balanced';
    const adv = buildMinisterAdvice(st, { year: 2015 }, 'interior');
    assert.equal(adv.urgency, 'urgent');
    assert.equal(adv.alert?.alertKey, 'interior:stability_critical');
    assert.ok(adv.recommendations.some((r) => r.kind === 'policy' && r.slot === 'budgetFocus' && r.optionId === 'welfare'));
    assert.equal(
      adv.recommendations.some((r) => r.kind === 'policy' && r.slot === 'regimeTrack'),
      false,
      'must not suggest regimeTrack when stability < 28 without liberty redline or schizophrenia',
    );
  });

  it('attaches regime_pain warning to every regimeTrack recommendation', () => {
    const chn = createCountryState('CHN', makeRng(22));
    chn.year = 2029;
    const adv = buildMinisterAdvice(chn, { year: 2029 }, 'interior');
    const regRec = adv.recommendations.find((r) => r.kind === 'policy' && r.slot === 'regimeTrack');
    assert.ok(regRec, 'expected CHN interior to suggest parliament for liberty redline after 2028');
    assert.ok(regRec.warnings.some((w) => w.kind === 'regime_pain' && w.years === 3));
  });

  it('enforces broker restraint when leakProb >= 0.30 without ultimatum, and warns with scandal_risk when ultimatum active', () => {
    const st = createCountryState('FRA', makeRng(23));
    st.year = 2025;
    st.liberty = 80;
    st.secretLedger = [{}, {}, {}, {}, {}, {}]; // (1 - 0.93^6) * (0.28 + 0.8*0.85) ≈ 0.339 >= 0.30
    assert.ok(computeScandalLeakProb(st) >= 0.30);
    st.factions.workers = 22; // even with a faction cliff, no active ultimatum -> hold!
    const holdAdv = buildMinisterAdvice(st, { year: 2025 }, 'broker');
    assert.equal(holdAdv.urgency, 'urgent');
    assert.deepEqual(holdAdv.recommendations, []);
    assert.equal(holdAdv.holdKey, 'advisor.hold.broker_restraint');

    // Now add an active ultimatum -> must recommend targeted appease WITH scandal_risk warning
    st.activeUltimatums = { workers: { issuedYear: 2024, deadlineYear: 2026 } };
    const ultAdv = buildMinisterAdvice(st, { year: 2025 }, 'broker');
    assert.equal(ultAdv.alert?.alertKey, 'broker:ultimatum:workers');
    assert.ok(ultAdv.recommendations.length >= 1);
    assert.equal(ultAdv.recommendations[0].kind, 'swiss');
    assert.equal(ultAdv.recommendations[0].factionId, 'workers');
    assert.ok(ultAdv.recommendations[0].warnings.some((w) => w.kind === 'scandal_risk' && w.pct >= 30));
  });

  it('never recommends military budgetFocus when economy < 42 and uses military_overstretch hold in Era I crash', () => {
    const st = createCountryState('IND', makeRng(24));
    st.year = 2012;
    st.economy = 28;
    st.policies.budgetFocus = 'military';
    const mil = buildMinisterAdvice(st, { year: 2012 }, 'military');
    assert.equal(mil.recommendations.length, 0);
    assert.equal(mil.holdKey, 'advisor.hold.military_overstretch');

    const stBal = createCountryState('IND', makeRng(24));
    stBal.year = 2012;
    stBal.economy = 38;
    stBal.flags.add('_world_war_active');
    const milWar = buildMinisterAdvice(stBal, { year: 2012 }, 'military');
    assert.equal(
      milWar.recommendations.some((r) => r.kind === 'policy' && r.slot === 'budgetFocus' && r.optionId === 'military'),
      false,
    );
  });

  it('returns honest executable: false when pc = 0, cooldown active, or swissFund low, and clears sea-level alert once survived', () => {
    const st = createCountryState('USA', makeRng(25));
    st.year = 2020;
    st.pc = 0;
    st.cumulativeDebt = 195;
    st.policies.budgetFocus = 'welfare';
    const fin = buildMinisterAdvice(st, { year: 2020 }, 'finance');
    assert.ok(fin.recommendations.length >= 1);
    assert.equal(fin.recommendations[0].executable, false);
    assert.equal(fin.recommendations[0].briefModel.status, 'insufficient_pc');

    const dipSt = createCountryState('DEU', makeRng(25));
    dipSt.year = 2024;
    dipSt.flags.add('sanctioned');
    dipSt.diploCooldownUntil = 2026;
    const dip = buildMinisterAdvice(dipSt, { year: 2024 }, 'diplomacy');
    assert.ok(dip.recommendations.length >= 1);
    assert.equal(dip.recommendations[0].executable, false);
    assert.equal(dip.recommendations[0].briefModel.status, 'cooldown');

    const brkSt = createCountryState('FRA', makeRng(25));
    brkSt.year = 2024;
    brkSt.swissFund = 2;
    brkSt.activeUltimatums = { hawks: { issuedYear: 2023, deadlineYear: 2025 } };
    const brk = buildMinisterAdvice(brkSt, { year: 2024 }, 'broker');
    assert.equal(brk.recommendations[0].executable, false);
    assert.equal(brk.recommendations[0].briefModel.status, 'insufficient_swiss');

    // Sea-level survival suppresses sea_level_critical
    const tuv = createCountryState('TUV', makeRng(25));
    tuv.year = 2055;
    assert.equal(detectCabinetAlerts(tuv, { year: 2055 }).byRole.tech?.alertKey, 'tech:sea_level_critical');
    tuv.flags.add('floating_city');
    assert.equal(detectCabinetAlerts(tuv, { year: 2055 }).byRole.tech, null);
  });
});

describe('8. Two-game-year shake state machine', () => {
  function makeAdvice(role, alertKey) {
    const byRole = {};
    for (const r of ADVISOR_ROLES) {
      byRole[r] = r === role && alertKey
        ? { role: r, urgency: 'urgent', alert: { alertKey } }
        : { role: r, urgency: 'steady', alert: null };
    }
    return byRole;
  }

  it('shakes on Y and Y+1, stops at Y+2, respects ack, restarts on escalation, deletes on clear, resets on rewind', () => {
    const map = {};
    const cliff = makeAdvice('broker', 'broker:faction_cliff:workers');

    // New alert shakes for 2 game years: Y (2010) and Y+1 (2011), stops at Y+2 (2012)
    assert.equal(syncAdvisorShakeState(map, cliff, 2010).broker, true);
    assert.equal(syncAdvisorShakeState(map, cliff, 2011).broker, true);
    assert.equal(syncAdvisorShakeState(map, cliff, 2012).broker, false);
    assert.equal(syncAdvisorShakeState(map, cliff, 2013).broker, false);

    // Escalation resets 2-year window
    const ult = makeAdvice('broker', 'broker:ultimatum:workers');
    assert.equal(syncAdvisorShakeState(map, ult, 2013).broker, true);
    assert.equal(map.broker.startYear, 2013);
    assert.equal(map.broker.acknowledged, false);

    // Click acknowledgment stops immediately in same year
    assert.equal(acknowledgeAdvisorShake(map, 'broker'), true);
    assert.equal(acknowledgeAdvisorShake(map, 'broker'), false);
    assert.equal(syncAdvisorShakeState(map, ult, 2013).broker, false);
    assert.equal(syncAdvisorShakeState(map, ult, 2014).broker, false);

    // Alert clear deletes entry; re-appearing later shakes again
    const clear = makeAdvice('broker', null);
    assert.equal(syncAdvisorShakeState(map, clear, 2015).broker, false);
    assert.equal('broker' in map, false);
    assert.equal(syncAdvisorShakeState(map, ult, 2016).broker, true);

    // Year rewind while unacknowledged resets startYear and shakes for 2 years from rewound year
    assert.equal(syncAdvisorShakeState(map, ult, 2012).broker, true);
    assert.equal(map.broker.startYear, 2012);
    assert.equal(syncAdvisorShakeState(map, ult, 2013).broker, true);
    assert.equal(syncAdvisorShakeState(map, ult, 2014).broker, false);

    // reducedMotion suppresses shake flags while preserving alert lifecycle
    const rmMap = {};
    assert.equal(syncAdvisorShakeState(rmMap, cliff, 2020, { reducedMotion: true }).broker, false);
    assert.equal(rmMap.broker.alertKey, 'broker:faction_cliff:workers');
    assert.equal(rmMap.broker.startYear, 2020);
    assert.equal(rmMap.broker.acknowledged, false);
    assert.equal(syncAdvisorShakeState(rmMap, cliff, 2021, { reducedMotion: false }).broker, true);
    assert.equal(syncAdvisorShakeState(rmMap, cliff, 2022, { reducedMotion: false }).broker, false);
  });
});

describe('9. Defensive partial and heterogeneous state handling', () => {
  it('handles missing sub-objects, Array/Set/object flags, null world/worldCtx without throwing', () => {
    const keySet = new Set(ADVISOR_I18N_KEYS);
    const flagVariants = [
      ['pandemic_active', 'sanctioned'],
      new Set(['pandemic_active', 'sanctioned']),
      { pandemic_active: true, sanctioned: true },
      null,
      undefined,
    ];

    for (const flags of flagVariants) {
      const partial = {
        iso3: 'USA',
        year: 2022,
        economy: 55,
        stability: 50,
        liberty: 60,
        happiness: 55,
        ecology: 50,
        military: 45,
        prestige: 50,
        tech: 45,
        treasury: 60,
        cumulativeDebt: 30,
        pc: 3,
        flags,
      };
      const trends = estimateAnnualTrends(partial, null);
      assert.ok(Number.isFinite(trends.netFiscal));
      const all = buildAllCabinetAdvice(partial, null, { world: null });
      assertValidAdviceKeys(all, keySet, `partial_${Array.isArray(flags) ? 'array' : typeof flags}`);
      assertDisjointCabinetActions(all, `partial_${Array.isArray(flags) ? 'array' : typeof flags}`);
      if (flags) {
        assert.equal(all.goal.goalId, 'crisis_ecology_pandemic');
        assert.equal(all.byRole.diplomacy.alert?.alertKey, 'diplomacy:sanctioned');
      }
    }

    // Completely empty / null states
    assert.ok(Number.isFinite(estimateAnnualTrends({}, undefined).netFiscal));
    const emptyAll = buildAllCabinetAdvice({}, undefined, {});
    assertValidAdviceKeys(emptyAll, keySet, 'empty');
    assert.equal(emptyAll.goal.baselineGoalId, 'base_balanced_rise');

    const metaDirect = COUNTRIES_BY_ISO3.TUV;
    const tuvGoal = inferNationalGoal({ iso3: 'TUV', year: 2035, seaLevelRisk: true }, { year: 2035 }, metaDirect);
    assert.equal(tuvGoal.baselineGoalId, 'base_island_haven');
    assert.equal(tuvGoal.goalId, 'warn_sea_level_early');
  });

  it('keeps every single alert and advisory diagnosis key inside ADVISOR_I18N_KEYS', () => {
    const keySet = new Set(ADVISOR_I18N_KEYS);
    const sciCards4 = ['t_stem_reform', 't_open_weights', 't_public_genomics', 't_sovereign_cloud'];
    const fixtures = [
      (st) => { st.cumulativeDebt = 200; }, // debt_bankrupt
      (st) => { st.policies.budgetFocus = 'tax_haven'; st.policies.regimeTrack = 'commune'; }, // fiscal_black_hole
      (st) => { st.cumulativeDebt = 145; }, // debt_cliff
      (st) => { st.treasury = 10; st.economy = 20; st.navy = 0; st.army = 20; st.policies.budgetFocus = 'welfare'; }, // deficit_drain
      (st) => { st.policies.budgetFocus = 'military'; st.economy = 38; }, // guns_crash_cliff
      (st) => { st.policies.budgetFocus = 'industry'; st.ecology = 33; }, // smog_cliff
      (st, ctx) => { st.year = 2040; ctx.year = 2040; st.treasury = 210; }, // sink_ready
      (st, ctx) => { st.year = 2065; ctx.year = 2065; st.treasury = 460; }, // sink_overflow
      (st) => { st.bondsIssued = 2; st.cumulativeDebt = 96; }, // bond_hot
      (st) => { st.policies.budgetFocus = 'tax_haven'; st.taxHavenStreak = 12; }, // synergy.oecd_decay_hint
      (st, ctx) => { ctx.globalNuclearWinter = 25; }, // nuclear_crisis
      (st) => { st.flags.add('at_war'); }, // war_active
      (st, ctx) => { st.year = 2025; ctx.year = 2025; st.military = 18; }, // defense_vacuum
      (st, ctx) => { st.year = 2025; ctx.year = 2025; st.hasNukes = false; ctx.doomsdayClock = 75; }, // doomsday_high
      (st, ctx) => { ctx.vassalCount = 7; }, // military.overstretch
      (st, ctx) => { ctx.vassals = [{ iso3: 'BEL', vassalLoyalty: 19 }]; }, // military.vassal_revolt
      (st) => { st.navy = 65; st.treasury = 60; }, // military.proj_ready (advisory)
      (st, ctx) => { st.seaLevelRisk = true; st.year = 2055; ctx.year = 2055; }, // sea_level_critical
      (st, ctx) => { st.seaLevelRisk = true; st.year = 2035; ctx.year = 2035; }, // sea_level_early
      (st) => { st.ecology = 30; }, // ecology_cliff
      (st) => { st.techLevels.robotics = 2; }, // silicon_job_steal
      (st) => { st.techLevels.robotics = 3; }, // silicon_job_steal_active
      (st, ctx) => { st.year = 2040; ctx.year = 2040; st.tech = 118; st.ownedCards = ['t_stem_reform']; }, // sing_need_sci
      (st, ctx) => { st.year = 2040; ctx.year = 2040; st.tech = 118; st.ownedCards = sciCards4; }, // sing_window
      (st, ctx) => { st.year = 2035; ctx.year = 2035; st.activeProject = { cardId: 's_space_elevator', wonderId: 'space_elevator', yearsLeft: 2, totalYears: 3, progress: 34 }; }, // project_active (advisory)
      (st) => { st.treasury = 50; st.pc = 4; }, // draft_ready across 4 pillars (advisory)
      (st, ctx) => { st.year = 2024; ctx.year = 2024; st.flags.add('sanctioned'); }, // sanctioned
      (st) => { st.prestige = 15; st.policies.diploStance = 'isolation'; }, // prestige_cliff
      (st, ctx) => { ctx.doomsdayClock = 75; st.policies.diploStance = 'expansion'; }, // war_stance_exposure
      (st, ctx) => { ctx.blocId = 'eu_bloc'; ctx.blocs = { eu_bloc: { id: 'eu_bloc', active: true, cohesion: 68, memberCount: 34 } }; }, // summit_integrate
      (st, ctx) => { ctx.blocId = 'eu_bloc'; ctx.blocs = { eu_bloc: { id: 'eu_bloc', active: true, cohesion: 80, memberCount: 20, leaderIso3: 'DEU' } }; ctx.powerScore = 95; ctx.blocLeaderPowerScore = 100; }, // usurp_window
      (st, ctx) => { ctx.warsThisYear = 2; st.prestige = 60; }, // mediate_ready (advisory)
      (st) => { st.stability = 18; }, // stability_critical
      (st) => { st.stability = 29; }, // stability_cliff
      (st, ctx) => { st.year = 2029; ctx.year = 2029; st.liberty = 18; }, // liberty_redline (post-2028 grace)
      (st, ctx) => { st.year = 2029; ctx.year = 2029; st.liberty = 29; st.policies.regimeTrack = 'strongman'; }, // liberty_approaching
      (st) => { st.happiness = 28; }, // happiness_cliff
      (st) => { st.policies.regimeTrack = 'strongman'; st.liberty = 72; }, // regime_schizophrenia
      (st) => { st.activeUltimatums = { scholars: { issuedYear: 2019, deadlineYear: 2021 } }; }, // ultimatum
      (st) => { st.factions.capitalists = 21; }, // faction_cliff
      (st) => { st.lastScandalYear = 2000; }, // scandal_risk
      (st, ctx) => { st.year = 2020; ctx.year = 2020; st.swissFund = 14; st.swissCooldownUntil = 2020; }, // coup_ready (advisory)
      (st, ctx) => { st.year = 2020; ctx.year = 2020; st.hasNukes = false; st.intel = 16; st.stability = 40; }, // anti_coup_low
    ];
    const seenDiagKeys = new Set();
    for (let i = 0; i < fixtures.length; i += 1) {
      const st = createCountryState('FRA', makeRng(30 + i));
      const ctx = { year: 2000 };
      fixtures[i](st, ctx);
      const all = buildAllCabinetAdvice(st, ctx);
      assertValidAdviceKeys(all, keySet, `fixture_${i}`);
      assertDisjointCabinetActions(all, `fixture_${i}`);
      for (const a of all.goal.alerts) {
        if (a.diagnosisKey.startsWith('advisor.diag.') || a.diagnosisKey === 'synergy.oecd_decay_hint') {
          seenDiagKeys.add(a.diagnosisKey);
        }
      }
      for (const role of ADVISOR_ROLES) {
        const dk = all.byRole[role].diagnosisKey;
        if (dk.startsWith('advisor.diag.') || dk === 'synergy.oecd_decay_hint') {
          seenDiagKeys.add(dk);
        }
      }
    }
    const declaredDiagKeys = ADVISOR_I18N_KEYS.filter((k) => k.startsWith('advisor.diag.') || k === 'synergy.oecd_decay_hint');
    assert.deepEqual([...seenDiagKeys].sort(), [...declaredDiagKeys].sort());

    // Every string literal matching advisor.* in cabinet_advisor.js must be listed in ADVISOR_I18N_KEYS
    const src = fs.readFileSync(ADVISOR_SRC_PATH, 'utf8');
    const literals = src.match(/'advisor\.[a-z0-9_.]+'/g) || [];
    for (const raw of literals) {
      const key = raw.slice(1, -1);
      assert.ok(keySet.has(key), `unlisted literal key in cabinet_advisor.js: ${key}`);
    }
  });
});

describe('Task 4: 13-locale ADVISOR_I18N_KEYS completeness, placeholder parity, and live interpolation', () => {
  const extractVars = (str) => [...new Set(String(str || '').match(/\{[a-zA-Z0-9_]+\}/g) || [])].sort();

  const WAVE2_ADVISOR_PARAMS = {
    'advisor.swiss_cooldown': ['{years}'],
    'advisor.stance.cautious': [],
    'advisor.stance.bold': [],
    'advisor.tradeoff_label': [],
    'advisor.dissent_label': ['{role}'],
    'advisor.dissent.treasury': ['{val}'],
    'advisor.dissent.happiness': ['{val}'],
    'advisor.dissent.liberty': ['{val}'],
    'advisor.dissent.ecology': ['{val}'],
    'advisor.dissent.military': ['{val}'],
    'advisor.dissent.stability': ['{val}'],
    'advisor.dissent.prestige': ['{val}'],
    'advisor.dissent.faction': ['{faction}'],
    'advisor.dissent.scandal': ['{delta}', '{pct}'],
    'advisor.dissent.anti_synergy': ['{synergy}'],
    'advisor.dissent.lost_synergy': ['{synergy}'],
  };

  it('provides all baseline ADVISOR_I18N_KEYS (and Wave 2 keys once populated) across all 13 locales with exact placeholder parity to en', async () => {
    const { SUPPORTED_LANGS } = await import('../js/i18n/index.js');
    const { UI_COPY: enUi } = await import('../js/i18n/locales/en/ui.js');
    assert.equal(SUPPORTED_LANGS.length, 13);
    assert.equal(ADVISOR_I18N_KEYS.length, 147);

    const keySet = new Set(ADVISOR_I18N_KEYS);
    for (const k of Object.keys(WAVE2_ADVISOR_PARAMS)) {
      assert.ok(keySet.has(k), `Missing Wave 2 key in ADVISOR_I18N_KEYS: ${k}`);
    }

    const activeKeys = [];
    const enPlaceholders = new Map();
    for (const key of ADVISOR_I18N_KEYS) {
      const isWave2 = key in WAVE2_ADVISOR_PARAMS;
      if (isWave2 && typeof enUi[key] !== 'string') {
        // Wave 1 before locale-dev populates all 13 locales in Wave 2.
        continue;
      }
      assert.equal(typeof enUi[key], 'string', `Missing en UI key: ${key}`);
      assert.ok(enUi[key].trim().length > 0, `Empty en UI key: ${key}`);
      const vars = extractVars(enUi[key]);
      if (isWave2) {
        assert.deepEqual(vars, WAVE2_ADVISOR_PARAMS[key], `Unexpected en placeholder contract for ${key}`);
      }
      enPlaceholders.set(key, vars);
      activeKeys.push(key);
    }

    const expectedPopoverParams = {
      'advisor.exec_policy': ['{label}'],
      'advisor.exec_swiss_faction': ['{faction}'],
      'advisor.exec_swiss_auto': [],
      'advisor.cta.open_draft_tech': [],
      'advisor.cta.open_draft_secret': [],
      'advisor.cta.open_draft_domestic': [],
      'advisor.cta.open_draft_diplomacy': [],
      'advisor.cta.open_action_diplo': [],
      'advisor.cta.open_action_military': [],
      'advisor.cta.open_action_fiscal': [],
      'advisor.warn_scandal_prob': ['{pct}'],
      'advisor.margin_chip': ['{cliff}', '{margin}', '{metric}', '{val}'],
      'advisor.goal_pill_crisis': ['{baseline}', '{goal}', '{layer}'],
      'advisor.goal_pill_baseline': ['{goal}'],
      'advisor.panel_aria': [],
      'advisor.card_hint': [],
      'advisor.urgency.urgent': [],
      'advisor.urgency.advisory': [],
      'advisor.urgency.steady': [],
      'advisor.rec_badge': [],
      'advisor.rec_alt': [],
      'advisor.goal_label': [],
      'advisor.baseline_label': [],
      'advisor.layer.crisis': [],
      'advisor.layer.warning': [],
      'advisor.layer.baseline': [],
    };
    for (const [k, expectedVars] of Object.entries(expectedPopoverParams)) {
      assert.deepEqual(enPlaceholders.get(k), expectedVars, `Unexpected en placeholder contract for ${k}`);
    }

    const enKeyCount = Object.keys(enUi).length;
    assert.ok(enKeyCount >= 811, `en/ui.js expected at least 811 keys, got ${enKeyCount}`);
    for (const { code } of SUPPORTED_LANGS) {
      const { UI_COPY: locUi } = await import(`../js/i18n/locales/${code}/ui.js`);
      assert.equal(Object.keys(locUi).length, enKeyCount, `${code}/ui.js key count mismatch vs en (${enKeyCount})`);
      for (const key of activeKeys) {
        assert.equal(typeof locUi[key], 'string', `Missing ${code} UI key: ${key}`);
        assert.ok(locUi[key].trim().length > 0, `Empty ${code} UI key: ${key}`);
        assert.deepEqual(
          extractVars(locUi[key]),
          enPlaceholders.get(key),
          `Placeholder mismatch for ${code}.${key}: got ${JSON.stringify(extractVars(locUi[key]))}, expected ${JSON.stringify(enPlaceholders.get(key))}`,
        );
      }
    }
  });

  it('interpolates every emitted goalId, layer, domainKey, diagnosisKey, and holdKey with zero stray {var} across crisis/warning/baseline fixtures in sample & all 13 locales', async () => {
    const i18n = await import('../js/i18n/index.js');
    const keySet = new Set(ADVISOR_I18N_KEYS);

    const scenarios = [
      // All 6 crisis goals + all 29 alert diagnosis keys + baseline + hold cases
      ['USA', (st) => { st.cumulativeDebt = 200; }],
      ['FRA', (st) => { st.policies.budgetFocus = 'tax_haven'; st.policies.regimeTrack = 'commune'; }],
      ['IND', (st) => { st.cumulativeDebt = 145; }],
      ['BRA', (st) => { st.treasury = 10; st.policies.budgetFocus = 'welfare'; }],
      ['FRA', (st) => { st.policies.budgetFocus = 'military'; st.economy = 38; }],
      ['FRA', (st) => { st.policies.budgetFocus = 'industry'; st.ecology = 33; }],
      ['USA', (st, ctx) => { ctx.globalNuclearWinter = 25; }],
      ['FRA', (st) => { st.flags.add('at_war'); }],
      ['FRA', (st, ctx) => { st.year = 2025; ctx.year = 2025; st.military = 18; }],
      ['FRA', (st, ctx) => { st.year = 2025; ctx.year = 2025; st.hasNukes = false; ctx.doomsdayClock = 75; }],
      ['TUV', (st, ctx) => { st.seaLevelRisk = true; st.year = 2055; ctx.year = 2055; }],
      ['TUV', (st, ctx) => { st.seaLevelRisk = true; st.year = 2035; ctx.year = 2035; }],
      ['FRA', (st) => { st.ecology = 30; }],
      ['FRA', (st) => { st.ecology = 18; }],
      ['FRA', (st) => { st.techLevels.robotics = 2; }],
      ['FRA', (st) => { st.techLevels.robotics = 3; }],
      ['FRA', (st) => { st.policies.diploStance = 'ally_bloc'; st.policies.secretProject = 'nuke'; }],
      ['FRA', (st) => { st.policies.diploStance = 'isolation'; st.policies.budgetFocus = 'tax_haven'; }],
      ['FRA', (st, ctx) => { st.year = 2024; ctx.year = 2024; st.flags.add('sanctioned'); }],
      ['FRA', (st) => { st.prestige = 15; st.policies.diploStance = 'isolation'; }],
      ['FRA', (st, ctx) => { ctx.doomsdayClock = 75; st.policies.diploStance = 'expansion'; }],
      ['AFG', (st) => { st.stability = 18; }],
      ['FRA', (st) => { st.stability = 29; }],
      ['CHN', (st) => { st.liberty = 18; }],
      ['FRA', (st) => { st.liberty = 29; st.policies.regimeTrack = 'strongman'; }],
      ['FRA', (st) => { st.happiness = 28; }],
      ['FRA', (st) => { st.policies.regimeTrack = 'strongman'; st.liberty = 72; }],
      ['FRA', (st) => { st.policies.regimeTrack = 'oligarchy'; st.wonders.add('immortality'); }],
      ['FRA', (st) => { st.activeUltimatums = { scholars: { issuedYear: 2019, deadlineYear: 2021 } }; }],
      ['FRA', (st) => { st.factions.capitalists = 21; }],
      ['FRA', (st) => { st.lastScandalYear = 2000; st.secretLedger = [{ year: 2000 }, { year: 2000 }, { year: 2000 }, { year: 2000 }]; }],
      // Baseline + steady + broker soothe + broker restraint + singularity sprint
      ['USA', () => {}],
      ['JPN', (st, ctx) => { st.year = 2030; ctx.year = 2030; st.tech = 85; }],
      ['CHE', (st) => { st.factions.workers = 32; st.swissFund = 40; st.secretLedger = []; }],
      ['SAU', () => {}],
      ['ETH', () => {}],
      ['COL', () => {}],
      ['DEU', (st) => { st.treasury = 500; st.pc = 20; st.techLevels = { ai: 5, biotech: 5, energy: 5, space: 5, robotics: 5 }; }],
    ];

    const outputs = scenarios.map(([iso3, mutate], idx) => {
      const st = createCountryState(iso3, makeRng(500 + idx));
      const ctx = { year: st.year };
      mutate(st, ctx);
      return buildAllCabinetAdvice(st, ctx);
    });

    const assertResolved = (lang, key, params = {}) => {
      assert.ok(keySet.has(key), `Key not in ADVISOR_I18N_KEYS: ${key}`);
      const renderedParams = params?.factionKey
        ? { ...params, faction: i18n.t(params.factionKey) }
        : params;
      const text = i18n.t(key, renderedParams);
      assert.notEqual(text, key, `[${lang}] raw key returned for ${key}`);
      assert.ok(text.trim().length > 0, `[${lang}] empty translation for ${key}`);
      assert.equal(
        /\{[^}]+\}/.test(text),
        false,
        `[${lang}] unexpanded placeholder in ${key}: ${JSON.stringify(text)} with params ${JSON.stringify(renderedParams)}`,
      );
    };

    try {
      for (const { code } of i18n.SUPPORTED_LANGS) {
        await i18n.setLang(code, { persist: false });
        for (const all of outputs) {
          assertResolved(code, `advisor.goal.${all.goal.goalId}`);
          assertResolved(code, `advisor.goal.${all.goal.baselineGoalId}`);
          assertResolved(code, `advisor.layer.${all.goal.layer}`);
          for (const a of all.goal.alerts) {
            assertResolved(code, a.diagnosisKey, a.diagnosisParams);
          }
          for (const role of ADVISOR_ROLES) {
            const m = all.byRole[role];
            assertResolved(code, m.domainKey);
            assertResolved(code, m.diagnosisKey, m.diagnosisParams);
            assertResolved(code, `advisor.urgency.${m.urgency}`);
            if (m.holdKey) {
              assertResolved(code, m.holdKey, m.holdParams);
            }
          }
        }
      }
    } finally {
      await i18n.setLang('zh-CN', { persist: false });
    }
  });
});

describe('Review fix wave: directed margins, silicon_job_steal_active, welfare_push, and opts.world fallback', () => {
  it('renders CHN (liberty=11, post-2028) and AFG (stability=15) interior alerts with signed Delta margins and no inverted copy in en and zh-CN', async () => {
    const i18n = await import('../js/i18n/index.js');
    const chn = createCountryState('CHN', makeRng(901));
    chn.year = 2029;
    chn.liberty = 11;
    const chnAdv = buildAllCabinetAdvice(chn, { year: 2029 }).byRole.interior;
    assert.equal(chnAdv.diagnosisKey, 'advisor.diag.interior.liberty_redline');
    assert.equal(chnAdv.diagnosisParams.margin, '-14');
    assert.equal(chnAdv.metricChip.margin, '-14');

    const afg = createCountryState('AFG', makeRng(902));
    afg.stability = 15;
    const afgAdv = buildAllCabinetAdvice(afg, { year: 2000 }).byRole.interior;
    assert.equal(afgAdv.diagnosisKey, 'advisor.diag.interior.stability_critical');
    assert.equal(afgAdv.diagnosisParams.margin, '-10');
    assert.equal(afgAdv.metricChip.margin, '-10');

    const badPatterns = [
      /below\/to/i,
      /\u5dee\s*-/,
      /\u4f59\s*-/,
      /\u9918\s*-/,
      /-\d+(?:\.\d+)?\s+above/i,
    ];
    try {
      for (const lang of ['en', 'zh-CN']) {
        await i18n.setLang(lang, { persist: false });
        const chnText = i18n.t(chnAdv.diagnosisKey, chnAdv.diagnosisParams);
        const afgText = i18n.t(afgAdv.diagnosisKey, afgAdv.diagnosisParams);
        assert.ok(chnText.includes('\u0394 -14'), `[${lang}] CHN text missing Delta -14: ${chnText}`);
        assert.ok(afgText.includes('\u0394 -10'), `[${lang}] AFG text missing Delta -10: ${afgText}`);
        for (const re of badPatterns) {
          assert.equal(re.test(chnText), false, `[${lang}] CHN matched forbidden ${re}: ${chnText}`);
          assert.equal(re.test(afgText), false, `[${lang}] AFG matched forbidden ${re}: ${afgText}`);
        }
      }
    } finally {
      await i18n.setLang('zh-CN', { persist: false });
    }
  });

  it('unifies directed val - cliff metricChip.margin and renders signed Delta across all 13 locales for cross-zero alerts', async () => {
    const i18n = await import('../js/i18n/index.js');
    const crossZeroCases = [
      {
        alertKey: 'finance:guns_crash_cliff',
        mutate: (st) => { st.policies.budgetFocus = 'military'; st.economy = 30; },
        expectedMargin: '-5',
      },
      {
        alertKey: 'finance:guns_crash_cliff',
        mutate: (st) => { st.policies.budgetFocus = 'military'; st.economy = 38; },
        expectedMargin: '+3',
      },
      {
        alertKey: 'finance:smog_cliff',
        mutate: (st) => { st.policies.budgetFocus = 'industry'; st.ecology = 24; },
        expectedMargin: '-6',
      },
      {
        alertKey: 'tech:ecology_cliff',
        mutate: (st) => { st.ecology = 28; },
        expectedMargin: '-7',
      },
      {
        alertKey: 'interior:stability_critical',
        mutate: (st) => { st.stability = 15; },
        expectedMargin: '-10',
      },
      {
        alertKey: 'interior:liberty_redline',
        mutate: (st, ctx) => { st.year = 2029; ctx.year = 2029; st.liberty = 11; },
        expectedMargin: '-14',
      },
      {
        alertKey: 'interior:regime_schizophrenia',
        mutate: (st) => { st.policies.regimeTrack = 'strongman'; st.liberty = 82; },
        expectedMargin: '+7',
      },
      {
        alertKey: 'interior:regime_schizophrenia',
        mutate: (st) => { st.policies.regimeTrack = 'strongman'; st.liberty = 72; },
        expectedMargin: '-3',
      },
      {
        alertKey: 'interior:happiness_cliff',
        mutate: (st) => { st.happiness = 22; },
        expectedMargin: '-8',
      },
      {
        alertKey: 'broker:faction_cliff:capitalists',
        mutate: (st) => { st.factions.capitalists = 14; },
        expectedMargin: '-6',
      },
    ];

    const resolvedCases = crossZeroCases.map((c, idx) => {
      const st = createCountryState('FRA', makeRng(910 + idx));
      const ctx = { year: 2000 };
      c.mutate(st, ctx);
      const { allAlerts } = detectCabinetAlerts(st, ctx);
      const alert = allAlerts.find((a) => a.alertKey === c.alertKey);
      assert.ok(alert, `Missing alert ${c.alertKey}`);
      assert.equal(alert.metricChip.margin, c.expectedMargin, `${c.alertKey} metricChip.margin`);
      assert.equal(alert.diagnosisParams.margin, c.expectedMargin, `${c.alertKey} diagnosisParams.margin`);
      return { ...c, alert };
    });

    // Also verify always-non-negative diagnosisParams.margin alerts still emit signed directed metricChip.margin
    const debtBankruptSt = createCountryState('FRA', makeRng(930));
    debtBankruptSt.cumulativeDebt = 195;
    const debtBankrupt = detectCabinetAlerts(debtBankruptSt, { year: 2000 }).allAlerts.find((a) => a.alertKey === 'finance:debt_bankrupt');
    assert.equal(debtBankrupt.metricChip.margin, '+15%');

    const debtCliffSt = createCountryState('FRA', makeRng(931));
    debtCliffSt.cumulativeDebt = 150;
    const debtCliff = detectCabinetAlerts(debtCliffSt, { year: 2000 }).allAlerts.find((a) => a.alertKey === 'finance:debt_cliff');
    assert.equal(debtCliff.metricChip.margin, '-30%');
    assert.equal(debtCliff.diagnosisParams.margin, 30);

    const deficitSt = createCountryState('FRA', makeRng(932));
    deficitSt.treasury = 10;
    deficitSt.economy = 20;
    deficitSt.navy = 0;
    deficitSt.army = 20;
    deficitSt.policies.budgetFocus = 'welfare';
    const deficit = detectCabinetAlerts(deficitSt, { year: 2000 }).allAlerts.find((a) => a.alertKey === 'finance:deficit_drain');
    assert.equal(deficit.metricChip.margin, '+10');
    assert.ok(deficit.diagnosisParams.margin > 0);

    const defVacSt = createCountryState('FRA', makeRng(933));
    defVacSt.year = 2025;
    defVacSt.military = 18;
    const defVac = detectCabinetAlerts(defVacSt, { year: 2025 }).allAlerts.find((a) => a.alertKey === 'military:defense_vacuum');
    assert.equal(defVac.metricChip.margin, '-7');
    assert.equal(defVac.diagnosisParams.margin, 7);

    const prestigeSt = createCountryState('FRA', makeRng(934));
    prestigeSt.prestige = 15;
    prestigeSt.policies.diploStance = 'isolation';
    const prestige = detectCabinetAlerts(prestigeSt, { year: 2000 }).allAlerts.find((a) => a.alertKey === 'diplomacy:prestige_cliff');
    assert.equal(prestige.metricChip.margin, '-7');
    assert.equal(prestige.diagnosisParams.margin, 7);

    const stabCliffSt = createCountryState('FRA', makeRng(935));
    stabCliffSt.stability = 29;
    const stabCliff = detectCabinetAlerts(stabCliffSt, { year: 2000 }).allAlerts.find((a) => a.alertKey === 'interior:stability_cliff');
    assert.equal(stabCliff.metricChip.margin, '+4');
    assert.equal(stabCliff.diagnosisParams.margin, 4);

    const libAppSt = createCountryState('FRA', makeRng(936));
    libAppSt.year = 2029;
    libAppSt.liberty = 29;
    libAppSt.policies.regimeTrack = 'strongman';
    const libApp = detectCabinetAlerts(libAppSt, { year: 2029 }).allAlerts.find((a) => a.alertKey === 'interior:liberty_approaching');
    assert.equal(libApp.metricChip.margin, '+4');
    assert.equal(libApp.diagnosisParams.margin, 4);

    const badPatterns = [/below\/to/i, /\u5dee\s*-/, /\u4f59\s*-/, /\u9918\s*-/, /-\d+(?:\.\d+)?\s+above/i];
    try {
      for (const { code } of i18n.SUPPORTED_LANGS) {
        await i18n.setLang(code, { persist: false });
        for (const { alertKey, alert, expectedMargin } of resolvedCases) {
          const params = alert.diagnosisParams.factionKey
            ? { ...alert.diagnosisParams, faction: i18n.t(alert.diagnosisParams.factionKey) }
            : alert.diagnosisParams;
          const text = i18n.t(alert.diagnosisKey, params);
          assert.ok(
            text.includes(`\u0394 ${expectedMargin}`),
            `[${code}] ${alertKey} must include signed Delta ${expectedMargin}, got: ${text}`,
          );
          for (const re of badPatterns) {
            assert.equal(re.test(text), false, `[${code}] ${alertKey} matched forbidden ${re}: ${text}`);
          }
        }
      }
    } finally {
      await i18n.setLang('zh-CN', { persist: false });
    }
  });

  it('splits tech:silicon_job_steal diagnosis between robotics Lv.2 (approaching) and Lv.3+ (active) with directed margin', () => {
    const mk = (lvl) => {
      const st = createCountryState('FRA', makeRng(940 + lvl));
      st.techLevels.robotics = lvl;
      return detectCabinetAlerts(st, { year: 2030 }).allAlerts.find((a) => a.alertKey === 'tech:silicon_job_steal');
    };
    const a2 = mk(2);
    assert.equal(a2.diagnosisKey, 'advisor.diag.tech.silicon_job_steal');
    assert.equal(a2.metricChip.margin, '-1');

    const a3 = mk(3);
    assert.equal(a3.diagnosisKey, 'advisor.diag.tech.silicon_job_steal_active');
    assert.equal(a3.metricChip.margin, '0');

    const a4 = mk(4);
    assert.equal(a4.diagnosisKey, 'advisor.diag.tech.silicon_job_steal_active');
    assert.equal(a4.metricChip.margin, '+1');
  });

  it('emits advisor.base.interior.welfare_push (not reform_fit) for baseline welfare recommendation without 3-year pain wording', async () => {
    const i18n = await import('../js/i18n/index.js');
    const st = createCountryState('FRA', makeRng(950));
    st.year = 2005;
    st.stability = 65;
    st.liberty = 65;
    st.happiness = 42;
    st.treasury = 80;
    st.cumulativeDebt = 0;
    st.policies.budgetFocus = 'industry';
    st.policies.regimeTrack = 'parliament';
    const advice = buildAllCabinetAdvice(st, { year: 2005 }).byRole.interior;
    assert.equal(advice.diagnosisKey, 'advisor.base.interior.welfare_push');
    assert.ok(advice.recommendations.some((r) => r.kind === 'policy' && r.slot === 'budgetFocus' && r.optionId === 'welfare'));

    try {
      for (const lang of ['en', 'zh-CN']) {
        await i18n.setLang(lang, { persist: false });
        const text = i18n.t(advice.diagnosisKey, advice.diagnosisParams);
        assert.equal(/\b3[- ]?year|\b3\s*\u5e74/i.test(text), false, `[${lang}] welfare_push must not mention 3-year pain: ${text}`);
      }
    } finally {
      await i18n.setLang('zh-CN', { persist: false });
    }
  });

  it('merges opts.world nuclearWinter and rank maps into effectiveCtx before estimateAnnualTrends', () => {
    const st = createCountryState('COL', makeRng(960));
    st.year = 2030;
    st.powerRank = 45;
    st.initPowerRank = 45;
    st.prosperityRank = 60;
    st.initProsperityRank = 60;
    st.ecology = 39;

    const directCtx = { year: 2030, globalNuclearWinter: 40, powerRank: 1, prosperityRank: 2 };
    const worldStub = {
      nuclearWinter: 40,
      powerRankMap: { [st.iso3]: 1 },
      prosperityRankMap: { [st.iso3]: 2 },
    };

    const viaCtxAlerts = detectCabinetAlerts(st, directCtx);
    const viaWorldAlerts = detectCabinetAlerts(st, {}, null, { world: worldStub });
    assert.deepEqual(viaWorldAlerts, viaCtxAlerts);

    const viaCtxAll = buildAllCabinetAdvice(st, directCtx);
    const viaWorldAll = buildAllCabinetAdvice(st, {}, { world: worldStub });
    assert.deepEqual(viaWorldAll, viaCtxAll);
  });
});

describe('10. Ideological tension: tradeoffs, opposing minister dissent, stance tags, and swissCooldownUntil', () => {
  it('populates metric, faction, anti_synergy, lost_synergy, leak_prob, and cost tradeoffs deterministically (cap 3)', () => {
    // 1) Metric + strong faction upset: interior recommending welfare
    const welSt = createCountryState('FRA', makeRng(1001));
    welSt.year = 2015;
    welSt.stability = 22;
    welSt.liberty = 60;
    welSt.policies.budgetFocus = 'balanced';
    const welRec = buildMinisterAdvice(welSt, { year: 2015 }, 'interior').recommendations
      .find((r) => r.optionId === 'welfare');
    assert.ok(welRec);
    assert.ok(welRec.tradeoffs.length <= 3);
    assert.deepEqual(welRec.tradeoffs[0], {
      kind: 'metric',
      metric: 'treasury',
      delta: POLICY_CAUSAL_EFFECTS.budgetFocus.welfare.treasury,
    });
    assert.ok(welRec.tradeoffs.some((t) => t.kind === 'faction' && t.factionId === 'capitalists' && t.strong === true));
    assert.equal(welRec.dissent?.role, 'finance');
    assert.equal(welRec.dissent?.key, 'advisor.dissent.treasury');

    // 2) Upfront draft cost tradeoff: tech recommending open_draft('tech') during ecology_cliff
    const ecoSt = createCountryState('FRA', makeRng(1006));
    ecoSt.year = 2030;
    ecoSt.ecology = 28;
    ecoSt.tech = 70;
    ecoSt.treasury = 50;
    ecoSt.pc = 4;
    const draftRec = buildMinisterAdvice(ecoSt, { year: 2030 }, 'tech').recommendations
      .find((r) => r.kind === 'open_draft' && r.pillar === 'tech');
    assert.ok(draftRec);
    assert.equal(draftRec.tradeoffs[0]?.kind, 'cost');
    assert.equal(draftRec.tradeoffs[0]?.currency, 'treasury');
    assert.ok(draftRec.tradeoffs[0]?.amount > 0);
    assert.equal(draftRec.dissent?.role, 'finance');
    assert.equal(draftRec.dissent?.key, 'advisor.dissent.treasury');

    // 3) Lost positive synergy: finance recommending balanced while inside world_vault
    const vaultSt = createCountryState('FRA', makeRng(1003));
    vaultSt.year = 2020;
    vaultSt.taxHavenStreak = 2;
    vaultSt.prestige = 65;
    vaultSt.cumulativeDebt = 0;
    vaultSt.debtHighStreak = 0;
    vaultSt.policies.regimeTrack = 'commune';
    vaultSt.policies.budgetFocus = 'tax_haven';
    vaultSt.policies.diploStance = 'neutral';
    const balRec = buildMinisterAdvice(vaultSt, { year: 2020 }, 'finance').recommendations
      .find((r) => r.optionId === 'balanced');
    assert.ok(balRec);
    assert.deepEqual(balRec.tradeoffs[0], { kind: 'lost_synergy', synergyId: 'world_vault' });
    assert.equal(balRec.dissent?.key, 'advisor.dissent.lost_synergy');
    assert.notEqual(balRec.dissent?.role, 'finance');

    // 4) Zero-tradeoff balanced option (not in world_vault) -> tradeoffs [] and dissent null
    const cleanBalSt = createCountryState('FRA', makeRng(1004));
    cleanBalSt.year = 2020;
    cleanBalSt.policies.budgetFocus = 'industry';
    cleanBalSt.ecology = 24;
    const cleanBalRec = buildMinisterAdvice(cleanBalSt, { year: 2020 }, 'finance').recommendations
      .find((r) => r.optionId === 'balanced');
    assert.ok(cleanBalRec);
    assert.deepEqual(cleanBalRec.tradeoffs, []);
    assert.equal(cleanBalRec.dissent, null);

    // 5) Strategic action cost tradeoff on military open_strategic('military')
    const milSt = createCountryState('FRA', makeRng(1005));
    milSt.year = 2035;
    milSt.treasury = 60;
    milSt.economy = 70;
    const milRec = buildMinisterAdvice(milSt, { year: 2035, vassalCount: 7 }, 'military').recommendations
      .find((r) => r.kind === 'open_strategic' && r.tab === 'military');
    assert.ok(milRec);
    assert.deepEqual(milRec.tradeoffs, [
      { kind: 'cost', amount: SIM_BALANCE.vassal.VASSAL_BASE_STRIKE_COST_TREASURY, currency: 'treasury' },
    ]);
    assert.equal(milRec.dissent?.role, 'finance');

    // 6) Black-money leak_prob jump matches computeScandalLeakProb before vs after count + 1
    const swSt = createCountryState('FRA', makeRng(1007));
    swSt.year = 2025;
    swSt.liberty = 60;
    swSt.swissFund = 40;
    swSt.secretLedger = [{ year: 2021 }];
    swSt.activeUltimatums = { workers: { issuedYear: 2024, deadlineYear: 2026 } };
    const beforeP = computeScandalLeakProb(swSt);
    const afterP = computeScandalLeakProb({ ...swSt, secretLedger: [...swSt.secretLedger, { kind: 'preview' }] });
    const swRec = buildMinisterAdvice(swSt, { year: 2025 }, 'broker').recommendations[0];
    assert.equal(swRec.kind, 'swiss');
    assert.deepEqual(swRec.tradeoffs[0], {
      kind: 'leak_prob',
      deltaPct: Math.max(0, Math.round((afterP - beforeP) * 100)),
      afterPct: Math.round(afterP * 100),
    });
    assert.deepEqual(swRec.tradeoffs[1], { kind: 'cost', amount: 8, currency: 'swiss' });
    assert.equal(swRec.dissent?.role, 'diplomacy');
    assert.equal(swRec.dissent?.key, 'advisor.dissent.scandal');
  });

  it('enforces dissent.role !== advisor.role even when a minister hurts their own primary domain', () => {
    // Diplomacy recommending neutral and ally_bloc under war_stance_exposure
    const dipSt = createCountryState('FRA', makeRng(1010));
    dipSt.year = 2025;
    dipSt.policies.diploStance = 'expansion';
    const dipAdv = buildMinisterAdvice(dipSt, { year: 2025, doomsdayClock: 78 }, 'diplomacy');
    assert.equal(dipAdv.recommendations.length, 2);
    for (const r of dipAdv.recommendations) {
      if (r.dissent) {
        assert.notEqual(r.dissent.role, 'diplomacy');
        assert.ok(ADVISOR_ROLES.includes(r.dissent.role));
      }
    }

    // Finance recommending industry (ecology -> tech dissents)
    const finSt = createCountryState('ETH', makeRng(1011));
    finSt.year = 2010;
    finSt.economy = 35;
    finSt.ecology = 60;
    finSt.policies.budgetFocus = 'balanced';
    const indRec = buildMinisterAdvice(finSt, { year: 2010 }, 'finance').recommendations
      .find((r) => r.optionId === 'industry');
    assert.ok(indRec);
    assert.equal(indRec.dissent?.role, 'tech');
    assert.equal(indRec.dissent?.key, 'advisor.dissent.ecology');
  });

  it('assigns cautious and bold stance tags to contrasting 2-rec pairs without reordering, and null on ties or singles', () => {
    // Finance debt_bankrupt while neutral -> [tax_haven (bold), balanced (cautious)] preserving order
    const finSt = createCountryState('FRA', makeRng(1020));
    finSt.year = 2020;
    finSt.cumulativeDebt = 210;
    finSt.policies.diploStance = 'neutral';
    finSt.policies.budgetFocus = 'welfare';
    const finRecs = buildMinisterAdvice(finSt, { year: 2020 }, 'finance').recommendations;
    assert.equal(finRecs.length, 2);
    assert.equal(finRecs[0].optionId, 'tax_haven');
    assert.equal(finRecs[1].optionId, 'balanced');
    assert.equal(finRecs[0].stance, 'bold');
    assert.equal(finRecs[1].stance, 'cautious');

    // Tech ecology_cliff (tech < 65, treasury > 35) -> [open_draft(tech), tech_gamble] with contrasting stances
    const techSt = createCountryState('FRA', makeRng(1022));
    techSt.year = 2030;
    techSt.tech = 50;
    techSt.treasury = 60;
    techSt.ecology = 28;
    const techRecs = buildMinisterAdvice(techSt, { year: 2030 }, 'tech').recommendations;
    assert.equal(techRecs.length, 2);
    assert.equal(techRecs[0].kind, 'open_draft');
    assert.equal(techRecs[0].pillar, 'tech');
    assert.equal(techRecs[1].optionId, 'tech_gamble');
    assert.equal(techRecs[0].stance, 'cautious');
    assert.equal(techRecs[1].stance, 'bold');

    // Broker single ultimatum + low stability -> [targeted (bold), auto soothe (cautious)]
    const brkContrast = createCountryState('FRA', makeRng(1023));
    brkContrast.year = 2025;
    brkContrast.swissFund = 40;
    brkContrast.stability = 35;
    brkContrast.activeUltimatums = { workers: { issuedYear: 2024, deadlineYear: 2026 } };
    const brkRecs = buildMinisterAdvice(brkContrast, { year: 2025 }, 'broker').recommendations;
    assert.equal(brkRecs.length, 2);
    assert.equal(brkRecs[0].factionId, 'workers');
    assert.equal(brkRecs[1].factionId, null);
    assert.equal(brkRecs[0].stance, 'bold');
    assert.equal(brkRecs[1].stance, 'cautious');

    // Broker two simultaneous ultimatums -> identical risk scores -> both stance null
    const brkTie = createCountryState('FRA', makeRng(1024));
    brkTie.year = 2025;
    brkTie.swissFund = 40;
    brkTie.activeUltimatums = {
      workers: { issuedYear: 2024, deadlineYear: 2026 },
      hawks: { issuedYear: 2024, deadlineYear: 2026 },
    };
    const tieRecs = buildMinisterAdvice(brkTie, { year: 2025 }, 'broker').recommendations;
    assert.equal(tieRecs.length, 2);
    assert.equal(tieRecs[0].stance, null);
    assert.equal(tieRecs[1].stance, null);

    // Single recommendation -> stance null
    const singleSt = createCountryState('CHE', makeRng(1025));
    singleSt.factions.workers = 32;
    singleSt.swissFund = 40;
    singleSt.secretLedger = [];
    const singleAdv = buildMinisterAdvice(singleSt, { year: 2000 }, 'broker');
    assert.equal(singleAdv.recommendations.length, 1);
    assert.equal(singleAdv.recommendations[0].stance, null);
  });

  it('respects 2-year black-money swissCooldownUntil defensively in baseline and urgent alerts', () => {
    // Baseline low faction on cooldown -> skips blocked rec and holds with advisor.swiss_cooldown
    const baseCd = createCountryState('CHE', makeRng(1030));
    baseCd.year = 2010;
    baseCd.factions.workers = 31;
    baseCd.swissFund = 40;
    baseCd.secretLedger = [];
    baseCd.swissCooldownUntil = 2012;
    const baseAdv = buildMinisterAdvice(baseCd, { year: 2010 }, 'broker');
    assert.equal(baseAdv.urgency, 'steady');
    assert.deepEqual(baseAdv.recommendations, []);
    assert.equal(baseAdv.holdKey, 'advisor.swiss_cooldown');
    assert.deepEqual(baseAdv.holdParams, { years: 2 });

    // Urgent ultimatum on cooldown -> honest non-executable rec with disabledReasonKey + cooldownRemaining
    const ultCd = createCountryState('FRA', makeRng(1031));
    ultCd.year = 2025;
    ultCd.swissFund = 40;
    ultCd.secretLedger = [];
    ultCd.swissCooldownUntil = 2027;
    ultCd.activeUltimatums = { hawks: { issuedYear: 2024, deadlineYear: 2026 } };
    const ultAdv = buildMinisterAdvice(ultCd, { year: 2025 }, 'broker');
    assert.equal(ultAdv.urgency, 'urgent');
    assert.ok(ultAdv.recommendations.length >= 1);
    const rec = ultAdv.recommendations[0];
    assert.equal(rec.executable, false);
    assert.equal(rec.briefModel.status, 'cooldown');
    assert.equal(rec.cooldownRemaining, 2);
    assert.equal(rec.disabledReasonKey, 'advisor.swiss_cooldown');
    assert.deepEqual(rec.disabledReasonParams, { years: 2 });

    // Expired cooldown -> ready and executable again
    ultCd.year = 2027;
    const readyAdv = buildMinisterAdvice(ultCd, { year: 2027 }, 'broker');
    const readyRec = readyAdv.recommendations[0];
    assert.equal(readyRec.executable, true);
    assert.equal(readyRec.briefModel.status, 'ready');
    assert.equal(readyRec.cooldownRemaining, 0);
    assert.equal(readyRec.disabledReasonKey, null);
    assert.equal(readyRec.disabledReasonParams, null);

    // High leakProb restraint without ultimatum still takes priority over cooldown
    const restrainSt = createCountryState('FRA', makeRng(1032));
    restrainSt.year = 2025;
    restrainSt.liberty = 80;
    restrainSt.swissFund = 40;
    restrainSt.swissCooldownUntil = 2027;
    restrainSt.factions.workers = 21;
    restrainSt.secretLedger = [{}, {}, {}, {}, {}, {}];
    const restrainAdv = buildMinisterAdvice(restrainSt, { year: 2025 }, 'broker');
    assert.equal(restrainAdv.holdKey, 'advisor.hold.broker_restraint');
    assert.deepEqual(restrainAdv.recommendations, []);
  });

  it('surfaces active timed wonder progress and tech pillar draft CTAs in sim-v3.9', () => {
    const st = createCountryState('CHE', makeRng(2001));
    st.year = 2042;
    st.treasury = 90;
    st.pc = 6;
    st.tech = 90;
    st.ecology = 70;
    st.stability = 75;
    st.happiness = 75;
    st.liberty = 70;
    st.activeProject = { cardId: 's_star_ark', wonderId: 'star_ark', yearsLeft: 3, totalYears: 4, progress: 25 };
    const projAdv = buildMinisterAdvice(st, { year: 2042 }, 'tech');
    assert.equal(projAdv.urgency, 'advisory');
    assert.equal(projAdv.diagnosisKey, 'advisor.diag.tech.project_active');
    assert.equal(projAdv.diagnosisParams.cardId, 's_star_ark');
    assert.equal(projAdv.diagnosisParams.wonderId, 'star_ark');
    assert.equal(projAdv.diagnosisParams.years, 3);
    assert.equal(projAdv.recommendations[0]?.kind, 'open_draft');
    assert.equal(projAdv.recommendations[0]?.pillar, 'tech');

    // Without activeProject, ready tech draft surfaces draft_ready with picked/cap
    st.activeProject = null;
    st.picksByPillar.tech = 2;
    const draftAdv = buildMinisterAdvice(st, { year: 2042 }, 'tech');
    assert.equal(draftAdv.urgency, 'advisory');
    assert.equal(draftAdv.diagnosisKey, 'advisor.diag.tech.draft_ready');
    assert.deepEqual(draftAdv.diagnosisParams, { picked: 2, cap: 4 });
    assert.equal(draftAdv.recommendations[0]?.kind, 'open_draft');
    assert.equal(draftAdv.recommendations[0]?.pillar, 'tech');
    assert.equal(draftAdv.recommendations[0]?.labelKey, 'advisor.cta.open_draft_tech');
  });

  it('surfaces green_industrial_export, allied_rd_pact, and cooperative_five_year with disjoint pools and dissent.role !== advisor.role', () => {
    const fixtures = [
      () => {
        const st = createCountryState('DEU', makeRng(2101));
        st.year = 2035;
        st.ecology = 65;
        st.economy = 75;
        st.treasury = 80;
        st.techLevels.fusion = 1;
        st.policies.budgetFocus = 'balanced';
        st.policies.diploStance = 'neutral';
        return st;
      },
      () => {
        const st = createCountryState('FRA', makeRng(2102));
        st.year = 2035;
        st.tech = 90;
        st.treasury = 80;
        st.techLevels.ai = 2;
        st.policies.budgetFocus = 'tech_gamble';
        st.policies.diploStance = 'neutral';
        return st;
      },
      () => {
        const st = createCountryState('BRA', makeRng(2103));
        st.year = 2030;
        st.stability = 70;
        st.ecology = 60;
        st.economy = 70;
        st.treasury = 90;
        st.policies.regimeTrack = 'commune';
        st.policies.budgetFocus = 'balanced';
        return st;
      },
    ];

    const keySet = new Set(ADVISOR_I18N_KEYS);
    for (const make of fixtures) {
      const st = make();
      const res = buildAllCabinetAdvice(st, { year: st.year });
      assertValidAdviceKeys(res, keySet, `syn_${st.iso3}`);
      assertDisjointCabinetActions(res, `syn_${st.iso3}`);
    }

    const greenSt = fixtures[0]();
    const finGreen = buildMinisterAdvice(greenSt, { year: greenSt.year }, 'finance').recommendations;
    assert.ok(finGreen.some((r) => r.optionId === 'industry' && r.briefModel.gainedSynergies.some((s) => s.id === 'green_industrial_export')));

    const alliedSt = fixtures[1]();
    const dipAllied = buildMinisterAdvice(alliedSt, { year: alliedSt.year }, 'diplomacy').recommendations;
    assert.ok(dipAllied.some((r) => r.optionId === 'ally_bloc' && r.briefModel.gainedSynergies.some((s) => s.id === 'allied_rd_pact')));

    const coopSt = fixtures[2]();
    const finCoop = buildMinisterAdvice(coopSt, { year: coopSt.year }, 'finance').recommendations;
    assert.ok(finCoop.some((r) => r.optionId === 'industry' && r.briefModel.gainedSynergies.some((s) => s.id === 'cooperative_five_year')));
  });

  it('prevents finance tax_haven <-> industry ping-pong below sink threshold, protects healthy tech_gamble, and enforces world_vault credit thresholds', () => {
    // Repro 1: MYS@2050 base_prosperity_hub below Era 2 sink ($195) must not flip tax_haven -> industry
    const mys = createCountryState('MYS', makeRng(2201));
    mys.year = 2050;
    mys.prosperityRank = 25;
    mys.powerRank = 40;
    mys.policies.diploStance = 'neutral';
    mys.policies.budgetFocus = 'industry';
    mys.prestige = 60;
    mys.ecology = 60;
    mys.treasury = 120;
    mys.cumulativeDebt = 0;
    mys.debtHighStreak = 0;
    mys.techLevels.fusion = 1;
    const mysFromInd = buildMinisterAdvice(mys, { year: 2050 }, 'finance').recommendations;
    assert.deepEqual(mysFromInd.map((r) => r.optionId), ['tax_haven']);

    // Once switched into tax_haven (even during 0/2 or 1/2 ramp), finance holds instead of flipping back to industry
    mys.policies.budgetFocus = 'tax_haven';
    mys.taxHavenStreak = 0;
    const mysFromVault0 = buildMinisterAdvice(mys, { year: 2050 }, 'finance');
    assert.deepEqual(mysFromVault0.recommendations, []);
    assert.equal(mysFromVault0.holdKey, 'advisor.hold.finance');

    mys.taxHavenStreak = 2;
    assert.deepEqual(buildMinisterAdvice(mys, { year: 2050 }, 'finance').recommendations, []);

    // Repro 2: DEU@2048 healthy synergized tech_gamble below Era 2 sink ($195) must not be pulled into industry
    const deu = createCountryState('DEU', makeRng(2202));
    deu.year = 2048;
    deu.policies.diploStance = 'ally_bloc';
    deu.policies.budgetFocus = 'tech_gamble';
    deu.techLevels.fusion = 2;
    deu.techLevels.ai = 2;
    deu.ecology = 60;
    deu.treasury = 120;
    deu.cumulativeDebt = 0;
    assert.deepEqual(buildMinisterAdvice(deu, { year: 2048 }, 'finance').recommendations, []);

    // Repro 3: tax_haven baseline threshold matches WORLD_VAULT_MIN_PRESTIGE (35) and WORLD_VAULT_MAX_DEBT (60)
    const lowPrest = createCountryState('MYS', makeRng(2203));
    lowPrest.year = 2030;
    lowPrest.prosperityRank = 25;
    lowPrest.powerRank = 40;
    lowPrest.policies.diploStance = 'neutral';
    lowPrest.policies.budgetFocus = 'balanced';
    lowPrest.prestige = 34;
    lowPrest.cumulativeDebt = 0;
    lowPrest.debtHighStreak = 0;
    assert.equal(
      buildMinisterAdvice(lowPrest, { year: 2030 }, 'finance').recommendations.some((r) => r.optionId === 'tax_haven'),
      false,
    );
    lowPrest.prestige = 50;
    lowPrest.cumulativeDebt = 60;
    assert.equal(
      buildMinisterAdvice(lowPrest, { year: 2030 }, 'finance').recommendations.some((r) => r.optionId === 'tax_haven'),
      false,
    );
    lowPrest.cumulativeDebt = 20;
    lowPrest.debtHighStreak = 0;
    assert.equal(
      buildMinisterAdvice(lowPrest, { year: 2030 }, 'finance').recommendations.some((r) => r.optionId === 'tax_haven'),
      true,
    );

    // Repro 4: IND deficit_watch holds tax_haven during world_vault 0/2 trust ramp instead of flipping to industry
    const indRamp = createCountryState('IND', makeRng(2205));
    indRamp.year = 2001;
    indRamp.policies.diploStance = 'neutral';
    indRamp.policies.budgetFocus = 'tax_haven';
    indRamp.taxHavenStreak = 0;
    indRamp.prestige = 55;
    indRamp.ecology = 64;
    indRamp.economy = 38;
    indRamp.treasury = 90;
    indRamp.cumulativeDebt = 25;
    indRamp.debtHighStreak = 0;
    assert.deepEqual(buildMinisterAdvice(indRamp, { year: 2001 }, 'finance').recommendations, []);
  });

  it('keeps tech CTA routing to open_draft(tech) under persistent silicon_job_steal and post-singularity states', () => {
    const usa = createCountryState('USA', makeRng(2204));
    usa.year = 2075;
    usa.tech = 180;
    usa.treasury = 490;
    usa.pc = 10;
    usa.ecology = 70;
    usa.stability = 75;
    usa.happiness = 75;
    usa.liberty = 70;
    usa.cumulativeDebt = 0;
    usa.ownedCards = ['t_stem_reform', 't_open_weights', 't_public_genomics', 't_sovereign_cloud'];
    usa.techLevels = { ai: 5, biotech: 5, fusion: 5, robotics: 2, space: 0, interstellar: 0 };
    usa.flags.delete('ubi');
    usa.singularityTrack = 'agi';
    const usaAdv = buildMinisterAdvice(usa, { year: 2075 }, 'tech');
    assert.equal(usaAdv.alert?.alertKey, 'tech:silicon_job_steal');
    assert.equal(usaAdv.recommendations[0]?.kind, 'open_draft');
    assert.equal(usaAdv.recommendations[0]?.pillar, 'tech');

    // Finance simultaneously surfaces Era 3 treasury overflow ($490 >= $445)
    const allAdv = buildAllCabinetAdvice(usa, { year: 2075 });
    assert.equal(allAdv.byRole.finance.alert?.alertKey, 'finance:sink_overflow');
    assert.equal(allAdv.byRole.finance.recommendations[0]?.kind, 'open_strategic');
    assert.equal(allAdv.byRole.finance.recommendations[0]?.tab, 'fiscal');
    assertDisjointCabinetActions(allAdv, 'usa_2075_overflow');

    // Post-singularity with UBI flag: no alert, ready tech draft CTA
    usa.flags.add('ubi');
    const postSing = buildMinisterAdvice(
      usa,
      { year: 2075, singularityHolders: { agi: 'CHN', superhuman: 'IND', starArk: null } },
      'tech',
    );
    assert.equal(postSing.alert, null);
    assert.equal(postSing.recommendations[0]?.kind, 'open_draft');
    assert.equal(postSing.recommendations[0]?.pillar, 'tech');
  });
});

describe('11. sim-v3.9 differentiated six-minister rules and standardized CTA contracts', () => {
  const keySet = new Set(ADVISOR_I18N_KEYS);

  it('finance: triggers Era 2 ($195) / Era 3 ($395) sink_ready, $445 sink_overflow, bond_hot, and OECD decay with fiscal CTA', () => {
    // Era 2 sink threshold ($195, min year 2032)
    const st = createCountryState('CHE', makeRng(3001));
    st.year = 2031;
    st.treasury = 250;
    assert.equal(detectCabinetAlerts(st, { year: 2031 }).byRole.finance, null, 'sink must stay off before 2032');

    st.year = 2032;
    st.treasury = 194;
    assert.equal(detectCabinetAlerts(st, { year: 2032 }).byRole.finance, null);

    st.treasury = 196;
    const era2 = buildMinisterAdvice(st, { year: 2032 }, 'finance');
    assert.equal(era2.urgency, 'urgent');
    assert.equal(era2.alert?.alertKey, 'finance:sink_ready');
    assert.equal(era2.diagnosisKey, 'advisor.diag.finance.sink_ready');
    assert.equal(era2.diagnosisParams.thr, 195);
    assert.equal(era2.recommendations[0]?.kind, 'open_strategic');
    assert.equal(era2.recommendations[0]?.tab, 'fiscal');
    assert.equal(era2.recommendations[0]?.labelKey, 'advisor.cta.open_action_fiscal');
    // Opportunity alert must NOT override national goal to warn_debt_cliff
    assert.equal(era2.goal.layer, 'baseline');

    // Era 3 sink threshold ($395) and overflow ($445)
    st.year = 2065;
    st.treasury = 350;
    assert.equal(detectCabinetAlerts(st, { year: 2065 }).byRole.finance, null);
    st.treasury = 398;
    const era3 = buildMinisterAdvice(st, { year: 2065 }, 'finance');
    assert.equal(era3.alert?.alertKey, 'finance:sink_ready');
    assert.equal(era3.diagnosisParams.thr, 395);

    st.treasury = 450;
    const overflow = buildMinisterAdvice(st, { year: 2065 }, 'finance');
    assert.equal(overflow.alert?.alertKey, 'finance:sink_overflow');
    assert.equal(overflow.diagnosisKey, 'advisor.diag.finance.sink_overflow');
    assert.equal(overflow.recommendations[0]?.tab, 'fiscal');

    // Cooldown bypass for >= $445 when year >= sinkCooldownUntil - 3
    st.sinkCooldownUntil = 2068;
    assert.equal(detectCabinetAlerts(st, { year: 2065 }).byRole.finance?.alertKey, 'finance:sink_overflow');
    st.sinkCooldownUntil = 2070;
    assert.equal(detectCabinetAlerts(st, { year: 2065 }).byRole.finance, null);

    // Sovereign bond leverage overheat
    const bondSt = createCountryState('FRA', makeRng(3002));
    bondSt.year = 2035;
    bondSt.bondsIssued = 2;
    bondSt.cumulativeDebt = 96;
    const bondAdv = buildMinisterAdvice(bondSt, { year: 2035 }, 'finance');
    assert.equal(bondAdv.urgency, 'urgent');
    assert.equal(bondAdv.alert?.alertKey, 'finance:bond_hot');
    assert.equal(bondAdv.diagnosisKey, 'advisor.diag.finance.bond_hot');
    assert.deepEqual(bondAdv.diagnosisParams, { count: 2, val: 96 });

    // Tax-haven OECD decay warning (streak > 8)
    const decaySt = createCountryState('CHE', makeRng(3003));
    decaySt.year = 2030;
    decaySt.treasury = 80;
    decaySt.policies.budgetFocus = 'tax_haven';
    decaySt.policies.diploStance = 'neutral';
    decaySt.taxHavenStreak = 8;
    assert.equal(detectCabinetAlerts(decaySt, { year: 2030 }).byRole.finance, null);
    decaySt.taxHavenStreak = 12;
    const decayAdv = buildMinisterAdvice(decaySt, { year: 2030 }, 'finance');
    assert.equal(decayAdv.alert?.alertKey, 'finance:tax_haven_decay');
    assert.equal(decayAdv.diagnosisKey, 'synergy.oecd_decay_hint');
    assert.equal(decayAdv.diagnosisParams.years, 12);
  });

  it('military: detects vassal loyalty < 23 revolt, overextension (>6 or >freeSlots), war fatigue, and projection hints with military CTA', () => {
    const world = createWorldState('FRA', makeRng(3101));
    const st = createCountryState('FRA', makeRng(3101));
    st.year = 2035;
    world.year = 2035;
    const geo = getWorldGeo();
    const fraIdx = geo.idxByIso3.FRA;
    const belIdx = geo.idxByIso3.BEL;
    setVassal(world.geoState, fraIdx, belIdx, 25);
    world.geoState.nations[belIdx].vassalLoyalty = 21;

    const revAdv = buildMinisterAdvice(st, { ...world.getWorldCtx('FRA'), year: 2035 }, 'military', { world });
    assert.equal(revAdv.urgency, 'urgent');
    assert.equal(revAdv.alert?.alertKey, 'military:vassal_revolt:BEL');
    assert.equal(revAdv.diagnosisKey, 'advisor.diag.military.vassal_revolt');
    assert.equal(revAdv.diagnosisParams.target, 'BEL');
    assert.equal(revAdv.diagnosisParams.val, 21);
    assert.equal(revAdv.recommendations[0]?.kind, 'open_strategic');
    assert.equal(revAdv.recommendations[0]?.tab, 'military');

    // Overextension: > free slots (rank 25 -> 2 free slots) or > 6 vassals (even for rank 1 with extra slot cards)
    const smallSt = createCountryState('POL', makeRng(3102));
    smallSt.year = 2035;
    smallSt.powerRank = 25;
    const overFree = buildMinisterAdvice(smallSt, { year: 2035, powerRank: 25, vassalCount: 3 }, 'military');
    assert.equal(overFree.alert?.alertKey, 'military:overstretch');
    assert.deepEqual(overFree.diagnosisParams, { count: 3, cap: 2 });
    assert.equal(overFree.recommendations[0]?.tab, 'military');

    const superSt = createCountryState('USA', makeRng(3103));
    superSt.year = 2035;
    superSt.ownedCards = ['p_seven_seas']; // +4 slots -> 10 free slots, yet 7 > 6 hard overext!
    const overSix = buildMinisterAdvice(superSt, { year: 2035, powerRank: 1, vassalCount: 7 }, 'military');
    assert.equal(overSix.alert?.alertKey, 'military:overstretch');
    assert.equal(overSix.diagnosisParams.count, 7);

    // War fatigue (puppetsWonWar >= 8 && prestige < 28)
    const fatigueSt = createCountryState('FRA', makeRng(3104));
    fatigueSt.year = 2040;
    fatigueSt.prestige = 24;
    fatigueSt.victoryAcc.puppetsWonWar = 8;
    const fatigueAdv = buildMinisterAdvice(fatigueSt, { year: 2040 }, 'military');
    assert.equal(fatigueAdv.alert?.alertKey, 'military:war_fatigue');

    // Blue-water navy & land 2-hop projection hints (advisory)
    const navySt = createCountryState('JPN', makeRng(3105));
    navySt.year = 2030;
    navySt.navy = 62;
    const navyAdv = buildMinisterAdvice(navySt, { year: 2030, vassalCount: 0 }, 'military');
    assert.equal(navyAdv.urgency, 'advisory');
    assert.equal(navyAdv.diagnosisKey, 'advisor.diag.military.proj_ready');
    assert.equal(navyAdv.diagnosisParams.channelKey, 'map.reach.navy');
    assert.equal(navyAdv.recommendations[0]?.tab, 'military');

    const landSt = createCountryState('CHE', makeRng(3106));
    landSt.year = 2030;
    landSt.navy = 0;
    landSt.army = 70;
    const landAdv = buildMinisterAdvice(landSt, { year: 2030, vassalCount: 0 }, 'military');
    assert.equal(landAdv.urgency, 'advisory');
    assert.equal(landAdv.diagnosisKey, 'advisor.diag.military.proj_ready');
    assert.equal(landAdv.diagnosisParams.channelKey, 'map.reach.army_hop2');
  });

  it('tech: enforces science < 4 singularity guardrail, detects player & AI singularity windows, and routes to open_draft(tech)', () => {
    const st = createCountryState('CHE', makeRng(3201));
    st.year = 2040;
    st.tech = 116;
    st.ownedCards = ['t_stem_reform', 't_open_weights', 't_public_genomics']; // 3 < 4 science cards
    const guardAdv = buildMinisterAdvice(st, { year: 2040 }, 'tech');
    assert.equal(guardAdv.urgency, 'urgent');
    assert.equal(guardAdv.alert?.alertKey, 'tech:sing_need_sci');
    assert.equal(guardAdv.diagnosisKey, 'advisor.diag.tech.sing_need_sci');
    assert.deepEqual(guardAdv.diagnosisParams, { cur: 3, need: 4 });
    assert.equal(guardAdv.recommendations[0]?.kind, 'open_draft');
    assert.equal(guardAdv.recommendations[0]?.pillar, 'tech');

    // Adding 4th science card transitions to sing_window
    st.ownedCards.push('t_sovereign_cloud');
    const winAdv = buildMinisterAdvice(st, { year: 2040 }, 'tech');
    assert.equal(winAdv.urgency, 'urgent');
    assert.equal(winAdv.alert?.alertKey, 'tech:sing_window:agi');
    assert.equal(winAdv.diagnosisKey, 'advisor.diag.tech.sing_window');
    assert.equal(winAdv.diagnosisParams.track, 'agi');

    // AI approaching singularity in >= 2052 (aiMaxTech >= 120)
    const aiRaceSt = createCountryState('POL', makeRng(3202));
    aiRaceSt.year = 2055;
    aiRaceSt.tech = 80;
    const aiAdv = buildMinisterAdvice(aiRaceSt, { year: 2055, aiMaxTech: 126 }, 'tech');
    assert.equal(aiAdv.urgency, 'urgent');
    assert.equal(aiAdv.alert?.alertKey, 'tech:sing_window:ai');
    assert.equal(aiAdv.diagnosisParams.aiApproaching, true);
    assert.equal(aiAdv.diagnosisParams.aiMaxTech, 126);
  });

  it('diplomacy: detects bloc cohesion < 74 / size >= 36 integration summit, usurpation >= 0.93x, mediation, and diplomacy draft', () => {
    const st = createCountryState('FRA', makeRng(3301));
    st.year = 2035;
    st.prestige = 65;

    // Cohesion < 74
    const lowCoh = buildMinisterAdvice(st, {
      year: 2035,
      blocId: 'eu_bloc',
      blocs: { eu_bloc: { id: 'eu_bloc', active: true, cohesion: 73, memberCount: 20, leaderIso3: 'DEU' } },
      powerScore: 50,
      blocLeaderPowerScore: 100,
    }, 'diplomacy');
    assert.equal(lowCoh.urgency, 'urgent');
    assert.equal(lowCoh.alert?.alertKey, 'diplomacy:summit_integrate:eu_bloc');
    assert.equal(lowCoh.recommendations[0]?.kind, 'open_strategic');
    assert.equal(lowCoh.recommendations[0]?.tab, 'bloc');
    assert.equal(lowCoh.recommendations[1]?.kind, 'open_draft');
    assert.equal(lowCoh.recommendations[1]?.pillar, 'diplomacy');

    // Size >= 36 even with cohesion >= 74
    const bigBloc = buildMinisterAdvice(st, {
      year: 2035,
      blocId: 'eu_bloc',
      blocs: { eu_bloc: { id: 'eu_bloc', active: true, cohesion: 80, memberCount: 36, leaderIso3: 'DEU' } },
      powerScore: 50,
      blocLeaderPowerScore: 100,
    }, 'diplomacy');
    assert.equal(bigBloc.alert?.alertKey, 'diplomacy:summit_integrate:eu_bloc');

    // Usurpation window >= 0.93x
    const usurp = buildMinisterAdvice(st, {
      year: 2035,
      blocId: 'eu_bloc',
      blocs: { eu_bloc: { id: 'eu_bloc', active: true, cohesion: 82, memberCount: 20, leaderIso3: 'DEU' } },
      powerScore: 93,
      blocLeaderPowerScore: 100,
    }, 'diplomacy');
    assert.equal(usurp.urgency, 'urgent');
    assert.equal(usurp.alert?.alertKey, 'diplomacy:usurp_window:eu_bloc');
    assert.equal(usurp.diagnosisKey, 'advisor.diag.diplomacy.usurp_window');
    assert.equal(usurp.diagnosisParams.ratio, 0.93);
    assert.equal(usurp.goal.layer, 'baseline');

    // Mediation opportunity (advisory)
    const med = buildMinisterAdvice(st, { year: 2035, warsThisYear: 1, coupsThisYear: 2 }, 'diplomacy');
    assert.equal(med.urgency, 'advisory');
    assert.equal(med.diagnosisKey, 'advisor.diag.diplomacy.mediate_ready');
    assert.deepEqual(med.diagnosisParams, { conflicts: 3 });
    assert.equal(med.recommendations[0]?.kind, 'open_strategic');
    assert.equal(med.recommendations[0]?.tab, 'bloc');
    assert.equal(med.recommendations[0]?.actionId, 'mediate');
  });

  it('interior & broker: tracks 6-year dissolution countdown, ultimatum on both with disjoint CTAs, coup_ready, anti_coup_low, and draft_ready', () => {
    // 6-year stability <= 2 dissolution countdown
    const colSt = createCountryState('FRA', makeRng(3401));
    colSt.year = 2040;
    colSt.stability = 1.5;
    colSt.zeroStabilityStreak = 4;
    const colAdv = buildMinisterAdvice(colSt, { year: 2040 }, 'interior');
    assert.equal(colAdv.urgency, 'urgent');
    assert.equal(colAdv.alert?.severity, 95);
    assert.equal(colAdv.diagnosisParams.zeroStabilityStreak, 4);
    assert.equal(colAdv.diagnosisParams.dissolutionYearsLeft, COLLAPSE_STABILITY_STREAK - 4);

    // Faction ultimatum triggers both interior (welfare + domestic draft) and broker (swiss appease) with disjoint pools
    const ultSt = createCountryState('FRA', makeRng(3402));
    ultSt.year = 2035;
    ultSt.stability = 60;
    ultSt.factions.workers = 16;
    ultSt.activeUltimatums = { workers: { issuedYear: 2034, deadlineYear: 2036 } };
    const ultAll = buildAllCabinetAdvice(ultSt, { year: 2035 });
    assert.equal(ultAll.byRole.interior.alert?.alertKey, 'interior:ultimatum:workers');
    assert.ok(ultAll.byRole.interior.recommendations.some((r) => r.kind === 'open_draft' && r.pillar === 'domestic'));
    assert.equal(ultAll.byRole.broker.alert?.alertKey, 'broker:ultimatum:workers');
    assert.equal(ultAll.byRole.broker.recommendations[0]?.kind, 'swiss');
    assertValidAdviceKeys(ultAll, keySet, 'ultimatum_disjoint');
    assertDisjointCabinetActions(ultAll, 'ultimatum_disjoint');

    // Broker Swiss black-money cooldown just cleared -> coup_ready advisory
    const coupSt = createCountryState('CHE', makeRng(3403));
    coupSt.year = 2032;
    coupSt.swissFund = 10;
    coupSt.swissCooldownUntil = 2032;
    const coupAdv = buildMinisterAdvice(coupSt, { year: 2032 }, 'broker');
    assert.equal(coupAdv.urgency, 'advisory');
    assert.equal(coupAdv.diagnosisKey, 'advisor.diag.broker.coup_ready');
    assert.equal(coupAdv.diagnosisParams.swiss, 10);
    assert.equal(coupAdv.recommendations[0]?.kind, 'open_draft');
    assert.equal(coupAdv.recommendations[0]?.pillar, 'secret');

    // Broker counter-coup / intel gap clears once anti_coup card is drafted
    const spySt = createCountryState('TUV', makeRng(3404));
    spySt.year = 2025;
    spySt.intel = 16;
    spySt.stability = 50;
    const spyAdv = buildMinisterAdvice(spySt, { year: 2025 }, 'broker');
    assert.equal(spyAdv.urgency, 'urgent');
    assert.equal(spyAdv.alert?.alertKey, 'broker:anti_coup_low');
    assert.equal(spyAdv.recommendations[0]?.kind, 'open_draft');
    assert.equal(spyAdv.recommendations[0]?.pillar, 'secret');

    spySt.ownedCards = ['s_counter_coup']; // anti_coup: 0.34 >= 0.08
    assert.equal(detectCabinetAlerts(spySt, { year: 2025 }).byRole.broker, null);
  });
});
