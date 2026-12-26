import test from 'node:test';
import assert from 'node:assert/strict';

import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { SIM_BALANCE, SIM_BLOCS, GEO_LINKS } from '../js/data/sim_design.js';
import { SINK_WONDERS } from '../js/data/cards_112.js';
import { makeRng } from '../js/rng.js';
import {
  getWorldGeo,
  initNavyArmyIntel,
  initGeoWorld,
  rebuildVassalLists,
  wouldCreateCycle,
  setVassal,
  releaseVassal,
  hasCoastalAccess,
  getNavyReachable,
  getArmyReachable,
  getMilitaryReachable,
  isSameBlocOrVassal,
  computeFreeVassalSlots,
  computeSphereGdp,
  computeVassalTributeAndOverext,
  computeNationPowerV39,
  previewCoupProb,
  previewStrikeProb,
  foundNewBloc,
  refreshBlocRankings,
  stepAiGeopoliticsYear,
  canExecuteStrategicAction,
  executeStrategicAction,
  serializeGeoState,
  restoreGeoState,
} from '../js/engine/geopolitics.js';

function makePlayerState(geoState, iso3, overrides = {}) {
  const geo = getWorldGeo();
  const idx = geo.idxByIso3[iso3];
  const n = geoState.nations[idx];
  return {
    iso3,
    year: geoState.year ?? 2020,
    treasury: 100,
    pc: 10,
    swissFund: 20,
    cumulativeDebt: 0,
    gdp: n.gdp,
    pop: n.pop,
    le: n.le,
    economy: n.economy,
    happiness: n.happiness,
    liberty: n.liberty,
    stability: n.stability,
    tech: n.tech,
    military: n.military,
    army: n.army,
    navy: n.navy,
    intel: n.intel,
    prestige: n.prestige,
    ecology: n.ecology,
    hasNukes: n.hasNukes,
    wonders: new Set(),
    activeProject: null,
    flags: new Set(),
    secretLedger: [],
    picksByPillar: { tech: 0, secret: 0, domestic: 0, diplomacy: 0 },
    actionCooldownUntil: 0,
    swissCooldownUntil: 0,
    bondCooldownUntil: 0,
    sinkCooldownUntil: 0,
    bondsIssued: 0,
    sinkUses: 0,
    sinkBonusByAxis: {},
    customBlocFounded: false,
    dead: false,
    deathReason: null,
    victoryAcc: {
      fiscalSpentSum: 0,
      era3SpentSum: 0,
      era3InflowSum: 0,
      mediations: 0,
      puppetsWonWar: 0,
      coupsSucceeded: 0,
    },
    ...overrides,
  };
}

function makeFixedRng(fixedValue = 0.0) {
  return {
    next: () => fixedValue,
    int: (min, max) => (max <= min ? min : min + Math.floor(fixedValue * (max - min))),
    float: (min, max) => min + fixedValue * (max - min),
    chance: (p) => fixedValue < p,
    pick: (arr) => arr[0],
  };
}

test('getWorldGeo builds frozen 193-nation graph with exact masks and 67 extra land links', () => {
  const geo = getWorldGeo();
  assert.strictEqual(geo, getWorldGeo(), 'getWorldGeo should return memoized singleton');
  assert.ok(Object.isFrozen(geo));
  assert.ok(Object.isFrozen(geo.countries));
  assert.ok(Object.isFrozen(geo.landNeighbors));
  assert.ok(Object.isFrozen(geo.coastalIndices));
  assert.ok(Object.isFrozen(geo.distMatrix));

  assert.equal(geo.countries.length, 193);
  assert.equal(GEO_LINKS.extraLandLinks.length, 67);

  const landlockedCount = geo.countries.filter((c) => c.isLandlocked).length;
  const islandCount = geo.countries.filter((c) => c.isIsland).length;
  assert.equal(landlockedCount, 43);
  assert.equal(islandCount, 47);
  assert.equal(geo.coastalIndices.length, 150);

  // Land graph symmetry, island exclusion, oceania exclusion, no Europe<->Africa direct edges
  for (const c of geo.countries) {
    const nbs = geo.landNeighbors[c.idx];
    if (c.isIsland || c.supercontinent === 'oceania') {
      assert.equal(nbs.length, 0, `${c.iso3} should have no land neighbors`);
      continue;
    }
    assert.ok(nbs.length >= 2, `Continental ${c.iso3} should have at least 2 land neighbors`);
    for (const nb of nbs) {
      assert.ok(geo.landNeighbors[nb].includes(c.idx), `Asymmetric edge ${c.iso3} <-> ${geo.countries[nb].iso3}`);
      const pair = new Set([c.continent, geo.countries[nb].continent]);
      const isExplicit = GEO_LINKS.extraLandLinks.some(
        ([a, b]) => (a === c.iso3 && b === geo.countries[nb].iso3) || (b === c.iso3 && a === geo.countries[nb].iso3),
      );
      if (!isExplicit) {
        assert.ok(!(pair.has('europe') && pair.has('africa')), `Unexpected Med edge ${c.iso3}-${geo.countries[nb].iso3}`);
      }
    }
  }

  // Every non-island pair in GEO_LINKS.extraLandLinks must be connected symmetrically
  for (const [a, b] of GEO_LINKS.extraLandLinks) {
    const ia = geo.idxByIso3[a];
    const ib = geo.idxByIso3[b];
    assert.notEqual(ia, undefined, `Missing ${a}`);
    assert.notEqual(ib, undefined, `Missing ${b}`);
    if (!geo.countries[ia].isIsland && !geo.countries[ib].isIsland) {
      assert.ok(geo.landNeighbors[ia].includes(ib), `Missing extra link ${a}->${b}`);
      assert.ok(geo.landNeighbors[ib].includes(ia), `Missing extra link ${b}->${a}`);
    }
  }
});

test('initNavyArmyIntel matches sim/geopolitics.py:229 baseline & geographic rules', () => {
  const geo = getWorldGeo();
  const usa = initNavyArmyIntel(COUNTRIES_193[geo.idxByIso3.USA]);
  assert.ok(usa.navy >= 94);
  assert.ok(usa.army >= 88);
  assert.ok(usa.intel >= 12 && usa.intel <= 92);

  const che = initNavyArmyIntel(geo.byIso3.CHE);
  assert.equal(che.navy, 0, 'Landlocked CHE must start with navy=0');
  assert.ok(che.army >= 10 && che.army <= 96);

  const gbr = initNavyArmyIntel(geo.byIso3.GBR);
  assert.ok(gbr.navy >= 68);

  const rus = initNavyArmyIntel(geo.byIso3.RUS);
  assert.ok(rus.army >= 84 && rus.navy >= 60);

  const chn = initNavyArmyIntel(geo.byIso3.CHN);
  assert.ok(chn.army >= 82 && chn.navy >= 56);

  const ind = initNavyArmyIntel(geo.byIso3.IND);
  assert.ok(ind.army >= 76 && ind.navy >= 52);
});

test('initGeoWorld sets up 5 historical baseline blocs with 77 assigned + 116 non-aligned', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(42));

  assert.equal(world.nations.length, 193);
  assert.equal(world.blocOrder.length, 5);
  assert.equal(world.singularityStarArk, null);
  assert.equal(world.nextCustomBlocSeq, 1);
  assert.equal(world.blocRank1Changes, 0);
  assert.equal(world.customBlocsCreated, 0);
  assert.equal(world.warsThisYear, 0);
  assert.equal(world.coupsThisYear, 0);
  assert.equal(world.prevRank1BlocId, world.blocOrder[0]);

  for (const id of ['us_bloc', 'eu_bloc', 'ru_bloc', 'cn_bloc', 'in_bloc']) {
    assert.ok(world.blocs[id]?.active, `Expected ${id} active`);
    assert.equal(world.blocs[id].isCustom, false);
  }

  const assigned = world.nations.filter((n) => n.blocId !== null).length;
  const nonAligned = world.nations.filter((n) => n.blocId === null).length;
  assert.equal(assigned, 77);
  assert.equal(nonAligned, 116);

  // Spot check initial vassal ARM -> RUS in ru_bloc and non-aligned SGP
  const arm = world.nations[geo.idxByIso3.ARM];
  const rus = world.nations[geo.idxByIso3.RUS];
  const sgp = world.nations[geo.idxByIso3.SGP];
  assert.equal(arm.blocId, 'ru_bloc');
  assert.equal(arm.overlordIdx, rus.idx);
  assert.ok(world.vassalsOf[rus.idx].includes(arm.idx));
  assert.equal(sgp.blocId, null);
  assert.equal(sgp.overlordIdx, -1);

  // Ensure initial vassal total matches SIM_BLOCS
  const expectedVassals = SIM_BLOCS.reduce((sum, b) => sum + b.initial_vassals.length, 0);
  const actualVassals = world.nations.filter((n) => n.overlordIdx >= 0).length;
  assert.equal(actualVassals, expectedVassals);
});

test('Review Focus #3: strict contiguous army BFS never jumps ocean via overseas coup puppet', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(11));

  // RUS starts with NIC (Central America) as an overseas initial vassal
  const rusIdx = geo.idxByIso3.RUS;
  const hndIdx = geo.idxByIso3.HND;
  const criIdx = geo.idxByIso3.CRI;
  const rusArmy = getArmyReachable(world, rusIdx);
  assert.ok(!rusArmy.has(hndIdx), 'RUS must NOT jump ocean via NIC to reach HND');
  assert.ok(!rusArmy.has(criIdx), 'RUS must NOT jump ocean via NIC to reach CRI');

  // Landlocked CHE acquires overseas continental puppet BRA & island puppet JPN via covert coup
  const cheIdx = geo.idxByIso3.CHE;
  const braIdx = geo.idxByIso3.BRA;
  const argIdx = geo.idxByIso3.ARG;
  const jpnIdx = geo.idxByIso3.JPN;
  assert.equal(setVassal(world, cheIdx, braIdx, 65), true);
  assert.equal(setVassal(world, cheIdx, jpnIdx, 65), true);
  world.nations[cheIdx].army = 85;
  const cheArmy = getArmyReachable(world, cheIdx, 1);
  assert.ok(!cheArmy.has(argIdx), 'CHE must NOT project army into ARG via overseas puppet BRA');
  assert.ok(!cheArmy.has(jpnIdx), 'Island JPN must NOT be in army reach');

  // Island nation GBR with continental puppet FRA still has ZERO army reach under strict contiguity
  const gbrIdx = geo.idxByIso3.GBR;
  const fraIdx = geo.idxByIso3.FRA;
  const espIdx = geo.idxByIso3.ESP;
  assert.equal(setVassal(world, gbrIdx, fraIdx, 65), true);
  const gbrArmy = getArmyReachable(world, gbrIdx, 2);
  assert.equal(gbrArmy.size, 0, 'Island nation cannot project contiguous land army');
  assert.ok(!gbrArmy.has(espIdx));

  // Genuine contiguous land vassal chain DOES extend army reach (ARM -> IRN -> PAK)
  const armIdx = geo.idxByIso3.ARM;
  const irnIdx = geo.idxByIso3.IRN;
  const pakIdx = geo.idxByIso3.PAK;
  world.nations[armIdx].army = 40; // 1-hop base
  assert.ok(getArmyReachable(world, armIdx).has(irnIdx));
  assert.ok(!getArmyReachable(world, armIdx).has(pakIdx));
  assert.equal(setVassal(world, armIdx, irnIdx, 65), true);
  assert.ok(getArmyReachable(world, armIdx).has(pakIdx), 'Land-contiguous puppet IRN must extend ARM army reach to PAK');
});

test('Review Focus #3: vassal cycle A->B->C->A blocked and zero annexation preserved', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(5));
  const a = geo.idxByIso3.BRA;
  const b = geo.idxByIso3.ARG;
  const c = geo.idxByIso3.URY;

  assert.equal(setVassal(world, a, a), false, 'Self-vassal must fail');
  assert.equal(setVassal(world, a, b), true);
  assert.equal(setVassal(world, b, c), true);
  assert.equal(wouldCreateCycle(world, c, a), true);
  assert.equal(wouldCreateCycle(world, b, a), true);
  assert.equal(wouldCreateCycle(world, a, c), false);
  assert.equal(setVassal(world, c, a), false, 'A->B->C->A cycle must be rejected');

  // Zero annexation: all remain active
  assert.equal(world.nations[a].status, 'active');
  assert.equal(world.nations[b].status, 'active');
  assert.equal(world.nations[c].status, 'active');

  // Release & rebuild
  assert.equal(releaseVassal(world, c), true);
  assert.equal(releaseVassal(world, c), false, 'Releasing already-sovereign nation returns false');
  assert.equal(world.nations[c].overlordIdx, -1);
  assert.ok(!world.vassalsOf[b].includes(c));

  world.vassalsOf[a].length = 0;
  rebuildVassalLists(world);
  assert.deepEqual(world.vassalsOf[a], [b]);
});

test('hasCoastalAccess, port-borrowing regional cap, and blue-water navy projection', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(7));
  const usaIdx = geo.idxByIso3.USA;
  const cheIdx = geo.idxByIso3.CHE;
  const itaIdx = geo.idxByIso3.ITA;
  const jpnIdx = geo.idxByIso3.JPN;

  // Blue-water USA reaches all 149 other coastal nations, never landlocked CHE
  const usaNavy = getNavyReachable(world, usaIdx);
  assert.equal(usaNavy.size, 149);
  assert.ok(usaNavy.has(jpnIdx));
  assert.ok(!usaNavy.has(cheIdx));

  // Landlocked CHE starts with no coastal access and zero naval reach
  assert.equal(hasCoastalAccess(world, cheIdx), false);
  assert.equal(getNavyReachable(world, cheIdx).size, 0);

  // Acquiring coastal vassal ITA unlocks regional naval reach only (even if navy > 55!)
  assert.equal(setVassal(world, cheIdx, itaIdx), true);
  assert.equal(hasCoastalAccess(world, cheIdx), true);
  world.nations[cheIdx].navy = 80; // capped below blue-water threshold (55) by port borrowing
  const cheNavy = getNavyReachable(world, cheIdx);
  assert.ok(cheNavy.size > 0, 'Port-borrowing CHE should have regional reach');
  assert.ok(cheNavy.size < 149, 'Port-borrowing landlocked nation must NOT gain global blue-water reach');
  assert.ok(!cheNavy.has(jpnIdx), 'Faraway JPN should be outside regional range 0.26');

  const combined = getMilitaryReachable(world, usaIdx);
  assert.equal(combined.all.size, new Set([...combined.navy, ...combined.army]).size);
});

test('Review Focus #3: intra-bloc ban blocks BOTH military_strike and coup_vassal', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(13));
  const usaIdx = geo.idxByIso3.USA;
  const canIdx = geo.idxByIso3.CAN; // member in us_bloc
  const panIdx = geo.idxByIso3.PAN; // vassal of USA in us_bloc
  const gbrIdx = geo.idxByIso3.GBR; // member in us_bloc

  assert.equal(isSameBlocOrVassal(world, usaIdx, canIdx), true);
  assert.equal(isSameBlocOrVassal(world, gbrIdx, panIdx), true);
  assert.equal(isSameBlocOrVassal(world, usaIdx, geo.idxByIso3.BRA), false);

  const stUsa = makePlayerState(world, 'USA', { year: 2020, treasury: 200, pc: 10, swissFund: 20 });
  const strikeSameMember = canExecuteStrategicAction('military_strike', stUsa, world, { targetIso3: 'CAN' });
  assert.equal(strikeSameMember.ok, false);
  assert.equal(strikeSameMember.reasonKey, 'action.reason.same_bloc');

  const coupSameMember = canExecuteStrategicAction('coup_vassal', stUsa, world, { targetIso3: 'CAN', payWith: 'swiss' });
  assert.equal(coupSameMember.ok, false);
  assert.equal(coupSameMember.reasonKey, 'action.reason.same_bloc');

  // Fellow member GBR cannot coup or strike USA's vassal PAN in same bloc
  const stGbr = makePlayerState(world, 'GBR', { year: 2020, treasury: 200, pc: 10, swissFund: 20 });
  const strikeAllyVassal = canExecuteStrategicAction('military_strike', stGbr, world, { targetIso3: 'PAN' });
  assert.equal(strikeAllyVassal.ok, false);
  assert.equal(strikeAllyVassal.reasonKey, 'action.reason.same_bloc');

  const coupAllyVassal = canExecuteStrategicAction('coup_vassal', stGbr, world, { targetIso3: 'PAN', payWith: 'treasury' });
  assert.equal(coupAllyVassal.ok, false);
  assert.equal(coupAllyVassal.reasonKey, 'action.reason.same_bloc');

  // Executing also rejects without spending treasury/PC
  const res = executeStrategicAction('coup_vassal', stGbr, world, { targetIso3: 'PAN', payWith: 'treasury' }, makeRng(1));
  assert.equal(res.ok, false);
  assert.equal(stGbr.treasury, 200);
  assert.equal(stGbr.pc, 10);
});

test('computeFreeVassalSlots applies rank bonuses (+4 top5, +2 top15, +0 others) and card mods', () => {
  const base = SIM_BALANCE.vassal.BASE_FREE_VASSAL_SLOTS;
  assert.equal(base, 2);
  assert.equal(computeFreeVassalSlots(1), 6);
  assert.equal(computeFreeVassalSlots(5), 6);
  assert.equal(computeFreeVassalSlots(6), 4);
  assert.equal(computeFreeVassalSlots(15), 4);
  assert.equal(computeFreeVassalSlots(16), 2);
  assert.equal(computeFreeVassalSlots(193), 2);
  assert.equal(computeFreeVassalSlots(3, { vassal_slots: 3 }), 9);
  assert.equal(computeFreeVassalSlots(10, { mods: { vassal_slots: 2 } }), 6);
  assert.equal(computeFreeVassalSlots(0, { vassal_slots: 1 }), 3);
});

test('computeSphereGdp, computeVassalTributeAndOverext (with proxy 0.44x & dividends), and computeNationPowerV39', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(21));
  const usaIdx = geo.idxByIso3.USA;
  const usa = world.nations[usaIdx];

  // USA starts with 8 vassals; rank 1 -> 6 free slots -> excess = 2
  const expectedSphere = usa.gdp + world.vassalsOf[usaIdx].reduce((s, vi) => s + world.nations[vi].gdp * 0.75, 0);
  assert.ok(Math.abs(computeSphereGdp(world, usaIdx) - expectedSphere) < 1e-3);

  const regular = computeVassalTributeAndOverext(world, usaIdx, {}, false, { army: usa.army, navy: usa.navy });
  const proxy = computeVassalTributeAndOverext(world, usaIdx, {}, true, { army: usa.army, navy: usa.navy });
  assert.ok(regular.tribute > 0);
  assert.equal(regular.garrison, Math.round(8 * 0.68 * 1000) / 1000);
  assert.equal(regular.overextTreasury, Math.round((2 * 2.7 + 4 * 0.68) * 1000) / 1000);
  assert.equal(regular.loyaltyHit, Math.round(2 * 1.5 * 1000) / 1000);
  assert.ok(regular.overextStab > 0);
  assert.ok(Math.abs(proxy.overextStab - regular.overextStab * 0.44) < 0.002);
  assert.ok(Math.abs(proxy.overextHappy - regular.overextHappy * 0.44) < 0.002);
  assert.ok(regular.navalDividend > 0);
  assert.ok(regular.landDividend > 0);

  // Era 1 vs Era 2 nation power with proj_factor and sphere_factor
  const pEra1NoV = computeNationPowerV39(usa, 2020, 0, usa.gdp, world.totalGlobalGdp);
  const pEra1WithV = computeNationPowerV39(usa, 2020, 5, expectedSphere, world.totalGlobalGdp);
  assert.ok(Math.abs(pEra1WithV / pEra1NoV - (1 + 5 * 0.065)) < 1e-9);
  const pEra2 = computeNationPowerV39({ ...usa, tech: 120, wondersCount: 1, singularityMult: 4 }, 2040, 2, usa.gdp, world.totalGlobalGdp);
  assert.ok(pEra2 > pEra1NoV * 4);
  assert.equal(computeNationPowerV39({ ...usa, status: 'nuked' }, 2040, 2, 0, 1), 0);
});

test('previewCoupProb and previewStrikeProb match clamped bounds and respond to nukes/intel/mode', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(33));
  const usaIdx = geo.idxByIso3.USA;
  const rusIdx = geo.idxByIso3.RUS;
  const mexIdx = geo.idxByIso3.MEX;

  const cpMex = previewCoupProb(world, usaIdx, mexIdx);
  const cpRus = previewCoupProb(world, usaIdx, rusIdx);
  assert.ok(cpMex >= 0.04 && cpMex <= 0.86);
  assert.ok(cpRus >= 0.04 && cpRus <= 0.86);
  assert.ok(cpMex > cpRus, 'Nuclear superpower RUS should be harder to coup than MEX');

  const spArmy = previewStrikeProb(world, usaIdx, mexIdx, 'army');
  const spNavy = previewStrikeProb(world, usaIdx, mexIdx, 'navy');
  assert.ok(spArmy >= 0.03 && spArmy <= 0.92);
  assert.ok(spNavy >= 0.03 && spNavy <= 0.92);

  // Mid-range peer matchup inside unclamped (0.03, 0.92) distinguishes army vs navy profiles
  const braIdx = geo.idxByIso3.BRA;
  const argIdx = geo.idxByIso3.ARG;
  world.nations[braIdx].army = 72;
  world.nations[braIdx].navy = 45;
  world.nations[argIdx].army = 55;
  world.nations[argIdx].navy = 60;
  const peerArmy = previewStrikeProb(world, braIdx, argIdx, 'army');
  const peerNavy = previewStrikeProb(world, braIdx, argIdx, 'navy');
  assert.ok(peerArmy > 0.03 && peerArmy < 0.92);
  assert.ok(peerNavy > 0.03 && peerNavy < 0.92);
  assert.ok(peerArmy > peerNavy, 'Stronger army than navy should yield higher army strike probability');
});

test('human vs AI nuclear/over-cap warning rules, dual navy/army mode selection, and 1.8% nuclear exchange', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(44));
  const stUsa = makePlayerState(world, 'USA', { year: 2025, treasury: 200, pc: 10 });

  // MEX is reachable by BOTH navy (coastal) and army (extra land link USA-MEX)
  const checkMex = canExecuteStrategicAction('military_strike', stUsa, world, { targetIso3: 'MEX' });
  assert.equal(checkMex.ok, true);
  assert.ok(checkMex.modeOptions.includes('navy'));
  assert.ok(checkMex.modeOptions.includes('army'));
  // USA starts with 8 vassals > 6 free slots -> over_vassal_cap warning
  assert.ok(checkMex.warnings.includes('over_vassal_cap'));

  // Explicit army mode execution (rigged RNG 0.0 -> guaranteed win against non-nuclear MEX)
  const armyRes = executeStrategicAction('military_strike', stUsa, world, { targetIso3: 'MEX', mode: 'army' }, makeFixedRng(0.01));
  assert.equal(armyRes.ok, true);
  assert.equal(armyRes.outcome, 'success');
  assert.equal(armyRes.playerNuked, false);
  assert.equal(world.nations[geo.idxByIso3.MEX].overlordIdx, geo.idxByIso3.USA);
  assert.equal(stUsa.victoryAcc.puppetsWonWar, 1);
  // Army exhaust stab is -(5.0 + 1.1) = -6.1
  assert.ok(Math.abs(armyRes.deltas.stability - (-6.1)) < 1e-6);

  // Nuclear target RUS: AI blocked, human ALLOWED with nuclear_risk warning
  stUsa.actionCooldownUntil = 0;
  const aiCheckRus = canExecuteStrategicAction('military_strike', stUsa, world, { targetIso3: 'RUS', isAi: true });
  assert.equal(aiCheckRus.ok, false);

  const humanCheckRus = canExecuteStrategicAction('military_strike', stUsa, world, { targetIso3: 'RUS', mode: 'navy' });
  assert.equal(humanCheckRus.ok, true);
  assert.ok(humanCheckRus.warnings.includes('nuclear_risk'));

  // Rigged RNG returning 0.005 (< 0.018) triggers nuclear mutual destruction for human
  const news = [];
  const nukeRes = executeStrategicAction(
    'military_strike',
    stUsa,
    world,
    { targetIso3: 'RUS', mode: 'navy' },
    makeFixedRng(0.005),
    (ev) => news.push(ev),
  );
  assert.equal(nukeRes.ok, true);
  assert.equal(nukeRes.playerNuked, true);
  assert.equal(stUsa.dead, true);
  assert.equal(stUsa.deathReason, 'nuked');
  assert.ok(news.some((e) => e.kind === 'war_nuke' && e.key === 'world.news.war_nuke'));
});

test('all 10 strategic actions enforce preconditions, costs, cooldowns, and expected deltas', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(55));
  const news = [];
  const onNews = (ev) => news.push(ev);

  // 1. break_free (ARM starts as RUS vassal)
  const stArm = makePlayerState(world, 'ARM', { year: 2005, treasury: 50, pc: 5, stability: 70 });
  assert.equal(canExecuteStrategicAction('break_free', stArm, world).ok, false, 'Too early before 2006');
  stArm.year = 2022;
  const bfCheck = canExecuteStrategicAction('break_free', stArm, world);
  assert.equal(bfCheck.ok, true);
  assert.equal(bfCheck.cost.pc, 3);
  const bfRes = executeStrategicAction('break_free', stArm, world, {}, makeRng(1), onNews);
  assert.equal(bfRes.ok, true);
  assert.equal(world.nations[geo.idxByIso3.ARM].overlordIdx, -1);
  assert.equal(stArm.pc, 2);

  // 2. join_bloc (SGP starts non-aligned)
  const stSgp = makePlayerState(world, 'SGP', { year: 2004, prestige: 55, pc: 5 });
  const jbRes = executeStrategicAction('join_bloc', stSgp, world, { blocId: 'in_bloc' }, makeRng(1), onNews);
  assert.equal(jbRes.ok, true);
  assert.equal(world.nations[geo.idxByIso3.SGP].blocId, 'in_bloc');
  assert.equal(stSgp.pc, 3);

  // 3. switch_bloc (force in_bloc rank >= 3, year >= 2036, prestige >= 52)
  refreshBlocRankings(world, 2036);
  const lowRankBid = world.blocOrder[world.blocOrder.length - 1];
  const topBid = world.blocOrder[0];
  world.nations[geo.idxByIso3.SGP].blocId = lowRankBid;
  stSgp.year = 2036;
  stSgp.prestige = 60;
  stSgp.pc = 5;
  const swRes = executeStrategicAction('switch_bloc', stSgp, world, { blocId: topBid }, makeRng(1), onNews);
  assert.equal(swRes.ok, true);
  assert.equal(world.nations[geo.idxByIso3.SGP].blocId, topBid);
  assert.equal(stSgp.pc, 2);

  // 4. bloc_summit: sprawl cliff (>=36 members OR cohesion < 74) auto switches to internal integration
  const eu = world.blocs.eu_bloc;
  eu.cohesion = 70; // < 74 -> integrate
  const stFra = makePlayerState(world, 'FRA', { year: 2030, treasury: 50, pc: 6, prestige: 60 });
  const sumIntCheck = canExecuteStrategicAction('bloc_summit', stFra, world);
  assert.equal(sumIntCheck.ok, true);
  assert.equal(sumIntCheck.summitMode, 'integrate');
  assert.equal(sumIntCheck.cost.treasury, 8);
  const sumIntRes = executeStrategicAction('bloc_summit', stFra, world, {}, makeRng(1), onNews);
  assert.equal(sumIntRes.ok, true);
  assert.equal(sumIntRes.outcome, 'integrated');
  assert.ok(Math.abs(eu.cohesion - 75.5) < 1e-6);
  assert.equal(stFra.treasury, 42);
  assert.equal(stFra.actionCooldownUntil, 2033);

  // Also verify >=36 members triggers integrate even if cohesion >= 80
  eu.cohesion = 82;
  stFra.year = 2033;
  // EU starts with 34 members; add 2 non-aligned to hit 36
  world.nations[geo.idxByIso3.CHE].blocId = 'eu_bloc';
  world.nations[geo.idxByIso3.SRB].blocId = 'eu_bloc';
  assert.equal(canExecuteStrategicAction('bloc_summit', stFra, world).summitMode, 'integrate');

  // With <36 members and cohesion >= 74, bloc_summit switches to recruit ($9 + 2 PC)
  world.nations[geo.idxByIso3.CHE].blocId = null;
  world.nations[geo.idxByIso3.SRB].blocId = null;
  const sumRecCheck = canExecuteStrategicAction('bloc_summit', stFra, world, { targetIso3: 'CHE' });
  assert.equal(sumRecCheck.ok, true);
  assert.equal(sumRecCheck.summitMode, 'recruit');
  assert.equal(sumRecCheck.cost.treasury, 9);
  const sumRecRes = executeStrategicAction('bloc_summit', stFra, world, { targetIso3: 'CHE' }, makeFixedRng(0.01), onNews);
  assert.equal(sumRecRes.ok, true);
  assert.equal(sumRecRes.outcome, 'success');
  assert.equal(world.nations[geo.idxByIso3.CHE].blocId, 'eu_bloc');

  // 5. found_bloc (non-aligned BRA with found_bloc flag)
  const stBra = makePlayerState(world, 'BRA', {
    year: 2025,
    prestige: 70,
    pc: 6,
    flags: new Set(['found_bloc']),
  });
  const fbRes = executeStrategicAction('found_bloc', stBra, world, {}, makeRng(2), onNews);
  assert.equal(fbRes.ok, true);
  const newBid = world.nations[geo.idxByIso3.BRA].blocId;
  assert.ok(newBid && newBid.startsWith('custom_bra_'));
  assert.equal(world.blocs[newBid].isCustom, true);
  assert.equal(typeof world.blocs[newBid].customNameIndex, 'number');
  assert.ok(!/[\u4e00-\u9fff]/.test(world.blocs[newBid].nameKey), 'No hardcoded Chinese in custom bloc nameKey');
  assert.equal(stBra.customBlocFounded, true);
  assert.equal(world.customBlocsCreated, 1);

  // 6. mediate (requires active conflicts)
  world.warsThisYear = 0;
  world.coupsThisYear = 0;
  stBra.year = 2062; // Era 3 to test era3InflowSum
  assert.equal(canExecuteStrategicAction('mediate', stBra, world).ok, false);
  world.warsThisYear = 1;
  const medRes = executeStrategicAction('mediate', stBra, world, {}, makeFixedRng(0.05), onNews, { mods: { mediation_bonus: 0.1 } });
  assert.equal(medRes.ok, true);
  assert.equal(medRes.outcome, 'success');
  assert.equal(stBra.victoryAcc.mediations, 1);
  assert.ok(Math.abs(stBra.victoryAcc.era3InflowSum - 6.5) < 1e-6);

  // 7. coup_vassal with swiss ($6 S$, 2y swiss cd) and treasury ($14$ + 2 PC)
  // Pick non-member targets (found_bloc may have recruited nearby South American states)
  const nonBlocTargets = world.nations
    .filter((n) => n.status === 'active' && n.blocId === null && n.overlordIdx < 0 && !n.hasNukes && n.iso3 !== 'BRA')
    .map((n) => n.iso3);
  const coupT1 = nonBlocTargets[0];
  const coupT2 = nonBlocTargets[1];
  stBra.actionCooldownUntil = 0;
  stBra.swissFund = 10;
  stBra.pc = 6;
  const coupSw = executeStrategicAction('coup_vassal', stBra, world, { targetIso3: coupT1, payWith: 'swiss' }, makeFixedRng(0.01), onNews);
  assert.equal(coupSw.ok, true);
  assert.equal(coupSw.outcome, 'success');
  assert.equal(stBra.swissCooldownUntil, 2064);
  assert.equal(stBra.secretLedger.length, 1);
  assert.ok(Math.abs(stBra.swissFund - (10 - 6 + 1.5)) < 1e-6);
  assert.equal(world.nations[geo.idxByIso3[coupT1]].overlordIdx, geo.idxByIso3.BRA);

  // Swiss cooldown blocks swiss payment, treasury payment works once action cd passes
  stBra.year = 2063;
  stBra.actionCooldownUntil = 0;
  const coupSwBlocked = canExecuteStrategicAction('coup_vassal', stBra, world, { targetIso3: coupT2, payWith: 'swiss' });
  assert.equal(coupSwBlocked.ok, false);
  assert.equal(coupSwBlocked.reasonKey, 'action.reason.swiss_cooldown');

  // Nuclear coup target: human allowed with nuclear_risk warning, AI rejected
  const coupNukeHuman = canExecuteStrategicAction('coup_vassal', stBra, world, { targetIso3: 'RUS', payWith: 'treasury' });
  assert.equal(coupNukeHuman.ok, true);
  assert.ok(coupNukeHuman.warnings.includes('nuclear_risk'));
  assert.equal(
    canExecuteStrategicAction('coup_vassal', stBra, world, { targetIso3: 'RUS', payWith: 'treasury', isAi: true }).ok,
    false,
  );

  const prevTr = stBra.treasury;
  const coupTr = executeStrategicAction('coup_vassal', stBra, world, { targetIso3: coupT2, payWith: 'treasury' }, makeFixedRng(0.01), onNews);
  assert.equal(coupTr.ok, true);
  assert.ok(Math.abs(stBra.treasury - (prevTr - 14 + 3.5)) < 1e-6);

  // 8. issue_bond (y>=2022, debt<195, 4y cd, +48 debt, +22$ treasury, gdp*1.016, bondsIssued, era3InflowSum)
  const gdpBefore = stBra.gdp;
  const inflowBefore = stBra.victoryAcc.era3InflowSum;
  const bondRes = executeStrategicAction('issue_bond', stBra, world, {}, makeRng(1));
  assert.equal(bondRes.ok, true);
  assert.equal(stBra.cumulativeDebt, 48);
  assert.equal(stBra.bondsIssued, 1);
  assert.equal(stBra.bondCooldownUntil, 2067);
  assert.equal(bondRes.deltas.stability, -1.3);
  assert.equal(bondRes.deltas.happiness, -0.9);
  assert.ok(Math.abs(stBra.gdp / gdpBefore - 1.016) < 1e-9);
  assert.ok(Math.abs(stBra.victoryAcc.era3InflowSum - (inflowBefore + 22)) < 1e-6);
  assert.equal(canExecuteStrategicAction('issue_bond', stBra, world).ok, false, '4y cooldown active');

  // High-debt bracket (debt + 48 > 120) applies -2.8 stab / -1.9 happy; >=195 blocked
  stBra.year = 2067;
  stBra.cumulativeDebt = 100;
  const hiBondCheck = canExecuteStrategicAction('issue_bond', stBra, world);
  assert.ok(hiBondCheck.warnings.includes('high_debt_risk'));
  const hiBond = executeStrategicAction('issue_bond', stBra, world, {}, makeRng(1));
  assert.equal(hiBond.deltas.stability, -2.8);
  assert.equal(hiBond.deltas.happiness, -1.9);
  stBra.year = 2071;
  stBra.cumulativeDebt = 195;
  assert.equal(canExecuteStrategicAction('issue_bond', stBra, world).ok, false);

  // 9. sovereign_sink: Era 2 threshold 195/135 vs Era 3 395/340, valve >=445 cd-3, human wonder vs fund choice
  const stSink = makePlayerState(world, 'SGP', { year: 2045, treasury: 210, pc: 3 });
  const sinkCheck = canExecuteStrategicAction('sovereign_sink', stSink, world, { axis: 'science' });
  assert.equal(sinkCheck.ok, true);
  assert.deepEqual(sinkCheck.modeOptions, ['wonder', 'fund']);

  // Human chooses 'fund' explicitly even though wonder is available
  const fundRes = executeStrategicAction('sovereign_sink', stSink, world, { axis: 'science', sinkMode: 'fund' }, makeRng(1));
  assert.equal(fundRes.ok, true);
  assert.equal(fundRes.outcome, 'funded');
  assert.equal(stSink.wonders.size, 0);
  assert.ok(stSink.sinkBonusByAxis.science > 0);
  assert.equal(stSink.sinkCooldownUntil, 2050);

  // Safety valve >= 445 allows firing at cd - 3 (2047)
  stSink.year = 2047;
  stSink.treasury = 300;
  assert.equal(canExecuteStrategicAction('sovereign_sink', stSink, world, { axis: 'science' }).ok, false);
  stSink.treasury = 460;
  // Default / AI builds wonder
  const wonRes = executeStrategicAction('sovereign_sink', stSink, world, { axis: 'science' }, makeRng(1));
  assert.equal(wonRes.ok, true);
  assert.equal(wonRes.outcome, 'wonder_built');
  assert.ok(stSink.wonders.has(SINK_WONDERS.science));
  assert.ok(stSink.flags.has(`${SINK_WONDERS.science}_complete`));

  // Active timed project counts toward 2-wonder quota: 1 built + 1 activeProject blocks wonder mode, allows fund
  stSink.year = 2055;
  stSink.treasury = 250;
  stSink.activeProject = { cardId: 's_star_ark', wonderId: 'star_ark', yearsLeft: 2, totalYears: 4 };
  const quotaCheck = canExecuteStrategicAction('sovereign_sink', stSink, world, { axis: 'utopia' });
  assert.equal(quotaCheck.ok, true);
  assert.deepEqual(quotaCheck.modeOptions, ['fund']);
  assert.equal(
    canExecuteStrategicAction('sovereign_sink', stSink, world, { axis: 'utopia', sinkMode: 'wonder' }).ok,
    false,
  );
  stSink.activeProject = null;

  // All 4 pillars maxed (6/6/6/6) discounts Era 2 sink threshold to 195 * 0.9 = 175.5
  stSink.treasury = 180;
  assert.equal(canExecuteStrategicAction('sovereign_sink', stSink, world, { axis: 'economic', sinkMode: 'fund' }).ok, false);
  stSink.picksByPillar = { tech: 6, secret: 6, domestic: 6, diplomacy: 6 };
  assert.equal(canExecuteStrategicAction('sovereign_sink', stSink, world, { axis: 'economic', sinkMode: 'fund' }).ok, true);

  // Era 3 threshold check (395 vs 195)
  stSink.picksByPillar = { tech: 0, secret: 0, domestic: 0, diplomacy: 0 };
  stSink.year = 2065;
  stSink.sinkCooldownUntil = 0;
  stSink.treasury = 250;
  assert.equal(canExecuteStrategicAction('sovereign_sink', stSink, world, { axis: 'utopia' }).ok, false);
  stSink.treasury = 410;
  assert.equal(canExecuteStrategicAction('sovereign_sink', stSink, world, { axis: 'utopia', sinkMode: 'fund' }).ok, true);

  // Verify ALL emitted news entries are structured and contain ZERO Chinese characters
  assert.ok(news.length > 0);
  for (const ev of news) {
    assert.equal(typeof ev.key, 'string');
    assert.equal(typeof ev.kind, 'string');
    assert.equal(typeof ev.year, 'number');
    assert.equal(typeof ev.vars, 'object');
    assert.ok(!/[\u4e00-\u9fff]/.test(JSON.stringify(ev)), `Chinese leaked in news: ${JSON.stringify(ev)}`);
  }
});

test('stepAiGeopoliticsYear protects player <= 2026, runs usurpation (streak=2), vassal revolts, and tracks rank1 changes', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(99));

  // Protect player during <= 2026 even across many seeds/years
  for (let y = 2001; y <= 2026; y += 1) {
    const pIdx = geo.idxByIso3.ARM;
    world.nations[pIdx].stability = 15; // very tempting coup target
    releaseVassal(world, pIdx);
    world.nations[pIdx].blocId = null;
    stepAiGeopoliticsYear(world, y, makeRng(1000 + y), 'ARM');
    assert.equal(world.nations[pIdx].overlordIdx, -1, `Player ARM must be protected from AI in year ${y}`);
  }

  // Vassal leadership usurpation with USURP_STREAK = 2
  const w2 = initGeoWorld(null, makeRng(77));
  const armIdx = geo.idxByIso3.ARM;
  const rusIdx = geo.idxByIso3.RUS;
  w2.nations[armIdx].gdp = w2.nations[rusIdx].gdp * 5;
  w2.nations[armIdx].tech = 140;
  const news = [];
  stepAiGeopoliticsYear(w2, 2040, makeRng(101), 'SGP', (ev) => news.push(ev));
  assert.equal(w2.blocs.ru_bloc.leaderIdx, rusIdx, 'AI challenger needs USURP_STREAK=2 years');
  const r2 = stepAiGeopoliticsYear(w2, 2041, makeRng(102), 'SGP', (ev) => news.push(ev));
  assert.equal(w2.blocs.ru_bloc.leaderIdx, armIdx, 'ARM should usurp ru_bloc leadership after 2-year streak');
  assert.equal(w2.nations[armIdx].overlordIdx, -1, 'Usurping vassal is released from overlord');
  assert.ok(r2.usurpations >= 1);
  assert.ok(news.some((e) => e.kind === 'bloc_leader_usurp'));

  // Vassal revolt when loyalty < 23 for 2 consecutive years
  const w3 = initGeoWorld(null, makeRng(88));
  const blrIdx = geo.idxByIso3.BLR;
  w3.nations[blrIdx].vassalLoyalty = 5;
  w3.nations[blrIdx].vassalRevoltStreak = 1;
  w3.nations[geo.idxByIso3.RUS].stability = 10;
  w3.nations[geo.idxByIso3.RUS].prestige = 10;
  const revRes = stepAiGeopoliticsYear(w3, 2035, makeFixedRng(0.1), 'SGP');
  assert.ok(revRes.revolts >= 1);
  assert.equal(w3.nations[blrIdx].overlordIdx, -1);

  // Rank #1 change tracking via refreshBlocRankings
  const w4 = initGeoWorld(null, makeRng(12));
  const initialTop = w4.blocOrder[0];
  const challenger = w4.blocOrder[w4.blocOrder.length - 1];
  const chLeader = w4.nations[w4.blocs[challenger].leaderIdx];
  chLeader.gdp *= 1000;
  const snap = refreshBlocRankings(w4, 2030);
  assert.equal(snap[0].id, challenger);
  assert.notEqual(initialTop, challenger);
  assert.equal(w4.blocRank1Changes, 1);
});

test('serializeGeoState and restoreGeoState perform lossless independent JSON round-trip', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(123));
  setVassal(world, geo.idxByIso3.BRA, geo.idxByIso3.ARG, 71);
  const customId = foundNewBloc(world, geo.idxByIso3.BRA, makeRng(456), { force: true });
  world.singularityStarArk = 'SGP';
  refreshBlocRankings(world, 2045);

  const snap = serializeGeoState(world);
  const jsonRoundTrip = JSON.parse(JSON.stringify(snap));
  const restored = restoreGeoState(jsonRoundTrip);

  assert.deepEqual(restored, snap);
  assert.equal(restored.singularityStarArk, 'SGP');
  assert.ok(restored.blocs[customId]?.isCustom);
  assert.ok(restored.vassalsOf[geo.idxByIso3.BRA].includes(geo.idxByIso3.ARG));

  // Mutating restored must not mutate original or snapshot
  restored.nations[0].gdp = 999;
  restored.vassalsOf[geo.idxByIso3.BRA].push(0);
  restored.blocs[customId].cohesion = 11;
  assert.notEqual(world.nations[0].gdp, 999);
  assert.notEqual(snap.nations[0].gdp, 999);
  assert.ok(!world.vassalsOf[geo.idxByIso3.BRA].includes(0));
  assert.notEqual(world.blocs[customId].cohesion, 11);
});

test('computeVassalTributeAndOverext defaults forces to geo nation army/navy when omitted', () => {
  const geo = getWorldGeo();
  const world = initGeoWorld(null, makeRng(777));
  const idx = geo.idxByIso3.USA;
  world.nations[idx].army = 75;
  world.nations[idx].navy = 80;
  const fromDefault = computeVassalTributeAndOverext(world, idx);
  const fromExplicit = computeVassalTributeAndOverext(world, idx, {}, false, {
    army: 75,
    navy: 80,
  });
  assert.deepEqual(fromDefault, fromExplicit);
});
