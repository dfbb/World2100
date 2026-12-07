import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  POLICY_SLOTS,
  FACTION_PAIRS,
  FACTIONS_BY_ID,
  REGIME_DEFS,
  SMALL_NATION_POP_THRESHOLD,
} from '../js/data/factions.js';
import { TECH_TRACKS, SINGULARITY_WONDERS, isTechTrackUnlocked, meetsWonderRequirements } from '../js/data/techs.js';
import {
  POLICY_CAUSAL_EFFECTS,
  SYNERGY_RULES,
  WORLD_VAULT_MIN_STREAK,
  TAX_HAVEN_OECD_START_STREAK,
  evaluatePolicySynergies,
  computeAnnualCausalDeltas,
  compileCausalGraph,
  getTechTrackSum,
  getTechCostDiscount,
  getTechUpgradeCost,
} from '../js/data/causal_graph.js';
import { SIM_BALANCE, SIM_POLICIES } from '../js/data/sim_design.js';
import { ENDINGS, BOTTOM_50_POP_ISO3, evaluateEnding, isBottom50Pop } from '../js/data/endings.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const EXPECTED_SYNERGIES = [
  { id: 'world_vault', positive: true },
  { id: 'fiscal_black_hole', positive: false },
  { id: 'silicon_job_steal', positive: false },
  { id: 'green_industrial_export', positive: true },
  { id: 'allied_rd_pact', positive: true },
  { id: 'cooperative_five_year', positive: true },
];

function makeBaseState(overrides = {}) {
  return {
    iso3: 'FRA',
    iso2: 'FR',
    continent: 'europe',
    culture: 'latin-west',
    seaLevelRisk: false,
    initPop: 60_000_000,
    pop: 62_000_000,
    gdp: 3_000_000_000_000,
    le: 80,
    birthRate: 11,
    year: 2050,
    treasury: 40,
    cumulativeDebt: 20,
    pc: 5,
    swissFund: 10,
    economy: 55,
    happiness: 55,
    liberty: 60,
    stability: 60,
    tech: 55,
    military: 50,
    prestige: 55,
    ecology: 55,
    policies: {
      budgetFocus: 'balanced',
      diploStance: 'neutral',
      regimeTrack: 'parliament',
    },
    diploCooldownUntil: 2000,
    regimePainUntil: 2000,
    taxHavenStreak: 0,
    allyBlocYears: 0,
    welfareUbiStreak: 0,
    lastTechUpgradeYear: 2026,
    techTrackSum: 0,
    debtHighStreak: 0,
    techLevels: {
      ai: 0,
      robotics: 0,
      biotech: 0,
      fusion: 0,
      space: 0,
      interstellar: 0,
    },
    ownedCards: [],
    flags: new Set(),
    wonders: new Set(),
    secretLedger: [],
    hasNukes: false,
    singularityTrack: null,
    singularityMult: 1,
    bankruptCount: 0,
    warsFought: 0,
    annexedCount: 0,
    policySwitchCount: 0,
    dead: false,
    deathReason: null,
    ...overrides,
  };
}

describe('factions and policy slots', () => {
  it('enforces exact 3 policy slot costs, cooldowns, pain windows, and removes secretProject', () => {
    assert.equal(SMALL_NATION_POP_THRESHOLD, 15_000_000);

    assert.deepEqual(
      Object.keys(POLICY_SLOTS).sort(),
      ['budgetFocus', 'diploStance', 'regimeTrack'],
    );
    assert.equal(POLICY_SLOTS.secretProject, undefined);

    assert.equal(POLICY_SLOTS.budgetFocus.pcCost, 1);
    assert.equal(POLICY_SLOTS.budgetFocus.cooldownYears, 0);
    assert.deepEqual(
      Object.keys(POLICY_SLOTS.budgetFocus.options).sort(),
      ['balanced', 'industry', 'military', 'tax_haven', 'tech_gamble', 'welfare'],
    );

    assert.equal(POLICY_SLOTS.diploStance.pcCost, 2);
    assert.equal(POLICY_SLOTS.diploStance.cooldownYears, 2);
    assert.deepEqual(
      Object.keys(POLICY_SLOTS.diploStance.options).sort(),
      ['ally_bloc', 'expansion', 'isolation', 'neutral', 'wolf_diplomacy'],
    );

    assert.equal(POLICY_SLOTS.regimeTrack.pcCost, 5);
    assert.equal(POLICY_SLOTS.regimeTrack.smallNationPcDiscount, 1);
    assert.equal(POLICY_SLOTS.regimeTrack.transitionPainYears, 3);
    assert.deepEqual(
      Object.keys(POLICY_SLOTS.regimeTrack.options).sort(),
      ['commune', 'monarchy', 'oligarchy', 'parliament', 'strongman', 'technocracy'],
    );
  });

  it('defines 4 opposing faction pairs and all 6 regimes driven directly from SIM_POLICIES', () => {
    assert.equal(FACTION_PAIRS.length, 4);
    const pairs = FACTION_PAIRS.map((p) => [p.left, p.right]);
    assert.deepEqual(pairs, [
      ['capitalists', 'workers'],
      ['hawks', 'scholars'],
      ['tradition', 'accel'],
      ['nationalists', 'globalists'],
    ]);

    assert.equal(Object.keys(FACTIONS_BY_ID).length, 8);
    for (const [id, def] of Object.entries(FACTIONS_BY_ID)) {
      assert.equal(def.id, id);
      assert.ok(def.metricWeights && typeof def.metricWeights === 'object');
      for (const w of Object.values(def.metricWeights)) {
        assert.ok(Number.isFinite(w));
      }
      assert.equal('secretProject' in (def.policyAffinities || {}), false);
    }

    assert.deepEqual(
      Object.keys(REGIME_DEFS).sort(),
      ['commune', 'monarchy', 'oligarchy', 'parliament', 'strongman', 'technocracy'],
    );
    for (const [id, r] of Object.entries(REGIME_DEFS)) {
      assert.equal(r.treasuryEfficiency, SIM_POLICIES.REGIME_EFFICIENCY[id]);
      assert.equal(r.pcRecovery, SIM_POLICIES.REGIME_PC_RECOVERY[id]);
    }
    assert.equal(REGIME_DEFS.oligarchy.deltas.swissFund, SIM_POLICIES.REGIME_DELTAS.oligarchy.swiss);
    assert.equal(POLICY_CAUSAL_EFFECTS.budgetFocus.military.army, SIM_POLICIES.BUDGET_EFFECTS.military.army);
    assert.equal(POLICY_CAUSAL_EFFECTS.budgetFocus.military.navy, SIM_POLICIES.BUDGET_EFFECTS.military.navy);
    assert.equal(POLICY_CAUSAL_EFFECTS.budgetFocus.military.treasury, SIM_POLICIES.BUDGET_EFFECTS.military.treasury);
    const worldVault = SYNERGY_RULES.find((r) => r.id === 'world_vault');
    assert.deepEqual(worldVault.deltas, { treasury: 3.6, economy: 0.7 });
  });
});

describe('techs and singularity wonders', () => {
  it('defines 6 tech tracks metadata and 3 exclusive singularity slots backed by SIM_BALANCE.singularity', () => {
    assert.deepEqual(
      Object.keys(TECH_TRACKS).sort(),
      ['ai', 'biotech', 'fusion', 'interstellar', 'robotics', 'space'],
    );
    for (const [id, track] of Object.entries(TECH_TRACKS)) {
      assert.equal(track.id, id);
      assert.equal(track.maxLevel, 5);
      if (id === 'interstellar') {
        assert.equal(track.minYear, 2060);
        assert.equal(track.unlockEra, 3);
      } else if (id === 'robotics' || id === 'space') {
        assert.equal(track.minYear, 2034);
        assert.equal(track.unlockEra, 2);
      } else {
        assert.equal(track.minYear, 2026);
        assert.equal(track.unlockEra, 2);
      }
    }

    const SG = SIM_BALANCE.singularity;
    assert.deepEqual(
      Object.keys(SINGULARITY_WONDERS).sort(),
      ['agi_dominance', 'star_ark', 'superhuman_legion'],
    );
    assert.equal(SINGULARITY_WONDERS.agi_dominance.track, 'agi');
    assert.equal(SINGULARITY_WONDERS.agi_dominance.minYear, SG.PLAYER_SINGULARITY_START_YEAR);
    assert.equal(SINGULARITY_WONDERS.agi_dominance.minTech, SG.PLAYER_SINGULARITY_TECH_REQ);
    assert.equal(SINGULARITY_WONDERS.agi_dominance.powerMultiplier, 4);
    assert.deepEqual(SINGULARITY_WONDERS.agi_dominance.bonusRange, [4, 4]);
    assert.equal(SINGULARITY_WONDERS.agi_dominance.appliesToPowerScoreOnly, true);
    assert.equal(SINGULARITY_WONDERS.agi_dominance.affectsGdp, false);
    assert.equal(SINGULARITY_WONDERS.agi_dominance.consumesWonderQuota, false);

    assert.equal(SINGULARITY_WONDERS.superhuman_legion.track, 'superhuman');
    assert.equal(SINGULARITY_WONDERS.superhuman_legion.minYear, SG.PLAYER_SINGULARITY_START_YEAR);
    assert.equal(SINGULARITY_WONDERS.superhuman_legion.minTech, SG.PLAYER_SINGULARITY_TECH_REQ);
    assert.equal(SINGULARITY_WONDERS.superhuman_legion.powerMultiplier, 4);
    assert.deepEqual(SINGULARITY_WONDERS.superhuman_legion.bonusRange, [4, 4]);
    assert.equal(SINGULARITY_WONDERS.superhuman_legion.appliesToPowerScoreOnly, true);
    assert.equal(SINGULARITY_WONDERS.superhuman_legion.affectsGdp, false);
    assert.equal(SINGULARITY_WONDERS.superhuman_legion.consumesWonderQuota, false);

    assert.equal(SINGULARITY_WONDERS.star_ark.track, 'star_ark');
    assert.equal(SINGULARITY_WONDERS.star_ark.isMilestoneSlot, true);
    assert.equal(SINGULARITY_WONDERS.star_ark.globalMaxHolders, 1);
    assert.equal(SINGULARITY_WONDERS.star_ark.affectsGdp, false);

    assert.equal(isTechTrackUnlocked('ai', 2025), false);
    assert.equal(isTechTrackUnlocked('ai', 2026), true);
    assert.equal(isTechTrackUnlocked('robotics', 2033), false);
    assert.equal(isTechTrackUnlocked('robotics', 2034), true);
    assert.equal(isTechTrackUnlocked('space', 2034), true);
    assert.equal(isTechTrackUnlocked('interstellar', 2059), false);
    assert.equal(isTechTrackUnlocked('interstellar', 2060), true);

    assert.equal(
      meetsWonderRequirements('agi_dominance', makeBaseState({ year: 2050, tech: 120, techLevels: { ai: 3, fusion: 2 } })),
      true,
    );
    assert.equal(
      meetsWonderRequirements('agi_dominance', makeBaseState({ year: 2050, tech: 120, techLevels: { ai: 2, fusion: 2 } })),
      false,
    );
  });
});

describe('causal_graph and 6 attenuated sim-v3.9 cross-slot synergies', () => {
  it('never uses eval or new Function, disables passiveDeltasPerLevel yield, and evaluates minimal partial states safely', () => {
    const src = fs.readFileSync(path.join(ROOT_DIR, 'js/data/causal_graph.js'), 'utf8');
    assert.equal(/\beval\s*\(/.test(src), false);
    assert.equal(/\bnew\s+Function\b/.test(src), false);

    const graph = compileCausalGraph();
    const minDeltas = graph.evalStep({});
    assert.ok(minDeltas && typeof minDeltas === 'object');
    for (const val of Object.values(minDeltas)) {
      assert.ok(Number.isFinite(val), `expected finite delta, got ${val}`);
    }
    assert.deepEqual(graph.evalSynergies({}), []);
    assert.deepEqual(graph.evalSynergies({ flags: ['ubi'], techLevels: { robotics: 4 } }), []);

    // TECH_TRACKS.passiveDeltasPerLevel annual yield is strictly disabled (0 double-stack with 112 cards)
    const zeroTech = computeAnnualCausalDeltas(makeBaseState({ techLevels: { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 } }));
    const maxTech = computeAnnualCausalDeltas(makeBaseState({ techLevels: { ai: 5, robotics: 5, biotech: 5, fusion: 5, space: 5, interstellar: 5 } }));
    assert.deepEqual(maxTech, zeroTech);
  });

  it('triggers all 6 attenuated cross-slot synergies and applies TAX_HAVEN_OECD decay from streak 8', () => {
    assert.equal(SYNERGY_RULES.length, 6);
    assert.equal(WORLD_VAULT_MIN_STREAK, 2);
    assert.equal(TAX_HAVEN_OECD_START_STREAK, 8);
    const graph = compileCausalGraph();

    const triggerStates = {
      world_vault: makeBaseState({
        policies: { budgetFocus: 'tax_haven', diploStance: 'neutral', regimeTrack: 'monarchy' },
        taxHavenStreak: 2,
        prestige: 50,
        cumulativeDebt: 20,
        debtHighStreak: 0,
      }),
      fiscal_black_hole: makeBaseState({
        policies: { budgetFocus: 'tax_haven', diploStance: 'neutral', regimeTrack: 'commune' },
      }),
      silicon_job_steal: makeBaseState({
        techLevels: { ai: 1, robotics: 3, biotech: 0, fusion: 0, space: 0, interstellar: 0 },
        flags: new Set(),
      }),
      green_industrial_export: makeBaseState({
        policies: { budgetFocus: 'industry', diploStance: 'neutral', regimeTrack: 'parliament' },
        techLevels: { ai: 0, robotics: 0, biotech: 0, fusion: 1, space: 0, interstellar: 0 },
        ecology: 48,
      }),
      allied_rd_pact: makeBaseState({
        policies: { budgetFocus: 'tech_gamble', diploStance: 'ally_bloc', regimeTrack: 'parliament' },
      }),
      cooperative_five_year: makeBaseState({
        policies: { budgetFocus: 'industry', diploStance: 'neutral', regimeTrack: 'commune' },
        stability: 58,
      }),
    };

    for (const expected of EXPECTED_SYNERGIES) {
      const st = triggerStates[expected.id];
      assert.ok(st, `missing fixture for ${expected.id}`);
      const active = evaluatePolicySynergies(st);
      const hit = active.find((s) => s.id === expected.id);
      assert.ok(hit, `synergy ${expected.id} failed to trigger`);
      assert.equal(hit.positive, expected.positive);
      assert.ok(hit.deltas && Object.keys(hit.deltas).length > 0);
      assert.ok(hit.factionDeltas && Object.keys(hit.factionDeltas).length > 0);
    }

    // world_vault negative guards
    const vaultBase = triggerStates.world_vault;
    assert.equal(graph.evalSynergies({ ...vaultBase, taxHavenStreak: 1 }).some((s) => s.id === 'world_vault'), false);
    assert.equal(graph.evalSynergies({ ...vaultBase, prestige: 34 }).some((s) => s.id === 'world_vault'), false);
    assert.equal(graph.evalSynergies({ ...vaultBase, cumulativeDebt: 60 }).some((s) => s.id === 'world_vault'), false);
    assert.equal(graph.evalSynergies({ ...vaultBase, debtHighStreak: 1 }).some((s) => s.id === 'world_vault'), false);

    // TAX_HAVEN_OECD decay starting at streak 8, mitigated by oecd_shield
    const v8 = evaluatePolicySynergies({ ...vaultBase, taxHavenStreak: 8 }).find((s) => s.id === 'world_vault');
    assert.equal(v8.deltas.treasury, 3.6);
    assert.equal(v8.deltas.prestige, undefined);

    const v14 = evaluatePolicySynergies({ ...vaultBase, taxHavenStreak: 14 }).find((s) => s.id === 'world_vault');
    assert.ok(v14.deltas.treasury < 3.6);
    assert.equal(v14.deltas.prestige, -0.45);

    const vShield = evaluatePolicySynergies(
      { ...vaultBase, taxHavenStreak: 14 },
      { mods: { oecd_shield: 0.5 } },
    ).find((s) => s.id === 'world_vault');
    assert.ok(vShield.deltas.treasury > v14.deltas.treasury);

    // Deprecated compat helpers
    assert.equal(getTechCostDiscount(triggerStates.allied_rd_pact), 0);
    assert.equal(getTechUpgradeCost(triggerStates.allied_rd_pact, 'fusion'), 10);
    assert.equal(getTechTrackSum(triggerStates.silicon_job_steal), 4);
  });

  it('computes accurate signs for metric causal edges in evalStep', () => {
    const graph = compileCausalGraph();
    const lowEcol = graph.evalStep(makeBaseState({ ecology: 15 }));
    const highEcol = graph.evalStep(makeBaseState({ ecology: 85 }));
    assert.ok(highEcol.happiness > lowEcol.happiness);

    const lowLib = graph.evalStep(makeBaseState({ liberty: 10 }));
    const normLib = graph.evalStep(makeBaseState({ liberty: 60 }));
    assert.ok(lowLib.stability < normLib.stability);

    const lowHappy = graph.evalStep(makeBaseState({ happiness: 10 }));
    const normHappy = graph.evalStep(makeBaseState({ happiness: 60 }));
    assert.ok(lowHappy.stability < normHappy.stability);

    const lowMil = graph.evalStep(makeBaseState({ military: 30 }));
    const highMil = graph.evalStep(makeBaseState({ military: 95 }));
    assert.ok(highMil.treasury < lowMil.treasury);

    const tech120 = graph.evalStep(makeBaseState({ tech: 120 }));
    const tech200 = graph.evalStep(makeBaseState({ tech: 200 }));
    assert.equal(tech120.economy, tech200.economy);
  });
});

describe('waterfall endings bridged to evaluateVictory', () => {
  it('preserves all 29 logic-free ending definitions in ascending priority', () => {
    assert.equal(ENDINGS.length, 29);
    for (let i = 0; i < ENDINGS.length; i++) {
      const e = ENDINGS[i];
      assert.equal(e.priority, i + 1);
      assert.equal(e.titleKey, `ending.${e.id}.title`);
      assert.equal(e.summaryKey, `ending.${e.id}.summary`);
      assert.equal(e.keywords.length, 4);
      assert.equal(/[\u4e00-\u9fff]/.test(e.titleKey + e.summaryKey + e.keywords.join(',')), false);
    }
    assert.ok(ENDINGS.some((e) => e.id === 'annexed'));
  });

  it('bridges evaluateEnding to evaluateVictory, attaches victoryReport, and never emits annexed', () => {
    assert.equal(BOTTOM_50_POP_ISO3.size, 50);

    const annexedAttempt = evaluateEnding(makeBaseState({ dead: true, deathReason: 'annexed' }), {});
    assert.equal(annexedAttempt.id, 'dissolved');
    assert.ok(annexedAttempt.victoryReport && typeof annexedAttempt.victoryReport === 'object');
    assert.equal(annexedAttempt.victoryReport.legacyEndingId, 'dissolved');
    assert.equal('shadow' in annexedAttempt.victoryReport.axisScores, false);

    const miniHit = evaluateEnding(
      makeBaseState({ iso3: 'TUV', initPop: 9544, tech: 70 }),
      { prosperityRanks: ['SGP', 'NOR', 'TUV', 'CHE', 'LUX'], powerRanks: ['USA', 'CHN'] },
    );
    assert.equal(miniHit.id, 'mini_juggernaut');
    assert.ok(miniHit.victoryReport.overallScore >= 0 && miniHit.victoryReport.overallScore <= 100);

    assert.equal(isBottom50Pop({ iso3: 'SGP', initPop: 4_027_887 }, {}), false);
    const sgpRich = evaluateEnding(
      makeBaseState({ iso3: 'SGP', initPop: 4_027_887, happiness: 80 }),
      { prosperityRank: 2, powerRank: 35 },
    );
    assert.notEqual(sgpRich.id, 'mini_juggernaut');
    assert.equal(sgpRich.id, 'small_rich_paradise');

    const largeNotMini = evaluateEnding(
      makeBaseState({ iso3: 'FRA', initPop: 60_000_000, happiness: 80 }),
      { prosperityRank: 2, powerRank: 35 },
    );
    assert.notEqual(largeNotMini.id, 'mini_juggernaut');

    const superIsland = evaluateEnding(
      makeBaseState({
        iso3: 'ISL',
        initPop: 281_205,
        singularityTrack: 'superhuman',
        singularityMult: 4,
      }),
      { powerRank: 18, prosperityRank: 12, singularityHolders: { agi: null, superhuman: 'ISL' } },
    );
    assert.equal(superIsland.id, 'superhuman_island');

    const starWin = evaluateEnding(
      makeBaseState({ iso3: 'FRA', wonders: new Set(['star_ark']), tech: 165, stability: 75 }),
      { powerRank: 1, singularityHolders: { agi: null, superhuman: null, starArk: 'FRA' } },
    );
    assert.equal(starWin.id, 'star_pioneer');
    const starRunner = evaluateEnding(
      makeBaseState({ iso3: 'FRA', wonders: new Set(['star_ark']), tech: 165, stability: 75 }),
      { powerRank: 1, singularityHolders: { agi: null, superhuman: null, starArk: 'USA' } },
    );
    assert.notEqual(starRunner.id, 'star_pioneer');
    assert.equal(starRunner.id, 'century_superpower');

    const nullEnding = evaluateEnding(null, null);
    assert.equal(nullEnding.id, 'ordinary_century');
    assert.deepEqual(nullEnding.subBadges, []);
  });

  it('reaches core collapse, singularity, hegemon, satire, and fallback endings cleanly with <= 2 subBadges', () => {
    const scenarios = [
      ['nuked', makeBaseState({ dead: true, deathReason: 'nuked', wonders: new Set(['star_ark']) }), {}],
      ['submerged', makeBaseState({ dead: true, deathReason: 'submerged', iso3: 'TUV', initPop: 9544 }), {}],
      ['dissolved', makeBaseState({ dead: true, deathReason: 'dissolved' }), {}],
      ['star_pioneer', makeBaseState({ iso3: 'FRA', wonders: new Set(['star_ark']), tech: 150 }), { powerRank: 1, singularityHolders: { starArk: 'FRA' } }],
      ['superhuman_island', makeBaseState({ iso3: 'MLT', initPop: 390_000, singularityTrack: 'superhuman', singularityMult: 4 }), { powerRank: 15, singularityHolders: { superhuman: 'MLT' } }],
      ['agi_hegemon', makeBaseState({ iso3: 'USA', initPop: 282_000_000, singularityTrack: 'agi', singularityMult: 4 }), { powerRank: 2, singularityHolders: { agi: 'USA' } }],
      ['cloud_republic', makeBaseState({ iso3: 'TUV', initPop: 9544, seaLevelRisk: true, flags: new Set(['cloud_nation']) }), { prosperityRank: 40, powerRank: 150 }],
      ['century_superpower', makeBaseState({ stability: 70 }), { powerRank: 1, prosperityRank: 15 }],
      ['iou_perpetual', makeBaseState({ bankruptCount: 3, cumulativeDebt: 220 }), { powerRank: 70, prosperityRank: 90 }],
      ['cyber_deity', makeBaseState({ wonders: new Set(['ai_overlord']), happiness: 85, tech: 92, warsFought: 1 }), { powerRank: 12 }],
      ['immortal_aristocracy', makeBaseState({ wonders: new Set(['immortality']), le: 95, happiness: 60, tech: 92, warsFought: 1 }), { powerRank: 14 }],
      ['orbital_ascension', makeBaseState({ wonders: new Set(['space_elevator']), prestige: 80, tech: 92, warsFought: 1 }), { powerRank: 15 }],
      ['fusion_utopia', makeBaseState({ techLevels: { ai: 1, robotics: 1, biotech: 1, fusion: 4, space: 1, interstellar: 0 }, ecology: 75, economy: 75, tech: 98, warsFought: 1 }), { powerRank: 25 }],
      ['commune_dreamer', makeBaseState({ policies: { budgetFocus: 'welfare', diploStance: 'neutral', regimeTrack: 'commune' }, happiness: 68, warsFought: 1, victoryAcc: { years: 100, communeYears: 40 } }), { powerRank: 65, prosperityRank: 55 }],
      ['ordinary_century', makeBaseState({ warsFought: 1, bankruptCount: 0, stability: 55, happiness: 55, policies: { budgetFocus: 'balanced', diploStance: 'ally_bloc', regimeTrack: 'parliament' } }), { powerRank: 60, prosperityRank: 60 }],
    ];

    for (const [expectedId, st, world] of scenarios) {
      const result = evaluateEnding(st, world);
      assert.equal(result.id, expectedId, `scenario for ${expectedId} resolved to ${result.id}`);
      assert.equal(result.titleKey, `ending.${expectedId}.title`);
      assert.equal(result.summaryKey, `ending.${expectedId}.summary`);
      assert.equal(result.keywords.length, 4);
      assert.ok(result.victoryReport && typeof result.victoryReport === 'object');
      assert.ok(Array.isArray(result.subBadges) && result.subBadges.length <= 2);
      for (const badge of result.subBadges) {
        assert.notEqual(badge.id, result.id);
        assert.notEqual(badge.id, 'annexed');
        assert.notEqual(badge.id, 'ordinary_century');
        assert.notEqual(badge.tier, 'collapse');
        assert.equal(badge.titleKey, `ending.${badge.id}.title`);
      }
    }
  });
});
