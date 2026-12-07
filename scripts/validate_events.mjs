import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

import { COUNTRIES_193 } from '../js/data/countries_193.js';
import {
  ALL_EVENTS,
  ALL_SKELETONS,
  EVENT_ILLUSTRATION_KEYS,
  LEGACY_EVENT_ILLUSTRATION_KEYS,
} from '../js/data/events/index.js';
import { MOOD_KEYS } from '../js/engine/mood.js';
import { createCountryState } from '../js/engine/sim.js';
import { makeRng } from '../js/rng.js';
import {
  ATLAS_KEY_SETS,
  OFFICIAL_ROLES,
  OFFICIAL_VARIANTS,
  UI_SLICE_KEYS,
} from './pack_atlas.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_FLAGS_DIR = path.join(ROOT_DIR, 'assets', 'flags');
const DEFAULT_ASSETS_DIR = path.join(ROOT_DIR, 'assets');

const FORBIDDEN_NON_UN = new Set([
  'PSE', 'VAT', 'XKX', 'PRI', 'HKG', 'MAC', 'VGB', 'CHI', 'TWN',
  'ABW', 'ASM', 'BMU', 'CYM', 'CUW', 'FRO', 'GIB', 'GRL', 'GUM',
  'IMN', 'MNP', 'NCL', 'PYF', 'SXM', 'TCA', 'VIR', 'MAF',
]);

const SEA_LEVEL_RISK_COUNTRIES = ['TUV', 'MDV', 'KIR', 'MHL', 'NRU', 'PLW', 'FSM', 'BHS', 'SYC'];
const VALID_CONTINENTS = new Set(['asia', 'europe', 'africa', 'americas', 'oceania']);
const VALID_REGIONS = new Set(['asia', 'europe', 'africa', 'americas', 'mena', 'oceania']);
const VALID_TYPES = new Set(['log', 'choice', 'ultimatum', 'chain']);
const VALID_PRESENTATIONS = new Set(['newspaper', 'ticker']);
const VALID_ROLES = new Set(OFFICIAL_ROLES);
const ATLAS_NAMES = ['icons_metrics', 'icons_actions', 'icons_tech_status', 'icons_moods', 'ui_dq_atlas'];
const VALID_ONLY_TARGETS = new Set(['events', 'map', 'officials', 'atlases']);
const MAX_EVENT_BYTES = 450 * 1024;
const MAX_EVENT_V6_BYTES = 400 * 1024;
const MAX_MAP_BYTES = 600 * 1024;
const MAX_OFFICIAL_BYTES = 180 * 1024;
const V6_EVENT_WIDTH = 1024;
const V6_EVENT_HEIGHT = 576;
const V6_OFFICIAL_WIDTH = 480;
const V6_OFFICIAL_HEIGHT = 640;
const V6_CORNER_MAX_CHANNEL = 85;
const V6_CORNER_MAX_SPREAD = 28;
const V6_OFFICIAL_MIN_STDDEV = 12;
const V6_EVENT_MIN_STDDEV = 14;
const V6_AHASH_MIN_HAMMING = 3;
const METRIC_KEYS = ['economy', 'happiness', 'liberty', 'stability', 'tech', 'military', 'prestige', 'ecology'];
const VECTOR_KEYS = [...METRIC_KEYS, 'fiscal', 'faction', 'special'];
const OPTION_GROUP_KEYS = ['options', 'actorOptions', 'targetOptions', 'externalOptions'];
const SEA_LEVEL_SURVIVAL_FLAGS = new Set(['super_seawall', 'cloud_nation', 'floating_city', 'digital_ark']);
const SEA_LEVEL_REQUIRED_OPTIONS = ['super_seawall', 'cloud_nation', 'floating_city'];
const DEFAULT_SAMPLE_ISO3 = ['TUV', 'BRA', 'USA'];
const INERTIA_DISCOUNT = 0.70;
const MIN_RELATIVE_TRADEOFF = 1.5;
const MAX_SCORE_DELTA = 6.0;
const MAX_BALANCE_HINT_DELTA = 4.0;
const BALANCE_EPS = 1e-9;
const MIN_TOTAL_EVENTS = 5060;
const MIN_EVENTS_PER_SUBTYPE = 25;
const MIN_CHOICE_SKELETONS_PER_SUBTYPE = 1;
const OPTION_SHAPED_KEYS = new Set([
  'effects', 'cost', 'factions', 'inertia', 'addInertia', 'setFlags',
  'techLevels', 'addWonder', 'addWonders', 'scheduleChain', 'clearUltimatums',
  'claimSingularity', 'setHasNukes', 'secretProgress', 'worldEffects',
  'chance', 'outcomes',
]);

let cachedSampleStates = null;

function getDefaultSampleStates() {
  if (!cachedSampleStates) {
    // sim-v3.9 year-2000 opening treasuries start tight ($16..$52), whereas authored
    // mid-era dynamicEffects reserve branches (e.g. hist_2003..hist_2022) check accumulated
    // reserve thresholds ($45..$90). Seed representative reserve fixtures here without
    // mutating createCountryState() or any 13-locale event copy.
    cachedSampleStates = DEFAULT_SAMPLE_ISO3.map((iso3) => {
      const st = createCountryState(iso3, makeRng(2100));
      const reserveFloor = Math.round(85 + (Number(st.economy ?? 50) / 100) * 30);
      st.treasury = Math.max(Number(st.treasury ?? 0), reserveFloor);
      return st;
    });
  }
  return cachedSampleStates;
}

function cloneSampleState(rawSt) {
  return {
    ...rawSt,
    policies: rawSt?.policies ? { ...rawSt.policies } : {},
    factions: rawSt?.factions ? { ...rawSt.factions } : {},
    techLevels: rawSt?.techLevels ? { ...rawSt.techLevels } : {},
    flags: rawSt?.flags instanceof Set
      ? new Set(rawSt.flags)
      : new Set(Array.isArray(rawSt?.flags) ? rawSt.flags : []),
    wonders: rawSt?.wonders instanceof Set
      ? new Set(rawSt.wonders)
      : new Set(Array.isArray(rawSt?.wonders) ? rawSt.wonders : []),
  };
}

function createZeroVector() {
  const vec = {};
  for (const k of VECTOR_KEYS) vec[k] = 0;
  return vec;
}

function cleanFloat(v) {
  const rounded = Math.round(v * 1e9) / 1e9;
  return rounded === 0 ? 0 : rounded;
}

function finalizeVector(vec) {
  const out = {};
  for (const k of VECTOR_KEYS) out[k] = cleanFloat(vec[k] ?? 0);
  return out;
}

function sumVector(vec) {
  let total = 0;
  for (const k of VECTOR_KEYS) {
    if (Number.isFinite(vec?.[k])) total += vec[k];
  }
  return total;
}

function normalizeArrayField(val) {
  if (val === undefined || val === null) return [];
  return Array.isArray(val) ? val : [val];
}

function hasValidFallback(opt) {
  const fb = opt?.fallbackOption;
  if (typeof fb === 'string') return fb.trim().length > 0;
  return Boolean(fb && typeof fb === 'object');
}

function addEffectsDelta(vec, effects, scale) {
  if (!effects || typeof effects !== 'object') return;
  for (const mk of METRIC_KEYS) {
    if (Number.isFinite(effects[mk])) vec[mk] += effects[mk] * scale;
  }
  if (Number.isFinite(effects.treasury)) vec.fiscal += effects.treasury * 0.25 * scale;
  if (Number.isFinite(effects.cumulativeDebt)) vec.fiscal += effects.cumulativeDebt * -0.30 * scale;
  if (Number.isFinite(effects.pc)) vec.fiscal += effects.pc * 1.2 * scale;
  if (Number.isFinite(effects.swissFund)) vec.fiscal += effects.swissFund * 0.20 * scale;
  if (effects.techTrack && typeof effects.techTrack === 'object') {
    for (const val of Object.values(effects.techTrack)) {
      if (Number.isFinite(val)) vec.special += val * 3.0 * scale;
    }
  }
  if (Number.isFinite(effects.secretProgress)) {
    vec.special += effects.secretProgress * 0.15 * scale;
  }
}

function addCostDelta(vec, cost, scale) {
  if (!cost || typeof cost !== 'object') return;
  if (Number.isFinite(cost.treasury)) vec.fiscal -= cost.treasury * 0.25 * scale;
  if (Number.isFinite(cost.pc)) vec.fiscal -= cost.pc * 1.2 * scale;
  if (Number.isFinite(cost.swissFund)) vec.fiscal -= cost.swissFund * 0.20 * scale;
}

function addFactionsDelta(vec, factions, scale) {
  if (!factions || typeof factions !== 'object') return;
  let sum = 0;
  for (const val of Object.values(factions)) {
    if (Number.isFinite(val)) sum += val;
  }
  vec.faction += sum * 0.15 * scale;
}

function hasSurvivalFlagOnOption(opt) {
  const sources = [opt?.setFlags, opt?.effects?.addFlags, opt?.effects?.flagsAdd];
  for (const src of sources) {
    if (!Array.isArray(src)) continue;
    for (const flag of src) {
      if (SEA_LEVEL_SURVIVAL_FLAGS.has(flag)) return true;
    }
  }
  return false;
}

function collectNewWonders(opt, seenWonders) {
  let added = 0;
  for (const raw of [opt?.addWonder, opt?.addWonders]) {
    if (raw === true) {
      if (!seenWonders.has('__wonder__')) {
        seenWonders.add('__wonder__');
        added += 1;
      }
      continue;
    }
    for (const item of normalizeArrayField(raw)) {
      if (typeof item === 'string' && item.trim().length > 0 && !seenWonders.has(item)) {
        seenWonders.add(item);
        added += 1;
      }
    }
  }
  return added;
}

function extractOutcomeBranches(opt) {
  const hasChance = Number.isFinite(opt?.chance);
  const p = hasChance ? Math.min(1, Math.max(0, opt.chance)) : null;

  if (Array.isArray(opt?.outcomes) && opt.outcomes.length > 0) {
    const items = opt.outcomes;
    const explicitProbs = items.map((it) => {
      if (!it || typeof it !== 'object') return null;
      if (Number.isFinite(it.prob)) return it.prob;
      if (Number.isFinite(it.p)) return it.p;
      if (Number.isFinite(it.chance)) return it.chance;
      return null;
    });
    if (explicitProbs.every((v) => v !== null)) {
      return items.map((branch, idx) => ({ branch, prob: explicitProbs[idx] }));
    }
    if (hasChance) {
      if (items.length === 1) return [{ branch: items[0], prob: p }];
      return [
        { branch: items[0], prob: p },
        { branch: items[1], prob: 1 - p },
      ];
    }
    const weights = items.map((it) => (it && Number.isFinite(it.weight) && it.weight > 0 ? it.weight : null));
    if (weights.every((w) => w !== null)) {
      const total = weights.reduce((a, b) => a + b, 0);
      return items.map((branch, idx) => ({ branch, prob: weights[idx] / total }));
    }
    const uniform = 1 / items.length;
    return items.map((branch) => ({ branch, prob: uniform }));
  }

  if (hasChance) {
    const outcomesObj = opt?.outcomes && typeof opt.outcomes === 'object' ? opt.outcomes : opt;
    const win = outcomesObj.win ?? outcomesObj.success ?? null;
    const lose = outcomesObj.lose ?? outcomesObj.fail ?? outcomesObj.failure ?? null;
    if (win || lose) {
      const branches = [];
      if (win) branches.push({ branch: win, prob: p });
      if (lose) branches.push({ branch: lose, prob: 1 - p });
      return branches;
    }
  }
  return null;
}

function accumulateOption(vec, opt, scale, context) {
  if (!opt || typeof opt !== 'object' || scale === 0) return;

  addEffectsDelta(vec, opt.effects, scale);
  addCostDelta(vec, opt.cost, scale);
  addFactionsDelta(vec, opt.factions, scale);

  // One-shot delayed inertia (never multiplied by delayYears)
  const inertiaItems = [
    ...normalizeArrayField(opt.inertia),
    ...normalizeArrayField(opt.addInertia),
  ];
  for (const item of inertiaItems) {
    if (!item || typeof item !== 'object') continue;
    addEffectsDelta(vec, item.deltas, scale * INERTIA_DISCOUNT);
    addFactionsDelta(vec, item.factionDeltas, scale * INERTIA_DISCOUNT);
  }

  // Special hard-value dimension
  if (opt.techLevels && typeof opt.techLevels === 'object') {
    for (const lvl of Object.values(opt.techLevels)) {
      if (Number.isFinite(lvl)) vec.special += lvl * 3.0 * scale;
    }
  }
  const chains = normalizeArrayField(opt.scheduleChain).filter((c) => (
    (typeof c === 'string' && c.trim().length > 0)
    || (c && typeof c === 'object' && Object.keys(c).length > 0)
  ));
  if (chains.length > 0) vec.special += chains.length * 1.5 * scale;
  if (opt.clearUltimatums) vec.special += 4.0 * scale;
  if (opt.claimSingularity) vec.special += 8.0 * scale;
  if (opt.setHasNukes) vec.special += 6.0 * scale;

  let branchHasSurvival = context.hasSurvival;
  if (!branchHasSurvival && hasSurvivalFlagOnOption(opt)) {
    vec.special += 6.0 * scale;
    branchHasSurvival = true;
  }

  if (Number.isFinite(opt.secretProgress)) {
    vec.special += opt.secretProgress * 0.15 * scale;
  } else if (opt.secretProgress && typeof opt.secretProgress === 'object') {
    for (const pts of Object.values(opt.secretProgress)) {
      if (Number.isFinite(pts)) vec.special += pts * 0.15 * scale;
    }
  }

  const branchWonders = new Set(context.seenWonders);
  const addedWonders = collectNewWonders(opt, branchWonders);
  if (addedWonders > 0) vec.special += addedWonders * 6.0 * scale;

  if (opt.worldEffects && typeof opt.worldEffects === 'object') {
    if (Number.isFinite(opt.worldEffects.globalNuclearWinter)) {
      vec.special += opt.worldEffects.globalNuclearWinter * -0.4 * scale;
    } else if (Number.isFinite(opt.worldEffects.nuclearWinterDelta)) {
      vec.special += opt.worldEffects.nuclearWinterDelta * -0.4 * scale;
    }
  }

  const branches = extractOutcomeBranches(opt);
  if (branches) {
    for (const { branch, prob } of branches) {
      if (!Number.isFinite(prob) || prob === 0) continue;
      accumulateOption(vec, branch, scale * prob, {
        hasSurvival: branchHasSurvival,
        seenWonders: new Set(branchWonders),
      });
    }
  }
}

function mergeDynamicPatch(opt, patch) {
  if (!patch || typeof patch !== 'object') {
    const copy = { ...opt };
    delete copy.dynamicEffects;
    return copy;
  }
  const mergedWonders = new Set();
  collectNewWonders(opt, mergedWonders);
  collectNewWonders(patch, mergedWonders);
  let mergedSecretProgress = opt.secretProgress;
  if (patch.secretProgress !== undefined) {
    if (Number.isFinite(opt.secretProgress) && Number.isFinite(patch.secretProgress)) {
      mergedSecretProgress = opt.secretProgress + patch.secretProgress;
    } else if (
      opt.secretProgress && typeof opt.secretProgress === 'object'
      && patch.secretProgress && typeof patch.secretProgress === 'object'
    ) {
      mergedSecretProgress = { ...opt.secretProgress, ...patch.secretProgress };
    } else {
      mergedSecretProgress = patch.secretProgress;
    }
  }
  const merged = {
    ...opt,
    effects: { ...(opt.effects || {}), ...(patch.effects || {}) },
    cost: { ...(opt.cost || {}), ...(patch.cost || {}) },
    factions: { ...(opt.factions || {}), ...(patch.factions || {}) },
    techLevels: { ...(opt.techLevels || {}), ...(patch.techLevels || {}) },
    setFlags: [...normalizeArrayField(opt.setFlags), ...normalizeArrayField(patch.setFlags)],
    addWonders: [...mergedWonders],
    inertia: [
      ...normalizeArrayField(opt.inertia),
      ...normalizeArrayField(opt.addInertia),
      ...normalizeArrayField(patch.inertia),
      ...normalizeArrayField(patch.addInertia),
    ],
    scheduleChain: [
      ...normalizeArrayField(opt.scheduleChain),
      ...normalizeArrayField(patch.scheduleChain),
    ],
    worldEffects: (opt.worldEffects || patch.worldEffects)
      ? { ...(opt.worldEffects || {}), ...(patch.worldEffects || {}) }
      : undefined,
    setHasNukes: Boolean(opt.setHasNukes || patch.setHasNukes),
    claimSingularity: patch.claimSingularity || opt.claimSingularity,
    clearUltimatums: Boolean(opt.clearUltimatums || patch.clearUltimatums),
    secretProgress: mergedSecretProgress,
    chance: patch.chance !== undefined ? patch.chance : opt.chance,
    outcomes: patch.outcomes !== undefined ? patch.outcomes : opt.outcomes,
  };
  delete merged.dynamicEffects;
  delete merged.addWonder;
  delete merged.addInertia;
  return merged;
}

/**
 * Compute normalized 11-dimension utility vector for an event option.
 * Dimensions: 8 macro metrics (+1/pt), fiscal, faction, special.
 * @param {object} opt
 * @param {Array<object>} [sampleStates]
 * @returns {Record<string, number>}
 */
export function computeOptionVector(opt, sampleStates) {
  const vec = createZeroVector();
  if (!opt || typeof opt !== 'object') return vec;

  if (typeof opt.dynamicEffects === 'function') {
    const fixtures = Array.isArray(sampleStates) && sampleStates.length > 0
      ? sampleStates
      : getDefaultSampleStates();
    const inv = 1 / fixtures.length;
    for (const rawSt of fixtures) {
      const stClone = cloneSampleState(rawSt);
      const sampleWorld = {
        year: Number(rawSt?.year ?? 2020),
        nations: {},
        nuclearWinter: 0,
        doomsdayClock: 15,
      };
      const patch = opt.dynamicEffects(stClone, sampleWorld) || null;
      const merged = mergeDynamicPatch(opt, patch);
      const sampleVec = createZeroVector();
      accumulateOption(sampleVec, merged, 1, { hasSurvival: false, seenWonders: new Set() });
      for (const k of VECTOR_KEYS) vec[k] += sampleVec[k] * inv;
    }
    return finalizeVector(vec);
  }

  accumulateOption(vec, opt, 1, { hasSurvival: false, seenWonders: new Set() });
  return finalizeVector(vec);
}

function evaluateBalanceHintScore(hint, sampleStates) {
  if (typeof hint === 'number') {
    return Number.isFinite(hint) ? hint : null;
  }
  if (!hint || typeof hint !== 'object' || Array.isArray(hint)) return null;
  const keys = Object.keys(hint);
  if (keys.some((k) => OPTION_SHAPED_KEYS.has(k))) {
    return sumVector(computeOptionVector(hint, sampleStates));
  }
  const vectorKeySet = new Set(VECTOR_KEYS);
  if (keys.some((k) => !vectorKeySet.has(k))) return null;
  let total = 0;
  for (const k of VECTOR_KEYS) {
    if (hint[k] === undefined) continue;
    if (!Number.isFinite(hint[k])) return null;
    total += hint[k];
  }
  return total;
}

/**
 * Enforce strict 2-option non-dominated balance across interactive event option groups.
 * Exempts fallbackOption from Pareto parity; requires fallbackOption for cond / cost.pc / cost.swissFund.
 * @param {object} ev
 * @param {string[]} [errors]
 * @param {{ sampleStates?: Array<object> }} [opts]
 * @returns {boolean}
 */
export function validateOptionBalance(ev, errors = [], opts = {}) {
  const startLen = errors.length;
  if (!ev || ev.type === 'log') return true;
  const sampleStates = opts.sampleStates;
  const evId = ev.id || 'unknown_event';

  for (const group of OPTION_GROUP_KEYS) {
    const raw = ev[group];
    if (group !== 'options' && (raw === undefined || raw === null)) continue;
    if (!Array.isArray(raw)) {
      errors.push(`${evId}.${group}: interactive event must have strictly 2 options, got 0`);
      continue;
    }

    const vecs = [];
    for (let i = 0; i < raw.length; i += 1) {
      const opt = raw[i];
      if (!opt || typeof opt !== 'object') {
        errors.push(`${evId}.${group}.#${i}: option must be an object`);
        vecs.push(createZeroVector());
        continue;
      }
      const optKey = opt.key || `#${i}`;
      const needsCondFb = typeof opt?.cond === 'function' || Boolean(opt?.cond);
      const needsPcFb = Number(opt?.cost?.pc ?? 0) > 0;
      const needsSwissFb = Number(opt?.cost?.swissFund ?? 0) > 0;
      if ((needsCondFb || needsPcFb || needsSwissFb) && !hasValidFallback(opt)) {
        const triggers = [
          needsCondFb ? 'cond' : null,
          needsPcFb ? 'cost.pc' : null,
          needsSwissFb ? 'cost.swissFund' : null,
        ].filter(Boolean).join('/');
        errors.push(`${evId}.${group}.${optKey}: missing required fallbackOption for ${triggers}`);
      }

      const vec = computeOptionVector(opt, sampleStates);
      vecs.push(vec);

      if (opt && opt.balanceHint !== undefined) {
        const hintScore = evaluateBalanceHintScore(opt.balanceHint, sampleStates);
        const sampledScore = sumVector(vec);
        if (hintScore === null) {
          errors.push(`${evId}.${group}.${optKey}: invalid balanceHint (expected finite number, vector, or option-like object)`);
        } else {
          const hintDiff = Math.abs(hintScore - sampledScore);
          if (hintDiff - BALANCE_EPS > MAX_BALANCE_HINT_DELTA) {
            errors.push(
              `${evId}.${group}.${optKey}: balanceHint delta ${hintDiff.toFixed(2)} exceeds ${MAX_BALANCE_HINT_DELTA.toFixed(1)} (hint=${hintScore.toFixed(2)}, sampled=${sampledScore.toFixed(2)})`,
            );
          }
        }
      }
    }

    if (raw.length !== 2) {
      errors.push(`${evId}.${group}: interactive event must have strictly 2 options, got ${raw.length}`);
      continue;
    }

    const [optA, optB] = raw;
    const [vecA, vecB] = vecs;
    let maxAB = -Infinity;
    let maxBA = -Infinity;
    for (const k of VECTOR_KEYS) {
      const diffAB = vecA[k] - vecB[k];
      if (diffAB > maxAB) maxAB = diffAB;
      if (-diffAB > maxBA) maxBA = -diffAB;
    }
    if (maxAB + BALANCE_EPS < MIN_RELATIVE_TRADEOFF || maxBA + BALANCE_EPS < MIN_RELATIVE_TRADEOFF) {
      errors.push(
        `${evId}.${group}: violates strict relative trade-off (${optA?.key} vs ${optB?.key}: max(A-B)=${maxAB.toFixed(2)}, max(B-A)=${maxBA.toFixed(2)}, need >= ${MIN_RELATIVE_TRADEOFF.toFixed(1)})`,
      );
    }

    const scoreA = sumVector(vecA);
    const scoreB = sumVector(vecB);
    const deltaS = Math.abs(scoreA - scoreB);
    if (deltaS - BALANCE_EPS > MAX_SCORE_DELTA) {
      errors.push(
        `${evId}.${group}: utility gap |S(${optA?.key}) - S(${optB?.key})| = ${deltaS.toFixed(2)} exceeds ${MAX_SCORE_DELTA.toFixed(1)} (${scoreA.toFixed(2)} vs ${scoreB.toFixed(2)})`,
      );
    }
  }

  return errors.length === startLen;
}

export function getDefaultLogicFiles(rootDir = ROOT_DIR) {
  const eventDir = path.join(rootDir, 'js', 'data', 'events');
  const engineDir = path.join(rootDir, 'js', 'engine');
  const eventFiles = fs.existsSync(eventDir)
    ? fs.readdirSync(eventDir).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(eventDir, f))
    : [];
  const engineFiles = fs.existsSync(engineDir)
    ? fs.readdirSync(engineDir).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(engineDir, f))
    : [];
  const ruleFiles = ['causal_graph.js', 'endings.js', 'factions.js', 'techs.js']
    .map((f) => path.join(rootDir, 'js', 'data', f))
    .filter((p) => fs.existsSync(p));
  return [...eventFiles, ...ruleFiles, ...engineFiles];
}

function isEra1HistoricalEvent(ev) {
  return (
    (ev.era === 1 && !Array.isArray(ev.eras))
    || Boolean(ev.id?.startsWith('hist_'))
    || Array.isArray(ev.actors)
    || Array.isArray(ev.targets)
  );
}

function validateCountriesAndFlags(countries, flagsDir, errors) {
  if (!Array.isArray(countries) || countries.length !== 193) {
    errors.push(`Expected strictly 193 UN member states, got ${Array.isArray(countries) ? countries.length : 0}`);
  }

  const iso3Set = new Set();
  const iso2Set = new Set();
  for (const c of countries || []) {
    if (!c || typeof c.iso3 !== 'string' || !/^[A-Z]{3}$/.test(c.iso3)) {
      errors.push(`Invalid country iso3: ${c?.iso3}`);
      continue;
    }
    if (FORBIDDEN_NON_UN.has(c.iso3)) {
      errors.push(`Forbidden non-UN entity present: ${c.iso3}`);
    }
    if (iso3Set.has(c.iso3)) errors.push(`Duplicate country iso3: ${c.iso3}`);
    iso3Set.add(c.iso3);

    if (typeof c.iso2 !== 'string' || !/^[A-Z]{2}$/.test(c.iso2)) {
      errors.push(`${c.iso3} invalid iso2: ${c.iso2}`);
    } else if (iso2Set.has(c.iso2)) {
      errors.push(`Duplicate country iso2: ${c.iso2}`);
    } else {
      iso2Set.add(c.iso2);
    }

    if (!VALID_CONTINENTS.has(c.continent)) errors.push(`${c.iso3} invalid continent: ${c.continent}`);
    if (!VALID_REGIONS.has(c.region)) errors.push(`${c.iso3} invalid region: ${c.region}`);
    if (typeof c.culture !== 'string' || !c.culture) errors.push(`${c.iso3} missing culture`);
    if (!Array.isArray(c.mapXY) || c.mapXY.length !== 2 || c.mapXY.some((v) => !Number.isFinite(v) || v < 0 || v > 1)) {
      errors.push(`${c.iso3} invalid mapXY`);
    }
    if (typeof c.seaLevelRisk !== 'boolean') errors.push(`${c.iso3} seaLevelRisk must be boolean`);

    const m = c.init2000;
    if (!m || !Number.isFinite(m.pop) || m.pop <= 0 || !Number.isFinite(m.gdp) || m.gdp <= 0 || !Number.isFinite(m.gdpPpp) || m.gdpPpp <= 0) {
      errors.push(`${c.iso3} invalid init2000 macro baselines`);
    } else {
      for (const mk of METRIC_KEYS) {
        if (!Number.isFinite(m[mk]) || m[mk] < 5 || m[mk] > 95) {
          errors.push(`${c.iso3} init2000.${mk} out of [5,95]: ${m[mk]}`);
        }
      }
    }
  }

  for (const iso3 of SEA_LEVEL_RISK_COUNTRIES) {
    const found = (countries || []).find((c) => c.iso3 === iso3);
    if (!found || found.seaLevelRisk !== true) {
      errors.push(`Sea-level risk country ${iso3} must exist with seaLevelRisk=true`);
    }
  }

  let flagCount = 0;
  if (!fs.existsSync(flagsDir)) {
    errors.push(`Missing flags directory: ${flagsDir}`);
  } else {
    const svgFiles = fs.readdirSync(flagsDir).filter((f) => f.endsWith('.svg'));
    flagCount = svgFiles.length;
    if (svgFiles.length !== 193) {
      errors.push(`Expected 193 flag SVG files in ${flagsDir}, found ${svgFiles.length}`);
    }
    for (const c of countries || []) {
      if (!c?.iso2) continue;
      const flagPath = path.join(flagsDir, `${c.iso2.toLowerCase()}.svg`);
      if (!fs.existsSync(flagPath)) {
        errors.push(`Missing SVG flag for ${c.iso3}: ${flagPath}`);
      } else {
        const svgText = fs.readFileSync(flagPath, 'utf8');
        if (!svgText.includes('<svg')) {
          errors.push(`Invalid SVG content for ${c.iso3}: ${flagPath}`);
        }
      }
    }
  }
  return flagCount;
}

function validateEventsCollection(events, errors, opts = {}) {
  const checkBalance = opts.checkBalance ?? true;
  const checkExpansionCoverage = Boolean(opts.checkExpansionCoverage);
  const skeletons = opts.skeletons ?? ALL_SKELETONS;
  if (!Array.isArray(events) || events.length === 0) {
    errors.push('ALL_EVENTS must be a non-empty array');
    return;
  }
  if (EVENT_ILLUSTRATION_KEYS.length !== 140) {
    errors.push(`Expected exactly 140 EVENT_ILLUSTRATION_KEYS, got ${EVENT_ILLUSTRATION_KEYS.length}`);
  }
  const validIllust = new Set(EVENT_ILLUSTRATION_KEYS);
  if (validIllust.size !== EVENT_ILLUSTRATION_KEYS.length) {
    errors.push('EVENT_ILLUSTRATION_KEYS contains duplicate entries');
  }
  for (const legacyKey of LEGACY_EVENT_ILLUSTRATION_KEYS) {
    if (!validIllust.has(legacyKey)) {
      errors.push(`EVENT_ILLUSTRATION_KEYS missing legacy key "${legacyKey}"`);
    }
  }
  const seenIds = new Set();
  const byId = new Map();

  for (let i = 0; i < events.length; i += 1) {
    const ev = events[i];
    if (!ev || typeof ev.id !== 'string' || ev.id.trim().length === 0) {
      errors.push(`Event at index ${i} missing valid string id`);
      continue;
    }
    if (seenIds.has(ev.id)) {
      errors.push(`Duplicate event id: ${ev.id}`);
    }
    seenIds.add(ev.id);
    byId.set(ev.id, ev);

    if (![1, 2, 3].includes(ev.era)) errors.push(`${ev.id}: invalid era ${ev.era}`);
    const illustKey = `${ev.category}_${ev.subtype}`;
    if (!validIllust.has(illustKey)) {
      errors.push(`${ev.id}: invalid category_subtype "${illustKey}" (not in 140 EVENT_ILLUSTRATION_KEYS)`);
    }
    if (!VALID_TYPES.has(ev.type)) errors.push(`${ev.id}: invalid type "${ev.type}"`);
    if (!VALID_PRESENTATIONS.has(ev.presentation)) errors.push(`${ev.id}: invalid presentation "${ev.presentation}"`);
    if (typeof ev.kind !== 'string' || ev.kind.trim().length === 0) errors.push(`${ev.id}: missing kind`);
    if (!Number.isFinite(ev.weight) || ev.weight <= 0) errors.push(`${ev.id}: invalid weight ${ev.weight}`);
    if (!VALID_ROLES.has(ev.speakerRole)) errors.push(`${ev.id}: invalid speakerRole "${ev.speakerRole}"`);

    if (isEra1HistoricalEvent(ev)) {
      if (ev.era !== 1) errors.push(`${ev.id}: historical event must have era === 1`);
      if (!Array.isArray(ev.actors)) errors.push(`${ev.id}: Era 1 historical event missing actors array`);
      if (!Array.isArray(ev.targets)) errors.push(`${ev.id}: Era 1 historical event missing targets array`);
      if (!Array.isArray(ev.options) || ev.options.length === 0) {
        errors.push(`${ev.id}: Era 1 historical event missing options`);
      } else {
        for (const opt of ev.options) {
          if (typeof opt?.cond !== 'function') {
            errors.push(`${ev.id}.${opt?.key}: Era 1 option missing cond() function`);
          }
          if (!opt?.fallbackOption) {
            errors.push(`${ev.id}.${opt?.key}: Era 1 option missing fallbackOption (Contextual Fallback)`);
          }
        }
      }
      if (Array.isArray(ev.actors) && ev.actors.length > 0) {
        if (!Array.isArray(ev.actorOptions) || ev.actorOptions.length < 2) {
          errors.push(`${ev.id}: Era 1 actor event missing actorOptions (>=2)`);
        } else if (!ev.actorOptions.some((o) => /refuse|decline|abstain|stay_out/i.test(o.key || ''))) {
          errors.push(`${ev.id}: Era 1 actorOptions missing refuse/decline option`);
        }
      }
      if (Array.isArray(ev.targets) && ev.targets.length > 0) {
        if (!Array.isArray(ev.targetOptions) || ev.targetOptions.length < 1) {
          errors.push(`${ev.id}: Era 1 target event missing targetOptions`);
        } else if (!ev.targetOptions.some((o) => typeof o.dynamicEffects === 'function')) {
          errors.push(`${ev.id}: Era 1 targetOptions missing dynamicEffects branch`);
        }
      }
    }

    if (checkBalance) {
      validateOptionBalance(ev, errors);
    }
  }

  const seaUnionKeys = new Set();
  for (const warnYear of [2035, 2050, 2062]) {
    const warnId = `sea_level_warning_${warnYear}`;
    const ev = byId.get(warnId);
    if (!ev) {
      errors.push(`Missing mandatory seaLevelRisk warning event: ${warnId}`);
      continue;
    }
    if (ev.forceOnYear !== warnYear) {
      errors.push(`${warnId}: forceOnYear must be ${warnYear}, got ${ev.forceOnYear}`);
    }
    if (typeof ev.cond !== 'function') {
      errors.push(`${warnId}: missing seaLevelRisk cond() guard`);
    }
    const warnOpts = Array.isArray(ev.options) ? ev.options : [];
    if (warnOpts.length !== 2 && (!checkBalance || ev.type === 'log')) {
      errors.push(`${warnId}: must have strictly 2 options, got ${warnOpts.length}`);
    }
    for (const o of warnOpts) {
      if (o?.key) seaUnionKeys.add(o.key);
    }
  }
  for (const requiredOpt of SEA_LEVEL_REQUIRED_OPTIONS) {
    if (!seaUnionKeys.has(requiredOpt)) {
      errors.push(
        `sea_level_warning_2035/2050/2062: union missing required sea-level survival option "${requiredOpt}"`,
      );
    }
  }

  if (checkExpansionCoverage) {
    if (events.length < MIN_TOTAL_EVENTS) {
      errors.push(`Expected at least ${MIN_TOTAL_EVENTS} total events, got ${events.length}`);
    }
    const subtypeCounts = new Map(EVENT_ILLUSTRATION_KEYS.map((k) => [k, 0]));
    for (const ev of events) {
      const k = `${ev?.category}_${ev?.subtype}`;
      if (subtypeCounts.has(k)) {
        subtypeCounts.set(k, subtypeCounts.get(k) + 1);
      }
    }
    for (const key of EVENT_ILLUSTRATION_KEYS) {
      const count = subtypeCounts.get(key) || 0;
      if (count < MIN_EVENTS_PER_SUBTYPE) {
        errors.push(`Illustration subtype "${key}" has ${count} events (expected >= ${MIN_EVENTS_PER_SUBTYPE})`);
      }
    }

    const choiceSkelCounts = new Map(EVENT_ILLUSTRATION_KEYS.map((k) => [k, 0]));
    for (const skel of skeletons || []) {
      if (skel?.type === 'choice') {
        const k = `${skel.category}_${skel.subtype}`;
        if (choiceSkelCounts.has(k)) {
          choiceSkelCounts.set(k, choiceSkelCounts.get(k) + 1);
        }
      }
    }
    for (const key of EVENT_ILLUSTRATION_KEYS) {
      const count = choiceSkelCounts.get(key) || 0;
      if (count < MIN_CHOICE_SKELETONS_PER_SUBTYPE) {
        errors.push(
          `Illustration subtype "${key}" has ${count} choice skeleton(s) (expected >= ${MIN_CHOICE_SKELETONS_PER_SUBTYPE})`,
        );
      }
    }
  }
}

function validateNoHardcodedChinese(logicFiles, overrides, errors) {
  const checked = new Map();
  for (const fp of logicFiles || []) {
    if (fs.existsSync(fp)) {
      checked.set(fp, fs.readFileSync(fp, 'utf8'));
    }
  }
  if (overrides && typeof overrides === 'object') {
    for (const [label, src] of Object.entries(overrides)) {
      checked.set(label, String(src ?? ''));
    }
  }
  for (const [label, content] of checked.entries()) {
    const m = content.match(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/);
    if (m) {
      errors.push(`Hardcoded Chinese character "${m[0]}" found in logic module ${label}`);
    }
  }
}

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function samplesPerPixelForColorType(colorType) {
  if (colorType === 6) return 4;
  if (colorType === 4) return 2;
  if (colorType === 2) return 3;
  if (colorType === 3 || colorType === 0) return 1;
  return 0;
}

function readRowPixelAlpha(rowBuf, x, colorType, bitDepth, trnsBuf) {
  if (colorType === 6) {
    return bitDepth === 16 ? rowBuf[x * 8 + 6] : rowBuf[x * 4 + 3];
  }
  if (colorType === 4) {
    return bitDepth === 16 ? rowBuf[x * 4 + 2] : rowBuf[x * 2 + 1];
  }
  if (colorType === 3) {
    let idx = 0;
    if (bitDepth === 8) {
      idx = rowBuf[x];
    } else if (bitDepth === 4) {
      idx = (rowBuf[x >> 1] >> ((1 - (x & 1)) * 4)) & 0x0f;
    } else if (bitDepth === 2) {
      idx = (rowBuf[x >> 2] >> ((3 - (x & 3)) * 2)) & 0x03;
    } else if (bitDepth === 1) {
      idx = (rowBuf[x >> 3] >> (7 - (x & 7))) & 0x01;
    }
    if (!trnsBuf) return 255;
    return idx < trnsBuf.length ? trnsBuf[idx] : 255;
  }
  return 255;
}

export function hammingDistance64(hashA, hashB) {
  let diff = hashA ^ hashB;
  let count = 0;
  while (diff > 0n) {
    diff &= diff - 1n;
    count += 1;
  }
  return count;
}

export function formatAHashHex(hash) {
  return hash.toString(16).padStart(16, '0');
}

function unpackSubByteSample(rowBuf, x, bitDepth) {
  if (bitDepth === 8) return rowBuf[x];
  if (bitDepth === 4) return (rowBuf[x >> 1] >> ((1 - (x & 1)) * 4)) & 0x0f;
  if (bitDepth === 2) return (rowBuf[x >> 2] >> ((3 - (x & 3)) * 2)) & 0x03;
  if (bitDepth === 1) return (rowBuf[x >> 3] >> (7 - (x & 7))) & 0x01;
  return 0;
}

export function inspectPngFile(filePath, { decodeCorners = false, decodePixels = false, decodeMetrics = false } = {}) {
  const needIdat = decodeCorners || decodePixels || decodeMetrics;
  let buf;
  try {
    buf = fs.readFileSync(filePath);
  } catch (err) {
    return { error: `Unable to read PNG ${filePath}: ${err.message}` };
  }
  if (buf.length < 33 || !buf.subarray(0, 8).equals(PNG_SIG)) {
    return { error: `Invalid PNG signature in ${filePath}` };
  }

  let offset = 8;
  let ihdr = null;
  let trnsBuf = null;
  let plteBuf = null;
  const idatChunks = [];

  while (offset + 12 <= buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > buf.length) {
      return { error: `Truncated PNG chunk "${type}" in ${filePath}` };
    }
    const chunkData = buf.subarray(dataStart, dataEnd);
    if (type === 'IHDR') {
      if (len < 13) return { error: `Malformed IHDR in ${filePath}` };
      ihdr = {
        width: chunkData.readUInt32BE(0),
        height: chunkData.readUInt32BE(4),
        bitDepth: chunkData[8],
        colorType: chunkData[9],
        interlace: chunkData[12],
      };
    } else if (type === 'PLTE') {
      plteBuf = Buffer.from(chunkData);
    } else if (type === 'tRNS') {
      trnsBuf = Buffer.from(chunkData);
    } else if (type === 'IDAT') {
      if (!needIdat) break;
      idatChunks.push(chunkData);
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  if (!ihdr) {
    return { error: `Missing IHDR chunk in ${filePath}` };
  }

  const hasAlpha =
    ihdr.colorType === 6
    || ihdr.colorType === 4
    || ((ihdr.colorType === 3 || ihdr.colorType === 2 || ihdr.colorType === 0) && Boolean(trnsBuf));

  if (!needIdat) {
    return { ...ihdr, hasAlpha, corners: null, alphaGrid: null, metrics: null };
  }

  if (ihdr.interlace !== 0) {
    return { error: `Interlaced PNG not supported for pixel inspection: ${filePath}` };
  }
  const samples = samplesPerPixelForColorType(ihdr.colorType);
  if (!samples) {
    return { error: `Unsupported PNG colorType ${ihdr.colorType} in ${filePath}` };
  }
  if (decodeMetrics && ihdr.colorType === 3 && !plteBuf) {
    return { error: `Missing PLTE chunk for indexed PNG ${filePath}` };
  }

  let inflated;
  try {
    inflated = zlib.inflateSync(Buffer.concat(idatChunks));
  } catch (err) {
    return { error: `Corrupt PNG IDAT stream in ${filePath}: ${err.message}` };
  }

  const { width: w, height: h, colorType, bitDepth } = ihdr;
  const rowBytes = Math.ceil((w * samples * bitDepth) / 8);
  const stride = 1 + rowBytes;
  if (inflated.length < h * stride) {
    return { error: `Incomplete PNG scanlines in ${filePath}` };
  }

  const filterBpp = Math.max(1, Math.ceil((samples * bitDepth) / 8));
  let prevRow = Buffer.alloc(rowBytes, 0);
  let curRow = Buffer.alloc(rowBytes, 0);
  const alphaGrid = decodePixels ? new Uint8Array(w * h) : null;
  let tl = 255;
  let tr = 255;
  let bl = 255;
  let br = 255;

  const cornerPatch = Math.min(8, w, h);
  const edgeStrip = Math.min(2, w, h);
  const cornerSums = decodeMetrics ? new Float64Array(12) : null;
  const cornerAlphaSums = decodeMetrics ? new Float64Array(4) : null;
  const cornerMinAlpha = decodeMetrics ? new Uint8Array([255, 255, 255, 255]) : null;
  const cornerCounts = decodeMetrics ? new Uint32Array(4) : null;
  const trnsGrayKey = trnsBuf && colorType === 0 && trnsBuf.length >= 2 ? trnsBuf.readUInt16BE(0) : -1;
  const trnsRgbKeyR = trnsBuf && colorType === 2 && trnsBuf.length >= 6 ? trnsBuf.readUInt16BE(0) : -1;
  const trnsRgbKeyG = trnsBuf && colorType === 2 && trnsBuf.length >= 6 ? trnsBuf.readUInt16BE(2) : -1;
  const trnsRgbKeyB = trnsBuf && colorType === 2 && trnsBuf.length >= 6 ? trnsBuf.readUInt16BE(4) : -1;
  const cellSums = decodeMetrics ? new Float64Array(64) : null;
  const cellCounts = decodeMetrics ? new Uint32Array(64) : null;
  const edgeSums = decodeMetrics ? new Float64Array(4) : null;
  const edgeCounts = decodeMetrics ? new Uint32Array(4) : null;
  const xBins = decodeMetrics ? new Uint8Array(w) : null;
  if (xBins) {
    for (let x = 0; x < w; x += 1) {
      xBins[x] = Math.min(7, Math.floor((x * 8) / w));
    }
  }
  const grayScale = colorType === 0 && bitDepth < 8 ? 255 / ((1 << bitDepth) - 1) : 1;
  let lumaSum = 0;
  let lumaSqSum = 0;

  for (let y = 0; y < h; y += 1) {
    const rowStart = y * stride;
    const filterType = inflated[rowStart];
    const scan = inflated.subarray(rowStart + 1, rowStart + 1 + rowBytes);
    for (let i = 0; i < rowBytes; i += 1) {
      const xByte = scan[i];
      const a = i >= filterBpp ? curRow[i - filterBpp] : 0;
      const b = prevRow[i];
      const c = i >= filterBpp ? prevRow[i - filterBpp] : 0;
      if (filterType === 0) curRow[i] = xByte;
      else if (filterType === 1) curRow[i] = (xByte + a) & 0xff;
      else if (filterType === 2) curRow[i] = (xByte + b) & 0xff;
      else if (filterType === 3) curRow[i] = (xByte + ((a + b) >> 1)) & 0xff;
      else if (filterType === 4) curRow[i] = (xByte + paethPredictor(a, b, c)) & 0xff;
      else return { error: `Unknown PNG filter type ${filterType} in ${filePath}` };
    }
    if (decodePixels) {
      const rowOffset = y * w;
      for (let x = 0; x < w; x += 1) {
        alphaGrid[rowOffset + x] = readRowPixelAlpha(curRow, x, colorType, bitDepth, trnsBuf);
      }
    }
    if (decodeMetrics) {
      const yBinBase = Math.min(7, Math.floor((y * 8) / h)) * 8;
      const inTopPatch = y < cornerPatch;
      const inBotPatch = y >= h - cornerPatch;
      const inTopEdge = y < edgeStrip;
      const inBotEdge = y >= h - edgeStrip;
      const rightPatchStart = w - cornerPatch;
      const rightEdgeStart = w - edgeStrip;

      for (let x = 0; x < w; x += 1) {
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 255;
        if (colorType === 2) {
          if (bitDepth === 8) {
            const p = x * 3;
            r = curRow[p];
            g = curRow[p + 1];
            b = curRow[p + 2];
            if (trnsRgbKeyR >= 0 && r === trnsRgbKeyR && g === trnsRgbKeyG && b === trnsRgbKeyB) {
              a = 0;
            }
          } else {
            const p = x * 6;
            r = curRow[p];
            g = curRow[p + 2];
            b = curRow[p + 4];
            if (
              trnsRgbKeyR >= 0
              && ((r << 8) | curRow[p + 1]) === trnsRgbKeyR
              && ((g << 8) | curRow[p + 3]) === trnsRgbKeyG
              && ((b << 8) | curRow[p + 5]) === trnsRgbKeyB
            ) {
              a = 0;
            }
          }
        } else if (colorType === 6) {
          if (bitDepth === 8) {
            const p = x * 4;
            r = curRow[p];
            g = curRow[p + 1];
            b = curRow[p + 2];
            a = curRow[p + 3];
          } else {
            const p = x * 8;
            r = curRow[p];
            g = curRow[p + 2];
            b = curRow[p + 4];
            a = curRow[p + 6];
          }
        } else if (colorType === 3) {
          const palIdx = unpackSubByteSample(curRow, x, bitDepth);
          const idx = palIdx * 3;
          if (idx + 2 < plteBuf.length) {
            r = plteBuf[idx];
            g = plteBuf[idx + 1];
            b = plteBuf[idx + 2];
          }
          if (trnsBuf && palIdx < trnsBuf.length) {
            a = trnsBuf[palIdx];
          }
        } else if (colorType === 0) {
          const rawSample = bitDepth === 16
            ? ((curRow[x * 2] << 8) | curRow[x * 2 + 1])
            : unpackSubByteSample(curRow, x, bitDepth);
          const v = bitDepth === 16
            ? curRow[x * 2]
            : bitDepth === 8
              ? rawSample
              : Math.round(rawSample * grayScale);
          r = v;
          g = v;
          b = v;
          if (trnsGrayKey >= 0 && rawSample === trnsGrayKey) {
            a = 0;
          }
        } else if (colorType === 4) {
          if (bitDepth === 16) {
            const v = curRow[x * 4];
            r = v;
            g = v;
            b = v;
            a = curRow[x * 4 + 2];
          } else {
            const v = curRow[x * 2];
            r = v;
            g = v;
            b = v;
            a = curRow[x * 2 + 1];
          }
        }

        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        lumaSum += luma;
        lumaSqSum += luma * luma;

        const cellIdx = yBinBase + xBins[x];
        cellSums[cellIdx] += luma;
        cellCounts[cellIdx] += 1;

        if (inTopPatch) {
          if (x < cornerPatch) {
            cornerSums[0] += r;
            cornerSums[1] += g;
            cornerSums[2] += b;
            cornerAlphaSums[0] += a;
            if (a < cornerMinAlpha[0]) cornerMinAlpha[0] = a;
            cornerCounts[0] += 1;
          }
          if (x >= rightPatchStart) {
            cornerSums[3] += r;
            cornerSums[4] += g;
            cornerSums[5] += b;
            cornerAlphaSums[1] += a;
            if (a < cornerMinAlpha[1]) cornerMinAlpha[1] = a;
            cornerCounts[1] += 1;
          }
        }
        if (inBotPatch) {
          if (x < cornerPatch) {
            cornerSums[6] += r;
            cornerSums[7] += g;
            cornerSums[8] += b;
            cornerAlphaSums[2] += a;
            if (a < cornerMinAlpha[2]) cornerMinAlpha[2] = a;
            cornerCounts[2] += 1;
          }
          if (x >= rightPatchStart) {
            cornerSums[9] += r;
            cornerSums[10] += g;
            cornerSums[11] += b;
            cornerAlphaSums[3] += a;
            if (a < cornerMinAlpha[3]) cornerMinAlpha[3] = a;
            cornerCounts[3] += 1;
          }
        }
        if (inTopEdge) {
          edgeSums[0] += luma;
          edgeCounts[0] += 1;
        }
        if (inBotEdge) {
          edgeSums[1] += luma;
          edgeCounts[1] += 1;
        }
        if (x < edgeStrip) {
          edgeSums[2] += luma;
          edgeCounts[2] += 1;
        }
        if (x >= rightEdgeStart) {
          edgeSums[3] += luma;
          edgeCounts[3] += 1;
        }
      }
    }
    if (y === 0) {
      tl = readRowPixelAlpha(curRow, 0, colorType, bitDepth, trnsBuf);
      tr = readRowPixelAlpha(curRow, w - 1, colorType, bitDepth, trnsBuf);
    }
    if (y === h - 1) {
      bl = readRowPixelAlpha(curRow, 0, colorType, bitDepth, trnsBuf);
      br = readRowPixelAlpha(curRow, w - 1, colorType, bitDepth, trnsBuf);
    }
    const swap = prevRow;
    prevRow = curRow;
    curRow = swap;
  }

  let metrics = null;
  if (decodeMetrics) {
    const totalPx = Math.max(1, w * h);
    const lumaMean = lumaSum / totalPx;
    const lumaStddev = Math.sqrt(Math.max(0, lumaSqSum / totalPx - lumaMean * lumaMean));
    const labels = ['tl', 'tr', 'bl', 'br'];
    const cornerMeans = labels.map((label, idx) => {
      const cnt = Math.max(1, cornerCounts[idx]);
      const r = cornerSums[idx * 3] / cnt;
      const g = cornerSums[idx * 3 + 1] / cnt;
      const b = cornerSums[idx * 3 + 2] / cnt;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      return {
        label,
        r,
        g,
        b,
        max,
        min,
        spread: max - min,
        minAlpha: cornerMinAlpha[idx],
        meanAlpha: cornerAlphaSums[idx] / cnt,
      };
    });
    const cellMeans = new Float64Array(64);
    let cellTotal = 0;
    for (let i = 0; i < 64; i += 1) {
      const m = cellCounts[i] > 0 ? cellSums[i] / cellCounts[i] : 0;
      cellMeans[i] = m;
      cellTotal += m;
    }
    const cellAvg = cellTotal / 64;
    let aHash = 0n;
    for (let i = 0; i < 64; i += 1) {
      if (cellMeans[i] >= cellAvg) {
        aHash |= (1n << BigInt(i));
      }
    }
    const edgeMeans = [0, 1, 2, 3].map((i) => (edgeCounts[i] > 0 ? edgeSums[i] / edgeCounts[i] : 0));
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    metrics = { sha256, cornerMeans, lumaMean, lumaStddev, aHash, edgeMeans };
  }

  return { ...ihdr, hasAlpha, corners: [tl, tr, bl, br], alphaGrid, metrics };
}

function validateEventArtManifest(assetsDir, errors) {
  const manifestRel = path.join('events', 'manifest.json');
  const manifestPath = path.join(assetsDir, manifestRel);
  if (!fs.existsSync(manifestPath)) {
    errors.push(`Missing event art manifest: assets/${manifestRel}`);
    return null;
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in assets/${manifestRel}: ${err.message}`);
    return null;
  }
  if (!data || typeof data !== 'object' || !Array.isArray(data.available)) {
    errors.push(`Invalid assets/${manifestRel}: expected object with "available" array`);
    return null;
  }
  const validIllust = new Set(EVENT_ILLUSTRATION_KEYS);
  const seen = new Set();
  const keys = [];
  for (const entry of data.available) {
    if (typeof entry !== 'string' || !validIllust.has(entry)) {
      errors.push(`Invalid key "${String(entry)}" in assets/${manifestRel} (not in 140 EVENT_ILLUSTRATION_KEYS)`);
      continue;
    }
    if (seen.has(entry)) {
      errors.push(`Duplicate key "${entry}" in assets/${manifestRel}`);
      continue;
    }
    seen.add(entry);
    keys.push(entry);
  }
  for (const legacyKey of LEGACY_EVENT_ILLUSTRATION_KEYS) {
    if (!seen.has(legacyKey)) {
      errors.push(`assets/${manifestRel} missing required legacy key "${legacyKey}"`);
    }
  }
  return keys;
}

function validateEventBannerFiles(assetsDir, keys, errors, label = 'M2', { allowV6Height = false } = {}) {
  for (const key of keys) {
    const rel = path.join('events', `${key}.png`);
    const fullPath = path.join(assetsDir, rel);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing ${label} event illustration: assets/${rel}`);
      continue;
    }
    const size = fs.statSync(fullPath).size;
    if (size > MAX_EVENT_BYTES) {
      errors.push(`${label} event illustration assets/${rel} exceeds 450 KB (${size} bytes)`);
    }
    const png = inspectPngFile(fullPath);
    if (png.error) {
      errors.push(png.error);
    } else {
      const validHeight = png.height === 640 || (allowV6Height && png.height === 576);
      if (png.width !== 1024 || !validHeight) {
        const expected = allowV6Height ? '1024x640 or 1024x576' : '1024x640';
        errors.push(`${label} event illustration assets/${rel} must be ${expected}, got ${png.width}x${png.height}`);
      }
    }
  }
}

function validateM2EventBanners(assetsDir, errors) {
  const manifestPath = path.join(assetsDir, 'events', 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifestKeys = validateEventArtManifest(assetsDir, errors);
    if (manifestKeys) {
      validateEventBannerFiles(assetsDir, manifestKeys, errors, 'M2');
    }
    return;
  }
  validateEventBannerFiles(assetsDir, LEGACY_EVENT_ILLUSTRATION_KEYS, errors, 'M2');
}

function validateP2EventAssets(assetsDir, errors) {
  const manifestKeys = validateEventArtManifest(assetsDir, errors);
  const keysToCheck = manifestKeys
    ? [...new Set([...LEGACY_EVENT_ILLUSTRATION_KEYS, ...manifestKeys])]
    : LEGACY_EVENT_ILLUSTRATION_KEYS;
  validateEventBannerFiles(assetsDir, keysToCheck, errors, 'P2', { allowV6Height: true });
  return manifestKeys ? manifestKeys.length : 0;
}

function validateM2WorldMap(assetsDir, errors) {
  const mapRel = path.join('map', 'world_blur_dq.png');
  const fullPath = path.join(assetsDir, mapRel);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing M2 blurred world map: assets/${mapRel}`);
    return;
  }
  const size = fs.statSync(fullPath).size;
  if (size > MAX_MAP_BYTES) {
    errors.push(`M2 blurred world map assets/${mapRel} exceeds 600 KB (${size} bytes)`);
  }
  const png = inspectPngFile(fullPath);
  if (png.error) {
    errors.push(png.error);
  } else if (png.width !== 1600 || png.height !== 900) {
    errors.push(`M2 blurred world map assets/${mapRel} must be 1600x900, got ${png.width}x${png.height}`);
  }
}

function validateM2Officials(assetsDir, errors) {
  for (const role of VALID_ROLES) {
    for (const variant of OFFICIAL_VARIANTS) {
      const rel = path.join('officials', `${role}_${variant}.png`);
      const fullPath = path.join(assetsDir, rel);
      if (!fs.existsSync(fullPath)) {
        errors.push(`Missing M2 official portrait: assets/${rel}`);
        continue;
      }
      const size = fs.statSync(fullPath).size;
      if (size > MAX_OFFICIAL_BYTES) {
        errors.push(`M2 official portrait assets/${rel} exceeds 180 KB (${size} bytes)`);
      }
      const png = inspectPngFile(fullPath, { decodeCorners: true });
      if (png.error) {
        errors.push(png.error);
        continue;
      }
      if (png.width !== 512 || png.height !== 512) {
        errors.push(`M2 official portrait assets/${rel} must be 512x512, got ${png.width}x${png.height}`);
      }
      if (!png.hasAlpha) {
        errors.push(`M2 official portrait assets/${rel} must have an alpha channel`);
      } else if (png.corners && png.corners.some((a) => a !== 0)) {
        errors.push(`M2 official portrait assets/${rel} corners must be transparent (alpha=0), got [${png.corners.join(',')}]`);
      }
    }
  }
}

function validateM2Atlases(assetsDir, errors) {
  for (const atlas of ATLAS_NAMES) {
    const pngRel = path.join('atlases', `${atlas}.png`);
    const jsonRel = path.join('atlases', `${atlas}.json`);
    const pngPath = path.join(assetsDir, pngRel);
    const jsonPath = path.join(assetsDir, jsonRel);
    const expectedW = atlas === 'ui_dq_atlas' ? 2048 : 1024;
    const expectedH = 1024;

    let png = null;
    if (!fs.existsSync(pngPath)) {
      errors.push(`Missing M2 atlas image: assets/${pngRel}`);
    } else {
      png = inspectPngFile(pngPath, { decodePixels: true });
      if (png.error) {
        errors.push(png.error);
        png = null;
      } else {
        if (png.width !== expectedW || png.height !== expectedH) {
          errors.push(`M2 atlas image assets/${pngRel} must be ${expectedW}x${expectedH}, got ${png.width}x${png.height}`);
        }
        if (!png.hasAlpha) {
          errors.push(`M2 atlas image assets/${pngRel} must have an alpha channel`);
        }
      }
    }

    if (!fs.existsSync(jsonPath)) {
      errors.push(`Missing M2 atlas manifest: assets/${jsonRel}`);
      continue;
    }

    let data;
    try {
      data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    } catch (err) {
      errors.push(`Unparseable JSON in assets/${jsonRel}: ${err.message}`);
      continue;
    }

    const width = Number(data?.width ?? 0);
    const height = Number(data?.height ?? 0);
    const framesObj = data?.frames && typeof data.frames === 'object' ? data.frames : null;
    const frames = framesObj ? Object.entries(framesObj) : [];

    if (!Number.isFinite(width) || !Number.isFinite(height) || width !== expectedW || height !== expectedH || frames.length === 0) {
      errors.push(`Invalid M2 atlas manifest dimensions/frames in assets/${jsonRel} (expected ${expectedW}x${expectedH})`);
    }
    if (typeof data?.image !== 'string' || !data.image.trim()) {
      errors.push(`Missing image path in assets/${jsonRel}`);
    }

    for (const [fname, rect] of frames) {
      const x = typeof rect?.x === 'number' ? rect.x : NaN;
      const y = typeof rect?.y === 'number' ? rect.y : NaN;
      const w = typeof rect?.w === 'number' ? rect.w : NaN;
      const h = typeof rect?.h === 'number' ? rect.h : NaN;
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h)
        || x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > width || y + h > height) {
        errors.push(`Out-of-bounds frame "${fname}" in assets/${jsonRel}`);
        continue;
      }
      if (png?.alphaGrid && x + w <= png.width && y + h <= png.height) {
        const ix0 = Math.floor(x);
        const iy0 = Math.floor(y);
        const ix1 = Math.ceil(x + w);
        const iy1 = Math.ceil(y + h);
        let nonTransparent = 0;
        for (let py = iy0; py < iy1 && nonTransparent === 0; py += 1) {
          const rowBase = py * png.width;
          for (let px = ix0; px < ix1; px += 1) {
            if (png.alphaGrid[rowBase + px] > 0) {
              nonTransparent += 1;
              break;
            }
          }
        }
        if (nonTransparent === 0) {
          errors.push(`Empty transparent frame "${fname}" in assets/${pngRel} (0 non-transparent pixels)`);
        }
      }
    }

    const expectedKeys = atlas === 'ui_dq_atlas'
      ? UI_SLICE_KEYS
      : atlas === 'icons_moods'
        ? MOOD_KEYS
        : ATLAS_KEY_SETS[atlas];

    for (const reqKey of expectedKeys || []) {
      if (!framesObj || !Object.prototype.hasOwnProperty.call(framesObj, reqKey)) {
        errors.push(`Missing required sprite key "${reqKey}" in assets/${jsonRel}`);
      }
    }

    if (atlas === 'ui_dq_atlas') {
      const ns = data?.nineSlice;
      if (!ns || typeof ns !== 'object') {
        errors.push(`Missing nineSlice metadata in assets/${jsonRel}`);
      } else {
        for (const reqNs of ['panel_blue_9slice', 'scroll_parchment_9slice']) {
          if (!ns[reqNs]) {
            errors.push(`Missing nineSlice rect for "${reqNs}" in assets/${jsonRel}`);
          }
        }
        for (const [nsKey, inset] of Object.entries(ns)) {
          const frame = framesObj?.[nsKey];
          if (!frame) continue;
          const top = typeof inset?.top === 'number' ? inset.top : NaN;
          const right = typeof inset?.right === 'number' ? inset.right : NaN;
          const bottom = typeof inset?.bottom === 'number' ? inset.bottom : NaN;
          const left = typeof inset?.left === 'number' ? inset.left : NaN;
          if (![top, right, bottom, left].every(Number.isFinite)
            || top < 0 || right < 0 || bottom < 0 || left < 0
            || left + right >= frame.w || top + bottom >= frame.h) {
            errors.push(`Invalid nineSlice insets for "${nsKey}" in assets/${jsonRel}`);
          }
        }
      }
    }
  }
}

function validateM2ArtAssets(assetsDir, onlySet, errors) {
  if (onlySet.has('events')) validateM2EventBanners(assetsDir, errors);
  if (onlySet.has('map')) validateM2WorldMap(assetsDir, errors);
  if (onlySet.has('officials')) validateM2Officials(assetsDir, errors);
  if (onlySet.has('atlases')) validateM2Atlases(assetsDir, errors);
}

function validateV6Officials(assetsDir, errors) {
  for (const role of VALID_ROLES) {
    for (const variant of OFFICIAL_VARIANTS) {
      const rel = path.join('officials', `${role}_${variant}.png`);
      const fullPath = path.join(assetsDir, rel);
      if (!fs.existsSync(fullPath)) {
        errors.push(`Missing v6 official portrait: assets/${rel}`);
        continue;
      }
      const size = fs.statSync(fullPath).size;
      if (size > MAX_OFFICIAL_BYTES) {
        errors.push(`v6 official portrait assets/${rel} exceeds 180 KB (${size} bytes)`);
      }
      const png = inspectPngFile(fullPath, { decodeMetrics: true });
      if (png.error) {
        errors.push(png.error);
        continue;
      }
      if (png.width !== V6_OFFICIAL_WIDTH || png.height !== V6_OFFICIAL_HEIGHT) {
        errors.push(`v6 official portrait assets/${rel} must be ${V6_OFFICIAL_WIDTH}x${V6_OFFICIAL_HEIGHT}, got ${png.width}x${png.height}`);
      }
      const { cornerMeans, lumaStddev } = png.metrics;
      for (const c of cornerMeans) {
        if (c.minAlpha < 255) {
          errors.push(
            `v6 official portrait assets/${rel} corner ${c.label} must be opaque (alpha=255), got transparent pixel minAlpha=${c.minAlpha} meanAlpha=${c.meanAlpha.toFixed(1)}`,
          );
        } else if (c.max > V6_CORNER_MAX_CHANNEL || c.spread > V6_CORNER_MAX_SPREAD) {
          errors.push(
            `v6 official portrait assets/${rel} corner ${c.label} failed charcoal check: rgb(${c.r.toFixed(0)},${c.g.toFixed(0)},${c.b.toFixed(0)}) max=${c.max.toFixed(1)} spread=${c.spread.toFixed(1)} (expected max<=${V6_CORNER_MAX_CHANNEL}, spread<=${V6_CORNER_MAX_SPREAD})`,
          );
        }
      }
      if (lumaStddev < V6_OFFICIAL_MIN_STDDEV) {
        errors.push(
          `v6 official portrait assets/${rel} failed non-blank variance check (stddev=${lumaStddev.toFixed(2)} < ${V6_OFFICIAL_MIN_STDDEV})`,
        );
      }
    }
  }
}

function validateV6Events(assetsDir, errors) {
  const manifestKeys = validateEventArtManifest(assetsDir, errors);
  if (manifestKeys) {
    const manifestSet = new Set(manifestKeys);
    const missingFromManifest = EVENT_ILLUSTRATION_KEYS.filter((k) => !manifestSet.has(k));
    if (missingFromManifest.length > 0) {
      errors.push(
        `v6 assets/events/manifest.json must list all ${EVENT_ILLUSTRATION_KEYS.length}/${EVENT_ILLUSTRATION_KEYS.length} keys (missing ${missingFromManifest.length}, e.g. ${missingFromManifest.slice(0, 5).join(', ')})`,
      );
    }
  }

  const seenSha = new Map();
  const decoded = [];

  for (const key of EVENT_ILLUSTRATION_KEYS) {
    const rel = path.join('events', `${key}.png`);
    const fullPath = path.join(assetsDir, rel);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing v6 event illustration: assets/${rel}`);
      continue;
    }
    const size = fs.statSync(fullPath).size;
    if (size > MAX_EVENT_V6_BYTES) {
      errors.push(`v6 event illustration assets/${rel} exceeds 400 KB (${size} bytes)`);
    }
    const png = inspectPngFile(fullPath, { decodeMetrics: true });
    if (png.error) {
      errors.push(png.error);
      continue;
    }
    if (png.width !== V6_EVENT_WIDTH || png.height !== V6_EVENT_HEIGHT) {
      errors.push(`v6 event illustration assets/${rel} must be ${V6_EVENT_WIDTH}x${V6_EVENT_HEIGHT}, got ${png.width}x${png.height}`);
    }
    const { sha256, lumaStddev, aHash } = png.metrics;
    if (lumaStddev < V6_EVENT_MIN_STDDEV) {
      errors.push(
        `v6 event illustration assets/${rel} failed non-blank variance check (stddev=${lumaStddev.toFixed(2)} < ${V6_EVENT_MIN_STDDEV})`,
      );
    }
    if (seenSha.has(sha256)) {
      errors.push(
        `v6 event illustration assets/${rel} has duplicate SHA-256 matching assets/events/${seenSha.get(sha256)}.png (${sha256.slice(0, 12)})`,
      );
    } else {
      seenSha.set(sha256, key);
    }
    decoded.push({ key, sha256, aHash });
  }

  for (let i = 0; i < decoded.length; i += 1) {
    for (let j = i + 1; j < decoded.length; j += 1) {
      if (decoded[i].sha256 === decoded[j].sha256) continue;
      const dist = hammingDistance64(decoded[i].aHash, decoded[j].aHash);
      if (dist < V6_AHASH_MIN_HAMMING) {
        errors.push(
          `v6 event illustration assets/events/${decoded[j].key}.png has near-duplicate 8x8 aHash with assets/events/${decoded[i].key}.png (hamming=${dist} <= ${V6_AHASH_MIN_HAMMING - 1})`,
        );
      }
    }
  }
}

function validateV6ArtAssets(assetsDir, onlySet, errors) {
  if (onlySet.has('events')) validateV6Events(assetsDir, errors);
  if (onlySet.has('map')) validateM2WorldMap(assetsDir, errors);
  if (onlySet.has('officials')) validateV6Officials(assetsDir, errors);
  if (onlySet.has('atlases')) validateM2Atlases(assetsDir, errors);
}

function resolveOnlyTargets(onlyOpt, errors) {
  if (onlyOpt == null) {
    return new Set(VALID_ONLY_TARGETS);
  }
  const rawList = Array.isArray(onlyOpt)
    ? onlyOpt
    : String(onlyOpt).split(',');
  const tokens = rawList.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
  if (tokens.length === 0) {
    errors.push('Empty --only filter (expected events, map, officials, atlases)');
    return new Set();
  }
  const selected = new Set();
  for (const tok of tokens) {
    if (!VALID_ONLY_TARGETS.has(tok)) {
      errors.push(`Unsupported --only target "${tok}" (expected events, map, officials, atlases)`);
    } else {
      selected.add(tok);
    }
  }
  return selected;
}

/**
 * Validate UN-193 countries, SVG flags, event schemas, Era 1 hooks, seaLevelRisk warnings,
 * zero hardcoded Chinese in logic modules, and (for stage 'm2') M2 art assets.
 * @param {object} [opts]
 * @returns {{ ok: boolean, stage: string, errors: string[], warnings: string[], stats: object }}
 */
export function validateEvents(opts = {}) {
  const stage = String(opts.stage || 'm1').toLowerCase();
  const countries = opts.countries ?? COUNTRIES_193;
  const events = opts.events ?? ALL_EVENTS;
  const flagsDir = opts.flagsDir ?? DEFAULT_FLAGS_DIR;
  const assetsDir = opts.assetsDir ?? DEFAULT_ASSETS_DIR;
  const logicFiles = opts.logicFiles ?? getDefaultLogicFiles(ROOT_DIR);
  const logicSourceOverrides = opts.logicSourceOverrides ?? null;

  const errors = [];
  const warnings = [];

  if (stage !== 'm1' && stage !== 'm2' && stage !== 'p2' && stage !== 'v6') {
    errors.push(`Unsupported stage "${stage}" (expected "m1", "m2", "p2", or "v6")`);
  }

  const onlySet = resolveOnlyTargets(opts.only ?? null, errors);

  const flagCount = validateCountriesAndFlags(countries, flagsDir, errors);
  const checkBalance = opts.checkBalance ?? true;
  const checkExpansionCoverage = opts.checkExpansionCoverage ?? (opts.events === undefined);
  const skeletons = opts.skeletons ?? ALL_SKELETONS;
  validateEventsCollection(events, errors, { checkBalance, checkExpansionCoverage, skeletons });
  validateNoHardcodedChinese(logicFiles, logicSourceOverrides, errors);

  if (stage === 'm2') {
    validateM2ArtAssets(assetsDir, onlySet, errors);
  } else if (stage === 'p2') {
    validateP2EventAssets(assetsDir, errors);
  } else if (stage === 'v6') {
    validateV6ArtAssets(assetsDir, onlySet, errors);
  }

  return {
    ok: errors.length === 0,
    stage,
    only: [...onlySet],
    errors,
    warnings,
    stats: {
      countryCount: Array.isArray(countries) ? countries.length : 0,
      flagCount,
      eventCount: Array.isArray(events) ? events.length : 0,
      illustrationKeyCount: EVENT_ILLUSTRATION_KEYS.length,
    },
  };
}

function parseCliArgs(argv) {
  let stage = 'm1';
  let only = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--stage') {
      if (i + 1 >= argv.length) return { error: 'Missing value for --stage' };
      stage = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--stage=')) {
      stage = arg.slice('--stage='.length);
    } else if (arg === '--only') {
      if (i + 1 >= argv.length) return { error: 'Missing value for --only' };
      only = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--only=')) {
      only = arg.slice('--only='.length);
    } else {
      return { error: `Unknown argument: ${arg}` };
    }
  }
  return { stage, only };
}

export function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.error) {
    console.error(`[validate_events] ${parsed.error}`);
    return 1;
  }
  const res = validateEvents({ stage: parsed.stage, only: parsed.only });
  if (res.ok) {
    const scopeTag = (res.stage === 'm2' || res.stage === 'v6') && res.only.length < 4 ? ` [${res.only.join(',')}]` : '';
    console.log(
      `[validate_events:${res.stage}${scopeTag}] PASS — ${res.stats.countryCount} UN nations, ${res.stats.flagCount} SVG flags, ${res.stats.eventCount} events, ${res.stats.illustrationKeyCount} illustration keys.`,
    );
    return 0;
  }
  console.error(`[validate_events:${res.stage}] FAIL — ${res.errors.length} error(s):`);
  for (const err of res.errors) {
    console.error(`  - ${err}`);
  }
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
