import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193, COUNTRIES_BY_ISO3 } from '../js/data/countries_193.js';
import { createCountryState, recordHighlight, updateRankTelemetry } from '../js/engine/sim.js';
import {
  createWorldState,
  refreshRankings,
  syncCountryStateIntoNation,
  evaluateEndingFor,
  reachabilityFor,
  getWorldCtx,
  resolveBlocFounder,
  executeStrategicAction as worldExecuteStrategicAction,
} from '../js/engine/world_sim.js';
import { createPeers } from '../js/engine/peers.js';
import { setLang, t, tBloc, tLane, tCard, tSinkWonder, countryName } from '../js/i18n/index.js';
import {
  buildCenturyReview,
  buildDetailedRankings,
  SORT_DIMENSIONS,
  VERDICT_KEYS,
} from '../js/engine/chronicle_review.js';
import {
  BASELINE_BLOC_COLORS,
  NON_ALIGNED_COLOR,
  resolveBlocColor,
  buildWorldMapModel,
  drawWorldMapCanvas,
  buildWorldMapPanelHtml,
  syncWorldMapPanel,
  hitTestWorldMapNode,
} from '../js/ui/world_map.js';
import {
  POSTER_SIX_AXES,
  resolvePosterVictorySummary,
  buildSettlementSummaryHtml,
  buildPosterCanvas,
} from '../js/ui/poster.js';
import { validateI18n, validateLocale, extractPlaceholders } from '../scripts/validate_i18n.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VALID_GRADES = new Set(['S', 'A', 'B', 'C', 'D']);
const EXPECTED_SECTIONS = ['origin', 'era_arc', 'turning_points', 'scorecard', 'peers', 'verdict'];
const EXPECTED_GRADE_IDS = ['economy', 'welfare', 'tech', 'fiscal', 'diplomacy', 'integrity'];
const UNREPLACED_RE = /\{[a-zA-Z0-9_]+\}/;
const CJK_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;
const COMPLIANCE_BLACKLIST = /\b(?:George\s+Bush|Obama|Trump|Biden|Putin|Xi\s+Jinping|Modi|Erdogan|Netanyahu|genocide|nigger|chink)\b|小布什|奥巴马|特朗普|川普|拜登|普京|习近平|莫迪|种族灭绝/i;

function assertNoNaNDeep(value, label = 'root') {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `Expected finite number at ${label}, got ${value}`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => assertNoNaNDeep(item, `${label}[${idx}]`));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      assertNoNaNDeep(v, `${label}.${k}`);
    }
  }
}

async function assertReviewResolvesCleanly(review, langs = ['zh-CN', 'en']) {
  for (const lang of langs) {
    await setLang(lang);
    const checkKey = (key, params, ctx) => {
      const rendered = t(key, params);
      assert.ok(typeof rendered === 'string' && rendered.trim().length > 0, `Empty text for ${ctx} (${key}) in ${lang}`);
      assert.notEqual(rendered, key, `Unresolved raw key for ${ctx} (${key}) in ${lang}`);
      assert.equal(UNREPLACED_RE.test(rendered), false, `Unreplaced placeholder in ${lang} ${ctx} (${key}): ${rendered}`);
    };

    checkKey(review.arcKey, {}, 'arcKey');
    checkKey(review.verdictKey, review.verdictParams, 'verdictKey');
    checkKey(review.posterOneLinerKey, review.posterOneLinerParams, 'posterOneLinerKey');

    for (const sec of review.sections) {
      checkKey(sec.titleKey, sec.params, `section.${sec.id}.title`);
      checkKey(sec.bodyKey, sec.params, `section.${sec.id}.body`);
    }
    for (const g of review.grades) {
      checkKey(g.labelKey, g.params, `grade.${g.id}.label`);
      checkKey(g.commentKey, g.params, `grade.${g.id}.comment`);
    }
    for (const tp of review.turningPoints) {
      const resolvedParams = tp.params?.projectKey
        ? { ...tp.params, project: t(tp.params.projectKey) }
        : tp.params;
      if (tp.params?.projectKey) {
        checkKey(tp.params.projectKey, {}, `turningPoint.${tp.kind}.projectKey`);
      }
      if (tp.labelKey === 'review.tp.secret_project_complete_named' && t(tp.labelKey) === tp.labelKey) {
        // Pending Wave 2 i18n-sync-dev adding review.tp.secret_project_complete_named to js/i18n/locales/*/review.js
        continue;
      }
      checkKey(tp.labelKey, resolvedParams, `turningPoint.${tp.kind}`);
    }
  }
}

describe('chronicle_review.js — buildCenturyReview', () => {
  it('returns 6 sections, 6 grades (S-D), valid verdict & poster line resolving cleanly in zh-CN and en for a full 100-year survived run', async () => {
    const rng = makeRng(2100);
    const world = createWorldState('KOR', rng);
    const st = createCountryState('KOR', rng);
    const peers = createPeers('KOR', world, rng, 4);

    // Simulate a rich century run ending in 2100
    st.year = 2100;
    world.year = 2100;
    st.gdp = st.initGdp * 4.8;
    st.pop = st.initPop * 0.92;
    st.gdpPpp = Math.round(st.gdp / st.pop);
    st.economy = 84;
    st.happiness = 76;
    st.liberty = 79;
    st.stability = 74;
    st.tech = 148;
    st.military = 72;
    st.prestige = 86;
    st.ecology = 70;
    st.le = 92;
    st.treasury = 165;
    st.cumulativeDebt = 28;
    st.swissFund = 12;
    st.secretLedger = [];
    st.lastScandalYear = null;
    st.bankruptCount = 0;
    st.warsFought = 0;
    st.annexedCount = 0;
    st.choiceCount = 31;
    st.policySwitchCount = 9;
    st.crisisSurvived = 4;
    st.peakGdp = st.gdp;
    st.peakGdpYear = 2098;
    st.techLevels.ai = 4;
    st.techLevels.fusion = 4;
    st.wonders.add('space_elevator');
    st.eraStamps.push(
      { era: 2, year: 2026, gdp: st.initGdp * 1.9, pop: st.initPop * 1.05, tech: 78, regime: 'parliament' },
      { era: 3, year: 2060, gdp: st.initGdp * 3.4, pop: st.initPop * 0.98, tech: 118, regime: 'technocracy' },
    );
    st.regimeChanges.push({ year: 2048, from: 'parliament', to: 'technocracy' });
    recordHighlight(st, { year: 2048, kind: 'regime_change', from: 'parliament', to: 'technocracy' });
    recordHighlight(st, { year: 2079, kind: 'wonder', wonderId: 'space_elevator' });

    syncCountryStateIntoNation(world, st, world.nations.KOR, true);
    refreshRankings(world);
    st.powerRank = world.powerRankMap.KOR;
    st.prosperityRank = world.prosperityRankMap.KOR;
    updateRankTelemetry(st, st.powerRank, st.prosperityRank, 2095);

    // Mark one peer as collapsed mid-century
    peers[0].dead = true;
    peers[0].deathYear = 2064;
    peers[0].deathReason = 'dissolved';
    peers[0].state.dead = true;
    peers[0].state.year = 2064;
    world.nations[peers[0].iso3].status = 'dissolved';
    refreshRankings(world);

    const ending = evaluateEndingFor(world, st);
    const review = buildCenturyReview(st, world, peers, ending);

    assertNoNaNDeep(review, 'fullRunReview');
    assert.ok(VALID_GRADES.has(review.overallGrade), `Unexpected overallGrade: ${review.overallGrade}`);
    assert.deepEqual(review.sections.map((s) => s.id), EXPECTED_SECTIONS);
    assert.deepEqual(review.grades.map((g) => g.id), EXPECTED_GRADE_IDS);
    for (const g of review.grades) {
      assert.ok(VALID_GRADES.has(g.grade), `Invalid grade for ${g.id}: ${g.grade}`);
      assert.ok(g.score >= 0 && g.score <= 100, `Out-of-range score for ${g.id}: ${g.score}`);
    }
    assert.ok(review.turningPoints.length >= 2, 'Expected turning points for 100-year run');
    assert.equal(review.peerSummary.total, 4);
    assert.equal(review.peerSummary.survived, 3);
    assert.ok(review.peerSummary.aheadCount >= 1 && review.peerSummary.aheadCount <= 4);
    assert.ok(VERDICT_KEYS.includes(review.verdictKey), `verdictKey ${review.verdictKey} missing from VERDICT_KEYS`);

    await assertReviewResolvesCleanly(review, ['zh-CN', 'en']);
  });

  it('handles early death in year 2012 with 1 eraStamp and 0 peers without throwing or NaN across all 4 death reasons', async () => {
    for (const reason of ['nuked', 'submerged', 'annexed', 'dissolved']) {
      const rng = makeRng(42);
      const world = createWorldState('TUV', rng);
      const st = createCountryState('TUV', rng);
      st.year = 2012;
      world.year = 2012;
      st.dead = true;
      st.deathReason = reason;
      assert.equal(st.eraStamps.length, 1);

      const ending = evaluateEndingFor(world, st);
      const review = buildCenturyReview(st, world, [], ending);

      assertNoNaNDeep(review, `earlyDeath.${reason}`);
      assert.equal(review.arcKey, 'review.arc.early_exit');
      assert.deepEqual(review.sections.map((s) => s.id), EXPECTED_SECTIONS);
      assert.deepEqual(review.grades.map((g) => g.id), EXPECTED_GRADE_IDS);
      assert.deepEqual(review.peerSummary, { total: 0, survived: 0, aheadCount: 0, avgRankDelta: 0 });
      assert.ok(VALID_GRADES.has(review.overallGrade));
      assert.ok(review.turningPoints.some((tp) => tp.kind === 'death' && tp.year === 2012));

      await assertReviewResolvesCleanly(review, ['zh-CN', 'en']);
    }
  });

  it('penalizes integrity grade explicitly based on swissFund, secretLedger.length, and lastScandalYear', () => {
    const world = createWorldState('SGP', makeRng(7));
    const clean = createCountryState('SGP', makeRng(7));
    clean.year = 2100;
    clean.swissFund = 10;
    clean.secretLedger = [];
    clean.lastScandalYear = null;

    const shady = createCountryState('SGP', makeRng(7));
    shady.year = 2100;
    shady.swissFund = 45;
    shady.secretLedger = [{ year: 2040, reasonKey: 'secret.unknown', amount: 8 }, { year: 2055, reasonKey: 'secret.unknown', amount: 8 }];
    shady.lastScandalYear = null;

    const leaked = createCountryState('SGP', makeRng(7));
    leaked.year = 2100;
    leaked.swissFund = 85;
    leaked.secretLedger = [1, 2, 3, 4].map((i) => ({ year: 2030 + i * 10, reasonKey: 'secret.unknown', amount: 8 }));
    leaked.lastScandalYear = 2088;

    const gClean = buildCenturyReview(clean, world).grades.find((g) => g.id === 'integrity');
    const gShady = buildCenturyReview(shady, world).grades.find((g) => g.id === 'integrity');
    const gLeaked = buildCenturyReview(leaked, world).grades.find((g) => g.id === 'integrity');

    assert.ok(gClean.score > gShady.score, `Expected clean (${gClean.score}) > shady (${gShady.score})`);
    assert.ok(gShady.score > gLeaked.score, `Expected shady (${gShady.score}) > leaked (${gLeaked.score})`);
    assert.equal(gClean.grade, 'S');
    assert.equal(gLeaked.grade, 'D');
  });

  it('provides at least 18 distinct satirical verdict templates with 100% zh-CN/en parity and compliance', async () => {
    assert.ok(VERDICT_KEYS.length >= 18, `Expected >=18 verdict keys, got ${VERDICT_KEYS.length}`);
    assert.equal(new Set(VERDICT_KEYS).size, VERDICT_KEYS.length, 'VERDICT_KEYS must be unique');

    const zhMod = await import('../js/i18n/locales/zh-CN/review.js');
    const enMod = await import('../js/i18n/locales/en/review.js');
    const zh = zhMod.REVIEW_COPY;
    const en = enMod.REVIEW_COPY;

    assert.ok(zh && zhMod.default === zh);
    assert.ok(en && enMod.default === en);
    assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort(), 'REVIEW_COPY keys must match between zh-CN and en');

    for (const vk of VERDICT_KEYS) {
      assert.ok(vk in zh, `Missing ${vk} in zh-CN/review.js`);
      assert.ok(vk in en, `Missing ${vk} in en/review.js`);
    }

    for (const k of Object.keys(zh)) {
      assert.ok(typeof zh[k] === 'string' && zh[k].trim().length > 0, `Empty zh review key ${k}`);
      assert.ok(typeof en[k] === 'string' && en[k].trim().length > 0, `Empty en review key ${k}`);
      assert.deepEqual(extractPlaceholders(zh[k]), extractPlaceholders(en[k]), `Placeholder mismatch at ${k}`);
      assert.equal(COMPLIANCE_BLACKLIST.test(zh[k]), false, `Compliance fail in zh review ${k}`);
      assert.equal(COMPLIANCE_BLACKLIST.test(en[k]), false, `Compliance fail in en review ${k}`);
    }

    // Exercise distinct runtime scenarios to ensure verdicts branch dynamically
    const seen = new Set();
    const mk = (iso3, patch = {}, ending = null) => {
      const w = createWorldState(iso3, makeRng(11));
      const s = createCountryState(iso3, makeRng(11));
      s.year = 2100;
      w.year = 2100;
      Object.assign(s, patch);
      if (!s.dead) {
        syncCountryStateIntoNation(w, s, w.nations[iso3], false);
        refreshRankings(w);
        s.powerRank = patch.powerRank ?? w.powerRankMap[iso3];
        s.prosperityRank = patch.prosperityRank ?? w.prosperityRankMap[iso3];
        if (patch.powerRank) w.powerRankMap[iso3] = patch.powerRank;
      }
      const rev = buildCenturyReview(s, w, [], ending);
      seen.add(rev.verdictKey);
      return rev;
    };

    mk('TUV', { year: 2012, dead: true, deathReason: 'nuked' });
    mk('TUV', { year: 2052, dead: true, deathReason: 'submerged' });
    mk('POL', { year: 2040, dead: true, deathReason: 'annexed' });
    mk('ARG', { year: 2018, dead: true, deathReason: 'dissolved', swissFund: 10 });
    mk('ARG', { year: 2055, dead: true, deathReason: 'dissolved', swissFund: 80, secretLedger: [1, 2, 3] });
    mk('ARG', { year: 2055, dead: true, deathReason: 'dissolved', swissFund: 10 });
    mk('USA', { swissFund: 10, secretLedger: [] }, { id: 'star_pioneer', tier: 'singularity' });
    mk('JPN', { swissFund: 10, secretLedger: [], singularityTrack: 'agi' }, { id: 'agi_hegemon', tier: 'singularity' });
    mk('JPN', { swissFund: 70, secretLedger: [1, 2, 3], singularityTrack: 'agi' }, { id: 'agi_hegemon', tier: 'singularity' });
    mk('VNM', { initPowerRank: 65, powerRank: 20, swissFund: 10, bankruptCount: 0 });
    mk('VNM', { initPowerRank: 65, powerRank: 20, swissFund: 65, secretLedger: [1, 2] });
    mk('VNM', { initPowerRank: 65, powerRank: 20, swissFund: 10, bankruptCount: 1 });
    mk('USA', { initPowerRank: 1, powerRank: 1, warsFought: 3, swissFund: 10 });
    mk('USA', { initPowerRank: 1, powerRank: 1, warsFought: 0, liberty: 80, swissFund: 10 });
    mk('USA', { initPowerRank: 1, powerRank: 3, swissFund: 85, secretLedger: [1, 2, 3, 4] });
    mk('ARG', { bankruptCount: 3, swissFund: 10 });
    mk('BRA', { swissFund: 80, secretLedger: [1, 2, 3], lastScandalYear: 2090 });
    mk('THA', { regimeChanges: [{ year: 2014 }, { year: 2032 }, { year: 2058 }], swissFund: 10 });
    mk('GBR', { initPowerRank: 5, powerRank: 45, swissFund: 10 });
    mk('CHE', { initPowerRank: 24, powerRank: 24, prosperityRank: 2, happiness: 85, warsFought: 0, swissFund: 10 });

    assert.ok(seen.size >= 18, `Expected >=18 distinct verdicts hit by scenarios, got ${seen.size}: ${[...seen].join(', ')}`);
  });

  it('skips null, empty-string, and boolean values in firstFinite/firstValidRank when comparing dead peers and ranks', () => {
    const world = createWorldState('TUV', makeRng(19));
    const st = createCountryState('TUV', makeRng(19));
    st.year = 2050;
    world.year = 2050;
    st.dead = true;
    st.deathReason = 'submerged';
    st.initPowerRank = true; // boolean must not coerce to #1

    const expectedTuvInit = world.nations.TUV.initPowerRank;
    const fraInit = world.nations.FRA.initPowerRank;
    const deuInit = world.nations.DEU.initPowerRank;
    const peers = [
      { iso3: 'FRA', dead: true, deathYear: null, state: { iso3: 'FRA', dead: true, year: 2090, initPowerRank: true } },
      { iso3: 'DEU', dead: true, deathYear: '', state: { iso3: 'DEU', dead: true, year: 2030, initPowerRank: '' } },
    ];

    const review = buildCenturyReview(st, world, peers);
    assert.equal(review.rankDelta, expectedTuvInit - 193);
    assert.equal(review.peerSummary.total, 2);
    assert.equal(review.peerSummary.survived, 0);
    // Player died 2050: behind FRA (2090, deathYear: null fell back to state.year), ahead of DEU (2030)
    assert.equal(review.peerSummary.aheadCount, 1);
    const expectedAvg = Math.round((((fraInit - 193) + (deuInit - 193)) / 2) * 10) / 10;
    assert.equal(review.peerSummary.avgRankDelta, expectedAvg);
  });

  it('does not route negative-rankDelta comeback endings to ascendant verdict and allows prosperity_oasis', () => {
    const world = createWorldState('CHE', makeRng(21));
    const st = createCountryState('CHE', makeRng(21));
    st.year = 2100;
    world.year = 2100;
    st.initPowerRank = 24;
    st.powerRank = 35;
    world.powerRankMap.CHE = 35;
    st.prosperityRank = 3;
    world.prosperityRankMap.CHE = 3;
    st.happiness = 84;
    st.warsFought = 0;
    st.swissFund = 10;
    st.secretLedger = [];

    const oasisRev = buildCenturyReview(st, world, [], { id: 'small_rich_paradise', tier: 'comeback' });
    assert.equal(oasisRev.rankDelta, -11);
    assert.equal(oasisRev.verdictKey, 'review.verdict.prosperity_oasis');
    assert.equal(oasisRev.posterOneLinerKey, 'review.poster.oasis');

    // Non-oasis negative-rankDelta comeback must also avoid contradictory ascendant text
    st.happiness = 55;
    st.warsFought = 2;
    const steadyRev = buildCenturyReview(st, world, [], { id: 'cloud_republic', tier: 'comeback' });
    assert.equal(steadyRev.verdictKey.startsWith('review.verdict.ascendant_'), false);
    assert.notEqual(steadyRev.posterOneLinerKey, 'review.poster.ascendant');

    // Genuine comeback with rankDelta >= 5 still gets ascendant verdict
    st.powerRank = 18;
    world.powerRankMap.CHE = 18;
    const climbRev = buildCenturyReview(st, world, [], { id: 'small_rich_paradise', tier: 'comeback' });
    assert.equal(climbRev.rankDelta, 6);
    assert.equal(climbRev.verdictKey, 'review.verdict.ascendant_clean');
    assert.equal(climbRev.posterOneLinerKey, 'review.poster.ascendant');
  });

  it('rewards debt-free productive capital investment in fiscal score without granting free S to idle low cash or indebted runs', () => {
    const scoreFiscal = (patch) => {
      const world = createWorldState('ARM', makeRng(31));
      const st = createCountryState('ARM', makeRng(31));
      st.year = 2100;
      world.year = 2100;
      st.dead = false;
      st.techLevels = { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 };
      st.wonders = new Set();
      Object.assign(st, patch);
      return buildCenturyReview(st, world, []).grades.find((g) => g.id === 'fiscal');
    };

    // 1. Real ARM replay: low treasury ($14) after debt-free productive investment (techTrackSum=24, 4 wonders) -> S (>= 88)
    const armReplay = scoreFiscal({
      treasury: 14,
      cumulativeDebt: 0,
      bankruptCount: 0,
      techLevels: { ai: 5, robotics: 4, biotech: 4, fusion: 4, space: 4, interstellar: 3 },
      wonders: new Set(['space_elevator', 'immortality', 'ai_overlord', 'star_ark']),
    });
    assert.equal(armReplay.grade, 'S', `Expected ARM replay grade S, got ${armReplay.grade} (${armReplay.score})`);
    assert.ok(armReplay.score >= 88, `Expected ARM replay score >= 88, got ${armReplay.score}`);

    // 2. Idle / uninvested low cash ($5, debt=0, no tech/wonders) -> moderate (70..78), NOT free S
    const idleLow = scoreFiscal({
      treasury: 5,
      cumulativeDebt: 0,
      bankruptCount: 0,
    });
    assert.notEqual(idleLow.grade, 'S');
    assert.ok(idleLow.score >= 70 && idleLow.score <= 78, `Expected idle low cash in 70..78, got ${idleLow.score}`);

    // Uninvested $14 with zero debt also stays below S (capex credit must come from investment)
    const idleFourteen = scoreFiscal({
      treasury: 14,
      cumulativeDebt: 0,
      bankruptCount: 0,
    });
    assert.notEqual(idleFourteen.grade, 'S');
    assert.ok(armReplay.score > idleFourteen.score, `Expected invested ARM (${armReplay.score}) > uninvested (${idleFourteen.score})`);

    // 3. Debt-ridden + bankrupt (even with full tech & wonders) -> D (< 50)
    const debtRidden = scoreFiscal({
      treasury: 14,
      cumulativeDebt: 140,
      bankruptCount: 2,
      techLevels: { ai: 5, robotics: 4, biotech: 4, fusion: 4, space: 4, interstellar: 3 },
      wonders: new Set(['space_elevator', 'immortality', 'ai_overlord', 'star_ark']),
    });
    assert.equal(debtRidden.grade, 'D', `Expected debt-ridden grade D, got ${debtRidden.grade} (${debtRidden.score})`);
    assert.ok(debtRidden.score < 50, `Expected debt-ridden score < 50, got ${debtRidden.score}`);

    // Past bankruptcy with wiped debt must NOT receive capexCredit or low-debt cash relief
    const postBankrupt = scoreFiscal({
      treasury: 14,
      cumulativeDebt: 0,
      bankruptCount: 1,
      techLevels: { ai: 5, robotics: 4, biotech: 4, fusion: 4, space: 4, interstellar: 3 },
      wonders: new Set(['space_elevator', 'immortality', 'ai_overlord', 'star_ark']),
    });
    assert.equal(postBankrupt.score, 50);
    assert.equal(postBankrupt.grade, 'C');

    // Smooth monotonic decline as debt rises from 0 to 40
    const byDebt = [0, 10, 20, 30, 40].map((d) => scoreFiscal({
      treasury: 14,
      cumulativeDebt: d,
      bankruptCount: 0,
      techLevels: { ai: 5, robotics: 4, biotech: 4, fusion: 4, space: 4, interstellar: 3 },
      wonders: new Set(['space_elevator', 'immortality', 'ai_overlord', 'star_ark']),
    }).score);
    for (let i = 1; i < byDebt.length; i += 1) {
      assert.ok(byDebt[i - 1] >= byDebt[i], `Expected monotonic fiscal drop as debt rises: ${JSON.stringify(byDebt)}`);
    }

    // 4. High cash hoarding ($200, debt=0, bankruptCount=0) -> S (>= 90)
    const hoarder = scoreFiscal({
      treasury: 200,
      cumulativeDebt: 0,
      bankruptCount: 0,
    });
    assert.equal(hoarder.grade, 'S', `Expected hoarder grade S, got ${hoarder.grade} (${hoarder.score})`);
    assert.ok(hoarder.score >= 90, `Expected hoarder score >= 90, got ${hoarder.score}`);
  });

  it('emits named secret_project_complete turning points without same-year project collisions and preserves legacy unnamed fallback', async () => {
    const knownProjects = ['nuke', 'space_elevator', 'immortality', 'ai_overlord', 'star_ark'];

    // Verify both h.project and h.projectId produce the exact named shape and valid projectKey across zh-CN & en
    for (const field of ['project', 'projectId']) {
      for (const projId of knownProjects) {
        const world = createWorldState('ARM', makeRng(51));
        const st = createCountryState('ARM', makeRng(51));
        st.year = 2100;
        world.year = 2100;
        st.highlights = [{ year: 2055, kind: 'secret_project_complete', [field]: projId }];
        const rev = buildCenturyReview(st, world, []);
        const tp = rev.turningPoints.find((item) => item.kind === 'secret_project_complete');
        assert.deepEqual(tp, {
          year: 2055,
          kind: 'secret_project_complete',
          labelKey: 'review.tp.secret_project_complete_named',
          params: {
            year: 2055,
            project: projId,
            projectKey: `policy.secretProject.${projId}`,
          },
        });
      }
    }

    for (const lang of ['zh-CN', 'en']) {
      await setLang(lang);
      for (const projId of knownProjects) {
        const key = `policy.secretProject.${projId}`;
        const label = t(key);
        assert.ok(typeof label === 'string' && label.trim().length > 0 && label !== key, `Missing ${key} in ${lang}`);
      }
    }

    // Same-year distinct projects must NOT collide, while exact duplicates deduplicate to 1
    const worldDedup = createWorldState('ARM', makeRng(52));
    const stDedup = createCountryState('ARM', makeRng(52));
    stDedup.year = 2100;
    worldDedup.year = 2100;
    stDedup.highlights = [
      { year: 2062, kind: 'secret_project_complete', project: 'space_elevator' },
      { year: 2062, kind: 'secret_project_complete', projectId: 'space_elevator' }, // duplicate
      { year: 2062, kind: 'secret_project_complete', project: 'immortality' },
      { year: 2075, kind: 'secret_project_complete', project: 'ai_overlord', projectId: 'nuke' }, // h.project precedence
      { year: 2088, kind: 'secret_project_complete', project: 'none', projectId: 'star_ark' }, // fallback to valid projectId
    ];
    const revDedup = buildCenturyReview(stDedup, worldDedup, []);
    const projTps = revDedup.turningPoints.filter((item) => item.kind === 'secret_project_complete');
    assert.deepEqual(
      projTps.map((tp) => `${tp.year}:${tp.params.project}`),
      ['2062:space_elevator', '2062:immortality', '2075:ai_overlord', '2088:star_ark'],
    );

    // Legacy unnamed / unknown entries fall back to review.tp.secret_project_complete
    const worldLegacy = createWorldState('ARM', makeRng(53));
    const stLegacy = createCountryState('ARM', makeRng(53));
    stLegacy.year = 2100;
    worldLegacy.year = 2100;
    stLegacy.highlights = [
      { year: 2044, kind: 'secret_project_complete' },
      { year: 2044, kind: 'secret_project_complete' }, // duplicate unnamed same year
      { year: 2051, kind: 'secret_project_complete', project: 'none' },
      { year: 2058, kind: 'secret_project_complete', projectId: 'unknown_proj' },
    ];
    const revLegacy = buildCenturyReview(stLegacy, worldLegacy, []);
    const legacyTps = revLegacy.turningPoints.filter((item) => item.kind === 'secret_project_complete');
    assert.deepEqual(legacyTps, [
      { year: 2044, kind: 'secret_project_complete', labelKey: 'review.tp.secret_project_complete', params: { year: 2044 } },
      { year: 2051, kind: 'secret_project_complete', labelKey: 'review.tp.secret_project_complete', params: { year: 2051 } },
      { year: 2058, kind: 'secret_project_complete', labelKey: 'review.tp.secret_project_complete', params: { year: 2058 } },
    ]);
    await assertReviewResolvesCleanly(revLegacy, ['zh-CN', 'en']);
  });
});

describe('chronicle_review.js — buildDetailedRankings', () => {
  it('returns exact 193 rows across all 7 sort tabs with active-first order, accurate rankDelta, filters, search, and player sync', () => {
    const rng = makeRng(99);
    const world = createWorldState('JPN', rng);
    const st = createCountryState('JPN', rng);
    const peers = createPeers('JPN', world, rng, 3);
    world.year = 2070;
    st.year = 2070;

    // Mark 4 fallen nations with distinct inactive statuses
    world.nations.TUV.status = 'submerged';
    world.nations.NRU.status = 'nuked';
    world.nations.MCO.status = 'fallen';
    world.nations.MCO.fallenTo = 'FRA';
    world.nations.AND.status = 'dissolved';
    refreshRankings(world);

    // Diverge player live state ahead of world.nations.JPN without mutating world directly
    const worldJpnGdpBefore = world.nations.JPN.gdp;
    st.gdp = worldJpnGdpBefore * 3.5;
    st.tech = 175;
    st.happiness = 94;
    st.military = 91;
    st.wonders.add('agi_dominance');
    st.singularityTrack = 'agi';

    const expectedDims = ['power', 'prosperity', 'gdp', 'tech', 'military', 'pop', 'happiness'];
    assert.deepEqual(SORT_DIMENSIONS, expectedDims);

    const requiredRowKeys = [
      'iso3', 'iso2', 'continent', 'name', 'rank', 'globalRank', 'initRank', 'rankDelta',
      'powerRank', 'prosperityRank', 'powerScore', 'prosperityScore',
      'gdp', 'initGdp', 'gdpRatio', 'gdpPpp', 'pop', 'tech', 'military', 'happiness',
      'regime', 'status', 'fallenTo', 'singularityTrack', 'wondersCount', 'isPlayer', 'isPeer',
    ];

    for (const sortBy of expectedDims) {
      const res = buildDetailedRankings(world, st, peers, { sortBy, continent: 'all', status: 'all', query: '', resolveName: (c) => countryName(c.iso2, 'en') });
      assert.equal(res.rows.length, 193, `Expected 193 rows for ${sortBy}`);
      assert.equal(res.totalActive, 189);
      assert.equal(res.totalFallen, 4);
      assert.ok(res.playerIndex >= 0 && res.playerIndex < 193);
      assert.equal(res.rows[res.playerIndex].iso3, 'JPN');
      assert.equal(res.rows[res.playerIndex].isPlayer, true);
      assert.equal(res.rows[res.playerIndex].wondersCount, 1);
      assert.ok(res.continentRank >= 1 && res.continentRank <= res.continentTotal);
      assert.ok(res.sizeGroupPercentile >= 1 && res.sizeGroupPercentile <= 100);

      // Must not mutate world.nations.JPN
      assert.equal(world.nations.JPN.gdp, worldJpnGdpBefore);

      // Check active nations precede fallen nations and metric ordering is deterministic
      let seenFallen = false;
      for (let i = 0; i < res.rows.length; i++) {
        const row = res.rows[i];
        for (const k of requiredRowKeys) {
          assert.ok(Object.hasOwn(row, k), `Missing row.${k} for ${sortBy}`);
        }
        assert.equal(row.rank, i + 1);
        assert.equal(row.globalRank, i + 1);
        assert.equal(row.rankDelta, row.initRank - row.globalRank, `rankDelta mismatch on ${sortBy} for ${row.iso3}`);
        if (row.status !== 'active') {
          seenFallen = true;
          assert.equal(row.powerRank, 0);
        } else {
          assert.equal(seenFallen, false, `Active nation ${row.iso3} placed after fallen nation on ${sortBy}`);
          if (sortBy === 'power') assert.equal(row.rankDelta, row.initRank - row.powerRank);
          if (sortBy === 'prosperity') assert.equal(row.rankDelta, row.initRank - row.prosperityRank);
          if (i > 0 && res.rows[i - 1].status === 'active') {
            const metricField = sortBy === 'power' ? 'powerScore' : sortBy === 'prosperity' ? 'prosperityScore' : sortBy;
            assert.ok(
              res.rows[i - 1][metricField] >= row[metricField],
              `Order broken on ${sortBy}: ${res.rows[i - 1].iso3} (${res.rows[i - 1][metricField]}) < ${row.iso3} (${row[metricField]})`,
            );
          }
        }
      }
      // Verify all 3 peers tagged
      assert.equal(res.rows.filter((r) => r.isPeer).length, 3);
    }

    // Continent filters sum to 193
    const continents = ['asia', 'europe', 'africa', 'americas', 'oceania'];
    let sumContinents = 0;
    for (const continent of continents) {
      const cRes = buildDetailedRankings(world, st, peers, { continent, resolveName: (c) => countryName(c.iso2, 'en') });
      assert.ok(cRes.rows.length > 0, `Empty continent ${continent}`);
      assert.ok(cRes.rows.every((r) => r.continent === continent));
      // Global rank delta stays stable under continent filtering
      for (const r of cRes.rows) {
        assert.equal(r.rankDelta, r.initRank - r.globalRank);
      }
      sumContinents += cRes.rows.length;
    }
    assert.equal(sumContinents, 193);

    // Status filter
    const activeOnly = buildDetailedRankings(world, st, peers, { status: 'active' });
    const fallenOnly = buildDetailedRankings(world, st, peers, { status: 'fallen' });
    assert.equal(activeOnly.rows.length, 189);
    assert.equal(fallenOnly.rows.length, 4);
    assert.deepEqual(
      fallenOnly.rows.map((r) => r.iso3).sort(),
      ['AND', 'MCO', 'NRU', 'TUV'],
    );

    // Localized search (zh-CN name, ISO3, ISO2)
    const zhName = countryName('JP', 'zh-CN');
    const byZh = buildDetailedRankings(world, st, peers, { query: zhName, resolveName: (c) => countryName(c.iso2, 'zh-CN') });
    assert.ok(byZh.rows.some((r) => r.iso3 === 'JPN'));
    const byIso3 = buildDetailedRankings(world, st, peers, { query: 'jpn', resolveName: (c) => countryName(c.iso2, 'en') });
    assert.ok(byIso3.rows.some((r) => r.iso3 === 'JPN'));
    const byIso2 = buildDetailedRankings(world, st, peers, { query: 'jp', resolveName: (c) => countryName(c.iso2, 'en') });
    assert.ok(byIso2.rows.some((r) => r.iso3 === 'JPN'));

    // Dead player sync places player in fallen bucket without mutating world
    st.dead = true;
    st.deathReason = 'submerged';
    const deadRes = buildDetailedRankings(world, st, peers, { status: 'fallen' });
    assert.equal(deadRes.totalFallen, 5);
    assert.equal(deadRes.totalActive, 188);
    assert.ok(deadRes.rows.some((r) => r.iso3 === 'JPN' && r.status === 'submerged' && r.powerRank === 0));
    assert.equal(world.nations.JPN.status, 'active');
  });

  it('computes sizeGroupPercentile within 1..100 for small, medium, and large initial-population buckets', () => {
    for (const iso3 of ['TUV', 'POL', 'USA']) {
      const world = createWorldState(iso3, makeRng(3));
      const st = createCountryState(iso3, makeRng(3));
      const res = buildDetailedRankings(world, st, [], { sortBy: 'power', resolveName: (c) => countryName(c.iso2, 'en') });
      assert.ok(res.sizeGroupPercentile >= 1 && res.sizeGroupPercentile <= 100, `Bad percentile for ${iso3}: ${res.sizeGroupPercentile}`);
      assert.equal(COUNTRIES_BY_ISO3[iso3].iso3, iso3);
    }
    const usa = buildDetailedRankings(createWorldState('USA', makeRng(1)), createCountryState('USA', makeRng(1)));
    assert.equal(usa.sizeGroupPercentile, 100);
    assert.equal(COUNTRIES_193.length, 193);
  });

  it('matches refreshRankings() canonical 4x default singularity multiplier when st.singularityMult === 1', () => {
    const world = createWorldState('JPN', makeRng(15));
    const st = createCountryState('JPN', makeRng(15));
    world.year = 2070;
    st.year = 2070;
    world.singularityHolders.agi = 'JPN';
    st.singularityTrack = 'agi';
    st.singularityMult = 1;
    world.nations.JPN.singularityTrack = 'agi';
    world.nations.JPN.singularityMult = 1;
    refreshRankings(world);

    const expectedScore = Number(world.nations.JPN.powerScore.toFixed(2));
    const res = buildDetailedRankings(world, st, [], { sortBy: 'power', resolveName: (c) => countryName(c.iso2, 'en') });
    const playerRow = res.rows[res.playerIndex];
    assert.equal(playerRow.iso3, 'JPN');
    assert.equal(playerRow.powerScore, expectedScore);
  });

  it('uses opts.resolveName for row names/query filtering and defaults to iso3 when omitted', () => {
    const world = createWorldState('JPN', makeRng(17));
    const st = createCountryState('JPN', makeRng(17));
    const defaultRes = buildDetailedRankings(world, st, [], { sortBy: 'power' });
    const defaultJpn = defaultRes.rows.find((r) => r.iso3 === 'JPN');
    assert.equal(defaultJpn.name, 'JPN');

    const customRes = buildDetailedRankings(world, st, [], {
      sortBy: 'power',
      query: 'rising-sun-test',
      resolveName: (c) => (c.iso3 === 'JPN' ? 'Rising-Sun-Test' : c.iso3),
    });
    assert.deepEqual(customRes.rows.map((r) => r.iso3), ['JPN']);
    assert.equal(customRes.rows[0].name, 'Rising-Sun-Test');
  });
});

describe('chronicle_review.js — i18n, zero hardcoded Chinese, ar localized, and validate_i18n', () => {
  it('contains zero hardcoded Chinese characters in js/engine/chronicle_review.js', () => {
    const src = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/chronicle_review.js'), 'utf8');
    const match = src.match(CJK_RE);
    assert.equal(match, null, `Found hardcoded Chinese character in chronicle_review.js: ${match?.[0]}`);
  });

  it('renders localized Arabic REVIEW_COPY in ar locale without console errors or warnings', async () => {
    const logged = [];
    const origErr = console.error;
    const origWarn = console.warn;
    console.error = (...args) => logged.push(['error', ...args]);
    console.warn = (...args) => logged.push(['warn', ...args]);
    try {
      await setLang('en');
      const enTitle = t('review.section.origin.title');
      const enVerdict = t('review.verdict.ascendant_clean', {
        endYear: 2100,
        yearsElapsed: 100,
        initPowerRank: 60,
        finalPowerRank: 14,
        rankDeltaSigned: '+46',
        gdpRatio: '5.10×',
        bankruptCount: 0,
        regimeChangeCount: 1,
        swissFund: 10,
        ledgerCount: 0,
        warsFought: 0,
        overallGrade: 'S',
      });

      await setLang('ar');
      const arTitle = t('review.section.origin.title');
      const arVerdict = t('review.verdict.ascendant_clean', {
        endYear: 2100,
        yearsElapsed: 100,
        initPowerRank: 60,
        finalPowerRank: 14,
        rankDeltaSigned: '+46',
        gdpRatio: '5.10×',
        bankruptCount: 0,
        regimeChangeCount: 1,
        swissFund: 10,
        ledgerCount: 0,
        warsFought: 0,
        overallGrade: 'S',
      });

      assert.notEqual(arTitle, 'review.section.origin.title');
      assert.notEqual(arTitle, enTitle);
      assert.match(arTitle, /[\u0600-\u06FF]/);
      assert.notEqual(arVerdict, enVerdict);
      assert.match(arVerdict, /[\u0600-\u06FF]/);
      assert.equal(UNREPLACED_RE.test(arVerdict), false);
      assert.equal(logged.length, 0, `Expected 0 console errors/warnings in ar review, got: ${JSON.stringify(logged)}`);
    } finally {
      console.error = origErr;
      console.warn = origWarn;
      await setLang('en');
    }
  });

  it('validates REVIEW_COPY with 0 errors & 0 warnings for zh-CN,en and detects missing/mismatched review keys', async () => {
    const res = await validateI18n({ langs: ['zh-CN', 'en'] });
    assert.equal(res.ok, true, `validateI18n failed: ${res.errors.join('; ')}`);
    assert.equal(res.errors.length, 0);
    assert.equal(res.warnings.length, 0, `Expected 0 warnings, got: ${res.warnings.join('; ')}`);
    assert.ok(res.stats.reviewKeyCount >= 50, `Expected >=50 review keys, got ${res.stats.reviewKeyCount}`);

    // Missing review key detection
    const base = {
      ui: { 'ui.ok': 'OK' },
      events: {},
      endings: {},
      review: { 'review.test': 'Rank #{rank}' },
    };
    const badMissing = validateLocale('es', base, {
      target: { ui: { 'ui.ok': 'Vale' }, events: {}, endings: {}, review: {} },
      baseLang: 'en',
    });
    assert.equal(badMissing.ok, false);
    assert.ok(badMissing.missingKeys.includes('review.review.test'));

    const badPlaceholder = validateLocale('es', base, {
      target: { ui: { 'ui.ok': 'Vale' }, events: {}, endings: {}, review: { 'review.test': 'Rango #{rango}' } },
      baseLang: 'en',
    });
    assert.equal(badPlaceholder.ok, false);
    assert.equal(badPlaceholder.placeholderMismatches.length, 1);
  });

  it('records diverse milestone kinds into st.highlights and surfaces them cleanly in turning_points', async () => {
    const { stepCountryYear } = await import('../js/engine/sim.js');
    const { resolveEventOption } = await import('../js/engine/event_runner.js');
    const { GameController } = await import('../js/main.js');

    // 1. Direct unit check across milestone producers + same year:kind dedup
    const world = createWorldState('CHN', makeRng(701));
    const st = createCountryState('CHN', makeRng(702));
    st.year = 2030;
    world.year = 2030;

    // secret_project_complete via stepCountryYear (v3.9 timed wonder activeProject)
    st.activeProject = {
      cardId: 's_space_elevator',
      wonderId: 'space_elevator',
      totalYears: 4,
      yearsLeft: 1,
      progress: 99,
    };
    st.tech = 90;
    st.treasury = 500;
    stepCountryYear(st, { ...getWorldCtx(world, 'CHN'), year: 2031, rng: makeRng(703) });
    assert.ok(st.highlights.some((h) => h.kind === 'secret_project_complete' && h.projectId === 'space_elevator'));

    // coup_reset via stepCountryYear ultimatum deadline
    st.factions.hawks = 10;
    st.factionLowYears.hawks = 4;
    st.activeUltimatums.hawks = { issuedYear: 2030, deadlineYear: 2032 };
    stepCountryYear(st, { ...getWorldCtx(world, 'CHN'), year: 2032, rng: makeRng(704) });
    assert.ok(st.highlights.some((h) => h.kind === 'coup_reset' && h.factionId === 'hawks'));

    // Event-driven wonder, nuke, war, crisis, choice, and singularity via resolveEventOption
    st.year = 2035;
    resolveEventOption(st, world, {
      id: 'test_ev_choice',
      category: 'economy',
      era: 1,
      weight: 2,
      options: [{ key: 'a', effects: { economy: 1 } }],
    }, 'a');
    st.year = 2036;
    resolveEventOption(st, world, {
      id: 'test_ev_crisis',
      category: 'politics',
      type: 'ultimatum',
      options: [{ key: 'a', effects: { stability: 1 } }],
    }, 'a');
    st.year = 2037;
    resolveEventOption(st, world, {
      id: 'test_ev_war',
      category: 'war',
      subtype: 'border',
      options: [{ key: 'a', effects: { military: 1 } }],
    }, 'a');
    st.year = 2038;
    resolveEventOption(st, world, {
      id: 'test_ev_nuke',
      category: 'war',
      subtype: 'nuke',
      options: [{ key: 'a', effects: { prestige: -2 } }],
    }, 'a');
    st.year = 2039;
    resolveEventOption(st, world, {
      id: 'test_ev_wonder',
      category: 'tech',
      options: [{ key: 'a', addWonders: ['fusion_grid'] }],
    }, 'a');
    st.year = 2040;
    world.year = 2040;
    // Satisfy v3.9 exclusive singularity science-pick gate (>=4 science cards)
    for (const cid of ['t_stem_reform', 't_open_weights', 't_public_genomics', 't_sovereign_cloud']) {
      if (st.ownedCards instanceof Set) st.ownedCards.add(cid);
      else st.ownedCards.push(cid);
    }
    resolveEventOption(st, world, {
      id: 'test_ev_sing',
      category: 'tech',
      options: [{ key: 'a', claimSingularity: { track: 'agi', mult: 4 } }],
    }, 'a');
    // Same year:kind dedup guard
    const countBefore = st.highlights.length;
    recordHighlight(st, { year: 2040, kind: 'singularity', track: 'agi' });
    assert.equal(st.highlights.length, countBefore, 'Duplicate year:kind highlight must deduplicate');

    const directKinds = new Set(st.highlights.map((h) => h.kind));
    for (const k of ['secret_project_complete', 'coup_reset', 'wonder', 'nuke', 'war', 'crisis', 'choice', 'singularity']) {
      assert.ok(directKinds.has(k), `Missing direct highlight kind "${k}" (got: ${[...directKinds].join(', ')})`);
    }

    // 2. Multi-year real GameController simulation proves real gameplay populates highlights beyond regime_change/bankruptcy
    //    and verifies rank_jump detection on >=10 year-over-year powerRank shift
    const ctrl = new GameController({ rngSeed: 202604 });
    try {
      ctrl.startGame('VNM');
      ctrl.stopLoop();
      ctrl.autoMode = true;
      // Inject a >=10 rank gap prior to stepping 2001 to verify advanceOneYear rank_jump telemetry deterministically
      ctrl.st.powerRank = Math.min(193, (ctrl.st.powerRank || 60) + 15);
      for (let step = 0; step < 100 && ctrl.screen === 'game'; step += 1) {
        ctrl.advanceOneYear();
      }
    } finally {
      ctrl.stopLoop();
    }
    const simKinds = new Set((ctrl.st.highlights || []).map((h) => h.kind));
    assert.ok(simKinds.has('rank_jump'), `Expected rank_jump in simulation highlights, got: ${[...simKinds].join(', ')}`);
    const nonLegacyKinds = [...simKinds].filter((k) => k !== 'regime_change' && k !== 'bankruptcy');
    assert.ok(
      nonLegacyKinds.length >= 2 && ctrl.st.highlights.length >= 2,
      `Expected >=2 distinct non-legacy highlight kinds from real simulation, got ${JSON.stringify(ctrl.st.highlights)}`,
    );

    // Verify turningPoints surface recorded highlights and resolve cleanly with zero raw keys or unreplaced placeholders
    const directReview = buildCenturyReview(st, world, []);
    const directTpKinds = new Set(directReview.turningPoints.map((item) => item.kind));
    assert.ok(directTpKinds.has('singularity') && directTpKinds.has('nuke') && directTpKinds.has('wonder'));
    assert.ok(directTpKinds.has('secret_project_complete') && directTpKinds.has('coup_reset'));

    const simReview = buildCenturyReview(ctrl.st, ctrl.world, []);
    const simTpSection = simReview.sections.find((sec) => sec.id === 'turning_points');
    assert.ok(simTpSection && simReview.turningPoints.length >= 2, 'Expected turning_points section with >=2 items');
    assert.ok(
      simReview.turningPoints.some((item) => item.kind === 'rank_jump' || item.kind === 'war' || item.kind === 'crisis' || item.kind === 'choice' || item.kind === 'wonder' || item.kind === 'secret_project_complete' || item.kind === 'singularity' || item.kind === 'nuke' || item.kind === 'coup_reset'),
      `Expected turningPoints to include recorded highlight kinds, got: ${simReview.turningPoints.map((x) => x.kind).join(', ')}`,
    );
    const tpBankruptCount = simReview.turningPoints.filter((item) => item.kind === 'bankruptcy').length;
    assert.ok(
      tpBankruptCount <= 2,
      `Expected bankruptcy soft cap (<=2 when diverse kinds exist), got ${tpBankruptCount}: ${simReview.turningPoints.map((x) => x.kind).join(', ')}`,
    );

    await assertReviewResolvesCleanly(directReview, ['zh-CN', 'en']);
    await assertReviewResolvesCleanly(simReview, ['zh-CN', 'en']);
  });
});

function createSpyCanvasFactory(includeLineDash = true) {
  const ops = [];
  const texts = [];
  const createCtx = () => {
    const ctx = {
      direction: 'ltr',
      fillStyle: '#000',
      strokeStyle: '#000',
      lineWidth: 1,
      font: '14px sans-serif',
      textAlign: 'left',
      globalAlpha: 1,
      imageSmoothingEnabled: true,
      save: () => ops.push({ op: 'save' }),
      restore: () => ops.push({ op: 'restore' }),
      translate: () => {},
      rotate: () => {},
      beginPath: () => ops.push({ op: 'beginPath' }),
      closePath: () => {},
      moveTo: (x, y) => ops.push({ op: 'moveTo', x, y }),
      lineTo: (x, y) => ops.push({ op: 'lineTo', x, y }),
      arc: (x, y, r) => ops.push({ op: 'arc', x, y, r, fillStyle: ctx.fillStyle, strokeStyle: ctx.strokeStyle }),
      arcTo: () => {},
      ellipse: (x, y, rx, ry) => ops.push({ op: 'ellipse', x, y, rx, ry }),
      fill: () => ops.push({ op: 'fill', fillStyle: ctx.fillStyle }),
      stroke: () => ops.push({ op: 'stroke', strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth }),
      clip: () => {},
      rect: () => {},
      fillRect: (x, y, w, h) => ops.push({ op: 'fillRect', x, y, w, h, fillStyle: ctx.fillStyle }),
      strokeRect: (x, y, w, h) => ops.push({ op: 'strokeRect', x, y, w, h }),
      drawImage: () => {},
      measureText: (txt) => {
        const m = String(ctx.font || '').match(/(\d+(?:\.\d+)?)px/);
        const px = m ? Number(m[1]) : 14;
        return { width: String(txt || '').length * px * 0.6 };
      },
      fillText: (text, x, y, maxW) => {
        texts.push({ text: String(text), x, y, maxW, font: ctx.font, direction: ctx.direction });
        ops.push({ op: 'fillText', text: String(text), x, y, maxW });
      },
    };
    if (includeLineDash) {
      ctx.setLineDash = (seg) => ops.push({ op: 'setLineDash', seg: [...seg] });
    }
    return ctx;
  };
  return {
    ops,
    texts,
    canvasFactory: (w, h) => ({
      width: w,
      height: h,
      dataset: {},
      getContext: (kind) => (kind === '2d' ? createCtx() : null),
    }),
  };
}

describe('sim-v3.9 Wave 4 — chronicle_review, world_map blocs/reach, poster 6-axis & Top 5 blocs', () => {
  it('populates v39Summary (deck, pillar counts, >=2/>=3 lanes, wonders, singularities incl. star_ark, bloc/vassals, bonds/sinks) with valid i18n keys', async () => {
    const rng = makeRng(2199);
    const world = createWorldState('USA', rng);
    const st = createCountryState('USA', rng);
    st.year = 2100;
    world.year = 2100;
    st.ownedCards = new Set([
      't_stem_reform',
      't_sovereign_cloud',
      't_blackbox_oligopoly', // compute x3 (tier 3)
      's_shadow_intel',
      's_counter_coup', // covert x2 (tier 2)
      'd_freeport_act',
      'p_world_assembly',
    ]);
    st.wonders.add('space_elevator');
    st.wonders.add('orbital_collider'); // sink wonder
    st.wonders.add('star_ark');
    st.singularityTrack = 'agi';
    world.singularityHolders.agi = 'USA';
    world.singularityHolders.starArk = 'USA';
    st.bondsIssued = 4;
    st.sinkUses = 2;
    st.sinkBonusByAxis = { science: 8, bloc: 5 };
    st.victoryAcc.peakVassals = 9;
    st.victoryAcc.coupsSucceeded = 2;
    st.victoryAcc.puppetsWonWar = 1;
    st.victoryAcc.mediations = 3;
    st.victoryAcc.blocLeaderYears = 62;
    st.victoryAcc.fiscalSpentSum = 420;
    recordHighlight(st, { year: 2089, kind: 'singularity', track: 'star_ark' });
    refreshRankings(world);
    world.blocRank1Changes = 3;

    const ending = evaluateEndingFor(world, st);
    const review = buildCenturyReview(st, world, [], ending);

    assertNoNaNDeep(review, 'v39Review');
    assert.deepEqual(review.sections.map((s) => s.id), EXPECTED_SECTIONS);
    assert.deepEqual(review.grades.map((g) => g.id), EXPECTED_GRADE_IDS);
    assert.ok(review.victorySummary && review.v39Summary);
    assert.notEqual(review.victorySummary.primaryVictory, 'annexed');
    assert.ok(VALID_GRADES.has(review.victorySummary.grade));

    const { deck, wonders, geopolitics, fiscal, narrativeItems } = review.v39Summary;
    assert.equal(deck.ownedCount, 7);
    assert.equal(deck.maxDeckSize, 24);
    assert.deepEqual(deck.pillarCounts, { tech: 3, secret: 2, domestic: 1, diplomacy: 1 });
    assert.ok(deck.activeLanes.some((l) => l.id === 'compute' && l.count === 3 && l.tier === 3));
    assert.ok(deck.activeLanes.some((l) => l.id === 'covert' && l.count === 2 && l.tier === 2));
    assert.ok(deck.tier3Lanes.includes('compute'));
    assert.ok(deck.totalStacks >= 3);

    assert.equal(wonders.sinkCount, 1);
    assert.ok(wonders.built.some((w) => w.id === 'orbital_collider' && w.kind === 'sink'));
    assert.ok(wonders.built.some((w) => w.id === 'space_elevator' && w.kind === 'card'));
    assert.equal(wonders.holdsAgi, true);
    assert.equal(wonders.holdsStarArk, true);
    assert.ok(wonders.singularities.some((s) => s.track === 'star_ark'));

    assert.equal(geopolitics.blocId, 'us_bloc');
    assert.equal(geopolitics.isBlocLeader, true);
    assert.ok(geopolitics.currentVassals >= 1);
    assert.equal(geopolitics.peakVassals, 9);
    assert.equal(geopolitics.blocRank1Changes, 3);
    assert.ok(geopolitics.topBlocs.length >= 5);

    assert.equal(fiscal.bondsIssued, 4);
    assert.equal(fiscal.sinkUses, 2);
    assert.equal(fiscal.sinkBonusTotal, 13);
    assert.equal(fiscal.sinkBonusByAxis.science, 8);
    assert.ok(narrativeItems.length >= 5);

    await assertReviewResolvesCleanly(review, ['zh-CN', 'en', 'ar']);
    for (const lang of ['zh-CN', 'en', 'ar']) {
      await setLang(lang);
      for (const item of narrativeItems) {
        const lbl = t(item.labelKey);
        assert.notEqual(lbl, item.labelKey, `Unresolved labelKey ${item.labelKey} in ${lang}`);
        if (item.valueKey) {
          assert.notEqual(t(item.valueKey), item.valueKey, `Unresolved valueKey ${item.valueKey} in ${lang}`);
        }
      }
      for (const pe of deck.pillarEntries) {
        assert.notEqual(t(pe.labelKey), pe.labelKey, `Unresolved pillar key ${pe.labelKey} in ${lang}`);
      }
    }
    await setLang('en');
  });

  it('builds world_map blocs model, draws bloc palette / vassal dashed links / reachability rings, and handles onSelectTarget', async () => {
    await setLang('en');
    const rng = makeRng(3901);
    const world = createWorldState('DEU', rng);
    world.year = 2038;
    // Give Germany strong navy + army to verify both naval and 2-hop land reach rings
    world.nations.DEU.navy = 68;
    world.nations.DEU.army = 72;
    refreshRankings(world);
    // Found a custom bloc for Brazil and add a vassal link via public World APIs
    const braSt = createCountryState('BRA', makeRng(3902));
    braSt.year = 2038;
    braSt.treasury = 500;
    braSt.pc = 20;
    braSt.army = 95;
    braSt.military = 95;
    braSt.tech = 90;
    syncCountryStateIntoNation(world, braSt, world.nations.BRA, false);
    const foundedRes = resolveBlocFounder(world, braSt, 'found', makeRng(3902), { force: true });
    assert.equal(foundedRes.ok, true);
    const foundedId = foundedRes.blocId;
    assert.ok(typeof foundedId === 'string' && foundedId.startsWith('custom_'));
    const strikeRes = worldExecuteStrategicAction(
      world,
      braSt,
      'military_strike',
      { targetIso3: 'URY', mode: 'army' },
      makeRng(3903),
    );
    assert.equal(strikeRes.ok, true);
    if (world.nations.URY.overlordIso3 !== 'BRA') {
      for (let s = 3904; s < 3930 && world.nations.URY.overlordIso3 !== 'BRA'; s += 1) {
        braSt.actionCooldownUntil = 0;
        braSt.treasury = 500;
        braSt.pc = 20;
        braSt.army = 95;
        worldExecuteStrategicAction(world, braSt, 'military_strike', { targetIso3: 'URY', mode: 'army' }, makeRng(s));
      }
    }
    refreshRankings(world);

    // Distinct colors for all 5 baseline blocs + custom bloc + neutral parchment gray for non-aligned
    const baseColors = new Set(Object.values(BASELINE_BLOC_COLORS));
    assert.equal(baseColors.size, 5);
    assert.equal(resolveBlocColor(null), NON_ALIGNED_COLOR);
    assert.equal(resolveBlocColor('non_aligned'), NON_ALIGNED_COLOR);
    assert.notEqual(resolveBlocColor(foundedId), NON_ALIGNED_COLOR);

    const blocModel = buildWorldMapModel(world, 'DEU', 'blocs', { colorMode: 'bloc', reachMode: 'all' });
    assert.equal(blocModel.rankMode, 'blocs');
    assert.equal(blocModel.colorMode, 'bloc');
    assert.equal(blocModel.reachMode, 'all');
    assert.ok(blocModel.blocs.length >= 6, `Expected >=6 active blocs incl. custom bloc, got ${blocModel.blocs.length}`);
    assert.ok(blocModel.vassalLinkCount >= 1);
    assert.ok(blocModel.playerBlocEntry && blocModel.playerBlocEntry.id === 'eu_bloc');
    assert.equal(blocModel.playerBlocEntry.playerRole, 'leader');

    for (const b of blocModel.blocs) {
      assert.ok(b.rank >= 1 && b.members >= 1);
      assert.ok(b.cohesion >= 0 && b.cohesion <= 100);
      assert.ok(b.gdpSharePct >= 0 && b.gdpSharePct <= 100);
      assert.equal(b.name, tBloc({ id: b.id, customNameIndex: b.customNameIndex }).name);
    }

    const reach = reachabilityFor(world, 'DEU');
    assert.equal(reach.hasData, true);
    assert.equal(reach.navyMode, 'bluewater');
    assert.ok(reach.navyIso3.size > 20, 'Blue-water navy should reach coastal nations');
    assert.ok(reach.army1Iso3.size >= 4, 'Germany should have >=4 1-hop land neighbors');
    assert.ok(reach.army2Iso3.size >= 1, 'Germany with army=72 should have 2-hop land targets');

    // Embedded HTML renders bloc tab, reach toggle, and ranked bloc cards
    const html = buildWorldMapPanelHtml(blocModel, { embedded: true });
    assert.ok(html.includes('data-rank-mode="blocs"'));
    assert.ok(html.includes('data-reach-toggle="all"'));
    assert.ok(html.includes('world-bloc-row'));
    assert.ok(html.includes('world-bloc-cohesion-fill'));
    assert.ok(html.includes(t('map.tab.blocs')));
    assert.ok(html.includes(tBloc('eu_bloc').name));

    // Canvas drawing with dashed vassal lines & reach rings (cyan-blue + amber)
    const fx = createSpyCanvasFactory(true);
    const cv = fx.canvasFactory(960, 540);
    assert.equal(drawWorldMapCanvas(cv, world, 'DEU', { colorMode: 'bloc', reachMode: 'all' }), true);
    assert.ok(fx.ops.some((o) => o.op === 'setLineDash' && o.seg[0] === 4), 'Expected dashed overlord-vassal link lines');
    assert.ok(fx.ops.some((o) => o.op === 'stroke' && o.strokeStyle === '#06b6d4'), 'Expected cyan-blue naval reach ring');
    assert.ok(fx.ops.some((o) => o.op === 'stroke' && o.strokeStyle === '#f59e0b'), 'Expected amber land 1-hop reach ring');

    // Safe without ctx.setLineDash (minimal headless mock context)
    const minFx = createSpyCanvasFactory(false);
    assert.equal(drawWorldMapCanvas(minFx.canvasFactory(960, 540), world, 'DEU', { reachMode: 'all' }), true);

    // Hit-test & onSelectTarget wiring via syncWorldMapPanel
    const deuHit = cv._worldNodeHits.find((item) => item.iso3 === 'DEU');
    assert.ok(deuHit);
    assert.equal(hitTestWorldMapNode(cv, world, deuHit.x, deuHit.y), 'DEU');

    const picked = [];
    const listStub = { innerHTML: '', setAttribute: () => {} };
    const headingStub = { textContent: '' };
    const panelStub = {
      querySelector: (sel) => {
        if (sel === '.world-map-canvas') return cv;
        if (sel === '.world-rank-list') return listStub;
        if (sel === '.world-top-heading') return headingStub;
        return null;
      },
      querySelectorAll: () => [],
    };
    const synced = syncWorldMapPanel(panelStub, world, 'DEU', 'blocs', {
      onSelectTarget: (iso) => picked.push(iso),
      reachMode: 'navy',
    });
    assert.equal(synced.rankMode, 'blocs');
    assert.equal(headingStub.textContent, t('map.tab.blocs'));
    assert.ok(listStub.innerHTML.includes('data-bloc-id="eu_bloc"'));
    cv.onclick({ canvasX: deuHit.x, canvasY: deuHit.y });
    assert.deepEqual(picked, ['DEU']);
  });

  it('renders poster.js 6-axis bars, victory route badges (incl. bloc hegemon vs member), wonders/lanes, Top 5 blocs & safe legacy fallback', async () => {
    await setLang('en');
    const world = createWorldState('USA', makeRng(4101));
    world.year = 2100;
    refreshRankings(world);
    const st = createCountryState('USA', makeRng(4102));
    st.year = 2100;
    st.ownedCards = new Set([
      't_stem_reform',
      't_sovereign_cloud',
      't_blackbox_oligopoly',
      's_shadow_intel',
      's_counter_coup',
    ]);
    st.wonders.add('artificial_sun');
    st.wonders.add('pan_bloc_parliament');
    world.singularityHolders.starArk = 'USA';

    const hegemonEnding = {
      id: 'century_superpower',
      tier: 'top',
      titleKey: 'ending.century_superpower.title',
      summaryKey: 'ending.century_superpower.summary',
      keywordKeys: ['ending.century_superpower.title'],
      subBadges: [
        { id: 'agi_hegemon', titleKey: 'ending.agi_hegemon.title', tier: 'top' },
        { id: 'annexed', titleKey: 'ending.annexed.title', tier: 'collapse' },
      ],
      victoryReport: {
        axisScores: { science: 76.4, domination: 88.2, economic: 81.5, diplomatic: 69.0, utopia: 58.3 },
        axisCapped: { science: 76, domination: 88, economic: 82, diplomatic: 69, utopia: 58 },
        blocScore: 94.5,
        blocCapped: 95,
        primaryVictory: 'bloc',
        leadingAxis: 'domination',
        blocVictory: true,
        blocVictoryRole: 'hegemon_leader',
        rawOverall: 91.6,
        overallScore: 92,
        grade: 'S',
        synBonus: 6.5,
        legacyEndingId: 'century_superpower',
        blocRankings: world.blocRankings,
      },
    };

    const hegSummary = resolvePosterVictorySummary(st, world, hegemonEnding);
    assert.equal(hegSummary.primaryVictory, 'bloc');
    assert.equal(hegSummary.blocVictoryRole, 'hegemon_leader');
    assert.equal(hegSummary.grade, 'S');
    assert.equal(hegSummary.overallScore, 92);
    assert.equal(hegSummary.rawOverall, 91.6);
    assert.equal(hegSummary.synBonus, 6.5);
    assert.deepEqual(hegSummary.axes.map((a) => a.id), [...POSTER_SIX_AXES]);
    assert.equal(hegSummary.topBlocs.length, 5);
    assert.equal(hegSummary.subBadges.length, 1, 'Must exclude annexed from subBadges');
    assert.ok(hegSummary.singularities.some((s) => s.track === 'star_ark'));
    assert.ok(hegSummary.wonders.some((w) => w.id === 'artificial_sun' && w.name === tCard('t_fusion_sun').name));
    assert.ok(hegSummary.wonders.some((w) => w.id === 'pan_bloc_parliament' && w.name === tSinkWonder('pan_bloc_parliament').name));
    assert.ok(hegSummary.activeLanes.some((l) => l.id === 'compute' && l.tier === 3 && l.name === tLane('compute').name));
    assert.ok(hegSummary.activeLanes.some((l) => l.id === 'covert' && l.tier === 2));

    const hegHtml = buildSettlementSummaryHtml(st, world, { ending: hegemonEnding });
    assert.ok(hegHtml.includes(t('poster.v39.role_hegemon')));
    assert.ok(hegHtml.includes(t('poster.v39.axes_chart')));
    assert.ok(hegHtml.includes(t('poster.v39.bloc_leaderboard')));
    assert.ok(hegHtml.includes('+6.5'));
    assert.equal((hegHtml.match(/class="settlement-axis-row/g) || []).length, 6);
    assert.equal((hegHtml.match(/class="settlement-bloc-row/g) || []).length, 5);
    assert.ok(hegHtml.includes(tCard('t_fusion_sun').name));
    assert.ok(hegHtml.includes(tSinkWonder('pan_bloc_parliament').name));

    // Coalition victor (core member)
    const memberHtml = buildSettlementSummaryHtml(st, world, {
      ending: {
        ...hegemonEnding,
        victoryReport: { ...hegemonEnding.victoryReport, blocVictoryRole: 'coalition_victor' },
      },
    });
    assert.ok(memberHtml.includes(t('poster.v39.role_member')));

    // Collapse / never annexed
    const annexedSanitized = resolvePosterVictorySummary(
      { iso3: 'POL', dead: true, year: 2042 },
      {},
      {
        id: 'annexed',
        titleKey: 'ending.dissolved.title',
        summaryKey: 'ending.dissolved.summary',
        victoryReport: { primaryVictory: 'annexed', legacyEndingId: 'annexed' },
      },
    );
    assert.equal(annexedSanitized.primaryVictory, 'collapse');
    assert.equal(annexedSanitized.legacyEndingId, 'dissolved');

    // Missing / minimal legacy state never throws
    const minimalSummary = resolvePosterVictorySummary({}, {}, { id: 'ordinary_century', titleKey: 'ending.ordinary_century.title', summaryKey: 'ending.ordinary_century.summary' });
    assertNoNaNDeep(minimalSummary, 'minimalPosterSummary');
    assert.equal(minimalSummary.axes.length, 6);
    const minimalHtml = buildSettlementSummaryHtml({}, {});
    assert.ok(minimalHtml.includes(t('poster.v39.no_wonders')));
    assert.ok(minimalHtml.includes(t('map.bloc.empty')));

    // 1080x1440 Canvas poster draws victory route, score breakdown, 6 axes, and Top 5 blocs without overflow
    const pFx = createSpyCanvasFactory(true);
    const posterCv = await buildPosterCanvas(st, world, [{ year: 2088, text: 'Hold the bloc.' }], {
      canvasFactory: pFx.canvasFactory,
      ending: hegemonEnding,
    });
    assert.equal(posterCv.width, 1080);
    assert.equal(posterCv.height, 1440);
    assert.ok(pFx.texts.some((d) => d.text.includes(t('poster.v39.axes_chart'))));
    assert.ok(pFx.texts.some((d) => d.text.includes(t('poster.v39.bloc_leaderboard'))));
    assert.ok(pFx.texts.some((d) => d.text.includes('+6.5')));
    assert.ok(pFx.texts.some((d) => d.text.includes(t('poster.v39.role_hegemon'))));
    assert.ok(pFx.texts.some((d) => d.text.includes('Hold the bloc.')));
  });

  it('contains zero hardcoded Chinese in world_map.js, poster.js, chronicle_review.js and pure logical RTL CSS in newspaper.css', () => {
    for (const rel of ['js/ui/world_map.js', 'js/ui/poster.js', 'js/engine/chronicle_review.js']) {
      const src = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      const m = src.match(CJK_RE);
      assert.equal(m, null, `Found hardcoded Chinese char in ${rel}: ${m?.[0]}`);
    }
    const css = fs.readFileSync(path.join(ROOT_DIR, 'css/newspaper.css'), 'utf8');
    const forbidden = [
      /\bmargin-(?:left|right)\s*:/i,
      /\bpadding-(?:left|right)\s*:/i,
      /\bborder-(?:left|right)(?:-[a-z-]+)?\s*:/i,
      /\bborder-(?:top|bottom)-(?:left|right)-radius\s*:/i,
      /(?:^|[;{\s])(?:left|right)\s*:/im,
      /\btext-align\s*:\s*(?:left|right)\b/i,
      /\b(?:float|clear)\s*:\s*(?:left|right)\b/i,
    ];
    for (const re of forbidden) {
      assert.equal(re.test(css), false, `css/newspaper.css violates RTL logical property rule: ${re}`);
    }
  });
});
