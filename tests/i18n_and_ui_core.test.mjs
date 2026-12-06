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
    assert.ok(html.includes('data-policy-menu="tech"'));
    assert.ok(html.includes('data-policy-menu="regimeTrack"'));
    assert.ok(html.includes('data-policy-menu="secretProject"'));
    assert.ok(html.includes('data-quick-policy-slot="budgetFocus"'));
    assert.ok(html.includes('data-quick-policy-slot="diploStance"'));
    assert.ok(html.includes('data-quick-policy-slot="regimeTrack"'));
    assert.ok(html.includes('data-quick-policy-slot="secretProject"'));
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

    for (const menuKey of ['budgetFocus', 'diploStance', 'tech', 'regimeTrack', 'secretProject']) {
      assert.ok(html.includes(`data-policy-menu="${menuKey}"`), `Missing policy menu button: ${menuKey}`);
      assert.ok(html.includes(`data-policy-panel="${menuKey}"`), `Missing policy popover panel: ${menuKey}`);
    }
    for (const slotKey of ['budgetFocus', 'diploStance', 'regimeTrack', 'secretProject']) {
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
      onUpgradeTech: () => ({ ok: false, reason: 'era_locked' }),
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
      onUpgradeTech: (trackId) => {
        st.techLevels[trackId] = 5;
        renderApp(appEl, modalRoot, fxRoot, vm, actions);
        return { ok: true, level: 5 };
      },
      onAppeaseFaction: (fid) => {
        st.factions[fid] = 36;
        delete st.activeUltimatums[fid];
        renderApp(appEl, modalRoot, fxRoot, vm, actions);
        return { ok: true };
      },
    };

    renderApp(appEl, modalRoot, fxRoot, vm, actions);

    // 1. Open tech popover and click Lv.4 -> Lv.5 upgrade button, bubbling click up to doc
    const techMenuBtn = appEl.querySelector('[data-policy-menu="tech"]');
    techMenuBtn.dispatchEvent({ type: 'click', target: techMenuBtn, bubbles: true });
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false);

    const techActionSlot = appEl.querySelector('[data-tech-action-slot="ai"]');
    techActionSlot._rect = { left: 40, top: 520, width: 160, height: 32, right: 200, bottom: 552 };
    const aiBtn = appEl.querySelector('[data-upgrade-tech="ai"]');
    aiBtn._rect = { left: 40, top: 520, width: 160, height: 32, right: 200, bottom: 552 };

    aiBtn.dispatchEvent({ type: 'click', target: aiBtn, bubbles: true });

    assert.equal(aiBtn.isConnected, false, 'Maxed tech button must be detached after replacing with badge');
    assert.equal(appEl.querySelector('.quick-policy-popover').hidden, false, 'Popover must remain open when maxed tech button detaches before click reaches document');
    const techConfirmBubble = doc.body.querySelector('.official-bubble.is-confirm');
    assert.ok(techConfirmBubble, 'Confirm bubble must appear after tech max upgrade');
    assert.equal(techConfirmBubble.getAttribute('data-arrow'), 'bottom', 'Confirm bubble must anchor above [data-tech-action-slot] instead of falling back to top-center');
    assert.notEqual(techConfirmBubble.style.getPropertyValue('transform'), 'translate3d(45px, 84px, 0)', 'Bubble must not fall back to top-center default');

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
    assert.equal(i18n.LOCALE_BUNDLE_VERSION, '20261206a');

    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const v = i18n.LOCALE_BUNDLE_VERSION;
    assert.ok(indexHtml.includes(`href="css/main.css?v=${v}"`), 'index.html missing ?v= on css/main.css');
    assert.ok(indexHtml.includes(`href="css/dq-theme.css?v=${v}"`), 'index.html missing ?v= on css/dq-theme.css');
    assert.ok(indexHtml.includes(`href="css/newspaper.css?v=${v}"`), 'index.html missing ?v= on css/newspaper.css');
    assert.ok(indexHtml.includes(`src="js/main.js?v=${v}"`), 'index.html missing ?v= on js/main.js');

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
      assert.equal(Object.keys(UI_COPY).length, 708, `${code}/ui.js must have 708 UI keys`);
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
