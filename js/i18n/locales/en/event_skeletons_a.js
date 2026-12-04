/**
 * Culture choice event skeletons A (60 keys, en).
 * Short appositive openings place a distinctive culture slot inside the first 10 chars.
 * Era-[1,2,3] entries avoid anachronistic sci-fi buzzwords.
 */
export const EVENT_SKELETONS_A = {
  dis_flood_levee: {
    title: 'Flood Levees Strain Under High Water',
    text: 'By the {metroHub}, levees seeped as {climateStress} hit {country}. Cabinet must weigh buying flood-park lowlands against raising higher concrete walls.',
    media: { state: 'Flood command monitors high-water gauges round the clock', market: 'Hydraulic cement and wetland contractors attract fresh bids', tabloid: 'Wild ducks formally declare riverside benches a new seaplane hub' },
    options: {
      opt_a: { label: 'Buy out lowlands for sponge parks', outcome: 'Wetlands swallowed the peak surge while developers sighed over wet blueprints.', originTitle: 'Buyout parks near {metroHub}' },
      opt_b: { label: 'Pour taller concrete floodwalls fast', outcome: 'Dry storefronts cheered; the far bank reed beds vanished overnight.', originTitle: 'Floodwalls by {metroHub}' },
    },
  },
  dis_fire_brush: {
    title: 'Dry-Season Smoke Blankets Suburbs',
    text: 'Mid {climateStress}, dry slopes flared around {country} near the {metroHub}. Fire chiefs pitched controlled burns against leasing heavy water bombers.',
    media: { state: 'Forestry authorities enforce dry-season smoke precautions', market: 'Aerial tanker charters and timber insurance premiums jump', tabloid: 'Balcony laundry now carries a complimentary smoky barbecue scent' },
    options: {
      opt_a: { label: 'Mandate scheduled controlled brush burns', outcome: 'Ground fuel dropped sharply, though elders grumbled at fighting fire with fire.', originTitle: 'Controlled brush-burn mandate' },
      opt_b: { label: 'Lease heavy aerial water-tanker fleets', outcome: 'Low-flying drops thrilled cameras; the finance minister quietly took antacids.' },
    },
  },
  dis_other_mudslide: {
    title: 'Hillside Mudslide Severs Highland Link',
    text: 'On the {transitCorridor}, soaked slopes slumped and cut off {country} hill towns. Engineers debate relocating hamlets versus bolting steel nets overhead.',
    media: { state: 'Road crews clear mountain debris to reopen vital haulage', market: 'Rock-bolt steel and slope-survey orders trend higher', tabloid: 'Local goats hopped past the slide to inspect a three-mile truck queue' },
    options: {
      opt_a: { label: 'Fund village relocation to safe valleys', outcome: 'Slide risk dropped for good; retirees still hauled their stone mills downhill.', originTitle: 'Valley shift on {transitCorridor}' },
      opt_b: { label: 'Anchor steel catch-nets across slopes', outcome: 'Ancestral lanes stayed put, leaving inspectors counting bolts every storm.' },
    },
  },
  dis_quake_code: {
    title: 'Seismic Audit Flags Brittle Towers',
    text: 'At the {civicLandmark}, a seismic check red-flagged older blocks across {country} via a thick {bureaucracyProp}: mandate retrofits or issue insurance vouchers.',
    media: { state: 'Housing ministries review structural resilience across older blocks', market: 'Retrofit engineers rally while property insurers turn cautious', tabloid: 'Office staff neatly arrange hard hats right next to {civicDrink}' },
    options: {
      opt_a: { label: 'Enforce code retrofits with partial grants', outcome: 'Scaffolding clanged all year until floors stopped rattling teacups.', originTitle: 'Retrofit code at {civicLandmark}' },
      opt_b: { label: 'Hand out quake-insurance subsidy vouchers', outcome: 'Builders breathed easy and receipts stayed brisk; tenants eyed ceilings.' },
    },
  },
  dis_heatwave_siesta: {
    title: 'Record Heat Dome Softens Asphalt',
    text: 'In the {marketHub}, noon pavement turned soft as {climateStress} strained {country} grids. Cabinet weighed mandatory midday rest against maxing peaker plants.',
    media: { state: 'Weather agencies urge residents to avoid peak midday heat', market: 'Peaker fuel buying jumps as retail foot traffic shifts past dusk', tabloid: 'Vendors petition to classify free {civicDrink} as official safety gear' },
    options: {
      opt_a: { label: 'Mandate shifted midday rest hours', outcome: 'Citizens enjoyed guilt-free naps while lunch bosses frowned at flat tills.' },
      opt_b: { label: 'Run reserve peaker plants at full blast', outcome: 'Malls stayed arctic and looms kept humming; stacks and bills both spiked.' },
    },
  },
  dis_volcano_ash: {
    title: 'Volcanic Ash Plume Grounds Air Cargo',
    text: 'Shipments of {exportGood} piled up on runways as regional ash closed {country} skies. Exporters asked for rail reroutes or hazard bonuses for airlines.',
    media: { state: 'Aviation regulators track high-altitude ash dispersion closely', market: 'Overland freight rates jump as passenger carriers pause flights', tabloid: 'Stranded flyers formed a snack guild around delivered {foodRitual}' },
    options: {
      opt_a: { label: 'Reroute cargo via {transitCorridor}', outcome: 'Boxcars and lorries saved the orders and trimmed emissions slightly.' },
      opt_b: { label: 'Pay airlines detour and hazard bonuses', outcome: 'Rush crates reached buyers on time, followed by eye-watering engine wash bills.' },
    },
  },
  dis_blizzard_salt: {
    title: 'Deep Freeze Halts Winter Convoys',
    text: 'At the {infraBottleneck}, knee-deep drifts choked {country} winter freight. Cabinet must choose between burning emergency heat stocks and declaring snow week.',
    media: { state: 'Municipal plow teams and fuel depots activate winter protocols', market: 'Spot heating-fuel prices firm on prolonged cold forecasts', tabloid: 'Neighbors sipped hot {civicDrink} while rating snowplow drifts like judges' },
    options: {
      opt_a: { label: 'Burn strategic fuel reserves to stay open', outcome: 'Arteries stayed clear and output held; ecologists glared at road salt piles.' },
      opt_b: { label: 'Declare a paid civic snow-rest week', outcome: 'Sidewalks filled with lopsided snowmen while quarterly freight froze solid.' },
    },
  },
  dis_gridout_battery: {
    title: 'Rolling Blackouts Hit Outer Districts',
    text: 'With {energySource} dipping at peak dusk, outer blocks of {country} went dark. Planners weigh building district battery microgrids against factory night shifts.',
    media: { state: 'Grid dispatchers balance peak load across regional feeders', market: 'Battery storage integrators and backup units see brisk inquiries', tabloid: 'Candlelit {foodRitual} returned to fashion and nobody checked a screen' },
    options: {
      opt_a: { label: 'Deploy district battery microgrids', outcome: 'Flickers turned into footnotes as engineers hailed substations as civic art.', originTitle: 'District microgrid storage' },
      opt_b: { label: 'Shift heavy mills onto off-peak nights', outcome: 'Treasury stayed flush while foremen drained double pots of {civicDrink}.' },
    },
  },
  dis_smog_plate: {
    title: 'Winter Inversion Traps Dense Smog',
    text: 'Along {transitMode} routes, thick winter haze stalled {country} visibility. Cabinet debated odd-even license-plate bans versus issuing free home air filters.',
    media: { state: 'Environmental bureaus issue calm winter inversion advisories', market: 'Domestic air-purifier and filter cartridge sales double', tabloid: 'Weather hosts pointed at a gray window and quoted visibility in arm lengths' },
    options: {
      opt_a: { label: 'Enforce alternating license-plate bans', outcome: 'Blue sky returned inside three days; motorist chats roared for three weeks.' },
      opt_b: { label: 'Distribute free household air filters', outcome: 'Driving habits stayed untouched while filter pads darkened faster than ink.' },
    },
  },
  dis_sinkhole_plaza: {
    title: 'Downtown Sinkhole Swallows Transit Stop',
    text: 'Near {transitMode} platforms, a sudden sinkhole split {country} pavement overnight. Surveys blamed deep pumping: freeze groundwater draws or pour fast concrete.',
    media: { state: 'Emergency crews cordoned the subsidence site with zero injuries', market: 'Subsurface sonar checks and rapid-set concrete orders pick up', tabloid: 'Passersby named the pit and queued politely for commemorative selfies' },
    options: {
      opt_a: { label: 'Freeze deep groundwater extraction', outcome: 'The bedrock settled slowly while water-hungry plants recalculated bills.', originTitle: 'Groundwater pumping freeze' },
      opt_b: { label: 'Fill the crater with rapid-set concrete', outcome: 'Monday rush rolled smoothly on schedule; geologists left one polite footnote.' },
    },
  },
  dis_acidrain_stack: {
    title: 'Acid Rain Pits Heritage Statues',
    text: 'From {heritageGuild}, angry stewards carried pitted stone flakes into {country} chambers. Ministers weighed forcing smelter scrubbers or sealing statues in resin.',
    media: { state: 'Heritage conservators meet industrial regulators on emissions', market: 'Flue-gas scrubber vendors rise while older smelters slip', tabloid: 'Fresh resin made centuries-old statues gleam like boxed vinyl collectibles' },
    options: {
      opt_a: { label: 'Mandate flue scrubbers on heavy stacks', outcome: 'Rain turned gentle again; master carvers beamed while foundry margins winced.' },
      opt_b: { label: 'Coat public monuments in clear resin', outcome: 'Furnaces never paused a shift; restorers brushed varnish and sighed softly.' },
    },
  },
  dis_asteroid_drill: {
    title: 'Near-Earth Rock Sparks Preparedness Row',
    text: 'Even before the {sciFiTwist}, observatories logged a tiny flyby odds blip over {country}. Scientists urged a joint deflection dish; pragmatists wanted grain vaults.',
    media: { state: 'Space trackers stress impact odds stay negligible during monitoring', market: 'Deep-space dish builders and dry-grain storage stocks stir', tabloid: 'Hosts of {mediaTrope} bet any stray boulder would aim straight for tax files' },
    options: {
      opt_a: { label: 'Co-fund a global deflection radar dish', outcome: 'Scientific prestige soared; voters still asked if it fixed dead phone bars.' },
      opt_b: { label: 'Stock underground urban grain vaults', outcome: 'Pantry nerves steadied overnight while astronomers packed away neat slides.' },
    },
  },
  econ_crash_bailout: {
    title: 'Regional Lender Wobbles Under Rumors',
    text: 'In {flagshipIndustry}, liquidity froze and withdrawal lines snaked across {country}. Central bankers asked: protect retail savers only, or bail out bond desks too.',
    media: { state: 'Financial supervisors affirm core banking cushions remain solid', market: 'Subordinated bank spreads widen as safe-haven bids rise', tabloid: 'Queue regulars brought folding stools, {civicDrink}, and bold stock tips' },
    options: {
      opt_a: { label: 'Guarantee retail savings; leave bondholders', outcome: 'Market stallholders cheered loudly; bond desks canceled spring banquets.' },
      opt_b: { label: 'Recapitalize full desk via public debt', outcome: 'Interbank panic vanished by noon while debt ledgers quietly grew taller.' },
    },
  },
  econ_inflation_basket: {
    title: 'Staple Food Basket Climbs Month by Month',
    text: 'Everyday {foodRitual} ingredients jumped in price across {country}. Treasury floated temporary bread caps while central bankers hovered over interest rates.',
    media: { state: 'Statistics office publishes quarterly household basket updates', market: 'Grocers and sovereign bond yields twitch on policy remarks', tabloid: 'Even the {satireTitle} was spotted unwrapping a homemade cold sandwich' },
    options: {
      opt_a: { label: 'Cap staple prices with state rebates', outcome: 'Dinner tables exhaled at once, though empty shelves beat restock trucks.', originTitle: 'Staple food price cap' },
      opt_b: { label: 'Hike benchmark central bank rates', outcome: 'Price spikes cooled on cue; mortgage holders stared silently at alerts.', originTitle: 'Central bank rate hike' },
    },
  },
  econ_boom_windfall: {
    title: 'Export Windfall Swells State Coffers',
    text: 'Brisk {exportGood} shipments dumped an unexpected surplus into {country} coffers. Lawmakers argued whether to retire public debt or mail citizen dividend checks.',
    media: { state: 'Annual trade balance and revenue receipts beat budget forecasts', market: 'Sovereign rating outlook brightens; retailers eye consumer cash', tabloid: 'Citizens already spent the hypothetical check three distinct ways at lunch' },
    options: {
      opt_a: { label: 'Pay down expensive sovereign debt', outcome: 'Rating analysts nodded warmly; households found fiscal virtue mildly abstract.' },
      opt_b: { label: 'Mail one-off citizen dividend checks', outcome: 'Crowds packed the {marketHub} by dusk while economists muttered softly.' },
    },
  },
  econ_other_guild: {
    title: 'Corner Cooperatives Face Giant Malls',
    text: 'Inside {heritageGuild}, small merchants petitioned {country} as megastores eyed neighborhood blocks. Trade officials weighed fee cuts against flagship hypermarkets.',
    media: { state: 'Commerce ministry studies balance between small shops and chains', market: 'Big-box retail expansion plans await zoning clarity', tabloid: 'Bakers vowed an endless free-sample siege if a hypermarket opens nearby' },
    options: {
      opt_a: { label: 'Trim fees for artisan corner shops', outcome: 'Side-street warmth survived intact; bulk-bargain hunters sighed gently.' },
      opt_b: { label: 'Welcome flagship hypermarket anchors', outcome: 'Tax receipts and shift hiring popped; veteran signboards went to museums.' },
    },
  },
  econ_debt_bond: {
    title: 'Rising Yields Squeeze Treasury Desk',
    text: 'Across {metroHub} screens, borrowing yields crept higher for {country}. Finance proposed patriotic diaspora retail bonds versus selling highway toll leases.',
    media: { state: 'Treasury outlines diversified maturity plan for capital works', market: 'Toll-road concessions attract global infrastructure fund interest', tabloid: 'Drivers memorized back-alley shortcuts before any toll booth changed paint' },
    options: {
      opt_a: { label: 'Issue small-lot diaspora retail bonds', outcome: 'Patriotic buyers filled the book warmly, attaching future coupon reminders.' },
      opt_b: { label: 'Lease state toll-road concessions', outcome: 'Cash flooded the ledger immediately; commuters glared at revised toll boards.' },
    },
  },
  econ_tradewar_quota: {
    title: 'Foreign Customs Slows Local Shipments',
    text: 'Crates of {exportGood} stalled under surprise inspections abroad, rattling {country} plants. Negotiators weighed mirror tariff quotas against rapid buyer fairs.',
    media: { state: 'Trade envoys lodge formal concerns over abrupt border delays', market: 'Export factories explore diversified destination order books', tabloid: 'Stranded sample crates nearly got adopted as beds by port warehouse cats' },
    options: {
      opt_a: { label: 'Impose matching retaliatory quotas', outcome: 'Domestic crowds applauded tariff income while both docks fell strangely quiet.' },
      opt_b: { label: 'Host fast-track alternate buyer fairs', outcome: 'Fresh trial contracts softened the blow; hawks called it far too polite.' },
    },
  },
  econ_chips_fab: {
    title: 'Chip Packaging Bid Lands on Desk',
    text: 'Boosted by {flagshipIndustry}, a semiconductor consortium invited {country} to bid: subsidize a domestic cleanroom or join a lean cross-border design pool.',
    media: { state: 'Industry board evaluates high-value microelectronics proposals', market: 'Industrial park utilities and silicon suppliers rally on bids', tabloid: 'Brochures praised local tap water as practically ready to rinse wafers' },
    options: {
      opt_a: { label: 'Subsidize a domestic packaging cleanroom', outcome: 'Dust-free bays rose fast while treasury and utility grids both slimmed down.', originTitle: 'Domestic chip cleanroom' },
      opt_b: { label: 'Join a cross-border open design pool', outcome: 'Engineers plugged straight into top labs; factory fans still missed steel roofs.' },
    },
  },
  econ_housing_zoning: {
    title: 'Commuters Priced Out of Core Blocks',
    text: 'Around {youthTrend} hangouts, rents outpaced starter pay across {country}. Planners offered upzoning transit strips or capping first-buyer mortgage rates.',
    media: { state: 'Urban agencies review affordability proposals for young workers', market: 'Transit-corridor builders and lenders watch zoning ballots', tabloid: 'Room listings now charge extra for glimpsing one roof tile of {civicLandmark}' },
    options: {
      opt_a: { label: 'Upzone lots along {transitMode} routes', outcome: 'New apartments sprouted quickly; old neighbors argued over shade all summer.', originTitle: 'Transit-corridor upzoning' },
      opt_b: { label: 'Cap first-buyer mortgage interest rates', outcome: 'First-time buyers toasted keys while budget clerks and banks both winced.' },
    },
  },
  econ_tax_digital: {
    title: 'Global Apps Book Revenue Offshore',
    text: 'Popular {youthTrend} services earned brisk fees inside {country} yet filed razor-thin tax forms. Revenue asked: impose a digital sales levy or grant R&D credits.',
    media: { state: 'Tax authority updates cross-border digital commerce guidance', market: 'International software vendors monitor local levy drafts', tabloid: 'Accountants marveled that servers live in clouds while receipts prefer sunny cays' },
    options: {
      opt_a: { label: 'Enact a local digital sales tax', outcome: 'Tax vaults filled rapidly as subscription notices gained two quiet coins.' },
      opt_b: { label: 'Trade R&D payroll credits for offices', outcome: 'Engineering hubs opened locally and hired grads, trimming near-term revenue.' },
    },
  },
  econ_crypto_sandbox: {
    title: 'Token Kiosks Crowd Corner Storefronts',
    text: 'Outside {marketHub} doors, blinking coin kiosks multiplied across {country}. Regulators had to decide between a licensed sandbox or banning unbacked wallets.',
    media: { state: 'Central bank cautions savers regarding unbacked token booths', market: 'Regulated payment fintech shares diverge on licensing talk', tabloid: 'Grocers smiled at token logos while strictly giving change in crisp paper' },
    options: {
      opt_a: { label: 'Open a licensed regulatory sandbox', outcome: 'Founders hailed bold leadership; compliance staff watched alerts past 3 a.m.' },
      opt_b: { label: 'Ban unbacked retail token wallets', outcome: 'Savers dodged sudden wipeouts; coder forums dropped a sarcastic mixtape.' },
    },
  },
  econ_strike_rail: {
    title: 'Transit Drivers Seek Four-Day Roster',
    text: 'Outside {transitMode} depots, neat picket banners halted {country} commutes as unions sought shorter rosters: sign phased raises or license private shuttles.',
    media: { state: 'Labor mediators convene talks over transit shift schedules', market: 'Carpool services and bicycle repair shops report brisk demand', tabloid: 'Commuters cheerfully blamed delays for enjoying two extra cups of {civicDrink}' },
    options: {
      opt_a: { label: 'Grant phased raises and flexible shifts', outcome: 'Wheels rolled smoothly with smiling crews, plus a plumper transit subsidy.' },
      opt_b: { label: 'Issue private shuttle carrier permits', outcome: 'Quirky vans filled most routes while union megaphones echoed until dusk.' },
    },
  },
  econ_tariff_wto: {
    title: 'Scheduled Tariff Cuts Test Legacy Mills',
    text: 'Mid-size {flagshipIndustry} owners filled ministry steps as trade-pact cuts opened {country} shelves: honor the schedule or file a temporary safeguard pause.',
    media: { state: 'Trade office reviews multilateral tariff-reduction milestones', market: 'Imported consumer staples dip while legacy domestic lines lag', tabloid: 'The morning rival biscuits got cheaper, heritage tins grew larger logos' },
    options: {
      opt_a: { label: 'Keep scheduled multilateral tariff cuts', outcome: 'Shoppers gained choices and global goodwill; older looms retooled tearfully.' },
      opt_b: { label: 'Invoke a temporary safeguard pause', outcome: 'Legacy plants caught their breath while envoys adjusted glasses in silence.' },
    },
  },
  econ_pension_cliff: {
    title: 'Silver Cohort Stretches Pension Trust',
    text: 'Each {festival}, the retiree marching column grows longer across {country}. Actuaries warned: index retirement age to lifespan, or route green-bond yields.',
    media: { state: 'Pension trust actuarial report sparks cross-generation debate', market: 'Long-dated green sovereign paper attracts steady demand', tabloid: 'Interns joked they would retire just in time to board the {sciFiTwist}' },
    options: {
      opt_a: { label: 'Index retirement age to average lifespan', outcome: 'Ledger lines turned green; breakroom grumbles could power three kettles.', originTitle: 'Indexed retirement formula' },
      opt_b: { label: 'Earmark green-bond returns for pensions', outcome: 'Parents and juniors applauded alike while treasury hunted fresh road funds.' },
    },
  },
  pol_parliament_filibuster: {
    title: 'Budget Bill Stalls in Endless Debate',
    text: 'Inside {civicLandmark}, opposition speakers hit hour thirty reading recipes into {country} budget records: impose a clock rule or fold in rival amendments.',
    media: { state: 'Lawmakers continue extended scrutiny of the annual budget bill', market: 'Public contractors pause spending pending appropriations vote', tabloid: 'Stenographers’ stomachs audibly growled during the {foodRitual} chapter' },
    options: {
      opt_a: {
        label: 'Spend political clout to cap debate',
        outcome: 'The gavel dropped before midnight while rivals slammed desk lids loudly.',
        fallbackOutcome: 'Short of votes for cloture, talks dragged past dawn into a sheepish compromise.',
      },
      opt_b: { label: 'Fold rival local riders into the bill', outcome: 'Every faction smiled for photos; twelve tiny viaducts joined page ninety.' },
    },
  },
  pol_protest_plaza: {
    title: 'Students Pitch Tents Over Fare Hikes',
    text: 'Before {civicLandmark} steps, rows of student tents challenged {transitMode} fares in {country}. Ministers weighed a live town hall against an outer park zone.',
    media: { state: 'Civic leaders urge constructive talks on commuter affordability', market: 'Downtown foot traffic detours slightly around central blocks', tabloid: 'Campers opened a free {civicDrink} urn alongside quiet exam-prep tables' },
    options: {
      opt_a: { label: 'Host a televised public town hall', outcome: 'Sharp clips went viral, fares eased mildly, and civil groups applauded.' },
      opt_b: { label: 'Redirect rallies to a designated park', outcome: 'Central tiles looked spotless by dawn; campus papers printed bold cartoons.' },
    },
  },
  pol_scandal_invoice: {
    title: 'Gala Catering Invoice Ignites Memes',
    text: 'Out of the {bureaucracyProp} slipped a sauce-stained gala receipt, making {country} side-dish costs a national joke: open all ledgers or settle quietly via broker.',
    media: { state: 'Audit office confirms review of official hospitality vouchers', market: 'High-end banquet bookings cool sharply across ministry rows', tabloid: 'Pundits on {mediaTrope} crowned a golden fork for costliest {foodRitual}' },
    options: {
      opt_a: { label: 'Publish all invoices for open audit', outcome: 'Two aides resigned; brief red faces gave way to rising public trust.' },
      opt_b: {
        label: 'Repay and quiet the claim via broker',
        outcome: 'Chatter faded by Friday, leaving only one auditor raising an eyebrow.',
        fallbackOutcome: 'With discreet funds short, Sunday papers ran every single receipt in color.',
      },
    },
  },
  pol_other_holiday: {
    title: 'Parliament Weighs New Heritage Day',
    text: 'Right after {festival}, backbenchers pitched adding a fresh civic day to {country} calendars: a paid leisure holiday or a national volunteer service day.',
    media: { state: 'Legislature opens public consultation on calendar additions', market: 'Tourism operators cheer while shift-plant managers urge caution', tabloid: 'Polls show voters gladly honor any historic brick that lets them sleep in' },
    options: {
      opt_a: { label: 'Declare a full paid civic festival', outcome: 'Rail seats and picnic meat vanished fast; plant schedulers smiled bravely.' },
      opt_b: { label: 'Designate a community volunteer day', outcome: 'Parks gained fresh saplings and clean benches; late sleepers sighed softly.' },
    },
  },
  pol_election_audit: {
    title: 'Razor-Thin Recount Splits Local Wards',
    text: 'Stacked {bureaucracyProp} folders filled ward halls across {country} after narrow tallies. Commissioners weighed publishing paper receipts or buying e-kiosks.',
    media: { state: 'Electoral board follows statutory procedures for ward recounts', market: 'Civic IT vendors and security printers draw investor attention', tabloid: 'Counters finished three urns of {civicDrink} and tallied sheep in their sleep' },
    options: {
      opt_a: { label: 'Publish full paper-receipt audit trails', outcome: 'Results landed two days late, yet even losing camps had zero complaints.' },
      opt_b: { label: 'Fast-track tamper-evident ballot kiosks', outcome: 'Counts arrived like express parcels; elders insisted paper felt steadier.' },
    },
  },
  pol_coup_rumor: {
    title: 'Midnight Barracks Drills Spark Whispers',
    text: 'Wild {mediaTrope} threads speculated over lit barracks outside {country} towns. Advisers proposed rotating senior brass early or boosting garrison housing pay.',
    media: { state: 'Defense ministry clarifies routine night readiness exercises', market: 'Currency ticked briefly lower before steady afternoon recovery', tabloid: 'Turned out to be new mess-hall stoves, yet forums wrote an eight-part thriller' },
    options: {
      opt_a: {
        label: 'Rotate senior garrison commanders early',
        outcome: 'Civilian oversight stood firm while outgoing generals gave razor-stiff salutes.',
        fallbackOutcome: 'Orders stalled in chilly delays, letting idle rumors linger two extra weeks.',
      },
      opt_b: { label: 'Raise barracks housing and family pay', outcome: 'Camp morale climbed sharply overnight; civilian backbenchers eyed the bill.' },
    },
  },
  pol_referendum_clock: {
    title: 'Clock-Change Repeal Hits Petition Goal',
    text: 'Over {civicDrink}, early risers gathered enough signatures to scrap clock shifts in {country}. Cabinet weighed a binding referendum versus a science panel.',
    media: { state: 'Petition on standard-time policy passes signature verification', market: 'Rail timetables and power-load desks model permanent clocks', tabloid: 'Only old microwave clocks won, fixed automatically every six months' },
    options: {
      opt_a: { label: 'Hold a binding national referendum', outcome: 'Turnout beat municipal races; nothing unites citizens like one extra hour.' },
      opt_b: { label: 'Let a technical panel pick the zone', outcome: 'Grid and trade desks got tidy charts; voters doubted experts ride dawn buses.' },
    },
  },
  pol_census_paper: {
    title: 'Decennial Census Trails Its Target',
    text: 'Half of each {bureaucracyProp} tally sheet remained unreturned across {country}. Statisticians asked: hire local door-knockers or merge tax registry files.',
    media: { state: 'Census bureau urges prompt household returns before closing', market: 'Temporary field staffing and civic data tools see higher budgets', tabloid: 'Tally clerks logged twelve free teas and three unsolicited matchmakers' },
    options: {
      opt_a: { label: 'Hire neighborhood field enumerators', outcome: 'Rich warm data flowed in with local jobs, plus impressive shoe-repair tabs.' },
      opt_b: { label: 'Merge tax and civil registry records', outcome: 'Fast and frugal; privacy lawyers parked outside with dog-eared statute books.' },
    },
  },
  pol_constitution_term: {
    title: 'Charter Panel Revisits Executive Checks',
    text: 'Jurists at the {civicLandmark} handed {country} a bluebook on constitutional balance: expand upper-chamber review or streamline cabinet decree powers.',
    media: { state: 'Constitutional review panel submits non-binding study report', market: 'Foreign desks examine long-term policy predictability notes', tabloid: 'Table arguments drifted from separation of powers to TV-remote veto rights' },
    options: {
      opt_a: { label: 'Strengthen upper-chamber oversight', outcome: 'Rule-of-law rankings gleamed; urgent bills began moving at polite crawl.' },
      opt_b: { label: 'Streamline cabinet decree authority', outcome: 'Permits raced through on green lights; law dons wrote grim ten-page essays.' },
    },
  },
  pol_bureaucracy_portal: {
    title: 'Permit Stamps Eat Half a Workday',
    text: 'A single {bureaucracyProp} needed seven desk stamps across {country}, draining shopkeepers. Reformers offered a single-sign-on portal or evening counters.',
    media: { state: 'Public service agency reviews business-licensing wait times', market: 'Gov-tech portal contractors prepare procurement proposals', tabloid: 'Waiting-room regulars playfully elected their own honorary {satireTitle}' },
    options: {
      opt_a: { label: 'Build a single-sign-on digital portal', outcome: 'Permits printed in three minutes; retired clerks polished old ink pads fondly.' },
      opt_b: { label: 'Open staffed evening and weekend desks', outcome: 'Offline elders applauded warm service while red-ink orders hit a record.' },
    },
  },
  pol_lobby_register: {
    title: 'Trade Groups Draft Sample Bill Text',
    text: 'Major {flagshipIndustry} guilds handed {country} lawmakers draft clauses adopted comma for comma. Parliament weighed mandatory lobby logs or joint boards.',
    media: { state: 'Ethics committee weighs stakeholder transparency frameworks', market: 'Corporate compliance teams track proposed disclosure drafts', tabloid: 'Reporters noted the bill’s only original sentence was the cover-page date' },
    options: {
      opt_a: { label: 'Mandate public lobbying meeting logs', outcome: 'Sunlight flooded corridors to public cheers; industry tea hours emptied fast.' },
      opt_b: { label: 'Create formal joint advisory boards', outcome: 'Practical drafts sped investment while watchdogs polished magnifying glasses.' },
    },
  },
  pol_media_broadcaster: {
    title: 'Public Broadcaster Loses Young Viewers',
    text: 'Snappy {mediaTrope} feeds drew youth away from the {country} state channel. Culture chiefs weighed funding indie local desks or allowing ads on state TV.',
    media: { state: 'Public broadcaster reviews multi-platform programming strategy', market: 'Advertisers reassess legacy evening-news slot valuations', tabloid: 'Veteran anchors wore hoodies for promos with storm-warning solemnity' },
    options: {
      opt_a: { label: 'Grant funds to local indie newsrooms', outcome: 'Civic scoops thrived across towns—occasionally blushing cabinet itself.' },
      opt_b: { label: 'License commercial ads on public TV', outcome: 'Deficits vanished fast; solemn bulletins now pivot straight to soap jingles.' },
    },
  },
  pol_court_backlog: {
    title: 'Commercial Dockets Stretch Three Years',
    text: 'Overflowing {bureaucracyProp} bundles jammed {country} courtrooms as contract suits dragged three years. Justice pitched mediation panels or digital small-claims.',
    media: { state: 'Judiciary introduces multi-track backlog reduction proposals', market: 'Faster contract resolution outlook cheers small lenders', tabloid: 'Two rivals suing over a sign waited so long they trade gifts every {festival}' },
    options: {
      opt_a: { label: 'Expand guild and civic mediation panels', outcome: 'Most disputes settled before the {civicDrink} cooled, keeping streets civil.' },
      opt_b: { label: 'Launch fast digital small-claims courts', outcome: 'Backlogs melted rapidly to business cheers; trial buffs missed courtroom flair.' },
    },
  },
  pol_union_gig: {
    title: 'Delivery Riders Form Street Guilds',
    text: 'Outside the {marketHub}, courier riders in {country} organized for steadier terms. Labor weighed granting collective bargaining or portable savings accounts.',
    media: { state: 'Labor ministry consults platforms and couriers on safeguards', market: 'On-demand delivery margins react to proposed benefits rules', tabloid: 'Rider delegates still squeezed in two hot {foodRitual} drops during recess' },
    options: {
      opt_a: { label: 'Grant formal collective bargaining', outcome: 'Base pay and rain bonuses passed; checkout apps nudged fees up a notch.' },
      opt_b: { label: 'Fund portable savings-benefit accounts', outcome: 'Flexible shifts stayed brisk and tidy; union voices asked for stronger teeth.' },
    },
  },
  pol_decentral_mayor: {
    title: 'Mayors Demand Bigger Local Tax Slice',
    text: 'Booming {metroHub} mayors asked {country} treasury to let provinces keep more VAT. Ministers weighed local fiscal devolution against an equalization pool.',
    media: { state: 'Intergovernmental summit debates national tax-sharing formula', market: 'Municipal bond curves diverge across wealthier and rural tiers', tabloid: 'Rich-city and rural mayors clicked pocket calculators over every coffee break' },
    options: {
      opt_a: { label: 'Devolve a larger municipal VAT slice', outcome: 'Flagship metros accelerated projects while remote towns sent brisk telegrams.' },
      opt_b: { label: 'Pool revenue into an equalization fund', outcome: 'Outer regions paved fresh clinics; metro mayors sighed about tuition bills.' },
    },
  },
  pol_amnesty_fines: {
    title: 'Old Parking Tickets Stack Into Dust',
    text: 'Unpaid {transitMode} and curb fines piled up across {country} until postage beat face value. Cabinet weighed a centennial amnesty or park-cleanup credits.',
    media: { state: 'Municipal treasuries review write-offs for legacy minor fines', market: 'Notice-mailing contractors trim estimates on ledger cleanup', tabloid: 'The oldest ticket dates back before the driver’s grandchild learned to pedal' },
    options: {
      opt_a: { label: 'Issue a one-time minor-fine amnesty', outcome: 'Files vanished overnight to cheers; punctual payers folded their arms tightly.' },
      opt_b: { label: 'Swap unpaid fines for park volunteer hours', outcome: 'Flowerbeds looked spotless like royal lawns; desk jockeys rubbed sore backs.' },
    },
  },
  pol_surveillance_cam: {
    title: 'Traffic Vendor Pitches Face Matching',
    text: 'At {infraBottleneck} gantries, camera vendors offered {country} optional facial-matching software. Interior weighed rejecting biometrics or limiting hub scans.',
    media: { state: 'Privacy and safety panel reviews public camera specifications', market: 'Vision-analytics suppliers monitor municipal procurement rules', tabloid: 'Commuters playfully checked whether {festival} masks violate crosswalk laws' },
    options: {
      opt_a: { label: 'Reject biometric facial add-ons outright', outcome: 'Rights groups cheered abroad and home; detectives leaned on classic shoe leather.' },
      opt_b: { label: 'Restrict matching to major transit hubs', outcome: 'Pickpockets fled concourses quickly while columnists ran three sharp essays.' },
    },
  },
  pol_monarchy_heritage: {
    title: 'Historic Palace Wing Needs Roof Work',
    text: 'Beside {civicLandmark}, a centuries-old ceremonial wing leaked across {country}. Culture split between full ceremonial restoration or a public history museum.',
    media: { state: 'Public consultations open on historic palace wing renovation', market: 'Heritage craft suppliers and local tourism tickets perk up', tabloid: 'Both camps agreed the resident ginger courtyard cat keeps lifetime tenure' },
    options: {
      opt_a: { label: 'Restore the ceremonial state house', outcome: 'Visiting envoys admired gleaming tiles while {heritageGuild} beamed proudly.' },
      opt_b: { label: 'Convert the wing into a public museum', outcome: 'School groups packed halls and gift shops; traditionalists missed hush.' },
    },
  },
  pol_coalition_cabinet: {
    title: 'Junior Coalition Ally Threatens Walkout',
    text: 'Down {civicLandmark} corridors, a junior partner threatened to leave {country} cabinet over ecology: award the environment seat or govern with a lean budget.',
    media: { state: 'Coalition leaders hold closed talks on cabinet responsibilities', market: 'Local bonds trade cautiously amid parliamentary negotiations', tabloid: 'Whips downed four cups of {civicDrink} and compared talks to herding kittens' },
    options: {
      opt_a: { label: 'Hand over the environment portfolio', outcome: 'The pact held and green rules moved briskly; industrial lobbies shifted seats.' },
      opt_b: { label: 'Run a lean minority budget solo', outcome: 'Business desks cheered discipline; every Friday roll call became high drama.' },
    },
  },
  pol_whistle_shield: {
    title: 'Clerk Leaks Office-Chair Price Sheet',
    text: 'An internal {bureaucracyProp} spreadsheet leaked online showing absurd office-chair prices in {country}. Cabinet weighed a whistleblower shield or tighter secrecy.',
    media: { state: 'Procurement watchdogs inspect leaked departmental pricing table', market: 'Government vendor transparency standards face renewed scrutiny', tabloid: 'Commenters asked whether the luxury swivel chair also brews {civicDrink}' },
    options: {
      opt_a: { label: 'Pass a strong whistleblower shield law', outcome: 'Inflated bids vanished overnight and directors spoke politely in hallways.' },
      opt_b: { label: 'Tighten document classification rules', outcome: 'Corridors fell crisply silent while Sunday editors framed a gag cartoon.' },
    },
  },
  war_skirmish_outpost: {
    title: 'Frontier Patrol Exchange Rattles Town',
    text: 'Past {transitCorridor} markers, brief outpost fire startled a border town in {country}. Envoys favored an instant hotline inquiry; brass urged reinforcing posts.',
    media: { state: 'Defense and foreign offices call for calm at border checkpoints', market: 'Cross-border freight insurance ticks briefly upward', tabloid: 'Three wandering sheep ignored sirens and remained the calmest witnesses' },
    options: {
      opt_a: { label: 'Open a bilateral hotline investigation', outcome: 'Market stalls reopened calmly in three days; hawks muttered it looked soft.' },
      opt_b: { label: 'Reinforce forward observation outposts', outcome: 'Deterrence hardened and border nerves steadied; mediators mailed concerns.' },
    },
  },
  war_worldwar_mobilize: {
    title: 'Major-Bloc Rivalry Pressures Alignment',
    text: 'Evening {mediaTrope} looped footage of distant bloc drills, forcing {country} to weigh armed neutrality at home versus pledging convoy escorts overseas.',
    media: { state: 'National security council reviews shifting global bloc dynamics', market: 'Shipping cover and safe-haven metals edge upward together', tabloid: 'Shoppers raided {marketHub} for two extra tea tins to watch news calmly' },
    options: {
      opt_a: { label: 'Declare disciplined armed neutrality', outcome: 'Streets and prices kept cool while foreign allies trimmed warm adjectives.' },
      opt_b: { label: 'Pledge escort units to allied convoys', outcome: 'Alliance clout and readiness rose sharply; families circled calendar dates.' },
    },
  },
  war_nuke_doctrine: {
    title: 'Vintage Civil-Defense Guide Goes Viral',
    text: 'Across {youthTrend} feeds, a dusty fallout pamphlet unexpectedly trended in {country}, reviving debate: upgrade basement sirens or back a nuclear-free pact.',
    media: { state: 'Civil defense office notes preparedness guides stay routine', market: 'Emergency radios and shelter-maintenance checks rise gently', tabloid: 'Youth rewrote survival kits around tinned {foodRitual} and spare chargers' },
    options: {
      opt_a: { label: 'Upgrade sirens and underground shelters', outcome: 'Test blasts proved hardware worked—spilling dozens of calm afternoon teas.' },
      opt_b: { label: 'Sign a regional nuclear-free zone pledge', outcome: 'Global applause filled assembly halls while planners kept quiet backup charts.' },
    },
  },
  war_other_reserve: {
    title: 'Weekend Reserve Depots Await Refit',
    text: 'Between {sportObsession} seasons, volunteers asked to modernize aging {country} reserve depots: turn them into rescue corps or purchase armored trucks.',
    media: { state: 'Defense planners study dual-use modernization for reserve units', market: 'Rescue gear and wheeled utility truck bids enter review', tabloid: 'Crews uncovered twenty-year-old ration biscuits tough enough to wedge doors' },
    options: {
      opt_a: { label: 'Convert into disaster-rescue battalions', outcome: 'Boats and saws earned medals during the very next flood to warm cheers.' },
      opt_b: { label: 'Procure modern armored utility trucks', outcome: 'Parade lines looked razor-sharp and mobile; green groups eyed fuel logs.' },
    },
  },
  war_blockade_stockpile: {
    title: 'Distant Sea-Lane Scare Spikes Freight',
    text: 'Even with {energySource}, tension at a global choke point spiked {country} cargo rates. Cabinet weighed building fuel stockpiles or broadening rail links.',
    media: { state: 'Energy and transport ministries review external route buffers', market: 'Freight indices jump; storage tanks and rail corridors benefit', tabloid: 'Even lemon sellers at {marketHub} now lecture buyers on strait geography' },
    options: {
      opt_a: { label: 'Expand strategic fuel reserve depots', outcome: 'Supply nerves eased firmly alongside hefty tank upkeep and carbon tallies.' },
      opt_b: { label: 'Invest in diverse {transitCorridor} links', outcome: 'Overland backups spread risk smartly and drew warm nods from neighbors.' },
    },
  },
  war_cyberwar_grid: {
    title: 'Grid Consoles Flag Foreign Probing',
    text: 'Overnight, {energySource} relays logged suspicious foreign scans across {country}. Cyber teams asked to isolate air-gapped relays or form an active cyber command.',
    media: { state: 'Utility defenders confirm normal service after probe alerts', market: 'Industrial cybersecurity and hardware-diode vendors climb', tabloid: 'Veteran linemen grinned: unplugging the jack remains unbeaten for decades' },
    options: {
      opt_a: { label: 'Install air-gapped manual relay switches', outcome: 'Intruders bounced off disconnected wire while clerks climbed two extra stairs.' },
      opt_b: { label: 'Establish an active cyber defense command', outcome: 'Talent and deterrence surged together; civil advocates flagged tool scope.' },
    },
  },
  war_drone_swarm: {
    title: 'Cheap Quadcopters Reshape Scout Doctrine',
    text: 'Off-the-shelf {flagshipIndustry} parts rewrote tactical manuals in {country}. Commanders weighed buying counter-drone jammers or mass-training local pilots.',
    media: { state: 'Defense labs evaluate low-altitude unmanned aircraft protocols', market: 'Radio-jamming electronics and flight schools draw fresh orders', tabloid: 'A retiree’s giant park kite briefly confused one overeager rooftop spotter' },
    options: {
      opt_a: { label: 'Buy layered counter-drone jamming gear', outcome: 'Sensitive skies locked tight—also curbing bootleg {sportObsession} cams.' },
      opt_b: { label: 'Mass-train domestic quadcopter pilots', outcome: 'Agile capability soared fast; hobby club stewards became sought-after staff.' },
    },
  },
  war_mercenary_ban: {
    title: 'Private Security Firms Woo Veterans',
    text: 'Along the {transitCorridor}, private contractors recruited retired {country} troops for armed escorts. Parliament weighed strict licensing or hiring convoy guards.',
    media: { state: 'Lawmakers draft licensing rules for private security outfits', market: 'Cross-border convoy security premiums stir shipper debate', tabloid: 'Recruit flyers read like resorts, except small print said bring own helmet' },
    options: {
      opt_a: { label: 'Strictly license and restrict contractors', outcome: 'Clear state monopoly earned global praise; caravan chiefs sighed at costs.' },
      opt_b: { label: 'Contract licensed teams for convoy duty', outcome: 'Haulage losses dropped immediately while envoys answered pointed questions.' },
    },
  },
  war_peacekeep_blue: {
    title: 'UN Requests Engineer and Medic Unit',
    text: 'At {civicLandmark}, a blue-crested cable arrived asking {country} to aid overseas peacekeeping: deploy a medical-engineer battalion or fund a logistics grant.',
    media: { state: 'Foreign ministry studies UN request for engineering support', market: 'Field hospital kits and modular bridge tenders get attention', tabloid: 'Troops tucked extra tins of {civicDrink} inside trunks to win over allies' },
    options: {
      opt_a: { label: 'Deploy an engineer and medical battalion', outcome: 'Blue helmets earned deep respect abroad; station farewells brought misty eyes.' },
      opt_b: { label: 'Contribute a major logistics cash grant', outcome: 'Duties were met graciously with troops safely home; treasury dropped a slice.' },
    },
  },
  war_armsrace_budget: {
    title: 'Neighbors Unveil Long-Range Radar',
    text: 'Nonstop {mediaTrope} replayed clips of a neighbor’s new defense radar. Inside {country}, hawks urged matching procurement while doves pushed a transparency pact.',
    media: { state: 'Defense spokesperson emphasizes balanced regional stability', market: 'Radar electronics climb as fiscal desks watch budget headroom', tabloid: 'Callers mainly wondered whether the huge dish could toast passing seagulls' },
    options: {
      opt_a: { label: 'Match spend on next-gen air radar', outcome: 'Airspace picture turned crystal clear; welfare ministers quietly hid wishlists.' },
      opt_b: { label: 'Champion a regional transparency treaty', outcome: 'Billions stayed unspent to warm applause; analysts stressed strict inspections.' },
    },
  },
  war_navy_patrol: {
    title: 'Waterway Piracy Insurance Climbs',
    text: 'Moving {exportGood} along shared waterways and partner sea lanes grew costlier for {country}. Shippers weighed refitting patrol craft or shared satellite tracking.',
    media: { state: 'Maritime partners coordinate safe passage along trade lanes', market: 'Hull-risk insurers and orbital vessel-tracking firms gain bids', tabloid: 'Captains joked binoculars now spot one freighter for every two actuaries' },
    options: {
      opt_a: { label: 'Refit patrol cutters for lane escort', outcome: 'Visible escorts pushed piracy down sharply; drydock torches burned late.' },
      opt_b: { label: 'Pool funds in regional satellite tracking', outcome: 'Shared eyes mapped vast lanes cheaply; old salts missed brass horns.' },
    },
  },
  war_airstrike_shelter: {
    title: 'Precision-Strike Audit Tests Civil Roofs',
    text: 'In the {metroHub}, defense engineers flagged thin roofs on {country} hospitals and stations: harden medical basements first or expand radar interceptors.',
    media: { state: 'Health and defense teams review critical civic infrastructure', market: 'Reinforced concrete and air-defense sensors gain contracts', tabloid: 'Hardened clinic cellars immediately solved a twenty-year soggy-file leak' },
    options: {
      opt_a: { label: 'Harden hospital roofs and safe cellars', outcome: 'Nurses and families slept easier—with welcome bonus cover in {climateStress}.' },
      opt_b: { label: 'Expand long-range radar interceptor net', outcome: 'The defensive umbrella tightened visibly while budget drafts shivered.' },
    },
  },
  war_insurgency_roads: {
    title: 'Remote Valley Smugglers Ambush Van',
    text: 'Beyond {infraBottleneck}, smugglers ambushed a customs van in a remote {country} valley. Cabinet weighed funding rural clinics and roads or sending mobile rangers.',
    media: { state: 'Law enforcement restores calm across outlying canyon roads', market: 'Rural road paving and patrol vehicle lines appear in budgets', tabloid: 'Villagers noted letters take weeks, yet three uniform convoys came by noon' },
    options: {
      opt_a: { label: 'Fund valley clinics, schools, and roads', outcome: 'Steady legal trade starved smuggling out—slowly testing budget patience.', originTitle: 'Remote valley clinics and roads' },
      opt_b: { label: 'Send mobile ranger patrols into hills', outcome: 'Backroad depots vanished quickly; checkpoints slowed honest orchard carts.' },
    },
  },
  war_siege_granary: {
    title: 'Supply Wargame Finds Four-Day Pantry',
    text: 'Despite {marketHub} abundance, a wargame warned {country} cities hold just four days of food if cut off: build metro silos or subsidize peri-urban farms.',
    media: { state: 'Food-security table maps emergency urban reserve capacities', market: 'Grain-silo builders and greenbelt growers see brisk backing', tabloid: 'Two shelves of {foodRitual} spice vanished hours after the drill headline' },
    options: {
      opt_a: { label: 'Construct deep metropolitan grain silos', outcome: 'Reserves piled high for lean days, paired with steady rotation upkeep.' },
      opt_b: { label: 'Subsidize nearby peri-urban farm belts', outcome: 'Crisper greens filled daily tables while anchoring half a crisis pantry.' },
    },
  },
  war_spy_cipher: {
    title: 'Courier Finds Bug Inside Embassy Brewer',
    text: 'While brewing {civicDrink}, a {country} courier found a tiny listening bug under the pot. Security weighed encrypted hotlines or expelling attachés.',
    media: { state: 'Foreign ministry reaffirms strict diplomatic comms security', market: 'Encrypted telephony and sweep-audit firms report busy books', tabloid: 'Tabloids bet the bug mostly recorded fierce debates over sugar ratios' },
    options: {
      opt_a: {
        label: 'Upgrade embassies to encrypted hotlines',
        outcome: 'Lines rolled over cleanly in silence, feeding snoops pure static hiss.',
        fallbackOutcome: 'Technical constraints forced an interim cipher rig that plugged leaks awkwardly.',
      },
      opt_b: { label: 'Expel the implicated foreign attachés', outcome: 'Headlines cheered bold spine while bilateral trade visas cooled overnight.' },
    },
  },
};

export default EVENT_SKELETONS_A;
