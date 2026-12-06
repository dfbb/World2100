import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { POLICY_SLOTS, REGIME_DEFS } from '../js/data/factions.js';
import { POLICY_CAUSAL_EFFECTS, SYNERGY_RULES } from '../js/data/causal_graph.js';
import { TECH_TRACKS } from '../js/data/techs.js';
import { ANNUAL_REVENUE_BASE, createCountryState, switchPolicy } from '../js/engine/sim.js';
import {
  resolvePolicyOfficialRole,
  computePolicyPcCost,
  formatSignedNumber,
  buildWorldVaultRampHint,
  diffSynergies,
  buildSynergyBadge,
  collectFactionAffinities,
  buildPolicyBriefModel,
  buildTechBriefModel,
  buildTechBriefBadge,
  buildSwissBriefModel,
} from '../js/ui/policy_brief.js';

const SYNERGY_BY_ID = Object.fromEntries(SYNERGY_RULES.map((r) => [r.id, r]));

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
    const techEffDelta = Math.round(ANNUAL_REVENUE_BASE * (REGIME_DEFS.technocracy.treasuryEfficiency - 1));
    assert.deepEqual(
      technocracy.taxEfficiency,
      techEffDelta === 0
        ? null
        : { pct: Math.round(REGIME_DEFS.technocracy.treasuryEfficiency * 100), annualDelta: techEffDelta },
    );
    assert.equal(technocracy.pcRecovery, REGIME_DEFS.technocracy.pcRecovery);

    const commune = buildPolicyBriefModel(st, 'regimeTrack', 'commune');
    const communeEffDelta = Math.round(ANNUAL_REVENUE_BASE * (REGIME_DEFS.commune.treasuryEfficiency - 1));
    assert.deepEqual(
      commune.taxEfficiency,
      communeEffDelta === 0
        ? null
        : { pct: Math.round(REGIME_DEFS.commune.treasuryEfficiency * 100), annualDelta: communeEffDelta },
    );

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
      taxHavenStreak: 2,
      prestige: 55,
      cumulativeDebt: 0,
      debtHighStreak: 0,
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
    assert.deepEqual(vaultBrief.gainedSynergies, [{
      id: 'world_vault',
      labelKey: 'synergy.world_vault',
      positive: true,
      deltas: { ...SYNERGY_BY_ID.world_vault.deltas },
    }]);
    assert.deepEqual(vaultBrief.lostSynergies, []);

    const communeState = {
      ...neutralState,
      policies: { ...neutralState.policies, regimeTrack: 'commune' },
    };
    const blackHoleBrief = buildPolicyBriefModel(communeState, 'budgetFocus', 'tax_haven');
    assert.ok(
      blackHoleBrief.gainedSynergies.some(
        (s) => s.id === 'fiscal_black_hole'
          && s.positive === false
          && s.labelKey === 'synergy.fiscal_black_hole'
          && s.deltas.treasury === SYNERGY_BY_ID.fiscal_black_hole.deltas.treasury,
      ),
    );

    const activeVaultState = {
      ...neutralState,
      policies: { ...neutralState.policies, budgetFocus: 'tax_haven' },
    };
    const leaveVaultBrief = buildPolicyBriefModel(activeVaultState, 'budgetFocus', 'balanced');
    assert.deepEqual(leaveVaultBrief.gainedSynergies, []);
    assert.deepEqual(leaveVaultBrief.lostSynergies, [{
      id: 'world_vault',
      labelKey: 'synergy.world_vault',
      positive: true,
      deltas: { ...SYNERGY_BY_ID.world_vault.deltas },
    }]);

    // Mutating returned deltas must never mutate SYNERGY_RULES
    const direct = diffSynergies(neutralState, activeVaultState);
    const origTreasury = SYNERGY_BY_ID.world_vault.deltas.treasury;
    direct.gainedSynergies[0].deltas.treasury = 999;
    assert.equal(SYNERGY_BY_ID.world_vault.deltas.treasury, origTreasury);
    assert.ok(Array.isArray(collectFactionAffinities('budgetFocus', 'welfare')));
  });

  it('builds synergyBadge across gain_pos, gain_neg, clear_neg, lose_pos, mixed, active, and no-diff cases', () => {
    const base = {
      year: 2030,
      pc: 10,
      ecology: 60,
      economy: 60,
      liberty: 55,
      prestige: 55,
      taxHavenStreak: 2,
      cumulativeDebt: 0,
      debtHighStreak: 0,
      policies: {
        budgetFocus: 'balanced',
        diploStance: 'neutral',
        regimeTrack: 'parliament',
        secretProject: 'none',
      },
      techLevels: {},
    };

    // Active option -> null (no spurious preview)
    assert.equal(buildPolicyBriefModel(base, 'budgetFocus', 'balanced').synergyBadge, null);
    // No synergy diff -> null
    assert.equal(buildPolicyBriefModel(base, 'budgetFocus', 'industry').synergyBadge, null);

    // gain_pos: world_vault
    const gainPos = buildPolicyBriefModel(base, 'budgetFocus', 'tax_haven').synergyBadge;
    assert.equal(gainPos.kind, 'gain_pos');
    assert.equal(gainPos.tone, 'pos');
    assert.equal(gainPos.labelKey, 'policy.synergy_badge.gain_pos');
    assert.equal(gainPos.gainedPosCount, 1);
    assert.equal(gainPos.gainedNegCount, 0);
    assert.equal(gainPos.lostPosCount, 0);
    assert.equal(gainPos.lostNegCount, 0);
    assert.equal(gainPos.primaryId, 'world_vault');
    assert.ok(gainPos.netDeltas.length >= 1 && gainPos.netDeltas.length <= 2);
    const expectedVaultTop = Object.entries(SYNERGY_BY_ID.world_vault.deltas)
      .filter(([, v]) => v !== 0)
      .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]) || b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 2)
      .map(([metric, value]) => ({ metric, value }));
    assert.deepEqual(gainPos.netDeltas, expectedVaultTop);

    // gain_neg: ally_bloc while secretProject is nuke -> nuke_ledger_leak_sanctions
    const nukeSt = { ...base, policies: { ...base.policies, secretProject: 'nuke' } };
    const gainNeg = buildPolicyBriefModel(nukeSt, 'diploStance', 'ally_bloc').synergyBadge;
    assert.equal(gainNeg.kind, 'gain_neg');
    assert.equal(gainNeg.tone, 'neg');
    assert.equal(gainNeg.labelKey, 'policy.synergy_badge.gain_neg');
    assert.equal(gainNeg.gainedNegCount, 1);
    assert.equal(gainNeg.primaryId, 'nuke_ledger_leak_sanctions');
    assert.ok(gainNeg.netDeltas.every((d) => d.value < 0));
    assert.equal(gainNeg.netDeltas.length, 2);

    // clear_neg: offshore_empty_city cleared by switching isolation -> ally_bloc (no positive gained)
    const offshoreSt = {
      ...base,
      policies: { ...base.policies, budgetFocus: 'tax_haven', diploStance: 'isolation' },
    };
    const clearNeg = buildPolicyBriefModel(offshoreSt, 'diploStance', 'ally_bloc').synergyBadge;
    assert.equal(clearNeg.kind, 'clear_neg');
    assert.equal(clearNeg.tone, 'pos');
    assert.equal(clearNeg.labelKey, 'policy.synergy_badge.clear_neg');
    assert.equal(clearNeg.lostNegCount, 1);
    assert.equal(clearNeg.primaryId, 'offshore_empty_city');
    // Clearing a negative synergy yields positive netDeltas
    assert.ok(clearNeg.netDeltas.length === 2 && clearNeg.netDeltas.every((d) => d.value > 0));
    assert.equal(clearNeg.netDeltas[0].metric, 'treasury');
    assert.equal(clearNeg.netDeltas[0].value, -SYNERGY_BY_ID.offshore_empty_city.deltas.treasury);

    // lose_pos: leave world_vault via balanced
    const vaultSt = { ...base, policies: { ...base.policies, budgetFocus: 'tax_haven' } };
    const losePos = buildPolicyBriefModel(vaultSt, 'budgetFocus', 'balanced').synergyBadge;
    assert.equal(losePos.kind, 'lose_pos');
    assert.equal(losePos.tone, 'neg');
    assert.equal(losePos.labelKey, 'policy.synergy_badge.lose_pos');
    assert.equal(losePos.lostPosCount, 1);
    assert.equal(losePos.primaryId, 'world_vault');
    assert.ok(losePos.netDeltas.every((d) => d.value < 0));

    // mixed: commune + neutral switching to tax_haven gains world_vault (+) AND fiscal_black_hole (-)
    const communeSt = { ...base, policies: { ...base.policies, regimeTrack: 'commune' } };
    const mixed = buildPolicyBriefModel(communeSt, 'budgetFocus', 'tax_haven').synergyBadge;
    assert.equal(mixed.kind, 'mixed');
    assert.equal(mixed.tone, 'mixed');
    assert.equal(mixed.labelKey, 'policy.synergy_badge.mixed');
    assert.equal(mixed.gainedPosCount, 1);
    assert.equal(mixed.gainedNegCount, 1);
    assert.equal(mixed.primaryId, 'fiscal_black_hole');
    const netTreasury = SYNERGY_BY_ID.world_vault.deltas.treasury + SYNERGY_BY_ID.fiscal_black_hole.deltas.treasury;
    const netTreasuryEntry = mixed.netDeltas.find((d) => d.metric === 'treasury');
    if (netTreasury !== 0) {
      assert.equal(netTreasuryEntry?.value, Number(netTreasury.toFixed(4)));
    }

    // Active completed wonder -> null synergyBadge
    const doneSt = { ...base, wonders: new Set(['space_elevator']), policies: { ...base.policies, regimeTrack: 'technocracy' } };
    assert.equal(buildPolicyBriefModel(doneSt, 'secretProject', 'space_elevator').synergyBadge, null);

    // Direct buildSynergyBadge edge checks
    assert.equal(buildSynergyBadge([], []), null);
    const doubleGood = buildSynergyBadge(
      [{ id: 'world_vault', positive: true, deltas: { treasury: 4 } }],
      [{ id: 'offshore_empty_city', positive: false, deltas: { treasury: -5 } }],
    );
    assert.equal(doubleGood.kind, 'gain_pos');
    assert.equal(doubleGood.tone, 'pos');
    assert.deepEqual(doubleGood.netDeltas, [{ metric: 'treasury', value: 9 }]);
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
    assert.equal(era.minYear, POLICY_SLOTS.secretProject.options.space_elevator.minYear);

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
      { key: 'treasury', value: 0.35 },
    ]);
    assert.deepEqual(fusion.gainedSynergies, [{
      id: 'infinite_compute_dividend',
      labelKey: 'synergy.infinite_compute_dividend',
      positive: true,
      deltas: { ...SYNERGY_BY_ID.infinite_compute_dividend.deltas },
    }]);
    assert.deepEqual(fusion.lostSynergies, []);
    assert.equal(fusion.synergyBadge?.kind, 'gain_pos');
    assert.equal(fusion.synergyBadge?.primaryId, 'infinite_compute_dividend');

    assert.equal(buildTechBriefModel({ ...base, techLevels: { fusion: 5 } }, 'fusion').status, 'max');
    assert.equal(buildTechBriefModel({ ...base, techLevels: { fusion: 5 } }, 'fusion').synergyBadge, null);
    assert.equal(buildTechBriefModel({ ...base, year: 2020 }, 'fusion').status, 'era_locked');
    assert.equal(buildTechBriefModel({ ...base, tech: 50 }, 'fusion').status, 'tech_low');
    assert.equal(buildTechBriefModel({ ...base, treasury: 5 }, 'fusion').status, 'treasury_low');
  });

  it('builds compact inline buildTechBriefBadge for era wave locks, synergy previews, active synergies, and project unlocks', () => {
    assert.equal(buildTechBriefBadge({}, 'nonexistent_track'), null);

    // Era-locked check reads dynamic minYear (supports both 2026 and 2034 Era 2 waves)
    const spaceMin = TECH_TRACKS.space.minYear;
    const lockedSpace = buildTechBriefBadge({ year: spaceMin - 4, tech: 80, treasury: 50 }, 'space');
    assert.equal(lockedSpace.status, 'era_locked');
    assert.equal(lockedSpace.kind, 'era_locked');
    assert.equal(lockedSpace.labelKey, 'tech.badge.locked_year');
    assert.deepEqual(lockedSpace.labelParams, { year: spaceMin });
    assert.equal(lockedSpace.lockedUntilYear, spaceMin);
    assert.equal(lockedSpace.yearsUntilUnlock, 4);
    assert.equal(lockedSpace.eraWave, spaceMin > 2026 ? 2 : 1);

    // Positive synergy preview: fusion Lv.1 -> Lv.2 with tech_gamble
    const fusionPreview = buildTechBriefBadge({
      year: Math.max(2035, TECH_TRACKS.fusion.minYear),
      tech: 65,
      treasury: 30,
      policies: { budgetFocus: 'tech_gamble' },
      techLevels: { fusion: 1 },
    }, 'fusion');
    assert.equal(fusionPreview.lockedUntilYear, null);
    assert.equal(fusionPreview.kind, 'gain_pos');
    assert.equal(fusionPreview.labelKey, 'policy.synergy_badge.gain_pos');
    assert.equal(fusionPreview.synergyBadge?.primaryId, 'infinite_compute_dividend');
    assert.deepEqual(fusionPreview.activeSynergies, []);

    // Already active synergy enabled by fusion Lv.2
    const fusionActive = buildTechBriefBadge({
      year: Math.max(2035, TECH_TRACKS.fusion.minYear),
      tech: 80,
      treasury: 30,
      policies: { budgetFocus: 'tech_gamble' },
      techLevels: { fusion: 2 },
    }, 'fusion');
    assert.equal(fusionActive.synergyBadge, null);
    assert.equal(fusionActive.kind, 'ready');
    assert.equal(fusionActive.labelKey, 'tech.badge.ready');
    assert.ok(fusionActive.activeSynergies.some((s) => s.id === 'infinite_compute_dividend' && s.positive === true));

    // Anti-synergy preview: robotics Lv.2 -> Lv.3 without ubi
    const roboYear = Math.max(2035, TECH_TRACKS.robotics.minYear);
    const roboWarn = buildTechBriefBadge({
      year: roboYear,
      tech: 80,
      treasury: 40,
      techLevels: { robotics: 2 },
    }, 'robotics');
    assert.equal(roboWarn.kind, 'gain_neg');
    assert.equal(roboWarn.synergyBadge?.primaryId, 'silicon_job_steal');

    const roboSafe = buildTechBriefBadge({
      year: roboYear,
      tech: 80,
      treasury: 40,
      flags: new Set(['ubi']),
      techLevels: { robotics: 2 },
    }, 'robotics');
    assert.equal(roboSafe.synergyBadge, null);
    assert.equal(roboSafe.kind, 'ready');

    // Secret project unlock detection (space Lv.1 -> 2 unlocks space_elevator unless already built)
    const spaceUnlock = buildTechBriefBadge({
      year: Math.max(2035, TECH_TRACKS.space.minYear),
      tech: 45,
      treasury: 5,
      techLevels: { space: 1 },
    }, 'space');
    assert.equal(spaceUnlock.kind, null); // tech_low / treasury_low with no synergy change
    assert.deepEqual(spaceUnlock.unlocksProjects, ['space_elevator']);

    const spaceDone = buildTechBriefBadge({
      year: Math.max(2035, TECH_TRACKS.space.minYear),
      tech: 70,
      treasury: 30,
      wonders: new Set(['space_elevator']),
      techLevels: { space: 1 },
    }, 'space');
    assert.deepEqual(spaceDone.unlocksProjects, []);

    // Maxed track
    const maxed = buildTechBriefBadge({ year: 2040, techLevels: { ai: 5 } }, 'ai');
    assert.equal(maxed.status, 'max');
    assert.equal(maxed.kind, 'max');
    assert.equal(maxed.synergyBadge, null);
    assert.deepEqual(maxed.unlocksProjects, []);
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
    assert.equal(broke.cooldownRemaining, 0);

    // Defensive 2-year black-money cooldown gating (cooldown beats insufficient_swiss)
    const cooling = buildSwissBriefModel({ ...st, year: 2025, swissCooldownUntil: 2027 }, 'hawks');
    assert.equal(cooling.status, 'cooldown');
    assert.equal(cooling.cooldownRemaining, 2);

    const coolingBroke = buildSwissBriefModel({ ...st, swissFund: 0, year: 2026, swissCooldownUntil: 2027 });
    assert.equal(coolingBroke.status, 'cooldown');
    assert.equal(coolingBroke.cooldownRemaining, 1);

    const expired = buildSwissBriefModel({ ...st, year: 2027, swissCooldownUntil: 2027 }, 'hawks');
    assert.equal(expired.status, 'ready');
    assert.equal(expired.cooldownRemaining, 0);
  });

  it('surfaces world_vault trust ramp hint, allied_rd_pact -20% tech discount, and the 4 new synergies', () => {
    // 1) world_vault 2-year trust ramp hint when previewing or holding tax_haven + neutral with streak < 2
    const rampPreview = buildPolicyBriefModel({
      year: 2025,
      pc: 10,
      prestige: 50,
      cumulativeDebt: 20,
      debtHighStreak: 0,
      taxHavenStreak: 0,
      policies: { budgetFocus: 'balanced', diploStance: 'neutral' },
    }, 'budgetFocus', 'tax_haven');
    assert.deepEqual(rampPreview.gainedSynergies, []);
    assert.deepEqual(rampPreview.worldVaultRamp, {
      id: 'world_vault',
      labelKey: 'policy.world_vault_ramp',
      labelParams: { cur: 0, need: 2 },
      cur: 0,
      need: 2,
    });

    const rampActive = buildPolicyBriefModel({
      year: 2026,
      pc: 10,
      prestige: 35,
      cumulativeDebt: 59,
      debtHighStreak: 0,
      taxHavenStreak: 1,
      policies: { budgetFocus: 'tax_haven', diploStance: 'neutral' },
    }, 'budgetFocus', 'tax_haven');
    assert.equal(rampActive.status, 'current');
    assert.equal(rampActive.worldVaultRamp?.cur, 1);
    assert.equal(rampActive.worldVaultRamp?.need, 2);

    // Cleared once streak reaches 2, or if prestige < 35, debt >= 60, or debtHighStreak > 0
    assert.equal(buildWorldVaultRampHint({
      prestige: 60, cumulativeDebt: 0, taxHavenStreak: 2,
      policies: { budgetFocus: 'tax_haven', diploStance: 'neutral' },
    }), null);
    assert.equal(buildWorldVaultRampHint({
      prestige: 34, cumulativeDebt: 0, taxHavenStreak: 1,
      policies: { budgetFocus: 'tax_haven', diploStance: 'neutral' },
    }), null);
    assert.equal(buildWorldVaultRampHint({
      prestige: 60, cumulativeDebt: 60, taxHavenStreak: 1,
      policies: { budgetFocus: 'tax_haven', diploStance: 'neutral' },
    }), null);
    assert.equal(buildWorldVaultRampHint({
      prestige: 60, cumulativeDebt: 10, debtHighStreak: 1, taxHavenStreak: 1,
      policies: { budgetFocus: 'tax_haven', diploStance: 'neutral' },
    }), null);

    // 2) allied_rd_pact -20% tech cost discount reflected in buildTechBriefModel & buildTechBriefBadge
    const baseCost = TECH_TRACKS.fusion.treasuryCostByLevel[1];
    const discountedCost = Math.max(1, Math.round(baseCost * 0.8));
    const alliedSt = {
      year: 2035,
      tech: 90,
      treasury: discountedCost,
      policies: { budgetFocus: 'tech_gamble', diploStance: 'ally_bloc' },
      techLevels: { fusion: 1 },
    };
    const techBrief = buildTechBriefModel(alliedSt, 'fusion');
    assert.equal(techBrief.baseTreasuryCost, baseCost);
    assert.equal(techBrief.discount, 0.2);
    assert.equal(techBrief.discountPct, 20);
    assert.equal(techBrief.treasuryCost, discountedCost);
    assert.equal(techBrief.status, 'ready');
    const techBadge = buildTechBriefBadge(alliedSt, 'fusion');
    assert.equal(techBadge.discountPct, 20);
    assert.deepEqual(techBadge.discountBadge, {
      labelKey: 'policy.tech_discount_badge',
      labelParams: { pct: 20 },
      pct: 20,
    });
    const maxedBadge = buildTechBriefBadge({ ...alliedSt, techLevels: { fusion: 5 } }, 'fusion');
    assert.equal(maxedBadge.discountBadge, null);

    // 3) New positive & negative synergy previews via buildPolicyBriefModel
    const greenPreview = buildPolicyBriefModel({
      year: 2035,
      pc: 10,
      ecology: 55,
      techLevels: { fusion: 1 },
      policies: { budgetFocus: 'balanced', diploStance: 'neutral', regimeTrack: 'parliament' },
    }, 'budgetFocus', 'industry');
    assert.ok(greenPreview.gainedSynergies.some((s) => s.id === 'green_industrial_export' && s.positive));

    const alliedPreview = buildPolicyBriefModel({
      year: 2030,
      pc: 10,
      policies: { budgetFocus: 'tech_gamble', diploStance: 'neutral', regimeTrack: 'parliament' },
    }, 'diploStance', 'ally_bloc');
    assert.ok(alliedPreview.gainedSynergies.some((s) => s.id === 'allied_rd_pact' && s.positive));

    const coopPreview = buildPolicyBriefModel({
      year: 2030,
      pc: 10,
      stability: 60,
      ecology: 55,
      policies: { budgetFocus: 'balanced', diploStance: 'neutral', regimeTrack: 'commune' },
    }, 'budgetFocus', 'industry');
    assert.ok(coopPreview.gainedSynergies.some((s) => s.id === 'cooperative_five_year' && s.positive));

    const bubblePreview = buildPolicyBriefModel({
      year: 2036,
      pc: 10,
      tech: 85,
      techLevels: { ai: 1 },
      policies: { budgetFocus: 'balanced', diploStance: 'neutral', regimeTrack: 'parliament' },
    }, 'budgetFocus', 'tech_gamble');
    assert.ok(bubblePreview.gainedSynergies.some((s) => s.id === 'research_bubble' && !s.positive));
    assert.equal(bubblePreview.synergyBadge?.kind, 'gain_neg');
    assert.equal(bubblePreview.synergyBadge?.primaryId, 'research_bubble');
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
