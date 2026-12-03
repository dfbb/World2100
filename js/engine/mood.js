/**
 * Official and public mood state machine (icons_moods.png 16-key contract + Hamilton 10x10 grid).
 * Strictly logic-only: all display text uses i18n reasonKey identifiers.
 */

import { ANNUAL_REVENUE_BASE, DEBT_BANKRUPTCY_RATIO, LIBERTY_REDLINE } from './sim.js';

export const MOOD_KEYS = Object.freeze([
  'happy',
  'ecstatic',
  'rich_smug',
  'calm',
  'slacking',
  'nervous',
  'confused',
  'clown',
  'angry',
  'riot',
  'sad',
  'crash_shock',
  'sick_mask',
  'radiation',
  'hyped_tech',
  'scheme',
]);

// Emotional spectrum order used to cluster the 10x10 public grid cleanly.
const PUBLIC_SPECTRUM = Object.freeze([
  { mood: 'ecstatic', reasonKey: 'mood.public.ecstatic', core: true },
  { mood: 'hyped_tech', reasonKey: 'mood.public.hyped_tech', core: true },
  { mood: 'happy', reasonKey: 'mood.public.happy', core: true },
  { mood: 'calm', reasonKey: 'mood.public.calm', core: true },
  { mood: 'slacking', reasonKey: 'mood.public.slacking', core: true },
  { mood: 'clown', reasonKey: 'mood.public.clown', core: true },
  { mood: 'nervous', reasonKey: 'mood.public.nervous', core: true },
  { mood: 'sick_mask', reasonKey: 'mood.public.sick_mask', core: false },
  { mood: 'crash_shock', reasonKey: 'mood.public.crash_shock', core: false },
  { mood: 'riot', reasonKey: 'mood.public.riot', core: true },
  { mood: 'radiation', reasonKey: 'mood.public.radiation', core: false },
]);

const SPECTRUM_INDEX = new Map(PUBLIC_SPECTRUM.map((entry, idx) => [entry.mood, idx]));

function num(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, num(val, min)));
}

function hasEntry(collection, key) {
  if (!collection) return false;
  if (typeof collection.has === 'function') return collection.has(key);
  if (Array.isArray(collection)) return collection.includes(key);
  return Boolean(collection[key]);
}

function extractMoodContext(st, worldCtx) {
  const safeSt = st && typeof st === 'object' ? st : {};
  const safeCtx = worldCtx && typeof worldCtx === 'object' ? worldCtx : {};
  const year = num(safeCtx.year ?? safeSt.year, 2000);
  const treasury = num(safeSt.treasury, 0);
  const cumulativeDebt = Math.max(0, num(safeSt.cumulativeDebt, 0));
  const debtRatio = cumulativeDebt / ANNUAL_REVENUE_BASE;
  const bankruptCount = Math.max(0, num(safeSt.bankruptCount, 0));
  const swissFund = Math.max(0, num(safeSt.swissFund, 0));
  const secretLedger = Array.isArray(safeSt.secretLedger) ? safeSt.secretLedger : [];
  const factions = safeSt.factions || {};
  const policies = safeSt.policies || {};
  const techLevels = safeSt.techLevels || {};
  const ultimatums = safeSt.activeUltimatums || {};

  const economy = clamp(safeSt.economy ?? 50, 0, 100);
  const happiness = clamp(safeSt.happiness ?? 50, 0, 100);
  const liberty = clamp(safeSt.liberty ?? 50, 0, 100);
  const stability = clamp(safeSt.stability ?? 50, 0, 100);
  const tech = clamp(safeSt.tech ?? 30, 0, 200);
  const military = clamp(safeSt.military ?? 40, 0, 100);
  const prestige = clamp(safeSt.prestige ?? 40, 0, 100);
  const ecology = clamp(safeSt.ecology ?? 50, 0, 100);

  const nuclearWinter = clamp(safeCtx.globalNuclearWinter ?? 0, 0, 100);
  const nuked = Boolean(safeCtx.nuked) || hasEntry(safeSt.flags, 'nuke_strike') || hasEntry(safeSt.flags, 'nuclear_war');
  const atWar = Boolean(safeCtx.atWar) || hasEntry(safeSt.flags, 'at_war') || hasEntry(safeSt.flags, 'war_losing');
  const warLosing = hasEntry(safeSt.flags, 'war_losing');
  const pandemic = Boolean(safeCtx.pandemic) || hasEntry(safeSt.flags, 'pandemic') || hasEntry(safeSt.flags, 'pandemic_active');
  const bankruptFlag = hasEntry(safeSt.flags, 'bankrupt');
  const bankrupt =
    bankruptFlag ||
    debtRatio > DEBT_BANKRUPTCY_RATIO ||
    (bankruptCount > 0 && debtRatio > 0.3 && treasury < 30);
  const imfRestructured = hasEntry(safeSt.flags, 'imf_restructured');
  const scandalRecent =
    hasEntry(safeSt.flags, 'scandal_exposed') ||
    (safeSt.lastScandalYear != null && Math.abs(year - num(safeSt.lastScandalYear, -999)) <= 2);

  const maxTechTrackLevel = Object.values(techLevels).reduce((m, v) => Math.max(m, num(v, 0)), 0);
  const techBreakthrough =
    tech >= 90 ||
    Boolean(safeSt.singularityTrack) ||
    num(safeSt.singularityMult, 1) > 1 ||
    maxTechTrackLevel >= 4 ||
    hasEntry(safeSt.flags, 'tech_breakthrough') ||
    hasEntry(safeSt.wonders, 'agi') ||
    hasEntry(safeSt.wonders, 'agi_dominance') ||
    hasEntry(safeSt.wonders, 'superhuman') ||
    hasEntry(safeSt.wonders, 'superhuman_legion') ||
    hasEntry(safeSt.wonders, 'ai_overlord') ||
    hasEntry(safeSt.wonders, 'immortality') ||
    hasEntry(safeSt.wonders, 'space_elevator') ||
    hasEntry(safeSt.wonders, 'star_ark');

  return {
    year,
    treasury,
    cumulativeDebt,
    debtRatio,
    bankruptCount,
    swissFund,
    secretLedgerCount: secretLedger.length,
    factions,
    policies,
    ultimatumCount: Object.keys(ultimatums).length,
    economy,
    happiness,
    liberty,
    stability,
    tech,
    military,
    prestige,
    ecology,
    nuclearWinter,
    nuked,
    atWar,
    warLosing,
    pandemic,
    bankruptFlag,
    bankrupt,
    imfRestructured,
    scandalRecent,
    techBreakthrough,
    protestVotes: hasEntry(safeSt.flags, 'protest_votes_active'),
    undergroundRevolt: hasEntry(safeSt.flags, 'underground_revolt_active'),
    sanctioned: hasEntry(safeSt.flags, 'sanctioned'),
    globalWorldWar: Boolean(safeCtx.globalWorldWar),
  };
}

function evalFinanceMood(ctx) {
  if (ctx.bankrupt) {
    if (ctx.bankruptFlag || ctx.debtRatio > 2.2 || ctx.treasury <= 10) {
      return { mood: 'crash_shock', reasonKey: 'mood.reason.finance.bankrupt_shock' };
    }
    return { mood: 'sad', reasonKey: 'mood.reason.finance.debt_distress' };
  }
  if (ctx.imfRestructured && ctx.treasury < 50) {
    return { mood: 'sad', reasonKey: 'mood.reason.finance.imf_austerity' };
  }
  if (ctx.debtRatio > 1.2 || ctx.treasury < 25) {
    return { mood: 'nervous', reasonKey: 'mood.reason.finance.fiscal_strain' };
  }
  if (ctx.treasury >= 140 && ctx.economy >= 70 && ctx.debtRatio < 0.5) {
    return { mood: 'rich_smug', reasonKey: 'mood.reason.finance.treasury_boom' };
  }
  if (ctx.economy >= 65 && ctx.treasury >= 95) {
    return { mood: 'happy', reasonKey: 'mood.reason.finance.steady_growth' };
  }
  if (ctx.economy < 35) {
    return { mood: 'sad', reasonKey: 'mood.reason.finance.recession' };
  }
  return { mood: 'calm', reasonKey: 'mood.reason.finance.balanced' };
}

function evalMilitaryMood(ctx) {
  if (ctx.nuclearWinter >= 30 || ctx.nuked) {
    return { mood: 'radiation', reasonKey: 'mood.reason.military.nuclear_alert' };
  }
  if (ctx.atWar) {
    return ctx.military >= 60 && !ctx.warLosing
      ? { mood: 'angry', reasonKey: 'mood.reason.military.war_footing' }
      : { mood: 'nervous', reasonKey: 'mood.reason.military.frontline_strain' };
  }
  if (num(ctx.factions.hawks, 50) < 25) {
    return { mood: 'angry', reasonKey: 'mood.reason.military.hawk_ultimatum' };
  }
  if (ctx.military >= 75 && ctx.stability >= 60) {
    return { mood: 'ecstatic', reasonKey: 'mood.reason.military.parade_pride' };
  }
  if (ctx.military < 25 || ctx.policies.budgetFocus === 'welfare') {
    return { mood: 'slacking', reasonKey: 'mood.reason.military.disarmed' };
  }
  return { mood: 'calm', reasonKey: 'mood.reason.military.garrison_ready' };
}

function evalTechMood(ctx) {
  if (ctx.techBreakthrough) {
    return { mood: 'hyped_tech', reasonKey: 'mood.reason.tech.breakthrough' };
  }
  if (ctx.nuclearWinter >= 40) {
    return { mood: 'radiation', reasonKey: 'mood.reason.tech.fallout_data' };
  }
  if (ctx.tech >= 65 || ctx.policies.budgetFocus === 'tech_gamble') {
    return { mood: 'ecstatic', reasonKey: 'mood.reason.tech.rd_surge' };
  }
  if (num(ctx.factions.scholars, 50) < 25 || num(ctx.factions.accel, 50) < 25) {
    return { mood: 'angry', reasonKey: 'mood.reason.tech.brain_drain' };
  }
  if (ctx.tech < 25) {
    return { mood: 'slacking', reasonKey: 'mood.reason.tech.underfunded' };
  }
  return { mood: 'calm', reasonKey: 'mood.reason.tech.steady_lab' };
}

function evalDiplomacyMood(ctx) {
  if (ctx.nuclearWinter >= 30 || ctx.globalWorldWar) {
    return { mood: 'crash_shock', reasonKey: 'mood.reason.diplomacy.global_collapse' };
  }
  if (ctx.sanctioned || ctx.scandalRecent) {
    return { mood: 'nervous', reasonKey: 'mood.reason.diplomacy.sanctions_heat' };
  }
  if (ctx.policies.diploStance === 'wolf_diplomacy') {
    return { mood: 'angry', reasonKey: 'mood.reason.diplomacy.wolf_rhetoric' };
  }
  if (ctx.policies.diploStance === 'isolation') {
    return { mood: 'slacking', reasonKey: 'mood.reason.diplomacy.closed_doors' };
  }
  if (ctx.prestige >= 75 && ctx.liberty >= 50) {
    return { mood: 'happy', reasonKey: 'mood.reason.diplomacy.summit_star' };
  }
  if (ctx.prestige < 30 || ctx.liberty < LIBERTY_REDLINE) {
    return { mood: 'clown', reasonKey: 'mood.reason.diplomacy.awkward_presser' };
  }
  return { mood: 'calm', reasonKey: 'mood.reason.diplomacy.protocol_ok' };
}

function evalInteriorMood(ctx) {
  if (ctx.pandemic) {
    return { mood: 'sick_mask', reasonKey: 'mood.reason.interior.pandemic_lockdown' };
  }
  if (ctx.undergroundRevolt || ctx.stability < 20 || ctx.ultimatumCount > 0) {
    return { mood: 'riot', reasonKey: 'mood.reason.interior.civil_unrest' };
  }
  if (ctx.liberty < LIBERTY_REDLINE) {
    return { mood: 'nervous', reasonKey: 'mood.reason.interior.surveillance_tension' };
  }
  if (ctx.protestVotes) {
    return { mood: 'confused', reasonKey: 'mood.reason.interior.protest_votes' };
  }
  if (ctx.ecology < 25) {
    return { mood: 'sick_mask', reasonKey: 'mood.reason.interior.smog_crisis' };
  }
  if (ctx.stability >= 75 && ctx.happiness >= 65) {
    return { mood: 'happy', reasonKey: 'mood.reason.interior.order_and_joy' };
  }
  return { mood: 'calm', reasonKey: 'mood.reason.interior.paperwork_normal' };
}

function evalBrokerMood(ctx) {
  if (ctx.scandalRecent || ctx.secretLedgerCount >= 3) {
    return { mood: 'nervous', reasonKey: 'mood.reason.broker.scandal_heat' };
  }
  if (ctx.swissFund >= 50) {
    return { mood: 'rich_smug', reasonKey: 'mood.reason.broker.offshore_flush' };
  }
  if (ctx.swissFund >= 30 || (ctx.policies.secretProject && ctx.policies.secretProject !== 'none')) {
    return { mood: 'scheme', reasonKey: 'mood.reason.broker.shadow_deals' };
  }
  if (ctx.swissFund < 5) {
    return { mood: 'sad', reasonKey: 'mood.reason.broker.empty_vault' };
  }
  return { mood: 'calm', reasonKey: 'mood.reason.broker.watching' };
}

/**
 * Compute mood and i18n reasonKey independently for all 6 cabinet officials.
 * @param {object} st - CountryState
 * @param {object} [worldCtx]
 * @returns {Record<'finance'|'military'|'tech'|'diplomacy'|'interior'|'broker', { mood: string, reasonKey: string }>}
 */
export function computeOfficialMoods(st, worldCtx = {}) {
  const ctx = extractMoodContext(st, worldCtx);
  return {
    finance: evalFinanceMood(ctx),
    military: evalMilitaryMood(ctx),
    tech: evalTechMood(ctx),
    diplomacy: evalDiplomacyMood(ctx),
    interior: evalInteriorMood(ctx),
    broker: evalBrokerMood(ctx),
  };
}

/**
 * Allocate exact integer percentages summing strictly to 100 via Hamilton's largest-remainder method.
 * @param {Array<{ mood: string, reasonKey: string, weight: number }>} entries
 * @returns {Array<{ mood: string, pct: number, reasonKey: string }>}
 */
function allocateHamilton(entries) {
  const totalWeight = entries.reduce((sum, item) => sum + Math.max(0, item.weight), 0);
  const safeTotal = totalWeight > 0 ? totalWeight : 1;

  const quotas = entries.map((item, idx) => {
    const w = totalWeight > 0 ? Math.max(0, item.weight) : (idx === 0 ? 1 : 0);
    const exact = (w / safeTotal) * 100;
    const base = Math.floor(exact);
    return {
      mood: item.mood,
      reasonKey: item.reasonKey,
      weight: w,
      idx,
      pct: base,
      remainder: exact - base,
    };
  });

  let assigned = quotas.reduce((sum, q) => sum + q.pct, 0);
  const byRemainderDesc = [...quotas].sort((a, b) => {
    if (Math.abs(b.remainder - a.remainder) > 1e-12) return b.remainder - a.remainder;
    if (b.weight !== a.weight) return b.weight - a.weight;
    return a.idx - b.idx;
  });

  let cursor = 0;
  while (assigned < 100 && byRemainderDesc.length > 0) {
    byRemainderDesc[cursor % byRemainderDesc.length].pct += 1;
    assigned += 1;
    cursor += 1;
  }
  while (assigned > 100 && byRemainderDesc.length > 0) {
    const target = quotas.reduce((best, q) => (q.pct > best.pct ? q : best), quotas[0]);
    if (target.pct <= 0) break;
    target.pct -= 1;
    assigned -= 1;
  }

  return quotas.map(({ mood, pct, reasonKey }) => ({ mood, pct, reasonKey }));
}

/**
 * Compute 6-8 public mood percentages (summing strictly to 100) and a clustered 10x10 grid.
 * @param {object} st - CountryState
 * @param {object} [worldCtx]
 * @returns {{ breakdown: Array<{ mood: string, pct: number, reasonKey: string }>, grid100: string[] }}
 */
export function computePublicMoodGrid(st, worldCtx = {}) {
  const ctx = extractMoodContext(st, worldCtx);

  const rawWeights = {
    ecstatic:
      Math.max(0, ctx.happiness - 45) * 0.65 +
      Math.max(0, ctx.prestige - 55) * 0.35 +
      (ctx.liberty >= 65 && ctx.economy >= 65 ? 8 : 0) +
      1,
    hyped_tech:
      Math.max(0, ctx.tech - 35) * 0.45 +
      (ctx.techBreakthrough ? 22 : 0) +
      (ctx.policies.budgetFocus === 'tech_gamble' ? 10 : 0) +
      1,
    happy:
      ctx.happiness * 0.45 +
      ctx.economy * 0.25 +
      ctx.liberty * 0.15 +
      2,
    calm:
      ctx.stability * 0.4 +
      ctx.ecology * 0.12 +
      10,
    slacking:
      Math.max(0, 70 - ctx.economy) * 0.25 +
      Math.max(0, 65 - ctx.liberty) * 0.18 +
      (ctx.protestVotes ? 6 : 0) +
      6,
    clown:
      (ctx.protestVotes ? 14 : 0) +
      Math.max(0, 45 - ctx.prestige) * 0.25 +
      (ctx.bankrupt && ctx.happiness > 60 ? 18 : 0) +
      (ctx.scandalRecent ? 10 : 0) +
      4,
    nervous:
      Math.max(0, 60 - ctx.stability) * 0.45 +
      Math.min(40, ctx.debtRatio * 14) +
      (ctx.atWar ? 18 : 0) +
      (ctx.liberty < LIBERTY_REDLINE ? 14 : 0) +
      4,
    riot:
      Math.max(0, 45 - ctx.stability) * 0.7 +
      Math.max(0, 45 - ctx.happiness) * 0.55 +
      (ctx.undergroundRevolt ? 22 : 0) +
      ctx.ultimatumCount * 10 +
      2,
    sick_mask:
      (ctx.pandemic ? 45 : 0) +
      (ctx.ecology < 25 ? (25 - ctx.ecology) * 1.1 : 0),
    crash_shock:
      (ctx.bankrupt ? 36 : 0) +
      (ctx.imfRestructured ? 12 : 0) +
      (ctx.debtRatio > 1.5 ? (ctx.debtRatio - 1.5) * 15 : 0),
    radiation:
      (ctx.nuclearWinter > 0 ? ctx.nuclearWinter * 0.9 + 12 : 0) +
      (ctx.nuked ? 60 : 0),
  };

  // Pick top 8 active moods (guaranteeing all 6-8 slots have positive weight), then sort by spectrum.
  const candidates = PUBLIC_SPECTRUM
    .map((entry) => ({
      mood: entry.mood,
      reasonKey: entry.reasonKey,
      weight: Math.max(0, num(rawWeights[entry.mood], 0)),
      core: entry.core,
    }))
    .filter((entry) => entry.weight > 0 || entry.core)
    .sort((a, b) => {
      if (b.weight !== a.weight) return b.weight - a.weight;
      return (SPECTRUM_INDEX.get(a.mood) ?? 0) - (SPECTRUM_INDEX.get(b.mood) ?? 0);
    })
    .slice(0, 8)
    .sort((a, b) => (SPECTRUM_INDEX.get(a.mood) ?? 0) - (SPECTRUM_INDEX.get(b.mood) ?? 0));

  const breakdown = allocateHamilton(candidates);
  const grid100 = [];
  for (const item of breakdown) {
    for (let i = 0; i < item.pct; i += 1) {
      grid100.push(item.mood);
    }
  }

  return { breakdown, grid100 };
}
