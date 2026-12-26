/**
 * World 2100 Session / Year Turn coordinator (single source of truth for annual ordering).
 * Strictly downward dependencies: never imports auto_agent, ui, or i18n.
 */

import { makeRng } from '../rng.js';
import { clamp } from '../data/contracts.js';
import { COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { PILLARS } from '../data/cards_112.js';
import {
  createCountryState,
  stepCountryYear,
  switchPolicy as simSwitchPolicy,
  updateRankTelemetry,
  recordHighlight,
  serializeCountryState,
  restoreCountryState,
} from './sim.js';
import {
  canDraftPillar,
  openOrGetPendingDraft,
  rerollPendingDraft,
  activateCard,
  deriveCardMods,
} from './card_draft.js';
import {
  createWorldState,
  stepWorldYear,
  syncCountryStateIntoNation,
  applyPendingPeerSync,
  refreshRankings,
  getWorldCtx,
  pushWorldLogEntry,
  createWorldNewsHandler,
  snapshotWorld,
  restoreWorld,
  evaluateVictoryFor,
  executeStrategicAction as worldExecuteStrategicAction,
  draftContextFor,
  resolveBlocFounder as worldResolveBlocFounder,
} from './world_sim.js';
import { createPeers, stepPeersYear, getTakeoverSnapshot } from './peers.js';
import { pickYearlyEvents, resolveEventOption, applyAmbientLog } from './event_runner.js';

const VALID_PILLARS = new Set(PILLARS);

function makeActionRng(session, salt = 0) {
  const year = Number(session.st?.year ?? 2000);
  const seed = (
    (Number(session.seed ?? 0) >>> 0)
    ^ Math.imul(year + 17, 2654435761)
    ^ Math.imul((Number(session.actionSeq ?? 0) + 1) + salt, 2246822519)
  ) >>> 0;
  return makeRng(seed || 1);
}

function refreshPlayerVictorySnapshot(session) {
  if (!session.st) return;
  const cardMods = deriveCardMods(session.st.ownedCards || []);
  session.st.lastVictorySnapshot = evaluateVictoryFor(session.world, session.st, { cardMods });
}

export const AUTO_AGENT_SALT = 0x9E3779B9;

const DEFAULT_MEDIA_KEYS = Object.freeze({
  state: 'media.ambient.state',
  market: 'media.ambient.market',
  tabloid: 'media.ambient.tabloid',
});

function getEraFromYear(year) {
  if (year < 2026) return 1;
  if (year < 2060) return 2;
  return 3;
}

function _syncPlayerAndRankings(session) {
  if (!session?.world?.nations?.[session.st?.iso3]) return;
  syncCountryStateIntoNation(session.world, session.st, session.world.nations[session.st.iso3], true);
  refreshRankings(session.world);
  session.st.powerRank = session.world.powerRankMap[session.st.iso3] ?? session.st.powerRank;
  session.st.prosperityRank = session.world.prosperityRankMap[session.st.iso3] ?? session.st.prosperityRank;
}

function serializePeersSnapshot(peers) {
  return (peers || []).map((p) => ({
    iso3: p.iso3,
    dead: Boolean(p.dead),
    deathYear: p.deathYear ?? null,
    deathReason: p.deathReason ?? null,
    state: p.state ? serializeCountryState(p.state) : null,
    snapshots: p.snapshots instanceof Map
      ? Array.from(p.snapshots.entries()).map(([y, snap]) => [y, structuredClone(snap)])
      : [],
    _prevAliveYear: p._prevAliveYear ?? null,
    _prevAliveSnapshot: p._prevAliveSnapshot ? structuredClone(p._prevAliveSnapshot) : null,
    _lastAliveYear: p._lastAliveYear ?? null,
    _lastAliveSnapshot: p._lastAliveSnapshot ? structuredClone(p._lastAliveSnapshot) : null,
  }));
}

function restorePeersSnapshot(serializedPeers, excludeIso3, rngSeed) {
  const out = [];
  for (let i = 0; i < (serializedPeers || []).length; i += 1) {
    const p = serializedPeers[i];
    if (!p || p.iso3 === excludeIso3 || !p.state) continue;
    const state = restoreCountryState(p.state);
    out.push({
      iso3: p.iso3,
      state,
      snapshots: new Map(p.snapshots || []),
      dead: Boolean(p.dead),
      deathYear: p.deathYear ?? null,
      deathReason: p.deathReason ?? null,
      _rng: makeRng(((rngSeed || 1) ^ Math.imul(i + 17, 2654435761)) >>> 0),
      _prevAliveYear: p._prevAliveYear ?? state.year,
      _prevAliveSnapshot: p._prevAliveSnapshot ? structuredClone(p._prevAliveSnapshot) : null,
      _lastAliveYear: p._lastAliveYear ?? state.year,
      _lastAliveSnapshot: p._lastAliveSnapshot ? structuredClone(p._lastAliveSnapshot) : null,
    });
  }
  return out;
}

export function yearRngSeed(session, year) {
  return ((Number(session?.seed ?? 0) >>> 0) ^ Math.imul(Number(year), 2654435761)) >>> 0;
}

/**
 * Create a new simulation session following exact PMF-4 seed consumption order:
 * 1) world, 2) player st (+ initial blocId/overlordIso3 sync), 3) peers (only if withPeers).
 */
export function createSession({
  playerIso3,
  seed = 1,
  withPeers = true,
  enableEvents = true,
  classroomMode = false,
} = {}) {
  const normalizedSeed = Number(seed) >>> 0;
  const rootRng = makeRng(normalizedSeed);
  const world = createWorldState(playerIso3, makeRng(rootRng.int(1, 0x7FFFFFFF)), {
    classroomMode: Boolean(classroomMode),
  });
  const st = createCountryState(playerIso3, makeRng(rootRng.int(1, 0x7FFFFFFF)), {
    classroomMode: Boolean(classroomMode),
  });
  if (world?.nations?.[playerIso3]) {
    st.blocId = world.nations[playerIso3].blocId ?? null;
    st.overlordIso3 = world.nations[playerIso3].overlordIso3 ?? null;
  }
  st.reflectionQuotes = [];
  const peers = withPeers
    ? createPeers(playerIso3, world, makeRng(rootRng.int(1, 0x7FFFFFFF)), 4)
    : [];

  return {
    playerIso3,
    seed: normalizedSeed,
    withPeers: Boolean(withPeers),
    enableEvents: Boolean(enableEvents),
    classroomMode: Boolean(classroomMode),
    world,
    st,
    peers,
    worldSnapshots: new Map(),
    _prevWorldSnap: null,
    selfStack: [],
    actionSeq: 0,
    phase: 'ready',
    pendingEvent: null,
    pendingBlocFounder: null,
    pendingMedia: {
      eventId: null,
      keys: { ...DEFAULT_MEDIA_KEYS },
    },
  };
}

function collectPeerWorldLogs(session, peerPreStep, targetYear, facts) {
  const { world, peers } = session;
  if (!world || !Array.isArray(peers)) return;
  for (const peer of peers) {
    if (!peer || !peer.state) continue;
    const iso3 = peer.iso3 || peer.state.iso3;
    const snap = iso3 ? peerPreStep.get(iso3) : null;
    if (!snap) continue;

    const newHistory = Array.isArray(peer.state.historyLog)
      ? peer.state.historyLog.slice(snap.historyLen)
      : [];
    for (const entry of newHistory) {
      if (!entry) continue;
      if (entry.kind === 'bankruptcy') {
        const logEntry = {
          year: targetYear,
          kind: 'peer_bankruptcy',
          iso3,
          bankruptCount: Number(entry.bankruptCount ?? peer.state.bankruptCount ?? 1),
          isPeer: true,
        };
        pushWorldLogEntry(world, logEntry);
        facts.push({ kind: 'world_log', entry: logEntry });
      } else if (entry.kind === 'coup_reset') {
        const logEntry = {
          year: targetYear,
          kind: 'peer_coup',
          iso3,
          factionId: entry.factionId,
          regime: entry.regime,
          isPeer: true,
        };
        pushWorldLogEntry(world, logEntry);
        facts.push({ kind: 'world_log', entry: logEntry });
      } else if (entry.kind === 'ultimatum') {
        const logEntry = {
          year: targetYear,
          kind: 'peer_ultimatum',
          iso3,
          factionId: entry.factionId,
          isPeer: true,
        };
        pushWorldLogEntry(world, logEntry);
        facts.push({ kind: 'world_log', entry: logEntry });
      } else if (entry.kind === 'scandal_leak') {
        const logEntry = {
          year: targetYear,
          kind: 'peer_scandal',
          iso3,
          ledgerCount: Number(entry.ledgerCount ?? peer.state.secretLedger?.length ?? 0),
          isPeer: true,
        };
        pushWorldLogEntry(world, logEntry);
        facts.push({ kind: 'world_log', entry: logEntry });
      } else if (entry.kind === 'secret_project_complete') {
        const logEntry = {
          year: targetYear,
          kind: 'peer_project',
          iso3,
          projectId: entry.projectId,
          isPeer: true,
        };
        pushWorldLogEntry(world, logEntry);
        facts.push({ kind: 'world_log', entry: logEntry });
      }
    }

    const newRegimes = Array.isArray(peer.state.regimeChanges)
      ? peer.state.regimeChanges.slice(snap.regimeLen)
      : [];
    for (const rc of newRegimes) {
      if (!rc) continue;
      const logEntry = {
        year: targetYear,
        kind: 'peer_regime',
        iso3,
        from: rc.from,
        to: rc.to,
        isPeer: true,
      };
      pushWorldLogEntry(world, logEntry);
      facts.push({ kind: 'world_log', entry: logEntry });
    }

    const nextRank = Number(world.powerRankMap?.[iso3] ?? world.nations?.[iso3]?.powerRank ?? 0);
    if (snap.powerRank >= 1 && nextRank >= 1 && Math.abs(nextRank - snap.powerRank) >= 10) {
      const logEntry = {
        year: targetYear,
        kind: 'peer_rank_jump',
        iso3,
        rankBefore: Math.round(snap.powerRank),
        rankAfter: Math.round(nextRank),
        isPeer: true,
      };
      pushWorldLogEntry(world, logEntry);
      facts.push({ kind: 'world_log', entry: logEntry });
    }

    if (!snap.singularityTrack && peer.state.singularityTrack) {
      const track = peer.state.singularityTrack;
      const alreadyLogged = (world.worldLog || []).some(
        (e) => e.year === targetYear && e.kind === 'singularity' && e.iso3 === iso3 && e.track === track,
      );
      if (!alreadyLogged) {
        const logEntry = {
          year: targetYear,
          kind: 'singularity',
          iso3,
          track,
          isPeer: true,
        };
        pushWorldLogEntry(world, logEntry);
        facts.push({ kind: 'world_log', entry: logEntry });
      }
    }

    if (!snap.dead && (peer.dead || peer.state.dead)) {
      const killedInWorldLog = (world.worldLog || []).some(
        (e) => e.year === targetYear && (
          (e.kind === 'war_annex' && e.loser === iso3)
          || (e.kind === 'war_nuke' && e.target === iso3)
          || ((e.kind === 'nation_submerged' || e.kind === 'nation_dissolved') && e.iso3 === iso3)
        ),
      );
      if (!killedInWorldLog) {
        const logEntry = {
          year: targetYear,
          kind: 'peer_death',
          iso3,
          reason: peer.deathReason || peer.state.deathReason || 'dissolved',
          isPeer: true,
        };
        pushWorldLogEntry(world, logEntry);
        facts.push({ kind: 'world_log', entry: logEntry });
      }
    }
  }
}

function captureWorldSnapshots(session, targetYear) {
  const { world, peers, worldSnapshots } = session;
  if (!world || !Array.isArray(peers) || peers.length === 0) return;
  if (targetYear === 2026 || (targetYear >= 2026 && targetYear % 5 === 0)) {
    worldSnapshots.set(targetYear, {
      world: snapshotWorld(world),
      peers: serializePeersSnapshot(peers),
    });
  }
  for (const peer of peers || []) {
    if (peer?.dead && Number.isFinite(peer.deathYear) && peer.deathYear === targetYear) {
      const preYear = peer.deathYear - 1;
      if (preYear >= 2026 && !worldSnapshots.has(preYear) && session._prevWorldSnap) {
        worldSnapshots.set(preYear, structuredClone(session._prevWorldSnap));
      }
    }
  }
}

function applyEventResolution(session, ev, optionKey) {
  const { st, world } = session;
  const res = resolveEventOption(st, world || {}, ev, optionKey);
  if (res.ok) {
    st.choiceCount = (Number(st.choiceCount) || 0) + 1;
  }
  if (res.ok && (!ev.options || ev.options.length === 0)) {
    st.historyLog.push({
      year: st.year,
      kind: 'event',
      eventId: ev.id,
      optionKey: null,
      outcomeKey: 'outcome',
    });
  } else if (res.ok && res.outcomeKey) {
    const last = st.historyLog[st.historyLog.length - 1];
    if (last && last.kind === 'event' && last.eventId === ev.id) {
      last.outcomeKey = res.outcomeKey;
      if (!last.category && ev.category) last.category = ev.category;
      if (!last.subtype && ev.subtype) last.subtype = ev.subtype;
      if (ev.type) last.eventType = ev.type;
    }
  }
  if (world?.nations?.[st.iso3]) {
    syncCountryStateIntoNation(world, st, world.nations[st.iso3], true);
    refreshRankings(world);
    st.powerRank = world.powerRankMap[st.iso3] ?? st.powerRank;
    st.prosperityRank = world.prosperityRankMap[st.iso3] ?? st.prosperityRank;
    updateRankTelemetry(st, st.powerRank, st.prosperityRank, st.year);
  }
  return res;
}

/**
 * Advance the session by one year turn (exact Spec 02 steps 1-9).
 * @returns {{ phase: 'choice'|'resolved'|'ended', pending: object|null, facts: Array<object>, cues: Array<object> }}
 */
export function beginYear(session) {
  if (!session || !session.st || !session.world) {
    throw new Error('Valid session is required');
  }
  if (session.phase === 'choice') {
    throw new Error('Cannot begin a new year while a choice is pending');
  }
  const { st, world, peers } = session;
  if (st.dead || Number(st.year) >= 2100) {
    session.phase = 'ended';
    session.pendingEvent = null;
    return { phase: 'ended', pending: null, facts: [{ kind: 'ended', year: Number(st.year) }], cues: [] };
  }

  const targetYear = Number(st.year) + 1;
  const stepRng = makeRng(yearRngSeed(session, targetYear));
  const facts = [];
  const cues = [];

  if (Array.isArray(peers) && peers.length > 0 && Number(world.year) >= 2025) {
    session._prevWorldSnap = {
      world: snapshotWorld(world),
      peers: serializePeersSnapshot(peers),
    };
  }

  const prevEra = getEraFromYear(Number(st.year ?? 2000));
  const prevSingularity = st.singularityTrack || null;
  const prevPowerRank = Number(st.powerRank);
  const prevLogLen = (st.historyLog || []).length;
  const peerPreStep = new Map();
  for (const peer of peers || []) {
    if (!peer || !peer.state) continue;
    const iso3 = peer.iso3 || peer.state.iso3;
    if (!iso3) continue;
    peerPreStep.set(iso3, {
      historyLen: Array.isArray(peer.state.historyLog) ? peer.state.historyLog.length : 0,
      regimeLen: Array.isArray(peer.state.regimeChanges) ? peer.state.regimeChanges.length : 0,
      powerRank: Number(world.powerRankMap?.[iso3] ?? world.nations?.[iso3]?.powerRank ?? 0),
      singularityTrack: peer.state.singularityTrack || null,
      dead: Boolean(peer.dead || peer.state.dead),
    });
  }

  stepCountryYear(st, {
    ...getWorldCtx(world, st.iso3),
    year: targetYear,
    rng: stepRng,
  });
  stepPeersYear(peers, world);
  stepWorldYear(world, st, peers, stepRng);

  const pn = world.nations[st.iso3];
  st.powerRank = world.powerRankMap[st.iso3] ?? st.powerRank;
  st.prosperityRank = world.prosperityRankMap[st.iso3] ?? st.prosperityRank;
  updateRankTelemetry(st, st.powerRank, st.prosperityRank, targetYear);
  const nextPowerRank = Number(st.powerRank);
  if (
    targetYear > 2000
    && Number.isFinite(prevPowerRank) && prevPowerRank >= 1
    && Number.isFinite(nextPowerRank) && nextPowerRank >= 1
    && Math.abs(prevPowerRank - nextPowerRank) >= 10
  ) {
    const hl = {
      year: targetYear,
      kind: 'rank_jump',
      rankBefore: Math.round(prevPowerRank),
      rankAfter: Math.round(nextPowerRank),
    };
    recordHighlight(st, hl);
    facts.push({ kind: 'highlight', entry: hl });
  }
  if (!prevSingularity && st.singularityTrack) {
    const hl = { year: targetYear, kind: 'singularity', track: st.singularityTrack };
    recordHighlight(st, hl);
    facts.push({ kind: 'highlight', entry: hl });
  }
  if (pn && pn.status !== 'active' && !st.dead) {
    st.dead = true;
    st.deathReason = pn.status === 'nuked' || pn.status === 'submerged' ? pn.status : 'dissolved';
  }
  if (pn) {
    applyPendingPeerSync(st, pn, world.frontierPerCapita);
  }

  collectPeerWorldLogs(session, peerPreStep, targetYear, facts);
  cues.push({ kind: 'year' });

  const newEntries = (st.historyLog || []).slice(prevLogLen);
  for (const entry of newEntries) {
    facts.push({ kind: 'history_log', entry });
  }
  const nextEra = getEraFromYear(Number(st.year ?? 2000));
  if (!prevSingularity && st.singularityTrack) {
    facts.push({ kind: 'singularity_gained', track: st.singularityTrack, year: targetYear });
  }
  if (!st.dead && Number(st.year) < 2100 && nextEra > prevEra) {
    facts.push({ kind: 'era_change', prevEra, nextEra, year: Number(st.year) });
  }

  captureWorldSnapshots(session, targetYear);

  if (st.dead || Number(st.year) >= 2100) {
    session.phase = 'ended';
    session.pendingEvent = null;
    facts.push({ kind: 'ended', year: Number(st.year), dead: Boolean(st.dead), deathReason: st.deathReason ?? null });
    return { phase: 'ended', pending: null, facts, cues };
  }

  if (!session.enableEvents) {
    session.phase = 'resolved';
    session.pendingEvent = null;
    return { phase: 'resolved', pending: null, facts, cues };
  }

  const { majorEvent, logs, worldHeadlines = [], mediaKeys } = pickYearlyEvents(st, world, stepRng);
  for (const headlineEv of worldHeadlines) {
    const headlineEntry = {
      year: st.year,
      kind: 'world_headline',
      eventId: headlineEv.id,
      category: headlineEv.category || null,
      subtype: headlineEv.subtype || null,
    };
    st.historyLog.push(headlineEntry);
    pushWorldLogEntry(world, headlineEntry);
    facts.push({ kind: 'world_log', entry: headlineEntry });
  }
  for (const logEv of logs) {
    const { deltas } = applyAmbientLog(st, logEv);
    const ambientEntry = {
      year: st.year,
      kind: 'ambient',
      eventId: logEv.id,
      category: logEv.category || null,
      subtype: logEv.subtype || null,
      deltas,
    };
    st.historyLog.push(ambientEntry);
    facts.push({ kind: 'history_log', entry: ambientEntry });
  }
  if (logs.length > 0 && world.nations?.[st.iso3]) {
    syncCountryStateIntoNation(world, st, world.nations[st.iso3], true);
  }
  session.pendingMedia = {
    eventId: majorEvent?.id || worldHeadlines[0]?.id || logs[0]?.id || null,
    keys: mediaKeys,
  };

  if (majorEvent) {
    session.phase = 'choice';
    session.pendingEvent = majorEvent;
    return { phase: 'choice', pending: majorEvent, facts, cues };
  }

  session.phase = 'resolved';
  session.pendingEvent = null;
  return { phase: 'resolved', pending: null, facts, cues };
}

/**
 * Resolve the pending major event choice (only valid when session.phase === 'choice').
 */
export function resolveYearChoice(session, optionKey) {
  if (!session || session.phase !== 'choice' || !session.pendingEvent) {
    throw new Error('resolveYearChoice requires session.phase === "choice"');
  }
  const ev = session.pendingEvent;
  const result = applyEventResolution(session, ev, optionKey);
  session.pendingEvent = null;

  const facts = [{ kind: 'choice_resolved', eventId: ev.id, ok: Boolean(result.ok), outcomeKey: result.outcomeKey ?? null }];
  const cues = [{ kind: 'choice' }];

  if (session.st.dead || Number(session.st.year) >= 2100) {
    session.phase = 'ended';
    facts.push({ kind: 'ended', year: Number(session.st.year), dead: Boolean(session.st.dead), deathReason: session.st.deathReason ?? null });
    return { phase: 'ended', pending: null, facts, cues, result };
  }

  session.phase = 'resolved';
  return { phase: 'resolved', pending: null, facts, cues, result };
}

export function setClassroomMode(session, enabled) {
  const next = Boolean(enabled);
  if (!session) return next;
  session.classroomMode = next;
  if (session.st) session.st.classroomMode = next;
  if (session.world) session.world.classroomMode = next;
  return next;
}

export function switchPolicy(session, slot, value) {
  if (!session?.st || session.st.dead) {
    return { ok: false, reason: 'invalid_state' };
  }
  const res = simSwitchPolicy(session.st, slot, value);
  if (res.ok) {
    session.actionSeq = (session.actionSeq || 0) + 1;
    session.st.historyLog.push({ year: session.st.year, kind: 'policy', slot, value });
    if (session.world?.nations?.[session.st.iso3]) {
      syncCountryStateIntoNation(session.world, session.st, session.world.nations[session.st.iso3], true);
    }
  }
  return res;
}

export function openDraft(session, pillar = 'tech') {
  if (!session?.st || session.st.dead) {
    return { ok: false, reason: 'invalid_state' };
  }
  if (!VALID_PILLARS.has(pillar)) {
    return { ok: false, reason: 'invalid_pillar' };
  }
  const cardMods = deriveCardMods(session.st.ownedCards || []);
  const geoCtx = draftContextFor(session.world, session.st);
  const check = canDraftPillar(session.st, pillar, cardMods, {
    blocId: geoCtx.blocId,
    lockSecretDuringProject: false,
  });
  const year = Number(session.st.year ?? 2000);
  const alreadyDrafted = Number(session.st.lastDraftYear ?? 0) >= year;
  let pending = null;
  if (!alreadyDrafted) {
    const salt = pillar.charCodeAt(0) * 97;
    pending = openOrGetPendingDraft(session.st, pillar, geoCtx, makeActionRng(session, salt));
  }
  session.actionSeq = (session.actionSeq || 0) + 1;
  return {
    ok: true,
    pillar,
    pending,
    optionIds: pending ? [...pending.optionIds] : [],
    rerollsUsed: pending ? pending.rerollsUsed : 0,
    cost: check.cost,
    canDraft: check.ok,
    reason: check.reason,
  };
}

export function rerollDraft(session, pillar) {
  if (!session?.st || session.st.dead) {
    return { ok: false, reason: 'invalid_state', pending: null, spent: { treasury: 0, pc: 0 } };
  }
  if (!VALID_PILLARS.has(pillar)) {
    return { ok: false, reason: 'invalid_pillar', pending: null, spent: { treasury: 0, pc: 0 } };
  }
  const geoCtx = draftContextFor(session.world, session.st);
  const res = rerollPendingDraft(session.st, pillar, geoCtx, makeActionRng(session, 509));
  if (!res.ok) return res;
  session.actionSeq = (session.actionSeq || 0) + 1;
  const cardMods = deriveCardMods(session.st.ownedCards || []);
  const check = canDraftPillar(session.st, pillar, cardMods, {
    blocId: geoCtx.blocId,
    lockSecretDuringProject: false,
  });
  return { ...res, cost: check.cost, canDraft: check.ok, checkReason: check.reason };
}

export function pickDraft(session, cardId, opts = {}) {
  if (!session?.st || session.st.dead) {
    return { ok: false, reason: 'invalid_state' };
  }
  const year = Number(session.st.year ?? 2000);
  const cardMods = deriveCardMods(session.st.ownedCards || []);
  const geoCtx = draftContextFor(session.world, session.st);
  const onNews = session.world ? createWorldNewsHandler(session.world, year) : null;
  const rng = makeActionRng(session, 313);

  const res = activateCard(session.st, cardId, {
    ...opts,
    year,
    cardMods,
    geoCtx,
    blocId: geoCtx.blocId,
    bloc: geoCtx.bloc,
    inTop2Bloc: geoCtx.inTop2Bloc,
    isBlocLeader: geoCtx.isBlocLeader,
    isVassal: geoCtx.isVassal,
    playerIdx: geoCtx.pIdx,
    world: session.world,
    onFoundBloc: () => {
      worldResolveBlocFounder(
        session.world,
        session.st,
        'found',
        rng,
        opts.forceFoundBloc ? { force: true } : undefined,
      );
    },
  });

  if (!res.ok) return res;

  if (res.starArkClaimed && session.world) {
    onNews?.({
      year,
      kind: 'singularity_claim',
      key: 'world.news.singularity_star_ark',
      vars: { actor: session.st.iso3, blocId: session.st.blocId, track: 'star_ark' },
      severity: 'headline',
      actor: session.st.iso3,
      blocId: session.st.blocId,
    });
  }

  session.st.historyLog.push({
    year,
    kind: 'card_draft',
    cardId: res.card.id,
    pillar: res.card.pillar,
    wonderCompleted: res.wonderCompleted,
    projectStarted: res.projectStarted?.cardId ?? null,
  });
  if (res.wonderCompleted) {
    recordHighlight(session.st, { year, kind: 'wonder', wonderId: res.wonderCompleted, cardId: res.card.id });
  }

  _syncPlayerAndRankings(session);
  refreshPlayerVictorySnapshot(session);

  if (res.blocFounderNeedsChoice) {
    session.pendingBlocFounder = {
      cardId: res.card.id,
      year,
      blocId: geoCtx.blocId,
      blocRank: Number(geoCtx.bloc?.rank ?? 0),
    };
  }
  session.actionSeq = (session.actionSeq || 0) + 1;
  return res;
}

export function resolveBlocFounder(session, choice) {
  if (!session?.st || session.st.dead) {
    return { ok: false, reason: 'invalid_state' };
  }
  if (!session.pendingBlocFounder) {
    return { ok: false, reason: 'no_pending_bloc_founder' };
  }
  if (choice !== 'found' && choice !== 'stay') {
    return { ok: false, reason: 'invalid_choice' };
  }
  worldResolveBlocFounder(session.world, session.st, choice, makeActionRng(session, 701));
  if (choice === 'stay') {
    session.st.prestige = clamp(Number(session.st.prestige ?? 0) + 4, 0, 100);
  }
  _syncPlayerAndRankings(session);
  refreshPlayerVictorySnapshot(session);
  session.pendingBlocFounder = null;
  session.actionSeq = (session.actionSeq || 0) + 1;
  return {
    ok: true,
    choice,
    blocId: session.st.blocId,
  };
}

export function executeAction(session, actionId, payload = {}) {
  if (!session?.st || session.st.dead) {
    return {
      ok: false,
      reasonKey: 'action.reason.invalid_state',
      outcome: 'rejected',
      logKey: null,
      logVars: {},
      deltas: {},
      playerNuked: false,
    };
  }
  const year = Number(session.st.year ?? 2000);
  const cardMods = deriveCardMods(session.st.ownedCards || []);
  if (session.world?.nations?.[session.st.iso3]) {
    syncCountryStateIntoNation(session.world, session.st, session.world.nations[session.st.iso3], true);
  }
  const res = worldExecuteStrategicAction(
    session.world,
    session.st,
    actionId,
    payload,
    makeActionRng(session, 887),
    cardMods,
  );
  if (!res.ok) return res;

  session.st.historyLog.push({
    year,
    kind: 'strategic_action',
    actionId,
    outcome: res.outcome,
    logKey: res.logKey,
    logVars: res.logVars,
  });

  _syncPlayerAndRankings(session);
  refreshPlayerVictorySnapshot(session);
  session.actionSeq = (session.actionSeq || 0) + 1;
  if (session.st.dead) {
    session.phase = 'ended';
  }
  return res;
}

export function takeoverPeer(session, peerOrIso3, requestedYear) {
  if (!session) return { ok: false, canTakeover: false, reason: 'peer_not_found' };
  const peer = typeof peerOrIso3 === 'string'
    ? (session.peers || []).find((p) => p.iso3 === peerOrIso3 || p.state?.iso3 === peerOrIso3)
    : peerOrIso3;
  if (!peer) return { ok: false, canTakeover: false, reason: 'peer_not_found' };

  const snap = getTakeoverSnapshot(peer, requestedYear);
  if (!snap.canTakeover || !snap.snapshot) {
    return {
      ok: false,
      canTakeover: false,
      mode: 'archive',
      peer,
      country: COUNTRIES_BY_ISO3[peer.iso3] || null,
    };
  }

  session.selfStack.push({
    st: session.st,
    world: session.world,
    peers: session.peers,
    worldSnapshots: session.worldSnapshots,
    _prevWorldSnap: session._prevWorldSnap,
  });

  const branchSnapshots = new Map();
  for (const [y, val] of session.worldSnapshots.entries()) {
    if (y <= snap.year) {
      branchSnapshots.set(y, structuredClone(val));
    }
  }
  session.worldSnapshots = branchSnapshots;
  session._prevWorldSnap = null;

  const restored = restoreCountryState(snap.snapshot);
  restored.dead = false;
  restored.deathReason = null;
  session.st = restored;

  const savedTimeline = session.worldSnapshots.get(snap.year);
  if (savedTimeline && savedTimeline.world) {
    session.world = restoreWorld(savedTimeline.world, restored.iso3, session.seed);
    session.peers = restorePeersSnapshot(savedTimeline.peers, restored.iso3, session.seed);
  } else if (session.world) {
    const cloned = snapshotWorld(session.world);
    cloned.year = snap.year;
    cloned.era = getEraFromYear(snap.year);
    if (Array.isArray(cloned.worldLog)) {
      cloned.worldLog = cloned.worldLog.filter((e) => Number(e?.year ?? 0) <= snap.year);
    }
    session.world = restoreWorld(cloned, restored.iso3, session.seed);
    session.peers = (session.peers || []).filter((p) => p.iso3 !== restored.iso3 && Number(p.state?.year ?? 2000) <= snap.year);
  } else {
    session.world = createWorldState(restored.iso3, makeRng(session.seed));
    session.world.year = snap.year;
    session.world.era = getEraFromYear(snap.year);
    session.peers = (session.peers || []).filter((p) => p.iso3 !== restored.iso3 && Number(p.state?.year ?? 2000) <= snap.year);
  }
  _syncPlayerAndRankings(session);

  session.phase = restored.dead || Number(restored.year) >= 2100 ? 'ended' : 'ready';
  session.pendingEvent = null;
  session.pendingBlocFounder = null;

  return {
    ok: true,
    canTakeover: true,
    year: snap.year,
    iso3: restored.iso3,
  };
}

export function exitPeerTakeover(session) {
  if (!session || session.selfStack.length === 0) {
    return { ok: false, reason: 'empty_stack' };
  }
  const prev = session.selfStack.pop();
  session.st = prev.st;
  session.world = prev.world;
  session.peers = prev.peers;
  session.worldSnapshots = prev.worldSnapshots || new Map();
  session._prevWorldSnap = prev._prevWorldSnap || null;
  session.phase = prev.st?.dead || Number(prev.st?.year ?? 2000) >= 2100 ? 'ended' : 'ready';
  session.pendingEvent = null;
  session.pendingBlocFounder = null;
  return { ok: true };
}
