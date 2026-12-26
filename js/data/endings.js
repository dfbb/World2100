/**
 * Pure metadata catalog for the 29 historical epithets.
 * All 29 legacy IDs (including historical `annexed` for i18n key compatibility) are preserved;
 * `annexed` is NEVER emitted at runtime. Runtime evaluation lives in `js/engine/victory.js`.
 */

import { COUNTRIES_193 } from './countries_193.js';

const SORTED_BY_INIT_POP_ASC = [...COUNTRIES_193].sort((a, b) => a.init2000.pop - b.init2000.pop);
export const BOTTOM_50_POP_ISO3 = new Set(SORTED_BY_INIT_POP_ASC.slice(0, 50).map((c) => c.iso3));

function makeEnding(id, tier, priority) {
  const keywords = [
    `ending.${id}.kw1`,
    `ending.${id}.kw2`,
    `ending.${id}.kw3`,
    `ending.${id}.kw4`,
  ];
  return Object.freeze({
    id,
    tier,
    priority,
    titleKey: `ending.${id}.title`,
    summaryKey: `ending.${id}.summary`,
    keywords: Object.freeze(keywords),
    keywordKeys: Object.freeze(keywords),
  });
}

export const ENDINGS = Object.freeze([
  // Tier 1: Early-death collapse interrupts (1..4; `annexed` kept strictly for historical i18n key compatibility)
  makeEnding('nuked', 'collapse', 1),
  makeEnding('submerged', 'collapse', 2),
  makeEnding('annexed', 'collapse', 3),
  makeEnding('dissolved', 'collapse', 4),

  // Tier 2: True Wonder & global exclusive singularities (5..7)
  makeEnding('star_pioneer', 'singularity', 5),
  makeEnding('superhuman_island', 'singularity', 6),
  makeEnding('agi_hegemon', 'singularity', 7),

  // Tier 3: Small-nation prosperity & expansion comebacks (8..11)
  makeEnding('mini_juggernaut', 'comeback', 8),
  makeEnding('cloud_republic', 'comeback', 9),
  makeEnding('small_rich_paradise', 'comeback', 10),
  makeEnding('iron_conqueror', 'comeback', 11),

  // Tier 4: Great power & geopolitical standings (12..15)
  makeEnding('century_superpower', 'hegemon', 12),
  makeEnding('nuclear_deterrence_empire', 'hegemon', 13),
  makeEnding('diplomatic_grand_mediator', 'hegemon', 14),
  makeEnding('green_ark_guardian', 'hegemon', 15),

  // Tier 5: Satirical regimes, financial magic & crisis survivors (16..22)
  makeEnding('iou_perpetual', 'satire', 16),
  makeEnding('tax_haven_monarch', 'satire', 17),
  makeEnding('financial_magician', 'satire', 18),
  makeEnding('shadow_kleptocracy', 'satire', 19),
  makeEnding('cyber_dystopia_censor', 'satire', 20),
  makeEnding('oligarch_shareholder_state', 'satire', 21),
  makeEnding('commune_dreamer', 'satire', 22),

  // Tier 5b: Non-exclusive Lv.3+ tech / wonder endings (23..26)
  makeEnding('cyber_deity', 'singularity', 23),
  makeEnding('immortal_aristocracy', 'singularity', 24),
  makeEnding('orbital_ascension', 'singularity', 25),
  makeEnding('fusion_utopia', 'singularity', 26),

  // Tier 5c: Mild / generic survival fallbacks (27..28)
  makeEnding('chill_island_watcher', 'satire', 27),
  makeEnding('turbulent_survivor', 'satire', 28),

  // Tier 6: Default fallback (29)
  makeEnding('ordinary_century', 'default', 29),
]);

export const ENDINGS_BY_ID = Object.freeze(
  Object.fromEntries(ENDINGS.map((e) => [e.id, e])),
);
