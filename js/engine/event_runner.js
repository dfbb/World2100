/**
 * Event scheduler, Era 1 actors/targets contextual adapter, cooldown/once enforcement,
 * classroomMode damping, boomerang story chains, and option resolver.
 * Strictly logic-only: zero display prose or hardcoded Chinese strings.
 */

import { makeRng } from '../rng.js';
import { ALL_EVENTS, EVENTS_BY_ID } from '../data/events/index.js';
import { SIM_BALANCE } from '../data/sim_design.js';
import { SINGULARITY_POWER_MULT } from '../data/techs.js';
import {
  EVENT_DELTA_SCALE,
  applyEffects,
  addInertia,
  spendSwissFund,
  recordHighlight,
} from './sim.js';
import { deriveCardMods, stepActiveProject } from './card_draft.js';
import { claimSingularityBonus } from './world_sim.js';

const WONDER_MAX_QUOTA = SIM_BALANCE.upkeep.WONDER_MAX_QUOTA;
const ERA3_YEAR = SIM_BALANCE.timeline.ERA3_YEAR;
const SINGULARITY_MIN_SCIENCE_CARDS = 4;

const SCALED_EFFECT_KEYS = new Set([
  'economy',
  'happiness',
  'liberty',
  'stability',
  'tech',
  'military',
  'prestige',
  'ecology',
  'army',
  'navy',
  'intel',
  'le',
  'treasury',
  'swissFund',
  'swiss',
  'cumulativeDebt',
]);

/**
 * Scale event option numeric deltas by EVENT_DELTA_SCALE.
 * Note: `gdpMul` and `popMul` in sim.js are already `(effectiveMul - 1)` additive fractional offsets
 * (applied as `1 + mul`), so multiplying directly scales `(mul - 1)` by EVENT_DELTA_SCALE.
 * Does NOT scale pc, factionDeltas, flags, onceFired, techTrack, death protections, or chains.
 */
function scaleEventDeltas(raw, scale = EVENT_DELTA_SCALE) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (SCALED_EFFECT_KEYS.has(k) && Number.isFinite(v)) {
      out[k] = Number((v * scale).toFixed(4));
    } else if ((k === 'gdpMul' || k === 'popMul') && Number.isFinite(v)) {
      out[k] = Number((v * scale).toFixed(6));
    } else {
      out[k] = v;
    }
  }
  return out;
}

const SEA_LEVEL_WARNING_YEARS = new Set([2035, 2050, 2062]);
const SEA_LEVEL_SURVIVAL_FLAGS = new Set([
  'cloud_nation',
  'digital_ark',
  'super_seawall',
  'floating_city',
]);

export const REGULAR_MAJOR_PROB_BY_GAP = Object.freeze({
  2: 0.18,
  3: 0.38,
  4: 0.62,
  5: 0.85,
  6: 1.0,
});
const ERA1_GLOBAL_EXACT_GAP2_PROB = 0.28;
const AMBIENT_MACRO_KEYS = Object.freeze([
  'economy',
  'happiness',
  'liberty',
  'stability',
  'tech',
  'military',
  'prestige',
  'ecology',
]);

function clampNum(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

function hasSetEntry(collection, item) {
  if (!collection) return false;
  if (collection instanceof Set) return collection.has(item);
  if (Array.isArray(collection)) return collection.includes(item);
  if (typeof collection === 'object') return Boolean(collection[item]);
  return false;
}

function ensureEventState(st) {
  if (!st || typeof st !== 'object') return;
  if (!(st.flags instanceof Set)) st.flags = new Set(Array.isArray(st.flags) ? st.flags : []);
  if (!(st.wonders instanceof Set)) st.wonders = new Set(Array.isArray(st.wonders) ? st.wonders : []);
  if (!(st.onceFired instanceof Set)) st.onceFired = new Set(Array.isArray(st.onceFired) ? st.onceFired : []);
  if (!st.eventCooldown || typeof st.eventCooldown !== 'object') st.eventCooldown = {};
  if (!st.kindCooldown || typeof st.kindCooldown !== 'object') st.kindCooldown = {};
  if (!Array.isArray(st.scheduledChains)) st.scheduledChains = [];
  if (!Array.isArray(st.historyLog)) st.historyLog = [];
  if (!Array.isArray(st.secretLedger)) st.secretLedger = [];
  if (!Array.isArray(st.inertiaQueue)) st.inertiaQueue = [];
  if (!Number.isFinite(st.lastMajorEventYear)) st.lastMajorEventYear = 1997;
  if (!Number.isFinite(st.majorEventCount)) st.majorEventCount = 0;
  if (!Number.isFinite(st.lastUltimatumPopupYear)) st.lastUltimatumPopupYear = 1990;
}

function getEra(year) {
  if (year < 2026) return 1;
  if (year < 2060) return 2;
  return 3;
}

function resolveRng(st, year, rng) {
  if (rng && typeof rng.weighted === 'function' && typeof rng.pick === 'function') {
    return rng;
  }
  const seed = ((Number(st?.rngSeed ?? 1)) ^ Math.imul(year + 17, 2654435761)) >>> 0;
  return makeRng(seed);
}

/**
 * Identify nuclear war / extreme state-collapse events damped by classroomMode.
 * @param {object} ev
 * @returns {boolean}
 */
export function isNuclearOrCollapseEvent(ev) {
  if (!ev || typeof ev !== 'object') return false;
  if (ev.isNuclearOrCollapse === true) return true;
  if (ev.subtype === 'nuke' || ev.subtype === 'worldwar' || ev.subtype === 'collapse') return true;
  if (ev.fxKey === 'explosions/nuke') return true;
  const tag = `${ev.id || ''} ${ev.kind || ''}`;
  if (ev.category === 'war' && /(nuke|nuclear|worldwar|atomic|doomsday)/i.test(tag)) return true;
  return /(collapse|civil_war|dissolve|nuclear_war|nuke_strike)/i.test(tag);
}

function isNuclearHighlightEvent(ev) {
  if (!ev || typeof ev !== 'object') return false;
  if (ev.subtype === 'nuke' || ev.fxKey === 'explosions/nuke') return true;
  const idStr = String(ev.id || '');
  if (idStr.includes('nuke')) return true;
  return ev.category === 'war' && isNuclearOrCollapseEvent(ev) && /(nuke|nuclear|atomic)/i.test(`${idStr} ${ev.kind || ''}`);
}

function countWonders(collection) {
  if (collection instanceof Set) return collection.size;
  if (Array.isArray(collection)) return collection.length;
  return 0;
}

function recordEventHighlights(st, ev, year, { optionKey = null, addedWonder = false, newSingularity = null, hasOptions = false } = {}) {
  let recordedSpecial = false;
  if (newSingularity) {
    recordHighlight(st, { year, kind: 'singularity', track: newSingularity });
    recordedSpecial = true;
  }
  if (addedWonder) {
    recordHighlight(st, { year, kind: 'wonder', eventId: ev.id });
    recordedSpecial = true;
  }
  if (isNuclearHighlightEvent(ev)) {
    recordHighlight(st, { year, kind: 'nuke', eventId: ev.id });
    recordedSpecial = true;
  } else if (ev.category === 'war') {
    recordHighlight(st, { year, kind: 'war', eventId: ev.id });
    recordedSpecial = true;
  } else if (ev.type === 'ultimatum') {
    recordHighlight(st, { year, kind: 'crisis', eventId: ev.id });
    recordedSpecial = true;
  }
  if (
    !recordedSpecial
    && hasOptions
    && (ev.type === 'chain' || ev.era === 1 || Number(ev.weight ?? 1) >= 2 || Boolean(ev.once))
  ) {
    recordHighlight(st, { year, kind: 'choice', eventId: ev.id, optionKey });
  }
}

/**
 * Compute dynamic selection weight for an eligible event.
 * - Same kind within < 8 years: 0.1x penalty
 * - classroomMode nuclear/collapse events: <= 0.1 weight
 * - Contextual boosts for Era 1 actors/targets, low liberty, ultimatums, country/culture flavor
 * @param {object} ev
 * @param {object} st
 * @param {object} [world]
 * @returns {number}
 */
export function computeEventWeight(ev, st, world = {}) {
  if (!ev || typeof ev !== 'object') return 0;
  const baseWeight = Number(ev.weight ?? 1);
  if (!Number.isFinite(baseWeight) || baseWeight <= 0) return 0;

  const year = Number(st?.year ?? world?.year ?? 2000);
  let w = baseWeight;

  if (ev.kind && st?.kindCooldown && Object.hasOwn(st.kindCooldown, ev.kind)) {
    const lastYear = Number(st.kindCooldown[ev.kind]);
    if (Number.isFinite(lastYear) && year - lastYear >= 0 && year - lastYear < 8) {
      w *= 0.1;
    }
  }

  const classroom = Boolean(st?.classroomMode || world?.classroomMode);
  if (classroom && isNuclearOrCollapseEvent(ev)) {
    return Math.min(0.1, Math.max(0.01, Math.round(w * 200) / 10000));
  }

  const iso3 = st?.iso3;
  if (ev.era === 1 && iso3) {
    const isActor = Array.isArray(ev.actors) && ev.actors.includes(iso3);
    const isTarget = Array.isArray(ev.targets) && ev.targets.includes(iso3);
    const exactYear = ev.minYear === year && ev.maxYear === year;
    if (isActor || isTarget) {
      w *= exactYear ? 120 : 12;
    } else if (exactYear) {
      w *= 5;
    }
  }

  if (Number(st?.liberty ?? 50) < 25 && (ev.requiresLowLiberty || ev.kind === 'underground_revolt')) {
    w *= 4.5;
  }

  if (ev.type === 'ultimatum' && st?.activeUltimatums && Object.keys(st.activeUltimatums).length > 0) {
    w *= 3.0;
  }

  if (ev.countryIso3 && ev.countryIso3 === iso3) {
    w *= 2.8;
  } else if (Array.isArray(ev.countries) && iso3 && ev.countries.includes(iso3)) {
    w *= 2.4;
  }

  if (ev.cultureTag && ev.cultureTag === st?.culture) {
    w *= 1.8;
  }

  return Math.round(w * 1e6) / 1e6;
}

/**
 * Check whether an event can legally trigger for CountryState & WorldState.
 * @param {object} ev
 * @param {object} st
 * @param {object} [world]
 * @param {{ allowChainOnly?: boolean, allowForcedYear?: boolean }} [opts]
 * @returns {boolean}
 */
export function isEventEligible(ev, st, world = {}, opts = {}) {
  if (!ev || !st) return false;
  const year = Number(st.year ?? world?.year ?? 2000);
  const era = getEra(year);

  if (ev.chainOnly && !opts.allowChainOnly) return false;
  if (ev.forceOnYear != null && !opts.allowForcedYear && year !== ev.forceOnYear) return false;
  if (ev.once && hasSetEntry(st.onceFired, ev.id)) return false;

  const cooldownUntil = Number(st.eventCooldown?.[ev.id] ?? 0);
  if (Number.isFinite(cooldownUntil) && year < cooldownUntil) return false;

  if (Array.isArray(ev.eras)) {
    if (!ev.eras.includes(era)) return false;
  } else if (ev.era != null && ev.era !== era) {
    return false;
  }

  if (ev.minYear != null && year < ev.minYear) return false;
  if (ev.maxYear != null && year > ev.maxYear) return false;

  if (typeof ev.cond === 'function') {
    try {
      if (!ev.cond(st, world)) return false;
    } catch {
      return false;
    }
  }
  return true;
}

/**
 * Adapt an Era 1 historical event to the player's role (actor / target / external shock).
 * Returns a shallow clone so static definitions are never mutated.
 * @param {object} ev
 * @param {object} st
 * @returns {object}
 */
export function adaptHistoricalEvent(ev, st) {
  if (!ev || ev.era !== 1) return ev;
  const iso3 = st?.iso3;
  const isActor = Array.isArray(ev.actors) && iso3 && ev.actors.includes(iso3);
  const isTarget = Array.isArray(ev.targets) && iso3 && ev.targets.includes(iso3);

  if (isActor) {
    return {
      ...ev,
      type: 'choice',
      presentation: 'newspaper',
      roleMode: 'actor',
      options: ev.actorOptions || ev.options || [],
    };
  }
  if (isTarget) {
    return {
      ...ev,
      type: ev.targetType || 'choice',
      presentation: 'newspaper',
      roleMode: 'target',
      dynamicTargetBranch: true,
      options: ev.targetOptions || ev.options || [],
    };
  }
  return {
    ...ev,
    type: ev.externalType || ev.type || 'choice',
    roleMode: 'external',
    isExternalShock: true,
    options: ev.externalOptions || ev.options || [],
  };
}

function hasFallbackOption(opt) {
  const fb = opt?.fallbackOption;
  if (typeof fb === 'string') return fb.trim().length > 0;
  return Boolean(fb && typeof fb === 'object');
}

function readNonNegCost(raw) {
  const n = Number(raw ?? 0);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Return annotated options for UI / auto_agent consumption.
 * @param {object} st
 * @param {object} world
 * @param {object} ev
 * @returns {Array<object>}
 */
export function getAvailableOptions(st, world, ev) {
  const opts = Array.isArray(ev?.options) ? ev.options : [];
  return opts.map((opt) => {
    const condPassed = typeof opt.cond === 'function' ? Boolean(opt.cond(st, world)) : true;
    const pcCost = readNonNegCost(opt.cost?.pc);
    const swissCost = readNonNegCost(opt.cost?.swissFund);
    const pcOk = pcCost <= 0 || Number(st?.pc ?? 0) >= pcCost;
    const swissOk = swissCost <= 0 || Number(st?.swissFund ?? 0) >= swissCost;
    const canAfford = pcOk && swissOk;
    const enabledViaPrimary = condPassed && canAfford;
    const willFallback = !enabledViaPrimary && hasFallbackOption(opt);
    let fallbackReason = null;
    if (willFallback) {
      if (!condPassed) fallbackReason = 'cond';
      else if (!pcOk) fallbackReason = 'pc';
      else if (!swissOk) fallbackReason = 'swissFund';
    }
    return {
      ...opt,
      condPassed,
      willFallback,
      fallbackReason,
      canAfford,
      enabled: enabledViaPrimary || willFallback,
    };
  });
}

/**
 * Build i18n lookup keys for the 3 media perspectives of an event.
 * @param {object} st
 * @param {object} world
 * @param {object|null} ev
 * @param {object} [rng]
 * @returns {{ state: string, market: string, tabloid: string }}
 */
export function pickMediaKeys(st, world, ev, rng) {
  void st;
  void world;
  void rng;
  const id = ev?.id;
  if (!id) {
    return {
      state: 'media.ambient.state',
      market: 'media.ambient.market',
      tabloid: 'media.ambient.tabloid',
    };
  }
  return {
    state: `${id}.media.state`,
    market: `${id}.media.market`,
    tabloid: `${id}.media.tabloid`,
  };
}

function recordEventFired(st, ev, year) {
  if (!st || !ev) return;
  if (ev.once) st.onceFired.add(ev.id);
  const cd = Number(ev.cooldown ?? 6);
  if (Number.isFinite(cd) && cd > 0) {
    st.eventCooldown[ev.id] = year + cd;
  }
  if (ev.kind) {
    st.kindCooldown[ev.kind] = year;
  }
}

function pickWeightedEvent(pool, st, world, rng) {
  if (!pool.length) return null;
  const weights = pool.map((ev) => computeEventWeight(ev, st, world));
  const idx = rng.weighted(weights);
  return pool[idx] || pool[0];
}

function sortByWeightDesc(pool, st, world) {
  return pool
    .map((ev, idx) => ({ ev, idx, w: computeEventWeight(ev, st, world) }))
    .sort((a, b) => (b.w - a.w) || (a.idx - b.idx))
    .map((item) => item.ev);
}

/**
 * Apply passive micro-effects from an ambient ticker/log event.
 * Clamps the 8 macro metrics to [-2, +2], treasury to [-6, +6], and le to [-1, +1].
 * @param {object} st
 * @param {object} ev
 * @returns {{ deltas: Record<string, number> }}
 */
export function applyAmbientLog(st, ev) {
  if (!st || !ev || typeof ev !== 'object') return { deltas: {} };
  const raw = ev.ambientEffects || ev.options?.[0]?.effects;
  if (!raw || typeof raw !== 'object') return { deltas: {} };

  const deltas = {};
  for (const key of AMBIENT_MACRO_KEYS) {
    if (!Object.hasOwn(raw, key)) continue;
    const val = raw[key];
    if (Number.isFinite(val) && val !== 0) {
      const c = clampNum(val, -2, 2);
      if (c !== 0) deltas[key] = c;
    }
  }
  const extraBounds = [['treasury', -6, 6], ['le', -1, 1]];
  for (const [key, lo, hi] of extraBounds) {
    if (!Object.hasOwn(raw, key)) continue;
    const val = raw[key];
    if (Number.isFinite(val) && val !== 0) {
      const c = clampNum(val, lo, hi);
      if (c !== 0) deltas[key] = c;
    }
  }
  if (Object.keys(deltas).length > 0) {
    applyEffects(st, deltas);
  }
  return { deltas };
}

const POOL_INDEX_CACHE = new WeakMap();
const ALL_ERA_NUMS = Object.freeze([1, 2, 3]);

function createEraBucket() {
  return {
    majorGlobal: [],
    majorByCulture: Object.create(null),
    majorByResource: Object.create(null),
    majorByCountry: Object.create(null),
    logGlobal: [],
    logByCulture: Object.create(null),
    logByResource: Object.create(null),
    logByCountry: Object.create(null),
  };
}

function pushBucketMap(map, key, ev) {
  let list = map[key];
  if (!list) {
    list = [];
    map[key] = list;
  }
  list.push(ev);
}

function resolveEventEras(ev) {
  if (Array.isArray(ev.eras)) {
    const out = [];
    for (let i = 0; i < ev.eras.length; i += 1) {
      const e = ev.eras[i];
      if ((e === 1 || e === 2 || e === 3) && !out.includes(e)) {
        out.push(e);
      }
    }
    return out;
  }
  if (ev.era === 1 || ev.era === 2 || ev.era === 3) return [ev.era];
  if (ev.era == null) return ALL_ERA_NUMS;
  return [];
}

function insertEventIntoBucket(bucket, ev) {
  if (ev.chainOnly) return;
  const isMajor = ev.presentation === 'newspaper' || ev.type !== 'log';
  const isLog = ev.type === 'log' || ev.presentation === 'ticker';
  if (!isMajor && !isLog) return;

  if ((ev.packType === 'country' || ev.strictCountry === true) && typeof ev.countryIso3 === 'string' && ev.countryIso3) {
    if (isMajor) pushBucketMap(bucket.majorByCountry, ev.countryIso3, ev);
    if (isLog) pushBucketMap(bucket.logByCountry, ev.countryIso3, ev);
    return;
  }

  if (ev.packType === 'culture' || ev.strictCulture === true) {
    const cKey = typeof ev.cultureTag === 'string' && ev.cultureTag ? ev.cultureTag : ev.packId;
    if (typeof cKey === 'string' && cKey) {
      if (isMajor) pushBucketMap(bucket.majorByCulture, cKey, ev);
      if (isLog) pushBucketMap(bucket.logByCulture, cKey, ev);
      return;
    }
  }

  if (ev.packType === 'resource' || ev.strictResource === true) {
    const rawReq = ev.resourceReq ?? ev.packId;
    if (Array.isArray(rawReq) && rawReq.length > 0) {
      const seenTags = new Set();
      let inserted = false;
      for (let i = 0; i < rawReq.length; i += 1) {
        const tag = rawReq[i];
        if (typeof tag !== 'string' || !tag || seenTags.has(tag)) continue;
        seenTags.add(tag);
        if (isMajor) pushBucketMap(bucket.majorByResource, tag, ev);
        if (isLog) pushBucketMap(bucket.logByResource, tag, ev);
        inserted = true;
      }
      if (inserted) return;
    } else if (typeof rawReq === 'string' && rawReq) {
      if (isMajor) pushBucketMap(bucket.majorByResource, rawReq, ev);
      if (isLog) pushBucketMap(bucket.logByResource, rawReq, ev);
      return;
    }
  }

  if (isMajor) bucket.majorGlobal.push(ev);
  if (isLog) bucket.logGlobal.push(ev);
}

/**
 * Return (and WeakMap-cache) a pre-bucketed era/culture/resource/country index for `eventPool`.
 * Guards against in-place array length mutations and keeps legacy non-strict events in global buckets.
 * @param {Array<object>} eventPool
 * @returns {{ length: number, eras: Record<1|2|3, object> }}
 */
export function getPoolIndex(eventPool) {
  if (!Array.isArray(eventPool)) {
    return {
      length: 0,
      eras: { 1: createEraBucket(), 2: createEraBucket(), 3: createEraBucket() },
    };
  }
  const cached = POOL_INDEX_CACHE.get(eventPool);
  if (cached && cached.length === eventPool.length) {
    return cached;
  }
  const eras = { 1: createEraBucket(), 2: createEraBucket(), 3: createEraBucket() };
  for (let i = 0; i < eventPool.length; i += 1) {
    const ev = eventPool[i];
    if (!ev || typeof ev !== 'object') continue;
    const evEras = resolveEventEras(ev);
    for (let j = 0; j < evEras.length; j += 1) {
      insertEventIntoBucket(eras[evEras[j]], ev);
    }
  }
  const index = { length: eventPool.length, eras };
  POOL_INDEX_CACHE.set(eventPool, index);
  return index;
}

function forEachBucketCandidate(globalList, byCountry, byCulture, byResource, st, visit) {
  for (let i = 0; i < globalList.length; i += 1) {
    visit(globalList[i]);
  }
  const iso3 = st.iso3;
  if (iso3) {
    const cList = byCountry[iso3];
    if (cList) {
      for (let i = 0; i < cList.length; i += 1) visit(cList[i]);
    }
  }
  const culture = st.culture;
  if (culture) {
    const culList = byCulture[culture];
    if (culList) {
      for (let i = 0; i < culList.length; i += 1) visit(culList[i]);
    }
  }
  const resTags = st.resourceTag;
  if (Array.isArray(resTags) && resTags.length > 0) {
    if (resTags.length === 1) {
      const rList = byResource[resTags[0]];
      if (rList) {
        for (let i = 0; i < rList.length; i += 1) visit(rList[i]);
      }
    } else {
      const seenRes = new Set();
      for (let t = 0; t < resTags.length; t += 1) {
        const rList = byResource[resTags[t]];
        if (!rList) continue;
        for (let i = 0; i < rList.length; i += 1) {
          const ev = rList[i];
          const dedupKey = ev.id ?? ev;
          if (seenRes.has(dedupKey)) continue;
          seenRes.add(dedupKey);
          visit(ev);
        }
      }
    }
  }
}

/**
 * Select this year's major event (using the one-in-8b pacing gate), non-blocking Era 1
 * worldHeadlines, and lightweight ambient ticker logs (0-1 on major years, 1-2 on quiet years).
 * @param {object} st
 * @param {object} [world]
 * @param {object} [rng]
 * @param {Array<object>} [eventPool]
 * @param {{ forceMajor?: boolean }} [opts]
 * @returns {{ majorEvent: object | null, logs: Array<object>, worldHeadlines: Array<object>, mediaKeys: { state: string, market: string, tabloid: string } }}
 */
export function pickYearlyEvents(st, world = {}, rng = null, eventPool = ALL_EVENTS, opts = {}) {
  if (!st || st.dead) {
    return {
      majorEvent: null,
      logs: [],
      worldHeadlines: [],
      mediaKeys: pickMediaKeys(st, world, null, rng),
    };
  }
  ensureEventState(st);
  const year = Number(st.year ?? world?.year ?? 2000);
  const safeRng = resolveRng(st, year, rng);
  const gap = year - st.lastMajorEventYear;
  const forceMajor = Boolean(opts?.forceMajor);
  const classroom = Boolean(st?.classroomMode || world?.classroomMode);

  const era = getEra(year);
  const eraBucket = getPoolIndex(eventPool).eras[era];
  const activeUltimatumIds = st.activeUltimatums && typeof st.activeUltimatums === 'object'
    ? Object.keys(st.activeUltimatums)
    : [];
  const needUltimatum = activeUltimatumIds.length > 0 && (year - st.lastUltimatumPopupYear >= 2);
  const needMajorScan = era === 1 || forceMajor || gap >= 2 || needUltimatum;

  const majorCandidates = [];
  const ultimatumCandidates = [];
  const actorTargetExact = [];
  const actorTargetInterval = [];
  const exactEra1Global = [];
  const intervalEra1Global = [];

  if (needMajorScan) {
    forEachBucketCandidate(
      eraBucket.majorGlobal,
      eraBucket.majorByCountry,
      eraBucket.majorByCulture,
      eraBucket.majorByResource,
      st,
      (ev) => {
        if (!isEventEligible(ev, st, world)) return;
        majorCandidates.push(ev);

        if (ev.type === 'ultimatum' && !(classroom && isNuclearOrCollapseEvent(ev))) {
          ultimatumCandidates.push(ev);
        }

        if (
          ev.era === 1
          && Array.isArray(ev.actors)
          && Array.isArray(ev.targets)
          && !(classroom && isNuclearOrCollapseEvent(ev))
        ) {
          const minY = Number(ev.minYear ?? 2000);
          const maxY = Number(ev.maxYear ?? 2025);
          if (year >= minY && year <= maxY) {
            const isExact = minY === year && maxY === year;
            const isDirectParty = (ev.actors && ev.actors.includes(st.iso3)) || (ev.targets && ev.targets.includes(st.iso3));
            if (isExact) {
              exactEra1Global.push(ev);
              if (isDirectParty) actorTargetExact.push(ev);
            } else {
              intervalEra1Global.push(ev);
              if (isDirectParty) actorTargetInterval.push(ev);
            }
          }
        }
      },
    );
  }

  let majorEvent = null;

  // Layer 1.1: Mandatory seaLevelRisk island warnings at exact years 2035, 2050, 2062
  if (st.seaLevelRisk && SEA_LEVEL_WARNING_YEARS.has(year)) {
    const warnId = `sea_level_warning_${year}`;
    const warnEv = EVENTS_BY_ID[warnId];
    if (warnEv && !hasSetEntry(st.onceFired, warnId)) {
      majorEvent = warnEv;
    }
  }

  // Layer 1.2: Due boomerang story chain nodes
  if (!majorEvent && st.scheduledChains.length > 0) {
    const remaining = [];
    for (let i = 0; i < st.scheduledChains.length; i++) {
      const item = st.scheduledChains[i];
      if (!majorEvent && item && Number(item.dueYear) <= year) {
        const chainEv = EVENTS_BY_ID[item.id];
        if (chainEv && isEventEligible(chainEv, st, world, { allowChainOnly: true })) {
          majorEvent = chainEv;
          continue;
        }
      }
      remaining.push(item);
    }
    st.scheduledChains = remaining;
  }

  // Layer 1.3: Active faction ultimatums when >= 2 years since last ultimatum popup
  if (
    !majorEvent
    && needUltimatum
    && ultimatumCandidates.length > 0
  ) {
    const matched = ultimatumCandidates.filter((ev) => activeUltimatumIds.some((fid) => ev.kind === `ultimatum_${fid}`));
    majorEvent = pickWeightedEvent(matched.length > 0 ? matched : ultimatumCandidates, st, world, safeRng);
  }

  // Layer 1.4: Era 1 direct-party exact-year historical event (highest weight wins)
  const rankedActorTargetExact = actorTargetExact.length > 0
    ? sortByWeightDesc(actorTargetExact, st, world)
    : [];
  if (!majorEvent && rankedActorTargetExact.length > 0 && (gap >= 1 || forceMajor)) {
    majorEvent = rankedActorTargetExact[0];
  }

  // Layer 2: Regular probability-gated major event selection
  if (!majorEvent && majorCandidates.length > 0) {
    let shouldTrigger = forceMajor;
    if (!shouldTrigger && gap >= 2) {
      const cappedGap = Math.min(6, gap);
      let prob = REGULAR_MAJOR_PROB_BY_GAP[cappedGap] ?? 1.0;
      if (cappedGap === 2 && exactEra1Global.length > 0) {
        prob = ERA1_GLOBAL_EXACT_GAP2_PROB;
      }
      shouldTrigger = prob >= 1.0 ? true : safeRng.chance(prob);
    }

    if (shouldTrigger) {
      const pickByStartYear = (bucket) => {
        const startThisYear = bucket.filter((e) => Number(e.minYear) === year);
        return pickWeightedEvent(startThisYear.length > 0 ? startThisYear : bucket, st, world, safeRng);
      };
      if (actorTargetInterval.length > 0) {
        majorEvent = pickByStartYear(actorTargetInterval);
      } else if (exactEra1Global.length > 0) {
        majorEvent = pickWeightedEvent(exactEra1Global, st, world, safeRng);
      } else if (intervalEra1Global.length > 0) {
        majorEvent = pickByStartYear(intervalEra1Global);
      } else {
        majorEvent = pickWeightedEvent(majorCandidates, st, world, safeRng);
      }
    }
  }

  if (majorEvent) {
    majorEvent = adaptHistoricalEvent(majorEvent, st);
    recordEventFired(st, majorEvent, year);
    st.lastMajorEventYear = year;
    st.majorEventCount += 1;
    if (majorEvent.type === 'ultimatum') {
      st.lastUltimatumPopupYear = year;
    }
  }

  // Non-blocking Era 1 worldHeadlines: same-year exact direct-party collisions + unfired exact global events
  const worldHeadlines = [];
  const seenHeadlineIds = new Set(majorEvent ? [majorEvent.id] : []);
  const headlinePool = [...rankedActorTargetExact, ...exactEra1Global];
  for (let i = 0; i < headlinePool.length; i++) {
    const ev = headlinePool[i];
    if (!ev || seenHeadlineIds.has(ev.id)) continue;
    seenHeadlineIds.add(ev.id);
    const adaptedHeadline = adaptHistoricalEvent(ev, st);
    recordEventFired(st, adaptedHeadline, year);
    worldHeadlines.push(adaptedHeadline);
  }

  // Layer 3: Lightweight ambient ticker logs (0-1 on major years, 1-2 on quiet years, 50/50 split)
  const logCandidates = [];
  forEachBucketCandidate(
    eraBucket.logGlobal,
    eraBucket.logByCountry,
    eraBucket.logByCulture,
    eraBucket.logByResource,
    st,
    (ev) => {
      if (majorEvent && ev.id === majorEvent.id) return;
      if (!isEventEligible(ev, st, world)) return;
      logCandidates.push(ev);
    },
  );

  const logs = [];
  const desiredLogCount = majorEvent
    ? (safeRng.chance(0.5) ? 1 : 0)
    : (safeRng.chance(0.5) ? 2 : 1);
  const targetLogCount = Math.min(desiredLogCount, logCandidates.length);
  const availableLogs = [...logCandidates];
  while (logs.length < targetLogCount && availableLogs.length > 0) {
    const pickedLog = pickWeightedEvent(availableLogs, st, world, safeRng);
    if (!pickedLog) break;
    const adaptedLog = adaptHistoricalEvent(pickedLog, st);
    logs.push(adaptedLog);
    recordEventFired(st, adaptedLog, year);
    const idx = availableLogs.indexOf(pickedLog);
    if (idx >= 0) availableLogs.splice(idx, 1);
  }

  const mediaKeys = pickMediaKeys(st, world, majorEvent || worldHeadlines[0] || logs[0] || null, safeRng);
  return { majorEvent, logs, worldHeadlines, mediaKeys };
}

function resolveFallbackDescriptor(ev, opt) {
  if (!hasFallbackOption(opt)) return null;
  if (typeof opt.fallbackOption === 'string') {
    const refKey = opt.fallbackOption.trim();
    const ref = (ev?.options || []).find((o) => o.key === refKey);
    if (ref) {
      return {
        ...ref,
        outcomeKey: ref.outcomeKey || 'outcome',
      };
    }
    return {
      key: opt.key,
      outcomeKey: 'fallbackOutcome',
      effects: {},
    };
  }
  return {
    ...opt.fallbackOption,
    key: opt.fallbackOption.key || opt.key,
    outcomeKey: opt.fallbackOption.outcomeKey || 'fallbackOutcome',
  };
}

/**
 * Resolve a player or agent choice for an event, applying contextual fallback,
 * swissFund -> secretLedger enforcement, effects, inertia, singularity claims, and story chains.
 * @param {object} st
 * @param {object} [world]
 * @param {object} ev
 * @param {string} [optionKey]
 * @returns {object}
 */
export function resolveEventOption(st, world = {}, ev, optionKey) {
  if (!st || !ev) {
    return {
      ok: false,
      reason: 'invalid_args',
      fallbackReason: null,
      outcomeKey: null,
      originTitleKey: null,
      inertiaAdded: 0,
      chainScheduled: null,
      chainsScheduled: [],
      scandalTriggered: false,
      singularityClaimed: false,
    };
  }
  ensureEventState(st);
  const year = Number(st.year ?? world?.year ?? 2000);
  const options = Array.isArray(ev.options) ? ev.options : [];
  const requested = (optionKey ? options.find((o) => o.key === optionKey) : null) || options[0] || null;

  if (!requested) {
    recordEventFired(st, ev, year);
    recordEventHighlights(st, ev, year, { hasOptions: false });
    return {
      ok: true,
      eventId: ev.id,
      optionKey: null,
      requestedOptionKey: optionKey ?? null,
      usedFallback: false,
      fallbackReason: null,
      outcomeKey: 'outcome',
      originTitleKey: `${ev.id}.title`,
      inertiaAdded: 0,
      chainScheduled: null,
      chainsScheduled: [],
      scandalTriggered: false,
      singularityClaimed: false,
    };
  }

  let resolved = requested;
  let usedFallback = false;
  let fallbackReason = null;
  let outcomeKey = requested.outcomeKey || 'outcome';

  const condPassed = typeof requested.cond === 'function' ? Boolean(requested.cond(st, world)) : true;
  const reqPcCost = readNonNegCost(requested.cost?.pc);
  const reqSwissCost = readNonNegCost(requested.cost?.swissFund);
  const pcOk = reqPcCost <= 0 || Number(st.pc ?? 0) >= reqPcCost;
  const swissOk = reqSwissCost <= 0 || Number(st.swissFund ?? 0) >= reqSwissCost;

  if (!condPassed || !pcOk || !swissOk) {
    const fb = resolveFallbackDescriptor(ev, requested);
    if (fb) {
      resolved = fb;
      usedFallback = true;
      fallbackReason = !condPassed ? 'cond' : (!pcOk ? 'pc' : 'swissFund');
      outcomeKey = fb.outcomeKey || 'fallbackOutcome';
    } else if (!swissOk) {
      return {
        ok: false,
        reason: 'insufficient_swiss_fund',
        eventId: ev.id,
        optionKey: requested.key,
        requestedOptionKey: optionKey ?? requested.key,
        usedFallback: false,
        fallbackReason: null,
        outcomeKey: null,
        originTitleKey: null,
        inertiaAdded: 0,
        chainScheduled: null,
        chainsScheduled: [],
        scandalTriggered: false,
        singularityClaimed: false,
      };
    } else if (!pcOk) {
      return {
        ok: false,
        reason: 'insufficient_pc',
        eventId: ev.id,
        optionKey: requested.key,
        requestedOptionKey: optionKey ?? requested.key,
        usedFallback: false,
        fallbackReason: null,
        outcomeKey: null,
        originTitleKey: null,
        inertiaAdded: 0,
        chainScheduled: null,
        chainsScheduled: [],
        scandalTriggered: false,
        singularityClaimed: false,
      };
    }
  }

  // Enforce black-money swissFund isolation (must go via spendSwissFund -> secretLedger)
  const swissCost = readNonNegCost(resolved.cost?.swissFund);
  let scandalTriggered = Boolean(resolved.triggersScandal);
  if (swissCost > 0) {
    const spendRes = spendSwissFund(st, swissCost, resolved.reasonKey || `${ev.id}.${resolved.key}`);
    if (!spendRes.ok) {
      return {
        ok: false,
        reason: spendRes.reason,
        eventId: ev.id,
        optionKey: resolved.key,
        requestedOptionKey: optionKey ?? requested.key,
        usedFallback,
        fallbackReason,
        outcomeKey: null,
        originTitleKey: null,
        inertiaAdded: 0,
        chainScheduled: null,
        chainsScheduled: [],
        scandalTriggered: false,
        singularityClaimed: false,
      };
    }
    scandalTriggered = true;
  }

  const pcCost = readNonNegCost(resolved.cost?.pc);
  if (pcCost > 0 && Number(st.pc ?? 0) >= pcCost) {
    st.pc = Math.max(0, Number(st.pc ?? 0) - pcCost);
  }
  const rawTreasuryCost = readNonNegCost(resolved.cost?.treasury);
  const treasuryCost = rawTreasuryCost > 0
    ? Number((rawTreasuryCost * EVENT_DELTA_SCALE).toFixed(2))
    : 0;
  if (treasuryCost > 0) {
    applyEffects(st, { treasury: -treasuryCost });
    if (st.victoryAcc && typeof st.victoryAcc === 'object') {
      st.victoryAcc.fiscalSpentSum = Number(st.victoryAcc.fiscalSpentSum || 0) + treasuryCost;
      if (year >= ERA3_YEAR) {
        st.victoryAcc.era3SpentSum = Number(st.victoryAcc.era3SpentSum || 0) + treasuryCost;
      }
    }
  }

  // Dynamic settlement hook (used by Era 1 targets and conditional branches)
  let dynamicPatch = null;
  if (typeof resolved.dynamicEffects === 'function') {
    dynamicPatch = resolved.dynamicEffects(st, world) || null;
    if (dynamicPatch?.outcomeKey) {
      outcomeKey = dynamicPatch.outcomeKey;
    }
  }

  const rawEffects = {
    ...(resolved.effects || {}),
    ...(dynamicPatch?.effects || {}),
  };
  const scaledEffects = scaleEventDeltas(rawEffects, EVENT_DELTA_SCALE);
  const factions = {
    ...(resolved.factions || {}),
    ...(dynamicPatch?.factions || {}),
  };
  const setFlags = [
    ...(resolved.setFlags || []),
    ...(dynamicPatch?.setFlags || []),
  ];
  const removeFlags = [
    ...(resolved.removeFlags || []),
    ...(dynamicPatch?.removeFlags || []),
  ];
  const techLevels = {
    ...(resolved.techLevels || {}),
    ...(dynamicPatch?.techLevels || {}),
  };

  applyEffects(
    st,
    {
      ...scaledEffects,
      ...(setFlags.length ? { addFlags: setFlags } : {}),
      ...(removeFlags.length ? { removeFlags } : {}),
      ...(Object.keys(techLevels).length ? { techTrack: techLevels } : {}),
    },
    factions,
  );

  // Track Era 3 event cash inflow / outflow for fiscal conservation
  if (year >= ERA3_YEAR && st.victoryAcc && typeof st.victoryAcc === 'object' && Number.isFinite(scaledEffects.treasury)) {
    if (scaledEffects.treasury > 0) {
      st.victoryAcc.era3InflowSum = Number(st.victoryAcc.era3InflowSum || 0) + scaledEffects.treasury;
    } else if (scaledEffects.treasury < 0) {
      st.victoryAcc.era3SpentSum = Number(st.victoryAcc.era3SpentSum || 0) + (-scaledEffects.treasury);
    }
  }

  // Sync sea-level survival status onto world nation if present
  for (const f of setFlags) {
    if (SEA_LEVEL_SURVIVAL_FLAGS.has(f) && world?.nations?.[st.iso3]) {
      world.nations[st.iso3]._survivalSecured = true;
    }
  }

  // Wonders (respecting 2-wonder quota including activeProject; gently translate overflow)
  const cardMods = deriveCardMods(st.ownedCards || []);
  const wondersBefore = countWonders(st.wonders);
  const prevSingularity = st.singularityTrack || null;
  const wonders = [
    ...(resolved.addWonders || []),
    ...(dynamicPatch?.addWonders || []),
  ];
  const translatedWonders = [];
  for (const w of wonders) {
    const alreadyOwnedOrBuilding = st.wonders.has(w) || st.activeProject?.wonderId === w;
    const usedQuota = st.wonders.size + (st.activeProject ? 1 : 0);
    if (!alreadyOwnedOrBuilding && usedQuota < WONDER_MAX_QUOTA) {
      st.wonders.add(w);
      st.flags.add(`${w}_complete`);
      if ((w === 'space_elevator' || w === 'star_ark') && world?.nations?.[st.iso3]) {
        world.nations[st.iso3]._survivalSecured = true;
      }
      if (w === 'star_ark' && world && typeof world === 'object') {
        const starTaken = world.singularityStarArk != null
          || world.singularityHolders?.starArk != null
          || world.geoState?.singularityStarArk != null;
        if (!starTaken) {
          world.singularityStarArk = st.iso3;
          if (!world.singularityHolders) {
            world.singularityHolders = { agi: null, superhuman: null, starArk: null };
          }
          world.singularityHolders.starArk = st.iso3;
          if (world.geoState) {
            world.geoState.singularityStarArk = st.iso3;
          }
        }
      }
    } else {
      // Gently translate overflow/duplicate wonder without exceeding quota
      applyEffects(st, { prestige: 4, tech: 4 });
      let projectAdvanced = false;
      if (st.activeProject && typeof st.activeProject === 'object') {
        const totalYears = Math.max(1, Number(st.activeProject.totalYears ?? 1));
        const prevLeft = Math.max(1, Number(st.activeProject.yearsLeft ?? totalYears));
        const nextLeft = Math.max(0, prevLeft - 1);
        const curProg = Number.isFinite(st.activeProject.progress)
          ? st.activeProject.progress
          : ((totalYears - prevLeft) / totalYears) * 100;
        const nextProg = Math.min(100, curProg + (100 / totalYears));
        if (nextLeft <= 0 || nextProg >= 100 - 1e-6) {
          st.activeProject.progress = 100;
          st.activeProject.yearsLeft = 0;
          stepActiveProject(st, cardMods, world);
        } else {
          st.activeProject.yearsLeft = nextLeft;
          st.activeProject.progress = nextProg;
        }
        projectAdvanced = true;
      }
      translatedWonders.push(w);
      st.historyLog.push({
        year,
        kind: 'wonder_translated',
        wonderId: w,
        eventId: ev.id,
        reason: alreadyOwnedOrBuilding ? 'already_owned' : 'quota_reached',
        compensation: { prestige: 4, tech: 4 },
        projectAdvanced,
      });
    }
  }
  const addedWonder = countWonders(st.wonders) > wondersBefore;

  if (resolved.setHasNukes || dynamicPatch?.setHasNukes) {
    st.hasNukes = true;
    st.nukeStatus = 'declared';
    st.flags.add('nuke_complete');
  }

  // Exclusive SingularityBonus claim: NEVER push into st.wonders; require science>=4 cards & standard 4x mult
  let singularityClaimed = false;
  let singularityTranslated = false;
  const singularity = resolved.claimSingularity || dynamicPatch?.claimSingularity;
  if (singularity) {
    const track = singularity.track;
    const sciPicks = Number(cardMods.axisPickCounts?.science ?? 0);
    const geoProp = track === 'agi' ? 'singularityAgi' : 'singularitySuperhuman';
    const slotHolder = world?.singularityHolders?.[track] ?? world?.geoState?.[geoProp] ?? null;
    const slotFree = slotHolder == null;
    if (sciPicks >= SINGULARITY_MIN_SCIENCE_CARDS && slotFree && world?.nations?.[st.iso3]) {
      singularityClaimed = claimSingularityBonus(world, st.iso3, track, SINGULARITY_POWER_MULT);
      if (singularityClaimed) {
        st.singularityTrack = track;
        st.singularityMult = SINGULARITY_POWER_MULT;
      }
    }
    if (!singularityClaimed) {
      applyEffects(st, { tech: 6, prestige: 4 });
      singularityTranslated = true;
      st.historyLog.push({
        year,
        kind: 'singularity_translated',
        track,
        eventId: ev.id,
        reason: sciPicks < SINGULARITY_MIN_SCIENCE_CARDS ? 'insufficient_science_cards' : 'slot_unavailable',
        compensation: { tech: 6, prestige: 4 },
      });
    }
  }

  // World-level deltas
  const worldEffects = resolved.worldEffects || dynamicPatch?.worldEffects;
  if (worldEffects && world && typeof world === 'object') {
    if (Number.isFinite(worldEffects.nuclearWinterDelta)) {
      world.nuclearWinter = Math.max(0, Math.min(100, Number(world.nuclearWinter ?? 0) + worldEffects.nuclearWinterDelta));
      if (world.geoState) world.geoState.nuclearWinter = world.nuclearWinter;
    }
    if (Number.isFinite(worldEffects.doomsdayDelta)) {
      world.doomsdayClock = Math.max(5, Math.min(100, Number(world.doomsdayClock ?? 15) + worldEffects.doomsdayDelta));
      if (world.geoState) world.geoState.doomsdayClock = world.doomsdayClock;
    }
  }

  // Optional ultimatum relief
  if (resolved.clearUltimatums && st.activeUltimatums) {
    for (const fid of Object.keys(st.activeUltimatums)) {
      st.factions[fid] = Math.max(st.factions[fid] ?? 30, 32);
      st.factionLowYears[fid] = 0;
      delete st.activeUltimatums[fid];
    }
  }

  // Enqueue causal inertia with origin attribution key (numeric deltas scaled by EVENT_DELTA_SCALE; factionDeltas unscaled)
  const originTitleKey = `${ev.id}.options.${resolved.key}.originTitle`;
  const inertiaList = [
    ...(resolved.inertia || []),
    ...(dynamicPatch?.inertia || []),
  ];
  let inertiaAdded = 0;
  for (const item of inertiaList) {
    if (!item) continue;
    addInertia(st, {
      delayYears: item.delayYears ?? item.delay ?? 3,
      originYear: year,
      originKey: item.originKey || `${ev.id}.${resolved.key}`,
      originTitle: item.originTitle || originTitleKey,
      deltas: scaleEventDeltas(item.deltas || {}, EVENT_DELTA_SCALE),
      factionDeltas: item.factionDeltas || {},
    });
    inertiaAdded += 1;
  }

  // Schedule multi-act boomerang chains
  const rawChains = resolved.scheduleChain
    ? (Array.isArray(resolved.scheduleChain) ? resolved.scheduleChain : [resolved.scheduleChain])
    : [];
  const chainsScheduled = [];
  for (const c of rawChains) {
    if (!c || !c.id) continue;
    const delay = Math.max(1, Number(c.delay ?? c.delayYears ?? 3));
    st.scheduledChains.push({
      id: c.id,
      dueYear: year + delay,
      sourceEventId: ev.id,
      sourceYear: year,
    });
    chainsScheduled.push(c.id);
  }

  recordEventFired(st, ev, year);
  recordEventHighlights(st, ev, year, {
    optionKey: resolved.key,
    addedWonder,
    newSingularity: !prevSingularity && st.singularityTrack ? st.singularityTrack : null,
    hasOptions: options.length > 0,
  });
  st.historyLog.push({
    year,
    kind: 'event',
    eventId: ev.id,
    optionKey: resolved.key,
    usedFallback,
  });

  return {
    ok: true,
    eventId: ev.id,
    optionKey: resolved.key,
    requestedOptionKey: optionKey ?? requested.key,
    usedFallback,
    fallbackReason,
    outcomeKey,
    originTitleKey,
    inertiaAdded,
    chainScheduled: chainsScheduled[0] ?? null,
    chainsScheduled,
    scandalTriggered,
    singularityClaimed,
    singularityTranslated,
    translatedWonders,
    scaledTreasuryCost: treasuryCost,
  };
}
