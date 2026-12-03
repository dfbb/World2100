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
  releaseSingularityIfHeld,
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
    assert.deepEqual(world.singularityHolders, { agi: null, superhuman: null });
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
      stepCountryYear(player, world.getWorldCtx('SGP'));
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

    // Era 1 TechMultiplier is capped at <= 1.3x
    const testNation = { ...world.nations.USA, tech: 195, stability: 100, wonders: ['space_elevator', 'star_ark'] };
    const baseTechZero = computePowerScore({ ...testNation, tech: 0, wonders: [] }, 2025, false);
    const maxEra1 = computePowerScore(testNation, 2025, false);
    assert.ok(maxEra1 / baseTechZero <= 1.300001, `Era 1 multiplier exceeded 1.3x: ${maxEra1 / baseTechZero}`);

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
      stepCountryYear(player, world.getWorldCtx('BRA'));
      stepPeersYear(peers, world);
      stepWorldYear(world, player, peers, rng);
    }
    assert.equal(getTakeoverSnapshot(peers[0]).canTakeover, false);

    // Advance to 2035: canTakeover=true with complete CountryState collections
    for (let y = 2026; y <= 2035; y++) {
      stepCountryYear(player, world.getWorldCtx('BRA'));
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
    const stepRestored = stepCountryYear(restored, world.getWorldCtx(restored.iso3));
    assert.equal(Number.isFinite(restored.gdp), true);
    assert.equal(typeof stepRestored.dead, 'boolean');

    // Sync check: mutate peer[1] tech in 2036 and verify bidirectional sync to world.nations
    const targetPeer = peers[1];
    targetPeer.state.tech = 128;
    stepCountryYear(player, world.getWorldCtx('BRA'));
    stepPeersYear(peers, world);
    stepWorldYear(world, player, peers, rng);
    assert.equal(world.nations[targetPeer.iso3].tech, targetPeer.state.tech);

    // Advance to 2041 cleanly
    for (let y = 2037; y <= 2041; y++) {
      stepCountryYear(player, world.getWorldCtx('BRA'));
      stepPeersYear(peers, world);
      stepWorldYear(world, player, peers, rng);
    }
    assert.equal(peers[0].dead, false);

    // Kill peer[0] in 2042 via annexation in world; verify 2041 pre-death snapshot is preserved
    world.nations[peers[0].iso3].status = 'fallen';
    world.nations[peers[0].iso3].fallenTo = 'USA';
    stepCountryYear(player, world.getWorldCtx('BRA'));
    stepPeersYear(peers, world);
    stepWorldYear(world, player, peers, rng);

    assert.equal(peers[0].dead, true);
    assert.equal(peers[0].deathYear, 2042);
    assert.equal(peers[0].deathReason, 'annexed');
    const preDeathSnap = getTakeoverSnapshot(peers[0]);
    assert.equal(preDeathSnap.canTakeover, true);
    assert.equal(preDeathSnap.year, 2041);
    assert.equal(preDeathSnap.snapshot.dead, false);
    assert.equal(preDeathSnap.snapshot.year, 2041);

    // Also test a peer dying via sim.js internal dissolution in 2043 after surviving 2042
    if (!peers[2].dead) {
      // Advance 1 step to make sure peers[2] is alive at 2042
      stepCountryYear(player, world.getWorldCtx('BRA'));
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

    // Mark SGP fallen -> releaseSingularityIfHeld allows USA to claim 'agi'
    world.nations.SGP.status = 'fallen';
    world.nations.SGP.fallenTo = 'IDN';
    releaseSingularityIfHeld(world, 'SGP');
    assert.equal(world.singularityHolders.agi, null);
    assert.equal(world.nations.SGP.singularityTrack, null);
    assert.equal(world.nations.SGP.singularityMult, 1);

    assert.equal(claimSingularityBonus(world, 'USA', 'agi'), true);
    assert.equal(world.singularityHolders.agi, 'USA');

    // stepWorldYear auto-releases singularity if holder becomes nuked/submerged/fallen
    world.nations.ISL.status = 'submerged';
    stepWorldYear(world, null, [], makeRng(123));
    assert.equal(world.singularityHolders.superhuman, null);

    // Era 2+ non-singularity max multiplier reaches 12x (6.0x tech * 2.0x wonder)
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
    assert.ok(Math.abs(maxNonSing / zeroBase - 12.0) < 0.01, `expected 12.0x max, got ${maxNonSing / zeroBase}`);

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

    // Verify deep clone safety on returned snapshot
    const snap = getTakeoverSnapshot(peers[0], 2030);
    snap.snapshot.gdp = 123;
    assert.notEqual(getTakeoverSnapshot(peers[0], 2030).snapshot.gdp, 123);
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
      stepCountryYear(player, world.getWorldCtx('KOR'));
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
    assert.ok(world.globalWars.length > 0, 'expected post-2026 wars across 100 years');
    for (const c of COUNTRIES_193) {
      const n = world.nations[c.iso3];
      assert.ok(Number.isFinite(n.gdp) && n.gdp > 0);
      assert.ok(Number.isFinite(n.pop) && n.pop > 0);
      assert.ok(Number.isFinite(n.powerScore) && n.powerScore >= 0);
      assert.ok(Number.isFinite(n.prosperityScore) && n.prosperityScore >= 0);
    }
  });
});
