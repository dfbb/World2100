import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { histVal } from '../js/data/world_history.js';
import {
  createCountryState,
  stepCountryYear,
  restoreCountryState,
  applyEffects,
} from '../js/engine/sim.js';
import {
  createWorldState,
  stepWorldYear,
  computePowerScore,
  computeProsperityScore,
  claimSingularityBonus,
  getWorldCtx,
  syncCountryStateIntoNation,
  isWorld,
  snapshotWorld,
  restoreWorld,
  evaluateEndingFor,
  evaluateVictoryFor,
  singularityUnlockFor,
  previewStrategicAction,
  executeStrategicAction as worldExecuteStrategicAction,
  draftContextFor,
  resolveBlocFounder,
  legalTargetsFor,
  reachabilityFor,
  auditArmyContiguity,
  countVassalCycles,
  getLandComponents,
} from '../js/engine/world_sim.js';
import {
  createPeers,
  stepPeersYear,
  getTakeoverSnapshot,
} from '../js/engine/peers.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('world_sim.js and peers.js 2000-2026 historical lock & zero annexation', () => {
  it('initializes all 193 UN nations cleanly and rejects non-UN player codes', () => {
    assert.throws(() => createWorldState('TWN', makeRng(1)));
    assert.throws(() => createWorldState('PSE', makeRng(1)));

    const world = createWorldState('SGP', makeRng(42));
    assert.equal(world.year, 2000);
    assert.equal(world.era, 1);
    assert.equal(Object.keys(world.nations).length, 193);
    assert.equal(world.powerRanks.length, 193);
    assert.equal(world.prosperityRanks.length, 193);
    assert.deepEqual(world.singularityHolders, { agi: null, superhuman: null, starArk: null });
    assert.equal(world.annexationCount2000_2026, 0);

    const sgp = createCountryState('SGP', makeRng(42));
    assert.equal(world.powerRankMap.SGP, sgp.initPowerRank);
    assert.equal(world.prosperityRankMap.SGP, sgp.initProsperityRank);
  });

  it('locks non-player and peer gdp/pop to world_history.js with zero deviation and zero annexations through 2026', () => {
    const rng = makeRng(2026);
    const world = createWorldState('SGP', rng);
    const player = createCountryState('SGP', makeRng(100));
    const peers = createPeers('SGP', world, makeRng(101), 4);

    assert.equal(peers.length, 4);
    const peerIsos = new Set(peers.map((p) => p.iso3));
    assert.equal(peerIsos.size, 4);
    assert.equal(peerIsos.has('SGP'), false);

    for (let y = 2001; y <= 2026; y++) {
      stepCountryYear(player, getWorldCtx(world, 'SGP'));
      stepPeersYear(peers, world);
      stepWorldYear(world, player, peers, rng);

      assert.equal(world.year, y);
      assert.equal(world.annexationCount2000_2026, 0);
      assert.equal(world.powerRanks.length, 193);

      for (const c of COUNTRIES_193) {
        const n = world.nations[c.iso3];
        assert.equal(n.status, 'active', `${c.iso3} fell during ${y}`);
        assert.equal(n.fallenTo, null);
        if (c.iso3 !== 'SGP') {
          assert.equal(n.gdp, histVal(c.iso3, 'gdp', y), `${c.iso3} gdp deviated in ${y}`);
          assert.equal(n.pop, histVal(c.iso3, 'pop', y), `${c.iso3} pop deviated in ${y}`);
        }
      }

      for (const peer of peers) {
        assert.equal(peer.dead, false);
        assert.equal(peer.state.dead, false);
        assert.equal(peer.state.gdp, histVal(peer.iso3, 'gdp', y), `peer ${peer.iso3} gdp deviated in ${y}`);
        assert.equal(peer.state.pop, histVal(peer.iso3, 'pop', y), `peer ${peer.iso3} pop deviated in ${y}`);
      }

      if (y === 2025) {
        for (const peer of peers) {
          const snap = getTakeoverSnapshot(peer);
          assert.equal(snap.canTakeover, false);
        }
      }
    }

    // Era 1 TechMultiplier is capped at <= 1.32x (computeNationPowerV39)
    const testNation = { ...world.nations.USA, tech: 195, stability: 100, wonders: ['space_elevator', 'star_ark'] };
    const baseTechZero = computePowerScore({ ...testNation, tech: 0, wonders: [] }, 2025, false);
    const maxEra1 = computePowerScore(testNation, 2025, false);
    assert.ok(maxEra1 / baseTechZero <= 1.320001, `Era 1 multiplier exceeded 1.32x: ${maxEra1 / baseTechZero}`);

    // Era 1 geopolitics is active (5 baseline blocs exposed, player SGP protected from AI strike/coup <= 2026)
    assert.ok(world.blocs && Array.isArray(world.blocOrder));
    assert.ok(Array.isArray(world.blocRankings) && world.blocRankings.length >= 5);
    assert.equal(world.nations.SGP.overlordIdx, -1, 'Player must be protected from AI strikes/coups through 2026');

    // Top 10 in 2026 retains great-power contour
    const top10 = world.powerRanks.slice(0, 10);
    assert.ok(top10.includes('USA'));
    assert.ok(top10.includes('CHN'));
    assert.ok(top10.includes('JPN'));
    assert.ok(top10.includes('DEU'));
  });
});

describe('peers.js snapshots, 2026+ unlock, and pre-death preservation', () => {
  it('denies takeover before 2026, provides full serialized snapshots from 2026+, and preserves 2041 snapshot on 2042 death', () => {
    const rng = makeRng(777);
    const world = createWorldState('BRA', rng);
    const player = createCountryState('BRA', makeRng(778));
    const peers = createPeers('BRA', world, makeRng(779), 4);

    // Advance through 2025: still cannot takeover
    for (let y = 2001; y <= 2025; y++) {
      stepCountryYear(player, getWorldCtx(world, 'BRA'));
      stepPeersYear(peers, world);
      stepWorldYear(world, player, peers, rng);
    }
    assert.equal(getTakeoverSnapshot(peers[0]).canTakeover, false);

    // Advance to 2035: canTakeover=true with complete CountryState collections
    for (let y = 2026; y <= 2035; y++) {
      stepCountryYear(player, getWorldCtx(world, 'BRA'));
      stepPeersYear(peers, world);
      stepWorldYear(world, player, peers, rng);
    }
    const snap2035 = getTakeoverSnapshot(peers[0]);
    assert.equal(snap2035.canTakeover, true);
    assert.equal(snap2035.year, 2035);
    assert.ok(snap2035.snapshot);
    assert.ok(snap2035.snapshot.factions && typeof snap2035.snapshot.factions === 'object');
    assert.ok(Array.isArray(snap2035.snapshot.flags));
    assert.ok(Array.isArray(snap2035.snapshot.secretLedger));
    assert.ok(Array.isArray(snap2035.snapshot.inertiaQueue));

    const restored = restoreCountryState(snap2035.snapshot);
    assert.ok(restored.flags instanceof Set);
    assert.ok(restored.wonders instanceof Set);
    const stepRestored = stepCountryYear(restored, getWorldCtx(world, restored.iso3));
    assert.equal(Number.isFinite(restored.gdp), true);
    assert.equal(typeof stepRestored.dead, 'boolean');

    // Sync check: mutate peer[1] tech in 2036 and verify bidirectional sync to world.nations
    const targetPeer = peers[1];
    targetPeer.state.tech = 128;
    stepCountryYear(player, getWorldCtx(world, 'BRA'));
    stepPeersYear(peers, world);
    stepWorldYear(world, player, peers, rng);
    assert.equal(world.nations[targetPeer.iso3].tech, targetPeer.state.tech);

    // Advance to 2041 cleanly
    for (let y = 2037; y <= 2041; y++) {
      stepCountryYear(player, getWorldCtx(world, 'BRA'));
      stepPeersYear(peers, world);
      stepWorldYear(world, player, peers, rng);
    }
    assert.equal(peers[0].dead, false);

    // Kill peer[0] in 2042 via dissolution (zero annexation: even legacy 'fallen' maps to 'dissolved');
    // verify 2041 pre-death snapshot is preserved with full sim-v3.9 fields
    world.nations[peers[0].iso3].status = 'dissolved';
    stepCountryYear(player, getWorldCtx(world, 'BRA'));
    stepPeersYear(peers, world);
    stepWorldYear(world, player, peers, rng);

    assert.equal(peers[0].dead, true);
    assert.equal(peers[0].deathYear, 2042);
    assert.equal(peers[0].deathReason, 'dissolved');
    assert.notEqual(peers[0].deathReason, 'annexed');
    const preDeathSnap = getTakeoverSnapshot(peers[0]);
    assert.equal(preDeathSnap.canTakeover, true);
    assert.equal(preDeathSnap.year, 2041);
    assert.equal(preDeathSnap.snapshot.dead, false);
    assert.equal(preDeathSnap.snapshot.year, 2041);
    assert.ok(Array.isArray(preDeathSnap.snapshot.ownedCards));
    assert.ok(preDeathSnap.snapshot.victoryAcc && typeof preDeathSnap.snapshot.victoryAcc === 'object');
    assert.ok(Number.isFinite(preDeathSnap.snapshot.army));
    assert.ok(Number.isFinite(preDeathSnap.snapshot.navy));
    assert.ok(Number.isFinite(preDeathSnap.snapshot.intel));

    // Also test a peer dying via sim.js internal dissolution in 2043 after surviving 2042
    if (!peers[2].dead) {
      // Advance 1 step to make sure peers[2] is alive at 2042
      stepCountryYear(player, getWorldCtx(world, 'BRA'));
      stepPeersYear(peers, world);
      stepWorldYear(world, player, peers, rng);
      const aliveYearBeforeDeath = peers[2].state.year;
      world.nations[peers[2].iso3].status = 'nuked';
      stepPeersYear(peers, world);
      assert.equal(peers[2].dead, true);
      const snap2 = getTakeoverSnapshot(peers[2]);
      assert.equal(snap2.canTakeover, true);
      assert.equal(snap2.year, aliveYearBeforeDeath);
      assert.equal(snap2.snapshot.dead, false);
    }
  });
});

describe('world_sim.js exclusive SingularityBonus, ProsperityScore, and benchmark', () => {
  it('enforces global exclusivity <= 1 per track, never modifies GDP, and releases on fall', () => {
    const world = createWorldState('SGP', makeRng(99));

    // Pre-2026 rejected
    assert.equal(claimSingularityBonus(world, 'SGP', 'agi'), false);
    assert.equal(world.singularityHolders.agi, null);

    world.year = 2030;
    world.era = 2;
    const sgpBeforeGdp = world.nations.SGP.gdp;
    const sgpBeforeGdpPpp = world.nations.SGP.gdpPpp;

    assert.equal(claimSingularityBonus(world, 'SGP', 'agi'), true);
    assert.equal(world.singularityHolders.agi, 'SGP');
    assert.equal(world.nations.SGP.gdp, sgpBeforeGdp);
    assert.equal(world.nations.SGP.gdpPpp, sgpBeforeGdpPpp);

    // Global exclusivity: USA blocked while SGP holds 'agi'
    assert.equal(claimSingularityBonus(world, 'USA', 'agi'), false);
    assert.equal(world.singularityHolders.agi, 'SGP');

    // Independent track 'superhuman' can be held by another nation
    assert.equal(claimSingularityBonus(world, 'ISL', 'superhuman'), true);
    assert.equal(world.singularityHolders.superhuman, 'ISL');

    // Verify 3x-5x PowerScore boost without altering ProsperityScore or GDP
    const scoreWithout = computePowerScore(world.nations.SGP, 2030, false);
    const scoreWith = computePowerScore(world.nations.SGP, 2030, true);
    const ratio = scoreWith / scoreWithout;
    assert.ok(ratio >= 3 && ratio <= 5, `expected 3x-5x bonus, got ${ratio}`);
    assert.equal(world.nations.SGP.gdp, sgpBeforeGdp);

    // Mark SGP fallen -> stepWorldYear releases singularity allowing USA to claim 'agi'
    world.nations.SGP.status = 'fallen';
    world.nations.SGP.fallenTo = 'IDN';
    stepWorldYear(world, null, [], makeRng(100));
    assert.equal(world.singularityHolders.agi, null);
    assert.equal(world.nations.SGP.singularityTrack, null);
    assert.equal(world.nations.SGP.singularityMult, 1);

    assert.equal(claimSingularityBonus(world, 'USA', 'agi'), true);
    assert.equal(world.singularityHolders.agi, 'USA');

    // stepWorldYear auto-releases singularity if holder becomes nuked/submerged/fallen
    world.nations.ISL.status = 'submerged';
    stepWorldYear(world, null, [], makeRng(123));
    assert.equal(world.singularityHolders.superhuman, null);

    // Era 2+ non-singularity multiplier follows computeNationPowerV39 (5.2x tech * 1.8x wonder cap without nukes = 9.36x)
    const zeroBase = computePowerScore({ pop: 1e7, gdp: 1e11, tech: 0, stability: 100, wonders: [] }, 2080, false);
    const maxNonSing = computePowerScore(
      {
        pop: 1e7,
        gdp: 1e11,
        tech: 200,
        stability: 100,
        wonders: ['space_elevator', 'immortality', 'ai_overlord', 'star_ark'],
      },
      2080,
      false,
    );
    assert.ok(Math.abs(maxNonSing / zeroBase - 9.36) < 0.01, `expected 9.36x max without nukes, got ${maxNonSing / zeroBase}`);
    assert.equal(world.nations.USA.singularityMult, 4);

    // ProsperityScore does not penalize small populations
    const luxScore = computeProsperityScore(world.nations.LUX);
    const indScore = computeProsperityScore(world.nations.IND);
    assert.ok(Number.isFinite(luxScore) && luxScore > indScore);
  });

  it('supports count=3 peers, explicit year snapshot queries, and world-first step order', () => {
    const rng = makeRng(555);
    const world = createWorldState('JPN', rng);
    const peers = createPeers('JPN', world, makeRng(556), 3);
    assert.equal(peers.length, 3);

    // Step world first, then peers (alternate caller order)
    for (let y = 2001; y <= 2032; y++) {
      stepWorldYear(world, null, peers, rng);
      stepPeersYear(peers, world);
    }

    assert.equal(getTakeoverSnapshot(peers[0], 2025).canTakeover, false);
    assert.equal(getTakeoverSnapshot(peers[0], 2026).canTakeover, true);
    assert.equal(getTakeoverSnapshot(peers[0], 2030).canTakeover, true);

    // Verify deep clone safety on returned snapshot and >= 2100 boundary guard
    const snap = getTakeoverSnapshot(peers[0], 2030);
    peers[0].snapshots.set(2100, structuredClone(snap.snapshot));
    assert.equal(getTakeoverSnapshot(peers[0], 2100).canTakeover, false);

    snap.snapshot.gdp = 123;
    assert.notEqual(getTakeoverSnapshot(peers[0], 2030).snapshot.gdp, 123);
  });

  it('reconciles externally claimed SingularityBonus back into playerSt and preserves wonders across stepWorldYear', () => {
    const rng = makeRng(808);
    const world = createWorldState('SGP', rng);
    const player = createCountryState('SGP', makeRng(809));
    for (let y = 2001; y <= 2035; y++) {
      stepCountryYear(player, getWorldCtx(world, 'SGP'));
      stepWorldYear(world, player, [], rng);
    }

    // Externally claim SingularityBonus without manually touching player.wonders or player.singularityMult
    assert.equal(claimSingularityBonus(world, 'SGP', 'agi', 4), true);
    assert.equal(player.singularityMult, 1);
    assert.equal(player.wonders.has('agi_dominance'), false);

    stepCountryYear(player, getWorldCtx(world, 'SGP'));
    stepWorldYear(world, player, [], rng);

    assert.equal(player.singularityTrack, 'agi');
    assert.equal(player.singularityMult, 4);
    // Review Focus #4: singularity tracks must NEVER consume the 2-wonder quota in st.wonders
    assert.equal(player.wonders.has('agi_dominance'), false);
    assert.equal(world.nations.SGP.wonders.includes('agi_dominance'), false);
    assert.equal(world.singularityHolders.agi, 'SGP');
    assert.equal(evaluateEndingFor(world, player).id, 'agi_hegemon');
  });

  it('enforces zero annexation, syncs peer war hits/cards/vassals, and preserves 2044 snapshot on 2045 nuclear death', () => {
    const rng = makeRng(909);
    const world = createWorldState('BRA', rng);
    const peers = createPeers('BRA', world, makeRng(910), 4);

    for (let y = 2001; y <= 2035; y++) {
      stepPeersYear(peers, world);
      const tick = stepWorldYear(world, null, peers, rng);
      assert.equal(tick.annexations, 0);
    }

    // Peers actively draft cards & sync army/navy/intel/bloc into world.nations
    const totalPeerCards = peers.reduce((sum, p) => sum + (p.state.ownedCards?.length || 0), 0);
    assert.ok(totalPeerCards > 0, `Expected peers to draft cards via auto_agent, got ${totalPeerCards}`);
    for (const p of peers) {
      const wn = world.nations[p.iso3];
      assert.notEqual(wn.status, 'fallen');
      assert.equal(wn.army, p.state.army);
      assert.equal(wn.navy, p.state.navy);
      assert.equal(wn.intel, p.state.intel);
      assert.equal(wn.blocId, p.state.blocId);
    }

    // Pending war hit from AI geopolitics applies stability loss & warsFought on peer sync
    const hitPeer = peers[0];
    const hitNation = world.nations[hitPeer.iso3];
    const preStab = hitPeer.state.stability;
    const preWars = hitPeer.state.warsFought;
    hitNation.pendingPeerSync.push({
      year: 2036,
      stabilityDelta: -6,
      warsFoughtDelta: 2,
    });
    const prevYearGdp = hitPeer.state.gdp;
    stepPeersYear(peers, world);
    assert.equal(hitPeer.state.warsFought, preWars + 2);
    assert.ok(hitPeer.state.stability < preStab);
    assert.ok(Number.isFinite(hitPeer.state.gdp) && prevYearGdp > 0);
    stepWorldYear(world, null, peers, rng);

    // Peer killed via world status 'nuked' in a 5-year-multiple death year (2045) deletes 2045 snapshot and preserves 2044
    while (world.year < 2044) {
      stepPeersYear(peers, world);
      stepWorldYear(world, null, peers, rng);
    }
    const pDead = peers.find((p) => !p.dead);
    assert.ok(pDead, 'Expected an alive peer before 2045');
    pDead.state.stability = 75;
    pDead.state.treasury = 100;
    pDead.state.cumulativeDebt = 0;

    stepPeersYear(peers, world);
    assert.equal(pDead.dead, false);
    assert.equal(pDead.snapshots.has(2045), true);

    world.nations[pDead.iso3].status = 'nuked';
    stepWorldYear(world, null, peers, rng);
    assert.equal(pDead.dead, true);
    assert.equal(pDead.deathYear, 2045);
    assert.equal(pDead.deathReason, 'nuked');
    assert.equal(pDead.snapshots.has(2045), false);
    const snap2044 = getTakeoverSnapshot(pDead);
    assert.equal(snap2044.canTakeover, true);
    assert.equal(snap2044.year, 2044);
  });

  it('evolves 193 nations for a full century cleanly in < 10ms per year without Chinese strings', () => {
    const worldSimSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/world_sim.js'), 'utf8');
    const peersSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/peers.js'), 'utf8');
    assert.equal(/[\u4e00-\u9fff]/.test(worldSimSrc), false, 'world_sim.js must remain logic-only');
    assert.equal(/[\u4e00-\u9fff]/.test(peersSrc), false, 'peers.js must remain logic-only');

    const rng = makeRng(2100);
    const world = createWorldState('KOR', rng);
    const player = createCountryState('KOR', makeRng(2101));
    applyEffects(player, { economy: 10, tech: 10 });
    const peers = createPeers('KOR', world, makeRng(2102), 4);

    const startMs = performance.now();
    for (let y = 2001; y <= 2100; y++) {
      stepCountryYear(player, getWorldCtx(world, 'KOR'));
      stepPeersYear(peers, world);
      stepWorldYear(world, player, peers, rng);

      // Singularity holder counts never exceed 1 per track
      const agiHolder = world.singularityHolders.agi;
      const supHolder = world.singularityHolders.superhuman;
      if (agiHolder !== null) assert.equal(world.nations[agiHolder].status, 'active');
      if (supHolder !== null) assert.equal(world.nations[supHolder].status, 'active');
    }
    const elapsedMs = performance.now() - startMs;
    const avgMsPerYear = elapsedMs / 100;
    assert.ok(avgMsPerYear < 10, `expected < 10ms/year, took ${avgMsPerYear.toFixed(3)}ms`);

    assert.equal(world.year, 2100);
    assert.equal(world.era, 3);
    assert.ok(world.frontierPerCapita > 100_000);
    assert.ok(
      (world.totalStrikes + world.totalCoups) > 0,
      'expected AI geopolitical strikes/coups across 100 years',
    );
    assert.ok(
      world.worldLog.some((entry) => typeof entry?.key === 'string' && entry.vars && typeof entry.vars === 'object'),
      'expected structured onNews { key, vars } entries routed into world.worldLog',
    );
    for (const c of COUNTRIES_193) {
      const n = world.nations[c.iso3];
      assert.notEqual(n.status, 'fallen', `${c.iso3} must never be annexed (fallen)`);
      assert.ok(Number.isFinite(n.gdp) && n.gdp > 0);
      assert.ok(Number.isFinite(n.pop) && n.pop > 0);
      assert.ok(Number.isFinite(n.powerScore) && n.powerScore >= 0);
      assert.ok(Number.isFinite(n.prosperityScore) && n.prosperityScore >= 0);
    }
  });

  it('tracks exclusive first-holder starArk without altering PowerScore singularity multipliers', () => {
    const world = createWorldState('KOR', makeRng(701));
    world.year = 2064;
    const kor = createCountryState('KOR', makeRng(702));
    kor.year = 2064;
    kor.wonders.add('star_ark');
    const jpn = createCountryState('JPN', makeRng(703));
    jpn.year = 2064;
    jpn.wonders.add('star_ark');

    syncCountryStateIntoNation(world, kor, world.nations.KOR, true);
    assert.equal(world.singularityHolders.starArk, 'KOR');
    assert.equal(world.nations.KOR.singularityTrack, null);
    assert.equal(world.nations.KOR.singularityMult, 1);

    // Second star_ark builder does not overwrite the first holder
    syncCountryStateIntoNation(world, jpn, world.nations.JPN, true);
    assert.equal(world.singularityHolders.starArk, 'KOR');
  });

  it('supports isWorld, lossless snapshotWorld/restoreWorld parity, and external public-input sync', () => {
    const w1 = createWorldState('USA', makeRng(801));
    assert.equal(isWorld(w1), true);
    assert.equal(isWorld({}), false);

    const snap = snapshotWorld(w1);
    const w2 = restoreWorld(snap, 'USA', 802);
    assert.equal(isWorld(w2), true);
    for (let y = 0; y < 5; y += 1) {
      stepWorldYear(w1, null, null, makeRng(900 + y));
      stepWorldYear(w2, null, null, makeRng(900 + y));
    }
    const s1 = snapshotWorld(w1);
    const s2 = snapshotWorld(w2);
    // Explicit rngSeed=802 overrides internal PRNG state; verify world state parity excluding _rngState
    assert.notEqual(s2._rngState, s1._rngState);
    delete s1._rngState;
    delete s2._rngState;
    assert.deepEqual(s2, s1);

    const wExt = createWorldState('FRA', makeRng(803));
    wExt.year = 2030;
    wExt.singularityHolders.starArk = 'FRA';
    wExt.nuclearWinter = 12;
    stepWorldYear(wExt, null, null, makeRng(804));
    assert.equal(wExt.singularityHolders.starArk, 'FRA');
    assert.equal(wExt.nuclearWinter, 11.3);
  });

  it('keeps 1-arg restoreWorld(snapshotWorld(w)) behaviorally equivalent and hides internal geo map on getWorldCtx', () => {
    const w = createWorldState('FRA', makeRng(1401));
    w.year = 2030;
    w.nuclearWinter = 18;
    w.doomsdayClock = 63;
    w.singularityHolders.starArk = 'FRA';

    // Advance once using internal RNG so priv.rng state diverges from initial seed
    stepWorldYear(w, null, null, null);
    assert.equal(w.nations.FRA.isPlayer, true);
    const ctx = getWorldCtx(w, 'FRA');
    assert.equal(('geo' + 'State') in ctx, false);

    // Mutate public fields right before snapshotting (including stale-mirror check)
    w.nuclearWinter = 22;
    w.doomsdayClock = 71;
    w.singularityHolders.starArk = 'DEU';

    const snap = snapshotWorld(w);
    const restored = restoreWorld(snap);
    assert.equal(restored.playerIso3, 'FRA');
    assert.equal(restored.nations.FRA.isPlayer, true);
    assert.equal(restored.nuclearWinter, 22);
    assert.equal(restored.doomsdayClock, 71);
    assert.equal(restored.singularityHolders.starArk, 'DEU');

    // Stale internal starArk mirror inside snapshot must not overwrite newer public singularityHolders.starArk
    const staleSnap = structuredClone(snap);
    staleSnap.singularityHolders.starArk = 'JPN';
    const restoredFromStale = restoreWorld(staleSnap);
    assert.equal(restoredFromStale.singularityHolders.starArk, 'JPN');

    const st = createCountryState('FRA', makeRng(1402));
    st.year = w.year;
    assert.deepEqual(
      legalTargetsFor(restored, st, 'military_strike'),
      legalTargetsFor(w, st, 'military_strike'),
    );

    // Stepping with internal PRNG (no explicit rng arg) produces identical snapshots
    stepWorldYear(w, null, null, null);
    stepWorldYear(restored, null, null, null);
    assert.deepEqual(snapshotWorld(restored), snapshotWorld(w));
  });

  it('DP-1: evaluateEndingFor matches captured pre-T09 oracle for real World, {}, and { year: 2030 }', () => {
    const w = createWorldState('USA', makeRng(901));
    const st = createCountryState('USA', makeRng(901));
    for (let y = 0; y < 30; y += 1) {
      stepWorldYear(w, null, null, makeRng(910 + y));
    }
    st.year = w.year;

    const realEnding = evaluateEndingFor(w, st);
    assert.equal(realEnding.id, 'iron_conqueror');
    assert.deepEqual(realEnding.victoryReport.axisScores, {
      science: 1.48,
      domination: 9.92,
      economic: 3.47,
      diplomatic: 8.46,
      utopia: 0,
    });
    assert.equal(realEnding.victoryReport.blocScore, 22);
    assert.equal(realEnding.victoryReport.playerBlocRank, 4);
    assert.equal(realEnding.victoryReport.playerBlocId, 'us_bloc');
    assert.equal(realEnding.victoryReport.rawOverall, 49.84);
    assert.equal(realEnding.victoryReport.overallScore, 50);
    assert.equal(realEnding.victoryReport.grade, 'C');
    assert.equal(realEnding.victoryReport.topMargin, 1.46);
    assert.equal(realEnding.victoryReport.blocRankings.length, 6);

    for (const nonWorld of [{}, { year: 2030 }]) {
      const e = evaluateEndingFor(nonWorld, st);
      assert.equal(e.id, 'century_superpower');
      assert.deepEqual(e.victoryReport.axisScores, {
        science: 1.48,
        domination: 7.1,
        economic: 4.62,
        diplomatic: 2.31,
        utopia: 0,
      });
      assert.equal(e.victoryReport.rawOverall, 48.44);
      assert.equal(e.victoryReport.overallScore, 48);
      assert.equal(e.victoryReport.grade, 'C');
      assert.equal(e.victoryReport.topMargin, 2.48);
    }

    assert.equal(evaluateVictoryFor(w, st).overallScore, 50);
    assert.equal(singularityUnlockFor(w, st), null);
  });

  it('T10: exposes previewStrategicAction, executeStrategicAction (PMF-3 boundary), draftContextFor, and resolveBlocFounder', () => {
    const w = createWorldState('USA', makeRng(1001));
    const st = createCountryState('USA', makeRng(1001));
    st.year = 2030;
    w.year = 2030;
    st.treasury = 120;
    st.pc = 10;

    const ctx = draftContextFor(w, st);
    assert.equal(ctx.blocId, 'us_bloc');
    assert.equal(ctx.isBlocLeader, true);
    assert.equal(ctx.inTop2Bloc, true);
    assert.equal(ctx.isCoastal, true);
    assert.equal(ctx.isVassal, false);

    // non-World static fallback
    const nonWorldCtx = draftContextFor({}, st);
    assert.equal(nonWorldCtx.isCoastal, true);
    assert.equal(nonWorldCtx.inTop2Bloc, false);

    // resolveBlocFounder('stay') clamps cohesion +6
    w.blocs.us_bloc.cohesion = 97;
    const stayRes = resolveBlocFounder(w, st, 'stay', makeRng(1002));
    assert.equal(stayRes.ok, true);
    assert.equal(w.blocs.us_bloc.cohesion, 100);

    // resolveBlocFounder('found', ..., { force: true }) passes force through
    const braW = createWorldState('BRA', makeRng(1003));
    const braSt = createCountryState('BRA', makeRng(1003));
    braSt.year = 2030;
    braW.year = 2030;
    const foundRes = resolveBlocFounder(braW, braSt, 'found', makeRng(1004), { force: true });
    assert.equal(foundRes.ok, true);
    assert.ok(foundRes.blocId);
    assert.equal(braSt.customBlocFounded, true);

    // previewStrategicAction matches executeStrategicAction and PMF-3 does not touch powerRankMap or historyLog
    const rankMapBefore = structuredClone(w.powerRankMap);
    const logLenBefore = st.historyLog.length;
    const preview = previewStrategicAction(w, st, 'mediate', {});
    const execRes = worldExecuteStrategicAction(w, st, 'mediate', {}, makeRng(1005));
    assert.equal(execRes.ok, preview.ok);
    assert.deepEqual(w.powerRankMap, rankMapBefore);
    assert.equal(st.historyLog.length, logLenBefore);
  });

  it('T11: exposes legalTargetsFor (unfiltered, reads mods.land_hops) and reachabilityFor (optional forces)', () => {
    const w = createWorldState('DEU', makeRng(1101));
    const st = createCountryState('DEU', makeRng(1101));
    st.year = 2048;
    w.year = 2048;
    st.army = 75;
    st.navy = 75;

    assert.equal(reachabilityFor({}, 'DEU').hasData, false);
    const reachDefault = reachabilityFor(w, 'DEU', 0);
    assert.equal(reachDefault.hasData, true);
    const reachWithForces = reachabilityFor(w, 'DEU', 0, { army: 75, navy: 75 });
    assert.equal(reachWithForces.navyMode, 'bluewater');

    const baseTargets = legalTargetsFor(w, st, 'military_strike');
    assert.equal(baseTargets.length, 192);
    const sample = baseTargets[0];
    for (const k of ['iso3', 'status', 'hasNukes', 'isPlayer', 'powerScore', 'sameBlocOrVassal', 'createsCycle', 'modeOptions', 'check']) {
      assert.ok(k in sample, `missing field ${k}`);
    }
    const baseArmyCount = baseTargets.filter((t) => t.modeOptions.includes('army')).length;

    st.ownedCards = ['p_heartland_empire'];
    const boostedTargets = legalTargetsFor(w, st, 'military_strike');
    const boostedArmyCount = boostedTargets.filter((t) => t.modeOptions.includes('army')).length;
    assert.ok(boostedArmyCount > baseArmyCount, `expected land_hops=2 to widen army reach (${baseArmyCount} -> ${boostedArmyCount})`);
  });

  it('T12: exposes auditArmyContiguity (incl. targetIso3 oracle), countVassalCycles, getLandComponents, and public world counters', () => {
    const w = createWorldState('USA', makeRng(1201));
    assert.ok(getLandComponents().length === 193);
    assert.equal(countVassalCycles(w), 0);
    const cleanAudit = auditArmyContiguity(w, 'USA', 0, 50);
    assert.equal(cleanAudit.violations, 0);
    assert.ok(cleanAudit.checkedNations >= 1);

    // Known cross-sea target (USA -> JPN) must report violations === 1
    const crossSea = auditArmyContiguity(w, 'USA', 0, 50, 'JPN');
    assert.equal(crossSea.violations, 1);
    assert.equal(crossSea.checkedNations, 1);

    // Post-strike contiguous vassal must still report violations === 0
    const usaSt = createCountryState('USA', makeRng(1202));
    usaSt.year = 2035;
    usaSt.treasury = 500;
    usaSt.pc = 20;
    usaSt.army = 95;
    w.year = 2035;
    syncCountryStateIntoNation(w, usaSt, w.nations.USA, false);
    const armyTarget = legalTargetsFor(w, usaSt, 'military_strike')
      .find((t) => t.status === 'active' && !t.sameBlocOrVassal && !t.hasNukes && !t.createsCycle && t.modeOptions.includes('army') && t.check.ok);
    assert.ok(armyTarget, 'expected a valid contiguous army strike target for USA');
    const armyStrike = worldExecuteStrategicAction(w, usaSt, 'military_strike', { targetIso3: armyTarget.iso3, mode: 'army' }, makeRng(1203));
    assert.equal(armyStrike.ok, true);
    assert.equal(w.nations[armyTarget.iso3].overlordIso3, 'USA');
    assert.equal(auditArmyContiguity(w, 'USA', 0, 95, armyTarget.iso3).violations, 0);

    for (const k of ['totalUsurpations', 'customBlocsCreated', 'totalCoups', 'totalStrikes']) {
      assert.ok(Object.keys(w).includes(k), `missing public counter ${k}`);
    }
    w.year = 2030;
    for (let y = 0; y < 10; y += 1) {
      stepWorldYear(w, null, null, makeRng(1210 + y));
    }
    for (const k of ['totalUsurpations', 'customBlocsCreated', 'totalCoups', 'totalStrikes']) {
      assert.ok(Number.isInteger(w[k]) && w[k] >= 0, `counter ${k} must be a non-negative integer`);
    }
    assert.ok((w.totalStrikes + w.totalCoups) > 0, 'expected geopolitical counters to advance over 10 years');
  });

  it('T13: hides internal World properties and singularityStarArk mirror from public world object', () => {
    const w = createWorldState('USA', makeRng(1301));
    const keys = Object.keys(w);
    const propNames = Object.getOwnPropertyNames(w);
    const forbiddenProps = ['geo' + 'State', '_nationList', '_rng', 'getWorldCtx', 'singularityStarArk'];
    for (const forbidden of forbiddenProps) {
      assert.equal(keys.includes(forbidden), false, `Object.keys(world) must not include ${forbidden}`);
      assert.equal(propNames.includes(forbidden), false, `world must not expose own property ${forbidden}`);
      assert.equal(forbidden in w, false, `world must not expose ${forbidden}`);
    }
    const restored = restoreWorld(snapshotWorld(w), 'USA', 1302);
    for (const forbidden of forbiddenProps) {
      assert.equal(forbidden in restored, false, `restored world must not expose ${forbidden}`);
    }
  });
});
