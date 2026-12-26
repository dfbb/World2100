import test from 'node:test';
import assert from 'node:assert/strict';

import { ENDINGS, BOTTOM_50_POP_ISO3 } from '../js/data/endings.js';
import { SIM_BALANCE } from '../js/data/sim_design.js';
import { VICTORY_AXES } from '../js/data/cards_112.js';
import {
  checkPlayerSingularityUnlock,
  cloneVictoryAccumulator,
  createVictoryAccumulator,
  evaluateEnding,
  evaluateVictory,
  isBottom50Pop,
  recordAnnualVictoryLedger,
  scoreToGrade,
} from '../js/engine/victory.js';

const SC = SIM_BALANCE.scoring;
const VALID_ENDING_IDS = new Set(ENDINGS.map((e) => e.id));

const EXPECTED_ACC_FIELDS = [
  'years',
  'techExcessSum',
  'milProjSum',
  'vassalYears',
  'peakVassals',
  'peakSphereGdpShare',
  'coupsSucceeded',
  'puppetsWonWar',
  'econSum',
  'fiscalSpentSum',
  'era3SpentSum',
  'era3InflowSum',
  'prestigeSum',
  'blocLeaderYears',
  'blocGdpShareSum',
  'peaceYears',
  'mediations',
  'happinessSum',
  'leSum',
  'ecologySum',
  'libertySum',
  'ecoHighYears',
  'prospTop30Years',
  'taxHavenYears',
  'allyBlocYears',
  'expansionYears',
  'neutralYears',
  'communeYears',
  'oligarchyYears',
  'monarchyYears',
  'vassalizedYears',
];

function makeBaseState(overrides = {}) {
  return {
    iso3: 'SGP',
    year: 2100,
    dead: false,
    deathReason: null,
    initPop: 25_000_000,
    pop: 30_000_000,
    initGdp: 100_000_000_000,
    gdp: 100_000_000_000,
    initGdpPpp: 4000,
    gdpPpp: 4000,
    tech: 40,
    economy: 40,
    happiness: 45,
    liberty: 50,
    stability: 55,
    military: 30,
    army: 25,
    navy: 25,
    prestige: 35,
    ecology: 40,
    le: 60,
    treasury: 0,
    cumulativeDebt: 0,
    bankruptCount: 0,
    bondsIssued: 0,
    hasNukes: false,
    wonders: new Set(),
    flags: new Set(),
    techLevels: { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 },
    swissFund: 0,
    secretLedger: [],
    powerRank: 80,
    prosperityRank: 80,
    seaLevelRisk: false,
    warsFought: 0,
    sinkBonusByAxis: {},
    policies: {
      budgetFocus: 'balanced',
      diploStance: 'neutral',
      regimeTrack: 'parliament',
    },
    ...overrides,
  };
}

function makeBaseAcc(overrides = {}) {
  return {
    ...createVictoryAccumulator(),
    years: 100,
    econSum: 4000,
    prestigeSum: 3500,
    happinessSum: 4500,
    leSum: 6000,
    ecologySum: 4000,
    libertySum: 5000,
    milProjSum: 2500,
    ...overrides,
  };
}

function makeBaseCardMods(overrides = {}) {
  return {
    axisPickCounts: {
      science: 0,
      domination: 0,
      economic: 0,
      diplomatic: 0,
      utopia: 0,
    },
    laneCounts: {},
    totalStacks: 0,
    synAxisBonus: {},
    ...overrides,
  };
}

function makeBaseGeo(overrides = {}) {
  return {
    singularityAgi: null,
    singularitySuperhuman: null,
    singularityStarArk: null,
    nuclearWinter: 0,
    blocs: {},
    blocOrder: [],
    nations: [],
    vassalsOf: [],
    ...overrides,
  };
}

function assertValidEndingId(id) {
  assert.equal(VALID_ENDING_IDS.has(id), true, `Ending ID "${id}" missing from js/data/endings.js`);
  assert.notEqual(id, 'annexed', 'Runtime legacyEndingId must NEVER be "annexed"');
}

test('createVictoryAccumulator creates exact 31 zeroed camelCase fields and cloneVictoryAccumulator isolates state', () => {
  const acc = createVictoryAccumulator();
  const keys = Object.keys(acc);
  assert.equal(keys.length, 31);
  assert.deepEqual(keys, EXPECTED_ACC_FIELDS);
  for (const k of keys) {
    assert.equal(acc[k], 0);
  }

  acc.years = 42;
  acc.peakVassals = 5;
  acc.era3InflowSum = 123.5;
  const copy = cloneVictoryAccumulator(acc);
  assert.deepEqual(copy, acc);
  assert.notEqual(copy, acc);
  copy.years = 99;
  copy.coupsSucceeded = 7;
  assert.equal(acc.years, 42);
  assert.equal(acc.coupsSucceeded, 0);

  // Partial / malformed input safely normalizes all 31 numeric fields
  const fromPartial = cloneVictoryAccumulator({ years: 10, mediations: Number.NaN });
  assert.equal(Object.keys(fromPartial).length, 31);
  assert.equal(fromPartial.years, 10);
  assert.equal(fromPartial.mediations, 0);
  assert.equal(fromPartial.vassalizedYears, 0);
});

test('recordAnnualVictoryLedger accumulates annual snapshot fields, peaks, era techExcess, and policy counters', () => {
  const acc = createVictoryAccumulator();

  // Year 1: Era 1 (2010), explicit snapshot values
  const st1 = makeBaseState({
    year: 2010,
    tech: 60,
    economy: 70,
    prestige: 65,
    happiness: 75,
    le: 80,
    ecology: 82,
    liberty: 60,
    army: 50,
    navy: 30,
    policies: { budgetFocus: 'tax_haven', diploStance: 'ally_bloc', regimeTrack: 'monarchy' },
  });
  recordAnnualVictoryLedger(acc, st1, {
    vassalCount: 3,
    sphereGdpShare: 0.18,
    isBlocLeader: true,
    blocGdpShare: 0.32,
    isAtPeace: true,
    isVassalized: false,
    prospRank: 12,
    techExcess: 14.5,
    milProj: 43,
  });

  // Year 2: Era 2 (2040), lower vassal count/sphere share, fallback techExcess & milProj
  const st2 = makeBaseState({
    year: 2040,
    tech: 100, // Era 2 par = 88 * 0.72 = 63.36 => excess = 36.64
    economy: 50,
    prestige: 40,
    happiness: 55,
    le: 76,
    ecology: 77.9, // below 78 threshold
    liberty: 30,
    army: 40,
    navy: 80, // max*0.65 + min*0.35 = 52 + 14 = 66
    policies: { budgetFocus: 'balanced', diploStance: 'expansion', regimeTrack: 'oligarchy' },
  });
  recordAnnualVictoryLedger(acc, st2, {
    vassalCount: 1,
    sphereGdpShare: 0.09,
    isBlocLeader: false,
    blocGdpShare: 0.2,
    isAtPeace: false,
    isVassalized: true,
    prospRank: 31, // outside top 30
  });

  // Year 3: Era 3 (2075), neutral commune
  const st3 = makeBaseState({
    year: 2075,
    tech: 120, // Era 3 par = 130 * 0.72 = 93.6 => excess = 26.4
    economy: 60,
    prestige: 50,
    happiness: 65,
    le: 84,
    ecology: 78, // exact threshold
    liberty: 70,
    warsFought: 0,
    policies: { budgetFocus: 'welfare', diploStance: 'neutral', regimeTrack: 'commune' },
  });
  recordAnnualVictoryLedger(acc, st3, {
    vassalCount: 0,
    sphereGdpShare: 0.05,
    isBlocLeader: false,
    blocGdpShare: 0,
    isVassalized: false,
    prospRank: 30,
  });

  assert.equal(acc.years, 3);
  assert.ok(Math.abs(acc.techExcessSum - (14.5 + (100 - 88 * 0.72) + (120 - 130 * 0.72))) < 1e-9);
  assert.ok(Math.abs(acc.milProjSum - (43 + 66 + 25)) < 1e-9);
  assert.equal(acc.vassalYears, 4);
  assert.equal(acc.peakVassals, 3);
  assert.equal(acc.peakSphereGdpShare, 0.18);
  assert.equal(acc.econSum, 180);
  assert.equal(acc.prestigeSum, 155);
  assert.equal(acc.blocLeaderYears, 1);
  assert.ok(Math.abs(acc.blocGdpShareSum - 0.52) < 1e-9);
  assert.equal(acc.peaceYears, 2); // year 1 explicit true + year 3 neutral with 0 wars
  assert.equal(acc.happinessSum, 195);
  assert.equal(acc.leSum, 240);
  assert.ok(Math.abs(acc.ecologySum - 237.9) < 1e-9);
  assert.equal(acc.libertySum, 160);
  assert.equal(acc.ecoHighYears, 2);
  assert.equal(acc.prospTop30Years, 2);
  assert.equal(acc.taxHavenYears, 1);
  assert.equal(acc.allyBlocYears, 1);
  assert.equal(acc.expansionYears, 1);
  assert.equal(acc.neutralYears, 1);
  assert.equal(acc.monarchyYears, 1);
  assert.equal(acc.oligarchyYears, 1);
  assert.equal(acc.communeYears, 1);
  assert.equal(acc.vassalizedYears, 1);
});

test('scoreToGrade matches SIM_BALANCE.scoring thresholds (86/70/52/34)', () => {
  assert.equal(scoreToGrade(100), 'S');
  assert.equal(scoreToGrade(86), 'S');
  assert.equal(scoreToGrade(85.99), 'A');
  assert.equal(scoreToGrade(70), 'A');
  assert.equal(scoreToGrade(69.99), 'B');
  assert.equal(scoreToGrade(52), 'B');
  assert.equal(scoreToGrade(51.99), 'C');
  assert.equal(scoreToGrade(34), 'C');
  assert.equal(scoreToGrade(33.99), 'D');
  assert.equal(scoreToGrade(0), 'D');
});

test('evaluateVictory exposes strictly 5 axes (NO shadow axis) and returns a deeply frozen VictoryReport', () => {
  const report = evaluateVictory(makeBaseState(), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo());
  assert.deepEqual(Object.keys(report.axisScores), [...VICTORY_AXES]);
  assert.deepEqual(Object.keys(report.axisCapped), [...VICTORY_AXES]);
  assert.equal('shadow' in report.axisScores, false);
  assert.equal('shadow' in report.axisCapped, false);
  assert.equal(report.primaryVictory, 'score');
  assert.equal(Object.isFrozen(report), true);
  assert.equal(Object.isFrozen(report.axisScores), true);
  assert.equal(Object.isFrozen(report.axisCapped), true);
  assert.equal(Object.isFrozen(report.blocRankings), true);
  assert.equal(Object.isFrozen(report.subBadges), true);
  assertValidEndingId(report.legacyEndingId);
});

test('all 5 individual victory axes can win as primaryVictory', () => {
  // Science
  const sci = evaluateVictory(
    makeBaseState({ tech: 195, techLevels: { ai: 4, fusion: 3, space: 2 }, wonders: new Set(['star_ark', 'artificial_sun']) }),
    makeBaseAcc({ techExcessSum: 3600 }),
    makeBaseCardMods({ axisPickCounts: { science: 8, domination: 0, economic: 0, diplomatic: 0, utopia: 0 } }),
    makeBaseGeo({ singularityAgi: 'SGP', singularityStarArk: 'SGP' }),
  );
  assert.equal(sci.primaryVictory, 'science');
  assert.equal(sci.leadingAxis, 'science');

  // Domination
  const dom = evaluateVictory(
    makeBaseState({ army: 95, navy: 90, military: 92, hasNukes: true, powerRank: 1 }),
    makeBaseAcc({ milProjSum: 9000, vassalYears: 200, peakVassals: 6, peakSphereGdpShare: 0.35, coupsSucceeded: 3, puppetsWonWar: 4 }),
    makeBaseCardMods({ axisPickCounts: { science: 0, domination: 8, economic: 0, diplomatic: 0, utopia: 0 } }),
    makeBaseGeo({ currentVassals: 5 }),
  );
  assert.equal(dom.primaryVictory, 'domination');
  assert.equal(dom.leadingAxis, 'domination');

  // Economic
  const eco = evaluateVictory(
    makeBaseState({ gdp: 4_000_000_000_000, gdpPpp: 120_000, treasury: 300, economy: 95, prosperityRank: 1, flags: new Set(['debt_leverage']), cumulativeDebt: 40 }),
    makeBaseAcc({ econSum: 9500, fiscalSpentSum: 1500 }),
    makeBaseCardMods({ axisPickCounts: { science: 0, domination: 0, economic: 8, diplomatic: 0, utopia: 0 } }),
    makeBaseGeo(),
  );
  assert.equal(eco.primaryVictory, 'economic');
  assert.equal(eco.leadingAxis, 'economic');

  // Diplomatic
  const dip = evaluateVictory(
    makeBaseState({ prestige: 98, warsFought: 0 }),
    makeBaseAcc({ prestigeSum: 9500, blocLeaderYears: 60, blocGdpShareSum: 35, peaceYears: 100, mediations: 6 }),
    makeBaseCardMods({ axisPickCounts: { science: 0, domination: 0, economic: 0, diplomatic: 8, utopia: 0 } }),
    makeBaseGeo({ playerBlocId: 'eu_bloc', playerBlocRank: 2, isBlocLeader: true, blocMemberCount: 30, blocCohesion: 90, playerBlocGdpShare: 0.3 }),
  );
  assert.equal(dip.primaryVictory, 'diplomatic');
  assert.equal(dip.leadingAxis, 'diplomatic');

  // Utopia
  const uto = evaluateVictory(
    makeBaseState({ happiness: 96, ecology: 96, le: 104, liberty: 95, flags: new Set(['ubi']) }),
    makeBaseAcc({ happinessSum: 9500, leSum: 10200, ecologySum: 9400, libertySum: 9200, ecoHighYears: 60, prospTop30Years: 70 }),
    makeBaseCardMods({ axisPickCounts: { science: 0, domination: 0, economic: 0, diplomatic: 0, utopia: 8 } }),
    makeBaseGeo(),
  );
  assert.equal(uto.primaryVictory, 'utopia');
  assert.equal(uto.leadingAxis, 'utopia');
});

test('bloc collective victory distinguishes hegemon_leader vs coalition_victor, guards vassals/small blocs, and sorts blocRankings', () => {
  const nations = [
    { idx: 0, iso3: 'USA', blocId: 'us_bloc', overlordIdx: -1, powerRank: 2, prospRank: 5 },
    { idx: 1, iso3: 'CAN', blocId: 'us_bloc', overlordIdx: -1, powerRank: 15, prospRank: 12 },
    { idx: 2, iso3: 'PAN', blocId: 'us_bloc', overlordIdx: 0, powerRank: 110, prospRank: 60 },
    { idx: 3, iso3: 'CHN', blocId: 'cn_bloc', overlordIdx: -1, powerRank: 1, prospRank: 40 },
  ];
  const blocs = {
    cn_bloc: {
      id: 'cn_bloc',
      leaderIdx: 3,
      leaderIso3: 'CHN',
      originalLeaderIso3: 'CHN',
      cohesion: 75,
      memberCount: 22,
      vassalCount: 5,
      gdpShare: 0.28,
      totalPower: 800,
      rank: 2,
      active: true,
    },
    us_bloc: {
      id: 'us_bloc',
      leaderIdx: 0,
      leaderIso3: 'USA',
      originalLeaderIso3: 'USA',
      cohesion: 80,
      memberCount: 32,
      vassalCount: 8,
      gdpShare: 0.36,
      totalPower: 950,
      rank: 1,
      active: true,
    },
    dead_bloc: {
      id: 'dead_bloc',
      leaderIdx: 2,
      cohesion: 10,
      memberCount: 0,
      rank: 9,
      active: false,
    },
  };
  const geo = makeBaseGeo({ nations, blocs, blocOrder: ['us_bloc', 'cn_bloc'] });
  const sharedAcc = makeBaseAcc({ blocLeaderYears: 50, blocGdpShareSum: 30 });
  const sharedMods = makeBaseCardMods({ laneCounts: { bloc: 3, diplo_ops: 2 } });

  const leaderRep = evaluateVictory(makeBaseState({ iso3: 'USA', prestige: 75, powerRank: 2, prosperityRank: 5 }), sharedAcc, sharedMods, geo);
  assert.equal(leaderRep.blocVictory, true);
  assert.equal(leaderRep.blocVictoryRole, 'hegemon_leader');
  assert.equal(leaderRep.primaryVictory, 'bloc');
  assert.equal(leaderRep.playerBlocRank, 1);
  assert.equal(leaderRep.playerBlocId, 'us_bloc');
  assert.equal(leaderRep.blocCapped, Math.round(Math.min(100, leaderRep.blocScore)));
  assert.equal(leaderRep.blocRankings.length, 2);
  assert.equal(leaderRep.blocRankings[0].id, 'us_bloc');
  assert.equal(leaderRep.blocRankings[0].playerRole, 'leader');
  assert.equal(leaderRep.blocRankings[1].id, 'cn_bloc');
  assert.equal(leaderRep.blocRankings[1].playerRole, 'none');
  assert.equal(Object.isFrozen(leaderRep.blocRankings[0]), true);

  const memberRep = evaluateVictory(makeBaseState({ iso3: 'CAN', prestige: 75, powerRank: 15, prosperityRank: 12 }), sharedAcc, sharedMods, geo);
  assert.equal(memberRep.blocVictory, true);
  assert.equal(memberRep.blocVictoryRole, 'coalition_victor');
  assert.equal(memberRep.playerBlocRank, 1);
  assert.equal(memberRep.blocRankings[0].playerRole, 'member');
  assert.ok(leaderRep.blocScore > memberRep.blocScore, 'hegemon_leader blocScore should exceed coalition_victor');
  assert.ok(leaderRep.rawOverall > memberRep.rawOverall, 'hegemon_leader overall should exceed coalition_victor (+7.4 & 1.08x vs 0.80x)');

  // Vassal in rank-1 bloc never qualifies for coalition_victor
  const vassalRep = evaluateVictory(makeBaseState({ iso3: 'PAN', prestige: 90, powerRank: 10 }), sharedAcc, sharedMods, geo);
  assert.equal(vassalRep.blocVictory, false);
  assert.equal(vassalRep.blocVictoryRole, 'none');
  assert.equal(vassalRep.blocRankings[0].playerRole, 'vassal');

  // Leader with cohesion 48 qualifies; 47.9 does not; member requires cohesion >= 52 and members >= 4
  const lowCohesionLeader = evaluateVictory(
    makeBaseState({ iso3: 'USA' }),
    sharedAcc,
    sharedMods,
    makeBaseGeo({ playerBlocId: 'us_bloc', playerBlocRank: 1, isBlocLeader: true, blocMemberCount: 4, blocCohesion: 47.9 }),
  );
  assert.equal(lowCohesionLeader.blocVictory, false);

  const exactLeader = evaluateVictory(
    makeBaseState({ iso3: 'USA' }),
    sharedAcc,
    sharedMods,
    makeBaseGeo({ playerBlocId: 'us_bloc', playerBlocRank: 1, isBlocLeader: true, blocMemberCount: 4, blocCohesion: 48.0 }),
  );
  assert.equal(exactLeader.blocVictory, true);
  assert.equal(exactLeader.blocVictoryRole, 'hegemon_leader');

  const smallBlocLeader = evaluateVictory(
    makeBaseState({ iso3: 'USA' }),
    sharedAcc,
    sharedMods,
    makeBaseGeo({ playerBlocId: 'us_bloc', playerBlocRank: 1, isBlocLeader: true, blocMemberCount: 3, blocCohesion: 95 }),
  );
  assert.equal(smallBlocLeader.blocVictory, false);

  const lowCohesionMember = evaluateVictory(
    makeBaseState({ iso3: 'CAN', prestige: 80 }),
    sharedAcc,
    sharedMods,
    makeBaseGeo({ playerBlocId: 'us_bloc', playerBlocRank: 1, isBlocLeader: false, playerIsVassal: false, blocMemberCount: 10, blocCohesion: 51.9 }),
  );
  assert.equal(lowCohesionMember.blocVictory, false);

  // Non-core weak member without dipPicks>=2, prestige>=70, powerRank<=35, prosperityRank<=30 does NOT qualify
  const weakMember = evaluateVictory(
    makeBaseState({ iso3: 'CAN', prestige: 69, powerRank: 36, prosperityRank: 31 }),
    sharedAcc,
    makeBaseCardMods({ axisPickCounts: { diplomatic: 1 } }),
    makeBaseGeo({ playerBlocId: 'us_bloc', playerBlocRank: 1, isBlocLeader: false, playerIsVassal: false, blocMemberCount: 10, blocCohesion: 80 }),
  );
  assert.equal(weakMember.blocVictory, false);
});

test('synBonus follows min(30, max(0, totalStacks - 9) * 8.4) and flows into rawOverall', () => {
  const cases = [
    [0, 0],
    [5, 0],
    [9, 0],
    [10, 8.4],
    [11, 16.8],
    [12, 25.2],
    [13, 30],
    [22, 30],
  ];
  const baseRep = evaluateVictory(makeBaseState(), makeBaseAcc(), makeBaseCardMods({ totalStacks: 0 }), makeBaseGeo());
  for (const [stacks, expected] of cases) {
    const rep = evaluateVictory(makeBaseState(), makeBaseAcc(), makeBaseCardMods({ totalStacks: stacks }), makeBaseGeo());
    assert.equal(rep.synBonus, expected, `totalStacks=${stacks}`);
    const expectedOverall = Math.round((baseRep.rawOverall + expected * SC.OVERALL_RAW_SCALE) * 100) / 100;
    assert.ok(Math.abs(rep.rawOverall - expectedOverall) <= 0.011, `stacks=${stacks}: got ${rep.rawOverall}, expected ${expectedOverall}`);
  }
});

test('Review Focus #5: anti-cheese bond leverage gate blocks single 2099 bond and rewards debt_leverage / committed econ builds', () => {
  const acc = makeBaseAcc();
  const geo = makeBaseGeo();

  // Baseline zero debt, ecoPicks = 0
  const base0 = evaluateVictory(makeBaseState({ cumulativeDebt: 0, bondsIssued: 0 }), acc, makeBaseCardMods(), geo);

  // 1. Single-click issue_bond in year 2099 (bondsIssued = 1, debt = 60, no debt_leverage) -> NO +61/+72 bonus!
  const cheeseNonEcon = evaluateVictory(
    makeBaseState({ year: 2099, cumulativeDebt: 60, bondsIssued: 1, bankruptCount: 0 }),
    acc,
    makeBaseCardMods({ axisPickCounts: { economic: 0 } }),
    geo,
  );
  assert.equal(cheeseNonEcon.axisScores.economic, base0.axisScores.economic);

  // Even with ecoPicks >= 4, a single bond (bondsIssued = 1) with 0 bankruptcies must NOT trigger +61!
  const econ4Mods = makeBaseCardMods({ axisPickCounts: { economic: 4 } });
  const econ4NoDebt = evaluateVictory(makeBaseState({ cumulativeDebt: 0, bondsIssued: 0 }), acc, econ4Mods, geo);
  const cheeseEcon4SingleBond = evaluateVictory(
    makeBaseState({ year: 2099, cumulativeDebt: 60, bondsIssued: 1, bankruptCount: 0 }),
    acc,
    econ4Mods,
    geo,
  );
  assert.equal(cheeseEcon4SingleBond.axisScores.economic, econ4NoDebt.axisScores.economic);

  // 2. Non-economic build (ecoPicks = 3) with 4 bonds and high debt -> NO +61 bonus (only debt penalty above 65)!
  const econ3Mods = makeBaseCardMods({ axisPickCounts: { economic: 3 } });
  const econ3NoDebt = evaluateVictory(makeBaseState({ cumulativeDebt: 0, bondsIssued: 0 }), acc, econ3Mods, geo);
  const econ3ManyBonds = evaluateVictory(
    makeBaseState({ cumulativeDebt: 65, bondsIssued: 4, bankruptCount: 0 }),
    acc,
    econ3Mods,
    geo,
  );
  assert.equal(econ3ManyBonds.axisScores.economic, econ3NoDebt.axisScores.economic);

  // 3. ecoPicks = 4, bondsIssued = 2, debt = 54.9 -> below 55, NO +61 bonus
  const econ4BelowDebt = evaluateVictory(
    makeBaseState({ cumulativeDebt: 54.9, bondsIssued: 2, bankruptCount: 0 }),
    acc,
    econ4Mods,
    geo,
  );
  assert.equal(econ4BelowDebt.axisScores.economic, econ4NoDebt.axisScores.economic);

  // 4. ecoPicks = 4, bondsIssued = 2, debt = 55 -> EXACT +61.0 ecoBase bonus
  const econ4Mult = (1 + 4 * SC.AFFINITY_PER_PICK) * SC.AXIS_SCALE.economic;
  const econ4Committed = evaluateVictory(
    makeBaseState({ cumulativeDebt: 55, bondsIssued: 2, bankruptCount: 0 }),
    acc,
    econ4Mods,
    geo,
  );
  assert.ok(
    Math.abs((econ4Committed.axisScores.economic - econ4NoDebt.axisScores.economic) - 61.0 * econ4Mult) <= 0.015,
  );

  // 5. ecoPicks = 4, bondsIssued = 0, bankruptCount = 1, debt = 55 -> +61.0 - 4.5 bankruptPen
  const econ4Bankrupt = evaluateVictory(
    makeBaseState({ cumulativeDebt: 55, bondsIssued: 0, bankruptCount: 1 }),
    acc,
    econ4Mods,
    geo,
  );
  assert.ok(
    Math.abs((econ4Bankrupt.axisScores.economic - econ4NoDebt.axisScores.economic) - (61.0 - 4.5) * econ4Mult) <= 0.015,
  );

  // 6. debt_leverage flag + debt = 25 (even with ecoPicks=0, bondsIssued=0) -> EXACT +72.0 ecoBase bonus
  const base0Mult = SC.AXIS_SCALE.economic;
  const flagDebt25 = evaluateVictory(
    makeBaseState({ flags: new Set(['debt_leverage']), cumulativeDebt: 25, bondsIssued: 0 }),
    acc,
    makeBaseCardMods(),
    geo,
  );
  assert.ok(
    Math.abs((flagDebt25.axisScores.economic - base0.axisScores.economic) - 72.0 * base0Mult) <= 0.015,
  );

  // 7. debt_leverage flag + debt = 0 + bankruptCount = 1 -> +72.0 - 1.0 reduced bankruptPen
  const flagBankrupt = evaluateVictory(
    makeBaseState({ flags: new Set(['debt_leverage']), cumulativeDebt: 0, bankruptCount: 1 }),
    acc,
    makeBaseCardMods(),
    geo,
  );
  assert.ok(
    Math.abs((flagBankrupt.axisScores.economic - base0.axisScores.economic) - (72.0 - 1.0) * base0Mult) <= 0.015,
  );

  // 8. debt_leverage flag + debt = 24.9 + bankruptCount = 0 -> NO bonus
  const flagTooLow = evaluateVictory(
    makeBaseState({ flags: new Set(['debt_leverage']), cumulativeDebt: 24.9, bankruptCount: 0 }),
    acc,
    makeBaseCardMods(),
    geo,
  );
  assert.equal(flagTooLow.axisScores.economic, base0.axisScores.economic);

  // 9. debt_leverage waives debt penalty even at debt = 180
  const flagHighDebt = evaluateVictory(
    makeBaseState({ flags: new Set(['debt_leverage']), cumulativeDebt: 180, bondsIssued: 0 }),
    acc,
    makeBaseCardMods(),
    geo,
  );
  assert.equal(flagHighDebt.axisScores.economic, flagDebt25.axisScores.economic);
});

test('checkPlayerSingularityUnlock enforces year>=2036, science>=4 guard, lane channels, legendary flags, and global slot exclusivity', () => {
  const openGeo = makeBaseGeo();

  // Blocked before 2036 even with everything maxed + agi_ready
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2035, tech: 150, techLevels: { ai: 5, fusion: 5 }, flags: new Set(['agi_ready']) }),
      openGeo,
      makeBaseCardMods({ axisPickCounts: { science: 6 }, laneCounts: { compute: 5 } }),
    ),
    null,
  );

  // Blocked when dead
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2050, dead: true, tech: 150, flags: new Set(['agi_ready']) }),
      openGeo,
      makeBaseCardMods({ axisPickCounts: { science: 6 } }),
    ),
    null,
  );

  // CRITICAL: science < 4 blocks tech-level and lane-count channels for BOTH agi & superhuman
  const sci3Mods = makeBaseCardMods({ axisPickCounts: { science: 3 }, laneCounts: { compute: 5, biotech: 5 } });
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2050, tech: 160, techLevels: { ai: 5, fusion: 5, biotech: 5, robotics: 5 } }),
      openGeo,
      sci3Mods,
    ),
    null,
  );

  // AGI tech channel unlocked at sciPicks === 4, ai>=3, fusion>=2, tech>=116
  const sci4Mods = makeBaseCardMods({ axisPickCounts: { science: 4 } });
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2036, tech: 116, techLevels: { ai: 3, fusion: 2 } }),
      openGeo,
      sci4Mods,
    ),
    'agi',
  );
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2036, tech: 115.9, techLevels: { ai: 3, fusion: 2 } }),
      openGeo,
      sci4Mods,
    ),
    null,
  );

  // AGI compute lane channel unlocked at compute>=4, tech>=122 (116+6)
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2045, tech: 121.9 }),
      openGeo,
      makeBaseCardMods({ axisPickCounts: { science: 4 }, laneCounts: { compute: 4 } }),
    ),
    null,
  );
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2045, tech: 122 }),
      openGeo,
      makeBaseCardMods({ axisPickCounts: { science: 4 }, laneCounts: { compute: 4 } }),
    ),
    'agi',
  );

  // Superhuman tech channel unlocked at biotech>=3, robotics>=2, tech>=116
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2045, tech: 116, techLevels: { biotech: 3, robotics: 2 } }),
      openGeo,
      sci4Mods,
    ),
    'superhuman',
  );

  // Superhuman biotech lane channel unlocked at biotech>=4, tech>=120 (116+4)
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2045, tech: 119.9 }),
      openGeo,
      makeBaseCardMods({ axisPickCounts: { science: 4 }, laneCounts: { biotech: 4 } }),
    ),
    null,
  );
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2045, tech: 120 }),
      openGeo,
      makeBaseCardMods({ axisPickCounts: { science: 4 }, laneCounts: { biotech: 4 } }),
    ),
    'superhuman',
  );

  // Legendary flags bypass sciPicks >= 4 at tech >= 108 (116-8)
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2040, tech: 108, flags: new Set(['agi_ready']) }),
      openGeo,
      makeBaseCardMods({ axisPickCounts: { science: 1 } }),
    ),
    'agi',
  );
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2040, tech: 107.9, flags: new Set(['agi_ready']) }),
      openGeo,
      makeBaseCardMods({ axisPickCounts: { science: 1 } }),
    ),
    null,
  );
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2040, tech: 108, flags: new Set(['superhuman_ready']) }),
      openGeo,
      makeBaseCardMods({ axisPickCounts: { science: 0 } }),
    ),
    'superhuman',
  );

  // Global slot claimed: skips AGI, falls through to Superhuman, then null when both claimed
  const agiTakenGeo = makeBaseGeo({ singularityAgi: 'CHN' });
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2060, tech: 130, techLevels: { ai: 4, fusion: 3, biotech: 3, robotics: 2 } }),
      agiTakenGeo,
      sci4Mods,
    ),
    'superhuman',
  );
  const bothTakenGeo = makeBaseGeo({ singularityAgi: 'CHN', singularitySuperhuman: 'USA' });
  assert.equal(
    checkPlayerSingularityUnlock(
      makeBaseState({ year: 2060, tech: 130, flags: new Set(['agi_ready', 'superhuman_ready']) }),
      bothTakenGeo,
      sci4Mods,
    ),
    null,
  );
});

test('3rd global singularity star_ark grants +15 vs +6 sciBase, +1.5 overall bonus, and star_pioneer ending', () => {
  const stWithArk = makeBaseState({ iso3: 'JPN', tech: 100, wonders: new Set(['star_ark']) });
  const stNoArk = makeBaseState({ iso3: 'JPN', tech: 100, wonders: new Set() });
  const acc = makeBaseAcc({ techExcessSum: 1000 });
  const mods = makeBaseCardMods({ axisPickCounts: { science: 4 } });
  const sciMult = (1 + 4 * SC.AFFINITY_PER_PICK) * SC.AXIS_SCALE.science;

  const repHolder = evaluateVictory(stWithArk, acc, mods, makeBaseGeo({ singularityStarArk: 'JPN' }));
  const repRunnerUp = evaluateVictory(stWithArk, acc, mods, makeBaseGeo({ singularityStarArk: 'USA' }));
  const repNone = evaluateVictory(stNoArk, acc, mods, makeBaseGeo({ singularityStarArk: null }));

  // +15 vs +6 difference = +9 sciBase
  assert.ok(Math.abs((repHolder.axisScores.science - repRunnerUp.axisScores.science) - 9.0 * sciMult) <= 0.015);
  // Runner-up vs no wonder = +4.5 wonder + +6.0 star_ark = +10.5 sciBase
  assert.ok(Math.abs((repRunnerUp.axisScores.science - repNone.axisScores.science) - 10.5 * sciMult) <= 0.015);

  // Legacy ending star_pioneer ONLY for global first holder
  assert.equal(repHolder.legacyEndingId, 'star_pioneer');
  assert.notEqual(repRunnerUp.legacyEndingId, 'star_pioneer');

  // Verify +1.5 overall singularity bonus when holding star_ark (with domination leading so top1 doesn't move)
  const domState = makeBaseState({
    iso3: 'JPN',
    army: 95,
    navy: 95,
    hasNukes: true,
    powerRank: 1,
    wonders: new Set(['star_ark']),
  });
  const domAcc = makeBaseAcc({ milProjSum: 9500, vassalYears: 400, peakVassals: 8, peakSphereGdpShare: 0.4, puppetsWonWar: 6 });
  const domMods = makeBaseCardMods({ axisPickCounts: { domination: 8 } });
  const domNoStar = evaluateVictory(domState, domAcc, domMods, makeBaseGeo({ singularityStarArk: 'USA' }));
  const domWithStar = evaluateVictory(domState, domAcc, domMods, makeBaseGeo({ singularityStarArk: 'JPN' }));
  // Check top2 science diff + 1.5 singularity bonus
  const expectedSciDelta = domWithStar.axisScores.science - domNoStar.axisScores.science;
  const expectedOverallDelta =
    (SC.OVERALL_WEIGHTS[1] * expectedSciDelta - SC.SPECIALIZATION_BONUS_MULT * expectedSciDelta + SC.SINGULARITY_OVERALL_BONUS)
    * SC.OVERALL_RAW_SCALE;
  assert.ok(Math.abs((domWithStar.rawOverall - domNoStar.rawOverall) - expectedOverallDelta) <= 0.02);
});

test('collapse handling maps nuked/submerged/dissolved, never returns annexed, and caps death grade (D<=2025, C>=2026)', () => {
  const highMods = makeBaseCardMods({
    axisPickCounts: { science: 8 },
    totalStacks: 14, // +30 synBonus so rawOverall is high even after death penalty
  });
  const highAcc = makeBaseAcc({ techExcessSum: 3600 });

  for (const [reason, expected] of [
    ['nuked', 'nuked'],
    ['submerged', 'submerged'],
    ['dissolved', 'dissolved'],
    ['annexed', 'dissolved'],
    [null, 'dissolved'],
  ]) {
    const rep = evaluateVictory(
      makeBaseState({ year: 2080, dead: true, deathReason: reason, tech: 190 }),
      highAcc,
      highMods,
      makeBaseGeo({ playerBlocId: 'us_bloc', playerBlocRank: 1, isBlocLeader: true, blocMemberCount: 20, blocCohesion: 90 }),
    );
    assert.equal(rep.primaryVictory, 'collapse');
    assert.equal(rep.blocVictory, false);
    assert.equal(rep.blocVictoryRole, 'none');
    assert.equal(rep.legacyEndingId, expected);
    assert.equal(rep.grade, 'C');
    assertValidEndingId(rep.legacyEndingId);
  }

  const earlyDeath = evaluateVictory(
    makeBaseState({ year: 2025, dead: true, deathReason: 'dissolved', tech: 190 }),
    highAcc,
    highMods,
    makeBaseGeo(),
  );
  assert.equal(earlyDeath.grade, 'D');
  assert.equal(earlyDeath.primaryVictory, 'collapse');
});

test('all 28 active legacy endings exist in js/data/endings.js (29 total minus annexed) and are reachable', () => {
  assert.equal(ENDINGS.length, 29);

  const scenarios = [
    ['nuked', makeBaseState({ dead: true, deathReason: 'nuked' }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['submerged', makeBaseState({ dead: true, deathReason: 'submerged' }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['dissolved', makeBaseState({ dead: true, deathReason: 'dissolved' }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['star_pioneer', makeBaseState({ iso3: 'USA' }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo({ singularityStarArk: 'USA' })],
    ['superhuman_island', makeBaseState({ iso3: 'SGP', powerRank: 20 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo({ singularitySuperhuman: 'SGP' })],
    ['agi_hegemon', makeBaseState({ iso3: 'USA' }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo({ singularityAgi: 'USA' })],
    ['cloud_republic', makeBaseState({ seaLevelRisk: true, flags: new Set(['cloud_nation']) }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['century_superpower', makeBaseState({ powerRank: 1, stability: 50 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['nuclear_deterrence_empire', makeBaseState({ hasNukes: true, military: 80, liberty: 30 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['shadow_kleptocracy', makeBaseState({ swissFund: 90 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['cyber_dystopia_censor', makeBaseState({ liberty: 20, stability: 45, tech: 65 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['iron_conqueror', makeBaseState(), makeBaseAcc({ peakVassals: 4 }), makeBaseCardMods(), makeBaseGeo()],
    ['mini_juggernaut', makeBaseState({ initPop: 4_000_000, prosperityRank: 10 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    [
      'small_rich_paradise',
      makeBaseState({ initPop: 10_000_000, prosperityRank: 25, happiness: 70, ecology: 70 }),
      makeBaseAcc({ happinessSum: 7500, ecologySum: 7500, leSum: 8000 }),
      makeBaseCardMods({ axisPickCounts: { utopia: 4 } }),
      makeBaseGeo(),
    ],
    ['iou_perpetual', makeBaseState({ bankruptCount: 2 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['tax_haven_monarch', makeBaseState({ swissFund: 55 }), makeBaseAcc({ monarchyYears: 25 }), makeBaseCardMods(), makeBaseGeo()],
    ['oligarch_shareholder_state', makeBaseState({ economy: 60, happiness: 55 }), makeBaseAcc({ oligarchyYears: 25 }), makeBaseCardMods(), makeBaseGeo()],
    ['financial_magician', makeBaseState({ economy: 55, treasury: 40, flags: new Set(['money_printer']) }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['fusion_utopia', makeBaseState({ techLevels: { fusion: 3 }, ecology: 60, economy: 60 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['orbital_ascension', makeBaseState({ techLevels: { space: 3 }, prestige: 65 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['immortal_aristocracy', makeBaseState({ techLevels: { biotech: 3 }, le: 88 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['cyber_deity', makeBaseState({ techLevels: { ai: 3 }, happiness: 68 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['commune_dreamer', makeBaseState({ happiness: 62 }), makeBaseAcc({ communeYears: 25 }), makeBaseCardMods(), makeBaseGeo()],
    ['green_ark_guardian', makeBaseState({ ecology: 80, happiness: 65, economy: 50 }), makeBaseAcc({ ecoHighYears: 15 }), makeBaseCardMods(), makeBaseGeo()],
    ['diplomatic_grand_mediator', makeBaseState({ prestige: 80, warsFought: 0, stability: 65 }), makeBaseAcc({ allyBlocYears: 12 }), makeBaseCardMods(), makeBaseGeo()],
    ['chill_island_watcher', makeBaseState({ warsFought: 0, bankruptCount: 0 }), makeBaseAcc({ neutralYears: 30 }), makeBaseCardMods(), makeBaseGeo()],
    ['turbulent_survivor', makeBaseState({ stability: 30 }), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo()],
    ['ordinary_century', makeBaseState({ warsFought: 1, stability: 55, happiness: 55 }), makeBaseAcc({ neutralYears: 5 }), makeBaseCardMods(), makeBaseGeo()],
  ];

  const seen = new Set();
  for (const [expectedId, st, acc, mods, geo] of scenarios) {
    const rep = evaluateVictory(st, acc, mods, geo);
    assertValidEndingId(rep.legacyEndingId);
    assert.equal(rep.legacyEndingId, expectedId, `Expected ${expectedId}, got ${rep.legacyEndingId}`);
    assert.ok(rep.subBadges.length <= 2);
    for (const badge of rep.subBadges) {
      assertValidEndingId(badge);
      assert.notEqual(badge, rep.legacyEndingId);
      assert.notEqual(badge, 'ordinary_century');
    }
    seen.add(rep.legacyEndingId);
  }

  assert.equal(seen.size, 28);
  assert.equal(seen.has('annexed'), false);
  const allMinusAnnexed = new Set([...VALID_ENDING_IDS].filter((id) => id !== 'annexed'));
  assert.deepEqual(seen, allMinusAnnexed);
});

test('primaryVictory axis preference selects matching strong legacy ending and fills up to 2 subBadges', () => {
  // Both century_superpower (domination/diplomatic/bloc) and fusion_utopia (science/economic/utopia) match.
  // With primaryVictory === 'science', fusion_utopia is preferred over century_superpower!
  const rep = evaluateVictory(
    makeBaseState({
      powerRank: 1,
      stability: 70,
      tech: 185,
      ecology: 70,
      economy: 70,
      happiness: 72,
      techLevels: { fusion: 3, ai: 3, space: 2 },
      wonders: new Set(['artificial_sun']),
    }),
    makeBaseAcc({ techExcessSum: 3200 }),
    makeBaseCardMods({ axisPickCounts: { science: 8 } }),
    makeBaseGeo(),
  );
  assert.equal(rep.primaryVictory, 'science');
  assert.equal(rep.legacyEndingId, 'fusion_utopia');
  assert.equal(rep.subBadges.length, 2);
  assert.equal(rep.subBadges[0], 'century_superpower');
  assert.equal(rep.subBadges[1], 'cyber_deity');
});

test('small nation boundary check: shadow_kleptocracy coup branch and deep_sea_dome cloud_republic branch work', () => {
  const coupRep = evaluateVictory(
    makeBaseState({ swissFund: 40 }),
    makeBaseAcc({ coupsSucceeded: 4, puppetsWonWar: 2 }),
    makeBaseCardMods(),
    makeBaseGeo(),
  );
  assert.equal(coupRep.legacyEndingId, 'shadow_kleptocracy');

  const domeRep = evaluateVictory(
    makeBaseState({ seaLevelRisk: true, wonders: new Set(['deep_sea_dome']) }),
    makeBaseAcc(),
    makeBaseCardMods(),
    makeBaseGeo(),
  );
  assert.equal(domeRep.legacyEndingId, 'cloud_republic');
});

test('score fallback, margin overrides, lexicographical tie-break, and bit-exact sim/scoring.py snapshot match', () => {
  // 1. top1 < 20 => 'score' fallback
  const lowRep = evaluateVictory(makeBaseState(), makeBaseAcc(), makeBaseCardMods(), makeBaseGeo());
  assert.ok(lowRep.axisScores[lowRep.leadingAxis] < SC.VICTORY_SPECIALIZED_MIN);
  assert.equal(lowRep.primaryVictory, 'score');

  // 2. 20 <= top1 < 30 with top1 - top2 < 0.6 => 'score' fallback (unless blocVictory)
  const zeroAcc = makeBaseAcc({
    prestigeSum: 3000,
    happinessSum: 3800,
    leSum: 5800,
    ecologySum: 3800,
    libertySum: 2800,
  });
  const nearTieMid = evaluateVictory(
    makeBaseState({
      prestige: 30,
      tech: 40,
      sinkBonusByAxis: {
        science: 25.0 / SC.AXIS_SCALE.science,
        utopia: 24.7 / SC.AXIS_SCALE.utopia,
      },
    }),
    zeroAcc,
    makeBaseCardMods(),
    makeBaseGeo(),
  );
  const midGap = Math.abs(nearTieMid.axisScores.science - nearTieMid.axisScores.utopia);
  assert.ok(nearTieMid.axisScores[nearTieMid.leadingAxis] >= 20 && nearTieMid.axisScores[nearTieMid.leadingAxis] < 30);
  assert.ok(midGap < SC.VICTORY_LEAD_MARGIN, `Expected midGap < 0.6, got ${midGap}`);
  assert.equal(nearTieMid.primaryVictory, 'score');

  // 3. top1 >= 30 with exact tie (gap = 0) => picks lexicographically first axis ('diplomatic' before 'science')
  const exactTieHigh = evaluateVictory(
    makeBaseState({
      prestige: 30,
      tech: 40,
      sinkBonusByAxis: {
        diplomatic: 35.0 / SC.AXIS_SCALE.diplomatic,
        science: 35.0 / SC.AXIS_SCALE.science,
      },
    }),
    zeroAcc,
    makeBaseCardMods(),
    makeBaseGeo(),
  );
  assert.equal(exactTieHigh.axisScores.diplomatic, exactTieHigh.axisScores.science);
  assert.ok(exactTieHigh.axisScores.diplomatic >= SC.VICTORY_SPECIALIZED_MIN + 10);
  assert.equal(exactTieHigh.leadingAxis, 'diplomatic');
  assert.equal(exactTieHigh.primaryVictory, 'diplomatic');

  // 4. Bit-exact cross-checked snapshot vs Python sim/scoring.py:evaluate_5axis_victory
  const snapAcc = makeBaseAcc({
    years: 100,
    techExcessSum: 2910.5,
    milProjSum: 5210.0,
    vassalYears: 64.0,
    peakVassals: 3,
    peakSphereGdpShare: 0.14,
    coupsSucceeded: 1,
    puppetsWonWar: 0,
    econSum: 7650.0,
    fiscalSpentSum: 980.0,
    prestigeSum: 7920.0,
    blocLeaderYears: 12,
    blocGdpShareSum: 25.4,
    peaceYears: 84,
    mediations: 4,
    happinessSum: 7200.0,
    leSum: 8900.0,
    ecologySum: 7100.0,
    libertySum: 8200.0,
    ecoHighYears: 28,
    prospTop30Years: 85,
    vassalizedYears: 0,
  });
  const snapRep = evaluateVictory(
    makeBaseState({
      iso3: 'JPN',
      initPop: 126_000_000,
      pop: 95_000_000,
      initGdp: 4.8e12,
      gdp: 22.5e12,
      initGdpPpp: 38_000,
      gdpPpp: 22.5e12 / 95_000_000,
      tech: 187.4,
      economy: 82.3,
      happiness: 76.1,
      liberty: 84.0,
      stability: 79.5,
      military: 58.2,
      army: 48.0,
      navy: 77.5,
      prestige: 88.2,
      ecology: 74.0,
      le: 94.5,
      treasury: 245.6,
      cumulativeDebt: 42.0,
      wonders: new Set(['star_ark', 'artificial_sun']),
      flags: new Set(['ubi']),
      techLevels: { ai: 4, fusion: 3, space: 2, biotech: 2, robotics: 1, interstellar: 2 },
      swissFund: 12.0,
      secretLedger: ['entry1'],
      powerRank: 3,
      prosperityRank: 4,
      warsFought: 1,
      sinkBonusByAxis: { science: 4.2, economic: 1.4 },
      policies: { budgetFocus: 'balanced', diploStance: 'ally_bloc', regimeTrack: 'parliament' },
    }),
    snapAcc,
    makeBaseCardMods({
      axisPickCounts: { science: 7, domination: 1, economic: 3, diplomatic: 2, utopia: 4 },
      laneCounts: { bloc: 2, diplo_ops: 1 },
      totalStacks: 11,
      synAxisBonus: { science: 6.5, utopia: 2.0, bloc: 1.5 },
    }),
    makeBaseGeo({
      singularityAgi: 'JPN',
      singularitySuperhuman: 'JPN',
      singularityStarArk: 'JPN',
      currentVassals: 2,
      playerBlocId: 'us_bloc',
      playerBlocRank: 2,
      isBlocLeader: false,
      blocMemberCount: 26,
      blocCohesion: 72.4,
      playerBlocGdpShare: 0.27,
      nuclearWinter: 6.0,
    }),
  );
  assert.equal(snapRep.primaryVictory, 'science');
  assert.equal(snapRep.overallScore, 83);
  assert.equal(snapRep.rawOverall, 82.88);
  assert.equal(snapRep.grade, 'A');
  assert.equal(snapRep.synBonus, 16.8);
  assert.equal(snapRep.legacyEndingId, 'star_pioneer');
  assert.deepEqual([...snapRep.subBadges], ['superhuman_island', 'agi_hegemon']);
});

function makeEndingBaseState(overrides = {}) {
  return makeBaseState({
    iso3: 'FRA',
    initPop: 60_000_000,
    pop: 62_000_000,
    gdp: 3_000_000_000_000,
    le: 80,
    year: 2050,
    treasury: 40,
    cumulativeDebt: 20,
    swissFund: 10,
    economy: 55,
    happiness: 55,
    liberty: 60,
    stability: 60,
    tech: 55,
    military: 50,
    prestige: 55,
    ecology: 55,
    ...overrides,
  });
}

test('bridges evaluateEnding to evaluateVictory, attaches victoryReport, and never emits annexed', () => {
  assert.equal(BOTTOM_50_POP_ISO3.size, 50);

  const annexedAttempt = evaluateEnding(makeEndingBaseState({ dead: true, deathReason: 'annexed' }), {});
  assert.equal(annexedAttempt.id, 'dissolved');
  assert.ok(annexedAttempt.victoryReport && typeof annexedAttempt.victoryReport === 'object');
  assert.equal(annexedAttempt.victoryReport.legacyEndingId, 'dissolved');
  assert.equal('shadow' in annexedAttempt.victoryReport.axisScores, false);

  const miniHit = evaluateEnding(
    makeEndingBaseState({ iso3: 'TUV', initPop: 9544, tech: 70 }),
    { prosperityRanks: ['SGP', 'NOR', 'TUV', 'CHE', 'LUX'], powerRanks: ['USA', 'CHN'] },
  );
  assert.equal(miniHit.id, 'mini_juggernaut');
  assert.ok(miniHit.victoryReport.overallScore >= 0 && miniHit.victoryReport.overallScore <= 100);

  assert.equal(isBottom50Pop({ iso3: 'SGP', initPop: 4_027_887 }, {}), false);
  const sgpRich = evaluateEnding(
    makeEndingBaseState({ iso3: 'SGP', initPop: 4_027_887, happiness: 80 }),
    { prosperityRank: 2, powerRank: 35 },
  );
  assert.notEqual(sgpRich.id, 'mini_juggernaut');
  assert.equal(sgpRich.id, 'small_rich_paradise');

  const largeNotMini = evaluateEnding(
    makeEndingBaseState({ iso3: 'FRA', initPop: 60_000_000, happiness: 80 }),
    { prosperityRank: 2, powerRank: 35 },
  );
  assert.notEqual(largeNotMini.id, 'mini_juggernaut');

  const superIsland = evaluateEnding(
    makeEndingBaseState({
      iso3: 'ISL',
      initPop: 281_205,
      singularityTrack: 'superhuman',
      singularityMult: 4,
    }),
    { powerRank: 18, prosperityRank: 12, singularityHolders: { agi: null, superhuman: 'ISL' } },
  );
  assert.equal(superIsland.id, 'superhuman_island');

  const starWin = evaluateEnding(
    makeEndingBaseState({ iso3: 'FRA', wonders: new Set(['star_ark']), tech: 165, stability: 75 }),
    { powerRank: 1, singularityHolders: { agi: null, superhuman: null, starArk: 'FRA' } },
  );
  assert.equal(starWin.id, 'star_pioneer');
  const starRunner = evaluateEnding(
    makeEndingBaseState({ iso3: 'FRA', wonders: new Set(['star_ark']), tech: 165, stability: 75 }),
    { powerRank: 1, singularityHolders: { agi: null, superhuman: null, starArk: 'USA' } },
  );
  assert.notEqual(starRunner.id, 'star_pioneer');
  assert.equal(starRunner.id, 'century_superpower');

  const nullEnding = evaluateEnding(null, null);
  assert.equal(nullEnding.id, 'ordinary_century');
  assert.deepEqual(nullEnding.subBadges, []);
});

test('reaches core collapse, singularity, hegemon, satire, and fallback endings cleanly with <= 2 subBadges', () => {
  const scenarios = [
    ['nuked', makeEndingBaseState({ dead: true, deathReason: 'nuked', wonders: new Set(['star_ark']) }), {}],
    ['submerged', makeEndingBaseState({ dead: true, deathReason: 'submerged', iso3: 'TUV', initPop: 9544 }), {}],
    ['dissolved', makeEndingBaseState({ dead: true, deathReason: 'dissolved' }), {}],
    ['star_pioneer', makeEndingBaseState({ iso3: 'FRA', wonders: new Set(['star_ark']), tech: 150 }), { powerRank: 1, singularityHolders: { starArk: 'FRA' } }],
    ['superhuman_island', makeEndingBaseState({ iso3: 'MLT', initPop: 390_000, singularityTrack: 'superhuman', singularityMult: 4 }), { powerRank: 15, singularityHolders: { superhuman: 'MLT' } }],
    ['agi_hegemon', makeEndingBaseState({ iso3: 'USA', initPop: 282_000_000, singularityTrack: 'agi', singularityMult: 4 }), { powerRank: 2, singularityHolders: { agi: 'USA' } }],
    ['cloud_republic', makeEndingBaseState({ iso3: 'TUV', initPop: 9544, seaLevelRisk: true, flags: new Set(['cloud_nation']) }), { prosperityRank: 40, powerRank: 150 }],
    ['century_superpower', makeEndingBaseState({ stability: 70 }), { powerRank: 1, prosperityRank: 15 }],
    ['iou_perpetual', makeEndingBaseState({ bankruptCount: 3, cumulativeDebt: 220 }), { powerRank: 70, prosperityRank: 90 }],
    ['cyber_deity', makeEndingBaseState({ wonders: new Set(['ai_overlord']), happiness: 85, tech: 92, warsFought: 1 }), { powerRank: 12 }],
    ['immortal_aristocracy', makeEndingBaseState({ wonders: new Set(['immortality']), le: 95, happiness: 60, tech: 92, warsFought: 1 }), { powerRank: 14 }],
    ['orbital_ascension', makeEndingBaseState({ wonders: new Set(['space_elevator']), prestige: 80, tech: 92, warsFought: 1 }), { powerRank: 15 }],
    ['fusion_utopia', makeEndingBaseState({ techLevels: { ai: 1, robotics: 1, biotech: 1, fusion: 4, space: 1, interstellar: 0 }, ecology: 75, economy: 75, tech: 98, warsFought: 1 }), { powerRank: 25 }],
    ['commune_dreamer', makeEndingBaseState({ policies: { budgetFocus: 'welfare', diploStance: 'neutral', regimeTrack: 'commune' }, happiness: 68, warsFought: 1, victoryAcc: { years: 100, communeYears: 40 } }), { powerRank: 65, prosperityRank: 55 }],
    ['ordinary_century', makeEndingBaseState({ warsFought: 1, bankruptCount: 0, stability: 55, happiness: 55, policies: { budgetFocus: 'balanced', diploStance: 'ally_bloc', regimeTrack: 'parliament' } }), { powerRank: 60, prosperityRank: 60 }],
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
