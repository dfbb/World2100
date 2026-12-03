import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { ENDINGS } from '../js/data/endings.js';
import { ALL_EVENTS, HISTORY_EVENTS } from '../js/data/events/index.js';
import { UI_COPY as UI_ZH } from '../js/i18n/locales/zh-CN/ui.js';
import { UI_COPY as UI_EN } from '../js/i18n/locales/en/ui.js';
import { EVENT_COPY as EVENTS_ZH } from '../js/i18n/locales/zh-CN/events.js';
import { EVENT_COPY as EVENTS_EN } from '../js/i18n/locales/en/events.js';
import { ENDING_COPY as ENDINGS_ZH } from '../js/i18n/locales/zh-CN/endings.js';
import { ENDING_COPY as ENDINGS_EN } from '../js/i18n/locales/en/endings.js';

import { validateEvents } from '../scripts/validate_events.mjs';
import { validateI18n } from '../scripts/validate_i18n.mjs';

function makeLocalesClone() {
  return {
    'zh-CN': {
      ui: structuredClone(UI_ZH),
      events: structuredClone(EVENTS_ZH),
      endings: structuredClone(ENDINGS_ZH),
    },
    en: {
      ui: structuredClone(UI_EN),
      events: structuredClone(EVENTS_EN),
      endings: structuredClone(ENDINGS_EN),
    },
  };
}

describe('validate_events.mjs', () => {
  it('passes cleanly on the repository M1 baseline', () => {
    const res = validateEvents({ stage: 'm1' });
    assert.equal(res.ok, true, `Expected M1 validateEvents pass, got errors: ${res.errors.join('; ')}`);
    assert.equal(res.errors.length, 0);
    assert.equal(res.stats.countryCount, 193);
    assert.equal(res.stats.flagCount, 193);
    assert.ok(res.stats.eventCount >= 460);
    assert.equal(res.stats.illustrationKeyCount, 28);
  });

  it('detects duplicate event IDs', () => {
    const dupEvents = [...ALL_EVENTS, { ...ALL_EVENTS[0] }];
    const res = validateEvents({ stage: 'm1', events: dupEvents });
    assert.equal(res.ok, false);
    assert.ok(
      res.errors.some((e) => e.includes(ALL_EVENTS[0].id) && /duplicate/i.test(e)),
      `Expected duplicate id error, got: ${res.errors.join('; ')}`,
    );
  });

  it('detects forbidden non-UN country codes and country count deviations', () => {
    const badCountries = [
      ...COUNTRIES_193.slice(0, 192),
      { ...COUNTRIES_193[192], iso3: 'PSE', iso2: 'PS' },
    ];
    const res = validateEvents({ stage: 'm1', countries: badCountries });
    assert.equal(res.ok, false);
    assert.ok(
      res.errors.some((e) => e.includes('PSE')),
      `Expected PSE rejection, got: ${res.errors.join('; ')}`,
    );
  });

  it('detects invalid category_subtype illustration keys', () => {
    const badEvent = {
      ...ALL_EVENTS.find((e) => e.era === 2),
      id: 'bad_illust_event_test',
      category: 'tech',
      subtype: 'nonexistent_art_key',
    };
    const res = validateEvents({ stage: 'm1', events: [...ALL_EVENTS, badEvent] });
    assert.equal(res.ok, false);
    assert.ok(
      res.errors.some((e) => e.includes('bad_illust_event_test')),
      `Expected invalid illustration key error, got: ${res.errors.join('; ')}`,
    );
  });

  it('detects missing seaLevelRisk 2035/2050/2062 warnings or survival options', () => {
    const without2050 = ALL_EVENTS.filter((e) => e.id !== 'sea_level_warning_2050');
    const res1 = validateEvents({ stage: 'm1', events: without2050 });
    assert.equal(res1.ok, false);
    assert.ok(res1.errors.some((e) => e.includes('sea_level_warning_2050')));

    const broken2062 = ALL_EVENTS.map((e) => (
      e.id === 'sea_level_warning_2062'
        ? { ...e, options: e.options.filter((o) => o.key !== 'floating_city') }
        : e
    ));
    const res2 = validateEvents({ stage: 'm1', events: broken2062 });
    assert.equal(res2.ok, false);
    assert.ok(res2.errors.some((e) => e.includes('floating_city')));
  });

  it('detects Era 1 historical events missing actors/targets or fallbackOption', () => {
    const targetHistId = HISTORY_EVENTS[0].id;
    const brokenEvents = ALL_EVENTS.map((e) => {
      if (e.id !== targetHistId) return e;
      return {
        ...e,
        options: e.options.map((o, idx) => (idx === 0 ? { ...o, fallbackOption: undefined } : o)),
      };
    });
    const res = validateEvents({ stage: 'm1', events: brokenEvents });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes(targetHistId) && /fallbackOption/i.test(e)));
  });

  it('detects hardcoded Chinese in logic module sources', () => {
    const res = validateEvents({
      stage: 'm1',
      logicSourceOverrides: { 'js/engine/sim.js': 'const label = "测试中文";' },
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('sim.js') && /Chinese/i.test(e)));
  });

  it('rejects missing M2 art assets in --stage m2 and unknown stage flags', () => {
    const m2Res = validateEvents({ stage: 'm2' });
    assert.equal(m2Res.ok, false);
    assert.ok(m2Res.errors.some((e) => e.includes('assets/')));

    const badStage = validateEvents({ stage: 'invalid_stage' });
    assert.equal(badStage.ok, false);
  });
});

describe('validate_i18n.mjs', () => {
  it('passes cleanly on the repository M1 baseline', async () => {
    const res = await validateI18n({ stage: 'm1' });
    assert.equal(res.ok, true, `Expected M1 validateI18n pass, got errors: ${res.errors.join('; ')}`);
    assert.equal(res.errors.length, 0);
    assert.equal(res.stats.countryCount, 193);
    assert.equal(res.stats.endingCount, ENDINGS.length);
  });

  it('detects missing en translation key across ui, events, and endings', async () => {
    const localesUi = makeLocalesClone();
    delete localesUi.en.ui['ui.year_label'];
    const resUi = await validateI18n({ stage: 'm1', locales: localesUi });
    assert.equal(resUi.ok, false);
    assert.ok(resUi.errors.some((e) => e.includes('ui.year_label')));

    const localesEv = makeLocalesClone();
    const firstEvId = ALL_EVENTS[0].id;
    delete localesEv.en.events[firstEvId];
    const resEv = await validateI18n({ stage: 'm1', locales: localesEv });
    assert.equal(resEv.ok, false);
    assert.ok(resEv.errors.some((e) => e.includes(firstEvId)));

    const localesEnd = makeLocalesClone();
    delete localesEnd.en.endings[ENDINGS[0].id];
    const resEnd = await validateI18n({ stage: 'm1', locales: localesEnd });
    assert.equal(resEnd.ok, false);
    assert.ok(resEnd.errors.some((e) => e.includes(ENDINGS[0].id)));
  });

  it('detects mismatched {year} placeholders between zh-CN and en', async () => {
    const localesUi = makeLocalesClone();
    localesUi.en.ui['ui.year_label'] = 'Year {yr}';
    const resUi = await validateI18n({ stage: 'm1', locales: localesUi });
    assert.equal(resUi.ok, false);
    assert.ok(
      resUi.errors.some((e) => e.includes('ui.year_label') && e.includes('{year}')),
      `Expected {year} placeholder mismatch error, got: ${resUi.errors.join('; ')}`,
    );

    const localesEv = makeLocalesClone();
    const targetEv = ALL_EVENTS[0];
    localesEv['zh-CN'].events[targetEv.id].text += ' ({year})';
    const resEv = await validateI18n({ stage: 'm1', locales: localesEv });
    assert.equal(resEv.ok, false);
    assert.ok(resEv.errors.some((e) => e.includes(targetEv.id) && e.includes('{year}')));
  });

  it('detects empty strings and missing mood keys', async () => {
    const locales = makeLocalesClone();
    locales.en.ui['ui.year_label'] = '   ';
    const resEmpty = await validateI18n({ stage: 'm1', locales });
    assert.equal(resEmpty.ok, false);
    assert.ok(resEmpty.errors.some((e) => e.includes('ui.year_label') && /empty/i.test(e)));

    const localesMood = makeLocalesClone();
    delete localesMood['zh-CN'].ui['mood.public.happy'];
    delete localesMood.en.ui['mood.public.happy'];
    const resMood = await validateI18n({ stage: 'm1', locales: localesMood });
    assert.equal(resMood.ok, false);
    assert.ok(resMood.errors.some((e) => e.includes('mood.public.happy')));
  });

  it('reports missing M3 locale bundles in --stage m3', async () => {
    const resM3 = await validateI18n({ stage: 'm3' });
    assert.equal(resM3.ok, false);
    assert.ok(resM3.errors.some((e) => e.includes('ar') || e.includes('zh-TW')));
  });
});
