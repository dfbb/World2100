import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as i18n from '../js/i18n/index.js';
import { buildPolicyBriefModel, buildSwissBriefModel } from '../js/ui/policy_brief.js';
import {
  computeYearProgressPct,
  getRollDurationMs,
  interpolateRollValue,
  resolveDeltaPolarity,
  shouldEmitCombatFloat,
  createTouchArmState,
  ensureHudFxStage,
  resetHudFx,
  syncGameHudFx,
  showOfficialBubble,
  schedulePreviewBubble,
  scheduleHidePreviewBubble,
  hideOfficialBubble,
  emitAnchorWarnFloat,
  animateEndEntrance,
} from '../js/ui/hud_fx.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function createStubDom({ vw = 1440, vh = 900 } = {}) {
  const win = { innerWidth: vw, innerHeight: vh };
  const byId = new Map();

  const makeClassList = (el) => {
    const set = new Set();
    const syncClassName = () => {
      el._className = [...set].join(' ');
    };
    return {
      add: (...cls) => {
        cls.filter(Boolean).forEach((c) => set.add(c));
        syncClassName();
      },
      remove: (...cls) => {
        cls.forEach((c) => set.delete(c));
        syncClassName();
      },
      contains: (c) => set.has(c),
      toArray: () => [...set],
      _syncFromString(str) {
        set.clear();
        String(str || '').split(/\s+/).filter(Boolean).forEach((c) => set.add(c));
      },
    };
  };

  const makeStyle = () => {
    const props = new Map();
    return {
      setProperty(k, v) { props.set(k, String(v)); },
      getPropertyValue(k) { return props.get(k) || ''; },
      removeProperty(k) { props.delete(k); },
    };
  };

  const doc = {
    defaultView: win,
    documentElement: null,
    body: null,
    getElementById(id) {
      return byId.get(id) || null;
    },
    createElement(tag) {
      return makeElement(tag);
    },
    querySelector(sel) {
      return doc.body?.querySelector(sel) || null;
    },
    querySelectorAll(sel) {
      return doc.body?.querySelectorAll(sel) || [];
    },
  };

  const matchesSelector = (el, sel) => {
    const trimmed = sel.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('#')) {
      return el.id === trimmed.slice(1);
    }
    const parts = trimmed.split(/\s+/);
    if (parts.length > 1) {
      return matchesSimple(el, parts[parts.length - 1]);
    }
    return matchesSimple(el, trimmed);
  };

  const matchesSimple = (el, s) => {
    let rest = s;
    const tagMatch = rest.match(/^[a-zA-Z0-9_-]+/);
    if (tagMatch) {
      if (el.tagName !== tagMatch[0].toUpperCase()) return false;
      rest = rest.slice(tagMatch[0].length);
    }
    const idMatch = rest.match(/#([a-zA-Z0-9_-]+)/);
    if (idMatch) {
      if (el.id !== idMatch[1]) return false;
      rest = rest.replace(idMatch[0], '');
    }
    const classMatches = [...rest.matchAll(/\.([a-zA-Z0-9_-]+)/g)];
    for (const m of classMatches) {
      if (!el.classList.contains(m[1])) return false;
      rest = rest.replace(m[0], '');
    }
    const attrMatches = [...rest.matchAll(/\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]/g)];
    for (const m of attrMatches) {
      const attrName = m[1];
      const attrVal = m[2];
      const actual = el.getAttribute(attrName);
      if (actual === null) return false;
      if (attrVal !== undefined && actual !== attrVal) return false;
    }
    return true;
  };

  const collectAll = (root, sel, out = []) => {
    for (const child of root.children || []) {
      if (matchesSelector(child, sel)) out.push(child);
      collectAll(child, sel, out);
    }
    return out;
  };

  const makeElement = (tagName = 'div') => {
    const el = {
      tagName: String(tagName).toUpperCase(),
      ownerDocument: doc,
      _id: '',
      _className: '',
      classList: null,
      style: makeStyle(),
      dataset: {},
      attributes: {},
      children: [],
      parentNode: null,
      textContent: '',
      _innerHTML: '',
      dir: '',
      open: false,
      _rect: { left: 100, top: 100, width: 80, height: 24, right: 180, bottom: 124 },
      get id() { return this._id; },
      set id(val) {
        if (this._id && byId.get(this._id) === this) byId.delete(this._id);
        this._id = String(val || '');
        if (this._id) byId.set(this._id, this);
        this.attributes.id = this._id;
      },
      get className() { return this._className; },
      set className(val) {
        this._className = String(val || '');
        this.classList._syncFromString(this._className);
        this.attributes.class = this._className;
      },
      get innerHTML() { return this._innerHTML; },
      set innerHTML(val) { this._innerHTML = String(val || ''); },
      setAttribute(name, val) {
        const str = String(val);
        this.attributes[name] = str;
        if (name === 'id') this.id = str;
        if (name === 'class') this.className = str;
        if (name === 'dir') this.dir = str;
        if (name.startsWith('data-')) {
          const camel = name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          this.dataset[camel] = str;
        }
      },
      getAttribute(name) {
        return Object.hasOwn(this.attributes, name) ? this.attributes[name] : null;
      },
      appendChild(child) {
        if (child.parentNode && Array.isArray(child.parentNode.children)) {
          const oldIdx = child.parentNode.children.indexOf(child);
          if (oldIdx >= 0) child.parentNode.children.splice(oldIdx, 1);
        }
        child.parentNode = this;
        this.children.push(child);
        return child;
      },
      insertBefore(newNode, refNode) {
        if (!refNode) return this.appendChild(newNode);
        if (newNode.parentNode && Array.isArray(newNode.parentNode.children)) {
          const oldIdx = newNode.parentNode.children.indexOf(newNode);
          if (oldIdx >= 0) newNode.parentNode.children.splice(oldIdx, 1);
        }
        const idx = this.children.indexOf(refNode);
        newNode.parentNode = this;
        if (idx >= 0) {
          this.children.splice(idx, 0, newNode);
        } else {
          this.children.push(newNode);
        }
        return newNode;
      },
      remove() {
        if (this.parentNode && Array.isArray(this.parentNode.children)) {
          const idx = this.parentNode.children.indexOf(this);
          if (idx >= 0) this.parentNode.children.splice(idx, 1);
          this.parentNode = null;
        }
      },
      querySelector(sel) {
        return collectAll(this, sel)[0] || null;
      },
      querySelectorAll(sel) {
        return collectAll(this, sel);
      },
      closest(sel) {
        let cur = this;
        while (cur) {
          if (matchesSelector(cur, sel)) return cur;
          cur = cur.parentNode;
        }
        return null;
      },
      getBoundingClientRect() {
        return { ...this._rect };
      },
    };
    el.classList = makeClassList(el);
    return el;
  };

  doc.documentElement = makeElement('html');
  doc.body = makeElement('body');
  doc.documentElement.appendChild(doc.body);

  const appEl = makeElement('div');
  appEl.id = 'app';
  const modalRoot = makeElement('div');
  modalRoot.id = 'modal-root';
  const fxRoot = makeElement('div');
  fxRoot.id = 'fx-root';
  fxRoot.setAttribute('aria-hidden', 'true');
  doc.body.appendChild(appEl);
  doc.body.appendChild(modalRoot);
  doc.body.appendChild(fxRoot);

  return { doc, win, appEl, modalRoot, fxRoot, makeElement };
}

function makeGameVm(overrides = {}) {
  const st = {
    iso3: 'CHN',
    iso2: 'CN',
    culture: 'sinic',
    year: 2004,
    gdp: 4e12,
    gdpPpp: 12000,
    pop: 1.3e9,
    le: 73,
    treasury: 100,
    pc: 8,
    swissFund: 16,
    cumulativeDebt: 0,
    bankruptCount: 0,
    secretLedger: [],
    secretProgress: 0,
    economy: 55,
    happiness: 52,
    liberty: 45,
    stability: 60,
    tech: 48,
    military: 58,
    prestige: 54,
    ecology: 42,
    powerRank: 4,
    prosperityRank: 40,
    policies: {
      budgetFocus: 'balanced',
      diploStance: 'neutral',
      regimeTrack: 'parliament',
      secretProject: 'none',
    },
    techLevels: { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 },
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
    historyLog: [],
    ...(overrides.st || {}),
  };

  const world = {
    year: st.year,
    doomsdayClock: 15,
    powerRankMap: { [st.iso3]: st.powerRank },
    prosperityRankMap: { [st.iso3]: st.prosperityRank },
    nations: { [st.iso3]: { status: 'active' }, USA: { status: 'active' } },
    worldLog: [],
    ...(overrides.world || {}),
  };

  const yearClock = {
    year: st.year,
    running: true,
    paused: false,
    waiting: false,
    stepping: false,
    ended: false,
    speed: 1,
    baseProgress: 0,
    startedAt: 1000,
    durationMs: 2500,
    ...(overrides.yearClock || {}),
  };

  return {
    screen: 'game',
    st,
    world,
    peers: overrides.peers || [],
    speed: yearClock.speed,
    paused: yearClock.paused,
    awaitChoice: overrides.awaitChoice ?? false,
    reducedMotion: overrides.reducedMotion ?? false,
    selfStack: overrides.selfStack || [],
    runToken: overrides.runToken ?? 1,
    lastActionMeta: overrides.lastActionMeta || { kind: 'year', seq: 1 },
    yearClock,
  };
}

function attachGameHudNodes(appEl, makeElement, { expandedFactions = false } = {}) {
  const ypWrap = makeElement('div');
  ypWrap.className = 'year-progress';
  ypWrap.setAttribute('data-hud', 'year-progress');
  const ypFill = makeElement('div');
  ypFill.className = 'year-progress__fill';
  ypFill.setAttribute('data-hud', 'year-progress-fill');
  const ypStatus = makeElement('span');
  ypStatus.setAttribute('data-hud', 'year-progress-status');
  const ypYear = makeElement('bdi');
  ypYear.setAttribute('data-num-key', 'barYear');
  ypYear.setAttribute('data-num-fmt', 'int');
  ypWrap.appendChild(ypYear);
  ypWrap.appendChild(ypStatus);
  ypWrap.appendChild(ypFill);
  appEl.appendChild(ypWrap);

  const keys = [
    ['year', 'int'],
    ['powerRank', 'rank'],
    ['prosperityRank', 'rank'],
    ['gdp', 'compact_usd'],
    ['gdpPpp', 'compact_usd'],
    ['pop', 'compact'],
    ['le', 'int'],
    ['treasury', 'int'],
    ['pc', 'int'],
    ['swissFund', 'int'],
    ['debtRatio', 'pct'],
    ['bankruptCount', 'int'],
    ['doomsdayClock', 'int'],
    ['economy', 'int'],
    ['happiness', 'int'],
    ['liberty', 'int'],
    ['stability', 'int'],
    ['tech', 'int'],
    ['military', 'int'],
    ['prestige', 'int'],
    ['ecology', 'int'],
  ];

  const nodes = {};
  let yPos = 80;
  for (const [k, fmt] of keys) {
    const el = makeElement('bdi');
    el.setAttribute('data-num-key', k);
    el.setAttribute('data-num-fmt', fmt);
    el._rect = { left: 160, top: yPos, width: 70, height: 22, right: 230, bottom: yPos + 22 };
    yPos += 28;
    appEl.appendChild(el);
    nodes[k] = el;
  }

  const facCollapse = makeElement('details');
  facCollapse.className = 'factions-collapse';
  facCollapse.open = expandedFactions;
  for (const f of ['capitalists', 'workers', 'hawks', 'scholars', 'tradition', 'accel', 'nationalists', 'globalists']) {
    const fEl = makeElement('bdi');
    fEl.setAttribute('data-num-key', `faction:${f}`);
    fEl.setAttribute('data-num-fmt', 'int');
    fEl._rect = expandedFactions
      ? { left: 140, top: 320, width: 40, height: 18, right: 180, bottom: 338 }
      : { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
    facCollapse.appendChild(fEl);
  }
  appEl.appendChild(facCollapse);

  for (const pairId of ['capitalists_workers', 'hawks_scholars', 'tradition_accel', 'nationalists_globalists']) {
    const pEl = makeElement('span');
    pEl.className = 'pill-badge';
    pEl.setAttribute('data-pair', pairId);
    pEl._rect = { left: 120, top: 450, width: 90, height: 20, right: 210, bottom: 470 };
    appEl.appendChild(pEl);
  }

  return { ypWrap, ypFill, ypStatus, nodes };
}

describe('hud_fx.js pure helpers', () => {
  it('computeYearProgressPct handles paused, resumed midpoint interpolation, ended, and waiting states', () => {
    assert.equal(computeYearProgressPct(null, 1000), 0);

    // Paused preserves baseProgress * 100
    assert.equal(
      computeYearProgressPct({ running: false, paused: true, baseProgress: 0.5, startedAt: null, durationMs: 2500 }, 2000),
      50,
    );

    // Resumed halfway through remaining tick interpolates 50 -> 75
    assert.equal(
      computeYearProgressPct({ running: true, paused: false, baseProgress: 0.5, startedAt: 5000, durationMs: 2500 }, 6250),
      75,
    );

    // Ended clamps to 100
    assert.equal(
      computeYearProgressPct({ running: false, ended: true, baseProgress: 0.2 }, 9999),
      100,
    );

    // Waiting after rollover returns 0
    assert.equal(
      computeYearProgressPct({ running: false, waiting: true, baseProgress: 0 }, 9999),
      0,
    );
    assert.equal(
      computeYearProgressPct({ running: true, waiting: true, baseProgress: 0.5, startedAt: 5000, durationMs: 2500 }, 6250),
      0,
    );

    // Clamps overflow to 100
    assert.equal(
      computeYearProgressPct({ running: true, baseProgress: 0.5, startedAt: 5000, durationMs: 2500 }, 12000),
      100,
    );

    // Null or missing startedAt while running falls back to baseProgress * 100 instead of Number(null) === 0
    assert.equal(
      computeYearProgressPct({ running: true, baseProgress: 0.4, startedAt: null, durationMs: 2500 }, 10000),
      40,
    );
    assert.equal(
      computeYearProgressPct({ running: true, baseProgress: 0.4, startedAt: undefined, durationMs: 2500 }, 10000),
      40,
    );
  });

  it('interpolateRollValue steps monotonically with zero decimals for small integers and interpolates compact floats smoothly', () => {
    const steps = [];
    for (let i = 0; i <= 20; i += 1) {
      const val = interpolateRollValue(12, 10, i / 20, { isCompact: false });
      assert.equal(Number.isInteger(val), true, `Expected integer at p=${i / 20}, got ${val}`);
      assert.ok(val >= 10 && val <= 12);
      steps.push(val);
    }
    assert.equal(steps[0], 12);
    assert.equal(steps[steps.length - 1], 10);
    assert.ok(steps.includes(11), 'Expected integer step through 11');
    for (let i = 1; i < steps.length; i += 1) {
      assert.ok(steps[i] <= steps[i - 1], `Expected monotonic decrease: ${steps[i - 1]} -> ${steps[i]}`);
    }

    const midCompact = interpolateRollValue(1e12, 2e12, 0.5, { isCompact: true });
    assert.ok(midCompact > 1.5e12 && midCompact < 2e12, `Expected easeOutCubic compact midpoint, got ${midCompact}`);
  });

  it('getRollDurationMs returns 0 on reducedMotion/stepping and shrinks monotonically across 1x -> 2x -> 4x -> 8x (=== 110)', () => {
    assert.equal(getRollDurationMs(10, { speed: 1, reducedMotion: true }), 0);
    assert.equal(getRollDurationMs(10, { speed: 1, stepping: true }), 0);
    assert.equal(getRollDurationMs(10, { isEnd: true, reducedMotion: false, stepping: false }), 550);

    for (const delta of [1, 5, 25]) {
      const d1 = getRollDurationMs(delta, { speed: 1 });
      const d2 = getRollDurationMs(delta, { speed: 2 });
      const d4 = getRollDurationMs(delta, { speed: 4 });
      const d8 = getRollDurationMs(delta, { speed: 8 });
      assert.ok(d1 > d2, `Expected 1x (${d1}) > 2x (${d2})`);
      assert.ok(d2 > d4, `Expected 2x (${d2}) > 4x (${d4})`);
      assert.ok(d4 > d8, `Expected 4x (${d4}) > 8x (${d8})`);
      assert.equal(d8, 110);
    }

    const dAction = getRollDurationMs(4, { isAction: true, speed: 1 });
    assert.ok(dAction >= 240 && dAction <= 420);
  });

  it('resolveDeltaPolarity handles standard, cost-action, and inverse metrics accurately', () => {
    assert.equal(resolveDeltaPolarity('treasury', 5, { isCostAction: false }), 'pos');
    assert.equal(resolveDeltaPolarity('treasury', -5, { isCostAction: false }), 'neg');
    assert.equal(resolveDeltaPolarity('pc', -2, { isCostAction: true }), 'cost');
    assert.equal(resolveDeltaPolarity('debtRatio', 10, { isCostAction: false }), 'neg');
    assert.equal(resolveDeltaPolarity('debtRatio', -10, { isCostAction: false }), 'pos');
    assert.equal(resolveDeltaPolarity('powerRank', -2, { isCostAction: false }), 'pos');
    assert.equal(resolveDeltaPolarity('powerRank', 3, { isCostAction: false }), 'neg');
    assert.equal(resolveDeltaPolarity('prosperityRank', -1, { isCostAction: false }), 'pos');
    assert.equal(resolveDeltaPolarity('doomsdayClock', 5, { isCostAction: false }), 'neg');
    assert.equal(resolveDeltaPolarity('bankruptCount', 1, { isCostAction: false }), 'neg');
    assert.equal(resolveDeltaPolarity('pc', 0, { warn: true }), 'warn');
  });

  it('shouldEmitCombatFloat enforces suppression flags and exact threshold matrix', () => {
    assert.equal(shouldEmitCombatFloat('treasury', 20, 50, { isAction: true, stepping: true }), false);
    assert.equal(shouldEmitCombatFloat('treasury', 20, 50, { isAction: true, reducedMotion: true }), false);
    assert.equal(shouldEmitCombatFloat('treasury', 20, 50, { isAction: true, awaitChoice: true }), false);

    // Active player actions
    assert.equal(shouldEmitCombatFloat('pc', 1, 0, { isAction: true, speed: 8 }), true);
    assert.equal(shouldEmitCombatFloat('economy', 1, 0, { isAction: true, speed: 8 }), true);
    assert.equal(shouldEmitCombatFloat('gdp', 100, 0.5, { isAction: true, textChanged: true }), true);
    assert.equal(shouldEmitCombatFloat('gdp', 0, 0, { isAction: true, textChanged: false }), false);

    // 1x - 2x year ticks
    assert.equal(shouldEmitCombatFloat('economy', 1, 0, { speed: 1 }), true);
    assert.equal(shouldEmitCombatFloat('faction:capitalists', 2, 0, { speed: 2, expanded: true }), true);
    assert.equal(shouldEmitCombatFloat('faction:capitalists', 2, 0, { speed: 2, expanded: false }), false);
    assert.equal(shouldEmitCombatFloat('faction:capitalists', 3, 0, { speed: 2, expanded: false }), true);
    assert.equal(shouldEmitCombatFloat('gdp', 100, 2, { speed: 1 }), true);
    assert.equal(shouldEmitCombatFloat('gdp', 100, 1.9, { speed: 1 }), false);
    assert.equal(shouldEmitCombatFloat('debtRatio', 5, 5, { speed: 2 }), true);
    assert.equal(shouldEmitCombatFloat('debtRatio', 4, 4, { speed: 2 }), false);

    // 4x year ticks
    assert.equal(shouldEmitCombatFloat('treasury', 1, 0, { speed: 4 }), true);
    assert.equal(shouldEmitCombatFloat('economy', 1, 0, { speed: 4 }), false);
    assert.equal(shouldEmitCombatFloat('economy', 2, 0, { speed: 4 }), true);
    assert.equal(shouldEmitCombatFloat('faction:workers', 3, 0, { speed: 4, expanded: true }), true);
    assert.equal(shouldEmitCombatFloat('faction:workers', 3, 0, { speed: 4, expanded: false }), false);
    assert.equal(shouldEmitCombatFloat('faction:workers', 4, 0, { speed: 4, expanded: false }), true);
    assert.equal(shouldEmitCombatFloat('pop', 100, 4, { speed: 4 }), true);
    assert.equal(shouldEmitCombatFloat('pop', 100, 3.9, { speed: 4 }), false);
    assert.equal(shouldEmitCombatFloat('debtRatio', 8, 8, { speed: 4 }), true);
    assert.equal(shouldEmitCombatFloat('debtRatio', 7, 7, { speed: 4 }), false);

    // 8x year ticks
    assert.equal(shouldEmitCombatFloat('treasury', 2, 0, { speed: 8 }), false);
    assert.equal(shouldEmitCombatFloat('treasury', 3, 0, { speed: 8 }), true);
    assert.equal(shouldEmitCombatFloat('powerRank', 3, 0, { speed: 8 }), true);
    assert.equal(shouldEmitCombatFloat('economy', 3, 0, { speed: 8 }), false);
    assert.equal(shouldEmitCombatFloat('economy', 4, 0, { speed: 8 }), true);
    assert.equal(shouldEmitCombatFloat('faction:hawks', 5, 0, { speed: 8, expanded: true }), false);
    assert.equal(shouldEmitCombatFloat('faction:hawks', 6, 0, { speed: 8, expanded: true }), true);
    assert.equal(shouldEmitCombatFloat('faction:hawks', 7, 0, { speed: 8, expanded: false }), false);
    assert.equal(shouldEmitCombatFloat('faction:hawks', 8, 0, { speed: 8, expanded: false }), true);
    assert.equal(shouldEmitCombatFloat('le', 1, 0, { speed: 8 }), false);
    assert.equal(shouldEmitCombatFloat('le', 2, 0, { speed: 8 }), true);
    assert.equal(shouldEmitCombatFloat('gdpPpp', 100, 6, { speed: 8 }), true);
    assert.equal(shouldEmitCombatFloat('gdpPpp', 100, 5.5, { speed: 8 }), false);
    assert.equal(shouldEmitCombatFloat('debtRatio', 11, 11, { speed: 8 }), false);
    assert.equal(shouldEmitCombatFloat('debtRatio', 12, 12, { speed: 8 }), true);
    assert.equal(shouldEmitCombatFloat('doomsdayClock', 1, 0, { speed: 8 }), false);
    assert.equal(shouldEmitCombatFloat('doomsdayClock', 2, 0, { speed: 8 }), true);
  });

  it('createTouchArmState arms, compares, replaces, and clears IDs', () => {
    const state = createTouchArmState();
    assert.equal(state.getArmedId(), null);
    assert.equal(state.isArmed('budgetFocus:industry'), false);

    state.arm('budgetFocus:industry');
    assert.equal(state.getArmedId(), 'budgetFocus:industry');
    assert.equal(state.isArmed('budgetFocus:industry'), true);
    assert.equal(state.isArmed('budgetFocus:welfare'), false);

    state.arm('budgetFocus:welfare');
    assert.equal(state.getArmedId(), 'budgetFocus:welfare');
    assert.equal(state.isArmed('budgetFocus:industry'), false);
    assert.equal(state.isArmed('budgetFocus:welfare'), true);

    state.clear();
    assert.equal(state.getArmedId(), null);
    assert.equal(state.isArmed('budgetFocus:welfare'), false);
  });
});

describe('hud_fx.js DOM overlay, RTL isolation, caps, reset & handoff', () => {
  it('mounts #hud-fx-root before #modal-root without aria-hidden, sets dir="ltr" stage and dir="rtl" floats/bubbles in Arabic', async () => {
    await i18n.initI18n('ar');
    const { doc, appEl, modalRoot, makeElement } = createStubDom({ vw: 1440, vh: 900 });

    const stageRes = ensureHudFxStage(doc, modalRoot);
    assert.ok(stageRes?.root);
    assert.ok(stageRes?.stage);
    assert.equal(stageRes.root.id, 'hud-fx-root');
    assert.equal(stageRes.root.getAttribute('aria-hidden'), null, '#hud-fx-root must NOT have aria-hidden');
    assert.equal(stageRes.stage.getAttribute('dir'), 'ltr');

    const siblings = doc.body.children;
    assert.ok(siblings.indexOf(stageRes.root) < siblings.indexOf(modalRoot), '#hud-fx-root must precede #modal-root');

    attachGameHudNodes(appEl, makeElement);

    // Desktop RTL official card on physical left side
    const card = makeElement('div');
    card.className = 'official-card';
    card.setAttribute('data-role', 'finance');
    card._rect = { left: 20, top: 180, width: 260, height: 110, right: 280, bottom: 290 };
    appEl.appendChild(card);

    const anchorBtn = makeElement('button');
    anchorBtn._rect = { left: 600, top: 380, width: 120, height: 36, right: 720, bottom: 416 };
    appEl.appendChild(anchorBtn);

    const vm1 = makeGameVm({ st: { iso3: 'EGY', iso2: 'EG', culture: 'arab-core', treasury: 100, pc: 8 } });
    const model = buildPolicyBriefModel(vm1.st, 'budgetFocus', 'industry');
    showOfficialBubble(appEl, modalRoot, model, 'preview', anchorBtn, vm1);

    const bubble = stageRes.stage.querySelector('.official-bubble');
    assert.ok(bubble, 'Expected official bubble inside .hud-fx-stage');
    assert.equal(bubble.getAttribute('role'), 'status');
    assert.equal(bubble.getAttribute('aria-live'), 'polite');
    assert.equal(bubble.getAttribute('dir'), 'rtl');
    assert.equal(bubble.getAttribute('data-arrow'), 'inline-start');
    assert.ok(bubble._innerHTML.includes('class="official-bubble__inner" dir="rtl"'), 'Bubble inner wrapper must isolate RTL content direction');
    assert.equal(bubble.style.getPropertyValue('position'), 'absolute', 'Bubble must position relative to .hud-fx-stage[dir="ltr"], never fixed viewport');
    assert.equal(card.classList.contains('is-speaking'), true);
    assert.equal(bubble._innerHTML.includes('official-bubble__portrait'), false, 'Desktop anchored bubble should not render mini-portrait');

    // Verify transform lies inline-start (physical right of RTL card) and within [8, 1440-w-8]
    const mBubble = bubble.style.getPropertyValue('transform').match(/translate3d\(([^,]+)px,\s*([^,]+)px/);
    assert.ok(mBubble);
    const bx = Number(mBubble[1]);
    assert.ok(bx >= 280, `In Arabic RTL, anchored bubble should appear to right of left-column card (${bx} >= 280)`);

    // Combat float under Arabic RTL has aria-hidden="true", dir="rtl", and inner RTL bdi wrapper
    emitAnchorWarnFloat(appEl, modalRoot, '[data-num-key="pc"]', '! PC', 'ar');
    const floats = stageRes.stage.querySelectorAll('.combat-float');
    assert.equal(floats.length, 1);
    assert.equal(floats[0].getAttribute('aria-hidden'), 'true');
    assert.equal(floats[0].getAttribute('dir'), 'rtl');
    assert.ok(floats[0]._innerHTML.includes('<bdi dir="rtl">'), 'Combat float must wrap content in <bdi dir="rtl">');
    assert.equal(floats[0].style.getPropertyValue('position'), 'absolute', 'Combat float must position relative to .hud-fx-stage[dir="ltr"], never fixed viewport');

    // CSS shell isolates positioning direction to ltr while inner layout stays RTL
    const mainCss = fs.readFileSync(path.join(ROOT, 'css/main.css'), 'utf8');
    assert.match(mainCss, /\.hud-fx-stage\s*>\s*\.official-bubble,\s*\.hud-fx-stage\s*>\s*\.combat-float\s*\{\s*direction:\s*ltr;/);
    assert.match(mainCss, /\.official-bubble\[data-arrow="inline-start"\]::after\s*\{/);

    // Narrow viewport (<= 1120px) falls back to 36x48 3:4 mini-portrait floating bubble
    const narrow = createStubDom({ vw: 390, vh: 844 });
    const narrowCard = narrow.makeElement('div');
    narrowCard.className = 'official-card';
    narrowCard.setAttribute('data-role', 'finance');
    narrowCard._rect = { left: 20, top: 900, width: 200, height: 100, right: 220, bottom: 1000 };
    narrow.appEl.appendChild(narrowCard);
    const narrowBtn = narrow.makeElement('button');
    narrowBtn._rect = { left: 100, top: 300, width: 100, height: 36, right: 200, bottom: 336 };
    narrow.appEl.appendChild(narrowBtn);

    showOfficialBubble(narrow.appEl, narrow.modalRoot, model, 'preview', narrowBtn, vm1);
    const narrowStage = narrow.doc.getElementById('hud-fx-root').querySelector('.hud-fx-stage');
    const narrowBubble = narrowStage.querySelector('.official-bubble');
    assert.ok(narrowBubble);
    assert.ok(narrowBubble.innerHTML.includes('width="36" height="48"'), 'Narrow/off-viewport bubble must include 36x48 mini-portrait');
    assert.equal(narrowCard.classList.contains('is-speaking'), false);

    // Active modal inside #modal-root hides bubble
    const dialog = makeElement('div');
    dialog.setAttribute('role', 'dialog');
    modalRoot.appendChild(dialog);
    showOfficialBubble(appEl, modalRoot, model, 'preview', anchorBtn, vm1);
    assert.equal(stageRes.stage.querySelector('.official-bubble'), null, 'Bubble must auto-hide when modal is open');

    resetHudFx(appEl);
    resetHudFx(narrow.appEl);
    await i18n.setLang('zh-CN');
  });

  it('caps single-frame combat floats at 10 and global alive floats at 28, suppresses on awaitChoice/stepping, and clears snapshot on resetHudFx', async () => {
    await i18n.initI18n('en');
    const { doc, appEl, modalRoot, makeElement } = createStubDom({ vw: 1440, vh: 900 });
    attachGameHudNodes(appEl, makeElement, { expandedFactions: true });

    let fakeNow = 1000;
    const opts = { nowFn: () => fakeNow };

    const vm1 = makeGameVm({ runToken: 1 });
    syncGameHudFx(appEl, modalRoot, vm1, opts);
    const stage = doc.getElementById('hud-fx-root').querySelector('.hud-fx-stage');
    assert.equal(stage.querySelectorAll('.combat-float').length, 0, 'Initial sync emits 0 combat floats');

    // Massive 15+ stat shift in 1 action frame must cap at <= 10 floats
    fakeNow += 500;
    const vm2 = makeGameVm({
      runToken: 1,
      lastActionMeta: { kind: 'choice', seq: 2 },
      st: {
        year: 2005,
        gdp: 5e12,
        gdpPpp: 15000,
        pop: 1.4e9,
        le: 76,
        treasury: 140,
        pc: 5,
        swissFund: 24,
        cumulativeDebt: 1000,
        bankruptCount: 1,
        economy: 70,
        happiness: 68,
        liberty: 60,
        stability: 75,
        tech: 65,
        military: 72,
        prestige: 66,
        ecology: 55,
        powerRank: 2,
        prosperityRank: 20,
      },
      world: { doomsdayClock: 30 },
    });
    syncGameHudFx(appEl, modalRoot, vm2, opts);
    assert.equal(stage.querySelectorAll('.combat-float').length, 10, 'Single-frame batch must cap at 10');

    // Burst 3 more frames of 10 -> total alive must never exceed 28
    for (let burst = 0; burst < 3; burst += 1) {
      fakeNow += 50;
      const sign = burst % 2 === 0 ? -15 : 15;
      const vmBurst = makeGameVm({
        runToken: 1,
        lastActionMeta: { kind: 'choice', seq: 3 + burst },
        st: {
          ...vm2.st,
          treasury: 140 + sign * (burst + 1),
          pc: 5 + (burst + 1),
          swissFund: 24 + sign,
          economy: 70 + sign,
          happiness: 68 + sign,
          liberty: 60 + sign,
          stability: 75 + sign,
          tech: 65 + sign,
          military: 72 + sign,
          prestige: 66 + sign,
          ecology: 55 + sign,
        },
      });
      syncGameHudFx(appEl, modalRoot, vmBurst, opts);
      assert.ok(stage.querySelectorAll('.combat-float').length <= 28, 'Alive floats must never exceed 28');
    }
    assert.equal(stage.querySelectorAll('.combat-float').length, 28);

    // resetHudFx clears snapshot & floats; next sync emits 0 combat floats (Review Focus #1)
    resetHudFx(appEl);
    assert.equal(stage.querySelectorAll('.combat-float').length, 0);
    const vmRestart = makeGameVm({ runToken: 2, st: { year: 2000, treasury: 50, pc: 10, economy: 30 } });
    syncGameHudFx(appEl, modalRoot, vmRestart, opts);
    assert.equal(stage.querySelectorAll('.combat-float').length, 0, 'Post-reset sync must emit 0 phantom floats');

    // Modal-opening frame (awaitChoice: true) dismisses active official bubble immediately & skips combat floats
    const btnForModal = makeElement('button');
    btnForModal._rect = { left: 200, top: 200, width: 100, height: 32, right: 300, bottom: 232 };
    appEl.appendChild(btnForModal);
    const modalBubbleModel = buildPolicyBriefModel(vmRestart.st, 'budgetFocus', 'industry');
    const cardForModal = makeElement('div');
    cardForModal.classList.add('official-card');
    cardForModal.setAttribute('data-role', modalBubbleModel.role);
    cardForModal._rect = { left: 920, top: 180, width: 180, height: 120, right: 1100, bottom: 300 };
    appEl.appendChild(cardForModal);
    showOfficialBubble(appEl, modalRoot, modalBubbleModel, 'confirm', btnForModal, vmRestart);
    assert.ok(stage.querySelector('.official-bubble'), 'Expected active bubble before awaitChoice frame');
    assert.equal(cardForModal.classList.contains('is-speaking'), true);

    fakeNow += 500;
    syncGameHudFx(appEl, modalRoot, makeGameVm({
      runToken: 2,
      awaitChoice: true,
      lastActionMeta: { kind: 'year', seq: 10 },
      st: { year: 2001, treasury: 90, pc: 12, economy: 45 },
    }), opts);
    assert.equal(stage.querySelector('.official-bubble'), null, 'awaitChoice frame must dismiss active official bubble immediately');
    assert.equal(cardForModal.classList.contains('is-speaking'), false, 'awaitChoice frame must clear .is-speaking highlight');
    assert.equal(stage.querySelectorAll('.combat-float').length, 0, 'awaitChoice frame must emit 0 floats');

    fakeNow += 500;
    syncGameHudFx(appEl, modalRoot, makeGameVm({
      runToken: 2,
      yearClock: { stepping: true, running: false },
      lastActionMeta: { kind: 'year', seq: 11 },
      st: { year: 2002, treasury: 150, pc: 15, economy: 60 },
    }), opts);
    assert.equal(stage.querySelectorAll('.combat-float').length, 0, 'stepping frame must emit 0 floats');

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });

  it('performs smooth rAF rolling counter mid-roll handoff, drives year progress bar, auto-hides confirm/warn bubbles, and animates end entrance once', async () => {
    await i18n.initI18n('en');
    const { doc, appEl, modalRoot, makeElement } = createStubDom();
    const { ypWrap, ypFill, nodes } = attachGameHudNodes(appEl, makeElement);

    let fakeNow = 1000;
    let nextRafId = 1;
    const rafQueue = new Map();
    const raf = (fn) => {
      const id = nextRafId++;
      rafQueue.set(id, fn);
      return id;
    };
    const cancelRaf = (id) => {
      rafQueue.delete(id);
    };
    const flushOneRaf = () => {
      const first = rafQueue.entries().next();
      if (first.done) return false;
      const [id, fn] = first.value;
      rafQueue.delete(id);
      fn(fakeNow);
      return true;
    };

    let nextTimerId = 1;
    const timers = new Map();
    const fakeSetTimeout = (fn, ms) => {
      const id = nextTimerId++;
      timers.set(id, { fn, ms });
      return id;
    };
    const fakeClearTimeout = (id) => {
      timers.delete(id);
    };
    const flushTimers = (maxMs = 0) => {
      for (const [id, t] of [...timers.entries()]) {
        if (t.ms <= maxMs) {
          timers.delete(id);
          t.fn();
        }
      }
    };
    const opts = { nowFn: () => fakeNow, raf, cancelRaf, setTimeout: fakeSetTimeout, clearTimeout: fakeClearTimeout };

    const vm1 = makeGameVm({
      st: { year: 2004, treasury: 100 },
      yearClock: { year: 2004, running: true, baseProgress: 0, startedAt: 1000, durationMs: 2500, speed: 1 },
    });
    syncGameHudFx(appEl, modalRoot, vm1, opts);

    // Trigger treasury roll 100 -> 200
    fakeNow = 1500;
    const vm2 = makeGameVm({
      lastActionMeta: { kind: 'choice', seq: 2 },
      st: { year: 2004, treasury: 200 },
      yearClock: { year: 2004, running: true, baseProgress: 0, startedAt: 1000, durationMs: 2500, speed: 1 },
    });
    syncGameHudFx(appEl, modalRoot, vm2, opts);

    // Step rAF partway through roll (~150ms into ~350-420ms roll)
    fakeNow = 1650;
    assert.equal(flushOneRaf(), true);
    const midDisplayed = Number(nodes.treasury.textContent);
    assert.ok(midDisplayed > 100 && midDisplayed < 200, `Expected live mid-roll value in (100, 200), got ${midDisplayed}`);
    assert.ok(parseFloat(ypFill.style.getPropertyValue('--bar-pct')) > 20, 'Year progress bar fill should advance in shared rAF');

    // Mid-roll handoff: new update treasury -> 190 must start from midDisplayed (NOT snap back to 100 or 200)
    const vm3 = makeGameVm({
      lastActionMeta: { kind: 'choice', seq: 3 },
      st: { year: 2005, treasury: 190 },
      yearClock: { year: 2005, running: true, baseProgress: 0, startedAt: 1650, durationMs: 2500, speed: 1 },
    });
    syncGameHudFx(appEl, modalRoot, vm3, opts);
    assert.equal(ypWrap.classList.contains('is-year-rollover'), true, 'Year increment must trigger 180ms rollover flash class');

    // Next frame shortly after handoff must remain close to midDisplayed and move toward 190
    fakeNow = 1680;
    flushOneRaf();
    const afterHandoff = Number(nodes.treasury.textContent);
    assert.ok(afterHandoff >= midDisplayed && afterHandoff <= 190, `Expected mid-roll handoff from ${midDisplayed} toward 190, got ${afterHandoff}`);

    // Finish roll & pause yearClock -> rAF should auto-stop!
    fakeNow = 2500;
    syncGameHudFx(appEl, modalRoot, makeGameVm({
      st: { year: 2005, treasury: 190 },
      yearClock: { year: 2005, running: false, paused: true, baseProgress: 0.34, startedAt: null, durationMs: 2500, speed: 1 },
    }), opts);
    while (rafQueue.size > 0 && fakeNow < 4000) {
      fakeNow += 200;
      flushOneRaf();
    }
    assert.equal(Number(nodes.treasury.textContent), 190);
    assert.equal(rafQueue.size, 0, 'rAF loop must auto-stop when paused and no rolls are active');

    // Bubble confirm/warn auto-hide & schedulePreviewBubble debounce
    const btn = makeElement('button');
    btn._rect = { left: 300, top: 300, width: 100, height: 32, right: 400, bottom: 332 };
    appEl.appendChild(btn);
    const model = buildPolicyBriefModel(vm3.st, 'budgetFocus', 'industry');
    const stage = doc.getElementById('hud-fx-root').querySelector('.hud-fx-stage');

    schedulePreviewBubble(appEl, modalRoot, model, btn, vm3, true);
    assert.ok(stage.querySelector('.official-bubble.is-preview'));

    showOfficialBubble(appEl, modalRoot, model, 'confirm', btn, vm3);
    assert.ok(stage.querySelector('.official-bubble.is-confirm'));
    // scheduleHidePreviewBubble must NOT prematurely hide a confirm bubble
    scheduleHidePreviewBubble(appEl, 0);
    flushTimers(20);
    assert.ok(stage.querySelector('.official-bubble.is-confirm'), 'Preview hide schedule must not cancel confirm bubble');
    hideOfficialBubble(appEl, true);
    assert.equal(stage.querySelector('.official-bubble'), null);

    // End entrance animation runs once per run key
    const endApp = makeElement('div');
    const scoreNode = makeElement('bdi');
    scoreNode.setAttribute('data-num-key', 'reviewScore:economy');
    scoreNode.setAttribute('data-num-target', '84');
    scoreNode.textContent = '84';
    endApp.appendChild(scoreNode);

    const endVm = {
      screen: 'end',
      runToken: 1,
      reducedMotion: false,
      st: { iso3: 'CHN', year: 2100, dead: false, choiceCount: 20 },
    };
    fakeNow = 5000;
    animateEndEntrance(endApp, endVm, opts);
    assert.ok(rafQueue.size > 0, 'Expected animateEndEntrance to schedule rAF');
    fakeNow = 5300;
    flushOneRaf();
    const endMid = Number(scoreNode.textContent);
    assert.ok(endMid > 0 && endMid <= 84);
    fakeNow = 6000;
    while (rafQueue.size > 0) flushOneRaf();
    assert.equal(Number(scoreNode.textContent), 84);

    // Calling again for same run key is a one-shot no-op
    animateEndEntrance(endApp, endVm, opts);
    assert.equal(rafQueue.size, 0, 'Second animateEndEntrance on same end key must be skipped');

    resetHudFx(appEl);
    resetHudFx(endApp);
    await i18n.setLang('zh-CN');
  });

  it('anchors collapsed faction floats to [data-pair], respects bubble timers (80/140/2600/3800ms) and rollover flash (180ms), and formats tech/swiss/touchArmed bubbles safely', async (t) => {
    await i18n.initI18n('en');
    t.mock.timers.enable({ apis: ['setTimeout'] });

    const { doc, appEl, modalRoot, makeElement } = createStubDom();
    const { ypWrap } = attachGameHudNodes(appEl, makeElement, { expandedFactions: false });

    const vm1 = makeGameVm({
      st: {
        year: 2030,
        tech: 70,
        treasury: 100,
        swissFund: 20,
        factions: { capitalists: 50, workers: 50, hawks: 50, scholars: 50, tradition: 50, accel: 50, nationalists: 50, globalists: 50 },
      },
    });
    syncGameHudFx(appEl, modalRoot, vm1);

    // Collapsed faction >= 3 triggers float anchored on [data-pair], rank improvement shows ▲, and year rollover flashes 180ms
    syncGameHudFx(appEl, modalRoot, makeGameVm({
      lastActionMeta: { kind: 'year', seq: 2 },
      st: {
        ...vm1.st,
        year: 2031,
        powerRank: 2,
        factions: { ...vm1.st.factions, capitalists: 54, workers: 48 },
      },
    }));
    const stage = doc.getElementById('hud-fx-root').querySelector('.hud-fx-stage');
    const floats = stage.querySelectorAll('.combat-float');
    assert.equal(floats.length, 2, 'Should emit powerRank ▲2 and collapsed capitalists +4 (ignoring workers -2 < 3)');
    assert.ok(floats.some((f) => f.innerHTML.includes('▲2') && f.classList.contains('is-pos')));
    assert.ok(floats.some((f) => f.innerHTML.includes('+4') && f.classList.contains('is-pos')));
    assert.equal(ypWrap.classList.contains('is-year-rollover'), true);
    t.mock.timers.tick(180);
    assert.equal(ypWrap.classList.contains('is-year-rollover'), false);

    // Bubble timer lifecycle: 80ms hover preview, 140ms hide, 2600ms warn, 3800ms confirm
    const btn = makeElement('button');
    btn._rect = { left: 400, top: 400, width: 110, height: 34, right: 510, bottom: 434 };
    btn.classList.add('is-touch-armed');
    appEl.appendChild(btn);

    const policyPreview = buildPolicyBriefModel({ ...vm1.st, pc: 10 }, 'budgetFocus', 'industry');
    schedulePreviewBubble(appEl, modalRoot, policyPreview, btn, vm1, false);
    assert.equal(stage.querySelector('.official-bubble'), null, '80ms hover debounce must not show synchronously');
    t.mock.timers.tick(80);
    const previewBubble = stage.querySelector('.official-bubble.is-preview');
    assert.ok(previewBubble);
    assert.ok(previewBubble.innerHTML.includes('official-bubble__touch-hint'), 'Armed control must show touch confirm hint');

    scheduleHidePreviewBubble(appEl, 140);
    t.mock.timers.tick(100);
    assert.ok(stage.querySelector('.official-bubble.is-preview'));
    t.mock.timers.tick(50);
    assert.equal(stage.querySelector('.official-bubble'), null);

    const swissBroke = buildSwissBriefModel({ ...vm1.st, swissFund: 2 }, 'hawks');
    showOfficialBubble(appEl, modalRoot, swissBroke, 'warn', btn, vm1);
    assert.ok(stage.querySelector('.official-bubble.is-warn'));
    t.mock.timers.tick(2550);
    assert.ok(stage.querySelector('.official-bubble.is-warn'));
    t.mock.timers.tick(60);
    assert.equal(stage.querySelector('.official-bubble'), null);

    const swissReady = buildSwissBriefModel(vm1.st, 'hawks');
    showOfficialBubble(appEl, modalRoot, swissReady, 'confirm', btn, vm1);
    assert.ok(stage.querySelector('.official-bubble.is-confirm'));
    t.mock.timers.tick(3750);
    assert.ok(stage.querySelector('.official-bubble.is-confirm'));
    t.mock.timers.tick(60);
    assert.equal(stage.querySelector('.official-bubble'), null);

    resetHudFx(appEl);
    t.mock.timers.reset();
    await i18n.setLang('zh-CN');
  });

  it('animateEndEntrance clears game-phase yearClock, rollDisplays, floats, and bubbles on game->end transition and parses textContent fallback without data-num-target', async () => {
    await i18n.initI18n('en');
    const { doc, appEl, modalRoot, makeElement } = createStubDom();
    const { nodes } = attachGameHudNodes(appEl, makeElement);

    let fakeNow = 1000;
    let nextRafId = 1;
    const rafQueue = new Map();
    const raf = (fn) => {
      const id = nextRafId++;
      rafQueue.set(id, fn);
      return id;
    };
    const cancelRaf = (id) => {
      rafQueue.delete(id);
    };
    const flushOneRaf = () => {
      const first = rafQueue.entries().next();
      if (first.done) return false;
      const [id, fn] = first.value;
      rafQueue.delete(id);
      fn(fakeNow);
      return true;
    };
    let nextTimerId = 1;
    const timers = new Map();
    const fakeSetTimeout = (fn, ms) => {
      const id = nextTimerId++;
      timers.set(id, { fn, ms });
      return id;
    };
    const fakeClearTimeout = (id) => {
      timers.delete(id);
    };
    const flushTimers = (maxMs = 0) => {
      for (const [id, t] of [...timers.entries()]) {
        if (t.ms <= maxMs) {
          timers.delete(id);
          t.fn();
        }
      }
    };
    const opts = { nowFn: () => fakeNow, raf, cancelRaf, setTimeout: fakeSetTimeout, clearTimeout: fakeClearTimeout };

    // Simulate active game frame with running yearClock, active powerRank=12, live combat float, and live preview bubble
    syncGameHudFx(appEl, modalRoot, makeGameVm({
      st: { year: 2099, powerRank: 12, treasury: 100 },
      yearClock: { year: 2099, running: true, ended: false, baseProgress: 0.1, startedAt: 1000, durationMs: 2500, speed: 1 },
    }), opts);
    emitAnchorWarnFloat(appEl, modalRoot, '[data-num-key="pc"]', '! PC', 'en');
    const gameBtn = makeElement('button');
    gameBtn._rect = { left: 240, top: 240, width: 90, height: 32, right: 330, bottom: 272 };
    appEl.appendChild(gameBtn);
    const model = buildPolicyBriefModel(makeGameVm().st, 'budgetFocus', 'industry');
    showOfficialBubble(appEl, modalRoot, model, 'preview', gameBtn, makeGameVm());

    const stage = doc.getElementById('hud-fx-root').querySelector('.hud-fx-stage');
    assert.equal(stage.querySelectorAll('.combat-float').length, 1);
    assert.ok(stage.querySelector('.official-bubble'));

    // Replace game nodes in appEl with end screen nodes (NO resetHudFx called by caller; NO data-num-target attribute)
    appEl.children.length = 0;
    const endScore = makeElement('bdi');
    endScore.setAttribute('data-num-key', 'reviewScore:economy');
    endScore.textContent = '92';
    const endRank = makeElement('bdi');
    endRank.setAttribute('data-num-key', 'powerRank');
    endRank.setAttribute('data-num-fmt', 'rank');
    endRank.textContent = '#4';
    appEl.appendChild(endScore);
    appEl.appendChild(endRank);
    void nodes;

    const endVm = {
      screen: 'end',
      runToken: 1,
      reducedMotion: false,
      st: { iso3: 'CHN', year: 2100, dead: false, choiceCount: 25 },
    };

    fakeNow = 2000;
    animateEndEntrance(appEl, endVm, opts);

    // Must have cleared stale game float & bubble immediately, and seeded both end counters from 0 (not 12!)
    assert.equal(stage.querySelectorAll('.combat-float').length, 0);
    assert.equal(stage.querySelector('.official-bubble'), null);
    assert.equal(endScore.textContent, '0');
    assert.equal(endRank.textContent, '#0');
    assert.ok(rafQueue.size > 0);

    // Mid-way through 550ms end entrance roll: endScore parses 92 from textContent fallback and rolls upward from 0
    fakeNow = 2280;
    flushOneRaf();
    const midScore = Number(endScore.textContent);
    const midRank = Number(endRank.textContent.replace('#', ''));
    assert.ok(midScore > 0 && midScore < 92, `Expected textContent fallback roll 0->92, got ${midScore}`);
    assert.ok(midRank >= 0 && midRank <= 4, `Expected powerRank to roll from 0->4 (not stale 12), got ${midRank}`);

    // Finish roll: rAF must auto-stop completely (not kept alive forever by stale game yearClock)
    fakeNow = 2700;
    let guard = 0;
    while (rafQueue.size > 0 && guard < 10) {
      fakeNow += 100;
      flushOneRaf();
      guard += 1;
    }
    assert.equal(endScore.textContent, '92');
    assert.equal(endRank.textContent, '#4');
    assert.equal(rafQueue.size, 0, 'rAF loop must auto-stop cleanly when end entrance finishes');

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });

  it('snaps in-flight counter rolls immediately when reducedMotion enables mid-roll and deduplicates duplicate worldLog headlines', async () => {
    await i18n.initI18n('en');
    const { appEl, modalRoot, makeElement } = createStubDom();
    const { nodes } = attachGameHudNodes(appEl, makeElement);
    const worldCountEl = makeElement('bdi');
    worldCountEl.setAttribute('data-num-key', 'chronicleWorldCount');
    worldCountEl.textContent = '0';
    appEl.appendChild(worldCountEl);

    let fakeNow = 1000;
    let nextRafId = 1;
    const rafQueue = new Map();
    const raf = (fn) => {
      const id = nextRafId++;
      rafQueue.set(id, fn);
      return id;
    };
    const cancelRaf = (id) => {
      rafQueue.delete(id);
    };
    let nextTimerId = 1;
    const timers = new Map();
    const fakeSetTimeout = (fn, ms) => {
      const id = nextTimerId++;
      timers.set(id, { fn, ms });
      return id;
    };
    const fakeClearTimeout = (id) => {
      timers.delete(id);
    };
    const flushTimers = (maxMs = 0) => {
      for (const [id, t] of [...timers.entries()]) {
        if (t.ms <= maxMs) {
          timers.delete(id);
          t.fn();
        }
      }
    };
    const opts = { nowFn: () => fakeNow, raf, cancelRaf, setTimeout: fakeSetTimeout, clearTimeout: fakeClearTimeout };

    const baseWorld = {
      worldLog: [
        { year: 2001, kind: 'world_headline', eventId: 'evt_dup' },
        { year: 2001, kind: 'world_headline', eventId: 'evt_dup' },
        { year: 2001, kind: 'war_start', attacker: 'AAA', defender: 'BBB' },
      ],
    };
    syncGameHudFx(appEl, modalRoot, makeGameVm({
      st: { year: 2001, pc: 10, historyLog: [{ year: 2001, kind: 'world_headline', eventId: 'evt_dup' }] },
      world: baseWorld,
      yearClock: { year: 2001, running: false, ended: false, baseProgress: 0, startedAt: null, durationMs: 2500, speed: 1 },
      reducedMotion: false,
    }), opts);

    // Advance year with pc jump to start an active counter roll, and add duplicate world_headline inside worldLog
    fakeNow = 1100;
    const nextWorld = {
      worldLog: [
        ...baseWorld.worldLog,
        { year: 2002, kind: 'world_headline', eventId: 'evt_two' },
        { year: 2002, kind: 'world_headline', eventId: 'evt_two' },
      ],
    };
    syncGameHudFx(appEl, modalRoot, makeGameVm({
      st: { year: 2002, pc: 60, historyLog: [{ year: 2001, kind: 'world_headline', eventId: 'evt_dup' }] },
      world: nextWorld,
      yearClock: { year: 2002, running: false, ended: false, baseProgress: 0, startedAt: null, durationMs: 2500, speed: 1 },
      reducedMotion: false,
    }), opts);
    assert.ok(rafQueue.size > 0, 'Expected active rAF for in-flight pc roll');

    // Toggle reducedMotion mid-roll without changing numeric values: in-flight rolls must snap & stop rAF immediately
    fakeNow = 1160;
    syncGameHudFx(appEl, modalRoot, makeGameVm({
      st: { year: 2002, pc: 60, historyLog: [{ year: 2001, kind: 'world_headline', eventId: 'evt_dup' }] },
      world: nextWorld,
      yearClock: { year: 2002, running: false, ended: false, baseProgress: 0, startedAt: null, durationMs: 2500, speed: 1 },
      reducedMotion: true,
    }), opts);
    assert.equal(rafQueue.size, 0, 'Enabling reducedMotion mid-roll must stop pending rAF loop immediately');
    assert.equal(nodes.pc.textContent, '60', 'In-flight pc counter must snap immediately to target 60');
    assert.equal(worldCountEl.textContent, '3', 'Duplicate world_headline entries inside worldLog must deduplicate to 3');

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });

  it('is completely safe when DOM globals are absent in headless Node and contains zero Chinese or physical left/right styles', () => {
    assert.equal(ensureHudFxStage(null, null), null);
    assert.doesNotThrow(() => {
      resetHudFx(null);
      syncGameHudFx(null, null, null);
      showOfficialBubble(null, null, null, 'preview', null, null);
      schedulePreviewBubble(null, null, null, null, null, false);
      scheduleHidePreviewBubble(null, 50);
      hideOfficialBubble(null, true);
      emitAnchorWarnFloat(null, null, '[data-num-key="pc"]', '! PC', 'en');
      animateEndEntrance(null, null);
    });

    const src = fs.readFileSync(path.join(ROOT, 'js/ui/hud_fx.js'), 'utf8');
    assert.equal(/[\u4E00-\u9FFF]/.test(src), false, 'hud_fx.js must not contain hardcoded Chinese');
    assert.equal(/\bstyle\.(?:left|right)\b/.test(src), false, 'hud_fx.js must never assign physical style.left or style.right');
    assert.equal(src.includes('drop-shadow('), false, 'hud_fx.js must never emit drop-shadow(');
  });

  it('renders game.year_auto_paused when yearClock.autoPaused is true, distinct from manual hud.year_state_paused', async () => {
    await i18n.initI18n('en');
    const { appEl, modalRoot, makeElement } = createStubDom();
    const { ypWrap, ypStatus } = attachGameHudNodes(appEl, makeElement);
    const fakeNow = 1000;
    const opts = { nowFn: () => fakeNow, raf: () => 1, cancelRaf: () => {} };

    syncGameHudFx(appEl, modalRoot, makeGameVm({
      st: { year: 2005 },
      paused: true,
      autoPaused: true,
      yearClock: {
        year: 2005,
        running: false,
        paused: true,
        autoPaused: true,
        waiting: false,
        stepping: false,
        ended: false,
        baseProgress: 0.42,
        startedAt: null,
        durationMs: 2500,
        speed: 2,
      },
    }), opts);

    const autoPausedText = ypStatus.textContent;
    assert.equal(autoPausedText, i18n.t('game.year_auto_paused', { pct: 42 }));
    assert.notEqual(autoPausedText, i18n.t('hud.year_state_paused', { pct: 42 }));
    assert.equal(ypWrap.classList.contains('is-paused'), true);
    assert.equal(ypWrap.classList.contains('is-auto-paused'), true);

    syncGameHudFx(appEl, modalRoot, makeGameVm({
      st: { year: 2005 },
      paused: true,
      autoPaused: false,
      yearClock: {
        year: 2005,
        running: false,
        paused: true,
        autoPaused: false,
        waiting: false,
        stepping: false,
        ended: false,
        baseProgress: 0.42,
        startedAt: null,
        durationMs: 2500,
        speed: 2,
      },
    }), opts);
    assert.equal(ypStatus.textContent, i18n.t('hud.year_state_paused', { pct: 42 }));
    assert.equal(ypWrap.classList.contains('is-auto-paused'), false);

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });

  it('resolves and emits localized v3.9 event floats for card draft, wonder, coup, strike, and summit', async () => {
    const { resolveActionEventFloat, emitActionEventFloat } = await import('../js/ui/hud_fx.js');
    await i18n.initI18n('en');

    const draftSpec = resolveActionEventFloat({ kind: 'draft_pick', cardId: 't_stem_reform' });
    assert.equal(draftSpec?.polarity, 'pos');
    assert.ok(draftSpec?.text.includes(i18n.tCard('t_stem_reform').name));

    const wonderSpec = resolveActionEventFloat({ kind: 'draft_pick', cardId: 't_stem_reform', wonderCompleted: 'space_elevator' });
    assert.equal(wonderSpec?.polarity, 'pos');
    assert.ok(wonderSpec?.text.startsWith('★'));

    const coupWin = resolveActionEventFloat({ kind: 'strategic_action', actionId: 'coup_vassal', outcome: 'win' });
    assert.equal(coupWin?.polarity, 'pos');
    const coupFail = resolveActionEventFloat({ kind: 'strategic_action', actionId: 'coup_vassal', outcome: 'fail' });
    assert.equal(coupFail?.polarity, 'warn');

    const nukeStrike = resolveActionEventFloat({ kind: 'strategic_action', actionId: 'military_strike', outcome: 'nuked' });
    assert.equal(nukeStrike?.polarity, 'neg');

    const summitSpec = resolveActionEventFloat({ kind: 'strategic_action', actionId: 'bloc_summit', outcome: 'integrate' });
    assert.equal(summitSpec?.polarity, 'pos');

    assert.equal(emitActionEventFloat(null, null, draftSpec, 'en'), false);
    await i18n.setLang('zh-CN');
  });
});
