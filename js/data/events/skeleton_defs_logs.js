/**
 * 95 culture ambient log skeletons:
 * - 20 covering all 20 resource-choice subtypes (so every resource subtype has >= 28 events)
 * - 66 covering all 66 culture-choice subtypes that have < 3 authored events
 * - 9 covering low-count (authored === 3) culture-choice subtypes
 * Strictly logic-only: zero display prose or non-ASCII characters.
 * Ambient effects clamped within [-2, +2] macro, [-4, +4] treasury, [-1, +1] le.
 */

const mkLog = (templateKey, era, eras, category, subtype, speakerRole, ambientEffects, topic, isNuc = false) => ({
  templateKey,
  topic,
  era,
  eras,
  category,
  subtype,
  speakerRole,
  weight: 1.0,
  ambientEffects,
  ...(isNuc ? { isNuclearOrCollapse: true } : {}),
});

export const CULTURE_LOG_SKELETONS = Object.freeze([
  // === PART 1: 20 resource-choice subtypes (guaranteed 6 + 22 = 28+ total events each) ===
  mkLog('clog_dis_typhoon_shutter', 1, [1, 2, 3], 'disaster', 'typhoon', 'interior', { stability: 1, treasury: -1 }, 'Hardware shops sell out of storm tape ahead of passing squall'),
  mkLog('clog_dis_drought_lawn', 2, [1, 2, 3], 'disaster', 'drought', 'interior', { ecology: 1, happiness: -1 }, 'Municipal parks swap thirsty turf for native stone gardens'),
  mkLog('clog_dis_tsunami_sign', 1, [1, 2, 3], 'disaster', 'tsunami', 'interior', { stability: 1, prestige: 1 }, 'Glow-in-the-dark uphill route arrows repainted along waterfront'),
  mkLog('clog_dis_locust_net', 1, [1, 2, 3], 'disaster', 'locust', 'interior', { economy: -1, ecology: 1 }, 'Gardeners drape fine mesh over market herbs as cicadas chorus'),
  mkLog('clog_dis_oilspill_bird', 1, [1, 2, 3], 'disaster', 'oilspill', 'interior', { ecology: 1, happiness: 1 }, 'Dish-soap rescue workshop trains coastal youth volunteers'),
  mkLog('clog_dis_dam_tour', 1, [1, 2, 3], 'disaster', 'dam', 'interior', { stability: 1, prestige: 1 }, 'Spillway viewing bridge opens for crisp autumn engineering walk'),
  mkLog('clog_dis_glacier_post', 2, [2, 3], 'disaster', 'glacier', 'interior', { ecology: -1, prestige: 1 }, 'Photo archive compares century-old snowline with crisp morning shot'),
  mkLog('clog_dis_coral_glass', 2, [1, 2, 3], 'disaster', 'coral', 'interior', { ecology: 1, economy: 1 }, 'Eco-certified reef-safe sunscreen sells out at seaside kiosks'),
  mkLog('clog_econ_energy_meter', 1, [1, 2, 3], 'economy', 'energy', 'finance', { economy: 1, ecology: 1 }, 'Smart-meter leaderboard sparks friendly block-wide power saving'),
  mkLog('clog_econ_infra_bridge', 1, [1, 2, 3], 'economy', 'infra', 'finance', { economy: 1, stability: 1 }, 'Fresh coat of rust-proof paint cheers morning overpass commuters'),
  mkLog('clog_econ_port_ferry', 1, [1, 2, 3], 'economy', 'port', 'finance', { economy: 1, treasury: 1 }, 'Harbor customs trims average parcel clearance by forty minutes'),
  mkLog('clog_econ_fund_audit', 2, [1, 2, 3], 'economy', 'fund', 'finance', { prestige: 1, treasury: 2 }, 'Annual sovereign reserve pamphlet wins unexpected design award'),
  mkLog('clog_econ_mining_museum', 1, [1, 2, 3], 'economy', 'mining', 'finance', { economy: 1, happiness: 1 }, 'Retired quarry hosts open-air acoustic concert under quarry lights'),
  mkLog('clog_econ_harvest_fair', 1, [1, 2, 3], 'economy', 'harvest', 'finance', { happiness: 2, economy: 1 }, 'Giant pumpkin winner requires forklift at autumn county market'),
  mkLog('clog_econ_tourism_stamp', 1, [1, 2, 3], 'economy', 'tourism', 'finance', { economy: 1, prestige: 1 }, 'Collectible rail-station ink stamps turn commuters into day-trippers'),
  mkLog('clog_dip_rail_dining', 1, [1, 2, 3], 'diplomacy', 'border_rail', 'diplomacy', { prestige: 1, happiness: 1 }, 'Cross-border express adds dual-cuisine breakfast car'),
  mkLog('clog_dip_maritime_regatta', 1, [1, 2, 3], 'diplomacy', 'maritime', 'diplomacy', { prestige: 1, happiness: 1 }, 'Tall-ship goodwill flotilla anchors for weekend harbor parade'),
  mkLog('clog_dip_canal_lantern', 1, [1, 2, 3], 'diplomacy', 'canal', 'diplomacy', { economy: 1, prestige: 1 }, 'Historic lock celebrates millionth safe barge transit with lanterns'),
  mkLog('clog_tech_ocean_kelp', 2, [2, 3], 'tech', 'ocean_city', 'tech', { tech: 1, ecology: 1 }, 'Floating pontoon cafe serves crisp sea-lettuce flatbread'),
  mkLog('clog_wrd_cable_map', 2, [1, 2, 3], 'weird', 'undersea_cable', 'tech', { tech: 1, stability: 1 }, 'Retro poster mapping deep-sea fiber routes sells out museum shop'),

  // === PART 2: 66 culture-choice subtypes currently having < 3 authored events ===
  // Disaster (8)
  mkLog('clog_dis_quake_drill', 1, [1, 2, 3], 'disaster', 'quake', 'interior', { stability: 1, happiness: 1 }, 'Schoolchildren ace table-duck drill with miniature hard hats'),
  mkLog('clog_dis_volcano_spa', 1, [1, 2, 3], 'disaster', 'volcano', 'interior', { happiness: 1, economy: 1 }, 'Geothermal monitoring team declares spring waters extra cozy'),
  mkLog('clog_dis_blizzard_plow', 1, [1, 2, 3], 'disaster', 'blizzard', 'interior', { happiness: 1, stability: 1 }, 'City contest crowns winning pun painted on winter snowplow'),
  mkLog('clog_dis_gridout_candle', 1, [1, 2, 3], 'disaster', 'gridout', 'interior', { happiness: 1, economy: -1 }, 'Brief transformer blink sparks spontaneous balcony guitar chorus'),
  mkLog('clog_dis_smog_breeze', 1, [1, 2], 'disaster', 'smog', 'interior', { ecology: 1, happiness: 1 }, 'Crisp autumn front clears skyline revealing distant peaks'),
  mkLog('clog_dis_sinkhole_cone', 1, [1, 2, 3], 'disaster', 'sinkhole', 'interior', { stability: -1, treasury: -1 }, 'Road crew patches stubborn alley dip before rush hour'),
  mkLog('clog_dis_acidrain_ph', 1, [1, 2], 'disaster', 'acidrain', 'interior', { ecology: 1 }, 'Student chemistry club reports cleanest rainfall pH in decade'),
  mkLog('clog_dis_asteroid_star', 2, [2, 3], 'disaster', 'asteroid_scare', 'tech', { tech: 1, happiness: 1 }, 'Harmless meteor shower turns hilltop parks into pajama picnics'),

  // Economy (6)
  mkLog('clog_econ_tradewar_label', 1, [1, 2, 3], 'economy', 'tradewar', 'finance', { economy: -1, stability: 1 }, 'Shoppers compare origin stickers over morning tea'),
  mkLog('clog_econ_chips_wafer', 2, [2, 3], 'economy', 'chips', 'tech', { tech: 1, economy: 1 }, 'Polytechnic opens sparkling student lithography teaching bay'),
  mkLog('clog_econ_housing_balcony', 1, [1, 2, 3], 'economy', 'housing', 'finance', { happiness: 1, ecology: 1 }, 'Co-op apartment guild wins prize for breezy courtyard shade'),
  mkLog('clog_econ_strike_coffee', 1, [1, 2, 3], 'economy', 'strike', 'interior', { liberty: 1, economy: -1 }, 'Short lunch-hour picket ends with accord over warm pastries'),
  mkLog('clog_econ_tariff_cheese', 1, [1, 2], 'economy', 'tariff', 'finance', { treasury: 1, happiness: -1 }, 'Import spreadsheet revision trims price of holiday citrus'),
  mkLog('clog_econ_pension_chess', 2, [1, 2, 3], 'economy', 'pension', 'interior', { happiness: 1, stability: 1 }, 'Senior community center expands twilight chess and walking league'),

  // Politics (6)
  mkLog('clog_pol_coup_rumor_cat', 1, [1, 2, 3], 'politics', 'coup', 'interior', { stability: 1, happiness: 1 }, 'Viral convoy video turns out to be film-crew catering vans'),
  mkLog('clog_pol_census_surname', 1, [1, 2, 3], 'politics', 'census', 'interior', { stability: 1, prestige: 1 }, 'Statistical office publishes chart of fastest-rising baby names'),
  mkLog('clog_pol_const_pocket', 1, [1, 2, 3], 'politics', 'constitution', 'interior', { liberty: 1, stability: 1 }, 'Pocket-sized charter booklets go viral among law freshmen'),
  mkLog('clog_pol_amnesty_book', 1, [1, 2, 3], 'politics', 'amnesty', 'interior', { happiness: 1, liberty: 1 }, 'Forty-year-overdue library atlas returned with polite note'),
  mkLog('clog_pol_monarchy_guard', 1, [1, 2, 3], 'politics', 'monarchy', 'interior', { prestige: 1, happiness: 1 }, 'Ceremonial band plays surprise pop medley at changing of guard'),
  mkLog('clog_pol_coalition_tea', 1, [1, 2, 3], 'politics', 'coalition', 'interior', { stability: 1 }, 'Rival floor leaders share thermos during rain-delayed recess'),

  // War (16)
  mkLog('clog_war_skirmish_whistle', 1, [1, 2, 3], 'war', 'skirmish', 'military', { stability: 1, prestige: 1 }, 'Border sentries swap lost volleyball back over fence post'),
  mkLog('clog_war_worldwar_archive', 2, [2, 3], 'war', 'worldwar', 'military', { prestige: 1, stability: 1 }, 'History museum digitizes centennial peace-armistice letters', true),
  mkLog('clog_war_blockade_cargo', 1, [1, 2, 3], 'war', 'blockade', 'military', { economy: -1, stability: 1 }, 'Port insurers tweak detour chart after narrow-strait drill'),
  mkLog('clog_war_cyberwar_patch', 2, [2, 3], 'war', 'cyberwar', 'tech', { tech: 1, stability: 1 }, 'Overnight municipal server patch thwarts prankster banner'),
  mkLog('clog_war_drone_race', 2, [2, 3], 'war', 'drone', 'tech', { tech: 1, military: 1 }, 'University quadcopter rescue squad sweeps regional obstacle cup'),
  mkLog('clog_war_mercenary_audit', 1, [1, 2], 'war', 'mercenary', 'military', { stability: 1, prestige: 1 }, 'Security-guard licensing board updates badge transparency rule'),
  mkLog('clog_war_peacekeep_band', 1, [1, 2, 3], 'war', 'peacekeep', 'diplomacy', { prestige: 2, happiness: 1 }, 'Returning blue-helmet medics receive warm tarmac brass fanfare'),
  mkLog('clog_war_airstrike_radar', 1, [1, 2, 3], 'war', 'airstrike', 'military', { military: 1 }, 'Air-traffic trainees track harmless weather balloon with perfection'),
  mkLog('clog_war_insurgency_radio', 1, [1, 2], 'war', 'insurgency', 'interior', { stability: 1, happiness: 1 }, 'Highland community radio expands solar repeater coverage'),
  mkLog('clog_war_siege_biscuit', 1, [1, 2, 3], 'war', 'siege', 'military', { stability: 1, happiness: 1 }, 'Civil-defense bakery unveils surprisingly tasty survival cracker'),
  mkLog('clog_war_spy_pigeon', 1, [1, 2, 3], 'war', 'spy', 'military', { prestige: 1, stability: 1 }, 'Suspected coded leg-band traced to enthusiastic racing-pigeon club'),
  mkLog('clog_war_proxy_brief', 1, [1, 2, 3], 'war', 'proxy', 'diplomacy', { prestige: 1 }, 'Foreign ministry white paper urges calm regional de-escalation'),
  mkLog('clog_war_mutiny_chef', 1, [1, 2], 'war', 'mutiny', 'military', { military: 1, happiness: 1 }, 'New mess-hall stew recipe lifts barracks morale overnight'),
  mkLog('clog_war_draft_boots', 1, [1, 2], 'war', 'draft', 'military', { military: 1, treasury: -1 }, 'Quartermaster switches to ergonomic breathable parade boots'),
  mkLog('clog_war_ceasefire_bell', 1, [1, 2, 3], 'war', 'ceasefire', 'diplomacy', { prestige: 1, happiness: 1 }, 'Regional truce anniversary marked by quiet harbor bell chime'),
  mkLog('clog_war_spacewar_laser', 3, [2, 3], 'war', 'spacewar', 'tech', { tech: 1, prestige: 1 }, 'Orbital tracking team catalogs loose wrench for safe avoidance'),

  // Diplomacy (10)
  mkLog('clog_dip_other_stamp', 1, [1, 2, 3], 'diplomacy', 'other', 'diplomacy', { prestige: 1 }, 'Joint commemorative postage stamp highlights migratory cranes'),
  mkLog('clog_dip_aid_blanket', 1, [1, 2, 3], 'diplomacy', 'aid', 'diplomacy', { prestige: 2, treasury: -1 }, 'Volunteer medical truck convoy wins praise from neighbor press'),
  mkLog('clog_dip_embassy_garden', 1, [1, 2, 3], 'diplomacy', 'embassy', 'diplomacy', { prestige: 1, ecology: 1 }, 'Consulate opens heritage rose garden during cultural open day'),
  mkLog('clog_dip_extradition_desk', 1, [1, 2, 3], 'diplomacy', 'extradition', 'diplomacy', { stability: 1, prestige: 1 }, 'Cross-border legal clerks trim mutual notary paperwork in half'),
  mkLog('clog_dip_bloc_plug', 1, [1, 2, 3], 'diplomacy', 'trade_bloc', 'diplomacy', { economy: 1, happiness: 1 }, 'Regional travelers cheer harmonized USB-C charger rules'),
  mkLog('clog_dip_sports_cheer', 1, [1, 2, 3], 'diplomacy', 'sports_bid', 'diplomacy', { happiness: 2, prestige: 1 }, 'Youth futsal team advances past group stage in thrilling draw'),
  mkLog('clog_dip_debtswap_tree', 2, [2, 3], 'diplomacy', 'debt_swap', 'finance', { ecology: 1, prestige: 1 }, 'Green-bond monitors verify millionth sapling along watershed'),
  mkLog('clog_dip_refugee_bakery', 1, [1, 2, 3], 'diplomacy', 'refugee', 'interior', { happiness: 1, economy: 1 }, 'Newcomer fusion bakery draws cheerful morning line around block'),
  mkLog('clog_dip_patent_open', 1, [1, 2, 3], 'diplomacy', 'patent', 'tech', { tech: 1, prestige: 1 }, 'Public university publishes open water-filter ceramic blueprint'),
  mkLog('clog_dip_spyswap_chess', 1, [1, 2, 3], 'diplomacy', 'spy_swap', 'diplomacy', { prestige: 1, stability: 1 }, 'Quiet consular handshake ends months-long courier baggage mix-up'),

  // Tech (6)
  mkLog('clog_tech_bci_music', 2, [2, 3], 'tech', 'bci', 'tech', { tech: 1, happiness: 1 }, 'Hospital pilot lets paralyzed composer conduct chord synth'),
  mkLog('clog_tech_battery_bus', 2, [2, 3], 'tech', 'battery', 'tech', { ecology: 1, economy: 1 }, 'Whisper-quiet electric bus fleet retires smoky avenue routes'),
  mkLog('clog_tech_agri_bee', 2, [1, 2, 3], 'tech', 'agri_tech', 'tech', { ecology: 1, economy: 1 }, 'Acoustic hive sensors alert beekeepers early to summer mites'),
  mkLog('clog_tech_print3d_bench', 2, [2], 'tech', 'printer3d', 'tech', { tech: 1, happiness: 1 }, 'Recycled-plastic printed benches win shade-plaza comfort test'),
  mkLog('clog_tech_clone_orchid', 2, [2, 3], 'tech', 'clone', 'tech', { ecology: 1, tech: 1 }, 'Botanical lab propagates rare cliffside orchid back to wild'),
  mkLog('clog_tech_nano_window', 3, [2, 3], 'tech', 'nanotech', 'tech', { tech: 1, ecology: 1 }, 'Self-cleaning glass cuts office cooling draw during August peak'),

  // Weird (14)
  mkLog('clog_wrd_meme_sign', 1, [1, 2, 3], 'weird', 'meme_law', 'interior', { happiness: 1, liberty: 1 }, 'Highway safety board wins internet applause with dad-joke sign'),
  mkLog('clog_wrd_timezone_watch', 1, [1, 2, 3], 'weird', 'time_zone', 'interior', { happiness: 1 }, 'Clocktower chimes twice after technician forgets leap second'),
  mkLog('clog_wrd_ghost_skate', 2, [1, 2, 3], 'weird', 'ghost_city', 'interior', { happiness: 1, economy: 1 }, 'Roller-skaters turn empty mall atrium into retro weekend rink'),
  mkLog('clog_wrd_bird_crow', 1, [1, 2, 3], 'weird', 'bird_war', 'interior', { ecology: 1, happiness: 1 }, 'Clever park crows learn to drop litter for peanut dispenser'),
  mkLog('clog_wrd_ufo_lantern', 1, [1, 2, 3], 'weird', 'ufo_hearing', 'tech', { happiness: 1 }, 'Glowing triangle over harbor turns out to be kite-club rehearsal'),
  mkLog('clog_wrd_aicult_poem', 2, [2, 3], 'weird', 'ai_cult', 'tech', { happiness: 1, tech: 1 }, 'Neighborhood fortune kiosk starts composing gentle haiku tips'),
  mkLog('clog_wrd_sleeptax_owl', 2, [2, 3], 'weird', 'sleep_tax', 'interior', { happiness: 1, ecology: 1 }, 'Dark-sky streetlamp shields bring Milky Way back to suburbs'),
  mkLog('clog_wrd_emoji_plaque', 1, [1, 2, 3], 'weird', 'emoji_script', 'interior', { happiness: 1, prestige: 1 }, 'Transit map debuts adorable cat icon marking quiet reading car'),
  mkLog('clog_wrd_heist_key', 1, [1, 2, 3], 'weird', 'museum_heist', 'interior', { prestige: 1, stability: 1 }, 'Missing gallery portrait found leaning behind curator coat rack'),
  mkLog('clog_wrd_weather_rainbow', 2, [2, 3], 'weird', 'weather_machine', 'tech', { happiness: 1, ecology: 1 }, 'Double rainbow over stadium pauses derby match for phone photos'),
  mkLog('clog_wrd_botstrike_roomba', 2, [2, 3], 'weird', 'robot_strike', 'tech', { happiness: 1, tech: 1 }, 'Plaza sweeper bot circles street accordionist until song ends'),
  mkLog('clog_wrd_moon_cake', 3, [2, 3], 'weird', 'moon_land', 'tech', { happiness: 1, prestige: 1 }, 'Crater-shaped pastry becomes surprise bestseller on equinox'),
  mkLog('clog_wrd_vintage_tram', 1, [1], 'weird', 'vintage_revival', 'interior', { happiness: 1, prestige: 1 }, 'Restored wooden streetcar runs sold-out Sunday nostalgia loop'),
  mkLog('clog_wrd_bunker_cheese', 2, [2, 3], 'weird', 'bunker_boom', 'finance', { economy: 1, happiness: 1 }, 'Decommissioned tunnel leased as championship cheese-aging cellar'),

  // === PART 3: 9 extra logs lifting authored===3 culture-choice subtypes ===
  mkLog('clog_dis_other_rainbow', 1, [1, 2, 3], 'disaster', 'other', 'interior', { stability: 1, happiness: 1 }, 'Storm drainage volunteers clear autumn leaves before cloudburst'),
  mkLog('clog_pol_election_dog', 1, [1, 2, 3], 'politics', 'election', 'interior', { happiness: 1, liberty: 1 }, 'Dogs-at-polling-stations photo thread tops local weekend trends'),
  mkLog('clog_pol_lobby_badge', 1, [1, 2, 3], 'politics', 'lobby', 'broker', { prestige: 1, liberty: 1 }, 'Open visitor calendar makes parliament cafe noticeably quieter'),
  mkLog('clog_pol_surv_lens', 2, [2, 3], 'politics', 'surveillance', 'tech', { liberty: 1, stability: 1 }, 'Privacy ombudsman clears out outdated transit-camera tapes'),
  mkLog('clog_pol_whistle_box', 1, [1, 2, 3], 'politics', 'whistle', 'broker', { prestige: 1, treasury: 1 }, 'Anonymous waste-tip mailbox saves city price of unused fax lines'),
  mkLog('clog_war_navy_beacon', 1, [1, 2, 3], 'war', 'navy', 'military', { military: 1, prestige: 1 }, 'Historic lighthouse switches to crisp solar LED beacon'),
  mkLog('clog_tech_gene_vault', 3, [3], 'tech', 'gene', 'tech', { ecology: 1, tech: 1 }, 'Heritage seed library celebrates 100,000th archived local cultivar'),
  mkLog('clog_wrd_collapse_zine', 1, [1, 2, 3], 'weird', 'collapse', 'interior', { happiness: 1, stability: -1 }, 'Deadpan satire pamphlet ranks best park benches to ride out trends', true),
  mkLog('clog_wrd_cat_station', 1, [1, 2, 3], 'weird', 'cat_mayor', 'interior', { happiness: 2, prestige: 1 }, 'Honorary stationmaster cat naps squarely atop commuter ticket turnstile'),
]);
