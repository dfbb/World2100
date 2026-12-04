/**
 * 60 culture choice skeleton definitions (part A: disaster 12, economy 13, politics 20, war 15).
 * Strictly logic-only: zero display prose or non-ASCII characters.
 * Every skeleton uses standardized option keys 'opt_a' and 'opt_b' and an ASCII 'topic' hint for Task 3 i18n.
 */

const highTech = (st) => Number(st?.tech ?? 0) >= 55;
const highStability = (st) => Number(st?.stability ?? 0) >= 55;

export const CULTURE_CHOICE_SKELETONS_A = Object.freeze([
  // --- DISASTER (12) ---
  {
    templateKey: 'dis_flood_levee',
    topic: 'Monsoon levee overload: fund buyout parks vs raise concrete floodwalls',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'flood',
    speakerRole: 'interior', weight: 0.65,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { ecology: 4, happiness: 2, economy: -1 }, factions: { workers: 4, scholars: 3, capitalists: -4 }, inertia: [{ delayYears: 4, deltas: { stability: 2 } }] },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { economy: 3, stability: 2, ecology: -3 }, factions: { capitalists: 4, nationalists: 2, scholars: -3 }, inertia: [{ delayYears: 4, deltas: { ecology: -1, treasury: 2 } }] },
    ],
  },
  {
    templateKey: 'dis_fire_brush',
    topic: 'Dry-season bushfire haze: mandate controlled burns vs subsidize aerial water tankers',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'fire',
    speakerRole: 'interior', weight: 0.65,
    options: [
      { key: 'opt_a', effects: { ecology: 4, stability: -2, happiness: -2, treasury: 2 }, factions: { scholars: 4, tradition: -4 }, inertia: [{ delayYears: 3, deltas: { ecology: 2 } }] },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { happiness: 3, prestige: 2, stability: 2, ecology: -2 }, factions: { workers: 3, hawks: 2 } },
    ],
  },
  {
    templateKey: 'dis_other_mudslide',
    topic: 'Hillside mudslide cuts highland road: relocate villages vs bolt steel nets over slopes',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'other',
    speakerRole: 'interior', weight: 0.6,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { stability: 3, ecology: 2, happiness: -2 }, factions: { scholars: 3, tradition: -5 }, inertia: [{ delayYears: 3, deltas: { economy: 1 } }] },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { happiness: 3, economy: 2, ecology: -2 }, factions: { tradition: 4, capitalists: 3 } },
    ],
  },
  {
    templateKey: 'dis_quake_code',
    topic: 'Seismic code audit exposes brittle towers: enforce retrofits vs offer insurance vouchers',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'quake',
    speakerRole: 'interior', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { stability: 4, happiness: 1, economy: -2 }, factions: { workers: 5, scholars: 3, capitalists: -5 }, inertia: [{ delayYears: 5, deltas: { stability: 2 } }] },
      { key: 'opt_b', effects: { economy: 3, treasury: 4, stability: -2, prestige: -1 }, factions: { capitalists: 5, workers: -3 } },
    ],
  },
  {
    templateKey: 'dis_heatwave_siesta',
    topic: 'Record heat dome melts asphalt: mandate midday siesta vs run peaking power plants flat out',
    era: 2, eras: [1, 2, 3], category: 'disaster', subtype: 'heatwave',
    speakerRole: 'interior', weight: 0.68,
    options: [
      { key: 'opt_a', effects: { happiness: 4, ecology: 2, economy: -3 }, factions: { workers: 5, tradition: 3, capitalists: -5 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { economy: 4, stability: 2, ecology: -4 }, factions: { capitalists: 5, accel: 2, scholars: -4 } },
    ],
  },
  {
    templateKey: 'dis_volcano_ash',
    topic: 'Regional ash plume closes airspace: reroute cargo by rail vs pay airlines hazard bonuses',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'volcano',
    speakerRole: 'finance', weight: 0.6,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { ecology: 3, stability: 2, economy: -1 }, factions: { workers: 3, scholars: 2 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { economy: 3, prestige: 1, ecology: -2, happiness: -1 }, factions: { capitalists: 4, globalists: 2, workers: -2 } },
    ],
  },
  {
    templateKey: 'dis_blizzard_salt',
    topic: 'Deep freeze stalls winter freight: burn emergency heating reserves vs declare civic snow week',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'blizzard',
    speakerRole: 'interior', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { economy: 3, stability: 2, ecology: -2 }, factions: { capitalists: 4, nationalists: 2 } },
      { key: 'opt_b', effects: { happiness: 4, ecology: 1, economy: -3, stability: -1 }, factions: { workers: 4, tradition: 2, capitalists: -4 } },
    ],
  },
  {
    templateKey: 'dis_gridout_battery',
    topic: 'Rolling blackouts hit suburbs: deploy district microgrids vs ration factory night shifts',
    era: 2, eras: [1, 2, 3], category: 'disaster', subtype: 'gridout',
    speakerRole: 'tech', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 12 }, effects: { tech: 3, stability: 2, happiness: 1 }, factions: { accel: 4, scholars: 3 }, inertia: [{ delayYears: 3, deltas: { economy: 1 } }] },
      { key: 'opt_b', effects: { treasury: 8, stability: 3, economy: -1, happiness: -1 }, factions: { tradition: 3, workers: 2, capitalists: -3 } },
    ],
  },
  {
    templateKey: 'dis_smog_plate',
    topic: 'Winter inversion traps thick smog: alternate license-plate bans vs hand out free air filters',
    era: 1, eras: [1, 2], category: 'disaster', subtype: 'smog',
    speakerRole: 'interior', weight: 0.65,
    options: [
      { key: 'opt_a', effects: { ecology: 5, prestige: 1, liberty: -3, economy: -2 }, factions: { scholars: 4, globalists: 2, workers: -3 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { happiness: 3, liberty: 2, ecology: -2 }, factions: { workers: 3, capitalists: 2, scholars: -3 } },
    ],
  },
  {
    templateKey: 'dis_sinkhole_plaza',
    topic: 'Downtown sinkhole swallows tram stop: freeze groundwater pumping vs fill crater with fast-set concrete',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'sinkhole',
    speakerRole: 'interior', weight: 0.6,
    options: [
      { key: 'opt_a', effects: { ecology: 4, stability: 2, economy: -3 }, factions: { scholars: 4, capitalists: -4 }, inertia: [{ delayYears: 4, deltas: { ecology: 1 } }] },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { economy: 3, happiness: 2, ecology: -3 }, factions: { capitalists: 3, workers: 2 } },
    ],
  },
  {
    templateKey: 'dis_acidrain_stack',
    topic: 'Acid rain pits heritage statues: force smelter scrubbers vs coat monuments in clear resin',
    era: 1, eras: [1, 2], category: 'disaster', subtype: 'acidrain',
    speakerRole: 'interior', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { ecology: 5, prestige: 1, economy: -3 }, factions: { scholars: 4, tradition: 2, capitalists: -5 } },
      { key: 'opt_b', effects: { economy: 3, treasury: 4, ecology: -3, prestige: -1 }, factions: { capitalists: 4, tradition: -3 } },
    ],
  },
  {
    templateKey: 'dis_asteroid_drill',
    topic: 'Near-Earth rock triggers observatory alert: fund joint deflection dish vs stock urban grain vaults',
    era: 2, eras: [2, 3], category: 'disaster', subtype: 'asteroid_scare',
    speakerRole: 'tech', weight: 0.58,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { tech: 4, prestige: 3, stability: -2 }, factions: { accel: 5, globalists: 4, tradition: -3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { stability: 4, happiness: 2, prestige: -2 }, factions: { nationalists: 4, tradition: 4, accel: -3 } },
    ],
  },

  // --- ECONOMY (13) ---
  {
    templateKey: 'econ_crash_bailout',
    topic: 'Regional lender wobbles: guarantee retail deposits only vs recapitalize full bond desk',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'crash',
    speakerRole: 'finance', weight: 0.72,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { happiness: 3, stability: 2, economy: -2 }, factions: { workers: 6, capitalists: -5 } },
      { key: 'opt_b', effects: { economy: 4, cumulativeDebt: 8, happiness: -3, prestige: 1 }, factions: { capitalists: 6, workers: -5 } },
    ],
  },
  {
    templateKey: 'econ_inflation_basket',
    topic: 'Staple food index jumps: cap supermarket bread prices vs hike central bank rates',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'inflation',
    speakerRole: 'finance', weight: 0.72,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { happiness: 4, stability: 2, economy: -3 }, factions: { workers: 5, capitalists: -5 }, inertia: [{ delayYears: 3, deltas: { economy: -1 } }] },
      { key: 'opt_b', effects: { economy: 2, prestige: 2, treasury: 4, happiness: -4 }, factions: { capitalists: 4, globalists: 3, workers: -5 }, inertia: [{ delayYears: 3, deltas: { stability: 2 } }] },
    ],
  },
  {
    templateKey: 'econ_boom_windfall',
    topic: 'Export surplus swells tax receipts: pay down public debt vs issue citizens dividend checks',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'boom',
    speakerRole: 'finance', weight: 0.7,
    options: [
      { key: 'opt_a', effects: { cumulativeDebt: -10, prestige: 2, happiness: -2 }, factions: { capitalists: 4, globalists: 3, workers: -3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { happiness: 4, economy: 2, stability: 1 }, factions: { workers: 5, tradition: 2, capitalists: -2 } },
    ],
  },
  {
    templateKey: 'econ_other_guild',
    topic: 'Artisan cooperatives face mall chains: cut small-shop fees vs attract flagship hypermarkets',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'other',
    speakerRole: 'finance', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { happiness: 3, stability: 2, economy: -2 }, factions: { tradition: 5, workers: 3, capitalists: -4 } },
      { key: 'opt_b', effects: { economy: 4, treasury: 4, happiness: -2, stability: -1 }, factions: { capitalists: 5, globalists: 3, tradition: -5 } },
    ],
  },
  {
    templateKey: 'econ_debt_bond',
    topic: 'Treasury yields tick upward: issue diaspora retail bonds vs sell state toll concessions',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'debt',
    speakerRole: 'finance', weight: 0.68,
    options: [
      { key: 'opt_a', effects: { treasury: 8, prestige: 2, cumulativeDebt: 6, liberty: 1 }, factions: { nationalists: 4, tradition: 2 } },
      { key: 'opt_b', effects: { treasury: 12, economy: 2, happiness: -3, stability: -1 }, factions: { capitalists: 5, globalists: 2, workers: -4 } },
    ],
  },
  {
    templateKey: 'econ_tradewar_quota',
    topic: 'Foreign customs slows local goods: mirror tariff quota vs fast-track alternate buyer fairs',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'tradewar',
    speakerRole: 'diplomacy', weight: 0.68,
    options: [
      { key: 'opt_a', effects: { stability: 2, military: 1, treasury: 6, prestige: -2, economy: -2 }, factions: { nationalists: 6, hawks: 2, globalists: -5 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { economy: 3, prestige: 3, stability: -1 }, factions: { globalists: 5, capitalists: 3, nationalists: -4 } },
    ],
  },
  {
    templateKey: 'econ_chips_fab',
    topic: 'Semiconductor packaging bid opens: subsidize domestic cleanroom vs join cross-border design pool',
    era: 2, eras: [2], category: 'economy', subtype: 'chips',
    speakerRole: 'tech', weight: 0.72,
    options: [
      { key: 'opt_a', cost: { treasury: 14 }, effects: { tech: 4, economy: 3, ecology: -2 }, factions: { nationalists: 4, accel: 5 }, inertia: [{ delayYears: 4, deltas: { economy: 2, tech: 1 } }] },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { prestige: 3, tech: 2, liberty: 1 }, factions: { globalists: 5, scholars: 3, nationalists: -3 } },
    ],
  },
  {
    templateKey: 'econ_housing_zoning',
    topic: 'Young commuters priced out of downtown: upzone transit corridors vs cap mortgage interest rates',
    era: 1, eras: [1, 2], category: 'economy', subtype: 'housing',
    speakerRole: 'finance', weight: 0.7,
    options: [
      { key: 'opt_a', effects: { economy: 3, happiness: 2, stability: -2, ecology: 1 }, factions: { accel: 4, capitalists: 3, tradition: -5 }, inertia: [{ delayYears: 4, deltas: { happiness: 2 } }] },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { happiness: 4, stability: 3, economy: -2 }, factions: { workers: 5, tradition: 2, capitalists: -4 } },
    ],
  },
  {
    templateKey: 'econ_tax_digital',
    topic: 'Multinational apps book revenue offshore: levy local digital sales tax vs offer R&D payroll credits',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'tax',
    speakerRole: 'finance', weight: 0.68,
    options: [
      { key: 'opt_a', effects: { treasury: 14, stability: 2, tech: -1, prestige: -1 }, factions: { workers: 4, nationalists: 4, capitalists: -4 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { tech: 3, economy: 3, prestige: 1 }, factions: { capitalists: 4, accel: 4, workers: -3 } },
    ],
  },
  {
    templateKey: 'econ_crypto_sandbox',
    topic: 'Stablecoin kiosks boom at corner shops: build licensed sandbox vs ban unbacked wallets',
    era: 1, eras: [1], category: 'economy', subtype: 'crypto',
    speakerRole: 'finance', weight: 0.64,
    options: [
      { key: 'opt_a', effects: { tech: 3, liberty: 2, economy: 2, stability: -3, ecology: -2 }, factions: { accel: 5, capitalists: 3, tradition: -4 } },
      { key: 'opt_b', effects: { stability: 3, ecology: 2, treasury: 4, liberty: -2, tech: -2 }, factions: { tradition: 4, scholars: 2, accel: -5 } },
    ],
  },
  {
    templateKey: 'econ_strike_rail',
    topic: 'Commuter drivers demand four-day roster: grant phased pay deal vs open private shuttle permits',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'strike',
    speakerRole: 'interior', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { happiness: 4, stability: 3, economy: -2 }, factions: { workers: 6, capitalists: -5 } },
      { key: 'opt_b', effects: { economy: 4, liberty: 1, happiness: -2, stability: -2 }, factions: { capitalists: 6, accel: 2, workers: -6 } },
    ],
  },
  {
    templateKey: 'econ_tariff_wto',
    topic: 'WTO accession tariff schedule bites local mills: keep phase-in cuts vs claim safeguard pause',
    era: 1, eras: [1], category: 'economy', subtype: 'tariff',
    speakerRole: 'diplomacy', weight: 0.64,
    options: [
      { key: 'opt_a', effects: { economy: 3, prestige: 3, happiness: 1, stability: -3 }, factions: { globalists: 6, capitalists: 3, workers: -4 } },
      { key: 'opt_b', effects: { stability: 3, treasury: 6, prestige: -3, economy: -1 }, factions: { nationalists: 5, workers: 4, globalists: -5 } },
    ],
  },
  {
    templateKey: 'econ_pension_cliff',
    topic: 'Aging cohort strains pension trust: index retirement age to lifespan vs earmark green-bond returns',
    era: 2, eras: [1, 2], category: 'economy', subtype: 'pension',
    speakerRole: 'finance', weight: 0.7,
    options: [
      { key: 'opt_a', effects: { treasury: 10, economy: 3, happiness: -2, stability: -1 }, factions: { capitalists: 4, scholars: 2, workers: -5 }, inertia: [{ delayYears: 5, deltas: { treasury: 6 } }] },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { happiness: 3, stability: 2, ecology: 1 }, factions: { workers: 5, tradition: 2, capitalists: -3 } },
    ],
  },

  // --- POLITICS (20) ---
  {
    templateKey: 'pol_parliament_filibuster',
    topic: 'Budget bill stuck in marathon debate: impose strict clock rule vs fold rival rider amendments',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'parliament',
    speakerRole: 'interior', weight: 0.66,
    options: [
      {
        key: 'opt_a', cost: { pc: 2 }, effects: { economy: 3, stability: 4, liberty: -2 },
        factions: { hawks: 3, capitalists: 3, scholars: -3 },
        fallbackOption: { key: 'opt_a', outcomeKey: 'fallbackOutcome', effects: { stability: -2, economy: 1, prestige: -1 }, factions: { scholars: -2 } },
      },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { liberty: 3, happiness: 2, economy: -1 }, factions: { workers: 3, globalists: 2, hawks: -2 } },
    ],
  },
  {
    templateKey: 'pol_protest_plaza',
    topic: 'Students camp on civic square over transit fares: host televised town hall vs designate perimeter park',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'protest',
    speakerRole: 'interior', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { liberty: 4, happiness: 2, stability: -2 }, factions: { scholars: 5, workers: 3, hawks: -4 } },
      { key: 'opt_b', effects: { stability: 4, economy: 1, liberty: -3, happiness: -1 }, factions: { hawks: 4, tradition: 3, scholars: -4 } },
    ],
  },
  {
    templateKey: 'pol_scandal_invoice',
    topic: 'Catering invoices for ministry gala spark memes: open ledger to auditors vs settle quietly via broker',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'scandal',
    speakerRole: 'broker', weight: 0.66,
    options: [
      { key: 'opt_a', effects: { prestige: 3, liberty: 2, stability: -2, treasury: -2 }, factions: { scholars: 4, workers: 3, capitalists: -2 } },
      {
        key: 'opt_b', cost: { swissFund: 4 }, effects: { stability: 4, economy: 2, prestige: -2 },
        factions: { capitalists: 3, hawks: 2, scholars: -3 },
        fallbackOption: { key: 'opt_b', outcomeKey: 'fallbackOutcome', effects: { prestige: -4, stability: -2, happiness: -1 }, factions: { workers: -3 } },
      },
    ],
  },
  {
    templateKey: 'pol_other_holiday',
    topic: 'Parliament debates a new civic heritage day: declare paid festival vs turn day into volunteer service',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'other',
    speakerRole: 'interior', weight: 0.6,
    options: [
      { key: 'opt_a', effects: { happiness: 4, prestige: 1, economy: -2 }, factions: { workers: 4, tradition: 4, capitalists: -3 } },
      { key: 'opt_b', effects: { stability: 3, ecology: 2, happiness: -1, economy: 1 }, factions: { nationalists: 3, scholars: 3 } },
    ],
  },
  {
    templateKey: 'pol_election_audit',
    topic: 'Local ballot counting sparks recounts: publish paper-receipt trail vs fast-track electronic kiosks',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'election',
    speakerRole: 'interior', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { liberty: 3, stability: 3, tech: -1 }, factions: { tradition: 3, scholars: 4, accel: -2 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { tech: 4, prestige: 2, stability: -1 }, factions: { accel: 5, globalists: 2, tradition: -4 } },
    ],
  },
  {
    templateKey: 'pol_coup_rumor',
    topic: 'Late-night garrison drills trigger whispers: rotate senior brass early vs boost barracks housing pay',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'coup',
    speakerRole: 'military', weight: 0.62,
    options: [
      {
        key: 'opt_a', cond: highStability, effects: { liberty: 3, stability: 3, military: -3 },
        factions: { scholars: 4, globalists: 3, hawks: -6 },
        fallbackOption: { key: 'opt_a', outcomeKey: 'fallbackOutcome', effects: { stability: -3, military: -2, prestige: -2 }, factions: { hawks: -4 } },
      },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { military: 4, stability: 2, liberty: -1 }, factions: { hawks: 6, nationalists: 3, scholars: -3 } },
    ],
  },
  {
    templateKey: 'pol_referendum_clock',
    topic: 'Petition hits signature threshold for daylight-saving repeal: hold binding vote vs assign science panel',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'referendum',
    speakerRole: 'interior', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { liberty: 4, happiness: 2, economy: -1 }, factions: { workers: 4, tradition: 2 } },
      { key: 'opt_b', effects: { tech: 2, economy: 2, stability: 1, liberty: -2 }, factions: { scholars: 4, capitalists: 3, workers: -2 } },
    ],
  },
  {
    templateKey: 'pol_census_paper',
    topic: 'Decennial household tally runs behind: hire neighborhood enumerators vs merge tax registry files',
    era: 1, eras: [1], category: 'politics', subtype: 'census',
    speakerRole: 'interior', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { happiness: 3, liberty: 3, stability: 1 }, factions: { workers: 5, scholars: 2 } },
      { key: 'opt_b', effects: { treasury: 4, tech: 2, economy: 2, liberty: -3 }, factions: { accel: 4, capitalists: 2, workers: -2 } },
    ],
  },
  {
    templateKey: 'pol_constitution_term',
    topic: 'Charters review panel proposes executive checks: strengthen upper chamber vs streamline cabinet decrees',
    era: 2, eras: [1, 2, 3], category: 'politics', subtype: 'constitution',
    speakerRole: 'interior', weight: 0.64,
    options: [
      { key: 'opt_a', effects: { liberty: 5, prestige: 2, stability: -2, economy: -1 }, factions: { scholars: 5, globalists: 3, hawks: -4 } },
      { key: 'opt_b', effects: { stability: 3, economy: 3, liberty: -4, prestige: -1 }, factions: { hawks: 4, nationalists: 4, scholars: -5 } },
    ],
  },
  {
    templateKey: 'pol_bureaucracy_portal',
    topic: 'Citizens queue half a day for permit stamps: digitize single-sign-on portal vs open evening counters',
    era: 1, eras: [1, 2], category: 'politics', subtype: 'bureaucracy',
    speakerRole: 'tech', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { tech: 4, economy: 2, happiness: 1 }, factions: { accel: 5, capitalists: 3, tradition: -3 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { happiness: 3, stability: 2, tech: -1 }, factions: { workers: 4, tradition: 4 } },
    ],
  },
  {
    templateKey: 'pol_lobby_register',
    topic: 'Industry associations draft sample clauses: require public meeting logs vs run joint advisory boards',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'lobby',
    speakerRole: 'broker', weight: 0.64,
    options: [
      { key: 'opt_a', effects: { liberty: 3, prestige: 3, economy: -2 }, factions: { scholars: 4, workers: 4, capitalists: -5 } },
      { key: 'opt_b', effects: { economy: 4, treasury: 4, prestige: -2, liberty: -2 }, factions: { capitalists: 5, accel: 2, workers: -3 } },
    ],
  },
  {
    templateKey: 'pol_media_broadcaster',
    topic: 'Public broadcaster ratings slide against streamers: fund indie local newsrooms vs license ads on state TV',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'media',
    speakerRole: 'interior', weight: 0.65,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { liberty: 4, prestige: 2, stability: -1 }, factions: { scholars: 4, globalists: 2 } },
      { key: 'opt_b', effects: { treasury: 8, stability: 2, liberty: -2, prestige: -1 }, factions: { capitalists: 3, nationalists: 2, scholars: -3 } },
    ],
  },
  {
    templateKey: 'pol_court_backlog',
    topic: 'Commercial dockets stretch three years: expand mediation panels vs launch fast digital small-claims',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'court',
    speakerRole: 'interior', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { stability: 3, liberty: 2, happiness: 1 }, factions: { tradition: 4, workers: 3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { tech: 3, economy: 3, liberty: -1 }, factions: { accel: 4, capitalists: 4, tradition: -2 } },
    ],
  },
  {
    templateKey: 'pol_union_gig',
    topic: 'Delivery riders form neighborhood guilds: grant collective bargaining vs offer portable savings accounts',
    era: 2, eras: [1, 2, 3], category: 'politics', subtype: 'union',
    speakerRole: 'finance', weight: 0.68,
    options: [
      { key: 'opt_a', effects: { happiness: 4, liberty: 2, economy: -3 }, factions: { workers: 6, capitalists: -5 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { economy: 3, tech: 2, happiness: -1 }, factions: { capitalists: 5, accel: 3, workers: -3 } },
    ],
  },
  {
    templateKey: 'pol_decentral_mayor',
    topic: 'Provincial capitals ask to keep VAT slice: devolve municipal budgets vs pool into equalization fund',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'decentral',
    speakerRole: 'finance', weight: 0.66,
    options: [
      { key: 'opt_a', effects: { economy: 3, liberty: 3, stability: -2 }, factions: { capitalists: 4, globalists: 3, nationalists: -4 } },
      { key: 'opt_b', effects: { stability: 4, happiness: 2, economy: -2 }, factions: { nationalists: 4, workers: 3, capitalists: -3 } },
    ],
  },
  {
    templateKey: 'pol_amnesty_fines',
    topic: 'Minor municipal fines pile up unpaid: grant centennial fine amnesty vs trade fines for park work',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'amnesty',
    speakerRole: 'interior', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { happiness: 4, liberty: 2, treasury: -4, stability: -1 }, factions: { workers: 4, globalists: 2, hawks: -3 } },
      { key: 'opt_b', effects: { ecology: 3, stability: 3, happiness: -2 }, factions: { tradition: 4, hawks: 2 } },
    ],
  },
  {
    templateKey: 'pol_surveillance_cam',
    topic: 'Traffic-camera vendor pitches facial matching: reject biometric add-on vs limit scans to major stations',
    era: 2, eras: [2, 3], category: 'politics', subtype: 'surveillance',
    speakerRole: 'tech', weight: 0.68,
    options: [
      { key: 'opt_a', effects: { liberty: 5, prestige: 2, stability: -3 }, factions: { scholars: 5, globalists: 3, hawks: -4 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { stability: 4, tech: 2, liberty: -3 }, factions: { hawks: 5, accel: 2, scholars: -4 } },
    ],
  },
  {
    templateKey: 'pol_monarchy_heritage',
    topic: 'Historic palace wing needs roof repair: restore ceremonial house vs convert wing into public museum',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'monarchy',
    speakerRole: 'interior', weight: 0.6,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { stability: 3, prestige: 3, liberty: -1 }, factions: { tradition: 6, nationalists: 3, workers: -2 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { happiness: 3, economy: 2, prestige: 1, stability: -1 }, factions: { scholars: 4, workers: 3, tradition: -4 } },
    ],
  },
  {
    templateKey: 'pol_coalition_cabinet',
    topic: 'Junior coalition partner threatens walkout: award environment portfolio vs run lean minority budget',
    era: 1, eras: [1, 2], category: 'politics', subtype: 'coalition',
    speakerRole: 'interior', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { ecology: 4, stability: 2, economy: -1 }, factions: { scholars: 4, workers: 2, capitalists: -3 } },
      { key: 'opt_b', effects: { economy: 3, treasury: 4, stability: -2, ecology: -1 }, factions: { capitalists: 4, nationalists: 2, scholars: -3 } },
    ],
  },
  {
    templateKey: 'pol_whistle_shield',
    topic: 'Clerk leaks procurement spreadsheet: pass whistleblower shield law vs tighten document classification',
    era: 1, eras: [1, 2, 3], category: 'politics', subtype: 'whistle',
    speakerRole: 'broker', weight: 0.66,
    options: [
      { key: 'opt_a', effects: { liberty: 4, prestige: 2, stability: -3 }, factions: { scholars: 5, workers: 3, hawks: -4 } },
      { key: 'opt_b', effects: { stability: 4, military: 2, liberty: -2, prestige: -2 }, factions: { hawks: 5, tradition: 2, scholars: -5 } },
    ],
  },

  // --- WAR (15 of 20) ---
  {
    templateKey: 'war_skirmish_outpost',
    topic: 'Frontier patrol exchange rattles border town: open hotline inquiry vs reinforce forward posts',
    era: 1, eras: [1, 2, 3], category: 'war', subtype: 'skirmish',
    speakerRole: 'military', weight: 0.64,
    options: [
      { key: 'opt_a', effects: { prestige: 3, stability: 2, military: -2 }, factions: { globalists: 4, scholars: 3, hawks: -5 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { military: 4, stability: 2, prestige: -1 }, factions: { hawks: 5, nationalists: 4, globalists: -4 } },
    ],
  },
  {
    templateKey: 'war_worldwar_mobilize',
    topic: 'Great-power bloc tension rattles alliances: declare armed neutrality vs pledge convoy escorts',
    era: 2, eras: [2, 3], category: 'war', subtype: 'worldwar',
    speakerRole: 'military', weight: 0.56, isNuclearOrCollapse: true,
    options: [
      { key: 'opt_a', effects: { stability: 3, happiness: 2, economy: 1, prestige: -3, military: -1 }, factions: { tradition: 4, workers: 4, hawks: -5 } },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { military: 4, prestige: 4, happiness: -2 }, factions: { hawks: 5, globalists: 3, workers: -4 } },
    ],
  },
  {
    templateKey: 'war_nuke_doctrine',
    topic: 'Civil-defense manual turns viral online: upgrade basement sirens vs sign nuclear-free zone pledge',
    era: 2, eras: [1, 2, 3], category: 'war', subtype: 'nuke',
    speakerRole: 'military', weight: 0.56, isNuclearOrCollapse: true,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { military: 4, stability: 3, happiness: -2 }, factions: { hawks: 5, nationalists: 4, globalists: -4 } },
      { key: 'opt_b', effects: { prestige: 4, ecology: 2, happiness: 1, military: -3 }, factions: { globalists: 5, scholars: 4, hawks: -6 } },
    ],
  },
  {
    templateKey: 'war_other_reserve',
    topic: 'Weekend reserve depots need overhaul: convert to disaster-rescue corps vs buy armored trucks',
    era: 1, eras: [1, 2, 3], category: 'war', subtype: 'other',
    speakerRole: 'military', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { stability: 3, happiness: 3, ecology: 1, military: -2 }, factions: { workers: 4, scholars: 3, hawks: -3 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { military: 4, prestige: 2, ecology: -1 }, factions: { hawks: 5, nationalists: 3 } },
    ],
  },
  {
    templateKey: 'war_blockade_stockpile',
    topic: 'Maritime choke-point scare spikes freight rates: build strategic fuel reserve vs diversify land rail',
    era: 1, eras: [1, 2, 3], category: 'war', subtype: 'blockade',
    speakerRole: 'military', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { military: 3, stability: 3, ecology: -2 }, factions: { hawks: 4, nationalists: 3 } },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { economy: 3, ecology: 2, prestige: 2 }, factions: { globalists: 4, capitalists: 3 } },
    ],
  },
  {
    templateKey: 'war_cyberwar_grid',
    topic: 'State utility probes traced abroad: isolate air-gapped relays vs build active cyber-response command',
    era: 2, eras: [2, 3], category: 'war', subtype: 'cyberwar',
    speakerRole: 'tech', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { stability: 4, tech: 1, economy: -1 }, factions: { tradition: 3, scholars: 3 } },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { military: 3, tech: 4, liberty: -2 }, factions: { hawks: 4, accel: 5, scholars: -2 } },
    ],
  },
  {
    templateKey: 'war_drone_swarm',
    topic: 'Low-cost quadcopter scouts reshape doctrine: buy counter-drone jammers vs mass-train domestic pilots',
    era: 2, eras: [2, 3], category: 'war', subtype: 'drone',
    speakerRole: 'military', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { stability: 3, tech: 3, prestige: 1 }, factions: { scholars: 3, accel: 3 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { military: 5, economy: 1, liberty: -1 }, factions: { hawks: 5, nationalists: 3, globalists: -2 } },
    ],
  },
  {
    templateKey: 'war_mercenary_ban',
    topic: 'Private security contractors recruit veterans: strictly license and restrict vs hire for convoy guards',
    era: 1, eras: [1, 2], category: 'war', subtype: 'mercenary',
    speakerRole: 'military', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { prestige: 3, stability: 2, liberty: 1, military: -2 }, factions: { scholars: 4, globalists: 4, hawks: -3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { military: 4, economy: 2, prestige: -2 }, factions: { capitalists: 4, hawks: 3, globalists: -4 } },
    ],
  },
  {
    templateKey: 'war_peacekeep_blue',
    topic: 'UN requests medical & engineering battalion: deploy peacekeepers abroad vs contribute logistics grant',
    era: 1, eras: [1, 2, 3], category: 'war', subtype: 'peacekeep',
    speakerRole: 'diplomacy', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { prestige: 5, military: 2, happiness: -2 }, factions: { globalists: 5, hawks: 2, tradition: -3 } },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { prestige: 3, stability: 2, happiness: 1 }, factions: { workers: 3, tradition: 2 } },
    ],
  },
  {
    templateKey: 'war_armsrace_budget',
    topic: 'Neighbors unveil next-gen radar: match procurement spend vs push regional transparency treaty',
    era: 2, eras: [1, 2, 3], category: 'war', subtype: 'armsrace',
    speakerRole: 'military', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 12 }, effects: { military: 5, tech: 2, happiness: -1 }, factions: { hawks: 6, nationalists: 4, workers: -3 } },
      { key: 'opt_b', effects: { prestige: 4, economy: 2, military: -3 }, factions: { globalists: 5, scholars: 4, hawks: -5 } },
    ],
  },
  {
    templateKey: 'war_navy_patrol',
    topic: 'Waterway piracy insurance climbs: refit patrol cutters vs pool regional satellite tracking',
    era: 1, eras: [1, 2, 3], category: 'war', subtype: 'navy',
    speakerRole: 'military', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { military: 4, stability: 2, economy: 1 }, factions: { hawks: 5, nationalists: 3 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { tech: 3, prestige: 3, military: -1 }, factions: { globalists: 4, accel: 3, hawks: -2 } },
    ],
  },
  {
    templateKey: 'war_airstrike_shelter',
    topic: 'Precision-strike trends prompt defense audit: harden hospital roofs vs expand radar interceptor net',
    era: 2, eras: [1, 2, 3], category: 'war', subtype: 'airstrike',
    speakerRole: 'military', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { happiness: 3, stability: 3, prestige: 1, military: -1 }, factions: { workers: 4, scholars: 3 } },
      { key: 'opt_b', cost: { treasury: 12 }, effects: { military: 4, tech: 3 }, factions: { hawks: 5, accel: 3 } },
    ],
  },
  {
    templateKey: 'war_insurgency_roads',
    topic: 'Remote valley smugglers ambush customs van: fund rural clinics and roads vs send mobile rangers',
    era: 1, eras: [1, 2], category: 'war', subtype: 'insurgency',
    speakerRole: 'interior', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { happiness: 3, economy: 2, stability: 2 }, factions: { workers: 4, scholars: 3, hawks: -2 }, inertia: [{ delayYears: 4, deltas: { stability: 2 } }] },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { military: 3, stability: 3, liberty: -2 }, factions: { hawks: 5, nationalists: 3, workers: -3 } },
    ],
  },
  {
    templateKey: 'war_siege_granary',
    topic: 'Supply-chain wargame warns cities hold four days of food: fund metro silos vs subsidize peri-urban farms',
    era: 2, eras: [1, 2, 3], category: 'war', subtype: 'siege',
    speakerRole: 'military', weight: 0.6,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { stability: 4, military: 2, economy: -1 }, factions: { hawks: 4, tradition: 2 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { ecology: 4, happiness: 2, economy: 1 }, factions: { workers: 4, scholars: 3 } },
    ],
  },
  {
    templateKey: 'war_spy_cipher',
    topic: 'Embassy courier spots listening device: upgrade quantum-safe phones vs expel suspect attaches',
    era: 2, eras: [1, 2, 3], category: 'war', subtype: 'spy',
    speakerRole: 'diplomacy', weight: 0.64,
    options: [
      {
        key: 'opt_a', cond: highTech, cost: { treasury: 6 }, effects: { tech: 4, stability: 2, prestige: 1 },
        factions: { accel: 4, scholars: 3 },
        fallbackOption: { key: 'opt_a', outcomeKey: 'fallbackOutcome', cost: { treasury: 6 }, effects: { stability: 2, prestige: -1 }, factions: { tradition: 2 } },
      },
      { key: 'opt_b', effects: { prestige: 2, military: 3, stability: 1, economy: -2 }, factions: { hawks: 5, nationalists: 4, globalists: -4 } },
    ],
  },
]);
