/**
 * Zero-I/O shared data contracts across scripts, engine, and UI layers.
 * Contains only duplicated or layer-inverting constants and exact shared helpers.
 */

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

export const OFFICIAL_ROLES = Object.freeze([
  'finance',
  'military',
  'tech',
  'diplomacy',
  'interior',
  'broker',
]);

export const OFFICIAL_VARIANTS = Object.freeze([
  'east_asia',
  'western',
  'mena_south_asia',
  'africa_latam',
]);

export const ATLAS_KEY_SETS = Object.freeze({
  icons_metrics: Object.freeze([
    'treasury', 'pc', 'swissFund', 'economy',
    'happiness', 'liberty', 'stability', 'tech',
    'military', 'prestige', 'ecology', 'crown',
    'debt', 'pop', 'nuke', 'doomsday',
  ]),
  icons_actions: Object.freeze([
    'industry', 'tech_gamble', 'welfare', 'military',
    'tax_haven', 'parliament', 'strongman', 'technocracy',
    'oligarchy', 'commune', 'monarchy', 'neutral',
    'ally_bloc', 'wolf_diplomacy', 'isolation', 'secret_gear',
  ]),
  icons_tech_status: Object.freeze([
    'ai', 'robotics', 'biotech', 'fusion',
    'space', 'interstellar', 'new_physics', 'era_1',
    'era_2', 'era_3', 'war_flame', 'sanctions_chain',
    'ultimatum_hourglass', 'faction_happy', 'faction_angry', 'sea_level_alert',
  ]),
  icons_moods: MOOD_KEYS,
});

export const UI_SLICE_KEYS = Object.freeze([
  'panel_blue_9slice',
  'scroll_parchment_9slice',
  'btn_normal',
  'btn_hover',
  'btn_pressed',
  'progress_frame',
  'progress_fill',
  'ribbon_gold',
  'seal_stamp',
  'scrollbar_thumb',
]);

export const METRIC_KEYS = Object.freeze([
  'economy',
  'happiness',
  'liberty',
  'stability',
  'tech',
  'military',
  'prestige',
  'ecology',
]);

export function num(val, fallback = 0) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : fallback;
  if (val === null || val === undefined || val === '') return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function clamp(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export function round1(val) {
  const r = Math.round(Number(val) * 10) / 10;
  return r === 0 ? 0 : r;
}

export function round2(val) {
  const r = Math.round(Number(val) * 100) / 100;
  return r === 0 ? 0 : r;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const techAtLeast = (minTech, fallback = 0) => (st) => Number(st?.tech ?? fallback) >= minTech;
