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
import { SYNERGY_RULES, compileCausalGraph } from '../js/data/causal_graph.js';
import { ENDINGS, BOTTOM_50_POP_ISO3, evaluateEnding, isBottom50Pop } from '../js/data/endings.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const EXPECTED_SYNERGIES = [
  { id: 'fiscal_black_hole', positive: false },
  { id: 'silicon_job_steal', positive: false },
  { id: 'offshore_empty_city', positive: false },
  { id: 'regime_schizophrenia', positive: false },
  { id: 'infinite_compute_dividend', positive: true },
  { id: 'world_vault', positive: true },
  { id: 'guns_over_butter_crash', positive: false },
  { id: 'cyber_need_distribution', positive: true },
  { id: 'immortal_class_riot', positive: false },
  { id: 'cyber_smog_bill', positive: false },
  { id: 'orbital_infra_boom', positive: true },
  { id: 'nuke_ledger_leak_sanctions', positive: false },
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
      secretProject: 'none',
    },
    techLevels: {
      ai: 0,
      robotics: 0,
      biotech: 0,
      fusion: 0,
      space: 0,
      interstellar: 0,
    },
    factions: {
      capitalists: 50,
      workers: 50,
      hawks: 50,
      scholars: 50,
      tradition: 50,
      accel: 50,
      nationalists: 50,
      globalists: 50,
    },
    factionLowYears: {},
    flags: new Set(),
    secretLedger: [],
    inertiaQueue: [],
    hasNukes: false,
    nukeStatus: 'none',
    wonders: new Set(),
    singularityTrack: null,
    singularityMult: 1,
    bankruptCount: 0,
    debtHighStreak: 0,
    dead: false,
    deathReason: null,
    warsFought: 0,
    annexedCount: 0,
    ...overrides,
  };
}

describe('factions and policy slots', () => {
  it('enforces exact policy slot costs, cooldowns, pain windows, and unlock years', () => {
    assert.equal(SMALL_NATION_POP_THRESHOLD, 15_000_000);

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

    assert.equal(POLICY_SLOTS.secretProject.resetOnSwitch, true);
    assert.ok(POLICY_SLOTS.secretProject.pcCost >= 1);
    assert.deepEqual(
      Object.keys(POLICY_SLOTS.secretProject.options).sort(),
      ['ai_overlord', 'immortality', 'none', 'nuke', 'space_elevator', 'star_ark'],
    );
    assert.equal(POLICY_SLOTS.secretProject.options.nuke.minYear, 2020);
    assert.equal(POLICY_SLOTS.secretProject.options.space_elevator.minYear, 2026);
    assert.equal(POLICY_SLOTS.secretProject.options.immortality.minYear, 2026);
    assert.equal(POLICY_SLOTS.secretProject.options.ai_overlord.minYear, 2026);
    assert.equal(POLICY_SLOTS.secretProject.options.star_ark.minYear, 2060);
    assert.equal(POLICY_SLOTS.secretProject.options.star_ark.unlockEra, 3);
  });

  it('defines 4 opposing faction pairs and all 6 regimes with finite weights', () => {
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
    }

    assert.deepEqual(
      Object.keys(REGIME_DEFS).sort(),
      ['commune', 'monarchy', 'oligarchy', 'parliament', 'strongman', 'technocracy'],
    );
    for (const r of Object.values(REGIME_DEFS)) {
      assert.ok(Number.isFinite(r.pcRecovery) && r.pcRecovery >= 1);
      assert.ok(Number.isFinite(r.treasuryEfficiency) && r.treasuryEfficiency > 0);
    }
  });
});

describe('techs and singularity wonders', () => {
  it('defines 6 tech tracks with era gates and 2 exclusive singularity wonders', () => {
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
      } else {
        assert.equal(track.minYear, 2026);
        assert.equal(track.unlockEra, 2);
      }
    }

    assert.deepEqual(
      Object.keys(SINGULARITY_WONDERS).sort(),
      ['agi_dominance', 'superhuman_legion'],
    );
    assert.equal(SINGULARITY_WONDERS.agi_dominance.track, 'agi');
    assert.deepEqual(SINGULARITY_WONDERS.agi_dominance.bonusRange, [3, 5]);
    assert.equal(SINGULARITY_WONDERS.agi_dominance.appliesToPowerScoreOnly, true);
    assert.equal(SINGULARITY_WONDERS.agi_dominance.affectsGdp, false);

    assert.equal(SINGULARITY_WONDERS.superhuman_legion.track, 'superhuman');
    assert.deepEqual(SINGULARITY_WONDERS.superhuman_legion.bonusRange, [3, 5]);
    assert.equal(SINGULARITY_WONDERS.superhuman_legion.appliesToPowerScoreOnly, true);
    assert.equal(SINGULARITY_WONDERS.superhuman_legion.affectsGdp, false);

    assert.equal(isTechTrackUnlocked('ai', 2025), false);
    assert.equal(isTechTrackUnlocked('ai', 2026), true);
    assert.equal(isTechTrackUnlocked('interstellar', 2059), false);
    assert.equal(isTechTrackUnlocked('interstellar', 2060), true);
    assert.equal(
      meetsWonderRequirements('agi_dominance', makeBaseState({ year: 2050, tech: 120, techLevels: { ai: 5, fusion: 3 } })),
      true,
    );
    assert.equal(
      meetsWonderRequirements('agi_dominance', makeBaseState({ year: 2050, tech: 120, techLevels: { ai: 4, fusion: 3 } })),
      false,
    );
  });
});

describe('causal_graph and 12 cross-slot synergies', () => {
  it('never uses eval or new Function and evaluates minimal partial states safely', () => {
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
  });

  it('triggers every one of the 12 cross-slot synergies with valid non-exclusive states', () => {
    assert.equal(SYNERGY_RULES.length, 12);
    const graph = compileCausalGraph();

    const triggerStates = {
      fiscal_black_hole: makeBaseState({
        policies: { budgetFocus: 'tax_haven', diploStance: 'neutral', regimeTrack: 'commune', secretProject: 'none' },
      }),
      silicon_job_steal: makeBaseState({
        techLevels: { ai: 1, robotics: 3, biotech: 0, fusion: 0, space: 0, interstellar: 0 },
        flags: new Set(),
      }),
      offshore_empty_city: makeBaseState({
        policies: { budgetFocus: 'tax_haven', diploStance: 'isolation', regimeTrack: 'parliament', secretProject: 'none' },
      }),
      regime_schizophrenia: makeBaseState({
        policies: { budgetFocus: 'balanced', diploStance: 'neutral', regimeTrack: 'strongman', secretProject: 'none' },
        liberty: 82,
      }),
      infinite_compute_dividend: makeBaseState({
        policies: { budgetFocus: 'tech_gamble', diploStance: 'neutral', regimeTrack: 'technocracy', secretProject: 'none' },
        techLevels: { ai: 1, robotics: 0, biotech: 0, fusion: 2, space: 0, interstellar: 0 },
      }),
      world_vault: makeBaseState({
        policies: { budgetFocus: 'tax_haven', diploStance: 'neutral', regimeTrack: 'monarchy', secretProject: 'none' },
      }),
      guns_over_butter_crash: makeBaseState({
        policies: { budgetFocus: 'military', diploStance: 'wolf_diplomacy', regimeTrack: 'strongman', secretProject: 'none' },
        economy: 28,
      }),
      cyber_need_distribution: makeBaseState({
        policies: { budgetFocus: 'welfare', diploStance: 'neutral', regimeTrack: 'commune', secretProject: 'ai_overlord' },
      }),
      immortal_class_riot: makeBaseState({
        policies: { budgetFocus: 'balanced', diploStance: 'neutral', regimeTrack: 'oligarchy', secretProject: 'immortality' },
      }),
      cyber_smog_bill: makeBaseState({
        policies: { budgetFocus: 'industry', diploStance: 'neutral', regimeTrack: 'parliament', secretProject: 'none' },
        ecology: 22,
      }),
      orbital_infra_boom: makeBaseState({
        policies: { budgetFocus: 'tech_gamble', diploStance: 'neutral', regimeTrack: 'technocracy', secretProject: 'space_elevator' },
      }),
      nuke_ledger_leak_sanctions: makeBaseState({
        policies: { budgetFocus: 'balanced', diploStance: 'ally_bloc', regimeTrack: 'parliament', secretProject: 'none' },
        secretLedger: [{ year: 2024, type: 'nuke', amount: 25, reasonKey: 'secret.nuke_test' }],
      }),
    };

    for (const expected of EXPECTED_SYNERGIES) {
      const st = triggerStates[expected.id];
      assert.ok(st, `missing fixture for ${expected.id}`);
      const active = graph.evalSynergies(st);
      const hit = active.find((s) => s.id === expected.id);
      assert.ok(hit, `synergy ${expected.id} failed to trigger`);
      assert.equal(hit.positive, expected.positive);
      assert.ok(hit.deltas && Object.keys(hit.deltas).length > 0);
      assert.ok(hit.factionDeltas && Object.keys(hit.factionDeltas).length > 0);
    }

    // Also verify alternate conditions: universal_welfare flag + tax_haven, and secretProject:'nuke' + ally_bloc, and array flags
    const altBlackHole = graph.evalSynergies(makeBaseState({
      policies: { budgetFocus: 'tax_haven', diploStance: 'neutral', regimeTrack: 'parliament', secretProject: 'none' },
      flags: ['universal_welfare'],
    }));
    assert.ok(altBlackHole.some((s) => s.id === 'fiscal_black_hole'));

    const altNuke = graph.evalSynergies(makeBaseState({
      policies: { budgetFocus: 'balanced', diploStance: 'ally_bloc', regimeTrack: 'parliament', secretProject: 'nuke' },
    }));
    assert.ok(altNuke.some((s) => s.id === 'nuke_ledger_leak_sanctions'));
  });

  it('computes accurate signs for metric causal edges in evalStep', () => {
    const graph = compileCausalGraph();
    const stressed = graph.evalStep({
      economy: 50,
      happiness: 20,
      liberty: 10,
      stability: 50,
      tech: 40,
      military: 80,
      prestige: 50,
      ecology: 15,
      policies: {},
      techLevels: {},
    });
    assert.ok(stressed.stability < 0, `low liberty/happiness should drag stability negative, got ${stressed.stability}`);
    assert.ok(stressed.happiness < 0, `low ecology should drag happiness negative, got ${stressed.happiness}`);
    assert.ok(stressed.treasury < 0, `high military should cost treasury, got ${stressed.treasury}`);

    const thriving = graph.evalStep({
      economy: 85,
      happiness: 70,
      liberty: 70,
      stability: 80,
      tech: 90,
      military: 30,
      prestige: 80,
      ecology: 80,
      policies: { budgetFocus: 'balanced', diploStance: 'neutral' },
      techLevels: { fusion: 2 },
    });
    assert.ok(thriving.treasury > 0);
    assert.ok(thriving.happiness > 0);
    assert.ok(thriving.economy > 0);
  });
});

describe('waterfall endings', () => {
  it('defines >= 26 logic-free endings in ascending waterfall priority', () => {
    assert.ok(ENDINGS.length >= 26, `expected >= 26 endings, got ${ENDINGS.length}`);
    const ids = new Set();
    let prevPriority = 0;
    for (const e of ENDINGS) {
      assert.equal(ids.has(e.id), false, `duplicate ending id: ${e.id}`);
      ids.add(e.id);
      assert.ok(e.priority > prevPriority, `priority not strictly ascending at ${e.id}`);
      prevPriority = e.priority;
      assert.match(e.titleKey, /^ending\.[a-z0-9_]+\.title$/);
      assert.match(e.summaryKey, /^ending\.[a-z0-9_]+\.summary$/);
      assert.equal(Array.isArray(e.keywords) && e.keywords.length, 4, `${e.id} must have 4 keywords`);
      assert.equal(/[\u4e00-\u9fff]/.test(e.titleKey + e.summaryKey + e.keywords.join(',')), false);
    }
  });

  it('enforces mini_juggernaut and superhuman_island comeback rules and boundary negatives', () => {
    assert.equal(BOTTOM_50_POP_ISO3.size, 50);

    const miniHit = evaluateEnding(
      makeBaseState({ iso3: 'TUV', initPop: 9544, tech: 70 }),
      { prosperityRanks: ['SGP', 'NOR', 'TUV', 'CHE', 'LUX'], powerRanks: ['USA', 'CHN'] },
    );
    assert.equal(miniHit.id, 'mini_juggernaut');

    // Exact 50th smallest UN nation (GMB) qualifies; 51st smallest (BWA) does not
    const gmbMiniHit = evaluateEnding(
      makeBaseState({ iso3: 'GMB', initPop: 1_455_084 }),
      { prosperityRank: 5, powerRank: 80 },
    );
    assert.equal(gmbMiniHit.id, 'mini_juggernaut');

    const bwaNotMini = evaluateEnding(
      makeBaseState({ iso3: 'BWA', initPop: 1_677_382, happiness: 80 }),
      { prosperityRank: 5, powerRank: 80 },
    );
    assert.equal(isBottom50Pop({ iso3: 'BWA' }, {}), false);
    assert.notEqual(bwaNotMini.id, 'mini_juggernaut');
    assert.equal(bwaNotMini.id, 'small_rich_paradise');

    // prosperityRank === 6 misses mini_juggernaut Top 5 cutoff
    const rank6NotMini = evaluateEnding(
      makeBaseState({ iso3: 'TUV', initPop: 9544, happiness: 80 }),
      { prosperityRank: 6, powerRank: 80 },
    );
    assert.notEqual(rank6NotMini.id, 'mini_juggernaut');
    assert.equal(rank6NotMini.id, 'small_rich_paradise');

    const miniByWorldHelper = evaluateEnding(
      makeBaseState({ iso3: 'ISL', initPop: 281_205 }),
      { isBottom50Pop: (iso3) => iso3 === 'ISL', prosperityRank: 5, powerRank: 50 },
    );
    assert.equal(miniByWorldHelper.id, 'mini_juggernaut');

    // Non-bottom-50 nation (SGP has ~4.0M pop, > 50th smallest GMB 1.45M) must NOT get mini_juggernaut
    assert.equal(isBottom50Pop({ iso3: 'SGP', initPop: 4_027_887 }, {}), false);
    const sgpNotMini = evaluateEnding(
      makeBaseState({ iso3: 'SGP', initPop: 4_027_887, happiness: 80 }),
      { prosperityRank: 2, powerRank: 35 },
    );
    assert.notEqual(sgpNotMini.id, 'mini_juggernaut');
    assert.equal(sgpNotMini.id, 'small_rich_paradise');

    // superhuman_island: small nation + exclusive superhuman SingularityBonus + PowerScore Top 20
    const superIsland = evaluateEnding(
      makeBaseState({
        iso3: 'ISL',
        initPop: 281_205,
        singularityTrack: 'superhuman',
        singularityMult: 4,
        wonders: new Set(['superhuman_legion']),
      }),
      { powerRank: 18, prosperityRank: 12, singularityHolders: { agi: null, superhuman: 'ISL' } },
    );
    assert.equal(superIsland.id, 'superhuman_island');

    // superhuman_island negatives: powerRank: 21, singularityMult < 3, explicit null in singularityHolders
    const rank21NotSuper = evaluateEnding(
      makeBaseState({
        iso3: 'ISL',
        initPop: 281_205,
        singularityTrack: 'superhuman',
        singularityMult: 4,
      }),
      { powerRank: 21, prosperityRank: 12, singularityHolders: { agi: null, superhuman: 'ISL' } },
    );
    assert.notEqual(rank21NotSuper.id, 'superhuman_island');

    const lowMultNotSuper = evaluateEnding(
      makeBaseState({
        iso3: 'ISL',
        initPop: 281_205,
        singularityTrack: 'superhuman',
        singularityMult: 2,
      }),
      { powerRank: 10, prosperityRank: 12 },
    );
    assert.notEqual(lowMultNotSuper.id, 'superhuman_island');

    const lowMultWithHolderNotSuper = evaluateEnding(
      makeBaseState({
        iso3: 'ISL',
        initPop: 281_205,
        singularityTrack: 'superhuman',
        singularityMult: 2,
      }),
      { powerRank: 10, prosperityRank: 12, singularityHolders: { agi: null, superhuman: 'ISL' } },
    );
    assert.notEqual(lowMultWithHolderNotSuper.id, 'superhuman_island');

    const nullHolderNotSuper = evaluateEnding(
      makeBaseState({
        iso3: 'ISL',
        initPop: 281_205,
        singularityTrack: 'superhuman',
        singularityMult: 4,
        wonders: new Set(['superhuman_legion']),
      }),
      { powerRank: 10, prosperityRank: 12, singularityHolders: { agi: null, superhuman: null } },
    );
    assert.notEqual(nullHolderNotSuper.id, 'superhuman_island');

    // Large nation with superhuman must NOT trigger superhuman_island
    const bigSuper = evaluateEnding(
      makeBaseState({
        iso3: 'USA',
        initPop: 282_000_000,
        singularityTrack: 'superhuman',
        singularityMult: 4,
      }),
      { powerRank: 1, prosperityRank: 10, singularityHolders: { agi: null, superhuman: 'USA' } },
    );
    assert.notEqual(bigSuper.id, 'superhuman_island');

    // Exclusive holder held by another nation blocks superhuman_island
    const blockedSuper = evaluateEnding(
      makeBaseState({
        iso3: 'ISL',
        initPop: 281_205,
        singularityTrack: 'superhuman',
        singularityMult: 4,
      }),
      { powerRank: 10, prosperityRank: 10, singularityHolders: { agi: null, superhuman: 'CHN' } },
    );
    assert.notEqual(blockedSuper.id, 'superhuman_island');

    // cyber_deity: unfinished secretProject: 'ai_overlord' (0 progress) must NOT trigger cyber_deity;
    // completed wonder / flag / ai>=4 DO trigger cyber_deity
    const unfinishedAi = evaluateEnding(
      makeBaseState({
        policies: { budgetFocus: 'balanced', diploStance: 'neutral', regimeTrack: 'technocracy', secretProject: 'ai_overlord' },
        happiness: 85,
      }),
      { powerRank: 12 },
    );
    assert.notEqual(unfinishedAi.id, 'cyber_deity');

    const flagCompleteAi = evaluateEnding(
      makeBaseState({
        flags: ['ai_overlord_complete'],
        happiness: 85,
      }),
      { powerRank: 12 },
    );
    assert.equal(flagCompleteAi.id, 'cyber_deity');

    // Defensive null safety
    assert.equal(evaluateEnding(null, null).id, 'ordinary_century');
  });

  it('reaches every single ending with zero dead or shadowed branches', () => {
    const scenarios = [
      ['nuked', makeBaseState({ dead: true, deathReason: 'nuked', wonders: new Set(['star_ark']) }), {}],
      ['submerged', makeBaseState({ dead: true, deathReason: 'submerged', iso3: 'TUV', initPop: 9544 }), {}],
      ['annexed', makeBaseState({ dead: true, deathReason: 'annexed' }), {}],
      ['dissolved', makeBaseState({ dead: true, deathReason: 'dissolved' }), {}],
      ['star_pioneer', makeBaseState({ wonders: new Set(['star_ark']), tech: 150 }), { powerRank: 1 }],
      [
        'superhuman_island',
        makeBaseState({ iso3: 'MLT', initPop: 390_000, singularityTrack: 'superhuman', singularityMult: 4 }),
        { powerRank: 15, singularityHolders: { superhuman: 'MLT' } },
      ],
      [
        'agi_hegemon',
        makeBaseState({ iso3: 'USA', initPop: 282_000_000, singularityTrack: 'agi', singularityMult: 5 }),
        { powerRank: 2, singularityHolders: { agi: 'USA' } },
      ],
      [
        'cyber_deity',
        makeBaseState({
          wonders: new Set(['ai_overlord']),
          happiness: 85,
        }),
        { powerRank: 12 },
      ],
      [
        'immortal_aristocracy',
        makeBaseState({ wonders: new Set(['immortality']), le: 95, happiness: 60 }),
        { powerRank: 14 },
      ],
      [
        'orbital_ascension',
        makeBaseState({ wonders: new Set(['space_elevator']), prestige: 80 }),
        { powerRank: 15 },
      ],
      [
        'fusion_utopia',
        makeBaseState({
          techLevels: { ai: 1, robotics: 1, biotech: 1, fusion: 5, space: 1, interstellar: 0 },
          ecology: 75,
          economy: 75,
        }),
        { powerRank: 25 },
      ],
      [
        'mini_juggernaut',
        makeBaseState({ iso3: 'LUX', initPop: 436_300 }),
        { prosperityRank: 3, powerRank: 45 },
      ],
      [
        'cloud_republic',
        makeBaseState({ iso3: 'TUV', initPop: 9544, seaLevelRisk: true, flags: new Set(['cloud_nation']) }),
        { prosperityRank: 40, powerRank: 150 },
      ],
      [
        'small_rich_paradise',
        makeBaseState({ iso3: 'SGP', initPop: 4_027_887, happiness: 76 }),
        { prosperityRank: 12, powerRank: 40 },
      ],
      [
        'iron_conqueror',
        makeBaseState({ annexedCount: 3, military: 85 }),
        { powerRank: 9, prosperityRank: 50 },
      ],
      [
        'century_superpower',
        makeBaseState({ stability: 70 }),
        { powerRank: 1, prosperityRank: 15 },
      ],
      [
        'nuclear_deterrence_empire',
        makeBaseState({
          hasNukes: true,
          military: 82,
          policies: { budgetFocus: 'military', diploStance: 'wolf_diplomacy', regimeTrack: 'strongman', secretProject: 'none' },
        }),
        { powerRank: 8, prosperityRank: 60 },
      ],
      [
        'diplomatic_grand_mediator',
        makeBaseState({ prestige: 84, stability: 72, warsFought: 0 }),
        { powerRank: 25, prosperityRank: 35 },
      ],
      [
        'green_ark_guardian',
        makeBaseState({ ecology: 88, happiness: 68, economy: 60 }),
        { powerRank: 30, prosperityRank: 35 },
      ],
      [
        'iou_perpetual',
        makeBaseState({ bankruptCount: 3, cumulativeDebt: 220 }),
        { powerRank: 70, prosperityRank: 90 },
      ],
      [
        'tax_haven_monarch',
        makeBaseState({
          policies: { budgetFocus: 'tax_haven', diploStance: 'neutral', regimeTrack: 'monarchy', secretProject: 'none' },
        }),
        { powerRank: 80, prosperityRank: 40 },
      ],
      [
        'financial_magician',
        makeBaseState({
          policies: { budgetFocus: 'tax_haven', diploStance: 'neutral', regimeTrack: 'parliament', secretProject: 'none' },
          treasury: 80,
          economy: 60,
        }),
        { powerRank: 60, prosperityRank: 40 },
      ],
      [
        'shadow_kleptocracy',
        makeBaseState({ swissFund: 150, secretLedger: [{ year: 2040, type: 'bribe', amount: 30 }] }),
        { powerRank: 70, prosperityRank: 80 },
      ],
      [
        'cyber_dystopia_censor',
        makeBaseState({ liberty: 15, stability: 65, tech: 75 }),
        { powerRank: 40, prosperityRank: 70 },
      ],
      [
        'oligarch_shareholder_state',
        makeBaseState({
          policies: { budgetFocus: 'balanced', diploStance: 'neutral', regimeTrack: 'oligarchy', secretProject: 'none' },
          economy: 68,
          happiness: 45,
        }),
        { powerRank: 50, prosperityRank: 75 },
      ],
      [
        'commune_dreamer',
        makeBaseState({
          policies: { budgetFocus: 'welfare', diploStance: 'neutral', regimeTrack: 'commune', secretProject: 'none' },
          happiness: 68,
        }),
        { powerRank: 65, prosperityRank: 55 },
      ],
      [
        'chill_island_watcher',
        makeBaseState({
          warsFought: 0,
          tech: 55,
          bankruptCount: 0,
          policies: { budgetFocus: 'balanced', diploStance: 'neutral', regimeTrack: 'parliament', secretProject: 'none' },
        }),
        { powerRank: 90, prosperityRank: 70 },
      ],
      [
        'turbulent_survivor',
        makeBaseState({
          bankruptCount: 1,
          stability: 30,
          policies: { budgetFocus: 'industry', diploStance: 'wolf_diplomacy', regimeTrack: 'strongman', secretProject: 'none' },
        }),
        { powerRank: 110, prosperityRank: 120 },
      ],
      [
        'ordinary_century',
        makeBaseState({
          warsFought: 1,
          bankruptCount: 0,
          stability: 55,
          happiness: 55,
          policies: { budgetFocus: 'balanced', diploStance: 'ally_bloc', regimeTrack: 'parliament', secretProject: 'none' },
        }),
        { powerRank: 60, prosperityRank: 60 },
      ],
    ];

    assert.equal(scenarios.length, ENDINGS.length);
    for (const [expectedId, st, world] of scenarios) {
      const result = evaluateEnding(st, world);
      assert.equal(result.id, expectedId, `scenario for ${expectedId} resolved to ${result.id}`);
      assert.equal(result.titleKey, `ending.${expectedId}.title`);
      assert.equal(result.summaryKey, `ending.${expectedId}.summary`);
      assert.equal(result.keywords.length, 4);
    }
  });
});
