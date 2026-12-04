/**
 * Culture choice event skeletons A (60 keys, fr).
 * Appositive/colon openings place a distinctive culture slot inside the first 16 chars
 * with gender/elision-neutral framing.
 */
export const EVENT_SKELETONS_A = {
  dis_flood_levee: {
    title: 'Les digues plient sous la montée des eaux',
    text: 'Crue, {metroHub} : les digues suintent face à l’épisode ({climateStress}) chez {country}. Racheter les zones basses en parcs éponges ou bâtir des murs de béton plus hauts ?',
    media: { state: 'La cellule crue surveille les jauges jour et nuit', market: 'Ciment hydraulique et génie humide attirent les offres', tabloid: 'Les canards déclarent les bancs du quai nouvel hydroport' },
    options: {
      opt_a: { label: 'Racheter les terres basses en parcs éponges', outcome: 'Les zones humides avalent la crue tandis que les promoteurs sèchent leurs plans.', originTitle: 'Parcs éponges : {metroHub}' },
      opt_b: { label: 'Couler vite des murs anti-crue plus hauts', outcome: 'Les vitrines sèches applaudissent ; les roselières en face disparaissent la nuit.', originTitle: 'Murs anti-crue : {metroHub}' },
    },
  },
  dis_fire_brush: {
    title: 'La fumée de saison sèche couvre les faubourgs',
    text: 'Feu, {climateStress} : des pentes sèches s’embrasent chez {country}, secteur {metroHub}. Les pompiers proposent brûlages dirigés ou location de gros bombardiers d’eau.',
    media: { state: 'Les forêts imposent la vigilance fumée de saison sèche', market: 'Affrètements aériens et assurance bois bondissent', tabloid: 'Le linge au balcon gagne un arôme barbecue offert' },
    options: {
      opt_a: { label: 'Imposer des brûlages dirigés programmés', outcome: 'Le combustible au sol fond vite, mais les anciens râlent de combattre le feu par le feu.', originTitle: 'Mandat brûlages dirigés' },
      opt_b: { label: 'Louer une flotte lourde de bombardiers d’eau', outcome: 'Les largages rasants ravissent les caméras ; les Finances avalent des antiacides.' },
    },
  },
  dis_other_mudslide: {
    title: 'Un glissement de boue coupe les hauteurs',
    text: 'Boue, {transitCorridor} : des versants gorgés d’eau isolent les bourgs de {country}. Reloger les hameaux en vallée ou boulonner des filets d’acier au-dessus ?',
    media: { state: 'Les équipes déblaient la roche pour rouvrir le fret', market: 'Acier d’ancrage et études de pente en hausse', tabloid: 'Des chèvres inspectent une file de trois miles de camions' },
    options: {
      opt_a: { label: 'Financer le repli des villages en vallée', outcome: 'Le risque s’efface pour de bon ; les retraités descendent quand même leurs meules.', originTitle: 'Repli vallée : {transitCorridor}' },
      opt_b: { label: 'Ancrer des filets pare-blocs sur les pentes', outcome: 'Les ruelles restent en place ; les inspecteurs comptent les boulons après chaque grain.' },
    },
  },
  dis_quake_code: {
    title: 'Un audit sismique épingle les tours fragiles',
    text: 'Séisme, {civicLandmark} : un audit signale de vieux blocs chez {country} dans un épais dossier ({bureaucracyProp}). Imposer le renfort ou offrir des bons d’assurance ?',
    media: { state: 'Le logement revoit la tenue sismique des vieux blocs', market: 'Le génie renfort monte ; les assureurs restent prudents', tabloid: 'Les bureaux rangent le casque juste près de « {civicDrink} »' },
    options: {
      opt_a: { label: 'Imposer le renfort avec aides partielles', outcome: 'Les échafaudages tintent un an jusqu’à ce que les tasses cessent de vibrer.', originTitle: 'Norme sismique : {civicLandmark}' },
      opt_b: { label: 'Distribuer des bons d’assurance sismique', outcome: 'Les promoteurs respirent et les recettes tiennent ; les locataires scrutent le plafond.' },
    },
  },
  dis_heatwave_siesta: {
    title: 'Une canicule record ramollit le bitume',
    text: 'Chaleur, {marketHub} : l’asphalte fond à midi quand l’aléa ({climateStress}) tend le réseau de {country}. Sieste méridienne obligatoire ou centrales de pointe à fond ?',
    media: { state: 'La météo exhorte à éviter le soleil de plein midi', market: 'Le carburant de pointe grimpe ; les achats filent au soir', tabloid: 'Les marchands veulent classer « {civicDrink} » en équipement vital' },
    options: {
      opt_a: { label: 'Instaurer une pause méridienne décalée', outcome: 'Les citoyens savourent la sieste sans remords ; les patrons fixent les caisses plates.' },
      opt_b: { label: 'Pousser les centrales de pointe au maximum', outcome: 'Les galeries restent arctiques et les métiers tournent ; fumées et factures flambent.' },
    },
  },
  dis_volcano_ash: {
    title: 'Un panache de cendres cloue le fret aérien',
    text: 'Cendres, {exportGood} : les lots s’empilent sur piste quand le ciel de {country} ferme. Les exportateurs réclament un détour terrestre ou des primes de risque aérien.',
    media: { state: 'L’aviation suit de près la dérive des cendres en altitude', market: 'Le fret terrestre bondit sous la pause des vols', tabloid: 'Les voyageurs forment un club autour de « {foodRitual} »' },
    options: {
      opt_a: { label: 'Dévier le fret via {transitCorridor}', outcome: 'Wagons et camions sauvent les commandes en rognant légèrement les émissions.' },
      opt_b: { label: 'Verser des primes détour aux compagnies', outcome: 'Les caisses urgentes arrivent à temps, suivies de factures salées de lavage moteur.' },
    },
  },
  dis_blizzard_salt: {
    title: 'Le grand gel fige les convois d’hiver',
    text: 'Gel, {infraBottleneck} : des congères bloquent le fret hivernal de {country}. Brûler les stocks stratégiques de chauffe ou décréter une semaine de repos neige ?',
    media: { state: 'Chasse-neige et dépôts activent le protocole hiver', market: 'Le fioul spot se tend face au froid prolongé', tabloid: 'On note les dérapages de chasse-neige avec « {civicDrink} »' },
    options: {
      opt_a: { label: 'Brûler les réserves de carburant pour ouvrir', outcome: 'Les artères tiennent bon et la production suit ; les écologistes foudroient le sel.' },
      opt_b: { label: 'Décréter une semaine civique de neige payée', outcome: 'Les trottoirs se couvrent de bonshommes tordus tandis que le fret gèle net.' },
    },
  },
  dis_gridout_battery: {
    title: 'Des coupures tournantes touchent les faubourgs',
    text: 'Panne, {energySource} : la baisse au crépuscule plonge des quartiers de {country} dans le noir. Déployer des micro-réseaux batteries ou basculer les usines la nuit ?',
    media: { state: 'Le réseau équilibre les pointes entre lignes locales', market: 'Stockage batterie et secours attirent de vives demandes', tabloid: 'À la bougie, « {foodRitual} » revient et nul ne fixe d’écran' },
    options: {
      opt_a: { label: 'Déployer des micro-réseaux batteries locaux', outcome: 'Les coupures deviennent anecdotes ; on salue les postes comme art civique.', originTitle: 'Stockage micro-réseau local' },
      opt_b: { label: 'Décaler les lourdes usines en tarif de nuit', outcome: 'Le Trésor reste garni tandis que les chefs vident double dose : {civicDrink}.' },
    },
  },
  dis_smog_plate: {
    title: 'L’inversion hivernale piège un smog épais',
    text: 'Smog, {transitMode} : une brume dense fige la visibilité chez {country}. Imposer la circulation alternée ou distribuer des purificateurs d’air gratuits aux foyers ?',
    media: { state: 'L’environnement publie un avis calme d’inversion', market: 'Purificateurs domestiques et filtres doublent leurs ventes', tabloid: 'La météo mesure la visibilité grise en longueurs de bras' },
    options: {
      opt_a: { label: 'Imposer la circulation alternée par plaques', outcome: 'Le ciel bleu revient en trois jours ; les groupes d’automobilistes grondent trois semaines.' },
      opt_b: { label: 'Distribuer des filtres d’air gratuits', outcome: 'Les trajets restent inchangés tandis que les filtres noircissent plus vite que l’encre.' },
    },
  },
  dis_sinkhole_plaza: {
    title: 'Un gouffre avale un arrêt de centre-ville',
    text: 'Gouffre, {transitMode} : une doline fend la chaussée de {country} en une nuit. Les sondes pointent le pompage profond : geler la nappe ou couler du béton express ?',
    media: { state: 'Les secours bouclent l’affaissement sans aucun blessé', market: 'Sondages sonar et béton prise rapide en hausse', tabloid: 'Les passants baptisent le trou et posent en file pour selfie' },
    options: {
      opt_a: { label: 'Geler les pompages profonds de la nappe', outcome: 'Le socle se stabilise doucement ; les usines gourmandes refont leurs calculs.', originTitle: 'Gel des pompages profonds' },
      opt_b: { label: 'Combler le cratère au béton prise rapide', outcome: 'La pointe du lundi passe sans accroc ; les géologues glissent une note polie.' },
    },
  },
  dis_acidrain_stack: {
    title: 'La pluie acide ronge les statues anciennes',
    text: 'Acide, {heritageGuild} : des gardiens furieux posent des éclats de pierre à la chambre de {country}. Imposer des filtres sur cheminées ou vernir les statues à la résine ?',
    media: { state: 'Patrimoine et industrie discutent des émissions soufrées', market: 'Les vendeurs d’épurateurs montent ; vieilles usines cèdent', tabloid: 'Sous résine neuve, les statues brillent comme des jouets' },
    options: {
      opt_a: { label: 'Imposer des laveurs sur les hautes cheminées', outcome: 'La pluie s’adoucit ; les maîtres rayonnent pendant que les marges fonderie grimacent.' },
      opt_b: { label: 'Recouvrir les monuments de résine claire', outcome: 'Aucun four ne s’arrête ; les restaurateurs vernissent avec un soupir discret.' },
    },
  },
  dis_asteroid_drill: {
    title: 'Un caillou géocroiseur réveille la vigilance',
    text: 'Orbite, {sciFiTwist} : avant l’heure, un infime risque de frôlement surgit chez {country}. Co-financer un radar de déviation ou remplir des silos à grains souterrains ?',
    media: { state: 'Les suivis confirment un risque d’impact quasi nul', market: 'Antennes spatiales et stockage de grains s’animent', tabloid: 'Côté {mediaTrope}, on parie que la roche vise les impôts' },
    options: {
      opt_a: { label: 'Co-financer un radar mondial de déviation', outcome: 'Le prestige scientifique décolle ; les électeurs demandent s’il capte mieux la 5G.' },
      opt_b: { label: 'Garnir des silos à grains sous les villes', outcome: 'Les nerfs se calment en une nuit pendant que les astronomes rangent leurs diapos.' },
    },
  },
  econ_crash_bailout: {
    title: 'Une banque régionale vacille sous les rumeurs',
    text: 'Krach, {flagshipIndustry} : la liquidité gèle et les files s’étirent chez {country}. Garantir les seuls épargnants civils ou renflouer aussi les porteurs d’obligations ?',
    media: { state: 'Les régulateurs jugent solides les coussins bancaires', market: 'Les écarts subordonnés montent vers les valeurs refuges', tabloid: 'Tabourets, tuyaux boursiers et « {civicDrink} » dans la file' },
    options: {
      opt_a: { label: 'Garantir l’épargne civile, pas les créanciers', outcome: 'Les petits marchands exultent ; les tables obligataires annulent le banquet.' },
      opt_b: { label: 'Recapitaliser tout le bilan par dette publique', outcome: 'La panique s’évapore à midi tandis que la dette grandit en silence.' },
    },
  },
  econ_inflation_basket: {
    title: 'Le panier de base grimpe mois après mois',
    text: 'Prix, {foodRitual} : les ingrédients quotidiens flambent chez {country}. Le Trésor songe à plafonner le pain tandis que la banque centrale frôle les taux.',
    media: { state: 'La statistique publie le relevé trimestriel du panier', market: 'Épiciers et rendements souverains frémissent aux débats', tabloid: 'Même « {satireTitle} » déballe un sandwich froid maison' },
    options: {
      opt_a: { label: 'Plafonner les produits de base par rabais', outcome: 'Les tables soufflent aussitôt, mais les rayons vides devancent les camions.', originTitle: 'Plafond prix panier base' },
      opt_b: { label: 'Relever nettement les taux directeurs', outcome: 'La flambée se calme comme prévu ; les emprunteurs fixent leurs alertes en silence.', originTitle: 'Hausse taux banque centrale' },
    },
  },
  econ_boom_windfall: {
    title: 'Une manne d’exportation gonfle les caisses',
    text: 'Manne, {exportGood} : des envois vifs versent un excédent imprévu chez {country}. Rembourser une dette chère ou poster un chèque dividende aux citoyens ?',
    media: { state: 'Balance commerciale et recettes battent les prévisions', market: 'La note souveraine s’éclaircit ; le négoce guette l’effet', tabloid: 'Le chèque fictif est déjà dépensé trois fois à midi' },
    options: {
      opt_a: { label: 'Rembourser la dette souveraine coûteuse', outcome: 'Les analystes hochent la tête ; la vertu fiscale reste abstraite dans les salons.' },
      opt_b: { label: 'Envoyer un chèque dividende ponctuel', outcome: 'Foule compacte secteur {marketHub} dès le soir ; les économistes murmurent.' },
    },
  },
  econ_other_guild: {
    title: 'Les coops de quartier face aux géants',
    text: 'Commerces, {heritageGuild} : les petits métiers interpellent {country} devant l’arrivée d’hypermarchés. Alléger les redevances artisanales ou ouvrir aux grandes surfaces ?',
    media: { state: 'Le commerce pèse équilibre entre boutiques et chaînes', market: 'Les plans de grandes surfaces attendent le zonage', tabloid: 'Les boulangers jurent un siège de dégustations gratuites' },
    options: {
      opt_a: { label: 'Alléger les frais des échoppes de quartier', outcome: 'La chaleur des ruelles survit intacte ; les chasseurs de gros lots soupirent.' },
      opt_b: { label: 'Accueillir des hypermarchés locomotives', outcome: 'Impôts et embauches bondissent ; les vieilles enseignes partent au musée.' },
    },
  },
  econ_debt_bond: {
    title: 'La hausse des taux serre le Trésor',
    text: 'Taux, {metroHub} : les rendements d’emprunt grimpent sur les écrans de {country}. Émettre des obligations diaspora patriotiques ou céder des péages routiers ?',
    media: { state: 'Le Trésor détaille son calendrier diversifié d’emprunts', market: 'Les concessions à péage séduisent les fonds infra', tabloid: 'Les conducteurs révisent déjà les raccourcis de ruelle' },
    options: {
      opt_a: { label: 'Émettre des petits bons pour la diaspora', outcome: 'La diaspora remplit le carnet avec ferveur, assorti de futurs coupons à payer.' },
      opt_b: { label: 'Concéder les péages d’autoroutes publiques', outcome: 'Le cash afflue sur-le-champ ; les navetteurs fusillent les nouveaux panneaux.' },
    },
  },
  econ_tradewar_quota: {
    title: 'Les douanes étrangères freinent nos colis',
    text: 'Douane, {exportGood} : des caisses bloquent sous contrôles surprises dehors, secouant {country}. Imposer des quotas miroirs ou ouvrir vite des salons acheteurs ?',
    media: { state: 'Nos envoyés dénoncent des retards douaniers brusques', market: 'Les usines export cherchent d’autres carnets clients', tabloid: 'Les chats du port adoptent presque nos caisses bloquées' },
    options: {
      opt_a: { label: 'Imposer des quotas de rétorsion miroirs', outcome: 'La foule applaudit les recettes douanières tandis que les deux quais se taisent.' },
      opt_b: { label: 'Tenir des salons express pour nouveaux clients', outcome: 'Des contrats d’essai amortissent le choc ; les faucons jugent cela trop poli.' },
    },
  },
  econ_chips_fab: {
    title: 'Une offre d’encapsulation puces arrive',
    text: 'Puces, {flagshipIndustry} : un consortium invite {country} à candidater. Subventionner une salle blanche locale ou rejoindre un pôle ouvert de conception ?',
    media: { state: 'L’industrie étudie des projets microélectroniques clés', market: 'Parcs industriels et fournisseurs silicium rebondissent', tabloid: 'La brochure vante l’eau du robinet prête pour les puces' },
    options: {
      opt_a: { label: 'Subventionner une salle blanche locale', outcome: 'Les halls propres poussent vite tandis que Trésor et réseau maigrissent ensemble.', originTitle: 'Salle blanche puces locale' },
      opt_b: { label: 'Rejoindre un pôle de design transfrontalier', outcome: 'Les ingénieurs accèdent aux grands labos ; les fans d’usines regrettent les toits.' },
    },
  },
  econ_housing_zoning: {
    title: 'Les navetteurs chassés du cœur urbain',
    text: 'Loyers, {youthTrend} : près des lieux en vogue, le logement distance les salaires chez {country}. Densifier les axes de transport ou plafonner les prêts primo-accédants ?',
    media: { state: 'L’urbanisme étudie l’accès au logement des jeunes actifs', market: 'Constructeurs et banques suivent les votes de zonage', tabloid: 'Supplément loyer pour apercevoir une tuile : {civicLandmark}' },
    options: {
      opt_a: { label: 'Densifier le long : {transitMode}', outcome: 'Des immeubles poussent vite ; les voisins débattent de l’ombre tout l’été.', originTitle: 'Densification axes transport' },
      opt_b: { label: 'Plafonner le taux des premiers achats', outcome: 'Les jeunes propriétaires trinquent pendant que Trésor et banques grimacent.' },
    },
  },
  econ_tax_digital: {
    title: 'Les applis mondiales facturent offshore',
    text: 'Impôt, {youthTrend} : des applis prisées encaissent fort chez {country} pour un fisc infime. Lever une taxe sur ventes numériques ou offrir des crédits R&D ?',
    media: { state: 'Le fisc met à jour ses règles numériques externes', market: 'Les éditeurs mondiaux scrutent le projet de taxe', tabloid: 'Serveurs dans le nuage, reçus au soleil : beau miracle' },
    options: {
      opt_a: { label: 'Instaurer une taxe locale sur ventes en ligne', outcome: 'Les coffres se garnissent vite ; chaque abonnement prend deux pièces en silence.' },
      opt_b: { label: 'Troquer des crédits R&D contre des bureaux', outcome: 'Des pôles d’ingénieurs ouvrent et recrutent, au prix de recettes immédiates.' },
    },
  },
  econ_crypto_sandbox: {
    title: 'Les bornes à jetons envahissent les coins',
    text: 'Crypto, {marketHub} : des bornes clignotantes pullulent chez {country}. Ouvrir un bac à sable réglementé ou bannir les portefeuilles non adossés ?',
    media: { state: 'La banque centrale alerte sur les bornes non garanties', market: 'Les fintechs agréées divergent sur les futures licences', tabloid: 'Les épiciers sourient aux logos et rendent en billets nets' },
    options: {
      opt_a: { label: 'Ouvrir un bac à sable sous licence stricte', outcome: 'Les fondateurs saluent l’audace ; la conformité veille passé trois heures du matin.' },
      opt_b: { label: 'Bannir les portefeuilles civils non adossés', outcome: 'Les épargnants évitent le naufrage ; les codeurs sortent une mixtape mordante.' },
    },
  },
  econ_strike_rail: {
    title: 'Les conducteurs réclament quatre jours',
    text: 'Grève, {transitMode} : des piquets nets stoppent les trajets chez {country} pour des plannings allégés. Accorder hausses graduelles ou autoriser des navettes privées ?',
    media: { state: 'Les médiateurs réunissent direction et syndicats transport', market: 'Covoiturage et ateliers vélo affichent une forte demande', tabloid: 'Le retard offre deux tasses bonus : {civicDrink}' },
    options: {
      opt_a: { label: 'Accorder hausses étalées et horaires souples', outcome: 'Les roues repartent avec le sourire, plus une subvention un peu plus dodue.' },
      opt_b: { label: 'Délivrer des licences aux navettes privées', outcome: 'Des vans insolites couvrent les lignes sous l’écho des mégaphones jusqu’au soir.' },
    },
  },
  econ_tariff_wto: {
    title: 'Les baisses douanières testent les usines',
    text: 'Tarifs, {flagshipIndustry} : des patrons moyens remplissent les marches de {country} avant l’ouverture prévue. Tenir le calendrier ou demander une pause de sauvegarde ?',
    media: { state: 'Le commerce revoit les paliers multilatéraux de droits', market: 'Les biens importés baissent ; les vieilles lignes cèdent', tabloid: 'Biscuits rivaux bradés : nos boîtes doublent leur logo' },
    options: {
      opt_a: { label: 'Maintenir les baisses douanières prévues', outcome: 'Les clients gagnent du choix et l’estime monte ; les vieux métiers mutent dur.' },
      opt_b: { label: 'Activer une pause temporaire de sauvegarde', outcome: 'Les anciennes usines soufflent tandis que les envoyés ajustent leurs lunettes.' },
    },
  },
  econ_pension_cliff: {
    title: 'La cohorte senior tend les retraites',
    text: 'Retraites, {festival} : chaque année, le cortège des aînés s’allonge chez {country}. Indexer l’âge sur l’espérance de vie ou y affecter le rendement des bons verts ?',
    media: { state: 'Le rapport actuariel ravive le débat entre générations', market: 'La dette verte longue trouve une demande soutenue', tabloid: 'Les stagiaires prendront retraite à bord : {sciFiTwist}' },
    options: {
      opt_a: { label: 'Indexer l’âge légal sur la longévité', outcome: 'Les comptes virent au vert ; la grogne de pause chaufferait trois bouilloires.', originTitle: 'Formule retraite indexée' },
      opt_b: { label: 'Affecter les gains des bons verts aux pensions', outcome: 'Parents et juniors applaudissent ; le Trésor cherche d’autres fonds routiers.' },
    },
  },
  pol_parliament_filibuster: {
    title: 'Le budget s’enlise dans un débat sans fin',
    text: 'Débat, {civicLandmark} : l’opposition lit des recettes depuis trente heures au budget de {country}. Imposer la clôture du débat ou intégrer des amendements rivaux ?',
    media: { state: 'Les élus poursuivent l’examen marathon du budget annuel', market: 'Les prestataires publics gèlent leurs ordres en attente', tabloid: 'Les sténos ont faim au chapitre « {foodRitual} »' },
    options: {
      opt_a: {
        label: 'Dépenser du PC pour limiter le débat',
        outcome: 'Le marteau tombe avant minuit tandis que l’opposition claque ses pupitres.',
        fallbackOutcome: 'Faute de voix pour clore, la séance traîne à l’aube sur un compromis timide.',
      },
      opt_b: { label: 'Intégrer les ajouts locaux de l’opposition', outcome: 'Chaque camp sourit aux flashs ; douze petits viaducs glissent page quatre-vingt-dix.' },
    },
  },
  pol_protest_plaza: {
    title: 'Des tentes étudiantes contre les tarifs',
    text: 'Tentes, {civicLandmark} : des étudiants campent contre le prix du trajet ({transitMode}) chez {country}. Tenir une tribune télévisée ou orienter vers un parc dédié ?',
    media: { state: 'Les élus appellent au dialogue sur les tarifs urbains', market: 'Le flux piéton contourne légèrement le cœur de ville', tabloid: 'Révisions calmes et urne offerte : {civicDrink}' },
    options: {
      opt_a: { label: 'Animer une assemblée publique télévisée', outcome: 'De vifs extraits tournent partout, les tarifs baissent un peu, la rue salue.' },
      opt_b: { label: 'Déplacer les rassemblements vers un parc', outcome: 'Les dalles brillent à l’aube ; la presse campus publie des dessins mordants.' },
    },
  },
  pol_scandal_invoice: {
    title: 'Une facture de gala enflamme les mèmes',
    text: 'Reçu, {bureaucracyProp} : une note tachée de sauce s’échappe, exposant les frais de gala de {country}. Ouvrir tous les livres ou régler sans bruit par courtier ?',
    media: { state: 'La cour des comptes confirme l’examen des frais de gala', market: 'Les grands banquets se figent dans les ministères', tabloid: 'Sur {mediaTrope}, fourchette d’or pour « {foodRitual} »' },
    options: {
      opt_a: { label: 'Publier toutes les factures pour audit', outcome: 'Deux assistants partent ; la gêne passe vite et la confiance publique monte.' },
      opt_b: {
        label: 'Rembourser et taire l’affaire via courtier',
        outcome: 'Le bruit retombe vendredi, laissant un seul auditeur hausser un sourcil.',
        fallbackOutcome: 'Caisse discrète trop courte : le journal du dimanche imprime tout en couleur.',
      },
    },
  },
  pol_other_holiday: {
    title: 'La chambre pèse un nouveau jour férié',
    text: 'Calendrier, {festival} : dans l’élan, des élus proposent un nouveau jour civique à {country}. Férié payé de détente ou journée nationale de bénévolat ?',
    media: { state: 'Le parlement ouvre une enquête sur le calendrier civique', market: 'Le tourisme applaudit ; les usines prônent la prudence', tabloid: 'Le public honore volontiers toute pierre qui laisse dormir' },
    options: {
      opt_a: { label: 'Décréter une fête civique payée complète', outcome: 'Billets de train et grillades partent vite ; les ateliers sourient avec courage.' },
      opt_b: { label: 'Instaurer une journée de service bénévole', outcome: 'Les parcs gagnent arbres et bancs propres ; les lève-tard soupirent doucement.' },
    },
  },
  pol_election_audit: {
    title: 'Un recomptage serré divise les quartiers',
    text: 'Scrutin, {bureaucracyProp} : des piles de liasses emplissent les mairies de {country} après des écarts infimes. Publier les souches papier ou acheter des bornes électroniques ?',
    media: { state: 'La commission applique la procédure légale de recompte', market: 'Fournisseurs civiques et imprimeurs sûrs en vue', tabloid: 'Trois urnes de « {civicDrink} » : on compte des moutons' },
    options: {
      opt_a: { label: 'Publier toute la piste des reçus papier', outcome: 'Résultats livrés deux jours tard, mais même les battus n’ont rien à redire.' },
      opt_b: { label: 'Déployer vite des bornes de vote scellées', outcome: 'Le décompte tombe comme un colis express ; les anciens préfèrent le papier.' },
    },
  },
  pol_coup_rumor: {
    title: 'Des exercices nocturnes nourrissent les bruits',
    text: 'Rumeurs, {mediaTrope} : des fils s’enflamment sur des casernes allumées chez {country}. Permuter tôt le haut commandement ou revaloriser les logements de garnison ?',
    media: { state: 'La défense précise qu’il s’agit d’exercices de routine', market: 'La devise glisse brièvement avant de se reprendre', tabloid: 'Juste des fourneaux neufs, mais déjà un thriller en 8 actes' },
    options: {
      opt_a: {
        label: 'Permuter tôt les chefs de garnison',
        outcome: 'Le contrôle civil tient ferme ; les généraux sortants saluent raides comme un piquet.',
        fallbackOutcome: 'Les ordres patinent en délais glacés, prolongeant les bruits deux semaines.',
      },
      opt_b: { label: 'Hausser solde familiale et logements militaires', outcome: 'Le moral des casernes bondit en une nuit ; les élus civils scrutent l’addition.' },
    },
  },
  pol_referendum_clock: {
    title: 'La fin du changement d’heure atteint le seuil',
    text: 'Horloge, {civicDrink} : dès l’aube, assez de signatures réclament l’heure fixe chez {country}. Tenir un référendum contraignant ou confier le fuseau aux experts ?',
    media: { state: 'La pétition sur l’heure légale passe la vérification', market: 'Rail et gestion réseau simulent les horaires fixes', tabloid: 'Seul le vieux micro-ondes gagne, juste six mois sur douze' },
    options: {
      opt_a: { label: 'Organiser un référendum national décisif', outcome: 'Participation record : rien n’unit autant qu’une heure de sommeil en plus.' },
      opt_b: { label: 'Laisser un comité technique fixer l’heure', outcome: 'Réseau et négoce ont de beaux graphes ; on doute que les experts prennent le bus.' },
    },
  },
  pol_census_paper: {
    title: 'Le recensement décennal prend du retard',
    text: 'Fiches, {bureaucracyProp} : la moitié des relevés reste sans retour chez {country}. Recruter des agents de porte-à-porte ou fusionner les registres fiscaux ?',
    media: { state: 'Le bureau invite les ménages à répondre sans tarder', market: 'Embauches terrain et outils de données en hausse', tabloid: 'Douze thés offerts et trois marieuses par agent recenseur' },
    options: {
      opt_a: { label: 'Embaucher des agents recenseurs de quartier', outcome: 'Données fines et emplois locaux affluent, plus une note musclée de cordonnerie.' },
      opt_b: { label: 'Croiser fichiers fiscaux et état civil', outcome: 'Rapide et sobre ; les juristes vie privée campent dehors avec leurs codes.' },
    },
  },
  pol_constitution_term: {
    title: 'Un comité revoit l’équilibre exécutif',
    text: 'Charte, {civicLandmark} : des juristes remettent à {country} un livre bleu sur les pouvoirs. Muscler la chambre haute ou fluidifier les décrets du cabinet ?',
    media: { state: 'La commission rend un rapport d’étude consultatif', market: 'Les tables étrangères jaugent la prévisibilité politique', tabloid: 'Au dîner, le veto glisse vite vers la télécommande TV' },
    options: {
      opt_a: { label: 'Renforcer le contrôle de la chambre haute', outcome: 'Les rangs d’État de droit brillent ; les lois urgentes avancent à pas feutrés.' },
      opt_b: { label: 'Simplifier le pouvoir de décret ministériel', outcome: 'Les permis filent au feu vert ; les professeurs de droit publient dix pages sombres.' },
    },
  },
  pol_bureaucracy_portal: {
    title: 'Les tampons mangent une demi-journée',
    text: 'Guichet, {bureaucracyProp} : un seul dossier exige sept tampons chez {country}, épuisant les boutiques. Créer un portail unique en ligne ou ouvrir le soir ?',
    media: { state: 'Le service public revoit les délais de licences locales', market: 'Les éditeurs de portails civiques préparent leurs offres', tabloid: 'La salle d’attente élit son propre « {satireTitle} »' },
    options: {
      opt_a: { label: 'Bâtir un portail numérique à accès unique', outcome: 'Permis imprimé en trois minutes ; les retraités lustrent leurs vieux tampons.' },
      opt_b: { label: 'Ouvrir des guichets le soir et le week-end', outcome: 'Les aînés hors ligne saluent l’accueil ; les commandes d’encre rouge explosent.' },
    },
  },
  pol_lobby_register: {
    title: 'Des syndicats patronaux écrivent la loi',
    text: 'Clauses, {flagshipIndustry} : des fédérations fournissent des textes repris à la virgule chez {country}. Imposer un registre public des lobbies ou des conseils mixtes ?',
    media: { state: 'Le comité éthique étudie la transparence des lobbies', market: 'Les équipes conformité suivent le projet de registre', tabloid: 'Seule phrase originale du projet : la date en couverture' },
    options: {
      opt_a: { label: 'Imposer un registre public des rencontres', outcome: 'La lumière entre dans les couloirs sous les bravos ; les thés privés se vident.' },
      opt_b: { label: 'Créer des conseils consultatifs mixtes officiels', outcome: 'Des textes pratiques dopent l’investissement ; les vigies lustrent leurs loupes.' },
    },
  },
  pol_media_broadcaster: {
    title: 'La chaîne publique perd le jeune public',
    text: 'Médias, {mediaTrope} : les flux vifs détournent la jeunesse de la télé publique de {country}. Subventionner des rédactions locales ou ouvrir l’antenne à la pub ?',
    media: { state: 'L’audiovisuel public revoit sa grille multi-écrans', market: 'Les annonceurs réévaluent le journal du soir classique', tabloid: 'Les vieux présentateurs mettent un sweat d’un air grave' },
    options: {
      opt_a: { label: 'Financer des rédactions locales indépendantes', outcome: 'Les enquêtes de terrain fleurissent — faisant parfois rougir le cabinet lui-même.' },
      opt_b: { label: 'Autoriser la publicité sur la télé publique', outcome: 'Le déficit fond vite ; le journal grave enchaîne droit sur un jingle savon.' },
    },
  },
  pol_court_backlog: {
    title: 'Les procès commerciaux durent trois ans',
    text: 'Greffe, {bureaucracyProp} : des liasses bloquent les tribunaux de {country} sur trois ans. Ouvrir des jurys de médiation ou des cours numériques petits litiges ?',
    media: { state: 'La justice lance un plan pour réduire ses retards', market: 'Des jugements plus vifs rassurent les petits prêteurs', tabloid: 'Deux rivaux en procès s’échangent des cadeaux : {festival}' },
    options: {
      opt_a: { label: 'Étendre les comités de médiation civique', outcome: 'La plupart des litiges cessent avant que ne tiédisse « {civicDrink} ».' },
      opt_b: { label: 'Lancer des tribunaux numériques express', outcome: 'L’arriéré fond sous les bravos patronaux ; les amateurs regrettent les plaidoiries.' },
    },
  },
  pol_union_gig: {
    title: 'Les livreurs forment des guildes de rue',
    text: 'Livreurs, {marketHub} : les coursiers de {country} s’organisent pour de meilleures règles. Accorder la négociation collective ou des comptes épargne portables ?',
    media: { state: 'Le travail consulte plateformes et coursiers associés', market: 'Les marges de livraison réagissent au projet social', tabloid: 'Entre deux débats, un délégué livre « {foodRitual} »' },
    options: {
      opt_a: { label: 'Accorder la négociation collective formelle', outcome: 'Plancher horaire et prime pluie passent ; les applis montent un peu leurs frais.' },
      opt_b: { label: 'Créer des comptes sociaux épargne portables', outcome: 'Les horaires restent souples et nets ; les syndicats veulent plus de mordant.' },
    },
  },
  pol_decentral_mayor: {
    title: 'Les maires exigent plus de TVA locale',
    text: 'Maires, {metroHub} : les villes en essor demandent à {country} de garder plus de TVA. Transférer une plus grande part locale ou alimenter un fonds de péréquation ?',
    media: { state: 'Un sommet débat de la clé nationale de partage fiscal', market: 'Les obligations locales divergent entre métros et bourgs', tabloid: 'Chaque pause café vire au duel de calculettes de poche' },
    options: {
      opt_a: { label: 'Céder une part plus large de TVA aux villes', outcome: 'Les grands pôles accélèrent leurs chantiers ; les bourgs envoient des câbles secs.' },
      opt_b: { label: 'Verser les recettes en fonds de péréquation', outcome: 'Les régions reculées ouvrent des cliniques ; les grands maires soupirent.' },
    },
  },
  pol_amnesty_fines: {
    title: 'Les vieilles amendes prennent la poussière',
    text: 'Amendes, {transitMode} : les PV impayés s’empilent chez {country} au point que le timbre coûte plus cher. Amnistie exceptionnelle ou échange contre heures d’entretien ?',
    media: { state: 'Les trésoreries locales étudient les petits impayés', market: 'Les prestataires de relance revoient leurs volumes', tabloid: 'Le plus vieux PV précède le premier vélo du petit-fils' },
    options: {
      opt_a: { label: 'Accorder une amnistie unique des petits PV', outcome: 'Les piles disparaissent sous les vivats ; les bons payeurs croisent les bras.' },
      opt_b: { label: 'Convertir les PV en bénévolat dans les parcs', outcome: 'Les massifs semblent royaux ; les employés de bureau se massent le dos.' },
    },
  },
  pol_surveillance_cam: {
    title: 'Un vendeur propose la reconnaissance faciale',
    text: 'Portiques, {infraBottleneck} : des fournisseurs offrent la biométrie faciale aux caméras de {country}. Rejeter l’option en bloc ou la limiter aux grands pôles ?',
    media: { state: 'Un comité examine vie privée et caméras publiques', market: 'L’analyse vidéo suit de près les règles municipales', tabloid: 'Les masques ({festival}) risquent-ils un PV au passage ?' },
    options: {
      opt_a: { label: 'Rejeter toute option de reconnaissance faciale', outcome: 'Les défenseurs des droits applaudissent ; la police use ses semelles classiques.' },
      opt_b: { label: 'Limiter le ciblage aux grands nœuds de transit', outcome: 'Les pickpockets fuient vite les halls ; la presse publie trois éditos acérés.' },
    },
  },
  pol_monarchy_heritage: {
    title: 'Une aile du palais ancien prend l’eau',
    text: 'Toiture, {civicLandmark} : une aile solennelle centenaire fuit chez {country}. La restaurer pour les cérémonies d’État ou la muer en musée public d’histoire ?',
    media: { state: 'Enquête publique ouverte sur l’aile historique du palais', market: 'Artisanat ancien et billetterie tourisme s’animent', tabloid: 'Unanimité : le chat roux de la cour garde son bail à vie' },
    options: {
      opt_a: { label: 'Restaurer la maison d’apparat officielle', outcome: 'Les envoyés admirent les tuiles neuves ; fierté côté {heritageGuild}.' },
      opt_b: { label: 'Convertir l’aile en musée ouvert au public', outcome: 'Écoles et boutique font le plein ; les puristes regrettent le silence.' },
    },
  },
  pol_coalition_cabinet: {
    title: 'Un allié mineur menace de quitter le cabinet',
    text: 'Alliance, {civicLandmark} : un petit partenaire menace de rompre chez {country} sur l’écologie. Lui céder le portefeuille vert ou gouverner en budget minoritaire ?',
    media: { state: 'La coalition discute à huis clos des portefeuilles', market: 'La dette locale reste prudente pendant les tractations', tabloid: 'Quatre « {civicDrink} » pour tenter de guider des chatons' },
    options: {
      opt_a: { label: 'Céder le ministère de l’Environnement', outcome: 'Le pacte tient et les lois vertes filent ; les lobbies industriels changent de rang.' },
      opt_b: { label: 'Gouverner seul avec un budget minoritaire', outcome: 'Les affaires saluent la rigueur ; chaque vote du vendredi vire au suspense.' },
    },
  },
  pol_whistle_shield: {
    title: 'Un commis divulgue le prix des fauteuils',
    text: 'Fuite, {bureaucracyProp} : un tableur interne expose le prix fou des chaises de bureau chez {country}. Protéger les lanceurs d’alerte ou durcir le secret ?',
    media: { state: 'Les achats publics vérifient le barème divulgué', market: 'La transparence des fournisseurs revient au premier plan', tabloid: 'Ce fauteuil de luxe sert-il aussi « {civicDrink} » ?' },
    options: {
      opt_a: { label: 'Voter une solide loi protégeant les alertes', outcome: 'Les devis gonflés s’évaporent la nuit ; les directeurs parlent doux en couloir.' },
      opt_b: { label: 'Durcir les règles de classification interne', outcome: 'Les couloirs se taisent net ; le journal du dimanche encadre une caricature.' },
    },
  },
  war_skirmish_outpost: {
    title: 'Un échange de tirs secoue un poste frontalier',
    text: 'Postes, {transitCorridor} : de brefs tirs alarment un bourg frontalier de {country}. Ouvrir une enquête par ligne directe ou renforcer les avant-postes ?',
    media: { state: 'Défense et diplomatie appellent au calme à la frontière', market: 'L’assurance fret transfrontalier frémit brièvement', tabloid: 'Trois moutons errants restent les témoins les plus calmes' },
    options: {
      opt_a: { label: 'Ouvrir une enquête bilatérale par ligne directe', outcome: 'Les étals rouvrent sereins en trois jours ; les faucons trouvent cela mou.' },
      opt_b: { label: 'Renforcer les postes d’observation avancés', outcome: 'La dissuasion durcit et rassure la lisière ; les médiateurs écrivent leur souci.' },
    },
  },
  war_worldwar_mobilize: {
    title: 'La rivalité des blocs pousse à choisir',
    text: 'Blocs, {mediaTrope} : les écrans passent en boucle des manœuvres lointaines, pressant {country}. Proclamer une neutralité armée ou promettre des escortes alliées ?',
    media: { state: 'Le conseil de sécurité examine l’équilibre des blocs', market: 'Assurance marine et métaux refuges montent de concert', tabloid: 'Côté {marketHub}, on stocke deux boîtes de thé au calme' },
    options: {
      opt_a: { label: 'Déclarer une neutralité armée disciplinée', outcome: 'Rues et prix gardent la tête froide ; les alliés raccourcissent leurs compliments.' },
      opt_b: { label: 'Engager des escortes pour convois alliés', outcome: 'Poids allié et préparation bondissent ; les familles entourent des dates.' },
    },
  },
  war_nuke_doctrine: {
    title: 'Un vieux guide d’abri redevient viral',
    text: 'Abris, {youthTrend} : une vieille brochure antiatomique perce soudain chez {country}. Moderniser sirènes et sous-sols ou appuyer un pacte dénucléarisé ?',
    media: { state: 'La défense civile rappelle le caractère usuel des guides', market: 'Radios d’urgence et visites d’abris montent doucement', tabloid: 'Kit jeune revu : chargeurs et « {foodRitual} » en boîte' },
    options: {
      opt_a: { label: 'Moderniser sirènes et abris souterrains', outcome: 'Les essais confirment le matériel — en renversant des douzaines de tasses.' },
      opt_b: { label: 'Signer une charte régionale sans nucléaire', outcome: 'Les salles applaudissent fort ; les stratèges gardent leurs cartes au tiroir.' },
    },
  },
  war_other_reserve: {
    title: 'Les dépôts de réserve attendent rénovation',
    text: 'Réserve, {sportObsession} : hors saison, les volontaires veulent rajeunir les dépôts de {country}. En faire des corps de secours ou acheter des camions blindés ?',
    media: { state: 'La défense étudie le double usage des unités de réserve', market: 'Matériel de secours et utilitaires à roues à l’étude', tabloid: 'Des biscuits vieux de vingt ans servent de cale-porte' },
    options: {
      opt_a: { label: 'Convertir en bataillons de secours sinistres', outcome: 'Barques et scies raflent des médailles dès la crue suivante sous les bravos.' },
      opt_b: { label: 'Acquérir des utilitaires blindés modernes', outcome: 'Les défilés brillent de mobilité ; les verts scrutent les carnets d’essence.' },
    },
  },
  war_blockade_stockpile: {
    title: 'Une alerte maritime lointaine dope le fret',
    text: 'Stock, {energySource} : malgré l’atout local, un goulet mondial tendu renchérit le fret de {country}. Élargir les réserves de carburant ou diversifier le rail ?',
    media: { state: 'Énergie et transports revoient leurs marges externes', market: 'Les indices fret bondissent ; cuves et rail en profitent', tabloid: 'Au pôle {marketHub}, même le citronnier parle détroits' },
    options: {
      opt_a: { label: 'Agrandir les dépôts stratégiques de carburant', outcome: 'Les nerfs se posent, au prix de lourdes cuves et d’un bilan carbone plus épais.' },
      opt_b: { label: 'Investir sur divers axes : {transitCorridor}', outcome: 'Les relais terrestres étalent le risque et récoltent les saluts voisins.' },
    },
  },
  war_cyberwar_grid: {
    title: 'Le réseau électrique détecte des sondes',
    text: 'Cyber, {energySource} : cette nuit, des relais ont relevé des scans étrangers chez {country}. Isoler des commutateurs hors ligne ou créer un commandement cyber actif ?',
    media: { state: 'Le service reste normal après les alertes de sondage', market: 'Cybersécurité industrielle et diodes matérielles montent', tabloid: 'Les anciens rient : débrancher la prise reste imbattable' },
    options: {
      opt_a: { label: 'Poser des relais manuels isolés du réseau', outcome: 'Les intrus butent sur le fil coupé ; les commis montent deux étages de plus.' },
      opt_b: { label: 'Créer un commandement de cyberdéfense actif', outcome: 'Talents et dissuasion décollent ; les juristes questionnent l’étendue des outils.' },
    },
  },
  war_drone_swarm: {
    title: 'Les drones bon marché refont la doctrine',
    text: 'Drones, {flagshipIndustry} : des pièces grand public réécrivent les manuels chez {country}. Acheter des brouilleurs anti-drones ou former des pilotes locaux en masse ?',
    media: { state: 'Les labos défense évaluent la veille basse altitude', market: 'Brouillage radio et écoles de vol gagnent des commandes', tabloid: 'Un cerf-volant géant dupe brièvement une vigie zélée' },
    options: {
      opt_a: { label: 'Acquérir des brouilleurs anti-drones étagés', outcome: 'Ciels sensibles verrouillés — freinant aussi les caméras pirates ({sportObsession}).' },
      opt_b: { label: 'Former en masse des pilotes de drones locaux', outcome: 'L’agilité tactique grimpe vite ; les clubs amateurs deviennent très courtisés.' },
    },
  },
  war_mercenary_ban: {
    title: 'Les sociétés privées courtisent nos vétérans',
    text: 'Escortes, {transitCorridor} : des firmes recrutent d’anciens soldats de {country} pour armer des convois. Encadrer strictement ces contrats ou louer leurs services ?',
    media: { state: 'La chambre prépare des licences pour la sécurité privée', market: 'Les primes d’escorte frontalière agitent les chargeurs', tabloid: 'Brochure de palace, sauf la note : apporter son casque' },
    options: {
      opt_a: { label: 'Restreindre et licencier strictement le privé', outcome: 'Le monopole d’État net vaut des éloges ; les chefs de convoi soupirent du coût.' },
      opt_b: { label: 'Engager des équipes agréées pour les convois', outcome: 'Les pertes chutent aussitôt ; nos envoyés répondent à des questions pointues.' },
    },
  },
  war_peacekeep_blue: {
    title: 'L’UN demande génie militaire et médecins',
    text: 'Mission, {civicLandmark} : un câble bleu invite {country} à une opération de paix. Déployer un bataillon médico-génie ou verser une dotation logistique ?',
    media: { state: 'La diplomatie étudie la requête de génie de l’UN', market: 'Hôpitaux de campagne et ponts modulaires en vue', tabloid: 'La troupe glisse « {civicDrink} » pour charmer les alliés' },
    options: {
      opt_a: { label: 'Déployer un bataillon génie et médical', outcome: 'Les casques bleus gagnent un profond respect ; les adieux en gare émeuvent.' },
      opt_b: { label: 'Verser une importante aide logistique', outcome: 'Devoir rempli avec tact, soldats au pays ; le Trésor lâche une tranche.' },
    },
  },
  war_armsrace_budget: {
    title: 'Un voisin dévoile un radar longue portée',
    text: 'Radar, {mediaTrope} : les images d’un nouveau radar voisin tournent en boucle chez {country}. Suivre l’achat ou proposer un traité régional de transparence ?',
    media: { state: 'La défense souligne l’équilibre stable de la région', market: 'L’électronique radar monte ; le fisc guette la marge', tabloid: 'Le public se demande si l’antenne grille les mouettes' },
    options: {
      opt_a: { label: 'Suivre la dépense avec un radar neuf', outcome: 'Le ciel devient limpide ; les ministres sociaux rangent leurs listes en silence.' },
      opt_b: { label: 'Porter un traité régional de transparence', outcome: 'Des milliards restent saufs sous les bravos ; on exige de vrais contrôles.' },
    },
  },
  war_navy_patrol: {
    title: 'La prime piraterie grimpe sur les voies d’eau',
    text: 'Convois, {exportGood} : le transit sur eaux partagées renchérit pour {country}. Rénover des vedettes d’escorte ou mutualiser un suivi satellite régional ?',
    media: { state: 'Les partenaires veillent au passage sûr des cargos', market: 'Assureurs coque et suivi orbital reçoivent des offres', tabloid: 'Un cargo aperçu pour deux actuaires aux jumelles' },
    options: {
      opt_a: { label: 'Rénover des vedettes pour escorter la ligne', outcome: 'Les escortes visibles chassent la piraterie ; les cales sèches soudent tard.' },
      opt_b: { label: 'Mutualiser un suivi maritime par satellite', outcome: 'Des yeux partagés couvrent large à bas coût ; les vieux loups regrettent les cornes.' },
    },
  },
  war_airstrike_shelter: {
    title: 'Un audit teste les toits civils face aux frappes',
    text: 'Toits, {metroHub} : le génie défense juge trop fins hôpitaux et gares de {country}. Blinder d’abord les sous-sols médicaux ou étendre les radars intercepteurs ?',
    media: { state: 'Santé et défense inspectent les ouvrages civils clés', market: 'Béton armé et capteurs aériens signent des contrats', tabloid: 'Les caves blindées règlent une fuite vieille de vingt ans' },
    options: {
      opt_a: { label: 'Blinder toits et caves sûres des hôpitaux', outcome: 'Soignants et familles respirent — abri bienvenu face à l’aléa ({climateStress}).' },
      opt_b: { label: 'Étendre le réseau radar d’interception', outcome: 'Le parapluie se resserre nettement tandis que le budget frissonne.' },
    },
  },
  war_insurgency_roads: {
    title: 'Des contrebandiers tendent un guet-apens',
    text: 'Vallée, {infraBottleneck} : plus loin, un fourgon des douanes est attaqué chez {country}. Financer routes et cliniques rurales ou dépêcher des patrouilles mobiles ?',
    media: { state: 'L’ordre revient calmement sur les routes de canyon', market: 'Bitume rural et véhicules légers entrent au budget', tabloid: 'Le courrier met des semaines, mais trois convois à midi' },
    options: {
      opt_a: { label: 'Financer cliniques, écoles et routes locales', outcome: 'Le négoce légal assèche la fraude — en testant la patience du budget.', originTitle: 'Routes et cliniques reculées' },
      opt_b: { label: 'Envoyer des patrouilles mobiles sur crêtes', outcome: 'Les dépôts cachés disparaissent vite ; les barrages freinent les vergers.' },
    },
  },
  war_siege_granary: {
    title: 'Un exercice révèle quatre jours de vivres',
    text: 'Grenier, {marketHub} : malgré l’abondance, un test révèle quatre jours de stock urbain chez {country}. Bâtir des silos métros ou aider les fermes périurbaines ?',
    media: { state: 'La sécurité alimentaire chiffre les réserves urbaines', market: 'Constructeurs de silos et ceintures vertes sollicités', tabloid: 'Épices « {foodRitual} » dévalisées dès l’annonce du test' },
    options: {
      opt_a: { label: 'Construire de profonds silos métropolitains', outcome: 'Les réserves montent haut pour les jours maigres, avec entretien régulier.' },
      opt_b: { label: 'Subventionner les ceintures fermières proches', outcome: 'Légumes frais garnissent les tables tout en assurant moitié du stock vital.' },
    },
  },
  war_spy_cipher: {
    title: 'Un micro trouvé sous la théière d’ambassade',
    text: 'Micro, {civicDrink} : en préparant la tasse, un courrier de {country} repère une puce d’écoute. Passer aux lignes chiffrées ou expulser les attachés ?',
    media: { state: 'La diplomatie réaffirme la sûreté des liaisons d’État', market: 'Téléphonie chiffrée et audits de balayage en plein boom', tabloid: 'Le micro captait surtout des débats féroces sur le sucre' },
    options: {
      opt_a: {
        label: 'Équiper les ambassades de lignes chiffrées',
        outcome: 'Bascule fluide en silence, ne livrant aux curieux qu’un souffle statique.',
        fallbackOutcome: 'Faute de moyens, un chiffrement d’attente colmate maladroitement les fuites.',
      },
      opt_b: { label: 'Expulser les attachés étrangers impliqués', outcome: 'La presse salue la fermeté ; les visas d’affaires gèlent en une nuit.' },
    },
  },
};

export default EVENT_SKELETONS_A;
