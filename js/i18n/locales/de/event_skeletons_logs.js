/**
 * Culture ambient log event skeletons (95 keys, de).
 * Short appositive openings place a distinctive culture slot inside the first 15 chars
 * using case/gender/number-neutral nominative framing.
 * Era-[1,2,3] entries avoid anachronistic buzzwords; waterfront items stay landlocked-safe.
 */
export const EVENT_SKELETONS_LOGS = {
  clog_dis_typhoon_shutter: {
    title: 'Baumärkte melden Ausverkauf bei Sturmband',
    text: 'Klebeband ({marketHub}): Schon im Morgengrauen waren Rollen vergriffen, als Läden in {country} Scheiben vor einer Böenfront kreuzweise abklebten.',
    media: { state: 'Wetteramt rät zum Sichern von Läden und Balkontöpfen', market: 'Klebeband und Batterien verzeichnen flotten Frühumsatz', tabloid: 'Ein Eckcafé klebte aus Sturmband ein akkurates Kunstmosaik ans Fenster' },
  },
  clog_dis_drought_lawn: {
    title: 'Parks tauschen durstigen Rasen gegen Kies',
    text: 'Nachlese ({climateStress}): Stadtgärtner in {country} ersetzten durstige Rasenflächen durch heimische Kiesbeete und zähe Kleinsträucher.',
    media: { state: 'Wassersparende Parkpflege schreitet ruhig nach Plan voran', market: 'Robuste Setzlinge und Gartenkies leicht stärker gefragt', tabloid: 'Viertelhunde trauern über die Frührente der drehenden Rasensprenger' },
  },
  clog_dis_tsunami_sign: {
    title: 'Leuchtpfeile bergauf frisch gestrichen',
    text: 'Leitfarbe ({civicLandmark}): Nachleuchtende Wegweiser bergauf erhielten frischen Anstrich für Nachtjogger und Uferspaziergänger in {country}.',
    media: { state: 'Einsatzkräfte erneuern leuchtende Höhen-Fluchtzeichen', market: 'Kommunale Reflexfarben-Pflege bleibt sauber im Etat', tabloid: 'Verirrte Touristen folgten Pfeilen direkt zum besten Sonnenuntergang' },
  },
  clog_dis_locust_net: {
    title: 'Gärtner spannen Netz über Marktkräuter',
    text: 'Kräuter ({foodRitual}): Laute Sommerinsekten lockten Gärtner in {country} dazu, feine weiße Netze wie winzige Pavillons zu spannen.',
    media: { state: 'Agrarberatung empfiehlt feine Netze statt starker Chemie', market: 'Frische Kräuter etwas straffer, Schutznetze flott gefragt', tabloid: 'Zikaden zirpten so laut, dass Händler gratis Naturhall erhielten' },
  },
  clog_dis_oilspill_bird: {
    title: 'Spülmittel-Vogelrettungskurs füllt Saal',
    text: 'Kurs ({youthTrend}): Wochenendhelfer füllten eine Gewässerstation in {country}, um das sanfte Waschen öliger Übungsfedern zu trainieren.',
    media: { state: 'Jugend-Schutzübungen stärken lokale Gewässerbereitschaft', market: 'Milde Pflanzenspülmittel genießen freundliche Beachtung', tabloid: 'Die Übungs-Quietscheenten verließen den Kurs glänzender als Porzellan' },
  },
  clog_dis_dam_tour: {
    title: 'Überlaufbrücke öffnet für Herbstspaziergang',
    text: 'Spaziergang ({energySource}): Ingenieure öffneten einen Überlaufsteg, damit Familien in {country} die saisonalen Fluttore besichtigen konnten.',
    media: { state: 'Große Speicheranlagen laden zum sicheren Herbst-Tag ein', market: 'Landgasthöfe und Pendelbusse melden leichte Zuwächse', tabloid: 'Die häufigste Besucherfrage blieb, ob ganz unten Riesenfische lauern' },
  },
  clog_dis_glacier_post: {
    title: 'Jahrhundertalte Schneelinien-Fotos ausgestellt',
    text: 'Galerie ({heritageGuild}): Archivare in {country} hängten hundert Jahre alte Kamm-Aufnahmen neben klare Morgenfotos – ruhiger Andrang im Saal.',
    media: { state: 'Klimafoto-Archive zeigen langfristige Höhenveränderungen', market: 'Öko-Reisehefte und Fachbücher häufiger ausgeliehen', tabloid: 'Ein Rentner entdeckte in einer 1920er-Ecke das Maultier seines Opas' },
  },
  clog_dis_coral_glass: {
    title: 'Riffschonende Sonnencreme am Kiosk ausverkauft',
    text: 'Vorlauf ({festival}): Vor den Ausflügen waren mineralische, gewässerschonende Cremes an Reiseständen in {country} vor der Nachlieferung leer.',
    media: { state: 'Grüne Reiseführer fördern öko-zertifizierte Pflegeartikel', market: 'Saubere Kosmetik und Reisebedarf wachsen stetig', tabloid: 'Verkäufer scherzen, dicke Zinkcreme lasse Gäste glänzen wie Glasur' },
  },
  clog_econ_energy_meter: {
    title: 'Smart-Meter-Tafel weckt Stromspar-Ehrgeiz',
    text: 'Sparliste ({energySource}): Eine anonyme Haus-Spartafel machte Nachbarn in {country} über Nacht zu eifrigen Lichtschalter-Rivalen.',
    media: { state: 'Freiwillige Spitzenkappung stützt abendliche Netzreserven', market: 'Smarte Zähler und sparsame Geräte leicht im Aufwind', tabloid: 'Haus drei hielt Mondlicht-Runden ab ({civicDrink}), um Platz eins zu sichern' },
  },
  clog_econ_infra_bridge: {
    title: 'Frischer Anstrich hebt Laune auf Überführung',
    text: 'Anstrich ({infraBottleneck}): Morgens glänzte alles in frischem Schieferblau – pendelnde Schlangen in {country} fuhren ganz ohne Sperrung vorbei.',
    media: { state: 'Vorbeugender Brückenanstrich vor Quartalsplan beendet', market: 'Schutzlacke und Wartungstrupps laufen stabil im Takt', tabloid: 'Autofahrer fordern, einen Pfeiler als riesigen Barcode zu bemalen' },
  },
  clog_econ_port_ferry: {
    title: 'Zoll spart vierzig Minuten je Paket',
    text: 'Pakete ({exportGood}): Sendungen verließen Depots in {country} deutlich flotter, nachdem neue Scanner-Spuren vierzig Minuten Wartezeit strichen.',
    media: { state: 'Zoll-Digitalisierung senkt Reibung für kleine Exporteure', market: 'Regionaler Paketumschlag legt an Handelstischen zu', tabloid: 'Altgediente Stempelbeamte gönnten ihren Handgelenken frühen Feierabend' },
  },
  clog_econ_fund_audit: {
    title: 'Reservebericht gewinnt Design-Goldpreis',
    text: 'Drucksache ({bureaucracyProp}): Das nüchterne Jahresheft der Staatsreserve von {country} räumte unerwartet einen nationalen Grafikpreis ab.',
    media: { state: 'Verständliche Finanzhefte ernten breites Bürgerlob', market: 'Klare Reserveberichte beruhigen langfristige Bonddesks', tabloid: 'Die Jury gab zu, Kurven übersprungen, aber die Farben geliebt zu haben' },
  },
  clog_econ_mining_museum: {
    title: 'Alter Steinbruch lädt zum Akustikkonzert',
    text: 'Steinbruch ({flagshipIndustry}): Unter warmen Lampen spielten Streicher vor Publikum in {country} – das glasklare Naturecho verblüffte alle.',
    media: { state: 'Ehemalige Industriestätten blühen als Kulturorte auf', market: 'Abendliche Konzerte beleben umliegende Gaststätten', tabloid: 'Beim Schlussapplaus verneigte sich der Dirigent höflich vorm Echo' },
  },
  clog_econ_harvest_fair: {
    title: 'Siegerkürbis braucht Gabelstapler',
    text: 'Herbstwaage ({marketHub}): Für den riesigen Siegerkürbis in {country} musste zum Wiegen eigens ein Lager-Gabelstapler geliehen werden.',
    media: { state: 'Herbstmessen zeigen belastbare regionale Landwirtschaft', market: 'Spezialitätenstände und Ausflugszüge bleiben belebt', tabloid: 'Die Siegerin verriet, den Ranken früh Volkslieder vorgesummt zu haben' },
  },
  clog_econ_tourism_stamp: {
    title: 'Bahnhofsstempel locken zu Sonntagsrunden',
    text: 'Stempel ({transitMode}): Kleine Haltepunkte führten geschnitzte Sammelstempel ein und schickten Pendler in {country} sonntags ins Umland.',
    media: { state: 'Mikro-Tourismusstempel bringen freundliche Nebenbahn-Gäste', market: 'Nebenzeittickets und Sammelhefte verkaufen sich flott', tabloid: 'Ein Sammler schaffte alle Stempel und aß nebenbei in sechs Nudelläden' },
  },
  clog_dip_rail_dining: {
    title: 'Grenzexpress erhält Doppelküchen-Wagen',
    text: 'Speisewagen ({transitCorridor}): Im Schnellzug kombiniert ein neuer Frühstückswagen frische Brötchen aus {country} mit Nachbars Obstkonfitüre.',
    media: { state: 'Grenzbahn-Gastlichkeit vertieft alltägliche Nachbarschaft', market: 'Auslastung und Bordverkauf im Grenzverkehr steigen leicht', tabloid: 'Kult-Hit an Bord: Nachbars Kekse, dazu {civicDrink}' },
  },
  clog_dip_maritime_regatta: {
    title: 'Freundschafts-Flottille lockt Wochenendgäste',
    text: 'Flottille ({festival}): Großsegler-Modelle und Gastcrews von Partnerhäfen öffneten Ufer-Schauen vor fröhlichen Besuchern in {country}.',
    media: { state: 'Maritimer Kulturaustausch stärkt warmen Regionalgeist', market: 'Uferlokale und Souvenirstände melden sonnige Zahlen', tabloid: 'Kinder fragten Kapitäne, ob Messingkompasse auch Snacks aufspüren' },
  },
  clog_dip_canal_lantern: {
    title: 'Alte Schleuse feiert millionsten Kahn',
    text: 'Laternen ({heritageGuild}): Ehrenamtliche hängten warme Papierlampen an eine alte Schleuse in {country} zur millionsten sicheren Durchfahrt.',
    media: { state: 'Binnenwasserstraßen feiern sichere moderne Frachtmarke', market: 'Emissionsarme Binnenschifffahrt hält Stückkosten niedrig', tabloid: 'Schiffer Nummer eine Million bekam Rosen samt Kiste ({civicDrink})' },
  },
  clog_tech_ocean_kelp: {
    title: 'Schwimmcafé serviert knuspriges Algenbrot',
    text: 'Ponton ({youthTrend}): Neugierige Gäste drängten sich in einem luftigen Wassercafé in {country} für überraschend krosses Meersalat-Fladenbrot.',
    media: { state: 'Alternative Wasserkost inspiriert kreative Stadtküche', market: 'Nachhaltige Algensnacks gewinnen zarten Schwung', tabloid: 'Tischkarten warnen: Sonnenhut und das letzte krosse Stück festhalten' },
  },
  clog_wrd_cable_map: {
    title: 'Retro-Seekabelposter bis Mittag vergriffen',
    text: 'Museumsshop ({metroHub}): Ein Vintage-Poster sämtlicher Tiefseekabel mit Anschluss an Netze von {country} war noch vor Mittag ausverkauft.',
    media: { state: 'Telekom-Schau zeigt unsichtbare globale Datenadern', market: 'Museumsdrucke liefern erfreuliche Saisonmargen', tabloid: 'Käufer merkten: Jedes verschlafene Katzenfoto schwimmt um die halbe Welt' },
  },
  clog_dis_quake_drill: {
    title: 'Grundschüler glänzen mit Mini-Schutzhelmen',
    text: 'Schuldrill ({civicLandmark}): In zwanzig Sekunden duckten sich Grundschüler in {country} unter Tische – mit gelben Mini-Bauhelmen.',
    media: { state: 'Regelmäßige Schulübungen halten Notfallroutinen wach', market: 'Kindgerechte Schutzsets halten stabile Kommunalorders', tabloid: 'Ein Erstklässler verlor zwei Sekunden für die Rettung seines Plüschbärs' },
  },
  clog_dis_volcano_spa: {
    title: 'Geologen melden besonders gemütliche Quellen',
    text: 'Quellcheck ({energySource}): Geologen meldeten in {country} ruhige Schlote – plus den heiteren Vermerk, die Thermalbecken seien ideal warm.',
    media: { state: 'Geothermie-Wachen bestätigen ruhige Basiswerte im Land', market: 'Thermalpensionen im Tal verbuchen vollere Wochenenden', tabloid: 'Im amtlichen PDF fehlte nur der Satz: „Badeschlappen nicht vergessen“' },
  },
  clog_dis_blizzard_plow: {
    title: 'Wortspiel-Wahl kürt Namen für Schneepflug',
    text: 'Taufe ({transitMode}): Fahrgäste stimmten zahlreich dafür, ein siegreiches Frost-Wortspiel auf das erste Räumschild in {country} zu malen.',
    media: { state: 'Spielerische Pflug-Taufe hebt winterliche Bürgernähe', market: 'Umfragen zu Kommunaldiensten ziehen sanft nach oben', tabloid: 'Kinder jubelten an Eisscheiben wie Paparazzi fürs nächste Räumschild' },
  },
  clog_dis_gridout_candle: {
    title: 'Kurzer Stromausfall weckt Balkon-Gitarre',
    text: 'Dunkelpause ({metroHub}): Fünfzehn Minuten erlosch das Licht in einem Block von {country}; Nachbarn zündeten Laternen an und sangen zur Gitarre.',
    media: { state: 'Netztrupps beheben kurze lokale Störung rasch', market: 'Einzelner Hausausfall lässt Industrielast unberührt', tabloid: 'Als Straßenlampen wieder angingen, rief der halbe Hof „Zugabe!“' },
  },
  clog_dis_smog_breeze: {
    title: 'Klare Herbstfront zeigt ferne Gipfel',
    text: 'Fernsicht ({civicLandmark}): Eine frische Kaltfront fegte den Himmel blank und schenkte Pendlern in {country} vor dem Frühstück Bergpanorama.',
    media: { state: 'Günstige Herbstwinde heben landesweit Luftwerte', market: 'Wanderausrüstung und Dachcafés leicht im Plus', tabloid: 'Feeds füllten sich mit tausend fast identischen Fotos desselben Blaus' },
  },
  clog_dis_sinkhole_cone: {
    title: 'Bautrupp flickt sture Delle vorm Morgengrauen',
    text: 'Asphalt ({infraBottleneck}): Vor Sonnenaufgang ebneten Bautrupps eine berüchtigte Seitenstraßen-Delle und beendeten den Slalom in {country}.',
    media: { state: 'Schnelltrupps beheben kleinere Fahrbahnschäden flott', market: 'Laufende Asphaltpflege bleibt bequem im Etatrahmen', tabloid: 'Anwohner verabschiedeten gerührt den Pylon nach zwei Wochen Wache' },
  },
  clog_dis_acidrain_ph: {
    title: 'Schullabor misst saubersten Regen seit zehn Jahren',
    text: 'Messwert ({climateStress}): Zwischen Wetterphasen maßen Oberstufen-Chemiker in {country} den reinsten Regenwert seit einem vollen Jahrzehnt.',
    media: { state: 'Dauerhafte Luftnormen liefern messbar besseren Regen', market: 'Saubere Industrieauflagen gewinnen breiten Beifall', tabloid: 'Die Chemielehrerin feierte mit zwei zusätzlichen Titrations-Aufgaben' },
  },
  clog_dis_asteroid_star: {
    title: 'Sternschnuppen füllen Hügel mit Decken',
    text: 'Nachthimmel ({festival}): Wie zum großen Fest zogen harmlose Meteore Menschen in {country} auf Wiesen – mit Klappstuhl, Pyjama und {civicDrink}.',
    media: { state: 'Sternwarten-Streams locken Familien zum Meteor-Maximum', market: 'Picknickdecken, Thermoskannen und Ferngläser flott gefragt', tabloid: 'Jede helle Spur weckte zehn Wünsche zugleich nach kürzeren Montagen' },
  },
  clog_econ_tradewar_label: {
    title: 'Käufer vergleichen Herkunftssticker beim Tee',
    text: 'Etikett ({civicDrink}): Am Morgen tauschten Käufer in {country} heiter Notizen zu winzigen Herkunftsaufdrucken unter Marmeladengläsern aus.',
    media: { state: 'Alltagskäufer zeigen reges Interesse an Herkunftssiegeln', market: 'Heimische Vorratswaren und Importe ruhig im Gleichgewicht', tabloid: 'Eine Konservenfabrik druckte „nebenan abgefüllt“ größer als die Frucht' },
  },
  clog_econ_chips_wafer: {
    title: 'Hochschule öffnet Studenten-Lithografielabor',
    text: 'Campus ({flagshipIndustry}): Eine Fachhochschule in {country} weihte ein blitzblankes Chip-Lehrlabor ein – von Erstsemestern komplett gebucht.',
    media: { state: 'Technische Hochschulen erweitern praktische Mikroelektronik', market: 'Labortechnik-Anbieter und Hochschulbande wachsen', tabloid: 'Erste Reinraum-Gruppenfotos erinnerten stark an fröhliche Astronauten' },
  },
  clog_econ_housing_balcony: {
    title: 'Genossenschaftsbau gewinnt Schatten-Preis',
    text: 'Architektur ({metroHub}): Ein schlichter Wohnblock in {country} erhielt Design-Ehren für berankte Innenhöfe, die kühle Querlüftung ziehen.',
    media: { state: 'Passive Kühlung bietet praktischen Komfort im Neubau', market: 'Sonnenschutz-Lamellen und Mauerwerk wecken Interesse', tabloid: 'Mieter prahlen, die Klimaanlage im Juli nur zweimal berührt zu haben' },
  },
  clog_econ_strike_coffee: {
    title: 'Mittagsstreik endet bei warmem Gebäck',
    text: 'Laderampe ({marketHub}): Ein höflicher Mittagsprotest in {country} endete glatt, als Chefs warmes Gebäck brachten und Schichtwünsche abzeichneten.',
    media: { state: 'Konstruktiver Dialog löst Lager-Schichtfrage rasch', market: 'Einstündige Pause kaum spürbar im Tagesversand', tabloid: 'Zuschauer kürten es zum knusprigsten, bestriechenden Tarifvertrag' },
  },
  clog_econ_tariff_cheese: {
    title: 'Zollzeile senkt Zitruspreise um zwei Münzen',
    text: 'Zeilen-Edit ({bureaucracyProp}): Eine stille Code-Änderung drückte Festtags-Zitruspreise in Eckläden von {country} um zwei kleine Münzen.',
    media: { state: 'Technische Zolltarif-Pflege greift ohne Störung', market: 'Saisonale Obstimporte ergänzen heimische Gärten glatt', tabloid: 'Nur Lohnsoftware-Coder merkten es und patchten nach Mitternacht Kommas' },
  },
  clog_econ_pension_chess: {
    title: 'Seniorentreff erweitert Abendschach-Runde',
    text: 'Steintische ({civicLandmark}): Zwölf neue Tische unter Bäumen machten die Abendschach- und Gehrunde von Ruheständlern in {country} zum Magneten.',
    media: { state: 'Aktive Senioren-Parks erweitern Freizeitangebot am Abend', market: 'Bequeme Gehschuhe und Freizeitklubs stetig gefragt', tabloid: 'Die alte Regel schweigender Kiebitze überlebte selten den dritten Zug' },
  },
  clog_pol_coup_rumor_cat: {
    title: 'Viraler Konvoi entpuppt sich als Lunch-Flotte',
    text: 'Gerücht ({mediaTrope}): Aufregung über zehn dunkle Vans in {country} endete in Gelächter – eine Filmcrew lieferte frühe Boxen ({foodRitual}).',
    media: { state: 'Polizei bestätigt: Morgenkonvoi gehörte einer Filmcrew', market: 'Kurzes Gerücht verfliegt ohne Spur im Handelssaal', tabloid: 'Der Produzent dankte herzlich und nannte sofort den Kinostart' },
  },
  clog_pol_census_surname: {
    title: 'Statistikamt nennt beliebteste Babynamen',
    text: 'Hitliste ({bureaucracyProp}): Lebhafter als Aktenstaub wurde die jährliche Babynamen-Liste in {country} zur meistgelesenen Amtsdrucksache.',
    media: { state: 'Statistikamt teilt jährlichen Bericht zu Vornamentrends', market: 'Personalisierte Geschenke und Kinderbücher reagieren flott', tabloid: 'Platz eins ist so beliebt, dass ein Ruf fünf Köpfe im Raum dreht' },
  },
  clog_pol_const_pocket: {
    title: 'Taschen-Verfassung auf dem Campus im Trend',
    text: 'Büchlein ({youthTrend}): Schmale Leinen-Ausgaben der Verfassung von {country} landeten in Stoffbeuteln und gingen überraschend in Zweitauflage.',
    media: { state: 'Kompakte Verfassungshefte begeistern junge Leser', market: 'Unidruckereien verzeichnen flotte Taschenbuch-Auflage', tabloid: 'Erstis loben, das Heft stabilisiere auch wackelige Hörsaaltische' },
  },
  clog_pol_amnesty_book: {
    title: 'Atlas nach vierzig Jahren zurückgesandt',
    text: 'Paket ({heritageGuild}): In Packpapier kehrte ein vierzig Jahre überfälliger Bücherei-Atlas in {country} samt charmanter Entschuldigung zurück.',
    media: { state: 'Mahnfreie Rückgabewoche rettet Dutzende Altbestände', market: 'Bibliotheksausweise und Wochenendbesuche leicht im Plus', tabloid: 'Die Leitung strich eine Riesenstrafe gegen eine Dose Pfefferminz' },
  },
  clog_pol_monarchy_guard: {
    title: 'Ehrenkapelle spielt überraschendes Pop-Medley',
    text: 'Platzkonzert ({civicLandmark}): Zeremonielle Bläser tauschten den steifen Marsch gegen ein trockenes Pop-Medley aus {country} – tosender Applaus.',
    media: { state: 'Traditionskapelle bezaubert mit verspielter Musikfolge', market: 'Platz-Kaffeestände und Stadtführungen beleben sich', tabloid: 'Der Trommler blieb steinhart – bis auf ein schelmisches Augenzucken' },
  },
  clog_pol_coalition_tea: {
    title: 'Rivalen teilen Thermoskanne im Regenschauer',
    text: 'Pause ({civicDrink}): Ein Wolkenbruch hielt zwei rivalisierende Fraktionsgeschäftsführer in {country} draußen fest – sie plauderten dampfend über Sport.',
    media: { state: 'Höflicher Umgangston im Parlament bei Regenpause gelobt', market: 'Ruhiger Stil über Parteigrenzen stützt Anleihehandel', tabloid: 'Zeugen zufolge stritten beide nur über drei vs. fünf Minuten Ziehzeit' },
  },
  clog_war_skirmish_whistle: {
    title: 'Grenzposten spielen verirrten Ball zurück',
    text: 'Ballwechsel ({transitCorridor}): Ein Volleyball hüpfte über den Zaun, bis Nachbarposten und Wachen von {country} lächelnd zurückpritschten.',
    media: { state: 'Grenzpersonal pflegt höfliche Alltagsabstimmung', market: 'Grenzfracht läuft ruhig und exakt nach Fahrplan', tabloid: 'Kommentare fragen, warum dort sonntags kein richtiges Netz hängt' },
  },
  clog_war_worldwar_archive: {
    title: 'Museum digitalisiert alte Friedensbriefe',
    text: 'Digitalisat ({heritageGuild}): Gemeinsam mit Freiwilligen scannten Archivare in {country} fragile hundertjährige Waffenstillstandsbriefe gratis.',
    media: { state: 'Historische Friedensbrief-Sammlung geht online', market: 'Digitalarchive gewinnen hochschulübergreifende Mittel', tabloid: 'Dutzende vergilbte Briefe endeten gleich: Vorfreude auf Menü {foodRitual}' },
  },
  clog_war_blockade_cargo: {
    title: 'Versicherer passen ferne Umwegkarte an',
    text: 'Hinweis ({exportGood}): Spediteure erhielten ein zweiseitiges Memo, da Frachtversicherer in {country} Karten um ferne Seemanöver aktualisierten.',
    media: { state: 'Handelsämter geben routinemäßige Schifffahrtshinweise', market: 'Fernfracht-Policen zeigen leichte Saisonanpassung', tabloid: 'Logistiker trauern um den nächsten leergemalten Textmarker auf Karten' },
  },
  clog_war_cyberwar_patch: {
    title: 'Nacht-Patch stoppt Scherz-Banner',
    text: 'Update ({metroHub}): Ein müder Sysadmin patchte um 3 Uhr morgens eine Wetterseite in {country} und stoppte Scherzbolde samt Riesen-Smiley.',
    media: { state: 'IT-Hygiene rund um die Uhr schützt Bürgerportale', market: 'Laufende Sicherheitspatches halten Etats planbar', tabloid: 'Morgens standen zwei anonyme Kisten warmes Gebäck an seiner Tastatur' },
  },
  clog_war_drone_race: {
    title: 'Uni-Rettungsdrohnen holen Regionalgold',
    text: 'Pokal ({sportObsession}): Neben den Trophäen landete Gold, als Studierende aus {country} leichte Rettungsdrohnen präzise durch Rauchringe flogen.',
    media: { state: 'Hochschulteam glänzt beim Such- und Rettungswettbewerb', market: 'Leichtakkus und zivile Avionik beobachten Absolventen', tabloid: 'Der Kapitän dankte ruhigen Daumen vom Libellen-Jagen im Garten' },
  },
  clog_war_mercenary_audit: {
    title: 'Wachbehörde schärft Ausweispflicht nach',
    text: 'Ausweis ({bureaucracyProp}): Neue Richtlinien verpflichten jeden lizenzierten Wachdienst in {country} zu einer klar prüfbaren Dienstnummer.',
    media: { state: 'Private Sicherheitslizenzen erhalten klarere Aufsicht', market: 'Geprüfte Wachfirmen genießen stabiles Kundenvertrauen', tabloid: 'Mall-Wächter loben: Glänzende Plaketten reflektieren gut im Parkhaus' },
  },
  clog_war_peacekeep_band: {
    title: 'Blaskapelle begrüßt heimkehrende Sanitäter',
    text: 'Empfang ({festival}): Wie am Feiertag begrüßten Blasmusik und Familien auf dem Rollfeld Blauhelm-Sanitäter aus {country} nach Auslandseinsatz.',
    media: { state: 'Heimkehrende Hilfssanitäter für Einsatz gewürdigt', market: 'Positives internationales Ansehen stützt Partnerschaften', tabloid: 'Selbst der Gepäckwagen blinkte sauber im Takt der Posaunen mit' },
  },
  clog_war_airstrike_radar: {
    title: 'Radar-Azubis verfolgen entlaufenen Ballon',
    text: 'Luftraum ({infraBottleneck}): Ein losgerissener Wetterballon wurde zum Live-Test, den Fluglotsen-Neulinge in {country} fehlerfrei lösten.',
    media: { state: 'Luftfahrt-Nachwuchs zeigt präzise Routineüberwachung', market: 'Heimische Flugsicherheit behält starken Regionalwert', tabloid: 'Der Ausreißer-Ballon landete sanft auf einem verdutzten Kürbisfeld' },
  },
  clog_war_insurgency_radio: {
    title: 'Höhenradio erhält Solar-Verstärker',
    text: 'Funk ({energySource}): Techniker schraubten solare Umsetzer auf ferne Grate in {country}, damit Wetterbericht und Volksmusik klar rauschen.',
    media: { state: 'Ländlicher Rundfunk wächst in abgelegenen Tälern', market: 'Insel-Solartechnik für Funk findet stetige Abnehmer', tabloid: 'Der allererste Musikwunsch half prompt beim Finden einer Ziege' },
  },
  clog_war_siege_biscuit: {
    title: 'Bäckerei erfindet schmackhaften Notkeks',
    text: 'Rezept ({foodRitual}): Mit vertrauten Gewürznoten backte der Zivilschutz in {country} krosse Notkekse, die Wanderer nun unbedingt kaufen wollen.',
    media: { state: 'Vorratswechsel verbessert Geschmack und Nährwert', market: 'Outdoor-Snack-Lizenz senkt laufende Lagerkosten', tabloid: 'Prüfer warnen: Größte Gefahr fürs Lager sind naschende Teepausen' },
  },
  clog_war_spy_pigeon: {
    title: 'Verdächtiger Fußring stammt vom Taubenklub',
    text: 'Fund ({civicLandmark}): Auf dem Sims verblüffte eine rundliche Taube mit Codering die Wachen in {country} – bis ein Klub Platz drei abholte.',
    media: { state: 'Routineprüfung am Vogelring endet mit froher Rückgabe', market: 'Brieftauben-Vereine erleben kurzes Medienecho', tabloid: 'Beim Verhör pickte die Verdächtige gelassen ein ganzes Schälchen leer' },
  },
  clog_war_proxy_brief: {
    title: 'Weißbuch wirbt für ruhige Deeskalation',
    text: 'Weißbuch ({bureaucracyProp}): Das jährliche Diplomatieheft aus {country} warb in so feiner Prosa für Dialog, dass Gesandte es tagelang zitierten.',
    media: { state: 'Außenpolitisches Weißbuch betont friedliche Ziele', market: 'Verlässlicher Tonfall beruhigt grenznahe Handelstische', tabloid: 'Sprachforscher gaben Kapitel drei eine Eins plus für Untertreibung' },
  },
  clog_war_mutiny_chef: {
    title: 'Neuer Kantineneintopf hebt Lagerlaune',
    text: 'Küche ({foodRitual}): Hausmannskost füllte die Kessel der Kasernen in {country}; die Abendschlange stand rascher als beim Morgenappell.',
    media: { state: 'Bessere Truppenküche stärkt spürbar den Zusammenhalt', market: 'Direktverträge mit Höfen stützen lokale Erzeuger', tabloid: 'Hauptleute gestehen: Beste Auszeichnung ist nun die erste Suppenkelle' },
  },
  clog_war_draft_boots: {
    title: 'Kammer liefert atmungsaktive Stiefel',
    text: 'Schuhwerk ({heritageGuild}): Hinweise alter Schuster prägten leichtere Paradestiefel für Rekruten in {country} – der Pflasterverbrauch sank klar.',
    media: { state: 'Ergonomisches Schuhwerk erhöht den Alltagskomfort', market: 'Gerbereien und Sohlenbauer sichern sich Aufträge', tabloid: 'Veteranen drückten die weichen Sohlen und murmelten: fünf Jahre zu spät' },
  },
  clog_war_ceasefire_bell: {
    title: 'Ruhiger Glockenschlag erinnert an Waffenruhe',
    text: 'Gedenken ({civicLandmark}): Drei ruhige Mittagsglocken erinnerten an einen regionalen Waffenstillstand, während {country} kurz innehielt.',
    media: { state: 'Schlichte Feiern würdigen jahrelange Waffenruhe', market: 'Stabile Friedensdividende stützt den Grenzverkehr', tabloid: 'Exakt beim dritten Schlag hoben die Platztauben in Formation ab' },
  },
  clog_war_spacewar_laser: {
    title: 'Bahnwache vermisst losen Schraubenschlüssel',
    text: 'Orbit ({sciFiTwist}): Analysten in {country} verfeinerten die Bahn eines zehn Jahre alten Werkzeugs, damit Satelliten weit ausweichen.',
    media: { state: 'Orbit-Katalogteams schützen aktive Funk-Satelliten', market: 'Präzise Trümmerwarnungen gewinnen neue Abonnenten', tabloid: 'Das Team taufte den Überschall-Schlüssel „hartnäckigster Himmelsgast“' },
  },
  clog_dip_other_stamp: {
    title: 'Gemeinsame Briefmarke ehrt Kraniche',
    text: 'Motiv ({heritageGuild}): Eine gemeinsam gestaltete Zugvogel-Marke lockte an Schaltern von {country} und Partnern frühe Sammlerschlangen.',
    media: { state: 'Sondermarke feiert grenzüberschreitende Tierwelt', market: 'Erinnerungsbögen verzeichnen freundliche Erstnachfrage', tabloid: 'Da kaum jemand Briefe schickt, wanderten fast alle direkt in Rahmen' },
  },
  clog_dip_aid_blanket: {
    title: 'Helfer-Lkw ernten Lob im Nachbarland',
    text: 'Konvoi ({transitCorridor}): Freiwillige rollten mit Decken aus {country} hinüber und ernteten warme Titelseiten-Dankesworte nebenan.',
    media: { state: 'Bürgernahe Hilfskonvois festigen gute Nachbarschaft', market: 'Gemeinnützige Fracht läuft ohne jede Verzögerung', tabloid: 'Die Fahrer kamen leer zurück – doch begraben unter geschenkten Äpfeln' },
  },
  clog_dip_embassy_garden: {
    title: 'Botschafts-Rosengarten öffnet zum Kulturtag',
    text: 'Gartentag ({civicDrink}): Duft zog durch schmiedeeiserne Tore, als Konsulate in {country} blühende Rosenrasen fürs Wochenende öffneten.',
    media: { state: 'Offene Gärten fördern entspannten Kulturaustausch', market: 'Gärtnereien und Stadtrundgänge spüren sanftes Plus', tabloid: 'Der Chefgärtner schlug Botschafter bei Selfies mit Blattlaus-Tipps' },
  },
  clog_dip_extradition_desk: {
    title: 'Justizämter halbieren Notar-Papierkram',
    text: 'Apostille ({bureaucracyProp}): Jede Mappe wog nur noch halb so viel, nachdem Ämter in {country} und Partnerstaaten Listen anglichen.',
    media: { state: 'Schlankere Notarregeln erleichtern Bürger-Behördengänge', market: 'Kosten für Beglaubigungen im Ausland sinken spürbar', tabloid: 'Briefwaagen merkten sofort: Konsulatsumschläge verloren ein halbes Pfund' },
  },
  clog_dip_bloc_plug: {
    title: 'Reisende feiern einheitliche Ladestecker',
    text: 'Adapter ({transitCorridor}): Auf Reisen herrschte Jubel, als {country} und Nachbarn endlich einheitliche Ladestecker-Normen einführten.',
    media: { state: 'Harmonische Stecker vereinfachen regionales Reisen', market: 'Zubehör-Hersteller wechseln auf einheitliche Formen', tabloid: 'Die berühmte Kabelsalat-Schublade wandert bald ins Heimatmuseum' },
  },
  clog_dip_sports_cheer: {
    title: 'Jugend-Futsalteam rettet Weiterkommen spät',
    text: 'Nachspielzeit ({sportObsession}): Fans tobten, als die Jugendauswahl von {country} in letzter Minute zum Weiterkommen ausglich.',
    media: { state: 'Jugendteam erntet Lob für kämpferisches Turnier', market: 'Spätlokale und Trikotverkäufe ziehen kurz kräftig an', tabloid: 'Der Torwart dankte purem Reflex und einem sehr großen Frühstück' },
  },
  clog_dip_debtswap_tree: {
    title: 'Prüfer bestätigen millionsten Quellbaum',
    text: 'Aufforstung ({climateStress}): Einst dürre Hänge grünten, als Prüfer den millionsten Setzling im Rahmen einer Grünanleihe von {country} zählten.',
    media: { state: 'Geprüfte Forstmarken stärken grünes Finanzvertrauen', market: 'Umwelt-Staatsanleihen ziehen treue Großanleger an', tabloid: 'Setzling Nummer eine Million trug eine Schleife höher als der Stamm' },
  },
  clog_dip_refugee_bakery: {
    title: 'Neue Fusionsbäckerei zieht Frühschlange an',
    text: 'Backstube ({marketHub}): Eine neue Bäckerei verband ferne Gewürze mit klassischem Teig aus {country} – schon bei Sonnenaufgang standen Gäste an.',
    media: { state: 'Offene Viertel helfen Neuzuzügen bei soliden Läden', market: 'Handwerkliche Imbisse zeigen stabile Vitalität', tabloid: 'Die Kardamom-Salz-Schnecke ist jeden Morgen exakt um 8:05 Uhr weg' },
  },
  clog_dip_patent_open: {
    title: 'Uni macht Keramik-Wasserfilter gemeinfrei',
    text: 'Offenbau ({heritageGuild}): Tonhandwerk traf Laborporen – eine Universität in {country} stellte Pläne für günstige Wasserfilter frei ins Netz.',
    media: { state: 'Öffentliche Forschung teilt einfache Filtertechnik', market: 'Offene Ingenieurkunst gewinnt globales Stipendienlob', tabloid: 'Zeile eins der Studie dankte einem Töpfer im Erdgeschoss für Tonreste' },
  },
  clog_dip_spyswap_chess: {
    title: 'Stiller Händedruck beendet Koffer-Panne',
    text: 'Terminal ({metroHub}): Ein kurzer Händedruck klärte ruhig eine monatelange Kurierkoffer-Verwechslung zwischen {country} und einem Rivalen.',
    media: { state: 'Konsulate lösen routinemäßige Gepäckpanne diskret', market: 'Regulärer Reise- und Handelsverkehr läuft ungestört', tabloid: 'Angeblich enthielt der Koffer Fräcke plus zwei kostbare Soßengläser' },
  },
  clog_tech_bci_music: {
    title: 'Klinikpilot hilft gelähmtem Komponisten',
    text: 'Premiere ({civicLandmark}): An einer Klinik in {country} spielte ein gelähmter Komponist warme Akkorde per nicht-invasivem Stirnband.',
    media: { state: 'Medizinische Assistenztechnik öffnet neue Kunstwege', market: 'Reha-Stirnbänder ziehen gemeinnützige Forschungsgelder an', tabloid: 'Nach fünf Minuten Applaus tupfte selbst der strenge Chefarzt die Augen' },
  },
  clog_tech_battery_bus: {
    title: 'Leise E-Busse ersetzen qualmende Linie',
    text: 'Flotte ({transitMode}): Auf schattigen Alleen in {country} rollten stille Elektrobusse – Gespräche am Gehweg sanken sofort auf Flüsterton.',
    media: { state: 'Saubere Busse senken Straßenlärm und Abgaswerte', market: 'Depot-Lader und E-Bus-Service bleiben gut ausgelastet', tabloid: 'Einzige Umstellung für Fußgänger: genauer lauschen nach Ninja-Bussen' },
  },
  clog_tech_agri_bee: {
    title: 'Stock-Mikrofone warnen Imker frühzeitig',
    text: 'Summen ({exportGood}): Winzige Mikrofone in Bienenstöcken meldeten Tonhöhen-Wandel und warnten Imker in {country} zwei Wochen vor Milben.',
    media: { state: 'Sparsame Agrarsensoren schützen wichtige Bestäuber', market: 'Akustik-Sets für Genossenschaften stetig gefragt', tabloid: 'Imker schmunzeln über tägliche „Stimmproben“ für ihre Honigbienen' },
  },
  clog_tech_print3d_bench: {
    title: 'Gedruckte Recycling-Bänke siegen im Test',
    text: 'Sitzprobe ({youthTrend}): Designer druckten geschwungene Bänke aus Flaschendeckeln und schlugen altes Eisen im Platztest von {country}.',
    media: { state: 'Recycling-Möbel schenken Stadtmüll ein zweites Leben', market: 'Kreislauf-Stadtmöbel wecken leichte Etatanstiege', tabloid: 'Bestnote: im Juli nie glühend heiß, im Januar nie eisig kalt' },
  },
  clog_tech_clone_orchid: {
    title: 'Labor bringt seltene Felsorchidee zurück',
    text: 'Botanik ({heritageGuild}): Zusammen mit Pflanzenmalern setzten Labore in {country} Hunderte einst seltene Felsorchideen wieder aus.',
    media: { state: 'Nachzuchtprogramme stärken heimische Artenvielfalt', market: 'Botanische Gärten und Ökotouren leicht im Aufwind', tabloid: 'Ranger hüteten den genauen Felsen sogar vor neugierigen Cousins' },
  },
  clog_tech_nano_window: {
    title: 'Selbstreinigendes Glas senkt Sommerkühlung',
    text: 'Fassade ({metroHub}): Zwei Bürohäuser in {country} testeten selbstreinigendes Sonnenglas und hielten im August die Stromzähler ruhig.',
    media: { state: 'Smarte Fassaden liefern schlichte Kühlersparnis', market: 'Nachrüster für Spezialglas melden Extra-Anfragen', tabloid: 'Fensterputzer feierten leichtere Schichten und mehr Zeit fürs Panorama' },
  },
  clog_wrd_meme_sign: {
    title: 'Autobahntafel gewinnt Fans mit Flachwitz',
    text: 'Tafel ({transitCorridor}): Eine Leuchtanzeige riet „Kein Grund zum Rasen, {foodRitual} wartet daheim“ – Fahrer in {country} schmolzen dahin.',
    media: { state: 'Heitere Sicherheitssprüche erhöhen die Aufmerksamkeit', market: 'Leichte Blechschäden an Feiertagen sinken marginal', tabloid: 'Leser fordern denselben Texter sofort für amtliche Steuerbescheide' },
  },
  clog_wrd_timezone_watch: {
    title: 'Turmuhr schlägt wegen Schaltsekunde doppelt',
    text: 'Uhrwerk ({civicLandmark}): Ein vergessener Stift ließ Mittag in {country} zweimal schlagen – sechzig Bonussekunden für alle Mittagspausen.',
    media: { state: 'Mechanisches Uhrenteam justiert Werk präzise nach', market: 'Elektronische Zeitstempel blieben komplett unberührt', tabloid: 'Erschreckte Tauben hoben ab, drehten eine Runde und landeten peinlich' },
  },
  clog_wrd_ghost_skate: {
    title: 'Skater machen leises Atrium zur Rollschuhbahn',
    text: 'Rollschuh ({youthTrend}): Fans mieteten eine ruhige Marmorhalle in {country} für Vinyl-Disco-Abende und belebten sämtliche Nachbarstände.',
    media: { state: 'Kreative Pop-up-Mieten beleben stille Passagen', market: 'Rollschuh-Verleih und Getränkekioske ziehen stark an', tabloid: 'Nach drei Abenden Zuschauen kaufte der Nachtwächter eigene Knieschoner' },
  },
  clog_wrd_bird_crow: {
    title: 'Schlaue Parkkrähen tauschen Müll gegen Nüsse',
    text: 'Futterbox ({marketHub}): Binnen zwei Tagen lernten Parkkrähen in {country}, Papierschnipsel gegen zwei geröstete Erdnüsse einzutauschen.',
    media: { state: 'Verspieltes Gerät fördert heitere Sauberkeitsdebatte', market: 'Mitmach-Technik lockt mehr Wochenendgäste in Parks', tabloid: 'Nachbesserung nötig: Eine Krähe riss ein Ticket geschickt in zehn Teile' },
  },
  clog_wrd_ufo_lantern: {
    title: 'Leucht-Dreieck am Himmel war Drachenklub',
    text: 'Himmelsbild ({mediaTrope}): Fast lief die Ufo-Eilmeldung, ehe sich Hobbyflieger in {country} bei einer sauberen Leuchtdrachen-Probe zeigten.',
    media: { state: 'Luftamt erinnert Nacht-Drachenklubs an Meldepflicht', market: 'LED-Lenkdrachen und Leuchtschnüre laufen flott online', tabloid: 'Der Klub bat höflich um Verzeihung – und lud alle für Samstag ein' },
  },
  clog_wrd_aicult_poem: {
    title: 'Orakel-Kiosk druckt sanfte Haikus',
    text: 'Kiosk ({marketHub}): Ein Spaßautomat verzichtete auf strenge Tipps und schenkte Passanten in {country} Dreizeiler über verdiente Ruhe.',
    media: { state: 'Verspielte Straßenkunst bringt leise Wärme ins Zentrum', market: 'Kleine Münz-Einnahmen an Kunstkiosken steigen stetig', tabloid: 'Ein müder Beamter zog drei Verse und kaufte daheim frische Blumen' },
  },
  clog_wrd_sleeptax_owl: {
    title: 'Lichthauben holen die Milchstraße zurück',
    text: 'Sternenlicht ({metroHub}): Äußere Laternen erhielten Schirme nach unten – Kinder in {country} zeigten vom Hof wieder auf die Milchstraße.',
    media: { state: 'Abgeschirmte Lampen verbinden Schutz und Nachtökologie', market: 'Blendfreie LED-Leuchten rollen planmäßig weiter aus', tabloid: 'Verwirrte Nacht-Singvögel fanden endlich zu normalem Schlaf zurück' },
  },
  clog_wrd_emoji_plaque: {
    title: 'Linienplan setzt Katze für Ruhewagen ein',
    text: 'Piktogramm ({transitMode}): Eine schlafende Katze auf Ruhewagen senkte Kabinengespräche in {country} um höfliche acht Dezibel.',
    media: { state: 'Freundliche Beschilderung erntet warmes Fahrgastlob', market: 'Emaille-Pins der Ruhekatze verkaufen sich flott', tabloid: 'Wirkt besser als Strafen – niemand weckt gern eine gedruckte Katze' },
  },
  clog_wrd_heist_key: {
    title: 'Vermisstes Bild hing hinterm Garderobenständer',
    text: 'Fehlalarm ({heritageGuild}): Kurze Panik verflog, als eine kleine Landschaft in {country} hinter dem Wintermantel-Ständer des Kurators lehnte.',
    media: { state: 'Galerie aktualisiert interne Rahmenlager-Listen', market: 'Harmloser Fehlalarm hebt Wochenendbesuche leicht', tabloid: 'Der errötete Direktor spendierte eine Woche Ausschank ({civicDrink})' },
  },
  clog_wrd_weather_rainbow: {
    title: 'Doppelregenbogen stoppt Derby für eine Minute',
    text: 'Spielpause ({sportObsession}): Ein kurzer Sonnenschauer spannte einen Doppelbogen, während rivalisierende Fans in {country} einträchtig knipsten.',
    media: { state: 'Wochenend-Derby endet sauber in fairem Sportsgeist', market: 'Wiederholungen und Fanartikel leicht im Aufwind', tabloid: 'Der Schiri gab eine Minute extra: „landschaftlich-meteorologische Pause“' },
  },
  clog_wrd_botstrike_roomba: {
    title: 'Kehrroboter umkreist Musiker bis zum Schlussakkord',
    text: 'Pflaster ({civicLandmark}): Von Zuhörern umringt umkreiste ein Kehrbot in {country} höflich einen Akkordeonspieler bis zum letzten Ton.',
    media: { state: 'Smarte Kehrsensoren meistern dichte Mengen sicher', market: 'Hutspenden und Platzcafés freuen sich über Zulauf', tabloid: 'Gäste stritten, ob er Schuhen auswich oder schlicht Walzer liebte' },
  },
  clog_wrd_moon_cake: {
    title: 'Krater-Gebäck wird Tagundnachtgleiche-Hit',
    text: 'Backkunst ({foodRitual}): Meisterbäcker prägten Blätterteig wie Mondkrater – schon mittags waren Theken in {country} leergefegt.',
    media: { state: 'Verspieltes Raumfahrt-Gebäck belebt klassische Bäcker', market: 'Saisonale Geschenkdosen heben den Viertelumsatz', tabloid: 'Feinschmecker stritten ernsthaft, ob man Nordmeer vor Südrand beißt' },
  },
  clog_wrd_vintage_tram: {
    title: 'Restaurierte Holztram fährt ausverkaufte Runde',
    text: 'Nostalgie ({transitMode}): Fans jubelten, als eine restaurierte Mahagoni-Bahn durch {country} bimmelte – drei lächelnde Generationen an Bord.',
    media: { state: 'Historische Sonderfahrten bereichern Familienausflüge', market: 'Sonntagstickets sind drei Wochen im Voraus vergriffen', tabloid: 'Schaffner knipsten Pappkarten mit zutiefst filmreifem Messingklick' },
  },
  clog_wrd_bunker_cheese: {
    title: 'Alter Tunnel reift Weltmeister-Käse',
    text: 'Reifung ({heritageGuild}): Clevere Käsereien pachteten einen kühlen alten Hangtunnel in {country} und holten direkt internationales Gold.',
    media: { state: 'Ungenutzte Stollen finden kluge kulinarische Nutzung', market: 'Gereifter Handwerkskäse und Führungen ausgebucht', tabloid: 'Einzige Nebenwirkung: verführerischer Käseduft am Nordlüfter' },
  },
  clog_dis_other_rainbow: {
    title: 'Nachbarn räumen Gullys vor dem Regen frei',
    text: 'Laubaktion ({climateStress}): Bei Warnlage harkten Nachbarn in {country} Herbstlaub von Rosten und hielten Abendschauer aus jedem Laden.',
    media: { state: 'Nachbarschaftsteams stärken lokalen Starkregenschutz', market: 'Erdgeschoss-Läden sparen teure Wasserschäden', tabloid: 'Danach stießen alle auf trockene Socken an – dazu: {foodRitual}' },
  },
  clog_pol_election_dog: {
    title: 'Hunde vor Wahllokalen erobern Feeds',
    text: 'Wahltag ({civicLandmark}): Geduldige angeleinte Hunde machten den Urnengang in {country} zu einer landesweiten Parade wedelnder Ruten.',
    media: { state: 'Wahllokale melden ruhige, höfliche Beteiligung', market: 'Hundefliegen und Morgenkaffee leicht im Aufwind', tabloid: 'Ein Corgi mit Mützchen gewann inoffiziell „ruhigster Wahlbeobachter“' },
  },
  clog_pol_lobby_badge: {
    title: 'Offenes Besucherbuch beruhigt Parlamentscafé',
    text: 'Transparenz ({civicDrink}): Bestellungen sanken jäh, als das Parlament in {country} seinen Flur-Besucherkalender live veröffentlichte.',
    media: { state: 'Routinemäßige Besucherlisten laufen reibungslos', market: 'Beratungsfirmen passen sich rasch klaren Regeln an', tabloid: 'Baristas seufzen: Nur noch Reporter im Regenschauer sind Stammgäste' },
  },
  clog_pol_surv_lens: {
    title: 'Datenschutzamt löscht veraltete Straßenbänder',
    text: 'Löschung ({bureaucracyProp}): Der Datenschutzbeauftragte in {country} überwachte das planmäßige Löschen drei Jahre alter Verkehrsbänder.',
    media: { state: 'Speicherprüfungen wahren gesetzliche Löschfristen', market: 'Kommunale Serverräume gewinnen frischen Speicherplatz', tabloid: 'Bürger jubeln: Verstrubbelte Brötchengänge sind endlich sicher fort' },
  },
  clog_pol_whistle_box: {
    title: 'Kummerkasten streicht achtzig tote Faxleitungen',
    text: 'Sparfund ({satireTitle}): Selbst erfahrene Amtsköpfe staunten, als ein anonymer Zettel {country} die Miete für achtzig staubige Faxleitungen sparte.',
    media: { state: 'Interne Spartipps senken alte Verwaltungskosten', market: 'Kleine Effizienzgewinne entlasten den Betriebshaushalt', tabloid: 'Das älteste Gerät bestätigte zuletzt eine Wandkalender-Bestellung' },
  },
  clog_war_navy_beacon: {
    title: 'Historisches Leuchtfeuer wechselt auf Solar-LED',
    text: 'Umrüstung ({energySource}): Ein hundertjähriges Stein-Seezeichen in {country} erhielt eine helle Solar-LED und strahlt nun weiter hinaus.',
    media: { state: 'Grüne Pflege bewahrt Denkmal und verbessert Sichtweite', market: 'Robuste Solaroptik weckt Anfragen von Häfen', tabloid: 'Ein Altwärter lächelte: heller denn je, nur weniger Petroleumduft' },
  },
  clog_tech_gene_vault: {
    title: 'Saatgutbank sichert 100.000. Sorte',
    text: 'Kältetresor ({heritageGuild}): Unter Beifall versiegelte die Samenbank von {country} ihre hunderttausendste heimische Nutzpflanzensorte.',
    media: { state: 'Meilenstein im Saatgutarchiv stärkt Ernährungsbasis', market: 'Robuste Sortenvielfalt stützt künftige Agrarforschung', tabloid: 'Eintrag 100.000 war das geliebte Päckchen lila Bohnen einer Oma' },
  },
  clog_wrd_collapse_zine: {
    title: 'Trockenes Heft kürt beste Tagtraum-Bänke',
    text: 'Satireheft ({mediaTrope}): Ein getackertes Heft bewertete ernsthaft dreißig Parkbänke in {country} nach Sonnenwinkel und Tratsch-Freiheit.',
    media: { state: 'Feine Viertel-Hefte zeigen entspannten Bürgerhumor', market: 'Kleine Buchläden und Kaffeewagen leicht belebt', tabloid: 'Vor der ruhigen Bank Nummer eins standen sonntags zwanzig Leute an' },
  },
  clog_wrd_cat_station: {
    title: 'Bahnhofskatze schläft auf dem Drehkreuz',
    text: 'Berufsverkehr ({transitMode}): Pendler in {country} schlichen höflich auf Zehenspitzen, um den dicken Tigerkater auf Tor zwei nicht zu wecken.',
    media: { state: 'Beliebtes Bahnhofsmaskottchen versüßt den Arbeitsweg', market: 'Pfoten-Sondertickets binnen dreißig Minuten vergriffen', tabloid: 'Das Amt klärt auf: Gehalt beträgt exakt zwei Dosen Fisch im Monat' },
  },
};

export default EVENT_SKELETONS_LOGS;
