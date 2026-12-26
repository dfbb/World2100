import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { makeRng } from '../js/rng.js';
import {
  PILLARS,
  VICTORY_AXES,
  CARDS_112,
  CARDS_BY_ID,
  CARDS_BY_PILLAR,
  LANE_SYNERGIES,
  LANE_IDS,
  CARD_WONDER_IDS,
  SINK_WONDERS,
} from '../js/data/cards_112.js';
import { SIM_BALANCE } from '../js/data/sim_design.js';
import {
  getEraPillarCap,
  getPillarCooldownGap,
  computeDraftCost,
  computeRerollCost,
  canDraftPillar,
  getDraftablePillars,
  isCardEligible,
  computeCardWeight,
  drawThreeOptions,
  openOrGetPendingDraft,
  rerollPendingDraft,
  activateCard,
  stepActiveProject,
  deriveCardMods,
  tickDiscardCooldown,
  createEmptyDraftState,
} from '../js/engine/card_draft.js';

function makeMockState(overrides = {}) {
  return {
    iso3: 'FRA',
    year: 2010,
    dead: false,
    treasury: 200,
    pc: 8,
    swissFund: 12,
    cumulativeDebt: 0,
    economy: 70,
    happiness: 70,
    liberty: 75,
    stability: 72,
    tech: 75,
    military: 68,
    prestige: 70,
    ecology: 65,
    army: 65,
    navy: 65,
    intel: 65,
    hasNukes: false,
    nukeStatus: 'none',
    techLevels: { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 },
    techTrackSum: 0,
    wonders: new Set(),
    flags: new Set(),
    secretLedger: [],
    policies: {
      budgetFocus: 'balanced',
      diploStance: 'neutral',
      regimeTrack: 'parliament',
    },
    resourceTag: [],
    victoryAcc: {
      fiscalSpentSum: 0,
      era3SpentSum: 0,
      era3InflowSum: 0,
    },
    ...createEmptyDraftState(),
    ...overrides,
  };
}

describe('card_draft: defaults, era caps, and cooldown gaps', () => {
  it('createEmptyDraftState returns fresh isolated default containers', () => {
    const a = createEmptyDraftState();
    const b = createEmptyDraftState();
    assert.deepEqual(a.ownedCards, []);
    assert.deepEqual(a.picksByPillar, { tech: 0, secret: 0, domestic: 0, diplomacy: 0 });
    assert.equal(a.pityStreak, 0);
    assert.equal(a.pendingDraft, null);
    assert.equal(a.activeProject, null);
    assert.deepEqual(a.discardCooldown, {});
    assert.ok(a.lastDraftYear < 2000);
    for (const p of PILLARS) {
      assert.ok(a.lastDraftYearByPillar[p] <= 1998);
    }

    a.ownedCards.push('t_stem_reform');
    a.picksByPillar.tech = 2;
    a.discardCooldown.t_open_weights = 3;
    assert.deepEqual(b.ownedCards, []);
    assert.equal(b.picksByPillar.tech, 0);
    assert.deepEqual(b.discardCooldown, {});
  });

  it('getEraPillarCap enforces ERA_PILLAR_CAPS [3, 4, 6] across boundaries', () => {
    assert.equal(getEraPillarCap(2000), 3);
    assert.equal(getEraPillarCap(2025), 3);
    assert.equal(getEraPillarCap(2026), 4);
    assert.equal(getEraPillarCap(2059), 4);
    assert.equal(getEraPillarCap(2060), 6);
    assert.equal(getEraPillarCap(2100), 6);
  });

  it('getPillarCooldownGap enforces 2y in Era 1/2 and 18y in Era 3', () => {
    assert.equal(getPillarCooldownGap(2000), 2);
    assert.equal(getPillarCooldownGap(2025), 2);
    assert.equal(getPillarCooldownGap(2026), 2);
    assert.equal(getPillarCooldownGap(2059), 2);
    assert.equal(getPillarCooldownGap(2060), 18);
    assert.equal(getPillarCooldownGap(2099), 18);
  });
});

describe('card_draft: cost formulas and 0.45 discount cap', () => {
  it('computeDraftCost matches sim/cards.py formula, tiers, and PC costs', () => {
    const firstTech = computeDraftCost('tech', 0, 0, 0);
    assert.deepEqual(firstTech, { treasury: 12, pc: 1, tier: 1 });

    const secondSecret = computeDraftCost('secret', 1, 3, 0);
    const expectedRaw = 15 * 1.24 * (1 + 0.064 * 3);
    assert.equal(secondSecret.treasury, Math.round(expectedRaw * 100) / 100);
    assert.equal(secondSecret.pc, 1);
    assert.equal(secondSecret.tier, 1);

    // Tier escalation: 0,1->1(1pc), 2,3->2(2pc), 4,5->3(2pc), 6+->4(3pc)
    assert.deepEqual(
      [0, 1, 2, 3, 4, 5, 6].map((n) => {
        const c = computeDraftCost('domestic', n, n, 0);
        return [c.tier, c.pc];
      }),
      [[1, 1], [1, 1], [2, 2], [2, 2], [3, 2], [3, 2], [4, 3]],
    );
  });

  it('computeDraftCost caps discount at 0.45 and clamps treasury at $6.0 floor', () => {
    const atCap = computeDraftCost('secret', 4, 12, 0.45);
    const overCap = computeDraftCost('secret', 4, 12, 0.90);
    assert.deepEqual(overCap, atCap);

    const negDisc = computeDraftCost('tech', 2, 5, -0.5);
    const zeroDisc = computeDraftCost('tech', 2, 5, 0);
    assert.deepEqual(negDisc, zeroDisc);

    // Diplomacy base is 10.5 -> 10.5 * (1 - 0.45) = 5.775 -> clamped to 6.0
    const floorHit = computeDraftCost('diplomacy', 0, 0, 0.45);
    assert.equal(floorHit.treasury, 6.0);

    // Domestic base is 11.0 -> 11.0 * 0.55 = 6.05 -> above floor
    const aboveFloor = computeDraftCost('domestic', 0, 0, 0.45);
    assert.equal(aboveFloor.treasury, 6.05);
  });

  it('computeRerollCost charges 2 PC and 8 * (1 + 0.5 * rerollsUsed) treasury', () => {
    assert.deepEqual(computeRerollCost(0), { treasury: 8, pc: 2 });
    assert.deepEqual(computeRerollCost(1), { treasury: 12, pc: 2 });
    assert.deepEqual(computeRerollCost(2), { treasury: 16, pc: 2 });
    assert.deepEqual(computeRerollCost(3), { treasury: 20, pc: 2 });
  });
});

describe('card_draft: canDraftPillar and getDraftablePillars', () => {
  it('enforces annual single-draft limit, era caps, max cap 6, cooldown, treasury, and PC', () => {
    const st = makeMockState({ year: 2010, treasury: 50, pc: 4 });
    assert.deepEqual(getDraftablePillars(st), ['tech', 'secret', 'domestic', 'diplomacy']);

    // Already drafted this year blocks all 4 pillars
    st.lastDraftYear = 2010;
    assert.deepEqual(getDraftablePillars(st), []);
    assert.equal(canDraftPillar(st, 'tech').reason, 'already_drafted_this_year');

    // Era 1 cap (3)
    st.lastDraftYear = 2005;
    st.picksByPillar.tech = 3;
    const eraRes = canDraftPillar(st, 'tech');
    assert.equal(eraRes.ok, false);
    assert.equal(eraRes.reason, 'era_pillar_cap');
    assert.equal(eraRes.cap, 3);
    assert.equal(eraRes.picked, 3);

    // Advancing to Era 2 raises cap to 4
    st.year = 2026;
    assert.equal(canDraftPillar(st, 'tech').ok, true);

    // Max cap 6 in Era 3
    st.year = 2080;
    st.picksByPillar.tech = 6;
    const maxRes = canDraftPillar(st, 'tech');
    assert.equal(maxRes.ok, false);
    assert.equal(maxRes.reason, 'pillar_max_cap');

    // Era 1/2 2-year cooldown
    st.year = 2010;
    st.picksByPillar.domestic = 1;
    st.lastDraftYearByPillar.domestic = 2009;
    const cd1 = canDraftPillar(st, 'domestic');
    assert.equal(cd1.ok, false);
    assert.equal(cd1.reason, 'pillar_cooldown');
    assert.equal(cd1.cdRemaining, 1);

    st.year = 2011;
    assert.equal(canDraftPillar(st, 'domestic').ok, true);

    // Era 3 18-year cooldown gap
    st.year = 2070;
    st.lastDraftYear = 2055;
    st.picksByPillar.diplomacy = 2;
    st.lastDraftYearByPillar.diplomacy = 2055;
    const cdEra3 = canDraftPillar(st, 'diplomacy');
    assert.equal(cdEra3.ok, false);
    assert.equal(cdEra3.reason, 'pillar_cooldown');
    assert.equal(cdEra3.cdRemaining, 3);

    st.year = 2073;
    assert.equal(canDraftPillar(st, 'diplomacy').ok, true);

    // Insufficient treasury / PC
    st.treasury = 5;
    assert.equal(canDraftPillar(st, 'diplomacy').reason, 'insufficient_treasury');
    st.treasury = 200;
    st.pc = 1;
    assert.equal(canDraftPillar(st, 'diplomacy').reason, 'insufficient_pc');
  });

  it('applies bloc_tech_discount only on tech pillar and honors 0.45 cap + blocId', () => {
    const st = makeMockState({
      year: 2030,
      blocId: 'eu_bloc',
      picksByPillar: { tech: 2, secret: 2, domestic: 0, diplomacy: 0 },
      ownedCards: ['t_stem_reform', 't_open_weights', 's_shadow_intel', 's_ghost_fleet'],
    });
    const fakeMods = { mods: { draft_cost_disc: 0.2, bloc_tech_discount: 0.12 } };
    const techCost = canDraftPillar(st, 'tech', fakeMods).cost;
    const secretCost = canDraftPillar(st, 'secret', fakeMods).cost;

    assert.deepEqual(techCost, computeDraftCost('tech', 2, 4, 0.32));
    assert.deepEqual(secretCost, computeDraftCost('secret', 2, 4, 0.20));

    // Combined discount exceeding 0.45 still caps at 0.45
    const hugeMods = { mods: { draft_cost_disc: 0.40, bloc_tech_discount: 0.25 } };
    assert.deepEqual(
      canDraftPillar(st, 'tech', hugeMods).cost,
      computeDraftCost('tech', 2, 4, 0.45),
    );

    // Non-aligned (blocId === null) does NOT receive bloc_tech_discount
    st.blocId = null;
    assert.deepEqual(
      canDraftPillar(st, 'tech', fakeMods).cost,
      computeDraftCost('tech', 2, 4, 0.20),
    );
  });

  it('defaults lockSecretDuringProject to false for human players and supports true for AI parity', () => {
    const st = makeMockState({
      year: 2040,
      activeProject: { cardId: 's_space_elevator', wonderId: 'space_elevator', yearsLeft: 2, totalYears: 3 },
    });
    assert.equal(canDraftPillar(st, 'secret').ok, true);
    assert.equal(canDraftPillar(st, 'secret', null, { lockSecretDuringProject: true }).ok, false);
    assert.equal(
      canDraftPillar(st, 'secret', null, { lockSecretDuringProject: true }).reason,
      'secret_project_active',
    );
  });
});

describe('card_draft: Review Focus #1 — wonder quota & activeProject eligibility', () => {
  it('blocks a 3rd wonder when 1 wonder is built and 1 activeProject is under construction', () => {
    const st = makeMockState({
      year: 2065,
      tech: 150,
      economy: 90,
      ecology: 90,
      happiness: 90,
      prestige: 90,
      stability: 90,
      navy: 90,
      ownedCards: ['t_bluewater_escort'], // provides 1 naval lane for p_seven_seas
      wonders: new Set(['artificial_sun']),
      activeProject: {
        cardId: 's_space_elevator',
        wonderId: 'space_elevator',
        yearsLeft: 2,
        totalYears: 3,
      },
    });
    const geo = { hasCoastalAccess: true, isIsland: false };

    // Every single wonder card across all 4 pillars must be rejected (1 built + 1 active = 2/2 quota)
    const wonderCards = CARDS_112.filter((c) => c.wonder_id !== null);
    assert.equal(wonderCards.length, 10);
    for (const wc of wonderCards) {
      assert.equal(
        isCardEligible(wc, st, geo),
        false,
        `Wonder card ${wc.id} (${wc.wonder_id}) must be blocked at 1 built + 1 activeProject`,
      );
    }

    // Even a minimal activeProject object without wonderId counts as 1 toward quota
    st.activeProject = { cardId: 's_climate_geoeng', wonderId: null, yearsLeft: 1, totalYears: 2 };
    assert.equal(isCardEligible(CARDS_BY_ID.t_warp_blueprint, st, geo), false);
    assert.equal(isCardEligible(CARDS_BY_ID.d_eden_charter, st, geo), false);
    assert.equal(isCardEligible(CARDS_BY_ID.p_world_assembly, st, geo), false);

    // Clearing activeProject drops count to 1/2 -> instant wonder becomes eligible again
    st.activeProject = null;
    assert.equal(isCardEligible(CARDS_BY_ID.d_eden_charter, st, geo), true);

    // Sink wonders stored in st.wonders also share the WONDER_MAX_QUOTA (2) cap
    st.wonders = new Set([SINK_WONDERS.science]);
    st.activeProject = { cardId: 's_star_ark', wonderId: 'star_ark', yearsLeft: 3, totalYears: 4 };
    assert.equal(isCardEligible(CARDS_BY_ID.d_eden_charter, st, geo), false);
  });

  it('rejects project_years > 0 cards during activeProject while keeping ordinary secret cards eligible', () => {
    const st = makeMockState({
      year: 2050,
      tech: 120,
      ecology: 80,
      intel: 80,
      wonders: new Set(),
      activeProject: {
        cardId: 's_space_elevator',
        wonderId: 'space_elevator',
        yearsLeft: 2,
        totalYears: 3,
      },
    });
    const geo = { hasCoastalAccess: true, isIsland: false };

    // All timed secret cards (project_years > 0) blocked while activeProject runs
    const timedCards = CARDS_BY_PILLAR.secret.filter((c) => c.project_years > 0);
    assert.equal(timedCards.length, 8);
    for (const tc of timedCards) {
      assert.equal(isCardEligible(tc, st, geo), false, `Timed card ${tc.id} must be blocked`);
    }

    // Ordinary non-wonder secret cards (project_years === 0) remain eligible!
    const ordinarySecret = CARDS_BY_PILLAR.secret.filter(
      (c) => c.project_years === 0 && c.wonder_id === null,
    );
    const eligibleOrdinary = ordinarySecret.filter((c) => isCardEligible(c, st, geo));
    assert.ok(eligibleOrdinary.length >= 10, 'Ordinary secret cards must remain draftable');

    // Drawing 3 options from secret during activeProject works and excludes all timed cards
    const options = drawThreeOptions(st, 'secret', geo, makeRng(42));
    assert.equal(options.length, 3);
    for (const id of options) {
      assert.equal(CARDS_BY_ID[id].project_years, 0);
    }

    // And an instant wonder on another pillar IS still allowed when 0 built + 1 active = 1/2!
    assert.equal(isCardEligible(CARDS_BY_ID.d_eden_charter, st, geo), true);
  });

  it('enforces all 3 symmetric exclusion pairs, nukes, min_year, requires_lanes, min_metrics, and geo flags', () => {
    const pairs = [
      ['t_cobot_workshops', 't_dark_factories'],
      ['t_blackbox_oligopoly', 't_aligned_open_ai'],
      ['d_offshore_clearing', 'p_global_min_tax'],
    ];
    for (const [a, b] of pairs) {
      const stA = makeMockState({
        year: 2070,
        tech: 150,
        economy: 90,
        prestige: 90,
        stability: 90,
        ownedCards: [a],
      });
      assert.equal(isCardEligible(CARDS_BY_ID[b], stA), false, `${a} must exclude ${b}`);

      const stB = makeMockState({
        year: 2070,
        tech: 150,
        economy: 90,
        prestige: 90,
        stability: 90,
        ownedCards: [b],
      });
      assert.equal(isCardEligible(CARDS_BY_ID[a], stB), false, `${b} must exclude ${a}`);
    }

    // grants_nuke blocked if hasNukes
    const nukeSt = makeMockState({ year: 2030, hasNukes: true });
    assert.equal(isCardEligible(CARDS_BY_ID.s_secret_nuke, nukeSt), false);
    nukeSt.hasNukes = false;
    assert.equal(isCardEligible(CARDS_BY_ID.s_secret_nuke, nukeSt), true);

    // min_year
    const earlySt = makeMockState({ year: 2010 });
    assert.equal(isCardEligible(CARDS_BY_ID.s_secret_nuke, earlySt), false);

    // requires_lanes
    const laneSt = makeMockState({ year: 2070, tech: 180, ownedCards: [] });
    assert.equal(isCardEligible(CARDS_BY_ID.t_agi_protocol, laneSt), false);
    laneSt.ownedCards = ['t_stem_reform']; // lane: compute
    assert.equal(isCardEligible(CARDS_BY_ID.t_agi_protocol, laneSt), true);

    // min_metrics
    const metricSt = makeMockState({ year: 2020, prestige: 40 });
    assert.equal(isCardEligible(CARDS_BY_ID.p_bloc_founder, metricSt), false);
    metricSt.prestige = 48;
    assert.equal(isCardEligible(CARDS_BY_ID.p_bloc_founder, metricSt), true);

    // requires_coastal via geoCtx.hasCoastalAccess (supports borrowed port on landlocked nation)
    const llSt = makeMockState({ year: 2030, resourceTag: ['landlocked'] });
    assert.equal(isCardEligible(CARDS_BY_ID.t_bluewater_escort, llSt, { hasCoastalAccess: false }), false);
    assert.equal(isCardEligible(CARDS_BY_ID.t_bluewater_escort, llSt, { hasCoastalAccess: true }), true);

    // requires_continental via !geoCtx.isIsland
    const islSt = makeMockState({ year: 2030, resourceTag: ['island'] });
    assert.equal(isCardEligible(CARDS_BY_ID.t_modern_armor, islSt, { isIsland: true }), false);
    assert.equal(isCardEligible(CARDS_BY_ID.t_modern_armor, islSt, { isIsland: false }), true);
  });
});

describe('card_draft: weights, pity streak, cooldown decay, and lane diversity', () => {
  it('computeCardWeight matches sim/cards.py multipliers (rarity, discard, pity, era 2026/2055, geo, policy, lane/axis)', () => {
    const D = SIM_BALANCE.draft;
    const card = CARDS_BY_ID.t_stem_reform; // common, tier 1, lane compute, axis science, geo [populous], pol [tech_gamble, technocracy]
    const st = makeMockState({
      year: 2010,
      resourceTag: ['populous'],
      policies: { budgetFocus: 'tech_gamble', diploStance: 'neutral', regimeTrack: 'technocracy' },
    });
    const baseW = computeCardWeight(card, st, deriveCardMods([]), 2010, {}, 0);
    const expected = D.RARITY_BASE_WEIGHTS.common * (1 + 0.32 * 1) * (1 + 0.42 * 2);
    assert.ok(Math.abs(baseW - expected) < 1e-9);

    // Discard cooldown penalty x0.08
    const discW = computeCardWeight(card, st, deriveCardMods([]), 2010, { t_stem_reform: 2 }, 0);
    assert.ok(Math.abs(discW - expected * D.DISCARD_WEIGHT_MULT) < 1e-9);

    // Pity streak >= 3 boosts rare and legendary by x1.9, does NOT boost common/uncommon
    const commonPity = computeCardWeight(card, st, deriveCardMods([]), 2010, {}, 3);
    assert.ok(Math.abs(commonPity - expected) < 1e-9);

    const legend = CARDS_BY_ID.s_star_ark; // legendary, tier 4, lane wonder, axis science, no geo/pol
    const leg2020 = computeCardWeight(legend, st, deriveCardMods([]), 2020, {}, 2);
    const leg2020Pity = computeCardWeight(legend, st, deriveCardMods([]), 2020, {}, 3);
    assert.ok(Math.abs(leg2020Pity - leg2020 * D.DRAFT_PITY_MULT) < 1e-9);

    // Era weight thresholds: 2026 for tier>=2 & leg, 2055 for tier>=3 & leg (both tier mults stack!)
    const leg2030 = computeCardWeight(legend, st, deriveCardMods([]), 2030, {}, 0);
    assert.ok(
      Math.abs(
        leg2030 - D.RARITY_BASE_WEIGHTS.legendary * D.ERA2_TIER2_WEIGHT_MULT * D.ERA2_LEGENDARY_WEIGHT_MULT,
      ) < 1e-9,
    );
    const leg2054 = computeCardWeight(legend, st, deriveCardMods([]), 2054, {}, 0);
    assert.ok(Math.abs(leg2054 - leg2030) < 1e-9);

    const leg2055 = computeCardWeight(legend, st, deriveCardMods([]), 2055, {}, 0);
    assert.ok(
      Math.abs(
        leg2055 - (
          D.RARITY_BASE_WEIGHTS.legendary
          * D.ERA2_TIER2_WEIGHT_MULT
          * D.ERA3_TIER3_WEIGHT_MULT
          * D.ERA3_LEGENDARY_WEIGHT_MULT
        ),
      ) < 1e-9,
    );

    // Lane/axis commitment caps (+0.75 lane cap, +0.45 axis cap)
    const heavyMeta = {
      laneCounts: { compute: 5 },
      axisPickCounts: { science: 6 },
    };
    const commitW = computeCardWeight(card, st, heavyMeta, 2010, {}, 0);
    assert.ok(Math.abs(commitW - expected * 1.75 * 1.45) < 1e-9);
  });

  it('tickDiscardCooldown decrements existing timers, deletes zeros, and inserts rejected at 3', () => {
    const cd = { a: 1, b: 3 };
    tickDiscardCooldown(cd, ['c', 'd']);
    assert.deepEqual(cd, { b: 2, c: 3, d: 3 });

    // Re-rejecting an expiring card refreshes it to 3
    tickDiscardCooldown(cd, ['b']);
    assert.deepEqual(cd, { b: 3, c: 2, d: 2 });
  });

  it('drawThreeOptions returns 3 unique cards deterministically and honors excludeIds when pool allows', () => {
    const st = makeMockState({ year: 2040, tech: 100 });
    const geo = { hasCoastalAccess: true, isIsland: false };
    const a = drawThreeOptions(st, 'tech', geo, makeRng(1234));
    const b = drawThreeOptions(st, 'tech', geo, makeRng(1234));
    assert.deepEqual(a, b);
    assert.equal(a.length, 3);
    assert.equal(new Set(a).size, 3);

    const excluded = new Set(a);
    const c = drawThreeOptions(st, 'tech', geo, makeRng(1234), excluded);
    assert.equal(c.length, 3);
    for (const id of c) {
      assert.equal(excluded.has(id), false, `Expected ${id} excluded on redraw`);
    }

    // Minimal RNG interfaces ({ next } and { float }) work cleanly without .weighted
    const fromNext = drawThreeOptions(st, 'tech', geo, { next: () => 0.25 });
    const fromFloat = drawThreeOptions(st, 'tech', geo, { float: () => 0.25 });
    assert.deepEqual(fromNext, fromFloat);
    assert.equal(new Set(fromNext).size, 3);

    // Small-pool reroll top-up: 4 eligible cards with 3 excluded -> includes the 1 fresh card + 2 top-up
    const allTechIds = CARDS_BY_PILLAR.tech.map((x) => x.id);
    const keep4 = ['t_stem_reform', 't_open_weights', 't_bluewater_escort', 't_modern_armor'];
    const tinySt = makeMockState({
      year: 2005,
      ownedCards: allTechIds.filter((id) => !keep4.includes(id)),
    });
    const topped = drawThreeOptions(tinySt, 'tech', geo, makeRng(7), keep4.slice(0, 3));
    assert.equal(topped.length, 3);
    assert.equal(new Set(topped).size, 3);
    assert.equal(topped.includes('t_modern_armor'), true);
  });

  it('applies SAME_LANE_SLOT_MULT (0.42) damping to subsequent slots sharing an already-picked lane', () => {
    const computeCards = CARDS_BY_PILLAR.tech.filter((c) => c.lane === 'compute');
    const energyCards = CARDS_BY_PILLAR.tech.filter((c) => c.lane === 'energy');
    const pool4 = [computeCards[0], computeCards[1], energyCards[0], energyCards[1]];
    const keepSet = new Set(pool4.map((c) => c.id));
    const st = makeMockState({
      year: 2070,
      tech: 180,
      economy: 90,
      stability: 90,
      ownedCards: CARDS_BY_PILLAR.tech.map((c) => c.id).filter((id) => !keepSet.has(id)),
    });
    const geo = { hasCoastalAccess: true, isIsland: false };
    // Exact boundary test on slot 2: force slot 0 to pick computeCards[0] (r=0).
    // Remaining are [computeCards[1], energyCards[0], energyCards[1]].
    const wMeta = deriveCardMods(st.ownedCards);
    const wC1Raw = computeCardWeight(computeCards[1], st, wMeta, 2070, {}, 0);
    const wC1Damped = wC1Raw * SIM_BALANCE.draft.SAME_LANE_SLOT_MULT;
    const wE0 = computeCardWeight(energyCards[0], st, wMeta, 2070, {}, 0);
    const wE1 = computeCardWeight(energyCards[1], st, wMeta, 2070, {}, 0);
    const totalDamped = wC1Damped + wE0 + wE1;
    // Choose a random ratio just above wC1Damped/totalDamped (would have picked computeCards[1] without 0.42 damping!)
    const ratio = (wC1Damped + 0.05 * wE0) / totalDamped;
    const undampedFrac = wC1Raw / (wC1Raw + wE0 + wE1);
    assert.ok(ratio < undampedFrac, 'test ratio must distinguish damped vs undamped lane weight');

    const seq = [0, ratio, 0];
    let idx = 0;
    const picks = drawThreeOptions(st, 'tech', geo, { next: () => seq[idx++] });
    assert.equal(picks[0], computeCards[0].id);
    assert.equal(picks[1], energyCards[0].id);
  });
});

describe('card_draft: Review Focus #2 — pendingDraft anti-save-scum lock & reroll', () => {
  it('locks same-year same-pillar options across close/reopen AND across pillar tab-switching', () => {
    const st = makeMockState({ year: 2020, treasury: 100, pc: 6 });
    const geo = { hasCoastalAccess: true, isIsland: false };

    const techOpen1 = openOrGetPendingDraft(st, 'tech', geo, makeRng(101));
    assert.equal(techOpen1.year, 2020);
    assert.equal(techOpen1.pillar, 'tech');
    assert.equal(techOpen1.optionIds.length, 3);
    assert.equal(techOpen1.rerollsUsed, 0);

    // Reopening tech in same year with a totally different RNG MUST return identical locked options
    const techOpen2 = openOrGetPendingDraft(st, 'tech', geo, makeRng(9999));
    assert.deepEqual(techOpen2, techOpen1);

    // Switching tab to domestic and back to tech MUST NOT free-reroll tech!
    const domOpen1 = openOrGetPendingDraft(st, 'domestic', geo, makeRng(202));
    assert.equal(domOpen1.pillar, 'domestic');
    assert.equal(domOpen1.optionIds.length, 3);

    const techOpen3 = openOrGetPendingDraft(st, 'tech', geo, makeRng(8888));
    assert.deepEqual(techOpen3, techOpen1);

    // Switching back to domestic also stays locked
    const domOpen2 = openOrGetPendingDraft(st, 'domestic', geo, makeRng(7777));
    assert.deepEqual(domOpen2, domOpen1);

    // Mutating returned array does not corrupt internal lock
    techOpen3.optionIds[0] = 'corrupted';
    assert.deepEqual(openOrGetPendingDraft(st, 'tech', geo, makeRng(1)).optionIds, techOpen1.optionIds);

    // Advancing year invalidates lock and draws fresh options
    st.year = 2021;
    const techNextYear = openOrGetPendingDraft(st, 'tech', geo, makeRng(5555));
    assert.equal(techNextYear.year, 2021);
    assert.equal(techNextYear.rerollsUsed, 0);
    assert.notDeepEqual(techNextYear.optionIds, techOpen1.optionIds);
  });

  it('rerollPendingDraft charges 2 PC + $8 (then $12), excludes old options, and logs Era 3 spending', () => {
    const st = makeMockState({ year: 2065, treasury: 50, pc: 5, tech: 130 });
    const geo = { hasCoastalAccess: true, isIsland: false };

    // Calling reroll before opening rejects cleanly without spending
    const earlyFail = rerollPendingDraft(st, 'tech', geo, makeRng(1));
    assert.equal(earlyFail.ok, false);
    assert.equal(earlyFail.reason, 'no_pending_draft');
    assert.equal(st.treasury, 50);
    assert.equal(st.pc, 5);

    const initial = openOrGetPendingDraft(st, 'tech', geo, makeRng(11));
    const r1 = rerollPendingDraft(st, 'tech', geo, makeRng(22));
    assert.equal(r1.ok, true);
    assert.deepEqual(r1.spent, { treasury: 8, pc: 2 });
    assert.equal(st.treasury, 42);
    assert.equal(st.pc, 3);
    assert.equal(r1.pending.rerollsUsed, 1);
    assert.equal(st.victoryAcc.fiscalSpentSum, 8);
    assert.equal(st.victoryAcc.era3SpentSum, 8);
    for (const id of r1.pending.optionIds) {
      assert.equal(initial.optionIds.includes(id), false);
    }

    // Reopening after reroll keeps the rerolled options and rerollsUsed = 1
    assert.deepEqual(openOrGetPendingDraft(st, 'tech', geo, makeRng(33)), r1.pending);

    // JSON round-trip (peers.js serialization) preserves multi-pillar lock & rerollsUsed
    const domInitial = openOrGetPendingDraft(st, 'domestic', geo, makeRng(77));
    st.pendingDraft = JSON.parse(JSON.stringify(st.pendingDraft));
    assert.deepEqual(openOrGetPendingDraft(st, 'tech', geo, makeRng(99)), r1.pending);
    assert.deepEqual(openOrGetPendingDraft(st, 'domestic', geo, makeRng(100)), domInitial);

    // Second reroll costs 2 PC + $12
    const r2 = rerollPendingDraft(st, 'tech', geo, makeRng(44));
    assert.equal(r2.ok, true);
    assert.deepEqual(r2.spent, { treasury: 12, pc: 2 });
    assert.equal(st.treasury, 30);
    assert.equal(st.pc, 1);
    assert.equal(r2.pending.rerollsUsed, 2);
    assert.equal(st.victoryAcc.fiscalSpentSum, 20);
    assert.equal(st.victoryAcc.era3SpentSum, 20);

    // Third reroll fails on insufficient PC (1 < 2) without mutating pending or treasury
    const r3 = rerollPendingDraft(st, 'tech', geo, makeRng(55));
    assert.equal(r3.ok, false);
    assert.equal(r3.reason, 'insufficient_pc');
    assert.equal(st.treasury, 30);
    assert.equal(st.pc, 1);
    assert.deepEqual(r3.pending, r2.pending);
  });

  it('handles legacy flat st.pendingDraft (without byPillar) cleanly', () => {
    const st = makeMockState({
      year: 2015,
      pendingDraft: {
        year: 2015,
        pillar: 'tech',
        optionIds: ['t_stem_reform', 't_open_weights', 't_bluewater_escort'],
        rerollsUsed: 1,
      },
    });
    const reopened = openOrGetPendingDraft(st, 'tech', { hasCoastalAccess: true }, makeRng(9));
    assert.deepEqual(reopened.optionIds, ['t_stem_reform', 't_open_weights', 't_bluewater_escort']);
    assert.equal(reopened.rerollsUsed, 1);
  });
});

describe('card_draft: activateCard, swiss->swissFund, tech_grant, ledger, wonders, and star_ark', () => {
  it('deducts cost, records draft meta, clears pendingDraft, updates discardCooldown & pityStreak', () => {
    const st = makeMockState({ year: 2012, treasury: 100, pc: 5, tech: 50, pityStreak: 1 });
    st.pendingDraft = {
      year: 2012,
      pillar: 'tech',
      optionIds: ['t_stem_reform', 't_open_weights', 't_bluewater_escort'], // all common
      rerollsUsed: 0,
    };
    const res = activateCard(st, 't_stem_reform');
    assert.equal(res.ok, true);
    assert.equal(res.card.id, 't_stem_reform');
    assert.deepEqual(res.spent, { treasury: 12, pc: 1 });
    assert.equal(st.treasury, 88);
    assert.equal(st.pc, 4);
    assert.equal(st.tech, 56);
    assert.equal(st.techLevels.ai, 1);
    assert.equal(st.techTrackSum, 1);
    assert.deepEqual(st.ownedCards, ['t_stem_reform']);
    assert.equal(st.picksByPillar.tech, 1);
    assert.equal(st.lastDraftYear, 2012);
    assert.equal(st.lastDraftYearByPillar.tech, 2012);
    assert.equal(st.pendingDraft, null);
    assert.deepEqual(st.discardCooldown, { t_open_weights: 3, t_bluewater_escort: 3 });
    assert.equal(st.pityStreak, 2); // no rare/legendary was offered
    assert.equal(st.victoryAcc.fiscalSpentSum, 12);
    assert.equal(st.victoryAcc.era3SpentSum, 0);

    // Offering a rare card resets pityStreak to 0 even when picking a common card
    st.year = 2015;
    const rareTech = CARDS_BY_PILLAR.tech.find((c) => c.rarity === 'rare');
    st.pendingDraft = {
      year: 2015,
      pillar: 'tech',
      optionIds: ['t_open_weights', rareTech.id, 't_bluewater_escort'],
      rerollsUsed: 0,
    };
    const res2 = activateCard(st, 't_open_weights');
    assert.equal(res2.ok, true);
    assert.equal(st.pityStreak, 0);
  });

  it('maps instant.swiss -> swissFund, tracks Era 3 inflow & negative instant treasury, clamps techLevels to 5', () => {
    const st = makeMockState({
      year: 2062,
      treasury: 100,
      pc: 6,
      swissFund: 10,
      techLevels: { ai: 5, robotics: 0, biotech: 0, fusion: 4, space: 4, interstellar: 1 },
    });

    // d_golden_passport: instant { swiss: 3, treasury: 14 }
    const res = activateCard(st, 'd_golden_passport');
    assert.equal(res.ok, true);
    assert.equal(st.swissFund, 13);
    assert.equal('swiss' in st, false);
    assert.equal(st.victoryAcc.era3InflowSum, 14);
    assert.equal(st.victoryAcc.era3SpentSum, res.spent.treasury);

    // Negative instant treasury (d_sovereign_fund: { treasury: -10 }) adds to era3SpentSum
    st.year = 2081;
    const prevSpent = st.victoryAcc.era3SpentSum;
    const resNeg = activateCard(st, 'd_sovereign_fund');
    assert.equal(resNeg.ok, true);
    assert.equal(st.victoryAcc.era3SpentSum, prevSpent + resNeg.spent.treasury + 10);

    // tech_grant clamping to 5 and techTrackSum including interstellar
    st.year = 2085;
    const resArk = activateCard(st, 's_star_ark', { free: true, completeImmediately: true });
    assert.equal(resArk.ok, true);
    assert.equal(st.techLevels.fusion, 5); // 4 + 1 = 5
    assert.equal(st.techLevels.space, 5); // 4 + 2 -> clamped 5
    assert.equal(st.techTrackSum, 16); // 5 + 0 + 0 + 5 + 5 + 1
  });

  it('records secret_ledger immediately on timed nuke start and completes grants_nuke on finish', () => {
    const st = makeMockState({ year: 2025, treasury: 100, pc: 6, hasNukes: false, nukeStatus: 'none' });
    const startRes = activateCard(st, 's_secret_nuke');
    assert.equal(startRes.ok, true);
    assert.equal(startRes.wonderCompleted, null);
    assert.equal(startRes.projectStarted.cardId, 's_secret_nuke');
    assert.equal(startRes.projectStarted.wonderId, null);
    assert.equal(startRes.projectStarted.yearsLeft, 4);
    assert.equal(startRes.projectStarted.totalYears, 4);
    assert.equal(st.secretLedger.length, 1);
    assert.equal(st.ownedCards.length, 0);
    assert.equal(st.hasNukes, false);

    // Step 3 years -> still building
    for (let i = 1; i <= 3; i += 1) {
      const step = stepActiveProject(st, null, null);
      assert.equal(step.completed, false);
      assert.equal(step.cardId, 's_secret_nuke');
      assert.equal(step.yearsLeft, 4 - i);
    }

    // Step 4th year -> completes!
    const done = stepActiveProject(st, null, null);
    assert.equal(done.completed, true);
    assert.equal(done.wonderId, null);
    assert.equal(done.cardId, 's_secret_nuke');
    assert.equal(done.starArkClaimed, false);
    assert.equal(st.activeProject, null);
    assert.equal(st.hasNukes, true);
    assert.equal(st.nukeStatus, 'declared');
    assert.equal(st.flags.has('nuke_complete'), true);
    assert.deepEqual(st.ownedCards, ['s_secret_nuke']);
    assert.equal(st.secretLedger.length, 1); // not double-logged on completion
    assert.equal(stepActiveProject(st, null, null), null);
  });

  it('accelerates activeProject with project_speed and claims global unique star_ark singularity once', () => {
    const world = { singularityHolders: { agi: null, superhuman: null, starArk: null } };
    const st1 = makeMockState({ iso3: 'JPN', year: 2055, treasury: 200, pc: 8, tech: 120 });
    activateCard(st1, 's_star_ark');
    assert.equal(st1.activeProject.totalYears, 4);

    // With project_speed = 1.0 (2x speed), 4-year star_ark finishes in 2 years
    const fastMods = { mods: { project_speed: 1.0 } };
    const s1 = stepActiveProject(st1, fastMods, world);
    assert.equal(s1.completed, false);
    assert.equal(world.singularityHolders.starArk, null);

    const s2 = stepActiveProject(st1, fastMods, world);
    assert.equal(s2.completed, true);
    assert.equal(s2.wonderId, 'star_ark');
    assert.equal(s2.starArkClaimed, true);
    assert.equal(world.singularityHolders.starArk, 'JPN');
    assert.equal(st1.wonders.has('star_ark'), true);
    assert.equal(st1.flags.has('star_ark_complete'), true);

    // Second country finishing star_ark does NOT overwrite world.singularityHolders.starArk
    const st2 = makeMockState({ iso3: 'KOR', year: 2060, treasury: 200, pc: 8, tech: 130 });
    activateCard(st2, 's_star_ark');
    stepActiveProject(st2, fastMods, world);
    const secondDone = stepActiveProject(st2, fastMods, world);
    assert.equal(secondDone.completed, true);
    assert.equal(secondDone.wonderId, 'star_ark');
    assert.equal(secondDone.starArkClaimed, false);
    assert.equal(world.singularityHolders.starArk, 'JPN');
    // Hand-built activeProject without `progress` field still counts down accurately
    const stManual = makeMockState({
      iso3: 'DEU',
      year: 2050,
      activeProject: { cardId: 's_space_elevator', wonderId: 'space_elevator', yearsLeft: 2, totalYears: 3 },
    });
    const m1 = stepActiveProject(stManual, null, world);
    assert.equal(m1.completed, false);
    assert.equal(m1.yearsLeft, 1);
    const m2 = stepActiveProject(stManual, null, world);
    assert.equal(m2.completed, true);
    assert.equal(m2.wonderId, 'space_elevator');
    assert.equal(stManual.wonders.has('space_elevator'), true);
    assert.equal(stManual.activeProject, null);
  });

  it('sets all 8 catalog set_flags when activating their source cards', () => {
    const expectedFlags = [
      'agi_ready',
      'cloud_nation',
      'debt_leverage',
      'digital_ark',
      'found_bloc',
      'money_printer',
      'superhuman_ready',
      'ubi',
    ];
    const st = makeMockState({ year: 2080, treasury: 500, pc: 10 });
    for (const c of CARDS_112) {
      if (c.set_flags.length > 0) {
        const r = activateCard(st, c.id, { free: true, completeImmediately: true, skipDraftMeta: true });
        assert.equal(r.ok, true, `Failed to activate flag card ${c.id}: ${r.reason}`);
      }
    }
    for (const fl of expectedFlags) {
      assert.equal(st.flags.has(fl), true, `Missing flag ${fl}`);
    }
  });

  it('handles instant wonders and enforces hard invariants on direct activateCard calls', () => {
    const st = makeMockState({ year: 2060, treasury: 300, pc: 10 });
    const w1 = activateCard(st, 't_fusion_sun');
    assert.equal(w1.ok, true);
    assert.equal(w1.wonderCompleted, 'artificial_sun');
    assert.equal(st.wonders.has('artificial_sun'), true);
    assert.equal(st.flags.has('artificial_sun_complete'), true);

    // Duplicate card rejected
    st.year = 2090;
    assert.equal(activateCard(st, 't_fusion_sun').reason, 'already_owned');

    // Start timed wonder as 2nd quota slot
    const w2 = activateCard(st, 's_space_elevator');
    assert.equal(w2.ok, true);
    assert.equal(w2.projectStarted.wonderId, 'space_elevator');

    // Attempting 3rd wonder directly rejected
    st.year = 2092;
    assert.equal(activateCard(st, 'd_eden_charter').reason, 'wonder_quota_reached');

    // Attempting 2nd timed project directly rejected
    assert.equal(activateCard(st, 's_climate_geoeng', { free: true }).reason, 'project_already_active');

    // Symmetric exclusion enforced on direct activateCard
    const exSt = makeMockState({ year: 2040, ownedCards: ['t_cobot_workshops'] });
    assert.equal(activateCard(exSt, 't_dark_factories', { free: true }).reason, 'excluded_by_owned');
  });

  it('handles p_bloc_founder found/stay/pending branches cleanly', () => {
    // 1. In top-2 bloc without choice -> blocFounderNeedsChoice: true
    const stPending = makeMockState({ year: 2020, blocId: 'eu_bloc', prestige: 50 });
    const rPending = activateCard(stPending, 'p_bloc_founder', { inTop2Bloc: true });
    assert.equal(rPending.ok, true);
    assert.equal(stPending.flags.has('found_bloc'), true);
    assert.equal(rPending.blocFounderNeedsChoice, true);
    assert.equal(rPending.blocFounderAction, 'pending');
    assert.equal(stPending.prestige, 64); // instant +14 only, stay +4 not yet applied

    // 2. In top-2 bloc choosing 'stay' -> +6 cohesion (clamped 98) and +4 prestige (clamped 100)
    const worldStay = { blocs: { eu_bloc: { rank: 2, cohesion: 94 } } };
    const stStay = makeMockState({ year: 2020, blocId: 'eu_bloc', prestige: 60 });
    const rStay = activateCard(stStay, 'p_bloc_founder', {
      inTop2Bloc: true,
      blocFounderChoice: 'stay',
      world: worldStay,
    });
    assert.equal(rStay.ok, true);
    assert.equal(rStay.blocFounderNeedsChoice, false);
    assert.equal(rStay.blocFounderAction, 'stay');
    assert.equal(worldStay.blocs.eu_bloc.cohesion, 98); // 94 + 6 -> clamped 98
    assert.equal(stStay.prestige, 78); // 60 + 14 + 4

    // 3. In top-2 bloc choosing 'found' -> fires onFoundBloc hook
    let founded = false;
    const stFound = makeMockState({ year: 2020, blocId: 'eu_bloc', prestige: 60 });
    const rFound = activateCard(stFound, 'p_bloc_founder', {
      inTop2Bloc: true,
      blocFounderChoice: 'found',
      onFoundBloc: () => { founded = true; },
    });
    assert.equal(rFound.ok, true);
    assert.equal(rFound.blocFounderNeedsChoice, false);
    assert.equal(rFound.blocFounderAction, 'found');
    assert.equal(founded, true);

    // 4. Not in top-2 bloc (non-aligned, non-vassal) -> immediately 'found'
    const stFree = makeMockState({ year: 2020, blocId: null, prestige: 60 });
    const rFree = activateCard(stFree, 'p_bloc_founder', { inTop2Bloc: false });
    assert.equal(rFree.blocFounderNeedsChoice, false);
    assert.equal(rFree.blocFounderAction, 'found');

    // 5. Vassal cannot found a bloc
    const stVassal = makeMockState({ year: 2020, prestige: 60 });
    const rVassal = activateCard(stVassal, 'p_bloc_founder', { isVassal: true });
    assert.equal(rVassal.blocFounderNeedsChoice, false);
    assert.equal(rVassal.blocFounderAction, 'none');

    // 6. Existing leader of top-2 bloc receives 'stay' cohesion+prestige bonus without prompt
    const worldLeader = { blocs: { us_bloc: { rank: 1, cohesion: 74, leaderIso3: 'USA' } } };
    const stLeader = makeMockState({ iso3: 'USA', year: 2020, blocId: 'us_bloc', prestige: 85 });
    const rLeader = activateCard(stLeader, 'p_bloc_founder', { world: worldLeader });
    assert.equal(rLeader.blocFounderNeedsChoice, false);
    assert.equal(rLeader.blocFounderAction, 'stay');
    assert.equal(worldLeader.blocs.us_bloc.cohesion, 80);
    assert.equal(stLeader.prestige, 100); // 85 + 14 + 4 -> clamped 100
  });
});

describe('card_draft: deriveCardMods and all 22 lane synergies', () => {
  it('returns zeroed baseline for empty deck and maps annual.swiss -> annual.swissFund', () => {
    const empty = deriveCardMods([]);
    assert.deepEqual(empty.annual, {});
    assert.deepEqual(empty.mods, {});
    assert.deepEqual(empty.laneCounts, {});
    assert.deepEqual(empty.activeLanes, []);
    assert.deepEqual(empty.tier3Lanes, []);
    assert.equal(empty.totalStacks, 0);
    assert.equal(empty.upkeep, 0);
    assert.deepEqual(empty.axisPickCounts, {
      science: 0, domination: 0, economic: 0, diplomatic: 0, utopia: 0,
    });
    assert.deepEqual(empty.pillarPickCounts, {
      tech: 0, secret: 0, domestic: 0, diplomacy: 0,
    });
    assert.deepEqual(empty.synAxisBonus, {});

    // s_ghost_fleet (swiss: +0.3) + d_civic_audit (swiss: -0.45) -> swissFund: -0.15, no 'swiss' key
    const sw = deriveCardMods(['s_ghost_fleet', 'd_civic_audit']);
    assert.equal('swiss' in sw.annual, false);
    assert.ok(Math.abs(sw.annual.swissFund - (0.3 - 0.45)) < 1e-9);
  });

  it('activates exact per_stack_from_2 (>=2) and tier3_bonus (>=3) across all 22 lanes', () => {
    assert.equal(LANE_IDS.length, 22);
    const upkeepMap = SIM_BALANCE.upkeep.RARITY_UPKEEP;

    for (const lane of LANE_IDS) {
      const cards = CARDS_112.filter((c) => c.lane === lane);
      const spec = LANE_SYNERGIES[lane];
      assert.ok(cards.length >= 2, `Lane ${lane} must have >= 2 cards`);

      // 1 card -> no synergy yet
      const one = deriveCardMods([cards[0].id]);
      assert.deepEqual(one.activeLanes, []);
      assert.deepEqual(one.tier3Lanes, []);
      assert.equal(one.totalStacks, 0);
      assert.deepEqual(one.synAxisBonus, {});

      // 2 cards -> tier 2 (1 stack)
      const twoIds = cards.slice(0, 2).map((c) => c.id);
      const two = deriveCardMods(twoIds);
      assert.deepEqual(two.activeLanes, [lane]);
      assert.deepEqual(two.tier3Lanes, []);
      assert.equal(two.totalStacks, 1);
      assert.ok(Math.abs(two.synAxisBonus[spec.axis_hint] - spec.score_bonus) < 1e-9);
      const expectedUpkeep2 = upkeepMap[cards[0].rarity] + upkeepMap[cards[1].rarity];
      assert.ok(Math.abs(two.upkeep - expectedUpkeep2) < 1e-9);

      for (const [k, v] of Object.entries(spec.per_stack_from_2.mods || {})) {
        const baseSum = (cards[0].mods[k] || 0) + (cards[1].mods[k] || 0);
        assert.ok(Math.abs(two.mods[k] - (baseSum + v)) < 1e-9, `Lane ${lane} tier2 mod ${k}`);
      }
      for (const [k, v] of Object.entries(spec.per_stack_from_2.annual || {})) {
        const mk = k === 'swiss' ? 'swissFund' : k;
        const baseSum = (cards[0].annual[k] || 0) + (cards[1].annual[k] || 0);
        assert.ok(Math.abs(two.annual[mk] - (baseSum + v)) < 1e-9, `Lane ${lane} tier2 annual ${k}`);
      }

      // 3 cards (all 21 lanes with >= 3 cards) -> 2 stacks + tier3_bonus + tier3_score_bonus
      if (cards.length >= 3) {
        const threeIds = cards.slice(0, 3).map((c) => c.id);
        const three = deriveCardMods(threeIds);
        assert.deepEqual(three.activeLanes, [lane]);
        assert.deepEqual(three.tier3Lanes, [lane]);
        assert.equal(three.totalStacks, 2);
        const expectedSb = spec.score_bonus * 2 + (spec.tier3_score_bonus || 0);
        assert.ok(Math.abs(three.synAxisBonus[spec.axis_hint] - expectedSb) < 1e-9);

        for (const [k, v] of Object.entries(spec.tier3_bonus.mods || {})) {
          const baseSum = cards.slice(0, 3).reduce((s, c) => s + (c.mods[k] || 0), 0);
          const p2Sum = (spec.per_stack_from_2.mods?.[k] || 0) * 2;
          assert.ok(Math.abs(three.mods[k] - (baseSum + p2Sum + v)) < 1e-9, `Lane ${lane} tier3 mod ${k}`);
        }
        for (const [k, v] of Object.entries(spec.tier3_bonus.annual || {})) {
          const mk = k === 'swiss' ? 'swissFund' : k;
          const baseSum = cards.slice(0, 3).reduce((s, c) => s + (c.annual[k] || 0), 0);
          const p2Sum = (spec.per_stack_from_2.annual?.[k] || 0) * 2;
          assert.ok(Math.abs(three.annual[mk] - (baseSum + p2Sum + v)) < 1e-9, `Lane ${lane} tier3 annual ${k}`);
        }
      }
    }
  });

  it('aggregates all 23 mods keys, axisPickCounts, pillarPickCounts, and deduplicates ownedIds', () => {
    const allIds = CARDS_112.map((c) => c.id);
    const full = deriveCardMods([...allIds, allIds[0], 'nonexistent_card']);
    assert.equal(Object.keys(full.mods).length, 23);
    assert.equal(full.activeLanes.length, 22);
    assert.equal(full.tier3Lanes.length, 21); // deterrence has 2 cards
    assert.equal(full.totalStacks, 112 - 22);
    const totalAxis = VICTORY_AXES.reduce((s, ax) => s + full.axisPickCounts[ax], 0);
    assert.equal(totalAxis, 112);
    for (const p of PILLARS) {
      assert.equal(full.pillarPickCounts[p], 28);
    }
    assert.equal(CARD_WONDER_IDS.length, 10);
  });
});
