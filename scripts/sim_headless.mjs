import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeRng } from '../js/rng.js';
import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { histVal } from '../js/data/world_history.js';
import { ENDINGS, evaluateEnding } from '../js/data/endings.js';
import { SMALL_NATION_POP_THRESHOLD } from '../js/data/factions.js';
import { TECH_TRACKS, isTechTrackUnlocked } from '../js/data/techs.js';
import {
  createCountryState,
  stepCountryYear,
  switchPolicy,
  spendSwissFund,
  applyEffects,
  accelerateSecretProject,
} from '../js/engine/sim.js';
import {
  createWorldState,
  stepWorldYear,
  syncCountryStateIntoNation,
  applyPendingPeerSync,
  refreshRankings,
} from '../js/engine/world_sim.js';
import { createPeers, stepPeersYear } from '../js/engine/peers.js';
import {
  pickYearlyEvents,
  resolveEventOption,
  getAvailableOptions,
  applyAmbientLog,
} from '../js/engine/event_runner.js';
import { chooseAutoOption, autoMaintainPolicies } from '../js/engine/auto_agent.js';
import { computePublicMoodGrid } from '../js/engine/mood.js';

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
  let firstBankruptYear = null;
  let recoveredAfterBankruptcy = false;
  let majorEventCount = 0;

  const firedOnceSet = new Set();
  const lastKindYear = new Map();
  let deathYear = null;

  for (let targetYear = 2001; targetYear <= 2100; targetYear += 1) {
    const stepRng = makeRng((seed ^ Math.imul(targetYear, 2654435761)) >>> 0);

    autoMaintainPolicies(st, world, strategy, stepRng);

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

    // Track first bankruptcy year and genuine multi-year (>= 5y) recovery without same-turn tautology
    if (firstBankruptYear === null && st.bankruptCount > 0) {
      firstBankruptYear = targetYear;
    }
    if (
      firstBankruptYear !== null
      && firstBankruptYear <= 2095
      && targetYear >= firstBankruptYear + 5
      && !st.dead
      && st.treasury > 0
      && st.cumulativeDebt < 120
      && st.debtHighStreak === 0
    ) {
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

    // Pick and resolve yearly event + ambient logs
    const { majorEvent, logs = [] } = pickYearlyEvents(st, world, stepRng);
    for (const logEv of logs) {
      applyAmbientLog(st, logEv);
    }
    if (logs.length > 0 && pn) {
      syncCountryStateIntoNation(world, st, pn, true);
    }
    if (majorEvent) {
      if (majorEvent.kind !== 'reflect' && majorEvent.type !== 'reflect') {
        majorEventCount += 1;
      }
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

  // Final survival & recovery validation
  if (
    firstBankruptYear !== null
    && firstBankruptYear <= 2095
    && (st.dead || st.year < firstBankruptYear + 5)
  ) {
    recoveredAfterBankruptcy = false;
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
    firstBankruptYear,
    recoveredAfterBankruptcy,
    majorEventCount,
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

function tryUpgradeTrack(st, trackId, year, minReserve = 12) {
  if (!isTechTrackUnlocked(trackId, year)) return false;
  const track = TECH_TRACKS[trackId];
  const lvl = Number(st.techLevels?.[trackId] ?? 0);
  if (!track || lvl >= track.maxLevel) return false;
  const reqTech = track.minTechByLevel[lvl];
  const cost = track.treasuryCostByLevel[lvl];
  if (Number(st.tech ?? 0) >= reqTech && Number(st.treasury ?? 0) >= cost + minReserve) {
    applyEffects(st, { treasury: -cost, techTrack: { [trackId]: 1 } });
    return true;
  }
  return false;
}

function chooseScoredOption(ev, st, world, scorer, rng) {
  const opts = getAvailableOptions(st, world, ev);
  const enabled = opts.filter((o) => o.enabled);
  const pool = enabled.length > 0 ? enabled : opts;
  if (pool.length === 0) return null;
  let best = pool[0];
  let bestScore = -Infinity;
  for (const o of pool) {
    const eff = o.willFallback && o.fallbackOption
      ? {
          ...o.fallbackOption,
          key: o.key,
          strategyTag: o.fallbackOption.strategyTag ?? o.strategyTag,
        }
      : o;
    const s = scorer(eff, ev, st, world) + rng.float(0, 0.05);
    if (s > bestScore) {
      bestScore = s;
      best = o;
    }
  }
  return best;
}

function baseScoreOpt(o, ev, st, opts = {}) {
  const e = o.effects || {};
  let s = 0;
  if (opts.avoidWonders) {
    if (Array.isArray(o.addWonders) && o.addWonders.length > 0) s -= 200;
    if (o.claimSingularity) s -= 200;
    const sf = new Set(o.setFlags || []);
    if (sf.has('ai_overlord') || sf.has('immortality') || sf.has('space_elevator') || sf.has('star_ark')) s -= 200;
  }
  if (opts.avoidTechTracks && o.techLevels) {
    for (const [k, v] of Object.entries(o.techLevels)) {
      if (v > 0 && Number(st.techLevels?.[k] ?? 0) >= 3) s -= 200;
    }
  }
  if (opts.avoidLowTech && Number.isFinite(e.tech)) s -= e.tech * 3;
  if (opts.avoidHighEcology && Number.isFinite(e.ecology)) s -= e.ecology * 2.2;
  if (opts.avoidHighPrestige && Number.isFinite(e.prestige)) s -= e.prestige * 2.0;
  if (opts.avoidWar && (o.setFlags || []).includes('ever_at_war')) s -= 300;
  if (opts.avoidWar && /attack|strike|invade|war|escalat/i.test(o.key || '')) s -= 50;
  if (opts.avoidBankrupt && st.debtHighStreak >= 1 && Number.isFinite(o.cost?.treasury)) s -= o.cost.treasury * 5;
  if (opts.avoidBankrupt && Number.isFinite(e.cumulativeDebt)) s -= e.cumulativeDebt * 3;
  if (opts.weights) {
    for (const [k, w] of Object.entries(opts.weights)) {
      if (Number.isFinite(e[k])) s += e[k] * w;
    }
  }
  if (opts.preferKeys && opts.preferKeys.includes(o.key)) s += 500;
  if (opts.avoidSeaSave) {
    const sf = new Set(o.setFlags || []);
    if (sf.has('cloud_nation') || sf.has('digital_ark') || sf.has('super_seawall') || sf.has('floating_city')) s -= 500;
    if (o.key === 'wait_and_see') s += 500;
  } else if (st.seaLevelRisk) {
    const sf = new Set(o.setFlags || []);
    if (sf.has('cloud_nation') || sf.has('super_seawall') || sf.has('floating_city')) s += 80;
  }
  return s;
}

const TARGETED_SCENARIOS = [
  {
    id: 'nuked',
    countries: ['PRK', 'PAK', 'GBR', 'FRA', 'ISR'],
    maxSeeds: 120,
    maintain: (st, world, y) => {
      if (y >= 2020 && !st.hasNukes && st.policies.secretProject !== 'nuke') switchPolicy(st, 'secretProject', 'nuke');
      if (y >= 2026) {
        if (st.policies.diploStance !== 'expansion') switchPolicy(st, 'diploStance', 'expansion');
        if (st.policies.budgetFocus !== (st.military < 42 ? 'military' : 'welfare')) {
          switchPolicy(st, 'budgetFocus', st.military < 42 ? 'military' : 'welfare');
        }
      }
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      weights: { military: st.military < 42 ? 1.5 : -1.0, prestige: -1.5, stability: 0.5 },
    }) + (o.worldEffects?.doomsdayDelta > 0 ? 150 : 0) + (o.setHasNukes ? 250 : 0),
  },
  {
    id: 'submerged',
    countries: ['TUV', 'KIR', 'MDV'],
    maxSeeds: 8,
    maintain: (st) => {
      if (st.policies.diploStance !== 'isolation') switchPolicy(st, 'diploStance', 'isolation');
      if (st.policies.budgetFocus !== 'balanced') switchPolicy(st, 'budgetFocus', 'balanced');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidSeaSave: true,
      weights: { stability: 2.5, happiness: 1.0, treasury: 0.8 },
    }),
  },
  {
    id: 'annexed',
    countries: ['EST', 'MDA', 'GEO', 'MNE', 'ARM', 'KGZ', 'LVA', 'LTU'],
    maxSeeds: 60,
    maintain: (st, world, y) => {
      if (y >= 2026 && st.policies.diploStance !== 'expansion') switchPolicy(st, 'diploStance', 'expansion');
      switchPolicy(st, 'budgetFocus', (st.military < 36 && st.treasury > 20) ? 'military' : 'welfare');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      weights: { military: st.military < 36 ? 1.0 : -3.0, stability: 0.5, prestige: -1.5 },
    }),
  },
  {
    id: 'dissolved',
    countries: ['SSD', 'HTI', 'SOM'],
    maxSeeds: 10,
    maintain: (st) => {
      if (st.policies.diploStance !== 'isolation') switchPolicy(st, 'diploStance', 'isolation');
      if (st.policies.budgetFocus !== 'military') switchPolicy(st, 'budgetFocus', 'military');
      if (st.policies.regimeTrack !== 'strongman') switchPolicy(st, 'regimeTrack', 'strongman');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      weights: { stability: -3.0, liberty: -2.0, happiness: -2.0 },
    }),
  },
  {
    id: 'star_pioneer',
    countries: ['USA', 'CHN', 'KOR'],
    maxSeeds: 8,
    maintain: (st, world, y) => {
      if (st.policies.budgetFocus !== 'tech_gamble' && st.treasury > 20) switchPolicy(st, 'budgetFocus', 'tech_gamble');
      if (y >= 2020 && st.policies.regimeTrack !== 'technocracy') switchPolicy(st, 'regimeTrack', 'technocracy');
      if (y >= 2060) {
        tryUpgradeTrack(st, 'interstellar', y, 10);
        if (st.techLevels.interstellar >= 2 && !st.wonders.has('star_ark') && st.policies.secretProject !== 'star_ark') {
          switchPolicy(st, 'secretProject', 'star_ark');
        }
        if (st.policies.secretProject === 'star_ark') {
          accelerateSecretProject(st);
        }
      }
      tryUpgradeTrack(st, 'ai', y, 25);
      tryUpgradeTrack(st, 'fusion', y, 25);
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      weights: { tech: 3.0, economy: 1.5, stability: 1.0, treasury: 1.0 },
    }) + (o.techLevels?.interstellar ? 250 : 0) + ((o.addWonders || []).includes('star_ark') ? 500 : 0),
  },
  {
    id: 'superhuman_island',
    countries: ['BEL', 'CZE', 'PRT', 'SWE', 'GRC', 'AUT', 'HUN'],
    maxSeeds: 60,
    maintain: (st, world, y) => {
      const desiredBudget = st.stability < 42
        ? 'welfare'
        : (st.treasury > 18 ? 'tech_gamble' : 'balanced');
      if (st.policies.budgetFocus !== desiredBudget) {
        switchPolicy(st, 'budgetFocus', desiredBudget);
      }
      if (y >= 2015) {
        const desiredRegime = st.stability < 36 ? 'parliament' : 'technocracy';
        if (st.policies.regimeTrack !== desiredRegime) switchPolicy(st, 'regimeTrack', desiredRegime);
      }
      if (st.singularityTrack === 'superhuman' && st.policies.budgetFocus === 'tech_gamble' && st.tech >= 150) {
        switchPolicy(st, 'budgetFocus', 'industry');
      }
      tryUpgradeTrack(st, 'biotech', y, 4);
      tryUpgradeTrack(st, 'robotics', y, 4);
      if (st.techLevels.biotech >= 5 && st.techLevels.robotics >= 3) {
        tryUpgradeTrack(st, 'space', y, 12);
        tryUpgradeTrack(st, 'fusion', y, 12);
        if (st.techLevels.ai < 4) tryUpgradeTrack(st, 'ai', y, 14);
        if (st.techLevels.space >= 2 && !st.wonders.has('space_elevator') && st.policies.secretProject === 'none') {
          switchPolicy(st, 'secretProject', 'space_elevator');
        }
      }
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      preferKeys: ['awaken_superhuman_legion', 'crown_superhuman_ascension'],
      weights: { tech: 3.0, economy: 1.8, stability: st.stability < 45 ? 4.0 : 1.6, treasury: 0.9 },
    }) + (o.claimSingularity?.track === 'superhuman' ? 1200 : (o.claimSingularity ? -700 : 0))
      + ((o.addWonders || []).includes('star_ark') ? -900 : 0)
      + (o.techLevels?.interstellar ? -400 : 0)
      + (o.techLevels?.biotech ? 140 : 0) + (o.techLevels?.robotics ? 90 : 0),
  },
  {
    id: 'agi_hegemon',
    countries: ['USA', 'CHN', 'JPN', 'KOR'],
    maxSeeds: 15,
    maintain: (st, world, y) => {
      if (st.policies.budgetFocus !== (st.treasury > 25 ? 'tech_gamble' : 'balanced')) {
        switchPolicy(st, 'budgetFocus', st.treasury > 25 ? 'tech_gamble' : 'balanced');
      }
      if (y >= 2015 && st.policies.regimeTrack !== 'technocracy') switchPolicy(st, 'regimeTrack', 'technocracy');
      tryUpgradeTrack(st, 'ai', y, 8);
      tryUpgradeTrack(st, 'fusion', y, 8);
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      preferKeys: ['claim_agi_throne', 'ignite_late_agi_singularity'],
      weights: { tech: 3.0, economy: 1.5, stability: 1.2, treasury: 0.8 },
    }) + (o.claimSingularity?.track === 'agi' ? 900 : (o.claimSingularity ? -500 : 0))
      + (o.techLevels?.ai ? 120 : 0) + (o.techLevels?.fusion ? 80 : 0),
  },
  {
    id: 'cyber_deity',
    countries: ['JPN', 'KOR', 'FRA', 'ESP'],
    maxSeeds: 20,
    maintain: (st, world, y) => {
      if (st.policies.diploStance !== 'wolf_diplomacy') switchPolicy(st, 'diploStance', 'wolf_diplomacy');
      switchPolicy(st, 'budgetFocus', st.treasury > 25 ? 'tech_gamble' : 'welfare');
      tryUpgradeTrack(st, 'ai', y, 12);
      if (st.techLevels.ai >= 3 && !st.wonders.has('ai_overlord') && st.policies.secretProject === 'none') {
        switchPolicy(st, 'secretProject', 'ai_overlord');
      }
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidHighPrestige: true,
      avoidHighEcology: true,
      weights: { happiness: 3.0, tech: 1.8, stability: 1.2, liberty: st.liberty < 45 ? 2.5 : 0 },
    }) + ((o.addWonders || []).includes('ai_overlord') ? 400 : 0) + (o.claimSingularity ? -500 : 0),
  },
  {
    id: 'immortal_aristocracy',
    countries: ['FRA', 'ESP', 'ITA', 'JPN'],
    maxSeeds: 20,
    maintain: (st, world, y) => {
      if (st.policies.diploStance !== 'wolf_diplomacy') switchPolicy(st, 'diploStance', 'wolf_diplomacy');
      switchPolicy(st, 'budgetFocus', st.treasury > 30 ? 'welfare' : 'balanced');
      tryUpgradeTrack(st, 'biotech', y, 12);
      if (st.techLevels.biotech >= 2 && !st.wonders.has('immortality') && st.policies.secretProject === 'none') {
        switchPolicy(st, 'secretProject', 'immortality');
      }
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidHighPrestige: true,
      avoidHighEcology: true,
      weights: { le: 5.0, economy: 1.5, stability: 1.0, liberty: st.liberty < 45 ? 2.5 : 0, happiness: st.happiness >= 70 ? -1.5 : 0.5 },
    }) + ((o.addWonders || []).includes('immortality') ? 400 : 0)
      + ((o.addWonders || []).includes('ai_overlord') || (o.addWonders || []).includes('star_ark') || o.claimSingularity ? -500 : 0),
  },
  {
    id: 'orbital_ascension',
    countries: ['CAN', 'AUS', 'BRA', 'FRA'],
    maxSeeds: 25,
    maintain: (st, world, y) => {
      switchPolicy(st, 'budgetFocus', st.treasury > 30 ? 'tech_gamble' : 'balanced');
      const targetDiplo = st.prestige >= 74 ? 'wolf_diplomacy' : 'ally_bloc';
      if (st.policies.diploStance !== targetDiplo) switchPolicy(st, 'diploStance', targetDiplo);
      tryUpgradeTrack(st, 'space', y, 12);
      if (st.techLevels.space >= 2 && !st.wonders.has('space_elevator') && st.policies.secretProject === 'none') {
        switchPolicy(st, 'secretProject', 'space_elevator');
      }
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidHighEcology: true,
      weights: {
        prestige: st.prestige >= 74 ? -2.5 : 3.5,
        tech: 1.5,
        stability: st.stability < 48 ? 2.0 : (st.warsFought === 0 && !st.flags.has('ever_at_war') ? -0.6 : 1.0),
        liberty: st.liberty < 45 ? 2.0 : 0,
        le: -0.5,
      },
    }) + ((o.addWonders || []).includes('space_elevator') ? 400 : 0)
      + ((o.setFlags || []).includes('ever_at_war') ? 220 : 0)
      + ((o.addWonders || []).includes('ai_overlord') || (o.addWonders || []).includes('immortality') || (o.addWonders || []).includes('star_ark') || o.claimSingularity ? -500 : 0),
  },
  {
    id: 'fusion_utopia',
    countries: ['DEU', 'POL', 'MEX', 'BRA', 'KOR'],
    maxSeeds: 25,
    maintain: (st, world, y) => {
      if (st.policies.diploStance !== 'wolf_diplomacy') switchPolicy(st, 'diploStance', 'wolf_diplomacy');
      const targetBudget = st.tech < 98 && y >= 2040 && y < 2088
        ? 'tech_gamble'
        : (st.ecology >= 70 ? 'industry' : 'balanced');
      switchPolicy(st, 'budgetFocus', targetBudget);
      // Upgrade ai/space to Lv.2 so tech_gamble avoids research_bubble without preempting fusion_utopia or green_industrial_export
      if (y >= 2026 && (st.techLevels.ai ?? 0) < 2) {
        tryUpgradeTrack(st, 'ai', y, 14);
      }
      if (y >= 2034 && (st.techLevels.space ?? 0) < 2) {
        tryUpgradeTrack(st, 'space', y, 14);
      }
      if (y >= 2086 && (st.techLevels.fusion ?? 0) < 4) {
        tryUpgradeTrack(st, 'fusion', y, 4);
      }
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighPrestige: true,
      weights: {
        ecology: st.ecology >= 72 ? -5.0 : (st.ecology < 65 ? 3.5 : -1.0),
        economy: 2.5,
        tech: st.tech < 100 ? 2.0 : 0,
        happiness: st.happiness >= 58 ? -2.0 : 1.0,
        stability: st.stability < 50 ? 2.5 : 0.5,
        liberty: st.liberty < 45 ? 2.5 : 0,
      },
    }) + (o.techLevels?.fusion && (st.techLevels.fusion ?? 0) < 4 ? 250 : 0),
  },
  {
    id: 'mini_juggernaut',
    countries: ['LUX', 'ISL', 'BRN', 'BRB'],
    maxSeeds: 12,
    maintain: (st, world, y) => {
      if (st.policies.diploStance !== 'neutral') switchPolicy(st, 'diploStance', 'neutral');
      switchPolicy(st, 'budgetFocus', st.treasury > 30 ? 'tech_gamble' : 'tax_haven');
      if (y >= 2015 && st.policies.regimeTrack !== 'technocracy') switchPolicy(st, 'regimeTrack', 'technocracy');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      weights: { tech: 2.5, economy: 2.0, happiness: 2.0, le: 3.0, stability: 1.0 },
    }),
  },
  {
    id: 'cloud_republic',
    countries: ['BHS', 'KIR', 'TUV', 'MDV'],
    maxSeeds: 10,
    maintain: (st) => {
      if (st.policies.diploStance !== 'isolation') switchPolicy(st, 'diploStance', 'isolation');
      switchPolicy(st, 'budgetFocus', 'welfare');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      preferKeys: ['cloud_nation'],
      weights: { stability: 2.0, happiness: 1.0, tech: -0.5 },
    }),
  },
  {
    id: 'small_rich_paradise',
    countries: ['SGP', 'CHE', 'NOR', 'DNK', 'IRL'],
    maxSeeds: 10,
    maintain: (st, world, y) => {
      if (st.policies.diploStance !== 'neutral') switchPolicy(st, 'diploStance', 'neutral');
      switchPolicy(st, 'budgetFocus', st.treasury > 35 ? 'tech_gamble' : 'tax_haven');
      if (y >= 2015 && st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      weights: { happiness: 2.5, economy: 2.0, tech: 1.8, stability: 1.2 },
    }),
  },
  {
    id: 'iron_conqueror',
    countries: ['TUR', 'POL', 'BRA', 'IDN', 'IND'],
    maxSeeds: 15,
    maintain: (st, world, y) => {
      if (y >= 2026 && st.policies.diploStance !== 'expansion') switchPolicy(st, 'diploStance', 'expansion');
      switchPolicy(st, 'budgetFocus', st.treasury > 20 ? 'military' : 'industry');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      weights: { military: 3.0, economy: 1.5, tech: 1.2, stability: 1.5 },
    }),
  },
  {
    id: 'century_superpower',
    countries: ['CHN', 'USA', 'IND'],
    maxSeeds: 36,
    maintain: (st, world, y) => {
      if (st.policies.diploStance !== 'ally_bloc') switchPolicy(st, 'diploStance', 'ally_bloc');
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
      const desiredBudget = st.stability < 72
        ? 'balanced'
        : (st.treasury > 40 && st.tech < 90 ? 'tech_gamble' : 'industry');
      if (st.policies.budgetFocus !== desiredBudget) switchPolicy(st, 'budgetFocus', desiredBudget);
      tryUpgradeTrack(st, 'robotics', y, 10);
      if (st.techLevels.ai < 3) tryUpgradeTrack(st, 'ai', y, 12);
      if (st.techLevels.fusion < 3) tryUpgradeTrack(st, 'fusion', y, 12);
      if (st.techLevels.space < 3) tryUpgradeTrack(st, 'space', y, 12);
      if (st.techLevels.biotech < 3) tryUpgradeTrack(st, 'biotech', y, 12);
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidBankrupt: true,
      weights: { economy: 2.5, tech: 1.8, stability: st.stability < 78 ? 6.0 : 3.0, liberty: 1.6, happiness: 1.5, treasury: 1.2 },
    }),
  },
  {
    id: 'nuclear_deterrence_empire',
    countries: ['PAK', 'RUS', 'IND'],
    maxSeeds: 12,
    maintain: (st, world, y) => {
      if (y >= 2020 && !st.hasNukes && st.policies.secretProject !== 'nuke') switchPolicy(st, 'secretProject', 'nuke');
      if (st.policies.diploStance !== 'wolf_diplomacy') switchPolicy(st, 'diploStance', 'wolf_diplomacy');
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
      switchPolicy(st, 'budgetFocus', (st.treasury > 25 && st.cumulativeDebt < 110) ? 'military' : 'industry');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: st.ecology >= 72,
      weights: { military: 3.0, stability: 2.0, liberty: 1.0, economy: 1.0 },
    }) + (o.setHasNukes ? 250 : 0),
  },
  {
    id: 'diplomatic_grand_mediator',
    countries: ['CAN', 'ESP', 'AUS', 'ITA'],
    maxSeeds: 10,
    maintain: (st) => {
      if (st.policies.diploStance !== 'ally_bloc') switchPolicy(st, 'diploStance', 'ally_bloc');
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
      switchPolicy(st, 'budgetFocus', 'balanced');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidWar: true,
      weights: { prestige: 4.0, stability: 2.0, military: 0.6 },
    }),
  },
  {
    id: 'green_ark_guardian',
    countries: ['BRA', 'COL', 'ESP', 'CAN'],
    maxSeeds: 10,
    maintain: (st) => {
      if (st.policies.regimeTrack !== 'commune') switchPolicy(st, 'regimeTrack', 'commune');
      if (st.policies.diploStance !== 'wolf_diplomacy' && st.warsFought === 0 && st.prestige >= 70) {
        switchPolicy(st, 'diploStance', 'wolf_diplomacy');
      } else if (st.policies.diploStance !== 'ally_bloc' && st.warsFought > 0) {
        switchPolicy(st, 'diploStance', 'ally_bloc');
      }
      switchPolicy(st, 'budgetFocus', st.treasury < 25 ? 'balanced' : 'welfare');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighPrestige: st.prestige >= 72,
      weights: { ecology: 4.5, happiness: 1.8, economy: 1.5, stability: 1.0 },
    }),
  },
  {
    id: 'iou_perpetual',
    countries: ['ARG', 'VEN', 'EGY'],
    maxSeeds: 10,
    maintain: (st) => {
      if (st.bankruptCount < 3) {
        if (st.policies.regimeTrack !== 'commune') switchPolicy(st, 'regimeTrack', 'commune');
        switchPolicy(st, 'budgetFocus', 'welfare');
      } else {
        switchPolicy(st, 'budgetFocus', 'balanced');
      }
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      weights: {
        treasury: st.bankruptCount < 3 ? -3.0 : 2.0,
        cumulativeDebt: st.bankruptCount < 3 ? 3.0 : -1.0,
        stability: 1.5,
      },
    }),
  },
  {
    id: 'tax_haven_monarch',
    countries: ['MAR', 'THA', 'SAU', 'ESP'],
    maxSeeds: 10,
    maintain: (st) => {
      if (st.policies.regimeTrack !== 'monarchy') switchPolicy(st, 'regimeTrack', 'monarchy');
      if (st.policies.diploStance !== 'neutral') switchPolicy(st, 'diploStance', 'neutral');
      switchPolicy(st, 'budgetFocus', 'tax_haven');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      avoidBankrupt: true,
      weights: { economy: 1.5, stability: 1.5, swissFund: 2.0 },
    }),
  },
  {
    id: 'financial_magician',
    countries: ['MEX', 'POL', 'IDN', 'TUR'],
    maxSeeds: 10,
    maintain: (st) => {
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
      if (st.policies.diploStance !== 'neutral') switchPolicy(st, 'diploStance', 'neutral');
      switchPolicy(st, 'budgetFocus', 'tax_haven');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      avoidBankrupt: true,
      weights: { treasury: 3.0, economy: 2.5, stability: 1.2 },
    }),
  },
  {
    id: 'shadow_kleptocracy',
    countries: ['MEX', 'IND', 'NGA', 'BRA', 'IDN', 'TUR'],
    maxSeeds: 30,
    maintain: (st, world, y) => {
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
      if (st.policies.diploStance !== 'ally_bloc') switchPolicy(st, 'diploStance', 'ally_bloc');
      const needSwiss = y < 2082 && st.secretLedger.length < 6 && st.swissFund < 14;
      const desiredBudget = needSwiss ? 'tax_haven' : (st.stability < 36 ? 'balanced' : 'industry');
      if (st.policies.budgetFocus !== desiredBudget) switchPolicy(st, 'budgetFocus', desiredBudget);
      if (st.swissFund >= 4 && st.secretLedger.length < 6 && st.stability >= 28) {
        spendSwissFund(st, 2, 'targeted.shadow_kickback');
      }
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      avoidBankrupt: true,
      weights: { swissFund: 5.5, treasury: 1.6, stability: st.stability < 45 ? 4.0 : 2.2, liberty: 1.4 },
    }),
  },
  {
    id: 'cyber_dystopia_censor',
    countries: ['THA', 'EGY', 'SAU', 'TUR', 'UZB'],
    maxSeeds: 15,
    maintain: (st, world, y) => {
      if (y < 2085) {
        if (st.liberty < 28 && st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
        else if (st.liberty > 36 && st.policies.regimeTrack !== 'technocracy') switchPolicy(st, 'regimeTrack', 'technocracy');
      } else if (st.liberty >= 22 && st.policies.regimeTrack !== 'strongman') {
        switchPolicy(st, 'regimeTrack', 'strongman');
      } else if (st.liberty < 22 && st.policies.regimeTrack !== 'technocracy') {
        switchPolicy(st, 'regimeTrack', 'technocracy');
      }
      if (st.policies.diploStance !== 'wolf_diplomacy') switchPolicy(st, 'diploStance', 'wolf_diplomacy');
      switchPolicy(st, 'budgetFocus', st.ecology > 65 ? 'industry' : 'balanced');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      avoidBankrupt: true,
      weights: {
        liberty: st.year >= 2085 ? (st.liberty >= 20 ? -3.0 : 1.0) : (st.liberty < 28 ? 2.0 : -1.0),
        stability: 4.0,
        tech: 2.0,
        treasury: 1.5,
        swissFund: -1.5,
      },
    }),
  },
  {
    id: 'oligarch_shareholder_state',
    countries: ['ZAF', 'KAZ', 'UKR', 'PHL', 'COL', 'PER'],
    maxSeeds: 36,
    maintain: (st) => {
      if (st.policies.regimeTrack !== 'oligarchy') switchPolicy(st, 'regimeTrack', 'oligarchy');
      const desiredDiplo = (st.prestige >= 70 && st.warsFought === 0 && !st.flags.has('ever_at_war'))
        ? 'wolf_diplomacy'
        : 'ally_bloc';
      if (st.policies.diploStance !== desiredDiplo) switchPolicy(st, 'diploStance', desiredDiplo);
      const desiredBudget = st.stability < 38
        ? 'balanced'
        : (st.ecology < 32 ? 'balanced' : 'industry');
      if (st.policies.budgetFocus !== desiredBudget) switchPolicy(st, 'budgetFocus', desiredBudget);
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      avoidBankrupt: true,
      weights: {
        economy: 3.5,
        happiness: -3.2,
        liberty: st.liberty < 32 ? 4.0 : 1.5,
        stability: st.stability < 45 ? 4.5 : 2.0,
        swissFund: -2.0,
      },
    }),
  },
  {
    id: 'commune_dreamer',
    countries: ['VNM', 'DZA', 'ARG', 'PER'],
    maxSeeds: 12,
    maintain: (st, world, y) => {
      if (y < 2082) {
        if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
        if (st.policies.diploStance !== 'ally_bloc') switchPolicy(st, 'diploStance', 'ally_bloc');
        switchPolicy(st, 'budgetFocus', st.treasury < 220 ? 'industry' : 'welfare');
      } else {
        if (st.policies.regimeTrack !== 'commune') switchPolicy(st, 'regimeTrack', 'commune');
        if (st.policies.diploStance !== 'ally_bloc') switchPolicy(st, 'diploStance', 'ally_bloc');
        switchPolicy(st, 'budgetFocus', 'welfare');
      }
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      avoidBankrupt: true,
      weights: { happiness: 3.5, stability: 2.0, liberty: 1.2, treasury: 2.0, swissFund: -1.0 },
    }),
  },
  {
    id: 'chill_island_watcher',
    countries: ['ETH', 'TZA', 'MDG', 'NPL', 'UGA'],
    maxSeeds: 30,
    maintain: (st) => {
      if (st.policies.diploStance !== 'neutral') switchPolicy(st, 'diploStance', 'neutral');
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
      switchPolicy(st, 'budgetFocus', st.ecology >= 74 ? 'industry' : 'balanced');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidLowTech: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      avoidBankrupt: true,
      avoidWar: true,
      weights: {
        stability: 1.5,
        treasury: 1.5,
        liberty: 1.0,
        happiness: 0.5,
        prestige: st.prestige >= 68 ? -3.0 : 0,
        ecology: st.ecology >= 72 ? -3.0 : 0,
      },
    }),
  },
  {
    id: 'turbulent_survivor',
    countries: ['VEN', 'NGA', 'KAZ', 'ARG', 'COL'],
    maxSeeds: 15,
    maintain: (st) => {
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
      if (st.policies.diploStance !== 'isolation') switchPolicy(st, 'diploStance', 'isolation');
      const desiredBudget = st.bankruptCount === 0 ? 'welfare' : 'industry';
      if (st.policies.budgetFocus !== desiredBudget) switchPolicy(st, 'budgetFocus', desiredBudget);
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      avoidBankrupt: st.bankruptCount >= 1,
      weights: {
        treasury: st.bankruptCount === 0 ? -2.0 : 3.5,
        stability: st.bankruptCount >= 1 ? 3.5 : -0.5,
        happiness: -1.0,
        liberty: 1.5,
        prestige: -2.0,
        swissFund: -1.5,
      },
    }),
  },
  {
    id: 'ordinary_century',
    countries: ['COL', 'PER', 'IDN', 'PHL'],
    maxSeeds: 15,
    maintain: (st, world, y) => {
      if (st.policies.regimeTrack !== 'parliament') switchPolicy(st, 'regimeTrack', 'parliament');
      if (y >= 2026 && st.warsFought === 0 && !st.flags.has('ever_at_war')) {
        if (st.policies.diploStance !== 'wolf_diplomacy') switchPolicy(st, 'diploStance', 'wolf_diplomacy');
      } else if (st.policies.diploStance !== 'ally_bloc') {
        switchPolicy(st, 'diploStance', 'ally_bloc');
      }
      switchPolicy(st, 'budgetFocus', 'balanced');
    },
    scoreOpt: (o, ev, st) => baseScoreOpt(o, ev, st, {
      avoidWonders: true,
      avoidTechTracks: true,
      avoidHighEcology: true,
      avoidHighPrestige: true,
      avoidBankrupt: true,
      weights: {
        stability: st.stability < 50 ? 2.5 : -0.5,
        happiness: st.happiness < 50 ? 2.5 : -0.5,
        liberty: 1.5,
        treasury: 1.5,
        swissFund: -1.0,
      },
    }),
  },
];

function runTargetedEndingScripts() {
  const triggered = new Map();

  for (let idx = 0; idx < TARGETED_SCENARIOS.length; idx += 1) {
    const sc = TARGETED_SCENARIOS[idx];
    for (let s = 0; s < sc.maxSeeds; s += 1) {
      const iso3 = sc.countries[s % sc.countries.length];
      const seed = 91000 + idx * 100 + s;
      const rootRng = makeRng(seed);
      const world = createWorldState(iso3, makeRng(rootRng.int(1, 0x7FFFFFFF)), { classroomMode: false });
      const st = createCountryState(iso3, makeRng(rootRng.int(1, 0x7FFFFFFF)), { classroomMode: false });

      for (let targetYear = 2001; targetYear <= 2100 && !st.dead; targetYear += 1) {
        const stepRng = makeRng((seed ^ Math.imul(targetYear, 2654435761)) >>> 0);
        sc.maintain(st, world, targetYear, stepRng);
        stepCountryYear(st, { ...world.getWorldCtx(iso3), year: targetYear, rng: stepRng });
        stepWorldYear(world, st, null, stepRng);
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
        if (st.dead || targetYear >= 2100) break;

        const { majorEvent, logs = [] } = pickYearlyEvents(st, world, stepRng);
        for (const logEv of logs) {
          applyAmbientLog(st, logEv);
        }
        if (logs.length > 0 && pn) {
          syncCountryStateIntoNation(world, st, pn, true);
        }
        if (majorEvent?.options?.length) {
          const opt = chooseScoredOption(majorEvent, st, world, sc.scoreOpt, stepRng);
          resolveEventOption(st, world, majorEvent, opt?.key);
          if (pn) {
            syncCountryStateIntoNation(world, st, pn, true);
            refreshRankings(world);
            st.powerRank = world.powerRankMap[iso3] ?? st.powerRank;
            st.prosperityRank = world.prosperityRankMap[iso3] ?? st.prosperityRank;
          }
        }
      }

      const ending = evaluateEnding(st, world.getWorldCtx(iso3));
      if (ending.id === sc.id) {
        triggered.set(sc.id, { iso3, seed, year: st.year, attempts: s + 1 });
        break;
      }
    }
  }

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
  for (let i = 0; i < 60; i += 1) {
    const probeYear = 2039 + i;
    st.year = probeYear;
    world.year = probeYear;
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

  // 4. 29 Pure-Play Targeted Ending Scripts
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
  const eligibleBankrupts = randomResults.filter((r) => r.firstBankruptYear !== null && r.firstBankruptYear <= 2095);
  const recoveredBankrupts = eligibleBankrupts.filter((r) => r.recoveredAfterBankruptcy);
  const bankruptRecoveryRate = eligibleBankrupts.length > 0 ? recoveredBankrupts.length / eligibleBankrupts.length : 0;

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

  const survivedMajorCounts = allRuns
    .filter((r) => !r.dead)
    .map((r) => r.majorEventCount)
    .sort((a, b) => a - b);
  const quantile = (sorted, q) => {
    if (sorted.length === 0) return 0;
    const pos = (sorted.length - 1) * q;
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  };
  const survivedMajorMean = survivedMajorCounts.length > 0
    ? survivedMajorCounts.reduce((s, n) => s + n, 0) / survivedMajorCounts.length
    : 0;
  const survivedMajorP10 = quantile(survivedMajorCounts, 0.10);
  const survivedMajorP50 = quantile(survivedMajorCounts, 0.50);
  const survivedMajorP90 = quantile(survivedMajorCounts, 0.90);
  const gate9Pass = survivedMajorCounts.length > 0
    && survivedMajorMean >= 26
    && survivedMajorMean <= 36
    && survivedMajorP10 >= 20
    && survivedMajorP90 <= 44;

  const gates = [
    {
      id: 1,
      name: 'Zero Exceptions / NaN / Mood 100-Grid',
      pass: totalNanErrors === 0 && totalMoodFailures === 0 && totalMoodChecks > 0,
      detail: `nanErrors=${totalNanErrors}, moodFailures=${totalMoodFailures}/${totalMoodChecks}`,
    },
    {
      id: 2,
      name: 'Random Early Death 10%-25% / 2000-2026 0% Annex / Bankruptcy Recovery (>=5y)',
      pass:
        randomDeathRate >= 0.10
        && randomDeathRate <= 0.25
        && totalEra1Annex === 0
        && eligibleBankrupts.length > 0
        && bankruptRecoveryRate >= 0.50,
      detail: `earlyDeath=${(randomDeathRate * 100).toFixed(2)}% (${randomDeaths}/1000), era1Annex=${totalEra1Annex}, bankruptRecovered5y=${recoveredBankrupts.length}/${eligibleBankrupts.length} (${(bankruptRecoveryRate * 100).toFixed(1)}%)`,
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
      name: 'Ending Coverage (Genuine Targeted 100% + Natural >=75%)',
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
    {
      id: 9,
      name: 'Pacing Density (survived majorEvent mean 26-36, P10 >=20, P90 <=44)',
      pass: gate9Pass,
      detail: `n=${survivedMajorCounts.length}, mean=${survivedMajorMean.toFixed(2)}, p10=${survivedMajorP10.toFixed(1)}, p50=${survivedMajorP50.toFixed(1)}, p90=${survivedMajorP90.toFixed(1)}`,
    },
  ];

  const elapsedSec = ((performance.now() - startTime) / 1000).toFixed(2);
  const allPass = gates.every((g) => g.pass);

  return {
    allPass,
    elapsedSec,
    totalRuns: allRuns.length + targetedMap.size,
    gates,
    pacingStats: {
      survivedCount: survivedMajorCounts.length,
      mean: survivedMajorMean,
      p10: survivedMajorP10,
      p50: survivedMajorP50,
      p90: survivedMajorP90,
    },
    stratStats,
    naturalEndings: Array.from(naturalEndings).sort(),
    missingNaturalEndings: ENDINGS.map((e) => e.id).filter((id) => !naturalEndings.has(id)),
    randomDeathReasons: randomResults.reduce((acc, r) => {
      if (r.dead) acc[r.deathReason] = (acc[r.deathReason] || 0) + 1;
      return acc;
    }, {}),
    targetedAttempts: Object.fromEntries(Array.from(targetedMap.entries())),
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
