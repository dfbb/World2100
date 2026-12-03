/**
 * Master event registry exporting ALL_EVENTS (506 distinct authored events),
 * EVENTS_BY_ID, per-module exports, and the exact 28 EVENT_ILLUSTRATION_KEYS.
 */

import { HISTORY_EVENTS } from './history_2000_2026.js';
import { COMMON_EVENTS } from './common.js';
import { CHOICE_EVENTS } from './choices.js';
import { FUTURE_TECH_EVENTS } from './future_tech.js';
import { CULTURE_SMALL_EVENTS } from './culture_small.js';
import { NATIONS_TOP20_EVENTS } from './nations_top20.js';
import { CHAIN_EVENTS } from './chains.js';

export const EVENT_ILLUSTRATION_KEYS = Object.freeze([
  'disaster_typhoon',
  'disaster_flood',
  'disaster_fire',
  'disaster_other',
  'economy_crash',
  'economy_inflation',
  'economy_boom',
  'economy_other',
  'politics_parliament',
  'politics_protest',
  'politics_scandal',
  'politics_other',
  'war_skirmish',
  'war_worldwar',
  'war_nuke',
  'war_other',
  'diplomacy_summit',
  'diplomacy_sanction',
  'diplomacy_banter',
  'diplomacy_other',
  'tech_ai_robot',
  'tech_fusion',
  'tech_space',
  'tech_other',
  'weird_collapse',
  'weird_interstellar',
  'weird_pandemic',
  'weird_other',
]);

export {
  HISTORY_EVENTS,
  COMMON_EVENTS,
  CHOICE_EVENTS,
  FUTURE_TECH_EVENTS,
  CULTURE_SMALL_EVENTS,
  NATIONS_TOP20_EVENTS,
  CHAIN_EVENTS,
};

export const ALL_EVENTS = Object.freeze([
  ...HISTORY_EVENTS,
  ...COMMON_EVENTS,
  ...CHOICE_EVENTS,
  ...FUTURE_TECH_EVENTS,
  ...CULTURE_SMALL_EVENTS,
  ...NATIONS_TOP20_EVENTS,
  ...CHAIN_EVENTS,
]);

export const EVENTS_BY_ID = Object.freeze(
  Object.fromEntries(ALL_EVENTS.map((ev) => [ev.id, ev])),
);
