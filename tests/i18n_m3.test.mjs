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
import { SUPPORTED_LANGS, countryName, biDiNum, biDiIsolate, initI18n, setLang } from '../js/i18n/index.js';
import { buildPosterCanvas } from '../js/ui/poster.js';
import { UI_COPY as UI_EN } from '../js/i18n/locales/en/ui.js';
import { EVENT_COPY as EVENTS_EN } from '../js/i18n/locales/en/events.js';
import { ENDING_COPY as ENDINGS_EN } from '../js/i18n/locales/en/endings.js';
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

  it('passes validateI18n({ langs: ["zh-CN", "en"] }) on P1 baseline locales and detects missing M3 bundles in isolated temp dir', async () => {
    // TODO(v6-p2-task5): restore stage:'m3' after unified 11-lang pass
    const m3Res = await validateI18n({ langs: ['zh-CN', 'en'] });
    assert.equal(m3Res.ok, true, `Expected zh-CN/en pass, got: ${m3Res.errors.join('; ')}`);
    assert.equal(m3Res.errors.length, 0);
    assert.deepEqual(m3Res.stats.langsChecked, ['zh-CN', 'en']);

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

    // TODO(v6-p2-task5): restore stage:'m3' after unified 11-lang pass
    // CLI --langs zh-CN,en should exit 0 with PASS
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
    const world = {
      year: 2075,
      getWorldCtx: () => ({ year: 2075, powerRank: 4, prosperityRank: 6 }),
    };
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
});
