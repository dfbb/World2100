import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { makeRng } from '../js/rng.js';
import { createCountryState } from '../js/engine/sim.js';
import { evaluateEndingFor, createWorldState, snapshotWorld } from '../js/engine/world_sim.js';
import { AGENT_PROFILES } from '../js/data/agent_profiles.js';
import { runSimulatedGame } from '../scripts/sim_headless.mjs';
import { GameController } from '../js/main.js';
import { createPeers } from '../js/engine/peers.js';
import { autoMaintainPolicies, chooseAutoOption } from '../js/engine/auto_agent.js';
import * as sessionMod from '../js/engine/session.js';
import {
  createSession,
  beginYear,
  resolveYearChoice,
  yearRngSeed,
  AUTO_AGENT_SALT,
  switchPolicy,
  openDraft,
  rerollDraft,
  pickDraft,
  resolveBlocFounder,
  executeAction,
  takeoverPeer,
  exitPeerTakeover,
  setClassroomMode,
} from '../js/engine/session.js';

function makeSilentTimers() {
  let id = 1;
  return {
    setInterval: () => id++,
    clearInterval: () => {},
    setTimeout: () => id++,
    clearTimeout: () => {},
  };
}

describe('session.js year turn contract (T15)', () => {
  it('matches GameController.startGame initial world/st seed order and syncs blocId/overlordIso3 (PMF-4)', () => {
    const seed = 202655;
    const ctrl = new GameController({ rngSeed: seed, timerApi: makeSilentTimers(), storage: null });
    ctrl.startGame('FRA');

    const session = createSession({
      playerIso3: 'FRA',
      seed,
      withPeers: true,
      enableEvents: true,
      classroomMode: false,
    });

    assert.deepEqual(snapshotWorld(session.world), snapshotWorld(ctrl.world));
    assert.deepEqual(session.st, ctrl.st);
    assert.equal(session.st.blocId, session.world.nations.FRA.blocId);
    assert.equal(session.st.overlordIso3, session.world.nations.FRA.overlordIso3);
    assert.equal(session.peers.length, 4);

    // Direct PMF-4 check: withPeers: false leaves peers empty without altering world/st RNG order
    const solo = createSession({
      playerIso3: 'FRA',
      seed,
      withPeers: false,
      enableEvents: true,
      classroomMode: false,
    });
    assert.equal(solo.peers.length, 0);
    const sessionNorm = snapshotWorld(session.world);
    for (const n of Object.values(sessionNorm.nations)) n.isPeer = false;
    assert.deepEqual(snapshotWorld(solo.world), sessionNorm);
    assert.deepEqual(solo.st, session.st);
  });

  it('transitions cleanly between choice, resolved, and ended phases and throws on illegal resolveYearChoice', () => {
    const session = createSession({
      playerIso3: 'SGP',
      seed: 4242,
      withPeers: true,
      enableEvents: true,
      classroomMode: false,
    });

    assert.throws(() => resolveYearChoice(session, 'opt_0'));

    let sawChoice = false;
    let sawResolved = false;
    let sawEnded = false;
    for (let i = 0; i < 120; i += 1) {
      const outcome = beginYear(session);
      assert.ok(Array.isArray(outcome.facts));
      assert.ok(Array.isArray(outcome.cues));
      if (outcome.phase === 'choice') {
        sawChoice = true;
        assert.ok(outcome.pending);
        const optKey = outcome.pending.options?.[0]?.key;
        const resolved = resolveYearChoice(session, optKey);
        assert.ok(resolved.phase === 'resolved' || resolved.phase === 'ended');
        if (resolved.phase === 'ended') {
          sawEnded = true;
          break;
        }
        assert.throws(() => resolveYearChoice(session, optKey));
      } else if (outcome.phase === 'resolved') {
        sawResolved = true;
        assert.equal(outcome.pending, null);
        assert.throws(() => resolveYearChoice(session, 'opt_0'));
      } else if (outcome.phase === 'ended') {
        sawEnded = true;
        break;
      }
    }

    assert.equal(sawChoice, true);
    assert.equal(sawResolved, true);
    assert.equal(sawEnded, true);
    assert.equal(session.worldSnapshots.has(2026), true);
    assert.equal(session.worldSnapshots.has(2030), true);
    assert.equal(session.worldSnapshots.has(2095), true);
  });

  it('hides internal peer snapshot helpers from public exports and syncs ranks in resolveBlocFounder/takeoverPeer', () => {
    assert.equal('serializePeersSnapshot' in sessionMod, false);
    assert.equal('restorePeersSnapshot' in sessionMod, false);

    const session = createSession({
      playerIso3: 'FRA',
      seed: 202688,
      withPeers: true,
      enableEvents: false,
      classroomMode: false,
    });
    session.pendingBlocFounder = { cardId: 'p_bloc_founder', year: 2000, blocId: session.st.blocId, blocRank: 1 };
    session.st.powerRank = 999;
    session.st.prosperityRank = 999;
    const rb = resolveBlocFounder(session, 'stay');
    assert.equal(rb.ok, true);
    assert.equal(session.st.powerRank, session.world.powerRankMap.FRA);
    assert.equal(session.st.prosperityRank, session.world.prosperityRankMap.FRA);

    while (Number(session.st.year) < 2040 && session.phase !== 'ended') {
      beginYear(session);
    }
    const peer = session.peers.find((p) => !p.dead && p.snapshots?.has(2040));
    assert.ok(peer);
    peer.snapshots.get(2040).powerRank = 999;
    peer.snapshots.get(2040).prosperityRank = 999;
    const take = takeoverPeer(session, peer.iso3, 2040);
    assert.equal(take.ok, true);
    assert.equal(session.st.powerRank, session.world.powerRankMap[peer.iso3]);
    assert.equal(session.st.prosperityRank, session.world.prosperityRankMap[peer.iso3]);
  });

  it('routes autoMaintainPolicies through provided session ops adapter', () => {
    const session = createSession({
      playerIso3: 'USA',
      seed: 30301,
      withPeers: false,
      enableEvents: false,
      classroomMode: false,
    });
    session.st.year = 2030;
    session.world.year = 2030;
    session.st.treasury = 200;
    session.st.pc = 12;
    const seen = [];
    const ops = {
      switchPolicy: (slot, value) => {
        seen.push(['switchPolicy', slot, value]);
        return switchPolicy(session, slot, value);
      },
      openDraft: (pillar) => {
        seen.push(['openDraft', pillar]);
        return openDraft(session, pillar);
      },
      pickDraft: (cardId, opts) => {
        seen.push(['pickDraft', cardId]);
        return pickDraft(session, cardId, opts);
      },
      resolveBlocFounder: (choice) => {
        seen.push(['resolveBlocFounder', choice]);
        return resolveBlocFounder(session, choice);
      },
      executeAction: (actionId, payload) => {
        seen.push(['executeAction', actionId]);
        return executeAction(session, actionId, payload);
      },
    };
    autoMaintainPolicies(session.st, session.world, 'tech', makeRng(991), ops);
    assert.ok(seen.some((c) => c[0] === 'openDraft'), `expected openDraft call, got ${JSON.stringify(seen)}`);
    assert.ok(seen.some((c) => c[0] === 'pickDraft'), `expected pickDraft call, got ${JSON.stringify(seen)}`);
    assert.ok(seen.some((c) => c[0] === 'switchPolicy'), `expected switchPolicy call, got ${JSON.stringify(seen)}`);
  });

  it('executes mid-year functions without advancing year and round-trips takeoverPeer/exitPeerTakeover (T16)', () => {
    const session = createSession({
      playerIso3: 'FRA',
      seed: 202699,
      withPeers: true,
      enableEvents: true,
      classroomMode: false,
    });
    session.st.year = 2040;
    session.world.year = 2040;
    session.st.treasury = 250;
    session.st.pc = 15;

    const sw = switchPolicy(session, 'budgetFocus', 'tech_gamble');
    assert.equal(sw.ok, true);
    assert.equal(session.st.year, 2040);
    assert.equal(session.world.year, 2040);

    setClassroomMode(session, true);
    assert.equal(session.st.classroomMode, true);
    assert.equal(session.world.classroomMode, true);
    assert.equal(session.st.year, 2040);

    const draft = openDraft(session, 'tech');
    assert.equal(draft.ok, true);
    assert.equal(draft.optionIds.length, 3);
    assert.equal(session.st.year, 2040);

    const rr = rerollDraft(session, 'tech');
    assert.equal(rr.ok, true);
    assert.equal(session.st.year, 2040);

    const picked = pickDraft(session, rr.pending.optionIds[0]);
    assert.equal(picked.ok, true);
    assert.equal(session.st.year, 2040);

    // Top-2 bloc founder resolution without advancing year
    const myBloc = session.world.blocs[session.st.blocId];
    myBloc.rank = 1;
    myBloc.leaderIdx = myBloc.leaderIdx === 0 ? 1 : 0;
    const bf = pickDraft(session, 'p_bloc_founder', { free: true });
    assert.equal(bf.ok, true);
    assert.equal(bf.blocFounderNeedsChoice, true);
    const bfRes = resolveBlocFounder(session, 'stay');
    assert.equal(bfRes.ok, true);
    assert.equal(session.st.year, 2040);

    const bond = executeAction(session, 'issue_bond', {});
    assert.equal(bond.ok, true);
    assert.equal(session.st.year, 2040);
    assert.equal(session.world.year, 2040);

    // Run real session to 2045 to capture real peer snapshots and round-trip takeover
    const run = createSession({
      playerIso3: 'BRA',
      seed: 888333,
      withPeers: true,
      enableEvents: false,
      classroomMode: false,
    });
    for (let i = 0; i < 45; i += 1) {
      beginYear(run);
    }
    const origIso = run.st.iso3;
    const origYear = run.st.year;
    const origStSnap = structuredClone(run.st);
    const origWorldSnap = snapshotWorld(run.world);
    const peer = run.peers.find((p) => !p.dead && p.snapshots?.has(2040));
    assert.ok(peer);

    const take = takeoverPeer(run, peer.iso3, 2040);
    assert.equal(take.ok, true);
    assert.equal(take.canTakeover, true);
    assert.equal(run.st.iso3, peer.iso3);
    assert.equal(run.st.year, 2040);
    assert.equal(run.selfStack.length, 1);

    beginYear(run);
    assert.equal(run.st.year, 2041);

    const exit = exitPeerTakeover(run);
    assert.equal(exit.ok, true);
    assert.equal(run.selfStack.length, 0);
    assert.equal(run.st.iso3, origIso);
    assert.equal(run.st.year, origYear);
    assert.deepEqual(run.st, origStSnap);
    assert.deepEqual(snapshotWorld(run.world), origWorldSnap);
  });

  it('matches runSimulatedGame summary strictly with direct createSession + profile driver (T18)', () => {
    const profile = AGENT_PROFILES.find((p) => p.id === 'science_singularity');
    const summary = runSimulatedGame({
      iso3: 'USA',
      agentId: 'science_singularity',
      seed: 1,
      driver: 'archetypes',
      enableEvents: true,
      withPeers: false,
    });

    const session = createSession({
      playerIso3: 'USA',
      seed: 1,
      withPeers: false,
      enableEvents: true,
      classroomMode: false,
    });
    const sessionOps = {
      switchPolicy: (slot, value) => switchPolicy(session, slot, value),
      openDraft: (pillar) => openDraft(session, pillar),
      pickDraft: (cardId, opts) => pickDraft(session, cardId, opts),
      resolveBlocFounder: (choice) => resolveBlocFounder(session, choice),
      executeAction: (actionId, payload) => executeAction(session, actionId, payload),
    };
    while (session.phase !== 'ended') {
      const targetYear = Number(session.st.year) + 1;
      const autoRng = makeRng((yearRngSeed(session, targetYear) ^ AUTO_AGENT_SALT) >>> 0);
      autoMaintainPolicies(session.st, session.world, profile, autoRng, sessionOps);
      if (session.phase === 'ended') break;
      const turn = beginYear(session);
      if (turn.phase === 'choice') {
        const picked = chooseAutoOption(session.st, session.world, turn.pending, profile, autoRng);
        resolveYearChoice(session, picked?.key);
      }
    }

    const ending = evaluateEndingFor(session.world, session.st);
    const vr = ending.victoryReport;
    assert.equal(summary.dead, Boolean(session.st.dead));
    assert.equal(summary.endingId, ending.id);
    assert.equal(summary.primaryVictory, vr.primaryVictory);
    assert.equal(summary.rawOverall, Number(vr.rawOverall ?? 0));
    assert.equal(summary.overallScore, Number(vr.overallScore ?? 0));
    assert.equal(summary.treasury, Number(session.st.treasury ?? 0));
    assert.equal(summary.debt, Number(session.st.cumulativeDebt ?? 0));
    assert.equal(summary.stability, Number(session.st.stability ?? 0));
    assert.equal(summary.tech, Number(session.st.tech ?? 0));
    assert.equal(summary.powerRank, Number(session.st.powerRank ?? 193));
    assert.equal(summary.prosperityRank, Number(session.st.prosperityRank ?? 193));
    assert.deepEqual(summary.axisScores, { ...vr.axisScores });
  });
});
