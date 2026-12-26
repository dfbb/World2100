import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { createCountryState } from '../js/engine/sim.js';
import { createWorldState } from '../js/engine/world_sim.js';
import { MOOD_KEYS } from '../js/engine/mood.js';
import { SUPPORTED_LANGS, countryName, biDiNum, biDiIsolate, initI18n, setLang, normalizeLocaleSliceModule } from '../js/i18n/index.js';
import { initAtlasManifests } from '../js/ui/atlas.js';
import { buildPosterCanvas } from '../js/ui/poster.js';
import { UI_COPY as UI_ZH } from '../js/i18n/locales/zh-CN/ui.js';
import { UI_COPY as UI_EN } from '../js/i18n/locales/en/ui.js';
import { EVENT_COPY as EVENTS_ZH } from '../js/i18n/locales/zh-CN/events.js';
import { EVENT_COPY as EVENTS_EN } from '../js/i18n/locales/en/events.js';
import { ENDING_COPY as ENDINGS_ZH } from '../js/i18n/locales/zh-CN/endings.js';
import { ENDING_COPY as ENDINGS_EN } from '../js/i18n/locales/en/endings.js';
import { REVIEW_COPY as REVIEW_ZH } from '../js/i18n/locales/zh-CN/review.js';
import { REVIEW_COPY as REVIEW_EN } from '../js/i18n/locales/en/review.js';
import { CULTURE_PACKS as CP_ZH } from '../js/i18n/locales/zh-CN/culture_packs.js';
import { CULTURE_PACKS as CP_EN } from '../js/i18n/locales/en/culture_packs.js';
import { RESOURCE_PACKS as RP_ZH } from '../js/i18n/locales/zh-CN/resource_packs.js';
import { RESOURCE_PACKS as RP_EN } from '../js/i18n/locales/en/resource_packs.js';
import { EVENT_SKELETONS as SK_ZH } from '../js/i18n/locales/zh-CN/event_skeletons.js';
import { EVENT_SKELETONS as SK_EN } from '../js/i18n/locales/en/event_skeletons.js';
import { validateI18n, validateLocale } from '../scripts/validate_i18n.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeMiniBaseline() {
  return {
    ui: {
      'ui.title': 'World 2100',
      'ui.ai_tag': 'AI / GDP / PC / UN / EU / NATO / BRICS / AGI / ISO',
      'ui.country_stat': '{country} ({year})',
      'ui.short_btn': 'Play',
    },
    events: {
      'media.ambient': {
        state: 'Official bulletin from {country}.',
        market: 'Market watch for {country}.',
        tabloid: 'Gossip in {country}.',
      },
      sample_ev: {
        title: 'Summit in {country}',
        text: 'Delegates meet in {country} during {year}.',
        media: {
          state: 'State wire praises {country}.',
          market: 'Stocks react in {country}.',
          tabloid: 'Tabloid mocks {country} catering.',
        },
        options: {
          opt_a: {
            label: 'Sign pact',
            outcome: '{country} signs treaty in {year}.',
          },
        },
      },
    },
    endings: {
      sample_end: {
        title: 'Golden Age of {country}',
        summary: '{country} reached {year} peacefully.',
        kw1: 'Peace',
        kw2: 'GDP',
        kw3: 'AI',
        kw4: 'Future',
      },
    },
  };
}

describe('M3 i18n validator (validateLocale & --stage m3 / --langs)', () => {
  it('detects {country} mistakenly translated to {país} in placeholderMismatches', () => {
    const baseline = makeMiniBaseline();
    const target = structuredClone(baseline);
    target.ui['ui.title'] = 'Mundo 2100';
    target.ui['ui.country_stat'] = '{país} ({year})';
    target.ui['ui.short_btn'] = 'Jugar';
    target.events['media.ambient'] = {
      state: 'Boletín oficial de {country}.',
      market: 'Mercados de {country}.',
      tabloid: 'Chismes en {country}.',
    };
    target.events.sample_ev = {
      title: 'Cumbre en {country}',
      text: 'Delegados en {country} en {year}.',
      media: {
        state: 'Prensa estatal elogia a {country}.',
        market: 'Bolsas reaccionan en {country}.',
        tabloid: 'Prensa rosa burla a {country}.',
      },
      options: {
        opt_a: {
          label: 'Firmar pacto',
          outcome: '{country} firma tratado en {year}.',
        },
      },
    };
    target.endings.sample_end = {
      title: 'Edad Dorada de {country}',
      summary: '{country} llegó a {year} en paz.',
      kw1: 'Paz',
      kw2: 'PIB',
      kw3: 'IA',
      kw4: 'Futuro',
    };

    const res = validateLocale('es', baseline, { target, baseLang: 'en' });
    assert.equal(res.ok, false);
    assert.equal(res.placeholderMismatches.length, 1);
    assert.equal(res.placeholderMismatches[0].key, 'ui.ui.country_stat');
    assert.deepEqual(res.placeholderMismatches[0].expected, ['{country}', '{year}']);
    assert.ok(res.placeholderMismatches[0].actual.includes('{país}'));

    const emptyBraceTarget = structuredClone(target);
    emptyBraceTarget.ui['ui.country_stat'] = '{} ({year})';
    const emptyBraceRes = validateLocale('es', baseline, { target: emptyBraceTarget, baseLang: 'en' });
    assert.equal(emptyBraceRes.ok, false);
    assert.ok(emptyBraceRes.placeholderMismatches.some((m) => m.actual.includes('{}')));
  });

  it('detects empty strings, missing keys, lengthWarnings, and untranslatedWarnings (skipping allowlisted acronyms)', () => {
    const baseline = makeMiniBaseline();
    const target = structuredClone(baseline);

    // Empty string
    target.ui['ui.title'] = '   ';
    // Missing key
    delete target.endings.sample_end.kw4;
    // UI string bloat (>1.8x and >36 chars)
    target.ui['ui.short_btn'] = 'Jugar esta partida de estrategia geopolítica ahora mismo por favor';
    // Media comment exceeding concise bounds (>120 chars for Latin)
    target.events.sample_ev.media.tabloid =
      'Prensa sensacionalista escribe un comentario absurdamente largo sobre el buffet presidencial en {country} que supera el límite de cien veinte caracteres con creces.';
    // Untranslated multi-word English text
    target.events.sample_ev.media.market = 'Stocks react in {country}.';
    // Allowlisted acronyms only (should NOT trigger untranslatedWarnings)
    target.ui['ui.ai_tag'] = 'AI / GDP / PC / UN / EU / NATO / BRICS / AGI / ISO';

    const res = validateLocale('es', baseline, { target, baseLang: 'en' });
    assert.equal(res.ok, false);
    assert.ok(res.emptyKeys.includes('ui.ui.title'));
    assert.ok(res.missingKeys.some((k) => k.includes('sample_end.kw4')));
    assert.ok(res.lengthWarnings.some((w) => w.includes('ui.short_btn')));
    assert.ok(res.lengthWarnings.some((w) => w.includes('sample_ev.media.tabloid')));
    assert.ok(res.untranslatedWarnings.some((w) => w.includes('sample_ev.media.market')));
    assert.equal(res.untranslatedWarnings.some((w) => w.includes('ui.ai_tag')), false);
  });

  it('resolves non-empty non-ISO2 countryName across all 13 languages x 193 UN members (2,509 lookups)', () => {
    assert.equal(SUPPORTED_LANGS.length, 13);
    assert.equal(COUNTRIES_193.length, 193);

    let count = 0;
    for (const lang of SUPPORTED_LANGS) {
      for (const c of COUNTRIES_193) {
        const name = countryName(c.iso2, lang.code);
        count += 1;
        assert.ok(
          typeof name === 'string' && name.trim().length > 0 && name !== c.iso2 && name !== c.iso3,
          `Invalid countryName for ${c.iso3} (${c.iso2}) in ${lang.code}: ${JSON.stringify(name)}`,
        );
      }
      // Verify clean UN naming for Myanmar without "(Burma)" parentheticals
      const mmName = countryName('MM', lang.code);
      assert.equal(/[()]/.test(mmName), false, `Unexpected parenthetical in MM (${lang.code}): ${mmName}`);
    }
    assert.equal(count, 13 * 193);
  });

  it('provides biDiNum HTML isolation and biDiIsolate Unicode LTR isolation marks for RTL rendering', () => {
    assert.equal(biDiNum(2050), '<bdi dir="ltr">2050</bdi>');
    assert.equal(biDiNum('#12'), '<bdi dir="ltr">#12</bdi>');
    assert.equal(biDiNum('-12.5%'), '<bdi dir="ltr">-12.5%</bdi>');

    assert.equal(typeof biDiIsolate, 'function');
    assert.equal(biDiIsolate(2050), '\u20662050\u2069');
    assert.equal(biDiIsolate('#12'), '\u2066#12\u2069');
    assert.equal(biDiIsolate('2000–2100'), '\u20662000–2100\u2069');
  });

  it('passes validateI18n({ stage: "m3" }) on all 13 repo locales and detects missing M3 bundles in isolated temp dir', async () => {
    const m3Res = await validateI18n({ stage: 'm3' });
    assert.equal(m3Res.ok, true, `Expected 13/13 M3 pass, got: ${m3Res.errors.join('; ')}`);
    assert.equal(m3Res.errors.length, 0);
    assert.equal(m3Res.stats.langsChecked.length, 13);

    const tmpLocales = fs.mkdtempSync(path.join(os.tmpdir(), 'w2100-i18n-m3-'));
    try {
      for (const base of ['zh-CN', 'en']) {
        fs.cpSync(path.join(ROOT_DIR, 'js/i18n/locales', base), path.join(tmpLocales, base), { recursive: true });
      }
      const missingRes = await validateI18n({ stage: 'm3', localesDir: tmpLocales });
      assert.equal(missingRes.ok, false);
      assert.equal(missingRes.stats.langsChecked.length, 13);
      for (const code of ['zh-TW', 'es', 'pt', 'fr', 'ja', 'ko', 'de', 'hi', 'id', 'ar', 'ru']) {
        assert.ok(
          missingRes.errors.some((e) => e.includes(code)),
          `Expected missing bundle error for ${code}`,
        );
      }
    } finally {
      fs.rmSync(tmpLocales, { recursive: true, force: true });
    }

    const pairRes = await validateI18n({ langs: 'zh-CN,en' });
    assert.equal(pairRes.ok, true, `Expected zh-CN,en --langs pass, got: ${pairRes.errors.join('; ')}`);
    assert.deepEqual(pairRes.stats.langsChecked, ['zh-CN', 'en']);

    const fullEnRes = validateLocale('en', { ui: UI_EN, events: EVENTS_EN, endings: ENDINGS_EN }, {
      target: { ui: UI_EN, events: EVENTS_EN, endings: ENDINGS_EN },
      baseLang: 'en',
    });
    assert.equal(fullEnRes.ok, true);
    assert.equal(fullEnRes.lengthWarnings.length, 0);

    // CLI --stage m3 and --langs zh-CN,en should both exit 0 with PASS
    const outM3 = execFileSync(process.execPath, ['scripts/validate_i18n.mjs', '--stage', 'm3'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    assert.ok(outM3.includes('PASS'));
    const outPair = execFileSync(process.execPath, ['scripts/validate_i18n.mjs', '--langs', 'zh-CN,en'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    assert.ok(outPair.includes('PASS'));
  });

  it('renders multi-script & RTL 1080x1440 posters in ar, de, hi, and ru with auto-shrink/wrap and BiDi isolation', async () => {
    const createFontAwareCanvasFactory = () => {
      const draws = [];
      const contexts = [];
      const createCtx = () => {
        const ctx = {
          direction: 'ltr',
          fillStyle: '#000',
          strokeStyle: '#000',
          lineWidth: 1,
          font: '16px sans-serif',
          textAlign: 'left',
          textBaseline: 'alphabetic',
          globalAlpha: 1,
          save: () => {},
          restore: () => {},
          translate: () => {},
          rotate: () => {},
          beginPath: () => {},
          closePath: () => {},
          moveTo: () => {},
          lineTo: () => {},
          arc: () => {},
          arcTo: () => {},
          fill: () => {},
          stroke: () => {},
          clip: () => {},
          rect: () => {},
          fillRect: () => {},
          strokeRect: () => {},
          drawImage: () => {},
          measureText: (txt) => {
            const m = String(ctx.font || '').match(/(\d+(?:\.\d+)?)px/);
            const px = m ? Number(m[1]) : 16;
            return { width: String(txt || '').length * px * 0.62 };
          },
          fillText: (text, x, y, maxW) => {
            const m = String(ctx.font || '').match(/(\d+(?:\.\d+)?)px/);
            const px = m ? Number(m[1]) : 16;
            draws.push({
              text: String(text),
              x,
              y,
              maxW,
              font: ctx.font,
              fontPx: px,
              direction: ctx.direction,
              textAlign: ctx.textAlign,
              width: String(text || '').length * px * 0.62,
            });
          },
        };
        contexts.push(ctx);
        return ctx;
      };
      return {
        draws,
        contexts,
        canvasFactory: (w, h) => ({
          width: w,
          height: h,
          getContext: (kind) => (kind === '2d' ? createCtx() : null),
        }),
      };
    };

    await initI18n('zh-CN');
    const st = createCountryState('DEU', makeRng(19));
    st.year = 2075;
    st.eraStamps = [
      { year: 2026, era: 2 },
      { year: 2060, era: 3 },
    ];
    const world = createWorldState('DEU', makeRng(19));
    world.year = 2075;
    const quotes = [{ year: 2050, text: 'Langfristige Bürokratie-Stabilität überwindet jedes Haushaltsloch.' }];

    try {
      // 1. Arabic RTL poster: direction='rtl', BiDi isolation marks, multi-script font stack
      await setLang('ar');
      const arFactory = createFontAwareCanvasFactory();
      const arCanvas = await buildPosterCanvas(st, world, quotes, { canvasFactory: arFactory.canvasFactory });
      assert.equal(arCanvas.width, 1080);
      assert.equal(arCanvas.height, 1440);
      assert.equal(arFactory.contexts[0].direction, 'rtl');
      assert.ok(arFactory.draws.every((d) => d.direction === 'rtl'));
      assert.ok(arFactory.draws.some((d) => d.text.includes('\u2066') && d.text.includes('\u2069')));
      assert.ok(arFactory.draws.some((d) => d.font.includes('Noto Sans Arabic')));
      assert.ok(arFactory.draws.some((d) => d.textAlign === 'right') && arFactory.draws.some((d) => d.textAlign === 'left'));

      // 2. German, Hindi, Russian: LTR + multi-script fonts + auto-shrink/wrap prevents horizontal overflow
      for (const code of ['de', 'hi', 'ru']) {
        await setLang(code);
        const fx = createFontAwareCanvasFactory();
        const cv = await buildPosterCanvas(st, world, quotes, { canvasFactory: fx.canvasFactory });
        assert.equal(cv.width, 1080);
        assert.equal(cv.height, 1440);
        assert.equal(fx.contexts[0].direction, 'ltr');
        assert.ok(fx.draws.every((d) => d.width <= 940 || d.maxW <= 940), `Overflow detected in ${code}`);
        if (code === 'hi') {
          assert.ok(fx.draws.some((d) => d.font.includes('Noto Sans Devanagari')));
        }
      }

      // 3. Grapheme-safe wrapTextFit truncation (Devanagari cluster + ZWJ emoji) and quote year guard
      await setLang('de');
      const wrapFx = createFontAwareCanvasFactory();
      const clusterSummary = `${Array(60).fill('क\u094D\u0937क\u094D\u0937').join(' ')} ${Array(20).fill('👨\u200D👩\u200D👧\u200D👦').join(' ')}`;
      await buildPosterCanvas(
        st,
        world,
        [{ year: null, text: 'Timeless statecraft.' }],
        {
          canvasFactory: wrapFx.canvasFactory,
          ending: {
            id: 'test_wrap',
            titleKey: 'ending.test_wrap.title',
            summaryKey: clusterSummary,
            keywordKeys: ['K1', 'K2', 'K3', 'K4'],
          },
        },
      );
      const loneSurrogateRe = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
      assert.ok(wrapFx.draws.some((d) => d.text.endsWith('…')), 'Expected truncated summary line ending with ellipsis');
      assert.equal(wrapFx.draws.some((d) => d.text.endsWith('\u094D…')), false, 'Must not slice mid-Devanagari cluster');
      assert.equal(wrapFx.draws.some((d) => loneSurrogateRe.test(d.text)), false, 'Must not slice mid-surrogate');
      const quoteDraw = wrapFx.draws.find((d) => d.text.includes('Timeless statecraft.'));
      assert.ok(quoteDraw);
      assert.equal(quoteDraw.text, '“Timeless statecraft.”');

      // 4. Poster sync: overall grade badge, ▲/▼ rank delta, and 1-line satirical verdict in zh-CN, en, ar
      st.initPowerRank = 18;
      st.powerRank = 4;
      for (const code of ['zh-CN', 'en', 'ar']) {
        await setLang(code);
        const syncFx = createFontAwareCanvasFactory();
        await buildPosterCanvas(st, world, quotes, { canvasFactory: syncFx.canvasFactory });
        assert.ok(syncFx.draws.some((d) => /▲14/.test(d.text)), `Missing ▲14 rank delta in ${code}`);
        assert.ok(syncFx.draws.some((d) => /\b[SABCD]\b/.test(d.text)), `Missing grade badge in ${code}`);
        assert.ok(syncFx.draws.some((d) => d.text.includes('✦')), `Missing 1-line verdict accent in ${code}`);
        assert.ok(syncFx.draws.every((d) => d.width <= 940 || d.maxW <= 940), `Overflow in ${code}`);
      }
    } finally {
      await setLang('zh-CN');
    }
  });

  it('draws v6 16:9 event banner & 3:4 charcoal portrait with top-biased cover crop, imageSmoothingEnabled restore, and RTL mirror', async () => {
    const createTrackingCanvasFactory = () => {
      const imageDraws = [];
      const fillRects = [];
      const strokeRects = [];
      const textDraws = [];
      const contexts = [];
      const createCtx = () => {
        const ctx = {
          direction: 'ltr',
          fillStyle: '#000',
          strokeStyle: '#000',
          lineWidth: 1,
          font: '16px sans-serif',
          textAlign: 'left',
          textBaseline: 'alphabetic',
          globalAlpha: 1,
          imageSmoothingEnabled: true,
          save: () => {},
          restore: () => {},
          translate: () => {},
          rotate: () => {},
          beginPath: () => {},
          closePath: () => {},
          moveTo: () => {},
          lineTo: () => {},
          arc: () => {},
          arcTo: () => {},
          fill: () => {},
          stroke: () => {},
          clip: () => {},
          rect: () => {},
          fillRect: (x, y, w, h) => {
            fillRects.push({ x, y, w, h, fillStyle: ctx.fillStyle });
          },
          strokeRect: (x, y, w, h) => {
            strokeRects.push({ x, y, w, h, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
          },
          drawImage: (img, ...args) => {
            const entry = {
              src: img.src,
              smoothing: ctx.imageSmoothingEnabled,
              args,
            };
            if (args.length === 8) {
              const [sx, sy, sw, sh, dx, dy, dw, dh] = args;
              Object.assign(entry, { sx, sy, sw, sh, dx, dy, dw, dh });
            } else if (args.length === 4) {
              const [dx, dy, dw, dh] = args;
              Object.assign(entry, { dx, dy, dw, dh });
            }
            imageDraws.push(entry);
          },
          measureText: (txt) => {
            const m = String(ctx.font || '').match(/(\d+(?:\.\d+)?)px/);
            const px = m ? Number(m[1]) : 16;
            return { width: String(txt || '').length * px * 0.62 };
          },
          fillText: (text, x, y, maxW) => {
            const m = String(ctx.font || '').match(/(\d+(?:\.\d+)?)px/);
            const px = m ? Number(m[1]) : 16;
            textDraws.push({
              text: String(text),
              x,
              y,
              maxW,
              smoothing: ctx.imageSmoothingEnabled,
              width: String(text || '').length * px * 0.62,
            });
          },
        };
        contexts.push(ctx);
        return ctx;
      };
      return {
        imageDraws,
        fillRects,
        strokeRects,
        textDraws,
        contexts,
        canvasFactory: (w, h) => ({
          width: w,
          height: h,
          getContext: (kind) => (kind === '2d' ? createCtx() : null),
        }),
      };
    };

    const origImage = globalThis.Image;
    let dims = { event: [1024, 576], portrait: [480, 640] };
    class MockImage {
      constructor() {
        this.complete = false;
        this.naturalWidth = 0;
        this.naturalHeight = 0;
        this._src = '';
      }
      set src(val) {
        this._src = String(val);
        if (this._src.includes('assets/events/')) {
          [this.naturalWidth, this.naturalHeight] = dims.event;
        } else if (this._src.includes('assets/officials/')) {
          [this.naturalWidth, this.naturalHeight] = dims.portrait;
        } else if (this._src.includes('assets/atlases/')) {
          this.naturalWidth = 1024;
          this.naturalHeight = 1024;
        } else {
          this.naturalWidth = 300;
          this.naturalHeight = 200;
        }
        this.complete = true;
        if (typeof this.onload === 'function') this.onload();
      }
      get src() {
        return this._src;
      }
    }

    const st = createCountryState('DEU', makeRng(29));
    st.year = 2088;
    const world = createWorldState('DEU', makeRng(29));
    world.year = 2088;

    try {
      globalThis.Image = MockImage;
      const moodFrames = Object.fromEntries(
        MOOD_KEYS.map((key, idx) => [
          key,
          { x: (idx % 4) * 256, y: Math.floor(idx / 4) * 256, w: 256, h: 256 },
        ]),
      );
      await initAtlasManifests({
        sliceUiAtlas: false,
        manifests: {
          icons_moods: {
            image: 'assets/atlases/icons_moods.png',
            width: 1024,
            height: 1024,
            frames: moodFrames,
          },
        },
      });

      const runForLang = async (lang) => {
        await setLang(lang);
        const fx = createTrackingCanvasFactory();
        await buildPosterCanvas(st, world, [], { canvasFactory: fx.canvasFactory });
        return fx;
      };

      const ltrFx = await runForLang('en');
      const rtlFx = await runForLang('ar');

      for (const [label, fx] of [['en', ltrFx], ['ar', rtlFx]]) {
        const evDraw = fx.imageDraws.find((d) => d.src.includes('assets/events/'));
        const porDraw = fx.imageDraws.find((d) => d.src.includes('assets/officials/'));
        assert.ok(evDraw, `${label}: expected event banner drawImage`);
        assert.ok(porDraw, `${label}: expected official portrait drawImage`);
        assert.equal(evDraw.smoothing, false, `${label}: event banner must draw with imageSmoothingEnabled=false`);
        assert.equal(porDraw.smoothing, false, `${label}: portrait must draw with imageSmoothingEnabled=false`);
        assert.ok(Math.abs(evDraw.dw / evDraw.dh - 16 / 9) < 1e-6, `${label}: event box must be exact 16:9`);
        assert.ok(Math.abs(porDraw.dw / porDraw.dh - 3 / 4) < 1e-6, `${label}: portrait box must be exact 3:4`);
        assert.equal(fx.contexts[0].imageSmoothingEnabled, true, `${label}: must restore imageSmoothingEnabled=true`);
        assert.ok(fx.textDraws.every((tDraw) => tDraw.smoothing === true), `${label}: all typography must draw smoothed`);
        assert.ok(fx.textDraws.every((tDraw) => tDraw.width <= 940 || tDraw.maxW <= 940), `${label}: text overflow`);

        // Charcoal #26282e backing + double navy/brass pixel frame for portrait
        assert.ok(
          fx.fillRects.some((r) => r.fillStyle === '#26282e' && r.x === porDraw.dx && r.y === porDraw.dy && r.w === porDraw.dw && r.h === porDraw.dh),
          `${label}: portrait must have #26282e charcoal backing`,
        );
        assert.ok(
          fx.strokeRects.some((r) => r.x === porDraw.dx && r.y === porDraw.dy && r.w === porDraw.dw && r.h === porDraw.dh && r.strokeStyle === '#1a2130'),
          `${label}: portrait missing outer dark pixel frame`,
        );
        assert.ok(
          fx.strokeRects.some((r) => r.x === porDraw.dx + 3 && r.y === porDraw.dy + 3 && r.w === porDraw.dw - 6 && r.h === porDraw.dh - 6 && r.strokeStyle === '#E8B04B'),
          `${label}: portrait missing inner brass pixel frame`,
        );

        // Inside inner frame [56..1024, 152..368] and non-overlapping with center flag crest [453.5..626.5]
        for (const box of [evDraw, porDraw]) {
          assert.ok(box.dx >= 58 && box.dx + box.dw <= 1022, `${label}: flanking box outside inner horizontal border`);
          assert.ok(box.dy >= 156 && box.dy + box.dh <= 362, `${label}: flanking box overlaps subtitle or country title`);
          assert.ok(box.dx + box.dw < 452 || box.dx > 628, `${label}: flanking box overlaps center flag crest`);
        }
      }

      // Exact RTL horizontal mirroring around W / 2 = 540
      const ltrEv = ltrFx.imageDraws.find((d) => d.src.includes('assets/events/'));
      const rtlEv = rtlFx.imageDraws.find((d) => d.src.includes('assets/events/'));
      const ltrPor = ltrFx.imageDraws.find((d) => d.src.includes('assets/officials/'));
      const rtlPor = rtlFx.imageDraws.find((d) => d.src.includes('assets/officials/'));
      assert.equal(ltrEv.dx + ltrEv.dw + rtlEv.dx, 1080);
      assert.equal(ltrPor.dx + ltrPor.dw + rtlPor.dx, 1080);
      assert.ok(rtlPor.dx < 452 && rtlEv.dx > 628, 'RTL must mirror portrait to left and event banner to right');

      const ltrBadge = ltrFx.imageDraws.find((d) => d.src.includes('icons_moods.png'));
      const rtlBadge = rtlFx.imageDraws.find((d) => d.src.includes('icons_moods.png'));
      assert.ok(ltrBadge && rtlBadge, 'Expected mood badge sprite draw in both LTR and RTL posters');
      assert.equal(ltrBadge.dx + ltrBadge.dw + rtlBadge.dx, 1080);
      assert.ok(ltrBadge.dy >= ltrPor.dy + ltrPor.dh * 0.7 && ltrBadge.dy + ltrBadge.dh <= 362);

      // Cover-crop math: taller 480x800 portrait top-biased by 0.15 (sy=24), legacy 1024x640 event center-cropped (sy=32),
      // and legacy square 512x512 portrait center-cropped horizontally to 3:4 (sx=64, sw=384)
      dims = { event: [1024, 640], portrait: [480, 800] };
      const cropFx = await runForLang('en');
      const cropEv = cropFx.imageDraws.find((d) => d.src.includes('assets/events/'));
      const cropPor = cropFx.imageDraws.find((d) => d.src.includes('assets/officials/'));
      assert.deepEqual([cropPor.sx, cropPor.sy, cropPor.sw, cropPor.sh], [0, 24, 480, 640]);
      assert.deepEqual([cropEv.sx, cropEv.sy, cropEv.sw, cropEv.sh], [0, 32, 1024, 576]);

      dims = { event: [1024, 576], portrait: [512, 512] };
      const sqFx = await runForLang('en');
      const sqPor = sqFx.imageDraws.find((d) => d.src.includes('assets/officials/'));
      assert.deepEqual([sqPor.sx, sqPor.sy, sqPor.sw, sqPor.sh], [64, 0, 384, 512]);
    } finally {
      globalThis.Image = origImage;
      await initAtlasManifests({ reset: true });
      await setLang('zh-CN');
    }
  });

  it('audits 5,476 expanded events and catches missing pack slot, {typoSlot}, city-name leaks, duplicate 40-char prefixes, and missing fallback/originTitle', async () => {
    const cloneFullLocales = () => ({
      'zh-CN': {
        ui: structuredClone(UI_ZH),
        events: structuredClone(EVENTS_ZH),
        endings: structuredClone(ENDINGS_ZH),
        review: structuredClone(REVIEW_ZH),
        culturePacks: structuredClone(CP_ZH),
        resourcePacks: structuredClone(RP_ZH),
        eventSkeletons: structuredClone(SK_ZH),
      },
      en: {
        ui: structuredClone(UI_EN),
        events: structuredClone(EVENTS_EN),
        endings: structuredClone(ENDINGS_EN),
        review: structuredClone(REVIEW_EN),
        culturePacks: structuredClone(CP_EN),
        resourcePacks: structuredClone(RP_EN),
        eventSkeletons: structuredClone(SK_EN),
      },
    });

    // Baseline passes with 0 errors, 0 warnings, and full 5,476 expansion stats
    const okRes = await validateI18n({ langs: ['zh-CN', 'en'], locales: cloneFullLocales() });
    assert.equal(okRes.ok, true, `Expected clean expansion baseline, got: ${okRes.errors.slice(0, 5).join('; ')}`);
    assert.equal(okRes.warnings.length, 0, `Expected 0 warnings, got: ${okRes.warnings.slice(0, 5).join('; ')}`);
    assert.equal(okRes.stats.eventCount, 506);
    assert.equal(okRes.stats.generatedEventCount, 4970);
    assert.equal(okRes.stats.expandedEventCount, 5476);
    assert.equal(okRes.stats.skeletonCount, 255);

    // (a) Missing slot in CULTURE_PACKS and RESOURCE_PACKS
    const missingCultureSlot = cloneFullLocales();
    delete missingCultureSlot.en.culturePacks.sinic.metroHub;
    const resMissingCulture = await validateI18n({ langs: ['zh-CN', 'en'], locales: missingCultureSlot });
    assert.equal(resMissingCulture.ok, false);
    assert.ok(
      resMissingCulture.errors.some((e) => e.includes('sinic') && e.includes('metroHub')),
      `Expected missing sinic.metroHub error, got: ${resMissingCulture.errors.join('; ')}`,
    );

    const missingResSlot = cloneFullLocales();
    delete missingResSlot['zh-CN'].resourcePacks.oil.chokePoint;
    const resMissingRes = await validateI18n({ langs: ['zh-CN', 'en'], locales: missingResSlot });
    assert.equal(resMissingRes.ok, false);
    assert.ok(
      resMissingRes.errors.some((e) => e.includes('oil') && e.includes('chokePoint')),
      `Expected missing oil.chokePoint error, got: ${resMissingRes.errors.join('; ')}`,
    );

    // (b) Unresolved {typoSlot} inside EVENT_SKELETONS (even when present in both zh-CN and en!)
    const typoTargetOnly = cloneFullLocales();
    typoTargetOnly.en.eventSkeletons.dis_flood_levee.title += ' {typoSlot}';
    const resTypoOne = await validateI18n({ langs: ['zh-CN', 'en'], locales: typoTargetOnly });
    assert.equal(resTypoOne.ok, false);
    assert.ok(
      resTypoOne.errors.some((e) => e.includes('dis_flood_levee') && e.includes('{typoSlot}')),
      `Expected {typoSlot} error, got: ${resTypoOne.errors.slice(0, 5).join('; ')}`,
    );

    const typoBoth = cloneFullLocales();
    typoBoth['zh-CN'].eventSkeletons.dis_flood_levee.title += ' {typoSlot}';
    typoBoth.en.eventSkeletons.dis_flood_levee.title += ' {typoSlot}';
    const resTypoBoth = await validateI18n({ langs: ['zh-CN', 'en'], locales: typoBoth });
    assert.equal(resTypoBoth.ok, false);
    assert.ok(
      resTypoBoth.errors.some((e) => e.includes('dis_flood_levee') && e.includes('{typoSlot}')),
      `Expected shared {typoSlot} error, got: ${resTypoBoth.errors.slice(0, 5).join('; ')}`,
    );

    // (c) Real single-country city name leaks in CULTURE_PACKS (Latin, CJK, and multi-script)
    for (const [langKey, cityText, expectedToken] of [
      ['en', 'Grand Paris exchange', 'Paris'],
      ['en', 'Downtown Tokyo terminal', 'Tokyo'],
      ['en', 'Rio port plaza', 'Rio'],
      ['zh-CN', '巴黎地铁环线', '巴黎'],
      ['zh-CN', '东京湾码头', '东京'],
      ['en', 'パリ中央駅', 'パリ'],
      ['en', '서울 지하철', '서울'],
      ['en', 'Париж центр', 'Париж'],
      ['en', 'ساحة باريس', 'باريس'],
    ]) {
      const cityLeak = cloneFullLocales();
      cityLeak[langKey].culturePacks.anglo.metroHub = cityText;
      const resCity = await validateI18n({ langs: ['zh-CN', 'en'], locales: cityLeak });
      assert.equal(resCity.ok, false, `Expected city leak failure for ${expectedToken}`);
      assert.ok(
        resCity.errors.some((e) => e.includes('anglo.metroHub') && e.includes(expectedToken)),
        `Expected anglo.metroHub error mentioning ${expectedToken}, got: ${resCity.errors.slice(0, 5).join('; ')}`,
      );
    }

    // Common lowercase words in pt/id/fr ("rio"=river, "lima"=five, "baku"=raw/standard) must NOT false-positive
    const safeWords = cloneFullLocales();
    safeWords.en.culturePacks['brazil-luso'].metroHub = 'porto do rio central hub';
    safeWords.en.culturePacks['sea-maritime'].civicLandmark = 'balai lima bahan baku hall';
    const resSafe = await validateI18n({ langs: ['zh-CN', 'en'], locales: safeWords });
    assert.equal(resSafe.ok, true, `Unexpected false positive on lowercase rio/lima/baku: ${resSafe.errors.join('; ')}`);

    // Secondary M3 locale (e.g. es) catches cross-culture 40-char collision and city leak via en baseline
    const secLocales = cloneFullLocales();
    secLocales.es = structuredClone(secLocales.en);
    secLocales.es.culturePacks.anglo.metroHub = 'Estación Londres central';
    secLocales.es.eventSkeletons.dis_flood_levee.text =
      'Una frase inicial completamente idéntica antes de que aparezca {metroHub} en {country} con {climateStress}.';
    const resSec = await validateI18n({ langs: ['es'], locales: secLocales });
    assert.equal(resSec.ok, false);
    assert.ok(resSec.errors.some((e) => e.includes('es.culturePacks.anglo.metroHub') && e.includes('Londres')));
    assert.ok(resSec.errors.some((e) => /40-char/i.test(e) && e.includes('dis_flood_levee') && e.includes('es')));
    assert.ok(resSec.warnings.length > 0, 'Expected untranslated warnings for cloned English es locale');

    // (d) Duplicate 40-char rendered text prefix: per-skeleton cross-culture AND cross-skeleton full-pool
    const dupSameSkel = cloneFullLocales();
    dupSameSkel.en.eventSkeletons.dis_flood_levee.text =
      'A very long identical opening sentence before any slot ever appears near {metroHub} in {country} with {climateStress}.';
    const resDupSame = await validateI18n({ langs: ['zh-CN', 'en'], locales: dupSameSkel });
    assert.equal(resDupSame.ok, false);
    assert.ok(
      resDupSame.errors.some((e) => /40-char/i.test(e) && e.includes('dis_flood_levee')),
      `Expected per-skeleton 40-char prefix collision error, got: ${resDupSame.errors.slice(0, 5).join('; ')}`,
    );

    const dupCrossSkel = cloneFullLocales();
    dupCrossSkel.en.eventSkeletons.dis_fire_brush.text =
      'By the {metroHub}, levees seeped as {climateStress} hit {country} and sparked brush.';
    const resDupCross = await validateI18n({ langs: ['zh-CN', 'en'], locales: dupCrossSkel });
    assert.equal(resDupCross.ok, false);
    assert.ok(
      resDupCross.errors.some((e) => /40-char/i.test(e) && e.includes('dis_fire_brush')),
      `Expected cross-skeleton 40-char prefix collision error, got: ${resDupCross.errors.slice(0, 5).join('; ')}`,
    );

    // (e) Missing fallbackOutcome and missing inertia originTitle
    const missingFb = cloneFullLocales();
    delete missingFb.en.eventSkeletons.pol_parliament_filibuster.options.opt_a.fallbackOutcome;
    const resFb = await validateI18n({ langs: ['zh-CN', 'en'], locales: missingFb });
    assert.equal(resFb.ok, false);
    assert.ok(resFb.errors.some((e) => e.includes('pol_parliament_filibuster') && e.includes('fallbackOutcome')));

    const missingOrigin = cloneFullLocales();
    delete missingOrigin.en.eventSkeletons.dis_flood_levee.options.opt_a.originTitle;
    const resOrigin = await validateI18n({ langs: ['zh-CN', 'en'], locales: missingOrigin });
    assert.equal(resOrigin.ok, false);
    assert.ok(resOrigin.errors.some((e) => e.includes('dis_flood_levee') && e.includes('originTitle')));

    // (f) Untranslated warning detection on culturePacks / resourcePacks / eventSkeletons
    const untranslated = cloneFullLocales();
    untranslated['zh-CN'].culturePacks.anglo.metroHub = untranslated.en.culturePacks.anglo.metroHub;
    untranslated['zh-CN'].resourcePacks.oil.asset = untranslated.en.resourcePacks.oil.asset;
    const resUntrans = await validateI18n({ langs: ['zh-CN', 'en'], locales: untranslated });
    assert.ok(resUntrans.warnings.some((w) => w.includes('culturePacks.anglo.metroHub')));
    assert.ok(resUntrans.warnings.some((w) => w.includes('resourcePacks.oil.asset')));

    // (g) Missing culture_packs.js in temp dir is reported explicitly
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'w2100-i18n-pack-'));
    try {
      for (const base of ['zh-CN', 'en']) {
        fs.cpSync(path.join(ROOT_DIR, 'js/i18n/locales', base), path.join(tmpDir, base), { recursive: true });
      }
      fs.unlinkSync(path.join(tmpDir, 'en', 'culture_packs.js'));
      const resMissingFile = await validateI18n({ langs: ['zh-CN', 'en'], localesDir: tmpDir });
      assert.equal(resMissingFile.ok, false);
      assert.ok(resMissingFile.errors.some((e) => e.includes('culture_packs.js')));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    // (h) Repo --stage m3 passes cleanly across all 13 locales with 0 warnings after Task 5
    const repoM3 = await validateI18n({ stage: 'm3' });
    assert.equal(repoM3.ok, true, `Expected --stage m3 13/13 pass, got: ${repoM3.errors.slice(0, 5).join('; ')}`);
    assert.equal(repoM3.warnings.length, 0);
    assert.equal(repoM3.stats.langsChecked.length, 13);
    assert.equal(repoM3.stats.cardCount, 112);
    assert.equal(repoM3.stats.laneCount, 22);
    assert.equal(repoM3.stats.blocCount, 5);
    assert.equal(repoM3.stats.sinkWonderCount, 7);
    assert.equal(repoM3.stats.customBlocNameCount, 12);
  });

  it('supports CLI --locales filter flag and reports cards.js stats cleanly', () => {
    const out = execFileSync(process.execPath, ['scripts/validate_i18n.mjs', '--locales', 'zh-CN,en'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    assert.ok(out.includes('PASS'));
    assert.ok(out.includes('112 cards / 22 lanes / 5 blocs / 7 sinkWonders / 12 customBlocNames'));
  });

  it('normalizes locale slice modules across exportName, default, cards shape, and miss', () => {
    const named = { UI_COPY: { ok: '1' }, default: { ignored: '2' } };
    assert.strictEqual(normalizeLocaleSliceModule(named, 'UI_COPY', 'ui'), named.UI_COPY);

    const defOnly = { default: { hello: 'world' } };
    assert.strictEqual(normalizeLocaleSliceModule(defOnly, 'UI_COPY', 'ui'), defOnly.default);

    const cardsOnly = { cards: { c1: { name: 'Card 1' } } };
    assert.deepEqual(normalizeLocaleSliceModule(cardsOnly, 'CARDS_COPY', 'cards'), {
      cards: cardsOnly.cards,
      lanes: {},
      blocs: {},
      sinkWonders: {},
      customBlocNames: [],
    });

    assert.equal(normalizeLocaleSliceModule({ unrelated: true }, 'UI_COPY', 'ui'), null);
    assert.equal(normalizeLocaleSliceModule({ cards: 'not-an-object' }, 'CARDS_COPY', 'cards'), null);
  });
});
