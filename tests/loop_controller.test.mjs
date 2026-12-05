import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { BOTTOM_50_POP_ISO3, evaluateEnding } from '../js/data/endings.js';
import { initI18n, setLang } from '../js/i18n/index.js';
import { createCountryState, addInertia, stepCountryYear } from '../js/engine/sim.js';
import { createWorldState, stepWorldYear, refreshRankings } from '../js/engine/world_sim.js';
import { createPeers } from '../js/engine/peers.js';
import { computeOfficialMoods, computePublicMoodGrid } from '../js/engine/mood.js';

import { GameController, openWorldMapWithPause, BASE_YEAR_INTERVAL_MS } from '../js/main.js';
import {
  renderOfficialWithMood,
  renderPublicMoodGrid10x10,
  renderCabinetMoodStrip,
} from '../js/ui/mood_view.js';
import { getSceneStage, renderSceneBannerSVG } from '../js/ui/scene_banner.js';
import { renderNationWheelSVG } from '../js/ui/nation_wheel.js';
import { drawWorldMapCanvas, openWorldMapModal, buildWorldMapModel } from '../js/ui/world_map.js';
import { buildPosterCanvas } from '../js/ui/poster.js';
import { renderScreenHtml, showPeerArchiveModal } from '../js/ui/render.js';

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
