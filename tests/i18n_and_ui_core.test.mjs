import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { ENDINGS } from '../js/data/endings.js';
import { POLICY_SLOTS, FACTION_PAIRS, FACTIONS_BY_ID } from '../js/data/factions.js';
import { TECH_TRACKS, SINGULARITY_WONDERS } from '../js/data/techs.js';
import { SYNERGY_RULES } from '../js/data/causal_graph.js';
import { ALL_EVENTS, EVENT_ILLUSTRATION_KEYS, EVENTS_BY_ID, LEGACY_EVENT_ILLUSTRATION_KEYS } from '../js/data/events/index.js';
import { createCountryState } from '../js/engine/sim.js';
import { MOOD_KEYS, computeOfficialMoods } from '../js/engine/mood.js';
import { createOverlayHud } from '../js/ui/overlay_hud.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function extractPlaceholders(str) {
  const matches = String(str || '').match(/\{[a-zA-Z0-9_]+\}/g);
  return matches ? [...new Set(matches)].sort() : [];
}

function createMockDocument() {
  const makeClassList = () => {
    const set = new Set();
    return {
      add: (...cls) => cls.forEach((c) => set.add(c)),
      remove: (...cls) => cls.forEach((c) => set.delete(c)),
      contains: (c) => set.has(c),
      toArray: () => [...set],
    };
  };
  const makeStyle = () => {
    const map = new Map();
    return {
      setProperty: (k, v) => map.set(k, String(v)),
      getPropertyValue: (k) => map.get(k) || '',
      removeProperty: (k) => map.delete(k),
    };
  };
  const docListeners = {};
  const docRef = {
    documentElement: null,
    body: null,
    listeners: docListeners,
    createElement: (tag) => makeElement(tag),
    querySelector: () => null,
    addEventListener(type, fn) {
      if (!docListeners[type]) docListeners[type] = [];
      docListeners[type].push(fn);
    },
    removeEventListener(type, fn) {
      if (!docListeners[type]) return;
      docListeners[type] = docListeners[type].filter((f) => f !== fn);
    },
  };
  const makeElement = (tagName = 'div') => {
    const el = {
      tagName: tagName.toUpperCase(),
      ownerDocument: docRef,
      className: '',
      classList: makeClassList(),
      style: makeStyle(),
      dataset: {},
      attributes: {},
      children: [],
      listeners: {},
      textContent: '',
      innerHTML: '',
      disabled: false,
      parentNode: null,
      lang: '',
      dir: '',
      setAttribute(name, val) {
        this.attributes[name] = String(val);
        if (name === 'lang') this.lang = String(val);
        if (name === 'dir') this.dir = String(val);
        if (name.startsWith('data-')) {
          const camel = name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          this.dataset[camel] = String(val);
        }
      },
      getAttribute(name) {
        return this.attributes[name] ?? null;
      },
      appendChild(child) {
        child.parentNode = this;
        this.children.push(child);
        return child;
      },
      remove() {
        if (this.parentNode && Array.isArray(this.parentNode.children)) {
          const idx = this.parentNode.children.indexOf(this);
          if (idx >= 0) this.parentNode.children.splice(idx, 1);
          this.parentNode = null;
        }
      },
      addEventListener(type, fn) {
        if (!this.listeners[type]) this.listeners[type] = [];
        this.listeners[type].push(fn);
      },
      removeEventListener(type, fn) {
        if (!this.listeners[type]) return;
        this.listeners[type] = this.listeners[type].filter((f) => f !== fn);
      },
      click() {
        if (this.disabled) return;
        for (const fn of this.listeners.click || []) {
          fn({ currentTarget: this, target: this, preventDefault() {} });
        }
      },
      focus() {},
    };
    return el;
  };
  docRef.documentElement = makeElement('html');
  docRef.body = makeElement('body');
  return docRef;
}

describe('i18n core, 13-language metadata, RTL switching, and 193-country names', () => {
  it('exposes exact 13 SUPPORTED_LANGS with ar as RTL and M1 readiness flags', async () => {
    const i18n = await import('../js/i18n/index.js');
    assert.equal(i18n.SUPPORTED_LANGS.length, 13);

    const expectedCodes = [
      'zh-CN', 'en', 'zh-TW', 'es', 'pt', 'fr',
      'ja', 'ko', 'de', 'hi', 'id', 'ar', 'ru',
    ];
    assert.deepEqual(
      i18n.SUPPORTED_LANGS.map((l) => l.code),
      expectedCodes,
    );

    const ar = i18n.SUPPORTED_LANGS.find((l) => l.code === 'ar');
    assert.ok(ar);
    assert.equal(ar.dir, 'rtl');
    assert.equal(ar.m1Ready, false);

    for (const lang of i18n.SUPPORTED_LANGS) {
      assert.ok(typeof lang.label === 'string' && lang.label.length > 0);
      if (lang.code === 'ar') {
        assert.equal(lang.dir, 'rtl');
      } else {
        assert.equal(lang.dir, 'ltr');
      }
      if (lang.code === 'zh-CN' || lang.code === 'en') {
        assert.equal(lang.m1Ready, true);
      } else {
        assert.equal(lang.m1Ready, false);
      }
      assert.equal(lang.m3Ready, true, `Expected m3Ready=true for ${lang.code}`);
    }
  });

  it('interpolates t(ui.year_label) cleanly across all 13 languages including RTL ar', async () => {
    const i18n = await import('../js/i18n/index.js');
    const mockDoc = createMockDocument();
    const prevDoc = globalThis.document;
    globalThis.document = mockDoc;

    try {
      await i18n.initI18n('zh-CN');
      assert.equal(i18n.getLang(), 'zh-CN');
      assert.equal(mockDoc.documentElement.lang, 'zh-CN');
      assert.equal(mockDoc.documentElement.dir, 'ltr');

      const zhYear = i18n.t('ui.year_label', { year: 2050 });
      assert.ok(zhYear.includes('2050'), `Expected 2050 in ${zhYear}`);
      assert.equal(/\{[^}]+\}/.test(zhYear), false, `Stray placeholder in ${zhYear}`);

      await i18n.setLang('en');
      assert.equal(i18n.getLang(), 'en');
      assert.equal(mockDoc.documentElement.lang, 'en');
      assert.equal(mockDoc.documentElement.dir, 'ltr');

      const enYear = i18n.t('ui.year_label', { year: 2050 });
      assert.ok(enYear.includes('2050'), `Expected 2050 in ${enYear}`);
      assert.equal(/\{[^}]+\}/.test(enYear), false, `Stray placeholder in ${enYear}`);
      assert.notEqual(zhYear, enYear);

      // M3 RTL language ar: updates html dir="rtl" and renders localized Arabic bundle dynamically
      await i18n.setLang('ar');
      assert.equal(i18n.getLang(), 'ar');
      assert.equal(mockDoc.documentElement.lang, 'ar');
      assert.equal(mockDoc.documentElement.dir, 'rtl');
      const arYear = i18n.t('ui.year_label', { year: 2050 });
      assert.ok(arYear.includes('2050'), `Expected 2050 in ar year label: ${arYear}`);
      assert.match(arYear, /[\u0600-\u06FF]/, `Expected Arabic characters in ${arYear}`);
      assert.notEqual(arYear, enYear);

      // All 13 languages switch dynamically without raw keys or stray placeholders
      for (const langMeta of i18n.SUPPORTED_LANGS) {
        await i18n.setLang(langMeta.code);
        assert.equal(i18n.getLang(), langMeta.code);
        assert.equal(mockDoc.documentElement.dir, langMeta.dir);
        const label = i18n.t('ui.year_label', { year: 2050 });
        assert.ok(label.includes('2050'), `Missing 2050 in ${langMeta.code}: ${label}`);
        assert.notEqual(label, 'ui.year_label');
        assert.equal(/\{[^}]+\}/.test(label), false, `Stray placeholder in ${langMeta.code}: ${label}`);
      }
      assert.equal(i18n.t('missing.probe_key'), 'missing.probe_key');

      // tEvent merges & interpolates placeholders cleanly
      await i18n.setLang('zh-CN');
      const evCopy = i18n.tEvent('hist_2000_dotcom_bust', { country: '中国', year: 2000 });
      assert.ok(evCopy.title.length > 0);
      assert.ok(evCopy.text.includes('中国'));
      assert.equal(/\{country\}/.test(evCopy.text), false);

      // biDiNum helper wraps numbers cleanly for RTL isolation
      assert.equal(i18n.biDiNum(2050), '<bdi dir="ltr">2050</bdi>');
      assert.equal(i18n.biDiNum('-12.5%'), '<bdi dir="ltr">-12.5%</bdi>');
    } finally {
      if (prevDoc === undefined) delete globalThis.document;
      else globalThis.document = prevDoc;
    }
  });

  it('detects browser locale with navigator.languages order, en fallback, and early HTML script', async () => {
    const i18n = await import('../js/i18n/index.js');
    assert.equal(typeof i18n.detectBrowserLang, 'function');
    assert.equal(i18n.detectBrowserLang({ languages: ['zh-HK', 'en-US'], language: 'zh-HK' }), 'zh-TW');
    assert.equal(i18n.detectBrowserLang({ languages: ['zh-Hans-SG'], language: 'zh-Hans-SG' }), 'zh-CN');
    assert.equal(i18n.detectBrowserLang({ languages: ['sv-SE', 'fr-CA', 'en-US'], language: 'sv-SE' }), 'fr');
    assert.equal(i18n.detectBrowserLang({ languages: ['ar-EG'], language: 'ar-EG' }), 'ar');
    assert.equal(i18n.detectBrowserLang({ languages: ['sv-SE', 'pl-PL'], language: 'sv-SE' }), 'en');
    assert.equal(i18n.detectBrowserLang({ language: 'ja-JP' }), 'ja');
    assert.equal(i18n.detectBrowserLang({ language: 'th-TH' }), 'en');
    assert.equal(i18n.detectBrowserLang(null), 'en');

    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    assert.match(indexHtml, /<html\s+lang="en"\s+dir="ltr">/);
    assert.ok(indexHtml.includes('navigator.languages'), 'index.html should run early browser-locale detection');

    // initI18n() follows browser language without locking it into localStorage; explicit setLang persists
    const mockDoc = createMockDocument();
    const store = new Map();
    const mockStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
    };
    const prevDoc = globalThis.document;
    const prevWin = globalThis.window;
    const prevStorage = globalThis.localStorage;
    const prevNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    globalThis.document = mockDoc;
    globalThis.window = {};
    globalThis.localStorage = mockStorage;
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { languages: ['sv-SE', 'ar-SA'], language: 'sv-SE' },
    });
    try {
      const detected = await i18n.initI18n();
      assert.equal(detected, 'ar');
      assert.equal(mockDoc.documentElement.lang, 'ar');
      assert.equal(mockDoc.documentElement.dir, 'rtl');
      assert.equal(store.get('world2100_lang'), undefined, 'auto-detected locale must not lock localStorage');

      // Unknown browser locale falls back to en
      Object.defineProperty(globalThis, 'navigator', {
        configurable: true,
        value: { languages: ['sv-SE', 'fi-FI'], language: 'sv-SE' },
      });
      const fallback = await i18n.initI18n();
      assert.equal(fallback, 'en');
      assert.equal(mockDoc.documentElement.lang, 'en');
      assert.equal(mockDoc.documentElement.dir, 'ltr');

      // Explicit setLang persists and overrides browser locale on reload
      await i18n.setLang('de');
      assert.equal(store.get('world2100_lang'), 'de');
      const persisted = await i18n.initI18n();
      assert.equal(persisted, 'de');

      // Corrupted/unsupported localStorage value falls back to browser detection (then en)
      store.set('world2100_lang', 'xx-INVALID');
      const recovered = await i18n.initI18n();
      assert.equal(recovered, 'en');
    } finally {
      if (prevDoc === undefined) delete globalThis.document;
      else globalThis.document = prevDoc;
      if (prevWin === undefined) delete globalThis.window;
      else globalThis.window = prevWin;
      if (prevStorage === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevStorage;
      if (prevNavDesc) Object.defineProperty(globalThis, 'navigator', prevNavDesc);
      else delete globalThis.navigator;
    }
  });

  it('resolves non-empty countryName for all 193 UN members across languages', async () => {
    const i18n = await import('../js/i18n/index.js');
    await i18n.initI18n('zh-CN');

    assert.equal(i18n.countryName('CN', 'zh-CN'), '中国');
    assert.equal(i18n.countryName('US', 'en'), 'United States');
    assert.equal(i18n.countryName('CHN', 'zh-CN'), '中国');
    assert.equal(i18n.countryName('USA', 'en'), 'United States');

    for (const lang of i18n.SUPPORTED_LANGS) {
      for (const c of COUNTRIES_193) {
        const name = i18n.countryName(c.iso2, lang.code);
        assert.ok(
          typeof name === 'string' && name.trim().length > 0 && name !== c.iso2,
          `Invalid countryName for ${c.iso2} in ${lang.code}: ${name}`,
        );
      }
    }
  });
});

describe('UI_COPY and ENDING_COPY parity and engine key coverage', () => {
  it('maintains 100% key and placeholder parity between zh-CN and en UI_COPY and covers all mood/policy/tech/synergy keys', async () => {
    const zhMod = await import('../js/i18n/locales/zh-CN/ui.js');
    const enMod = await import('../js/i18n/locales/en/ui.js');
    const zhUi = zhMod.UI_COPY;
    const enUi = enMod.UI_COPY;

    assert.ok(zhUi && typeof zhUi === 'object' && zhMod.default === zhUi);
    assert.ok(enUi && typeof enUi === 'object' && enMod.default === enUi);

    const zhKeys = Object.keys(zhUi).sort();
    const enKeys = Object.keys(enUi).sort();
    assert.deepEqual(zhKeys, enKeys, 'zh-CN and en UI_COPY keys must match 100%');

    for (const k of zhKeys) {
      assert.ok(typeof zhUi[k] === 'string' && zhUi[k].trim().length > 0, `Empty zh UI key: ${k}`);
      assert.ok(typeof enUi[k] === 'string' && enUi[k].trim().length > 0, `Empty en UI key: ${k}`);
      assert.deepEqual(
        extractPlaceholders(zhUi[k]),
        extractPlaceholders(enUi[k]),
        `Placeholder mismatch for UI key: ${k}`,
      );
    }

    // Extract every mood.reason.* and mood.public.* literal from js/engine/mood.js
    const moodSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/mood.js'), 'utf8');
    const moodKeysInCode = [...new Set([...moodSrc.matchAll(/['"](mood\.[a-zA-Z0-9_.]+)['"]/g)].map((m) => m[1]))];
    assert.ok(moodKeysInCode.length >= 45, `Expected >=45 mood keys in mood.js, got ${moodKeysInCode.length}`);
    for (const mk of moodKeysInCode) {
      assert.ok(mk in zhUi, `Missing ${mk} in zh-CN UI_COPY`);
      assert.ok(mk in enUi, `Missing ${mk} in en UI_COPY`);
    }
    for (const mKey of MOOD_KEYS) {
      assert.ok(`mood.label.${mKey}` in zhUi, `Missing mood.label.${mKey}`);
      assert.ok(`mood.public.${mKey}` in zhUi, `Missing mood.public.${mKey}`);
    }

    // Verify numeric zero interpolation doesn't fall back to raw key/placeholder
    const i18n = await import('../js/i18n/index.js');
    await i18n.setLang('en');
    assert.equal(i18n.t('newspaper.cost_pc', { cost: 0 }), '0 PC');

    // Verify compliance: zero real politician names or slurs in UI_COPY
    const blacklist = /\b(?:George\s+Bush|Obama|Trump|Biden|Putin|Xi\s+Jinping|Modi|Erdogan|Netanyahu|genocide|nigger|chink)\b|小布什|奥巴马|特朗普|川普|拜登|普京|习近平|莫迪|种族灭绝/i;
    for (const k of zhKeys) {
      assert.equal(blacklist.test(zhUi[k]), false, `Compliance fail in zh UI ${k}`);
      assert.equal(blacklist.test(enUi[k]), false, `Compliance fail in en UI ${k}`);
    }

    // Cover every policy slot & option, faction pair & faction, tech track, wonder, and synergy
    for (const slot of Object.values(POLICY_SLOTS)) {
      assert.ok(slot.labelKey in zhUi, `Missing ${slot.labelKey}`);
      for (const opt of Object.values(slot.options)) {
        assert.ok(opt.labelKey in zhUi, `Missing ${opt.labelKey}`);
        const quipKey = `policy.quip.${slot.id}.${opt.id}`;
        assert.ok(quipKey in zhUi, `Missing ${quipKey} in zh-CN`);
        assert.ok(quipKey in enUi, `Missing ${quipKey} in en`);
      }
    }
    const requiredHudAndWorldKeys = [
      'policy.quip.tech_upgrade',
      'policy.quip.swiss_spend',
      'hud.year_progress_aria',
      'hud.year_state_running',
      'hud.year_state_paused',
      'hud.year_state_waiting',
      'hud.year_state_stepping',
      'hud.year_state_ended',
      'hud.bubble_preview',
      'hud.bubble_active',
      'hud.bubble_confirmed',
      'hud.bubble_blocked',
      'hud.touch_confirm_hint',
      'hud.per_year',
      'hud.pc_recovery',
      'hud.tax_efficiency',
      'hud.birth_bonus',
      'hud.pain_summary',
      'hud.project_duration',
      'hud.project_reset_pct',
      'hud.nuke_ledger_warn',
      'hud.synergy_gain',
      'hud.synergy_lose',
      'hud.no_annual_delta',
      'hud.reason_insufficient_pc',
      'hud.reason_cooldown',
      'hud.reason_era_locked',
      'hud.reason_tech_locked',
      'hud.reason_already_completed',
      'hud.reason_insufficient_treasury',
      'hud.reason_insufficient_tech',
      'hud.reason_insufficient_swiss',
      'hud.float_pc_short',
      'hud.float_bankrupt',
      'game.world_chronicle_group',
      'game.world_chronicle_empty',
      'game.peer_tag',
      'worldlog.war_start',
      'worldlog.war_treaty',
      'worldlog.war_annex',
      'worldlog.war_nuke',
      'worldlog.singularity',
      'worldlog.submerged',
      'worldlog.dissolved',
      'worldlog.peer_bankrupt',
      'worldlog.peer_coup',
      'worldlog.peer_ultimatum',
      'worldlog.peer_scandal',
      'worldlog.peer_project',
      'worldlog.peer_regime',
      'worldlog.peer_rank_up',
      'worldlog.peer_rank_down',
      'worldlog.peer_death',
      'worldlog.alert_doomsday',
      'worldlog.alert_nuclear_winter',
    ];
    for (const rk of requiredHudAndWorldKeys) {
      assert.ok(rk in zhUi, `Missing ${rk} in zh-CN`);
      assert.ok(rk in enUi, `Missing ${rk} in en`);
    }
    for (const pair of FACTION_PAIRS) {
      assert.ok(pair.labelKey in zhUi, `Missing ${pair.labelKey}`);
    }
    for (const faction of Object.values(FACTIONS_BY_ID)) {
      assert.ok(faction.labelKey in zhUi, `Missing ${faction.labelKey}`);
    }
    for (const track of Object.values(TECH_TRACKS)) {
      assert.ok(track.labelKey in zhUi, `Missing ${track.labelKey}`);
    }
    for (const wonder of Object.values(SINGULARITY_WONDERS)) {
      assert.ok(wonder.labelKey in zhUi, `Missing ${wonder.labelKey}`);
    }
    for (const syn of SYNERGY_RULES) {
      assert.ok(`synergy.${syn.id}` in zhUi, `Missing synergy.${syn.id}`);
    }
  });

  it('covers all 29 ENDINGS cleanly in zh-CN and en ENDING_COPY and resolves via t()', async () => {
    const zhMod = await import('../js/i18n/locales/zh-CN/endings.js');
    const enMod = await import('../js/i18n/locales/en/endings.js');
    const i18n = await import('../js/i18n/index.js');

    const zhEndings = zhMod.ENDING_COPY;
    const enEndings = enMod.ENDING_COPY;
    assert.ok(zhEndings && zhMod.default === zhEndings);
    assert.ok(enEndings && enMod.default === enEndings);
    assert.deepEqual(Object.keys(zhEndings).sort(), Object.keys(enEndings).sort());

    for (const def of ENDINGS) {
      const zhEntry = zhEndings[def.id];
      const enEntry = enEndings[def.id];
      assert.ok(zhEntry, `Missing ending ${def.id} in zh-CN`);
      assert.ok(enEntry, `Missing ending ${def.id} in en`);
      assert.ok(typeof zhEntry.title === 'string' && zhEntry.title.trim().length > 0);
      assert.ok(typeof enEntry.title === 'string' && enEntry.title.trim().length > 0);
      assert.ok(typeof zhEntry.summary === 'string' && zhEntry.summary.trim().length > 0);
      assert.ok(typeof enEntry.summary === 'string' && enEntry.summary.trim().length > 0);
      assert.equal(zhEntry.keywords.length, 4);
      assert.equal(enEntry.keywords.length, 4);
      for (let i = 1; i <= 4; i += 1) {
        assert.ok(typeof zhEntry[`kw${i}`] === 'string' && zhEntry[`kw${i}`].trim().length > 0);
        assert.ok(typeof enEntry[`kw${i}`] === 'string' && enEntry[`kw${i}`].trim().length > 0);
      }
    }

    for (const lang of ['zh-CN', 'en']) {
      await i18n.setLang(lang);
      for (const def of ENDINGS) {
        const title = i18n.t(def.titleKey);
        const summary = i18n.t(def.summaryKey);
        assert.notEqual(title, def.titleKey, `Unresolved ${def.titleKey} in ${lang}`);
        assert.notEqual(summary, def.summaryKey, `Unresolved ${def.summaryKey} in ${lang}`);
        assert.equal(/\{[^}]+\}/.test(summary), false);
        for (const kwKey of def.keywordKeys) {
          const kw = i18n.t(kwKey);
          assert.notEqual(kw, kwKey, `Unresolved ${kwKey} in ${lang}`);
        }
      }
    }
  });
});

describe('Pure RTL logical CSS static audit', () => {
  const cssFiles = ['css/main.css', 'css/dq-theme.css', 'css/newspaper.css'];
  const forbiddenPatterns = [
    { name: 'margin-left/right', re: /\bmargin-(?:left|right)\s*:/i },
    { name: 'padding-left/right', re: /\bpadding-(?:left|right)\s*:/i },
    { name: 'border-left/right', re: /\bborder-(?:left|right)(?:-[a-z-]+)?\s*:/i },
    { name: 'scroll-margin/padding-left/right', re: /\bscroll-(?:margin|padding)-(?:left|right)\s*:/i },
    { name: 'physical corner border-radius', re: /\bborder-(?:top|bottom)-(?:left|right)-radius\s*:/i },
    { name: 'physical left/right offset property', re: /(?:^|[;{\s])(?:left|right)\s*:/im },
    { name: 'physical text-align left/right', re: /\btext-align\s*:\s*(?:left|right)\b/i },
    { name: 'physical float/clear left/right', re: /\b(?:float|clear)\s*:\s*(?:left|right)\b/i },
  ];

  it('contains zero physical left/right layout properties and includes RTL + reduced-motion support', () => {
    for (const relPath of cssFiles) {
      const fullPath = path.join(ROOT_DIR, relPath);
      const raw = fs.readFileSync(fullPath, 'utf8');
      const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, '');
      assert.ok(stripped.trim().length > 200, `${relPath} unexpectedly empty`);

      for (const { name, re } of forbiddenPatterns) {
        assert.equal(re.test(raw), false, `${relPath} violates RTL ban (${name}) in raw CSS`);
        assert.equal(re.test(stripped), false, `${relPath} violates RTL ban (${name}) in stripped CSS`);
      }
    }

    const mainCss = fs.readFileSync(path.join(ROOT_DIR, 'css/main.css'), 'utf8');
    assert.ok(mainCss.includes('margin-inline-start') || mainCss.includes('padding-inline-start'));
    assert.ok(mainCss.includes('era-1') && mainCss.includes('era-2') && mainCss.includes('era-3') && mainCss.includes('era-nuclear'));
    assert.ok(mainCss.includes('Noto Sans Arabic') && mainCss.includes('Noto Sans Devanagari'));

    const dqCss = fs.readFileSync(path.join(ROOT_DIR, 'css/dq-theme.css'), 'utf8');
    const newsCss = fs.readFileSync(path.join(ROOT_DIR, 'css/newspaper.css'), 'utf8');
    assert.ok(newsCss.includes('@keyframes newspaperSpinIn'));
    assert.ok(newsCss.includes('prefers-reduced-motion'));
    assert.ok(newsCss.includes('.reduced-motion'));
    assert.ok(newsCss.includes('inset-inline-end'));

    // v6 3:4 charcoal pixel portrait frames & 16:9 pixel event art slots
    for (const [label, cssText] of [['main.css', mainCss], ['dq-theme.css', dqCss], ['newspaper.css', newsCss]]) {
      assert.match(cssText, /aspect-ratio:\s*3\s*\/\s*4\b/, `${label} missing 3:4 portrait aspect-ratio`);
      assert.match(cssText, /background:\s*#26282e\b/i, `${label} missing #26282e charcoal backdrop`);
      assert.match(cssText, /object-fit:\s*cover\b/, `${label} missing object-fit: cover`);
      assert.match(cssText, /object-position:\s*50%\s+15%/, `${label} missing top-biased 50% 15% portrait crop`);
      assert.match(cssText, /image-rendering:\s*pixelated\b/, `${label} missing image-rendering: pixelated`);
      assert.match(cssText, /box-shadow:\s*inset\s+0\s+0\s+0\s+2px\b/, `${label} missing double-pixel inset brass border`);
      assert.equal(/drop-shadow\s*\(/i.test(cssText), false, `${label} must not retain legacy portrait drop-shadow`);
    }
    assert.equal(/object-fit:\s*contain\b/.test(dqCss), false, 'dq-theme.css must not override portraits to object-fit: contain');
    assert.match(mainCss, /\.scene-banner-art\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9\b/s);
    assert.match(newsCss, /\.newspaper-art-slot\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9\b/s);
    assert.equal(/aspect-ratio:\s*16\s*\/\s*10\b/.test(newsCss), false, 'newspaper.css must upgrade 16:10 art slot to 16:9');
  });
});

describe('atlas.js M1 placeholder / M2 upgrade contract and era_themes.js', () => {
  it('provides clean M1 SVG/Emoji placeholders without missing-image errors and upgrades cleanly in M2', async () => {
    const atlas = await import('../js/ui/atlas.js');

    const loadedM1 = await atlas.initAtlasManifests();
    assert.equal(loadedM1, false);
    assert.equal(atlas.isM2ArtLoaded(), false);

    const spriteHtml = atlas.renderSpriteHtml('icons_moods', 'ecstatic', 28);
    assert.ok(typeof spriteHtml === 'string' && spriteHtml.includes('ecstatic'));
    assert.equal(/<img\b/i.test(spriteHtml), false, 'M1 sprite placeholder must not emit <img> URLs');

    for (const key of EVENT_ILLUSTRATION_KEYS) {
      const [category, ...rest] = key.split('_');
      const subtype = rest.join('_');
      const url = atlas.getEventArtUrl(category, subtype);
      assert.ok(typeof url === 'string' && url.startsWith('data:image/svg+xml'), `Expected inline SVG in M1 for ${key}`);
      const decoded = decodeURIComponent(url.slice(url.indexOf(',') + 1));
      assert.ok(decoded.includes('viewBox="0 0 640 360"'), `Expected 16:9 640x360 SVG viewBox for ${key}`);
    }

    for (const role of ['finance', 'military', 'tech', 'diplomacy', 'interior', 'broker']) {
      const pUrl = atlas.getOfficialPortraitUrl(role, 'east_asia');
      assert.ok(typeof pUrl === 'string' && pUrl.startsWith('data:image/svg+xml'));
      const decoded = decodeURIComponent(pUrl.slice(pUrl.indexOf(',') + 1));
      assert.ok(decoded.includes('viewBox="0 0 240 320"'), `Expected 3:4 240x320 SVG viewBox for ${role}`);
      assert.ok(decoded.includes('fill="#26282e"'), `Expected #26282e charcoal backdrop for ${role}`);
    }
    assert.ok(atlas.getWorldMapUrl().startsWith('data:image/svg+xml'));

    // Upgrade to M2 manifest
    const loadedM2 = await atlas.initAtlasManifests({
      manifests: {
        icons_moods: {
          image: 'assets/atlases/icons_moods.png',
          width: 1024,
          height: 1024,
          frames: {
            ecstatic: { x: 256, y: 0, w: 256, h: 256 },
          },
        },
      },
    });
    assert.equal(loadedM2, true);
    assert.equal(atlas.isM2ArtLoaded(), true);
    assert.equal(atlas.getEventArtUrl('tech', 'ai_robot'), 'assets/events/tech_ai_robot.png');
    assert.equal(atlas.getEventArtUrl('economy', 'chips'), 'assets/events/economy_other.png');
    atlas.setAvailableEventArt([...LEGACY_EVENT_ILLUSTRATION_KEYS, 'economy_chips']);
    assert.equal(atlas.getEventArtUrl('economy', 'chips'), 'assets/events/economy_chips.png');
    assert.equal(atlas.getEventArtUrl('tech', 'quantum'), 'assets/events/tech_other.png');
    // String iterables must be rejected and safely fall back to the 28 legacy baseline keys
    atlas.setAvailableEventArt('economy_chips');
    assert.equal(atlas.getEventArtUrl('tech', 'ai_robot'), 'assets/events/tech_ai_robot.png');
    assert.equal(atlas.getEventArtUrl('economy', 'chips'), 'assets/events/economy_other.png');
    assert.equal(atlas.getOfficialPortraitUrl('tech', 'east_asia'), 'assets/officials/tech_east_asia.png');
    assert.equal(atlas.getWorldMapUrl(), 'assets/map/world_blur_dq.png');
    const m2Sprite = atlas.renderSpriteHtml('icons_moods', 'ecstatic', 32);
    assert.ok(m2Sprite.includes('assets/atlases/icons_moods.png'));

    // Verify 'sas-islam' maps consistently to 'mena_south_asia' (both with and without region: 'asia')
    assert.equal(atlas.resolveOfficialVariant({ culture: 'sas-islam' }), 'mena_south_asia');
    assert.equal(atlas.resolveOfficialVariant({ region: 'asia', continent: 'asia', culture: 'sas-islam' }), 'mena_south_asia');
    assert.equal(atlas.resolveOfficialVariant({ region: 'asia', culture: 'sinic' }), 'east_asia');
    assert.equal(atlas.resolveOfficialVariant({ culture: 'anglo' }), 'western');
    assert.equal(atlas.resolveOfficialVariant({ culture: 'west-africa' }), 'africa_latam');

    // Reset back to M1 clean state for subsequent tests
    await atlas.initAtlasManifests({ reset: true });
    assert.equal(atlas.isM2ArtLoaded(), false);

    // Fetch path populates availableEventArt from events/manifest.json and defaults safely to 28 legacy keys on failure
    const origFetch = globalThis.fetch;
    try {
      globalThis.fetch = async (url) => {
        if (String(url).endsWith('events/manifest.json')) {
          return {
            ok: true,
            async json() {
              return { version: 6, available: [...LEGACY_EVENT_ILLUSTRATION_KEYS, 'economy_chips'] };
            },
          };
        }
        return {
          ok: true,
          async json() {
            return { image: 'assets/atlases/icons_moods.png', width: 1024, height: 1024, frames: { ecstatic: { x: 0, y: 0, w: 256, h: 256 } } };
          },
        };
      };
      const fetchedOk = await atlas.initAtlasManifests({ fetchManifests: true, sliceUiAtlas: false });
      assert.equal(fetchedOk, true);
      assert.equal(atlas.getEventArtUrl('economy', 'chips'), 'assets/events/economy_chips.png');
      assert.equal(atlas.getEventArtUrl('tech', 'quantum'), 'assets/events/tech_other.png');

      globalThis.fetch = async (url) => {
        if (String(url).endsWith('events/manifest.json')) {
          return { ok: false, status: 404, async json() { return {}; } };
        }
        return {
          ok: true,
          async json() {
            return { image: 'assets/atlases/icons_moods.png', width: 1024, height: 1024, frames: { ecstatic: { x: 0, y: 0, w: 256, h: 256 } } };
          },
        };
      };
      await atlas.initAtlasManifests({ fetchManifests: true, sliceUiAtlas: false });
      assert.equal(atlas.getEventArtUrl('economy', 'chips'), 'assets/events/economy_other.png');
      assert.equal(atlas.getEventArtUrl('tech', 'ai_robot'), 'assets/events/tech_ai_robot.png');
    } finally {
      globalThis.fetch = origFetch;
      await atlas.initAtlasManifests({ reset: true });
    }
  });

  it('switches 3 era themes and nuclear winter on DOM and runs safely without DOM', async () => {
    const eraThemes = await import('../js/ui/era_themes.js');

    assert.equal(eraThemes.applyEraTheme(2008, 0), 'era-1');
    assert.equal(eraThemes.applyEraTheme(2035, 0), 'era-2');
    assert.equal(eraThemes.applyEraTheme(2080, 0), 'era-3');
    assert.equal(eraThemes.applyEraTheme(2050, 45), 'era-nuclear');

    const mockDoc = createMockDocument();
    const res = eraThemes.applyEraTheme(2040, 0, mockDoc.body);
    assert.equal(res, 'era-2');
    assert.equal(mockDoc.body.classList.contains('era-2'), true);
    assert.equal(mockDoc.body.dataset.era, 'era-2');
    assert.equal(mockDoc.documentElement.classList.contains('era-2'), true);
  });
});

describe('newspaper.js vintage EXTRA! modal', () => {
  it('renders masthead, flag, headline, art slot, official mood badge, cost/fallback seals, and 3-media strip safely', async () => {
    const i18n = await import('../js/i18n/index.js');
    const newspaper = await import('../js/ui/newspaper.js');

    await i18n.initI18n('zh-CN');
    const st = createCountryState('CHN', makeRng(7));
    st.year = 2035;
    st.pc = 1;
    st.swissFund = 2;
    st.economy = 30;
    const officialMoods = computeOfficialMoods(st, { year: 2035 });
    const ev = EVENTS_BY_ID.cho_bm_offshore_yacht_receipt || ALL_EVENTS.find((e) => e.options?.length >= 2);
    assert.ok(ev);

    // 1. Safe in headless Node without DOM (S$ cost badge + insufficient state)
    const headless = newspaper.showNewspaperModal(ev, st, officialMoods, () => {});
    assert.equal(headless.mounted, false);
    assert.ok(headless.html.includes('newspaper-sheet'));
    assert.ok(headless.html.includes('assets/flags/cn.svg'));
    assert.ok(headless.html.includes('official-mood-badge'));
    assert.ok(headless.html.includes('newspaper-media-strip'));
    assert.ok(headless.html.includes('width="1024" height="576"'), 'Expected 16:9 event img attributes in newspaper modal');
    assert.ok(headless.html.includes('width="480" height="640"'), 'Expected 3:4 portrait img attributes in newspaper modal');
    assert.ok(headless.html.includes('S$'));

    const moodView = await import('../js/ui/mood_view.js');
    const cardHtml = moodView.renderOfficialWithMood('tech', st.culture, officialMoods.tech);
    assert.ok(cardHtml.includes('width="480" height="640"'), 'Expected 3:4 portrait img attributes in mood_view');
    assert.equal(cardHtml.includes('width="512" height="512"'), false, 'Legacy 512x512 square attributes must be removed');

    // 1b. Era 1 event with failed cond triggers contextual fallback badge + treasury $ badge
    const histEv = EVENTS_BY_ID.hist_2000_dotcom_bust;
    assert.ok(histEv);
    const histHeadless = newspaper.showNewspaperModal(histEv, st, officialMoods, () => {});
    assert.ok(histHeadless.model.options.some((o) => o.willFallback));
    assert.ok(histHeadless.html.includes('newspaper-fallback-pill'));
    assert.ok(histHeadless.html.includes('$'));

    // 2. Interactive DOM mount, button click -> onPick, Escape guard, and reduced-motion flag
    const mockDoc = createMockDocument();
    let picked = null;
    const mounted = newspaper.showNewspaperModal(
      ev,
      st,
      officialMoods,
      (key) => {
        picked = key;
      },
      { document: mockDoc, reducedMotion: true, world: { year: 2035 } },
    );

    assert.equal(mounted.mounted, true);
    assert.equal(mockDoc.body.children.length, 1);
    assert.equal(mounted.element.classList.contains('reduced-motion'), true);
    assert.ok(mounted.choiceButtons.length >= 2);
    assert.equal(mounted.choiceButtons[0].disabled, false, 'Unaffordable swissFund option with fallbackOption remains clickable');
    assert.equal(mounted.model.options[0].willFallback, true);
    assert.equal(mounted.model.options[0].raw.fallbackReason, 'swissFund');

    // Without fallbackOption, unaffordable swissFund option stays disabled
    const noFbEv = {
      ...ev,
      options: ev.options.map((o, idx) => (idx === 0 ? { ...o, fallbackOption: undefined } : o)),
    };
    const noFbHeadless = newspaper.showNewspaperModal(noFbEv, st, officialMoods, () => {});
    assert.equal(noFbHeadless.model.options[0].enabled, false);
    assert.equal(noFbHeadless.model.options[0].willFallback, false);

    // Escape must be ignored on multi-option choice modals (must not fire disabled options[0] or any option)
    for (const fn of [...(mockDoc.listeners.keydown || [])]) {
      fn({ key: 'Escape' });
    }
    assert.equal(picked, null, 'Escape must not trigger any option on multi-choice modal');
    assert.equal(mockDoc.body.children.length, 1, 'Multi-choice modal must remain open on Escape');

    const targetBtn = mounted.choiceButtons.find((b) => !b.disabled) || mounted.choiceButtons[0];
    targetBtn.click();
    assert.equal(picked, targetBtn.dataset.optionKey);
    assert.equal(mockDoc.body.children.length, 0, 'Modal should close after picking an option');

    // 3. Zero-option event creates __ack__ seal and allows Escape to dismiss
    picked = null;
    const ackMounted = newspaper.showNewspaperModal(
      { id: 'log_test', era: 1, category: 'politics', subtype: 'other', speakerRole: 'interior', options: [] },
      st,
      officialMoods,
      (key) => {
        picked = key;
      },
      { document: mockDoc, reducedMotion: false },
    );
    assert.equal(ackMounted.mounted, true);
    assert.equal(ackMounted.element.getAttribute('data-motion'), 'spin');
    assert.equal(ackMounted.choiceButtons.length, 1);
    for (const fn of [...(mockDoc.listeners.keydown || [])]) {
      fn({ key: 'Escape' });
    }
    assert.equal(picked, '__ack__');
    assert.equal(mockDoc.body.children.length, 0);

    // 4. All 6 official roles resolve real translated default reasonKey when officialMood is null or partial
    const roles = ['finance', 'military', 'tech', 'diplomacy', 'interior', 'broker'];
    for (const lang of ['zh-CN', 'en']) {
      await i18n.setLang(lang);
      for (const role of roles) {
        const nullModel = newspaper.buildNewspaperModel(
          { id: 'log_test', category: 'politics', subtype: 'other', speakerRole: role, options: [] },
          st,
          null,
        );
        assert.ok(nullModel.moodReason.length > 0);
        assert.equal(
          nullModel.moodReason.startsWith('mood.reason.'),
          false,
          `Unresolved default reasonKey for role=${role} in ${lang}: ${nullModel.moodReason}`,
        );

        const partialModel = newspaper.buildNewspaperModel(
          { id: 'log_test', category: 'politics', subtype: 'other', speakerRole: role, options: [] },
          st,
          {},
        );
        assert.equal(
          partialModel.moodReason.startsWith('mood.reason.'),
          false,
        );
      }
    }
  });

  it('shows localized gentle fallback badges for cond, pc, and swissFund while keeping buttons clickable', async () => {
    const i18n = await import('../js/i18n/index.js');
    const newspaper = await import('../js/ui/newspaper.js');
    const { chooseAutoOption } = await import('../js/engine/auto_agent.js');
    await i18n.initI18n('en');

    const st = createCountryState('SGP', makeRng(11));
    st.year = 2040;
    st.pc = 0;
    st.swissFund = 0;
    const synthEv = {
      id: 'hist_2000_dotcom_bust',
      category: 'economy',
      subtype: 'market',
      speakerRole: 'finance',
      options: [
        {
          key: 'opt_cond',
          cond: () => false,
          effects: { economy: 12 },
          fallbackOption: { key: 'opt_cond', effects: { economy: -6, stability: -6 } },
        },
        {
          key: 'opt_pc',
          cost: { pc: 15 },
          effects: { economy: 10 },
          fallbackOption: { key: 'opt_pc', effects: { economy: 2, stability: 2 } },
        },
        {
          key: 'opt_swiss',
          cost: { swissFund: 20 },
          effects: { economy: 10 },
          fallbackOption: { key: 'opt_swiss', effects: { economy: 1 } },
        },
      ],
    };

    const m = newspaper.buildNewspaperModel(synthEv, st, null, { world: { year: 2040 } });
    const html = newspaper.renderNewspaperMarkup(m);
    assert.deepEqual(m.options.map((o) => o.fallbackReason), ['cond', 'pc', 'swissFund']);
    assert.ok(m.options.every((o) => o.enabled === true && o.willFallback === true));
    assert.equal(html.includes(' disabled'), false, 'Fallback-backed buttons must remain clickable');
    assert.ok(html.includes('data-fallback-reason="cond"'));
    assert.ok(html.includes('data-fallback-reason="pc"'));
    assert.ok(html.includes('data-fallback-reason="swissFund"'));
    assert.ok(html.includes('newspaper-choice-btn--fallback'));

    // auto_agent must score fallbackOption.effects instead of unreachable primary effects
    const picked = chooseAutoOption(st, { year: 2040 }, synthEv, 'balanced', makeRng(9));
    assert.equal(picked.key, 'opt_pc');
    await i18n.setLang('zh-CN');
  });
});

describe('v6-P1 three-column game screen & detailed end screen rendering', () => {
  it('renders 3-column game layout with inline quick strip, policy drawer, ambient delta chips, and world_headline tag', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderScreenHtml } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('zh-CN');

    const world = createWorldState('JPN', makeRng(21));
    const st = createCountryState('JPN', makeRng(22));
    st.year = 2008;
    const sampleEv = ALL_EVENTS.find((e) => e.id === 'hist_2000_dotcom_bust') || ALL_EVENTS[0];
    st.historyLog = [
      { year: 2003, kind: 'world_headline', eventId: sampleEv.id, category: 'economy', subtype: 'market' },
      { year: 2005, kind: 'ambient', eventId: sampleEv.id, category: 'tech', subtype: 'ai_robot', deltas: { economy: 2, treasury: -4, happiness: 0 } },
      { year: 2008, kind: 'event', eventId: sampleEv.id, category: 'politics', subtype: 'reform', optionKey: sampleEv.options?.[0]?.key || null },
    ];

    const html = renderScreenHtml('game', {
      screen: 'game',
      st,
      world,
      peers: [],
      speed: 2,
      paused: false,
      autoMode: false,
      fxEnabled: true,
      reducedMotion: false,
      selfStack: [],
      pendingMedia: null,
    });

    assert.ok(html.includes('game-col--left'));
    assert.ok(html.includes('game-col--center'));
    assert.ok(html.includes('game-col--right'));
    assert.ok(html.includes('data-hud="year-progress"'));
    assert.ok(html.includes('data-policy-menu="budgetFocus"'));
    assert.ok(html.includes('data-policy-menu="diploStance"'));
    assert.ok(html.includes('data-policy-menu="regimeTrack"'));
    assert.ok(html.includes('data-policy-menu="draft"'));
    assert.ok(html.includes('data-policy-menu="actions"'));
    assert.ok(html.includes('data-quick-policy-slot="budgetFocus"'));
    assert.ok(html.includes('data-quick-policy-slot="diploStance"'));
    assert.ok(html.includes('data-quick-policy-slot="regimeTrack"'));
    assert.equal(html.includes('data-quick-policy-slot="secretProject"'), false);
    assert.ok(html.includes('data-hud="mil-sub-bars"'));
    assert.ok(html.includes('data-hud="v39-summary"'));
    assert.ok(html.includes('data-hud="v39-axes"'));
    assert.equal(html.includes('data-action="open-world-map"'), false);
    assert.ok(html.includes('data-hud="chronicle-player"'));
    assert.ok(html.includes('data-hud="chronicle-world"'));
    assert.ok(html.includes('data-hud="world-map-inline"'));
    assert.ok(html.includes('chronicle-item--headline'));
    assert.ok(html.includes('chronicle-item--ambient'));
    assert.ok(html.includes('chronicle-cat-pill'));
    assert.ok(html.includes('<span class="chronicle-subtype">AI 机器</span>'), 'Known subtype should render localized label');
    assert.match(html, /<span class="chronicle-subtype">[^<]*(?:<bdi[^>]*>)?market(?:<\/bdi>)?<\/span>/, 'Unknown subtype should gracefully fall back to raw token');
    assert.ok(html.includes('data-delta-key="economy"'));
    assert.ok(html.includes('data-delta-key="treasury"'));
    assert.equal(html.includes('data-delta-key="happiness"'), false, 'Zero delta must be omitted');
    assert.equal((html.match(/class="[^"]*\bcentury-cell\b/g) || []).length, 100);
    assert.equal((html.match(/class="[^"]*\bofficial-card\b/g) || []).length, 6);

    const renderSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/ui/render.js'), 'utf8');
    assert.equal(/[\u4E00-\u9FFF]/.test(renderSrc), false, 'js/ui/render.js must not contain hardcoded Chinese');
  });

  it('renders detailed end screen with summary strip, 6-part review, 6 grade cards, and 7-dim 193-nation table modes', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderScreenHtml } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('en');

    const world = createWorldState('SGP', makeRng(31));
    const st = createCountryState('SGP', makeRng(32));
    st.year = 2100;
    st.eraStamps = [
      { year: 2000, era: 1, gdp: st.initGdp, tech: 45, regime: 'parliament' },
      { year: 2026, era: 2, gdp: st.initGdp * 2, tech: 72, regime: 'technocracy' },
      { year: 2060, era: 3, gdp: st.initGdp * 4, tech: 118, regime: 'technocracy' },
    ];
    const baseVm = { screen: 'end', st, world, peers: [], selfStack: [] };

    const top20Html = renderScreenHtml('end', baseVm);
    assert.ok(top20Html.includes('end-summary-strip'));
    assert.ok(top20Html.includes('end-review-panel'));
    for (const secId of ['origin', 'era_arc', 'turning_points', 'scorecard', 'peers', 'verdict']) {
      assert.ok(top20Html.includes(`data-review-section="${secId}"`), `Missing review section ${secId}`);
    }
    assert.equal((top20Html.match(/class="review-grade-card"/g) || []).length, 6);
    assert.equal((top20Html.match(/data-rank-sort="/g) || []).length, 7);
    assert.equal((top20Html.match(/<tr class="rank-row/g) || []).length, 20);
    assert.ok(top20Html.includes('<bdi dir="ltr">'));
    assert.ok(top20Html.includes('data-action="export-poster"'));
    assert.ok(top20Html.includes('data-action="go-home"'));

    const allHtml = renderScreenHtml('end', { ...baseVm, endRankState: { viewMode: 'all', sortBy: 'tech' } });
    assert.equal((allHtml.match(/<tr class="rank-row/g) || []).length, 193);
    assert.ok(allHtml.includes('data-sort-by="tech"'));

    const winHtml = renderScreenHtml('end', { ...baseVm, endRankState: { viewMode: 'window', sortBy: 'power' } });
    const winCount = (winHtml.match(/<tr class="rank-row/g) || []).length;
    assert.ok(winCount >= 6 && winCount <= 11, `Expected ±5 window of 6-11 rows, got ${winCount}`);
    assert.ok(winHtml.includes('is-player'));

    await i18n.setLang('zh-CN');
  });

  it('orders chronicle-item modifiers after base .chronicle-item rule in css/main.css', () => {
    const css = fs.readFileSync(path.join(ROOT_DIR, 'css/main.css'), 'utf8');
    const baseIdx = css.indexOf('.chronicle-item {');
    const warnIdx = css.indexOf('.chronicle-item--warn {');
    assert.ok(baseIdx > 0, 'Missing base .chronicle-item rule');
    assert.ok(warnIdx > baseIdx, 'Expected .chronicle-item--warn after base rule');
    for (const mod of ['.chronicle-item--ambient {', '.chronicle-item--headline {', '.chronicle-item--choice {']) {
      const modIdx = css.indexOf(mod);
      assert.ok(modIdx > baseIdx, `Expected ${mod} after base .chronicle-item rule`);
      assert.ok(modIdx < warnIdx, `Expected ${mod} before .chronicle-item--warn rule`);
    }
  });

  it('clears active search query matching player when clicking Jump to ±5 or toggle-expand', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderApp } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('en');

    const world = createWorldState('USA', makeRng(41));
    const st = createCountryState('USA', makeRng(42));
    st.year = 2100;

    const makeStubEl = () => ({
      value: '',
      innerHTML: '',
      textContent: '',
      attributes: {},
      setAttribute(k, v) { this.attributes[k] = String(v); },
      querySelector() { return null; },
    });
    const tableWrap = makeStubEl();
    const countEl = makeStubEl();
    const searchEl = makeStubEl();
    const contEl = makeStubEl();
    contEl.value = 'all';
    const statusEl = makeStubEl();
    statusEl.value = 'all';
    const jumpBtn = makeStubEl();
    const expandBtn = makeStubEl();
    const map = new Map([
      ['#end-ranking-table-wrap', tableWrap],
      ['#end-ranking-count', countEl],
      ['#end-rank-search', searchEl],
      ['[data-rank-filter="continent"]', contEl],
      ['[data-rank-filter="status"]', statusEl],
      ['[data-rank-action="jump-player"]', jumpBtn],
      ['[data-rank-action="toggle-expand"]', expandBtn],
    ]);
    const appEl = {
      innerHTML: '',
      querySelector: (sel) => map.get(sel) || null,
      querySelectorAll: () => [],
    };

    renderApp(appEl, null, null, { screen: 'end', st, world, peers: [], selfStack: [] });

    // Search narrows to player's own country ('USA' -> 1 row)
    searchEl.value = 'USA';
    searchEl.oninput({ target: { value: 'USA' } });
    assert.equal((tableWrap.innerHTML.match(/<tr class="rank-row/g) || []).length, 1);

    // Clicking ±5 must unconditionally clear search and display the ±5 neighborhood window (> 1 row)
    jumpBtn.onclick();
    assert.equal(searchEl.value, '');
    const jumpRows = (tableWrap.innerHTML.match(/<tr class="rank-row/g) || []).length;
    assert.ok(jumpRows > 1 && jumpRows <= 11, `Expected ±5 window (>1 and <=11 rows), got ${jumpRows}`);
    assert.ok(tableWrap.innerHTML.includes('is-player'));
    assert.ok(tableWrap.innerHTML.includes('data-iso3="USA"'));

    // Also clears active search when clicking toggle-expand so view matches All 193
    searchEl.value = 'USA';
    searchEl.oninput({ target: { value: 'USA' } });
    assert.equal((tableWrap.innerHTML.match(/<tr class="rank-row/g) || []).length, 1);
    expandBtn.onclick();
    assert.equal(searchEl.value, '');
    assert.equal((tableWrap.innerHTML.match(/<tr class="rank-row/g) || []).length, 193);

    await i18n.setLang('zh-CN');
  });

  it('renders .scene-banner-art with 1024x576 image for recent events and falls back to SVG when historyLog is empty', async () => {
    const i18n = await import('../js/i18n/index.js');
    const atlas = await import('../js/ui/atlas.js');
    const { renderScreenHtml, renderApp } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('en');

    const world = createWorldState('JPN', makeRng(51));
    const st = createCountryState('JPN', makeRng(52));
    st.historyLog = [];

    const emptyHtml = renderScreenHtml('game', {
      screen: 'game',
      st,
      world,
      peers: [],
      selfStack: [],
      pendingMedia: null,
    });
    assert.ok(emptyHtml.includes('scene-banner-svg'), 'Year 2000 empty log must render SVG scene banner');
    assert.equal(emptyHtml.includes('class="scene-banner-art"'), false, 'Empty log must not render .scene-banner-art');

    const sampleEv = ALL_EVENTS.find((e) => e.category === 'tech' && e.subtype) || ALL_EVENTS[0];
    st.year = 2006;
    st.historyLog = [
      { year: 2006, kind: 'event', eventId: sampleEv.id, category: sampleEv.category, subtype: sampleEv.subtype },
    ];

    const m1Html = renderScreenHtml('game', {
      screen: 'game',
      st,
      world,
      peers: [],
      selfStack: [],
      pendingMedia: null,
    });
    assert.ok(m1Html.includes('class="scene-banner-art"'), 'Recent event must render .scene-banner-art');
    assert.match(m1Html, /<img[^>]*width="1024"[^>]*height="576"[^>]*>/, 'Scene banner art must declare 1024x576 dimensions');
    assert.ok(m1Html.includes('scene-banner-art__caption'), 'Scene banner art should include compact bottom caption');
    assert.equal(m1Html.includes('onerror='), false, 'Must not emit inline JS onerror attributes');

    try {
      await atlas.initAtlasManifests({
        manifests: { icons_metrics: { frames: {} } },
        sliceUiAtlas: false,
      });
      const m2Html = renderScreenHtml('game', {
        screen: 'game',
        st,
        world,
        peers: [],
        selfStack: [],
        pendingMedia: null,
      });
      assert.match(m2Html, /src="assets\/events\/[a-z0-9_]+\.png"/, 'M2 scene banner art must load assets/events PNG');
      assert.ok(m2Html.includes('data-fallback-src="data:image/svg+xml'), 'M2 scene banner art must expose SVG fallback URI');

      const fakeImg = {
        src: 'assets/events/missing.png',
        dataset: { fallbackSrc: atlas.getEventArtFallbackDataUri(sampleEv.category, sampleEv.subtype) },
        onerror: null,
      };
      const fakeApp = {
        innerHTML: '',
        querySelector: (sel) => (sel === '.scene-banner-art img[data-fallback-src]' ? fakeImg : null),
        querySelectorAll: () => [],
      };
      renderApp(fakeApp, null, null, { screen: 'game', st, world, peers: [], selfStack: [], pendingMedia: null });
      assert.equal(typeof fakeImg.onerror, 'function', 'renderApp must bind safe onerror fallback listener');
      fakeImg.onerror();
      assert.ok(fakeImg.src.startsWith('data:image/svg+xml'), 'onerror handler must swap broken PNG to SVG data URI');
      assert.equal(fakeImg.onerror, null, 'onerror handler must clear itself after swapping');
    } finally {
      await atlas.initAtlasManifests({ reset: true });
      await i18n.setLang('zh-CN');
    }
  });
});

function createInteractiveDom({ vw = 1440, vh = 900 } = {}) {
  const win = { innerWidth: vw, innerHeight: vh };
  const byId = new Map();
  const docListeners = new Map();

  const VOID_TAGS = new Set(['img', 'input', 'br', 'hr', 'meta', 'link']);

  const decodeEntities = (str) => String(str || '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

  const makeClassList = (el) => {
    const set = new Set();
    const sync = () => {
      el._className = [...set].join(' ');
      el.attributes.class = el._className;
    };
    return {
      add: (...cls) => {
        cls.filter(Boolean).forEach((c) => set.add(c));
        sync();
      },
      remove: (...cls) => {
        cls.forEach((c) => set.delete(c));
        sync();
      },
      toggle: (c, force) => {
        if (force === true) set.add(c);
        else if (force === false) set.delete(c);
        else if (set.has(c)) set.delete(c);
        else set.add(c);
        sync();
        return set.has(c);
      },
      contains: (c) => set.has(c),
      _syncFromString(str) {
        set.clear();
        String(str || '').split(/\s+/).filter(Boolean).forEach((c) => set.add(c));
      },
    };
  };

  const makeStyle = () => {
    const map = new Map();
    return {
      setProperty: (k, v) => map.set(k, String(v)),
      getPropertyValue: (k) => map.get(k) || '',
      removeProperty: (k) => map.delete(k),
    };
  };

  const matchesSimple = (el, s) => {
    if (!el || !el.tagName) return false;
    let rest = s.trim();
    if (!rest) return false;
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
    const attrMatches = [...rest.matchAll(/\[([a-zA-Z0-9_-]+)(?:(\^|\*)?="([^"]*)")?\]/g)];
    for (const m of attrMatches) {
      const attrName = m[1];
      const op = m[2];
      const attrVal = m[3];
      const actual = el.getAttribute(attrName);
      if (actual === null) return false;
      if (attrVal !== undefined) {
        if (op === '^') {
          if (!actual.startsWith(attrVal)) return false;
        } else if (op === '*') {
          if (!actual.includes(attrVal)) return false;
        } else if (actual !== attrVal) {
          return false;
        }
      }
    }
    return true;
  };

  const matchesSelector = (el, selGroup) => {
    for (const sel of selGroup.split(',')) {
      const parts = sel.trim().split(/\s+/).filter(Boolean);
      if (parts.length === 0) continue;
      if (!matchesSimple(el, parts[parts.length - 1])) continue;
      let ok = true;
      let cur = el.parentNode;
      for (let i = parts.length - 2; i >= 0; i -= 1) {
        const part = parts[i];
        if (part === '>') {
          continue;
        }
        const needDirect = parts[i + 1] === '>';
        if (needDirect) {
          if (!cur || !matchesSimple(cur, part)) {
            ok = false;
            break;
          }
          cur = cur.parentNode;
        } else {
          while (cur && !matchesSimple(cur, part)) {
            cur = cur.parentNode;
          }
          if (!cur) {
            ok = false;
            break;
          }
          cur = cur.parentNode;
        }
      }
      if (ok) return true;
    }
    return false;
  };

  const collectAll = (root, sel, out = []) => {
    for (const child of root.children || []) {
      if (matchesSelector(child, sel)) out.push(child);
      collectAll(child, sel, out);
    }
    return out;
  };

  const detachChildren = (parent) => {
    for (const oldChild of parent.children || []) {
      oldChild.parentNode = null;
    }
    parent.children = [];
  };

  const parseHtmlInto = (parent, htmlStr) => {
    detachChildren(parent);
    const stack = [parent];
    const tokenRe = /<\/([a-zA-Z0-9_-]+)\s*>|<([a-zA-Z0-9_-]+)((?:\s+[a-zA-Z0-9_:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
    let m;
    while ((m = tokenRe.exec(String(htmlStr || ''))) !== null) {
      if (m[1]) {
        const closeTag = m[1].toUpperCase();
        for (let i = stack.length - 1; i >= 1; i -= 1) {
          if (stack[i].tagName === closeTag) {
            stack.length = i;
            break;
          }
        }
      } else if (m[2]) {
        const tag = m[2].toLowerCase();
        const attrStr = m[3] || '';
        const selfClose = Boolean(m[4]) || VOID_TAGS.has(tag);
        const node = makeElement(tag);
        const attrRe = /([a-zA-Z0-9_:-]+)(?:="([^"]*)")?/g;
        let am;
        while ((am = attrRe.exec(attrStr)) !== null) {
          node.setAttribute(am[1], am[2] !== undefined ? decodeEntities(am[2]) : '');
        }
        stack[stack.length - 1].appendChild(node);
        if (!selfClose) {
          stack.push(node);
        }
      } else if (m[5]) {
        const txt = decodeEntities(m[5]);
        const cur = stack[stack.length - 1];
        cur._textContent = (cur._textContent || '') + txt;
      }
    }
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
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      docListeners.get(type)?.delete(fn);
    },
    dispatchEvent(evt) {
      for (const fn of [...(docListeners.get(evt.type) || [])]) {
        fn(evt);
      }
    },
    getListenerCount(type) {
      return docListeners.get(type)?.size || 0;
    },
  };

  const makeElement = (tagName = 'div') => {
    const listeners = new Map();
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
      _textContent: '',
      _innerHTML: '',
      dir: '',
      open: false,
      hidden: false,
      disabled: false,
      scrollTop: 0,
      value: '',
      src: '',
      alt: '',
      width: 960,
      height: 540,
      _rect: { left: 100, top: 100, width: 90, height: 28, right: 190, bottom: 128 },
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
      get firstChild() { return this.children[0] || null; },
      get firstElementChild() { return this.children[0] || null; },
      get textContent() {
        if (this.children.length === 0) return this._textContent;
        return this._textContent + this.children.map((c) => c.textContent).join('');
      },
      set textContent(val) {
        detachChildren(this);
        this._textContent = String(val ?? '');
      },
      get isConnected() {
        let cur = this;
        while (cur) {
          if (cur === doc.documentElement || cur === doc) return true;
          cur = cur.parentNode;
        }
        return false;
      },
      get innerHTML() { return this._innerHTML; },
      set innerHTML(val) {
        this._innerHTML = String(val ?? '');
        this._textContent = '';
        parseHtmlInto(this, this._innerHTML);
      },
      setAttribute(name, val) {
        const str = String(val ?? '');
        this.attributes[name] = str;
        if (name === 'id') this.id = str;
        if (name === 'class') this.className = str;
        if (name === 'dir') this.dir = str;
        if (name === 'src') this.src = str;
        if (name === 'alt') this.alt = str;
        if (name === 'open') this.open = true;
        if (name === 'hidden') this.hidden = true;
        if (name === 'disabled') this.disabled = true;
        if (name === 'value') this.value = str;
        if (name.startsWith('data-')) {
          const camel = name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          this.dataset[camel] = str;
        }
      },
      removeAttribute(name) {
        delete this.attributes[name];
        if (name === 'open') this.open = false;
        if (name === 'hidden') this.hidden = false;
        if (name === 'disabled') this.disabled = false;
      },
      getAttribute(name) {
        return Object.hasOwn(this.attributes, name) ? this.attributes[name] : null;
      },
      appendChild(child) {
        if (child.parentNode && Array.isArray(child.parentNode.children)) {
          const idx = child.parentNode.children.indexOf(child);
          if (idx >= 0) child.parentNode.children.splice(idx, 1);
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
        if (idx >= 0) this.children.splice(idx, 0, newNode);
        else this.children.push(newNode);
        return newNode;
      },
      removeChild(child) {
        const idx = this.children.indexOf(child);
        if (idx >= 0) {
          this.children.splice(idx, 1);
          child.parentNode = null;
        }
        return child;
      },
      remove() {
        if (this.parentNode && Array.isArray(this.parentNode.children)) {
          const idx = this.parentNode.children.indexOf(this);
          if (idx >= 0) this.parentNode.children.splice(idx, 1);
          this.parentNode = null;
        }
      },
      contains(target) {
        let cur = target;
        while (cur) {
          if (cur === this) return true;
          cur = cur.parentNode;
        }
        return false;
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
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        listeners.get(type)?.delete(fn);
      },
      dispatchEvent(evt) {
        if (!evt.target) evt.target = this;
        evt.currentTarget = this;
        let cur = evt.target;
        while (cur) {
          for (const fn of [...(cur._listeners?.get(evt.type) || [])]) {
            fn(evt);
          }
          cur = cur.parentNode;
        }
        if (evt.bubbles !== false) {
          doc.dispatchEvent(evt);
        }
      },
      getContext(type) {
        if (this.tagName === 'CANVAS' && type === '2d') {
          return {
            save() {},
            restore() {},
            beginPath() {},
            ellipse() {},
            arc() {},
            fill() {},
            stroke() {},
            fillRect() {},
            moveTo() {},
            lineTo() {},
            fillText() {},
            drawImage() {},
          };
        }
        return null;
      },
      getBoundingClientRect() {
        if (!this.isConnected) {
          return { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
        }
        return { ...this._rect };
      },
      _listeners: listeners,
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
  doc.body.appendChild(appEl);
  doc.body.appendChild(modalRoot);
  doc.body.appendChild(fxRoot);

  return { doc, win, appEl, modalRoot, fxRoot };
}

describe('Task 6 center column layout, dual chronicles, inline world map, and live patchGameScreen', () => {
  it('places .year-progress after .macro-pills, renders 5-btn policy bar without open-world-map, places .world-map-inline after .game-media-section, and evaluates .synergy-strip purely from policies', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderScreenHtml } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('en');

    const world = createWorldState('SGP', makeRng(71));
    const st = createCountryState('SGP', makeRng(72));
    st.year = 2012;
    st.policies = {
      ...st.policies,
      budgetFocus: 'tax_haven',
      diploStance: 'neutral',
    };
    st.taxHavenStreak = 2;
    st.activeSynergies = []; // Empty engine field; display must compute world_vault purely

    const html = renderScreenHtml('game', {
      screen: 'game',
      runToken: 3,
      st,
      world,
      peers: [],
      speed: 2,
      paused: false,
      autoMode: false,
      selfStack: [],
      yearClock: {
        year: 2012,
        running: true,
        paused: false,
        waiting: false,
        stepping: false,
        ended: false,
        speed: 2,
        baseProgress: 0.4,
        startedAt: null,
        durationMs: 1250,
      },
      pendingMedia: null,
    });

    assert.ok(html.includes('macro-pills'));
    assert.ok(html.includes('data-hud="year-progress"'));
    assert.ok(html.indexOf('data-hud="year-progress"') > html.indexOf('macro-pills'), '.year-progress must appear after .macro-pills');
    assert.ok(html.indexOf('data-hud="year-progress"') < html.indexOf('quick-policy-panel'), '.year-progress must sit inside .scene-panel before .quick-policy-panel');

    for (const menuKey of ['budgetFocus', 'diploStance', 'regimeTrack', 'draft', 'actions']) {
      assert.ok(html.includes(`data-policy-menu="${menuKey}"`), `Missing policy menu button: ${menuKey}`);
    }
    for (const slotKey of ['budgetFocus', 'diploStance', 'regimeTrack']) {
      assert.ok(html.includes(`data-policy-panel="${slotKey}"`), `Missing policy popover panel: ${slotKey}`);
      assert.ok(html.includes(`data-quick-policy-slot="${slotKey}"`), `Missing quick chip group: ${slotKey}`);
    }
    assert.equal(html.includes('data-action="open-world-map"'), false, 'open-world-map button must be removed');
    assert.ok(html.indexOf('world-map-inline') > html.indexOf('game-media-section'), '.world-map-inline must follow .game-media-section');
    assert.ok(html.includes('synergy-strip'), 'Pure display .synergy-strip must render for tax_haven + neutral');
    assert.ok(html.includes('World Safe-Deposit Vault'), 'Expected world_vault synergy label');

    await i18n.setLang('zh-CN');
  });

  it('splits dual chronicles 50/50, deduplicates world_headline across st.historyLog and world.worldLog, and formats all 17 world.worldLog kinds with XSS escaping', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderScreenHtml, formatWorldLogItem } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('en');

    const sampleEv = ALL_EVENTS.find((e) => e.id === 'hist_2000_dotcom_bust') || ALL_EVENTS[0];
    const worldOnlyHeadline = ALL_EVENTS.find((e) => e.id !== sampleEv.id) || sampleEv;

    // Case 1: world_headline ONLY in st.historyLog -> renders ONCE in chronicle-world, ZERO in chronicle-player
    const worldA = createWorldState('JPN', makeRng(81));
    const stA = createCountryState('JPN', makeRng(82));
    stA.year = 2005;
    stA.historyLog = [
      { year: 2003, kind: 'world_headline', eventId: sampleEv.id, category: 'economy', subtype: 'market' },
      { year: 2004, kind: 'policy', slot: 'budgetFocus', value: 'industry' },
    ];
    worldA.worldLog = [];

    const htmlA = renderScreenHtml('game', { screen: 'game', st: stA, world: worldA, peers: [], selfStack: [] });
    const playerStartA = htmlA.indexOf('data-hud="chronicle-player"');
    const worldStartA = htmlA.indexOf('data-hud="chronicle-world"');
    const mediaStartA = htmlA.indexOf('data-hud="media-section"');
    assert.ok(playerStartA > 0 && worldStartA > playerStartA && mediaStartA > worldStartA);
    const playerSliceA = htmlA.slice(playerStartA, worldStartA);
    const worldSliceA = htmlA.slice(worldStartA, mediaStartA);
    assert.equal((playerSliceA.match(/chronicle-item--headline/g) || []).length, 0, 'chronicle-player must exclude world_headline');
    assert.equal((worldSliceA.match(/chronicle-item--headline/g) || []).length, 1, 'chronicle-world must include st.historyLog-only world_headline once');

    // Case 2: duplicated in both world.worldLog AND st.historyLog -> STILL renders only ONCE
    worldA.worldLog = [
      { year: 2003, kind: 'world_headline', eventId: sampleEv.id, category: 'economy', subtype: 'market' },
    ];
    const htmlB = renderScreenHtml('game', { screen: 'game', st: stA, world: worldA, peers: [], selfStack: [] });
    const worldSliceB = htmlB.slice(htmlB.indexOf('data-hud="chronicle-world"'), htmlB.indexOf('data-hud="media-section"'));
    assert.equal((worldSliceB.match(/chronicle-item--headline/g) || []).length, 1, 'Duplicate world_headline across worldLog & historyLog must render once');

    // Case 3: all 17 worldLog kinds format cleanly with 18x13 flags, peer badge, singularity track->wonder mapping, and XSS escaping
    const allKinds = [
      { year: 2004, kind: 'world_headline', eventId: worldOnlyHeadline.id, category: 'tech', subtype: 'ai_robot' },
      { year: 2028, kind: 'war_start', attacker: 'POL', defender: 'DEU', involvesPeer: true },
      { year: 2029, kind: 'war_treaty', victor: 'DEU', loser: 'POL', involvesPeer: true },
      { year: 2032, kind: 'war_annex', victor: 'FRA', loser: 'BEL', involvesPeer: false },
      { year: 2035, kind: 'war_nuke', victor: 'USA', target: 'RUS', winter: 18.4, involvesPeer: false },
      { year: 2042, kind: 'singularity', iso3: 'SGP', track: 'agi', isPeer: true },
      { year: 2075, kind: 'nation_submerged', iso3: 'TUV', isPeer: false },
      { year: 2065, kind: 'nation_dissolved', iso3: 'VEN', isPeer: false },
      { year: 2050, kind: 'global_alert', alertKind: 'doomsday_50', value: 52 },
      { year: 2051, kind: 'global_alert', alertKind: 'nuclear_winter_20', value: 24.5 },
      { year: 2030, kind: 'peer_bankruptcy', iso3: 'ARG', bankruptCount: 2, isPeer: true },
      { year: 2031, kind: 'peer_coup', iso3: 'ARG', factionId: 'hawks', regime: 'strongman', isPeer: true },
      { year: 2032, kind: 'peer_ultimatum', iso3: 'ARG', factionId: 'workers', isPeer: true },
      { year: 2033, kind: 'peer_scandal', iso3: 'ARG', ledgerCount: 3, isPeer: true },
      { year: 2034, kind: 'peer_project', iso3: 'SGP', projectId: 'space_elevator', isPeer: true },
      { year: 2035, kind: 'peer_regime', iso3: 'SGP', from: 'parliament', to: 'technocracy', isPeer: true },
      { year: 2036, kind: 'peer_rank_jump', iso3: 'SGP', rankBefore: 42, rankAfter: 25, isPeer: true },
      { year: 2037, kind: 'peer_rank_jump', iso3: 'ARG', rankBefore: 20, rankAfter: 35, isPeer: true },
      { year: 2038, kind: 'peer_death', iso3: 'ARG', reason: 'dissolved', isPeer: true },
    ];
    for (const entry of allKinds) {
      const rendered = formatWorldLogItem(entry, 'en');
      assert.ok(rendered.includes('chronicle-meta-row'), `Missing meta-row for ${entry.kind}`);
      assert.ok(rendered.includes('chronicle-body'), `Missing body for ${entry.kind}`);
      assert.equal(/undefined|NaN|\{[a-zA-Z0-9_]+\}/.test(rendered), false, `Unresolved placeholder in ${entry.kind}: ${rendered}`);
      if (entry.isPeer || entry.involvesPeer) {
        assert.ok(rendered.includes('>Peer<'), `Missing peer badge for ${entry.kind}`);
      }
      if (entry.kind === 'singularity') {
        assert.ok(rendered.includes('AGI Global Dominance'), 'Singularity track must resolve to wonder label');
      }
    }
    const xssEntry = { year: 2030, kind: 'peer_bankruptcy', iso3: '<script>alert(1)</script>', bankruptCount: 1, isPeer: true };
    const xssOut = formatWorldLogItem(xssEntry, 'en');
    assert.equal(xssOut.includes('<script>'), false, 'formatWorldLogItem must escape HTML payloads');

    await i18n.setLang('zh-CN');
  });

  it('uses aria-disabled + .is-disabled on blocked policy chips, rejects clicks with warn bubble + ! PC float, preserves DOM nodes on patchGameScreen, and cleans document listeners on remount', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderApp } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    const { resetHudFx } = await import('../js/ui/hud_fx.js');
    await i18n.initI18n('en');

    const { doc, appEl, modalRoot, fxRoot } = createInteractiveDom();
    const world = createWorldState('USA', makeRng(91));
    const st = createCountryState('USA', makeRng(92));
    st.year = 2005;
    st.pc = 0; // Insufficient PC for budget switch
    const sampleEv = ALL_EVENTS.find((e) => e.category && e.subtype) || ALL_EVENTS[0];
    st.historyLog = [
      { year: 2003, kind: 'event', eventId: sampleEv.id, category: sampleEv.category, subtype: sampleEv.subtype },
    ];

    let policySwitches = 0;
    const actions = {
      onSwitchPolicy: () => {
        policySwitches += 1;
        return { ok: false, reason: 'insufficient_pc' };
      },
      onSpendSwiss: () => ({ ok: false, reason: 'insufficient_swiss_fund' }),
    };

    const vm1 = {
      screen: 'game',
      runToken: 1,
      st,
      world,
      peers: [],
      speed: 1,
      paused: false,
      selfStack: [],
      yearClock: { year: 2005, running: true, paused: false, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0, startedAt: null, durationMs: 2500 },
    };

    renderApp(appEl, modalRoot, fxRoot, vm1, actions);

    // Verify aria-disabled + .is-disabled without native disabled on insufficient-PC chip
    const blockedChip = appEl.querySelector('[data-quick-policy-slot="budgetFocus"][data-quick-policy-value="industry"]');
    assert.ok(blockedChip);
    assert.equal(blockedChip.getAttribute('aria-disabled'), 'true');
    assert.equal(blockedChip.classList.contains('is-disabled'), true);
    assert.equal(blockedChip.getAttribute('disabled'), null, 'Blocked chip must not use native disabled attribute');

    // Switch worldMap rank mode, then open menu & expand details, scroll chronicles
    const prosperityTab = appEl.querySelector('.world-tab-btn[data-rank-mode="prosperity"]');
    prosperityTab.dispatchEvent({ type: 'click', target: prosperityTab, bubbles: true });

    const budgetMenuBtn = appEl.querySelector('[data-policy-menu="budgetFocus"]');
    budgetMenuBtn.dispatchEvent({ type: 'click', target: budgetMenuBtn, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false, 'Menu click must open popover');

    const facDetails = appEl.querySelector('.factions-collapse');
    facDetails.open = true;

    const playerScroll = appEl.querySelector('.chronicle-list--player');
    const worldScroll = appEl.querySelector('.chronicle-list--world');
    playerScroll.scrollTop = 120;
    worldScroll.scrollTop = 85;

    // Clicking blocked chip must NOT call onSwitchPolicy or mutate st.policies, and must show warn bubble + ! PC float
    blockedChip.dispatchEvent({ type: 'click', target: blockedChip, bubbles: true });
    assert.equal(policySwitches, 0, 'Blocked aria-disabled chip must not invoke onSwitchPolicy');
    assert.equal(st.policies.budgetFocus, 'balanced');
    assert.equal(blockedChip.classList.contains('anim-shake-x'), true, 'Blocked chip must trigger shake animation');
    const warnBubble = doc.body.querySelector('.official-bubble.is-warn');
    assert.ok(warnBubble, 'Blocked chip click must show warn official bubble');
    const warnFloat = doc.body.querySelector('.combat-float.is-warn');
    assert.ok(warnFloat, 'Insufficient PC click must emit ! PC warning float');

    // Capture exact DOM node references before incremental patchGameScreen
    const sceneImgBefore = appEl.querySelector('.scene-banner-art img');
    const portraitImgsBefore = appEl.querySelectorAll('.official-portrait-img');
    const canvasBefore = appEl.querySelector('.world-map-canvas');
    assert.ok(sceneImgBefore && portraitImgsBefore.length === 6 && canvasBefore);

    // Advance year without changing runKey -> patchGameScreen runs
    st.year = 2006;
    st.pc = 5;
    st.policies = { ...st.policies, budgetFocus: 'tax_haven', diploStance: 'neutral' };
    st.taxHavenStreak = 2;
    st.historyLog.push({ year: 2006, kind: 'policy', slot: 'budgetFocus', value: 'tax_haven' });
    world.worldLog.push({ year: 2006, kind: 'war_start', attacker: 'POL', defender: 'DEU', involvesPeer: true });

    renderApp(appEl, modalRoot, fxRoot, {
      ...vm1,
      st,
      world,
      yearClock: { ...vm1.yearClock, year: 2006 },
    }, actions);

    assert.equal(appEl.querySelector('.scene-banner-art img'), sceneImgBefore, 'Scene <img> must be preserved when src unchanged');
    // Fallback onerror switches src to SVG data URI while data-art-url stays unchanged -> next year patch still preserves <img>
    sceneImgBefore.onerror?.();
    assert.ok(sceneImgBefore.src.startsWith('data:image/svg+xml'), 'Fallback must replace src with SVG data URI');
    st.year = 2007;
    renderApp(appEl, modalRoot, fxRoot, {
      ...vm1,
      st,
      world,
      yearClock: { ...vm1.yearClock, year: 2007 },
    }, actions);
    assert.equal(appEl.querySelector('.scene-banner-art img'), sceneImgBefore, 'Scene <img> with SVG fallback must be preserved when data-art-url unchanged');
    const budgetHeadIcon = appEl.querySelector('[data-policy-panel="budgetFocus"] .quick-popover-head strong')?.getAttribute('data-qp-icon');
    assert.equal(budgetHeadIcon, 'tax_haven', 'patchQuickPolicyPanel must sync popover head icon across policy changes');
    const portraitImgsAfter = appEl.querySelectorAll('.official-portrait-img');
    for (let i = 0; i < 6; i += 1) {
      assert.equal(portraitImgsAfter[i], portraitImgsBefore[i], `Official portrait #${i} must be preserved`);
    }
    assert.equal(appEl.querySelector('.world-map-canvas'), canvasBefore, 'World map <canvas> must be preserved');
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false, 'activePolicyMenu must persist across year ticks');
    assert.equal(appEl.querySelector('.world-tab-btn[data-rank-mode="prosperity"]').classList.contains('dq-btn--primary'), true, 'worldMapRankMode must persist');
    assert.equal(appEl.querySelector('.factions-collapse').open, true, '<details>.open must persist');
    assert.equal(appEl.querySelector('.chronicle-list--player').scrollTop, 120, 'Player chronicle scrollTop must persist');
    assert.equal(appEl.querySelector('.chronicle-list--world').scrollTop, 85, 'World chronicle scrollTop must persist');
    assert.ok(appEl.querySelector('.chronicle-list--player .chronicle-item.is-new-entry'), 'New player entry must get .is-new-entry');
    assert.ok(appEl.querySelector('.chronicle-list--world .chronicle-item.is-new-entry'), 'New world entry must get .is-new-entry');
    assert.ok(appEl.querySelector('.synergy-strip')?.textContent.includes('World Safe-Deposit Vault'), 'Pure display synergy-strip must update on patch');

    // Touch double-tap arming: 1st touch arms without executing; 2nd touch executes and clears arm
    const readyChip = appEl.querySelector('[data-quick-policy-slot="budgetFocus"][data-quick-policy-value="industry"]');
    assert.equal(readyChip.getAttribute('aria-disabled'), null, 'Chip must become enabled once PC >= cost');
    readyChip.dispatchEvent({ type: 'pointerdown', target: readyChip, pointerType: 'touch', bubbles: true });
    readyChip.dispatchEvent({ type: 'click', target: readyChip, pointerType: 'touch', bubbles: true });
    assert.equal(policySwitches, 0, 'First touch must arm without executing action');
    assert.equal(readyChip.classList.contains('is-touch-armed'), true, 'First touch must add .is-touch-armed');
    assert.ok(doc.body.querySelector('.official-bubble__touch-hint'), 'First touch preview bubble must show confirm hint');

    readyChip.dispatchEvent({ type: 'pointerdown', target: readyChip, pointerType: 'touch', bubbles: true });
    readyChip.dispatchEvent({ type: 'click', target: readyChip, pointerType: 'touch', bubbles: true });
    assert.equal(policySwitches, 1, 'Second touch on armed chip must execute action');
    assert.equal(readyChip.classList.contains('is-touch-armed'), false, 'Executing must clear .is-touch-armed');

    // Touch tap on currently active policy chip shows preview bubble; outside click dismisses preview without dismissing timed confirm
    if (appEl.querySelector('.quick-policy-popover').hidden) {
      budgetMenuBtn.dispatchEvent({ type: 'click', target: budgetMenuBtn, bubbles: true });
    }
    const currentChip = appEl.querySelector('[data-quick-policy-slot="budgetFocus"][data-quick-policy-value="tax_haven"]');
    assert.ok(currentChip);
    currentChip.dispatchEvent({ type: 'pointerdown', target: currentChip, pointerType: 'touch', bubbles: true });
    currentChip.dispatchEvent({ type: 'click', target: currentChip, pointerType: 'touch', bubbles: true });
    assert.ok(doc.body.querySelector('.official-bubble.is-preview'), 'Tapping current policy chip must show preview bubble');
    prosperityTab.dispatchEvent({ type: 'click', target: prosperityTab, bubbles: true });
    assert.equal(doc.body.querySelector('.official-bubble.is-preview'), null, 'Outside document click must dismiss preview bubble even without touchArm');

    // Clicking blank space inside popover clears touch arm & hides preview bubble while keeping popover open
    budgetMenuBtn.dispatchEvent({ type: 'click', target: budgetMenuBtn, bubbles: true });
    readyChip.dispatchEvent({ type: 'pointerdown', target: readyChip, pointerType: 'touch', bubbles: true });
    readyChip.dispatchEvent({ type: 'click', target: readyChip, pointerType: 'touch', bubbles: true });
    assert.equal(readyChip.classList.contains('is-touch-armed'), true);
    assert.ok(doc.body.querySelector('.official-bubble.is-preview'));
    const panelHead = appEl.querySelector('[data-policy-panel="budgetFocus"] .quick-popover-head');
    assert.ok(panelHead);
    panelHead.dispatchEvent({ type: 'click', target: panelHead, pointerType: 'touch', bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false, 'Clicking blank popover area must keep popover open');
    assert.equal(readyChip.classList.contains('is-touch-armed'), false, 'Clicking blank popover area must clear touch arm');
    assert.equal(doc.body.querySelector('.official-bubble.is-preview'), null, 'Clicking blank popover area must dismiss preview bubble');

    // Switching to another policy tab clears prior touch arm & stale preview bubble
    readyChip.dispatchEvent({ type: 'pointerdown', target: readyChip, pointerType: 'touch', bubbles: true });
    readyChip.dispatchEvent({ type: 'click', target: readyChip, pointerType: 'touch', bubbles: true });
    assert.equal(readyChip.classList.contains('is-touch-armed'), true);
    const diploMenuBtn = appEl.querySelector('[data-policy-menu="diploStance"]');
    assert.ok(diploMenuBtn);
    diploMenuBtn.dispatchEvent({ type: 'click', target: diploMenuBtn, pointerType: 'touch', bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false, 'Switching tab must keep popover open');
    assert.equal(readyChip.classList.contains('is-touch-armed'), false, 'Switching policy tab must clear previous tab touch arm');
    assert.equal(doc.body.querySelector('.official-bubble.is-preview'), null, 'Switching policy tab must dismiss stale preview bubble');

    // Hybrid device: keyboard activation (detail === 0, pointerType === '') after touch executes on first press
    budgetMenuBtn.dispatchEvent({ type: 'click', target: budgetMenuBtn, pointerType: 'touch', bubbles: true });
    readyChip.dispatchEvent({ type: 'click', target: readyChip, pointerType: '', detail: 0, bubbles: true });
    assert.equal(policySwitches, 2, 'Keyboard Enter/Space click after touch must activate immediately without arming');
    assert.equal(readyChip.classList.contains('is-touch-armed'), false);

    // Hybrid device: mouse pointerover after touch unlocks hover preview and resets lastPointerType
    readyChip.dispatchEvent({ type: 'pointerdown', target: readyChip, pointerType: 'touch', bubbles: true });
    readyChip.dispatchEvent({ type: 'click', target: readyChip, pointerType: 'touch', bubbles: true });
    panelHead.dispatchEvent({ type: 'click', target: panelHead, pointerType: 'touch', bubbles: true });
    currentChip.dispatchEvent({ type: 'pointerover', target: currentChip, pointerType: 'mouse', bubbles: true });
    await new Promise((r) => setTimeout(r, 260));
    assert.ok(doc.body.querySelector('.official-bubble.is-preview'), 'Mouse pointerover after touch must restore hover preview bubble');
    readyChip.dispatchEvent({ type: 'click', target: readyChip, bubbles: true });
    assert.equal(policySwitches, 3, 'Mouse pointerover must clear sticky touch state so mouse click activates directly');

    // Escape and outside-click close popover; remounting / leaving to home cleans up document listeners without leak
    const listenersDuringGame = doc.getListenerCount('click') + doc.getListenerCount('keydown');
    assert.ok(listenersDuringGame >= 2, 'Expected active document listeners during game');
    doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true, 'Escape must close popover');

    budgetMenuBtn.dispatchEvent({ type: 'click', target: budgetMenuBtn, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false);
    prosperityTab.dispatchEvent({ type: 'click', target: prosperityTab, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true, 'Outside click must close popover');

    renderApp(appEl, modalRoot, fxRoot, { ...vm1, runToken: 2 }, actions);
    assert.equal(doc.getListenerCount('click') + doc.getListenerCount('keydown'), listenersDuringGame, 'Remounting game must not leak duplicate document listeners');

    // End screen emits data-num-key / data-num-target / data-bar-key counters cleanly and cleans game document listeners
    st.year = 2100;
    renderApp(appEl, modalRoot, fxRoot, { screen: 'end', st, world, peers: [], selfStack: [] }, actions);
    assert.equal(doc.getListenerCount('click'), 0, 'Transitioning to end must clean up game document click listener');
    assert.equal(doc.getListenerCount('keydown'), 0, 'Transitioning to end must clean up game document keydown listener');
    assert.ok(appEl.querySelector('[data-num-key="endSurvived"][data-num-target]'));
    assert.ok(appEl.querySelector('[data-num-key="endContinentRank"][data-num-total]'));
    assert.ok(appEl.querySelector('[data-num-key="endSizePct"][data-num-target]'));
    assert.equal(appEl.querySelectorAll('[data-num-key^="reviewScore:"]').length, 6);
    assert.equal(appEl.querySelectorAll('[data-bar-key^="reviewGrade:"]').length, 6);

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });

  it('keeps .quick-policy-popover open and preserves bubble anchor when upgrading tech to maxLevel or appeasing faction detaches clicked button', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderApp } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    const { resetHudFx } = await import('../js/ui/hud_fx.js');
    await i18n.initI18n('en');

    const { doc, appEl, modalRoot, fxRoot } = createInteractiveDom({ vw: 390, vh: 844 });
    const world = createWorldState('USA', makeRng(95));
    const st = createCountryState('USA', makeRng(96));
    st.year = 2040;
    st.tech = 140;
    st.treasury = 120;
    st.swissFund = 20;
    st.techLevels.ai = 4;
    st.factions.hawks = 22;
    st.activeUltimatums = { hawks: { issuedYear: 2039, deadlineYear: 2041 } };

    const vm = {
      screen: 'game',
      runToken: 1,
      st,
      world,
      peers: [],
      speed: 1,
      paused: false,
      selfStack: [],
      yearClock: { year: 2040, running: true, paused: false, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0, startedAt: null, durationMs: 2500 },
    };

    const actions = {
      onAppeaseFaction: (fid) => {
        st.factions[fid] = 36;
        delete st.activeUltimatums[fid];
        renderApp(appEl, modalRoot, fxRoot, vm, actions);
        return { ok: true };
      },
    };

    renderApp(appEl, modalRoot, fxRoot, vm, actions);

    // 1. Open budget popover, then appease hawks so hawks >= 30 detaches [data-appease-faction="hawks"]; narrow bubble must fall back to faction row
    const budgetMenuBtn = appEl.querySelector('[data-policy-menu="budgetFocus"]');
    budgetMenuBtn.dispatchEvent({ type: 'click', target: budgetMenuBtn, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false);

    // 2. Appease hawks so hawks >= 30 detaches [data-appease-faction="hawks"]; narrow bubble must fall back to faction row
    const hawksRow = appEl.querySelector('.faction-detail-row[data-faction="hawks"]');
    const hawksSlot = appEl.querySelector('[data-faction-actions="hawks"]');
    hawksRow._rect = { left: 24, top: 440, width: 220, height: 52, right: 244, bottom: 492 };
    hawksSlot._rect = { left: 24, top: 470, width: 0, height: 0, right: 24, bottom: 470 };
    const appeaseBtn = appEl.querySelector('[data-appease-faction="hawks"]');
    appeaseBtn._rect = { left: 24, top: 470, width: 140, height: 28, right: 164, bottom: 498 };

    appeaseBtn.dispatchEvent({ type: 'click', target: appeaseBtn, bubbles: true });

    assert.equal(appeaseBtn.isConnected, false, 'Appease button must be detached once faction >= 30');
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true, 'Outside self-detaching appease click must close open popover');
    const swissConfirmBubble = doc.body.querySelector('.official-bubble.is-confirm');
    assert.ok(swissConfirmBubble, 'Confirm bubble must appear after appeasing faction');
    assert.equal(swissConfirmBubble.getAttribute('data-arrow'), 'bottom', 'Confirm bubble must fall back to connected .faction-detail-row instead of top-center');
    // Outside document click must NOT dismiss timed confirm bubble
    const worldHeading = appEl.querySelector('.world-top-heading');
    worldHeading.dispatchEvent({ type: 'click', target: worldHeading, bubbles: true });
    assert.ok(doc.body.querySelector('.official-bubble.is-confirm'), 'Outside click must not dismiss timed confirm bubble');

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });
});

describe('Task 2: i18n cleanup, document.title sync, cache-busting, and leak guards', () => {
  it('1) exports LOCALE_BUNDLE_VERSION, busts index.html/locale imports (D5), and syncs document.title across zh-CN / en / ar', async () => {
    const i18n = await import('../js/i18n/index.js');
    assert.equal(typeof i18n.LOCALE_BUNDLE_VERSION, 'string');
    assert.equal(i18n.LOCALE_BUNDLE_VERSION, '20261206d');

    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const v = i18n.LOCALE_BUNDLE_VERSION;
    assert.ok(indexHtml.includes(`href="css/main.css?v=${v}"`), `index.html missing exact ?v=${v} on css/main.css`);
    assert.ok(indexHtml.includes(`href="css/dq-theme.css?v=${v}"`), `index.html missing exact ?v=${v} on css/dq-theme.css`);
    assert.ok(indexHtml.includes(`href="css/newspaper.css?v=${v}"`), `index.html missing exact ?v=${v} on css/newspaper.css`);
    assert.ok(indexHtml.includes(`src="js/main.js?v=${v}"`), `index.html missing exact ?v=${v} on js/main.js`);

    const i18nSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/i18n/index.js'), 'utf8');
    assert.ok(
      i18nSrc.includes('import(`./locales/${langCode}/${pathSuffix}.js?v=${LOCALE_BUNDLE_VERSION}`)'),
      'importOptionalLocale must append ?v=${LOCALE_BUNDLE_VERSION}',
    );

    const mockDoc = createMockDocument();
    mockDoc.title = 'initial';
    const prevDoc = globalThis.document;
    globalThis.document = mockDoc;
    try {
      for (const code of ['zh-CN', 'en', 'ar']) {
        await i18n.setLang(code, { persist: false });
        assert.equal(mockDoc.documentElement.lang, code);
        assert.equal(mockDoc.documentElement.dir, code === 'ar' ? 'rtl' : 'ltr');
        assert.equal(mockDoc.title, i18n.t('ui.app_title'), `document.title must match t('ui.app_title') for ${code}`);
        assert.notEqual(mockDoc.title, 'ui.app_title');
      }

      // Read-only document.title must not throw
      const frozenTitleDoc = createMockDocument();
      Object.defineProperty(frozenTitleDoc, 'title', {
        get() { return 'locked'; },
        configurable: true,
      });
      globalThis.document = frozenTitleDoc;
      await i18n.setLang('en', { persist: false });
      assert.equal(frozenTitleDoc.title, 'locked');
    } finally {
      globalThis.document = prevDoc;
      await i18n.setLang('zh-CN', { persist: false });
    }
  });

  it('2) localizes nuclear status enum and registrar/observer names in zh-CN dossier and end screens', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderApp } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('zh-CN');

    const rawRegistrars = ['Lin Mo', 'Elena Vance', 'Tariq Al-Mansoor', 'Kenji Sato', 'Sofia Morales'];
    const world = createWorldState('CHN', makeRng(201));

    for (const iso3 of ['CHN', 'ISR']) {
      const { appEl, modalRoot, fxRoot } = createInteractiveDom();
      renderApp(appEl, modalRoot, fxRoot, { screen: 'dossier', selectedIso3: iso3, world }, {});
      const html = appEl.innerHTML;
      assert.equal(/\bdeclared\b/.test(html), false, `Dossier ${iso3} leaked raw 'declared'`);
      assert.equal(/\bundeclared\b/.test(html), false, `Dossier ${iso3} leaked raw 'undeclared'`);
      for (const engName of rawRegistrars) {
        assert.equal(html.includes(engName), false, `Dossier ${iso3} leaked raw registrar '${engName}'`);
      }
      const cIdx = (iso3.charCodeAt(0) + iso3.charCodeAt(2)) % 5;
      const localizedReg = i18n.t(`dossier.registrar.${cIdx}`);
      assert.notEqual(localizedReg, `dossier.registrar.${cIdx}`);
      assert.ok(html.includes(localizedReg), `Dossier ${iso3} must render localized registrar ${localizedReg}`);
    }

    // End screen observer localized as well
    const st = createCountryState('CHN', makeRng(202));
    st.year = 2100;
    const { appEl: endApp, modalRoot: endModal, fxRoot: endFx } = createInteractiveDom();
    renderApp(endApp, endModal, endFx, { screen: 'end', st, world, peers: [], selfStack: [] }, {});
    const endHtml = endApp.innerHTML;
    for (const engName of rawRegistrars) {
      assert.equal(endHtml.includes(engName), false, `End screen leaked raw observer '${engName}'`);
    }
    const obsIdx = (2100 + 'CHN'.charCodeAt(0)) % 5;
    const localizedObs = i18n.t(`dossier.registrar.${obsIdx}`);
    assert.ok(endHtml.includes(localizedObs), `End screen must render localized observer ${localizedObs}`);
  });

  it('3) localizes quick-policy diplomacy cooldown badge (initial + patch), newspaper aria-label, and poster kicker', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderApp } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    const { resetHudFx } = await import('../js/ui/hud_fx.js');
    const newspaper = await import('../js/ui/newspaper.js');
    await i18n.initI18n('zh-CN');

    const { appEl, modalRoot, fxRoot } = createInteractiveDom();
    const world = createWorldState('CHN', makeRng(203));
    const st = createCountryState('CHN', makeRng(204));
    st.year = 2020;
    st.diploCooldownUntil = 2022;
    const vm = {
      screen: 'game',
      runToken: 101,
      st,
      world,
      peers: [],
      speed: 1,
      paused: false,
      selfStack: [],
      yearClock: { year: 2020, running: true, paused: false, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0, startedAt: null, durationMs: 2500 },
    };
    renderApp(appEl, modalRoot, fxRoot, vm, {});
    const badgeSlot = appEl.querySelector('[data-qp-badge="diploStance"]');
    assert.ok(badgeSlot, 'Expected diplomacy cooldown badge slot');
    const expected2 = i18n.t('game.quick_cd_badge', { years: 2 });
    assert.notEqual(expected2, 'game.quick_cd_badge');
    assert.equal(badgeSlot.textContent.includes('CD '), false, `Initial render leaked raw 'CD ': ${badgeSlot.textContent}`);
    assert.ok(badgeSlot.textContent.includes(expected2), `Expected localized badge '${expected2}' in '${badgeSlot.textContent}'`);
    assert.equal(appEl.innerHTML.includes('>CD 2<'), false, 'Initial app HTML must not contain raw CD 2');

    // Incremental patch update
    st.diploCooldownUntil = 2023;
    renderApp(appEl, modalRoot, fxRoot, vm, {});
    const expected3 = i18n.t('game.quick_cd_badge', { years: 3 });
    assert.equal(badgeSlot.textContent.includes('CD '), false, `Incremental patch leaked raw 'CD ': ${badgeSlot.textContent}`);
    assert.ok(badgeSlot.textContent.includes(expected3), `Expected patched badge '${expected3}' in '${badgeSlot.textContent}'`);
    assert.ok(badgeSlot.innerHTML.includes(expected3), `Expected patched innerHTML '${expected3}' in '${badgeSlot.innerHTML}'`);
    resetHudFx(appEl);

    // Newspaper media strip aria-label uses localized game.media_strip_title
    const ev = ALL_EVENTS.find((e) => e.options?.length >= 2);
    const officialMoods = computeOfficialMoods(st, { year: 2020 });
    const newsHtml = newspaper.buildNewspaperHtml(ev, st, officialMoods);
    assert.equal(newsHtml.includes('aria-label="media"'), false, 'newspaper.js must not hardcode aria-label="media"');
    assert.ok(
      newsHtml.includes(`aria-label="${i18n.t('game.media_strip_title')}"`),
      'newspaper.js media strip must use localized game.media_strip_title',
    );

    // Poster source must not hardcode kicker
    const posterSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/ui/poster.js'), 'utf8');
    assert.equal(posterSrc.includes('WORLD 2100 · CENTURY ARCHIVE'), false, 'poster.js must not hardcode kicker string');
    assert.ok(posterSrc.includes("t('poster.kicker')"), "poster.js must call t('poster.kicker')");
  });

  it('4) rejects lowercase camelCase internal identifiers (case-sensitive) across all 13 locales and in validateLocale', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { validateLocale } = await import('../scripts/validate_i18n.mjs');
    const bannedExplicit = /\b(?:secretLedger|nukeStatus|budgetFocus|diploStance|regimeTrack|secretProject|powerScore|prosperityScore)\b/;
    const camelRe = /\b[a-z]+[A-Z][A-Za-z0-9]*\b/g;
    const allow = new Set(['mRNA', 'DeFi', 'Web3', 'SaaS', 'iOS', 'WiFi', 'AfCFTA', 'kWh', 'MWh', 'TWh']);

    const collect = (node, prefix, out) => {
      if (typeof node === 'string') out.push([prefix, node]);
      else if (node && typeof node === 'object') {
        for (const [k, v] of Object.entries(node)) collect(v, prefix ? `${prefix}.${k}` : k, out);
      }
    };

    const hits = [];
    for (const { code } of i18n.SUPPORTED_LANGS) {
      for (const [file, exp] of [['ui', 'UI_COPY'], ['review', 'REVIEW_COPY'], ['endings', 'ENDING_COPY']]) {
        const mod = await import(`../js/i18n/locales/${code}/${file}.js`);
        const entries = [];
        collect(mod[exp], `${code}.${file}`, entries);
        for (const [keyPath, raw] of entries) {
          const stripped = raw.replace(/\{[^}]*\}/g, ' ');
          if (bannedExplicit.test(stripped)) hits.push(`${keyPath}: explicit banned token in ${JSON.stringify(raw)}`);
          for (const m of stripped.match(camelRe) || []) {
            if (!allow.has(m)) hits.push(`${keyPath}: camelCase '${m}' in ${JSON.stringify(raw)}`);
          }
        }
      }
    }
    assert.deepEqual(hits, [], `Unexpected camelCase leaks:\n${hits.join('\n')}`);

    // Verify en PascalCase PowerScore / ProsperityScore and valid tech tokens pass validator while lowercase fails
    const base = {
      ui: {
        'ui.a': 'PowerScore & ProsperityScore mRNA kWh',
        'ui.b': 'Clean label',
      },
      events: { 'media.ambient': { state: 's', market: 'm', tabloid: 't' } },
      endings: { e1: { title: 't', summary: 's', kw1: 'a', kw2: 'b', kw3: 'c', kw4: 'd' } },
      review: { 'review.r1': 'Clean review' },
    };
    const okRes = validateLocale('en', base, { target: structuredClone(base), baseLang: 'en' });
    assert.equal(okRes.ok, true, `PascalCase/tech allowlist should pass: ${(okRes._errors || []).join('; ')}`);

    const badTarget = structuredClone(base);
    badTarget.ui['ui.b'] = 'Writes to powerScore and secretLedger';
    const badRes = validateLocale('en', base, { target: badTarget, baseLang: 'en' });
    assert.equal(badRes.ok, false, 'Lowercase camelCase identifiers must fail validateLocale');
  });

  it('5) eliminates all Spec §6.2/§6.5 locale residual strings and provides all 11 new base UI keys (708 total)', async () => {
    const i18n = await import('../js/i18n/index.js');
    const newKeys = [
      'game.year_auto_paused',
      'game.quick_cd_badge',
      'dossier.nuke_status.none',
      'dossier.nuke_status.declared',
      'dossier.nuke_status.undeclared',
      'dossier.registrar.0',
      'dossier.registrar.1',
      'dossier.registrar.2',
      'dossier.registrar.3',
      'dossier.registrar.4',
      'poster.kicker',
    ];

    const collect = (node, prefix, out) => {
      if (typeof node === 'string') out.push([prefix, node]);
      else if (node && typeof node === 'object') {
        for (const [k, v] of Object.entries(node)) collect(v, prefix ? `${prefix}.${k}` : k, out);
      }
    };

    for (const { code } of i18n.SUPPORTED_LANGS) {
      const { UI_COPY } = await import(`../js/i18n/locales/${code}/ui.js`);
      assert.ok(Object.keys(UI_COPY).length >= 708, `${code}/ui.js must have at least 708 UI keys (got ${Object.keys(UI_COPY).length})`);
      for (const k of newKeys) {
        assert.equal(typeof UI_COPY[k], 'string', `Missing ${code}.ui.${k}`);
        assert.ok(UI_COPY[k].trim().length > 0, `Empty ${code}.ui.${k}`);
      }
      assert.ok(UI_COPY['game.year_auto_paused'].includes('{pct}'), `${code} game.year_auto_paused missing {pct}`);
      assert.ok(UI_COPY['game.quick_cd_badge'].includes('{years}'), `${code} game.quick_cd_badge missing {years}`);
    }

    for (const code of ['zh-CN', 'zh-TW']) {
      const { UI_COPY } = await import(`../js/i18n/locales/${code}/ui.js`);
      const { ENDING_COPY } = await import(`../js/i18n/locales/${code}/endings.js`);
      const entries = [];
      collect(UI_COPY, `${code}.ui`, entries);
      collect(ENDING_COPY, `${code}.endings`, entries);
      for (const [kp, val] of entries) {
        const s = val.replace(/\{[^}]*\}/g, ' ');
        assert.equal(/EXTRA/.test(s), false, `${kp} leaked EXTRA: ${val}`);
        assert.equal(/Era I\b/.test(s), false, `${kp} leaked Era I: ${val}`);
        assert.equal(/\(Power\)/.test(s), false, `${kp} leaked (Power): ${val}`);
        assert.equal(/\(Prosperity\)/.test(s), false, `${kp} leaked (Prosperity): ${val}`);
        assert.equal(/\bClub\b/.test(s), false, `${kp} leaked Club: ${val}`);
      }
    }

    const { UI_COPY: ptUi } = await import('../js/i18n/locales/pt/ui.js');
    for (const [k, v] of Object.entries(ptUi)) {
      assert.equal(/\bPowerScore\b|\bProsperityScore\b/.test(v), false, `pt.ui.${k} leaked score token: ${v}`);
    }

    const { UI_COPY: frUi } = await import('../js/i18n/locales/fr/ui.js');
    for (const [k, v] of Object.entries(frUi)) {
      const s = v.replace(/\{[^}]*\}/g, ' ');
      assert.equal(/\bGDP\b/.test(s), false, `fr.ui.${k} leaked GDP: ${v}`);
      assert.equal(/\bPPP\b/.test(s), false, `fr.ui.${k} leaked PPP: ${v}`);
      assert.equal(/\bvs 2000\b/i.test(s), false, `fr.ui.${k} leaked vs 2000: ${v}`);
    }

    const { UI_COPY: arUi } = await import('../js/i18n/locales/ar/ui.js');
    for (const [k, v] of Object.entries(arUi)) {
      assert.equal(/R&D/.test(v), false, `ar.ui.${k} leaked R&D: ${v}`);
    }

    const { UI_COPY: jaUi } = await import('../js/i18n/locales/ja/ui.js');
    const { UI_COPY: koUi } = await import('../js/i18n/locales/ko/ui.js');
    assert.equal(/EXTRA/.test(jaUi['newspaper.extra_badge']), false, `ja extra_badge leaked EXTRA: ${jaUi['newspaper.extra_badge']}`);
    assert.equal(/EXTRA/.test(koUi['newspaper.extra_badge']), false, `ko extra_badge leaked EXTRA: ${koUi['newspaper.extra_badge']}`);

    // Verify validateLocale enforces §6.5 residual guards while keeping native fr Archive/Continent
    const { validateLocale } = await import('../scripts/validate_i18n.mjs');
    const mk = (ui, endings = { e1: { title: 't', summary: 's', kw1: 'a', kw2: 'b', kw3: 'c', kw4: 'd' } }) => ({
      ui,
      events: { 'media.ambient': { state: 's', market: 'm', tabloid: 't' } },
      endings,
    });
    const baseEn = mk({ 'k1': 'Clean label', 'newspaper.extra_badge': 'EXTRA!' });
    assert.equal(validateLocale('fr', baseEn, { target: mk({ 'k1': 'Archive Continent PIB PPA Δ 2000', 'newspaper.extra_badge': 'EXTRA !' }), baseLang: 'en' }).ok, true);
    assert.equal(validateLocale('fr', baseEn, { target: mk({ 'k1': 'GDP Total', 'newspaper.extra_badge': 'EXTRA !' }), baseLang: 'en' }).ok, false);
    assert.equal(validateLocale('fr', baseEn, { target: mk({ 'k1': 'Rang vs 2000', 'newspaper.extra_badge': 'EXTRA !' }), baseLang: 'en' }).ok, false);
    assert.equal(validateLocale('pt', baseEn, { target: mk({ 'k1': 'PowerScore (Geral)', 'newspaper.extra_badge': 'EXTRA!' }), baseLang: 'en' }).ok, false);
    assert.equal(validateLocale('ar', baseEn, { target: mk({ 'k1': 'تمويل R&D', 'newspaper.extra_badge': 'عاجل' }), baseLang: 'en' }).ok, false);
    assert.equal(validateLocale('ja', baseEn, { target: mk({ 'k1': 'ok', 'newspaper.extra_badge': 'EXTRA!' }), baseLang: 'en' }).ok, false);
    assert.equal(validateLocale('ko', baseEn, { target: mk({ 'k1': 'ok', 'newspaper.extra_badge': 'EXTRA' }), baseLang: 'en' }).ok, false);
    assert.equal(validateLocale('zh-TW', baseEn, {
      target: mk({ 'k1': 'ok', 'newspaper.extra_badge': 'ok' }, { e1: { title: 'Test Club', summary: 's', kw1: 'a', kw2: 'b', kw3: 'c', kw4: 'd' } }),
      baseLang: 'en',
    }).ok, false);
  });
});

describe('Task 5: Quick Policy auto-pause, interactive six-minister advisory popover, and 2-year shake', () => {
  it('1) renders game.year_auto_paused in initial game HTML when yearClock.autoPaused is true', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderScreenHtml } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('en');

    const world = createWorldState('USA', makeRng(501));
    const st = createCountryState('USA', makeRng(502));
    st.year = 2005;
    const html = renderScreenHtml('game', {
      screen: 'game',
      st,
      world,
      peers: [],
      selfStack: [],
      paused: true,
      autoPaused: true,
      speed: 2,
      yearClock: {
        year: 2005,
        running: false,
        paused: true,
        autoPaused: true,
        waiting: false,
        stepping: false,
        ended: false,
        speed: 2,
        baseProgress: 0.35,
        startedAt: null,
        durationMs: 1250,
      },
    });
    assert.ok(html.includes(i18n.t('game.year_auto_paused', { pct: 35 })), 'Initial year-progress HTML must show game.year_auto_paused');
    await i18n.setLang('zh-CN');
  });

  it('2) wires Quick Policy auto-pause lock, single-choice auto-close (D1), close button, Escape, outside click, and tech multi-upgrade rule', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderApp } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    const { resetHudFx } = await import('../js/ui/hud_fx.js');
    await i18n.initI18n('en');

    const { doc, appEl, modalRoot, fxRoot } = createInteractiveDom({ vw: 390, vh: 844 });
    const world = createWorldState('USA', makeRng(503));
    const st = createCountryState('USA', makeRng(504));
    st.year = 2030;
    st.pc = 10;
    st.tech = 140;
    st.treasury = 120;
    st.policies.budgetFocus = 'balanced';

    const lockEvents = [];
    const vm = {
      screen: 'game',
      runToken: 10,
      st,
      world,
      peers: [],
      speed: 1,
      paused: false,
      autoPaused: false,
      selfStack: [],
      yearClock: { year: 2030, running: true, paused: false, autoPaused: false, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0.2, startedAt: null, durationMs: 2500 },
    };
    let allowPolicySwitch = true;
    const actions = {
      onOverlayOpen: (reason, opts) => {
        lockEvents.push(`acquire:${reason}${opts?.silent ? ':silent' : ''}`);
        return true;
      },
      onOverlayClose: (reason, opts) => {
        lockEvents.push(`release:${reason}${opts?.silent ? ':silent' : ''}`);
        return true;
      },
      onSwitchPolicy: (slot, val) => {
        if (!allowPolicySwitch) return { ok: false, reason: 'insufficient_pc' };
        st.policies[slot] = val;
        renderApp(appEl, modalRoot, fxRoot, vm, actions);
        return { ok: true };
      },
    };

    renderApp(appEl, modalRoot, fxRoot, vm, actions);

    // Every inline policy popover pane (budgetFocus, diploStance, regimeTrack) has a close button with aria-label = ui.close
    const closeBtns = appEl.querySelectorAll('[data-action="close-policy-popover"]');
    assert.equal(closeBtns.length, 3, 'All 3 inline quick-policy panes must expose a close button');
    assert.equal(closeBtns[0].getAttribute('aria-label'), i18n.t('ui.close'));

    const budgetBtn = appEl.querySelector('[data-policy-menu="budgetFocus"]');
    budgetBtn._rect = { left: 20, top: 380, width: 70, height: 34, right: 90, bottom: 414 };
    budgetBtn.dispatchEvent({ type: 'click', target: budgetBtn, bubbles: true });
    assert.deepEqual(lockEvents, ['acquire:policy-popover']);
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false);

    // Clicking current item keeps popover open and does NOT release lock
    const currentChip = appEl.querySelector('[data-quick-policy-slot="budgetFocus"][data-quick-policy-value="balanced"]');
    currentChip.dispatchEvent({ type: 'click', target: currentChip, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false);
    assert.deepEqual(lockEvents, ['acquire:policy-popover']);

    // Failed switch keeps popover open without release
    allowPolicySwitch = false;
    const indChip = appEl.querySelector('[data-quick-policy-slot="budgetFocus"][data-quick-policy-value="industry"]');
    indChip._rect = { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
    indChip.dispatchEvent({ type: 'click', target: indChip, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false);
    assert.deepEqual(lockEvents, ['acquire:policy-popover']);

    // Touch 1st tap arms without closing or releasing
    allowPolicySwitch = true;
    indChip.dispatchEvent({ type: 'pointerdown', target: indChip, pointerType: 'touch', bubbles: true });
    indChip.dispatchEvent({ type: 'click', target: indChip, pointerType: 'touch', bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false);
    assert.equal(indChip.classList.contains('is-touch-armed'), true);
    assert.deepEqual(lockEvents, ['acquire:policy-popover']);

    // Touch 2nd tap succeeds -> auto-closes, anchors confirm bubble to [data-policy-menu="budgetFocus"], releases lock
    indChip.dispatchEvent({ type: 'pointerdown', target: indChip, pointerType: 'touch', bubbles: true });
    indChip.dispatchEvent({ type: 'click', target: indChip, pointerType: 'touch', bubbles: true });
    assert.equal(st.policies.budgetFocus, 'industry');
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true, 'Successful policy switch must auto-close popover');
    assert.deepEqual(lockEvents, ['acquire:policy-popover', 'release:policy-popover']);
    const confirmBubble = doc.body.querySelector('.official-bubble.is-confirm');
    assert.ok(confirmBubble, 'Confirm bubble must render after auto-close');
    assert.notEqual(confirmBubble.style.getPropertyValue('transform'), 'translate3d(45px, 84px, 0)', 'Confirm bubble must anchor to visible [data-policy-menu] button');

    // Close button closes popover & releases lock
    lockEvents.length = 0;
    let focusedBudget = false;
    budgetBtn.focus = () => { focusedBudget = true; };
    budgetBtn.dispatchEvent({ type: 'click', target: budgetBtn, bubbles: true });
    const budgetClose = appEl.querySelector('[data-policy-panel="budgetFocus"] [data-action="close-policy-popover"]');
    budgetClose.dispatchEvent({ type: 'click', target: budgetClose, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true);
    assert.deepEqual(lockEvents, ['acquire:policy-popover', 'release:policy-popover']);
    assert.equal(focusedBudget, true, 'Close button should restore focus to menu trigger');

    // Escape closes popover & releases lock
    lockEvents.length = 0;
    focusedBudget = false;
    budgetBtn.dispatchEvent({ type: 'click', target: budgetBtn, bubbles: true });
    doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true);
    assert.deepEqual(lockEvents, ['acquire:policy-popover', 'release:policy-popover']);
    assert.equal(focusedBudget, true, 'Escape should restore focus to menu trigger');

    // Outside click closes popover & releases lock
    lockEvents.length = 0;
    budgetBtn.dispatchEvent({ type: 'click', target: budgetBtn, bubbles: true });
    const outsideEl = appEl.querySelector('.world-top-heading');
    outsideEl.dispatchEvent({ type: 'click', target: outsideEl, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true);
    assert.deepEqual(lockEvents, ['acquire:policy-popover', 'release:policy-popover']);

    // Draft & Strategic Actions toolbar buttons invoke modal/drawer callbacks BEFORE releasing policy-popover lock
    const overlayCalls = [];
    actions.onOpenDraftModal = (pillar) => {
      overlayCalls.push(`draft:${pillar}`);
      lockEvents.push('acquire:draft-modal');
    };
    actions.onOpenStrategicDrawer = (tab) => {
      overlayCalls.push(`strategic:${tab}`);
      lockEvents.push('acquire:strategic-drawer');
    };
    lockEvents.length = 0;
    budgetBtn.dispatchEvent({ type: 'click', target: budgetBtn, bubbles: true });
    const draftBtn = appEl.querySelector('[data-policy-menu="draft"]');
    assert.ok(draftBtn, 'Missing 4-pillar draft toolbar button');
    draftBtn.dispatchEvent({ type: 'click', target: draftBtn, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true);
    assert.deepEqual(lockEvents, ['acquire:policy-popover', 'acquire:draft-modal', 'release:policy-popover:silent']);
    assert.ok(overlayCalls[0]?.startsWith('draft:'));

    lockEvents.length = 0;
    budgetBtn.dispatchEvent({ type: 'click', target: budgetBtn, bubbles: true });
    const stratBtn = appEl.querySelector('[data-policy-menu="actions"]');
    assert.ok(stratBtn, 'Missing strategic actions toolbar button');
    stratBtn.dispatchEvent({ type: 'click', target: stratBtn, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true);
    assert.deepEqual(lockEvents, ['acquire:policy-popover', 'acquire:strategic-drawer', 'release:policy-popover:silent']);
    assert.equal(overlayCalls[1], 'strategic:bloc');

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });

  it('3) enforces acquire-before-release when switching between Quick Policy and Cabinet Advisor, and topbar buttons close open popovers first', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderApp } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    const { resetHudFx } = await import('../js/ui/hud_fx.js');
    await i18n.initI18n('en');

    const { appEl, modalRoot, fxRoot } = createInteractiveDom();
    const world = createWorldState('USA', makeRng(505));
    const st = createCountryState('USA', makeRng(506));
    st.year = 2008;

    const callLog = [];
    const vm = {
      screen: 'game',
      runToken: 11,
      st,
      world,
      peers: [],
      speed: 1,
      paused: false,
      selfStack: [],
      yearClock: { year: 2008, running: true, paused: false, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0, startedAt: null, durationMs: 2500 },
    };
    const overlay = createOverlayHud({
      acquire: (r) => { callLog.push(`acquire:${r}`); return true; },
      release: (r) => { callLog.push(`release:${r}`); return true; },
      clear: () => {},
    });
    const actions = {
      onOverlayOpen: (r, opts) => overlay.open(r, opts),
      onOverlayClose: (r, opts) => overlay.close(r, opts),
      onTogglePause: () => {
        callLog.push(`toggle-pause:policyHidden=${appEl.querySelector('.quick-policy-popover').hidden}:advHidden=${appEl.querySelector('[data-hud="advisor-popover"]').hidden}`);
      },
      onSetSpeed: (sp) => {
        callLog.push(`speed-${sp}:policyHidden=${appEl.querySelector('.quick-policy-popover').hidden}:advHidden=${appEl.querySelector('[data-hud="advisor-popover"]').hidden}`);
      },
      onStepToChoice: () => {
        callLog.push(`step:policyHidden=${appEl.querySelector('.quick-policy-popover').hidden}:advHidden=${appEl.querySelector('[data-hud="advisor-popover"]').hidden}`);
      },
    };

    renderApp(appEl, modalRoot, fxRoot, vm, actions);
    const budgetBtn = appEl.querySelector('[data-policy-menu="budgetFocus"]');
    const financeCard = appEl.querySelector('.official-card[data-role="finance"]');
    const techCard = appEl.querySelector('.official-card[data-role="tech"]');

    // Open policy -> switch directly to finance advisor: acquire advisor BEFORE releasing policy
    budgetBtn.dispatchEvent({ type: 'click', target: budgetBtn, bubbles: true });
    callLog.length = 0;
    financeCard.dispatchEvent({ type: 'click', target: financeCard, bubbles: true });
    assert.deepEqual(callLog, ['acquire:advisor-popover', 'release:policy-popover']);
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, true);
    assert.equal(appEl.querySelector('[data-hud="advisor-popover"]').hidden, false);

    // Switching minister inside advisor keeps lock without release/re-acquire
    callLog.length = 0;
    techCard.dispatchEvent({ type: 'click', target: techCard, bubbles: true });
    assert.deepEqual(callLog, []);
    assert.equal(techCard.getAttribute('aria-expanded'), 'true');
    assert.equal(financeCard.getAttribute('aria-expanded'), 'false');

    // Switch advisor -> policy: acquire policy BEFORE releasing advisor
    callLog.length = 0;
    budgetBtn.dispatchEvent({ type: 'click', target: budgetBtn, bubbles: true });
    assert.deepEqual(callLog, ['acquire:policy-popover', 'release:advisor-popover']);

    // Topbar toggle-pause / speed / step-choice close open popovers before invoking controller action
    callLog.length = 0;
    const pauseBtn = appEl.querySelector('[data-action="toggle-pause"]');
    pauseBtn.dispatchEvent({ type: 'click', target: pauseBtn, bubbles: true });
    assert.deepEqual(callLog, ['toggle-pause:policyHidden=true:advHidden=true']);

    financeCard.dispatchEvent({ type: 'click', target: financeCard, bubbles: true });
    callLog.length = 0;
    const speed2Btn = appEl.querySelector('[data-speed="2"]');
    speed2Btn.dispatchEvent({ type: 'click', target: speed2Btn, bubbles: true });
    assert.deepEqual(callLog, ['speed-2:policyHidden=true:advHidden=true']);

    financeCard.dispatchEvent({ type: 'click', target: financeCard, bubbles: true });
    callLog.length = 0;
    const stepBtn = appEl.querySelector('[data-action="step-choice"]');
    stepBtn.dispatchEvent({ type: 'click', target: stepBtn, bubbles: true });
    assert.deepEqual(callLog, ['step:policyHidden=true:advHidden=true']);

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });

  it('4) renders valid HTML5 <button> .official-card nodes, preserves 6 portrait <img> refs, executes single-tap advisor actions (D2), and shows risk badges', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderApp } = await import('../js/ui/render.js');
    const { buildAllCabinetAdvice } = await import('../js/ui/cabinet_advisor.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    const { resetHudFx } = await import('../js/ui/hud_fx.js');
    await i18n.initI18n('en');

    const { doc, appEl, modalRoot, fxRoot } = createInteractiveDom({ vw: 390, vh: 844 });
    const world = createWorldState('USA', makeRng(507));
    const st = createCountryState('USA', makeRng(508));
    world.year = 2032;
    st.year = 2032;
    st.pc = 12;
    st.tech = 130;
    st.treasury = 160;
    st.swissFund = 30;
    st.cumulativeDebt = 210; // bankrupt crisis for finance -> urgent + reset_secret candidate
    st.debtHighStreak = 1;
    st.policies.budgetFocus = 'welfare';
    st.policies.secretProject = 'space_elevator';
    st.secretProgress = 25;
    st.policies.regimeTrack = 'strongman';
    st.liberty = 80; // regime_schizophrenia -> interior urgent with regime_pain badge
    st.factions.workers = 18;
    st.activeUltimatums = { workers: { issuedYear: 2031, deadlineYear: 2033 } }; // broker ultimatum -> swiss faction appease

    const execCalls = [];
    const lockCalls = [];
    let failNextPolicy = true;
    const vm = {
      screen: 'game',
      runToken: 12,
      st,
      world,
      peers: [],
      speed: 1,
      paused: false,
      selfStack: [],
      yearClock: { year: 2032, running: true, paused: false, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0, startedAt: null, durationMs: 2500 },
    };
    const actions = {
      onOverlayOpen: (r) => { lockCalls.push(`acq:${r}`); return true; },
      onOverlayClose: (r) => { lockCalls.push(`rel:${r}`); return true; },
      onSwitchPolicy: (slot, val) => {
        execCalls.push(['policy', slot, val]);
        if (failNextPolicy) return { ok: false, reason: 'insufficient_pc' };
        st.policies[slot] = val;
        if (slot === 'secretProject') st.secretProgress = 0;
        renderApp(appEl, modalRoot, fxRoot, vm, actions);
        return { ok: true };
      },
      onAppeaseFaction: (fid) => {
        execCalls.push(['appease', fid]);
        st.factions[fid] = 32;
        delete st.activeUltimatums[fid];
        renderApp(appEl, modalRoot, fxRoot, vm, actions);
        return { ok: true };
      },
      onSpendSwiss: () => {
        execCalls.push(['swiss']);
        st.swissFund = Math.max(0, st.swissFund - 8);
        renderApp(appEl, modalRoot, fxRoot, vm, actions);
        return { ok: true };
      },
    };

    renderApp(appEl, modalRoot, fxRoot, vm, actions);

    // Goal pill rendered
    const goalPill = appEl.querySelector('[data-hud="advisor-goal-pill"]');
    assert.ok(goalPill, 'Expected .advisor-goal-pill in .mood-wall-panel');
    assert.equal(goalPill.getAttribute('data-goal-layer'), 'crisis');

    // All 6 .official-card are valid HTML5 <button type="button"> with zero nested <div> or interactive elements
    const cards = appEl.querySelectorAll('.official-card');
    assert.equal(cards.length, 6);
    const forbiddenInsideBtn = new Set(['DIV', 'BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'DETAILS', 'SUMMARY']);
    const checkNoForbidden = (node) => {
      for (const ch of node.children || []) {
        assert.equal(forbiddenInsideBtn.has(ch.tagName), false, `Illegal <${ch.tagName}> nested inside <button class="official-card">`);
        checkNoForbidden(ch);
      }
    };
    for (const c of cards) {
      assert.equal(c.tagName, 'BUTTON');
      assert.equal(c.getAttribute('type'), 'button');
      assert.equal(c.getAttribute('aria-controls'), 'cabinet-advisor-popover');
      assert.equal(c.getAttribute('aria-expanded'), 'false');
      assert.ok(c.getAttribute('data-advisor-role'));
      checkNoForbidden(c);
    }

    const imgsBefore = appEl.querySelectorAll('.official-portrait-img');
    assert.equal(imgsBefore.length, 6);

    // Click interior card -> opens popover, clears shaking immediately, displays domain & diagnosis & regime_pain risk badge
    const interiorCard = appEl.querySelector('.official-card[data-role="interior"]');
    assert.equal(interiorCard.getAttribute('data-advisor-urgency'), 'urgent');
    assert.equal(interiorCard.classList.contains('is-advisor-shaking'), true);
    interiorCard.dispatchEvent({ type: 'click', target: interiorCard, bubbles: true });
    assert.equal(interiorCard.classList.contains('is-advisor-shaking'), false, 'Clicking card must acknowledge & stop shaking immediately');
    assert.equal(interiorCard.classList.contains('is-advisor-open'), true);
    assert.equal(interiorCard.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(lockCalls, ['acq:advisor-popover']);

    const popover = appEl.querySelector('#cabinet-advisor-popover[data-hud="advisor-popover"]');
    assert.ok(popover && popover.hidden === false);
    assert.equal(popover.style.getPropertyValue('--advisor-anchor-y'), '28px', 'Fallback anchor-y must clamp to 28px without layout offsetTop');
    assert.equal(popover.querySelector('[data-advisor-domain]')?.textContent, i18n.t('advisor.domain.interior'));
    assert.ok(popover.querySelector('[data-advisor-warn="regime_pain"]'), 'Regime recommendation must display regime_pain warning badge');

    // Touch single-tap on [data-advisor-exec]: fails first (stays open), then succeeds (auto-closes + confirm bubble + releases)
    const interiorExec = popover.querySelector('[data-advisor-exec][data-exec-kind="policy"]');
    assert.ok(interiorExec);
    interiorExec.dispatchEvent({ type: 'pointerdown', target: interiorExec, pointerType: 'touch', bubbles: true });
    interiorExec.dispatchEvent({ type: 'click', target: interiorExec, pointerType: 'touch', bubbles: true });
    assert.equal(execCalls.length, 1, 'Advisor [data-advisor-exec] must fire on SINGLE touch tap (D2)');
    assert.equal(popover.hidden, false, 'Failed advisor action must keep popover open');
    assert.deepEqual(lockCalls, ['acq:advisor-popover']);

    failNextPolicy = false;
    interiorExec.dispatchEvent({ type: 'pointerdown', target: interiorExec, pointerType: 'touch', bubbles: true });
    interiorExec.dispatchEvent({ type: 'click', target: interiorExec, pointerType: 'touch', bubbles: true });
    assert.equal(execCalls.length, 2);
    assert.equal(popover.hidden, true, 'Successful advisor action must auto-close popover');
    assert.deepEqual(lockCalls, ['acq:advisor-popover', 'rel:advisor-popover']);
    assert.ok(doc.body.querySelector('.official-bubble.is-confirm'), 'Successful advisor action must emit confirm bubble');

    // Broker card: verify localized faction name passed to diagnosis, auto spend-swiss (when stability < 45), and targeted appease execution
    st.stability = 35;
    renderApp(appEl, modalRoot, fxRoot, vm, actions);
    const brokerCard = appEl.querySelector('.official-card[data-role="broker"]');
    brokerCard.dispatchEvent({ type: 'click', target: brokerCard, bubbles: true });
    const { getWorldCtx } = await import('../js/engine/world_sim.js');
    const liveAdvice = buildAllCabinetAdvice(st, getWorldCtx(world, st.iso3), { world });
    const brokerAdv = liveAdvice.byRole.broker;
    const expectedBrokerDiag = i18n.t(brokerAdv.diagnosisKey, {
      ...brokerAdv.diagnosisParams,
      faction: i18n.t(brokerAdv.diagnosisParams.factionKey),
    });
    assert.equal(popover.querySelector('[data-advisor-diag]')?.textContent, expectedBrokerDiag);
    const autoSwissExec = [...popover.querySelectorAll('[data-advisor-exec][data-exec-kind="swiss"]')]
      .find((b) => !b.getAttribute('data-exec-faction'));
    assert.ok(autoSwissExec, 'Expected secondary auto spend-swiss action when stability < 45');
    autoSwissExec.dispatchEvent({ type: 'click', target: autoSwissExec, bubbles: true });
    assert.deepEqual(execCalls[execCalls.length - 1], ['swiss']);
    assert.equal(popover.hidden, true);

    brokerCard.dispatchEvent({ type: 'click', target: brokerCard, bubbles: true });
    const brokerExec = popover.querySelector('[data-advisor-exec][data-exec-kind="swiss"][data-exec-faction="workers"]');
    assert.ok(brokerExec, 'Expected targeted faction appease action from broker');
    brokerExec.dispatchEvent({ type: 'click', target: brokerExec, bubbles: true });
    assert.deepEqual(execCalls[execCalls.length - 1], ['appease', 'workers']);
    assert.equal(popover.hidden, true);

    // Escape pressed from inside advisor popover closes it and returns focus to .official-card
    let focusedBroker = false;
    brokerCard.focus = () => { focusedBroker = true; };
    brokerCard.dispatchEvent({ type: 'click', target: brokerCard, bubbles: true });
    doc.activeElement = popover.querySelector('[data-action="close-advisor-popover"]');
    doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
    assert.equal(popover.hidden, true);
    assert.equal(focusedBroker, true, 'Escape inside advisor popover must return focus to minister card');
    doc.activeElement = null;

    // Advisor popover stays open across normal non-awaitChoice year tick
    brokerCard.dispatchEvent({ type: 'click', target: brokerCard, bubbles: true });
    st.year = 2033;
    renderApp(appEl, modalRoot, fxRoot, { ...vm, st, awaitChoice: false, yearClock: { ...vm.yearClock, year: 2033 } }, actions);
    assert.equal(popover.hidden, false, 'Advisor popover must remain open across normal year tick (!awaitChoice)');
    doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
    st.year = 2032;

    // Finance card: verify v3.9 advisor close button + open_strategic CTA contract when treasury crosses surplus sink threshold
    actions.onOpenDraftModal = (pillar) => { execCalls.push(['open_draft', pillar]); lockCalls.push('acq:draft-modal'); return { ok: true }; };
    actions.onOpenStrategicDrawer = (tab) => { execCalls.push(['open_strategic', tab]); lockCalls.push('acq:strategic-drawer'); return { ok: true }; };
    st.cumulativeDebt = 20;
    st.debtHighStreak = 0;
    st.treasury = 260; // above Era 2 sovereign sink threshold ($195)
    renderApp(appEl, modalRoot, fxRoot, vm, actions);
    const financeCard = appEl.querySelector('.official-card[data-role="finance"]');
    financeCard.dispatchEvent({ type: 'click', target: financeCard, bubbles: true });
    const advClose = popover.querySelector('[data-action="close-advisor-popover"]');
    assert.equal(advClose.getAttribute('aria-label'), i18n.t('ui.close'));
    const finStratExec = popover.querySelector('[data-advisor-exec][data-exec-kind="open_strategic"]');
    if (finStratExec) {
      lockCalls.length = 0;
      finStratExec.dispatchEvent({ type: 'click', target: finStratExec, bubbles: true });
      assert.equal(execCalls.at(-1)?.[0], 'open_strategic');
      assert.equal(popover.hidden, true);
      assert.deepEqual(lockCalls, ['acq:strategic-drawer', 'rel:advisor-popover']);
    } else {
      advClose.dispatchEvent({ type: 'click', target: advClose, bubbles: true });
      assert.equal(popover.hidden, true);
    }

    // Tech card: verify v3.9 open_draft CTA routes directly to onOpenDraftModal('tech') with acquire-before-release
    const techCard = appEl.querySelector('.official-card[data-role="tech"]');
    techCard.dispatchEvent({ type: 'click', target: techCard, bubbles: true });
    const techDraftExec = popover.querySelector('[data-advisor-exec][data-exec-kind="open_draft"]');
    assert.ok(techDraftExec, 'Expected v3.9 open_draft CTA from tech minister');
    lockCalls.length = 0;
    techDraftExec.dispatchEvent({ type: 'click', target: techDraftExec, bubbles: true });
    assert.deepEqual(execCalls.at(-1), ['open_draft', 'tech']);
    assert.equal(popover.hidden, true);
    assert.deepEqual(lockCalls, ['acq:draft-modal', 'rel:advisor-popover']);

    // Blocked advisor policy exec button (aria-disabled="true") keeps popover open and emits warn bubble
    const prevExecLen = execCalls.length;
    st.pc = 0;
    st.cumulativeDebt = 210;
    st.debtHighStreak = 1;
    st.policies.budgetFocus = 'welfare';
    renderApp(appEl, modalRoot, fxRoot, vm, actions);
    financeCard.dispatchEvent({ type: 'click', target: financeCard, bubbles: true });
    const blockedExec = popover.querySelector('[data-advisor-exec][data-exec-kind="policy"][aria-disabled="true"]');
    assert.ok(blockedExec, 'Expected blocked advisor policy recommendation when PC is 0');
    blockedExec.dispatchEvent({ type: 'click', target: blockedExec, bubbles: true });
    assert.equal(execCalls.length, prevExecLen, 'Blocked advisor exec button must not invoke action');
    assert.equal(popover.hidden, false, 'Blocked advisor exec click must keep popover open');
    assert.ok(doc.body.querySelector('.official-bubble.is-warn'), 'Blocked advisor exec click must show warn bubble');
    doc.dispatchEvent({ type: 'keydown', key: 'Escape' });

    // All 6 portrait <img> DOM node instances strictly === preserved after patches
    st.year = 2033;
    renderApp(appEl, modalRoot, fxRoot, { ...vm, st, yearClock: { ...vm.yearClock, year: 2033 } }, actions);
    const imgsAfter = appEl.querySelectorAll('.official-portrait-img');
    for (let i = 0; i < 6; i += 1) {
      assert.equal(imgsAfter[i], imgsBefore[i], `Official portrait #${i} DOM node must be strictly preserved`);
    }

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });

  it('5) shakes urgent portrait for exactly 2 game years (Y and Y+1, stops at Y+2 keeping dot) and preserves acknowledged shake across language switches', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { renderApp } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    const { resetHudFx } = await import('../js/ui/hud_fx.js');
    await i18n.initI18n('en');

    const { appEl, modalRoot, fxRoot } = createInteractiveDom();
    const world = createWorldState('CHN', makeRng(509));
    const st = createCountryState('CHN', makeRng(510));
    st.year = 2030; // after v3.9 year <= 2028 liberty redline grace buffer
    world.year = 2030;
    st.liberty = 11; // triggers interior:liberty_redline
    st.cumulativeDebt = 150; // triggers finance:debt_cliff

    const silentReleases = [];
    const makeVm = (overrides = {}) => ({
      screen: 'game',
      runToken: 15,
      st,
      world,
      peers: [],
      speed: 1,
      paused: false,
      autoPaused: false,
      awaitChoice: false,
      selfStack: [],
      yearClock: { year: st.year, running: true, paused: false, autoPaused: false, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0.25, startedAt: null, durationMs: 2500 },
      ...overrides,
    });
    const actions = {
      onOverlayOpen: () => true,
      onOverlayClose: (reason, opts) => {
        silentReleases.push({ reason, silent: Boolean(opts?.silent) });
        return true; // simulates controller resuming from paused -> running
      },
    };

    // Year Y (2000): both interior and finance shake
    renderApp(appEl, modalRoot, fxRoot, makeVm(), actions);
    let interiorCard = appEl.querySelector('.official-card[data-role="interior"]');
    let financeCard = appEl.querySelector('.official-card[data-role="finance"]');
    assert.equal(interiorCard.getAttribute('data-advisor-urgency'), 'urgent');
    assert.equal(interiorCard.classList.contains('is-advisor-shaking'), true, 'Year Y must shake');
    assert.equal(interiorCard.querySelector('.official-alert-dot').hidden, false);
    assert.equal(financeCard.classList.contains('is-advisor-shaking'), true, 'Finance Year Y must shake');

    // Acknowledge finance by clicking -> opens popover & stops finance shaking immediately
    financeCard.dispatchEvent({ type: 'click', target: financeCard, bubbles: true });
    assert.equal(financeCard.classList.contains('is-advisor-shaking'), false);
    assert.equal(appEl.querySelector('[data-hud="advisor-popover"]').hidden, false);

    // Language switch while advisor popover is open:
    // teardownGameUi must silently release 'advisor-popover', patch effectiveVm to running (not stale paused: true),
    // AND preserve advisorShakeMap so finance does NOT re-shake while unacknowledged interior STILL shakes!
    silentReleases.length = 0;
    await i18n.setLang('zh-CN');
    renderApp(appEl, modalRoot, fxRoot, makeVm({
      paused: true,
      autoPaused: true,
      yearClock: { year: 2030, running: false, paused: true, autoPaused: true, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0.25, startedAt: null, durationMs: 2500 },
    }), actions);
    assert.deepEqual(silentReleases, [{ reason: 'advisor-popover', silent: true }]);
    assert.equal(appEl.querySelector('[data-action="toggle-pause"]').textContent, i18n.t('ui.pause'), 'Rebuild frame must patch effectiveVm to running when teardownGameUi resumed controller');
    assert.equal(appEl.querySelector('[data-hud="year-progress"]').classList.contains('is-running'), true);

    interiorCard = appEl.querySelector('.official-card[data-role="interior"]');
    financeCard = appEl.querySelector('.official-card[data-role="finance"]');
    assert.equal(financeCard.classList.contains('is-advisor-shaking'), false, 'Acknowledged shake must NOT re-shake after language switch');
    assert.equal(interiorCard.classList.contains('is-advisor-shaking'), true, 'Unacknowledged interior alert still shakes at Year Y');

    // Year Y+1 (2031): interior still shakes
    st.year = 2031;
    world.year = 2031;
    renderApp(appEl, modalRoot, fxRoot, makeVm(), actions);
    assert.equal(interiorCard.classList.contains('is-advisor-shaking'), true, 'Year Y+1 must still shake');

    // Year Y+2 (2032): interior stops shaking automatically, keeps urgent + alert dot
    st.year = 2032;
    world.year = 2032;
    renderApp(appEl, modalRoot, fxRoot, makeVm(), actions);
    assert.equal(interiorCard.classList.contains('is-advisor-shaking'), false, 'Year Y+2 must auto-stop shaking');
    assert.equal(interiorCard.getAttribute('data-advisor-urgency'), 'urgent');
    assert.equal(interiorCard.querySelector('.official-alert-dot').hidden, false, 'Alert dot remains visible after shake expires');

    // vm.awaitChoice === true during patchGameScreen auto-closes open popover, silently releases lock,
    // AND syncs topbar toggle-pause / speed active classes / year-progress to paused=false on that exact frame
    silentReleases.length = 0;
    financeCard.dispatchEvent({ type: 'click', target: financeCard, bubbles: true });
    assert.equal(appEl.querySelector('[data-hud="advisor-popover"]').hidden, false);
    renderApp(appEl, modalRoot, fxRoot, makeVm({
      awaitChoice: true,
      paused: true,
      autoPaused: true,
      speed: 2,
      yearClock: { year: st.year, running: false, paused: true, autoPaused: true, waiting: true, stepping: false, ended: false, speed: 2, baseProgress: 0.25, startedAt: null, durationMs: 1250 },
    }), actions);
    assert.equal(appEl.querySelector('[data-hud="advisor-popover"]').hidden, true, 'awaitChoice must auto-close advisor popover');
    assert.deepEqual(silentReleases, [{ reason: 'advisor-popover', silent: true }]);
    assert.equal(appEl.querySelector('[data-action="toggle-pause"]').textContent, i18n.t('ui.pause'), 'patchGameScreen must patch toggle-pause label to running on same frame');
    const spd2Btn = appEl.querySelector('[data-speed="2"]');
    assert.equal(spd2Btn.classList.contains('dq-btn--primary'), true, 'patchGameScreen must mark active speed button primary when auto-resumed');
    assert.equal(spd2Btn.classList.contains('dq-btn--ghost'), false, 'patchGameScreen must clear ghost class on active speed button when auto-resumed');
    assert.equal(appEl.querySelector('[data-hud="year-progress"]').classList.contains('is-paused'), false, 'patchGameScreen must sync effectiveVm paused=false to yearClock HUD FX');

    // Cross-role [data-advisor-exec]: interior executing budgetFocus=welfare anchors & labels confirm bubble to 'interior', not 'finance'
    const crossDom = createInteractiveDom();
    const crossWorld = createWorldState('FRA', makeRng(511));
    const crossSt = createCountryState('FRA', makeRng(512));
    crossSt.year = 2005;
    crossSt.stability = 65;
    crossSt.liberty = 65;
    crossSt.happiness = 42;
    crossSt.treasury = 80;
    crossSt.cumulativeDebt = 0;
    crossSt.pc = 10;
    crossSt.policies.budgetFocus = 'industry';
    crossSt.policies.regimeTrack = 'parliament';
    const crossVm = {
      screen: 'game',
      runToken: 17,
      st: crossSt,
      world: crossWorld,
      peers: [],
      speed: 1,
      paused: false,
      autoPaused: false,
      awaitChoice: false,
      selfStack: [],
      yearClock: { year: 2005, running: true, paused: false, autoPaused: false, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0.1, startedAt: null, durationMs: 2500 },
    };
    const crossActions = {
      onOverlayOpen: () => true,
      onOverlayClose: () => true,
      onSwitchPolicy: (slot, val) => {
        crossSt.policies[slot] = val;
        return { ok: true };
      },
    };
    renderApp(crossDom.appEl, crossDom.modalRoot, crossDom.fxRoot, crossVm, crossActions);
    const crossInterior = crossDom.appEl.querySelector('.official-card[data-role="interior"]');
    crossInterior.dispatchEvent({ type: 'click', target: crossInterior, bubbles: true });
    const welfareBtn = crossDom.appEl.querySelector('[data-advisor-exec][data-exec-kind="policy"][data-exec-slot="budgetFocus"][data-exec-value="welfare"]');
    assert.ok(welfareBtn, 'Expected interior baseline welfare recommendation button');
    welfareBtn.dispatchEvent({ type: 'click', target: welfareBtn, bubbles: true });
    const confirmBubble = crossDom.doc.body.querySelector('.official-bubble.is-confirm');
    assert.ok(confirmBubble, 'Expected confirm bubble after cross-role advisor execution');
    assert.equal(confirmBubble.dataset.role, 'interior', 'Cross-role advisor confirm bubble must speak as openRole (interior), not policy owner (finance)');
    resetHudFx(crossDom.appEl);

    // New run (runToken changes) resets advisorShakeMap -> finance shakes again
    st.year = 2000;
    renderApp(appEl, modalRoot, fxRoot, makeVm({ runToken: 16 }), actions);
    assert.equal(appEl.querySelector('.official-card[data-role="finance"]').classList.contains('is-advisor-shaking'), true, 'New runToken must reset advisorShakeMap');

    resetHudFx(appEl);
    await i18n.setLang('zh-CN');
  });
});

describe('sim-v3.9 i18n core: cards.js lazy loader, helpers, emitted keys, and validator', () => {
  it('1) loads cards.js lazily and resolves tCard, tLane, tBloc, tSinkWonder, tCustomBlocNames in zh-CN and en', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { CARDS_112, LANE_IDS, SINK_WONDERS } = await import('../js/data/cards_112.js');
    const { SIM_BLOCS } = await import('../js/data/sim_design.js');

    for (const lang of ['zh-CN', 'en']) {
      await i18n.setLang(lang, { persist: false });

      assert.equal(CARDS_112.length, 112);
      for (const card of CARDS_112) {
        const c = i18n.tCard(card.id);
        for (const field of ['name', 'tagline', 'upside', 'tradeoff', 'synergy_hint']) {
          assert.equal(typeof c[field], 'string', `Missing ${lang} tCard(${card.id}).${field}`);
          assert.ok(c[field].trim().length > 0, `Empty ${lang} tCard(${card.id}).${field}`);
        }
      }
      assert.deepEqual(i18n.tCard('nonexistent_card'), {
        name: 'nonexistent_card',
        tagline: '',
        upside: '',
        tradeoff: '',
        synergy_hint: '',
      });

      assert.equal(LANE_IDS.length, 22);
      for (const lane of LANE_IDS) {
        const l = i18n.tLane(lane);
        assert.ok(l.name.trim().length > 0 && l.name !== lane, `Bad ${lang} tLane(${lane}).name`);
        assert.ok(l.desc.trim().length > 0, `Empty ${lang} tLane(${lane}).desc`);
      }

      assert.equal(SIM_BLOCS.length, 5);
      for (const bloc of SIM_BLOCS) {
        const b = i18n.tBloc(bloc.id);
        assert.ok(b.name.trim().length > 0 && b.name !== bloc.id, `Bad ${lang} tBloc(${bloc.id}).name`);
        assert.ok(b.doctrine.trim().length > 0, `Empty ${lang} tBloc(${bloc.id}).doctrine`);
      }

      const customNames = i18n.tCustomBlocNames();
      assert.equal(customNames.length, 12, `Expected 12 custom bloc names in ${lang}`);
      for (const nm of customNames) {
        assert.ok(typeof nm === 'string' && nm.trim().length > 0);
      }
      // Mutating returned array must not affect cached names
      const firstOrig = customNames[0];
      customNames[0] = 'MUTATED';
      assert.equal(i18n.tCustomBlocNames()[0], firstOrig);

      // Dynamic custom bloc lookup via seq suffix, explicit index, and record object
      assert.equal(i18n.tBloc('custom_bra_1').name, firstOrig);
      assert.equal(i18n.tBloc('custom_bra_2', 5).name, i18n.tCustomBlocNames()[5]);
      assert.equal(i18n.tBloc({ id: 'custom_jpn_3', customNameIndex: 11 }).name, i18n.tCustomBlocNames()[11]);
      assert.ok(i18n.tBloc('custom_bra_1').doctrine.trim().length > 0);

      const wonderIds = Object.values(SINK_WONDERS);
      assert.equal(wonderIds.length, 7);
      for (const wid of wonderIds) {
        const w = i18n.tSinkWonder(wid);
        assert.ok(w.name.trim().length > 0 && w.name !== wid, `Bad ${lang} tSinkWonder(${wid}).name`);
        assert.ok(w.desc.trim().length > 0, `Empty ${lang} tSinkWonder(${wid}).desc`);
      }
    }

    await i18n.setLang('zh-CN', { persist: false });
    const zhStem = i18n.tCard('t_stem_reform').name;
    await i18n.setLang('en', { persist: false });
    const enStem = i18n.tCard('t_stem_reform').name;
    assert.notEqual(zhStem, enStem);
    await i18n.setLang('zh-CN', { persist: false });
  });

  it('2) covers every world.news.*, action.log.*, action.reason.* in geopolitics.js and every draft.reason.* in card_draft.js', async () => {
    const { UI_COPY: zhUi } = await import('../js/i18n/locales/zh-CN/ui.js');
    const { UI_COPY: enUi } = await import('../js/i18n/locales/en/ui.js');
    const { extractPlaceholders } = await import('../scripts/validate_i18n.mjs');

    const geoSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/geopolitics.js'), 'utf8');
    const emittedGeoKeys = [
      ...new Set([
        ...[...geoSrc.matchAll(/world\.news\.[a-zA-Z0-9_]+/g)].map((m) => m[0]),
        ...[...geoSrc.matchAll(/action\.log\.[a-zA-Z0-9_]+/g)].map((m) => m[0]),
        ...[...geoSrc.matchAll(/action\.reason\.[a-zA-Z0-9_]+/g)].map((m) => m[0]),
      ]),
    ].sort();
    assert.ok(emittedGeoKeys.length >= 70, `Expected >=70 emitted geopolitics keys, got ${emittedGeoKeys.length}`);

    for (const k of emittedGeoKeys) {
      assert.equal(typeof zhUi[k], 'string', `Missing zh-CN UI key: ${k}`);
      assert.equal(typeof enUi[k], 'string', `Missing en UI key: ${k}`);
      assert.ok(zhUi[k].trim().length > 0, `Empty zh-CN UI key: ${k}`);
      assert.ok(enUi[k].trim().length > 0, `Empty en UI key: ${k}`);
      assert.deepEqual(
        extractPlaceholders(zhUi[k]),
        extractPlaceholders(enUi[k]),
        `Placeholder mismatch for ${k}`,
      );
    }

    const draftSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/card_draft.js'), 'utf8');
    const emittedDraftReasons = [
      ...new Set([
        ...[...draftSrc.matchAll(/reason:\s*'([a-z0-9_]+)'/g)].map((m) => m[1]),
        ...[...draftSrc.matchAll(/fail\('([a-z0-9_]+)'/g)].map((m) => m[1]),
      ]),
    ].sort();
    assert.ok(emittedDraftReasons.length >= 16, `Expected >=16 draft reasons, got ${emittedDraftReasons.length}`);
    for (const r of emittedDraftReasons) {
      const k = `draft.reason.${r}`;
      assert.equal(typeof zhUi[k], 'string', `Missing zh-CN UI key: ${k}`);
      assert.equal(typeof enUi[k], 'string', `Missing en UI key: ${k}`);
      assert.ok(zhUi[k].trim().length > 0 && enUi[k].trim().length > 0, `Empty UI key: ${k}`);
    }
  });

  it('3) validates cards.js schema, placeholders, and English sentence leaks with acronym allowlist', async () => {
    const { validateI18n, validateLocale, findEnglishSentenceLeak } = await import('../scripts/validate_i18n.mjs');

    const pairRes = await validateI18n({ locales: 'zh-CN,en' });
    assert.equal(pairRes.ok, true, `Expected zh-CN,en pass, got: ${pairRes.errors.slice(0, 10).join('; ')}`);
    assert.equal(pairRes.warnings.length, 0, `Expected 0 warnings, got: ${pairRes.warnings.slice(0, 10).join('; ')}`);
    assert.equal(pairRes.stats.cardCount, 112);
    assert.equal(pairRes.stats.laneCount, 22);
    assert.equal(pairRes.stats.blocCount, 5);
    assert.equal(pairRes.stats.sinkWonderCount, 7);
    assert.equal(pairRes.stats.customBlocNameCount, 12);

    // Allowlisted acronyms & short meme phrases pass
    assert.equal(findEnglishSentenceLeak('AI AGI STEM GDP UBI OECD NATO EU PC WTO IMF UN QE R&D EMALS SMR LEO UHV AR VR', 'AI AGI STEM GDP UBI OECD NATO EU PC WTO IMF UN QE R&D EMALS SMR LEO UHV AR VR', 'ja'), null);
    assert.equal(findEnglishSentenceLeak('The market laughs.', '市场一边喝咖啡一边默念 This is fine，同时 printer goes brrr。', 'zh-CN'), null);

    // Identical English, copied clause, and non-Latin inline English sentence fail
    assert.ok(findEnglishSentenceLeak('Basic Science & STEM Expansion', 'Basic Science & STEM Expansion', 'es'));
    assert.ok(findEnglishSentenceLeak(
      'The Education Ministry converted half the nation auditoriums into server halls.',
      'El ministerio dijo: The Education Ministry converted half the nation auditoriums into server halls.',
      'es',
    ));
    assert.ok(findEnglishSentenceLeak(
      'Completely different source text.',
      '说明：The committee will review every report from the archive with great care.',
      'zh-CN',
    ));

    // Mini validateLocale check for missing card field & placeholder mismatch
    const mkMini = (tagline, custom = ['A', 'B']) => ({
      ui: { 'k.a': 'Label' },
      events: { 'media.ambient': { state: 's', market: 'm', tabloid: 't' } },
      endings: { e1: { title: 't', summary: 's', kw1: 'a', kw2: 'b', kw3: 'c', kw4: 'd' } },
      cards: {
        cards: { c1: { name: 'Name', tagline, upside: 'Up', tradeoff: 'Down', synergy_hint: 'Hint' } },
        lanes: { l1: { name: 'Lane', desc: 'Desc' } },
        blocs: { b1: { name: 'Bloc', doctrine: 'Doc' } },
        sinkWonders: { w1: { name: 'Wonder', desc: 'Desc' } },
        customBlocNames: custom,
      },
    });
    const base = mkMini('Value is {val} for the nation.');
    const okTarget = {
      ui: { 'k.a': 'Etiqueta' },
      events: { 'media.ambient': { state: 'es', market: 'em', tabloid: 'et' } },
      endings: { e1: { title: 'et', summary: 'es', kw1: 'ea', kw2: 'eb', kw3: 'ec', kw4: 'ed' } },
      cards: {
        cards: { c1: { name: 'Nombre', tagline: 'El valor es {val} para el país.', upside: 'Alto', tradeoff: 'Bajo', synergy_hint: 'Pista' } },
        lanes: { l1: { name: 'Rama', desc: 'Descripción' } },
        blocs: { b1: { name: 'Bloque', doctrine: 'Doctrina' } },
        sinkWonders: { w1: { name: 'Maravilla', desc: 'Descripción' } },
        customBlocNames: ['Pacto Uno', 'Pacto Dos'],
      },
    };
    const schemaOpts = { cardIds: ['c1'], laneIds: ['l1'], blocIds: ['b1'], sinkWonderIds: ['w1'], customBlocNameCount: 2, baseLang: 'en' };
    assert.equal(validateLocale('es', base, { ...schemaOpts, target: okTarget }).ok, true);

    const badPh = structuredClone(okTarget);
    badPh.cards.cards.c1.tagline = 'El valor es {valor} para el país.';
    assert.equal(validateLocale('es', base, { ...schemaOpts, target: badPh }).ok, false);

    const badEmpty = structuredClone(okTarget);
    badEmpty.cards.lanes.l1.desc = '   ';
    assert.equal(validateLocale('es', base, { ...schemaOpts, target: badEmpty }).ok, false);

    const badLen = structuredClone(okTarget);
    badLen.cards.customBlocNames = ['Solo Uno'];
    assert.equal(validateLocale('es', base, { ...schemaOpts, target: badLen }).ok, false);
  });
});

describe('Wave 4 · Task 10: 4-pillar card draft modal, strategic drawer, left HUD v3.9 & structured news', () => {
  it('renders 4-pillar draft modal with 16:9 lazy WebP art, owned deck + 22 lanes, exclusions, reroll, founder dialog & Escape/backdrop close', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { CARDS_112, LANE_IDS } = await import('../js/data/cards_112.js');
    const { buildCardDraftModalHtml, buildBlocFounderModalHtml, syncCardDraftOverlay, teardownCardDraftOverlay } = await import('../js/ui/card_draft_modal.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('en');

    const world = createWorldState('USA', makeRng(701));
    const st = createCountryState('USA', makeRng(702));
    st.year = 2030;
    st.treasury = 120;
    st.pc = 10;
    st.ownedCards = ['t_stem_reform', 't_open_weights', 't_chip_fab'];
    st.activeProject = { cardId: 's_space_elevator', wonderId: 'space_elevator', yearsLeft: 2, progress: 50 };

    const cardWithExcludes = CARDS_112.find((c) => Array.isArray(c.excludes) && c.excludes.length > 0);
    const optionIds = ['t_quantum_lab', cardWithExcludes?.id || 't_open_science', 't_fusion_pilot'].filter((id, i, arr) => arr.indexOf(id) === i);
    const vm = {
      screen: 'game',
      st,
      world,
      draftModal: {
        open: true,
        pillar: 'tech',
        pending: { pillar: 'tech', year: 2030, optionIds, rerollsUsed: 0 },
        cost: { treasury: 18, pc: 1, tier: 1 },
        canDraft: true,
        reason: null,
      },
      pendingBlocFounder: { cardId: 'p_bloc_founder', year: 2030, blocId: 'us_bloc', blocRank: 1 },
    };

    const draftHtml = buildCardDraftModalHtml(vm);
    assert.ok(draftHtml.includes('data-draft-pillar="tech"'));
    assert.ok(draftHtml.includes('data-draft-pillar="secret"'));
    assert.ok(draftHtml.includes('data-draft-pillar="domestic"'));
    assert.ok(draftHtml.includes('data-draft-pillar="diplomacy"'));
    assert.ok(draftHtml.includes('?v=20261206d'));
    assert.ok(draftHtml.includes('width="1024" height="576" loading="lazy"'));
    assert.ok(draftHtml.includes('data-draft-action="reroll"'));
    if (cardWithExcludes) {
      assert.ok(draftHtml.includes('draft-card__exclude'), 'Card with symmetric excludes must render red exclusion warning');
    }

    const deckHtml = buildCardDraftModalHtml(vm, { viewMode: 'deck' });
    assert.ok(deckHtml.includes('data-draft-active-project="1"'));
    assert.equal((deckHtml.match(/data-lane-tile="/g) || []).length, LANE_IDS.length);

    const founderHtml = buildBlocFounderModalHtml(vm);
    assert.ok(founderHtml.includes('data-founder-choice="found"'));
    assert.ok(founderHtml.includes('data-founder-choice="stay"'));

    // Interactive DOM mount: Escape closes draft modal (when no mandatory founder prompt), backdrop click closes, founder resolves
    const { doc, modalRoot } = createInteractiveDom();
    const events = [];
    const actions = {
      onCloseDraftModal: () => { events.push('close'); },
      onRerollDraft: (p) => { events.push(`reroll:${p}`); return { ok: true }; },
      onPickDraftCard: (id) => { events.push(`pick:${id}`); return { ok: true }; },
      onResolveBlocFounderChoice: (c) => { events.push(`founder:${c}`); return { ok: true }; },
    };

    syncCardDraftOverlay(modalRoot, { ...vm, pendingBlocFounder: null }, actions);
    doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
    assert.deepEqual(events, ['close']);

    const backdrop = modalRoot.querySelector('[data-overlay="card-draft"]');
    backdrop.dispatchEvent({ type: 'click', target: backdrop, bubbles: true });
    assert.deepEqual(events, ['close', 'close']);

    const pickBtn = modalRoot.querySelector('[data-draft-pick]');
    pickBtn.dispatchEvent({ type: 'click', target: pickBtn, bubbles: true });
    assert.ok(events.at(-1)?.startsWith('pick:'));

    syncCardDraftOverlay(modalRoot, vm, actions);
    const stayBtn = modalRoot.querySelector('[data-founder-choice="stay"]');
    stayBtn.dispatchEvent({ type: 'click', target: stayBtn, bubbles: true });
    assert.equal(events.at(-1), 'founder:stay');

    teardownCardDraftOverlay(modalRoot);
    assert.equal(doc.getListenerCount('keydown'), 0);
    await i18n.setLang('zh-CN');
  });

  it('renders strategic drawer across bloc/military/fiscal tabs with reach badges, dual payment & sink wonder toggles, and structured world news', async () => {
    const i18n = await import('../js/i18n/index.js');
    const { buildLegalTargetList, buildStrategicDrawerHtml, syncStrategicDrawerOverlay, teardownStrategicDrawerOverlay } = await import('../js/ui/strategic_drawer.js');
    const { formatWorldLogItem } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    await i18n.initI18n('en');

    const world = createWorldState('USA', makeRng(705));
    const st = createCountryState('USA', makeRng(706));
    st.year = 2048;
    world.year = 2048;
    st.treasury = 460;
    st.pc = 12;
    st.swissFund = 20;
    st.navy = 75;
    st.army = 75;

    const usaBloc = world.nations.USA.blocId;
    const strikeTargets = buildLegalTargetList('military_strike', st, world, { lang: 'en' });
    assert.ok(strikeTargets.length > 0, 'USA with blue-water navy must have legal strike targets');
    for (const tg of strikeTargets) {
      const tn = world.nations[tg.iso3];
      const sameBloc = Boolean(usaBloc && tn.blocId === usaBloc);
      const isVassalPair = tn.overlordIso3 === 'USA' || world.nations.USA.overlordIso3 === tg.iso3;
      assert.equal(sameBloc || isVassalPair, false, `Intra-bloc target leaked: ${tg.iso3}`);
      assert.ok(tg.reachKeys.length >= 1);
    }

    // PMF-2: land_hops card widens drawer army reach (fixes old mods.land_hops_bonus typo)
    const baseDeu = createCountryState('DEU', makeRng(1102));
    const deuWorld = createWorldState('DEU', makeRng(1102));
    baseDeu.year = 2048;
    deuWorld.year = 2048;
    baseDeu.army = 75;
    baseDeu.navy = 75;
    const deuBaseCount = buildLegalTargetList('military_strike', baseDeu, deuWorld, { lang: 'en' })
      .filter((t) => t.modeOptions.includes('army')).length;
    baseDeu.ownedCards = ['p_heartland_empire'];
    const deuBoostCount = buildLegalTargetList('military_strike', baseDeu, deuWorld, { lang: 'en' })
      .filter((t) => t.modeOptions.includes('army')).length;
    assert.ok(deuBoostCount > deuBaseCount, `expected land_hops card to expand drawer army reach (${deuBaseCount} -> ${deuBoostCount})`);

    const milHtml = buildStrategicDrawerHtml({ screen: 'game', st, world, strategicDrawer: { open: true, tab: 'military' } });
    assert.ok(milHtml.includes('data-coup-pay-toggle="1"'));
    assert.ok(milHtml.includes('data-strat-coup-pay="swiss"'));
    assert.ok(milHtml.includes('data-strat-coup-pay="treasury"'));
    assert.ok(milHtml.includes('data-strat-search="military_strike"'));

    const fisHtml = buildStrategicDrawerHtml({ screen: 'game', st, world, strategicDrawer: { open: true, tab: 'fiscal' } });
    assert.ok(fisHtml.includes('data-sink-mode-toggle="1"'), 'Era 2048 with wonders < 2 must show wonder vs fund toggle');
    assert.ok(fisHtml.includes('data-strat-sink-mode="wonder"'));
    assert.ok(fisHtml.includes('data-strat-sink-mode="fund"'));
    assert.equal((fisHtml.match(/data-strat-sink-axis="/g) || []).length, 6);
    assert.ok(fisHtml.includes('data-strat-swiss="auto"'));

    const blocHtml = buildStrategicDrawerHtml({ screen: 'game', st, world, strategicDrawer: { open: true, tab: 'bloc' } });
    assert.ok(blocHtml.includes('data-strat-card="bloc_summit"'));
    assert.ok(blocHtml.includes('data-strat-card="mediate"'));

    // Interactive Escape close & listener cleanup
    const { doc, modalRoot } = createInteractiveDom();
    let closed = 0;
    syncStrategicDrawerOverlay(modalRoot, { screen: 'game', st, world, strategicDrawer: { open: true, tab: 'fiscal' } }, {
      onCloseStrategicDrawer: () => { closed += 1; },
    });
    doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
    assert.equal(closed, 1);
    teardownStrategicDrawerOverlay(modalRoot);
    assert.equal(doc.getListenerCount('keydown'), 0);

    // Structured { key, vars } world news + AI hazard formatting + XSS escaping
    const blocNews = formatWorldLogItem({
      year: 2038,
      kind: 'bloc_founded',
      key: 'world.news.bloc_founded',
      vars: { actor: 'BRA', blocId: 'custom_bra_1', recruited: 3 },
      actor: 'BRA',
    }, 'en');
    assert.ok(blocNews.includes('Brazil'));
    assert.equal(/\{[a-zA-Z0-9_]+\}/.test(blocNews), false);

    const strikeNews = formatWorldLogItem({
      year: 2041,
      kind: 'bloc_vassal_strike',
      key: 'world.news.bloc_vassal_strike',
      vars: { actor: 'USA', target: 'VEN', mode: 'navy' },
      actor: 'USA',
      target: 'VEN',
    }, 'en');
    assert.ok(strikeNews.includes(i18n.t('action.strike_mode.navy')));

    const hazardSub = formatWorldLogItem({
      year: 2075,
      kind: 'nation_submerged',
      key: 'world.news.submerged',
      vars: { actor: 'TUV' },
      iso3: 'TUV',
    }, 'en');
    assert.ok(hazardSub.includes('Tuvalu'));
    assert.equal(hazardSub.includes('world.news.submerged'), false);

    const hazardDis = formatWorldLogItem({
      year: 2068,
      kind: 'nation_dissolved',
      key: 'world.news.dissolved',
      vars: { actor: 'VEN' },
      iso3: 'VEN',
    }, 'en');
    assert.ok(hazardDis.includes('Venezuela'));
    assert.equal(hazardDis.includes('world.news.dissolved'), false);

    await i18n.setLang('zh-CN');
  });

  it('T20: derives era and nuclear winter via resolveEraTheme across all 12 year x winter combos without literal thresholds', async () => {
    const renderSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/ui/render.js'), 'utf8');
    const mapSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/ui/world_map.js'), 'utf8');
    assert.equal(/nuclearWinter >= 20|< 2026 \? 1/.test(renderSrc), false, 'render.js must not hardcode era/nuclear thresholds');
    assert.equal(/nuclearWinter >= 20/.test(mapSrc), false, 'world_map.js must not hardcode nuclear winter threshold');

    const i18n = await import('../js/i18n/index.js');
    await i18n.initI18n('en');
    const { renderScreenHtml } = await import('../js/ui/render.js');
    const { createWorldState } = await import('../js/engine/world_sim.js');
    for (const year of [2000, 2026, 2059, 2060]) {
      const expectedEraNum = year < 2026 ? 1 : (year < 2060 ? 2 : 3);
      for (const winter of [0, 19, 20]) {
        const world = createWorldState('SGP', makeRng(2001));
        const st = createCountryState('SGP', makeRng(2002));
        st.year = year;
        world.year = year;
        world.nuclearWinter = winter;
        const html = renderScreenHtml('game', {
          st,
          world,
          peers: [],
          speed: 1,
          paused: false,
          selfStack: [],
          yearClock: { year, running: true, paused: false, waiting: false, stepping: false, ended: false, speed: 1, baseProgress: 0, startedAt: null, durationMs: 2500 },
        });
        const { escapeHtml } = await import('../js/data/contracts.js');
        const expectedEraKey = winter >= 20 ? 'era.nuclear' : `era.${expectedEraNum}`;
        assert.ok(html.includes(escapeHtml(i18n.t(expectedEraKey))), `missing ${expectedEraKey} for year=${year}, winter=${winter}`);
      }
    }
    await i18n.setLang('zh-CN');
  });
});
