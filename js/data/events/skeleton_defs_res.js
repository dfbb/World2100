/**
 * 20 resource choice skeletons + 20 resource ambient log skeletons (40 total).
 * Strictly logic-only: zero display prose or non-ASCII characters.
 * Expands across the 6 RESOURCE_TAGS (island, landlocked, microstate, minerals, oil, populous).
 */

export const RESOURCE_CHOICE_SKELETONS = Object.freeze([
  // --- DISASTER (8) ---
  {
    templateKey: 'res_dis_typhoon_berth',
    topic: 'Seasonal cyclone hits freight hub: build storm-surge breakwaters vs pre-stage inland warehouses',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'typhoon',
    speakerRole: 'interior', weight: 0.72,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { stability: 4, ecology: 2, economy: 1 }, factions: { workers: 4, nationalists: 3 } },
      { key: 'opt_b', cost: { treasury: 4 }, effects: { economy: 3, happiness: 2, ecology: -1 }, factions: { capitalists: 4, globalists: 2 } },
    ],
  },
  {
    templateKey: 'res_dis_drought_basin',
    topic: 'Dry basin threatens exports and taps: ration irrigation meters vs invest in solar desalination',
    era: 2, eras: [1, 2, 3], category: 'disaster', subtype: 'drought',
    speakerRole: 'interior', weight: 0.72,
    options: [
      { key: 'opt_a', effects: { ecology: 4, stability: 2, economy: -3 }, factions: { scholars: 4, tradition: 2, capitalists: -4 } },
      { key: 'opt_b', cost: { treasury: 12 }, effects: { tech: 3, happiness: 3, economy: 2 }, factions: { accel: 5, workers: 3 } },
    ],
  },
  {
    templateKey: 'res_dis_tsunami_buoy',
    topic: 'Regional tremor triggers coastal watch: wire deep-sea warning buoys vs expand hillside muster parks',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'tsunami',
    speakerRole: 'tech', weight: 0.7,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { tech: 4, prestige: 3, stability: 1 }, factions: { accel: 4, globalists: 4 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { happiness: 3, ecology: 3, stability: 2 }, factions: { workers: 4, tradition: 3 } },
    ],
  },
  {
    templateKey: 'res_dis_locust_belt',
    topic: 'Warm winds push locust swarm across valleys: aerial bio-spray campaign vs guarantee farmer crop vouchers',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'locust',
    speakerRole: 'interior', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { economy: 4, stability: 2, ecology: -1 }, factions: { capitalists: 3, accel: 3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { happiness: 4, ecology: 2, economy: -1 }, factions: { workers: 5, tradition: 3 } },
    ],
  },
  {
    templateKey: 'res_dis_oilspill_slick',
    topic: 'Freight tanker leaks near fishing zone: impose strict cleanup escrow vs fast-track shipping lane reopening',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'oilspill',
    speakerRole: 'interior', weight: 0.72,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { ecology: 4, prestige: 3, economy: -2 }, factions: { scholars: 5, workers: 3, capitalists: -5 } },
      { key: 'opt_b', effects: { economy: 4, treasury: 8, ecology: -3, prestige: -1 }, factions: { capitalists: 5, globalists: 2, scholars: -4 } },
    ],
  },
  {
    templateKey: 'res_dis_dam_silt',
    topic: 'Reservoir silt cuts hydro output: dredge high-capacity turbines vs install modular run-of-river weirs',
    era: 1, eras: [1, 2, 3], category: 'disaster', subtype: 'dam',
    speakerRole: 'finance', weight: 0.7,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { economy: 4, stability: 3, ecology: -1 }, factions: { capitalists: 4, nationalists: 3 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { ecology: 4, tech: 2, happiness: 1 }, factions: { scholars: 4, tradition: 3 } },
    ],
  },
  {
    templateKey: 'res_dis_glacier_melt',
    topic: 'Retreating snowpack exposes moraine lakes: install siphon spillways vs create climate-research reserve',
    era: 2, eras: [2, 3], category: 'disaster', subtype: 'glacier',
    speakerRole: 'interior', weight: 0.68,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { stability: 4, economy: 2, prestige: 1 }, factions: { workers: 3, nationalists: 3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { ecology: 4, tech: 3, prestige: 2 }, factions: { scholars: 5, globalists: 4 } },
    ],
  },
  {
    templateKey: 'res_dis_coral_bleach',
    topic: 'Marine heat spikes bleach reef shelf: pause tourist dive boats vs fund heat-tolerant polyp nurseries',
    era: 2, eras: [1, 2, 3], category: 'disaster', subtype: 'coral',
    speakerRole: 'interior', weight: 0.7,
    options: [
      { key: 'opt_a', effects: { ecology: 5, prestige: 2, economy: -3 }, factions: { scholars: 5, tradition: 3, capitalists: -4 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { tech: 4, economy: 3, ecology: 1 }, factions: { accel: 4, capitalists: 4 } },
    ],
  },

  // --- ECONOMY (7) ---
  {
    templateKey: 'res_econ_energy_grid',
    topic: 'Resource price swings hit power bills: lock long-term supply contracts vs accelerate grid storage',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'energy',
    speakerRole: 'finance', weight: 0.76,
    options: [
      { key: 'opt_a', effects: { stability: 3, economy: 3, treasury: 4, ecology: -3 }, factions: { capitalists: 4, workers: 2, scholars: -3 } },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { tech: 3, ecology: 4, prestige: 2 }, factions: { accel: 5, scholars: 4 } },
    ],
  },
  {
    templateKey: 'res_econ_infra_corridor',
    topic: 'Freight bottleneck delays export convoys: widen heavy-truck highway vs electrify cargo branch line',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'infra',
    speakerRole: 'finance', weight: 0.75,
    options: [
      { key: 'opt_a', cost: { treasury: 6 }, effects: { economy: 4, stability: 2, ecology: -3 }, factions: { capitalists: 5, nationalists: 2 } },
      { key: 'opt_b', cost: { treasury: 10 }, effects: { ecology: 4, tech: 2, economy: 2 }, factions: { scholars: 4, workers: 4 } },
    ],
  },
  {
    templateKey: 'res_econ_port_automation',
    topic: 'Container terminal runs near capacity: automate night cranes vs hire second union shift',
    era: 2, eras: [1, 2, 3], category: 'economy', subtype: 'port',
    speakerRole: 'finance', weight: 0.74,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { economy: 4, tech: 4, happiness: -1 }, factions: { accel: 5, capitalists: 5, workers: -5 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { happiness: 4, stability: 3, economy: 1 }, factions: { workers: 6, tradition: 2, capitalists: -3 } },
    ],
  },
  {
    templateKey: 'res_econ_fund_reserve',
    topic: 'Sovereign commodity fund hits milestone: invest abroad in global index vs finance domestic schools',
    era: 2, eras: [1, 2, 3], category: 'economy', subtype: 'fund',
    speakerRole: 'finance', weight: 0.75,
    options: [
      { key: 'opt_a', effects: { treasury: 10, prestige: 3, economy: 1, happiness: -2 }, factions: { globalists: 5, capitalists: 4, workers: -3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { tech: 3, happiness: 3, stability: 2 }, factions: { scholars: 5, workers: 4 } },
    ],
  },
  {
    templateKey: 'res_econ_mining_royalty',
    topic: 'Critical-mineral surveyors find deep seam: auction fast concession vs mandate local refining plant',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'mining',
    speakerRole: 'finance', weight: 0.76,
    options: [
      { key: 'opt_a', effects: { treasury: 16, economy: 4, ecology: -2, prestige: -1 }, factions: { capitalists: 5, globalists: 3, nationalists: -4 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { tech: 3, economy: 2, stability: 2, ecology: -1 }, factions: { nationalists: 5, workers: 4 }, inertia: [{ delayYears: 4, deltas: { economy: 2 } }] },
    ],
  },
  {
    templateKey: 'res_econ_harvest_silo',
    topic: 'Bumper harvest overflows regional markets: authorize spot exports vs expand cold-chain buffer silos',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'harvest',
    speakerRole: 'finance', weight: 0.74,
    options: [
      { key: 'opt_a', effects: { treasury: 10, economy: 3, happiness: -2 }, factions: { capitalists: 5, globalists: 3, workers: -3 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { stability: 4, happiness: 3, ecology: 1 }, factions: { workers: 4, tradition: 3 } },
    ],
  },
  {
    templateKey: 'res_econ_tourism_cap',
    topic: 'Peak-season visitors overwhelm scenic trails: introduce eco-permit cap vs open boutique cruise berths',
    era: 1, eras: [1, 2, 3], category: 'economy', subtype: 'tourism',
    speakerRole: 'finance', weight: 0.74,
    options: [
      { key: 'opt_a', effects: { ecology: 4, prestige: 3, happiness: 1, economy: -3 }, factions: { scholars: 4, tradition: 4, capitalists: -4 } },
      { key: 'opt_b', effects: { economy: 4, treasury: 8, ecology: -3, happiness: -1 }, factions: { capitalists: 5, globalists: 3, tradition: -4 } },
    ],
  },

  // --- DIPLOMACY (3) ---
  {
    templateKey: 'res_dip_border_rail_gauge',
    topic: 'Neighbors propose cross-border freight gauge link: co-fund unified track vs keep manual transshipment depot',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'border_rail',
    speakerRole: 'diplomacy', weight: 0.72,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { economy: 4, prestige: 3, ecology: 2 }, factions: { globalists: 5, capitalists: 4, nationalists: -3 } },
      { key: 'opt_b', effects: { stability: 3, military: 2, treasury: 4, economy: -2 }, factions: { nationalists: 5, hawks: 3, globalists: -4 } },
    ],
  },
  {
    templateKey: 'res_dip_maritime_eez',
    topic: 'Shared fishing shelf draws foreign trawlers: sign joint catch quota pact vs expand patrol beacons',
    era: 1, eras: [1, 2, 3], category: 'diplomacy', subtype: 'maritime',
    speakerRole: 'diplomacy', weight: 0.72,
    options: [
      { key: 'opt_a', effects: { ecology: 4, prestige: 3, military: -2 }, factions: { globalists: 5, scholars: 4, hawks: -4 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { military: 4, economy: 2, stability: 2 }, factions: { hawks: 5, nationalists: 4, globalists: -3 } },
    ],
  },
  {
    templateKey: 'res_dip_canal_toll',
    topic: 'Transit waterway faces drought backlog: auction priority lock slots vs guarantee flat diplomatic queue',
    era: 2, eras: [1, 2, 3], category: 'diplomacy', subtype: 'canal',
    speakerRole: 'diplomacy', weight: 0.72,
    options: [
      { key: 'opt_a', effects: { treasury: 12, economy: 3, prestige: -3 }, factions: { capitalists: 5, nationalists: 3, globalists: -4 } },
      { key: 'opt_b', effects: { prestige: 4, stability: 2, economy: -1 }, factions: { globalists: 5, scholars: 2, capitalists: -3 } },
    ],
  },

  // --- TECH (1) ---
  {
    templateKey: 'res_tech_ocean_city_deck',
    topic: 'Modular floating district prototype gets funding offer: host eco-kelp research deck vs charter free-port enclave',
    era: 2, eras: [2, 3], category: 'tech', subtype: 'ocean_city',
    speakerRole: 'tech', weight: 0.72,
    options: [
      { key: 'opt_a', cost: { treasury: 10 }, effects: { ecology: 4, tech: 4, prestige: 2 }, factions: { scholars: 5, accel: 4 } },
      { key: 'opt_b', cost: { treasury: 6 }, effects: { economy: 5, tech: 2, stability: -1 }, factions: { capitalists: 5, globalists: 4, tradition: -3 } },
    ],
  },

  // --- WEIRD (1) ---
  {
    templateKey: 'res_wrd_cable_shark',
    topic: 'Subsea fiber trunk grazed by anchor & curious fish: lay armored twin loop vs deploy pop-up laser buoys',
    era: 2, eras: [1, 2, 3], category: 'weird', subtype: 'undersea_cable',
    speakerRole: 'tech', weight: 0.7,
    options: [
      { key: 'opt_a', cost: { treasury: 8 }, effects: { stability: 4, economy: 2, prestige: 1 }, factions: { tradition: 3, capitalists: 3 } },
      { key: 'opt_b', cost: { treasury: 8 }, effects: { tech: 4, liberty: 2, ecology: 1 }, factions: { accel: 5, scholars: 3 } },
    ],
  },
]);

const mkResLog = (templateKey, era, eras, category, subtype, speakerRole, ambientEffects, topic) => ({
  templateKey,
  topic,
  era,
  eras,
  category,
  subtype,
  speakerRole,
  weight: 1.0,
  ambientEffects,
});

export const RESOURCE_LOG_SKELETONS = Object.freeze([
  // 6 covering remaining authored===3 culture-choice subtypes so min subtype count >= 26
  mkResLog('rlog_dis_fire_break', 1, [1, 2, 3], 'disaster', 'fire', 'interior', { ecology: 1, treasury: -1 }, 'Volunteers clear dry brush belts near resource rail corridor'),
  mkResLog('rlog_war_arms_depot', 2, [1, 2, 3], 'war', 'armsrace', 'military', { military: 1, treasury: -2 }, 'Export corridor inspection adds modern logistics radar masts'),
  mkResLog('rlog_dip_treaty_water', 1, [1, 2, 3], 'diplomacy', 'treaty', 'diplomacy', { prestige: 1, ecology: 1 }, 'Regional resource-sharing protocol passes calm annual review'),
  mkResLog('rlog_dip_expo_craft', 1, [1, 2, 3], 'diplomacy', 'culture_expo', 'diplomacy', { prestige: 1, economy: 1 }, 'Trade pavilion showcases local geography, food, and geology'),
  mkResLog('rlog_tech_bio_algae', 2, [2, 3], 'tech', 'biotech', 'tech', { tech: 1, ecology: 1 }, 'Pilot bio-pond turns mineral brine into fertilizer feedstock'),
  mkResLog('rlog_tech_solar_micro', 2, [1, 2, 3], 'tech', 'solar', 'tech', { ecology: 1, economy: 1 }, 'Remote extraction camp switches diesel gensets to solar trackers'),

  // 14 boosting thematic resource-choice subtypes
  mkResLog('rlog_dis_oilspill_drill', 1, [1, 2, 3], 'disaster', 'oilspill', 'interior', { ecology: 1, stability: 1 }, 'Skimmer crews complete surprise containment boom rehearsal'),
  mkResLog('rlog_dis_dam_gauge', 1, [1, 2, 3], 'disaster', 'dam', 'interior', { stability: 1, economy: 1 }, 'Spring snowmelt fills reservoir to textbook turbine mark'),
  mkResLog('rlog_wrd_cable_ping', 2, [1, 2, 3], 'weird', 'undersea_cable', 'tech', { tech: 1, happiness: 1 }, 'Latency drops 14ms after deep-link repeater reboot'),
  mkResLog('rlog_dis_locust_watch', 1, [1, 2, 3], 'disaster', 'locust', 'interior', { ecology: 1, treasury: -1 }, 'Swarm-spotter drones confirm passing winds spared harvest'),
  mkResLog('rlog_dis_coral_spawn', 2, [1, 2, 3], 'disaster', 'coral', 'interior', { ecology: 2, prestige: 1 }, 'Night divers photograph synchronized reef spawning bloom'),
  mkResLog('rlog_dip_canal_pilot', 1, [1, 2, 3], 'diplomacy', 'canal', 'diplomacy', { economy: 1, treasury: 2 }, 'Lock pilots set congestion-free tugboat turnaround record'),
  mkResLog('rlog_tech_ocean_buoy', 2, [2, 3], 'tech', 'ocean_city', 'tech', { tech: 1, prestige: 1 }, 'Wave-powered prototype barge hosts weekend design open house'),
  mkResLog('rlog_dis_typhoon_kite', 1, [1, 2, 3], 'disaster', 'typhoon', 'interior', { stability: 1, happiness: -1 }, 'Gale warning cancels ferry runs but spare food arrives early'),
  mkResLog('rlog_dis_drought_cistern', 1, [1, 2, 3], 'disaster', 'drought', 'interior', { ecology: 1, stability: 1 }, 'Rainwater-cistern rebate fills neighborhood roof tanks'),
  mkResLog('rlog_dis_tsunami_siren', 1, [1, 2, 3], 'disaster', 'tsunami', 'interior', { stability: 1 }, 'Annual coastal horn test concludes with three-minute evac time'),
  mkResLog('rlog_dis_glacier_sensor', 2, [2, 3], 'disaster', 'glacier', 'tech', { tech: 1, ecology: 1 }, 'High-altitude ice sensor transmits full winter albedo dataset'),
  mkResLog('rlog_dip_maritime_chart', 1, [1, 2, 3], 'diplomacy', 'maritime', 'diplomacy', { prestige: 1, economy: 1 }, 'Joint hydrographic survey updates safe-passage sea charts'),
  mkResLog('rlog_econ_mining_assay', 1, [1, 2, 3], 'economy', 'mining', 'finance', { economy: 1, treasury: 2 }, 'Core-sample auction fetches tidy bonus for regional treasury'),
  mkResLog('rlog_econ_tourism_guide', 1, [1, 2, 3], 'economy', 'tourism', 'finance', { economy: 1, happiness: 1 }, 'Travel magazine puts hidden scenic trail on autumn shortlist'),
]);
