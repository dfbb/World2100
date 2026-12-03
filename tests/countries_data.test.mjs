import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../js/data/countries_193.js';
import { WORLD_HISTORY, histVal } from '../js/data/world_history.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FLAGS_DIR = path.join(ROOT_DIR, 'assets', 'flags');
const GAPS_MANIFEST_PATH = path.join(ROOT_DIR, 'docs', 'data-research', 'gaps_manifest.json');

const FORBIDDEN_NON_UN = [
  'PSE', 'VAT', 'XKX', 'PRI', 'HKG', 'MAC', 'VGB', 'CHI', 'TWN',
  'ABW', 'ASM', 'BMU', 'CYM', 'CUW', 'FRO', 'GIB', 'GRL', 'GUM',
  'IMN', 'MNP', 'NCL', 'PYF', 'SXM', 'TCA', 'VIR', 'MAF',
];

const MISSING_WB_GDP_COUNTRIES = ['CUB', 'ERI', 'PRK', 'LIE', 'MCO', 'SSD', 'VEN', 'YEM'];
const SEA_LEVEL_RISK_COUNTRIES = ['TUV', 'MDV', 'KIR', 'MHL', 'NRU', 'PLW', 'FSM', 'BHS', 'SYC'];
const METRIC_KEYS = ['economy', 'happiness', 'liberty', 'stability', 'tech', 'military', 'prestige', 'ecology'];
const VALID_CONTINENTS = new Set(['asia', 'europe', 'africa', 'americas', 'oceania']);
const VALID_REGIONS = new Set(['asia', 'europe', 'africa', 'americas', 'mena', 'oceania']);

describe('countries_data', () => {
  it('contains exactly 193 unique UN member states and excludes non-UN entities', () => {
    assert.equal(COUNTRIES_193.length, 193);
    assert.equal(Object.keys(COUNTRIES_BY_ISO3).length, 193);

    const iso3Set = new Set();
    const iso2Set = new Set();
    for (const c of COUNTRIES_193) {
      assert.match(c.iso3, /^[A-Z]{3}$/);
      assert.match(c.iso2, /^[A-Z]{2}$/);
      assert.equal(iso3Set.has(c.iso3), false, `duplicate iso3: ${c.iso3}`);
      assert.equal(iso2Set.has(c.iso2), false, `duplicate iso2: ${c.iso2}`);
      iso3Set.add(c.iso3);
      iso2Set.add(c.iso2);
      assert.equal(COUNTRIES_BY_ISO3[c.iso3], c);
    }

    for (const excluded of FORBIDDEN_NON_UN) {
      assert.equal(iso3Set.has(excluded), false, `forbidden non-UN entity present: ${excluded}`);
      assert.equal(COUNTRIES_BY_ISO3[excluded], undefined);
    }
  });

  it('has valid metadata, mapXY, seaLevelRisk, and initialized dossier schema for all 193 nations', () => {
    for (const c of COUNTRIES_193) {
      assert.ok(VALID_CONTINENTS.has(c.continent), `${c.iso3} invalid continent: ${c.continent}`);
      assert.ok(VALID_REGIONS.has(c.region), `${c.iso3} invalid region: ${c.region}`);
      assert.ok(typeof c.culture === 'string' && c.culture.length > 0, `${c.iso3} missing culture`);
      assert.ok(Array.isArray(c.mapXY) && c.mapXY.length === 2, `${c.iso3} invalid mapXY`);
      assert.ok(
        Number.isFinite(c.mapXY[0]) && c.mapXY[0] >= 0 && c.mapXY[0] <= 1,
        `${c.iso3} mapXY[0] out of [0,1]: ${c.mapXY[0]}`
      );
      assert.ok(
        Number.isFinite(c.mapXY[1]) && c.mapXY[1] >= 0 && c.mapXY[1] <= 1,
        `${c.iso3} mapXY[1] out of [0,1]: ${c.mapXY[1]}`
      );
      assert.equal(typeof c.seaLevelRisk, 'boolean');
      assert.ok(Array.isArray(c.resourceTag), `${c.iso3} resourceTag must be array`);
      assert.ok(typeof c.initRegime === 'string' && c.initRegime.length > 0, `${c.iso3} missing initRegime`);
      assert.equal(typeof c.isEstimated, 'boolean');

      assert.ok(c.dossier && typeof c.dossier === 'object', `${c.iso3} missing dossier`);
      assert.ok(Array.isArray(c.dossier.quirkTags));
      assert.ok(Array.isArray(c.dossier.customs));
      assert.ok(Array.isArray(c.dossier.historicalHooks2000_2026));
      assert.equal(typeof c.dossier.politicalArchetype, 'string');
    }

    for (const iso3 of SEA_LEVEL_RISK_COUNTRIES) {
      assert.equal(COUNTRIES_BY_ISO3[iso3]?.seaLevelRisk, true, `${iso3} must have seaLevelRisk=true`);
    }
  });

  it('localizes exactly 193 valid SVG flags in assets/flags', () => {
    const svgFiles = fs.readdirSync(FLAGS_DIR).filter((f) => f.endsWith('.svg'));
    assert.equal(svgFiles.length, 193);

    for (const c of COUNTRIES_193) {
      const flagPath = path.join(FLAGS_DIR, `${c.iso2.toLowerCase()}.svg`);
      assert.equal(fs.existsSync(flagPath), true, `missing flag SVG for ${c.iso3} (${flagPath})`);
      const content = fs.readFileSync(flagPath, 'utf8');
      assert.ok(content.includes('<svg'), `invalid SVG content for ${c.iso3}`);
    }
  });

  it('has finite [5, 95] init2000 metrics and positive pop/gdp/gdpPpp for all 193 nations including Tuvalu and 8 missing-WB nations', () => {
    for (const c of COUNTRIES_193) {
      const m = c.init2000;
      assert.ok(m && typeof m === 'object', `${c.iso3} missing init2000`);
      assert.ok(Number.isFinite(m.pop) && m.pop > 0, `${c.iso3} invalid pop: ${m.pop}`);
      assert.ok(Number.isFinite(m.gdp) && m.gdp > 0, `${c.iso3} invalid gdp: ${m.gdp}`);
      assert.ok(Number.isFinite(m.gdpPpp) && m.gdpPpp > 0, `${c.iso3} invalid gdpPpp: ${m.gdpPpp}`);
      assert.ok(Number.isFinite(m.le) && m.le > 0, `${c.iso3} invalid le: ${m.le}`);
      assert.ok(Number.isFinite(m.urban) && m.urban >= 0 && m.urban <= 100, `${c.iso3} invalid urban: ${m.urban}`);

      for (const k of METRIC_KEYS) {
        assert.ok(Number.isFinite(m[k]), `${c.iso3} non-finite ${k}: ${m[k]}`);
        assert.ok(m[k] >= 5 && m[k] <= 95, `${c.iso3} ${k}=${m[k]} out of [5, 95]`);
      }
    }

    assert.ok(COUNTRIES_BY_ISO3.TUV.init2000.pop > 0);
    assert.ok(COUNTRIES_BY_ISO3.TUV.init2000.gdp > 0);
    assert.ok(COUNTRIES_BY_ISO3.TUV.init2000.gdpPpp > 0);

    for (const iso3 of MISSING_WB_GDP_COUNTRIES) {
      const c = COUNTRIES_BY_ISO3[iso3];
      assert.ok(c, `missing country ${iso3}`);
      assert.equal(c.isEstimated, true, `${iso3} must be flagged isEstimated=true`);
      assert.ok(c.init2000.pop > 0 && c.init2000.gdp > 0 && c.init2000.gdpPpp > 0);
    }
  });

  it('enforces exact year-2000 nuclear weapons baseline', () => {
    const nuclearStates = COUNTRIES_193
      .filter((c) => c.init2000.hasNukes === true)
      .map((c) => c.iso3)
      .sort();
    assert.deepEqual(nuclearStates, ['CHN', 'FRA', 'GBR', 'IND', 'PAK', 'RUS', 'USA']);

    assert.equal(COUNTRIES_BY_ISO3.ISR.init2000.nukeStatus, 'undeclared');
    assert.equal(COUNTRIES_BY_ISO3.ISR.init2000.hasNukes, false);
    assert.equal(COUNTRIES_BY_ISO3.PRK.init2000.hasNukes, false);
    assert.equal(COUNTRIES_BY_ISO3.PRK.init2000.nukeStatus, 'none');
  });

  it('provides 1995-2026 world_history series and histVal helper for all 193 countries', () => {
    assert.ok(histVal('USA', 'gdp', 2000) > 0);
    assert.ok(histVal('CHN', 'pop', 2025) > 0);
    assert.ok(histVal('USA', 'gdp', 2026) > 0);
    assert.ok(histVal('USA', 'gdp', 1990) > 0);

    assert.equal(Object.keys(WORLD_HISTORY.series).length, 193);
    for (const c of COUNTRIES_193) {
      const s = WORLD_HISTORY.series[c.iso3];
      assert.ok(s, `missing series for ${c.iso3}`);
      assert.equal(s.start, 1995);
      for (const metric of ['pop', 'gdp', 'gdpPpp', 'le', 'birthRate']) {
        assert.ok(Array.isArray(s[metric]) && s[metric].length === 32, `${c.iso3}.${metric} length !== 32`);
        for (const val of s[metric]) {
          assert.ok(Number.isFinite(val) && val > 0, `${c.iso3}.${metric} invalid value: ${val}`);
        }
      }
    }
  });

  it('generates docs/data-research/gaps_manifest.json grouped into the 6 Task-3 regions', () => {
    assert.equal(fs.existsSync(GAPS_MANIFEST_PATH), true, 'gaps_manifest.json missing');
    const manifest = JSON.parse(fs.readFileSync(GAPS_MANIFEST_PATH, 'utf8'));
    assert.ok(manifest.regions && typeof manifest.regions === 'object');
    const regionKeys = ['asia', 'europe', 'africa', 'americas', 'mena', 'oceania'];
    assert.deepEqual(Object.keys(manifest.regions).sort(), [...regionKeys].sort());

    const seen = new Set();
    for (const region of regionKeys) {
      const list = manifest.regions[region];
      assert.ok(Array.isArray(list), `region ${region} must be array`);
      for (const item of list) {
        const country = COUNTRIES_BY_ISO3[item.iso3];
        assert.ok(country, `non-UN entity in manifest: ${item.iso3}`);
        assert.equal(country.region, region, `${item.iso3} region mismatch in manifest: ${region} !== ${country.region}`);
        assert.equal(seen.has(item.iso3), false, `duplicate in manifest: ${item.iso3}`);
        seen.add(item.iso3);
      }
    }

    assert.equal(manifest.totalInManifest, seen.size);
    for (const c of COUNTRIES_193) {
      const missingDossier = !Array.isArray(c.dossier?.quirkTags) || c.dossier.quirkTags.length < 2
        || !Array.isArray(c.dossier?.customs) || c.dossier.customs.length < 1
        || !Array.isArray(c.dossier?.historicalHooks2000_2026) || c.dossier.historicalHooks2000_2026.length === 0
        || !c.dossier?.politicalArchetype;
      if (c.isEstimated || missingDossier) {
        assert.equal(seen.has(c.iso3), true, `${c.iso3} (estimated or missing dossier) missing from gaps_manifest.json`);
      }
    }
  });
});
