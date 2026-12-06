import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../js/data/countries_193.js';
import { POLICY_CAUSAL_EFFECTS } from '../js/data/causal_graph.js';
import { TECH_TRACKS } from '../js/data/techs.js';
import {
  createCountryState,
  stepCountryYear,
  getPendingInertiaHints,
  addInertia,
  computeScandalLeakProb,
  hasSeaLevelSurvival,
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
  'advisor.exec_tech',
  'advisor.exec_swiss_faction',
  'advisor.exec_swiss_auto',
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
    rec.trackId ?? '',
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
      if (rec.kind === 'policy' && rec.slot === 'regimeTrack') {
        assert.ok(
          rec.warnings.some((w) => w.kind === 'regime_pain' && w.years === 3),
          `${label}.${role}: regimeTrack ${rec.optionId} missing regime_pain warning`,
        );
      }
      if (rec.kind === 'policy' && rec.slot === 'secretProject' && rec.briefModel.resetProgressPct > 0) {
        assert.ok(
          rec.warnings.some((w) => w.kind === 'reset_secret' && w.pct === rec.briefModel.resetProgressPct),
          `${label}.${role}: secretProject ${rec.optionId} missing reset_secret warning`,
        );
      }
      if (rec.kind === 'policy' && rec.slot === 'secretProject' && rec.optionId === 'nuke') {
        assert.ok(
          rec.warnings.some((w) => w.kind === 'nuke_ledger'),
          `${label}.${role}: nuke missing nuke_ledger warning`,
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
      assert.ok(typeof k === 'string' && k.startsWith('advisor.'), `unexpected key format: ${k}`);
    }
    for (const reqKey of REQUIRED_POPOVER_UI_KEYS) {
      assert.ok(keySet.has(reqKey), `missing required popover UI key: ${reqKey}`);
    }
  });

  it('contains zero hardcoded CJK characters and zero DOM globals', () => {
    const src = fs.readFileSync(ADVISOR_SRC_PATH, 'utf8');
    assert.equal(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/.test(src), false, 'hardcoded CJK found');
    assert.equal(/\b(document|window|HTMLElement)\b/.test(src), false, 'DOM global found');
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

  it('triggers interior:liberty_redline for CHN and interior:stability_critical for AFG in year 2000', () => {
    const chn = createCountryState('CHN', makeRng(3));
    const chnAdv = buildAllCabinetAdvice(chn, { year: 2000 });
    assert.equal(chnAdv.byRole.interior.urgency, 'urgent');
    assert.equal(chnAdv.byRole.interior.alert?.alertKey, 'interior:liberty_redline');
    assert.equal(chnAdv.goal.layer, 'warning');
    assert.equal(chnAdv.goal.goalId, 'warn_liberty_cliff');

    const afg = createCountryState('AFG', makeRng(3));
    const afgAdv = buildAllCabinetAdvice(afg, { year: 2000 });
    assert.equal(afgAdv.byRole.interior.urgency, 'urgent');
    assert.equal(afgAdv.byRole.interior.alert?.alertKey, 'interior:stability_critical');
    assert.equal(afgAdv.goal.layer, 'crisis');
    assert.equal(afgAdv.goal.goalId, 'crisis_regime_stability');
  });
});

describe('3. estimateAnnualTrends matches all deterministic stepCountryYear deductions', () => {
  it('computes calibrated 2000 netFiscal and bureaucracyDrag for BRA, IND, and USA', () => {
    const bra = createCountryState('BRA', makeRng(1));
    const braT = estimateAnnualTrends(bra, { year: 2000 });
    assert.equal(braT.bureaucracyDrag, 0.3);
    assert.ok(Math.abs(braT.netFiscal - (-0.97)) < 0.01, `BRA netFiscal=${braT.netFiscal}`);

    const ind = createCountryState('IND', makeRng(1));
    const indT = estimateAnnualTrends(ind, { year: 2000 });
    assert.equal(indT.bureaucracyDrag, 0.42);
    assert.ok(Math.abs(indT.netFiscal - (-4.885)) < 0.01, `IND netFiscal=${indT.netFiscal}`);

    const usa = createCountryState('USA', makeRng(1));
    const usaT = estimateAnnualTrends(usa, { year: 2000 });
    assert.equal(usaT.bureaucracyDrag, 0.6);
    assert.ok(Math.abs(usaT.netFiscal - 0.275) < 0.01, `USA netFiscal=${usaT.netFiscal}`);
  });

  it('matches nuclearWinter, liberty < 25 (with lowLibertyStreak >= 1), protestActive, and regime pain deductions', () => {
    const base = createCountryState('POL', makeRng(5));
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

    const clean = estimateAnnualTrends(base, { year: 2010, globalNuclearWinter: 0 });

    // nuclearWinter deduction
    const winter = estimateAnnualTrends(base, { year: 2010, globalNuclearWinter: 20 });
    assert.ok(Math.abs((winter.deltas.ecology - clean.deltas.ecology) - (-5)) < 1e-4);
    assert.ok(Math.abs((winter.deltas.happiness - clean.deltas.happiness) - (-3)) < 1e-4);

    // liberty < 25 + lowLibertyStreak >= 1
    const lowLib0 = { ...base, liberty: 20, lowLibertyStreak: 0 };
    const lowLib1 = { ...base, liberty: 20, lowLibertyStreak: 1 };
    const tLow0 = estimateAnnualTrends(lowLib0, { year: 2010 });
    const tLow1 = estimateAnnualTrends(lowLib1, { year: 2010 });
    // Compare against actual stepCountryYear on cloned state
    const simLow0 = structuredClone(lowLib0);
    simLow0.flags = new Set();
    simLow0.wonders = new Set();
    simLow0.onceFired = new Set();
    stepCountryYear(simLow0, { year: 2010, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 });
    assert.ok(Math.abs((simLow0.stability - lowLib0.stability) - tLow0.deltas.stability) < 1e-3);
    assert.ok(Math.abs((simLow0.prestige - lowLib0.prestige) - tLow0.deltas.prestige) < 1e-3);

    assert.ok(Math.abs((tLow1.deltas.stability - tLow0.deltas.stability) - (-0.4)) < 1e-4);
    const simLow1 = structuredClone(lowLib1);
    simLow1.flags = new Set();
    simLow1.wonders = new Set();
    simLow1.onceFired = new Set();
    stepCountryYear(simLow1, { year: 2010, powerRank: 25, prosperityRank: 25, globalNuclearWinter: 0 });
    assert.ok(Math.abs((simLow1.stability - lowLib1.stability) - tLow1.deltas.stability) < 1e-3);

    // protestActive via happiness > 75
    const happyHigh = { ...base, happiness: 80 };
    const tHappy = estimateAnnualTrends(happyHigh, { year: 2010 });
    assert.ok(Math.abs((tHappy.deltas.stability - clean.deltas.stability) - (-0.4)) < 1e-4);

    // protestActive via rank1Streak >= 3
    const r1Base = { ...base, powerRank: 1, rank1Streak: 2 };
    const r1Protest = { ...base, powerRank: 1, rank1Streak: 3 };
    const tR1Base = estimateAnnualTrends(r1Base, { year: 2010, powerRank: 1 });
    const tR1Protest = estimateAnnualTrends(r1Protest, { year: 2010, powerRank: 1 });
    assert.ok(Math.abs((tR1Protest.deltas.stability - tR1Base.deltas.stability) - (-0.4)) < 1e-4);
    assert.ok(Math.abs((tR1Base.deltas.economy - clean.deltas.economy) - (-0.6 * 1.5)) < 1e-4);

    // regimePainYearsRemaining > 0 (parliament pain: stability -5, economy -3, treasury -4 divided by 3)
    const inPain = { ...base, regimePainYearsRemaining: 2, policies: { ...base.policies, regimeTrack: 'parliament' } };
    const tPain = estimateAnnualTrends(inPain, { year: 2010 });
    assert.ok(Math.abs((tPain.deltas.stability - clean.deltas.stability) - (-5 / 3)) < 1e-3);
    assert.ok(Math.abs((tPain.deltas.economy - clean.deltas.economy) - (-3 / 3)) < 1e-3);
    assert.ok(Math.abs((tPain.netFiscal - clean.netFiscal) - (-4 / 3)) < 1e-3);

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
          st.policies.secretProject = 'space_elevator';
          st.secretProgress = 25;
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
        name: 'nuke_sanctions_and_immortal_riot',
        build: () => {
          const st = createCountryState('DEU', makeRng(16));
          st.year = 2045;
          st.policies.diploStance = 'ally_bloc';
          st.policies.secretProject = 'nuke';
          st.secretProgress = 15;
          st.policies.regimeTrack = 'oligarchy';
          st.wonders.add('immortality');
          st.stability = 45;
          return { st, ctx: { year: 2045 } };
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
  it('protects secretProject with progress >= 40 outside fiscal rescue and warns with reset_secret when progress = 25', () => {
    const high = createCountryState('DEU', makeRng(20));
    high.year = 2035;
    high.hasNukes = false;
    high.policies.secretProject = 'space_elevator';
    high.secretProgress = 65;
    high.cumulativeDebt = 20;
    high.tech = 100;
    high.techLevels.ai = 4;
    high.techLevels.space = 3;
    const highAll = buildAllCabinetAdvice(high, { year: 2035, doomsdayClock: 80 });
    for (const role of ADVISOR_ROLES) {
      const switchesSecret = highAll.byRole[role].recommendations.some(
        (r) => r.kind === 'policy' && r.slot === 'secretProject',
      );
      assert.equal(switchesSecret, false, `${role} should not switch secretProject at 65% progress`);
    }

    const low = createCountryState('DEU', makeRng(20));
    low.year = 2035;
    low.hasNukes = false;
    low.policies.secretProject = 'space_elevator';
    low.secretProgress = 25;
    const milAdv = buildMinisterAdvice(low, { year: 2035, doomsdayClock: 80 }, 'military');
    const nukeRec = milAdv.recommendations.find((r) => r.kind === 'policy' && r.slot === 'secretProject' && r.optionId === 'nuke');
    assert.ok(nukeRec, 'expected military to recommend nuke at 25% secretProgress during high doomsday');
    assert.ok(nukeRec.warnings.some((w) => w.kind === 'reset_secret' && w.pct === 25));
    assert.ok(nukeRec.warnings.some((w) => w.kind === 'nuke_ledger'));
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
    const adv = buildMinisterAdvice(chn, { year: 2000 }, 'interior');
    const regRec = adv.recommendations.find((r) => r.kind === 'policy' && r.slot === 'regimeTrack');
    assert.ok(regRec, 'expected CHN interior to suggest parliament for liberty redline');
    assert.ok(regRec.warnings.some((w) => w.kind === 'regime_pain' && w.years === 3));
  });

  it('enforces broker restraint when leakProb >= 0.30 without ultimatum, and warns with scandal_risk when ultimatum active', () => {
    const st = createCountryState('FRA', makeRng(23));
    st.year = 2025;
    st.liberty = 80;
    st.secretLedger = [{}, {}, {}, {}]; // (1 - 0.9^4) * 1.15 ≈ 0.395 >= 0.30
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

  it('keeps every single alert fixture key inside ADVISOR_I18N_KEYS', () => {
    const keySet = new Set(ADVISOR_I18N_KEYS);
    const fixtures = [
      (st) => { st.cumulativeDebt = 200; }, // debt_bankrupt
      (st) => { st.policies.budgetFocus = 'tax_haven'; st.policies.regimeTrack = 'commune'; }, // fiscal_black_hole
      (st) => { st.cumulativeDebt = 145; }, // debt_cliff
      (st) => { st.treasury = 10; st.policies.budgetFocus = 'welfare'; }, // deficit_drain
      (st) => { st.policies.budgetFocus = 'military'; st.economy = 38; }, // guns_crash_cliff
      (st) => { st.policies.budgetFocus = 'industry'; st.ecology = 33; }, // smog_cliff
      (st, ctx) => { ctx.globalNuclearWinter = 25; }, // nuclear_crisis
      (st) => { st.flags.add('at_war'); }, // war_active
      (st, ctx) => { st.year = 2025; ctx.year = 2025; st.military = 18; }, // defense_vacuum
      (st, ctx) => { st.year = 2025; ctx.year = 2025; st.hasNukes = false; ctx.doomsdayClock = 75; }, // doomsday_high
      (st, ctx) => { st.seaLevelRisk = true; st.year = 2055; ctx.year = 2055; }, // sea_level_critical
      (st, ctx) => { st.seaLevelRisk = true; st.year = 2035; ctx.year = 2035; }, // sea_level_early
      (st) => { st.ecology = 30; }, // ecology_cliff
      (st) => { st.techLevels.robotics = 2; }, // silicon_job_steal
      (st) => { st.techLevels.robotics = 3; }, // silicon_job_steal_active
      (st) => { st.policies.diploStance = 'ally_bloc'; st.policies.secretProject = 'nuke'; }, // nuke_sanctions
      (st) => { st.policies.diploStance = 'isolation'; st.policies.budgetFocus = 'tax_haven'; }, // offshore_empty_city
      (st, ctx) => { st.year = 2024; ctx.year = 2024; st.flags.add('sanctioned'); }, // sanctioned
      (st) => { st.prestige = 15; st.policies.diploStance = 'isolation'; }, // prestige_cliff
      (st, ctx) => { ctx.doomsdayClock = 75; st.policies.diploStance = 'expansion'; }, // war_stance_exposure
      (st) => { st.stability = 18; }, // stability_critical
      (st) => { st.stability = 29; }, // stability_cliff
      (st) => { st.liberty = 18; }, // liberty_redline
      (st) => { st.liberty = 29; st.policies.regimeTrack = 'strongman'; }, // liberty_approaching
      (st) => { st.happiness = 28; }, // happiness_cliff
      (st) => { st.policies.regimeTrack = 'strongman'; st.liberty = 72; }, // regime_schizophrenia
      (st) => { st.policies.regimeTrack = 'oligarchy'; st.wonders.add('immortality'); }, // immortal_riot
      (st) => { st.activeUltimatums = { scholars: { issuedYear: 2019, deadlineYear: 2021 } }; }, // ultimatum
      (st) => { st.factions.capitalists = 21; }, // faction_cliff
      (st) => { st.lastScandalYear = 2000; }, // scandal_risk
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
        seenDiagKeys.add(a.diagnosisKey);
      }
    }
    const declaredDiagKeys = ADVISOR_I18N_KEYS.filter((k) => k.startsWith('advisor.diag.'));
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
    assert.equal(ADVISOR_I18N_KEYS.length, 103 + Object.keys(WAVE2_ADVISOR_PARAMS).length);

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
      'advisor.exec_tech': ['{label}'],
      'advisor.exec_swiss_faction': ['{faction}'],
      'advisor.exec_swiss_auto': [],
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
  it('renders CHN (liberty=11) and AFG (stability=15) year-2000 interior alerts with signed Delta margins and no inverted copy in en and zh-CN', async () => {
    const i18n = await import('../js/i18n/index.js');
    const chn = createCountryState('CHN', makeRng(901));
    chn.liberty = 11;
    const chnAdv = buildAllCabinetAdvice(chn, { year: 2000 }).byRole.interior;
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
        mutate: (st) => { st.liberty = 11; },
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
    libAppSt.liberty = 29;
    libAppSt.policies.regimeTrack = 'strongman';
    const libApp = detectCabinetAlerts(libAppSt, { year: 2000 }).allAlerts.find((a) => a.alertKey === 'interior:liberty_approaching');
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

    // 2) Anti-synergy tradeoff: military recommending nuke under ally_bloc during nuclear crisis
    const nukeSt = createCountryState('DEU', makeRng(1002));
    nukeSt.year = 2030;
    nukeSt.hasNukes = false;
    nukeSt.policies.diploStance = 'ally_bloc';
    nukeSt.policies.secretProject = 'none';
    const nukeRec = buildMinisterAdvice(nukeSt, { year: 2030, globalNuclearWinter: 30 }, 'military').recommendations
      .find((r) => r.slot === 'secretProject' && r.optionId === 'nuke');
    assert.ok(nukeRec);
    assert.deepEqual(nukeRec.tradeoffs[0], { kind: 'anti_synergy', synergyId: 'nuke_ledger_leak_sanctions' });
    assert.equal(nukeRec.dissent?.role, 'diplomacy');
    assert.equal(nukeRec.dissent?.key, 'advisor.dissent.anti_synergy');
    assert.equal(nukeRec.dissent?.params?.synergyKey, 'synergy.nuke_ledger_leak_sanctions');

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

    // 5) Tech upgrade cost tradeoff (no negative annual metric delta) + robotics anti-synergy
    const roboYear = Math.max(2035, TECH_TRACKS.robotics.minYear);
    const roboSt = createCountryState('FRA', makeRng(1005));
    roboSt.year = roboYear;
    roboSt.tech = 90;
    roboSt.treasury = 60;
    roboSt.economy = 28; // overstretch prevents budgetFocus.military
    roboSt.flags.add('at_war');
    roboSt.techLevels.robotics = 2;
    const roboRec = buildMinisterAdvice(roboSt, { year: roboYear }, 'military').recommendations
      .find((r) => r.kind === 'tech' && r.trackId === 'robotics');
    assert.ok(roboRec);
    assert.deepEqual(roboRec.tradeoffs, [
      { kind: 'anti_synergy', synergyId: 'silicon_job_steal' },
      { kind: 'cost', amount: TECH_TRACKS.robotics.treasuryCostByLevel[2], currency: 'treasury' },
    ]);
    assert.notEqual(roboRec.dissent?.role, 'military');

    // 6) Pure upfront treasury cost tradeoff on fusion upgrade
    const ecoSt = createCountryState('FRA', makeRng(1006));
    ecoSt.year = Math.max(2030, TECH_TRACKS.fusion.minYear);
    ecoSt.ecology = 28;
    ecoSt.tech = 70;
    ecoSt.treasury = 50;
    const fusionRec = buildMinisterAdvice(ecoSt, { year: ecoSt.year }, 'tech').recommendations
      .find((r) => r.kind === 'tech' && r.trackId === 'fusion');
    assert.ok(fusionRec);
    assert.deepEqual(fusionRec.tradeoffs, [
      { kind: 'cost', amount: TECH_TRACKS.fusion.treasuryCostByLevel[0], currency: 'treasury' },
    ]);
    assert.equal(fusionRec.dissent?.role, 'finance');
    assert.equal(fusionRec.dissent?.key, 'advisor.dissent.treasury');

    // 7) Black-money leak_prob jump matches computeScandalLeakProb before vs after count + 1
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
    // Diplomacy recommending wolf_diplomacy (hurts prestige + globalists, both diplomacy-leaning)
    const dipSt = createCountryState('FRA', makeRng(1010));
    dipSt.year = 2025;
    dipSt.policies.diploStance = 'ally_bloc';
    dipSt.policies.secretProject = 'nuke';
    const dipAdv = buildMinisterAdvice(dipSt, { year: 2025 }, 'diplomacy');
    assert.equal(dipAdv.recommendations.length, 2);
    const neutralRec = dipAdv.recommendations.find((r) => r.optionId === 'neutral');
    const wolfRec = dipAdv.recommendations.find((r) => r.optionId === 'wolf_diplomacy');
    assert.equal(neutralRec.dissent?.role, 'military'); // hawks upset
    assert.equal(neutralRec.dissent?.key, 'advisor.dissent.faction');
    assert.ok(wolfRec.dissent);
    assert.notEqual(wolfRec.dissent.role, 'diplomacy');
    assert.ok(ADVISOR_ROLES.includes(wolfRec.dissent.role));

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

    // Diplomacy nuke_sanctions -> [neutral (cautious), wolf_diplomacy (bold)]
    const dipSt = createCountryState('FRA', makeRng(1021));
    dipSt.year = 2025;
    dipSt.policies.diploStance = 'ally_bloc';
    dipSt.policies.secretProject = 'nuke';
    const dipRecs = buildMinisterAdvice(dipSt, { year: 2025 }, 'diplomacy').recommendations;
    assert.equal(dipRecs[0].optionId, 'neutral');
    assert.equal(dipRecs[1].optionId, 'wolf_diplomacy');
    assert.equal(dipRecs[0].stance, 'cautious');
    assert.equal(dipRecs[1].stance, 'bold');

    // Tech ecology_cliff -> [fusion (bold, higher cost), biotech (cautious, lower cost)]
    const techSt = createCountryState('FRA', makeRng(1022));
    techSt.year = Math.max(2030, TECH_TRACKS.fusion.minYear, TECH_TRACKS.biotech.minYear);
    techSt.ecology = 28;
    const techRecs = buildMinisterAdvice(techSt, { year: techSt.year }, 'tech').recommendations;
    assert.equal(techRecs.length, 2);
    assert.equal(techRecs[0].trackId, 'fusion');
    assert.equal(techRecs[1].trackId, 'biotech');
    assert.equal(techRecs[0].stance, 'bold');
    assert.equal(techRecs[1].stance, 'cautious');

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
    restrainSt.secretLedger = [{}, {}, {}, {}];
    const restrainAdv = buildMinisterAdvice(restrainSt, { year: 2025 }, 'broker');
    assert.equal(restrainAdv.holdKey, 'advisor.hold.broker_restraint');
    assert.deepEqual(restrainAdv.recommendations, []);
  });

  it('recommends eligible unbuilt wonders for tech minister when secretProject is none and treasury >= 55', () => {
    const makeCalm = (iso, seed, year) => {
      const st = createCountryState(iso, makeRng(seed));
      st.year = year;
      st.treasury = 80;
      st.pc = 10;
      st.tech = 140;
      st.ecology = 70;
      st.stability = 75;
      st.happiness = 75;
      st.liberty = 70;
      st.cumulativeDebt = 0;
      st.policies.secretProject = 'none';
      st.policies.regimeTrack = 'parliament';
      return st;
    };

    // star_ark (>= 2060, interstellar >= 2)
    const arkSt = makeCalm('CHE', 2001, 2064);
    arkSt.techLevels.interstellar = 2;
    arkSt.techLevels.space = 2;
    const arkRec = buildMinisterAdvice(arkSt, { year: 2064 }, 'tech').recommendations[0];
    assert.equal(arkRec?.kind, 'policy');
    assert.equal(arkRec?.slot, 'secretProject');
    assert.equal(arkRec?.optionId, 'star_ark');

    // space_elevator (>= 2034, space >= 2) even on non-singularity baseline
    const elevSt = makeCalm('CRI', 2002, 2038);
    elevSt.tech = 70;
    elevSt.techLevels.space = 2;
    const elevRec = buildMinisterAdvice(elevSt, { year: 2038 }, 'tech').recommendations[0];
    assert.equal(elevRec?.kind, 'policy');
    assert.equal(elevRec?.slot, 'secretProject');
    assert.equal(elevRec?.optionId, 'space_elevator');

    // ai_overlord (>= 2026, ai >= 3)
    const aiSt = makeCalm('CRI', 2003, 2030);
    aiSt.tech = 70;
    aiSt.techLevels.ai = 3;
    const aiRec = buildMinisterAdvice(aiSt, { year: 2030 }, 'tech').recommendations[0];
    assert.equal(aiRec?.optionId, 'ai_overlord');

    // immortality (>= 2026, biotech >= 2, regime !== oligarchy)
    const immSt = makeCalm('CRI', 2004, 2030);
    immSt.tech = 70;
    immSt.techLevels.biotech = 2;
    const immRec = buildMinisterAdvice(immSt, { year: 2030 }, 'tech').recommendations[0];
    assert.equal(immRec?.optionId, 'immortality');

    // Skipped under oligarchy (avoids immortal_class_riot)
    immSt.policies.regimeTrack = 'oligarchy';
    const oligRecs = buildMinisterAdvice(immSt, { year: 2030 }, 'tech').recommendations;
    assert.equal(oligRecs.some((r) => r.optionId === 'immortality'), false);

    // Skipped when treasury < 55, already built, or another project is active
    elevSt.treasury = 54;
    assert.equal(
      buildMinisterAdvice(elevSt, { year: 2038 }, 'tech').recommendations.some((r) => r.optionId === 'space_elevator'),
      false,
    );
    elevSt.treasury = 80;
    elevSt.wonders.add('space_elevator');
    assert.equal(
      buildMinisterAdvice(elevSt, { year: 2038 }, 'tech').recommendations.some((r) => r.optionId === 'space_elevator'),
      false,
    );
    elevSt.wonders.delete('space_elevator');
    elevSt.policies.secretProject = 'nuke';
    elevSt.secretProgress = 10;
    assert.equal(
      buildMinisterAdvice(elevSt, { year: 2038 }, 'tech').recommendations.some((r) => r.optionId === 'space_elevator'),
      false,
    );
  });

  it('surfaces green_industrial_export, allied_rd_pact, cooperative_five_year, research_bubble with disjoint pools and dissent.role !== advisor.role', () => {
    const fixtures = [
      () => {
        // green_industrial_export via finance -> industry
        const st = createCountryState('DEU', makeRng(2101));
        st.year = 2035;
        st.ecology = 65;
        st.economy = 75;
        st.treasury = 80;
        st.techLevels.fusion = 1;
        st.policies.budgetFocus = 'balanced';
        st.policies.diploStance = 'open_trade';
        return st;
      },
      () => {
        // allied_rd_pact via diplomacy -> ally_bloc, plus discounted tech cost tradeoff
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
        // cooperative_five_year via finance -> industry & interior -> welfare (disjoint)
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
      () => {
        // research_bubble active -> finance clears it via industry/balanced
        const st = createCountryState('USA', makeRng(2104));
        st.year = 2036;
        st.tech = 90;
        st.ecology = 55;
        st.treasury = 80;
        st.techLevels = { ai: 1, fusion: 0, biotech: 0, space: 0, robotics: 0, interstellar: 0 };
        st.policies.budgetFocus = 'tech_gamble';
        st.policies.diploStance = 'ally_bloc';
        return st;
      },
    ];

    const keySet = new Set(ADVISOR_I18N_KEYS);
    for (const make of fixtures) {
      const st = make();
      const res = buildAllCabinetAdvice(st, { year: st.year });
      const seenActions = new Set();
      for (const role of ADVISOR_ROLES) {
        const adv = res.byRole[role];
        assert.ok(keySet.has(adv.diagnosisKey), `unlisted diagnosisKey: ${adv.diagnosisKey}`);
        if (adv.holdKey) assert.ok(keySet.has(adv.holdKey), `unlisted holdKey: ${adv.holdKey}`);
        for (const rec of adv.recommendations) {
          const actionId = rec.kind === 'policy'
            ? `policy:${rec.slot}:${rec.optionId}`
            : (rec.kind === 'tech' ? `tech:${rec.trackId}` : `swiss:${rec.factionId ?? 'auto'}`);
          assert.equal(seenActions.has(actionId), false, `duplicate action across ministers: ${actionId}`);
          seenActions.add(actionId);
          if (rec.dissent) {
            assert.notEqual(rec.dissent.role, role, `${role} must not dissent against itself`);
          }
        }
      }
    }

    // Specific synergy checks
    const greenSt = fixtures[0]();
    const finGreen = buildMinisterAdvice(greenSt, { year: greenSt.year }, 'finance').recommendations;
    assert.ok(finGreen.some((r) => r.optionId === 'industry' && r.briefModel.gainedSynergies.some((s) => s.id === 'green_industrial_export')));

    const alliedSt = fixtures[1]();
    const dipAllied = buildMinisterAdvice(alliedSt, { year: alliedSt.year }, 'diplomacy').recommendations;
    assert.ok(dipAllied.some((r) => r.optionId === 'ally_bloc' && r.briefModel.gainedSynergies.some((s) => s.id === 'allied_rd_pact')));

    const coopSt = fixtures[2]();
    const finCoop = buildMinisterAdvice(coopSt, { year: coopSt.year }, 'finance').recommendations;
    assert.ok(finCoop.some((r) => r.optionId === 'industry' && r.briefModel.gainedSynergies.some((s) => s.id === 'cooperative_five_year')));

    const bubbleSt = fixtures[3]();
    const finBubble = buildMinisterAdvice(bubbleSt, { year: bubbleSt.year }, 'finance').recommendations;
    assert.ok(finBubble.some((r) => r.briefModel.lostSynergies.some((s) => s.id === 'research_bubble')));
    // Also verify allied_rd_pact discounted tech cost appears on tech advice
    const techAllied = buildMinisterAdvice(bubbleSt, { year: bubbleSt.year }, 'tech').recommendations.find((r) => r.kind === 'tech');
    assert.ok(techAllied);
    const expectedDisc = Math.max(1, Math.round(TECH_TRACKS[techAllied.trackId].treasuryCostByLevel[techAllied.briefModel.level] * 0.8));
    assert.equal(techAllied.briefModel.treasuryCost, expectedDisc);
    assert.equal(techAllied.briefModel.discountPct, 20);
  });

  it('prevents finance tax_haven <-> industry ping-pong, protects healthy tech_gamble, and enforces world_vault credit thresholds', () => {
    // Repro 1: MYS@2050 base_prosperity_hub with fusion=1 must not flip tax_haven -> industry
    const mys = createCountryState('MYS', makeRng(2201));
    mys.year = 2050;
    mys.prosperityRank = 25;
    mys.powerRank = 40;
    mys.policies.diploStance = 'neutral';
    mys.policies.budgetFocus = 'industry';
    mys.prestige = 60;
    mys.ecology = 60;
    mys.treasury = 500;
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

    // Repro 2: DEU@2048 healthy synergized tech_gamble must not be pulled into industry
    const deu = createCountryState('DEU', makeRng(2202));
    deu.year = 2048;
    deu.policies.diploStance = 'ally_bloc';
    deu.policies.budgetFocus = 'tech_gamble';
    deu.techLevels.fusion = 2;
    deu.techLevels.ai = 2;
    deu.ecology = 60;
    deu.treasury = 250;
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

  it('unblocks tech wonders and space/interstellar tracks under persistent silicon_job_steal and post-singularity states', () => {
    // Repro A: USA@2075 under tech:silicon_job_steal (robotics=2, !ubi) with ai/biotech/fusion maxed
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
    usa.techLevels = { ai: 5, biotech: 5, fusion: 5, robotics: 2, space: 0, interstellar: 0 };
    usa.flags.delete('ubi');
    usa.wonders.add('ai_overlord');
    usa.policies.secretProject = 'none';
    usa.policies.regimeTrack = 'parliament';
    const usaAdv = buildMinisterAdvice(usa, { year: 2075 }, 'tech');
    assert.equal(usaAdv.alert?.alertKey, 'tech:silicon_job_steal');
    assert.equal(usaAdv.recommendations.length, 2);
    assert.equal(usaAdv.recommendations[0].slot, 'secretProject');
    assert.equal(usaAdv.recommendations[0].optionId, 'immortality');
    assert.equal(usaAdv.recommendations[1].kind, 'tech');
    assert.equal(usaAdv.recommendations[1].trackId, 'interstellar');

    // Verify all 6 ministers stay strictly disjoint and dissent.role !== advisor.role
    const allAdv = buildAllCabinetAdvice(usa, { year: 2075 });
    const seen = new Set();
    for (const role of ADVISOR_ROLES) {
      for (const rec of allAdv.byRole[role].recommendations) {
        const id = rec.kind === 'policy'
          ? `p:${rec.slot}:${rec.optionId}`
          : (rec.kind === 'tech' ? `t:${rec.trackId}` : `s:${rec.factionId ?? 'auto'}`);
        assert.equal(seen.has(id), false, `duplicate action ${id}`);
        seen.add(id);
        if (rec.dissent) assert.notEqual(rec.dissent.role, role);
      }
    }

    // Repro B: base_great_power after agi & superhuman are claimed falls back to interstellar & space
    usa.flags.add('ubi');
    usa.wonders.add('immortality');
    const postSing = buildMinisterAdvice(
      usa,
      { year: 2075, singularityHolders: { agi: 'CHN', superhuman: 'IND', starArk: null } },
      'tech',
    );
    assert.equal(postSing.alert, null);
    assert.deepEqual(
      postSing.recommendations.map((r) => r.trackId),
      ['interstellar', 'space'],
    );
  });
});
