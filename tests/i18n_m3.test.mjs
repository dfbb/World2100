import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { SUPPORTED_LANGS, countryName, biDiNum, biDiIsolate } from '../js/i18n/index.js';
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

  it('reports missing bundles in validateI18n({ stage: "m3" }) and supports --langs scoping', async () => {
    const m3Res = await validateI18n({ stage: 'm3' });
    assert.equal(m3Res.ok, false);
    assert.equal(m3Res.stats.langsChecked.length, 13);
    for (const code of ['zh-TW', 'es', 'pt', 'fr', 'ja', 'ko', 'de', 'hi', 'id', 'ar', 'ru']) {
      assert.ok(
        m3Res.errors.some((e) => e.includes(code)),
        `Expected missing bundle error for ${code}`,
      );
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

    // CLI --langs zh-CN,en should exit 0 while --stage m3 currently fails
    const out = execFileSync(process.execPath, ['scripts/validate_i18n.mjs', '--langs', 'zh-CN,en'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    assert.ok(out.includes('PASS'));
  });
});
