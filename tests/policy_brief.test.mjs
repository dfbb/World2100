import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { POLICY_SLOTS, REGIME_DEFS } from '../js/data/factions.js';
import {
  POLICY_CAUSAL_EFFECTS,
  SYNERGY_RULES,
  TAX_HAVEN_OECD_START_STREAK,
  computeWorldVaultDeltas,
} from '../js/data/causal_graph.js';
import { ANNUAL_REVENUE_BASE, createCountryState, switchPolicy } from '../js/engine/sim.js';
import * as policyBriefMod from '../js/ui/policy_brief.js';

const {
  resolvePolicyOfficialRole,
  computePolicyPcCost,
  formatSignedNumber,
  buildWorldVaultRampHint,
  buildWorldVaultDecayHint,
  diffSynergies,
  buildSynergyBadge,
  collectFactionAffinities,
  buildPolicyBriefModel,
  buildSwissBriefModel,
} = policyBriefMod;

const SYNERGY_BY_ID = Object.fromEntries(SYNERGY_RULES.map((r) => [r.id, r]));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

describe('policy_brief.js (sim-v3.9)', () => {
  it('maps all 17 policy options across the 3 v3.9 slots to exact official roles and removes legacy manual tech/secretProject APIs', () => {
    assert.equal(Object.hasOwn(POLICY_SLOTS, 'secretProject'), false);
    assert.equal(policyBriefMod.buildTechBriefModel, undefined);
    assert.equal(policyBriefMod.buildTechBriefBadge, undefined);

    const expected = {
      budgetFocus: {
        balanced: 'finance',
        industry: 'finance',
        tech_gamble: 'tech',
        welfare: 'finance',
        military: 'military',
        tax_haven: 'finance',
      },
      diploStance: {
        neutral: 'diplomacy',
        ally_bloc: 'diplomacy',
        wolf_diplomacy: 'diplomacy',
        expansion: 'diplomacy',
        isolation: 'diplomacy',
      },
      regimeTrack: {
        parliament: 'interior',
        strongman: 'interior',
        technocracy: 'interior',
        oligarchy: 'interior',
        commune: 'interior',
        monarchy: 'interior',
      },
    };

    let count = 0;
    for (const [slotId, slotDef] of Object.entries(POLICY_SLOTS)) {
      for (const optionId of Object.keys(slotDef.options)) {
        count += 1;
        assert.equal(
          resolvePolicyOfficialRole(slotId, optionId),
          expected[slotId][optionId],
          `${slotId}.${optionId} role mismatch`,
        );
      }
    }
    assert.equal(count, 17);

    // Removed legacy slot yields invalid_slot gracefully
    const legacy = buildPolicyBriefModel({ year: 2030, pc: 10 }, 'secretProject', 'space_elevator');
    assert.equal(legacy.status, 'invalid_slot');
    assert.equal(legacy.synergyBadge, null);
    assert.equal(legacy.resetProgressPct, 0);
    assert.equal(legacy.logsNukeLedger, false);
    assert.equal(legacy.projectDurationYears, null);
  });

  it('matches sim.switchPolicy PC cost for large (CHN) and small (SGP) nations', () => {
    const chn = createCountryState('CHN', makeRng(10));
    chn.pc = 10;
    chn.powerRank = 2;
    const chnTarget = chn.policies.regimeTrack === 'monarchy' ? 'parliament' : 'monarchy';
    const chnExpected = computePolicyPcCost(POLICY_SLOTS.regimeTrack, chn);
    const chnRes = switchPolicy(chn, 'regimeTrack', chnTarget);
    assert.equal(chnRes.ok, true);
    assert.equal(chnExpected, 5);
    assert.equal(chnExpected, chnRes.pcCost);

    const sgp = createCountryState('SGP', makeRng(10));
    sgp.pc = 10;
    sgp.powerRank = 35;
    const sgpTarget = sgp.policies.regimeTrack === 'monarchy' ? 'parliament' : 'monarchy';
    const sgpExpected = computePolicyPcCost(POLICY_SLOTS.regimeTrack, sgp);
    const sgpRes = switchPolicy(sgp, 'regimeTrack', sgpTarget);
    assert.equal(sgpRes.ok, true);
    assert.equal(sgpExpected, 4);
    assert.equal(sgpExpected, sgpRes.pcCost);
  });

  it('formats signed numbers cleanly', () => {
    assert.equal(formatSignedNumber(1.4), '+1.4');
    assert.equal(formatSignedNumber(2.0), '+2');
    assert.equal(formatSignedNumber(-3), '-3');
    assert.equal(formatSignedNumber(-0.25), '-0.25');
    assert.equal(formatSignedNumber(0), '0');
    assert.equal(formatSignedNumber(-0), '0');
  });

  it('builds absolute annual deltas, birthBonus, taxEfficiency, pcRecovery, and 3-year transitionPain from SIM_POLICIES', () => {
    const st = {
      year: 2020,
      pc: 10,
      initPop: 50_000_000,
      powerRank: 8,
      policies: {
        budgetFocus: 'balanced',
        diploStance: 'neutral',
        regimeTrack: 'parliament',
      },
      techLevels: {},
    };

    const industry = buildPolicyBriefModel(st, 'budgetFocus', 'industry');
    assert.equal(industry.kind, 'policy');
    assert.equal(industry.role, 'finance');
    assert.equal(industry.quipKey, 'policy.quip.budgetFocus.industry');
    const expectedIndustryDeltas = Object.entries(POLICY_CAUSAL_EFFECTS.budgetFocus.industry)
      .filter(([, v]) => Number.isFinite(v) && v !== 0)
      .map(([key, value]) => ({ key, value }));
    assert.deepEqual(industry.annualDeltas, expectedIndustryDeltas);
    assert.equal(industry.birthBonus, null);
    assert.equal(industry.taxEfficiency, null);
    assert.equal(industry.pcRecovery, null);
    assert.equal(industry.transitionPain, null);

    const welfare = buildPolicyBriefModel(st, 'budgetFocus', 'welfare');
    assert.equal(welfare.birthBonus, 1.5);

    const technocracy = buildPolicyBriefModel(st, 'regimeTrack', 'technocracy');
    const techEffDelta = Math.round(ANNUAL_REVENUE_BASE * (REGIME_DEFS.technocracy.treasuryEfficiency - 1));
    assert.deepEqual(
      technocracy.taxEfficiency,
      techEffDelta === 0
        ? null
        : { pct: Math.round(REGIME_DEFS.technocracy.treasuryEfficiency * 100), annualDelta: techEffDelta },
    );
    assert.equal(technocracy.pcRecovery, REGIME_DEFS.technocracy.pcRecovery);

    const strongman = buildPolicyBriefModel(st, 'regimeTrack', 'strongman');
    assert.equal(strongman.pcRecovery, REGIME_DEFS.strongman.pcRecovery);
    const expectedPain = Object.entries(REGIME_DEFS.strongman.transitionPainDeltas)
      .filter(([, v]) => Number.isFinite(v) && v !== 0)
      .map(([key, value]) => ({ key, value }));
    assert.deepEqual(strongman.transitionPain, { years: 3, deltas: expectedPain });
  });

  it('reads factionAffinities strictly from FACTION_PAIRS.policyAffinities', () => {
    const st = {
      year: 2020,
      pc: 10,
      policies: { regimeTrack: 'parliament' },
    };
    const monarchy = buildPolicyBriefModel(st, 'regimeTrack', 'monarchy');
    assert.equal(REGIME_DEFS.monarchy.factionAffinity.accel, -0.5);
    assert.deepEqual(monarchy.factionAffinities, [
      { id: 'tradition', weight: 1.4, dir: 'up', strong: true },
      { id: 'nationalists', weight: 0.6, dir: 'up', strong: false },
      { id: 'accel', weight: -0.6, dir: 'down', strong: false },
    ]);
    assert.ok(monarchy.factionAffinities.length <= 4);
  });

  it('aligns diffSynergies and buildSynergyBadge with the 6 attenuated SYNERGY_RULES without mutating st', () => {
    assert.equal(SYNERGY_RULES.length, 6);
    const base = {
      year: 2030,
      pc: 10,
      ecology: 60,
      economy: 60,
      stability: 60,
      liberty: 55,
      prestige: 55,
      taxHavenStreak: 2,
      cumulativeDebt: 0,
      debtHighStreak: 0,
      policies: {
        budgetFocus: 'balanced',
        diploStance: 'neutral',
        regimeTrack: 'parliament',
      },
      techLevels: {},
    };
    const snapshot = JSON.stringify(base);

    // Active / no-diff -> null
    assert.equal(buildPolicyBriefModel(base, 'budgetFocus', 'balanced').synergyBadge, null);
    assert.equal(buildPolicyBriefModel(base, 'budgetFocus', 'industry').synergyBadge, null);

    // gain_pos: world_vault
    const vaultBrief = buildPolicyBriefModel(base, 'budgetFocus', 'tax_haven');
    assert.equal(JSON.stringify(base), snapshot);
    assert.deepEqual(vaultBrief.gainedSynergies, [{
      id: 'world_vault',
      labelKey: 'synergy.world_vault',
      positive: true,
      deltas: { ...SYNERGY_BY_ID.world_vault.deltas },
    }]);
    assert.equal(vaultBrief.synergyBadge?.kind, 'gain_pos');
    assert.equal(vaultBrief.synergyBadge?.tone, 'pos');
    assert.equal(vaultBrief.synergyBadge?.primaryId, 'world_vault');

    // gain_neg: fiscal_black_hole (tax_haven + commune while not neutral so world_vault doesn't trigger)
    const communeNonNeutral = {
      ...base,
      policies: { budgetFocus: 'balanced', diploStance: 'ally_bloc', regimeTrack: 'commune' },
    };
    const gainNeg = buildPolicyBriefModel(communeNonNeutral, 'budgetFocus', 'tax_haven').synergyBadge;
    assert.equal(gainNeg?.kind, 'gain_neg');
    assert.equal(gainNeg?.tone, 'neg');
    assert.equal(gainNeg?.primaryId, 'fiscal_black_hole');
    assert.ok(gainNeg.netDeltas.every((d) => d.value < 0));

    // clear_neg: leaving tax_haven in commune (ally_bloc) clears fiscal_black_hole
    const blackHoleSt = {
      ...base,
      policies: { budgetFocus: 'tax_haven', diploStance: 'ally_bloc', regimeTrack: 'commune' },
    };
    const clearNeg = buildPolicyBriefModel(blackHoleSt, 'budgetFocus', 'balanced').synergyBadge;
    assert.equal(clearNeg?.kind, 'clear_neg');
    assert.equal(clearNeg?.tone, 'pos');
    assert.equal(clearNeg?.primaryId, 'fiscal_black_hole');
    assert.equal(clearNeg.netDeltas[0].metric, 'treasury');
    assert.equal(clearNeg.netDeltas[0].value, -SYNERGY_BY_ID.fiscal_black_hole.deltas.treasury);

    // lose_pos: leaving world_vault via balanced
    const activeVault = { ...base, policies: { ...base.policies, budgetFocus: 'tax_haven' } };
    const losePos = buildPolicyBriefModel(activeVault, 'budgetFocus', 'balanced').synergyBadge;
    assert.equal(losePos?.kind, 'lose_pos');
    assert.equal(losePos?.tone, 'neg');
    assert.equal(losePos?.primaryId, 'world_vault');

    // mixed: commune + neutral -> tax_haven gains world_vault (+) AND fiscal_black_hole (-)
    const communeNeutral = { ...base, policies: { ...base.policies, regimeTrack: 'commune' } };
    const mixed = buildPolicyBriefModel(communeNeutral, 'budgetFocus', 'tax_haven').synergyBadge;
    assert.equal(mixed?.kind, 'mixed');
    assert.equal(mixed?.tone, 'mixed');
    assert.equal(mixed?.gainedPosCount, 1);
    assert.equal(mixed?.gainedNegCount, 1);
    assert.equal(mixed?.primaryId, 'fiscal_black_hole');

    // green_industrial_export, allied_rd_pact, cooperative_five_year
    const green = buildPolicyBriefModel({ ...base, techLevels: { fusion: 1 } }, 'budgetFocus', 'industry');
    assert.ok(green.gainedSynergies.some((s) => s.id === 'green_industrial_export' && s.positive));

    const allied = buildPolicyBriefModel(
      { ...base, policies: { ...base.policies, budgetFocus: 'tech_gamble' } },
      'diploStance',
      'ally_bloc',
    );
    assert.ok(allied.gainedSynergies.some((s) => s.id === 'allied_rd_pact' && s.positive));

    const coop = buildPolicyBriefModel(communeNeutral, 'budgetFocus', 'industry');
    assert.ok(coop.gainedSynergies.some((s) => s.id === 'cooperative_five_year' && s.positive));

    // Mutating returned deltas must never mutate SYNERGY_RULES
    const direct = diffSynergies(base, activeVault);
    const origTreasury = SYNERGY_BY_ID.world_vault.deltas.treasury;
    direct.gainedSynergies[0].deltas.treasury = 999;
    assert.equal(SYNERGY_BY_ID.world_vault.deltas.treasury, origTreasury);
    assert.equal(buildSynergyBadge([], []), null);
    assert.ok(Array.isArray(collectFactionAffinities('budgetFocus', 'welfare')));
  });

  it('surfaces world_vault trust ramp hint AND TAX_HAVEN OECD decay (with oecd_shield mitigation)', () => {
    const rampPreview = buildPolicyBriefModel({
      year: 2025,
      pc: 10,
      prestige: 50,
      cumulativeDebt: 20,
      debtHighStreak: 0,
      taxHavenStreak: 1,
      policies: { budgetFocus: 'balanced', diploStance: 'neutral' },
    }, 'budgetFocus', 'tax_haven');
    assert.deepEqual(rampPreview.gainedSynergies, []);
    assert.deepEqual(rampPreview.worldVaultRamp, {
      id: 'world_vault',
      labelKey: 'policy.world_vault_ramp',
      labelParams: { cur: 1, need: 2 },
      cur: 1,
      need: 2,
    });
    assert.equal(rampPreview.worldVaultDecay, null);

    // Cleared when streak >= 2, prestige < 35, debt >= 60, or debtHighStreak > 0
    assert.equal(buildWorldVaultRampHint({
      prestige: 60, cumulativeDebt: 0, taxHavenStreak: 2,
      policies: { budgetFocus: 'tax_haven', diploStance: 'neutral' },
    }), null);
    assert.equal(buildWorldVaultRampHint({
      prestige: 34, cumulativeDebt: 0, taxHavenStreak: 1,
      policies: { budgetFocus: 'tax_haven', diploStance: 'neutral' },
    }), null);

    // No decay at streak === TAX_HAVEN_OECD_START_STREAK (8)
    const atThreshold = {
      year: 2032,
      pc: 10,
      prestige: 60,
      cumulativeDebt: 10,
      debtHighStreak: 0,
      taxHavenStreak: TAX_HAVEN_OECD_START_STREAK,
      policies: { budgetFocus: 'tax_haven', diploStance: 'neutral' },
    };
    assert.equal(buildWorldVaultDecayHint(atThreshold), null);

    // Active decay at streak = 16 (excess 8 yrs -> prestige penalty -0.45 + lower treasury)
    const decayedSt = { ...atThreshold, taxHavenStreak: TAX_HAVEN_OECD_START_STREAK + 8 };
    const expectedDeltas = computeWorldVaultDeltas(decayedSt);
    const decayHint = buildWorldVaultDecayHint(decayedSt);
    assert.equal(decayHint?.labelKey, 'synergy.oecd_decay_hint');
    assert.equal(decayHint?.years, TAX_HAVEN_OECD_START_STREAK + 8);
    assert.equal(decayHint?.excessYears, 8);
    assert.equal(decayHint?.netTreasury, expectedDeltas.treasury);
    assert.equal(decayHint?.prestigePenalty, -0.45);
    assert.ok(decayHint.netTreasury < 3.6);

    // OECD shield card mod mitigates decay inside both decayHint & diffSynergies
    const shieldedHint = buildWorldVaultDecayHint(decayedSt, { mods: { oecd_shield: 0.5 } });
    assert.ok(shieldedHint.netTreasury > decayHint.netTreasury);

    const previewDecayed = buildPolicyBriefModel(
      { ...decayedSt, policies: { budgetFocus: 'balanced', diploStance: 'neutral' } },
      'budgetFocus',
      'tax_haven',
    );
    assert.equal(previewDecayed.gainedSynergies[0].deltas.treasury, expectedDeltas.treasury);
    assert.equal(previewDecayed.worldVaultDecay?.years, TAX_HAVEN_OECD_START_STREAK + 8);
  });

  it('enforces policy status precedence: current > cooldown > insufficient_pc > ready', () => {
    const cur = buildPolicyBriefModel(
      { year: 2020, pc: 0, diploCooldownUntil: 2025, policies: { diploStance: 'ally_bloc' } },
      'diploStance',
      'ally_bloc',
    );
    assert.equal(cur.status, 'current');
    assert.equal(cur.blockReason, null);

    const cd = buildPolicyBriefModel(
      { year: 2020, pc: 0, diploCooldownUntil: 2022, policies: { diploStance: 'neutral' } },
      'diploStance',
      'ally_bloc',
    );
    assert.equal(cd.status, 'cooldown');
    assert.equal(cd.cooldownYears, 2);
    assert.equal(cd.cooldownRemaining, 2);

    const noPc = buildPolicyBriefModel(
      { year: 2020, pc: 1, diploCooldownUntil: 2020, policies: { diploStance: 'neutral' } },
      'diploStance',
      'ally_bloc',
    );
    assert.equal(noPc.status, 'insufficient_pc');
    assert.equal(noPc.pcCost, 2);

    const ready = buildPolicyBriefModel(
      { year: 2020, pc: 5, diploCooldownUntil: 2020, policies: { diploStance: 'neutral' } },
      'diploStance',
      'ally_bloc',
    );
    assert.equal(ready.status, 'ready');
    assert.equal(ready.blockReason, null);
  });

  it('builds swiss black-money brief for targeted and lowest-faction spending with 2-year cooldown', () => {
    const st = {
      swissFund: 12,
      factions: { capitalists: 45, workers: 18, hawks: 52 },
    };
    const targeted = buildSwissBriefModel(st, 'hawks');
    assert.equal(targeted.status, 'ready');
    assert.equal(targeted.targetFactionId, 'hawks');
    assert.equal(targeted.factionGain, 14);

    const cabinetSoothe = buildSwissBriefModel(st);
    assert.equal(cabinetSoothe.status, 'ready');
    assert.deepEqual(cabinetSoothe.immediateDeltas, [{ key: 'stability', value: 2 }]);
    assert.equal(cabinetSoothe.targetFactionId, 'workers');
    assert.equal(cabinetSoothe.factionGain, 10);

    assert.equal(buildSwissBriefModel({ ...st, swissFund: 4 }).status, 'insufficient_swiss');
    const cooling = buildSwissBriefModel({ ...st, swissFund: 0, year: 2025, swissCooldownUntil: 2027 }, 'hawks');
    assert.equal(cooling.status, 'cooldown');
    assert.equal(cooling.cooldownRemaining, 2);
    assert.equal(buildSwissBriefModel({ ...st, year: 2027, swissCooldownUntil: 2027 }, 'hawks').status, 'ready');
  });

  it('handles null/empty state safely and contains zero hardcoded Chinese or DOM references', () => {
    assert.equal(buildPolicyBriefModel(null, 'budgetFocus', 'balanced').status, 'insufficient_pc');
    const emptySwiss = buildSwissBriefModel(null);
    assert.equal(emptySwiss.status, 'insufficient_swiss');
    assert.equal(emptySwiss.targetFactionId, null);

    const src = fs.readFileSync(path.join(ROOT, 'js/ui/policy_brief.js'), 'utf8');
    assert.equal(/[\u4E00-\u9FFF]/.test(src), false, 'policy_brief.js must not contain hardcoded Chinese');
    assert.equal(/\b(document|window)\b/.test(src), false, 'policy_brief.js must be zero-DOM');
  });
});
