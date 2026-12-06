import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { POLICY_SLOTS, REGIME_DEFS } from '../js/data/factions.js';
import { POLICY_CAUSAL_EFFECTS } from '../js/data/causal_graph.js';
import { createCountryState, switchPolicy } from '../js/engine/sim.js';
import {
  resolvePolicyOfficialRole,
  computePolicyPcCost,
  formatSignedNumber,
  buildPolicyBriefModel,
  buildTechBriefModel,
  buildSwissBriefModel,
} from '../js/ui/policy_brief.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

describe('policy_brief.js', () => {
  it('maps all 23 policy options across 4 slots to exact official roles', () => {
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
      secretProject: {
        none: 'interior',
        nuke: 'military',
        space_elevator: 'tech',
        immortality: 'tech',
        ai_overlord: 'tech',
        star_ark: 'tech',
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
    assert.equal(count, 23);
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

  it('builds absolute annual deltas, birthBonus, taxEfficiency, pcRecovery, and 3-year transitionPain', () => {
    const st = {
      year: 2020,
      pc: 10,
      initPop: 50_000_000,
      powerRank: 8,
      policies: {
        budgetFocus: 'balanced',
        diploStance: 'neutral',
        regimeTrack: 'parliament',
        secretProject: 'none',
      },
      techLevels: {},
    };

    const industry = buildPolicyBriefModel(st, 'budgetFocus', 'industry');
    assert.equal(industry.kind, 'policy');
    assert.equal(industry.role, 'finance');
    assert.equal(industry.quipKey, 'policy.quip.budgetFocus.industry');
    assert.deepEqual(industry.annualDeltas, [
      { key: 'economy', value: POLICY_CAUSAL_EFFECTS.budgetFocus.industry.economy },
      { key: 'ecology', value: POLICY_CAUSAL_EFFECTS.budgetFocus.industry.ecology },
      { key: 'treasury', value: POLICY_CAUSAL_EFFECTS.budgetFocus.industry.treasury },
    ]);
    assert.equal(industry.birthBonus, null);
    assert.equal(industry.taxEfficiency, null);
    assert.equal(industry.pcRecovery, null);
    assert.equal(industry.transitionPain, null);

    const welfare = buildPolicyBriefModel(st, 'budgetFocus', 'welfare');
    assert.equal(welfare.birthBonus, 1.5);

    const technocracy = buildPolicyBriefModel(st, 'regimeTrack', 'technocracy');
    assert.deepEqual(technocracy.taxEfficiency, { pct: 106, annualDelta: 6 });
    assert.equal(technocracy.pcRecovery, 2);

    const commune = buildPolicyBriefModel(st, 'regimeTrack', 'commune');
    assert.deepEqual(commune.taxEfficiency, { pct: 92, annualDelta: -8 });

    const parliament = buildPolicyBriefModel(st, 'regimeTrack', 'parliament');
    assert.equal(parliament.status, 'current');
    assert.equal(parliament.taxEfficiency, null);

    const strongman = buildPolicyBriefModel(st, 'regimeTrack', 'strongman');
    assert.equal(strongman.pcRecovery, 3);
    assert.deepEqual(strongman.transitionPain, {
      years: 3,
      deltas: [
        { key: 'stability', value: -6 },
        { key: 'liberty', value: -5 },
        { key: 'treasury', value: -3 },
      ],
    });
  });

  it('reads factionAffinities strictly from FACTION_PAIRS.policyAffinities (not REGIME_DEFS.factionAffinity)', () => {
    const st = {
      year: 2020,
      pc: 10,
      policies: { regimeTrack: 'parliament' },
    };
    const monarchy = buildPolicyBriefModel(st, 'regimeTrack', 'monarchy');
    // Confirm REGIME_DEFS differs from FACTION_PAIRS on accel (-0.5 vs -0.6)
    assert.equal(REGIME_DEFS.monarchy.factionAffinity.accel, -0.5);
    assert.deepEqual(monarchy.factionAffinities, [
      { id: 'tradition', weight: 1.4, dir: 'up', strong: true },
      { id: 'nationalists', weight: 0.6, dir: 'up', strong: false },
      { id: 'accel', weight: -0.6, dir: 'down', strong: false },
    ]);
    assert.ok(monarchy.factionAffinities.length <= 4);
  });

  it('computes gainedSynergies and lostSynergies without mutating st', () => {
    const neutralState = {
      year: 2020,
      pc: 10,
      policies: {
        budgetFocus: 'balanced',
        diploStance: 'neutral',
        regimeTrack: 'parliament',
        secretProject: 'none',
      },
    };
    const snapshot = JSON.stringify(neutralState);

    const vaultBrief = buildPolicyBriefModel(neutralState, 'budgetFocus', 'tax_haven');
    assert.equal(JSON.stringify(neutralState), snapshot);
    assert.deepEqual(vaultBrief.gainedSynergies, [{ id: 'world_vault', positive: true }]);
    assert.deepEqual(vaultBrief.lostSynergies, []);

    const communeState = {
      ...neutralState,
      policies: { ...neutralState.policies, regimeTrack: 'commune' },
    };
    const blackHoleBrief = buildPolicyBriefModel(communeState, 'budgetFocus', 'tax_haven');
    assert.ok(
      blackHoleBrief.gainedSynergies.some((s) => s.id === 'fiscal_black_hole' && s.positive === false),
    );

    const activeVaultState = {
      ...neutralState,
      policies: { ...neutralState.policies, budgetFocus: 'tax_haven' },
    };
    const leaveVaultBrief = buildPolicyBriefModel(activeVaultState, 'budgetFocus', 'balanced');
    assert.deepEqual(leaveVaultBrief.gainedSynergies, []);
    assert.deepEqual(leaveVaultBrief.lostSynergies, [{ id: 'world_vault', positive: true }]);
  });

  it('reports secret project resetProgressPct, logsNukeLedger, and already_completed across Set/Array/Object', () => {
    const st = {
      year: 2030,
      pc: 10,
      secretProgress: 45,
      policies: {
        budgetFocus: 'balanced',
        diploStance: 'neutral',
        regimeTrack: 'parliament',
        secretProject: 'space_elevator',
      },
      techLevels: { space: 2, biotech: 2, ai: 3 },
    };

    const nukeBrief = buildPolicyBriefModel(st, 'secretProject', 'nuke');
    assert.equal(nukeBrief.resetProgressPct, 45);
    assert.equal(nukeBrief.logsNukeLedger, true);
    assert.equal(nukeBrief.projectDurationYears, 4);
    assert.equal(nukeBrief.status, 'ready');

    const currentElevator = buildPolicyBriefModel(st, 'secretProject', 'space_elevator');
    assert.equal(currentElevator.status, 'current');
    assert.equal(currentElevator.resetProgressPct, 0);
    assert.equal(currentElevator.logsNukeLedger, false);

    const completedNuke = buildPolicyBriefModel({ ...st, hasNukes: true }, 'secretProject', 'nuke');
    assert.equal(completedNuke.status, 'already_completed');
    assert.equal(completedNuke.blockReason, 'already_completed');

    const wondersSet = buildPolicyBriefModel(
      { ...st, policies: { ...st.policies, secretProject: 'none' }, wonders: new Set(['space_elevator']) },
      'secretProject',
      'space_elevator',
    );
    assert.equal(wondersSet.status, 'already_completed');

    const wondersArr = buildPolicyBriefModel(
      { ...st, policies: { ...st.policies, secretProject: 'none' }, wonders: ['immortality'] },
      'secretProject',
      'immortality',
    );
    assert.equal(wondersArr.status, 'already_completed');

    const wondersObj = buildPolicyBriefModel(
      { ...st, policies: { ...st.policies, secretProject: 'none' }, wonders: { ai_overlord: true } },
      'secretProject',
      'ai_overlord',
    );
    assert.equal(wondersObj.status, 'already_completed');
  });

  it('enforces exact status precedence: current > already_completed > era_locked > tech_locked > cooldown > insufficient_pc > ready', () => {
    // current beats insufficient_pc & cooldown
    const cur = buildPolicyBriefModel(
      { year: 2020, pc: 0, diploCooldownUntil: 2025, policies: { diploStance: 'ally_bloc' } },
      'diploStance',
      'ally_bloc',
    );
    assert.equal(cur.status, 'current');
    assert.equal(cur.blockReason, null);

    // already_completed beats era_locked & tech_locked & insufficient_pc
    const done = buildPolicyBriefModel(
      { year: 2005, pc: 0, wonders: new Set(['star_ark']), policies: { secretProject: 'none' } },
      'secretProject',
      'star_ark',
    );
    assert.equal(done.status, 'already_completed');

    // era_locked beats tech_locked & insufficient_pc
    const era = buildPolicyBriefModel(
      { year: 2020, pc: 0, techLevels: { space: 0 }, policies: { secretProject: 'none' } },
      'secretProject',
      'space_elevator',
    );
    assert.equal(era.status, 'era_locked');
    assert.equal(era.minYear, 2026);

    // tech_locked beats insufficient_pc
    const tech = buildPolicyBriefModel(
      { year: 2030, pc: 0, techLevels: { ai: 1 }, policies: { secretProject: 'none' } },
      'secretProject',
      'ai_overlord',
    );
    assert.equal(tech.status, 'tech_locked');
    assert.deepEqual(tech.missingTechs, [{ track: 'ai', required: 3, current: 1 }]);

    // cooldown beats insufficient_pc
    const cd = buildPolicyBriefModel(
      { year: 2020, pc: 0, diploCooldownUntil: 2022, policies: { diploStance: 'neutral' } },
      'diploStance',
      'ally_bloc',
    );
    assert.equal(cd.status, 'cooldown');
    assert.equal(cd.cooldownYears, 2);
    assert.equal(cd.cooldownRemaining, 2);

    // insufficient_pc beats ready
    const noPc = buildPolicyBriefModel(
      { year: 2020, pc: 1, diploCooldownUntil: 2020, policies: { diploStance: 'neutral' } },
      'diploStance',
      'ally_bloc',
    );
    assert.equal(noPc.status, 'insufficient_pc');
    assert.equal(noPc.pcCost, 2);
    assert.equal(noPc.currentPc, 1);

    // ready
    const ready = buildPolicyBriefModel(
      { year: 2020, pc: 5, diploCooldownUntil: 2020, policies: { diploStance: 'neutral' } },
      'diploStance',
      'ally_bloc',
    );
    assert.equal(ready.status, 'ready');
    assert.equal(ready.blockReason, null);
  });

  it('builds tech upgrade brief with hypothetical synergy gains and status checks', () => {
    const base = {
      year: 2030,
      tech: 65,
      treasury: 30,
      policies: { budgetFocus: 'tech_gamble' },
      techLevels: { fusion: 1 },
    };
    const fusion = buildTechBriefModel(base, 'fusion');
    assert.equal(fusion.kind, 'tech');
    assert.equal(fusion.role, 'tech');
    assert.equal(fusion.trackId, 'fusion');
    assert.equal(fusion.quipKey, 'policy.quip.tech_upgrade');
    assert.equal(fusion.level, 1);
    assert.equal(fusion.maxLevel, 5);
    assert.equal(fusion.nextLevel, 2);
    assert.equal(fusion.status, 'ready');
    assert.equal(fusion.reqTech, 58);
    assert.equal(fusion.treasuryCost, 14);
    assert.deepEqual(fusion.passiveDeltas, [
      { key: 'ecology', value: 0.4 },
      { key: 'economy', value: 0.3 },
    ]);
    assert.deepEqual(fusion.gainedSynergies, [{ id: 'infinite_compute_dividend', positive: true }]);
    assert.deepEqual(fusion.lostSynergies, []);

    assert.equal(buildTechBriefModel({ ...base, techLevels: { fusion: 5 } }, 'fusion').status, 'max');
    assert.equal(buildTechBriefModel({ ...base, year: 2020 }, 'fusion').status, 'era_locked');
    assert.equal(buildTechBriefModel({ ...base, tech: 50 }, 'fusion').status, 'tech_low');
    assert.equal(buildTechBriefModel({ ...base, treasury: 5 }, 'fusion').status, 'treasury_low');
  });

  it('builds swiss black-money brief for targeted and lowest-faction spending', () => {
    const st = {
      swissFund: 12,
      factions: { capitalists: 45, workers: 18, hawks: 52 },
    };

    const targeted = buildSwissBriefModel(st, 'hawks');
    assert.equal(targeted.kind, 'swiss');
    assert.equal(targeted.role, 'broker');
    assert.equal(targeted.factionId, 'hawks');
    assert.equal(targeted.quipKey, 'policy.quip.swiss_spend');
    assert.equal(targeted.cost, 8);
    assert.equal(targeted.currentSwiss, 12);
    assert.equal(targeted.status, 'ready');
    assert.deepEqual(targeted.immediateDeltas, []);
    assert.equal(targeted.targetFactionId, 'hawks');
    assert.equal(targeted.factionGain, 14);

    const cabinetSoothe = buildSwissBriefModel(st);
    assert.equal(cabinetSoothe.factionId, null);
    assert.equal(cabinetSoothe.status, 'ready');
    assert.deepEqual(cabinetSoothe.immediateDeltas, [{ key: 'stability', value: 2 }]);
    assert.equal(cabinetSoothe.targetFactionId, 'workers');
    assert.equal(cabinetSoothe.factionGain, 10);

    const broke = buildSwissBriefModel({ ...st, swissFund: 4 });
    assert.equal(broke.status, 'insufficient_swiss');
  });

  it('handles null/empty state safely and contains zero hardcoded Chinese or DOM references', () => {
    const emptyPolicy = buildPolicyBriefModel(null, 'budgetFocus', 'balanced');
    assert.equal(emptyPolicy.status, 'insufficient_pc');
    const emptyTech = buildTechBriefModel(null, 'ai');
    assert.equal(emptyTech.status, 'era_locked');
    const emptySwiss = buildSwissBriefModel(null);
    assert.equal(emptySwiss.status, 'insufficient_swiss');
    assert.equal(emptySwiss.targetFactionId, null);

    const src = fs.readFileSync(path.join(ROOT, 'js/ui/policy_brief.js'), 'utf8');
    assert.equal(/[\u4E00-\u9FFF]/.test(src), false, 'policy_brief.js must not contain hardcoded Chinese');
    assert.equal(/\b(document|window)\b/.test(src), false, 'policy_brief.js must be zero-DOM');
  });
});
