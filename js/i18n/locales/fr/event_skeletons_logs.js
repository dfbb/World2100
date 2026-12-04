/**
 * Culture ambient log event skeletons (95 keys, fr).
 * Appositive/colon openings place a distinctive culture slot inside the first 16 chars
 * with gender/elision-neutral framing; waterfront items stay landlocked-safe.
 */
export const EVENT_SKELETONS_LOGS = {
  clog_dis_typhoon_shutter: {
    title: 'Les quincailleries vident le ruban tempête',
    text: 'Ruban, {marketHub} : rupture dès l’aube tandis que les commerçants de {country} croisent leurs vitrines avant un grain.',
    media: { state: 'La météo conseille de fixer volets et pots de balcon', market: 'Ruban adhésif et piles tournent vite dès le matin', tabloid: 'Un café trace une fresque géométrique sur sa vitrine' },
  },
  clog_dis_drought_lawn: {
    title: 'Les parcs troquent le gazon pour la pierre',
    text: 'Gravier, {climateStress} : les équipes de {country} remplacent les pelouses gourmandes par galets locaux et arbustes sobres.',
    media: { state: 'L’aménagement sobre des parcs avance sans accroc', market: 'Jeunes plants rustiques et gravier de jardin montent', tabloid: 'Les chiens pleurent la retraite des arroseurs rotatifs' },
  },
  clog_dis_tsunami_sign: {
    title: 'Les flèches lumineuses des hauteurs repeintes',
    text: 'Flèches, {civicLandmark} : plus loin, les repères fluorescents vers les hauts guident coureurs et promeneurs de {country}.',
    media: { state: 'Les secours rafraîchissent les panneaux d’évacuation', market: 'La peinture réfléchissante reste dans le budget prévu', tabloid: 'Des touristes suivent les flèches droit au coucher du soleil' },
  },
  clog_dis_locust_net: {
    title: 'Des filets fins protègent les herbes du marché',
    text: 'Filets, {foodRitual} : les herbes attirent les insectes d’été ; les maraîchers de {country} tendent de légères voiles blanches.',
    media: { state: 'L’agronomie préfère les filets fins aux sprays lourds', market: 'Les herbes montent un peu ; la moustiquaire s’arrache', tabloid: 'Les cigales offrent une réverbération gratuite aux étals' },
  },
  clog_dis_oilspill_bird: {
    title: 'Un atelier de lavage d’oiseaux fait salle comble',
    text: 'Savon, {youthTrend} : des bénévoles remplissent une clinique de {country} pour laver doucement de fausses plumes huilées.',
    media: { state: 'Les exercices jeunesse musclent la veille des eaux', market: 'Les savons végétaux doux récoltent de chaleureux éloges', tabloid: 'Les canards en plastique brillent plus que la porcelaine' },
  },
  clog_dis_dam_tour: {
    title: 'La passerelle du déversoir ouvre en automne',
    text: 'Déversoir, {energySource} : les ingénieurs ouvrent une passerelle pour faire visiter les vannes aux familles de {country}.',
    media: { state: 'Les grands barrages tiennent leurs portes ouvertes', market: 'Auberges rurales et navettes week-end en profitent', tabloid: 'Question n°1 : y a-t-il des poissons géants dessous ?' },
  },
  clog_dis_glacier_post: {
    title: 'Des clichés centenaires de névés exposés',
    text: 'Névés, {heritageGuild} : une galerie de {country} juxtapose crêtes enneigées d’un siècle et vues d’aube devant une foule recueillie.',
    media: { state: 'Les archives photo montrent l’évolution alpine longue', market: 'Guides éco et livres science gagnent des emprunts', tabloid: 'Un retraité repère le mulet de son aïeul sur un cliché 1920' },
  },
  clog_dis_coral_glass: {
    title: 'La crème solaire minérale vide les kiosques',
    text: 'Zinc, {festival} : avant les départs, la crème minérale sûre pour l’eau s’épuise sur les stands de {country}.',
    media: { state: 'Les guides verts dopent les soins certifiés plein air', market: 'Cosmétiques propres et sacs de voyage progressent net', tabloid: 'Le zinc épais fait briller les vacanciers en céramique' },
  },
  clog_econ_energy_meter: {
    title: 'Un tableau compteur lance un défi sobriété',
    text: 'Compteur, {energySource} : un classement anonyme par îlot transforme les voisins de {country} en champions de l’interrupteur.',
    media: { state: 'L’effacement volontaire stabilise les marges du soir', market: 'Compteurs intelligents et appareils sobres avancent', tabloid: 'L’immeuble 3 boit « {civicDrink} » au clair de lune' },
  },
  clog_econ_infra_bridge: {
    title: 'Peinture fraîche sur le viaduc du matin',
    text: 'Ardoise, {infraBottleneck} : le tablier s’éveille en bleu-gris antirouille, égayant les bouchons de {country} sans fermer de voie.',
    media: { state: 'La peinture préventive s’achève en avance sur le plan', market: 'Enduits protecteurs et entretien routier tiennent bon', tabloid: 'Les conducteurs réclament un pilier peint en code-barres' },
  },
  clog_econ_port_ferry: {
    title: 'La douane gagne quarante minutes par colis',
    text: 'Colis, {exportGood} : les boîtes filent hors des dépôts de {country} grâce à des scanners rapides économisant quarante minutes.',
    media: { state: 'La douane numérique allège les petits exportateurs', market: 'La rotation régionale des colis s’améliore nettement', tabloid: 'Les vétérans du tampon fêtent enfin leurs poignets libres' },
  },
  clog_econ_fund_audit: {
    title: 'Le rapport de réserve rafle un prix de design',
    text: 'Livret, {bureaucracyProp} : issu du modèle, le rapport annuel des réserves de {country} remporte par surprise un prix graphique.',
    media: { state: 'Des livrets fiscaux lisibles séduisent le grand public', market: 'La clarté des comptes rassure les tables obligataires', tabloid: 'Le jury avoue sauter les courbes mais adore la palette' },
  },
  clog_econ_mining_museum: {
    title: 'Une ancienne carrière accueille un concert',
    text: 'Écho, {flagshipIndustry} : une vieille carrière réunit des cordes sous lampes chaudes, éblouissant le public de {country}.',
    media: { state: 'D’anciens sites industriels renaissent en lieux d’art', market: 'Les concerts patrimoniaux dopent les tables voisines', tabloid: 'Au salut final, le chef remercie poliment son propre écho' },
  },
  clog_econ_harvest_fair: {
    title: 'La citrouille championne exige un chariot',
    text: 'Citrouille, {marketHub} : sur la balance d’automne, la géante gagnante de {country} réclame un chariot élévateur pour la pesée.',
    media: { state: 'Les foires saisonnières saluent une agriculture agile', market: 'Étals de terroir et trains d’excursion restent vifs', tabloid: 'Secret du gagnant : fredonner aux plants à l’aube' },
  },
  clog_econ_tourism_stamp: {
    title: 'Des tampons de gare lancent des boucles',
    text: 'Tampons, {transitMode} : les petits arrêts lancent des cachets gravés, guidant les usagers de {country} vers des bourgs paisibles.',
    media: { state: 'Les carnets de tampons animent les petites haltes', market: 'Billets hors pointe et albums de poche se vendent bien', tabloid: 'En bouclant la série, un fan teste six boutiques nouilles' },
  },
  clog_dip_rail_dining: {
    title: 'L’express frontalier ouvre un wagon biculturel',
    text: 'Wagon, {transitCorridor} : un wagon-bar matinal marie pains de {country} et confitures des vergers voisins.',
    media: { state: 'L’accueil ferroviaire resserre les liens de voisinage', market: 'Taux d’occupation et ventes à bord montent légèrement', tabloid: 'Tube du trajet : tremper le biscuit dans « {civicDrink} »' },
  },
  clog_dip_maritime_regatta: {
    title: 'Une flottille d’amitié attire les foules',
    text: 'Voiles, {festival} : après la fête, maquettes de grands voiliers et marins partenaires animent les berges chez {country}.',
    media: { state: 'Les échanges nautiques cultivent l’amitié régionale', market: 'Tables de rive et kiosques souvenirs affichent le beau', tabloid: 'Les enfants demandent si la boussole trouve le goûter' },
  },
  clog_dip_canal_lantern: {
    title: 'Une vieille écluse fête sa millionième barge',
    text: 'Lanternes, {heritageGuild} : des lampions chaleureux ornent une ancienne écluse de {country} pour sa millionième péniche sans heurt.',
    media: { state: 'La voie d’eau salue un jalon moderne de fret sûr', market: 'La péniche sobre maintient des coûts unitaires nets', tabloid: 'Le millionième patron reçoit roses et « {civicDrink} »' },
  },
  clog_tech_ocean_kelp: {
    title: 'Un café sur ponton sert du pain aux algues',
    text: 'Algues, {youthTrend} : les curieux remplissent un café flottant de {country} servant une galette de laitue de mer croquante.',
    media: { state: 'Les aliments aquatiques inspirent la table urbaine', market: 'Les en-cas durables aux algues prennent un doux élan', tabloid: 'Notice : tenir à la fois son chapeau et la dernière part' },
  },
  clog_wrd_cable_map: {
    title: 'L’affiche rétro des câbles marins s’arrache',
    text: 'Affiche, {metroHub} : à la boutique science, une carte rétro des fibres reliées à {country} s’épuise avant midi.',
    media: { state: 'Les expos télécom éclairent les artères invisibles', market: 'Les tirages de musée signent de belles marges de saison', tabloid: 'Chaque photo de chat traverse donc moitié de la planète' },
  },
  clog_dis_quake_drill: {
    title: 'Des écoliers en mini-casque réussissent le test',
    text: 'Casques, {civicLandmark} : tout près, les écoliers de {country} filent sous bureau en vingt secondes, mini-casque jaune vissé.',
    media: { state: 'Les exercices scolaires ancrent les réflexes de sûreté', market: 'Les kits sécurité enfant gardent une demande régulière', tabloid: 'Deux secondes perdues pour sauver un ours en peluche' },
  },
  clog_dis_volcano_spa: {
    title: 'Les sources chaudes jugées idéales par audit',
    text: 'Thermes, {energySource} : après contrôle, les géologues notent des évents calmes chez {country} — et des bains à point.',
    media: { state: 'La veille géothermique confirme un fond volcanique calme', market: 'Les auberges thermales affichent des week-ends plus pleins', tabloid: 'Il ne manque au PDF qu’un mot : pensez aux chaussons' },
  },
  clog_dis_blizzard_plow: {
    title: 'Un jeu de mots baptise le chasse-neige',
    text: 'Lame, {transitMode} : les usagers votent en masse pour peindre un calembour givré sur le chasse-neige phare de {country}.',
    media: { state: 'Baptiser les engins stimule le lien civique d’hiver', market: 'La satisfaction des services municipaux monte un peu', tabloid: 'Les enfants acclament la lame aux vitres telles des stars' },
  },
  clog_dis_gridout_candle: {
    title: 'Une brève coupure lance une guitare au balcon',
    text: 'Bougies, {metroHub} : un îlot s’éteint quinze minutes ; les voisins de {country} allument des lampions au son d’une guitare.',
    media: { state: 'Les équipes rétablissent vite un départ local coupé', market: 'L’incident isolé laisse la charge usine intacte', tabloid: 'Au retour des réverbères, la cour entière crie « bis ! »' },
  },
  clog_dis_smog_breeze: {
    title: 'Un front frais dévoile les cimes lointaines',
    text: 'Brise, {civicLandmark} : au-dessus, un front froid balaie le ciel, révélant les crêtes lointaines aux matinaux de {country}.',
    media: { state: 'Les vents d’automne relèvent l’indice qualité de l’air', market: 'Rando légère et terrasses en hauteur en profitent', tabloid: 'Mille photos presque identiques du même ciel bleu pur' },
  },
  clog_dis_sinkhole_cone: {
    title: 'Un creux tenace rebouché avant le lever du jour',
    text: 'Bitume, {infraBottleneck} : en retrait, les équipes comblent avant l’aube un fameux creux, fin du slalom chez {country}.',
    media: { state: 'La voirie express traite vite les défauts de surface', market: 'L’entretien courant d’asphalte tient dans l’enveloppe', tabloid: 'Adieu ému au cône orange de garde depuis deux semaines' },
  },
  clog_dis_acidrain_ph: {
    title: 'Un lycée mesure la pluie la plus pure en dix ans',
    text: 'Pipettes, {climateStress} : entre deux épisodes, les lycéens chimistes de {country} relèvent la pluie la plus neutre en dix ans.',
    media: { state: 'Des normes durables améliorent la pureté des pluies', market: 'L’industrie propre récolte les applaudissements publics', tabloid: 'La prof fête ça avec deux pages bonus de titrage' },
  },
  clog_dis_asteroid_star: {
    title: 'Une pluie de météores emplit les collines',
    text: 'Météores, {festival} : foule rivale sur les crêtes de {country} avec plaids, pyjamas et gobelets ({civicDrink}).',
    media: { state: 'Les directs d’observatoire attirent les familles dehors', market: 'Plaids, thermos et petites jumelles partent vite', tabloid: 'Chaque étoile filante vaut dix vœux de lundis courts' },
  },
  clog_econ_tradewar_label: {
    title: 'On compare les étiquettes d’origine au thé',
    text: 'Origine, {civicDrink} : tasse en main, les clients matinaux de {country} comparent gaiement la provenance sous les confitures.',
    media: { state: 'Les acheteurs s’intéressent aux labels artisanaux locaux', market: 'Rayons locaux et imports gardent une concurrence calme', tabloid: '« Mis en pot au coin » écrit plus gros que le fruit' },
  },
  clog_econ_chips_wafer: {
    title: 'Une école ouvre une salle de lithographie',
    text: 'Campus, {flagshipIndustry} : avec son appui, un institut de {country} inaugure une baie puces étudiante déjà complète.',
    media: { state: 'Les écoles élargissent la pratique microélectronique', market: 'Fournisseurs de labo et liens campus se développent', tabloid: 'En combinaison blanche, on dirait de gais astronautes' },
  },
  clog_econ_housing_balcony: {
    title: 'Une coop primée pour son ombre ventilée',
    text: 'Coursive, {metroHub} : un immeuble coopératif de {country} est primé pour ses cours de vigne rafraîchissant les pièces.',
    media: { state: 'Le refroidissement passif gagne du terrain au logement', market: 'Brise-soleil sobres et maçonnerie séduisent le neuf', tabloid: 'Climatisation allumée juste deux fois de tout juillet' },
  },
  clog_econ_strike_coffee: {
    title: 'Un piquet de midi conclu autour de viennoiseries',
    text: 'Brioches, {marketHub} : aux quais, un piquet courtois de {country} prend fin quand la direction apporte des feuilletés chauds.',
    media: { state: 'Un dialogue constructif règle les horaires d’entrepôt', market: 'Une heure de pause pèse à peine sur les envois du jour', tabloid: 'Élu accord social le plus feuilleté et parfumé de l’an' },
  },
  clog_econ_tariff_cheese: {
    title: 'Une ligne douanière allège le prix des agrumes',
    text: 'Agrumes, {bureaucracyProp} : une retouche discrète réduit de deux pièces les étiquettes de fête chez les épiciers de {country}.',
    media: { state: 'Les mises à jour techniques passent sans secousse', market: 'Les agrumes d’import complètent bien les vergers locaux', tabloid: 'Seuls les codeurs paie l’ont vue, passé minuit' },
  },
  clog_econ_pension_chess: {
    title: 'Le club d’échecs du soir des aînés s’agrandit',
    text: 'Échecs, {civicLandmark} : sous les arbres, douze tables en pierre animent la ligue crépusculaire des retraités de {country}.',
    media: { state: 'Les parcs élargissent les loisirs actifs des seniors', market: 'Chaussures de marche et clubs locaux restent porteurs', tabloid: 'La règle du spectateur muet tient rarement trois coups' },
  },
  clog_pol_coup_rumor_cat: {
    title: 'Le convoi viral livrait juste les déjeuners',
    text: 'Fourgons, {mediaTrope} : bref émoi pour dix vans noirs chez {country}, vite suivi de rires — un tournage livrant « {foodRitual} ».',
    media: { state: 'La police confirme un convoi de tournage agréé', market: 'La rumeur s’éteint sans la moindre vague en bourse', tabloid: 'Le producteur remercie et glisse la date de sortie' },
  },
  clog_pol_census_surname: {
    title: 'Le palmarès des prénoms bat des records de lecture',
    text: 'Prénoms, {bureaucracyProp} : plus vif que le reste, le classement annuel des naissances devient le texte le plus lu de {country}.',
    media: { state: 'La statistique publie sa note annuelle des prénoms', market: 'Cadeaux gravés et albums jeunesse surfent vite dessus', tabloid: 'Le prénom n°1 fait tourner cinq têtes d’un seul appel' },
  },
  clog_pol_const_pocket: {
    title: 'La charte de poche perce sur les campus',
    text: 'Poche, {youthTrend} : glissée dans les sacs en toile, la fine charte nationale reliée de {country} part en retirage surprise.',
    media: { state: 'Les livrets civiques compacts séduisent les jeunes', market: 'Les presses universitaires notent un vif tirage papier', tabloid: 'Utile aussi pour caler un bureau d’amphi qui boite' },
  },
  clog_pol_amnesty_book: {
    title: 'Un atlas rendu avec quarante ans de retard',
    text: 'Atlas, {heritageGuild} : tout près, un colis kraft ramène un volume à la bibliothèque de {country}, quarante ans tard, avec mot doux.',
    media: { state: 'La semaine sans amende retrouve des dizaines d’ouvrages', market: 'Inscriptions et fréquentation du week-end grimpent', tabloid: 'Amende géante effacée contre une boîte de pastilles' },
  },
  clog_pol_monarchy_guard: {
    title: 'La fanfare d’honneur joue un pot-pourri pop',
    text: 'Fanfare, {civicLandmark} : devant le parvis, les cuivres troquent une marche raide contre des tubes de {country}, air impassible.',
    media: { state: 'La relève séduit le public par une touche musicale', market: 'Kiosques café et visites guidées sur la place s’animent', tabloid: 'Le tambour reste de marbre, sauf un clin de sourcil' },
  },
  clog_pol_coalition_tea: {
    title: 'Deux rivaux partagent un thermos sous la pluie',
    text: 'Thermos, {civicDrink} : l’averse piège deux chefs de groupe rivaux de {country} dehors, parlant sport autour d’une tasse chaude.',
    media: { state: 'Belle courtoisie parlementaire pendant une pause pluvieuse', market: 'Un ton apaisé ancre un marché obligataire serein', tabloid: 'Seul débat : infuser trois minutes ou cinq minutes' },
  },
  clog_war_skirmish_whistle: {
    title: 'Les sentinelles renvoient un ballon égaré',
    text: 'Ballon, {transitCorridor} : un volley passe la clôture ; sentinelles voisines et de {country} sourient et le renvoient au vol.',
    media: { state: 'Les postes maintiennent une entente courtoise quotidienne', market: 'Le fret frontalier tourne calmement à l’heure', tabloid: 'Le web propose d’y tendre un filet chaque dimanche' },
  },
  clog_war_worldwar_archive: {
    title: 'Le musée numérise des lettres de paix anciennes',
    text: 'Lettres, {heritageGuild} : avec des bénévoles, {country} met en ligne gratuitement des courriers d’armistice vieux d’un siècle.',
    media: { state: 'La collection de lettres de paix s’ouvre sur le web', market: 'La sauvegarde numérique reçoit un soutien universitaire', tabloid: 'Même fin sur trente lettres : gardez « {foodRitual} »' },
  },
  clog_war_blockade_cargo: {
    title: 'Les assureurs ajustent une carte de détour',
    text: 'Cartes, {exportGood} : les transitaires de {country} reçoivent deux pages actualisant les routes loin d’exercices navals.',
    media: { state: 'Le commerce diffuse un avis maritime externe de routine', market: 'Les clauses long-courrier s’ajustent légèrement', tabloid: 'Un surligneur de plus séché sur les cartes du bureau' },
  },
  clog_war_cyberwar_patch: {
    title: 'Un correctif nocturne déjoue une farce',
    text: 'Veille, {metroHub} : à 3h du matin, un admin de {country} corrige la page météo, bloquant un bandeau smiley géant farceur.',
    media: { state: 'La veille continue garde les portails civiques fluides', market: 'L’hygiène de correctifs maintient les budgets stables', tabloid: 'Deux boîtes de viennoiseries posées près de son clavier' },
  },
  clog_war_drone_race: {
    title: 'Les drones secours étudiants raflent la coupe',
    text: 'Coupe, {sportObsession} : près des trophées, des pilotes étudiants de {country} franchissent des cerceaux de fumée vers l’or.',
    media: { state: 'L’équipe campus brille au tournoi de sauvetage aérien', market: 'Batteries légères et avionique civile suivent les jeunes', tabloid: 'Le capitaine s’entraînait à suivre les libellules' },
  },
  clog_war_mercenary_audit: {
    title: 'Des badges numérotés pour les agents privés',
    text: 'Badges, {bureaucracyProp} : les nouvelles règles exigent un matricule net et vérifiable pour chaque vigile agréé de {country}.',
    media: { state: 'Les licences privées gagnent en clarté et contrôle', market: 'Les agences agréées consolident la confiance client', tabloid: 'Les vigiles apprécient le métal brillant dans le parking' },
  },
  clog_war_peacekeep_band: {
    title: 'Les médecins de retour accueillis en fanfare',
    text: 'Retour, {festival} : même chaleur sur le tarmac avec cuivres et câlins pour les casques bleus médicaux de {country}.',
    media: { state: 'Les soignants humanitaires salués pour leur mission', market: 'Un bon crédit mondial soutient les liens partenaires', tabloid: 'Le chariot bagages fait clignoter ses phares en rythme' },
  },
  clog_war_airstrike_radar: {
    title: 'Des stagiaires radar pistent un ballon fugueur',
    text: 'Ballon, {infraBottleneck} : une sonde météo détachée sert de quiz réel réussi haut la main par les recrues de {country}.',
    media: { state: 'Les élèves contrôleurs montrent un suivi aérien précis', market: 'La sûreté du ciel garde un solide rang régional', tabloid: 'Le ballon se pose tout doux sur un champ de citrouilles' },
  },
  clog_war_insurgency_radio: {
    title: 'La radio des hauteurs passe aux relais solaires',
    text: 'Relais, {energySource} : des kits solaires posés sur les crêtes isolées de {country} diffusent météo et airs folk sans parasite.',
    media: { state: 'La radio rurale gagne en résilience dans les vallées', market: 'Le matériel télécom solaire trouve un bon débouché', tabloid: 'La première dédicace retrouve aussi une chèvre perdue' },
  },
  clog_war_siege_biscuit: {
    title: 'La boulangerie défense réussit un biscuit fin',
    text: 'Biscuits, {foodRitual} : inspirée de ses épices, une ration croquante de {country} séduit désormais tous les randonneurs.',
    media: { state: 'La rotation des stocks soigne goût et nutrition', market: 'La vente rando aide à financer l’entretien des dépôts', tabloid: 'Plus gros risque : les commis qui grignotent au thé' },
  },
  clog_war_spy_pigeon: {
    title: 'La bague suspecte venait d’un club colombophile',
    text: 'Pigeon, {civicLandmark} : sur la corniche, une bague codée intrigue les gardes de {country} jusqu’à l’appel d’un club de course.',
    media: { state: 'La vérification s’achève par de joyeuses retrouvailles', market: 'Les clubs colombophiles gagnent un bref coup de projecteur', tabloid: 'Pendant l’audition, le suspect finit toute la coupelle' },
  },
  clog_war_proxy_brief: {
    title: 'Un livre blanc appelle calmement à l’apaisement',
    text: 'Prose, {bureaucracyProp} : relié de même, le rapport diplomatique de {country} prône le dialogue avec un art cité partout.',
    media: { state: 'Le livre blanc réaffirme une ligne régionale paisible', market: 'Un ton prévisible rassure les tables commerciales', tabloid: 'Note A+ des linguistes pour litote de haute volée' },
  },
  clog_war_mutiny_chef: {
    title: 'Un nouveau ragoût dope le moral de la caserne',
    text: 'Marmite, {foodRitual} : des recettes maison gagnent les cuisines militaires de {country}, rendant la file du soir plus vive que le clairon.',
    media: { state: 'La cuisine locale améliore l’esprit des garnisons', market: 'Les achats directs ferme-cantine soutiennent la région', tabloid: 'Meilleure récompense du camp : la première louche' },
  },
  clog_war_draft_boots: {
    title: 'L’intendance livre des bottes plus respirantes',
    text: 'Bottes, {heritageGuild} : l’avis des cordonniers offre des souliers légers aux recrues de {country}, coupant la note de pansements.',
    media: { state: 'Des chaussures ergonomiques soignent le confort quotidien', market: 'Tanneries locales et semelles techniques signent des lots', tabloid: 'Les anciens tâtent la semelle : cinq ans trop tard !' },
  },
  clog_war_ceasefire_bell: {
    title: 'Trois coups de cloche saluent la trêve',
    text: 'Cloches, {civicLandmark} : trois tintements paisibles à midi rappellent l’anniversaire d’une trêve tandis que {country} se recueille.',
    media: { state: 'De sobres cérémonies honorent la trêve régionale', market: 'La paix durable conforte le trafic transfrontalier', tabloid: 'Au troisième coup, les pigeons décollent en escadrille' },
  },
  clog_war_spacewar_laser: {
    title: 'Les radars affinent l’orbite d’une clé égarée',
    text: 'Clé, {sciFiTwist} : aux pupitres, les analystes de {country} suivent une vieille clé anglaise pour écarter tout satellite.',
    media: { state: 'Le catalogue orbital protège les engins actifs', market: 'Les alertes débris précises gagnent des abonnés privés', tabloid: 'L’outil supersonique surnommé « squatteur du ciel »' },
  },
  clog_dip_other_stamp: {
    title: 'Un timbre commun célèbre les grues migratrices',
    text: 'Timbre, {heritageGuild} : dessiné avec soin, un feuillet conjoint grues migratrices crée la file dès l’aube chez {country}.',
    media: { state: 'Une émission partagée honore la faune frontalière', market: 'Les feuillets philatéliques réussissent leur lancement', tabloid: 'Faute de lettres postées, tout part droit sous cadre' },
  },
  clog_dip_aid_blanket: {
    title: 'Des camions bénévoles salués chez le voisin',
    text: 'Couvertures, {transitCorridor} : des convois bénévoles partis de {country} décrochent de chauds remerciements en une voisine.',
    media: { state: 'L’entraide citoyenne confirme des liens chaleureux', market: 'La logistique caritative roule sans le moindre retard', tabloid: 'Les bennes reviennent vides, sauf de caisses de pommes' },
  },
  clog_dip_embassy_garden: {
    title: 'Les roseraies d’ambassade ouvrent au public',
    text: 'Roses, {civicDrink} : l’arôme flotte aux grilles quand les consulats de {country} ouvrent leurs jardins fleuris le week-end.',
    media: { state: 'Les jardins ouverts favorisent des échanges détendus', market: 'Pépinières locales et balades guidées en profitent', tabloid: 'Le jardinier vole la vedette aux envoyés pour les selfies' },
  },
  clog_dip_extradition_desk: {
    title: 'Les greffiers divisent par deux la paperasse',
    text: 'Apostille, {bureaucracyProp} : chaque liasse perd moitié de son poids après un accord mutuel entre greffiers de {country} et partenaires.',
    media: { state: 'Des règles notariales allégées simplifient la vie', market: 'Les frais de légalisation reculent sensiblement', tabloid: 'La balance postale s’étonne d’enveloppes si légères' },
  },
  clog_dip_bloc_plug: {
    title: 'Les voyageurs saluent des prises unifiées',
    text: 'Prises, {transitCorridor} : aux haltes, les voyageurs applaudissent l’alignement des chargeurs entre {country} et ses voisins.',
    media: { state: 'Des connecteurs harmonisés facilitent les voyages', market: 'Les fabricants adoptent un moule régional unique', tabloid: 'Le tiroir emmêlé d’adaptateurs entre dans le folklore' },
  },
  clog_dip_sports_cheer: {
    title: 'Les espoirs futsal passent sur le fil',
    text: 'Futsal, {sportObsession} : explosion de joie quand la sélection jeune de {country} égalise dans les arrêts de jeu.',
    media: { state: 'Les jeunes salués pour un beau parcours combatif', market: 'Tables nocturnes et maillots connaissent un bref pic', tabloid: 'Le gardien remercie ses réflexes et son gros déjeuner' },
  },
  clog_dip_debtswap_tree: {
    title: 'Le millionième arbre de bassin est validé',
    text: 'Pousses, {climateStress} : des versants jadis secs verdissent ; les auditeurs valident le millionième plant vert de {country}.',
    media: { state: 'Le reboisement vérifié conforte la finance verte', market: 'Les obligations vertes attirent des fonds fidèles', tabloid: 'Ruban plus haut que le tronc pour l’arbre n°1 000 000' },
  },
  clog_dip_refugee_bakery: {
    title: 'Une boulangerie métissée crée la file à l’aube',
    text: 'Fournil, {marketHub} : tout près, de nouveaux arrivants glissent des épices lointaines dans la pâte de {country}, attirant la foule.',
    media: { state: 'L’accueil aide les nouveaux habitants à entreprendre', market: 'Les étals artisanaux affichent une belle vitalité', tabloid: 'La torsade cardamome-sel disparaît chaque jour à 8h05' },
  },
  clog_dip_patent_open: {
    title: 'Une fac libère un filtre céramique à eau',
    text: 'Argile, {heritageGuild} : alliée aux pores de labo, une fac de {country} publie librement des plans de filtre à eau propre.',
    media: { state: 'La recherche publique partage un filtre peu coûteux', market: 'L’ingénierie ouverte séduit les bourses mondiales', tabloid: 'Ligne un : merci au potier du dessous pour l’argile' },
  },
  clog_dip_spyswap_chess: {
    title: 'Une poignée de main clôt l’imbroglio valise',
    text: 'Valise, {metroHub} : au terminal, une brève poignée de main clôt des mois de valises inversées entre {country} et un poste rival.',
    media: { state: 'Les équipes consulaires règlent une erreur de bagage', market: 'Voyages et négoce bilatéral suivent leur cours normal', tabloid: 'Contenu supposé : manteaux chics et deux pots de sauce' },
  },
  clog_tech_bci_music: {
    title: 'Un pilote médical aide un compositeur paralysé',
    text: 'Accords, {civicLandmark} : près des cliniques, un compositeur de {country} joue au synthé via un bandeau neuronal non invasif.',
    media: { state: 'La tech d’assistance ouvre de nouveaux horizons d’art', market: 'Les casques doux de rééducation attirent le mécénat', tabloid: 'Cinq minutes d’ovation : même le médecin-chef s’émeut' },
  },
  clog_tech_battery_bus: {
    title: 'Des bus électriques remplacent une ligne fumeuse',
    text: 'Silence, {transitMode} : des voitures électriques muettes glissent chez {country}, baissant les discussions de trottoir au murmure.',
    media: { state: 'Les bus propres réduisent bruit urbain et rejets', market: 'Chargeurs de dépôt et maintenance restent bien occupés', tabloid: 'Seul réflexe neuf : tendre l’oreille aux bus ninjas' },
  },
  clog_tech_agri_bee: {
    title: 'Des micros de ruche alertent les apiculteurs',
    text: 'Ruches, {exportGood} : près des fleurs, de fins micros détectent un changement de bourdonnement et préviennent {country} tôt.',
    media: { state: 'De petits capteurs protègent nos pollinisateurs clés', market: 'Les kits acoustiques séduisent les coops rurales', tabloid: 'Les abeilles ont désormais un bilan vocal quotidien' },
  },
  clog_tech_print3d_bench: {
    title: 'Des bancs recyclés imprimés gagnent le test',
    text: 'Bancs, {youthTrend} : des designers impriment des bancs en bouchons recyclés, battant la fonte sur une place de {country}.',
    media: { state: 'Le mobilier recyclé donne une seconde vie aux déchets', market: 'Les appels d’offres circulaires gagnent du terrain', tabloid: 'Critère clé : jamais brûlant en juillet ni gelé l’hiver' },
  },
  clog_tech_clone_orchid: {
    title: 'Une orchidée de falaise retrouve la nature',
    text: 'Orchidée, {heritageGuild} : avec des peintres botanistes, les labos de {country} replantent des centaines de fleurs rares sur roche.',
    media: { state: 'La sauvegarde ex situ renforce la biodiversité locale', market: 'Entrées de jardins botaniques et sorties éco montent', tabloid: 'Les gardes taisent la falaise même à leurs cousins' },
  },
  clog_tech_nano_window: {
    title: 'Un verre autonettoyant calme la clim d’été',
    text: 'Vitrage, {metroHub} : deux immeubles de {country} testent des vitres solaires autonettoyantes, apaisant les compteurs d’août.',
    media: { state: 'Les façades futées offrent un gain frais sans effort', market: 'La rénovation vitrée attire de nouvelles demandes', tabloid: 'Les laveurs savourent des tours allégés avec vue' },
  },
  clog_wrd_meme_sign: {
    title: 'Un panneau routier séduit par un mot d’esprit',
    text: 'Panneau, {transitCorridor} : un message clignote « ralentis, {foodRitual} t’attend », conquérant les conducteurs de {country}.',
    media: { state: 'Des slogans légers améliorent la mémoire de prudence', market: 'Les petits accrochages des fêtes reculent sur l’axe', tabloid: 'Le public réclame le même auteur pour les avis d’impôt' },
  },
  clog_wrd_timezone_watch: {
    title: 'Le beffroi sonne deux fois pour une seconde',
    text: 'Beffroi, {civicLandmark} : une goupille oubliée fait sonner midi deux fois chez {country}, offrant soixante secondes de déjeuner.',
    media: { state: 'Les horlogers achèvent vite un réglage de précision', market: 'Les horodatages électroniques restent sans accroc', tabloid: 'Les pigeons décollent, font un tour et se reposent gênés' },
  },
  clog_wrd_ghost_skate: {
    title: 'Des patineurs raniment un atrium silencieux',
    text: 'Patins, {youthTrend} : des fans louent une galerie calme de {country} pour des soirées roller-vinyle, réveillant les étals voisins.',
    media: { state: 'Les baux éphémères réchauffent les halls peu animés', market: 'Patins à roulettes et boissons voisines rebondissent', tabloid: 'Après trois rondes, le gardien achète des genouillères' },
  },
  clog_wrd_bird_crow: {
    title: 'Les corneilles troquent papiers contre cacahuètes',
    text: 'Corneilles, {marketHub} : en deux jours, une boîte apprend aux oiseaux de {country} à échanger un déchet contre deux arachides.',
    media: { state: 'Un appareil ludique encourage la propreté des parcs', market: 'Les bornes science animent les sorties du week-end', tabloid: 'Une maline a déchiré un ticket en dix petits morceaux' },
  },
  clog_wrd_ufo_lantern: {
    title: 'Un triangle lumineux dû à un club de cerfs-volants',
    text: 'Triangle, {mediaTrope} : presque un scoop OVNI avant de repérer des amateurs de {country} répétant un vol de lanternes.',
    media: { state: 'L’aviation rappelle de déclarer les vols de nuit', market: 'Cerfs-volants LED et fils lumineux partent vite en ligne', tabloid: 'Le club s’excuse — et invite tout le monde samedi 20h' },
  },
  clog_wrd_aicult_poem: {
    title: 'Une borne oracle imprime de doux haïkus',
    text: 'Haïkus, {marketHub} : une borne fantaisie délaisse les conseils secs et offre aux passants de {country} trois vers sur le repos.',
    media: { state: 'L’art numérique de rue apporte une touche apaisante', market: 'Les recettes en petites pièces restent bien orientées', tabloid: 'Un commis fatigué tire trois vers et achète des fleurs' },
  },
  clog_wrd_sleeptax_owl: {
    title: 'Des abat-jour ramènent la Voie lactée',
    text: 'Étoiles, {metroHub} : les lampadaires équipés de capots bas laissent les enfants de {country} voir la Voie lactée du jardin.',
    media: { state: 'L’éclairage dirigé concilie sûreté et ciel nocturne', market: 'Les LED bas-éblouissement se déploient en douceur', tabloid: 'Les oiseaux chanteurs retrouvent enfin leurs horaires' },
  },
  clog_wrd_emoji_plaque: {
    title: 'Un chat muet signale la voiture silence',
    text: 'Pictos, {transitMode} : les nouveaux plans posent un chat assoupi en zone calme, baissant le bruit chez {country} de huit décibels.',
    media: { state: 'Une signalétique bienveillante plaît aux voyageurs', market: 'Les pins chat silencieux s’arrachent aux guichets', tabloid: 'Plus fort que dix PV : nul n’ose réveiller un chat' },
  },
  clog_wrd_heist_key: {
    title: 'Le tableau manquant dormait derrière les manteaux',
    text: 'Tableau, {heritageGuild} : bref émoi vite dissipé quand une toile de {country} réapparaît derrière le portemanteau du conservateur.',
    media: { state: 'La galerie met à jour le registre de sa réserve', market: 'La fausse alerte comique dope les entrées du week-end', tabloid: 'Le directeur tout rouge offre « {civicDrink} » la semaine' },
  },
  clog_wrd_weather_rainbow: {
    title: 'Un double arc-en-ciel suspend le derby',
    text: 'Derby, {sportObsession} : une averse ensoleillée trace un double arc au-dessus des supporters rivaux de {country}, unis par la photo.',
    media: { state: 'Le derby s’achève dans un bel esprit sportif', market: 'Rediffusions et souvenirs de match s’animent un peu', tabloid: 'L’arbitre ajoute une minute pour « pause météo jolie »' },
  },
  clog_wrd_botstrike_roomba: {
    title: 'Un robot balayeur tourne autour du musicien',
    text: 'Valse, {civicLandmark} : cerné par le public, un balayeur autonome orbite autour d’un accordéoniste de {country} jusqu’à la fin.',
    media: { state: 'Les capteurs urbains naviguent en foule sans accroc', market: 'Chapeau du musicien et terrasses gagnent en animation', tabloid: 'On hésite : éviter les pieds ou adorer les valses ?' },
  },
  clog_wrd_moon_cake: {
    title: 'La brioche cratère fait un tabac à l’équinoxe',
    text: 'Cratères, {foodRitual} : des boulangers pressent des feuilletés en relief lunaire, épuisés dès midi dans tout {country}.',
    media: { state: 'La pâtisserie spatiale dynamise les fournils locaux', market: 'Les boîtes cadeaux dopent les ventes de quartier', tabloid: 'Grave débat : croquer la mer nord ou le bord sud ?' },
  },
  clog_wrd_vintage_tram: {
    title: 'Un tramway en bois restauré affiche complet',
    text: 'Acajou, {transitMode} : les passionnés acclament une motrice restaurée traversant {country} avec trois générations ravies.',
    media: { state: 'Les balades patrimoniales enrichissent le week-end', market: 'Les billets nostalgie partent trois semaines avant', tabloid: 'Le poinçon en laiton claque d’un son de cinéma' },
  },
  clog_wrd_bunker_cheese: {
    title: 'Un vieux tunnel affine un fromage médaillé',
    text: 'Meule, {heritageGuild} : des laiteries louent un tunnel frais désaffecté de {country} et décrochent l’or dès la première roue.',
    media: { state: 'Des galeries vides trouvent un bel essor culinaire', market: 'Fromages affinés et dégustations affichent complet', tabloid: 'Seul effet : un parfum appétissant près de la grille nord' },
  },
  clog_dis_other_rainbow: {
    title: 'Des voisins dégagent les grilles avant l’averse',
    text: 'Grilles, {climateStress} : alertés, des habitants de {country} ratissent les feuilles d’automne et gardent chaque boutique au sec.',
    media: { state: 'Les équipes de rue renforcent la tenue face aux pluies', market: 'Les rez-de-chaussée évitent de coûteux sinistres d’eau', tabloid: 'On fête les chaussettes sèches devant « {foodRitual} »' },
  },
  clog_pol_election_dog: {
    title: 'Les chiens aux bureaux de vote dominent le web',
    text: 'Chiens, {civicLandmark} : près des urnes, de sages toutous en laisse changent le scrutin de {country} en défilé joyeux.',
    media: { state: 'Les bureaux notent une participation calme et courtoise', market: 'Nœuds papillon canins et cafés à emporter montent', tabloid: 'Un corgi à casquette élu assesseur le plus serein' },
  },
  clog_pol_lobby_badge: {
    title: 'Le registre ouvert calme la buvette parlementaire',
    text: 'Buvette, {civicDrink} : les commandes chutent la semaine où le parlement de {country} publie en direct les entrées visiteurs.',
    media: { state: 'La publication du registre visiteurs tourne sans heurt', market: 'Les cabinets d’affaires publiques s’adaptent vite', tabloid: 'Seuls restent les reporters à l’abri d’une averse' },
  },
  clog_pol_surv_lens: {
    title: 'La vie privée efface d’anciennes bandes vidéo',
    text: 'Bandes, {bureaucracyProp} : paraphé, le médiateur de {country} supervise l’effacement courant de vidéos de trois ans sous les bravos.',
    media: { state: 'Les audits respectent les durées légales de rétention', market: 'Les salles serveurs libèrent un beau volume disque', tabloid: 'Les courses du matin mal coiffé sont enfin effacées' },
  },
  clog_pol_whistle_box: {
    title: 'La boîte à idées coupe quatre-vingts fax inutiles',
    text: 'Fax, {satireTitle} : même le poste s’étonne quand une boîte anonyme épargne à {country} le loyer de quatre-vingts lignes poussiéreuses.',
    media: { state: 'Les idées internes allègent les frais administratifs', market: 'De menues économies libèrent des marges civiques', tabloid: 'Le plus vieux fax n’avait confirmé qu’un calendrier' },
  },
  clog_war_navy_beacon: {
    title: 'Un phare ancien passe à la LED solaire',
    text: 'Phare, {energySource} : équipé de cellules, un repère de pierre centenaire de {country} brille plus loin en LED solaire.',
    media: { state: 'La mue verte préserve le site et allonge la portée', market: 'Les optiques solaires marines attirent les demandes', tabloid: 'Un ancien gardien sourit : plus net, moins de pétrole' },
  },
  clog_tech_gene_vault: {
    title: 'La banque de graines atteint 100 000 variétés',
    text: 'Semences, {heritageGuild} : sous les bravos des anciens, le coffre froid de {country} scelle sa cent-millième variété locale.',
    media: { state: 'Ce cap renforce la base alimentaire de long terme', market: 'Le patrimoine semencier soutient la recherche future', tabloid: 'Entrée n°100 000 : les haricots violets d’une mamie' },
  },
  clog_wrd_collapse_zine: {
    title: 'Un fanzine classe les meilleurs bancs rêveurs',
    text: 'Fanzine, {mediaTrope} : inspiré du ton, un livret agrafé note trente bancs de {country} selon le soleil et la paix.',
    media: { state: 'Les petits fanzines de quartier cultivent un humour doux', market: 'Librairies indépendantes et cafés de parc en profitent', tabloid: 'Le banc n°1 affichait vingt personnes en file dimanche' },
  },
  clog_wrd_cat_station: {
    title: 'Le chat chef de gare dort sur le portique',
    text: 'Portique, {transitMode} : les voyageurs de {country} passent sur la pointe des pieds pour ne pas réveiller un tigré sur la porte 2.',
    media: { state: 'La mascotte de gare adoucit les trajets du matin', market: 'Les cartes collector patte s’épuisent en trente minutes', tabloid: 'Salaire officiel : deux boîtes de poisson par mois' },
  },
};

export default EVENT_SKELETONS_LOGS;
