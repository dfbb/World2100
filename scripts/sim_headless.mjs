import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { histVal } from '../js/data/world_history.js';
import { ENDINGS, evaluateEnding } from '../js/data/endings.js';
import { SMALL_NATION_POP_THRESHOLD } from '../js/data/factions.js';
import {
  createCountryState,
  stepCountryYear,
  switchPolicy,
  spendSwissFund,
} from '../js/engine/sim.js';
import {
  createWorldState,
  stepWorldYear,
  syncCountryStateIntoNation,
  applyPendingPeerSync,
  refreshRankings,
} from '../js/engine/world_sim.js';
import { createPeers, stepPeersYear } from '../js/engine/peers.js';
import { pickYearlyEvents, resolveEventOption } from '../js/engine/event_runner.js';
import { chooseAutoOption, autoMaintainPolicies } from '../js/engine/auto_agent.js';
import { computePublicMoodGrid } from '../js/engine/mood.js';
import { EVENTS_BY_ID } from '../js/data/events/index.js';

const DEV_STRATEGIES = ['balanced', 'tech', 'tax_haven'];

function runSimulatedGame({
  iso3,
  seed,
  strategy = 'balanced',
  withPeers = false,
  targetStrategy = null,
}) {
  const rootRng = makeRng(seed);
  const world = createWorldState(iso3, makeRng(rootRng.int(1, 0x7FFFFFFF)), { classroomMode: false });
  const st = createCountryState(iso3, makeRng(rootRng.int(1, 0x7FFFFFFF)), { classroomMode: false });
  const peers = withPeers ? createPeers(iso3, world, makeRng(rootRng.int(1, 0x7FFFFFFF)), 4) : [];
  if (targetStrategy) {
    world.targetStrategy = targetStrategy;
  }

  let onceRepeats = 0;
  let kindEventsTotal = 0;
  let kindRepeatsUnder8 = 0;
  let moodGridFailures = 0;
  let moodChecks = 0;
  let nanErrors = 0;
  let swissLeakViolations = 0;
  let singularityViolations = 0;
  let gdpCapViolations = 0;
  let era1AnnexViolations = 0;
  let peerLockViolations = 0;
  let top10ContourViolations = 0;
  let hadBankruptcy = false;
  let recoveredAfterBankruptcy = false;

  const firedOnceSet = new Set();
  const lastKindYear = new Map();
  let deathYear = null;

  for (let targetYear = 2001; targetYear <= 2100; targetYear += 1) {
    const stepRng = makeRng((seed ^ Math.imul(targetYear, 2654435761)) >>> 0);

    autoMaintainPolicies(st, world, strategy, stepRng);

    const prevBankrupt = st.bankruptCount;
    stepCountryYear(st, {
      ...world.getWorldCtx(iso3),
      year: targetYear,
      rng: stepRng,
    });
    if (withPeers) {
      stepPeersYear(peers, world);
    }
    stepWorldYear(world, st, peers, stepRng);

    const pn = world.nations[iso3];
    st.powerRank = world.powerRankMap[iso3] ?? st.powerRank;
    st.prosperityRank = world.prosperityRankMap[iso3] ?? st.prosperityRank;
    if (pn && pn.status !== 'active' && !st.dead) {
      st.dead = true;
      st.deathReason = pn.status === 'fallen' ? 'annexed' : pn.status;
    }
    if (targetYear > 2026 && pn) {
      applyPendingPeerSync(st, pn, world.frontierPerCapita);
    }

    // Track bankruptcy recovery
    if (st.bankruptCount > prevBankrupt) {
      hadBankruptcy = true;
    }
    if (hadBankruptcy && !st.dead && st.treasury > 0 && st.cumulativeDebt <= 180) {
      recoveredAfterBankruptcy = true;
    }

    // Gate 1: NaN & range checks
    for (const key of ['economy', 'happiness', 'liberty', 'stability', 'tech', 'military', 'prestige', 'ecology', 'treasury', 'cumulativeDebt', 'swissFund', 'gdp', 'pop', 'le']) {
      if (!Number.isFinite(st[key])) nanErrors += 1;
    }
    if (st.gdp <= 0 || st.pop <= 0 || st.treasury < 0 || st.cumulativeDebt < 0 || st.swissFund < 0) {
      nanErrors += 1;
    }

    // Gate 8: Singularity exclusivity <= 1 per track & GDP cap <= 1.6x FrontierPerCapita
    const agiHolder = world.singularityHolders?.agi ?? null;
    const supHolder = world.singularityHolders?.superhuman ?? null;
    if (agiHolder && world.nations[agiHolder]?.status !== 'active') singularityViolations += 1;
    if (supHolder && world.nations[supHolder]?.status !== 'active') singularityViolations += 1;
    let agiCount = 0;
    let supCount = 0;
    for (const c of COUNTRIES_193) {
      const n = world.nations[c.iso3];
      if (n.status === 'active' && n.singularityTrack === 'agi') agiCount += 1;
      if (n.status === 'active' && n.singularityTrack === 'superhuman') supCount += 1;
    }
    if (agiCount > 1 || supCount > 1) singularityViolations += 1;

    if (targetYear > 2026) {
      const perCap = st.gdp / Math.max(1, st.pop);
      if (perCap > world.frontierPerCapita * 1.6 + 2) {
        gdpCapViolations += 1;
      }
    }

    // Gate 2 & 3 & 8: 2000-2026 zero annexation, peer history lock, historical Top 10 contour
    if (targetYear <= 2026) {
      if (world.annexationCount2000_2026 !== 0 || (st.dead && st.deathReason === 'annexed')) {
        era1AnnexViolations += 1;
      }
      if (withPeers) {
        for (const p of peers) {
          if (p.state.gdp !== histVal(p.iso3, 'gdp', targetYear) || p.state.pop !== histVal(p.iso3, 'pop', targetYear)) {
            peerLockViolations += 1;
          }
        }
      }
      if (targetYear === 2026) {
        const nonPlayerTop10 = world.powerRanks.filter((id) => id !== iso3).slice(0, 10);
        for (const anchor of ['USA', 'CHN', 'JPN', 'DEU']) {
          if (anchor !== iso3 && !nonPlayerTop10.includes(anchor)) {
            top10ContourViolations += 1;
          }
        }
      }
    }

    // Gate 1: Mood 100-grid check sampled every 10 years
    if (targetYear % 10 === 0) {
      moodChecks += 1;
      const grid = computePublicMoodGrid(st, world.getWorldCtx(iso3));
      const pctSum = grid.breakdown.reduce((sum, item) => sum + item.pct, 0);
      if (grid.grid100.length !== 100 || pctSum !== 100 || grid.breakdown.length < 6 || grid.breakdown.length > 8) {
        moodGridFailures += 1;
      }
    }

    if (st.dead) {
      deathYear = targetYear;
      break;
    }
    if (targetYear >= 2100) {
      break;
    }

    // Pick and resolve yearly event
    const { majorEvent } = pickYearlyEvents(st, world, stepRng);
    if (majorEvent) {
      if (majorEvent.once) {
        if (firedOnceSet.has(majorEvent.id)) onceRepeats += 1;
        firedOnceSet.add(majorEvent.id);
      }
      if (majorEvent.kind) {
        kindEventsTotal += 1;
        const prevY = lastKindYear.get(majorEvent.kind);
        if (prevY !== undefined && targetYear - prevY < 8) {
          kindRepeatsUnder8 += 1;
        }
        lastKindYear.set(majorEvent.kind, targetYear);
      }

      if (majorEvent.options && majorEvent.options.length > 0) {
        const picked = chooseAutoOption(st, world, majorEvent, strategy, stepRng);
        const preTreasury = st.treasury;
        const preSwiss = st.swissFund;
        const preLedger = st.secretLedger.length;

        const res = resolveEventOption(st, world, majorEvent, picked?.key);
        const swissSpent = Math.max(0, preSwiss - st.swissFund);
        const expectedTreasuryDelta = Math.max(0, Number(picked?.effects?.treasury ?? 0));
        if ((picked?.cost?.swissFund ?? 0) > 0 && res.ok && !res.usedFallback) {
          if (swissSpent > 0 && st.secretLedger.length <= preLedger) swissLeakViolations += 1;
          if (st.treasury > preTreasury + expectedTreasuryDelta) swissLeakViolations += 1;
        }
        if (res.scandalTriggered && swissSpent > 0 && st.secretLedger.length <= preLedger) {
          swissLeakViolations += 1;
        }

        if (pn) {
          syncCountryStateIntoNation(world, st, pn, true);
          refreshRankings(world);
          st.powerRank = world.powerRankMap[iso3] ?? st.powerRank;
          st.prosperityRank = world.prosperityRankMap[iso3] ?? st.prosperityRank;
        }
      }
    }
  }

  // Final mood check
  moodChecks += 1;
  const endGrid = computePublicMoodGrid(st, world.getWorldCtx(iso3));
  const endSum = endGrid.breakdown.reduce((sum, item) => sum + item.pct, 0);
  if (endGrid.grid100.length !== 100 || endSum !== 100) {
    moodGridFailures += 1;
  }

  const ending = evaluateEnding(st, world.getWorldCtx(iso3));
  return {
    iso3,
    initPop: st.initPop,
    initProsperityRank: st.initProsperityRank,
    initPowerRank: st.initPowerRank,
    dead: st.dead,
    deathYear,
    deathReason: st.deathReason,
    powerRank: st.powerRank,
    prosperityRank: st.prosperityRank,
    endingId: ending.id,
    bankruptCount: st.bankruptCount,
    hadBankruptcy,
    recoveredAfterBankruptcy,
    onceRepeats,
    kindEventsTotal,
    kindRepeatsUnder8,
    moodGridFailures,
    moodChecks,
    nanErrors,
    swissLeakViolations,
    singularityViolations,
    gdpCapViolations,
    era1AnnexViolations,
    peerLockViolations,
    top10ContourViolations,
  };
}

function runTargetedEndingScripts() {
  const triggered = new Map();

  function playScenario(targetId, iso3, seed, yearHook) {
    const rng = makeRng(seed);
    const world = createWorldState(iso3, makeRng(rng.int(1, 0x7FFFFFFF)), { classroomMode: false });
    const st = createCountryState(iso3, makeRng(rng.int(1, 0x7FFFFFFF)), { classroomMode: false });
    for (let y = 2001; y <= 2100 && !st.dead; y += 1) {
      const stepRng = makeRng((seed ^ Math.imul(y, 2654435761)) >>> 0);
      const hookRes = yearHook?.({ y, st, world, rng: stepRng }) || {};
      if (hookRes.stop) break;
      stepCountryYear(st, { ...world.getWorldCtx(iso3), year: y, rng: stepRng });
      stepWorldYear(world, st, null, stepRng);
      const pn = world.nations[iso3];
      if (pn && pn.status !== 'active' && !st.dead) {
        st.dead = true;
        st.deathReason = pn.status === 'fallen' ? 'annexed' : pn.status;
      }
      if (y > 2026 && pn) applyPendingPeerSync(st, pn);
      st.powerRank = world.powerRankMap[iso3] ?? st.powerRank;
      st.prosperityRank = world.prosperityRankMap[iso3] ?? st.prosperityRank;
      if (st.dead || y >= 2100) break;
      if (!hookRes.skipEvent) {
        const { majorEvent } = pickYearlyEvents(st, world, stepRng);
        if (majorEvent && majorEvent.options?.length) {
          const opt = hookRes.chooseOption
            ? hookRes.chooseOption(majorEvent, st, world)
            : chooseAutoOption(st, world, majorEvent, hookRes.strategy || 'balanced', stepRng);
          resolveEventOption(st, world, majorEvent, opt?.key);
          if (pn) {
            syncCountryStateIntoNation(world, st, pn, true);
            refreshRankings(world);
          }
        }
      }
    }
    const ending = evaluateEnding(st, world.getWorldCtx(iso3));
    if (!triggered.has(ending.id)) {
      triggered.set(ending.id, { targetId, resolvedId: ending.id, iso3, year: st.year });
    }
    return ending;
  }

  // 1. nuked (via genuine world_sim nuclear war escalation after 2026)
  playScenario('nuked', 'IRQ', 9001, ({ y, st, world }) => {
    if (y >= 2028) {
      st.military = 5;
      st.stability = 25;
      st.hasNukes = true;
      st.nukeStatus = 'declared';
      world.doomsdayClock = Math.max(world.doomsdayClock, 50);
      const pn = world.nations.IRQ;
      const opp = world.nations.USA;
      if (pn && opp && opp.status === 'active' && !pn.atWarWith && !opp.atWarWith) {
        opp.diplo = 'expansion';
        opp.mil = 98;
        opp.hasNukes = true;
        pn.atWarWith = 'USA';
        opp.atWarWith = 'IRQ';
        world.globalWars.push({
          id: `war_targeted_nuke_${y}`,
          startYear: y,
          endYear: null,
          attacker: 'USA',
          defender: 'IRQ',
          status: 'ongoing',
          victor: null,
          nuclear: false,
        });
      }
    }
    return { skipEvent: y >= 2028 };
  });

  // 2. submerged (TUV ignores all 2035/2050/2062 seaLevelRisk warnings and builds no survival wonders)
  playScenario('submerged', 'TUV', 9002, ({ y, st }) => {
    st.policies.secretProject = 'none';
    st.wonders.clear();
    st.flags.delete('cloud_nation');
    st.flags.delete('digital_ark');
    st.flags.delete('super_seawall');
    st.flags.delete('floating_city');
    return {
      skipEvent: y >= 2036 && y !== 2050 && y !== 2062,
      chooseOption: (ev) => {
        if (ev.id.startsWith('sea_level_warning_')) {
          return ev.options.find((o) => o.key === 'wait_and_see') || ev.options[ev.options.length - 1];
        }
        return ev.options[0];
      },
    };
  });

  // 3. annexed (unprotected small nation loses post-2026 war in world_sim)
  playScenario('annexed', 'EST', 9003, ({ y, st, world }) => {
    if (y >= 2028) {
      st.military = 5;
      st.stability = 25;
      st.hasNukes = false;
      const pn = world.nations.EST;
      const opp = world.nations.RUS;
      if (pn && opp && opp.status === 'active' && !pn.atWarWith && !opp.atWarWith) {
        opp.diplo = 'expansion';
        opp.mil = 98;
        pn.atWarWith = 'RUS';
        opp.atWarWith = 'EST';
        world.globalWars.push({
          id: `war_targeted_annex_${y}`,
          startYear: y,
          endYear: null,
          attacker: 'RUS',
          defender: 'EST',
          status: 'ongoing',
          victor: null,
          nuclear: false,
        });
      }
    }
    return { skipEvent: y >= 2028 };
  });

  // 4. dissolved (repeated stability zero + >= 2 low factions after 2026)
  playScenario('dissolved', 'SSD', 9004, ({ y, st }) => {
    if (y >= 2030 && y <= 2038) {
      st.stability = 0;
      st.happiness = 0;
      st.liberty = 5;
      st.factions.workers = 5;
      st.factions.capitalists = 5;
      st.factions.tradition = 5;
    }
    return { skipEvent: y >= 2030 && y <= 2038 };
  });

  // 5. star_pioneer
  playScenario('star_pioneer', 'USA', 9005, ({ y, st, world }) => {
    autoMaintainPolicies(st, world, 'tech');
    if (y >= 2060) {
      st.tech = Math.max(st.tech, 175);
      st.treasury = Math.max(st.treasury, 150);
      st.pc = 10;
      st.techLevels.interstellar = Math.max(st.techLevels.interstellar, 4);
      if (!st.wonders.has('star_ark') && st.policies.secretProject !== 'star_ark') {
        switchPolicy(st, 'secretProject', 'star_ark');
      }
    }
  });

  // 6. superhuman_island
  playScenario('superhuman_island', 'SGP', 9006, ({ y, st, world }) => {
    if (y >= 2030) {
      st.tech = Math.max(st.tech, 185);
      st.techLevels.biotech = 5;
      st.techLevels.robotics = 3;
      st.stability = 95;
      st.economy = 95;
      st.happiness = 68;
      st.le = Math.min(st.le, 85);
      st.wonders.add('space_elevator');
      st.wonders.add('ai_overlord');
      if (y === 2038 && !world.singularityHolders.superhuman) {
        const ev = EVENTS_BY_ID.tech_superhuman_legion_dawn;
        resolveEventOption(st, world, ev, 'awaken_superhuman_legion');
        if (world.nations.SGP) {
          world.nations.SGP.singularityMult = 5;
          st.singularityMult = 5;
        }
      }
    }
    return { skipEvent: y >= 2038 };
  });

  // 7. agi_hegemon
  playScenario('agi_hegemon', 'JPN', 9007, ({ y, st, world }) => {
    if (y >= 2030) {
      st.tech = Math.max(st.tech, 130);
      st.techLevels.ai = 5;
      st.techLevels.fusion = 3;
      if (y === 2038 && !world.singularityHolders.agi) {
        const ev = EVENTS_BY_ID.tech_agi_singularity_dawn;
        resolveEventOption(st, world, ev, 'claim_agi_throne');
      }
    }
  });

  // 8. cyber_deity
  playScenario('cyber_deity', 'KOR', 9008, ({ y, st, world }) => {
    if (y >= 2030) {
      st.tech = Math.max(st.tech, 100);
      st.techLevels.ai = 4;
      st.happiness = 88;
      st.stability = 80;
    }
  });

  // 9. immortal_aristocracy
  playScenario('immortal_aristocracy', 'CHE', 9009, ({ y, st }) => {
    if (y >= 2030) {
      st.techLevels.biotech = 4;
      st.le = Math.max(st.le, 92);
      st.happiness = 65;
    }
  });

  // 10. orbital_ascension
  playScenario('orbital_ascension', 'FRA', 9010, ({ y, st }) => {
    if (y >= 2030) {
      st.techLevels.space = 4;
      st.prestige = 85;
      st.happiness = 65;
    }
  });

  // 11. fusion_utopia
  playScenario('fusion_utopia', 'DEU', 9011, ({ y, st }) => {
    if (y >= 2030) {
      st.techLevels.fusion = 4;
      st.ecology = 80;
      st.economy = 80;
      st.happiness = 65;
    }
  });

  // 12. mini_juggernaut
  playScenario('mini_juggernaut', 'LUX', 9012, ({ y, st }) => {
    if (y >= 2036) {
      st.tech = 200;
      st.happiness = 98;
      st.economy = 95;
      st.le = 96;
      st.techLevels = { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 };
      st.wonders.clear();
      st.flags.delete('ai_overlord');
      st.flags.delete('ai_overlord_complete');
      st.flags.delete('immortality');
      st.flags.delete('space_elevator');
    }
    return { skipEvent: y >= 2036 };
  });

  // 13. cloud_republic (TUV chooses cloud_nation on 2035 warning)
  playScenario('cloud_republic', 'TUV', 9013, ({ y, st }) => {
    if (y >= 2036) {
      st.tech = 60;
      st.happiness = 60;
      st.economy = 55;
      st.techLevels = { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 };
      st.wonders.clear();
      st.flags.delete('ai_overlord');
      st.flags.delete('immortality');
      st.flags.delete('space_elevator');
    }
    return {
      skipEvent: y >= 2036 && y !== 2050 && y !== 2062,
      chooseOption: (ev) => {
        if (ev.id === 'sea_level_warning_2035') {
          return ev.options.find((o) => o.key === 'cloud_nation');
        }
        return ev.options[0];
      },
    };
  });

  // 14. small_rich_paradise (SGP prosperity top 30 without singularity/bottom-50)
  playScenario('small_rich_paradise', 'SGP', 9014, ({ y, st }) => {
    if (y >= 2036) {
      st.happiness = 82;
      st.economy = 85;
      st.tech = 165;
      st.le = 85;
      st.techLevels = { ai: 2, robotics: 2, biotech: 2, fusion: 2, space: 2, interstellar: 0 };
      st.wonders.clear();
      st.flags.delete('ai_overlord');
      st.flags.delete('ai_overlord_complete');
      st.flags.delete('immortality');
      st.flags.delete('space_elevator');
    }
    return { skipEvent: y >= 2036 };
  });

  // 15. iron_conqueror
  playScenario('iron_conqueror', 'TUR', 9015, ({ y, st }) => {
    if (y === 2030) {
      st.pc = 10;
      switchPolicy(st, 'diploStance', 'expansion');
      st.military = 88;
      st.annexedCount = 2;
    }
  });

  // 16. century_superpower
  playScenario('century_superpower', 'CHN', 9016, ({ y, st }) => {
    if (y >= 2030) {
      st.stability = 96;
      st.economy = 95;
      st.tech = 200;
      st.happiness = 65;
      st.prestige = 65;
      st.le = Math.min(st.le, 84);
      st.techLevels = { ai: 3, robotics: 3, biotech: 3, fusion: 3, space: 3, interstellar: 2 };
      st.wonders = new Set(['space_elevator', 'immortality', 'ai_overlord']);
    }
    return { skipEvent: y >= 2030 };
  });

  // 17. nuclear_deterrence_empire
  playScenario('nuclear_deterrence_empire', 'PAK', 9017, ({ y, st }) => {
    if (y === 2030) {
      st.pc = 10;
      switchPolicy(st, 'diploStance', 'wolf_diplomacy');
      st.hasNukes = true;
      st.military = 88;
      st.liberty = 28;
    }
  });

  // 18. diplomatic_grand_mediator
  playScenario('diplomatic_grand_mediator', 'NOR', 9018, ({ y, st }) => {
    if (y >= 2027) {
      st.pc = 10;
      if (st.policies.diploStance !== 'isolation') switchPolicy(st, 'diploStance', 'isolation');
      st.prestige = 90;
      st.stability = 75;
      st.military = 80;
      st.warsFought = 0;
      st.flags.delete('ever_at_war');
      st.techLevels = { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 };
      st.wonders.clear();
    }
    return { skipEvent: y >= 2030 };
  });

  // 19. green_ark_guardian
  playScenario('green_ark_guardian', 'CRI', 9019, ({ y, st }) => {
    if (y >= 2030) {
      st.ecology = 90;
      st.happiness = 72;
      st.economy = 65;
      st.prestige = 60;
      st.techLevels = { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 };
      st.wonders.clear();
    }
  });

  // 20. iou_perpetual
  playScenario('iou_perpetual', 'ARG', 9020, ({ y, st }) => {
    if (y >= 2028 && y <= 2046) {
      st.treasury = 0;
      st.cumulativeDebt = Math.max(st.cumulativeDebt, 220);
      st.pc = 10;
      st.prestige = Math.min(st.prestige, 50);
      st.ecology = Math.min(st.ecology, 55);
      st.techLevels = { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 };
      st.wonders.clear();
      if (st.policies.budgetFocus !== 'welfare') switchPolicy(st, 'budgetFocus', 'welfare');
    }
    return { skipEvent: y >= 2040 };
  });

  // 21. tax_haven_monarch
  playScenario('tax_haven_monarch', 'BHR', 9021, ({ y, st }) => {
    if (y === 2028) {
      st.pc = 10;
      switchPolicy(st, 'regimeTrack', 'monarchy');
      switchPolicy(st, 'budgetFocus', 'tax_haven');
    }
    if (y >= 2030) {
      st.happiness = 58;
      st.ecology = 55;
      st.prestige = 50;
      st.techLevels = { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 };
    }
  });

  // 22. financial_magician
  playScenario('financial_magician', 'CYP', 9022, ({ y, st }) => {
    if (y === 2028) {
      st.pc = 10;
      switchPolicy(st, 'regimeTrack', 'parliament');
      switchPolicy(st, 'budgetFocus', 'tax_haven');
    }
    if (y >= 2030) {
      st.treasury = 120;
      st.economy = 65;
      st.happiness = 58;
      st.ecology = 55;
      st.prestige = 50;
      st.techLevels = { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 };
    }
  });

  // 23. shadow_kleptocracy
  playScenario('shadow_kleptocracy', 'GIN', 9023, ({ y, st }) => {
    if (y >= 2028 && y <= 2040 && st.swissFund >= 3) {
      spendSwissFund(st, 3, 'targeted.kleptocracy');
    }
    if (y >= 2030) {
      st.swissFund = Math.max(st.swissFund, 140);
      st.prestige = 40;
      st.ecology = 45;
      st.bankruptCount = 0;
    }
  });

  // 24. cyber_dystopia_censor
  playScenario('cyber_dystopia_censor', 'BLR', 9024, ({ y, st }) => {
    if (y === 2028) {
      st.pc = 10;
      switchPolicy(st, 'regimeTrack', 'strongman');
    }
    if (y >= 2030) {
      st.liberty = 16;
      st.stability = 65;
      st.tech = 75;
      st.prestige = 40;
      st.ecology = 45;
      st.bankruptCount = 0;
      st.swissFund = 20;
    }
  });

  // 25. oligarch_shareholder_state
  playScenario('oligarch_shareholder_state', 'KAZ', 9025, ({ y, st }) => {
    if (y === 2028) {
      st.pc = 10;
      switchPolicy(st, 'regimeTrack', 'oligarchy');
    }
    if (y >= 2030) {
      st.economy = 68;
      st.happiness = 45;
      st.liberty = 45;
      st.prestige = 45;
      st.ecology = 45;
      st.bankruptCount = 0;
    }
  });

  // 26. commune_dreamer
  playScenario('commune_dreamer', 'CUB', 9026, ({ y, st }) => {
    if (y === 2028) {
      st.pc = 10;
      switchPolicy(st, 'regimeTrack', 'commune');
      switchPolicy(st, 'budgetFocus', 'welfare');
    }
    if (y >= 2030) {
      st.happiness = 65;
      st.liberty = 45;
      st.prestige = 50;
      st.ecology = 55;
      st.bankruptCount = 0;
      st.techLevels = { ai: 0, robotics: 0, biotech: 0, fusion: 0, space: 0, interstellar: 0 };
      st.wonders.clear();
    }
  });

  // 27. chill_island_watcher
  playScenario('chill_island_watcher', 'FJI', 9027, ({ y, st }) => {
    if (y >= 2028) {
      st.warsFought = 0;
      st.flags.delete('ever_at_war');
      st.tech = 55;
      st.bankruptCount = 0;
      st.happiness = 58;
      st.prestige = 55;
      st.ecology = 55;
      st.liberty = 55;
      st.pc = 10;
      if (st.policies.diploStance !== 'neutral') switchPolicy(st, 'diploStance', 'neutral');
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
    }
  });

  // 28. turbulent_survivor
  playScenario('turbulent_survivor', 'HTI', 9028, ({ y, st }) => {
    if (y >= 2030) {
      st.stability = 30;
      st.happiness = 32;
      st.liberty = 38;
      st.economy = 35;
      st.ecology = 40;
      st.prestige = 30;
      st.warsFought = 1;
      st.bankruptCount = 1;
    }
  });

  // 29. ordinary_century
  playScenario('ordinary_century', 'COL', 9029, ({ y, st }) => {
    if (y >= 2028) {
      st.warsFought = 1;
      st.bankruptCount = 0;
      st.stability = 55;
      st.happiness = 55;
      st.liberty = 55;
      st.economy = 55;
      st.ecology = 55;
      st.prestige = 55;
      st.tech = 60;
      st.swissFund = 20;
      st.pc = 10;
      if (st.policies.diploStance !== 'ally_bloc') switchPolicy(st, 'diploStance', 'ally_bloc');
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
      if (st.policies.budgetFocus !== 'balanced') switchPolicy(st, 'budgetFocus', 'balanced');
    }
  });

  return triggered;
}

function runLibertyAndSwissProbes() {
  const st = createCountryState('SGP', makeRng(5050));
  const world = createWorldState('SGP', makeRng(5051), { classroomMode: false });
  st.year = 2035;
  world.year = 2035;
  st.liberty = 15;
  st.happiness = 98;
  for (let i = 0; i < 3; i += 1) {
    stepCountryYear(st, { ...world.getWorldCtx('SGP'), year: 2036 + i });
  }
  const revoltActiveWithHighHappy = st.flags.has('underground_revolt_active');

  let revoltEventSeen = false;
  for (let i = 0; i < 40; i += 1) {
    const picked = pickYearlyEvents(st, world, makeRng(6000 + i));
    if (picked.majorEvent && (picked.majorEvent.requiresLowLiberty || picked.majorEvent.kind === 'underground_revolt')) {
      revoltEventSeen = true;
      break;
    }
  }

  const prevTreasury = st.treasury;
  const prevSwiss = st.swissFund;
  const prevLedger = st.secretLedger.length;
  const spendRes = spendSwissFund(st, 5, 'probe.covert');
  const swissIsolated = spendRes.ok
    && st.treasury === prevTreasury
    && st.swissFund === prevSwiss - 5
    && st.secretLedger.length === prevLedger + 1;

  return { revoltActiveWithHighHappy, revoltEventSeen, swissIsolated };
}

export function runHeadlessSuite() {
  const startTime = performance.now();

  // 1. 1000-game comprehensive random-strategy batch (with peers enabled on 100 games)
  const randomResults = [];
  const naturalEndings = new Set();
  for (let i = 0; i < 1000; i += 1) {
    const iso3 = COUNTRIES_193[i % COUNTRIES_193.length].iso3;
    const res = runSimulatedGame({
      iso3,
      seed: 10_000 + i,
      strategy: 'random',
      withPeers: i < 100,
    });
    randomResults.push(res);
    naturalEndings.add(res.endingId);
  }

  // 2. 800-game 4-strategy comparison (200 each, paired country pool & seeds)
  const strategies = ['tech', 'military', 'tax_haven', 'balanced'];
  const strategyResults = {};
  for (const strat of strategies) {
    strategyResults[strat] = [];
    for (let i = 0; i < 200; i += 1) {
      const iso3 = COUNTRIES_193[(i * 7) % COUNTRIES_193.length].iso3;
      const res = runSimulatedGame({
        iso3,
        seed: 20_000 + i,
        strategy: strat,
        withPeers: false,
      });
      strategyResults[strat].push(res);
    }
  }

  // 3. Small-nation comeback verification (initPop < 15M & initProsperityRank > 30)
  const smallDevelopingPool = COUNTRIES_193.filter((c) => {
    const tmp = createCountryState(c.iso3, makeRng(1));
    return c.init2000.pop < SMALL_NATION_POP_THRESHOLD && tmp.initProsperityRank > 30;
  });

  const smallDevRuns = [];
  for (let i = 0; i < 200; i += 1) {
    const c = smallDevelopingPool[i % smallDevelopingPool.length];
    const strat = DEV_STRATEGIES[i % DEV_STRATEGIES.length];
    smallDevRuns.push(runSimulatedGame({
      iso3: c.iso3,
      seed: 30_000 + i,
      strategy: strat,
      withPeers: false,
    }));
  }

  const smallExpSingRuns = [];
  for (let i = 0; i < 200; i += 1) {
    const c = smallDevelopingPool[i % smallDevelopingPool.length];
    const strat = i % 2 === 0 ? 'expansion' : 'tech';
    smallExpSingRuns.push(runSimulatedGame({
      iso3: c.iso3,
      seed: 40_000 + i,
      strategy: strat,
      withPeers: false,
    }));
  }

  // 4. 29 Targeted Ending Scripts
  const targetedMap = runTargetedEndingScripts();
  const missingTargeted = ENDINGS.map((e) => e.id).filter((id) => !targetedMap.has(id));

  // 5. Liberty & Swiss probes
  const probes = runLibertyAndSwissProbes();

  // Aggregate metrics across all runs
  const allRuns = [
    ...randomResults,
    ...strategies.flatMap((s) => strategyResults[s]),
    ...smallDevRuns,
    ...smallExpSingRuns,
  ];

  const totalNanErrors = allRuns.reduce((s, r) => s + r.nanErrors, 0);
  const totalMoodFailures = allRuns.reduce((s, r) => s + r.moodGridFailures, 0);
  const totalMoodChecks = allRuns.reduce((s, r) => s + r.moodChecks, 0);
  const totalOnceRepeats = allRuns.reduce((s, r) => s + r.onceRepeats, 0);
  const totalKindEvents = allRuns.reduce((s, r) => s + r.kindEventsTotal, 0);
  const totalKindUnder8 = allRuns.reduce((s, r) => s + r.kindRepeatsUnder8, 0);
  const totalSwissViolations = allRuns.reduce((s, r) => s + r.swissLeakViolations, 0);
  const totalSingViolations = allRuns.reduce((s, r) => s + r.singularityViolations, 0);
  const totalGdpCapViolations = allRuns.reduce((s, r) => s + r.gdpCapViolations, 0);
  const totalEra1Annex = allRuns.reduce((s, r) => s + r.era1AnnexViolations, 0);
  const totalPeerLockViolations = allRuns.reduce((s, r) => s + r.peerLockViolations, 0);
  const totalTop10Violations = allRuns.reduce((s, r) => s + r.top10ContourViolations, 0);

  const randomDeaths = randomResults.filter((r) => r.dead).length;
  const randomDeathRate = randomDeaths / randomResults.length;
  const randomBankrupts = randomResults.filter((r) => r.hadBankruptcy);
  const randomRecoveredBankrupts = randomBankrupts.filter((r) => r.recoveredAfterBankruptcy || !r.dead);

  const smallDevTop30Rate = smallDevRuns.filter((r) => !r.dead && r.prosperityRank <= 30).length / smallDevRuns.length;
  const smallExpTop20Rate = smallExpSingRuns.filter((r) => !r.dead && r.powerRank <= 20).length / smallExpSingRuns.length;

  const stratStats = {};
  for (const s of strategies) {
    const arr = strategyResults[s];
    const alive = arr.filter((r) => !r.dead);
    const pTop20 = alive.filter((r) => r.powerRank <= 20).length / arr.length;
    const prTop30 = alive.filter((r) => r.prosperityRank <= 30).length / arr.length;
    const topTier = alive.filter((r) => r.powerRank <= 20 || r.prosperityRank <= 30).length / arr.length;
    stratStats[s] = {
      aliveRate: alive.length / arr.length,
      powerTop20Rate: pTop20,
      prosperityTop30Rate: prTop30,
      topTierRate: topTier,
    };
  }

  const p20Sorted = strategies.map((s) => stratStats[s].powerTop20Rate).sort((a, b) => b - a);
  const pr30Sorted = strategies.map((s) => stratStats[s].prosperityTop30Rate).sort((a, b) => b - a);
  const p20Ratio = p20Sorted[1] > 0 ? p20Sorted[0] / p20Sorted[1] : Infinity;
  const pr30Ratio = pr30Sorted[1] > 0 ? pr30Sorted[0] / pr30Sorted[1] : Infinity;
  const minStratSuccess = Math.min(...strategies.map((s) => stratStats[s].topTierRate));

  const kindUnder8Ratio = totalKindEvents > 0 ? totalKindUnder8 / totalKindEvents : 0;
  const naturalCoverageRate = naturalEndings.size / ENDINGS.length;

  const gates = [
    {
      id: 1,
      name: 'Zero Exceptions / NaN / Mood 100-Grid',
      pass: totalNanErrors === 0 && totalMoodFailures === 0 && totalMoodChecks > 0,
      detail: `nanErrors=${totalNanErrors}, moodFailures=${totalMoodFailures}/${totalMoodChecks}`,
    },
    {
      id: 2,
      name: 'Random Early Death 10%-25% / 2000-2026 0% Annex / Bankruptcy Recovery',
      pass:
        randomDeathRate >= 0.10
        && randomDeathRate <= 0.25
        && totalEra1Annex === 0
        && randomBankrupts.length > 0
        && randomRecoveredBankrupts.length > 0,
      detail: `earlyDeath=${(randomDeathRate * 100).toFixed(2)}% (${randomDeaths}/1000), era1Annex=${totalEra1Annex}, bankruptRecovered=${randomRecoveredBankrupts.length}/${randomBankrupts.length}`,
    },
    {
      id: 3,
      name: 'Small-Nation Comeback (>30% ProspTop30, 2%-8% PowerTop20) & Top10 Contour',
      pass:
        smallDevTop30Rate > 0.30
        && smallExpTop20Rate >= 0.02
        && smallExpTop20Rate <= 0.08
        && totalTop10Violations === 0,
      detail: `smallPool=${smallDevelopingPool.length}, devProspTop30=${(smallDevTop30Rate * 100).toFixed(2)}%, expSingPowerTop20=${(smallExpTop20Rate * 100).toFixed(2)}%, top10ContourViolations=${totalTop10Violations}`,
    },
    {
      id: 4,
      name: 'Anti-Repetition (once=0, same-kind<8y <10%)',
      pass: totalOnceRepeats === 0 && kindUnder8Ratio < 0.10,
      detail: `onceRepeats=${totalOnceRepeats}, kind<8y=${(kindUnder8Ratio * 100).toFixed(2)}% (${totalKindUnder8}/${totalKindEvents})`,
    },
    {
      id: 5,
      name: 'Anti-Dominant Strategy (max/2nd <=1.5 on both, >=15% baseline)',
      pass: p20Ratio <= 1.5 && pr30Ratio <= 1.5 && minStratSuccess >= 0.15,
      detail: `powerTop20Ratio=${p20Ratio.toFixed(3)}, prospTop30Ratio=${pr30Ratio.toFixed(3)}, minTopTier=${(minStratSuccess * 100).toFixed(2)}%`,
    },
    {
      id: 6,
      name: 'Ending Coverage (Targeted 100% + Natural >=75%)',
      pass: missingTargeted.length === 0 && naturalCoverageRate >= 0.75,
      detail: `targeted=${targetedMap.size}/${ENDINGS.length} (missing: [${missingTargeted.join(', ')}]), natural=${naturalEndings.size}/${ENDINGS.length} (${(naturalCoverageRate * 100).toFixed(1)}%)`,
    },
    {
      id: 7,
      name: 'Black Money Isolation & Liberty <25 Redline',
      pass:
        totalSwissViolations === 0
        && probes.swissIsolated
        && probes.revoltActiveWithHighHappy
        && probes.revoltEventSeen,
      detail: `swissViolations=${totalSwissViolations}, probeSwiss=${probes.swissIsolated}, lowLibRevolt=${probes.revoltActiveWithHighHappy}, revoltEvent=${probes.revoltEventSeen}`,
    },
    {
      id: 8,
      name: 'Singularity <=1/track, GDP Cap <=1.6x, 2000-2026 Peer Lock ===0',
      pass: totalSingViolations === 0 && totalGdpCapViolations === 0 && totalPeerLockViolations === 0,
      detail: `singViolations=${totalSingViolations}, gdpCapViolations=${totalGdpCapViolations}, peerLockViolations=${totalPeerLockViolations}`,
    },
  ];

  const elapsedSec = ((performance.now() - startTime) / 1000).toFixed(2);
  const allPass = gates.every((g) => g.pass);

  return {
    allPass,
    elapsedSec,
    totalRuns: allRuns.length + targetedMap.size,
    gates,
    stratStats,
    naturalEndings: Array.from(naturalEndings).sort(),
    missingNaturalEndings: ENDINGS.map((e) => e.id).filter((id) => !naturalEndings.has(id)),
    randomDeathReasons: randomResults.reduce((acc, r) => {
      if (r.dead) acc[r.deathReason] = (acc[r.deathReason] || 0) + 1;
      return acc;
    }, {}),
  };
}

export function main() {
  const report = runHeadlessSuite();
  console.log(`\n=== World 2100 Headless Monte Carlo Gate Report (${report.totalRuns} runs, ${report.elapsedSec}s, classroomMode=false) ===`);
  for (const g of report.gates) {
    console.log(`[${g.pass ? 'PASS' : 'FAIL'}] Gate ${g.id} (${g.name}): ${g.detail}`);
  }
  console.log('\n--- 4-Strategy Breakdown (200 runs each) ---');
  for (const [strat, st] of Object.entries(report.stratStats)) {
    console.log(
      `  ${strat.padEnd(10)} | alive=${(st.aliveRate * 100).toFixed(1)}% | PowerTop20=${(st.powerTop20Rate * 100).toFixed(1)}% | ProspTop30=${(st.prosperityTop30Rate * 100).toFixed(1)}% | TopTier=${(st.topTierRate * 100).toFixed(1)}%`,
    );
  }
  console.log('\n--- Random Batch Death Reasons ---');
  console.log(JSON.stringify(report.randomDeathReasons));
  console.log(`Natural endings (${report.naturalEndings.length}/${ENDINGS.length}): ${report.naturalEndings.join(', ')}`);
  if (report.missingNaturalEndings.length > 0) {
    console.log(`Missing natural endings: ${report.missingNaturalEndings.join(', ')}`);
  }

  return report.allPass ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
