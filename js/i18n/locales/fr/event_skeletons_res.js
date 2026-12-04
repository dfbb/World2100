/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, fr).
 * Strictly uses RESOURCE_PACKS slots with gender/elision-neutral appositive framing,
 * reading naturally across all 6 tags including landlocked.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: 'Un cyclone saisonnier menace le pôle fret',
    text: 'Cyclone, {chokePoint} : de fortes rafales causent « {crisisTrigger} » entre {country} et son partenaire ({exportPartner}). Ériger des digues ou stocker en retrait ?',
    media: { state: 'Les transports activent les garde-fous tempête au fret', market: 'Béton barrière et entrepôts tampons montent en prix', tabloid: 'Selon l’adage, « {folkSaying} » — cirés même au bureau' },
    options: {
      opt_a: { label: 'Bâtir de lourdes barrières anti-crue et houle', outcome: 'Les murs renforcés encaissent les grains d’affilée ; soulagement côté {localLobby}.' },
      opt_b: { label: 'Pré-stocker le fret clé en dépôts intérieurs', outcome: 'Les rayons restent pleins à bas coût ; les navettes roulent ensuite sans relâche.' },
    },
  },
  res_dis_drought_basin: {
    title: 'Un bassin sec tend exports et robinets',
    text: 'Sécheresse, {geoFeature} : les retenues baissent depuis des mois chez {country}. Rationner l’irrigation au compteur ou bâtir des usines solaires d’eau ?',
    media: { state: 'L’office de l’eau instaure sobriété et plans de secours', market: 'Compteurs fins, recyclage et solaire eau progressent', tabloid: 'Chaque verre d’eau de lavage finit aussitôt sur les fleurs' },
    options: {
      opt_a: { label: 'Rationner l’irrigation et poser des compteurs', outcome: 'Les habitats clés restent hydratés ; grimace côté {localLobby} devant les quotas.' },
      opt_b: { label: 'Investir en recyclage et dessalement solaires', outcome: 'Les robinets chantent et la tech bondit, près d’une facture publique musclée.' },
    },
  },
  res_dis_tsunami_buoy: {
    title: 'Une secousse régionale active la veille',
    text: 'Veille, {exportPartner} : une secousse vive secoue les axes partagés avec {country} (zone : {geoFeature}). Câbler des bouées capteurs ou étendre des parcs hauts ?',
    media: { state: 'Sismologues et hydrologues partagent l’alerte en direct', market: 'Bouées d’alerte et parcs refuges reçoivent des fonds', tabloid: 'À l’exercice, un épicier et sa perruche gagnent la côte' },
    options: {
      opt_a: { label: 'Câbler des bouées capteurs sur bassins communs', outcome: 'De précieuses minutes d’alerte valent des éloges mondiaux et une belle fierté.' },
      opt_b: { label: 'Étendre des parcs verts refuges sur les hauts', outcome: 'Promenades paisibles au soleil, terrasses refuges prêtes dès la moindre alerte.' },
    },
  },
  res_dis_locust_belt: {
    title: 'Des vents chauds poussent les criquets',
    text: 'Essaims, {geoFeature} : des vigies suivent des nuées visant les récoltes de {country} et ses dépôts ({asset}). Épandage bio aérien ou bons fermiers ?',
    media: { state: 'La protection agricole coordonne l’interception des nuées', market: 'Biopesticides et grains spot s’animent légèrement', tabloid: 'Les épouvantails semblent soudain très sous-payés' },
    options: {
      opt_a: { label: 'Lancer des sorties aériennes bio ciblées', outcome: 'Les récoltes clés gagnent les silos intactes ; les haies se font discrètes un temps.' },
      opt_b: { label: 'Garantir bons fermiers et pièges écologiques', outcome: 'Producteurs solvables et sols propres ; le rendement trimestriel cède un peu.' },
    },
  },
  res_dis_oilspill_slick: {
    title: 'Un transporteur de fuel fuit sur un axe clé',
    text: 'Nappe, {chokePoint} : une avarie libère du fuel menaçant les eaux de {country} et la pêche voisine. Exiger un séquestre de dépollution ou rouvrir vite la voie ?',
    media: { state: 'Des barrages flottants encerclent d’urgence la fuite', market: 'Assurance coque et barrages absorbants progressent', tabloid: 'Même {localLobby} et bénévoles verts arpentent ensemble' },
    options: {
      opt_a: { label: 'Imposer séquestre strict de nettoyage et pause', outcome: 'Eaux claires et oiseaux sauvés forcent le respect ; les chargeurs paient le délai.' },
      opt_b: { label: 'Écrémer vite et rouvrir l’axe majeur aussitôt', outcome: 'Les péages clignent à peine ; les écologistes notent des relevés sombres.' },
    },
  },
  res_dis_dam_silt: {
    title: 'La vase des retenues freine l’hydraulique',
    text: 'Limon, {geoFeature} : des années de vase freinent les turbines chez {country}. Draguer profond pour de gros groupes ou poser des seuils modulaires au fil de l’eau ?',
    media: { state: 'Les ingénieurs comparent dragage lourd et petits seuils', market: 'Dragueurs et fabricants de micro-turbines candidatent', tabloid: 'Le sable dragué est si fin qu’on réclame un terrain volley' },
    options: {
      opt_a: { label: 'Draguer les retenues et rénover gros groupes', outcome: 'La puissance de base rugit à nouveau ; la vase surprend brièvement les poissons.' },
      opt_b: { label: 'Poser des seuils modulaires au fil de l’eau', outcome: 'Les passes à poissons ravissent et le courant se diffuse sans drame de barrage.' },
    },
  },
  res_dis_glacier_melt: {
    title: 'Le recul des neiges forme des lacs morainiques',
    text: 'Fonte, {geoFeature} : une fonte rapide creuse des lacs fragiles au-dessus des bassins de {country}. Poser des siphons déversoirs ou créer une réserve scientifique ?',
    media: { state: 'Les hydrologues surveillent les digues glaciaires', market: 'Conduites siphon et balises froides sont demandées', tabloid: 'En haut, il faut deux pierres pour tenir un bol de nouilles' },
    options: {
      opt_a: { label: 'Installer des conduites siphons contrôlées', outcome: 'Les vallées en aval soufflent sous des drains sobres et bien calculés.' },
      opt_b: { label: 'Créer une réserve internationale de recherche', outcome: 'Relevés climat de premier plan et prestige vert ; les chantiers restent loin.' },
    },
  },
  res_dis_coral_bleach: {
    title: 'Un pic d’eau chaude éprouve les récifs',
    text: 'Chauffe, {exportPartner} : des eaux tièdes blanchissent les sanctuaires liés à {country}. Suspendre les bateaux d’excursion ou financer des pépinières robustes ?',
    media: { state: 'Les vigies aquatiques lancent une alerte eau chaude', market: 'Excursions nautiques et labos marins divergent net', tabloid: 'Les guides enseignent la photo à terre : congé poissons' },
    options: {
      opt_a: { label: 'Suspendre les excursions pour reposer les fonds', outcome: 'Les colonies reprennent couleur lentement ; comptes scrutés côté {localLobby}.' },
      opt_b: { label: 'Financer des pépinières tolérantes au chaud', outcome: 'Des souches solides ancrent tourisme et récifs à un coût plus soutenu.' },
    },
  },
  res_econ_energy_grid: {
    title: 'La volatilité des ressources secoue l’énergie',
    text: 'Tarifs, {crisisTrigger} : les cours fébriles bousculent les factures usine chez {country}. Verrouiller des contrats pluriannuels ou accélérer le stockage réseau ?',
    media: { state: 'Les régulateurs cherchent des tampons face aux cours', market: 'Fournisseurs longs et batteries réseau se partagent l’offre', tabloid: 'Les patrons lisent le cours du fuel avant la météo' },
    options: {
      opt_a: { label: 'Verrouiller des contrats fixes sur plusieurs ans', outcome: 'Factures figées et coffres plus gras, mais la baisse carbone marque le pas.' },
      opt_b: { label: 'Accélérer le stockage batterie sur le réseau', outcome: 'La distribution propre lisse les pointes ; le Trésor serre la ceinture.' },
    },
  },
  res_econ_infra_corridor: {
    title: 'Un goulot ralentit les convois d’exportation',
    text: 'Bouchon, {chokePoint} : des files de camions retardent les envois de {country} vers son partenaire ({exportPartner}). Élargir la route lourde ou électrifier le rail ?',
    media: { state: 'Les transports pèsent les gains de capacité export', market: 'BTP routier et électrification ferrée montent en bourse', tabloid: 'Dans la file, des routiers cuisent des nouilles en 10 min' },
    options: {
      opt_a: { label: 'Élargir vite les voies poids lourds routières', outcome: 'Les convois filent et dopent le produit — avec plus de poussière et de gaz.' },
      opt_b: { label: 'Électrifier une ligne dédiée au fret ferré', outcome: 'Un train discret remplace cent camions proprement après une mise plus lourde.' },
    },
  },
  res_econ_port_automation: {
    title: 'La cour à conteneurs tourne à saturation',
    text: 'Portiques, {asset} : les grues tournent au maximum chez {country}. Déployer des portiques nocturnes automatisés ou embaucher une seconde équipe syndiquée ?',
    media: { state: 'L’autorité étudie débit du terminal et effectifs', market: 'Logiciels de grue et opérateurs grimpent vivement', tabloid: 'Les anciens jurent qu’un robot n’entend pas un câble las' },
    options: {
      opt_a: { label: 'Automatiser les portiques rapides de nuit', outcome: 'Les records de boîtes tombent dès la nuit ; des banderoles fleurissent au portail.' },
      opt_b: { label: 'Embaucher et former une seconde équipe de nuit', outcome: 'De bons salaires stables réjouissent les quartiers à un rythme plus serein.' },
    },
  },
  res_econ_fund_reserve: {
    title: 'Le fonds souverain franchit un cap majeur',
    text: 'Épargne, {asset} : la réserve souveraine de {country} passe un seuil phare. Placer à l’étranger en indices mondiaux ou moderniser les écoles publiques au pays ?',
    media: { state: 'Le fonds rapporte des gains disciplinés et équilibrés', market: 'Les gérants saluent des règles d’épargne prudentes', tabloid: 'On cite « {folkSaying} », mais les écoles veulent la clim' },
    options: {
      opt_a: { label: 'Placer dehors en fonds indiciels diversifiés', outcome: 'Les intérêts composent sous les éloges, paraissant un peu lointains au pays.' },
      opt_b: { label: 'Affecter les gains aux écoles et aux labos', outcome: 'Des ailes de science ravissent les familles ; les gérants regrettent le coupon.' },
    },
  },
  res_econ_mining_royalty: {
    title: 'Un filon profond de minerais critiques trouvé',
    text: 'Filon, {geoFeature} : les forages touchent un riche gisement chez {country}. Mettre vite la concession aux enchères ou exiger une usine de raffinage locale ?',
    media: { state: 'Le bureau géologique valide essais et règles vertes', market: 'Mineurs mondiaux et raffineurs préparent leurs offres', tabloid: 'Quelques heures après, les motels du coin prennent +10 %' },
    options: {
      opt_a: { label: 'Adjuger vite les droits d’extraction bruts', outcome: 'De gros bonus remplissent vite le Trésor ; les puristes pleurent l’export brut.' },
      opt_b: { label: 'Exiger la construction d’une raffinerie locale', outcome: 'Des emplois qualifiés s’ancrent après des engagements initiaux plus lourds.', originTitle: 'Raffinage local : {geoFeature}' },
    },
  },
  res_econ_harvest_silo: {
    title: 'Une récolte record déborde des silos',
    text: 'Moisson, {geoFeature} : des pluies clémentes livrent un record encombrant {country}. Autoriser vite les exports spot ou agrandir les silos tampons froids ?',
    media: { state: 'Agriculture et négoce gèrent un flux record de grains', market: 'Permis spot et constructeurs de silos froids en vue', tabloid: 'Même les remorques de tracteur débordent de sacs dorés' },
    options: {
      opt_a: { label: 'Autoriser de vives expéditions spot export', outcome: 'Les devises affluent en caisse tandis que les prix locaux restent fermes.' },
      opt_b: { label: 'Agrandir silos tampons et chaîne du froid', outcome: 'Les rayons de soudure restent abordables après une dépense modérée.' },
    },
  },
  res_econ_tourism_cap: {
    title: 'Les foules estivales saturent les sentiers',
    text: 'Sentiers, {geoFeature} : l’élan viral submerge {country} et oppose {localLobby} aux associations vertes. Fixer un quota éco-permis ou ouvrir des accueils boutique ?',
    media: { state: 'Le tourisme étudie un plafond sur les sites fragiles', market: 'Gîtes de charme et guides agréés suivent les quotas', tabloid: 'Deux heures de file au sommet pour 15 secondes de selfie' },
    options: {
      opt_a: { label: 'Appliquer un quota quotidien d’éco-permis', outcome: 'Chants d’oiseaux et prestige reviennent vite ; les boutiques tintent plus doux.' },
      opt_b: { label: 'Ouvrir des terminaux touristiques élargis', outcome: 'Recettes et impôts bondissent ; les balayeurs de sentier doublent leurs tours.' },
    },
  },
  res_dip_border_rail_gauge: {
    title: 'Les voisins proposent un rail frontalier uni',
    text: 'Transit, {chokePoint} : chaque transfert mange une demi-journée ; les voisins proposent à {country} un écartement unique. Co-financer la ligne directe ou garder les cours ?',
    media: { state: 'Une commission étudie l’unification des voies ferrées', market: 'Aciéristes rail et transitaires régionaux montent', tabloid: 'Les vendeurs de thé redoutent la fin des arrêts goûter' },
    options: {
      opt_a: { label: 'Co-financer un rail électrique direct unifié', outcome: 'Le fret file droit vers le partenaire ({exportPartner}) ; les faucons tiquent.' },
      opt_b: { label: 'Garder les cours manuelles de transbordement', outcome: 'Emplois de manutention et sûreté tiennent ; les chargeurs regardent leur montre.' },
    },
  },
  res_dip_maritime_eez: {
    title: 'Un banc de pêche partagé attire des flottes',
    text: 'Pêche, {exportPartner} : sur les eaux partagées liées à {country}, des chalutiers lointains frôlent la ligne. Signer un quota commun ou renforcer les balises ?',
    media: { state: 'Diplomatie et pêches rappellent les règles régionales', market: 'Quotas et balises de suivi aquatique suscitent l’intérêt', tabloid: 'Les poissons ne lisent pas les frontières en pointillés' },
    options: {
      opt_a: { label: 'Signer un traité multilatéral de quotas', outcome: 'Les stocks se refont sous de chauds éloges ; les faucons voulaient plus dur.' },
      opt_b: { label: 'Étendre vedettes communes et balises de suivi', outcome: 'Le braconnage recule sous les bravos ; les envoyés échangent des notes sèches.' },
    },
  },
  res_dip_canal_toll: {
    title: 'Les basses eaux freinent la voie partagée',
    text: 'Écluses, {chokePoint} : le bas débit accumule les convois passant {country} vers le partenaire ({exportPartner}). Adjuger des créneaux express ou file égale ?',
    media: { state: 'La régie adapte les créneaux aux basses eaux saisonnières', market: 'Créneaux express et indices de fret montent légèrement', tabloid: 'Le capitaine n°80 a le temps de repeindre toute sa coque' },
    options: {
      opt_a: { label: 'Mettre aux enchères des créneaux prioritaires', outcome: 'Le Trésor encaisse de beaux péages ; les petits partenaires écrivent sec.' },
      opt_b: { label: 'Garantir une file égale premier arrivé servi', outcome: 'La confiance diplomatique brille ; les comptables regardent avec nostalgie.' },
    },
  },
  res_tech_ocean_city_deck: {
    title: 'Une plateforme flottante attire des fonds',
    text: 'Ponton, {era3Dream} : des porteurs invitent {country} à tester un module flottant sur eaux liées ({geoFeature}). En faire un labo marin ou une enclave franche ?',
    media: { state: 'Le génie évalue un projet de plateforme modulaire', market: 'Pontons composites et fonds de zone spéciale s’animent', tabloid: 'Question clé : la soupe tangue-t-elle les mardis venteux ?' },
    options: {
      opt_a: { label: 'Accueillir un labo ouvert algues et écologie', outcome: 'Percées publiées et éloges verts affluent des laboratoires du monde entier.' },
      opt_b: { label: 'Ouvrir une enclave franche agile de négoce', outcome: 'Capitaux et contrats affluent vite ; les villes guettent la rivalité fiscale.' },
    },
  },
  res_wrd_cable_shark: {
    title: 'Une fibre sous-marine effleurée par un poisson',
    text: 'Fibre, {exportPartner} : une liaison externe vers {country} hoquette après qu’une ancre et un poisson ont frôlé la gaine. Double boucle blindée ou bouées ?',
    media: { state: 'Les opérateurs basculent en douceur vers les secours', market: 'Navires câbliers blindés et bouées sonar en hausse', tabloid: 'Les joueurs jurent que le poisson a mordu la mise à jour' },
    options: {
      opt_a: { label: 'Poser une lourde double boucle de secours', outcome: 'Liaisons blindées contre les accrocs, confortant le créneau ({globalNiche}).' },
      opt_b: { label: 'Déployer des bouées radio d’alerte instantanée', outcome: 'Toute ancre qui dérive alerte avant même d’effleurer la moindre fibre.' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: 'Des bénévoles dégagent les pare-feu secs',
    text: 'Pare-feu, {chokePoint} : des bénévoles débroussaillent de nettes tranchées le week-end sous les klaxons reconnaissants du fret de {country}.',
    media: { state: 'Le débroussaillage saisonnier s’achève dans les temps', market: 'Les axes ressources affichent une meilleure sûreté', tabloid: 'Paniers-repas si bons que le canton voisin s’est inscrit' },
  },
  rlog_war_arms_depot: {
    title: 'Des mâts radar modernes équipent l’axe',
    text: 'Balises, {megaproject} : des inspecteurs activent d’élégants mâts météo et logistiques affinant le routage continu chez {country}.',
    media: { state: 'Les corridors clés bouclent leur mise à jour capteurs', market: 'Le suivi affiné rassure les assureurs fret long-courrier', tabloid: 'Les feux rouges clignotants servent de repère aux routiers' },
  },
  rlog_dip_treaty_water: {
    title: 'Le pacte de partage passe une revue sereine',
    text: 'Accord, {exportPartner} : les commis de {country} bouclent la revue annuelle de partage en un après-midi calme sans jamais hausser le ton.',
    media: { state: 'Le protocole annuel ressources passe son contrôle', market: 'Des règles prévisibles rassurent les chargeurs voisins', tabloid: 'Le thé dessert a duré vingt minutes de plus que la séance' },
  },
  rlog_dip_expo_craft: {
    title: 'Un pavillon expose notre géographie locale',
    text: 'Vitrine, {globalNiche} : le pavillon de {country} attire la foule avec carottes minières, bouchées et maquette (thème : {geoFeature}).',
    media: { state: 'Le salon met en avant géographie et produits phares', market: 'Des acheteurs étrangers réservent des visites de site', tabloid: 'Les petits trains fret captivent petits et grands 30 min' },
  },
  rlog_tech_bio_algae: {
    title: 'Un bio-bassin mue la saumure en engrais',
    text: 'Algues, {asset} : tout près, un bassin vert vif change la saumure minérale de {country} en engrais agricole propre grâce à des algues robustes.',
    media: { state: 'Le bassin pilote prouve le réemploi des saumures', market: 'Les engrais verts séduisent les coops agricoles locales', tabloid: 'Tel un matcha glacé géant : pancarte « ne pas boire »' },
  },
  rlog_tech_solar_micro: {
    title: 'Un camp isolé troque le diesel pour le solaire',
    text: 'Solaire, {geoFeature} : un camp de relevé de {country} remplace ses groupes diesel bruyants par des trackers silencieux, ramenant les grillons.',
    media: { state: 'Le solaire hors réseau coupe les convois de fuel', market: 'Les sites isolés réduisent carbone et transport cher', tabloid: 'Le cuisinier rit : la poêle qui grésille s’entend au loin' },
  },
  rlog_dis_oilspill_drill: {
    title: 'Un exercice barrage réussi en dix-huit minutes',
    text: 'Exercice, {chokePoint} : à l’aube, un test surprise voit les équipes de {country} tendre un barrage flottant serré en dix-huit minutes net.',
    media: { state: 'Les équipes antipollution réussissent l’audit surprise', market: 'Une bonne préparation calme les réserves de risque', tabloid: 'Les flotteurs orange dessinent un sourire qui intrigue' },
  },
  rlog_dis_dam_gauge: {
    title: 'La fonte printanière touche la cote idéale',
    text: 'Cote, {geoFeature} : une fonte douce remplit les retenues de {country} pile sur le trait d’école dont rêvent les ingénieurs tout l’hiver.',
    media: { state: 'Un apport printanier équilibré soutient l’hydraulique', market: 'La production propre amortit les pointes d’été en gros', tabloid: 'Aiguille si fixe qu’on vérifie qu’elle n’est pas collée' },
  },
  rlog_wrd_cable_ping: {
    title: 'Latence réduite de 14 ms après redémarrage',
    text: 'Ping, {globalNiche} : les serveurs de {country} fêtent 14 ms gagnées après relance d’un répéteur vers le partenaire ({exportPartner}).',
    media: { state: 'L’entretien courant affine les temps de réponse réseau', market: 'Cloud collaboratif et compensation gagnent en vitesse', tabloid: 'L’esport perd sa dernière excuse accusant les requins' },
  },
  rlog_dis_locust_watch: {
    title: 'Le vent de nuit épargne nos grandes cultures',
    text: 'Repérage, {geoFeature} : les avions vigies confirment qu’une bascule de vent nocturne a détourné les criquets loin des fermes de {country}.',
    media: { state: 'Les vigies confirment des terres intactes en région', market: 'Les prévisions stables apaisent les contrats céréales', tabloid: 'Les fermiers rient : « {folkSaying} » joue enfin pour eux' },
  },
  rlog_dis_coral_spawn: {
    title: 'Des plongeurs filment la ponte des récifs',
    text: 'Ponte, {exportPartner} : depuis les sanctuaires communs, les plongeurs de {country} envoient des images de ponte rose telle une neige vive.',
    media: { state: 'Les suivis notent une belle reproduction corallienne', market: 'Les droits documentaires suscitent de vives offres', tabloid: 'Sourires si larges sous le masque que les bulles chantent' },
  },
  rlog_dip_canal_pilot: {
    title: 'Les pilotes d’écluse signent un mois sans accroc',
    text: 'Pilotes, {chokePoint} : trente jours impeccables pour le trafic de {country}, zéro retard et zéro rayure sur la peinture des coques.',
    media: { state: 'Un cadencement précis dope le corridor de fret clé', market: 'Des droits réguliers renforcent l’équilibre trimestriel', tabloid: 'Prix de l’équipe : un fanion et une caisse de sablés' },
  },
  rlog_tech_ocean_buoy: {
    title: 'Une barge hydrolienne ouvre son pont',
    text: 'Prototype, {era3Dream} : une barge test à courant ouvre ses ponts chez {country} pour laisser les écoliers voir briller les turbines.',
    media: { state: 'La barge énergétique attire de nombreux élèves curieux', market: 'La R&D hydrolienne gagne des partenariats universitaires', tabloid: 'Un écolier demande un modèle baignoire pour sa lampe' },
  },
  rlog_dis_typhoon_kite: {
    title: 'Rafales sur navettes : rayons déjà pleins',
    text: 'Grain, {crisisTrigger} : un coup de vent met en pause les navettes ({chokePoint}), mais les épiciers de {country} avaient déjà tout garni.',
    media: { state: 'Les stocks tampons maintiennent l’offre sous les grains', market: 'La chaîne froide anticipée évite les pics de prix', tabloid: 'Les acheteurs pressés repartent juste avec deux oignons' },
  },
  rlog_dis_drought_cistern: {
    title: 'Une prime remplit des milliers de citernes',
    text: 'Citernes, {localLobby} : appuyée par les mairies, une prime permet à une averse franche de remplir des milliers de cuves chez {country}.',
    media: { state: 'Les primes eau de pluie dégagent de nettes économies', market: 'Cuves domestiques et filtres simples se vendent bien', tabloid: 'Les tomates de balcon prennent soudain de grands airs' },
  },
  rlog_dis_tsunami_siren: {
    title: 'L’exercice sirène bouclé en trois minutes',
    text: 'Sirène, {geoFeature} : lors du test annuel, les habitants de {country} gagnent calmement les points hauts en trois minutes chrono.',
    media: { state: 'L’exercice annuel affiche une réponse rapide et sereine', market: 'De solides notes de préparation soutiennent le civisme', tabloid: 'Fin d’alerte : la colline vire vite en goûter improvisé' },
  },
  rlog_dis_glacier_sensor: {
    title: 'Un capteur d’altitude passe tout l’hiver',
    text: 'Capteur, {megaproject} : plus haut, une sonde alpine autonome brave les tempêtes d’hiver et livre à {country} des relevés albédo parfaits.',
    media: { state: 'Les jauges autonomes affinent les prévisions d’eau', market: 'La télémétrie grand froid valide une conception robuste', tabloid: 'Le chat du labo offre quarante applaudissements au boîtier' },
  },
  rlog_dip_maritime_chart: {
    title: 'Un relevé conjoint met à jour les cartes',
    text: 'Cartes, {exportPartner} : avec les hydrographes voisins, {country} boucle des sondages neufs et remet aux pilotes des cartes limpides.',
    media: { state: 'Des cartes partagées assurent un passage régional sûr', market: 'Des sondages précis tempèrent les risques d’incident', tabloid: 'Même une vieille ancre perdue il y a 50 ans est cartée' },
  },
  rlog_econ_mining_assay: {
    title: 'Une vente de carottes rapporte un joli bonus',
    text: 'Archives, {asset} : une enchère cataloguée d’anciennes analyses de roche offre au Trésor de {country} un excédent inattendu.',
    media: { state: 'Des archives géologiques triées créent de la valeur', market: 'Les prospecteurs achètent pour éviter de forer en vain', tabloid: 'Au coup de marteau, le vieil archiviste rayonne en star' },
  },
  rlog_econ_tourism_guide: {
    title: 'Un magazine salue un sentier discret',
    text: 'Balade, {geoFeature} : un chemin de pierre paisible entre dans une sélection d’automne, poussant les haltes de {country} à stocker des fruits.',
    media: { state: 'Un sentier sobre récolte une belle revue internationale', market: 'Maisons d’hôtes et guides locaux affichent plein emploi', tabloid: 'Les habitants doutent qu’un trésor caché le reste longtemps' },
  },
};

export default EVENT_SKELETONS_RES;
