/**
 * 60 culture choice skeleton definitions (part B: war 5, diplomacy 17, tech 19, weird 19).
 * Strictly logic-only: zero display prose or non-ASCII characters.
 * Every skeleton uses standardized option keys 'opt_a' and 'opt_b' and an ASCII 'topic' hint for Task 3 i18n.
 */

const highTech = (st) => Number(st?.tech ?? 0) >= 60;

export const CULTURE_CHOICE_SKELETONS_B = Object.freeze([
  // --- WAR (remaining 5 of 20) ---
  {
    templateKey: 'war_proxy_aid',
    topic: 'Neighbor civil strife pulls regional lobbies: send neutral medical kits vs train border militia',
    era: 1, eras: [1, 2, 3], category: 'war', subtype: 'proxy',
    speakerRole: 'diplomacy', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { prestige: 4, happiness: 2, military: -1 }, factions: { globalists: 5, scholars: 3, hawks: -4 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { military: 4, stability: 2, prestige: -2 }, factions: { hawks: 5, nationalists: 3, globalists: -4 } },
    ],
  },
  {
    templateKey: 'war_mutiny_rations',
    topic: 'Garrison protests stale rations and delayed pay: audit supply contractors vs transfer unit commander',
    era: 1, eras: [1, 2], category: 'war', subtype: 'mutiny',
    speakerRole: 'military', weight: 0.6,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { military: 3, stability: 2, happiness: 1 }, factions: { workers: 4, hawks: 2, capitalists: -4 } },
      { key: 'opt_b', effects: { stability: 3, treasury: 6, military: -1, happiness: -1 }, factions: { tradition: 3, nationalists: 2, workers: -2 } },
    ],
  },
  {
    templateKey: 'war_draft_lottery',
    topic: 'Recruiting shortfalls hit engineering corps: offer cyber/civilian service track vs raise pro salaries',
    era: 1, eras: [1, 2], category: 'war', subtype: 'draft',
    speakerRole: 'military', weight: 0.64,
    options: [
      { key: 'opt_a', effects: { tech: 3, stability: 2, liberty: -2, military: 1 }, factions: { scholars: 3, nationalists: 3, workers: -2 } },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { military: 4, liberty: 3, happiness: 1 }, factions: { hawks: 4, workers: 3 } },
    ],
  },
  {
    templateKey: 'war_ceasefire_monitor',
    topic: 'Regional truce seeks neutral observers: host mediation talks at capital vs send drone-radar monitors',
    era: 1, eras: [1, 2, 3], category: 'war', subtype: 'ceasefire',
    speakerRole: 'diplomacy', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { prestige: 5, stability: 2, economy: -1 }, factions: { globalists: 5, scholars: 3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { tech: 3, military: 3, prestige: 1 }, factions: { accel: 4, hawks: 3 } },
    ],
  },
  {
    templateKey: 'war_spacewar_debris',
    topic: 'Anti-satellite test sparks orbital debris scare: push orbital ban treaty vs shield national commsats',
    era: 2, eras: [2, 3], category: 'war', subtype: 'spacewar',
    speakerRole: 'tech', weight: 0.6,
    options: [
      { key: 'opt_a', effects: { prestige: 4, ecology: 2, tech: 1, military: -2 }, factions: { globalists: 5, scholars: 4, hawks: -4 } },
      { key: 'opt_b', cost: { treasury: 12 }, effects: { military: 4, tech: 4 }, factions: { hawks: 5, accel: 4 } },
    ],
  },

  // --- DIPLOMACY (17 of 20) ---
  {
    templateKey: 'dip_summit_hosting',
    topic: 'Regional summit rotation reaches your capital: showcase green streetcars vs run lean virtual forum',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'summit',
    speakerRole: 'diplomacy', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { prestige: 5, ecology: 2, economy: 1 }, factions: { globalists: 5, scholars: 2 } },
      { key: 'opt_b', effects: { treasury: 6, tech: 2, prestige: -2, happiness: 1 }, factions: { workers: 3, nationalists: 2, globalists: -3 } },
    ],
  },
  {
    templateKey: 'dip_sanction_waiver',
    topic: 'Third-party sanctions freeze spare-part shipments: apply for humanitarian waiver vs swap local suppliers',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'sanction',
    speakerRole: 'diplomacy', weight: 0.66,
    options: [
      { key: 'opt_a', effects: { economy: 3, prestige: 2, military: -2 }, factions: { globalists: 5, capitalists: 3, nationalists: -4 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { stability: 3, tech: 2, military: 2 }, factions: { nationalists: 5, hawks: 3, globalists: -3 } },
    ],
  },
  {
    templateKey: 'dip_banter_mascot',
    topic: 'Neighboring tourism ad claims your national dish: launch witty culinary duel vs lodge stiff protocol note',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'banter',
    speakerRole: 'diplomacy', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { happiness: 3, prestige: 3, economy: 1 }, factions: { globalists: 4, workers: 3 } },
      { key: 'opt_b', effects: { stability: 3, prestige: -1, liberty: 1, happiness: 1 }, factions: { nationalists: 5, tradition: 4, globalists: -3 } },
    ],
  },
  {
    templateKey: 'dip_other_sistercity',
    topic: 'Mayors pitch twenty sister-city pacts: fund student exchange grants vs focus on trade chambers',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'other',
    speakerRole: 'diplomacy', weight: 0.6,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { prestige: 3, happiness: 2, tech: 2 }, factions: { scholars: 4, globalists: 4 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { economy: 4, stability: 1 }, factions: { capitalists: 5, globalists: 2 } },
    ],
  },
  {
    templateKey: 'dip_treaty_river',
    topic: 'Shared watershed pact up for renewal: sign binding flow-meter treaty vs favor flexible seasonal talks',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'treaty',
    speakerRole: 'diplomacy', weight: 0.66,
    options: [
      { key: 'opt_a', effects: { ecology: 4, prestige: 3, economy: -2 }, factions: { globalists: 5, scholars: 4, nationalists: -4 } },
      { key: 'opt_b', effects: { economy: 3, stability: 2, prestige: -2, ecology: -1 }, factions: { nationalists: 5, capitalists: 2, scholars: -3 } },
    ],
  },
  {
    templateKey: 'dip_visa_waiver',
    topic: 'Digital-nomad visa surges coastal rents: open 90-day mutual waiver vs charge infrastructure entry stamp',
    era: 1, eras: [1], category: 'diplomacy', subtype: 'visa',
    speakerRole: 'diplomacy', weight: 0.65,
    options: [
      { key: 'opt_a', effects: { economy: 3, prestige: 3, liberty: 2, happiness: -2 }, factions: { globalists: 5, capitalists: 4, tradition: -4 } },
      { key: 'opt_b', effects: { treasury: 10, stability: 2, prestige: -1, liberty: -1 }, factions: { nationalists: 4, workers: 3, globalists: -3 } },
    ],
  },
  {
    templateKey: 'dip_aid_corridor',
    topic: 'Neighbor suffers earthquake logistics bottleneck: dispatch airlift team vs open zero-tariff relief rail',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'aid',
    speakerRole: 'diplomacy', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { prestige: 5, military: 1, happiness: 2 }, factions: { globalists: 5, hawks: 2 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { economy: 3, prestige: 2, stability: 1 }, factions: { capitalists: 3, workers: 3 } },
    ],
  },
  {
    templateKey: 'dip_embassy_lease',
    topic: 'Consular rents jump in major foreign capitals: share joint regional chancery vs buy historic villa',
    era: 1, eras: [1, 2], category: 'diplomacy', subtype: 'embassy',
    speakerRole: 'diplomacy', weight: 0.6,
    options: [
      { key: 'opt_a', effects: { treasury: 8, ecology: 1, prestige: -1 }, factions: { globalists: 4, workers: 2, nationalists: -3 } },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { prestige: 5, stability: 1 }, factions: { nationalists: 4, tradition: 4 } },
    ],
  },
  {
    templateKey: 'dip_extradition_case',
    topic: 'High-profile fraud suspect claims asylum: let independent bench rule vs broker bilateral asset return',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'extradition',
    speakerRole: 'diplomacy', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { liberty: 4, prestige: 2, economy: -2 }, factions: { scholars: 5, globalists: 2, hawks: -2 } },
      { key: 'opt_b', effects: { treasury: 10, stability: 2, liberty: -2, prestige: -1 }, factions: { hawks: 3, capitalists: 3, scholars: -3 } },
    ],
  },
  {
    templateKey: 'dip_climate_pact_pledge',
    topic: 'COP pledges enter verification round: accept steep net-zero timeline vs seek carbon-credit offset window',
    era: 2, eras: [1, 2, 3], category: 'diplomacy', subtype: 'climate_pact',
    speakerRole: 'diplomacy', weight: 0.7,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { ecology: 5, prestige: 3, economy: -2 }, factions: { scholars: 5, globalists: 5, capitalists: -5 } },
      { key: 'opt_b', effects: { economy: 4, treasury: 4, ecology: -3, prestige: -1 }, factions: { capitalists: 5, nationalists: 3, scholars: -4 } },
    ],
  },
  {
    templateKey: 'dip_trade_bloc_rules',
    topic: 'Regional customs union harmonizes product labels: adopt shared standards vs keep domestic exemptions',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'trade_bloc',
    speakerRole: 'finance', weight: 0.68,
    options: [
      { key: 'opt_a', effects: { economy: 4, prestige: 2, liberty: 1, stability: -2 }, factions: { globalists: 5, capitalists: 4, nationalists: -5 } },
      { key: 'opt_b', effects: { stability: 3, happiness: 2, economy: -2, prestige: -1 }, factions: { nationalists: 5, tradition: 4, globalists: -4 } },
    ],
  },
  {
    templateKey: 'dip_culture_expo_pavilion',
    topic: 'World Expo invites signature national pavilion: commission bold kinetic dome vs build reusable timber hall',
    era: 2, eras: [1, 2, 3], category: 'diplomacy', subtype: 'culture_expo',
    speakerRole: 'diplomacy', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 12 }, effects: { prestige: 5, tech: 3 }, factions: { accel: 4, globalists: 4 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { ecology: 4, happiness: 2, prestige: 1 }, factions: { tradition: 4, scholars: 3 } },
    ],
  },
  {
    templateKey: 'dip_sports_bid_games',
    topic: 'Continental games committee visits your stadium: bid with new transit lines vs co-host across three cities',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'sports_bid',
    speakerRole: 'diplomacy', weight: 0.65,
    options: [
      { key: 'opt_a', cost: { treasury: 14 }, effects: { prestige: 5, happiness: 4, economy: 1 }, factions: { nationalists: 5, capitalists: 3, workers: -2 }, inertia: [{ delayYears: 4, deltas: { cumulativeDebt: 4 } }] },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { prestige: 2, ecology: 2, stability: 2 }, factions: { globalists: 4, scholars: 3 } },
    ],
  },
  {
    templateKey: 'dip_debt_swap_forest',
    topic: 'Creditor consortium floats debt-for-nature swap: lock reserve acreage vs refinance via sovereign sukuk/bonds',
    era: 2, eras: [2, 3], category: 'diplomacy', subtype: 'debt_swap',
    speakerRole: 'finance', weight: 0.66,
    options: [
      { key: 'opt_a', effects: { cumulativeDebt: -10, ecology: 4, prestige: 2, economy: -3 }, factions: { globalists: 5, scholars: 4, nationalists: -4 } },
      { key: 'opt_b', effects: { economy: 4, treasury: 6, ecology: -2, stability: 1 }, factions: { nationalists: 4, capitalists: 4, scholars: -3 } },
    ],
  },
  {
    templateKey: 'dip_refugee_work',
    topic: 'Displaced families arrive across regional frontier: grant fast work permits vs ask UNHCR co-funded camps',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'refugee',
    speakerRole: 'diplomacy', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { economy: 3, prestige: 3, liberty: 2, stability: -2 }, factions: { globalists: 5, capitalists: 3, nationalists: -5 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { stability: 3, prestige: 1, liberty: -1, happiness: 1 }, factions: { nationalists: 4, tradition: 3, globalists: -3 } },
    ],
  },
  {
    templateKey: 'dip_patent_waiver',
    topic: 'Essential medicine patent dispute hits trade court: authorize generic production vs pool joint bulk purchase',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'patent',
    speakerRole: 'diplomacy', weight: 0.66,
    options: [
      { key: 'opt_a', effects: { happiness: 4, stability: 2, le: 0.3, prestige: -2, economy: -2 }, factions: { workers: 6, nationalists: 3, capitalists: -5 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { prestige: 3, tech: 2, economy: 2 }, factions: { globalists: 4, capitalists: 4, workers: -2 } },
    ],
  },
  {
    templateKey: 'dip_spy_swap_bridge',
    topic: 'Detained journalist linked to rival envoy case: execute quiet swap vs hold open appellate trial',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'spy_swap',
    speakerRole: 'broker', weight: 0.62,
    options: [
      {
        key: 'opt_a', cost: { pc: 1 }, effects: { happiness: 3, prestige: 3, military: -2 },
        factions: { globalists: 4, workers: 3, hawks: -4 },
        fallbackOption: { key: 'opt_a', outcomeKey: 'fallbackOutcome', effects: { prestige: -2, stability: -1, happiness: 1 }, factions: { hawks: -2 } },
      },
      { key: 'opt_b', effects: { liberty: 3, stability: 2, military: 1, prestige: -2 }, factions: { scholars: 3, hawks: 4, globalists: -3 } },
    ],
  },

  // --- TECH (19 of 20) ---
  {
    templateKey: 'tech_ai_robot_office',
    topic: 'Municipal AI clerks cut form review to seconds: levy automation training fund vs let firms adopt tax-free',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'ai_robot',
    speakerRole: 'tech', weight: 0.7,
    options: [
      { key: 'opt_a', effects: { happiness: 3, stability: 3, treasury: 4, tech: -2 }, factions: { workers: 5, scholars: 2, accel: -4 } },
      { key: 'opt_b', effects: { tech: 4, economy: 4, happiness: -2, stability: -2 }, factions: { accel: 6, capitalists: 5, workers: -6 } },
    ],
  },
  {
    templateKey: 'tech_fusion_pilot',
    topic: 'Compact tokamak startup seeks test site: underwrite grid hookup vs buy stake in foreign consortium',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'fusion',
    speakerRole: 'tech', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 16 }, effects: { tech: 4, ecology: 3, prestige: 2 }, factions: { accel: 6, scholars: 4 }, inertia: [{ delayYears: 5, deltas: { economy: 2, ecology: 1 } }] },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { ecology: 2, economy: 3, stability: 2 }, factions: { globalists: 4, capitalists: 3 } },
    ],
  },
  {
    templateKey: 'tech_space_cubesat',
    topic: 'University team completes earth-observation cubesat: build equatorial launch pad vs book rideshare rocket',
    era: 2, eras: [1, 2, 3], category: 'tech', subtype: 'space',
    speakerRole: 'tech', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 12 }, effects: { tech: 4, prestige: 4, ecology: -1 }, factions: { accel: 5, nationalists: 4 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { tech: 2, ecology: 2, economy: 2 }, factions: { globalists: 4, scholars: 3 } },
    ],
  },
  {
    templateKey: 'tech_other_opensource',
    topic: 'Public schools renew software licenses: migrate to open-source suite vs keep vendor support contract',
    era: 1, eras: [1, 2, 3], category: 'tech', subtype: 'other',
    speakerRole: 'tech', weight: 0.64,
    options: [
      { key: 'opt_a', effects: { liberty: 3, tech: 3, treasury: 4, stability: -2 }, factions: { scholars: 5, accel: 3, capitalists: -3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { stability: 3, economy: 2, happiness: 2 }, factions: { capitalists: 4, tradition: 2 } },
    ],
  },
  {
    templateKey: 'tech_quantum_vault',
    topic: 'Bank encryption needs post-quantum upgrade: fund national photonics lab vs adopt open ISO lattice standard',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'quantum',
    speakerRole: 'tech', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 12 }, effects: { tech: 5, military: 2, prestige: 2 }, factions: { accel: 5, hawks: 3 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { economy: 3, stability: 3, prestige: 1 }, factions: { globalists: 4, capitalists: 3 } },
    ],
  },
  {
    templateKey: 'tech_biotech_lab',
    topic: 'Enzyme startup digests plastic waste: grant fast river-plant trial vs mandate five-year biosafety review',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'biotech',
    speakerRole: 'tech', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { ecology: 5, tech: 3, stability: -2 }, factions: { accel: 5, capitalists: 3, tradition: -4 } },
      { key: 'opt_b', effects: { stability: 3, prestige: 2, liberty: 1, ecology: -1, tech: -1 }, factions: { scholars: 4, tradition: 4, accel: -3 } },
    ],
  },
  {
    templateKey: 'tech_bci_license',
    topic: 'Non-invasive neural headbands enter exams: ban in classrooms vs fund medical accessibility trials',
    era: 2, eras: [2], category: 'tech', subtype: 'bci',
    speakerRole: 'tech', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { stability: 3, liberty: 2, happiness: 1, tech: -3 }, factions: { tradition: 5, workers: 2, accel: -5 } },
      {
        key: 'opt_b', cond: highTech, cost: { treasury: 8 }, effects: { tech: 5, prestige: 2, liberty: -1 },
        factions: { accel: 6, scholars: 4, tradition: -4 },
        fallbackOption: { key: 'opt_b', outcomeKey: 'fallbackOutcome', cost: { treasury: 4 }, effects: { tech: 2, stability: -1 }, factions: { scholars: 2 } },
      },
    ],
  },
  {
    templateKey: 'tech_gene_seed',
    topic: 'Blight-resistant heirloom crop spliced in lab: open royalty-free seed bank vs certify organic-only heritage',
    era: 2, eras: [1, 2, 3], category: 'tech', subtype: 'gene',
    speakerRole: 'tech', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { economy: 3, tech: 3, stability: 2, prestige: -1 }, factions: { accel: 5, scholars: 3, tradition: -5 } },
      { key: 'opt_b', effects: { ecology: 3, prestige: 3, happiness: 2, economy: -2 }, factions: { tradition: 6, workers: 2, accel: -4 } },
    ],
  },
  {
    templateKey: 'tech_longevity_clinic',
    topic: 'Cellular anti-aging trials attract retirees: cover basics under public health vs license private wellness hubs',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'longevity',
    speakerRole: 'tech', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 12 }, effects: { happiness: 5, stability: 3, le: 0.5 }, factions: { workers: 6, scholars: 3, capitalists: -3 } },
      { key: 'opt_b', effects: { treasury: 10, economy: 4, tech: 2, happiness: -3, stability: -1 }, factions: { capitalists: 6, accel: 4, workers: -5 } },
    ],
  },
  {
    templateKey: 'tech_solar_rooftop',
    topic: 'Midday solar output outpaces transmission: pay generous rooftop feed-in vs build utility desert arrays',
    era: 1, eras: [1, 2, 3], category: 'tech', subtype: 'solar',
    speakerRole: 'tech', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { happiness: 3, ecology: 4, liberty: 2 }, factions: { workers: 4, scholars: 3, capitalists: -2 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { economy: 4, ecology: 3, tech: 1 }, factions: { capitalists: 5, accel: 3 } },
    ],
  },
  {
    templateKey: 'tech_battery_swap',
    topic: 'Electric scooters flood metro lanes: mandate standardized swap cabinets vs fund fast-charge curbs',
    era: 2, eras: [2], category: 'tech', subtype: 'battery',
    speakerRole: 'tech', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { ecology: 4, stability: 3, liberty: -1 }, factions: { scholars: 3, workers: 3, capitalists: -2 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { economy: 3, tech: 3, happiness: 1 }, factions: { capitalists: 4, accel: 4 } },
    ],
  },
  {
    templateKey: 'tech_hyperloop_tube',
    topic: 'Vacuum-tube maglev consortium pitches demo track: back experimental tube vs upgrade conventional sleeper rail',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'hyperloop',
    speakerRole: 'tech', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 12 }, effects: { tech: 5, prestige: 4, stability: -1 }, factions: { accel: 6, capitalists: 3, tradition: -3 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { happiness: 4, ecology: 3, economy: 1 }, factions: { workers: 5, tradition: 3 } },
    ],
  },
  {
    templateKey: 'tech_agri_vertical',
    topic: 'Vacant warehouses tempt hydroponic startups: subsidize vertical greens vs invest in rural drip canals',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'agri_tech',
    speakerRole: 'tech', weight: 0.66,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { tech: 4, ecology: 3, economy: 1 }, factions: { accel: 5, scholars: 3, tradition: -3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { stability: 3, happiness: 3, ecology: 2 }, factions: { tradition: 5, workers: 4 } },
    ],
  },
  {
    templateKey: 'tech_cybersec_bounty',
    topic: 'White-hat hackers expose tax portal bug: pay official bug bounties vs hire sovereign defense vendor',
    era: 1, eras: [1, 2, 3], category: 'tech', subtype: 'cybersec',
    speakerRole: 'tech', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { tech: 4, liberty: 3, stability: -1 }, factions: { accel: 4, scholars: 4, hawks: -2 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { stability: 4, military: 2, economy: 1 }, factions: { hawks: 4, capitalists: 3 } },
    ],
  },
  {
    templateKey: 'tech_satnet_dish',
    topic: 'Low-orbit broadband beams reach remote villages: license direct user dishes vs require local ground gate',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'satnet',
    speakerRole: 'tech', weight: 0.66,
    options: [
      { key: 'opt_a', effects: { liberty: 4, tech: 3, happiness: 2, stability: -3 }, factions: { globalists: 5, accel: 4, nationalists: -4 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { stability: 4, military: 2, economy: 1, liberty: -2 }, factions: { nationalists: 5, hawks: 3, globalists: -3 } },
    ],
  },
  {
    templateKey: 'tech_printer3d_homes',
    topic: 'Gantry concrete printers offer 48-hour cottages: certify rapid starter tracts vs preserve mason apprenticeships',
    era: 2, eras: [2], category: 'tech', subtype: 'printer3d',
    speakerRole: 'tech', weight: 0.65,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { tech: 3, economy: 3, happiness: 2, stability: -1 }, factions: { accel: 5, capitalists: 3, workers: -4 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { stability: 3, prestige: 2, happiness: 2, tech: -1 }, factions: { workers: 5, tradition: 5, accel: -3 } },
    ],
  },
  {
    templateKey: 'tech_clone_livestock',
    topic: 'Bio-bank offers cloning for rare native cattle: preserve herd via cloning vs protect wild grazing corridors',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'clone',
    speakerRole: 'tech', weight: 0.6,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { tech: 4, economy: 3, prestige: -1 }, factions: { accel: 5, capitalists: 3, tradition: -4 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { ecology: 5, happiness: 2, economy: -1 }, factions: { tradition: 5, scholars: 4, accel: -3 } },
    ],
  },
  {
    templateKey: 'tech_nanotech_coat',
    topic: 'Self-healing nano-coatings double bridge life: adopt across highways vs test soil runoff first',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'nanotech',
    speakerRole: 'tech', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { tech: 4, economy: 4, ecology: -2 }, factions: { accel: 5, capitalists: 4, scholars: -3 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { ecology: 4, stability: 2, prestige: 1 }, factions: { scholars: 5, tradition: 3, accel: -2 } },
    ],
  },
  {
    templateKey: 'tech_terraform_dust',
    topic: 'Century geo-engineering pact asks for albedo dome test: deploy reflective salt mist vs restore peat bogs',
    era: 3, eras: [3], category: 'tech', subtype: 'terraform',
    speakerRole: 'tech', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { tech: 5, ecology: 3, stability: -2 }, factions: { accel: 6, globalists: 3, tradition: -4 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { ecology: 5, stability: 3, economy: -1 }, factions: { tradition: 4, scholars: 5 } },
    ],
  },

  // --- WEIRD (19 of 20) ---
  {
    templateKey: 'wrd_collapse_panic',
    topic: 'Satirical doomsday pamphlet sparks toilet-paper run: laugh it off with open warehouse tour vs ration carts',
    era: 2, eras: [1, 2, 3], category: 'weird', subtype: 'collapse',
    speakerRole: 'interior', weight: 0.56, isNuclearOrCollapse: true,
    options: [
      { key: 'opt_a', effects: { liberty: 3, happiness: 3, prestige: 1, stability: -2 }, factions: { globalists: 3, workers: 3, hawks: -3 } },
      { key: 'opt_b', effects: { stability: 4, economy: 1, liberty: -2, happiness: -1 }, factions: { hawks: 4, tradition: 3, workers: -2 } },
    ],
  },
  {
    templateKey: 'wrd_interstellar_beacon',
    topic: 'Deep-space dish catches rhythmic radio ping: beam folk playlist reply vs keep strict listening silence',
    era: 3, eras: [3], category: 'weird', subtype: 'interstellar',
    speakerRole: 'tech', weight: 0.6,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { prestige: 5, happiness: 3, military: -2 }, factions: { accel: 5, globalists: 5, hawks: -5 } },
      { key: 'opt_b', effects: { stability: 3, military: 3, tech: 1, prestige: -2 }, factions: { hawks: 5, scholars: 3, accel: -3 } },
    ],
  },
  {
    templateKey: 'wrd_pandemic_cough',
    topic: 'Seasonal sneeze wave goes viral on short video: mail free test kits vs fund clinic night shifts',
    era: 1, eras: [1, 2, 3], category: 'weird', subtype: 'pandemic',
    speakerRole: 'interior', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { liberty: 3, tech: 2, happiness: 2 }, factions: { accel: 3, workers: 3 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { stability: 4, prestige: 2, le: 0.3 }, factions: { scholars: 4, tradition: 2 } },
    ],
  },
  {
    templateKey: 'wrd_other_roundabout',
    topic: 'Architect unveils triple-spiral roundabout sculpture: keep quirky landmark vs repave plain intersection',
    era: 1, eras: [1, 2, 3], category: 'weird', subtype: 'other',
    speakerRole: 'interior', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { prestige: 3, happiness: 3, economy: -2 }, factions: { scholars: 3, globalists: 3, tradition: -2 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { economy: 3, stability: 3, prestige: -1 }, factions: { capitalists: 3, tradition: 3 } },
    ],
  },
  {
    templateKey: 'wrd_cat_mayor_veto',
    topic: 'Stray tabby wins write-in vote in resort town: grant honorary collar sash vs enforce bipedal ballot rule',
    era: 1, eras: [1, 2, 3], category: 'weird', subtype: 'cat_mayor',
    speakerRole: 'interior', weight: 0.64,
    options: [
      { key: 'opt_a', effects: { happiness: 4, prestige: 3, stability: -2 }, factions: { workers: 4, globalists: 3, tradition: -3 } },
      { key: 'opt_b', effects: { stability: 4, economy: 1, happiness: -2 }, factions: { tradition: 4, hawks: 2, workers: -2 } },
    ],
  },
  {
    templateKey: 'wrd_meme_law_bill',
    topic: 'Youth forum petitions a meme-parody copyright shield: codify satire exception vs uphold strict licensing',
    era: 2, eras: [1, 2, 3], category: 'weird', subtype: 'meme_law',
    speakerRole: 'interior', weight: 0.64,
    options: [
      { key: 'opt_a', effects: { liberty: 4, happiness: 3, economy: -2 }, factions: { scholars: 4, accel: 3, capitalists: -4 } },
      { key: 'opt_b', effects: { economy: 3, prestige: 2, liberty: -2 }, factions: { capitalists: 5, tradition: 2, scholars: -3 } },
    ],
  },
  {
    templateKey: 'wrd_time_zone_shift',
    topic: 'Business lobby proposes shifting national clock by 30 minutes: align with trade hub vs keep solar noon',
    era: 1, eras: [1, 2, 3], category: 'weird', subtype: 'time_zone',
    speakerRole: 'finance', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { economy: 4, prestige: 1, happiness: -2 }, factions: { capitalists: 5, globalists: 3, tradition: -4 } },
      { key: 'opt_b', effects: { happiness: 3, stability: 2, ecology: 1, economy: -2 }, factions: { tradition: 5, workers: 3, capitalists: -3 } },
    ],
  },
  {
    templateKey: 'wrd_ghost_city_film',
    topic: 'Half-empty speculative suburb awaits tenants: convert towers into film studios vs offer zero-rent artist lofts',
    era: 2, eras: [1, 2, 3], category: 'weird', subtype: 'ghost_city',
    speakerRole: 'finance', weight: 0.64,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { economy: 4, prestige: 3, stability: -1 }, factions: { capitalists: 4, globalists: 3 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { happiness: 4, liberty: 2, economy: -1 }, factions: { scholars: 4, workers: 4 } },
    ],
  },
  {
    templateKey: 'wrd_bird_war_orchard',
    topic: 'Bold migratory flock outsmarts orchard scarecrows: plant decoy berry buffer vs hire falconry patrol',
    era: 1, eras: [1, 2, 3], category: 'weird', subtype: 'bird_war',
    speakerRole: 'interior', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { ecology: 4, happiness: 2, economy: -1 }, factions: { scholars: 4, tradition: 2 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { economy: 3, prestige: 2, military: 1, ecology: -1 }, factions: { capitalists: 3, hawks: 3 } },
    ],
  },
  {
    templateKey: 'wrd_ufo_hearing_tape',
    topic: 'Retired radar operator shows blurry saucer clip: declassify full sky logs vs sponsor astrophysics lecture',
    era: 2, eras: [1, 2, 3], category: 'weird', subtype: 'ufo_hearing',
    speakerRole: 'military', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { liberty: 4, happiness: 2, military: -2 }, factions: { scholars: 3, globalists: 3, hawks: -4 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { tech: 3, stability: 3, prestige: 1 }, factions: { scholars: 5, hawks: 2 } },
    ],
  },
  {
    templateKey: 'wrd_ai_cult_shrine',
    topic: 'Chatbot advice shrine attracts weekend pilgrims: register as cultural club vs tax algorithmic donations',
    era: 2, eras: [2, 3], category: 'weird', subtype: 'ai_cult',
    speakerRole: 'interior', weight: 0.6,
    options: [
      { key: 'opt_a', effects: { liberty: 4, tech: 2, stability: -2 }, factions: { accel: 5, globalists: 2, tradition: -5 } },
      { key: 'opt_b', effects: { treasury: 10, stability: 3, liberty: -2, tech: -1 }, factions: { tradition: 5, workers: 2, accel: -4 } },
    ],
  },
  {
    templateKey: 'wrd_sleep_tax_curfew',
    topic: 'Insomnia costs spike productivity reports: turn off late-night neon billboards vs offer nap-pod rebates',
    era: 2, eras: [2, 3], category: 'weird', subtype: 'sleep_tax',
    speakerRole: 'interior', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { ecology: 4, happiness: 2, economy: -2 }, factions: { tradition: 4, scholars: 3, capitalists: -4 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { economy: 3, tech: 2, happiness: 2 }, factions: { accel: 4, capitalists: 3 } },
    ],
  },
  {
    templateKey: 'wrd_emoji_script_form',
    topic: 'Customs pilots pictogram-only arrival cards: roll out universal emoji signs vs fund heritage calligraphy classes',
    era: 2, eras: [1, 2, 3], category: 'weird', subtype: 'emoji_script',
    speakerRole: 'diplomacy', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 2 }, effects: { economy: 3, tech: 2, prestige: 1, stability: -1 }, factions: { globalists: 4, accel: 4, tradition: -4 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { prestige: 3, stability: 3, happiness: 1 }, factions: { tradition: 6, scholars: 3, accel: -2 } },
    ],
  },
  {
    templateKey: 'wrd_museum_heist_replica',
    topic: 'Gallery thief swaps crown with 3D-printed cake: hire laser vault sensors vs invite comic mystery festival',
    era: 1, eras: [1, 2, 3], category: 'weird', subtype: 'museum_heist',
    speakerRole: 'interior', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { stability: 3, prestige: 3, tech: 1 }, factions: { hawks: 3, tradition: 4 } },
      { key: 'opt_b', effects: { happiness: 4, economy: 2, treasury: 2, prestige: -2 }, factions: { capitalists: 4, workers: 3, tradition: -3 } },
    ],
  },
  {
    templateKey: 'wrd_weather_machine_rain',
    topic: 'Cloud-seeding plane promises sunny festival weekend: schedule rain-free parade vs keep natural watershed cycle',
    era: 2, eras: [2, 3], category: 'weird', subtype: 'weather_machine',
    speakerRole: 'tech', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { happiness: 4, economy: 3, ecology: -3 }, factions: { capitalists: 4, accel: 4, scholars: -4 } },
      { key: 'opt_b', effects: { ecology: 4, prestige: 2, happiness: -2 }, factions: { scholars: 5, tradition: 3, accel: -3 } },
    ],
  },
  {
    templateKey: 'wrd_robot_strike_cafe',
    topic: 'Barista bots glitch and unionize via firmware memo: patch politely and pay mechanics vs grant quirky cafe charter',
    era: 2, eras: [2, 3], category: 'weird', subtype: 'robot_strike',
    speakerRole: 'tech', weight: 0.62,
    options: [
      { key: 'opt_a', cost: { treasury: 4 }, effects: { economy: 3, stability: 3, tech: 1, liberty: -1 }, factions: { capitalists: 4, workers: 3 } },
      { key: 'opt_b', effects: { happiness: 3, prestige: 3, liberty: 2, economy: -2 }, factions: { accel: 5, scholars: 3, tradition: -3 } },
    ],
  },
  {
    templateKey: 'wrd_moon_land_deed',
    topic: 'Novelty lunar-acre certificates boom online: tax novelty prints as stamps vs ban misleading land claims',
    era: 2, eras: [2, 3], category: 'weird', subtype: 'moon_land',
    speakerRole: 'finance', weight: 0.6,
    options: [
      { key: 'opt_a', effects: { treasury: 8, happiness: 2, prestige: -2 }, factions: { capitalists: 4, accel: 3, scholars: -3 } },
      { key: 'opt_b', effects: { prestige: 3, stability: 2, liberty: -1 }, factions: { scholars: 4, globalists: 3, capitalists: -2 } },
    ],
  },
  {
    templateKey: 'wrd_vintage_vinyl_boom',
    topic: 'Analog cassette & flip-phone fad empties warehouses: license retro repair hubs vs keep e-waste trade-ins',
    era: 1, eras: [1], category: 'weird', subtype: 'vintage_revival',
    speakerRole: 'finance', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { happiness: 3, economy: 3, tech: -2 }, factions: { tradition: 5, workers: 3, accel: -3 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { ecology: 4, tech: 2, happiness: 1 }, factions: { scholars: 4, accel: 3 } },
    ],
  },
  {
    templateKey: 'wrd_bunker_boom_luxury',
    topic: 'Billionaires dig luxury pantry bunkers in hills: levy bunker luxury surcharge vs turn shafts into shared shelters',
    era: 2, eras: [2, 3], category: 'weird', subtype: 'bunker_boom',
    speakerRole: 'broker', weight: 0.62,
    options: [
      { key: 'opt_a', effects: { treasury: 12, economy: 2, happiness: -2, stability: -1 }, factions: { capitalists: 4, workers: -3 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { stability: 4, happiness: 3, economy: -2 }, factions: { workers: 5, hawks: 2, capitalists: -4 } },
    ],
  },
]);
