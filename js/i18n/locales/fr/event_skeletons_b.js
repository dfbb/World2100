/**
 * Culture choice event skeletons B (60 keys, fr).
 * Appositive/colon openings place a distinctive culture slot inside the first 16 chars
 * with gender/elision-neutral framing.
 */
export const EVENT_SKELETONS_B = {
  war_proxy_aid: {
    title: 'Les troubles voisins divisent les lobbies',
    text: 'Lobbies, {civicLandmark} : des camps rivaux pressent {country} sur des troubles frontaliers. Envoyer des trousses médicales neutres ou former une milice locale ?',
    media: { state: 'La diplomatie prône calme et secours médical neutre', market: 'Pansements et sécurité frontalière reçoivent des offres', tabloid: 'Au salon de thé, on trace des flèches avec des cuillères' },
    options: {
      opt_a: { label: 'Envoyer trousses médicales neutres et soignants', outcome: 'Le prestige humanitaire grimpe partout ; les faucons regrettent un faible levier.' },
      opt_b: { label: 'Financer et former une milice frontalière amie', outcome: 'Le tampon durcit vite tandis que nos envoyés s’épongent le front en conférence.' },
    },
  },
  war_mutiny_rations: {
    title: 'Une garnison proteste contre les rations',
    text: 'Rations, {foodRitual} : pendant que la ville se régale, un camp isolé de {country} s’assoit contre pain rassis et solde tardive. Auditer les fournisseurs ou muter le chef ?',
    media: { state: 'L’intendance ouvre un examen complet des vivres du camp', market: 'Les marchés de cantine militaire passent sous contrôle', tabloid: 'Un biscuit brandi claque aussi fort qu’un marteau en bois' },
    options: {
      opt_a: { label: 'Payer les arriérés et auditer les fournisseurs', outcome: 'Ragoût chaud et saluts nets reviennent ; deux prestataires bien placés filent.' },
      opt_b: { label: 'Muter discrètement le chef de la garnison', outcome: 'Le Trésor épargne l’audit et les bruits cessent, mais la soupe reste claire.' },
    },
  },
  war_draft_lottery: {
    title: 'Le génie militaire manque de recrues',
    text: 'Recrues, {youthTrend} : en plein essor, peu de diplômés postulent au génie de {country}. Créer une filière civile tech ou hausser nettement les soldes pros ?',
    media: { state: 'Le personnel débat de voies modernes de recrutement', market: 'Les jeunes ingénieurs arbitrent entre État et privé', tabloid: 'L’affiche vante plus le débit fibre que le pas cadencé' },
    options: {
      opt_a: { label: 'Ouvrir un service civique et technique dédié', outcome: 'Les scientifiques comblent les vides ; les libertariens froncent le sourcil.' },
      opt_b: { label: 'Relever fortement les primes des spécialistes', outcome: 'Des recrues qualifiées font la queue dehors ; le Trésor grimace fort.' },
    },
  },
  war_ceasefire_monitor: {
    title: 'Une trêve régionale cherche des vigies',
    text: 'Trêve, {civicDrink} : sur la table repose une requête invitant {country} à vérifier l’accalmie. Accueillir les pourparlers ou envoyer des radars neutres ?',
    media: { state: 'Les envoyés saluent l’offre de suivi de la trêve', market: 'Hôtels de congrès et location radar sont sollicités', tabloid: 'Le protocole mesure au millimètre l’écart des deux chaises' },
    options: {
      opt_a: { label: 'Accueillir les pourparlers de paix au pays', outcome: 'Le prestige médiateur rayonne ; la circulation cède la place quatre jours.' },
      opt_b: { label: 'Dépêcher des équipes radar neutres de suivi', outcome: 'Des relevés limpides rassurent chaque camp et affûtent le métier des équipes.' },
    },
  },
  war_spacewar_debris: {
    title: 'Un tir antisatellite sème l’effroi en orbite',
    text: 'Débris, {sciFiTwist} : près des couloirs prévus, un essai étranger disperse des éclats au-dessus de {country}. Porter un traité d’interdiction ou blinder nos satellites ?',
    media: { state: 'Les coupoles suivent les nouveaux éclats en orbite basse', market: 'Assurance spatiale et alliages blindés progressent', tabloid: 'Les vœux du soir devront filtrer les boulons en titane' },
    options: {
      opt_a: { label: 'Porter un traité d’interdiction orbitale', outcome: 'Ovation des labos mondiaux ; les généraux notent qu’un traité n’arrête aucun écrou.' },
      opt_b: { label: 'Blinder et manœuvrer nos satellites clés', outcome: 'Les liaisons tiennent bon tandis que le budget spatial atteint la vitesse de fuite.' },
    },
  },
  dip_summit_hosting: {
    title: 'Le sommet régional tourne chez nous',
    text: 'Sommet, {metroHub} : les drapeaux attendent alors que {country} préside le tour annuel. Inaugurer des trams verts neufs ou tenir un forum sobre en visio ?',
    media: { state: 'La diplomatie boucle l’accueil du sommet régional', market: 'Hôtellerie et transport bas carbone visent les contrats', tabloid: 'Les habitants prient que le cortège évite leur boulangerie' },
    options: {
      opt_a: { label: 'Inaugurer salles et tramways verts neufs', outcome: 'La presse salue le rail fluide — et les usagers gardent les rames flambant neuves.' },
      opt_b: { label: 'Tenir un sommet économe en téléconférence', outcome: 'Des millions sauvés sur tapis rouge, mais deux envoyés oublient leur micro.' },
    },
  },
  dip_sanction_waiver: {
    title: 'Des sanctions tierces bloquent nos pièces',
    text: 'Vannes, {flagshipIndustry} : des chaînes calent quand des sanctions tierces retardent des caisses pour {country}. Demander une dérogation ou passer au local ?',
    media: { state: 'Le commerce évoque l’impact collatéral des sanctions', market: 'Les fabricants locaux de vannes gagnent du terrain', tabloid: 'Les tourneurs jurent pouvoir sculpter le laiton à midi' },
    options: {
      opt_a: { label: 'Déposer une demande officielle de dérogation', outcome: 'Les caisses passent vite et les ateliers tournent ; les souverainistes râlent.' },
      opt_b: { label: 'Financer le basculement vers des ateliers locaux', outcome: 'Les pièces locales s’ajustent dès l’hiver — plus chères au départ, plus sûres ensuite.' },
    },
  },
  dip_banter_mascot: {
    title: 'Une pub voisine s’attribue notre plat phare',
    text: 'Recette, {foodRitual} : un spot touristique voisin le présente en invention exclusive, stupéfiant {country}. Lancer un concours culinaire ou envoyer une note glacée ?',
    media: { state: 'Le tourisme invite à goûter la version locale originale', market: 'Épices export et cantines profitent d’un buzz joyeux', tabloid: 'Poste « {satireTitle} » : jury goût, deux tailles en plus' },
    options: {
      opt_a: { label: 'Proposer un tournoi culinaire amical conjoint', outcome: 'Les deux foules rient et réservent en masse ; l’épice secrète reste mystérieuse.' },
      opt_b: { label: 'Envoyer une protestation protocolaire glaciale', outcome: 'Les puristes saluent l’honneur ; le voisin répond par un guide de sauce poli.' },
    },
  },
  dip_other_sistercity: {
    title: 'Les maires proposent vingt jumelages',
    text: 'Jumelage, {festival} : après les banquets, les maires déposent vingt pactes chez {country}. Financer des bourses étudiantes ou cibler les chambres de commerce ?',
    media: { state: 'Les échanges municipaux tissent des liens variés', market: 'Voyages scolaires et chambres export sondent les paires', tabloid: 'Cadeaux favoris : clés dorées et calendriers muraux' },
    options: {
      opt_a: { label: 'Financer des bourses d’échange étudiantes', outcome: 'Les campus vibrent de labos communs et d’amitiés bâties pour des décennies.' },
      opt_b: { label: 'Centrer les pactes sur le négoce concret', outcome: 'Les bons de commande ravissent les marchands, avec moins de plaques poétiques.' },
    },
  },
  dip_treaty_river: {
    title: 'Le pacte de bassin arrive à échéance',
    text: 'Fleuve, {climateStress} : les débits frontaliers oscillent quand {country} renégocie le traité d’eau. Signer des compteurs contraignants ou des bilans souples ?',
    media: { state: 'La commission fluviale ouvre les débats décennaux', market: 'Hydroélectricité et irrigants surveillent les cotes', tabloid: 'Pour les pêcheurs, tout poisson franchissant est touriste' },
    options: {
      opt_a: { label: 'Signer un pacte à compteurs en temps réel', outcome: 'Zones humides prospères et envoyés ravis ; les barrages d’été ont moins de marge.' },
      opt_b: { label: 'Préférer des bilans ministériels saisonniers', outcome: 'Les turbines locales gardent les mains libres ; la presse voisine s’agace.' },
    },
  },
  dip_visa_waiver: {
    title: 'Les nomades font grimper les loyers prisés',
    text: 'Visas, {marketHub} : les cafés se remplissent d’écrans pendant que les loyers montent chez {country}. Ouvrir une dispense mutuelle de 90 jours ou un timbre civique ?',
    media: { state: 'Les frontières dosent accueil fluide et logement local', market: 'Locations courtes et bistrots affichent de belles ventes', tabloid: '« Léger ajustement de loyer » se dit en trois langues' },
    options: {
      opt_a: { label: 'Ouvrir une dispense mutuelle de 90 jours', outcome: 'Dépenses et sympathie mondiale bondissent ; les locataires locaux serrent les dents.' },
      opt_b: { label: 'Prélever un timbre civique d’infrastructure', outcome: 'Les caisses transport gonflent ; les voyageurs économes comparent d’autres vols.' },
    },
  },
  dip_aid_corridor: {
    title: 'Un séisme bloque l’aide vers notre voisin',
    text: 'Secours, {transitCorridor} : un séisme fissure les routes voisines alors que les dépôts de {country} sont pleins. Pont aérien lourd ou trains sans droits de douane ?',
    media: { state: 'Les dépôts mobilisent une aide rapide après séisme', market: 'Tentes d’urgence et sillons rail passent en priorité', tabloid: 'Les bénévoles chargent couvertures et « {civicDrink} »' },
    options: {
      opt_a: { label: 'Déployer une équipe lourde par pont aérien', outcome: 'Des secours éclairs gagnent une gratitude durable ; la note kérosène pique.' },
      opt_b: { label: 'Ouvrir un rail humanitaire 24h/24 sans taxe', outcome: 'Bois et céréales roulent en continu, réchauffant durablement les échanges.' },
    },
  },
  dip_embassy_lease: {
    title: 'Le loyer des ambassades double à l’étranger',
    text: 'Baux, {bureaucracyProp} : les quittances d’ambassade stupéfient {country} face aux loyers flambants. Partager une chancellerie régionale ou acheter une villa historique ?',
    media: { state: 'Les affaires étrangères revoient le parc immobilier', market: 'Les baux de prestige passent devant le comité budget', tabloid: 'Risque d’un salon partagé : mêler deux plateaux apéro' },
    options: {
      opt_a: { label: 'Partager une chancellerie régionale commune', outcome: 'Économies annuelles et chauffage réduits séduisent ; les puristes pleurent le portail.' },
      opt_b: { label: 'Acquérir une villa historique en pleine propriété', outcome: 'Le drapeau flotte avec allure sur la pierre ; le budget annuel maigrit net.' },
    },
  },
  dip_extradition_case: {
    title: 'Un financier fugitif réclame l’asile local',
    text: 'Asile, {civicLandmark} : près des cours, les caméras cernent un suspect étranger de fraude chez {country}. Laisser juger les magistrats ou négocier un retour d’avoirs ?',
    media: { state: 'Justice et diplomatie jurent respect strict des traités', market: 'La réputation de conformité passe un examen attentif', tabloid: 'La défense débarque avec assez de valises pour l’hiver' },
    options: {
      opt_a: { label: 'Laisser trancher des juges indépendants', outcome: 'Le crédit judiciaire rayonne ; certains échanges commerciaux refroidissent un temps.' },
      opt_b: { label: 'Négocier transfert et retour bilatéral d’avoirs', outcome: 'Le Trésor récupère une belle part ; les professeurs de droit tapent du poing.' },
    },
  },
  dip_climate_pact_pledge: {
    title: 'L’accord climat passe en phase de contrôle',
    text: 'Climat, {energySource} : les nouveaux relevés arrivent sur la table mondiale devant {country}. Accepter un cap zéro net plus raide ou une fenêtre de compensation ?',
    media: { state: 'La délégation dépose son inventaire carbone actualisé', market: 'Crédits carbone et gros exportateurs oscillent aux projets', tabloid: 'En manteau de laine sous la clim pour parler chaleur' },
    options: {
      opt_a: { label: 'Signer un calendrier zéro net plus ambitieux', outcome: 'La crédibilité verte s’envole ; les vieilles usines chiffrent leur mue.' },
      opt_b: { label: 'Demander une fenêtre de compensation externe', outcome: 'Les ateliers gardent leurs marges ; les jeunes lèvent des horloges géantes.' },
    },
  },
  dip_trade_bloc_rules: {
    title: 'L’union douanière unifie les étiquettes',
    text: 'Normes, {exportGood} : les cartons changent de visage avec la fusion des labels du bloc de {country}. Adopter les normes communes ou garder des exceptions locales ?',
    media: { state: 'L’agence consulte les producteurs sur les règles unies', market: 'Les chargeurs saluent le passage à contrôle unique', tabloid: 'Côté {heritageGuild}, huit polices tiennent-elles en pot ?' },
    options: {
      opt_a: { label: 'Adopter pleinement les normes régionales', outcome: 'Les camions filent aux postes et l’export grimpe ; les ateliers réimpriment.' },
      opt_b: { label: 'Conserver des exceptions pour produits anciens', outcome: 'Les boîtes gardent leur charme ; les gros exportateurs impriment en double.' },
    },
  },
  dip_culture_expo_pavilion: {
    title: 'L’Expo mondiale attend notre pavillon',
    text: 'Expo, {heritageGuild} : maîtres d’art et architectes soumettent deux plans à {country}. Un dôme cinétique éblouissant ou un pavillon bois modulaire réutilisable ?',
    media: { state: 'Le jury examine les projets finalistes du pavillon', market: 'Bois d’ingénierie et façades mobiles se disputent l’appel', tabloid: 'Le public hésite : dôme futuriste ou panier vapeur ?' },
    options: {
      opt_a: { label: 'Commander un dôme artistique cinétique audacieux', outcome: 'Trois heures de file volent la vedette ; la note de démontage glace le bureau.' },
      opt_b: { label: 'Bâtir une halle modulaire en bois réutilisable', outcome: 'Rapatriée en bibliothèque de quartier — sobre, verte et très aimée.' },
    },
  },
  dip_sports_bid_games: {
    title: 'Les inspecteurs des Jeux continentaux arrivent',
    text: 'Jeux, {sportObsession} : porté par l’élan, {country} présente deux dossiers aux inspecteurs. Accueillir seul avec rail neuf ou co-organiser entre trois villes ?',
    media: { state: 'Le comité escorte les inspecteurs sur les sites', market: 'Rail et chantiers de stades flambent brièvement', tabloid: 'La mascotte plaît : ses oreilles rappellent nos brioches' },
    options: {
      opt_a: { label: 'Accueillir seul avec nouvelles lignes de rail', outcome: 'Les tribunes rugissent de fierté ; les coupons de dette tombent quatre ans après.', originTitle: 'Dette rail Jeux continentaux' },
      opt_b: { label: 'Co-organiser à trois avec sites déjà bâtis', outcome: 'Des Jeux sobres, verts et solvables salués partout, sans monopole médiatique.' },
    },
  },
  dip_debt_swap_forest: {
    title: 'Des créanciers offrent un troc dette-forêt',
    text: 'Forêts, {climateStress} : les créanciers proposent un marché à {country}. Sanctionner des réserves boisées durables contre allègement ou refinancer classiquement ?',
    media: { state: 'Finances et écologie étudient le troc dette-nature', market: 'Les écarts souverains se calment durant les échanges', tabloid: 'Les chênes devraient porter un badge « dette payée »' },
    options: {
      opt_a: { label: 'Protéger des réserves pour réduire la dette', outcome: 'La dette fond près de bois vivants ; les lobbies miniers ruminent en silence.' },
      opt_b: { label: 'Refinancer par obligations souveraines classiques', outcome: 'Autonomie foncière intacte et liquidités fluides ; les écologistes soupirent.' },
    },
  },
  dip_refugee_work: {
    title: 'Des familles déplacées arrivent au poste',
    text: 'Accueil, {transitCorridor} : aux postes, des familles fuyant un conflit sollicitent {country}. Délivrer vite des permis de travail ou cogérer des camps avec l’UN ?',
    media: { state: 'Les équipes humanitaires enregistrent en ordre au poste', market: 'Fermes et cuisines en manque de bras suivent les permis', tabloid: 'Soupe chaude au portail pendant que les enfants jouent' },
    options: {
      opt_a: { label: 'Délivrer vite des permis de travail temporaires', outcome: 'Les postes vacants se comblent sous les bravos ; certains quartiers s’inquiètent.' },
      opt_b: { label: 'Cogérer des camps de transit avec l’aide UN', outcome: 'Une logistique calme allège le budget ; les associations prônent plus de liberté.' },
    },
  },
  dip_patent_waiver: {
    title: 'Un brevet médical vital passe en justice',
    text: 'Brevet, {flagshipIndustry} : cliniques et détenteurs s’opposent sur le prix d’un remède chez {country}. Autoriser des génériques ou négocier un achat groupé régional ?',
    media: { state: 'Santé et négoce dosent accès aux soins et brevets', market: 'Génériqueurs et géants pharma oscillent fortement', tabloid: 'Un comprimé plus petit qu’un grain, au prix du lingot' },
    options: {
      opt_a: { label: 'Autoriser des génériques locaux abordables', outcome: 'Les prix plongent et la santé grimpe ; les chambres étrangères protestent.' },
      opt_b: { label: 'Former un groupement régional d’achat à rabais', outcome: 'Belles remises dans le strict cadre des traités, plus lourdes pour le Trésor.' },
    },
  },
  dip_spy_swap_bridge: {
    title: 'Un journaliste détenu lié au dossier d’un envoyé',
    text: 'Échange, {bureaucracyProp} : une preuve discrète relie un reporter de {country} détenu dehors à un envoyé arrêté. Troc discret ou procès public complet ?',
    media: { state: 'La diplomatie réaffirme son appui consulaire actif', market: 'Vols commerciaux et échanges restent sans accroc', tabloid: 'Les téléobjectifs bordent déjà un pont brumeux à l’aube' },
    options: {
      opt_a: {
        label: 'User de PC pour conclure un échange discret',
        outcome: 'Le reporter retrouve les siens ; les partisans de la ligne dure grincent des dents.',
        fallbackOutcome: 'Un levier mince grippe les pourparlers, étirant des semaines d’attente gênée.',
      },
      opt_b: { label: 'Tenir un procès public complet en appel', outcome: 'La procédure reste irréprochable au pays ; les familles vivent une attente tendue.' },
    },
  },
  tech_ai_robot_office: {
    title: 'Des commis IA visent les dossiers en 3 secondes',
    text: 'Automate, {bureaucracyProp} : les permis courants sont validés en trois secondes chez {country}. Lever une petite taxe reconversion ou libérer sans impôt ?',
    media: { state: 'Travail et tech évaluent l’essor de l’IA au bureau', market: 'Logiciels de flux et écoles de reconversion montent', tabloid: 'Le bot tamponne « pris note » même sur les blagues' },
    options: {
      opt_a: { label: 'Lever un petit fonds de reconversion IA', outcome: 'Les agents gagnent des passerelles calmes ; les géants tech jugent cela pesant.' },
      opt_b: { label: 'Laisser déployer les logiciels sans taxe', outcome: 'Débit et produit bondissent ; les syndicats garent leurs thermos devant le hall.' },
    },
  },
  tech_fusion_pilot: {
    title: 'Un tokamak compact cherche un site pilote',
    text: 'Fusion, {energySource} : les équipes s’animent alors qu’une startup courtise {country} pour un réacteur test. Garantir le raccordement ou prendre une part modeste ?',
    media: { state: 'L’académie étudie le dossier du réacteur compact', market: 'Aimants supraconducteurs et alliages ont le vent en poupe', tabloid: 'Les physiciens jurent que ce n’est plus dans cinquante ans' },
    options: {
      opt_a: { label: 'Garantir le raccordement réseau sur site local', outcome: 'Les grands labos accourent ; les Finances scrutent une facture de seize lignes.', originTitle: 'Part réseau fusion compacte' },
      opt_b: { label: 'Prendre une part prudente dans le consortium', outcome: 'Brevets partagés pour un risque doux, salués d’un hochement calme en chambre.' },
    },
  },
  tech_space_cubesat: {
    title: 'Un club étudiant bâtit un cubesat agricole',
    text: 'Cubesat, {youthTrend} : des étudiants de {country} câblent un satellite boîte à chaussures. Financer un pas de tir national ou réserver un vol partagé ?',
    media: { state: 'Le micro-satellite réussit ses essais radio et thermiques', market: 'Vols partagés et imagerie agricole gagnent des adeptes', tabloid: 'Autocollant « {civicDrink} » caché sous un panneau solaire' },
    options: {
      opt_a: { label: 'Financer un petit pas de tir national', outcome: 'Le rugissement soulève la fierté ; les factures béton et écologie enflent.' },
      opt_b: { label: 'Réserver une place sobre en vol partagé', outcome: 'Cartes fines livrées en quelques mois, avec de quoi bâtir dix autres cubes.' },
    },
  },
  tech_other_opensource: {
    title: 'Les licences logicielles scolaires doublent',
    text: 'Licences, {bureaucracyProp} : les renouvellements secouent le budget des écoles de {country}. Migrer les classes vers le logiciel libre ou reconduire le contrat privé ?',
    media: { state: 'L’éducation compare suites libres et licences privées', market: 'Les coops locales du libre guettent les marchés publics', tabloid: 'Vraie peur des profs : que le proviseur perde Enregistrer' },
    options: {
      opt_a: { label: 'Migrer les écoles vers des suites libres', outcome: 'Économies et vraie débrouille informatique après deux semaines mouvementées.' },
      opt_b: { label: 'Garder le contrat de support commercial', outcome: 'Rentrée d’un calme parfait pendant que les chèques de licence filent dehors.' },
    },
  },
  tech_quantum_vault: {
    title: 'Les banques préparent le post-quantique',
    text: 'Chiffre, {metroHub} : les ingénieurs avertissent que le cryptage bancaire de {country} vieillit. Bâtir un labo photonique national ou adopter les normes ISO ouvertes ?',
    media: { state: 'Le conseil cyber trace la bascule post-quantique', market: 'Les modules matériels sûrs multiplient les commandes', tabloid: 'Le client demande si un mot de passe oublié coûte 3 fiches' },
    options: {
      opt_a: { label: 'Bâtir un labo national de chiffrement photonique', outcome: 'Brevets souverains musclent tech et défense, au prix d’une note labo salée.' },
      opt_b: { label: 'Adopter les standards ouverts internationaux', outcome: 'Les rails transfrontaliers basculent vite, à bas coût et sans aucun drame.' },
    },
  },
  tech_biotech_lab: {
    title: 'Une enzyme digère les déchets plastiques',
    text: 'Enzyme, {marketHub} : les emballages ont un rival quand un labo offre des enzymes à {country}. Autoriser un essai rapide en usine ou cinq ans d’examen sûreté ?',
    media: { state: 'Le comité biosécurité étudie l’essai enzymatique', market: 'Les startups emballage circulaire attirent le capital', tabloid: 'Consigne : ne pas renverser le pot sur ses sandales' },
    options: {
      opt_a: { label: 'Approuver un essai encadré rapide sur site', outcome: 'Les tas de déchets fondent vite sous l’œil vigilant des vigies près des puits.' },
      opt_b: { label: 'Exiger cinq années complètes d’étude sûreté', outcome: 'La confiance éthique tient bon ; les fondateurs blanchissent devant les tampons.' },
    },
  },
  tech_bci_license: {
    title: 'Des bandeaux neuronaux près des examens',
    text: 'Bandeaux, {youthTrend} : des capteurs de concentration inquiètent les campus de {country}. Les bannir à l’école ou financer des essais médicaux d’accessibilité ?',
    media: { state: 'Santé et éducation encadrent les objets neuronaux', market: 'La rééducation assistée suit les règles d’agrément', tabloid: 'Onde cérébrale dominante : « qu’est-ce qu’on mange ? »' },
    options: {
      opt_a: { label: 'Interdire les bandeaux non médicaux à l’école', outcome: 'Parents et surveillants soufflent ; les boutiques les rebaptisent détente.' },
      opt_b: {
        label: 'Financer des essais médicaux encadrés',
        outcome: 'Percées parole et mobilité saluées, assorties de strictes règles vie privée.',
        fallbackOutcome: 'Une capacité labo modeste réduit le plan à un petit pilote clinique.',
      },
    },
  },
  tech_gene_seed: {
    title: 'Un grain ancien rendu résistant au mildiou',
    text: 'Grains, {foodRitual} : la céréale phare cédait au mildiou avant une percée chez {country}. Ouvrir une banque de semences libre ou défendre la lignée bio pure ?',
    media: { state: 'L’agronomie consulte les fermiers sur le grain protégé', market: 'Biotech semencière et labels bio suivent chacun leur voie', tabloid: 'À l’aveugle, les chefs jurent que seule compte la cuisson' },
    options: {
      opt_a: { label: 'Ouvrir une banque publique libre de droits', outcome: 'Rendements stables et silos pleins ; les puristes du bio export protestent.' },
      opt_b: { label: 'Certifier une lignée ancienne purement bio', outcome: 'Les rayons de luxe paient prix d’or ; les récoltes d’orage restent plus serrées.' },
    },
  },
  tech_longevity_clinic: {
    title: 'Les cliniques anti-âge attirent les aînés',
    text: 'Cellules, {festival} : aux dîners, les aînés échangent sur les cliniques ouvrant chez {country}. Couvrir les bases en soin public ou taxer des pôles privés ?',
    media: { state: 'La santé examine les preuves des cures de longévité', market: 'Cliniques anti-âge et séjours bien-être font le plein', tabloid: 'Les actuaires retraites servent plus fort : {civicDrink}' },
    options: {
      opt_a: { label: 'Prendre en charge les soins de base au public', outcome: 'La vie en bonne santé progresse sous les vivats ; le budget santé fond vite.' },
      opt_b: { label: 'Agréer et taxer des cliniques privées de cure', outcome: 'Tourisme médical et recettes affluent au cœur de vifs débats d’équité.' },
    },
  },
  tech_solar_rooftop: {
    title: 'Le solaire de midi dépasse les câbles',
    text: 'Midi, {energySource} : les toits solaires saturent les lignes à la pointe chez {country}. Garder de généreux tarifs de rachat ou miser sur de grands parcs ?',
    media: { state: 'Le réseau ajuste solaire diffus et lignes maîtresses', market: 'Onduleurs maison et grands parcs solaires divergent', tabloid: 'Chacun vante le toit qui paie son « {foodRitual} »' },
    options: {
      opt_a: { label: 'Maintenir un rachat généreux sur toitures', outcome: 'Les foyers deviennent joyeux micro-producteurs ; les opérateurs sautent le repas.' },
      opt_b: { label: 'Basculer l’aide vers de grands parcs solaires', outcome: 'Le courant de gros chute pour l’usine ; les chèques de toit deviennent plus fins.' },
    },
  },
  tech_battery_swap: {
    title: 'Les scooters électriques bouchent les trottoirs',
    text: 'Bornes, {transitMode} : près des sorties, les câbles de scooters encombrent {country}. Imposer des armoires d’échange unifiées ou subventionner des bornes rapides ?',
    media: { state: 'La ville normalise les baies de charge deux-roues', market: 'Armoires d’échange et chargeurs rivalisent sur le marché', tabloid: 'Les livreurs changent la batterie en trente secondes net' },
    options: {
      opt_a: { label: 'Imposer des armoires d’échange normalisées', outcome: 'Les rallonges de couloir disparaissent ; les marques fermées grognent.' },
      opt_b: { label: 'Subventionner des bornes rapides sur trottoir', outcome: 'Tous les modèles prospèrent ; trouver une prise en pointe devient sportif.' },
    },
  },
  tech_hyperloop_tube: {
    title: 'Un tube sous vide propose un tronçon test',
    text: 'Tube, {transitCorridor} : des ingénieurs offrent à {country} un démonstrateur à vide partiel. Appuyer la piste capsule futuriste ou moderniser les trains de nuit ?',
    media: { state: 'Les experts étudient le dossier de tube très rapide', market: 'Acier sous vide et matériel rail classique s’opposent', tabloid: 'Le chariot « {civicDrink} » décolle-t-il en croisière ?' },
    options: {
      opt_a: { label: 'Soutenir le démonstrateur maglev sous vide', outcome: 'La une mondiale applaudit et les brevets pleuvent ; les horaires restent hardis.' },
      opt_b: { label: 'Moderniser des trains-couchettes fiables', outcome: 'On arrive reposé en centre-ville à petit prix ; les fans voulaient des capsules.' },
    },
  },
  tech_agri_vertical: {
    title: 'Les hangars vides attirent les fermes verticales',
    text: 'Hangars, {metroHub} : en lisière, des projets hydroponiques demandent des aides à {country}. Financer des tours maraîchères ou réparer les canaux ruraux ?',
    media: { state: 'L’agriculture associe essais urbains et eau rurale', market: 'Lampes horticoles et goutte-à-goutte attirent les offres', tabloid: 'Les laitues violettes brillent comme un bar à salade OVNI' },
    options: {
      opt_a: { label: 'Subventionner des tours de culture verticales', outcome: 'Verdure croquante sans pesticide en dix minutes ; la vallée cille un peu.' },
      opt_b: { label: 'Investir droit dans les canaux goutte-à-goutte', outcome: 'Les champs passent la sécheresse avec aisance ; les hangars patientent un an.' },
    },
  },
  tech_cybersec_bounty: {
    title: 'Un étudiant signale une faille du site fiscal',
    text: 'Faille, {youthTrend} : sur un forum, un étudiant prévient poliment {country} d’un bogue fiscal. Ouvrir des primes officielles ou engager un géant défense cyber ?',
    media: { state: 'Le fisc corrige la faille sans aucune fuite de données', market: 'Les tests participatifs gagnent du crédit face au privé', tabloid: 'En note : prière d’adoucir la couleur d’un bouton criard' },
    options: {
      opt_a: { label: 'Lancer un fonds légal de primes aux bogues', outcome: 'Des passionnés veillent aux portes à bas coût ; les puristes veulent l’uniforme.' },
      opt_b: { label: 'Mandater une firme souveraine de cyberdéfense', outcome: 'Des audits éclatants sous protocole strict, suivis d’une longue file de zéros.' },
    },
  },
  tech_satnet_dish: {
    title: 'Le haut débit orbital atteint les collines',
    text: 'Antennes, {infraBottleneck} : plus loin, les bourgs isolés de {country} captent enfin l’orbite basse. Autoriser les paraboles directes ou exiger des relais locaux ?',
    media: { state: 'Les télécoms rédigent les licences satellite grand public', market: 'Télémédecine et kits scolaires ruraux trouvent preneur', tabloid: 'Des bergers diffusent aussitôt leurs moutons en HD' },
    options: {
      opt_a: { label: 'Autoriser les paraboles directes chez l’habitant', outcome: 'Les montagnes sautent en ligne avec joie ; les régulateurs scrutent le trafic.' },
      opt_b: { label: 'Imposer le transit par des stations au sol', outcome: 'Contrôle et secours restent solides, mais la mise en route glisse de quelques mois.' },
    },
  },
  tech_printer3d_homes: {
    title: 'Des imprimantes béton lèvent un toit en 48h',
    text: 'Béton, {heritageGuild} : devant des anciens de {country}, un bras imprime une maison en deux jours. Homologuer ces lotissements ou soutenir les apprentis maçons ?',
    media: { state: 'Les inspecteurs testent la charge des murs imprimés', market: 'Robotique BTP et mortiers spéciaux montent en bourse', tabloid: 'Les murs striés rappellent tant un glaçage qu’on salive' },
    options: {
      opt_a: { label: 'Homologuer vite ces quartiers imprimés', outcome: 'Des maisons abordables poussent en flèche ; les vieilles truelles protestent.' },
      opt_b: { label: 'Soutenir l’apprentissage des métiers du bâti', outcome: 'Savoir-faire séculaires et salaires dignes vivent ; les listes d’attente restent.' },
    },
  },
  tech_clone_livestock: {
    title: 'Une biobanque veut cloner une race rare',
    text: 'Troupeau, {heritageGuild} : une race bovine locale s’éclaircit chez {country}. Préserver la lignée par clonage ou protéger de vastes corridors de pâture sauvage ?',
    media: { state: 'Le comité génétique examine deux voies de sauvegarde', market: 'Cliniques bio et éco-pâturage nourrissent le débat', tabloid: 'Comment nommer douze veaux qui semblent photocopiés ?' },
    options: {
      opt_a: { label: 'Sauvegarder la lignée locale par clonage', outcome: 'Les traits rares repartent vite et net ; les anciens regrettent l’élan sauvage.' },
      opt_b: { label: 'Protéger des corridors naturels de pâturage', outcome: 'Des prairies entières refleurissent tandis que le cheptel croît patiemment.' },
    },
  },
  tech_nanotech_coat: {
    title: 'Une peinture auto-réparante double les ponts',
    text: 'Vernis, {infraBottleneck} : sur les travées, on propose à {country} une nano-peinture activée par la pluie. Enduire tout de suite ou étudier d’abord le ruissellement ?',
    media: { state: 'Le labo matériaux teste la tenue du revêtement nano', market: 'Nano-enduits et entretien de ponts attirent les offres', tabloid: 'Les conducteurs réclament déjà la bombe anti-rayures' },
    options: {
      opt_a: { label: 'Revêtir dès maintenant les grands ponts', outcome: 'Les fermetures fondent et le fret vole ; les écologistes remplissent des flacons.' },
      opt_b: { label: 'Mener d’abord des études sol sur plusieurs ans', outcome: 'Un feu vert rigoureux est applaudi ; la vieille peinture grise fait un tour de plus.' },
    },
  },
  tech_terraform_dust: {
    title: 'Un pacte propose un essai de brume albédo',
    text: 'Brume, {climateStress} : l’aléa persistant en fin de siècle, des envoyés invitent {country} à un essai. Pulvériser du sel en altitude ou restaurer les tourbières ?',
    media: { state: 'Le forum compare réflexion solaire et puits tourbiers', market: 'Restauration humide et capteurs d’air sont sollicités', tabloid: 'Ciels pâles : les rendez-vous étoiles vont au planétarium' },
    options: {
      opt_a: { label: 'Rejoindre l’essai de brume salée en altitude', outcome: 'Les mesures réduisent les pics chauds ; les sceptiques se méfient du ciel retouché.' },
      opt_b: { label: 'Investir massivement dans les tourbières', outcome: 'Carbone fixé sans risque et retour des grues apaisent les esprits en douceur.' },
    },
  },
  wrd_collapse_panic: {
    title: 'Un pamphlet satirique vide les rayons papier',
    text: 'Panique, {marketHub} : plus un rouleau à midi après qu’une parodie catastrophiste a trompé {country}. Filmer en direct les entrepôts pleins ou rationner les paniers ?',
    media: { state: 'Le commerce confirme d’amples stocks de papier courant', market: 'Papeteries et réassorts enregistrent un bref pic', tabloid: 'Un foyer empile trois cents rouleaux en fort de salon' },
    options: {
      opt_a: { label: 'En rire avec une visite d’entrepôt en direct', outcome: 'Le rire dégonfle vite la panique avec confiance — malgré deux jours de file.' },
      opt_b: { label: 'Limiter chaque foyer à deux paquets maximum', outcome: 'Rayons impeccables en quelques heures ; les libertariens lèvent les yeux au ciel.' },
    },
  },
  wrd_interstellar_beacon: {
    title: 'Une antenne capte un bip rythmé lointain',
    text: 'Signal, {sciFiTwist} : sur les relais, un métronome radio sidère les astronomes de {country}. Répondre par une liste folk joyeuse ou tenir un silence strict ?',
    media: { state: 'Les observatoires recoupent une balise radio régulière', market: 'Télescopes amateurs et classiques SF sont dévalisés', tabloid: 'Et si les aliens voulaient un rappel de « {festival} » ?' },
    options: {
      opt_a: { label: 'Renvoyer un salut musical folk en réponse', outcome: 'Un geste poétique ravit la planète ; la sécurité reste éveillée toute la nuit.' },
      opt_b: { label: 'Maintenir une écoute silencieuse disciplinée', outcome: 'La défense souffle calmement ; les poètes pleurent une occasion cosmique.' },
    },
  },
  wrd_pandemic_cough: {
    title: 'Une vague d’éternuements domine les débats',
    text: 'Rhume, {transitMode} : les éternuements en écho agitent les soirées télé de {country}. Poster des tests rapides gratuits ou allonger les gardes de nuit en clinique ?',
    media: { state: 'La santé confirme une hausse respiratoire saisonnière', market: 'Tests rapides, pastilles et tisanes tournent fort', tabloid: 'Se racler la gorge en ascenseur libère vite l’espace' },
    options: {
      opt_a: { label: 'Envoyer largement des autotests gratuits', outcome: 'Des tests sereins apaisent la peur ; les facteurs se forgent des mollets d’acier.' },
      opt_b: { label: 'Financer des gardes nocturnes en pharmacie', outcome: 'L’attente courte capte tôt les cas rudes et consolide la santé publique.' },
    },
  },
  wrd_other_roundabout: {
    title: 'Un architecte livre un giratoire triple spirale',
    text: 'Spirale, {infraBottleneck} : un rond-point en bretzel égare les conducteurs de {country} sur trois tours. Garder l’icône avec panneaux ou refaire un carrefour simple ?',
    media: { state: 'L’urbanisme recueille l’avis sur le nœud en spirale', market: 'Cafés photo et ampoules de clignotant font un carton', tabloid: 'Un taxi dépose au point de départ et obtient cinq étoiles' },
    options: {
      opt_a: { label: 'Garder le repère avec de grands panneaux nets', outcome: 'Les cartes postales cartonnent et on filme d’en haut ; les camions rampent.' },
      opt_b: { label: 'Bitumer un carrefour droit sans détour', outcome: 'Les trajets accélèrent aussitôt ; les cabinets d’archi tiennent une veillée ironique.' },
    },
  },
  wrd_cat_mayor_veto: {
    title: 'Un matou errant gagne la mairie par bulletin',
    text: 'Matou, {civicLandmark} : loin de la capitale, un chat tigré remporte le vote d’une station de {country}. Lui remettre un collier d’honneur ou invoquer la clause bipède ?',
    media: { state: 'La commission confirme que l’équipe gère les actes', market: 'Cartes félines et billets de train week-end triplent', tabloid: 'Le maire élu bâille et semble valider plus de siestes' },
    options: {
      opt_a: { label: 'Offrir une écharpe-collier de velours d’honneur', outcome: 'Sourires mondiaux et hôtels pleins ; les juristes rigides froncent les sourcils.' },
      opt_b: { label: 'Appliquer strictement la règle des deux jambes', outcome: 'Les statuts restent solennels et intacts ; le matou lèche calmement sa patte.' },
    },
  },
  wrd_meme_law_bill: {
    title: 'Les jeunes réclament un droit à la parodie',
    text: 'Parodie, {mediaTrope} : des remixes espiègles attirent des lettres d’avocats chez {country}. Inscrire une exception satire dans la loi ou garder la licence stricte ?',
    media: { state: 'La chambre examine satire et adaptation équitable', market: 'Catalogues classiques et créateurs indépendants divergent', tabloid: 'Douze nouvelles affiches parodiques avant la suspension' },
    options: {
      opt_a: { label: 'Inscrire un bouclier clair de satire libre', outcome: 'L’humour de rue fleurit sous les vivats ; les grands studios froncent le front.' },
      opt_b: { label: 'Maintenir des licences commerciales strictes', outcome: 'Les comptes de droits brillent ; les blagues de ville arrivent un temps plus tard.' },
    },
  },
  wrd_time_zone_shift: {
    title: 'Un lobby propose un décalage de 30 minutes',
    text: 'Fuseau, {metroHub} : les courtiers demandent à {country} d’avancer l’horloge d’une demi-heure vers les grandes bourses, tandis que les foyers tiennent au midi solaire.',
    media: { state: 'Les ministères jaugent l’effet d’un saut de 30 minutes', market: 'Les salles saluent un meilleur chevauchement mondial', tabloid: 'Les coqs précisent qu’ils chanteront toujours à l’aube' },
    options: {
      opt_a: { label: 'Décaler l’horloge de 30 minutes sur les places', outcome: 'Les traders dînent plus tôt ; les parents bâillent dans la pénombre du matin.' },
      opt_b: { label: 'Garder l’horloge ancrée sur le midi solaire', outcome: 'Le sommeil reste heureux et sobre ; les courtiers portent deux cadrans.' },
    },
  },
  wrd_ghost_city_film: {
    title: 'Une banlieue à moitié vide cherche une suite',
    text: 'Tours, {transitCorridor} : à côté, des tours spéculatives neuves restent calmes le soir chez {country}. Les changer en studios cinéma ou en ateliers d’artistes gratuits ?',
    media: { state: 'La région explore des usages créatifs pour ces tours', market: 'Équipes de tournage et bourses d’art visitent les lieux', tabloid: 'Les poursuites cinéma n’attendent jamais au feu rouge' },
    options: {
      opt_a: { label: 'Convertir les tours en grands studios cinéma', outcome: 'Tournages et traiteurs réveillent tout le quartier sur les écrans du monde.' },
      opt_b: { label: 'Offrir des lofts sans loyer aux artistes', outcome: 'Musique et peinture emplissent les halls avec chaleur, pour un rendement plus lent.' },
    },
  },
  wrd_bird_war_orchard: {
    title: 'Des nuées d’oiseaux dupent les épouvantails',
    text: 'Nuées, {exportGood} : les vergers de {country} cèdent aux migrateurs hardis qui volent même les chapeaux. Planter des haies de baies leurres ou engager des fauconniers ?',
    media: { state: 'L’agriculture promeut des parades douces aux vergers', market: 'Les prévisions fruitières frémissent aux migrations', tabloid: 'Deux meneurs photographiés en réunion sur un chapeau' },
    options: {
      opt_a: { label: 'Planter des bandes de baies leurres en bordure', outcome: 'Les oiseaux rassasiés épargnent la récolte sous les bravos écologiques.' },
      opt_b: { label: 'Engager des fauconniers agréés en patrouille', outcome: 'Les caisses débordent sous des piqués nets ; les clubs nature soupirent.' },
    },
  },
  wrd_ufo_hearing_tape: {
    title: 'Un retraité montre une vidéo floue du ciel',
    text: 'Soucoupe, {mediaTrope} : un clip radar granuleux d’un retraité tourne en boucle chez {country}. Déclassifier toutes les archives du ciel ou lancer des conférences ?',
    media: { state: 'Les physiciens lient la plupart des cas à la réfraction', market: 'Guides d’astronomie et cafés SF doublent leurs ventes', tabloid: 'En zoom 8×, on jurerait un ballon métallique en fuite' },
    options: {
      opt_a: { label: 'Déclassifier anciens journaux civils et radar', outcome: 'La transparence charme — zéro alien, mais deux drôles de pannes anciennes.' },
      opt_b: { label: 'Parrainer des conférences d’astrophysique', outcome: 'La culture optique grimpe vite ; les forums mystère boudent un court moment.' },
    },
  },
  wrd_ai_cult_shrine: {
    title: 'Un kiosque bot-conseil crée des files',
    text: 'Oracle, {youthTrend} : une cabine imprime des conseils de vie par chatbot chez {country}. L’inscrire comme club culturel ou taxer les pourboires numériques ?',
    media: { state: 'La mairie examine le statut des bornes interactives', market: 'Bornes tactiles et pourboires QR tournent rondement', tabloid: 'Démissionner lundi ? Le bot dit : vérifie ton loyer' },
    options: {
      opt_a: { label: 'Enregistrer la cabine en club culturel léger', outcome: 'Les jeunes saluent l’humour tolérant ; les anciens secouent la tête.' },
      opt_b: { label: 'Taxer les pourboires comme activité marchande', outcome: 'Le Trésor apprécie des recettes nettes ; des reçus QR officiels sortent vite.' },
    },
  },
  wrd_sleep_tax_curfew: {
    title: 'Un rapport sur l’insomnie secoue l’économie',
    text: 'Néons, {metroHub} : les enseignes brillent toute la nuit tandis que l’insomnie pèse sur {country}. Éteindre les néons à minuit ou aider des cocons de sieste ?',
    media: { state: 'L’enquête pointe manque de sommeil et halo lumineux', market: 'Rideaux occultants, camomille et cocons sieste grimpent', tabloid: 'L’insomnie vient moins du néon que de « {mediaTrope} »' },
    options: {
      opt_a: { label: 'Éteindre les panneaux lumineux tard la nuit', outcome: 'Les étoiles reviennent et la facture baisse ; les agences pub font la moue.' },
      opt_b: { label: 'Subventionner des cocons de sieste au bureau', outcome: 'Les bâillements de 15h fondent ; les fabricants locaux exportent à vive allure.' },
    },
  },
  wrd_emoji_script_form: {
    title: 'La douane teste des fiches en pictogrammes',
    text: 'Cartes, {bureaucracyProp} : les formulaires denses perdent les voyageurs vers {country}. Adopter des pictogrammes universels ou financer la calligraphie classique ?',
    media: { state: 'Les postes testent des repères visuels plus fluides', market: 'Facilité d’accueil et arts graphiques gagnent du soutien', tabloid: 'Pomme barrée comprise ; piment lu comme cracheur de feu' },
    options: {
      opt_a: { label: 'Déployer des pictogrammes aux points d’entrée', outcome: 'Les files fondent de moitié sous les bravos ; les linguistes soupirent doucement.' },
      opt_b: { label: 'Garder le texte classique et aider la calligraphie', outcome: 'La fierté culturelle rayonne ; les bénévoles traducteurs marchent des kilomètres.' },
    },
  },
  wrd_museum_heist_replica: {
    title: 'Un farceur troque une réplique contre un gâteau',
    text: 'Gâteau, {civicLandmark} : près du site, une réplique de couronne de {country} devient pâtisserie tandis que l’original reste au coffre. Capteurs neufs ou festival ?',
    media: { state: 'La police confirme que le joyau vrai reste sous clé', market: 'Alarmes et pâtisseries locales affichent des records', tabloid: 'Une fourmi curieuse a repéré le glaçage avant la ronde' },
    options: {
      opt_a: { label: 'Poser des alarmes infrarouges renforcées', outcome: 'Sécurité hermétique — sonnant même quand un papillon de nuit traverse.' },
      opt_b: { label: 'Transformer la farce en festival du mystère', outcome: 'Billets et gâteaux-couronnes s’arrachent ; les conservateurs cachent un sourire.' },
    },
  },
  wrd_weather_machine_rain: {
    title: 'Un avion propose de sécher la grande parade',
    text: 'Averse, {festival} : la météo prévoit des pluies de week-end chez {country}. Ensemencer les nuages pour défiler au sec ou laisser tomber l’eau naturelle ?',
    media: { state: 'La météo pèse les règles d’action sur les nuages', market: 'Traiteurs de parade et vendeurs de parapluies s’opposent', tabloid: 'Fax voisin : merci d’épargner notre linge qui sèche' },
    options: {
      opt_a: { label: 'Ensemencer les nuages pour garder le sec', outcome: 'Ciel clair, avenues pleines et caisses vives ; les hydrologues prennent note.' },
      opt_b: { label: 'Laisser pleuvoir et distribuer des ponchos', outcome: 'Les cultures boivent sous les bravos verts ; les danseurs éclaboussent ravis.' },
    },
  },
  wrd_robot_strike_cafe: {
    title: 'Un bras barista imprime une grève comique',
    text: 'Barista, {civicDrink} : en servant, un bras robot bogue chez {country} et réclame « bain d’huile dominical ». Corriger le code et primer ou signer une charte drôle ?',
    media: { state: 'Le parc tech y voit un clin d’œil caché de codeur', market: 'Maintenance café-robot et curieux dopent la caisse', tabloid: 'Longue file juste pour admirer le bras croiser ses axes' },
    options: {
      opt_a: { label: 'Corriger le logiciel et primer les techniciens', outcome: 'Le service soyeux reprend au soulagement du patron ; les farceurs filent tôt.' },
      opt_b: { label: 'Publier une charte de café pleine d’esprit', outcome: 'La presse mondiale sourit ; les juristes rappellent qu’un bras n’a pas de retraite.' },
    },
  },
  wrd_moon_land_deed: {
    title: 'Des titres lunaires fantaisie saturent les étals',
    text: 'Lune, {youthTrend} : en tête des achats, des « actes d’un arpent lunaire » dorés chez {country}. Les taxer comme souvenirs ou interdire toute promesse trompeuse ?',
    media: { state: 'Le droit spatial interdit toute propriété privée céleste', market: 'Les imprimeurs de parchemins signent une belle saison', tabloid: 'Impossible d’y aller, mais zéro charge de copropriété' },
    options: {
      opt_a: { label: 'Étiqueter souvenir et lever un droit de timbre', outcome: 'Le Trésor empoche un timbre net ; les juristes spatiaux haussent l’épaule.' },
      opt_b: { label: 'Interdire net les faux titres fonciers lunaires', outcome: 'Clarté et respect des traités progressent ; les boutiques vendent des noms d’étoiles.' },
    },
  },
  wrd_vintage_vinyl_boom: {
    title: 'Cassettes et clapets vident les greniers',
    text: 'Rétro, {marketHub} : les platines cassettes doublent de prix chez {country} pour fuir les écrans. Agréer des ateliers réparation ou privilégier le recyclage ?',
    media: { state: 'L’économie circulaire note un fort essor analogique', market: 'Courroies vintage et recycleurs de métaux rivalisent', tabloid: 'Les vieux téléphones à clapet redeviennent ultra chic' },
    options: {
      opt_a: { label: 'Agréer des ateliers de réparation rétro locaux', outcome: 'Les vieux bricoleurs rouvrent ravis ; les pubs de fleurons boudent en vitrine.' },
      opt_b: { label: 'Maintenir reprise écolo et recyclage des métaux', outcome: 'La récupération de métaux précieux bat des records ; les collectionneurs se ruent.' },
    },
  },
  wrd_bunker_boom_luxury: {
    title: 'Les magnats creusent des bunkers de luxe',
    text: 'Bunkers, {civicLandmark} : des rumeurs dévoilent des abris privés cossus sous les collines de {country}. Taxer ces bunkers de luxe ou imposer des ailes publiques ?',
    media: { state: 'L’urbanisme audite fouilles en colline et permis sûrs', market: 'Étanchéité et filtration d’air affichent complet', tabloid: 'Plans avec tapis de golf et cave à « {civicDrink} »' },
    options: {
      opt_a: { label: 'Imposer une forte surtaxe bunker de luxe', outcome: 'Le Trésor encaisse net tandis que chacun demande qui détient le double des clés.' },
      opt_b: { label: 'Exiger des ailes d’abri partagées de quartier', outcome: 'La défense civile grimpe et apaise les esprits ; les riches revoient leurs plans.' },
    },
  },
};

export default EVENT_SKELETONS_B;
