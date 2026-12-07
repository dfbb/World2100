/**
 * World 2100 main state machine, single-timer simulation clock, peer selfStack controller,
 * and browser DOM bootstrap (100% side-effect free when imported in headless Node).
 */

import { makeRng, randomSeed } from './rng.js';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from './data/countries_193.js';
import { PILLARS } from './data/cards_112.js';
import { evaluateEnding } from './data/endings.js';
import {
  createCountryState,
  stepCountryYear,
  switchPolicy as simSwitchPolicy,
  spendSwissFund,
  applyEffects,
  updateRankTelemetry,
  recordHighlight,
  serializeCountryState,
  restoreCountryState,
} from './engine/sim.js';
import {
  canDraftPillar,
  openOrGetPendingDraft,
  rerollPendingDraft,
  activateCard,
  deriveCardMods,
} from './engine/card_draft.js';
import {
  getWorldGeo,
  hasCoastalAccess,
  canExecuteStrategicAction as geoCanExecuteStrategicAction,
  executeStrategicAction as geoExecuteStrategicAction,
  foundNewBloc,
  restoreGeoState,
} from './engine/geopolitics.js';
import { evaluateVictory } from './engine/victory.js';
import {
  createWorldState,
  stepWorldYear,
  syncCountryStateIntoNation,
  syncGeoToWorld,
  applyPendingPeerSync,
  refreshRankings,
  getWorldCtx,
  pushWorldLogEntry,
  createWorldNewsHandler,
} from './engine/world_sim.js';
import {
  createPeers,
  stepPeersYear,
  getTakeoverSnapshot,
} from './engine/peers.js';
import { computeOfficialMoods } from './engine/mood.js';
import { pickYearlyEvents, resolveEventOption, applyAmbientLog } from './engine/event_runner.js';
import { chooseAutoOption, autoMaintainPolicies } from './engine/auto_agent.js';
import { initI18n, setLang, getLang, t } from './i18n/index.js';
import { initAtlasManifests } from './ui/atlas.js';
import { applyEraTheme, isReducedMotion, setReducedMotion } from './ui/era_themes.js';
import { playFx, setFxEnabled, stopAllFx, FX_CATALOG } from './ui/fx_bridge.js';
import {
  SFX_STORAGE_KEY,
  initSfx,
  playSfx,
  isSfxEnabled,
  toggleSfx,
} from './ui/sfx_bridge.js';
import { emitAnchorWarnFloat } from './ui/hud_fx.js';
import { showNewspaperModal, closeNewspaperModal } from './ui/newspaper.js';
import { openWorldMapModal, closeWorldMapModal } from './ui/world_map.js';
import { downloadPoster } from './ui/poster.js';
import {
  renderApp,
  showReflectModal,
  showPeerArchiveModal,
  closeSimpleModal,
  triggerEndTransitionFx,
} from './ui/render.js';

export const REFLECT_CHECKPOINT_YEARS = Object.freeze([2025, 2050, 2075]);
export const BASE_YEAR_INTERVAL_MS = 2500;
const STEP_TO_CHOICE_INTERVAL_MS = 40;
const STORAGE_CLASSROOM_KEY = 'world2100_classroom_mode';
const STORAGE_FX_KEY = 'world2100_fx_enabled';
const STORAGE_REFLECT_KEY = 'world2100_reflections';

function getDefaultStorage() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
  } catch {
    // Ignore restricted storage
  }
  return null;
}

function getDefaultTimerApi() {
  return {
    setInterval: (fn, ms) => setInterval(fn, ms),
    clearInterval: (id) => clearInterval(id),
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout: (id) => clearTimeout(id),
  };
}

function getEraFromYear(year) {
  if (year < 2026) return 1;
  if (year < 2060) return 2;
  return 3;
}

const CRISIS_LOG_KINDS = new Set([
  'bankruptcy',
  'coup_reset',
  'ultimatum',
  'scandal_leak',
  'nuke',
]);

const CRISIS_EVENT_SUBTYPES = new Set([
  'nuke',
  'worldwar',
  'coup',
  'crash',
  'bankruptcy',
  'scandal',
]);

const CRISIS_EVENT_ID_RE = /(bankrupt|coup|ultimatum|nuke|nuclear|scandal)/i;

/**
 * Identify whether a major newspaper event warrants the crisis alarm SFX instead of event_news.
 * @param {object|null|undefined} ev
 * @returns {boolean}
 */
export function isCrisisEvent(ev) {
  if (!ev || typeof ev !== 'object') return false;
  if (ev.type === 'ultimatum') return true;
  if (ev.category === 'war') return true;
  if (ev.fxKey === 'explosions/nuke') return true;
  if (typeof ev.subtype === 'string' && CRISIS_EVENT_SUBTYPES.has(ev.subtype)) return true;
  if (typeof ev.id === 'string' && CRISIS_EVENT_ID_RE.test(ev.id)) return true;
  return false;
}

/**
 * Format localized warning toast text for Swiss black-money failure responses.
 * @param {object|null|undefined} res
 * @returns {string}
 */
export function resolveSwissCooldownMessage(res) {
  if (res?.reason !== 'swiss_cooldown') return '';
  const years = Math.max(0, Number(res.cooldownRemaining ?? 0));
  return t('hud.reason_swiss_cooldown', { years: Number.isFinite(years) ? years : 0 });
}

const VALID_STRATEGIC_TABS = new Set(['bloc', 'military', 'fiscal']);
const VALID_PILLARS = new Set(PILLARS);

function clampNum(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function parseStoredBoolDefaultTrue(raw) {
  if (raw === null || raw === undefined) return true;
  const norm = String(raw).trim().toLowerCase();
  if (norm === '0' || norm === 'false') return false;
  return true;
}

function cloneWorldSnapshot(world) {
  if (!world) return null;
  return structuredClone({
    ...world,
    _nationList: undefined,
    _rng: undefined,
    getWorldCtx: undefined,
  });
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

function restoreWorldSnapshot(snap, playerIso3, rngSeed) {
  const w = structuredClone(snap);
  if (!Array.isArray(w.worldLog)) {
    w.worldLog = [];
  }
  if (!w._alertFlags || typeof w._alertFlags !== 'object') {
    w._alertFlags = { doomsday50: false, doomsday75: false, nuclearWinter20: false };
  }
  if (w.geoState && typeof w.geoState === 'object') {
    w.geoState = restoreGeoState(w.geoState);
    w.blocs = w.geoState.blocs;
    w.blocOrder = w.geoState.blocOrder;
    w.blocRank1Changes = w.geoState.blocRank1Changes;
    w.singularityStarArk = w.geoState.singularityStarArk ?? w.singularityHolders?.starArk ?? null;
    for (let i = 0; i < w.geoState.nations.length; i += 1) {
      w.geoState.nations[i].isPlayer = false;
    }
  }
  const nationList = COUNTRIES_193.map((c) => w.nations[c.iso3]).filter(Boolean);
  for (const n of nationList) {
    n.isPlayer = false;
  }
  Object.defineProperty(w, '_nationList', {
    value: nationList,
    enumerable: false,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(w, '_rng', {
    value: makeRng(rngSeed || w.seed || 1),
    enumerable: false,
    writable: true,
    configurable: true,
  });
  w.getWorldCtx = (iso3) => getWorldCtx(w, iso3);
  if (playerIso3 && w.nations?.[playerIso3]) {
    w.playerIso3 = playerIso3;
    w.nations[playerIso3].isPlayer = true;
    w.nations[playerIso3].isPeer = false;
    w.nations[playerIso3].status = 'active';
    if (w.geoState) {
      const pIdx = getWorldGeo().idxByIso3[playerIso3];
      if (Number.isInteger(pIdx) && w.geoState.nations[pIdx]) {
        w.geoState.nations[pIdx].isPlayer = true;
        w.geoState.nations[pIdx].status = 'active';
      }
    }
  }
  return w;
}

/**
 * DOM-free testable state machine & simulation clock coordinator.
 */
export class GameController {
  constructor(options = {}) {
    this._timerApi = options.timerApi || getDefaultTimerApi();
    this._nowFn = typeof options.nowFn === 'function'
      ? options.nowFn
      : () => (typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now());
    this._storage = options.storage !== undefined ? options.storage : getDefaultStorage();
    const rawSeed = options.rngSeed;
    const hasSeed = rawSeed !== undefined
      && rawSeed !== null
      && rawSeed !== ''
      && typeof rawSeed !== 'boolean'
      && Number.isFinite(Number(rawSeed));
    this._baseSeed = hasSeed ? (Number(rawSeed) >>> 0) : randomSeed();
    this._onRender = options.onRender || null;
    this.onNewspaper = options.onNewspaper || null;
    this.onReflect = options.onReflect || null;
    this.onTransitionFx = options.onTransitionFx || null;
    this.onMilestoneFx = options.onMilestoneFx || null;
    this.onEraChange = options.onEraChange || null;
    this.onCrisisFx = options.onCrisisFx || null;

    this.screen = 'home';
    this.selectedIso3 = null;
    this.regionFilter = 'all';
    this.searchQuery = '';
    this.st = null;
    this.world = null;
    this.peers = [];
    this.ending = null;

    this.speed = 1;
    this.paused = false;
    this._autoPauseReasons = new Set();
    this._pausedBeforeAutoPause = null;
    this.autoMode = false;
    this.awaitChoice = false;
    this.pendingEvent = null;
    this.pendingReflectYear = null;
    this._deferredEvent = null;
    this.draftModal = null;
    this.pendingBlocFounder = null;
    this.strategicDrawer = null;
    this.reflectDone = new Set();
    this.selfStack = [];
    this.worldSnapshots = new Map();
    this._prevWorldSnap = null;
    this._suppressRender = false;

    this.timer = null;
    this._timerKind = null;
    this._stepTimerId = null;
    this._stepToken = 0;
    this._stepping = false;
    this.runToken = 0;
    this._actionSeq = 0;
    this.lastActionMeta = Object.freeze({ kind: 'init', seq: 0 });
    this._yearBaseProgress = 0;
    this._yearTickStartedAt = null;
    this._yearTickDurationMs = BASE_YEAR_INTERVAL_MS;
    this.pendingMedia = {
      eventId: null,
      keys: {
        state: 'media.ambient.state',
        market: 'media.ambient.market',
        tabloid: 'media.ambient.tabloid',
      },
    };

    this.classroomMode = this._readStorage(STORAGE_CLASSROOM_KEY) === '1';
    this.fxEnabled = this._readStorage(STORAGE_FX_KEY) !== '0';
    this.sfxEnabled = parseStoredBoolDefaultTrue(this._readStorage(SFX_STORAGE_KEY));
  }

  _readStorage(key) {
    try {
      return this._storage?.getItem?.(key) ?? null;
    } catch {
      return null;
    }
  }

  _writeStorage(key, val) {
    try {
      this._storage?.setItem?.(key, String(val));
    } catch {
      // Ignore storage errors
    }
  }

  _now() {
    const val = Number(this._nowFn());
    return Number.isFinite(val) ? val : Date.now();
  }

  _getTickDurationMs(speed = this.speed) {
    return Math.max(40, Math.round(BASE_YEAR_INTERVAL_MS / Math.max(1, Number(speed) || 1)));
  }

  _setLastAction(meta) {
    this._actionSeq += 1;
    this.lastActionMeta = Object.freeze({
      ...meta,
      seq: this._actionSeq,
    });
    return this.lastActionMeta;
  }

  _resetYearClockProgress(startedAt = null) {
    this._yearBaseProgress = 0;
    this._yearTickStartedAt = startedAt;
  }

  _getYearClock() {
    const year = Number(this.st?.year ?? 2000);
    const ended = Boolean(this.st && (this.screen === 'end' || this.st.dead || year >= 2100));
    const stepping = Boolean(!ended && this._stepping);
    const waiting = Boolean(!ended && (this.awaitChoice || this.pendingEvent !== null || this.pendingReflectYear !== null));
    const running = Boolean(
      !ended
      && !this.paused
      && !waiting
      && !stepping
      && this.screen === 'game'
      && this.timer !== null
      && this._timerKind === 'interval',
    );
    const autoPaused = Boolean(this._autoPauseReasons.size > 0 && this._pausedBeforeAutoPause === false);
    const durationMs = running && Number.isFinite(this._yearTickDurationMs)
      ? this._yearTickDurationMs
      : this._getTickDurationMs(this.speed);
    return {
      year,
      running,
      paused: Boolean(this.paused),
      autoPaused,
      waiting,
      stepping,
      ended,
      speed: this.speed,
      baseProgress: Number(this._yearBaseProgress || 0),
      startedAt: running ? this._yearTickStartedAt : null,
      durationMs,
    };
  }

  _emitRender() {
    if (this._suppressRender) return;
    if (typeof this._onRender === 'function') {
      this._onRender(this.getViewModel());
    }
  }

  getViewModel() {
    const yearClock = this._getYearClock();
    return {
      screen: this.screen,
      selectedIso3: this.selectedIso3,
      regionFilter: this.regionFilter,
      searchQuery: this.searchQuery,
      st: this.st,
      world: this.world,
      peers: this.peers,
      ending: this.ending,
      speed: this.speed,
      paused: this.paused,
      autoPaused: yearClock.autoPaused,
      autoMode: this.autoMode,
      awaitChoice: this.awaitChoice,
      pendingEvent: this.pendingEvent,
      pendingReflectYear: this.pendingReflectYear,
      draftModal: this.draftModal,
      pendingBlocFounder: this.pendingBlocFounder,
      strategicDrawer: this.strategicDrawer,
      classroomMode: this.classroomMode,
      fxEnabled: this.fxEnabled,
      sfxEnabled: this.sfxEnabled,
      reducedMotion: isReducedMotion(),
      selfStack: this.selfStack,
      pendingMedia: this.pendingMedia,
      runToken: this.runToken,
      lastActionMeta: this.lastActionMeta,
      yearClock,
    };
  }

  goHome() {
    this.stopLoop();
    this.clearAutoPauseReasons();
    this.runToken += 1;
    this._resetYearClockProgress(null);
    this._yearTickDurationMs = this._getTickDurationMs(this.speed);
    this._setLastAction({ kind: 'home' });
    stopAllFx();
    closeNewspaperModal();
    closeSimpleModal();
    closeWorldMapModal();
    this.selfStack.length = 0;
    this.worldSnapshots.clear();
    this._prevWorldSnap = null;
    this.selectedIso3 = null;
    this.st = null;
    this.world = null;
    this.peers = [];
    this.screen = 'home';
    this.awaitChoice = false;
    this.pendingEvent = null;
    this.pendingReflectYear = null;
    this._deferredEvent = null;
    this.draftModal = null;
    this.pendingBlocFounder = null;
    this.strategicDrawer = null;
    this.ending = null;
    applyEraTheme(2000, 0);
    this._emitRender();
  }

  openDossier(iso3) {
    if (!COUNTRIES_BY_ISO3[iso3]) return { ok: false, reason: 'invalid_iso3' };
    this.stopLoop();
    this.clearAutoPauseReasons();
    this._resetYearClockProgress(null);
    this.selectedIso3 = iso3;
    this.screen = 'dossier';
    applyEraTheme(2000, 0);
    this._emitRender();
    return { ok: true, iso3 };
  }

  pickRandomCountry() {
    const rng = makeRng(randomSeed());
    const c = rng.pick(COUNTRIES_193) || COUNTRIES_193[0];
    return this.openDossier(c.iso3);
  }

  setClassroomMode(enabled) {
    this.classroomMode = Boolean(enabled);
    this._writeStorage(STORAGE_CLASSROOM_KEY, this.classroomMode ? '1' : '0');
    if (this.st) this.st.classroomMode = this.classroomMode;
    if (this.world) this.world.classroomMode = this.classroomMode;
    this._emitRender();
  }

  toggleFx() {
    this.fxEnabled = !this.fxEnabled;
    this._writeStorage(STORAGE_FX_KEY, this.fxEnabled ? '1' : '0');
    setFxEnabled(this.fxEnabled);
    this._emitRender();
  }

  toggleSfx() {
    const next = toggleSfx(this._storage);
    this.sfxEnabled = next;
    if (next) {
      playSfx('ui_click', { force: true });
    }
    this._emitRender();
    return next;
  }

  startGame(iso3 = this.selectedIso3) {
    const targetIso = COUNTRIES_BY_ISO3[iso3] ? iso3 : COUNTRIES_193[0].iso3;
    this.stopLoop();
    this.clearAutoPauseReasons();
    this.runToken += 1;
    this._resetYearClockProgress(null);
    this._yearTickDurationMs = this._getTickDurationMs(this.speed);
    this._setLastAction({ kind: 'start', iso3: targetIso });
    stopAllFx();
    this.selfStack.length = 0;
    this.worldSnapshots.clear();
    this._prevWorldSnap = null;
    this.selectedIso3 = targetIso;

    const rootRng = makeRng(this._baseSeed);
    this.world = createWorldState(targetIso, makeRng(rootRng.int(1, 0x7FFFFFFF)), {
      classroomMode: this.classroomMode,
    });
    this.st = createCountryState(targetIso, makeRng(rootRng.int(1, 0x7FFFFFFF)), {
      classroomMode: this.classroomMode,
    });
    if (this.world?.nations?.[targetIso]) {
      this.st.blocId = this.world.nations[targetIso].blocId ?? null;
      this.st.overlordIso3 = this.world.nations[targetIso].overlordIso3 ?? null;
    }
    this.st.reflectionQuotes = [];
    this.peers = createPeers(targetIso, this.world, makeRng(rootRng.int(1, 0x7FFFFFFF)), 4);

    this.screen = 'game';
    this.paused = false;
    this.awaitChoice = false;
    this.pendingEvent = null;
    this.pendingReflectYear = null;
    this._deferredEvent = null;
    this.draftModal = null;
    this.pendingBlocFounder = null;
    this.strategicDrawer = null;
    this.reflectDone = new Set();
    this.ending = null;
    this.pendingMedia = {
      eventId: null,
      keys: {
        state: 'media.ambient.state',
        market: 'media.ambient.market',
        tabloid: 'media.ambient.tabloid',
      },
    };

    applyEraTheme(this.st.year, this.world.nuclearWinter);
    this.startLoop();
    this._emitRender();
    return { ok: true, iso3: targetIso };
  }

  _isInstantStep() {
    if (isReducedMotion()) return true;
    return !(
      this._timerApi
      && typeof this._timerApi.setTimeout === 'function'
      && typeof this._timerApi.clearTimeout === 'function'
    );
  }

  stopLoop() {
    this._stepToken += 1;
    this._stepping = false;
    if (
      this.timer !== null
      && this._timerKind === 'interval'
      && this._yearTickStartedAt !== null
      && this._yearTickDurationMs > 0
    ) {
      const elapsedFrac = Math.max(
        0,
        Math.min(0.99, (this._now() - this._yearTickStartedAt) / this._yearTickDurationMs),
      );
      const base = Math.max(0, Math.min(0.99, Number(this._yearBaseProgress) || 0));
      this._yearBaseProgress = Math.max(0, Math.min(0.99, base + (1 - base) * elapsedFrac));
    }
    this._yearTickStartedAt = null;
    if (this.timer !== null) {
      if (this._timerKind === 'timeout') {
        this._timerApi.clearTimeout(this.timer);
      } else {
        this._timerApi.clearInterval(this.timer);
      }
      this.timer = null;
      this._timerKind = null;
    }
    if (this._stepTimerId !== null) {
      this._timerApi.clearTimeout(this._stepTimerId);
      this._stepTimerId = null;
    }
  }

  startLoop() {
    this.stopLoop();
    if (
      this.screen !== 'game'
      || !this.st
      || this.st.dead
      || Number(this.st.year) >= 2100
      || this.paused
      || this.awaitChoice
      || this.pendingEvent !== null
      || this.pendingReflectYear !== null
    ) {
      return false;
    }
    const ms = this._getTickDurationMs(this.speed);
    this._yearTickDurationMs = ms;
    this._yearTickStartedAt = this._now();
    this._timerKind = 'interval';
    this.timer = this._timerApi.setInterval(() => this.tickYear(), ms);
    return true;
  }

  setSpeed(newSpeed) {
    const valid = [1, 2, 4, 8].includes(Number(newSpeed)) ? Number(newSpeed) : 1;
    if (
      valid === this.speed
      && !this.paused
      && this.timer !== null
      && this._stepTimerId === null
      && this._autoPauseReasons.size === 0
    ) {
      return;
    }
    const wasAutoPaused = this._autoPauseReasons.size > 0 && this._pausedBeforeAutoPause === false;
    this.clearAutoPauseReasons();
    this.speed = valid;
    this._setLastAction({ kind: 'speed', speed: valid });
    if (
      this.screen === 'game'
      && !this.awaitChoice
      && this.pendingEvent === null
      && this.pendingReflectYear === null
      && !this.st?.dead
      && Number(this.st?.year ?? 2000) < 2100
    ) {
      this.paused = false;
      this.startLoop();
    } else {
      if (
        wasAutoPaused
        && this.screen === 'game'
        && !this.st?.dead
        && Number(this.st?.year ?? 2000) < 2100
      ) {
        this.paused = false;
      }
      this._yearTickDurationMs = this._getTickDurationMs(valid);
    }
    this._emitRender();
  }

  clearAutoPauseReasons() {
    this._autoPauseReasons.clear();
    this._pausedBeforeAutoPause = null;
  }

  acquireAutoPause(reason, opts = {}) {
    const silent = Boolean(opts?.silent);
    if (typeof reason !== 'string' || !reason.trim() || this.screen !== 'game' || !this.st) {
      return false;
    }
    if (this._autoPauseReasons.size === 0) {
      this._pausedBeforeAutoPause = Boolean(this.paused);
    }
    if (
      this._autoPauseReasons.has(reason)
      && this.paused
      && this.timer === null
      && this._stepTimerId === null
    ) {
      return true;
    }
    this._autoPauseReasons.add(reason);
    if (!this.paused) {
      this.paused = true;
      this.stopLoop();
      this._setLastAction({ kind: 'auto_pause', reason });
      if (!silent) {
        this._emitRender();
      }
    } else if (this._stepTimerId !== null) {
      this.stopLoop();
      if (!silent) {
        this._emitRender();
      }
    }
    return true;
  }

  releaseAutoPause(reason, opts = {}) {
    const silent = Boolean(opts?.silent);
    if (typeof reason !== 'string' || !reason || !this._autoPauseReasons.delete(reason)) {
      return false;
    }
    if (this._autoPauseReasons.size > 0) {
      return false;
    }
    const wasPaused = this._pausedBeforeAutoPause;
    this._pausedBeforeAutoPause = null;
    if (
      wasPaused === false
      && this.screen === 'game'
      && this.st
      && !this.st.dead
      && Number(this.st.year) < 2100
    ) {
      const resumed = this.paused === true;
      this.paused = false;
      this.startLoop();
      this._setLastAction({ kind: 'auto_resume', reason });
      if (!silent) {
        this._emitRender();
      }
      return resumed;
    }
    return false;
  }

  pause() {
    if (this._autoPauseReasons.size > 0) {
      this._pausedBeforeAutoPause = true;
    }
    this.paused = true;
    this.stopLoop();
    this._setLastAction({ kind: 'pause' });
    this._emitRender();
  }

  resume() {
    this.clearAutoPauseReasons();
    this.paused = false;
    this.startLoop();
    this._setLastAction({ kind: 'resume' });
    this._emitRender();
  }

  togglePause() {
    if (this.paused) this.resume();
    else this.pause();
  }

  toggleAuto() {
    this.autoMode = !this.autoMode;
    this._emitRender();
  }

  tickYear() {
    if (this.screen !== 'game' || !this.st) {
      this.stopLoop();
      return;
    }
    if (this.paused || this.awaitChoice || this.pendingEvent !== null || this.pendingReflectYear !== null) {
      return;
    }
    if (this.st.dead || Number(this.st.year) >= 2100) {
      this._enterEnd();
      return;
    }
    this.advanceOneYear();
  }

  switchPolicy(slot, value) {
    if (!this.st || this.st.dead) {
      this._setLastAction({ kind: 'policy_fail', slot, value, reason: 'invalid_state' });
      return { ok: false, reason: 'invalid_state' };
    }
    const res = simSwitchPolicy(this.st, slot, value);
    if (res.ok) {
      this._setLastAction({
        kind: 'policy',
        slot,
        value,
        pcCost: res.pcCost ?? 0,
      });
      this.st.historyLog.push({ year: this.st.year, kind: 'policy', slot, value });
      if (this.world?.nations?.[this.st.iso3]) {
        syncCountryStateIntoNation(this.world, this.st, this.world.nations[this.st.iso3], true);
      }
      this._emitRender();
    } else {
      this._setLastAction({ kind: 'policy_fail', slot, value, reason: res.reason });
    }
    return res;
  }

  _makeActionRng(salt = 0) {
    const year = Number(this.st?.year ?? 2000);
    const seed = (
      (this._baseSeed >>> 0)
      ^ Math.imul(year + 17, 2654435761)
      ^ Math.imul((this._actionSeq + 1) + salt, 2246822519)
    ) >>> 0;
    return makeRng(seed || 1);
  }

  _buildDraftGeoCtx() {
    const geo = getWorldGeo();
    const iso3 = this.st?.iso3;
    const pIdx = iso3 && geo.idxByIso3[iso3] !== undefined ? geo.idxByIso3[iso3] : -1;
    const meta = pIdx >= 0 ? geo.countries[pIdx] : null;
    const gs = this.world?.geoState || null;
    const gn = gs && pIdx >= 0 ? gs.nations?.[pIdx] : null;
    const isCoastal = gs && pIdx >= 0
      ? hasCoastalAccess(gs, pIdx)
      : Boolean(meta ? meta.isCoastal : !(this.st?.resourceTag || []).includes('landlocked'));
    const isIsland = Boolean(meta ? meta.isIsland : (this.st?.resourceTag || []).includes('island'));
    const blocId = gn?.blocId ?? this.st?.blocId ?? null;
    const bloc = blocId && gs?.blocs?.[blocId]?.active ? gs.blocs[blocId] : null;
    return {
      isCoastal,
      hasCoastalAccess: isCoastal,
      isIsland,
      isLandlocked: !isCoastal,
      pIdx,
      blocId,
      bloc,
      inTop2Bloc: Boolean(bloc && Number(bloc.rank) > 0 && Number(bloc.rank) <= 2),
      isBlocLeader: Boolean(bloc && pIdx >= 0 && bloc.leaderIdx === pIdx),
      isVassal: Boolean(gn ? gn.overlordIdx >= 0 : this.st?.overlordIso3),
    };
  }

  _refreshPlayerVictorySnapshot() {
    if (!this.st) return;
    const cardMods = deriveCardMods(this.st.ownedCards || []);
    const geoArg = this.world?.geoState
      ? {
          ...this.world.geoState,
          powerRanks: this.world.powerRanks,
          prosperityRanks: this.world.prosperityRanks,
          singularityHolders: this.world.singularityHolders,
          singularityStarArk: this.world.singularityStarArk,
          blocRankings: this.world.blocRankings,
        }
      : (this.world || null);
    this.st.lastVictorySnapshot = evaluateVictory(this.st, this.st.victoryAcc, cardMods, geoArg);
  }

  /**
   * Open the 4-pillar 3-choice card draft modal under the shared auto-pause lock.
   * Locks candidate cards in `st.pendingDraft` per `(year, pillar)` to prevent free close/reopen rerolling.
   * NOTE: Never invoked automatically when affordable; player-initiated only.
   * @param {'tech'|'secret'|'domestic'|'diplomacy'} [pillar='tech']
   */
  openDraftModal(pillar = 'tech') {
    if (this.screen !== 'game' || !this.st || this.st.dead) {
      return { ok: false, reason: 'invalid_state' };
    }
    if (!VALID_PILLARS.has(pillar)) {
      return { ok: false, reason: 'invalid_pillar' };
    }
    const cardMods = deriveCardMods(this.st.ownedCards || []);
    const geoCtx = this._buildDraftGeoCtx();
    const check = canDraftPillar(this.st, pillar, cardMods, {
      blocId: geoCtx.blocId,
      lockSecretDuringProject: false,
    });
    const year = Number(this.st.year ?? 2000);
    const alreadyDrafted = Number(this.st.lastDraftYear ?? 0) >= year;
    let pending = null;
    if (!alreadyDrafted) {
      const salt = pillar.charCodeAt(0) * 97;
      pending = openOrGetPendingDraft(this.st, pillar, geoCtx, this._makeActionRng(salt));
    }
    this.acquireAutoPause('draft-modal', { silent: true });
    this.draftModal = {
      open: true,
      pillar,
      pending,
      cost: check.cost,
      canDraft: check.ok,
      reason: check.reason,
    };
    this._setLastAction({ kind: 'draft_open', pillar, canDraft: check.ok });
    this._emitRender();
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

  /**
   * Pick and activate a drafted card (or start its timed wonder `activeProject`).
   * Handles `p_bloc_founder` top-2 bloc pending choice via shared `'bloc-founder'` auto-pause lock.
   * @param {string} cardId
   * @param {object} [opts]
   */
  pickDraftCard(cardId, opts = {}) {
    if (this.screen !== 'game' || !this.st || this.st.dead) {
      this._setLastAction({ kind: 'draft_pick_fail', cardId, reason: 'invalid_state' });
      return { ok: false, reason: 'invalid_state' };
    }
    const year = Number(this.st.year ?? 2000);
    const cardMods = deriveCardMods(this.st.ownedCards || []);
    const geoCtx = this._buildDraftGeoCtx();
    const gs = this.world?.geoState || null;
    const onNews = this.world ? createWorldNewsHandler(this.world, year) : null;
    const rng = this._makeActionRng(313);

    const res = activateCard(this.st, cardId, {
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
      world: this.world,
      onFoundBloc: () => {
        if (gs && geoCtx.pIdx >= 0) {
          const bid = foundNewBloc(gs, geoCtx.pIdx, rng, { onNews, year });
          if (bid) {
            this.st.customBlocFounded = true;
            this.st.blocId = bid;
          }
        }
      },
    });

    if (!res.ok) {
      this._setLastAction({ kind: 'draft_pick_fail', cardId, reason: res.reason });
      return res;
    }

    if (res.starArkClaimed && this.world) {
      this.world.singularityStarArk = this.st.iso3;
      if (!this.world.singularityHolders) {
        this.world.singularityHolders = { agi: null, superhuman: null, starArk: null };
      }
      this.world.singularityHolders.starArk = this.st.iso3;
      if (gs && gs.singularityStarArk == null) {
        gs.singularityStarArk = this.st.iso3;
      }
      onNews?.({
        year,
        kind: 'singularity_claim',
        key: 'world.news.singularity_star_ark',
        vars: { actor: this.st.iso3, blocId: this.st.blocId, track: 'star_ark' },
        severity: 'headline',
        actor: this.st.iso3,
        blocId: this.st.blocId,
      });
    }

    this.st.historyLog.push({
      year,
      kind: 'card_draft',
      cardId: res.card.id,
      pillar: res.card.pillar,
      wonderCompleted: res.wonderCompleted,
      projectStarted: res.projectStarted?.cardId ?? null,
    });
    if (res.wonderCompleted) {
      recordHighlight(this.st, { year, kind: 'wonder', wonderId: res.wonderCompleted, cardId: res.card.id });
    }

    if (this.world?.nations?.[this.st.iso3]) {
      syncCountryStateIntoNation(this.world, this.st, this.world.nations[this.st.iso3], true);
      syncGeoToWorld(this.world);
      refreshRankings(this.world);
      this.st.powerRank = this.world.powerRankMap[this.st.iso3] ?? this.st.powerRank;
      this.st.prosperityRank = this.world.prosperityRankMap[this.st.iso3] ?? this.st.prosperityRank;
    }
    this._refreshPlayerVictorySnapshot();

    if (res.blocFounderNeedsChoice) {
      this.pendingBlocFounder = {
        cardId: res.card.id,
        year,
        blocId: geoCtx.blocId,
        blocRank: Number(geoCtx.bloc?.rank ?? 0),
      };
      this.acquireAutoPause('bloc-founder', { silent: true });
    }

    this.draftModal = null;
    this.releaseAutoPause('draft-modal', { silent: true });
    this._setLastAction({
      kind: 'draft_pick',
      cardId: res.card.id,
      pillar: res.card.pillar,
      spent: res.spent,
      wonderCompleted: res.wonderCompleted,
      projectStarted: res.projectStarted?.cardId ?? null,
      blocFounderNeedsChoice: res.blocFounderNeedsChoice,
    });
    this._emitRender();
    return res;
  }

  /**
   * Pay escalating reroll cost (2 PC + $8 * (1 + 0.5 * rerollsUsed)) to replace locked draft options.
   * @param {'tech'|'secret'|'domestic'|'diplomacy'} [pillar]
   */
  rerollDraft(pillar) {
    if (this.screen !== 'game' || !this.st || this.st.dead) {
      return { ok: false, reason: 'invalid_state', pending: null, spent: { treasury: 0, pc: 0 } };
    }
    const targetPillar = pillar || this.draftModal?.pillar;
    if (!VALID_PILLARS.has(targetPillar)) {
      return { ok: false, reason: 'invalid_pillar', pending: null, spent: { treasury: 0, pc: 0 } };
    }
    const geoCtx = this._buildDraftGeoCtx();
    const res = rerollPendingDraft(this.st, targetPillar, geoCtx, this._makeActionRng(509));
    if (res.ok) {
      const cardMods = deriveCardMods(this.st.ownedCards || []);
      const check = canDraftPillar(this.st, targetPillar, cardMods, {
        blocId: geoCtx.blocId,
        lockSecretDuringProject: false,
      });
      if (this.draftModal && this.draftModal.pillar === targetPillar) {
        this.draftModal = {
          open: true,
          pillar: targetPillar,
          pending: res.pending,
          cost: check.cost,
          canDraft: check.ok,
          reason: check.reason,
        };
      }
      this._setLastAction({
        kind: 'draft_reroll',
        pillar: targetPillar,
        spent: res.spent,
        rerollsUsed: res.pending.rerollsUsed,
      });
      this._emitRender();
    } else {
      this._setLastAction({ kind: 'draft_reroll_fail', pillar: targetPillar, reason: res.reason });
    }
    return res;
  }

  /**
   * Close the draft modal without clearing `st.pendingDraft` (same-year candidates stay locked).
   * Releases `'draft-modal'` auto-pause lock and resumes clock if it was running before.
   */
  closeDraftModal() {
    this.draftModal = null;
    const resumed = this.releaseAutoPause('draft-modal', { silent: true });
    this._setLastAction({ kind: 'draft_close', resumed });
    this._emitRender();
    return { ok: true, resumed };
  }

  /**
   * Resolve the pending top-2 bloc choice triggered by drafting `p_bloc_founder`.
   * @param {'found'|'stay'} choice
   */
  resolveBlocFounderChoice(choice) {
    if (this.screen !== 'game' || !this.st || this.st.dead) {
      return { ok: false, reason: 'invalid_state' };
    }
    if (!this.pendingBlocFounder) {
      return { ok: false, reason: 'no_pending_bloc_founder' };
    }
    if (choice !== 'found' && choice !== 'stay') {
      return { ok: false, reason: 'invalid_choice' };
    }
    const year = Number(this.st.year ?? 2000);
    const gs = this.world?.geoState || null;
    const geoCtx = this._buildDraftGeoCtx();
    const onNews = this.world ? createWorldNewsHandler(this.world, year) : null;

    if (choice === 'stay') {
      if (geoCtx.bloc && typeof geoCtx.bloc === 'object') {
        geoCtx.bloc.cohesion = clampNum(Number(geoCtx.bloc.cohesion ?? 0) + 6, 0, 100);
      }
      this.st.prestige = clampNum(Number(this.st.prestige ?? 0) + 4, 0, 100);
    } else if (gs && geoCtx.pIdx >= 0) {
      const bid = foundNewBloc(gs, geoCtx.pIdx, this._makeActionRng(701), { onNews, year });
      if (bid) {
        this.st.customBlocFounded = true;
        this.st.blocId = bid;
      }
    }

    if (this.world?.nations?.[this.st.iso3]) {
      syncCountryStateIntoNation(this.world, this.st, this.world.nations[this.st.iso3], true);
      syncGeoToWorld(this.world);
      refreshRankings(this.world);
    }
    this._refreshPlayerVictorySnapshot();

    this.pendingBlocFounder = null;
    const resumed = this.releaseAutoPause('bloc-founder', { silent: true });
    this._setLastAction({
      kind: 'bloc_founder_resolved',
      choice,
      blocId: this.st.blocId,
      resumed,
    });
    this._emitRender();
    return {
      ok: true,
      choice,
      blocId: this.st.blocId,
      resumed,
    };
  }

  /**
   * Open the strategic actions drawer under the shared auto-pause lock.
   * @param {'bloc'|'military'|'fiscal'} [tab='bloc']
   */
  openStrategicDrawer(tab = 'bloc') {
    if (this.screen !== 'game' || !this.st || this.st.dead) {
      return { ok: false, reason: 'invalid_state' };
    }
    const safeTab = VALID_STRATEGIC_TABS.has(tab) ? tab : 'bloc';
    this.acquireAutoPause('strategic-drawer', { silent: true });
    this.strategicDrawer = { open: true, tab: safeTab };
    this._setLastAction({ kind: 'strategic_drawer_open', tab: safeTab });
    this._emitRender();
    return { ok: true, tab: safeTab };
  }

  /**
   * Close the strategic actions drawer and release its shared auto-pause lock.
   */
  closeStrategicDrawer() {
    this.strategicDrawer = null;
    const resumed = this.releaseAutoPause('strategic-drawer', { silent: true });
    this._setLastAction({ kind: 'strategic_drawer_close', resumed });
    this._emitRender();
    return { ok: true, resumed };
  }

  /**
   * Pure precondition/cost/warning/probability preview for one of the 10 strategic actions.
   * @param {string} actionId
   * @param {object} [payload]
   */
  canExecuteStrategicAction(actionId, payload = {}) {
    if (!this.st || this.st.dead || !this.world?.geoState) {
      return {
        ok: false,
        reasonKey: 'action.reason.invalid_state',
        cost: { treasury: 0, pc: 0, swiss: 0, debt: 0 },
        warnings: [],
        previewProb: null,
        modeOptions: [],
        summitMode: null,
      };
    }
    const cardMods = deriveCardMods(this.st.ownedCards || []);
    return geoCanExecuteStrategicAction(actionId, this.st, this.world.geoState, payload, cardMods);
  }

  /**
   * Execute one of the 10 sim-v3.9 strategic geopolitical / fiscal engineering actions.
   * Routes news into `world.worldLog`, refreshes bloc & nation rankings, and handles 1.8% nuclear death.
   * @param {string} actionId
   * @param {object} [payload]
   */
  executeStrategicAction(actionId, payload = {}) {
    if (this.screen !== 'game' || !this.st || this.st.dead || !this.world?.geoState) {
      this._setLastAction({ kind: 'strategic_action_fail', actionId, reasonKey: 'action.reason.invalid_state' });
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
    const year = Number(this.st.year ?? 2000);
    const cardMods = deriveCardMods(this.st.ownedCards || []);
    if (this.world.nations?.[this.st.iso3]) {
      syncCountryStateIntoNation(this.world, this.st, this.world.nations[this.st.iso3], true);
    }
    const onNews = createWorldNewsHandler(this.world, year);
    const res = geoExecuteStrategicAction(
      actionId,
      this.st,
      this.world.geoState,
      payload,
      this._makeActionRng(887),
      onNews,
      cardMods,
    );
    if (!res.ok) {
      this._setLastAction({ kind: 'strategic_action_fail', actionId, reasonKey: res.reasonKey });
      return res;
    }

    this.st.historyLog.push({
      year,
      kind: 'strategic_action',
      actionId,
      outcome: res.outcome,
      logKey: res.logKey,
      logVars: res.logVars,
    });

    if (res.playerNuked) {
      this.st.dead = true;
      this.st.deathReason = 'nuked';
    }

    if (this.world.nations?.[this.st.iso3]) {
      syncCountryStateIntoNation(this.world, this.st, this.world.nations[this.st.iso3], true);
    }
    syncGeoToWorld(this.world);
    refreshRankings(this.world);
    this.st.powerRank = this.world.powerRankMap[this.st.iso3] ?? this.st.powerRank;
    this.st.prosperityRank = this.world.prosperityRankMap[this.st.iso3] ?? this.st.prosperityRank;
    this._refreshPlayerVictorySnapshot();

    this._setLastAction({
      kind: 'strategic_action',
      actionId,
      outcome: res.outcome,
      logKey: res.logKey,
      logVars: res.logVars,
      deltas: res.deltas,
    });

    if (this.st.dead) {
      this._enterEnd();
      return res;
    }
    this._emitRender();
    return res;
  }

  spendBlackMoney(amount = 8, reasonKey = 'secret.appease', factionId = null) {
    if (!this.st || this.st.dead) {
      this._setLastAction({
        kind: 'swiss_fail',
        ...(factionId ? { factionId } : {}),
        reason: 'invalid_state',
      });
      return { ok: false, reason: 'invalid_state' };
    }
    const res = spendSwissFund(this.st, amount, reasonKey);
    if (!res.ok) {
      this._setLastAction({
        kind: 'swiss_fail',
        ...(factionId ? { factionId } : {}),
        reason: res.reason,
        ...(res.reason === 'swiss_cooldown'
          ? {
              cooldownRemaining: res.cooldownRemaining ?? 0,
              cooldownUntil: res.cooldownUntil ?? 0,
              reasonKey: 'hud.reason_swiss_cooldown',
            }
          : {}),
      });
      return res;
    }

    if (factionId && this.st.factions && factionId in this.st.factions) {
      applyEffects(this.st, {}, { [factionId]: 14 });
      if (this.st.activeUltimatums?.[factionId] && this.st.factions[factionId] >= 30) {
        delete this.st.activeUltimatums[factionId];
      }
    } else {
      const lowest = Object.entries(this.st.factions || {}).sort((a, b) => a[1] - b[1])[0]?.[0];
      if (lowest) {
        applyEffects(this.st, { stability: 2 }, { [lowest]: 10 });
      }
    }
    this._setLastAction({
      kind: 'swiss',
      ...(factionId ? { factionId } : {}),
    });
    this._emitRender();
    return res;
  }

  _applyEventResolution(ev, optionKey) {
    const res = resolveEventOption(this.st, this.world || {}, ev, optionKey);
    if (res.ok) {
      this.st.choiceCount = (Number(this.st.choiceCount) || 0) + 1;
    }
    if (res.ok && (!ev.options || ev.options.length === 0)) {
      this.st.historyLog.push({
        year: this.st.year,
        kind: 'event',
        eventId: ev.id,
        optionKey: null,
        outcomeKey: 'outcome',
      });
    } else if (res.ok && res.outcomeKey) {
      const last = this.st.historyLog[this.st.historyLog.length - 1];
      if (last && last.kind === 'event' && last.eventId === ev.id) {
        last.outcomeKey = res.outcomeKey;
        if (!last.category && ev.category) last.category = ev.category;
        if (!last.subtype && ev.subtype) last.subtype = ev.subtype;
        if (ev.type) last.eventType = ev.type;
      }
    }
    if (this.world?.nations?.[this.st.iso3]) {
      syncCountryStateIntoNation(this.world, this.st, this.world.nations[this.st.iso3], true);
      refreshRankings(this.world);
      this.st.powerRank = this.world.powerRankMap[this.st.iso3] ?? this.st.powerRank;
      this.st.prosperityRank = this.world.prosperityRankMap[this.st.iso3] ?? this.st.prosperityRank;
      updateRankTelemetry(this.st, this.st.powerRank, this.st.prosperityRank, this.st.year);
    }
    return res;
  }

  resolveEventChoice(optionKey) {
    if (!this.awaitChoice || !this.pendingEvent) {
      return { ok: false, reason: 'no_pending_event' };
    }
    const ev = this.pendingEvent;
    const res = this._applyEventResolution(ev, optionKey);
    this.pendingEvent = null;
    this.awaitChoice = false;
    this._setLastAction({ kind: 'choice' });

    if (this.st.dead || Number(this.st.year) >= 2100) {
      this._enterEnd();
      return { ...res, ended: true };
    }

    if (!this.paused) {
      this.startLoop();
    }
    this._emitRender();
    return res;
  }

  submitReflection(text = '') {
    if (this.pendingReflectYear === null) {
      return { ok: false, reason: 'no_pending_reflection' };
    }
    const year = this.pendingReflectYear;
    this.pendingReflectYear = null;
    const trimmed = String(text || '').trim();
    if (trimmed) {
      if (!Array.isArray(this.st.reflectionQuotes)) this.st.reflectionQuotes = [];
      this.st.reflectionQuotes.push({ year, text: trimmed });
      this.st.historyLog.push({ year, kind: 'reflect', text: trimmed });
      try {
        const existing = JSON.parse(this._readStorage(STORAGE_REFLECT_KEY) || '[]');
        const next = Array.isArray(existing) ? existing : [];
        next.push({ iso3: this.st.iso3, year, text: trimmed });
        this._writeStorage(STORAGE_REFLECT_KEY, JSON.stringify(next.slice(-60)));
      } catch {
        // Ignore invalid storage JSON
      }
    }

    this._setLastAction({ kind: 'reflect' });

    if (this._deferredEvent) {
      const ev = this._deferredEvent;
      this._deferredEvent = null;
      this.pendingEvent = ev;
      this.awaitChoice = true;
      this._emitRender();
      const officialMoods = computeOfficialMoods(this.st, this.world.getWorldCtx(this.st.iso3));
      this.onNewspaper?.(ev, this.st, officialMoods, (optKey) => this.resolveEventChoice(optKey));
      return { ok: true, year, deferredEventOpened: true };
    }

    this.awaitChoice = false;
    if (!this.paused && this.screen === 'game' && !this.st.dead && Number(this.st.year) < 2100) {
      this.startLoop();
    }
    this._emitRender();
    return { ok: true, year, deferredEventOpened: false };
  }

  _collectPeerWorldLogs(peerPreStep, targetYear) {
    if (!this.world || !Array.isArray(this.peers)) return;
    for (const peer of this.peers) {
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
          pushWorldLogEntry(this.world, {
            year: targetYear,
            kind: 'peer_bankruptcy',
            iso3,
            bankruptCount: Number(entry.bankruptCount ?? peer.state.bankruptCount ?? 1),
            isPeer: true,
          });
        } else if (entry.kind === 'coup_reset') {
          pushWorldLogEntry(this.world, {
            year: targetYear,
            kind: 'peer_coup',
            iso3,
            factionId: entry.factionId,
            regime: entry.regime,
            isPeer: true,
          });
        } else if (entry.kind === 'ultimatum') {
          pushWorldLogEntry(this.world, {
            year: targetYear,
            kind: 'peer_ultimatum',
            iso3,
            factionId: entry.factionId,
            isPeer: true,
          });
        } else if (entry.kind === 'scandal_leak') {
          pushWorldLogEntry(this.world, {
            year: targetYear,
            kind: 'peer_scandal',
            iso3,
            ledgerCount: Number(entry.ledgerCount ?? peer.state.secretLedger?.length ?? 0),
            isPeer: true,
          });
        } else if (entry.kind === 'secret_project_complete') {
          pushWorldLogEntry(this.world, {
            year: targetYear,
            kind: 'peer_project',
            iso3,
            projectId: entry.projectId,
            isPeer: true,
          });
        }
      }

      const newRegimes = Array.isArray(peer.state.regimeChanges)
        ? peer.state.regimeChanges.slice(snap.regimeLen)
        : [];
      for (const rc of newRegimes) {
        if (!rc) continue;
        pushWorldLogEntry(this.world, {
          year: targetYear,
          kind: 'peer_regime',
          iso3,
          from: rc.from,
          to: rc.to,
          isPeer: true,
        });
      }

      const nextRank = Number(this.world.powerRankMap?.[iso3] ?? this.world.nations?.[iso3]?.powerRank ?? 0);
      if (snap.powerRank >= 1 && nextRank >= 1 && Math.abs(nextRank - snap.powerRank) >= 10) {
        pushWorldLogEntry(this.world, {
          year: targetYear,
          kind: 'peer_rank_jump',
          iso3,
          rankBefore: Math.round(snap.powerRank),
          rankAfter: Math.round(nextRank),
          isPeer: true,
        });
      }

      if (!snap.singularityTrack && peer.state.singularityTrack) {
        const track = peer.state.singularityTrack;
        const alreadyLogged = (this.world.worldLog || []).some(
          (e) => e.year === targetYear && e.kind === 'singularity' && e.iso3 === iso3 && e.track === track,
        );
        if (!alreadyLogged) {
          pushWorldLogEntry(this.world, {
            year: targetYear,
            kind: 'singularity',
            iso3,
            track,
            isPeer: true,
          });
        }
      }

      if (!snap.dead && (peer.dead || peer.state.dead)) {
        const killedInWorldLog = (this.world.worldLog || []).some(
          (e) => e.year === targetYear && (
            (e.kind === 'war_annex' && e.loser === iso3)
            || (e.kind === 'war_nuke' && e.target === iso3)
            || ((e.kind === 'nation_submerged' || e.kind === 'nation_dissolved') && e.iso3 === iso3)
          ),
        );
        if (!killedInWorldLog) {
          pushWorldLogEntry(this.world, {
            year: targetYear,
            kind: 'peer_death',
            iso3,
            reason: peer.deathReason || peer.state.deathReason || 'dissolved',
            isPeer: true,
          });
        }
      }
    }
  }

  _captureWorldSnapshots(targetYear) {
    if (!this.world) return;
    if (targetYear === 2026 || (targetYear >= 2026 && targetYear % 5 === 0)) {
      this.worldSnapshots.set(targetYear, {
        world: cloneWorldSnapshot(this.world),
        peers: serializePeersSnapshot(this.peers),
      });
    }
    for (const peer of this.peers || []) {
      if (peer?.dead && Number.isFinite(peer.deathYear) && peer.deathYear === targetYear) {
        const preYear = peer.deathYear - 1;
        if (preYear >= 2026 && !this.worldSnapshots.has(preYear) && this._prevWorldSnap) {
          this.worldSnapshots.set(preYear, structuredClone(this._prevWorldSnap));
        }
      }
    }
  }

  _enterEnd() {
    this.stopLoop();
    this.clearAutoPauseReasons();
    this._resetYearClockProgress(null);
    this.awaitChoice = false;
    this.pendingEvent = null;
    this.pendingReflectYear = null;
    this._deferredEvent = null;
    this.draftModal = null;
    this.pendingBlocFounder = null;
    this.strategicDrawer = null;

    if (this.st && this.world) {
      this.ending = evaluateEnding(this.st, this.world);
    } else if (this.st) {
      this.ending = evaluateEnding(this.st, {});
    }
    this.screen = 'end';
    const fxKind = this.st?.dead
      ? (this.st.deathReason === 'nuked' ? 'nuke-flash' : 'ink-veil')
      : 'victory-confetti';
    this.onTransitionFx?.(fxKind, this.st);
    this._emitRender();
  }

  advanceOneYear() {
    if (this.screen !== 'game' || !this.st) {
      return { ok: false, reason: 'not_in_game' };
    }
    if (this.awaitChoice || this.pendingEvent !== null || this.pendingReflectYear !== null) {
      return { ok: false, reason: 'awaiting_choice' };
    }
    if (this.st.dead || Number(this.st.year) >= 2100) {
      this._enterEnd();
      return { ok: false, reason: 'ended' };
    }

    const targetYear = Number(this.st.year) + 1;
    const stepRng = makeRng((this._baseSeed ^ Math.imul(targetYear, 2654435761)) >>> 0);
    if (this.world && Number(this.world.year) >= 2025) {
      this._prevWorldSnap = {
        world: cloneWorldSnapshot(this.world),
        peers: serializePeersSnapshot(this.peers),
      };
    }

    if (this.autoMode) {
      autoMaintainPolicies(this.st, this.world, 'balanced', stepRng);
    }

    const prevEra = getEraFromYear(Number(this.st.year ?? 2000));
    const prevSingularity = this.st.singularityTrack || null;
    const prevPowerRank = Number(this.st.powerRank);
    const prevLogLen = (this.st.historyLog || []).length;
    const peerPreStep = new Map();
    for (const peer of this.peers || []) {
      if (!peer || !peer.state) continue;
      const iso3 = peer.iso3 || peer.state.iso3;
      if (!iso3) continue;
      peerPreStep.set(iso3, {
        historyLen: Array.isArray(peer.state.historyLog) ? peer.state.historyLog.length : 0,
        regimeLen: Array.isArray(peer.state.regimeChanges) ? peer.state.regimeChanges.length : 0,
        powerRank: Number(this.world?.powerRankMap?.[iso3] ?? this.world?.nations?.[iso3]?.powerRank ?? 0),
        singularityTrack: peer.state.singularityTrack || null,
        dead: Boolean(peer.dead || peer.state.dead),
      });
    }

    stepCountryYear(this.st, {
      ...this.world.getWorldCtx(this.st.iso3),
      year: targetYear,
      rng: stepRng,
    });
    stepPeersYear(this.peers, this.world);
    stepWorldYear(this.world, this.st, this.peers, stepRng);

    // Reconcile world outcomes onto player CountryState
    const pn = this.world.nations[this.st.iso3];
    this.st.powerRank = this.world.powerRankMap[this.st.iso3] ?? this.st.powerRank;
    this.st.prosperityRank = this.world.prosperityRankMap[this.st.iso3] ?? this.st.prosperityRank;
    updateRankTelemetry(this.st, this.st.powerRank, this.st.prosperityRank, targetYear);
    const nextPowerRank = Number(this.st.powerRank);
    if (
      targetYear > 2000
      && Number.isFinite(prevPowerRank) && prevPowerRank >= 1
      && Number.isFinite(nextPowerRank) && nextPowerRank >= 1
      && Math.abs(prevPowerRank - nextPowerRank) >= 10
    ) {
      recordHighlight(this.st, {
        year: targetYear,
        kind: 'rank_jump',
        rankBefore: Math.round(prevPowerRank),
        rankAfter: Math.round(nextPowerRank),
      });
    }
    if (!prevSingularity && this.st.singularityTrack) {
      recordHighlight(this.st, { year: targetYear, kind: 'singularity', track: this.st.singularityTrack });
    }
    if (pn && pn.status !== 'active' && !this.st.dead) {
      this.st.dead = true;
      this.st.deathReason = pn.status === 'nuked' || pn.status === 'submerged' ? pn.status : 'dissolved';
    }
    if (pn) {
      applyPendingPeerSync(this.st, pn, this.world.frontierPerCapita);
    }

    this._collectPeerWorldLogs(peerPreStep, targetYear);
    this._setLastAction({ kind: 'year' });

    if (!this.autoMode && !this._suppressRender) {
      let milestoneSent = false;
      let crisisSent = false;
      for (const entry of (this.st.historyLog || []).slice(prevLogLen)) {
        if (!milestoneSent && entry?.kind === 'secret_project_complete') {
          const projFx = entry.projectId === 'nuke'
            ? 'explosions/nuke'
            : ((entry.projectId === 'star_ark' || entry.projectId === 'space_elevator') ? 'fire/meteor' : 'explosions/firework-burst');
          this.onMilestoneFx?.(projFx);
          milestoneSent = true;
        }
        if (!crisisSent && entry?.kind && CRISIS_LOG_KINDS.has(entry.kind)) {
          this.onCrisisFx?.(entry.kind, entry);
          crisisSent = true;
        }
        if (milestoneSent && crisisSent) break;
      }
      if (!prevSingularity && this.st.singularityTrack) {
        this.onMilestoneFx?.('explosions/plasma-explosion');
      }
      const nextEra = getEraFromYear(Number(this.st.year ?? 2000));
      if (!this.st.dead && Number(this.st.year) < 2100 && nextEra > prevEra) {
        this.onEraChange?.(nextEra, Number(this.st.year), prevEra);
      }
    }

    this._captureWorldSnapshots(targetYear);
    applyEraTheme(this.st.year, this.world.nuclearWinter);

    // Hard stop at 2100 or death (never overshoot to 2101)
    if (this.st.dead || Number(this.st.year) >= 2100) {
      this._enterEnd();
      return { ok: true, ended: true, year: this.st.year };
    }

    const { majorEvent, logs, worldHeadlines = [], mediaKeys } = pickYearlyEvents(this.st, this.world, stepRng);
    for (const headlineEv of worldHeadlines) {
      const headlineEntry = {
        year: this.st.year,
        kind: 'world_headline',
        eventId: headlineEv.id,
        category: headlineEv.category || null,
        subtype: headlineEv.subtype || null,
      };
      this.st.historyLog.push(headlineEntry);
      pushWorldLogEntry(this.world, headlineEntry);
    }
    for (const logEv of logs) {
      const { deltas } = applyAmbientLog(this.st, logEv);
      this.st.historyLog.push({
        year: this.st.year,
        kind: 'ambient',
        eventId: logEv.id,
        category: logEv.category || null,
        subtype: logEv.subtype || null,
        deltas,
      });
    }
    if (logs.length > 0 && this.world?.nations?.[this.st.iso3]) {
      syncCountryStateIntoNation(this.world, this.st, this.world.nations[this.st.iso3], true);
    }
    this.pendingMedia = {
      eventId: majorEvent?.id || worldHeadlines[0]?.id || logs[0]?.id || null,
      keys: mediaKeys,
    };

    // Quarter-century reflection checkpoints (2025, 2050, 2075)
    if (REFLECT_CHECKPOINT_YEARS.includes(targetYear) && !this.reflectDone.has(targetYear)) {
      this.reflectDone.add(targetYear);
      if (!this.autoMode) {
        if (majorEvent) {
          this._deferredEvent = majorEvent;
        }
        this.stopLoop();
        this._resetYearClockProgress(null);
        this.pendingReflectYear = targetYear;
        this.awaitChoice = true;
        this._emitRender();
        this.onReflect?.(targetYear, this.st, (txt) => this.submitReflection(txt));
        return { ok: true, year: targetYear, reflect: true };
      }
    }

    if (majorEvent) {
      if (this.autoMode) {
        const picked = chooseAutoOption(this.st, this.world, majorEvent, 'balanced', stepRng);
        this._applyEventResolution(majorEvent, picked?.key);
        if (this.st.dead || Number(this.st.year) >= 2100) {
          this._enterEnd();
          return { ok: true, ended: true, year: this.st.year };
        }
      } else {
        this.stopLoop();
        this._resetYearClockProgress(null);
        this.pendingEvent = majorEvent;
        this.awaitChoice = true;
        this._emitRender();
        const officialMoods = computeOfficialMoods(this.st, this.world.getWorldCtx(this.st.iso3));
        this.onNewspaper?.(majorEvent, this.st, officialMoods, (optionKey) => this.resolveEventChoice(optionKey));
        return { ok: true, year: targetYear, event: majorEvent };
      }
    }

    const activeInterval = this.timer !== null && this._timerKind === 'interval' && !this.paused;
    this._resetYearClockProgress(activeInterval ? this._now() : null);
    this._emitRender();
    return { ok: true, year: targetYear };
  }

  stepToChoice(opts = {}) {
    const instant = Boolean(opts?.instant) || this._isInstantStep();
    if (this._stepTimerId !== null && !instant) {
      this.paused = true;
      this.stopLoop();
      this._setLastAction({ kind: 'step_cancel' });
      this._emitRender();
      return {
        ok: true,
        cancelled: true,
        stepping: false,
        screen: this.screen,
        year: this.st?.year ?? null,
        awaitChoice: this.awaitChoice,
      };
    }
    if (this.screen !== 'game' || !this.st) {
      return { ok: false, reason: 'not_in_game' };
    }
    if (this.awaitChoice || this.pendingEvent !== null || this.pendingReflectYear !== null) {
      return { ok: false, reason: 'awaiting_choice' };
    }
    if (this.st.dead || Number(this.st.year) >= 2100) {
      this._enterEnd();
      return { ok: false, reason: 'ended' };
    }

    if (this._autoPauseReasons.size > 0) {
      this.paused = Boolean(this._pausedBeforeAutoPause);
      this.clearAutoPauseReasons();
    }

    this.stopLoop();

    if (instant) {
      this._suppressRender = true;
      let guard = 0;
      try {
        while (
          guard < 110
          && this.screen === 'game'
          && !this.awaitChoice
          && this.pendingEvent === null
          && this.pendingReflectYear === null
          && !this.st.dead
          && Number(this.st.year) < 2100
        ) {
          guard += 1;
          this.advanceOneYear();
        }
      } finally {
        this._suppressRender = false;
      }

      this._stepping = false;
      this._setLastAction({ kind: 'step_instant' });
      this._emitRender();
      return {
        ok: true,
        stepping: false,
        screen: this.screen,
        year: this.st.year,
        awaitChoice: this.awaitChoice,
      };
    }

    const token = ++this._stepToken;
    let guard = 0;
    const canContinue = () => (
      token === this._stepToken
      && guard < 110
      && this.screen === 'game'
      && Boolean(this.st)
      && !this.awaitChoice
      && this.pendingEvent === null
      && this.pendingReflectYear === null
      && !this.st.dead
      && Number(this.st.year) < 2100
      && this.timer === null
      && this._stepTimerId === null
    );
    const runStep = () => {
      if (token !== this._stepToken) return;
      this._stepTimerId = null;
      if (this.screen !== 'game' || !this.st) {
        this.stopLoop();
        return;
      }
      if (this.st.dead || Number(this.st.year) >= 2100) {
        this._enterEnd();
        return;
      }
      if (!canContinue()) {
        this._stepping = false;
        this._emitRender();
        return;
      }
      guard += 1;
      this.advanceOneYear();
      if (canContinue()) {
        this._stepTimerId = this._timerApi.setTimeout(runStep, STEP_TO_CHOICE_INTERVAL_MS);
      } else if (this._stepping) {
        this._stepping = false;
        if (!this.awaitChoice && this.screen === 'game') {
          this._emitRender();
        }
      }
    };

    this._stepping = true;
    this._resetYearClockProgress(null);
    this._setLastAction({ kind: 'step_start' });
    this._stepTimerId = this._timerApi.setTimeout(runStep, STEP_TO_CHOICE_INTERVAL_MS);
    this._emitRender();
    return {
      ok: true,
      stepping: true,
      screen: this.screen,
      year: this.st.year,
      awaitChoice: this.awaitChoice,
    };
  }

  experiencePeer(peerOrIso3, requestedYear) {
    const peer = typeof peerOrIso3 === 'string'
      ? this.peers.find((p) => p.iso3 === peerOrIso3 || p.state?.iso3 === peerOrIso3)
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

    this.stopLoop();
    this.runToken += 1;
    this._resetYearClockProgress(null);
    this._yearTickDurationMs = this._getTickDurationMs(this.speed);
    this._setLastAction({ kind: 'experience_peer' });
    this.selfStack.push({
      st: this.st,
      world: this.world,
      peers: this.peers,
      ending: this.ending,
      screen: this.screen,
      reflectDone: new Set(this.reflectDone),
      pendingMedia: { ...this.pendingMedia },
      selectedIso3: this.selectedIso3,
      worldSnapshots: this.worldSnapshots,
      _prevWorldSnap: this._prevWorldSnap,
    });

    const branchSnapshots = new Map();
    for (const [y, val] of this.worldSnapshots.entries()) {
      if (y <= snap.year) {
        branchSnapshots.set(y, structuredClone(val));
      }
    }
    this.worldSnapshots = branchSnapshots;
    this._prevWorldSnap = null;

    const restored = restoreCountryState(snap.snapshot);
    restored.dead = false;
    restored.deathReason = null;
    this.st = restored;
    this.selectedIso3 = restored.iso3;

    const savedTimeline = this.worldSnapshots.get(snap.year);
    if (savedTimeline && savedTimeline.world) {
      this.world = restoreWorldSnapshot(savedTimeline.world, restored.iso3, this._baseSeed);
      this.peers = restorePeersSnapshot(savedTimeline.peers, restored.iso3, this._baseSeed);
    } else if (this.world) {
      const cloned = cloneWorldSnapshot(this.world);
      cloned.year = snap.year;
      cloned.era = getEraFromYear(snap.year);
      if (Array.isArray(cloned.worldLog)) {
        cloned.worldLog = cloned.worldLog.filter((e) => Number(e?.year ?? 0) <= snap.year);
      }
      this.world = restoreWorldSnapshot(cloned, restored.iso3, this._baseSeed);
      this.peers = (this.peers || []).filter((p) => p.iso3 !== restored.iso3 && Number(p.state?.year ?? 2000) <= snap.year);
    } else {
      this.world = createWorldState(restored.iso3, makeRng(this._baseSeed));
      this.world.year = snap.year;
      this.world.era = getEraFromYear(snap.year);
      this.peers = (this.peers || []).filter((p) => p.iso3 !== restored.iso3 && Number(p.state?.year ?? 2000) <= snap.year);
    }
    if (this.world.nations?.[restored.iso3]) {
      syncCountryStateIntoNation(this.world, restored, this.world.nations[restored.iso3], true);
      refreshRankings(this.world);
    }

    this.reflectDone = new Set(REFLECT_CHECKPOINT_YEARS.filter((y) => y <= Number(this.st.year)));
    this.awaitChoice = false;
    this.pendingEvent = null;
    this.pendingReflectYear = null;
    this._deferredEvent = null;
    this.draftModal = null;
    this.pendingBlocFounder = null;
    this.strategicDrawer = null;
    this.clearAutoPauseReasons();

    applyEraTheme(this.st.year, this.world?.nuclearWinter ?? 0);
    if (this.st.dead || Number(this.st.year) >= 2100) {
      this._enterEnd();
    } else {
      this.screen = 'game';
      this.paused = false;
      this.ending = null;
      this._emitRender();
    }

    return {
      ok: true,
      canTakeover: true,
      year: snap.year,
      iso3: restored.iso3,
      screen: this.screen,
    };
  }

  exitExperience() {
    if (this.selfStack.length === 0) {
      return { ok: false, reason: 'empty_stack' };
    }
    this.stopLoop();
    this.clearAutoPauseReasons();
    this.runToken += 1;
    this._resetYearClockProgress(null);
    this._yearTickDurationMs = this._getTickDurationMs(this.speed);
    this._setLastAction({ kind: 'exit_experience' });
    stopAllFx();
    closeNewspaperModal();
    closeSimpleModal();
    closeWorldMapModal();

    const prev = this.selfStack.pop();
    this.st = prev.st;
    this.world = prev.world;
    this.peers = prev.peers;
    this.ending = prev.ending;
    this.screen = prev.screen;
    this.reflectDone = prev.reflectDone;
    this.pendingMedia = prev.pendingMedia;
    this.selectedIso3 = prev.selectedIso3;
    this.worldSnapshots = prev.worldSnapshots || new Map();
    this._prevWorldSnap = prev._prevWorldSnap || null;
    this.awaitChoice = false;
    this.pendingEvent = null;
    this.pendingReflectYear = null;
    this._deferredEvent = null;
    this.draftModal = null;
    this.pendingBlocFounder = null;
    this.strategicDrawer = null;
    this.paused = this.screen === 'end';

    applyEraTheme(this.st?.year ?? 2000, this.world?.nuclearWinter ?? 0);
    this._emitRender();
    return {
      ok: true,
      screen: this.screen,
      iso3: this.st?.iso3,
      year: this.st?.year,
    };
  }
}

function resolveEventFxKey(ev) {
  if (ev?.fxKey && Object.prototype.hasOwnProperty.call(FX_CATALOG, ev.fxKey)) {
    return ev.fxKey;
  }
  if (ev?.subtype === 'nuke') return 'explosions/nuke';
  if (ev?.subtype === 'worldwar' || ev?.category === 'war') return 'explosions/big-explosion';
  if (ev?.subtype === 'fusion' || ev?.subtype === 'ai_robot') return 'explosions/plasma-explosion';
  if ((ev?.category === 'disaster' && ev?.subtype === 'fire') || ev?.subtype === 'interstellar') return 'fire/meteor';
  if (ev?.type === 'ultimatum') return 'explosions/cartoon-pow';
  return null;
}

function resolveChoiceFxKey(ev, optMeta) {
  if (optMeta?.setFlags?.includes?.('nuke_strike') || optMeta?.effects?.nukeStatus) {
    return 'explosions/nuke';
  }
  if (
    ev?.fxKey === 'explosions/cartoon-pow'
    || ev?.type === 'ultimatum'
    || ev?.category === 'politics'
    || ev?.category === 'diplomacy'
    || ev?.category === 'weird'
  ) {
    return 'explosions/cartoon-pow';
  }
  return null;
}

/**
 * Open the world map modal while halting both regular loop and paused-state stepToChoice timers.
 */
export function openWorldMapWithPause(ctrl, modalRoot, openModal = openWorldMapModal) {
  if (
    typeof ctrl?.acquireAutoPause === 'function'
    && typeof ctrl?.releaseAutoPause === 'function'
  ) {
    ctrl.acquireAutoPause('world-map');
    try {
      return openModal(ctrl.world, ctrl.st?.iso3, {
        container: modalRoot,
        onClose: () => {
          ctrl.releaseAutoPause('world-map');
        },
      });
    } catch (err) {
      ctrl.releaseAutoPause('world-map');
      throw err;
    }
  }
  const wasPaused = ctrl.paused;
  if (!wasPaused) {
    ctrl.pause();
  } else if (ctrl._stepTimerId !== null) {
    ctrl.stopLoop();
  }
  try {
    return openModal(ctrl.world, ctrl.st?.iso3, {
      container: modalRoot,
      onClose: () => {
        if (!wasPaused && !ctrl.awaitChoice && ctrl.screen === 'game') {
          ctrl.resume();
        }
      },
    });
  } catch (err) {
    if (!wasPaused && !ctrl.awaitChoice && ctrl.screen === 'game') {
      ctrl.resume();
    }
    throw err;
  }
}

/**
 * Handle peer experience takeover from UI, starting the loop and syncing first-frame HUD state immediately.
 */
export function experiencePeerWithLoop(
  ctrl,
  iso3,
  requestedYear,
  { renderNow, modalRoot = null, openArchiveModal = showPeerArchiveModal } = {},
) {
  const res = ctrl.experiencePeer(iso3, requestedYear);
  if (res.canTakeover && ctrl.screen === 'game') {
    ctrl.startLoop();
    renderNow?.();
  } else if (!res.canTakeover && res.mode === 'archive') {
    openArchiveModal(iso3, { container: modalRoot });
  }
  return res;
}

/**
 * Attach World 2100 UI to browser DOM roots (#app, #modal-root, #fx-root).
 */
export async function bootstrapWorld2100() {
  const appEl = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root') || document.body;
  const fxRoot = document.getElementById('fx-root');
  if (!appEl) return null;

  await Promise.all([initI18n(), initAtlasManifests({ fetchManifests: true })]);

  initSfx();

  const ctrl = new GameController();
  ctrl.sfxEnabled = isSfxEnabled();
  setFxEnabled(ctrl.fxEnabled);

  const emitSwissResultFeedback = (res) => {
    if (res?.ok) {
      playSfx('swiss_clink');
    } else if (res?.reason === 'swiss_cooldown') {
      const msg = resolveSwissCooldownMessage(res);
      if (msg) {
        emitAnchorWarnFloat(appEl, modalRoot, '[data-num-key="swissFund"]', msg, getLang());
      }
    }
    return res;
  };

  const removedActionRes = () => ({ ok: false, reason: 'removed_in_v39' });

  const renderNow = () => {
    renderApp(appEl, modalRoot, fxRoot, ctrl.getViewModel(), {
      getRegionFilter: () => ctrl.regionFilter,
      onSearchChange: (q) => { ctrl.searchQuery = q; },
      onRegionChange: (region) => {
        playSfx('ui_click');
        ctrl.regionFilter = region;
        renderNow();
      },
      onSelectCountry: (iso3) => {
        playSfx('ui_click');
        return ctrl.openDossier(iso3);
      },
      onRandomCountry: () => {
        playSfx('ui_click');
        return ctrl.pickRandomCountry();
      },
      onToggleClassroom: (checked) => {
        playSfx('ui_click');
        ctrl.setClassroomMode(checked);
      },
      onGoHome: () => {
        playSfx('ui_click');
        ctrl.goHome();
      },
      onAcceptSeal: () => {
        playSfx('ui_click');
        ctrl.startGame(ctrl.selectedIso3);
      },
      onTogglePause: () => {
        playSfx('ui_click');
        ctrl.togglePause();
      },
      onAutoPauseAcquire: (reason, opts) => ctrl.acquireAutoPause(reason, opts),
      onAutoPauseRelease: (reason, opts) => ctrl.releaseAutoPause(reason, opts),
      onSetSpeed: (sp) => {
        playSfx('ui_click');
        ctrl.setSpeed(sp);
      },
      onStepToChoice: () => {
        playSfx('ui_click');
        return ctrl.stepToChoice();
      },
      onToggleAuto: () => {
        playSfx('ui_click');
        ctrl.toggleAuto();
      },
      onUiClick: () => playSfx('ui_click'),
      onAdvisorAlert: () => playSfx('advisor_alert'),
      onSwitchPolicy: (slot, val) => {
        const res = ctrl.switchPolicy(slot, val);
        if (res?.ok) playSfx('policy_stamp');
        return res;
      },
      onUpgradeTech: removedActionRes,
      onEnactUbi: removedActionRes,
      onRushProject: removedActionRes,
      onOpenDraftModal: (pillar) => {
        playSfx('ui_click');
        return ctrl.openDraftModal(pillar);
      },
      onPickDraftCard: (cardId, opts) => {
        const res = ctrl.pickDraftCard(cardId, opts);
        if (res?.ok) {
          playSfx(
            res.card?.pillar === 'tech' || res.projectStarted
              ? 'tech_upgrade'
              : (res.wonderCompleted ? 'milestone_fanfare' : 'policy_stamp'),
          );
        }
        return res;
      },
      onRerollDraft: (pillar) => {
        const res = ctrl.rerollDraft(pillar);
        if (res?.ok) playSfx('ui_click');
        return res;
      },
      onCloseDraftModal: () => {
        playSfx('ui_click');
        return ctrl.closeDraftModal();
      },
      onResolveBlocFounderChoice: (choice) => {
        const res = ctrl.resolveBlocFounderChoice(choice);
        if (res?.ok) playSfx('policy_stamp');
        return res;
      },
      onOpenStrategicDrawer: (tab) => {
        playSfx('ui_click');
        return ctrl.openStrategicDrawer(tab);
      },
      onCloseStrategicDrawer: () => {
        playSfx('ui_click');
        return ctrl.closeStrategicDrawer();
      },
      onExecuteStrategicAction: (actionId, payload) => {
        const res = ctrl.executeStrategicAction(actionId, payload);
        if (res?.ok) playSfx('policy_stamp');
        return res;
      },
      onSpendSwiss: () => emitSwissResultFeedback(ctrl.spendBlackMoney(8, 'secret.cabinet_soothe')),
      onAppeaseFaction: (fid) => emitSwissResultFeedback(ctrl.spendBlackMoney(8, `secret.appease_${fid}`, fid)),
      onOpenWorldMap: () => {
        playSfx('ui_click');
        return openWorldMapWithPause(ctrl, modalRoot);
      },
      onLangChange: async (code) => {
        const prevLang = getLang();
        await setLang(code);
        if (getLang() !== prevLang) {
          playSfx('ui_click');
          ctrl.releaseAutoPause('policy-popover', { silent: true });
          ctrl.releaseAutoPause('advisor-popover', { silent: true });
        }
        renderNow();
      },
      onToggleFx: () => {
        playSfx('ui_click');
        ctrl.toggleFx();
      },
      onToggleSfx: () => ctrl.toggleSfx(),
      onToggleReducedMotion: () => {
        playSfx('ui_click');
        const next = !isReducedMotion();
        setReducedMotion(next);
        if (next) stopAllFx();
        renderNow();
      },
      onExperiencePeer: (iso3, requestedYear) => {
        playSfx('ui_click');
        return experiencePeerWithLoop(ctrl, iso3, requestedYear, {
          renderNow,
          modalRoot,
        });
      },
      onPreviewPeerArchive: (iso3) => {
        playSfx('ui_click');
        showPeerArchiveModal(iso3, { container: modalRoot });
      },
      onExitExperience: () => {
        playSfx('ui_click');
        return ctrl.exitExperience();
      },
      onExportPoster: () => {
        playSfx('ui_click');
        return downloadPoster(
          ctrl.st,
          ctrl.world,
          ctrl.st?.reflectionQuotes || [],
          { peers: ctrl.peers, ending: ctrl.ending },
        );
      },
    });
  };

  ctrl._onRender = renderNow;
  ctrl.onNewspaper = (ev, st, officialMoods, resolveFn) => {
    const modal = showNewspaperModal(ev, st, officialMoods, (optKey, optMeta, btnRect) => {
      playSfx('ui_click');
      const choiceFx = resolveChoiceFxKey(ev, optMeta);
      if (choiceFx) playFx(choiceFx, btnRect);
      resolveFn(optKey);
    }, {
      container: modalRoot,
      world: ctrl.world,
      reducedMotion: !ctrl.fxEnabled || isReducedMotion(),
    });
    playSfx(isCrisisEvent(ev) ? 'crisis_alarm' : 'event_news');
    const openFx = resolveEventFxKey(ev);
    if (openFx) {
      const slotEl = modal.element?.querySelector?.('.newspaper-art-slot') || modal.element?.querySelector?.('.newspaper-sheet');
      const rect = typeof slotEl?.getBoundingClientRect === 'function' ? slotEl.getBoundingClientRect() : null;
      playFx(openFx, rect);
    }
  };
  ctrl.onReflect = (year, st, resolveFn) => {
    playSfx('event_news');
    showReflectModal(year, st, (txt) => {
      playSfx('ui_click');
      resolveFn(txt);
    }, { container: modalRoot });
  };
  ctrl.onMilestoneFx = (fxKey) => {
    playFx(fxKey);
    playSfx('milestone_fanfare');
  };
  ctrl.onEraChange = () => {
    playSfx('era_bell');
  };
  ctrl.onCrisisFx = () => {
    playSfx('crisis_alarm');
  };
  ctrl.onTransitionFx = (kind) => {
    triggerEndTransitionFx(fxRoot, kind, !ctrl.fxEnabled || isReducedMotion());
    const fxMap = {
      'nuke-flash': 'explosions/nuke',
      'victory-confetti': 'explosions/firework-burst',
      'ink-veil': 'explosions/big-explosion',
    };
    if (fxMap[kind]) playFx(fxMap[kind]);
    playSfx('ending_chord', { force: true });
  };

  renderNow();
  return ctrl;
}

if (typeof document !== 'undefined' && typeof document.getElementById === 'function' && document.getElementById('app')) {
  bootstrapWorld2100();
}
