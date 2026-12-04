/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, en).
 * Strictly uses RESOURCE_PACKS slots and reads naturally across all 6 tags including landlocked.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: 'Seasonal Cyclone Threatens Freight Hub',
    text: 'At {chokePoint}, severe gales triggered {crisisTrigger} along routes linking {country} to {exportPartner}: erect surge barriers or stock inland depots.',
    media: { state: 'Transport command activates storm safeguards at freight hubs', market: 'Barrier concrete and inland buffer-warehouse rents rise', tabloid: 'As locals say, “{folkSaying}”—dispatchers wore raincoats inside' },
    options: {
      opt_a: { label: 'Build heavy surge and flood barriers', outcome: 'Reinforced walls shrugged off back-to-back storms; {localLobby} slept soundly.' },
      opt_b: { label: 'Pre-stage key cargo in inland depots', outcome: 'Store shelves stayed full cheaply while transfer trucks ran nonstop afterward.' },
    },
  },
  res_dis_drought_basin: {
    title: 'Dry Basin Strains Exports and Taps',
    text: 'Across {geoFeature}, reservoir marks dropped for months inside {country}. Cabinet weighed rationing irrigation meters or building solar water-treatment hubs.',
    media: { state: 'Water board introduces conservation schedule and backup plans', market: 'Smart meters, reuse loops, and solar desalination gain interest', tabloid: 'Households cheerfully promoted every cup of veggie rinse water to flower duty' },
    options: {
      opt_a: { label: 'Ration irrigation and plant water meters', outcome: 'Core habitats stayed hydrated while {localLobby} grimaced at slim quotas.' },
      opt_b: { label: 'Invest in solar recycling and desal plants', outcome: 'Taps sang again and tech jumped upward beside a formidable state invoice.' },
    },
  },
  res_dis_tsunami_buoy: {
    title: 'Regional Tremor Triggers Joint Watch',
    text: 'Near {exportPartner} lanes, a sharp tremor rattled shared watches linked with {country} and its {geoFeature}: wire sensor warning buoys or expand hill parks.',
    media: { state: 'Seismic and hydro teams exchange real-time alert telemetry', market: 'Warning-buoy sensors and civic refuge parks gain funding', tabloid: 'During the drill, a grocer carrying a parakeet cage beat every sprinter uphill' },
    options: {
      opt_a: { label: 'Wire shared water and basin sensor buoys', outcome: 'Extra minutes of early warning earned global praise and crisp science pride.' },
      opt_b: { label: 'Expand hillside muster greenbelt parks', outcome: 'Calm stroll paths on sunny days, ready-made refuge terraces during alerts.' },
    },
  },
  res_dis_locust_belt: {
    title: 'Warm Winds Push Locusts Toward Valleys',
    text: 'Over {geoFeature}, spotters tracked dense migrating swarms nearing {country} harvests and {asset} depots: fly aerial bio-sprays or fund farmer vouchers.',
    media: { state: 'Crop-protection units coordinate regional swarm interception', market: 'Biological spray stocks and spot grain quotes stir mildly', tabloid: 'Scarecrows stared at a million locusts looking clearly underpaid' },
    options: {
      opt_a: { label: 'Run aerial targeted bio-spray sorties', outcome: 'Key harvests reached silos intact while hedgerow insects lay low awhile.' },
      opt_b: { label: 'Guarantee farmer vouchers and eco traps', outcome: 'Growers stayed solvent and soils stayed clean; quarterly yield dipped slightly.' },
    },
  },
  res_dis_oilspill_slick: {
    title: 'Fuel Carrier Leaks Along Key Transit Way',
    text: 'By {chokePoint}, a grazed fuel carrier leaked oil threatening {country} waterways and partner fisheries: demand strict cleanup escrow or reopen lanes fast.',
    media: { state: 'Emergency skimmers deploy containment booms around leak zone', market: 'Transit hull insurance and absorbent-boom suppliers climb', tabloid: 'Both {localLobby} and eco volunteers actually agreed on pacing nervously' },
    options: {
      opt_a: { label: 'Enforce strict cleanup escrow and pause', outcome: 'Clear waters and rescued birds won global respect; shippers paid delay fees.' },
      opt_b: { label: 'Skim swiftly and reopen core transit fast', outcome: 'Trade tolls barely blinked while ecologists logged grim water samples.' },
    },
  },
  res_dis_dam_silt: {
    title: 'Reservoir Silt Cuts Hydropower Output',
    text: 'Inside {geoFeature}, years of upstream silt dulled turbines across {country}: dredge deep for heavy turbines or install modular run-of-river weirs.',
    media: { state: 'Energy and dam engineers weigh dredging against modular weirs', market: 'Heavy dredgers and small-hydro turbine builders vie for tenders', tabloid: 'Dredged sand looked so fine that builders begged to pave volleyball courts' },
    options: {
      opt_a: { label: 'Dredge reservoirs and refit big turbines', outcome: 'Baseload output roared back strong while bottom silt briefly startled fish.' },
      opt_b: { label: 'Add modular run-of-river branch weirs', outcome: 'Fish ladders ran happy and power spread wider, minus grand-dam drama.' },
    },
  },
  res_dis_glacier_melt: {
    title: 'Retreating Snow Exposes Moraine Lakes',
    text: 'High in {geoFeature}, rapid melt carved fragile moraine lakes above {country} watersheds: build siphon spillways now or charter a climate-research reserve.',
    media: { state: 'Alpine hydrologists monitor seasonal glacial-lake embankments', market: 'Cold-weather siphon pipe and weather-beacon orders lift', tabloid: 'Surveyors swore summit wind requires two rocks just to hold noodle lids' },
    options: {
      opt_a: { label: 'Install controlled siphon spillway pipes', outcome: 'Downstream valleys exhaled safely beneath tidy, well-engineered drains.' },
      opt_b: { label: 'Create an international research reserve', outcome: 'World-class climate logs and green prestige surged; builders steered clear.' },
    },
  },
  res_dis_coral_bleach: {
    title: 'Warm-Water Spike Tests Shared Reef Beds',
    text: 'Past {exportPartner} shelves, warm currents bleached aquatic sanctuaries shared with {country}: pause tour-boat charters or fund heat-tolerant polyp nurseries.',
    media: { state: 'Regional marine monitors issue warm-water sanctuary alerts', market: 'Tour charter outfits and aquatic-biology labs diverge sharply', tabloid: 'Dive guides taught land photography instead, quipping fish need leave too' },
    options: {
      opt_a: { label: 'Pause commercial tour vessels to rest beds', outcome: 'Natural colonies slowly reclaimed vivid hues while {localLobby} eyed ledgers.' },
      opt_b: { label: 'Fund heat-tolerant nursery restoration', outcome: 'Resilient lab stocks anchored tourism and reefs alike at steeper cost.' },
    },
  },
  res_econ_energy_grid: {
    title: 'Resource Price Swings Jolt Power Bills',
    text: 'Amid {crisisTrigger}, volatile fuel markets shook factory tariffs across {country}: lock multi-year supply contracts or accelerate utility grid storage.',
    media: { state: 'Energy regulators weigh buffers against global fuel swings', market: 'Long-term suppliers and grid-scale battery integrators split bids', tabloid: 'Factory owners now check fuel futures before even glancing out the window' },
    options: {
      opt_a: { label: 'Lock fixed multi-year supply contracts', outcome: 'Power bills froze calmly and coffers grew, though carbon drops stalled.' },
      opt_b: { label: 'Accelerate grid-scale battery storage', outcome: 'Clean dispatch smoothed peaks brilliantly while treasury tightened its belt.' },
    },
  },
  res_econ_infra_corridor: {
    title: 'Freight Bottleneck Slows Export Convoys',
    text: 'Along {chokePoint}, miles-long truck lines delayed {country} shipments headed for {exportPartner}: widen heavy-truck highways or electrify a cargo rail line.',
    media: { state: 'Transport office weighs capacity upgrades on export route', market: 'Highway paving contractors and rail-electrification bids rise', tabloid: 'Queued truckers perfected boiling gourmet noodle pots in ten minutes flat' },
    options: {
      opt_a: { label: 'Widen heavy-truck highway lanes quickly', outcome: 'Convoys rolled briskly lifting output—alongside extra dust and exhaust.' },
      opt_b: { label: 'Electrify a dedicated cargo branch rail', outcome: 'One quiet train replaced a hundred rigs cleanly after heavier upfront spend.' },
    },
  },
  res_econ_port_automation: {
    title: 'Container Yard Runs Near Peak Capacity',
    text: 'Around {asset}, gantry cranes ran flat out near capacity across {country}: deploy automated night cranes or hire a full second union night shift.',
    media: { state: 'Hub authority studies terminal throughput and workforce plans', market: 'Automated crane software and operator shares climb briskly', tabloid: 'Veteran operators argued robots still cannot hear when a cable sounds tired' },
    options: {
      opt_a: { label: 'Automate high-speed night gantry cranes', outcome: 'Box-move records tumbled overnight while union picket banners popped up.' },
      opt_b: { label: 'Hire and train a second union night shift', outcome: 'Good steady paycheques cheered local wards at a slightly calmer pace.' },
    },
  },
  res_econ_fund_reserve: {
    title: 'Sovereign Commodity Fund Hits Milestone',
    text: 'Fed by {asset}, the sovereign savings reserve of {country} crossed a headline mark: invest abroad in global indices or upgrade domestic public schools.',
    media: { state: 'Reserve board reports disciplined gains and balanced holdings', market: 'Global asset managers praise counter-cyclical savings rules', tabloid: 'Folks cite “{folkSaying},” yet parents still ask for cooler classrooms first' },
    options: {
      opt_a: { label: 'Invest abroad in diversified index funds', outcome: 'Yields compounded smoothly to rating applause, feeling slightly distant home.' },
      opt_b: { label: 'Channel proceeds into schools and labs', outcome: 'Bright science wings thrilled families while managers missed extra interest.' },
    },
  },
  res_econ_mining_royalty: {
    title: 'Surveyors Uncover Deep Critical-Ore Seam',
    text: 'Below {geoFeature}, core drills struck a rich critical-mineral seam inside {country}: auction a fast concession now or mandate a local refining plant.',
    media: { state: 'Geological bureau verifies deep-seam assay and eco rules', market: 'Global miners and battery-alloy refiners line up draft bids', tabloid: 'Hours after the core party, motel rooms down the road jumped ten percent' },
    options: {
      opt_a: { label: 'Auction fast extraction concession rights', outcome: 'Huge signing bonuses padded treasury fast; purists lamented raw exports.' },
      opt_b: { label: 'Mandate building a local refining plant', outcome: 'Skilled alloy jobs took root patiently after steeper startup commitments.', originTitle: 'Local refining at {geoFeature}' },
    },
  },
  res_econ_harvest_silo: {
    title: 'Bumper Harvest Overflows Regional Silos',
    text: 'From {geoFeature}, benign rains delivered a monster harvest jamming {country} yards: authorize spot exports right away or expand cold-chain buffer silos.',
    media: { state: 'Farm and trade desks coordinate record seasonal grain flow', market: 'Spot export permits and cold-storage builders draw attention', tabloid: 'Farmers grinned so wide even tractor trailers filled up with golden sacks' },
    options: {
      opt_a: { label: 'Authorize brisk spot export shipments', outcome: 'Hard currency poured into coffers while local produce stayed slightly firm.' },
      opt_b: { label: 'Expand cold-chain and buffer grain silos', outcome: 'Lean-season shelves stayed steady and affordable after modest silo spend.' },
    },
  },
  res_econ_tourism_cap: {
    title: 'Peak-Season Crowds Pack Scenic Trails',
    text: 'Up {geoFeature}, viral acclaim flooded {country} trails as {localLobby} clashed with green groups: introduce an eco-permit cap or open boutique tour terminals.',
    media: { state: 'Tourism office studies visitor caps on fragile scenic routes', market: 'Boutique lodges and licensed eco-guides monitor quota talks', tabloid: 'Hikers queued two hours at the summit for fifteen frantic selfie seconds' },
    options: {
      opt_a: { label: 'Enforce daily eco-permit visitor caps', outcome: 'Birdsong and prestige returned swiftly; souvenir registers rang gentler.' },
      opt_b: { label: 'Open expanded boutique visitor terminals', outcome: 'Receipts and tax flows jumped fast while trail sweepers worked doubles.' },
    },
  },
  res_dip_border_rail_gauge: {
    title: 'Neighbors Pitch Unified Border Rail Link',
    text: 'Every {chokePoint} transfer eats half a day, so neighbors pitched {country} a single-gauge direct link: co-fund unified track or keep manual depots.',
    media: { state: 'Joint transport panel examines border rail-gauge alignment', market: 'Steel rail suppliers and regional freight forwarders rally', tabloid: 'Platform tea sellers politely asked if nonstop trains kill snack stops' },
    options: {
      opt_a: { label: 'Co-fund unified direct electric rail', outcome: 'Freight zipped straight toward {exportPartner}; hawks missed a gate latch.' },
      opt_b: { label: 'Keep manual border transshipment yards', outcome: 'Local loader shifts and security held tight while shippers checked watches.' },
    },
  },
  res_dip_maritime_eez: {
    title: 'Shared Fishing Shelf Draws Rival Fleets',
    text: 'On {exportPartner} shared waters linked with {country} catch rights, distant trawlers skirted lines: sign a joint catch quota pact or expand patrol beacons.',
    media: { state: 'Foreign and fisheries desks urge respect for regional rules', market: 'Catch quotas and aquatic tracking beacons attract interest', tabloid: 'Skippers sighed fish never read borders—only humans argue over dotted ink' },
    options: {
      opt_a: { label: 'Sign a multilateral joint quota treaty', outcome: 'Fish stocks rebuilt cleanly to warm praise; hawks missed firmer posture.' },
      opt_b: { label: 'Expand joint patrol craft and beacons', outcome: 'Poaching eased fast to local applause while envoys exchanged brisk notes.' },
    },
  },
  res_dip_canal_toll: {
    title: 'Low Water Stalls Shared Transit Waterway',
    text: 'At {chokePoint} locks, low water backed up convoys headed past {country} to {exportPartner}: auction priority express slots or keep a flat diplomatic queue.',
    media: { state: 'Waterway office adjusts lock windows amid seasonal low flow', market: 'Express-slot quotes and regional freight benchmarks tick up', tabloid: 'Captain number eighty joked he had ample time to repaint the whole hull' },
    options: {
      opt_a: { label: 'Auction limited priority express slots', outcome: 'Treasury minted windfall tolls while smaller partners sent frosty letters.' },
      opt_b: { label: 'Guarantee a flat first-come treaty queue', outcome: 'Diplomatic trust glowed spotless while budget clerks stared wistfully.' },
    },
  },
  res_tech_ocean_city_deck: {
    title: 'Modular Floating Deck Draws Seed Offer',
    text: 'Edging toward {era3Dream}, backers invited {country} to test a floating deck across broad {geoFeature} waters or partner bays: research hub or free enclave.',
    media: { state: 'Engineering panel reviews modular floating-platform proposal', market: 'Composite pontoon makers and special-zone funds stir', tabloid: 'Readers mainly wondered whether hot noodle soup sways on wavy Tuesdays' },
    options: {
      opt_a: { label: 'Host an open eco-kelp research deck', outcome: 'Published breakthroughs and green praise rolled in from labs worldwide.' },
      opt_b: { label: 'Charter a nimble free-trade enclave', outcome: 'Capital and deals surged quickly while mainland towns eyed tax rivalry.' },
    },
  },
  res_wrd_cable_shark: {
    title: 'Subsea Fiber Grazed by Anchor and Fish',
    text: 'Linking {exportPartner} and {country}, an external subsea fiber line hiccupped after an anchor and curious fish grazed sheathing: armored twin loop or buoys.',
    media: { state: 'Carriers shift smoothly to backups with minimal interruption', market: 'Armored cable vessels and acoustic warning buoys gain orders', tabloid: 'Gamers swore that fish bit directly through their giant Friday patch' },
    options: {
      opt_a: { label: 'Lay a heavy armored twin backup loop', outcome: 'Links stayed rock-solid against snags, fortifying {globalNiche} traffic.' },
      opt_b: { label: 'Deploy pop-up radio sensor warning buoys', outcome: 'Drifting anchors tripped instant alerts before scraping a single fiber.' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: 'Volunteers Clear Dry Corridor Firebreaks',
    text: 'Past {chokePoint}, weekend volunteers cleared crisp firebreaks of dry brush while passing {country} freight crews honked thanks.',
    media: { state: 'Seasonal corridor brush-clearing wraps smoothly on target', market: 'Core resource rail lines log improved autumn safety', tabloid: 'Volunteer lunch boxes proved so delicious the next county offered help' },
  },
  rlog_war_arms_depot: {
    title: 'Corridor Audit Adds Modern Radar Masts',
    text: 'Along {megaproject}, inspectors commissioned sleek weather and logistics radar masts sharpening round-the-clock {country} routing.',
    media: { state: 'Strategic transit corridors complete routine sensor upgrades', market: 'Improved route oversight cheers long-haul freight insurers', tabloid: 'Blinking red mast tips quickly turned into truckers’ favorite cafe landmark' },
  },
  rlog_dip_treaty_water: {
    title: 'Resource-Sharing Pact Passes Calm Review',
    text: 'With {exportPartner} envoys, {country} clerks wrapped the annual resource-sharing review in one calm afternoon without a single raised voice.',
    media: { state: 'Annual regional resource protocol clears routine check', market: 'Predictable bilateral rules reassure cross-border shippers', tabloid: 'Dessert tea afterward officially lasted twenty minutes longer than talks' },
  },
  rlog_dip_expo_craft: {
    title: 'Trade Pavilion Highlights Local Geography',
    text: 'Showcasing {globalNiche}, the {country} pavilion drew lively crowds with mineral cores, regional bites, and a scale {geoFeature} diorama.',
    media: { state: 'Trade showcase spotlights national geography and specialty goods', market: 'Overseas buyers book follow-up site visits after exhibition', tabloid: 'Tiny model freight trains trapped charmed kids and parents half an hour' },
  },
  rlog_tech_bio_algae: {
    title: 'Bio-Pond Turns Brine Into Plant Feed',
    text: 'Beside {asset}, a gleaming green test pond used hardy algae to turn {country} mineral brine into clean agricultural fertilizer.',
    media: { state: 'Pilot bio-pond proves circular reuse for industrial brine', market: 'Specialty green fertilizers draw steady farm co-op bids', tabloid: 'Looking like giant iced matcha, the vat wears a strict do-not-sip sign' },
  },
  rlog_tech_solar_micro: {
    title: 'Remote Camp Swaps Diesel for Solar Arrays',
    text: 'Deep in {geoFeature}, a remote {country} survey camp swapped noisy diesel generators for silent solar trackers, bringing crickets back.',
    media: { state: 'Off-grid solar microgrids cut fuel hauls at field camps', market: 'Remote operations trim carbon and costly fuel trucking', tabloid: 'The camp cook joked skillet sizzles now sound startlingly dramatic at dusk' },
  },
  rlog_dis_oilspill_drill: {
    title: 'Skimmer Crews Ace Surprise Boom Drill',
    text: 'Off {chokePoint} at dawn, an unannounced drill saw {country} containment teams rig a tight floating boom in eighteen flat minutes.',
    media: { state: 'Rapid-response containment crews pass surprise audit cleanly', market: 'Strong spill readiness keeps liability reserves calm', tabloid: 'Orange floats formed a neat smiley arc that briefly fooled joggers' },
  },
  rlog_dis_dam_gauge: {
    title: 'Spring Snowmelt Hits Textbook Turbine Mark',
    text: 'Gentle {geoFeature} snowmelt topped off {country} reservoirs straight on the textbook line engineers dream about all winter.',
    media: { state: 'Balanced spring inflow underpins reliable hydro generation', market: 'Clean hydro output cushions peak summer wholesale rates', tabloid: 'Control-room gauge needles stood so steady staff checked they were not glued' },
  },
  rlog_wrd_cable_ping: {
    title: 'Latency Drops 14ms After Repeater Reboot',
    text: 'Boosted {globalNiche} servers across {country} cheered a 14-millisecond ping drop after crews rebooted a repeater toward {exportPartner}.',
    media: { state: 'Routine trunk-link maintenance sharpens data response times', market: 'Cloud collaboration and clearing feeds tick slightly faster', tabloid: 'Esports teams admitted losing their last excuse blaming hungry sharks' },
  },
  rlog_dis_locust_watch: {
    title: 'Spotter Planes Confirm Winds Spared Crops',
    text: 'Over {geoFeature} ridges, spotter aircraft confirmed an overnight wind shift steered migrating locusts clear of {country} farms.',
    media: { state: 'Regional pest lookouts verify core croplands stayed untouched', market: 'Steady harvest projections calm nearby grain futures', tabloid: 'Farmers chuckled that “{folkSaying}” finally broke in their favor' },
  },
  rlog_dis_coral_spawn: {
    title: 'Night Divers Capture Reef Spawning Bloom',
    text: 'From {exportPartner} joint sanctuaries, {country} night divers beamed vivid footage of synchronized pink reef spawning like snow.',
    media: { state: 'Joint aquatic monitors log healthy natural coral reproduction', market: 'Nature documentary rights attract lively broadcast inquiries', tabloid: 'Divers grinned so hard inside masks they nearly blew musical bubbles' },
  },
  rlog_dip_canal_pilot: {
    title: 'Lock Pilots Set Jam-Free Turnaround Mark',
    text: 'Sharp {chokePoint} pilots guided {country} and transit traffic through thirty spotless days with zero backlog and zero scraped paint.',
    media: { state: 'Precision scheduling lifts key freight-corridor efficiency', market: 'Steady transit dues strengthen quarterly operating balance', tabloid: 'Crew honors included one proud pennant plus a huge crate of butter cookies' },
  },
  rlog_tech_ocean_buoy: {
    title: 'Current-Powered Barge Hosts Open House',
    text: 'Previewing {era3Dream}, a sleek current-and-wave test barge opened decks in {country} so visiting pupils could watch turbines glow.',
    media: { state: 'Prototype aquatic energy barge draws lively weekend students', market: 'Small-scale water-current R&D wins university collaboration', tabloid: 'One fourth-grader asked for a bathtub-sized unit to charge flashlights' },
  },
  rlog_dis_typhoon_kite: {
    title: 'Gale Halts Shuttles; Extra Food Already In',
    text: 'Ahead of {crisisTrigger}, brisk winds paused {chokePoint} shuttles half a day, yet {country} grocers had already stocked shelves early.',
    media: { state: 'Early inventory buffers keep staples stocked through squalls', market: 'Pre-positioned cold chains curb brief produce spikes', tabloid: 'Early panic buyers spotted fuller shelves than usual and bought two onions' },
  },
  rlog_dis_drought_cistern: {
    title: 'Rain-Tank Rebate Fills Rooftop Cisterns',
    text: 'Backed by {localLobby} and town councils, a cistern rebate let one crisp cloudburst fill thousands of {country} home rain tanks.',
    media: { state: 'Household rainwater rebates deliver steady municipal savings', market: 'Home rain barrels and simple filter valves sell steadily', tabloid: 'Balcony tomatoes tasted free rainwater and promptly doubled in swagger' },
  },
  rlog_dis_tsunami_siren: {
    title: 'Annual Siren Test Hits Three-Minute Mark',
    text: 'Ringed along {geoFeature}, the annual warning-horn drill saw {country} residents muster calmly at high ground in three flat minutes.',
    media: { state: 'Routine community evacuation drill achieves rapid response', market: 'Solid preparedness metrics support steady civic ratings', tabloid: 'Once the all-clear sounded, muster hills turned into spontaneous tea socials' },
  },
  rlog_dis_glacier_sensor: {
    title: 'High-Altitude Ice Sensor Finishes Winter',
    text: 'Above {megaproject}, a lone automated alpine sensor weathered winter gales to send {country} labs a flawless albedo dataset.',
    media: { state: 'Autonomous high-altitude gauges strengthen water forecasts', market: 'Cold-hardened telemetry units validate rugged field design', tabloid: 'Research chat channels rewarded the tiny box with forty clapping icons' },
  },
  rlog_dip_maritime_chart: {
    title: 'Joint Survey Updates Safe-Passage Charts',
    text: 'With {exportPartner} hydrographers, {country} survey boats wrapped updated depth soundings, handing skippers crisp new charts.',
    media: { state: 'Cooperative hydrographic charts support safe regional passage', market: 'Sharper route soundings help temper transit incident risks', tabloid: 'Crews even mapped one fifty-year-old lost anchor to history buffs’ delight' },
  },
  rlog_econ_mining_assay: {
    title: 'Core-Sample Auction Nets Tidy Bonus',
    text: 'From {asset} vaults, a cataloged auction of historical rock-core assay data fetched {country} treasuries a cheerful surprise surplus.',
    media: { state: 'Organized geological archives unlock productive public value', market: 'Explorers gladly bid for assays to spare needless drilling', tabloid: 'At the final gavel, the silver-haired archivist beamed like a rock star' },
  },
  rlog_econ_tourism_guide: {
    title: 'Travel Magazine Picks Hidden Trail',
    text: 'Winding through {geoFeature}, a quiet stone footpath landed on an autumn travel shortlist, prompting {country} tea huts to stock fruit.',
    media: { state: 'Low-impact scenic trail wins international travel recognition', market: 'Village guesthouses and local guides report lively bookings', tabloid: 'Townfolk wondered politely whether a hit hidden gem still counts as hidden' },
  },
};

export default EVENT_SKELETONS_RES;
