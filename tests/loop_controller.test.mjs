import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { BOTTOM_50_POP_ISO3, evaluateEnding } from '../js/data/endings.js';
import { initI18n, setLang, t, SUPPORTED_LANGS } from '../js/i18n/index.js';
import { createCountryState, addInertia, stepCountryYear } from '../js/engine/sim.js';
import { createWorldState, stepWorldYear, refreshRankings, claimSingularityBonus } from '../js/engine/world_sim.js';
import * as worldSim from '../js/engine/world_sim.js';
import { createPeers } from '../js/engine/peers.js';
import { computeOfficialMoods, computePublicMoodGrid } from '../js/engine/mood.js';

import {
  GameController,
  openWorldMapWithPause,
  experiencePeerWithLoop,
  isCrisisEvent,
  resolveSwissCooldownMessage,
  resolveUbiActionMessage,
  resolveRushActionMessage,
  BASE_YEAR_INTERVAL_MS,
} from '../js/main.js';
import {
  SFX_STORAGE_KEY,
  SFX_PRESETS,
  initSfx,
  isSfxEnabled,
  resetSfxState,
} from '../js/ui/sfx_bridge.js';
import { resetAudioContext } from '../js/vendor/zzfx/zzfx.js';
import {
  renderOfficialWithMood,
  renderPublicMoodGrid10x10,
  renderCabinetMoodStrip,
} from '../js/ui/mood_view.js';
import { getSceneStage, renderSceneBannerSVG } from '../js/ui/scene_banner.js';
import { renderNationWheelSVG } from '../js/ui/nation_wheel.js';
import {
  drawWorldMapCanvas,
  openWorldMapModal,
  buildWorldMapModel,
  buildWorldMapPanelHtml,
  syncWorldMapPanel,
} from '../js/ui/world_map.js';
import { buildPosterCanvas } from '../js/ui/poster.js';
import { renderScreenHtml, renderApp, showPeerArchiveModal } from '../js/ui/render.js';
import { resetHudFx } from '../js/ui/hud_fx.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function createFakeTimers() {
  let nextId = 1;
  const active = new Map();
  const history = [];

  const api = {
    setInterval(fn, ms) {
      const id = nextId++;
      active.set(id, { kind: 'interval', fn, ms });
      history.push({ op: 'setInterval', id, ms });
      return id;
    },
    clearInterval(id) {
      if (id != null && active.has(id)) {
        active.delete(id);
        history.push({ op: 'clearInterval', id });
      }
    },
    setTimeout(fn, ms) {
      const id = nextId++;
      active.set(id, { kind: 'timeout', fn, ms });
      history.push({ op: 'setTimeout', id, ms });
      return id;
    },
    clearTimeout(id) {
      if (id != null && active.has(id)) {
        active.delete(id);
        history.push({ op: 'clearTimeout', id });
      }
    },
  };

  return {
    api,
    activeCount: () => active.size,
    activeEntries: () => [...active.entries()],
    flushNextTimeout: () => {
      for (const [id, entry] of active.entries()) {
        if (entry.kind === 'timeout') {
          active.delete(id);
          entry.fn();
          return { id, ms: entry.ms };
        }
      }
      return null;
    },
    history,
  };
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    dump: () => Object.fromEntries(map.entries()),
  };
}

function createMockCanvasFactory() {
  const ops = [];
  const createCtx = () => ({
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '16px sans-serif',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    shadowColor: 'transparent',
    shadowBlur: 0,
    save: () => ops.push({ op: 'save' }),
    restore: () => ops.push({ op: 'restore' }),
    translate: (x, y) => ops.push({ op: 'translate', x, y }),
    rotate: (a) => ops.push({ op: 'rotate', a }),
    scale: (sx, sy) => ops.push({ op: 'scale', sx, sy }),
    beginPath: () => ops.push({ op: 'beginPath' }),
    closePath: () => ops.push({ op: 'closePath' }),
    moveTo: (x, y) => ops.push({ op: 'moveTo', x, y }),
    lineTo: (x, y) => ops.push({ op: 'lineTo', x, y }),
    arc: (x, y, r, s, e) => ops.push({ op: 'arc', x, y, r, s, e }),
    arcTo: (x1, y1, x2, y2, r) => ops.push({ op: 'arcTo', x1, y1, x2, y2, r }),
    ellipse: (x, y, rx, ry) => ops.push({ op: 'ellipse', x, y, rx, ry }),
    fill: () => ops.push({ op: 'fill' }),
    stroke: () => ops.push({ op: 'stroke' }),
    clip: () => ops.push({ op: 'clip' }),
    clearRect: (x, y, w, h) => ops.push({ op: 'clearRect', x, y, w, h }),
    fillRect: (x, y, w, h) => ops.push({ op: 'fillRect', x, y, w, h }),
    strokeRect: (x, y, w, h) => ops.push({ op: 'strokeRect', x, y, w, h }),
    fillText: (text, x, y) => ops.push({ op: 'fillText', text: String(text), x, y }),
    drawImage: (...args) => ops.push({ op: 'drawImage', argsLen: args.length }),
    measureText: (text) => ({ width: String(text || '').length * 14 }),
    createRadialGradient: () => ({
      addColorStop: () => {},
    }),
    createLinearGradient: () => ({
      addColorStop: () => {},
    }),
  });

  const canvases = [];
  const canvasFactory = (w, h) => {
    const cv = {
      width: w || 300,
      height: h || 150,
      getContext: (kind) => (kind === '2d' ? createCtx() : null),
      toBlob: (cb) => cb(new Blob(['mock'], { type: 'image/png' })),
      toDataURL: () => 'data:image/png;base64,AAAA',
    };
    canvases.push(cv);
    return cv;
  };
  return { canvasFactory, ops, canvases };
}

describe('GameController clock anti-reentrancy, reflection checkpoints, 2100 cap, and peer selfStack', () => {
  it('maintains single timer ID and never spawns duplicate timers or skips pending choices on rapid calls', async () => {
    await initI18n('zh-CN');
    const timers = createFakeTimers();
    const storage = createMemoryStorage();
    const ctrl = new GameController({
      rngSeed: 202601,
      timerApi: timers.api,
      storage,
    });

    ctrl.startGame('SGP');
    assert.equal(ctrl.screen, 'game');
    assert.equal(ctrl.st.year, 2000);
    assert.equal(BASE_YEAR_INTERVAL_MS, 2500);
    assert.equal(timers.activeCount(), 1, 'Expected exactly 1 timer on game start');
    assert.equal(timers.activeEntries()[0][1].kind, 'interval');
    assert.equal(timers.activeEntries()[0][1].ms, 2500, '1x base clock should be 2500ms/year');

    // Rapid speed switches never spawn >1 timer and scale from 2500ms/year
    ctrl.setSpeed(2);
    assert.equal(timers.activeEntries()[0][1].ms, 1250);
    ctrl.setSpeed(4);
    assert.equal(timers.activeEntries()[0][1].ms, 625);
    ctrl.setSpeed(8);
    assert.equal(timers.activeEntries()[0][1].ms, 313);
    for (const invalidSpeed of [0, 16, 'bad']) {
      ctrl.setSpeed(invalidSpeed);
      assert.equal(ctrl.speed, 1);
      assert.equal(timers.activeEntries()[0][1].ms, 2500);
    }
    ctrl.setSpeed(1);
    assert.equal(timers.activeEntries()[0][1].ms, 2500);
    const sameSpeedTimerId = timers.activeEntries()[0][0];
    ctrl.setSpeed(1);
    assert.equal(timers.activeEntries()[0][0], sameSpeedTimerId, 'Re-selecting active running speed must not reset interval countdown');
    ctrl.pause();
    assert.equal(ctrl.paused, true);
    assert.equal(timers.activeCount(), 0);
    const pausedHtml = renderScreenHtml('game', ctrl.getViewModel());
    assert.ok(pausedHtml.includes('data-speed="1" aria-pressed="true"'), 'Paused game screen should keep aria-pressed on selected speed button');
    ctrl.setSpeed(2);
    assert.equal(ctrl.paused, false, 'Picking a speed while paused should resume simulation loop');
    assert.equal(timers.activeCount(), 1);
    assert.equal(timers.activeEntries()[0][1].kind, 'interval');
    assert.equal(timers.activeEntries()[0][1].ms, 1250);
    ctrl.setSpeed(8);
    assert.equal(timers.activeCount(), 1, 'Rapid setSpeed must leave strictly 1 active timer');

    // Step until a newspaper choice is pending
    ctrl.stepToChoice({ instant: true });
    if (!ctrl.awaitChoice) {
      // Force another step if first hit reflection or ensure choice state
      while (ctrl.pendingReflectYear !== null) {
        ctrl.submitReflection('Hold steady');
        ctrl.stepToChoice({ instant: true });
      }
    }
    assert.equal(ctrl.awaitChoice, true, 'Expected pending choice after stepToChoice');
    assert.ok(ctrl.pendingEvent, 'Expected pendingEvent to be set');
    assert.equal(timers.activeCount(), 0, 'Loop timer must be stopped while awaitChoice === true');

    const frozenEventId = ctrl.pendingEvent.id;
    const frozenYear = ctrl.st.year;

    // Rapid calls while awaitChoice === true must NOT spawn timers and must NOT skip pendingEvent
    ctrl.setSpeed(8);
    ctrl.stepToChoice();
    ctrl.toggleAuto();
    ctrl.setSpeed(4);
    ctrl.stepToChoice();
    ctrl.switchPolicy('budgetFocus', 'tech_gamble');

    assert.equal(timers.activeCount(), 0, 'Must never spawn duplicate or background timer while awaitChoice === true');
    assert.equal(ctrl.awaitChoice, true, 'Must not clear awaitChoice while choice is pending');
    assert.equal(ctrl.pendingEvent?.id, frozenEventId, 'Must not skip pendingEvent');
    assert.equal(ctrl.st.year, frozenYear, 'Year must not advance while choice is pending');
    assert.equal(ctrl.st.policies.budgetFocus, 'tech_gamble', 'Policy switch while paused on choice should succeed');

    // Resolve choice cleanly (turn off autoMode first so manual flow continues predictably)
    ctrl.toggleAuto();
    assert.equal(ctrl.autoMode, false);
    const res = ctrl.resolveEventChoice(ctrl.pendingEvent.options?.[0]?.key);
    assert.equal(res.ok, true);
    assert.equal(ctrl.awaitChoice, false);
    assert.equal(ctrl.pendingEvent, null);
    assert.equal(timers.activeCount(), 1, 'Single timer should resume after choice resolves');
    assert.equal(timers.activeEntries()[0][1].kind, 'interval');
    assert.equal(timers.activeEntries()[0][1].ms, 625, 'Resumed timer should honor speed 4x selected during awaitChoice');
    ctrl.stopLoop();
    assert.equal(timers.activeCount(), 0);
  });

  it('triggers 2025 / 2050 / 2075 reflections exactly once each in manual mode and skips cleanly in autoMode', async () => {
    await initI18n('en');
    const timers = createFakeTimers();
    const storage = createMemoryStorage();
    const reflectLog = [];

    const ctrl = new GameController({
      rngSeed: 424242,
      timerApi: timers.api,
      storage,
      onReflect: (year) => reflectLog.push(year),
    });

    ctrl.startGame('ISL');
    ctrl.pause();
    assert.equal(timers.activeCount(), 0);

    let safety = 0;
    while (ctrl.screen === 'game' && safety < 250) {
      safety += 1;
      if (ctrl.pendingReflectYear !== null) {
        ctrl.submitReflection(`Wisdom at ${ctrl.pendingReflectYear}`);
        ctrl.pause();
        continue;
      }
      if (ctrl.pendingEvent) {
        const key = ctrl.pendingEvent.options?.[0]?.key;
        ctrl.resolveEventChoice(key);
        ctrl.pause();
        continue;
      }
      ctrl.advanceOneYear();
    }

    assert.equal(ctrl.screen, 'end', 'Simulation should conclude by 2100 or death');
    assert.ok(ctrl.st.year <= 2100, `Year exceeded 2100: ${ctrl.st.year}`);

    if (!ctrl.st.dead) {
      assert.deepEqual(reflectLog, [2025, 2050, 2075], 'Manual run to 2100 must trigger 2025/2050/2075 exactly once each');
      assert.equal(ctrl.st.reflectionQuotes.length, 3);
      const stored = JSON.parse(storage.getItem('world2100_reflections') || '[]');
      assert.equal(stored.length, 3);
    }

    // Now verify autoMode skips reflections without deadlocking and stops cleanly at 2100 (never 2101)
    const autoReflectLog = [];
    const autoCtrl = new GameController({
      rngSeed: 777777,
      timerApi: timers.api,
      storage: createMemoryStorage(),
      onReflect: (year) => autoReflectLog.push(year),
    });
    autoCtrl.startGame('SGP');
    autoCtrl.toggleAuto();
    autoCtrl.pause();

    let ticks = 0;
    while (autoCtrl.screen === 'game' && ticks < 150) {
      ticks += 1;
      autoCtrl.advanceOneYear();
    }

    assert.equal(autoCtrl.screen, 'end');
    assert.equal(autoReflectLog.length, 0, 'AutoMode must skip reflection pauses without deadlocking');
    assert.ok(autoCtrl.st.year <= 2100, `Year must never pass 2100, got ${autoCtrl.st.year}`);
    assert.equal(timers.activeCount(), 0, 'Timer must be cleared on entering end screen');

    // Attempt further ticks after reaching end -> must NEVER advance to 2101
    const finalYear = autoCtrl.st.year;
    autoCtrl.advanceOneYear();
    autoCtrl.stepToChoice();
    autoCtrl.startLoop();
    assert.equal(autoCtrl.st.year, finalYear);
    assert.equal(autoCtrl.screen, 'end');
    assert.equal(timers.activeCount(), 0);
  });

  it('halts immediately on early death and enforces 2026+ peer selfStack takeover + exitExperience restore', async () => {
    await initI18n('zh-CN');
    const timers = createFakeTimers();
    const storage = createMemoryStorage();
    const ctrl = new GameController({
      rngSeed: 999111,
      timerApi: timers.api,
      storage,
    });

    ctrl.startGame('BRA');
    ctrl.toggleAuto();
    ctrl.pause();

    // Advance only to 2022 -> peer takeover must be rejected (archive-only)
    while (ctrl.st.year < 2022 && ctrl.screen === 'game') {
      ctrl.advanceOneYear();
    }
    assert.equal(ctrl.st.year, 2022);
    const earlyDeny = ctrl.experiencePeer(ctrl.peers[0].iso3);
    assert.equal(earlyDeny.canTakeover, false);
    assert.equal(earlyDeny.mode, 'archive');
    assert.equal(ctrl.selfStack.length, 0);
    assert.equal(ctrl.st.iso3, 'BRA');

    // Force an early death in 2022 -> halts immediately at 2022 and enters 'end'
    ctrl.st.dead = true;
    ctrl.st.deathReason = 'dissolved';
    ctrl.advanceOneYear();
    assert.equal(ctrl.screen, 'end');
    assert.equal(ctrl.st.year, 2022);
    assert.equal(timers.activeCount(), 0);
    assert.equal(ctrl.experiencePeer(ctrl.peers[0].iso3).canTakeover, false);

    // Run a fresh game into 2045 where a peer is killed in 2042 -> takeover loads 2041 snapshot and exits cleanly
    const ctrl2 = new GameController({
      rngSeed: 888222,
      timerApi: timers.api,
      storage: createMemoryStorage(),
    });
    ctrl2.startGame('BRA');
    ctrl2.toggleAuto();
    ctrl2.pause();

    while (ctrl2.st.year < 2041 && ctrl2.screen === 'game') {
      ctrl2.advanceOneYear();
    }
    const targetPeer = ctrl2.peers[0];
    // Mark targetPeer fallen in 2042 via world_sim
    ctrl2.world.nations[targetPeer.iso3].status = 'fallen';
    ctrl2.world.nations[targetPeer.iso3].fallenTo = 'USA';
    ctrl2.advanceOneYear(); // 2042
    while (ctrl2.st.year < 2100 && ctrl2.screen === 'game') {
      ctrl2.advanceOneYear();
    }
    assert.equal(ctrl2.screen, 'end');
    const origIso = ctrl2.st.iso3;
    const origYear = ctrl2.st.year;
    const origEndingId = ctrl2.ending.id;

    // Take over dead peer -> restores pre-death 2041 snapshot and opens 'game'
    const takeoverRes = ctrl2.experiencePeer(targetPeer.iso3);
    assert.equal(takeoverRes.canTakeover, true);
    assert.equal(ctrl2.selfStack.length, 1);
    assert.equal(ctrl2.st.iso3, targetPeer.iso3);
    assert.equal(ctrl2.st.year, 2041);
    assert.equal(ctrl2.st.dead, false);
    assert.equal(ctrl2.screen, 'game');

    // Play forward 3 years as taken-over peer
    ctrl2.pause();
    ctrl2.advanceOneYear();
    ctrl2.advanceOneYear();
    ctrl2.advanceOneYear();
    assert.equal(ctrl2.st.year, 2044);

    // Exit experience -> restores original country settlement seamlessly
    const exitRes = ctrl2.exitExperience();
    assert.equal(exitRes.ok, true);
    assert.equal(ctrl2.selfStack.length, 0);
    assert.equal(ctrl2.screen, 'end');
    assert.equal(ctrl2.st.iso3, origIso);
    assert.equal(ctrl2.st.year, origYear);
    assert.equal(ctrl2.ending.id, origEndingId);
    ctrl2.stopLoop();
  });
});

describe('UI components: mood_view, scene_banner, nation_wheel, world_map, poster, render, index.html', () => {
  it('renders exact 100 .mood-cell nodes, .official-mood-badge overlays, and 6-official cabinet strip', async () => {
    await initI18n('zh-CN');
    const st = createCountryState('SGP', makeRng(11));
    st.tech = 110;
    st.swissFund = 45;
    const worldCtx = { year: 2040, globalNuclearWinter: 0 };

    const officialMoods = computeOfficialMoods(st, worldCtx);
    const officialHtml = renderOfficialWithMood('tech', st.culture, officialMoods.tech);
    assert.ok(officialHtml.includes('official-mood-badge'));
    assert.ok(officialHtml.includes('inset-inline-end:4px') || officialHtml.includes('inset-inline-end: 4px'));
    assert.ok(officialHtml.includes('inset-block-end:4px') || officialHtml.includes('inset-block-end: 4px'));
    assert.ok(officialHtml.includes('icons_moods'));

    const gridResult = computePublicMoodGrid(st, worldCtx);
    const gridHtml = renderPublicMoodGrid10x10(gridResult);
    const cellMatches = gridHtml.match(/class="[^"]*\bmood-cell\b/g) || [];
    assert.equal(cellMatches.length, 100, `Expected exact 100 .mood-cell nodes, got ${cellMatches.length}`);

    const cabinetHtml = renderCabinetMoodStrip(st, worldCtx);
    for (const role of ['finance', 'military', 'tech', 'diplomacy', 'interior', 'broker']) {
      assert.ok(cabinetHtml.includes(`data-role="${role}"`), `Missing cabinet role ${role}`);
    }
    assert.equal((cabinetHtml.match(/class="[^"]*\bmood-cell\b/g) || []).length, 100);
  });

  it('evolves scene_banner across all 5 development stages and draws nation_wheel SVG rings + stamps', async () => {
    await initI18n('en');
    const st = createCountryState('TUV', makeRng(21));

    st.economy = 20; st.tech = 15; st.urban = 20; st.year = 2005;
    assert.equal(getSceneStage(st), 'agrarian');
    assert.ok(renderSceneBannerSVG(st).includes('data-stage="agrarian"'));

    st.economy = 45; st.tech = 35; st.urban = 40;
    assert.equal(getSceneStage(st), 'industrial');

    st.economy = 70; st.tech = 60; st.urban = 80; st.year = 2030;
    assert.equal(getSceneStage(st), 'modern');

    st.techLevels.fusion = 3; st.tech = 100;
    assert.equal(getSceneStage(st), 'fusion');

    st.wonders.add('space_elevator');
    assert.equal(getSceneStage(st), 'orbital');
    assert.ok(renderSceneBannerSVG(st).includes('<svg'));

    // Nation wheel SVG
    for (let y = 2001; y <= 2035; y++) {
      stepCountryYear(st, { year: y });
    }
    st.historyLog.push({ year: 2028, kind: 'secret_project_complete', projectId: 'space_elevator' });
    const wheelHtml = renderNationWheelSVG(st);
    assert.ok(wheelHtml.includes('nation-wheel-svg'));
    assert.ok(wheelHtml.includes('<circle'));
    assert.ok(wheelHtml.includes('<path'));
  });

  it('draws borderless world_map canvas, toggles Power vs Prosperity Top 15, and builds 1080x1440 poster', async () => {
    await initI18n('zh-CN');
    const world = createWorldState('SGP', makeRng(31));
    const st = createCountryState('SGP', makeRng(32));
    for (let y = 2001; y <= 2035; y++) {
      stepCountryYear(st, world.getWorldCtx('SGP'));
      stepWorldYear(world, st, [], makeRng(33));
    }

    const { canvasFactory, ops } = createMockCanvasFactory();
    const mapCanvas = canvasFactory(960, 540);
    drawWorldMapCanvas(mapCanvas, world, 'SGP');
    assert.ok(ops.some((o) => o.op === 'fillRect'));
    assert.ok(ops.some((o) => o.op === 'arc'), 'Expected nation bubbles drawn with arc()');

    const powerModel = buildWorldMapModel(world, 'SGP', 'power');
    const prospModel = buildWorldMapModel(world, 'SGP', 'prosperity');
    assert.equal(powerModel.top15.length, 15);
    assert.equal(prospModel.top15.length, 15);
    assert.notDeepEqual(
      powerModel.top15.map((r) => r.iso3),
      prospModel.top15.map((r) => r.iso3),
      'Power Top 15 and Prosperity Top 15 should differ',
    );

    const headlessMap = openWorldMapModal(world, 'SGP');
    assert.equal(headlessMap.mounted, false);
    assert.ok(headlessMap.html.includes('world-map-modal'));
    assert.ok(headlessMap.html.includes('world-doomsday'));

    // Poster 1080x1440
    const { canvasFactory: posterFactory, ops: posterOps } = createMockCanvasFactory();
    const quotes = [{ year: 2025, text: 'Code cleanly and keep tea warm.' }];
    const posterCanvas = await buildPosterCanvas(st, world, quotes, { canvasFactory: posterFactory });
    assert.equal(posterCanvas.width, 1080);
    assert.equal(posterCanvas.height, 1440);
    assert.ok(posterOps.some((o) => o.op === 'fillText'));
    assert.ok(posterOps.some((o) => o.op === 'strokeRect'));
  });

  it('renders all 5 screens cleanly in render.js and preserves index.html + pure logical RTL CSS', async () => {
    await initI18n('zh-CN');
    const world = createWorldState('SGP', makeRng(51));
    const st = createCountryState('SGP', makeRng(52));
    const peers = createPeers('SGP', world, makeRng(53), 4);
    addInertia(st, {
      delayYears: 3,
      originYear: 2000,
      originKey: 'hist_2000_dotcom_bust.bailout_startups',
      originTitle: 'hist_2000_dotcom_bust.options.bailout_startups.originTitle',
      deltas: { economy: 4 },
    });
    st.historyLog.push({
      year: 2004,
      kind: 'inertia',
      originYear: 2000,
      originKey: 'hist_2000_dotcom_bust.bailout_startups',
      originTitle: 'hist_2000_dotcom_bust.options.bailout_startups.originTitle',
    });

    const homeHtml = renderScreenHtml('home', { regionFilter: 'all', searchQuery: '' });
    const countryBtnCount = (homeHtml.match(/class="[^"]*\bcountry-card\b/g) || []).length;
    assert.equal(countryBtnCount, COUNTRIES_193.length, 'Home screen must list exact 193 UN members');
    assert.equal(homeHtml.includes('data-iso3="PSE"'), false, 'PSE must never be listed');
    assert.ok(homeHtml.includes('is-estimated-note'));

    const dossierHtml = renderScreenHtml('dossier', { selectedIso3: 'SGP', world });
    assert.ok(dossierHtml.includes('dossier-seal'));
    assert.ok(dossierHtml.includes('dossier-riding-seal'));
    assert.ok(dossierHtml.includes('dossier-emboss'));
    assert.ok(dossierHtml.includes('dossier-handwrite'));

    const gameHtml = renderScreenHtml('game', {
      st,
      world,
      peers,
      speed: 1,
      paused: false,
      autoMode: false,
      selfStack: [],
      pendingMedia: { eventId: null, keys: { state: 'media.ambient.state', market: 'media.ambient.market', tabloid: 'media.ambient.tabloid' } },
    });
    assert.equal((gameHtml.match(/class="[^"]*\bcentury-cell\b/g) || []).length, 100, 'Expected 100 century cells');
    assert.equal((gameHtml.match(/class="[^"]*\bmood-cell\b/g) || []).length, 100);
    assert.ok(gameHtml.includes('inertia-arrow--up'));
    assert.ok(gameHtml.includes('boomerang-tag') || gameHtml.includes('2000'));
    assert.ok(gameHtml.includes('game-media-bar'));

    const ending = evaluateEnding(st, world.getWorldCtx('SGP'));
    const endHtml = renderScreenHtml('end', { st, world, peers, ending, selfStack: [] });
    assert.ok(endHtml.includes('nation-wheel-svg'));
    assert.ok(endHtml.includes('end-emboss'));
    assert.ok(endHtml.includes('era-stamps-timeline'));

    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    assert.ok(indexHtml.includes('css/main.css'));
    assert.ok(indexHtml.includes('css/dq-theme.css'));
    assert.ok(indexHtml.includes('css/newspaper.css'));
    assert.ok(indexHtml.includes('id="app"'));
    assert.ok(indexHtml.includes('id="modal-root"'));
    assert.ok(indexHtml.includes('id="fx-root"'));
    assert.ok(indexHtml.includes('js/main.js'));

    // Also test cross-language search (zh-CN / en / ISO3) & auto-expanded faction alert
    await setLang('en');
    const enSearchZh = renderScreenHtml('home', { regionFilter: 'all', searchQuery: '新加坡' });
    assert.ok(enSearchZh.includes('data-iso3="SGP"'), 'Search by zh-CN name must work in en mode');
    const enSearchEn = renderScreenHtml('home', { regionFilter: 'all', searchQuery: 'Singapore' });
    assert.ok(enSearchEn.includes('data-iso3="SGP"'), 'Search by en name must work');

    st.factions.workers = 18;
    const alertGameHtml = renderScreenHtml('game', {
      st,
      world,
      peers,
      speed: 1,
      paused: false,
      autoMode: false,
      selfStack: [],
      pendingMedia: { eventId: null, keys: { state: 'media.ambient.state', market: 'media.ambient.market', tabloid: 'media.ambient.tabloid' } },
    });
    assert.ok(alertGameHtml.includes('faction-alert-banner'));
    assert.ok(alertGameHtml.includes('<details class="factions-collapse" open>'));

    // Also test RTL rendering works cleanly without errors
    await setLang('ar');
    const arHtml = renderScreenHtml('home', { regionFilter: 'all', searchQuery: 'SGP' });
    assert.ok(arHtml.includes('data-iso3="SGP"'));
    await setLang('zh-CN');
  });
});

describe('Round 1 regression fixes: 2100 peer takeover, snapshot isolation, rank deltas, non-zh dossier, wheel/grid 2001-2100', () => {
  it('allows taking over 2100-surviving peers into playable < 2100 game state and isolates worldSnapshots & BOTTOM_50_POP_ISO3 across chained runs', async () => {
    await initI18n('zh-CN');
    const timers = createFakeTimers();
    const storage = createMemoryStorage();
    const ctrl = new GameController({
      rngSeed: 135808,
      timerApi: timers.api,
      storage,
    });

    ctrl.startGame('CHN');
    ctrl.toggleAuto();
    ctrl.pause();
    while (ctrl.screen === 'game' && ctrl.st.year < 2100) {
      ctrl.advanceOneYear();
    }
    assert.equal(ctrl.screen, 'end');
    assert.equal(ctrl.st.year, 2100);

    const survivor = ctrl.peers.find((p) => !p.dead && p.snapshots?.has(2095));
    assert.ok(survivor, 'Expected at least one surviving peer with 2095 snapshot');

    // End screen must render year selector with playable (< 2100) snapshots and 2095 default
    const endHtml = renderScreenHtml('end', ctrl.getViewModel());
    assert.ok(endHtml.includes(`data-peer-year="${survivor.iso3}"`));
    assert.ok(endHtml.includes('<option value="2095" selected>'));
    assert.equal(endHtml.includes('<option value="2100"'), false, 'Year selector must exclude non-playable 2100');

    // Default experiencePeer on 2100 survivor enters playable 'game' at < 2100 (e.g. 2095)
    const origSnap2060Before = ctrl.worldSnapshots.get(2060)?.world?.year;
    assert.equal(origSnap2060Before, 2060);

    const takeRes = ctrl.experiencePeer(survivor.iso3);
    assert.equal(takeRes.canTakeover, true);
    assert.equal(ctrl.screen, 'game');
    assert.ok(ctrl.st.year < 2100 && ctrl.st.year >= 2026, `Expected playable year < 2100, got ${ctrl.st.year}`);
    assert.equal(ctrl.st.dead, false);

    // Restored worldCtx must use canonical BOTTOM_50_POP_ISO3 (not 15M pop threshold)
    const ctx = ctrl.world.getWorldCtx(ctrl.st.iso3);
    const nonBottomSmall = COUNTRIES_193.find((c) => c.init2000.pop < 15_000_000 && !BOTTOM_50_POP_ISO3.has(c.iso3));
    assert.ok(nonBottomSmall);
    assert.equal(ctx.isBottom50Pop(nonBottomSmall.iso3), false, 'Must use canonical BOTTOM_50_POP_ISO3, not 15M threshold');
    assert.equal(ctx.isBottom50Pop('TUV'), true);

    // Advance taken-over survivor in manual mode with a choice, then auto-finish to 2100
    ctrl.toggleAuto(); // manual
    ctrl.pause();
    ctrl.advanceOneYear();
    if (ctrl.awaitChoice && ctrl.pendingEvent) {
      ctrl.resolveEventChoice(ctrl.pendingEvent.options?.[0]?.key);
      ctrl.pause();
    }
    ctrl.toggleAuto();
    while (ctrl.screen === 'game' && ctrl.st.year < 2100) {
      ctrl.advanceOneYear();
    }
    assert.equal(ctrl.screen, 'end');
    assert.equal(ctrl.st.year, 2100);

    // Exit back to original CHN end screen & verify original worldSnapshots were untouched
    const exitRes = ctrl.exitExperience();
    assert.equal(exitRes.ok, true);
    assert.equal(ctrl.st.iso3, 'CHN');
    assert.equal(ctrl.screen, 'end');
    assert.equal(ctrl.worldSnapshots.get(2095)?.world?.playerIso3, 'CHN');

    // Chained explicit year takeover (e.g. 2060) works cleanly too
    const otherPeer = ctrl.peers.find((p) => p.snapshots?.has(2060));
    if (otherPeer) {
      const res2060 = ctrl.experiencePeer(otherPeer.iso3, 2060);
      assert.equal(res2060.canTakeover, true);
      assert.equal(ctrl.st.year, 2060);
      assert.equal(ctrl.screen, 'game');
      ctrl.exitExperience();
    }

    // goHome resets world, st, peers cleanly and home/dossier never reuse 2100 ranks
    const world2100 = ctrl.world;
    const dossierWith2100World = renderScreenHtml('dossier', { selectedIso3: 'SGP', world: world2100 });
    const freshWorld2000 = createWorldState('SGP', makeRng(1));
    assert.ok(
      dossierWith2100World.includes(`#${freshWorld2000.nations.SGP.initPowerRank}`),
      'Dossier must display year-2000 initial rank even when passed a 2100 world object',
    );
    ctrl.goHome();
    assert.equal(ctrl.screen, 'home');
    assert.equal(ctrl.world, null);
    assert.equal(ctrl.st, null);
    assert.equal(ctrl.peers.length, 0);
  });

  it('tracks initPowerRank delta in world_map, updates .world-player-rank on tab toggle, omits Chinese in non-zh dossiers, and maps 2001-2100 cleanly', async () => {
    await initI18n('en');
    const world = createWorldState('SGP', makeRng(91));
    assert.ok(world.nations.SGP.initPowerRank > 0);
    assert.ok(world.nations.SGP.initProsperityRank > 0);

    // Boost SGP massively in 2040 so powerRank improves vs 2000
    world.year = 2040;
    world.era = 2;
    world.nations.SGP.gdp = 9e13;
    world.nations.SGP.tech = 160;
    world.nations.SGP.stability = 95;
    refreshRankings(world);

    const pModel = buildWorldMapModel(world, 'SGP', 'power');
    assert.ok(pModel.playerRankDelta > 0, `Expected positive powerRankDelta, got ${pModel.playerRankDelta}`);

    // Minimal mock DOM supporting querySelector / querySelectorAll to test live tab click
    const makeNode = (tag) => {
      const attrs = {};
      const node = {
        tagName: tag.toUpperCase(),
        className: '',
        children: [],
        listeners: {},
        textContent: '',
        _innerHTML: '',
        dataset: {},
        setAttribute(k, v) { attrs[k] = String(v); },
        getAttribute(k) { return attrs[k] ?? null; },
        appendChild(c) { this.children.push(c); return c; },
        remove() {},
      };
      Object.defineProperty(node, 'innerHTML', {
        get() { return this._innerHTML; },
        set(html) {
          this._innerHTML = String(html);
          const tabPower = makeNode('button');
          tabPower.setAttribute('data-rank-mode', 'power');
          tabPower.className = 'dq-btn world-tab-btn dq-btn--primary';
          const tabProsp = makeNode('button');
          tabProsp.setAttribute('data-rank-mode', 'prosperity');
          tabProsp.className = 'dq-btn world-tab-btn dq-btn--ghost';
          const listEl = makeNode('div');
          listEl.className = 'world-rank-list';
          const headingEl = makeNode('h3');
          headingEl.className = 'world-top-heading';
          const playerRankEl = makeNode('div');
          playerRankEl.className = 'world-player-rank';
          const closeBtn = makeNode('button');
          closeBtn.className = 'world-close-btn';
          const canvasEl = makeNode('canvas');
          canvasEl.width = 960;
          canvasEl.height = 540;
          canvasEl.getContext = () => createMockCanvasFactory().canvasFactory(960, 540).getContext('2d');
          node._map = {
            '.world-map-canvas': canvasEl,
            '.world-close-btn': closeBtn,
            '.world-rank-list': listEl,
            '.world-top-heading': headingEl,
            '.world-player-rank': playerRankEl,
            '.world-tab-btn': [tabPower, tabProsp],
          };
          node.children = [node];
        },
      });
      node.querySelector = (sel) => {
        const target = node.children[0]?._map ? node.children[0] : node;
        return target._map?.[sel] || null;
      };
      node.querySelectorAll = (sel) => {
        const target = node.children[0]?._map ? node.children[0] : node;
        return Array.isArray(target._map?.[sel]) ? target._map[sel] : [];
      };
      return node;
    };
    const mockDoc = {
      body: makeNode('body'),
      createElement: (tag) => makeNode(tag),
      addEventListener() {},
      removeEventListener() {},
    };
    const modal = openWorldMapModal(world, 'SGP', { document: mockDoc, container: mockDoc.body, rankMode: 'power' });
    assert.equal(modal.mounted, true);
    const tabBtns = modal.element.querySelectorAll('.world-tab-btn');
    tabBtns[1].onclick();
    const updatedPlayerRankText = modal.element.querySelector('.world-player-rank').textContent;
    const prospModel = buildWorldMapModel(world, 'SGP', 'prosperity');
    assert.ok(updatedPlayerRankText.includes(`#${prospModel.playerEntry.rank}`), `Expected updated prosperity rank in ${updatedPlayerRankText}`);
    modal.close();

    // Non-Chinese dossier & archive modal must emit zero Chinese characters in en & ar
    for (const lang of ['en', 'ar']) {
      await setLang(lang);
      const enDossier = renderScreenHtml('dossier', { selectedIso3: 'SGP' });
      assert.equal(/[\u4e00-\u9fff]/.test(enDossier), false, `Found Chinese character in ${lang} dossier HTML`);
      const enArchive = showPeerArchiveModal('AFG');
      assert.equal(/[\u4e00-\u9fff]/.test(enArchive.html), false, `Found Chinese character in ${lang} peer archive modal`);
    }
    await setLang('zh-CN');

    // Century grid & NationWheel 2001..2100 exact 100-year alignment + confetti CSS
    const stFull = createCountryState('SGP', makeRng(7));
    for (let y = 2001; y <= 2100; y += 1) {
      stepCountryYear(stFull, { year: y });
    }
    assert.equal(stFull.year, 2100);
    assert.equal(stFull.yearMarks.length, 100);
    const fullGameHtml = renderScreenHtml('game', {
      st: stFull,
      world,
      peers: [],
      speed: 1,
      paused: false,
      autoMode: false,
      selfStack: [],
      pendingMedia: { eventId: null, keys: { state: 'media.ambient.state', market: 'media.ambient.market', tabloid: 'media.ambient.tabloid' } },
    });
    assert.ok(fullGameHtml.includes('data-year="2001"'));
    assert.ok(fullGameHtml.includes('data-year="2100"'));
    assert.equal(fullGameHtml.includes('data-year="2000"'), false);

    const wheelSvg = renderNationWheelSVG(stFull);
    assert.equal((wheelSvg.match(/<path\b/g) || []).length, 100, 'Nation wheel must draw exact 100 year arcs (2001..2100)');
    assert.equal((wheelSvg.match(/<circle cx="180" cy="186"/g) || []).length, 10, 'Nation wheel must draw exact 10 decade rings');

    const mainCss = fs.readFileSync(path.join(ROOT_DIR, 'css/main.css'), 'utf8');
    assert.ok(mainCss.includes('.confetti-bit'));
    assert.ok(mainCss.includes('@keyframes confettiFall'));
  });
});

describe('v6-P1 animated 40ms stepToChoice, ambient deltas, worldHeadlines, and telemetry', () => {
  it('steps asynchronously at 40ms/year, never double-schedules, stops immediately on pause/goHome/toggle, and caps at 2100', async () => {
    await initI18n('en');
    const timers = createFakeTimers();
    const ctrl = new GameController({
      rngSeed: 314159,
      timerApi: timers.api,
      storage: createMemoryStorage(),
    });

    ctrl.startGame('BRA');
    assert.equal(timers.activeCount(), 1);

    // Start async 40ms stepping
    const startRes = ctrl.stepToChoice();
    assert.equal(startRes.ok, true);
    assert.equal(startRes.stepping, true);
    assert.equal(timers.activeCount(), 1, 'Must hold strictly 1 timer while stepping');
    const [[, firstEntry]] = timers.activeEntries();
    assert.equal(firstEntry.kind, 'timeout');
    assert.equal(firstEntry.ms, 40);

    // Advance one 40ms tick (2000 -> 2001)
    const fired = timers.flushNextTimeout();
    assert.equal(fired?.ms, 40);
    assert.equal(ctrl.st.year, 2001);
    assert.ok(timers.activeCount() <= 1, 'Must never double-schedule during stepping');

    // Calling pause() mid-run cancels _stepTimerId immediately
    if (timers.activeCount() === 0 && ctrl.pendingEvent) {
      ctrl.resolveEventChoice(ctrl.pendingEvent.options[0].key);
      ctrl.stepToChoice();
    }
    ctrl.pause();
    assert.equal(ctrl._stepTimerId, null);
    assert.equal(timers.activeCount(), 0);
    const pausedYear = ctrl.st.year;
    assert.equal(timers.flushNextTimeout(), null);
    assert.equal(ctrl.st.year, pausedYear);

    // Toggling stepToChoice() while stepping cancels immediately and pauses cleanly
    ctrl.resume();
    assert.equal(ctrl.paused, false);
    const s2 = ctrl.stepToChoice();
    assert.equal(s2.stepping, true);
    assert.equal(timers.activeCount(), 1);
    const cancelRes = ctrl.stepToChoice();
    assert.equal(cancelRes.ok, true);
    assert.equal(cancelRes.cancelled, true);
    assert.equal(ctrl.paused, true, 'Cancelling stepToChoice must set paused=true so single togglePause resumes');
    assert.equal(ctrl._stepTimerId, null);
    assert.equal(timers.activeCount(), 0);
    ctrl.togglePause();
    assert.equal(ctrl.paused, false);
    assert.equal(timers.activeCount(), 1);

    // Opening world map while stepping from paused state clears _stepTimerId and stays paused on close
    ctrl.pause();
    const pausedStep = ctrl.stepToChoice();
    assert.equal(pausedStep.stepping, true);
    assert.equal(ctrl.paused, true);
    assert.notEqual(ctrl._stepTimerId, null);
    assert.equal(timers.activeCount(), 1);
    const yearBeforeMap = ctrl.st.year;
    let closePausedMapCb = null;
    openWorldMapWithPause(ctrl, null, (_world, _iso3, opts) => {
      closePausedMapCb = opts.onClose;
    });
    assert.equal(ctrl._stepTimerId, null, 'World map must clear _stepTimerId even when already paused');
    assert.equal(timers.activeCount(), 0);
    assert.equal(ctrl.paused, true);
    assert.equal(timers.flushNextTimeout(), null);
    assert.equal(ctrl.st.year, yearBeforeMap);
    closePausedMapCb?.();
    assert.equal(ctrl.paused, true);
    assert.equal(timers.activeCount(), 0);

    // Selecting a speed during paused-state stepToChoice cancels fast-forward and resumes at chosen interval
    const pausedStepForSpeed = ctrl.stepToChoice();
    assert.equal(pausedStepForSpeed.stepping, true);
    assert.equal(ctrl.paused, true);
    assert.notEqual(ctrl._stepTimerId, null);
    ctrl.setSpeed(1);
    assert.equal(ctrl.paused, false);
    assert.equal(ctrl._stepTimerId, null, 'setSpeed must cancel active paused-state stepToChoice timer');
    assert.equal(timers.activeCount(), 1);
    assert.equal(timers.activeEntries()[0][1].kind, 'interval');
    assert.equal(timers.activeEntries()[0][1].ms, 2500);
    ctrl.pause();

    // Opening world map while stepping from unpaused state clears _stepTimerId and resumes loop on close
    ctrl.resume();
    ctrl.stepToChoice();
    assert.equal(ctrl.paused, false);
    assert.notEqual(ctrl._stepTimerId, null);
    let closeRunningMapCb = null;
    openWorldMapWithPause(ctrl, null, (_world, _iso3, opts) => {
      closeRunningMapCb = opts.onClose;
    });
    assert.equal(ctrl._stepTimerId, null);
    assert.equal(timers.activeCount(), 0);
    assert.equal(ctrl.paused, true);
    closeRunningMapCb?.();
    assert.equal(ctrl.paused, false);
    assert.equal(timers.activeCount(), 1);

    // Calling goHome() mid-run cancels _stepTimerId immediately
    ctrl.stepToChoice();
    assert.equal(timers.activeCount(), 1);
    ctrl.goHome();
    assert.equal(ctrl._stepTimerId, null);
    assert.equal(timers.activeCount(), 0);
    assert.equal(ctrl.screen, 'home');

    // Calling startGame() mid-run replaces _stepTimerId cleanly with a single loop timer
    ctrl.startGame('BRA');
    ctrl.stepToChoice();
    assert.notEqual(ctrl._stepTimerId, null);
    ctrl.startGame('CHE');
    assert.equal(ctrl._stepTimerId, null);
    assert.equal(timers.activeCount(), 1);

    // Stepping in autoMode stops cleanly at 2100 or death and never passes 2100
    ctrl.toggleAuto();
    ctrl.stepToChoice();
    let ticks = 0;
    while (timers.activeCount() > 0 && ticks < 150) {
      assert.equal(timers.activeCount(), 1, 'Strictly 1 active timer per step tick');
      const t = timers.flushNextTimeout();
      if (!t) break;
      ticks += 1;
    }
    assert.equal(ctrl.screen, 'end');
    assert.ok(ctrl.st.year <= 2100, `Year exceeded 2100: ${ctrl.st.year}`);
    assert.equal(ctrl._stepTimerId, null);
    assert.equal(timers.activeCount(), 0);

    // experiencePeer() and exitExperience() cancel any active _stepTimerId
    const takeoverPeer = ctrl.peers.find((p) => p && !p.dead);
    if (takeoverPeer) {
      const expRes = ctrl.experiencePeer(takeoverPeer.iso3, 2030);
      assert.equal(expRes.ok, true);
      ctrl.stepToChoice();
      assert.notEqual(ctrl._stepTimerId, null);
      assert.equal(timers.activeCount(), 1);
      const exitRes = ctrl.exitExperience();
      assert.equal(exitRes.ok, true);
      assert.equal(ctrl._stepTimerId, null);
      assert.equal(timers.activeCount(), 0);
    }

    // Ambient entries record category/subtype/deltas; choiceCount & rank telemetry updated
    const ambientLogs = ctrl.st.historyLog.filter((e) => e.kind === 'ambient');
    assert.ok(ambientLogs.length >= 20, 'Expected ambient log entries across century');
    assert.ok(ambientLogs.some((e) => e.deltas && Object.keys(e.deltas).length > 0 && e.category && e.subtype));
    assert.ok(ctrl.st.choiceCount >= 10, `Expected choiceCount incremented, got ${ctrl.st.choiceCount}`);
    assert.ok(Number.isFinite(ctrl.st.peakPowerRank) && ctrl.st.peakPowerRank >= 1);
    assert.ok(Number.isFinite(ctrl.st.worstPowerRank) && ctrl.st.worstPowerRank >= ctrl.st.peakPowerRank);
    assert.ok(Number.isFinite(ctrl.st.peakProsperityRank) && ctrl.st.peakProsperityRank >= 1);
  });

  it('records world_headline entries on Era 1 collision/quiet years and falls back to sync step when timer lacks setTimeout', async () => {
    await initI18n('en');
    const syncCtrl = new GameController({
      rngSeed: 202501,
      timerApi: {
        setInterval: () => 1,
        clearInterval: () => {},
      },
      storage: createMemoryStorage(),
    });
    syncCtrl.startGame('USA');
    const stepRes = syncCtrl.stepToChoice();
    assert.equal(stepRes.ok, true);
    assert.equal(syncCtrl.awaitChoice, true, 'Missing setTimeout should fall back to instant sync step');

    // Run USA through 2025 to verify world_headline entry pushed to historyLog
    syncCtrl.toggleAuto();
    syncCtrl.resolveEventChoice(syncCtrl.pendingEvent.options[0].key);
    while (syncCtrl.screen === 'game' && syncCtrl.st.year < 2025) {
      syncCtrl.advanceOneYear();
    }
    const headlines = syncCtrl.st.historyLog.filter((e) => e.kind === 'world_headline');
    assert.ok(headlines.length >= 1, 'Expected Era 1 world_headline entries in USA historyLog');
    assert.ok(headlines[0].eventId && headlines[0].category && headlines[0].subtype);

    // reducedMotion falls back to instant synchronous step even when setTimeout is present
    const prevLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    const rmStorage = createMemoryStorage();
    rmStorage.setItem('world2100_reduced_motion', '1');
    Object.defineProperty(globalThis, 'localStorage', { value: rmStorage, configurable: true, writable: true });
    try {
      const rmTimers = createFakeTimers();
      const rmCtrl = new GameController({
        rngSeed: 202501,
        timerApi: rmTimers.api,
        storage: createMemoryStorage(),
      });
      rmCtrl.startGame('BRA');
      const rmRes = rmCtrl.stepToChoice();
      assert.equal(rmRes.ok, true);
      assert.equal(rmRes.stepping, false);
      assert.equal(rmCtrl._stepTimerId, null);
      assert.equal(rmCtrl.awaitChoice, true);
      assert.equal(rmTimers.activeCount(), 0);
    } finally {
      if (prevLocalStorage) {
        Object.defineProperty(globalThis, 'localStorage', prevLocalStorage);
      } else {
        delete globalThis.localStorage;
      }
    }
  });
});

describe('Task 3: world.worldLog milestones and GameController yearClock / runToken telemetry', () => {
  it('tracks yearClock with injected nowFn across start/pause/resume/setSpeed/rollover, preserves single timer on policy/tech/swiss actions, and exposes immutable lastActionMeta', async () => {
    await initI18n('en');
    let fakeNow = 1000;
    const timers = createFakeTimers();
    const vms = [];
    const ctrl = new GameController({
      rngSeed: 202605,
      timerApi: timers.api,
      storage: createMemoryStorage(),
      nowFn: () => fakeNow,
      onRender: (vm) => vms.push(vm),
    });

    ctrl.startGame('SGP');
    assert.equal(ctrl.runToken, 1);
    assert.equal(timers.activeCount(), 1);
    assert.equal(timers.activeEntries()[0][1].ms, 2500);
    const startVm = vms.at(-1);
    assert.equal(startVm.runToken, 1);
    assert.deepEqual(startVm.lastActionMeta, { kind: 'start', seq: 1, iso3: 'SGP' });
    assert.deepEqual(startVm.yearClock, {
      year: 2000,
      running: true,
      paused: false,
      autoPaused: false,
      waiting: false,
      stepping: false,
      ended: false,
      speed: 1,
      baseProgress: 0,
      startedAt: 1000,
      durationMs: 2500,
    });

    // Advance +1250ms and pause -> baseProgress freezes at 0.5
    fakeNow += 1250;
    ctrl.pause();
    const pauseVm = vms.at(-1);
    assert.equal(pauseVm.yearClock.running, false);
    assert.equal(pauseVm.yearClock.paused, true);
    assert.equal(pauseVm.yearClock.startedAt, null);
    assert.equal(pauseVm.yearClock.durationMs, 2500);
    assert.equal(pauseVm.yearClock.baseProgress, 0.5);
    assert.equal(startVm.lastActionMeta.kind, 'start', 'Previous lastActionMeta reference must never be mutated');
    assert.notEqual(pauseVm.lastActionMeta, startVm.lastActionMeta);

    // Resume at t=5000 -> keeps baseProgress 0.5, refreshes startedAt=5000
    fakeNow = 5000;
    ctrl.resume();
    const resumeVm = vms.at(-1);
    assert.equal(resumeVm.yearClock.running, true);
    assert.equal(resumeVm.yearClock.paused, false);
    assert.equal(resumeVm.yearClock.baseProgress, 0.5);
    assert.equal(resumeVm.yearClock.startedAt, 5000);
    assert.equal(resumeVm.yearClock.durationMs, 2500);

    // Change speed to 2x at t=5500 -> baseProgress = 0.5 + 0.5 * 0.2 = 0.6, durationMs = 1250
    fakeNow = 5500;
    ctrl.setSpeed(2);
    const speedVm = vms.at(-1);
    assert.equal(timers.activeCount(), 1);
    assert.equal(timers.activeEntries()[0][1].ms, 1250);
    assert.equal(speedVm.yearClock.running, true);
    assert.equal(speedVm.yearClock.speed, 2);
    assert.equal(speedVm.yearClock.durationMs, 1250);
    assert.equal(speedVm.yearClock.startedAt, 5500);
    assert.ok(Math.abs(speedVm.yearClock.baseProgress - 0.6) < 1e-9, `Expected 0.6, got ${speedVm.yearClock.baseProgress}`);

    // Successful policy switch preserves running interval timerId and startedAt
    fakeNow = 5700;
    const runningTimerId = timers.activeEntries()[0][0];
    const polOk = ctrl.switchPolicy('budgetFocus', 'industry');
    assert.equal(polOk.ok, true);
    assert.equal(timers.activeCount(), 1);
    assert.equal(timers.activeEntries()[0][0], runningTimerId);
    assert.equal(ctrl.getViewModel().yearClock.startedAt, 5500);
    assert.equal(ctrl.lastActionMeta.kind, 'policy');
    assert.equal(ctrl.lastActionMeta.slot, 'budgetFocus');
    assert.equal(ctrl.lastActionMeta.value, 'industry');
    assert.ok(ctrl.lastActionMeta.pcCost > 0);

    // Failed policy switch does NOT emit render, does NOT kill timer, records policy_fail
    const prevRenderCount = vms.length;
    ctrl.st.pc = 0;
    const polFail = ctrl.switchPolicy('budgetFocus', 'welfare');
    assert.equal(polFail.ok, false);
    assert.equal(polFail.reason, 'insufficient_pc');
    assert.equal(vms.length, prevRenderCount, 'Failed switchPolicy must not emit render');
    assert.equal(timers.activeCount(), 1);
    assert.equal(timers.activeEntries()[0][0], runningTimerId);
    assert.equal(ctrl.lastActionMeta.kind, 'policy_fail');
    assert.equal(ctrl.lastActionMeta.reason, 'insufficient_pc');

    // Secret project switch records secretResetFrom when resetting non-zero progress
    ctrl.st.pc = 10;
    ctrl.st.policies.secretProject = 'nuke';
    ctrl.st.secretProgress = 42;
    const secOk = ctrl.switchPolicy('secretProject', 'none');
    assert.equal(secOk.ok, true);
    assert.equal(ctrl.lastActionMeta.kind, 'policy');
    assert.equal(ctrl.lastActionMeta.secretResetFrom, 42);

    // upgradeTechTrack fail/ok preserves running timer
    const countBeforeTech = vms.length;
    const techEraFail = ctrl.upgradeTechTrack('ai');
    assert.equal(techEraFail.ok, false);
    assert.equal(techEraFail.reason, 'era_locked');
    assert.equal(vms.length, countBeforeTech, 'Failed upgradeTechTrack must not emit render');
    assert.equal(timers.activeEntries()[0][0], runningTimerId);
    assert.equal(ctrl.lastActionMeta.kind, 'tech_fail');
    assert.equal(ctrl.lastActionMeta.trackId, 'ai');
    assert.equal(ctrl.lastActionMeta.reason, 'era_locked');

    ctrl.st.year = 2026;
    ctrl.st.tech = 200;
    ctrl.st.treasury = 0;
    const techFail = ctrl.upgradeTechTrack('ai');
    assert.equal(techFail.ok, false);
    assert.equal(techFail.reason, 'treasury_low');
    assert.equal(vms.length, countBeforeTech, 'Failed upgradeTechTrack must not emit render');
    assert.equal(timers.activeEntries()[0][0], runningTimerId);
    assert.equal(ctrl.lastActionMeta.kind, 'tech_fail');
    assert.equal(ctrl.lastActionMeta.trackId, 'ai');
    assert.equal(ctrl.lastActionMeta.reason, 'treasury_low');

    ctrl.st.treasury = 500;
    const techOk = ctrl.upgradeTechTrack('ai');
    assert.equal(techOk.ok, true);
    assert.equal(timers.activeEntries()[0][0], runningTimerId);
    assert.equal(ctrl.lastActionMeta.kind, 'tech');
    assert.equal(ctrl.lastActionMeta.trackId, 'ai');
    ctrl.st.year = 2000;

    // spendBlackMoney fail/ok preserves running timer
    const countBeforeSwiss = vms.length;
    ctrl.st.swissFund = 0;
    const swissFail = ctrl.spendBlackMoney(8, 'secret.appease_hawks', 'hawks');
    assert.equal(swissFail.ok, false);
    assert.equal(swissFail.reason, 'insufficient_swiss_fund');
    assert.equal(vms.length, countBeforeSwiss, 'Failed spendBlackMoney must not emit render');
    assert.equal(timers.activeEntries()[0][0], runningTimerId);
    assert.equal(ctrl.lastActionMeta.kind, 'swiss_fail');
    assert.equal(ctrl.lastActionMeta.factionId, 'hawks');
    assert.equal(ctrl.lastActionMeta.reason, 'insufficient_swiss_fund');

    ctrl.st.swissFund = 20;
    const swissOk = ctrl.spendBlackMoney(8, 'secret.appease_hawks', 'hawks');
    assert.equal(swissOk.ok, true);
    assert.equal(timers.activeEntries()[0][0], runningTimerId);
    assert.equal(ctrl.lastActionMeta.kind, 'swiss');
    assert.equal(ctrl.lastActionMeta.factionId, 'hawks');

    // Year rollover via tickYear() resets baseProgress=0 and refreshes startedAt (even if modal opens!)
    fakeNow = 6750;
    ctrl.tickYear();
    const afterTickVm = vms.at(-1);
    assert.equal(afterTickVm.yearClock.year, 2001);
    assert.equal(afterTickVm.yearClock.baseProgress, 0);
    if (afterTickVm.awaitChoice) {
      assert.equal(afterTickVm.yearClock.waiting, true);
      assert.equal(afterTickVm.yearClock.running, false);
      assert.equal(afterTickVm.yearClock.startedAt, null);
    } else {
      assert.equal(afterTickVm.yearClock.running, true);
      assert.equal(afterTickVm.yearClock.startedAt, 6750);
    }

    // Advance with non-zero elapsed fraction inside tick until an event choice opens -> waiting baseProgress MUST be 0
    while (!ctrl.awaitChoice && ctrl.screen === 'game') {
      fakeNow += 625;
      ctrl.tickYear();
    }
    assert.equal(ctrl.awaitChoice, true);
    const waitVm = vms.at(-1);
    assert.equal(waitVm.yearClock.waiting, true);
    assert.equal(waitVm.yearClock.running, false);
    assert.equal(waitVm.yearClock.baseProgress, 0, 'Modal rollover must reset baseProgress to 0 before waiting');
    assert.equal(waitVm.yearClock.startedAt, null);

    // Resolving event choice invokes startLoop() BEFORE _emitRender() -> vm.yearClock.running === true
    fakeNow = 9000;
    ctrl.resolveEventChoice(ctrl.pendingEvent.options[0].key);
    const resolvedVm = vms.at(-1);
    assert.equal(resolvedVm.yearClock.waiting, false);
    assert.equal(resolvedVm.yearClock.running, true, 'resolveEventChoice must emit render with running=true');
    assert.equal(resolvedVm.yearClock.startedAt, 9000);
    assert.equal(resolvedVm.yearClock.baseProgress, 0);

    // stepToChoice async stepping reports yearClock.stepping === true
    const stepRes = ctrl.stepToChoice();
    assert.equal(stepRes.stepping, true);
    assert.equal(vms.at(-1).yearClock.stepping, true);
    timers.flushNextTimeout();
    if (!ctrl.awaitChoice && ctrl.screen === 'game') {
      assert.equal(vms.at(-1).yearClock.stepping, true);
    }
    ctrl.pause();
    assert.equal(vms.at(-1).yearClock.stepping, false);

    // Advance until 2025 reflection checkpoint and verify submitReflection starts loop BEFORE _emitRender()
    ctrl.resume();
    while (ctrl.pendingReflectYear === null && ctrl.screen === 'game' && ctrl.st.year < 2026) {
      if (ctrl.awaitChoice && ctrl.pendingEvent) {
        ctrl.resolveEventChoice(ctrl.pendingEvent.options[0].key);
        continue;
      }
      ctrl.tickYear();
    }
    assert.equal(ctrl.pendingReflectYear, 2025);
    assert.equal(vms.at(-1).yearClock.waiting, true);
    assert.equal(vms.at(-1).yearClock.baseProgress, 0);
    fakeNow = 15000;
    const refRes = ctrl.submitReflection('Stay steady at 2025');
    if (refRes.deferredEventOpened) {
      assert.equal(vms.at(-1).yearClock.waiting, true);
      ctrl.resolveEventChoice(ctrl.pendingEvent.options[0].key);
    }
    assert.equal(vms.at(-1).yearClock.running, true, 'submitReflection must emit render with running=true when resuming');
    assert.equal(vms.at(-1).yearClock.startedAt, 15000);
    ctrl.stopLoop();
  });

  it('increments runToken on same-country restart, goHome, experiencePeer, and exitExperience', async () => {
    await initI18n('en');
    const timers = createFakeTimers();
    const ctrl = new GameController({
      rngSeed: 123456,
      timerApi: timers.api,
      storage: createMemoryStorage(),
    });
    assert.equal(ctrl.runToken, 0);

    ctrl.startGame('SGP');
    assert.equal(ctrl.runToken, 1);

    // Restarting exact same country with identical seed bumps runToken
    ctrl.startGame('SGP');
    assert.equal(ctrl.runToken, 2);

    ctrl.toggleAuto();
    ctrl.pause();
    while (ctrl.screen === 'game' && ctrl.st.year < 2035) {
      ctrl.advanceOneYear();
    }
    const peer = ctrl.peers.find((p) => p && p.snapshots?.has(2030));
    assert.ok(peer);

    // Rejected experiencePeer before 2026 or invalid iso3 does not bump runToken
    const badExp = ctrl.experiencePeer('NOPE', 2030);
    assert.equal(badExp.ok, false);
    assert.equal(ctrl.runToken, 2);

    const okExp = ctrl.experiencePeer(peer.iso3, 2030);
    assert.equal(okExp.ok, true);
    assert.equal(ctrl.runToken, 3);
    assert.equal(ctrl.getViewModel().yearClock.baseProgress, 0);

    const okExit = ctrl.exitExperience();
    assert.equal(okExit.ok, true);
    assert.equal(ctrl.runToken, 4);

    // Empty stack exit does not bump runToken
    const badExit = ctrl.exitExperience();
    assert.equal(badExit.ok, false);
    assert.equal(ctrl.runToken, 4);

    ctrl.goHome();
    assert.equal(ctrl.runToken, 5);
  });

  it('experiencePeerWithLoop starts timer and emits final render with yearClock.running === true (without mutating bare experiencePeer)', async () => {
    await initI18n('en');
    const timers = createFakeTimers();
    let nowMs = 1000;
    const emittedVms = [];
    const ctrl = new GameController({
      rngSeed: 654321,
      timerApi: timers.api,
      nowFn: () => nowMs,
      storage: createMemoryStorage(),
      onRender: (vm) => emittedVms.push(vm),
    });

    ctrl.startGame('SGP');
    ctrl.toggleAuto();
    ctrl.pause();
    while (ctrl.screen === 'game' && ctrl.st.year < 2032) {
      ctrl.advanceOneYear();
    }
    const peer = ctrl.peers.find((p) => p && p.snapshots?.has(2030));
    assert.ok(peer);

    // Bare experiencePeer() must not auto-start an interval
    const bareRes = ctrl.experiencePeer(peer.iso3, 2030);
    assert.equal(bareRes.canTakeover, true);
    assert.equal(ctrl.timer, null, 'Bare ctrl.experiencePeer must not spawn timer');
    assert.equal(emittedVms.at(-1).yearClock.running, false);
    ctrl.exitExperience();

    // experiencePeerWithLoop starts loop and calls renderNow so first frame has running === true
    let uiRenderCount = 0;
    const loopRes = experiencePeerWithLoop(ctrl, peer.iso3, 2030, {
      renderNow: () => {
        uiRenderCount += 1;
        emittedVms.push(ctrl.getViewModel());
      },
    });
    assert.equal(loopRes.canTakeover, true);
    assert.equal(uiRenderCount, 1);
    assert.notEqual(ctrl.timer, null);
    assert.equal(emittedVms.at(-1).yearClock.running, true, 'First frame after peer takeover must report yearClock.running === true');
    ctrl.stopLoop();

    // Archive fallback invokes openArchiveModal and does not start loop
    ctrl.exitExperience();
    let archivedIso = null;
    const deadOrEarlyPeer = ctrl.peers.find((p) => p && !p.snapshots?.has(2001));
    if (deadOrEarlyPeer) {
      const archiveRes = experiencePeerWithLoop(ctrl, deadOrEarlyPeer.iso3, 2001, {
        renderNow: () => { uiRenderCount += 1; },
        modalRoot: null,
        openArchiveModal: (iso) => { archivedIso = iso; },
      });
      assert.equal(archiveRes.canTakeover, false);
      assert.equal(archiveRes.mode, 'archive');
      assert.equal(archivedIso, deadOrEarlyPeer.iso3);
      assert.equal(ctrl.timer, null);
    }
  });

  it('populates world.worldLog in world_sim.js with 240 cap, 3/year routine war/treaty cap, hazards, singularities, and one-shot global_alert thresholds', () => {
    assert.equal(worldSim.WORLD_LOG_LIMIT, 240);
    assert.equal(typeof worldSim.pushWorldLogEntry, 'function');

    const world = createWorldState('SGP', makeRng(7001));
    assert.deepEqual(world.worldLog, []);
    assert.deepEqual(world._alertFlags, {
      doomsday50: false,
      doomsday75: false,
      nuclearWinter20: false,
    });

    // Verify 240-entry cap keeps newest 240
    for (let i = 1; i <= 250; i += 1) {
      worldSim.pushWorldLogEntry(world, { year: 2000 + i, kind: 'test_seq', seq: i });
    }
    assert.equal(world.worldLog.length, 240);
    assert.equal(world.worldLog[0].seq, 11);
    assert.equal(world.worldLog[239].seq, 250);
    world.worldLog = [];

    // Advance to 2035 world state
    world.year = 2035;
    world.era = 2;

    // Set up 5 routine AI vs AI wars ready to conclude via treaty (no nukes, small diff, duration >= 3)
    const activeNonPlayer = COUNTRIES_193
      .map((c) => c.iso3)
      .filter((iso) => iso !== 'SGP')
      .slice(0, 14);
    for (let i = 0; i < 5; i += 1) {
      const a = world.nations[activeNonPlayer[i * 2]];
      const d = world.nations[activeNonPlayer[i * 2 + 1]];
      a.hasNukes = false;
      d.hasNukes = false;
      a.mil = 50;
      d.mil = 50;
      a.diplo = 'neutral';
      d.diplo = 'neutral';
      a.atWarWith = d.iso3;
      d.atWarWith = a.iso3;
      world.globalWars.push({
        id: `war_2032_${a.iso3}_${d.iso3}`,
        startYear: 2032,
        endYear: null,
        attacker: a.iso3,
        defender: d.iso3,
        status: 'ongoing',
        victor: null,
        nuclear: false,
      });
    }

    // Add 1 peer treaty war (1 side nukes -> nukeEscProb=0.008) + 1 annexation war + 1 nuclear war (both nukes -> nukeEscProb=0.05)
    const peerIso = activeNonPlayer[10];
    const peerFoIso = activeNonPlayer[11];
    world.nations[peerIso].isPeer = true;
    world.nations[peerIso].hasNukes = true; // forces treaty, not annexation
    world.nations[peerFoIso].hasNukes = false;
    world.nations[peerIso].diplo = 'neutral';
    world.nations[peerFoIso].diplo = 'neutral';
    world.nations[peerIso].atWarWith = peerFoIso;
    world.nations[peerFoIso].atWarWith = peerIso;
    world.globalWars.push({
      id: `war_2032_${peerIso}_${peerFoIso}`,
      startYear: 2032,
      endYear: null,
      attacker: peerIso,
      defender: peerFoIso,
      status: 'ongoing',
      victor: null,
      nuclear: false,
    });

    const annexVic = world.nations[activeNonPlayer[12]];
    const annexLos = world.nations[activeNonPlayer[13]];
    annexVic.mil = 99;
    annexVic.gdp = 2e13;
    annexVic.diplo = 'expansion';
    annexVic.hasNukes = false;
    annexLos.mil = 1;
    annexLos.gdp = 1e10;
    annexLos.hasNukes = false;
    annexVic.atWarWith = annexLos.iso3;
    annexLos.atWarWith = annexVic.iso3;
    world.globalWars.push({
      id: `war_2032_${annexVic.iso3}_${annexLos.iso3}`,
      startYear: 2032,
      endYear: null,
      attacker: annexVic.iso3,
      defender: annexLos.iso3,
      status: 'ongoing',
      victor: null,
      nuclear: false,
    });

    // Add 1 player treaty war (must also bypass 3/yr routine cap)
    const playerFoeIso = COUNTRIES_193.find(
      (c) => c.iso3 !== 'SGP' && !activeNonPlayer.includes(c.iso3) && c.iso3 !== 'TUV' && c.iso3 !== 'VEN' && c.iso3 !== 'RUS' && c.iso3 !== 'AFG' && c.iso3 !== 'USA',
    ).iso3;
    world.nations.SGP.hasNukes = false;
    world.nations.SGP.mil = 90;
    world.nations[playerFoeIso].hasNukes = true;
    world.nations[playerFoeIso].mil = 20;
    world.nations.SGP.diplo = 'neutral';
    world.nations[playerFoeIso].diplo = 'neutral';
    world.nations.SGP.atWarWith = playerFoeIso;
    world.nations[playerFoeIso].atWarWith = 'SGP';
    world.globalWars.push({
      id: `war_2032_SGP_${playerFoeIso}`,
      startYear: 2032,
      endYear: null,
      attacker: 'SGP',
      defender: playerFoeIso,
      status: 'ongoing',
      victor: null,
      nuclear: false,
    });

    // High-tech AI for singularity race, seaLevelRisk & dissolved hazards at year 2070
    world.year = 2069;
    world.era = 3;
    const singAi = world.nations.USA;
    singAi.isPlayer = false;
    singAi.isPeer = false;
    singAi.tech = 180;
    singAi.econ = 95;
    singAi.regime = 'technocracy';

    const subNation = world.nations.TUV;
    subNation.seaLevelRisk = true;
    subNation._survivalSecured = false;
    subNation.econ = 20;
    subNation.tech = 20;
    subNation.isPlayer = false;
    subNation.isPeer = false;

    const disNation = world.nations.VEN;
    disNation.stab = 2;
    disNation.stability = 2;
    disNation._lowStabStreak = 3;
    disNation.isPlayer = false;
    disNation.isPeer = false;

    // Nuke war (duration >= 2, both have nukes -> nukeEscProb=0.05 >= 0.05)
    const nukeAtt = world.nations.RUS;
    const nukeDef = world.nations.AFG;
    nukeAtt.hasNukes = true;
    nukeAtt.mil = 95;
    nukeDef.mil = 10;
    nukeDef.hasNukes = true;
    nukeAtt.atWarWith = nukeDef.iso3;
    nukeDef.atWarWith = nukeAtt.iso3;
    world.globalWars.push({
      id: `war_2065_${nukeAtt.iso3}_${nukeDef.iso3}`,
      startYear: 2065,
      endYear: null,
      attacker: nukeAtt.iso3,
      defender: nukeDef.iso3,
      status: 'ongoing',
      victor: null,
      nuclear: false,
    });

    // Lower ecology globally so doomsdayClock crosses 50 and 75, and nuke raises nuclearWinter >= 20
    for (const c of COUNTRIES_193) {
      world.nations[c.iso3].ecology = 5;
    }
    world.nuclearWinter = 10;

    // Deterministic RNG: triggers nuke (0.05), annexation (0.55), singularity (0.08), hazards (0.22/0.35), skips TUV adapt (0.045) & peer 1-nuke escalation (0.008)
    const detRng = {
      next: () => 0.01,
      float: (min, max) => (min + max) / 2,
      int: (min) => min,
      weighted: () => 0,
      chance: (p) => p >= 0.05,
      pick: (arr) => arr[0],
    };

    stepWorldYear(world, null, [{ iso3: peerIso, state: null }], detRng);

    const log2070 = world.worldLog.filter((e) => e.year === 2070);
    const routineWarOrTreaty = log2070.filter(
      (e) => (e.kind === 'war_start' || e.kind === 'war_treaty') && !e.involvesPeer && e.attacker !== 'SGP' && e.defender !== 'SGP' && e.victor !== 'SGP' && e.loser !== 'SGP',
    );
    assert.ok(routineWarOrTreaty.length <= 3, `Routine non-peer/non-player war_start+war_treaty capped at 3/yr, got ${routineWarOrTreaty.length}`);
    assert.ok(log2070.some((e) => e.kind === 'war_treaty' && e.involvesPeer && (e.victor === peerIso || e.loser === peerIso)), 'Peer war_treaty must bypass 3/yr cap');
    assert.ok(log2070.some((e) => e.kind === 'war_treaty' && (e.victor === 'SGP' || e.loser === 'SGP')), 'Player war_treaty must bypass 3/yr cap');
    assert.ok(log2070.some((e) => e.kind === 'war_annex' && e.victor === annexVic.iso3 && e.loser === annexLos.iso3));
    assert.ok(log2070.some((e) => e.kind === 'war_nuke' && e.victor === nukeAtt.iso3 && e.target === nukeDef.iso3 && Number.isFinite(e.winter)));
    assert.ok(log2070.some((e) => e.kind === 'singularity' && e.track === 'agi' && e.isPeer === false));
    assert.ok(log2070.some((e) => e.kind === 'nation_submerged' && e.iso3 === 'TUV'));
    assert.ok(log2070.some((e) => e.kind === 'nation_dissolved' && e.iso3 === 'VEN'));
    assert.ok(log2070.some((e) => e.kind === 'global_alert' && e.alertKind === 'doomsday_50' && e.value >= 50));
    assert.ok(log2070.some((e) => e.kind === 'global_alert' && e.alertKind === 'nuclear_winter_20' && e.value >= 20));

    // Next step must NOT re-emit already-triggered global_alert flags
    const alertsBefore = world.worldLog.filter((e) => e.kind === 'global_alert').length;
    stepWorldYear(world, null, [{ iso3: peerIso, state: null }], makeRng(8080));
    const alertsAfter = world.worldLog.filter((e) => e.kind === 'global_alert' && e.year === 2071).length;
    assert.equal(alertsAfter, 0, 'Already triggered global_alert thresholds must not repeat');
    assert.ok(alertsBefore >= 2);
  });

  it('mirrors Era 1 world_headline, records peer milestones, deduplicates peer_death vs war_annex/war_nuke, and isolates worldLog on experiencePeer/exitExperience', async () => {
    await initI18n('en');
    const timers = createFakeTimers();
    const ctrl = new GameController({
      rngSeed: 551199,
      timerApi: timers.api,
      storage: createMemoryStorage(),
    });

    ctrl.startGame('USA');
    ctrl.toggleAuto();
    ctrl.pause();

    // Step through Era 1 (2000..2025)
    while (ctrl.screen === 'game' && ctrl.st.year < 2025) {
      ctrl.advanceOneYear();
    }
    const playerHeadlines = ctrl.st.historyLog.filter((e) => e.kind === 'world_headline');
    const worldHeadlines = ctrl.world.worldLog.filter((e) => e.kind === 'world_headline');
    assert.ok(playerHeadlines.length >= 1, 'Expected Era 1 headlines in player historyLog');
    assert.equal(worldHeadlines.length, playerHeadlines.length, 'world.worldLog must mirror Era 1 worldHeadlines');
    assert.equal(worldHeadlines[0].eventId, playerHeadlines[0].eventId);

    // Step to 2028 so peers are in free-evolution Era 2
    while (ctrl.screen === 'game' && ctrl.st.year < 2028) {
      ctrl.advanceOneYear();
    }

    // Set up peer[0] to trigger bankruptcy, ultimatum/coup, scandal, secret_project_complete, regime change, and singularity
    const p0 = ctrl.peers[0];
    p0.state.debtHighStreak = 2;
    p0.state.cumulativeDebt = 500;
    p0.state.treasury = 0;
    p0.state.policies.secretProject = 'space_elevator';
    p0.state.secretProgress = 99;
    p0.state.secretLedger.push({ year: 2028, amount: 8, kind: 'bribe', reasonKey: 'secret.test' });
    p0.state.lastScandalYear = 2020;
    p0.state.factions.hawks = 10;
    p0.state.activeUltimatums.hawks = { issuedYear: 2026, deadlineYear: 2029 };
    p0.state.policies.regimeTrack = 'parliament';
    p0.state.tech = 140;
    p0.state.singularityTrack = null;
    p0.state.wonders.add('agi_dominance');

    // Set up peer[1] for powerRank jump >= 10, ultimatum, and scandal_leak
    const p1 = ctrl.peers[1];
    p1.state.gdp *= 8;
    p1.state.tech = 190;
    p1.state.stability = 98;
    p1.state.liberty = 95;
    p1.state.factions.hawks = 5;
    p1.state.factionLowYears.hawks = 1;
    p1.state.lastScandalYear = 2020;
    for (let k = 0; k < 35; k += 1) {
      p1.state.secretLedger.push({ year: 2028, amount: 8, kind: 'bribe', reasonKey: 'secret.test' });
    }

    // Set up peer[2] to die via war_annex in world_sim -> must NOT double-log peer_death
    const p2 = ctrl.peers[2];
    const annexAttIso = COUNTRIES_193.find(
      (c) => c.iso3 !== 'USA' && !ctrl.peers.some((p) => p.iso3 === c.iso3) && ctrl.world.nations[c.iso3].status === 'active',
    ).iso3;
    const annexAtt = ctrl.world.nations[annexAttIso];
    const p2Nation = ctrl.world.nations[p2.iso3];
    annexAtt.mil = 99;
    annexAtt.gdp = 9e13;
    annexAtt.diplo = 'expansion';
    annexAtt.hasNukes = false;
    p2Nation.mil = 1;
    p2Nation.gdp = 1e9;
    p2Nation.hasNukes = false;
    p2.state.military = 1;
    p2.state.gdp = 1e9;
    p2.state.hasNukes = false;
    annexAtt.atWarWith = p2.iso3;
    p2Nation.atWarWith = annexAttIso;
    ctrl.world.globalWars.push({
      id: `war_2026_${annexAttIso}_${p2.iso3}`,
      startYear: 2026,
      endYear: null,
      attacker: annexAttIso,
      defender: p2.iso3,
      status: 'ongoing',
      victor: null,
      nuclear: false,
    });

    // Set up peer[3] to die internally via dissolved (no war_annex/war_nuke) -> MUST emit peer_death
    const p3 = ctrl.peers[3];
    p3.state.stability = 0;
    p3.state.zeroStabilityStreak = 3;
    p3.state.factions.hawks = 5;
    p3.state.factions.workers = 5;

    ctrl.advanceOneYear(); // 2029

    const log2029 = ctrl.world.worldLog.filter((e) => e.year === 2029);
    assert.ok(log2029.some((e) => e.kind === 'peer_bankruptcy' && e.iso3 === p0.iso3 && e.isPeer === true));
    assert.ok(log2029.some((e) => e.kind === 'peer_coup' && e.iso3 === p0.iso3 && e.isPeer === true));
    assert.ok(log2029.some((e) => e.kind === 'peer_regime' && e.iso3 === p0.iso3 && e.isPeer === true));
    assert.ok(log2029.some((e) => e.kind === 'peer_project' && e.iso3 === p0.iso3 && e.projectId === 'space_elevator' && e.isPeer === true));
    assert.ok(log2029.some((e) => e.kind === 'singularity' && e.iso3 === p0.iso3 && e.track === 'agi' && e.isPeer === true));
    assert.ok(log2029.some((e) => e.kind === 'peer_rank_jump' && e.iso3 === p1.iso3 && Math.abs(e.rankAfter - e.rankBefore) >= 10 && e.isPeer === true));
    assert.ok(log2029.some((e) => e.kind === 'peer_ultimatum' && e.iso3 === p1.iso3 && e.factionId === 'hawks' && e.isPeer === true));
    assert.ok(log2029.some((e) => e.kind === 'peer_scandal' && e.iso3 === p1.iso3 && e.isPeer === true));
    assert.ok(log2029.some((e) => e.kind === 'peer_death' && e.iso3 === p3.iso3 && e.isPeer === true), 'Internal peer dissolution must record peer_death');

    // Verify unconditional war_annex & war_nuke peer_death deduplication
    if (!p2.dead) {
      // Finish war until p2 is annexed or force deterministic annexation check
      while (!p2.dead && ctrl.screen === 'game' && ctrl.st.year < 2040) {
        annexAtt.mil = 99;
        annexAtt.diplo = 'expansion';
        p2.state.hasNukes = false;
        p2Nation.hasNukes = false;
        if (!p2Nation.atWarWith) {
          annexAtt.atWarWith = p2.iso3;
          p2Nation.atWarWith = annexAttIso;
          ctrl.world.globalWars.push({
            id: `war_${ctrl.st.year}_${annexAttIso}_${p2.iso3}`,
            startYear: ctrl.st.year - 2,
            endYear: null,
            attacker: annexAttIso,
            defender: p2.iso3,
            status: 'ongoing',
            victor: null,
            nuclear: false,
          });
        }
        ctrl.advanceOneYear();
      }
    }
    const p2Annex = ctrl.world.worldLog.find((e) => e.kind === 'war_annex' && e.loser === p2.iso3);
    assert.ok(p2Annex, 'Expected p2 to die by war_annex in test setup');
    assert.equal(
      ctrl.world.worldLog.some((e) => e.year === p2Annex.year && e.kind === 'peer_death' && e.iso3 === p2.iso3),
      false,
      'Peer killed by war_annex in same year must NOT double-log peer_death',
    );

    // Explicit war_nuke dedup check
    const nukeTestPeer = { iso3: 'TEST', dead: true, deathReason: 'nuked', state: { iso3: 'TEST', dead: true, deathReason: 'nuked', historyLog: [], regimeChanges: [] } };
    const prevPeers = ctrl.peers;
    ctrl.peers = [nukeTestPeer];
    worldSim.pushWorldLogEntry(ctrl.world, { year: 2045, kind: 'war_nuke', victor: 'USA', target: 'TEST', winter: 25, involvesPeer: true });
    ctrl._collectPeerWorldLogs(new Map([['TEST', { historyLen: 0, regimeLen: 0, powerRank: 50, singularityTrack: null, dead: false }]]), 2045);
    assert.equal(
      ctrl.world.worldLog.some((e) => e.year === 2045 && e.kind === 'peer_death' && e.iso3 === 'TEST'),
      false,
      'Peer killed by war_nuke in same year must NOT double-log peer_death',
    );
    ctrl.peers = prevPeers;

    // Complete century and test experiencePeer / exitExperience snapshot isolation on worldLog
    while (ctrl.screen === 'game' && ctrl.st.year < 2100) {
      ctrl.advanceOneYear();
    }
    assert.equal(ctrl.screen, 'end');
    assert.ok(ctrl.world.worldLog.length <= worldSim.WORLD_LOG_LIMIT);

    const endLogSnapshot = structuredClone(ctrl.world.worldLog);
    const survivor = ctrl.peers.find((p) => p && !p.dead && p.snapshots?.has(2050));
    assert.ok(survivor);

    const expRes = ctrl.experiencePeer(survivor.iso3, 2050);
    assert.equal(expRes.ok, true);
    assert.ok(ctrl.world.worldLog.every((e) => e.year <= 2050), 'Restored peer takeover worldLog must not leak post-2050 entries');

    // Step forward 3 years in branched peer run
    ctrl.pause();
    ctrl.advanceOneYear();
    ctrl.advanceOneYear();
    ctrl.advanceOneYear();
    assert.ok(ctrl.world.worldLog.some((e) => e.year > 2050) || ctrl.st.year === 2053);

    // Exit back to original end screen -> original worldLog completely intact
    ctrl.exitExperience();
    assert.deepEqual(ctrl.world.worldLog, endLogSnapshot);
  });
});

describe('Task 5: embeddable world_map panel and in-place sync', () => {
  it('renders embedded panel HTML without modal backdrop/close button and highlights peer/player rows without Chinese in en/ar', async () => {
    await initI18n('en');
    const world = createWorldState('SGP', makeRng(501));
    world.year = 2032;
    world.doomsdayClock = 52;
    world.nations.USA.isPeer = true;
    refreshRankings(world);

    const model = buildWorldMapModel(world, 'SGP', 'power');
    const embeddedHtml = buildWorldMapPanelHtml(model, { embedded: true });

    assert.ok(embeddedHtml.includes('world-map-inline'));
    assert.ok(embeddedHtml.includes('data-hud="world-map-inline"'));
    assert.ok(embeddedHtml.includes('<canvas class="world-map-canvas" width="960" height="540"></canvas>'));
    assert.ok(embeddedHtml.includes('data-rank-mode="power"'));
    assert.ok(embeddedHtml.includes('data-rank-mode="prosperity"'));
    assert.ok(embeddedHtml.includes('data-num-key="mapYear"'));
    assert.ok(embeddedHtml.includes('data-num-key="doomsdayClock"'));
    assert.ok(embeddedHtml.includes('data-num-key="activeNations"'));
    assert.ok(embeddedHtml.includes('data-num-fmt="active_nations"'));
    assert.ok(embeddedHtml.includes('world-player-rank'));
    assert.ok(embeddedHtml.includes('world-rank-list'));
    assert.ok(embeddedHtml.includes('world-rank-row is-peer') || embeddedHtml.includes('is-peer" data-iso3="USA"'));
    assert.equal(embeddedHtml.includes('world-close-btn'), false);
    assert.equal(embeddedHtml.includes('world-map-modal'), false);
    assert.equal(embeddedHtml.includes('newspaper-backdrop'), false);

    const modalBodyHtml = buildWorldMapPanelHtml(model, { embedded: false });
    assert.ok(modalBodyHtml.includes('world-close-btn'));
    assert.equal(modalBodyHtml.includes('world-map-modal'), false);

    for (const lang of ['en', 'ar']) {
      await setLang(lang);
      const m = buildWorldMapModel(world, 'SGP', 'power');
      const h = buildWorldMapPanelHtml(m, { embedded: true });
      assert.equal(/[\u4E00-\u9FFF]/.test(h), false, `Found Chinese character in ${lang} embedded map`);
    }

    const src = fs.readFileSync(path.join(ROOT_DIR, 'js/ui/world_map.js'), 'utf8');
    assert.equal(/[\u4E00-\u9FFF]/.test(src), false, 'world_map.js must contain zero hardcoded Chinese');
    await setLang('zh-CN');
  });

  it('syncWorldMapPanel preserves <canvas> and [data-num-key] nodes, updates doomsday/tabs/ranks, honors skipCanvas, and is headless-safe', async () => {
    await initI18n('en');
    const world = createWorldState('SGP', makeRng(502));
    world.nations.SGP.gdp = 8e13;
    world.nations.SGP.tech = 155;
    world.nations.USA.isPeer = true;
    refreshRankings(world);

    let drawCalls = 0;
    const makeStubEl = (initialClass = '') => {
      const attrs = {};
      const styleObj = {
        props: {},
        background: '',
        setProperty(k, v) { this.props[k] = String(v); },
      };
      return {
        className: initialClass,
        textContent: '',
        innerHTML: '',
        hidden: false,
        dataset: {},
        style: styleObj,
        setAttribute(k, v) { attrs[k] = String(v); },
        getAttribute(k) { return attrs[k] ?? null; },
      };
    };

    const canvasEl = {
      width: 960,
      height: 540,
      dataset: {},
      getContext(kind) {
        if (kind !== '2d') return null;
        drawCalls += 1;
        return createMockCanvasFactory().canvasFactory(960, 540).getContext('2d');
      },
    };
    const mapYearEl = makeStubEl();
    const activeNationsEl = makeStubEl();
    const doomsdayClockEl = makeStubEl();
    const prefixEl = makeStubEl('world-doomsday-prefix');
    const suffixEl = makeStubEl('world-doomsday-suffix');
    const metaEl = makeStubEl('world-doomsday-meta');
    const barFillEl = makeStubEl('dq-bar__fill');
    const headingEl = makeStubEl('world-top-heading');
    const playerRankEl = makeStubEl('world-player-rank');
    const listEl = makeStubEl('world-rank-list dq-scroll');
    const tabPower = makeStubEl('dq-btn world-tab-btn dq-btn--primary');
    tabPower.setAttribute('data-rank-mode', 'power');
    const tabProsp = makeStubEl('dq-btn world-tab-btn dq-btn--ghost');
    tabProsp.setAttribute('data-rank-mode', 'prosperity');

    const panelEl = {
      querySelector(sel) {
        const map = {
          '.world-map-canvas': canvasEl,
          '[data-num-key="mapYear"]': mapYearEl,
          '[data-num-key="activeNations"]': activeNationsEl,
          '[data-num-key="doomsdayClock"]': doomsdayClockEl,
          '.world-doomsday-prefix': prefixEl,
          '.world-doomsday-suffix': suffixEl,
          '.world-doomsday-meta': metaEl,
          '.world-doomsday .dq-bar__fill': barFillEl,
          '.dq-bar__fill': barFillEl,
          '.world-top-heading': headingEl,
          '.world-player-rank': playerRankEl,
          '.world-rank-list': listEl,
        };
        return map[sel] || null;
      },
      querySelectorAll(sel) {
        if (sel === '.world-tab-btn') return [tabPower, tabProsp];
        return [];
      },
    };

    // Year 1 sync (power, doomsday=74 -> #dc2626)
    world.year = 2045;
    world.doomsdayClock = 74;
    world.nations.AFG.status = 'fallen';
    const m1 = syncWorldMapPanel(panelEl, world, 'SGP', 'power');
    assert.equal(m1.year, 2045);
    assert.equal(panelEl.querySelector('.world-map-canvas'), canvasEl);
    assert.equal(panelEl.querySelector('[data-num-key="mapYear"]'), mapYearEl);
    assert.equal(panelEl.querySelector('[data-num-key="doomsdayClock"]'), doomsdayClockEl);
    assert.equal(panelEl.querySelector('[data-num-key="activeNations"]'), activeNationsEl);
    assert.equal(drawCalls, 1);
    assert.equal(mapYearEl.textContent, '2045');
    assert.equal(doomsdayClockEl.textContent, '74');
    assert.ok(activeNationsEl.textContent.includes('192'));
    assert.equal(barFillEl.style.props['--bar-pct'], '74%');
    assert.equal(barFillEl.style.background, '#dc2626');
    assert.ok(headingEl.textContent.includes('Power'));
    assert.ok(listEl.innerHTML.includes('is-peer'));
    assert.ok(tabPower.className.includes('dq-btn--primary'));
    assert.ok(tabProsp.className.includes('dq-btn--ghost'));

    // Year 2 sync switching to prosperity + skipCanvas: true + fractional doomsdayClock rounds cleanly
    world.year = 2046;
    world.doomsdayClock = 45.6;
    const m2 = syncWorldMapPanel(panelEl, world, 'SGP', 'prosperity', { skipCanvas: true });
    assert.equal(drawCalls, 1, 'skipCanvas: true must not redraw canvas');
    assert.equal(panelEl.querySelector('.world-map-canvas'), canvasEl);
    assert.equal(mapYearEl.textContent, '2046');
    assert.equal(doomsdayClockEl.textContent, '46');
    assert.equal(barFillEl.style.props['--bar-pct'], '45.6%');
    assert.equal(barFillEl.style.background, '#d97706');
    const roundedPanelHtml = buildWorldMapPanelHtml(world, 'SGP', 'prosperity');
    assert.ok(roundedPanelHtml.includes('data-num-key="doomsdayClock">46</bdi>'), 'buildDoomsdayHtml must round fractional doomsdayClock');
    assert.ok(headingEl.textContent.includes('Prosperity'));
    assert.ok(playerRankEl.textContent.includes(`#${m2.playerEntry.rank}`));
    assert.ok(tabProsp.className.includes('dq-btn--primary'));
    assert.ok(tabPower.className.includes('dq-btn--ghost'));

    // Headless Node safety: null panelEl or null 2d context never throws
    assert.doesNotThrow(() => syncWorldMapPanel(null, world, 'SGP', 'power'));
    const nullCtxPanel = {
      querySelector: (sel) => (sel === '.world-map-canvas' ? { width: 960, height: 540, getContext: () => null } : null),
      querySelectorAll: () => [],
    };
    assert.doesNotThrow(() => syncWorldMapPanel(nullCtxPanel, world, 'SGP', 'power'));
  });
});

describe('Task 1: GameController shared auto-pause reason lock', () => {
  function setupController({ seed = 202612, startIso = 'SGP' } = {}) {
    let fakeNow = 1000;
    const timers = createFakeTimers();
    const vms = [];
    const ctrl = new GameController({
      rngSeed: seed,
      timerApi: timers.api,
      storage: createMemoryStorage(),
      nowFn: () => fakeNow,
      onRender: (vm) => vms.push(vm),
    });
    if (startIso) ctrl.startGame(startIso);
    return {
      ctrl,
      timers,
      vms,
      getNow: () => fakeNow,
      setNow: (ms) => { fakeNow = ms; },
      advanceNow: (delta) => { fakeNow += delta; },
    };
  }

  function stepUntilEvent(ctrl, timers, maxSteps = 120) {
    let steps = 0;
    while (
      steps < maxSteps
      && ctrl.screen === 'game'
      && !(ctrl.awaitChoice && ctrl.pendingEvent !== null)
    ) {
      if (ctrl.pendingReflectYear !== null) {
        ctrl.submitReflection('');
        if (ctrl._stepTimerId === null && ctrl.screen === 'game' && !ctrl.awaitChoice) {
          ctrl.stepToChoice();
        }
        continue;
      }
      const flushed = timers.flushNextTimeout();
      if (!flushed) break;
      steps += 1;
    }
  }

  it('1. acquires from running preserving _yearBaseProgress, is idempotent on duplicate reason, and releases back to single interval', async () => {
    await initI18n('en');
    const { ctrl, timers, vms, advanceNow, setNow } = setupController({ startIso: null });

    // Rejected outside active game screen and for invalid reasons
    assert.equal(ctrl.acquireAutoPause('policy-popover'), false);
    ctrl.openDossier('SGP');
    assert.equal(ctrl.acquireAutoPause('policy-popover'), false);
    ctrl.startGame('SGP');
    assert.equal(ctrl.acquireAutoPause(''), false);
    assert.equal(ctrl.acquireAutoPause('   '), false);
    assert.equal(ctrl.acquireAutoPause(null), false);
    assert.equal(ctrl.acquireAutoPause(undefined), false);
    assert.equal(ctrl.paused, false);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(ctrl.getViewModel().yearClock.autoPaused, false);
    assert.equal(timers.activeCount(), 1);

    // Advance halfway through year tick before acquiring
    advanceNow(1250);
    const rendersBeforeAcquire = vms.length;
    assert.equal(ctrl.acquireAutoPause('policy-popover'), true);
    assert.equal(vms.length, rendersBeforeAcquire + 1);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.timer, null);
    assert.equal(timers.activeCount(), 0);
    assert.ok(ctrl._yearBaseProgress > 0, 'Must preserve accumulated intra-year progress');
    assert.equal(ctrl._yearBaseProgress, 0.5);
    assert.equal(ctrl.lastActionMeta.kind, 'auto_pause');
    assert.equal(ctrl.lastActionMeta.reason, 'policy-popover');
    const acqVm = vms.at(-1);
    assert.equal(acqVm.paused, true);
    assert.equal(acqVm.autoPaused, true);
    assert.equal(acqVm.yearClock.autoPaused, true);
    assert.equal(acqVm.yearClock.running, false);

    // Duplicate acquire is idempotent and does not emit an extra render
    const seqAfterFirstAcquire = ctrl.lastActionMeta.seq;
    assert.equal(ctrl.acquireAutoPause('policy-popover'), true);
    assert.equal(vms.length, rendersBeforeAcquire + 1);
    assert.equal(ctrl.lastActionMeta.seq, seqAfterFirstAcquire);
    assert.equal(ctrl._yearBaseProgress, 0.5);

    // Releasing unknown/empty reason returns false without side effects
    assert.equal(ctrl.releaseAutoPause('advisor-popover'), false);
    assert.equal(ctrl.releaseAutoPause(''), false);
    assert.equal(ctrl.releaseAutoPause(null), false);
    assert.equal(vms.length, rendersBeforeAcquire + 1);
    assert.equal(ctrl.paused, true);

    // Release resumes running with single interval and preserved _yearBaseProgress
    setNow(5000);
    assert.equal(ctrl.releaseAutoPause('policy-popover'), true);
    assert.equal(vms.length, rendersBeforeAcquire + 2);
    assert.equal(ctrl.paused, false);
    assert.notEqual(ctrl.timer, null);
    assert.equal(timers.activeCount(), 1);
    assert.equal(timers.activeEntries()[0][1].kind, 'interval');
    assert.equal(timers.activeEntries()[0][1].ms, BASE_YEAR_INTERVAL_MS);
    assert.equal(ctrl._yearBaseProgress, 0.5);
    assert.equal(ctrl.lastActionMeta.kind, 'auto_resume');
    assert.equal(ctrl.lastActionMeta.reason, 'policy-popover');
    const relVm = vms.at(-1);
    assert.equal(relVm.paused, false);
    assert.equal(relVm.autoPaused, false);
    assert.equal(relVm.yearClock.autoPaused, false);
    assert.equal(relVm.yearClock.running, true);
    assert.equal(relVm.yearClock.startedAt, 5000);

    // Releasing again is a no-op returning false
    assert.equal(ctrl.releaseAutoPause('policy-popover'), false);
    assert.equal(vms.length, rendersBeforeAcquire + 2);
  });

  it('2. respects prior manual pause, cancels paused-state stepToChoice timer, and never auto-resumes', async () => {
    await initI18n('en');
    const { ctrl, timers, vms } = setupController();

    ctrl.pause();
    assert.equal(ctrl.paused, true);
    assert.equal(timers.activeCount(), 0);
    const rendersAtManualPause = vms.length;

    assert.equal(ctrl.acquireAutoPause('policy-popover'), true);
    assert.equal(ctrl._pausedBeforeAutoPause, true);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(ctrl.getViewModel().yearClock.autoPaused, false);
    assert.equal(timers.activeCount(), 0);
    assert.equal(vms.length, rendersAtManualPause);

    assert.equal(ctrl.releaseAutoPause('policy-popover'), false);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl._pausedBeforeAutoPause, null);
    assert.equal(timers.activeCount(), 0);

    // Paused-state stepToChoice active when auto-pause is acquired
    const stepRes = ctrl.stepToChoice();
    assert.equal(stepRes.stepping, true);
    assert.equal(ctrl.paused, true);
    assert.notEqual(ctrl._stepTimerId, null);
    assert.equal(timers.activeCount(), 1);
    const rendersWhileStepping = vms.length;

    assert.equal(ctrl.acquireAutoPause('policy-popover'), true);
    assert.equal(ctrl._stepTimerId, null);
    assert.equal(ctrl._stepping, false);
    assert.equal(timers.activeCount(), 0);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(vms.length, rendersWhileStepping + 1);

    assert.equal(ctrl.releaseAutoPause('policy-popover'), false);
    assert.equal(ctrl.paused, true);
    assert.equal(timers.activeCount(), 0);
  });

  it('3. holds pause across overlapping locks until final out-of-order FIFO release', async () => {
    await initI18n('en');
    const { ctrl, timers, vms } = setupController();

    const baseRenders = vms.length;
    assert.equal(ctrl.acquireAutoPause('policy-popover'), true);
    assert.equal(vms.length, baseRenders + 1);
    assert.equal(ctrl.acquireAutoPause('advisor-popover'), true);
    assert.equal(ctrl.acquireAutoPause('world-map'), true);
    assert.equal(vms.length, baseRenders + 1, 'Secondary overlapping acquires must not emit redundant renders');
    assert.equal(ctrl._autoPauseReasons.size, 3);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.getViewModel().autoPaused, true);
    assert.equal(timers.activeCount(), 0);

    // Release first acquired (FIFO) -> still held by 2 locks
    assert.equal(ctrl.releaseAutoPause('policy-popover'), false);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.getViewModel().autoPaused, true);
    assert.equal(timers.activeCount(), 0);
    assert.equal(vms.length, baseRenders + 1);

    // Release third acquired (out of order) -> still held by advisor-popover
    assert.equal(ctrl.releaseAutoPause('world-map'), false);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.getViewModel().autoPaused, true);
    assert.equal(timers.activeCount(), 0);
    assert.equal(vms.length, baseRenders + 1);

    // Release final lock -> resumes once
    assert.equal(ctrl.releaseAutoPause('advisor-popover'), true);
    assert.equal(ctrl.paused, false);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(ctrl.getViewModel().yearClock.autoPaused, false);
    assert.equal(ctrl._autoPauseReasons.size, 0);
    assert.equal(ctrl._pausedBeforeAutoPause, null);
    assert.equal(timers.activeCount(), 1);
    assert.equal(vms.length, baseRenders + 2);
  });

  it('4. promotes auto-pause to manual pause when ctrl.pause() is called while holding locks', async () => {
    await initI18n('en');
    const { ctrl, timers } = setupController();

    ctrl.acquireAutoPause('policy-popover');
    ctrl.acquireAutoPause('advisor-popover');
    assert.equal(ctrl._pausedBeforeAutoPause, false);
    assert.equal(ctrl.getViewModel().autoPaused, true);

    ctrl.pause();
    assert.equal(ctrl._pausedBeforeAutoPause, true);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(ctrl.getViewModel().yearClock.autoPaused, false);
    assert.equal(ctrl._autoPauseReasons.size, 2);

    assert.equal(ctrl.releaseAutoPause('policy-popover'), false);
    assert.equal(ctrl.releaseAutoPause('advisor-popover'), false);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(ctrl._pausedBeforeAutoPause, null);
    assert.equal(timers.activeCount(), 0);
  });

  it('5. clears all auto-pause locks on ctrl.resume() and ctrl.setSpeed()', async () => {
    await initI18n('en');
    const { ctrl, timers, vms } = setupController();

    // resume() clears locks and starts running
    ctrl.acquireAutoPause('policy-popover');
    ctrl.acquireAutoPause('advisor-popover');
    ctrl.resume();
    assert.equal(ctrl.paused, false);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(ctrl._autoPauseReasons.size, 0);
    assert.equal(ctrl._pausedBeforeAutoPause, null);
    assert.equal(timers.activeCount(), 1);
    const rendersAfterResume = vms.length;
    assert.equal(ctrl.releaseAutoPause('policy-popover'), false);
    assert.equal(ctrl.releaseAutoPause('advisor-popover'), false);
    assert.equal(vms.length, rendersAfterResume);
    assert.equal(timers.activeCount(), 1);

    // setSpeed(2) clears locks and switches to 2x interval
    ctrl.acquireAutoPause('policy-popover');
    ctrl.acquireAutoPause('world-map');
    ctrl.setSpeed(2);
    assert.equal(ctrl.paused, false);
    assert.equal(ctrl.speed, 2);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(ctrl._autoPauseReasons.size, 0);
    assert.equal(ctrl._pausedBeforeAutoPause, null);
    assert.equal(timers.activeCount(), 1);
    assert.equal(timers.activeEntries()[0][1].ms, 1250);
    const rendersAfterSpeed = vms.length;
    assert.equal(ctrl.releaseAutoPause('policy-popover'), false);
    assert.equal(ctrl.releaseAutoPause('world-map'), false);
    assert.equal(vms.length, rendersAfterSpeed);

    // setSpeed with same speed while auto-paused also clears locks and resumes
    ctrl.acquireAutoPause('advisor-popover');
    ctrl.setSpeed(2);
    assert.equal(ctrl.paused, false);
    assert.equal(ctrl._autoPauseReasons.size, 0);
    assert.equal(timers.activeCount(), 1);
  });

  it('6. restores pre-auto-pause state in stepToChoice() before clearing locks so resolveEventChoice resumes only when originally running', async () => {
    await initI18n('en');

    // Auto-paused from running -> stepToChoice -> resolveEventChoice restarts loop
    const running = setupController({ seed: 202605, startIso: 'USA' });
    running.ctrl.acquireAutoPause('policy-popover');
    assert.equal(running.ctrl.paused, true);
    assert.equal(running.ctrl.getViewModel().autoPaused, true);

    const stepRes = running.ctrl.stepToChoice();
    assert.equal(stepRes.ok, true);
    assert.equal(stepRes.stepping, true);
    assert.equal(running.ctrl.paused, false);
    assert.equal(running.ctrl._autoPauseReasons.size, 0);
    assert.equal(running.ctrl._pausedBeforeAutoPause, null);
    assert.equal(running.ctrl.getViewModel().autoPaused, false);

    stepUntilEvent(running.ctrl, running.timers);
    assert.equal(running.ctrl.awaitChoice, true, 'Expected a choice event while stepping');
    assert.ok(running.ctrl.pendingEvent, 'Expected pendingEvent to be populated');
    assert.equal(running.ctrl.paused, false);
    assert.equal(running.timers.activeCount(), 0);

    const optKey = running.ctrl.pendingEvent.options[0].key;
    running.ctrl.resolveEventChoice(optKey);
    assert.equal(running.ctrl.paused, false);
    assert.equal(running.timers.activeCount(), 1);
    assert.equal(running.timers.activeEntries()[0][1].kind, 'interval');
    assert.equal(running.ctrl.releaseAutoPause('policy-popover'), false);

    // Control: manually paused -> acquire -> stepToChoice -> stays paused after resolveEventChoice
    const manual = setupController({ seed: 202605, startIso: 'USA' });
    manual.ctrl.pause();
    manual.ctrl.acquireAutoPause('policy-popover');
    assert.equal(manual.ctrl.paused, true);
    assert.equal(manual.ctrl.getViewModel().autoPaused, false);

    manual.ctrl.stepToChoice();
    assert.equal(manual.ctrl.paused, true);
    assert.equal(manual.ctrl._autoPauseReasons.size, 0);
    assert.equal(manual.ctrl._pausedBeforeAutoPause, null);

    stepUntilEvent(manual.ctrl, manual.timers);
    assert.equal(manual.ctrl.awaitChoice, true);
    manual.ctrl.resolveEventChoice(manual.ctrl.pendingEvent.options[0].key);
    assert.equal(manual.ctrl.paused, true);
    assert.equal(manual.timers.activeCount(), 0);

    // Instant stepToChoice from auto-pause also restores paused=false and clears lock
    const inst = setupController({ seed: 202605, startIso: 'USA' });
    inst.ctrl.acquireAutoPause('advisor-popover');
    inst.ctrl.stepToChoice({ instant: true });
    assert.equal(inst.ctrl.paused, false);
    assert.equal(inst.ctrl._autoPauseReasons.size, 0);
    assert.equal(inst.ctrl._pausedBeforeAutoPause, null);
  });

  it('7. flips paused back to false on release during awaitChoice without starting timer until resolveEventChoice', async () => {
    await initI18n('en');
    const { ctrl, timers } = setupController({ seed: 202605, startIso: 'USA' });

    ctrl.stepToChoice();
    stepUntilEvent(ctrl, timers);
    assert.equal(ctrl.awaitChoice, true);
    assert.ok(ctrl.pendingEvent);
    assert.equal(ctrl.paused, false);
    assert.equal(timers.activeCount(), 0);

    assert.equal(ctrl.acquireAutoPause('policy-popover'), true);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.getViewModel().autoPaused, true);
    assert.equal(timers.activeCount(), 0);

    // Release returns true because this.paused flipped true -> false, yet startLoop stays gated by awaitChoice
    assert.equal(ctrl.releaseAutoPause('policy-popover'), true);
    assert.equal(ctrl.paused, false);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(timers.activeCount(), 0);

    ctrl.resolveEventChoice(ctrl.pendingEvent.options[0].key);
    assert.equal(ctrl.paused, false);
    assert.equal(timers.activeCount(), 1);
    assert.equal(timers.activeEntries()[0][1].kind, 'interval');
  });

  it('8. clears _autoPauseReasons and _pausedBeforeAutoPause across all 6 lifecycle transitions', async () => {
    await initI18n('en');
    const { ctrl } = setupController({ seed: 202605, startIso: 'SGP' });

    const assertLockCleared = (label) => {
      assert.equal(ctrl._autoPauseReasons.size, 0, `${label}: _autoPauseReasons must be empty`);
      assert.equal(ctrl._pausedBeforeAutoPause, null, `${label}: _pausedBeforeAutoPause must be null`);
      assert.equal(ctrl.getViewModel().autoPaused, false, `${label}: autoPaused must be false`);
    };

    // 1) goHome
    ctrl.acquireAutoPause('policy-popover');
    ctrl.goHome();
    assertLockCleared('goHome');

    // 2) openDossier (invalid iso3 must NOT clear lock; valid iso3 clears lock)
    ctrl.startGame('SGP');
    ctrl.acquireAutoPause('advisor-popover');
    assert.equal(ctrl.openDossier('INVALID').ok, false);
    assert.equal(ctrl._autoPauseReasons.size, 1);
    assert.equal(ctrl.openDossier('USA').ok, true);
    assertLockCleared('openDossier');

    // 3) startGame
    ctrl.startGame('USA');
    ctrl.acquireAutoPause('world-map');
    ctrl.startGame('FRA');
    assertLockCleared('startGame');

    // 4) _enterEnd
    ctrl.acquireAutoPause('policy-popover');
    ctrl._enterEnd();
    assertLockCleared('_enterEnd');

    // 5) experiencePeer & 6) exitExperience
    ctrl.startGame('SGP');
    ctrl.toggleAuto();
    for (let i = 0; i < 32 && ctrl.screen === 'game'; i += 1) {
      ctrl.advanceOneYear();
    }
    const takeoverPeer = ctrl.peers.find((p) => !p.dead && p.snapshots?.some?.((s) => s.year >= 2026)) || ctrl.peers[0];
    assert.ok(takeoverPeer, 'Expected a peer for takeover');
    ctrl.acquireAutoPause('advisor-popover');
    assert.equal(ctrl.experiencePeer('NOPE', 2030).ok, false);
    assert.equal(ctrl._autoPauseReasons.size, 1);
    const expRes = ctrl.experiencePeer(takeoverPeer.iso3, 2030);
    assert.equal(expRes.ok, true);
    assert.equal(expRes.canTakeover, true);
    assertLockCleared('experiencePeer');

    ctrl.acquireAutoPause('world-map');
    const exitRes = ctrl.exitExperience();
    assert.equal(exitRes.ok, true);
    assertLockCleared('exitExperience');
  });

  it('9. integrates openWorldMapWithPause with lock overlap, keeps duck-type fallback for stubs, and honors { silent: true }', async () => {
    await initI18n('en');
    const { ctrl, timers, vms } = setupController();

    // openWorldMapWithPause uses shared 'world-map' reason and overlaps cleanly with 'policy-popover'
    ctrl.acquireAutoPause('policy-popover');
    let closeMap = null;
    openWorldMapWithPause(ctrl, null, (_world, _iso3, opts) => {
      closeMap = opts.onClose;
      return 'map-handle';
    });
    assert.equal(ctrl._autoPauseReasons.has('world-map'), true);
    assert.equal(ctrl._autoPauseReasons.size, 2);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.getViewModel().autoPaused, true);

    closeMap();
    assert.equal(ctrl._autoPauseReasons.has('world-map'), false);
    assert.equal(ctrl.paused, true, 'Closing world map must not resume while policy-popover is still open');
    assert.equal(timers.activeCount(), 0);

    assert.equal(ctrl.releaseAutoPause('policy-popover'), true);
    assert.equal(ctrl.paused, false);
    assert.equal(timers.activeCount(), 1);

    // Reverse overlap: world-map opens first, policy-popover opens second, world-map closes first
    openWorldMapWithPause(ctrl, null, (_world, _iso3, opts) => {
      closeMap = opts.onClose;
    });
    assert.equal(ctrl.getViewModel().autoPaused, true);
    ctrl.acquireAutoPause('policy-popover');
    closeMap();
    assert.equal(ctrl.paused, true);
    assert.equal(timers.activeCount(), 0);
    assert.equal(ctrl.releaseAutoPause('policy-popover'), true);
    assert.equal(ctrl.paused, false);
    assert.equal(timers.activeCount(), 1);

    // Duck-type fallback for legacy stub controllers without acquireAutoPause/releaseAutoPause
    const calls = [];
    const runningStub = {
      world: {},
      st: { iso3: 'SGP' },
      screen: 'game',
      paused: false,
      awaitChoice: false,
      _stepTimerId: null,
      pause() { this.paused = true; calls.push('pause'); },
      resume() { this.paused = false; calls.push('resume'); },
      stopLoop() { calls.push('stopLoop'); },
    };
    let closeStubMap = null;
    openWorldMapWithPause(runningStub, null, (_w, _iso, opts) => { closeStubMap = opts.onClose; });
    assert.deepEqual(calls, ['pause']);
    closeStubMap();
    assert.deepEqual(calls, ['pause', 'resume']);

    const pausedStepCalls = [];
    const pausedStepStub = {
      world: {},
      st: { iso3: 'SGP' },
      screen: 'game',
      paused: true,
      awaitChoice: false,
      _stepTimerId: 99,
      pause() { pausedStepCalls.push('pause'); },
      resume() { pausedStepCalls.push('resume'); },
      stopLoop() { this._stepTimerId = null; pausedStepCalls.push('stopLoop'); },
    };
    openWorldMapWithPause(pausedStepStub, null, (_w, _iso, opts) => { closeStubMap = opts.onClose; });
    assert.deepEqual(pausedStepCalls, ['stopLoop']);
    closeStubMap();
    assert.deepEqual(pausedStepCalls, ['stopLoop']);

    // { silent: true } suppresses _onRender for acquire (running & paused-stepping) and release
    const rendersBeforeSilent = vms.length;
    assert.equal(ctrl.acquireAutoPause('policy-popover', { silent: true }), true);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl.getViewModel().autoPaused, true);
    assert.equal(timers.activeCount(), 0);
    assert.equal(vms.length, rendersBeforeSilent, 'Silent acquire must not emit render');

    assert.equal(ctrl.releaseAutoPause('policy-popover', { silent: true }), true);
    assert.equal(ctrl.paused, false);
    assert.equal(ctrl.getViewModel().autoPaused, false);
    assert.equal(timers.activeCount(), 1);
    assert.equal(vms.length, rendersBeforeSilent, 'Silent release must not emit render');

    ctrl.pause();
    ctrl.stepToChoice();
    const rendersBeforeSilentStepStop = vms.length;
    assert.equal(ctrl.acquireAutoPause('advisor-popover', { silent: true }), true);
    assert.equal(ctrl._stepTimerId, null);
    assert.equal(vms.length, rendersBeforeSilentStepStop, 'Silent acquire cancelling paused step must not emit render');
    assert.equal(ctrl.releaseAutoPause('advisor-popover', { silent: true }), false);
    assert.equal(vms.length, rendersBeforeSilentStepStop);

    // Dead / year>=2100 guard on release returns false and does not restart loop
    ctrl.resume();
    ctrl.acquireAutoPause('policy-popover');
    ctrl.st.year = 2100;
    assert.equal(ctrl.releaseAutoPause('policy-popover'), false);
    assert.equal(ctrl.paused, true);
    assert.equal(ctrl._pausedBeforeAutoPause, null);
    assert.equal(timers.activeCount(), 0);
  });

  it('10. preserves running state when setSpeed() runs while auto-paused in awaitChoice and releases world-map on synchronous throw', async () => {
    await initI18n('en');

    // Case A: originally running -> event awaits choice -> auto-paused by popover -> setSpeed(2) restores paused=false
    const running = setupController({ seed: 202605, startIso: 'USA' });
    running.ctrl.stepToChoice();
    stepUntilEvent(running.ctrl, running.timers);
    assert.equal(running.ctrl.awaitChoice, true);
    assert.equal(running.ctrl.paused, false);
    assert.equal(running.ctrl.acquireAutoPause('advisor-popover'), true);
    assert.equal(running.ctrl.paused, true);

    running.ctrl.setSpeed(2);
    assert.equal(running.ctrl.speed, 2);
    assert.equal(running.ctrl._autoPauseReasons.size, 0);
    assert.equal(running.ctrl.paused, false, 'setSpeed while auto-paused in awaitChoice must restore paused=false');
    assert.equal(running.timers.activeCount(), 0, 'Loop must remain gated until event choice is resolved');

    running.ctrl.resolveEventChoice(running.ctrl.pendingEvent.options[0].key);
    assert.equal(running.ctrl.paused, false);
    assert.equal(running.timers.activeCount(), 1, 'resolveEventChoice must resume loop after setSpeed(2)');

    // Case B: manually paused -> event awaits choice -> auto-paused by popover -> setSpeed(2) keeps paused=true
    const manual = setupController({ seed: 202605, startIso: 'USA' });
    manual.ctrl.stepToChoice();
    stepUntilEvent(manual.ctrl, manual.timers);
    manual.ctrl.pause();
    assert.equal(manual.ctrl.paused, true);
    assert.equal(manual.ctrl.acquireAutoPause('policy-popover'), true);
    manual.ctrl.setSpeed(4);
    assert.equal(manual.ctrl.speed, 4);
    assert.equal(manual.ctrl._autoPauseReasons.size, 0);
    assert.equal(manual.ctrl.paused, true, 'Manually paused state must remain paused after setSpeed in awaitChoice');

    // Case C: openWorldMapWithPause releases lock when openModal throws synchronously
    const mapRun = setupController({ seed: 202606, startIso: 'SGP' });
    assert.equal(mapRun.ctrl.paused, false);
    assert.throws(() => {
      openWorldMapWithPause(mapRun.ctrl, null, () => {
        throw new Error('modal boom');
      });
    }, /modal boom/);
    assert.equal(mapRun.ctrl._autoPauseReasons.has('world-map'), false);
    assert.equal(mapRun.ctrl.paused, false);
    assert.equal(mapRun.timers.activeCount(), 1);

    // Case D: duck-type fallback restores resume() when openModal throws synchronously
    const stubCalls = [];
    const duckStub = {
      world: {},
      st: { iso3: 'SGP' },
      screen: 'game',
      paused: false,
      awaitChoice: false,
      _stepTimerId: null,
      pause() { this.paused = true; stubCalls.push('pause'); },
      resume() { this.paused = false; stubCalls.push('resume'); },
      stopLoop() { stubCalls.push('stopLoop'); },
    };
    assert.throws(() => {
      openWorldMapWithPause(duckStub, null, () => {
        throw new Error('stub modal boom');
      });
    }, /stub modal boom/);
    assert.deepEqual(stubCalls, ['pause', 'resume']);
    assert.equal(duckStub.paused, false);
  });
});

describe('Wave 2 UI Wiring: ZzFX SFX, Composite Endings, Inline Synergy/Tech Badges, Cabinet Dissent & Swiss Cooldown', () => {
  function createMemStorage(initial = {}) {
    const map = new Map(Object.entries(initial));
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => { map.set(k, String(v)); },
      removeItem: (k) => { map.delete(k); },
    };
  }

  function createTrackingAudioMock(state = 'running') {
    let startedCount = 0;
    class FakeAudioContext {
      constructor() {
        this.state = state;
        this.sampleRate = 44100;
        this.destination = {};
      }
      resume() {
        if (this.state === 'suspended') this.state = 'running';
        return Promise.resolve();
      }
      createBuffer(channels, length, sampleRate) {
        const data = new Float32Array(length);
        return {
          numberOfChannels: channels,
          length,
          sampleRate,
          getChannelData: () => data,
        };
      }
      createBufferSource() {
        return {
          buffer: null,
          connect() {},
          start() { startedCount += 1; },
        };
      }
    }
    return {
      FakeAudioContext,
      getStartedCount: () => startedCount,
    };
  }

  function createMeasureCanvasFactory() {
    const draws = [];
    const contexts = [];
    const canvasFactory = (w, h) => {
      const ctx = {
        direction: 'ltr',
        font: '16px sans-serif',
        textAlign: 'left',
        fillStyle: '#000',
        strokeStyle: '#000',
        lineWidth: 1,
        globalAlpha: 1,
        imageSmoothingEnabled: true,
        save() {},
        restore() {},
        beginPath() {},
        closePath() {},
        moveTo() {},
        lineTo() {},
        arc() {},
        arcTo() {},
        rect() {},
        clip() {},
        fill() {},
        stroke() {},
        fillRect() {},
        strokeRect() {},
        translate() {},
        rotate() {},
        drawImage() {},
        measureText(txt) {
          const m = String(this.font || '').match(/(\d+(?:\.\d+)?)px/);
          const px = m ? Number(m[1]) : 16;
          return { width: [...String(txt || '')].length * px * 0.62 };
        },
        fillText(txt, x, y, maxW) {
          const width = this.measureText(txt).width;
          draws.push({
            text: String(txt),
            x,
            y,
            maxW: maxW ?? width,
            width,
            font: this.font,
            direction: this.direction,
            textAlign: this.textAlign,
          });
        },
      };
      contexts.push(ctx);
      return { width: w, height: h, getContext: () => ctx };
    };
    return { canvasFactory, draws, contexts };
  }

  it('1. wires all 10 ZzFX presets, toggles SFX cleanly with ui_click ONLY when newly turned ON, and stays headless-safe', async () => {
    await initI18n('en');
    const prevAudio = globalThis.AudioContext;
    const prevWebkit = globalThis.webkitAudioContext;

    try {
      // Headless safe: no AudioContext at all
      delete globalThis.AudioContext;
      delete globalThis.webkitAudioContext;
      resetAudioContext();
      resetSfxState();

      const storage = createMemStorage();
      initSfx({ target: null, storage });
      const ctrl = new GameController({ storage, timerApi: createFakeTimers().api, rngSeed: 101 });
      assert.equal(ctrl.sfxEnabled, true);
      assert.equal(ctrl.toggleSfx(), false);
      assert.equal(storage.getItem(SFX_STORAGE_KEY), '0');
      assert.equal(ctrl.toggleSfx(), true);
      assert.equal(storage.getItem(SFX_STORAGE_KEY), '1');

      // With AudioContext: turning OFF must NOT play ui_click; turning ON MUST play ui_click
      const mock = createTrackingAudioMock('running');
      globalThis.AudioContext = mock.FakeAudioContext;
      resetAudioContext();
      resetSfxState();
      const s2 = createMemStorage();
      initSfx({ target: null, storage: s2 });
      const ctrl2 = new GameController({ storage: s2, timerApi: createFakeTimers().api, rngSeed: 102 });

      assert.equal(ctrl2.toggleSfx(), false);
      assert.equal(mock.getStartedCount(), 0, 'Turning SFX OFF must NOT play ui_click');
      assert.equal(isSfxEnabled(), false);

      assert.equal(ctrl2.toggleSfx(), true);
      assert.equal(mock.getStartedCount(), 1, 'Turning SFX ON must play ui_click with force');
      assert.equal(isSfxEnabled(), true);

      // Static wiring check: all 10 presets referenced in js/main.js + ending_chord force + initSfx
      const mainSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/main.js'), 'utf8');
      assert.ok(mainSrc.includes('initSfx()'), 'bootstrapWorld2100 must call initSfx()');
      for (const preset of Object.keys(SFX_PRESETS)) {
        assert.ok(mainSrc.includes(`'${preset}'`), `js/main.js missing ZzFX preset hook: ${preset}`);
      }
      assert.match(mainSrc, /playSfx\(\s*'ending_chord'\s*,\s*\{\s*force:\s*true\s*\}\s*\)/);

      // Crisis event classifier
      assert.equal(isCrisisEvent({ type: 'ultimatum' }), true);
      assert.equal(isCrisisEvent({ category: 'war' }), true);
      assert.equal(isCrisisEvent({ subtype: 'nuke' }), true);
      assert.equal(isCrisisEvent({ id: 'debt_bankruptcy_shock' }), true);
      assert.equal(isCrisisEvent({ id: 'cabinet_scandal_leak' }), true);
      assert.equal(isCrisisEvent({ id: 'tech_expo', category: 'tech', subtype: 'boom' }), false);

      // Topbar #btn-sfx rendered on both home & game screens
      const homeHtmlOn = renderScreenHtml('home', { world: ctrl2.world, sfxEnabled: true });
      assert.ok(homeHtmlOn.includes('id="btn-sfx"'));
      assert.ok(homeHtmlOn.includes('data-action="toggle-sfx"'));
      assert.ok(homeHtmlOn.includes('aria-pressed="true"'));
      assert.ok(homeHtmlOn.includes(t('ui.theme_sfx_on')));

      const homeHtmlOff = renderScreenHtml('home', { world: ctrl2.world, sfxEnabled: false });
      assert.ok(homeHtmlOff.includes('aria-pressed="false"'));
      assert.ok(homeHtmlOff.includes(t('ui.theme_sfx_off')));

      ctrl2.startGame('SGP');
      const gameHtml = renderScreenHtml('game', ctrl2.getViewModel());
      assert.ok(gameHtml.includes('id="btn-sfx"'));
      assert.ok(gameHtml.includes('data-action="toggle-sfx"'));

      // index.html cache-bust tag
      const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
      assert.equal(indexHtml.includes('20261206b'), false);
      assert.ok(indexHtml.includes('css/main.css?v=20261206c'));
      assert.ok(indexHtml.includes('css/dq-theme.css?v=20261206c'));
      assert.ok(indexHtml.includes('css/newspaper.css?v=20261206c'));
      assert.ok(indexHtml.includes('js/main.js?v=20261206c'));
    } finally {
      resetAudioContext();
      resetSfxState();
      if (prevAudio === undefined) delete globalThis.AudioContext;
      else globalThis.AudioContext = prevAudio;
      if (prevWebkit === undefined) delete globalThis.webkitAudioContext;
      else globalThis.webkitAudioContext = prevWebkit;
      await setLang('zh-CN');
    }
  });

  it('2. fires onEraChange strictly on 2026 and 2060 transitions (not 2034) and emits onCrisisFx for crisis log entries', async () => {
    await initI18n('en');
    try {
      const timers = createFakeTimers();
      const eras = [];
      const crises = [];
      const ctrl = new GameController({
        timerApi: timers.api,
        storage: createMemStorage(),
        rngSeed: 202611,
        onEraChange: (nextEra, year, prevEra) => eras.push({ prevEra, nextEra, year }),
        onCrisisFx: (kind) => crises.push(kind),
      });
      ctrl.startGame('CHE');
      ctrl.stopLoop();

      // Advance 2025 -> 2026 (Era 1 -> 2)
      ctrl.st.year = 2025;
      ctrl.world.year = 2025;
      ctrl.st.treasury = 120;
      ctrl.st.stability = 80;
      ctrl.advanceOneYear();
      assert.deepEqual(eras, [{ prevEra: 1, nextEra: 2, year: 2026 }]);

      // Clear any pending event so we can advance 2033 -> 2034 (still Era 2)
      ctrl.awaitChoice = false;
      ctrl.pendingEvent = null;
      ctrl.st.year = 2033;
      ctrl.world.year = 2033;
      ctrl.advanceOneYear();
      assert.equal(eras.length, 1, '2034 is still Era 2; must not trigger era_bell');

      // Advance 2059 -> 2060 (Era 2 -> 3)
      ctrl.awaitChoice = false;
      ctrl.pendingEvent = null;
      ctrl.st.year = 2059;
      ctrl.world.year = 2059;
      ctrl.advanceOneYear();
      assert.deepEqual(eras[1], { prevEra: 2, nextEra: 3, year: 2060 });

      // Force ultimatum crisis via factionLowYears streak
      ctrl.awaitChoice = false;
      ctrl.pendingEvent = null;
      ctrl.st.factions.workers = 10;
      ctrl.st.factionLowYears.workers = 5;
      ctrl.st.year = 2061;
      ctrl.world.year = 2061;
      ctrl.advanceOneYear();
      assert.ok(crises.includes('ultimatum'), `Expected ultimatum crisis hook, got ${JSON.stringify(crises)}`);
    } finally {
      await setLang('zh-CN');
    }
  });

  it('3. renders composite ending subBadges in DOM & 1080x1440 Canvas poster safely across all 13 locales (incl. RTL & Devanagari truncation)', async () => {
    const st = createCountryState('SGP');
    st.year = 2100;
    st.powerRank = 3;
    st.prosperityRank = 2;
    st.initPowerRank = 20;
    const world = createWorldState('SGP', 202699);
    const endingWith3 = {
      id: 'star_pioneer',
      tier: 'top',
      priority: 5,
      titleKey: 'ending.star_pioneer.title',
      summaryKey: 'ending.star_pioneer.summary',
      keywordKeys: ['ending.star_pioneer.title'],
      subBadges: [
        { id: 'superhuman_island', titleKey: 'ending.superhuman_island.title', tier: 'top' },
        { id: 'agi_hegemon', titleKey: 'ending.agi_hegemon.title', tier: 'top' },
        { id: 'cyber_deity', titleKey: 'ending.cyber_deity.title', tier: 'mid' },
      ],
    };
    const endingEmpty = { ...endingWith3, subBadges: [] };

    try {
      await initI18n('en');
      const endHtml = renderScreenHtml('end', { st, world, peers: [], ending: endingWith3 });
      assert.ok(endHtml.includes('data-hud="end-sub-badges"'));
      const titleIdx = endHtml.indexOf('class="end-ending-title"');
      const subIdx = endHtml.indexOf('data-hud="end-sub-badges"');
      assert.ok(titleIdx > 0 && subIdx > titleIdx, 'subBadges must render under h1.end-ending-title');
      assert.equal((endHtml.match(/class="pill-badge end-sub-badge"/g) || []).length, 2, 'Cap DOM subBadges at 2');
      assert.ok(endHtml.includes(`${t('end.sub_badge_prefix')}${t('ending.superhuman_island.title')}`));

      // Safe no-op when empty
      const emptyHtml = renderScreenHtml('end', { st, world, peers: [], ending: endingEmpty });
      assert.equal(emptyHtml.includes('data-hud="end-sub-badges"'), false);

      // Poster across all 13 locales
      for (const langMeta of SUPPORTED_LANGS) {
        await setLang(langMeta.code);
        const fx = createMeasureCanvasFactory();
        await buildPosterCanvas(st, world, [], { canvasFactory: fx.canvasFactory, ending: endingWith3 });
        assert.ok(
          fx.draws.every((d) => d.width <= 940 || d.maxW <= 940),
          `Poster draw overflow in ${langMeta.code}`,
        );
        const labelText = t('poster.sub_badges_label');
        const labelDraw = fx.draws.find((d) => d.text.includes(labelText));
        assert.ok(labelDraw, `Missing poster sub_badges_label in ${langMeta.code}`);
        const spanDraw = fx.draws.find((d) => d.text.includes('2000 – 2100'));
        assert.ok(spanDraw && labelDraw.y < spanDraw.y, `subBadges must sit above span summary in ${langMeta.code}`);
        if (langMeta.code === 'ar') {
          const stripBidi = (s) => String(s).replace(/[\u2066-\u2069]/g, '');
          const b1 = fx.draws.find((d) => stripBidi(d.text).includes(t('ending.superhuman_island.title')));
          const b2 = fx.draws.find((d) => stripBidi(d.text).includes(t('ending.agi_hegemon.title')));
          assert.ok(b1 && b2, 'Expected both Arabic subBadge pills on poster');
          assert.ok(b1.x > b2.x, `Expected RTL right-to-left subBadge order (${b1.x} > ${b2.x})`);
        }
      }

      // Poster safe no-op when subBadges empty
      await setLang('en');
      const emptyFx = createMeasureCanvasFactory();
      await buildPosterCanvas(st, world, [], { canvasFactory: emptyFx.canvasFactory, ending: endingEmpty });
      assert.equal(emptyFx.draws.some((d) => d.text.includes(t('poster.sub_badges_label'))), false);

      // Ultra-long Devanagari cluster + ZWJ emoji truncation guard (zero lone surrogates / split virama)
      const longEnding = {
        ...endingWith3,
        subBadges: [
          { id: 'd1', titleKey: Array(40).fill('क\u094D\u0937क\u094D\u0937').join(''), tier: 'strong' },
          { id: 'd2', titleKey: Array(35).fill('👨\u200D👩\u200D👧\u200D👦').join(''), tier: 'strong' },
        ],
      };
      const truncFx = createMeasureCanvasFactory();
      await buildPosterCanvas(st, world, [], { canvasFactory: truncFx.canvasFactory, ending: longEnding });
      const loneSurrogateRe = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
      assert.ok(truncFx.draws.some((d) => d.text.endsWith('…')));
      assert.equal(truncFx.draws.some((d) => d.text.endsWith('\u094D…')), false);
      assert.equal(truncFx.draws.some((d) => loneSurrogateRe.test(d.text)), false);
      assert.ok(truncFx.draws.every((d) => d.width <= 940 || d.maxW <= 940));
    } finally {
      await setLang('zh-CN');
    }
  });

  it('4. renders inline synergy previews without hover, Era 2 2034 tech badges, and space_elevator dynamic minYear=2034', async () => {
    await initI18n('en');
    try {
      const st = createCountryState('USA');
      st.year = 2026;
      st.tech = 95;
      st.treasury = 120;
      st.pc = 12;
      st.policies.budgetFocus = 'balanced';
      st.policies.diploStance = 'neutral';
      st.taxHavenStreak = 2;
      st.cumulativeDebt = 0;
      st.debtHighStreak = 0;
      const world = createWorldState('USA', 202655);

      const html2026 = renderScreenHtml('game', { st, world, speed: 1, paused: false });
      // Active balanced chip stays clean (empty data-chip-meta)
      assert.match(html2026, /data-quick-policy-value="balanced"[^>]*>[\s\S]*?<span class="quick-chip__meta" data-chip-meta="balanced"><\/span>/);
      // Non-active tax_haven chip shows inline positive synergy preview (world_vault with neutral) + net deltas
      assert.match(html2026, /data-quick-policy-value="tax_haven"[^>]*>[\s\S]*?data-synergy-badge="gain_pos" data-synergy-tone="pos"[\s\S]*?\+4<\/bdi>/);
      // When taxHavenStreak < 2, tax_haven chip shows compact world_vault ramp hint instead of active synergy
      st.taxHavenStreak = 1;
      const htmlRamp = renderScreenHtml('game', { st, world, speed: 1, paused: false });
      assert.match(htmlRamp, /data-quick-policy-value="tax_haven"[^>]*>[\s\S]*?data-world-vault-ramp="1\/2"/);
      st.taxHavenStreak = 2;
      // Under isolation, tax_haven shows inline negative synergy preview (offshore_empty_city)
      st.policies.diploStance = 'isolation';
      const htmlIso = renderScreenHtml('game', { st, world, speed: 1, paused: false });
      assert.match(htmlIso, /data-quick-policy-value="tax_haven"[^>]*>[\s\S]*?data-synergy-badge="gain_neg" data-synergy-tone="neg"[\s\S]*?-5<\/bdi>/);
      st.policies.diploStance = 'neutral';
      // Tech tracks: robotics & space locked until 2034 (eraWave 2), interstellar until 2060, ai ready
      assert.match(html2026, /data-tech-badge-slot="robotics"><span class="inline-tech-badge is-locked" data-tech-badge="era_locked" data-min-year="2034" data-era-wave="2">2034<\/span>/);
      assert.match(html2026, /data-tech-badge-slot="space"><span class="inline-tech-badge is-locked" data-tech-badge="era_locked" data-min-year="2034" data-era-wave="2">2034<\/span>/);
      assert.match(html2026, /data-tech-badge-slot="interstellar"><span class="inline-tech-badge is-locked" data-tech-badge="era_locked" data-min-year="2060"/);
      assert.match(html2026, /data-tech-badge-slot="ai"><span class="inline-tech-badge is-ready" data-tech-badge="ready">Ready<\/span>/);
      // secretProject space_elevator shows dynamic minYear 2034 (NOT 2026)
      assert.match(html2026, /data-quick-policy-value="space_elevator"[^>]*>[\s\S]*?data-policy-lock-year="2034" data-min-year="2034">2034<\/span>/);

      // In 2034, robotics & space unlock inline
      st.year = 2034;
      const html2034 = renderScreenHtml('game', { st, world, speed: 1, paused: false });
      assert.equal(html2034.includes('data-tech-badge-slot="robotics"><span class="inline-tech-badge is-locked"'), false);
      assert.equal(html2034.includes('data-policy-lock-year="2034"'), false);
    } finally {
      await setLang('zh-CN');
    }
  });

  it('5. exposes Swiss 2-year cooldown feedback in GameController & renderScreenHtml, plus cabinet tradeoffs/dissent/stance with zero raw keys', async () => {
    await initI18n('en');
    try {
      const ctrl = new GameController({
        timerApi: createFakeTimers().api,
        storage: createMemStorage(),
        rngSeed: 202677,
      });
      ctrl.startGame('USA');
      ctrl.stopLoop();
      ctrl.st.year = 2030;
      ctrl.world.year = 2030;
      ctrl.st.swissFund = 40;
      ctrl.st.factions.workers = 20;
      ctrl.st.activeUltimatums.workers = { deadlineYear: 2033 };

      const okRes = ctrl.spendBlackMoney(8, 'secret.appease_workers', 'workers');
      assert.equal(okRes.ok, true);
      assert.equal(ctrl.st.swissCooldownUntil, 2032);

      // Immediate second spend hits 2-year swiss_cooldown
      const cdRes = ctrl.spendBlackMoney(8, 'secret.cabinet_soothe');
      assert.equal(cdRes.ok, false);
      assert.equal(cdRes.reason, 'swiss_cooldown');
      assert.equal(cdRes.cooldownRemaining, 2);
      assert.equal(ctrl.lastActionMeta.reason, 'swiss_cooldown');
      assert.equal(ctrl.lastActionMeta.reasonKey, 'hud.reason_swiss_cooldown');
      assert.equal(ctrl.lastActionMeta.cooldownRemaining, 2);
      assert.equal(
        resolveSwissCooldownMessage(cdRes),
        t('hud.reason_swiss_cooldown', { years: 2 }),
      );

      // Sidebar spend-swiss & faction appease button disabled with swiss_cooldown + badge
      ctrl.st.factions.workers = 18;
      const html = renderScreenHtml('game', ctrl.getViewModel());
      assert.match(html, /data-action="spend-swiss"[^>]*aria-disabled="true" data-block-reason="swiss_cooldown"/);
      assert.ok(html.includes(t('policy.swiss_cooldown_badge', { years: 2 })));
      assert.match(html, /data-appease-faction="workers"[^>]*aria-disabled="true" data-block-reason="swiss_cooldown"/);

      // Verify renderAdvisorRecCardHtml tradeoffs/dissent/stance/cooldown via live advisor state
      const { buildAllCabinetAdvice } = await import('../js/ui/cabinet_advisor.js');
      ctrl.st.policies.budgetFocus = 'balanced';
      ctrl.st.policies.diploStance = 'open_trade';
      ctrl.st.stability = 35;
      ctrl.st.treasury = 12;
      const advice = buildAllCabinetAdvice(ctrl.st, ctrl.world.getWorldCtx('USA'), { world: ctrl.world });
      // Confirm broker urgent rec has cooldownRemaining=2, executable=false, leak_prob tradeoff & dissent
      const brokerRec = advice.byRole.broker.recommendations[0];
      assert.ok(brokerRec);
      assert.equal(brokerRec.executable, false);
      assert.equal(brokerRec.cooldownRemaining, 2);
      assert.equal(brokerRec.disabledReasonKey, 'advisor.swiss_cooldown');

      // Ensure rendered advisor popover HTML (via minimal stub DOM) covers stance, tradeoffs, dissent (incl. synergy/faction resolution), cooldown, live #btn-sfx & edge-triggered onAdvisorAlert
      const attrsOf = (map = {}) => ({
        _attrs: { ...map },
        className: '',
        textContent: '',
        innerHTML: '',
        hidden: false,
        style: { setProperty() {}, getPropertyValue: () => '' },
        classList: {
          _s: new Set(),
          toggle(c, force) {
            if (force === undefined) {
              if (this._s.has(c)) this._s.delete(c);
              else this._s.add(c);
            } else if (force) this._s.add(c);
            else this._s.delete(c);
          },
          add(c) { this._s.add(c); },
          remove(c) { this._s.delete(c); },
          contains(c) { return this._s.has(c); },
        },
        getAttribute(k) { return Object.prototype.hasOwnProperty.call(this._attrs, k) ? this._attrs[k] : null; },
        setAttribute(k, v) { this._attrs[k] = String(v); },
        removeAttribute(k) { delete this._attrs[k]; },
        querySelector() { return null; },
        querySelectorAll() { return []; },
        closest() { return null; },
        contains() { return false; },
      });

      const sfxBtnNode = attrsOf({ id: 'btn-sfx', 'data-action': 'toggle-sfx', 'aria-pressed': 'true' });
      const swissBtnNode = attrsOf({ 'data-action': 'spend-swiss' });
      const swissCdNode = attrsOf({ 'data-hud': 'swiss-cooldown-badge' });
      const popoverNode = attrsOf({ id: 'cabinet-advisor-popover', 'data-hud': 'advisor-popover' });
      popoverNode.hidden = true;
      const screenGameNode = attrsOf({ class: 'screen-game' });
      const listeners = new Map();
      const brokerCardNode = attrsOf({ 'data-role': 'broker', 'data-advisor-role': 'broker' });
      brokerCardNode.closest = (sel) => (sel.includes('official-card[data-advisor-role]') ? brokerCardNode : null);
      const financeCardNode = attrsOf({ 'data-role': 'finance', 'data-advisor-role': 'finance' });
      financeCardNode.closest = (sel) => (sel.includes('official-card[data-advisor-role]') ? financeCardNode : null);
      const mockDoc = {
        body: attrsOf({}),
        createElement: (tag) => attrsOf({ tag }),
        getElementById: () => null,
        addEventListener() {},
        removeEventListener() {},
      };
      const mockApp = {
        ownerDocument: mockDoc,
        _html: '',
        set innerHTML(v) {
          this._html = String(v);
          const m = this._html.match(/data-run-key="([^"]+)"/);
          if (m) screenGameNode.setAttribute('data-run-key', m[1]);
        },
        get innerHTML() { return this._html; },
        addEventListener(type, fn) { listeners.set(type, fn); },
        removeEventListener(type) { listeners.delete(type); },
        querySelector(sel) {
          if (sel === '.screen-game') return screenGameNode.getAttribute('data-run-key') ? screenGameNode : null;
          if (sel === '[data-action="toggle-sfx"]') return sfxBtnNode;
          if (sel === '[data-action="spend-swiss"]') return swissBtnNode;
          if (sel === '[data-hud="swiss-cooldown-badge"]') return swissCdNode;
          if (sel === '[data-hud="advisor-popover"]') return popoverNode;
          return null;
        },
        querySelectorAll() { return []; },
      };

      const alertCalls = [];
      let uiClickCount = 0;
      const actions = {
        onAdvisorAlert: (roles) => alertCalls.push(roles),
        onUiClick: () => { uiClickCount += 1; },
        onToggleSfx: () => { ctrl.sfxEnabled = !ctrl.sfxEnabled; },
      };

      // Initial mount: calm state, zero alert spam on mount
      ctrl.st.factions.workers = 60;
      delete ctrl.st.activeUltimatums.workers;
      ctrl.st.stability = 75;
      ctrl.st.treasury = 100;
      ctrl.st.cumulativeDebt = 0;
      renderApp(mockApp, null, null, ctrl.getViewModel(), actions);
      assert.equal(alertCalls.length, 0, 'Initial mount must not fire advisor_alert');

      // Transition into urgent broker ultimatum -> fires advisor_alert ONCE
      ctrl.st.factions.workers = 18;
      ctrl.st.activeUltimatums.workers = { deadlineYear: 2033 };
      ctrl.st.year = 2030;
      ctrl.world.year = 2030;
      renderApp(mockApp, null, null, ctrl.getViewModel(), actions);
      assert.equal(alertCalls.length, 1, 'New urgent minister shake must fire advisor_alert once');
      assert.ok(alertCalls[0].includes('broker'));

      // Next year tick while SAME urgent alert stays shaking -> must NOT re-fire!
      ctrl.st.year = 2031;
      ctrl.world.year = 2031;
      renderApp(mockApp, null, null, ctrl.getViewModel(), actions);
      assert.equal(alertCalls.length, 1, 'Continuing same shake across tick must NOT spam advisor_alert');

      // Live #btn-sfx & swiss cooldown badge patching
      ctrl.sfxEnabled = false;
      renderApp(mockApp, null, null, ctrl.getViewModel(), actions);
      assert.equal(sfxBtnNode.getAttribute('aria-pressed'), 'false');
      assert.equal(sfxBtnNode.textContent, t('ui.theme_sfx_off'));
      assert.equal(swissBtnNode.getAttribute('data-block-reason'), 'swiss_cooldown');
      assert.equal(swissCdNode.hidden, false);
      assert.equal(swissCdNode.textContent, t('policy.swiss_cooldown_badge', { years: 1 }));

      // Open broker popover -> verify cooldown pill, advisor.swiss_cooldown reason, leak_prob tradeoff & dissent
      const clickHandler = listeners.get('click');
      assert.ok(typeof clickHandler === 'function');
      clickHandler({ target: brokerCardNode });
      assert.ok(uiClickCount >= 1);
      assert.ok(popoverNode.innerHTML.includes('data-advisor-cooldown="1"'));
      assert.ok(popoverNode.innerHTML.includes(t('advisor.swiss_cooldown', { years: 1 })));
      assert.ok(popoverNode.innerHTML.includes('data-advisor-tradeoffs="1"'));
      assert.ok(popoverNode.innerHTML.includes('data-tradeoff-kind="leak_prob"'));
      assert.ok(popoverNode.innerHTML.includes('data-advisor-dissent-role='));
      assert.equal(popoverNode.innerHTML.includes('{role}'), false);
      assert.equal(popoverNode.innerHTML.includes('{synergy}'), false);
      assert.equal(popoverNode.innerHTML.includes('{faction}'), false);

      // Open finance popover with policy tension -> verify tradeoffs & dissent resolved cleanly
      ctrl.st.policies.budgetFocus = 'welfare';
      ctrl.st.policies.diploStance = 'open_trade';
      ctrl.st.treasury = 5;
      ctrl.st.cumulativeDebt = 90;
      renderApp(mockApp, null, null, ctrl.getViewModel(), actions);
      clickHandler({ target: financeCardNode });
      assert.ok(popoverNode.innerHTML.includes('data-advisor-tradeoffs="1"'));
      assert.ok(popoverNode.innerHTML.includes(t('advisor.tradeoff_label')));
      assert.equal(popoverNode.innerHTML.includes('synergy.'), false);
      assert.equal(popoverNode.innerHTML.includes('faction.'), false);

      assert.equal(html.includes('advisor.tradeoff.'), false);
      assert.equal(html.includes('advisor.dissent.'), false);
      assert.equal(html.includes('policy.synergy_badge.'), false);
      assert.equal(html.includes('tech.badge.'), false);
      resetHudFx(mockApp);
    } finally {
      await setLang('zh-CN');
    }
  });

  it('6. wires allied_rd_pact tech discount, UBI legislation, secret project rush, named wonder turning points, and stale Swiss hover guard', async () => {
    await initI18n('en');
    const { TECH_TRACKS } = await import('../js/data/techs.js');
    const { UBI_POLICY_COST, RUSH_PROJECT_COST, getTechUpgradeCost } = await import('../js/engine/sim.js');
    try {
      const ctrl = new GameController({
        timerApi: createFakeTimers().api,
        storage: createMemStorage(),
        rngSeed: 202688,
      });
      ctrl.startGame('USA');
      ctrl.stopLoop();
      ctrl.st.year = 2040;
      ctrl.world.year = 2040;
      ctrl.st.tech = 140;
      ctrl.st.pc = 10;

      // 1) allied_rd_pact -20% tech cost discount in GameController.upgradeTechTrack & rendered HTML
      ctrl.st.policies.diploStance = 'ally_bloc';
      ctrl.st.policies.budgetFocus = 'tech_gamble';
      ctrl.st.techLevels.fusion = 1;
      const baseCost = TECH_TRACKS.fusion.treasuryCostByLevel[1];
      const discCost = getTechUpgradeCost(ctrl.st, 'fusion');
      assert.equal(discCost, Math.max(1, Math.round(baseCost * 0.8)));
      assert.ok(discCost < baseCost);
      ctrl.st.treasury = discCost;
      const esc = (s) => String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
      const discHtml = renderScreenHtml('game', ctrl.getViewModel());
      assert.ok(discHtml.includes('data-tech-discount="20"'));
      assert.ok(discHtml.includes(esc(t('policy.tech_discount_badge', { pct: 20 }))));
      const upgRes = ctrl.upgradeTechTrack('fusion');
      assert.equal(upgRes.ok, true);
      assert.equal(upgRes.cost, discCost);
      assert.equal(ctrl.st.treasury, 0);

      // 2) UBI legislation controller + popover HTML (hidden before robotics Lv.2, visible at Lv.2, enacted after)
      ctrl.st.techLevels.robotics = 1;
      ctrl.st.treasury = 100;
      ctrl.st.pc = 10;
      const ubiLockedRes = ctrl.enactUbi();
      assert.equal(ubiLockedRes.ok, false);
      assert.equal(ubiLockedRes.reason, 'tech_locked');
      assert.match(renderScreenHtml('game', ctrl.getViewModel()), /data-hud="ubi-action-row" hidden/);

      ctrl.st.techLevels.robotics = 2;
      ctrl.st.welfareUbiStreak = 1;
      const ubiReadyHtml = renderScreenHtml('game', ctrl.getViewModel());
      assert.ok(ubiReadyHtml.includes('data-action="enact-ubi"'));
      assert.ok(ubiReadyHtml.includes(esc(t('policy.action.enact_ubi'))));
      assert.ok(ubiReadyHtml.includes(esc(t('policy.action.cost_pc_treasury', { pc: UBI_POLICY_COST.pc, treasury: UBI_POLICY_COST.treasury }))));
      assert.ok(ubiReadyHtml.includes(esc(t('policy.action.ubi_welfare_hint', { cur: 1, need: 3 }))));

      const ubiOk = ctrl.enactUbi();
      assert.equal(ubiOk.ok, true);
      assert.equal(ctrl.st.flags.has('ubi'), true);
      assert.equal(ctrl.st.pc, 10 - UBI_POLICY_COST.pc);
      assert.equal(ctrl.st.treasury, 100 - UBI_POLICY_COST.treasury);
      assert.equal(ctrl.lastActionMeta.toastKey, 'policy.action.ubi_done_toast');
      assert.equal(resolveUbiActionMessage(ubiOk, ctrl.st), t('policy.action.ubi_done_toast'));

      const ubiDup = ctrl.enactUbi();
      assert.equal(ubiDup.ok, false);
      assert.equal(ubiDup.reason, 'already_enacted');
      assert.equal(ctrl.lastActionMeta.reasonKey, 'hud.reason_already_enacted');
      assert.equal(resolveUbiActionMessage(ubiDup, ctrl.st), t('hud.reason_already_enacted'));
      const ubiDoneHtml = renderScreenHtml('game', ctrl.getViewModel());
      assert.match(ubiDoneHtml, /data-action="enact-ubi"[^>]*data-ubi-enacted="true"[^>]*aria-disabled="true"/);
      assert.ok(ubiDoneHtml.includes(esc(t('policy.action.ubi_enacted'))));

      // 3) Secret project acceleration controller + cooldown badge + completion
      ctrl.st.policies.secretProject = 'none';
      const noProjRes = ctrl.accelerateSecretProject();
      assert.equal(noProjRes.ok, false);
      assert.equal(noProjRes.reason, 'no_active_project');
      assert.equal(ctrl.lastActionMeta.reasonKey, 'hud.reason_no_active_project');
      assert.equal(resolveRushActionMessage(noProjRes, ctrl.st), t('hud.reason_no_active_project'));

      ctrl.st.policies.secretProject = 'space_elevator';
      ctrl.st.secretProgress = 20;
      ctrl.st.pc = 10;
      ctrl.st.treasury = 120;
      const rushReadyHtml = renderScreenHtml('game', ctrl.getViewModel());
      assert.ok(rushReadyHtml.includes('data-action="rush-project"'));
      assert.ok(rushReadyHtml.includes(esc(t('policy.action.rush_project', { years: RUSH_PROJECT_COST.progressYears }))));
      assert.ok(rushReadyHtml.includes(esc(t('policy.action.cost_pc_treasury', { pc: RUSH_PROJECT_COST.pc, treasury: RUSH_PROJECT_COST.treasury }))));

      const rushOk = ctrl.accelerateSecretProject();
      assert.equal(rushOk.ok, true);
      assert.equal(rushOk.completed, false);
      assert.ok(ctrl.st.secretProgress > 20);
      assert.equal(ctrl.st.rushCooldownUntil, 2042);
      assert.equal(ctrl.lastActionMeta.toastKey, 'policy.action.rush_done_toast');
      assert.equal(resolveRushActionMessage(rushOk, ctrl.st), t('policy.action.rush_done_toast', { years: RUSH_PROJECT_COST.progressYears }));

      const rushCd = ctrl.accelerateSecretProject();
      assert.equal(rushCd.ok, false);
      assert.equal(rushCd.reason, 'rush_cooldown');
      assert.equal(rushCd.cooldownRemaining, 2);
      assert.equal(ctrl.lastActionMeta.reasonKey, 'hud.reason_rush_cooldown');
      assert.equal(resolveRushActionMessage(rushCd, ctrl.st), t('hud.reason_rush_cooldown', { years: 2 }));
      const rushCdHtml = renderScreenHtml('game', ctrl.getViewModel());
      assert.match(rushCdHtml, /data-action="rush-project"[^>]*aria-disabled="true" data-block-reason="rush_cooldown"/);
      assert.ok(rushCdHtml.includes(esc(t('policy.action.rush_cooldown_badge', { years: 2 }))));

      // Complete project on rush past 100%
      ctrl.st.year = 2042;
      ctrl.world.year = 2042;
      ctrl.st.secretProgress = 95;
      ctrl.st.pc = 10;
      ctrl.st.treasury = 100;
      const rushFinish = ctrl.accelerateSecretProject();
      assert.equal(rushFinish.ok, true);
      assert.equal(rushFinish.completed, true);
      assert.equal(ctrl.st.wonders.has('space_elevator'), true);
      assert.equal(ctrl.st.policies.secretProject, 'none');

      // 4) Named wonder turning point renders localized project name via projectKey on end screen
      const endHtml = renderScreenHtml('end', {
        st: { ...ctrl.st, year: 2100 },
        world: ctrl.world,
        ending: evaluateEnding({ ...ctrl.st, year: 2100 }, ctrl.world),
        peers: [],
      });
      assert.ok(endHtml.includes('data-tp-kind="secret_project_complete"'));
      assert.ok(
        endHtml.includes(esc(t('review.tp.secret_project_complete_named', {
          year: 2042,
          project: t('policy.secretProject.space_elevator'),
        }))),
      );

      // 5) Live patchQuickPolicyPanel syncs UBI + rush rows & stale Swiss hover guard skips overwritten target
      const attrsOf = (map = {}) => ({
        _attrs: { ...map },
        dataset: {},
        className: '',
        textContent: '',
        innerHTML: '',
        hidden: false,
        style: { setProperty() {}, getPropertyValue: () => '' },
        classList: {
          _s: new Set(),
          toggle(c, force) {
            if (force === undefined) {
              if (this._s.has(c)) this._s.delete(c);
              else this._s.add(c);
            } else if (force) this._s.add(c);
            else this._s.delete(c);
          },
          add(c) { this._s.add(c); },
          remove(c) { this._s.delete(c); },
          contains(c) { return this._s.has(c); },
        },
        getAttribute(k) { return Object.prototype.hasOwnProperty.call(this._attrs, k) ? this._attrs[k] : null; },
        setAttribute(k, v) { this._attrs[k] = String(v); },
        removeAttribute(k) { delete this._attrs[k]; },
        querySelector() { return null; },
        querySelectorAll() { return []; },
        closest() { return null; },
        contains() { return false; },
      });
      const screenGameNode = attrsOf({ class: 'screen-game' });
      const ubiRowNode = attrsOf({ 'data-hud': 'ubi-action-row' });
      const rushRowNode = attrsOf({ 'data-hud': 'secret-rush-row' });
      const swissBtnNode = attrsOf({ 'data-action': 'spend-swiss', 'aria-disabled': 'true' });
      swissBtnNode.closest = (sel) => (sel.includes('spend-swiss') ? swissBtnNode : null);
      const otherBtnNode = attrsOf({ 'data-upgrade-tech': 'ai', 'aria-disabled': 'true' });
      otherBtnNode.dataset.upgradeTech = 'ai';
      otherBtnNode.closest = (sel) => (sel.includes('data-upgrade-tech') ? otherBtnNode : null);
      const reasonNode = attrsOf({ class: 'official-bubble__reason' });
      reasonNode.textContent = 'OTHER_REASON';
      const hudFxRoot = attrsOf({ id: 'hud-fx-root' });
      hudFxRoot.querySelector = (sel) => (sel === '.official-bubble__reason' ? reasonNode : null);
      const listeners = new Map();
      const mockDoc = {
        body: attrsOf({}),
        createElement: (tag) => attrsOf({ tag }),
        getElementById: (id) => (id === 'hud-fx-root' ? hudFxRoot : null),
        addEventListener() {},
        removeEventListener() {},
      };
      const mockApp = {
        ownerDocument: mockDoc,
        _html: '',
        set innerHTML(v) {
          this._html = String(v);
          const m = this._html.match(/data-run-key="([^"]+)"/);
          if (m) screenGameNode.setAttribute('data-run-key', m[1]);
        },
        get innerHTML() { return this._html; },
        addEventListener(type, fn) { listeners.set(type, fn); },
        removeEventListener(type) { listeners.delete(type); },
        querySelector(sel) {
          if (sel === '.screen-game') return screenGameNode.getAttribute('data-run-key') ? screenGameNode : null;
          if (sel === '[data-hud="ubi-action-row"]') return ubiRowNode;
          if (sel === '[data-hud="secret-rush-row"]') return rushRowNode;
          return null;
        },
        querySelectorAll() { return []; },
      };

      ctrl.st.swissCooldownUntil = 2044;
      ctrl.st.policies.secretProject = 'ai_overlord';
      ctrl.st.secretProgress = 40;
      renderApp(mockApp, null, null, ctrl.getViewModel(), {});
      // Trigger live patch pass
      ctrl.st.rushCooldownUntil = 2043;
      renderApp(mockApp, null, null, ctrl.getViewModel(), {});
      assert.equal(ubiRowNode.hidden, false);
      assert.ok(ubiRowNode.innerHTML.includes('data-ubi-enacted="true"'));
      assert.ok(rushRowNode.innerHTML.includes('data-action="rush-project"'));
      assert.ok(rushRowNode.innerHTML.includes(esc(t('policy.action.rush_cooldown_badge', { years: 1 }))));

      // Hover disabled Swiss button, then immediately hover a different disabled control before 95ms fires
      const overHandler = listeners.get('pointerover');
      assert.equal(typeof overHandler, 'function');
      const prevSetTimeout = globalThis.setTimeout;
      const queued = [];
      globalThis.setTimeout = (fn, ms) => {
        const id = queued.length + 1;
        queued.push({ id, fn, ms });
        return id;
      };
      try {
        overHandler({ target: swissBtnNode, pointerType: 'mouse' });
        overHandler({ target: otherBtnNode, pointerType: 'mouse' });
        for (const item of queued) {
          if (item.ms === 95) item.fn();
        }
      } finally {
        globalThis.setTimeout = prevSetTimeout;
      }
      assert.equal(reasonNode.textContent, 'OTHER_REASON', 'Stale 95ms Swiss patch must not overwrite another control reason');

      resetHudFx(mockApp);
    } finally {
      await setLang('zh-CN');
    }
  });
});
