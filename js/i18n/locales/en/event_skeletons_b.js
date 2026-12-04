/**
 * Culture choice event skeletons B (60 keys, en).
 * Short appositive openings place a distinctive culture slot inside the first 10 chars.
 * Era-[1,2,3] entries avoid anachronistic sci-fi buzzwords.
 */
export const EVENT_SKELETONS_B = {
  war_proxy_aid: {
    title: 'Neighbor Strife Pulls Rival Lobbies',
    text: 'Outside {civicLandmark}, rival lobbies pressed {country} over unrest across the border. Cabinet weighed sending neutral medical kits or training border militia.',
    media: { state: 'Foreign ministry stresses calm diplomacy and medical relief', market: 'Field-dressing suppliers and border security firms field inquiries', tabloid: 'Teahouse elders unfolded paper maps and marked arrows with soup spoons' },
    options: {
      opt_a: { label: 'Send neutral medical kits and medics', outcome: 'Humanitarian prestige surged worldwide; hawks grumbled about thin leverage.' },
      opt_b: { label: 'Fund and train friendly border militia', outcome: 'Frontier buffers hardened fast while envoys dabbed brows at press briefings.' },
    },
  },
  war_mutiny_rations: {
    title: 'Garrison Protests Stale Rations and Pay',
    text: 'As {foodRitual} scented town, a remote {country} camp staged a sit-in over moldy bread and late pay: audit supply vendors or quietly transfer the commander.',
    media: { state: 'Defense logistics opens thorough review of garrison provisions', market: 'Military catering contracts face tightened compliance checks', tabloid: 'One ration biscuit held aloft knocked loudly like a hardwood gavel' },
    options: {
      opt_a: { label: 'Pay arrears and audit ration contractors', outcome: 'Hot stew and brisk salutes returned; two well-connected vendors vanished.' },
      opt_b: { label: 'Quietly transfer the unit commander', outcome: 'Treasury saved audit outlays and chatter hushed, though soup stayed thin.' },
    },
  },
  war_draft_lottery: {
    title: 'Engineer Corps Faces Recruiting Crunch',
    text: 'With {youthTrend} booming, few graduates applied to {country} engineering units. Defense weighed creating a civilian tech-service track or hiking pro salaries.',
    media: { state: 'Personnel boards discuss modern specialist recruitment paths', market: 'Graduating engineers juggle competing state and private offers', tabloid: 'Recruiting posters printed barracks bandwidth louder than marching drills' },
    options: {
      opt_a: { label: 'Offer a civic and tech-service track', outcome: 'Science grads plugged key gaps smoothly; libertarians frowned at mandates.' },
      opt_b: { label: 'Raise specialist volunteer pay sharply', outcome: 'Qualified recruits queued willingly around the block; treasury winced.' },
    },
  },
  war_ceasefire_monitor: {
    title: 'Regional Truce Seeks Neutral Monitors',
    text: 'Beside {civicDrink} cups sat a fragile truce request inviting {country} to verify calm: host peace talks at home or deploy neutral radar monitoring teams.',
    media: { state: 'Regional envoys welcome constructive truce-verification offer', market: 'Conference hotels and ground-radar leases draw brisk interest', tabloid: 'Protocol staff mainly worried about spacing two rival chairs precisely equal' },
    options: {
      opt_a: { label: 'Host high-level mediation talks at home', outcome: 'Peacemaker prestige gleamed brightly; rush-hour traffic yielded for four days.' },
      opt_b: { label: 'Dispatch neutral radar-monitoring teams', outcome: 'Crisp sensor logs satisfied both sides and sharpened field-crew skill.' },
    },
  },
  war_spacewar_debris: {
    title: 'Anti-Satellite Test Fuels Debris Scare',
    text: 'Near planned {sciFiTwist} lanes, a foreign test scattered orbital shrapnel above {country}. Space chiefs weighed pushing a ban treaty or shielding national satellites.',
    media: { state: 'Tracking domes monitor freshly cataloged low-orbit fragments', market: 'Satellite underwriting climbs alongside shielding alloy suppliers', tabloid: 'Stargazers joked tonight’s wish list must filter out stray titanium bolts' },
    options: {
      opt_a: { label: 'Lead a push for an orbital ban treaty', outcome: 'Global labs gave standing ovations; generals noted treaties stop zero bolts.' },
      opt_b: { label: 'Harden and maneuver national commsats', outcome: 'Data links stayed rock-solid while the space budget achieved escape velocity.' },
    },
  },
  dip_summit_hosting: {
    title: 'Regional Summit Rotation Lands at Home',
    text: 'Through {metroHub} streets, flags awaited as regional summit hosting turned to {country}: debut green streetcars for guests or run a lean teleconference forum.',
    media: { state: 'Foreign office finalizes preparations for annual regional summit', market: 'Hospitality desks and low-carbon transit builders eye contracts', tabloid: 'Locals prayed motorcades would skip their favorite dawn breakfast alley' },
    options: {
      opt_a: { label: 'Showcase new green streetcars and halls', outcome: 'Visiting press praised sleek transit—and commuters kept the gleaming cars.' },
      opt_b: { label: 'Run a frugal teleconference summit', outcome: 'Millions saved on red carpets, though two envoys forgot to unmute audio.' },
    },
  },
  dip_sanction_waiver: {
    title: 'Third-Party Sanctions Stall Spare Parts',
    text: 'Key {flagshipIndustry} lines paused when third-party sanctions delayed valve crates bound for {country}: request a humanitarian waiver or switch local suppliers.',
    media: { state: 'Trade officials raise spillover impacts with sanctioning states', market: 'Domestic precision-valve makers rally on substitution bets', tabloid: 'Floor machinists muttered they could carve spare brass on lunch breaks' },
    options: {
      opt_a: { label: 'Apply for a formal trade-waiver pass', outcome: 'Crates cleared fast and kept shifts humming; nationalists bristled loudly.' },
      opt_b: { label: 'Fund a switch to domestic suppliers', outcome: 'Local valves fit smoothly by winter—pricier up front, steadier thereafter.' },
    },
  },
  dip_banter_mascot: {
    title: 'Neighbor Ad Claims Signature Dish',
    text: 'Classic {foodRitual} appeared in a neighbor’s tourism spot billed as their exclusive invention, startling {country}: launch a witty cook-off or file a stiff note.',
    media: { state: 'Tourism board welcomes visitors to taste original local fare', market: 'Spice exporters and regional eateries ride cheerful buzz', tabloid: 'The {satireTitle} convened a taste tribunal and left two sizes wider' },
    options: {
      opt_a: { label: 'Propose a lighthearted joint cook-off', outcome: 'Both crowds laughed and bookings soared; nobody settled the secret spice.' },
      opt_b: { label: 'Send a frosty formal protocol protest', outcome: 'Purists cheered stern pride; neighbors replied with a polite dipping guide.' },
    },
  },
  dip_other_sistercity: {
    title: 'Mayors Pitch Twenty Sister-City Pacts',
    text: 'Fresh off {festival} banquets, mayors submitted twenty sister-city proposals across {country}. Diplomats weighed funding student grants or focusing on trade chambers.',
    media: { state: 'Municipal exchanges expand cultural and commercial links', market: 'Student-travel agencies and export chambers explore pairings', tabloid: 'Audits show top sister-city gifts remain gilded keys and wall calendars' },
    options: {
      opt_a: { label: 'Fund student and scholar exchange grants', outcome: 'Campuses hummed with joint labs and warm friendships built for decades.' },
      opt_b: { label: 'Focus pacts on pragmatic trade chambers', outcome: 'Signed purchase orders cheered merchants, minus a few poetic plaques.' },
    },
  },
  dip_treaty_river: {
    title: 'Shared Watershed Pact Comes Up for Renewal',
    text: 'Harsh {climateStress} swung cross-border river levels right as {country} renegotiated a water pact: sign binding flow meters or keep flexible seasonal talks.',
    media: { state: 'Joint watershed commission opens talks on next-decade terms', market: 'Hydro utilities and downstream irrigation growers watch gauges', tabloid: 'Anglers already settled rules: fish crossing buoys are voluntary tourists' },
    options: {
      opt_a: { label: 'Sign a binding real-time flow-meter pact', outcome: 'Wetlands thrived and envoys beamed; dry-month dam swings grew tighter.' },
      opt_b: { label: 'Prefer flexible seasonal minister talks', outcome: 'Domestic turbines kept wide leeway while neighbor papers ran sharp op-eds.' },
    },
  },
  dip_visa_waiver: {
    title: 'Remote Visitors Push Up Popular Rents',
    text: 'Cafes by {marketHub} filled with laptop visitors as downtown rents climbed across {country}. Immigration weighed a 90-day mutual waiver or a civic entry stamp.',
    media: { state: 'Border agency balances travel ease with housing capacity', market: 'Short-stay flats and neighborhood bistros report lively sales', tabloid: 'Landlords now pronounce “slight rent update” fluently in three languages' },
    options: {
      opt_a: { label: 'Open a 90-day mutual visa waiver', outcome: 'Visitor spend and global goodwill surged while local renters bit lips.' },
      opt_b: { label: 'Charge a civic infrastructure entry fee', outcome: 'Transit coffers swelled nicely while bargain roamers browsed alternate fares.' },
    },
  },
  dip_aid_corridor: {
    title: 'Quake Bottleneck Strands Neighbor Relief',
    text: 'Past {transitCorridor} gates, a quake fractured roads in a neighboring land while {country} depots stood stocked: launch an airlift team or zero-tariff relief trains.',
    media: { state: 'Relief depots mobilize swift aid for earthquake-hit neighbors', market: 'Emergency tents and cross-border rail slots receive priority', tabloid: 'Volunteers packed extra tins of {civicDrink} and blankets into every cab' },
    options: {
      opt_a: { label: 'Dispatch a heavy airlift rescue team', outcome: 'Swift rescues won lasting gratitude; jet-fuel invoices ran eye-wateringly tall.' },
      opt_b: { label: 'Open zero-tariff 24-hour relief rail', outcome: 'Steady timber and grain trains rolled through, warming cross-border trade.' },
    },
  },
  dip_embassy_lease: {
    title: 'Foreign Capital Embassy Rents Double',
    text: 'Per {bureaucracyProp} quotes, embassy lease renewals stunned {country} diplomats as rents soared abroad: share a joint regional chancery or buy one historic villa outright.',
    media: { state: 'Foreign asset office reviews overseas diplomatic real estate', market: 'Prime foreign-mission leases draw budget-committee scrutiny', tabloid: 'Envoys teased shared reception rooms risk mixing two rival snack trays' },
    options: {
      opt_a: { label: 'Share a joint regional chancery building', outcome: 'Annual savings and lower heating bills impressed; sticklers missed grand gates.' },
      opt_b: { label: 'Buy a historic villa as permanent mission', outcome: 'The flag flew handsomely over stone steps while this year’s budget slimmed.' },
    },
  },
  dip_extradition_case: {
    title: 'Fugitive Financier Seeks Local Asylum',
    text: 'By {civicLandmark} courts, cameras ringed a foreign fraud suspect claiming asylum in {country}: let independent judges rule or broker bilateral asset return.',
    media: { state: 'Justice and foreign desks pledge strict adherence to treaties', market: 'Cross-border custody and compliance reputations face tests', tabloid: 'Defense counsel rolled in enough designer luggage for a winter tour' },
    options: {
      opt_a: { label: 'Leave the case to independent judges', outcome: 'Judicial credibility shone bright; trade talks abroad turned chilly awhile.' },
      opt_b: { label: 'Broker bilateral asset return and transfer', outcome: 'Treasury netted a hefty recovery share while law dons thumped lecterns.' },
    },
  },
  dip_climate_pact_pledge: {
    title: 'Climate Accord Enters Verification Round',
    text: 'New {energySource} figures hit the global climate table as {country} delegates faced review: accept a steeper net-zero timeline or ask for a carbon-offset window.',
    media: { state: 'Climate delegation submits updated emission inventory records', market: 'Carbon credits and heavy-exporter valuations swing on drafts', tabloid: 'Delegates wore wool overcoats inside arctic halls debating global warming' },
    options: {
      opt_a: { label: 'Commit to a steeper net-zero schedule', outcome: 'Clean credibility soared globally while legacy plant owners eyed retrofits.' },
      opt_b: { label: 'Seek a cross-border carbon-offset window', outcome: 'Factories kept brisk margins; youth activists hoisted giant countdown clocks.' },
    },
  },
  dip_trade_bloc_rules: {
    title: 'Customs Union Standardizes Box Labels',
    text: 'Cartons of {exportGood} faced an overhaul as the trade bloc merged safety labels. Cabinet in {country} weighed shared standards against domestic exemptions.',
    media: { state: 'Standards agency consults growers on harmonized bloc rules', market: 'Cross-border shippers welcome single-inspection passage', tabloid: 'Artisans in {heritageGuild} asked where eight tiny fonts fit on one tin' },
    options: {
      opt_a: { label: 'Adopt full shared regional standards', outcome: 'Trucks zipped across gates lifting exports; small workshops reprinted wraps.' },
      opt_b: { label: 'Keep carve-out exemptions for heritage goods', outcome: 'Classic tins kept cozy charm while major exporters printed dual sleeves.' },
    },
  },
  dip_culture_expo_pavilion: {
    title: 'World Expo Calls for National Pavilion',
    text: 'Masters of {heritageGuild} and bold architects pitched rival Expo halls for {country}: a dazzling kinetic dome or a modular timber pavilion built for reuse.',
    media: { state: 'Design jury reviews finalist proposals for World Expo hall', market: 'Engineered timber and kinetic facade contractors bid fiercely', tabloid: 'Online polls debated whether the model looks like a dome or a steamer basket' },
    options: {
      opt_a: { label: 'Commission a bold kinetic art dome', outcome: 'Three-hour queues stole global spotlights; teardown bills stunned clerks.' },
      opt_b: { label: 'Build a reusable modular timber hall', outcome: 'Shipped home intact as a neighborhood library—frugal, green, and beloved.' },
    },
  },
  dip_sports_bid_games: {
    title: 'Continental Games Inspectors Arrive',
    text: 'Roused by {sportObsession}, {country} welcomed stadium inspectors with two bids on the desk: solo-host with brand-new rail lines or co-host across three cities.',
    media: { state: 'Sports committee escorts inspectors across candidate venues', market: 'Transit and stadium construction stocks surge briefly', tabloid: 'Everyone loved the draft mascot, noting its ears match local pastries' },
    options: {
      opt_a: { label: 'Solo-host with bold new transit lines', outcome: 'National pride roared through the stands; debt coupons arrived four years later.', originTitle: 'Continental games transit debt' },
      opt_b: { label: 'Co-host across three cities using old venues', outcome: 'Crisp, green, solvent games won steady praise, minus sole spotlight glory.' },
    },
  },
  dip_debt_swap_forest: {
    title: 'Creditors Float Debt-for-Nature Swap',
    text: 'Amid {climateStress}, bondholders pitched {country} a trade: lock permanent forest reserves for steep debt relief, or refinance independently via new bonds.',
    media: { state: 'Finance and ecology ministries examine debt-swap mechanics', market: 'Sovereign spread outlook steadies on restructuring dialogue', tabloid: 'Rangers joked ancient oaks should wear brass tags reading “debt paid”' },
    options: {
      opt_a: { label: 'Protect reserve acreage to slash debt', outcome: 'Sovereign debt shrank visibly beside thriving woods; mining lobbies stewed.' },
      opt_b: { label: 'Refinance via standard sovereign bonds', outcome: 'Full land autonomy stayed untouched and liquidity flowed; greens sighed.' },
    },
  },
  dip_refugee_work: {
    title: 'Displaced Families Reach Regional Gate',
    text: 'At {transitCorridor} border posts, families fleeing conflict asked {country} for shelter: issue rapid legal work permits or request UN co-funded transition camps.',
    media: { state: 'Humanitarian staff register arriving families safely at frontier', market: 'Labor-short farms and kitchens monitor temporary permit rules', tabloid: 'Neighbors pushed hot-soup carts to gates as kids started a pitch game' },
    options: {
      opt_a: { label: 'Grant fast-track temporary work permits', outcome: 'Open shifts filled fast to global applause; some wards voiced anxiety.' },
      opt_b: { label: 'Co-manage transition camps with UN aid', outcome: 'Orderly logistics eased fiscal strain while advocates urged freer mobility.' },
    },
  },
  dip_patent_waiver: {
    title: 'Essential Drug Patent Hits Trade Court',
    text: 'Inside {flagshipIndustry}, clinics sparred with patent holders over steep medicine bills in {country}: authorize generic copies or join a regional bulk-buy pool.',
    media: { state: 'Health and trade desks balance medicine access with IP norms', market: 'Generic makers and multinational drug groups swing sharply', tabloid: 'Patients remarked the tablet is tinier than rice yet priced like bullion' },
    options: {
      opt_a: { label: 'Authorize affordable domestic generics', outcome: 'Pharmacy prices plunged and health rose; foreign trade chambers objected.' },
      opt_b: { label: 'Pool a regional bulk-purchase discount', outcome: 'Respectable discounts arrived under full treaty rules, heavier on treasury.' },
    },
  },
  dip_spy_swap_bridge: {
    title: 'Detained Reporter Linked to Envoy Case',
    text: 'Tucked in the {bureaucracyProp} sat delicate proof: a {country} journalist held abroad was linked to a detained envoy. Cabinet weighed a quiet swap or open trial.',
    media: { state: 'Foreign ministry stresses active consular support for citizen', market: 'Commercial flights and normal trade desks remain unaffected', tabloid: 'Telephoto lenses lined a misty frontier bridge before dawn anyway' },
    options: {
      opt_a: {
        label: 'Use clout to execute a quiet swap',
        outcome: 'The reporter embraced family back home; hardliners ground teeth quietly.',
        fallbackOutcome: 'Thin leverage snagged quiet talks, leaving weeks of awkward diplomatic drag.',
      },
      opt_b: { label: 'Hold a full open appellate court trial', outcome: 'Due process stayed stainless at home while families endured a tense wait.' },
    },
  },
  tech_ai_robot_office: {
    title: 'AI Clerks Review Forms in Three Seconds',
    text: 'Scanned from {bureaucracyProp}, routine permits cleared in three seconds across {country}. Cabinet weighed an automation retraining fee or tax-free rollout.',
    media: { state: 'Labor and tech bureaus assess office automation shifts', market: 'Workflow software and adult-retraining schools both advance', tabloid: 'Clerks grinned that the bot even stamped dad jokes on leave slips “noted”' },
    options: {
      opt_a: { label: 'Levy small automation retraining fund', outcome: 'Workers gained calm reskilling paths while tech boosters complained of drag.' },
      opt_b: { label: 'Let companies adopt software tax-free', outcome: 'Throughput and output leapt upward; unions parked coffee urns outside.' },
    },
  },
  tech_fusion_pilot: {
    title: 'Compact Tokamak Seeks Pilot Site',
    text: 'Crews from {energySource} buzzed as a fusion startup courted {country} for a test reactor: underwrite full grid hookups or take a small foreign consortium stake.',
    media: { state: 'Science academy weighs compact fusion pilot engineering dossier', market: 'Superconducting magnet and alloy vendors catch momentum', tabloid: 'Physicists bravely swore it is no longer always fifty years away' },
    options: {
      opt_a: { label: 'Underwrite grid hookup for local site', outcome: 'Global labs converged eagerly while finance eyed the sixteen-line invoice.', originTitle: 'Compact fusion grid stake' },
      opt_b: { label: 'Buy a prudent stake in joint consortium', outcome: 'Shared IP came at modest exposure, earning calm nods across chambers.' },
    },
  },
  tech_space_cubesat: {
    title: 'Campus Club Builds Farm Cubesat',
    text: 'From the {youthTrend} scene, {country} students wired a shoebox earth-observation satellite. Ministers weighed building a launch pad or booking a rideshare.',
    media: { state: 'Student micro-satellite passes thermal and radio trials', market: 'Commercial rideshare launches and crop imaging gain fans', tabloid: 'Students discreetly stuck tiny {civicDrink} decals behind one solar flap' },
    options: {
      opt_a: { label: 'Fund a domestic small-rocket pad', outcome: 'Launch roar lifted national spirit; environmental and concrete tabs swelled.' },
      opt_b: { label: 'Book a frugal rocket rideshare slot', outcome: 'Crisp field maps beamed down in months with cash left for ten more cubes.' },
    },
  },
  tech_other_opensource: {
    title: 'School Software Renewals Double in Cost',
    text: 'Renewal fees in the {bureaucracyProp} jolted {country} schools at budget time: migrate classrooms to open-source suites or renew the vendor support contract.',
    media: { state: 'Education IT teams compare open-source and licensed suites', market: 'Local open-source support co-ops eye municipal tenders', tabloid: 'Teachers feared less about code than principals misplacing the Save icon' },
    options: {
      opt_a: { label: 'Migrate schools to open-source software', outcome: 'Savings piled up and students learned real tinkering after two hectic weeks.' },
      opt_b: { label: 'Keep commercial vendor support pact', outcome: 'Day one ran flawlessly quiet as license checks sailed cleanly outward.' },
    },
  },
  tech_quantum_vault: {
    title: 'Bank Ciphers Prep for Post-Quantum Era',
    text: 'Engineers at {metroHub} warned legacy bank encryption faces future decryption risk across {country}: fund a national photonics lab or adopt open ISO lattice.',
    media: { state: 'Financial cyber council maps post-quantum migration roadmap', market: 'Quantum-safe hardware modules see rising bank orders', tabloid: 'Depositors only asked if forgotten passwords still require three forms' },
    options: {
      opt_a: { label: 'Build a national photonics cipher lab', outcome: 'Sovereign patents bolstered tech and defense alike at steep lab expense.' },
      opt_b: { label: 'Adopt open international lattice standards', outcome: 'Cross-border rails shifted smoothly at low cost with zero drama.' },
    },
  },
  tech_biotech_lab: {
    title: 'Startup Enzyme Digests Waste Plastic',
    text: 'Wrappers from {marketHub} met a rival when a lab pitched {country} plastic-eating enzymes: grant a fast river-plant trial or enforce a five-year safety review.',
    media: { state: 'Biosafety committee inspects engineered enzyme trial files', market: 'Circular-packaging bio-startups attract venture spotlight', tabloid: 'Shoppers joked nobody should spill a jar onto favorite plastic sandals' },
    options: {
      opt_a: { label: 'Approve a monitored fast river trial', outcome: 'Waste mounds shrank dramatically while watchdogs hovered beside test wells.' },
      opt_b: { label: 'Mandate a full five-year safety review', outcome: 'Public trust held firm on ethics; founders aged noticeably awaiting stamps.' },
    },
  },
  tech_bci_license: {
    title: 'Neural Headbands Appear Near Exam Halls',
    text: 'At {youthTrend} pop-ups, sleek focus headbands sparked alarm across {country} campuses: ban consumer bands in schools or fund clinical accessibility trials.',
    media: { state: 'Health and education boards draft neural-wearable guidelines', market: 'Assistive neuro-rehab makers monitor licensing pathways', tabloid: 'Testers admitted their strongest detected brainwave was “what’s for dinner”' },
    options: {
      opt_a: { label: 'Ban non-medical neural bands in schools', outcome: 'Parents and proctors exhaled together; shops relabeled stock as relaxation gear.' },
      opt_b: {
        label: 'Fund regulated medical-access trials',
        outcome: 'Speech and wheelchair breakthroughs won acclaim alongside tighter privacy rules.',
        fallbackOutcome: 'Limited local lab depth trimmed scope to a modest clinic pilot instead.',
      },
    },
  },
  tech_gene_seed: {
    title: 'Lab Splices Blight-Proof Heirloom Grain',
    text: 'Staple grain for {foodRitual} fell repeatedly to blight until {country} scientists spliced resistance: open a royalty-free seed bank or protect organic heritage.',
    media: { state: 'Agronomy board gathers farmer input on resistant heirloom seed', market: 'Seed biotech and certified organic labels take separate tracks', tabloid: 'Blindfolded chefs declared proper heat makes both harvests taste grand' },
    options: {
      opt_a: { label: 'Open a royalty-free public seed bank', outcome: 'Yields steadied and silos stayed plump; organic export purists objected.' },
      opt_b: { label: 'Certify organic-only heirloom lineage', outcome: 'Premium shelves abroad paid top coin while storm harvests stayed tighter.' },
    },
  },
  tech_longevity_clinic: {
    title: 'Anti-Aging Clinics Draw Silver Crowds',
    text: 'During {festival} dinners, elders traded notes on cellular repair clinics opening across {country}: cover basics in public care or license private wellness hubs.',
    media: { state: 'Health ministry reviews clinical evidence on aging therapies', market: 'Longevity clinics and wellness hospitality draw heavy bids', tabloid: 'Pension actuaries quietly poured themselves a much stronger {civicDrink}' },
    options: {
      opt_a: { label: 'Cover basic longevity care publicly', outcome: 'Healthy lifespans nudged upward to cheers; health budgets slimmed rapidly.' },
      opt_b: { label: 'License and tax private wellness hubs', outcome: 'Medical tourism and receipts flowed briskly amid fairness debates.' },
    },
  },
  tech_solar_rooftop: {
    title: 'Noon Solar Boom Outruns Wire Capacity',
    text: 'Sunny {energySource} surges pushed rooftop solar past midday wires in {country}. Planners weighed generous home feed-in rates against utility-scale arrays.',
    media: { state: 'Grid planners coordinate distributed solar with trunk lines', market: 'Home inverter suppliers and utility solar builders diverge', tabloid: 'Neighbors bragged whose roof earned enough export credit for {foodRitual}' },
    options: {
      opt_a: { label: 'Keep generous rooftop feed-in payouts', outcome: 'Households turned joyful micro-utilities while dispatchers skipped lunch.' },
      opt_b: { label: 'Shift funds to utility-scale solar parks', outcome: 'Wholesale power dropped steeply for industry; roof owners saw leaner checks.' },
    },
  },
  tech_battery_swap: {
    title: 'Electric Scooters Pack Commuter Curbs',
    text: 'Near {transitMode} exits, rows of e-scooters jammed {country} sidewalks with risky cords. Fire chiefs pitched uniform swap cabinets or curbside fast chargers.',
    media: { state: 'City safety bureaus standardize two-wheeler charging bays', market: 'Battery-swap kiosk networks and charger vendors compete', tabloid: 'Couriers swap depleted packs in thirty seconds like grand-prix pit crews' },
    options: {
      opt_a: { label: 'Mandate unified battery-swap cabinets', outcome: 'Hallway extension cords vanished cleanly; proprietary makers grumbled.' },
      opt_b: { label: 'Subsidize safe curbside fast chargers', outcome: 'Diverse models thrived freely while rush-hour plug hunts turned sporty.' },
    },
  },
  tech_hyperloop_tube: {
    title: 'Vacuum-Tube Consortium Pitches Demo Line',
    text: 'For the {transitCorridor}, engineers offered {country} an experimental low-vacuum tube demo: back the futuristic pod track or upgrade regular sleeper rail.',
    media: { state: 'Transport experts review ultra-high-speed tube demo filings', market: 'Vacuum steel tubing and classic rail-car makers split views', tabloid: 'Riders wondered if {civicDrink} carts achieve lift-off at full cruise speed' },
    options: {
      opt_a: { label: 'Back the experimental maglev tube demo', outcome: 'Headlines beamed globally and patents poured in; timetables stayed bold.' },
      opt_b: { label: 'Upgrade reliable night sleeper trains', outcome: 'Riders slept straight into downtown affordably; gadget fans wanted pods.' },
    },
  },
  tech_agri_vertical: {
    title: 'Empty Warehouses Lure Vertical Farms',
    text: 'Around {metroHub} edges, empty sheds drew hydroponic founders asking {country} for leafy-green grants: fund vertical towers or repair rural drip canals.',
    media: { state: 'Farm bureau pairs urban hydroponic tests with rural water works', market: 'Grow-light makers and drip-irrigation suppliers gain bids', tabloid: 'Purple-lit lettuce warehouses glow like alien salad bars after dusk' },
    options: {
      opt_a: { label: 'Subsidize urban vertical-farm towers', outcome: 'Crisp pesticide-free greens arrived in ten minutes; valley growers blinked.' },
      opt_b: { label: 'Invest directly in rural drip canals', outcome: 'Wide farmlands beat dry spells easily; empty sheds waited another year.' },
    },
  },
  tech_cybersec_bounty: {
    title: 'White-Hat Student Flags Tax-Portal Flaw',
    text: 'Via local {youthTrend} forums, a student politely reported a flaw in the {country} tax site. Security weighed launching official bug bounties or hiring a defense vendor.',
    media: { state: 'Tax IT team patches reported bug with zero data exposure', market: 'Crowdsourced security tests gain favor alongside defense firms', tabloid: 'The student’s footnote politely suggested softening one harsh button color' },
    options: {
      opt_a: { label: 'Launch a legal public bug-bounty fund', outcome: 'Skilled hobbyists guarded gates cheaply; sticklers missed stiff uniforms.' },
      opt_b: { label: 'Contract a sovereign defense cyber firm', outcome: 'Audits sparkled under strict protocol, trailing a long string of zeros.' },
    },
  },
  tech_satnet_dish: {
    title: 'Low-Orbit Broadband Reaches Remote Hills',
    text: 'Beyond {infraBottleneck}, off-grid {country} villages finally got low-orbit internet signal. Telecom chiefs weighed direct user dishes or local ground gateways.',
    media: { state: 'Telecom board drafts licensing rules for satellite broadband', market: 'Telemedicine kits and remote-school terminals attract buyers', tabloid: 'Herdsmen promptly celebrated online by streaming sheep grazing in high-def' },
    options: {
      opt_a: { label: 'License direct household satellite dishes', outcome: 'Mountain towns leaped online joyfully while regulators eyed traffic logs.' },
      opt_b: { label: 'Require routing via local ground gates', outcome: 'Oversight and emergency fallback held strong, pushing rollout back months.' },
    },
  },
  tech_printer3d_homes: {
    title: 'Concrete Printers Raise Homes in Two Days',
    text: 'Watching with {heritageGuild} veterans, {country} officials saw a gantry arm print a cottage in 48 hours: certify rapid starter tracts or guard craft apprenticeships.',
    media: { state: 'Housing inspectors test load ratings on printed dwellings', market: 'Construction robotics and specialty mortar blends climb', tabloid: 'Rippled concrete walls looked so much like icing neighbors wanted forks' },
    options: {
      opt_a: { label: 'Certify fast printed starter tracts', outcome: 'Affordable cottages popped up swiftly; veteran trowels clattered in protest.' },
      opt_b: { label: 'Back traditional mason apprenticeships', outcome: 'Century-old skills and dignified wages thrived; waiting lists lingered.' },
    },
  },
  tech_clone_livestock: {
    title: 'Bio-Bank Proposes Cloning Rare Cattle',
    text: 'Prized by {heritageGuild} herders, a rare native breed thinned across {country}. Labs proposed cloning herd lines versus protecting wide wild grazing corridors.',
    media: { state: 'Livestock genetics panel reviews dual conservation pathways', market: 'Bio-breeding clinics and eco-pasture tourism enter debate', tabloid: 'Shepherds asked how to name calves when twelve look photocopied' },
    options: {
      opt_a: { label: 'Preserve native genetics via cloning', outcome: 'Rare traits bounced back quickly and cleanly; elders missed wild charm.' },
      opt_b: { label: 'Protect natural wild grazing corridors', outcome: 'Entire meadows bloomed back to life while herd growth rose patiently.' },
    },
  },
  tech_nanotech_coat: {
    title: 'Self-Healing Paint Doubles Bridge Span',
    text: 'Along {infraBottleneck} trusses, suppliers pitched rain-activated nano-paint to {country}: coat highways immediately to cut closures or test soil runoff first.',
    media: { state: 'Materials lab evaluates self-healing bridge coat durability', market: 'Specialty nano-coatings and bridge-maintenance bids rise', tabloid: 'Drivers immediately asked when bumper scratch-spray hits corner shops' },
    options: {
      opt_a: { label: 'Coat key highway bridges right away', outcome: 'Lane closures plunged and freight flew; ecologists dipped sample jars.' },
      opt_b: { label: 'Run multi-year soil-runoff studies first', outcome: 'Rigorous green clearance earned praise; old gray paint did another stint.' },
    },
  },
  tech_terraform_dust: {
    title: 'Century Pact Proposes Albedo Mist Test',
    text: 'With {climateStress} stubborn late in the century, global envoys asked {country} to join a cooling test: spray reflective salt mist aloft or restore peat bogs.',
    media: { state: 'Climate forum compares solar-reflection tests and peat sinks', market: 'Wetland restoration crews and atmospheric sensors draw bids', tabloid: 'Astronomers sighed that paler skies push stargazing dates into planetariums' },
    options: {
      opt_a: { label: 'Join high-altitude salt-mist cooling test', outcome: 'Breakthrough telemetry trimmed heat peaks; skeptics mistrusted sky tweaks.' },
      opt_b: { label: 'Pour funds into peat-bog restoration', outcome: 'Safe carbon locks and returning cranes calmed nerves at a gentler pace.' },
    },
  },
  wrd_collapse_panic: {
    title: 'Satire Pamphlet Sparks Paper-Roll Run',
    text: 'Every {marketHub} tissue aisle cleared out by noon after {country} readers mistook a parody doom booklet for news: livestream full depots or ration baskets.',
    media: { state: 'Commerce desk confirms ample staple paper inventories', market: 'Tissue mills and store restock haulers see brief spike', tabloid: 'One household stacked three hundred rolls into an impressive sofa fort' },
    options: {
      opt_a: { label: 'Laugh it off with a live warehouse tour', outcome: 'Laughter popped panic fast with warm trust—though queues hummed two days.' },
      opt_b: { label: 'Cap household purchases at two packs', outcome: 'Shelves looked crisp and orderly within hours; libertarians rolled eyes.' },
    },
  },
  wrd_interstellar_beacon: {
    title: 'Deep-Space Dish Catches Rhythmic Ping',
    text: 'Aboard {sciFiTwist} relays, an eerie metronome radio ping stunned {country} astronomers: beam back a cheerful folk playlist or enforce strict listening silence.',
    media: { state: 'Observatories cross-check unusual periodic radio beacon', market: 'Backyard telescopes and classic sci-fi paperbacks sell out', tabloid: 'Fans argued what happens if aliens love {festival} tunes and want encores' },
    options: {
      opt_a: { label: 'Beam back a folk-music greeting reply', outcome: 'A poetic gesture thrilled humanity while security chiefs stayed wide awake.' },
      opt_b: { label: 'Hold disciplined silent monitoring', outcome: 'Defense desks exhaled steadily; poets mourned a cosmic icebreaker.' },
    },
  },
  wrd_pandemic_cough: {
    title: 'Seasonal Sneeze Wave Rules Chatter',
    text: 'Echoing {transitMode} sneezes rattled commuters across {country} evening talk shows. Health chiefs weighed mailing free home tests or adding clinic night shifts.',
    media: { state: 'Health agency confirms routine seasonal respiratory rise', market: 'Rapid test kits, lozenges, and herbal teas move briskly', tabloid: 'Clearing your throat inside a lift now grants instant personal elbow room' },
    options: {
      opt_a: { label: 'Mail free home rapid-test kits widely', outcome: 'Calm self-checks kept panic low; postal carriers developed strong calves.' },
      opt_b: { label: 'Fund extended clinic and pharmacy nights', outcome: 'Short waits caught rough cases early, lifting steady health outcomes.' },
    },
  },
  wrd_other_roundabout: {
    title: 'Architect Unveils Triple-Spiral Circle',
    text: 'Right at {infraBottleneck}, a pretzel-shaped triple roundabout bewildered {country} drivers circling thrice. Council weighed keeping the icon or paving it plain.',
    media: { state: 'City planners gather motorist feedback on spiral junction', market: 'Roadside photo cafes and turn-signal bulbs sell briskly', tabloid: 'One cabbie dropped riders back where they started and still got five stars' },
    options: {
      opt_a: { label: 'Keep the landmark with bold signposts', outcome: 'Postcards boomed and tourists photographed overhead; trucks crept gently.' },
      opt_b: { label: 'Repave a straightforward intersection', outcome: 'Commutes sped up immediately; architecture studios held a wry wake.' },
    },
  },
  wrd_cat_mayor_veto: {
    title: 'Stray Tabby Wins Resort Town Write-In',
    text: 'Far from {civicLandmark}, a fish-market tabby won a {country} resort town’s write-in race: grant an honorary collar sash or enforce the bipedal ballot clause.',
    media: { state: 'Election board confirms licensed staff retain legal duties', market: 'Cat postcards and weekend train bookings triple locally', tabloid: 'The mayor-elect yawned once and appeared to approve longer sun-naps' },
    options: {
      opt_a: { label: 'Award an honorary velvet collar sash', outcome: 'Global smiles poured in and hotels stayed full; stiff jurists frowned.' },
      opt_b: { label: 'Enforce the strict two-legged rule', outcome: 'Statutes stood pristine and solemn; the tabby calmly licked a paw.' },
    },
  },
  wrd_meme_law_bill: {
    title: 'Youth Seek Parody Copyright Shield',
    text: 'Playful {mediaTrope} remixes drew stern lawyer letters across {country}. Youth groups urged parliament to codify a satire exception or keep strict licensing.',
    media: { state: 'IP committee hosts hearings on satire and fair adaptation', market: 'Legacy media catalogs and indie creators split cleanly', tabloid: 'Twelve fresh parody posters appeared outside before the hearing recessed' },
    options: {
      opt_a: { label: 'Codify a clear non-profit satire shield', outcome: 'Street humor bloomed freely to cheers; major rights studios furrowed brows.' },
      opt_b: { label: 'Uphold strict commercial licensing rules', outcome: 'Royalty ledgers stayed polished and proper; town jokes moved half a beat slow.' },
    },
  },
  wrd_time_zone_shift: {
    title: 'Lobby Proposes 30-Minute Clock Shift',
    text: 'Brokers at {metroHub} petitioned {country} to nudge the national clock half an hour toward major market opens, while households guarded natural solar noon.',
    media: { state: 'Ministries examine economic impacts of a 30-minute shift', market: 'Clearing desks welcome closer overlap with global bells', tabloid: 'Roosters reportedly informed reporters they will still crow at actual dawn' },
    options: {
      opt_a: { label: 'Shift clock 30 minutes to match hubs', outcome: 'Traders cheered earlier dinners; parents walking kids yawned in twilight.' },
      opt_b: { label: 'Keep clocks anchored to solar noon', outcome: 'Circadian rhythms stayed happy and frugal; brokers wore dual-dial watches.' },
    },
  },
  wrd_ghost_city_film: {
    title: 'Half-Empty Suburb Seeks Second Act',
    text: 'Next to {transitCorridor}, shiny speculative towers stood quiet at dusk across {country}. Planners weighed converting blocks into film lots or free artist lofts.',
    media: { state: 'Regional board explores creative reuse for vacant towers', market: 'Film-set production crews and cultural grants scout sites', tabloid: 'Directors praised empty avenues where chase scenes never pause for traffic' },
    options: {
      opt_a: { label: 'Convert towers into major film studios', outcome: 'Crews and catering revived whole blocks overnight on international screens.' },
      opt_b: { label: 'Offer rent-free studio lofts to artists', outcome: 'Music and paint filled quiet halls warmly, with slower cash returns.' },
    },
  },
  wrd_bird_war_orchard: {
    title: 'Clever Flock Outsmarts Scarecrows',
    text: 'Orchards of {exportGood} lost fruit to bold migratory flocks across {country}, even stealing scarecrow hats: plant decoy berry buffers or hire falconers.',
    media: { state: 'Farm agencies encourage humane mitigation for orchard birds', market: 'Seasonal fruit supply estimates twitch on migration paths', tabloid: 'Two lead birds were photographed holding lunch meetings on a dummy’s hat' },
    options: {
      opt_a: { label: 'Plant decoy berry strips along borders', outcome: 'Full-bellied flocks left cash fruit alone to ecological cheers.' },
      opt_b: { label: 'Hire trained falconry patrol handlers', outcome: 'Harvest crates filled high under crisp swoops; bird clubs sighed lightly.' },
    },
  },
  wrd_ufo_hearing_tape: {
    title: 'Retired Operator Shows Blurry Sky Clip',
    text: 'Prime {mediaTrope} replayed a grainy saucer clip shared by a retired {country} radar hand. Officials weighed declassifying full sky logs or hosting science talks.',
    media: { state: 'Weather physicists note most sightings trace to refraction', market: 'Astronomy guides and sci-fi themed cafes double evening sales', tabloid: 'After zooming 8x, sharp readers argued it resembled a runaway foil balloon' },
    options: {
      opt_a: { label: 'Declassify legacy civil and sky logs', outcome: 'Radical openness drew warm cheers—zero aliens, two funny old glitches.' },
      opt_b: { label: 'Sponsor national astrophysics lectures', outcome: 'Public optics literacy jumped quickly while mystery forums moped briefly.' },
    },
  },
  wrd_ai_cult_shrine: {
    title: 'Advice-Bot Booth Draws Weekend Queues',
    text: 'A quirky {youthTrend} booth wired a chatbot to hand out printed life advice across {country}. Officials weighed registering it as a club or taxing tip jars.',
    media: { state: 'Civic offices inspect licensing rules for automated kiosks', market: 'Interactive kiosk hardware and digital tips hum briskly', tabloid: 'Asked whether to quit Monday, the bot replied: check rent balances first' },
    options: {
      opt_a: { label: 'Register as a lighthearted cultural club', outcome: 'Young visitors cheered tolerant humor; elders shook heads at bowing screens.' },
      opt_b: { label: 'Tax digital tips as commercial readings', outcome: 'Treasury smiled at tidy kiosk receipts; official QR invoices appeared fast.' },
    },
  },
  wrd_sleep_tax_curfew: {
    title: 'Insomnia Report Shakes Efficiency Panel',
    text: 'Glowing {metroHub} signs kept skylines bright all night as studies tied insomnia to lost output in {country}: switch off midnight neon or subsidize nap pods.',
    media: { state: 'Health survey flags sleep deficit and urban light glare', market: 'Blackout curtains, chamomile tea, and office nap pods gain', tabloid: 'Readers confessed insomnia comes less from neon than scrolling {mediaTrope}' },
    options: {
      opt_a: { label: 'Switch off late-night neon billboards', outcome: 'Stars returned above windows and power bills dipped; ad agencies frowned.' },
      opt_b: { label: 'Offer office rebates for quiet nap pods', outcome: 'Three-o’clock yawns vanished fast as local pod makers exported briskly.' },
    },
  },
  wrd_emoji_script_form: {
    title: 'Customs Pilots Pictogram Arrival Cards',
    text: 'Dense {bureaucracyProp} arrival sheets tripped up visitors to {country}, prompting a pictogram trial: roll out universal picture signs or fund calligraphy classes.',
    media: { state: 'Border gates test visual guides to speed passenger flow', market: 'Tourism ease ratings and heritage arts programs draw fans', tabloid: 'Flyers grasped crossed-out apples fast, yet read chilies as fire-breathing' },
    options: {
      opt_a: { label: 'Adopt universal pictograms at ports', outcome: 'Queue times dropped in half to traveler cheers; linguists sighed softly.' },
      opt_b: { label: 'Keep classic text and fund calligraphy', outcome: 'Cultural pride glowed warmly while airport volunteer translators walked miles.' },
    },
  },
  wrd_museum_heist_replica: {
    title: 'Thief Swaps Replica Crown With Cake',
    text: 'Near {civicLandmark}, a prankster replaced a museum replica crown in {country} with fondant pastry while the real jewel stayed vaulted: buy sensors or host a festival.',
    media: { state: 'Police confirm genuine artifact stayed locked safely in vault', market: 'Alarm-grid integrators and local bakeries both see orders soar', tabloid: 'Curators admitted one curious ant noticed the icing before night guards did' },
    options: {
      opt_a: { label: 'Install upgraded infrared vault alarms', outcome: 'Gallery security became airtight—tripping chimes whenever moths flew by.' },
      opt_b: { label: 'Turn the caper into a mystery festival', outcome: 'Tickets and crown-shaped cakes sold out fast; stern curators hid smiles.' },
    },
  },
  wrd_weather_machine_rain: {
    title: 'Cloud-Seeding Plane Bids for Dry Parade',
    text: 'Ahead of {festival}, forecasters warned of weekend showers over {country}. Crews asked to seed clouds for dry streets or keep natural watershed rainfall intact.',
    media: { state: 'Meteorologists weigh weather-modification rules for events', market: 'Parade caterers and umbrella hawkers take opposing bets', tabloid: 'Downwind towns faxed politely: please do not dump extra clouds on our laundry' },
    options: {
      opt_a: { label: 'Fly seeding runs for a dry parade', outcome: 'Clear skies packed avenues and cash registers; hydrologists logged notes.' },
      opt_b: { label: 'Let rain fall and hand out ponchos', outcome: 'Crops drank deeply to green applause while dancers splashed joyfully.' },
    },
  },
  wrd_robot_strike_cafe: {
    title: 'Barista Bot Prints Comedic Strike Note',
    text: 'Serving {civicDrink}, a robot arm glitched inside {country} and printed a slip demanding “Sunday oil-bath leave”: patch firmware and tip techs or grant a playful charter.',
    media: { state: 'Tech park notes printer message came from a coder easter egg', market: 'Cafe robotics servicing and novelty foot traffic surge', tabloid: 'Lines stretched down the block just to watch the arm calmly sit idle' },
    options: {
      opt_a: { label: 'Patch firmware and reward technicians', outcome: 'Silky pours resumed smoothly to owner relief; pranksters left early.' },
      opt_b: { label: 'Issue a tongue-in-cheek cafe charter', outcome: 'Global media chuckled warmly; lawyers clarified arms cannot draw pensions.' },
    },
  },
  wrd_moon_land_deed: {
    title: 'Novelty Lunar Deeds Sweep Gift Shops',
    text: 'Hot on {youthTrend} lists sat gilded “one-acre Moon deeds” across {country}. Watchdogs weighed taxing novelty prints like stamps or banning misleading claims.',
    media: { state: 'Regulators remind shoppers outer space forbids private deeds', market: 'Gift-certificate printers post lively seasonal revenue', tabloid: 'Buyers noted they cannot visit yet, though zero lunar HOA dues feel nice' },
    options: {
      opt_a: { label: 'Label as novelties and collect stamp tax', outcome: 'Treasury pocketed tidy print dues; space-law scholars shrugged politely.' },
      opt_b: { label: 'Ban misleading lunar land claims outright', outcome: 'Treaty compliance and consumer clarity rose; shops pivoted to star names.' },
    },
  },
  wrd_vintage_vinyl_boom: {
    title: 'Cassette and Flip-Phone Craze Empties Lofts',
    text: 'At {marketHub} booths, cassette decks doubled in price as {country} youth chased distraction-free gear: license retro repair hubs or stick to e-waste recycling.',
    media: { state: 'Circular economy notes brisk footfall at analog repair shops', market: 'Vintage spare belts compete with certified metal recyclers', tabloid: 'Dads dug up twenty-year-old flip phones and instantly turned cool again' },
    options: {
      opt_a: { label: 'License neighborhood retro repair hubs', outcome: 'Veteran tinkers reopened cheerful benches; flagship phone ads sulked.' },
      opt_b: { label: 'Keep eco trade-in and e-waste recovery', outcome: 'Precious-metal recovery hit highs cleanly; tape collectors rushed sales.' },
    },
  },
  wrd_bunker_boom_luxury: {
    title: 'Tycoons Dig Plush Hillside Pantry Bunkers',
    text: 'Gossip past {civicLandmark} revealed plush private shelter blueprints dug under {country} hills: levy a luxury bunker tax or require shared community shelter bays.',
    media: { state: 'Zoning teams audit hillside excavation and safety permits', market: 'Waterproofing contractors and air-filtration firms stay booked', tabloid: 'Plans reportedly featured climate-controlled {civicDrink} vaults and golf mats' },
    options: {
      opt_a: { label: 'Impose a steep luxury bunker surcharge', outcome: 'Treasury hauled in crisp receipts while citizens asked who holds spare keys.' },
      opt_b: { label: 'Mandate shared neighborhood shelter wings', outcome: 'Civil defense surged and tempers cooled; lavish builders redrew drafts.' },
    },
  },
};

export default EVENT_SKELETONS_B;
