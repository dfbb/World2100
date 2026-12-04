/**
 * Deterministic event expansion engine (`cul_choice_engine`).
 * Expands 255 logic-only skeletons into 4,970 deterministic event objects:
 *   - 120 culture choice x 22 cultures = 2,640  (gen_c_<templateKey>__<culture>)
 *   -  95 culture log    x 22 cultures = 2,090  (gen_l_<templateKey>__<culture>)
 *   -  20 resource choice x 6 res tags =   120  (gen_r_<templateKey>__<res>)
 *   -  20 resource log    x 6 res tags =   120  (gen_r_<templateKey>__<res>)
 * Strictly logic-only: zero display prose, zero randomness, zero non-ASCII text.
 */

import { CULTURE_CHOICE_SKELETONS_A } from './skeleton_defs_a.js';
import { CULTURE_CHOICE_SKELETONS_B } from './skeleton_defs_b.js';
import { CULTURE_LOG_SKELETONS } from './skeleton_defs_logs.js';
import { RESOURCE_CHOICE_SKELETONS, RESOURCE_LOG_SKELETONS } from './skeleton_defs_res.js';

export const CULTURE_IDS = Object.freeze([
  'anglo',
  'arab-core',
  'balkan',
  'brazil-luso',
  'caribbean',
  'central-africa',
  'east-africa',
  'east-euro',
  'hispanic-latam',
  'horn',
  'maghreb',
  'oceania',
  'persia',
  'sas-indic',
  'sas-islam',
  'sea-mainland',
  'sea-maritime',
  'sinic',
  'southern-africa',
  'turkic-caucasus',
  'west-africa',
  'west-north-euro',
]);

export const RESOURCE_TAGS = Object.freeze([
  'island',
  'landlocked',
  'microstate',
  'minerals',
  'oil',
  'populous',
]);

const ERA_MIN_YEAR = Object.freeze({ 1: 2000, 2: 2026, 3: 2060 });
const ERA_MAX_YEAR = Object.freeze({ 1: 2025, 2: 2059, 3: 2100 });
const EMPTY_OPTIONS = Object.freeze([]);

const CULTURE_CONDS = Object.freeze(
  Object.fromEntries(CULTURE_IDS.map((id) => [id, (st) => st?.culture === id])),
);

const RESOURCE_CONDS = Object.freeze(
  Object.fromEntries(
    RESOURCE_TAGS.map((tag) => [
      tag,
      (st) => Array.isArray(st?.resourceTag) && st.resourceTag.includes(tag),
    ]),
  ),
);

function freezeOption(opt) {
  const copy = { ...opt };
  if (copy.cost) copy.cost = Object.freeze({ ...copy.cost });
  if (copy.effects) copy.effects = Object.freeze({ ...copy.effects });
  if (copy.factions) copy.factions = Object.freeze({ ...copy.factions });
  if (Array.isArray(copy.inertia)) {
    copy.inertia = Object.freeze(
      copy.inertia.map((item) => Object.freeze({
        ...item,
        ...(item.deltas ? { deltas: Object.freeze({ ...item.deltas }) } : {}),
        ...(item.factionDeltas ? { factionDeltas: Object.freeze({ ...item.factionDeltas }) } : {}),
      })),
    );
  }
  if (copy.fallbackOption && typeof copy.fallbackOption === 'object') {
    copy.fallbackOption = freezeOption(copy.fallbackOption);
  }
  return Object.freeze(copy);
}

function normalizeSkeleton(raw, packType, type) {
  const eras = Object.freeze([...raw.eras]);
  const minYear = raw.minYear ?? Math.min(...eras.map((e) => ERA_MIN_YEAR[e]));
  const maxYear = raw.maxYear ?? Math.max(...eras.map((e) => ERA_MAX_YEAR[e]));
  const presentation = type === 'choice' ? 'newspaper' : 'ticker';
  const base = {
    templateKey: raw.templateKey,
    topic: raw.topic,
    packType,
    type,
    presentation,
    era: raw.era,
    eras,
    minYear,
    maxYear,
    category: raw.category,
    subtype: raw.subtype,
    kind: raw.templateKey,
    weight: raw.weight,
    speakerRole: raw.speakerRole,
    once: true,
    cooldown: 24,
    fxKey: raw.fxKey ?? null,
    ...(raw.isNuclearOrCollapse ? { isNuclearOrCollapse: true } : {}),
  };
  if (type === 'choice') {
    base.options = Object.freeze(raw.options.map(freezeOption));
  } else {
    base.ambientEffects = Object.freeze({ ...raw.ambientEffects });
    base.options = EMPTY_OPTIONS;
  }
  return Object.freeze(base);
}

export const ALL_SKELETONS = Object.freeze([
  ...CULTURE_CHOICE_SKELETONS_A.map((s) => normalizeSkeleton(s, 'culture', 'choice')),
  ...CULTURE_CHOICE_SKELETONS_B.map((s) => normalizeSkeleton(s, 'culture', 'choice')),
  ...CULTURE_LOG_SKELETONS.map((s) => normalizeSkeleton(s, 'culture', 'log')),
  ...RESOURCE_CHOICE_SKELETONS.map((s) => normalizeSkeleton(s, 'resource', 'choice')),
  ...RESOURCE_LOG_SKELETONS.map((s) => normalizeSkeleton(s, 'resource', 'log')),
]);

export const SKELETONS_BY_KEY = Object.freeze(
  Object.fromEntries(ALL_SKELETONS.map((skel) => [skel.templateKey, skel])),
);

function expandSkeletons(skeletons) {
  const out = [];
  for (let i = 0; i < skeletons.length; i += 1) {
    const skel = skeletons[i];
    const isCulture = skel.packType === 'culture';
    const packs = isCulture ? CULTURE_IDS : RESOURCE_TAGS;
    const idPrefix = isCulture
      ? (skel.type === 'choice' ? 'gen_c_' : 'gen_l_')
      : 'gen_r_';

    for (let j = 0; j < packs.length; j += 1) {
      const packId = packs[j];
      const ev = {
        id: `${idPrefix}${skel.templateKey}__${packId}`,
        templateKey: skel.templateKey,
        packType: skel.packType,
        packId,
        era: skel.era,
        eras: skel.eras,
        minYear: skel.minYear,
        maxYear: skel.maxYear,
        category: skel.category,
        subtype: skel.subtype,
        type: skel.type,
        presentation: skel.presentation,
        once: true,
        cooldown: 24,
        kind: skel.templateKey,
        weight: skel.weight,
        speakerRole: skel.speakerRole,
        fxKey: skel.fxKey,
        cond: isCulture ? CULTURE_CONDS[packId] : RESOURCE_CONDS[packId],
        options: skel.options,
      };
      if (isCulture) {
        ev.cultureTag = packId;
      } else {
        ev.resourceReq = packId;
      }
      if (skel.isNuclearOrCollapse) {
        ev.isNuclearOrCollapse = true;
      }
      if (skel.type === 'log') {
        ev.ambientEffects = skel.ambientEffects;
      }
      out.push(Object.freeze(ev));
    }
  }
  return Object.freeze(out);
}

export const GENERATED_EVENTS = expandSkeletons(ALL_SKELETONS);
