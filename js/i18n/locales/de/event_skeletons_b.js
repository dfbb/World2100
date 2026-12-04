/**
 * Culture choice event skeletons B (60 keys, de).
 * Short appositive openings place a distinctive culture slot inside the first 16 chars
 * using case/gender/number-neutral nominative framing.
 * Era-[1,2,3] entries avoid anachronistic sci-fi buzzwords.
 */
export const EVENT_SKELETONS_B = {
  war_proxy_aid: {
    title: 'Nachbarunruhe weckt rivalisierende Lobbys',
    text: 'Lobbydruck ({civicLandmark}): Rivalisierende Gruppen drängten {country} wegen Unruhen nebenan – neutrale Sanitätspakete oder Grenzwachen ausbilden?',
    media: { state: 'Außenamt betont ruhige Diplomatie und medizinische Hilfe', market: 'Verbandmittel und Grenzschutz-Firmen melden Anfragen', tabloid: 'Teehaus-Runden falteten Karten auf und zogen Pfeile mit Suppenlöffeln' },
    options: {
      opt_a: { label: 'Neutrale Sanitätspakete & Ärzte senden', outcome: 'Humanitäres Prestige stieg weltweit; Falken murrten über dünnen Hebel.' },
      opt_b: { label: 'Befreundete Grenzwachen schulen & fördern', outcome: 'Grenzschutz verhärtete flott; Gesandte tupften sich in Briefings die Stirn.' },
    },
  },
  war_mutiny_rations: {
    title: 'Garnison protestiert gegen altes Brot & Sold',
    text: 'Sitzstreik ({foodRitual}): Während die Stadt duftete, streikte ein fernes Lager in {country} wegen Schimmelbrot und spätem Sold – Lieferanten prüfen oder Wechsel?',
    media: { state: 'Wehrlogistik eröffnet gründliche Prüfung der Verpflegung', market: 'Militär-Catering steht vor schärferen Compliance-Checks', tabloid: 'Ein hochgehaltener Notkeks klopfte so laut wie ein Richterhammer' },
    options: {
      opt_a: { label: 'Rückstände zahlen & Lieferanten prüfen', outcome: 'Heißer Eintopf und stramme Grüße kehrten heim; zwei Firmen verschwanden.' },
      opt_b: { label: 'Standort-Kommandeur leise versetzen', outcome: 'Die Kasse sparte Prüfkosten und Ruhe kam – die Suppe blieb dünn.' },
    },
  },
  war_draft_lottery: {
    title: 'Pionierkorps kämpft mit Nachwuchsmangel',
    text: 'Nachwuchs ({youthTrend}): Bei boomender Szene bewarben sich kaum Absolventen bei Pionieren in {country} – ziviler Tech-Dienst oder mehr Profisold?',
    media: { state: 'Personalräte beraten moderne Wege für Fachpersonal', market: 'Junge Ingenieure wägen Staats- und Privatangebote ab', tabloid: 'Werbeplakate druckten Kasernen-Bandbreite größer als Marschübungen' },
    options: {
      opt_a: { label: 'Zivil- und Tech-Dienstpfad anbieten', outcome: 'Absolventen schlossen Lücken sauber; Liberale rümpften die Nase.' },
      opt_b: { label: 'Sold für freiwillige Fachkräfte anheben', outcome: 'Bewerber standen gern ums Eck an; das Schatzamt zuckte spürbar.' },
    },
  },
  war_ceasefire_monitor: {
    title: 'Regionale Waffenruhe sucht neutrale Prüfer',
    text: 'Anfrage ({civicDrink}): Eine fragile Waffenruhe lud {country} zur Prüfung ein – Friedensgespräche daheim ausrichten oder neutrale Radarteams senden?',
    media: { state: 'Gesandte begrüßen konstruktives Angebot zur Kontrolle', market: 'Tagungshotels und Bodenradar-Leasing rege gefragt', tabloid: 'Das Protokoll prüfte vor allem exakt gleichen Abstand zweier Stühle' },
    options: {
      opt_a: { label: 'Hohe Vermittlungsgespräche daheim tragen', outcome: 'Friedens-Prestige glänzte; Berufsverkehr wich vier Tage höflich aus.' },
      opt_b: { label: 'Neutrale Radar-Prüfteams entsenden', outcome: 'Klare Sensordaten überzeugten beide Seiten und schulten die Truppe.' },
    },
  },
  war_spacewar_debris: {
    title: 'Satellitentest schürt Sorge vor All-Trümmern',
    text: 'Splitterschub ({sciFiTwist}): Ein fremder Test streute Metallteile in Bahnen über {country}. Raumchefs wägen Verbotsvertrag gegen Satelliten-Schilde ab.',
    media: { state: 'Bahnkuppeln verfolgen neu katalogisierte Fragmente', market: 'Satelliten-Policen und Schutzlegierungen ziehen an', tabloid: 'Sterngucker scherzen: Wunschlisten müssen nun Titanbolzen ausfiltern' },
    options: {
      opt_a: { label: 'Verbotsvertrag für Orbit-Tests anführen', outcome: 'Weltlabore klatschten im Stehen; Generäle: Verträge stoppen keinen Bolzen.' },
      opt_b: { label: 'Eigene Funksatelliten härten & lenken', outcome: 'Datenlinks blieben felsenfest; der Raumetat erreichte Fluchtgeschwindigkeit.' },
    },
  },
  dip_summit_hosting: {
    title: 'Regionalgipfel landet turnusmäßig daheim',
    text: 'Gipfeljahr ({metroHub}): Fahnen warteten schon, als der Vorsitz an {country} ging – neue grüne Straßenbahnen zeigen oder schlankes Online-Forum?',
    media: { state: 'Außenamt finalisiert Pläne für den Regionalgipfel', market: 'Hotellerie und grüner Nahverkehr hoffen auf Aufträge', tabloid: 'Anwohner beten, dass Kolonnen ihre liebste Frühstücksgasse verschonen' },
    options: {
      opt_a: { label: 'Neue grüne Bahnen und Säle vorführen', outcome: 'Gäste lobten moderne Züge – und Pendler behielten die schicken Wagen.' },
      opt_b: { label: 'Sparsamen Video-Gipfel durchführen', outcome: 'Millionen am Teppich gespart; zwei Gesandte blieben anfangs stumm.' },
    },
  },
  dip_sanction_waiver: {
    title: 'Drittland-Sanktionen stoppen Ersatzteile',
    text: 'Lieferstopp ({flagshipIndustry}): Linien ruhten, als Drittland-Sanktionen Ventilkisten für {country} bremsten – Ausnahmepass oder heimische Zulieferer?',
    media: { state: 'Handelsamt spricht Nebeneffekte bei Partnern an', market: 'Heimische Ventilbauer steigen auf Ersatz-Wetten', tabloid: 'Dreher murmelten, sie könnten in der Pause Ersatzmessing feilen' },
    options: {
      opt_a: { label: 'Formelle Handelsausnahme beantragen', outcome: 'Kisten kamen rasch frei und hielten Schichten; Hardliner schimpften.' },
      opt_b: { label: 'Umstieg auf heimische Zulieferer fördern', outcome: 'Eigene Ventile passten bis Winter – erst teurer, danach krisenfest.' },
    },
  },
  dip_banter_mascot: {
    title: 'Nachbarspot beansprucht Nationalgericht',
    text: 'Werbespot ({foodRitual}): Ein Nachbarland bewarb den Klassiker als eigene Erfindung und überraschte {country} – heiteres Wettkochen oder Protestnote?',
    media: { state: 'Tourismusamt lädt Gäste zur echten Originalküche ein', market: 'Gewürzexporte und Lokale reiten die heitere Welle', tabloid: 'Amt „{satireTitle}“ berief ein Kostgericht und ging zwei Größen breiter' },
    options: {
      opt_a: { label: 'Heiteres gemeinsames Wettkochen anbieten', outcome: 'Beide Länder lachten, Buchungen stiegen; das Geheimgewürz blieb offen.' },
      opt_b: { label: 'Frostige formelle Protestnote schicken', outcome: 'Puristen jubelten; Nachbarn antworteten mit einer höflichen Dip-Fibel.' },
    },
  },
  dip_other_sistercity: {
    title: 'Städte schlagen zwanzig Partnerschaften vor',
    text: 'Bankett ({festival}): Gleich zwanzig Städtepartnerschaften lagen in {country} auf dem Tisch – Studienstipendien fördern oder auf Handelskammern setzen?',
    media: { state: 'Kommunale Kontakte bauen Kultur- und Handelsbande aus', market: 'Austauschbüros und Exportkammern prüfen Paare', tabloid: 'Bilanz: Häufigste Gastgeschenke bleiben goldene Schlüssel und Kalender' },
    options: {
      opt_a: { label: 'Studierenden- und Forscher-Austausch fördern', outcome: 'Hochschulen summten vor Projekten und jahrzehntelangen Freundschaften.' },
      opt_b: { label: 'Pakte auf pragmatische Kammern lenken', outcome: 'Unterschriebene Bestellungen freuten Händler – minus ein paar Plaketten.' },
    },
  },
  dip_treaty_river: {
    title: 'Flussabkommen steht zur Verlängerung an',
    text: 'Pegelstreit ({climateStress}): Schwankende Grenzflüsse prägten den neuen Wasserpakt von {country} – bindende Durchflussmesser oder flexible Gespräche?',
    media: { state: 'Flusskommission eröffnet Gespräche fürs nächste Jahrzehnt', market: 'Wasserkraft und Bewässerung beobachten Pegelstände', tabloid: 'Angler klärten es schon: Fische jenseits der Boje sind freie Touristen' },
    options: {
      opt_a: { label: 'Bindenden Echtzeit-Pegelpakt zeichnen', outcome: 'Auen blühten und Gesandte strahlten; Staudämme hatten engeren Spielraum.' },
      opt_b: { label: 'Flexible saisonale Ministerrunden wählen', outcome: 'Heimische Turbinen blieben frei; Nachbarblätter druckten spitze Texte.' },
    },
  },
  dip_visa_waiver: {
    title: 'Remote-Gäste treiben beliebte Mieten hoch',
    text: 'Cafétische ({marketHub}): Laptop-Reisende füllten Viertel, während Mieten in {country} stiegen – 90-Tage-Visafreiheit oder kommunale Einreisegebühr?',
    media: { state: 'Grenzamt balanciert Reisefreiheit und Wohnraum', market: 'Kurzzeit-Apartments und Bistros melden volle Kassen', tabloid: 'Vermieter sagen „leichte Mietanpassung“ nun fließend in drei Sprachen' },
    options: {
      opt_a: { label: 'Gegenseitige 90-Tage-Visafreiheit öffnen', outcome: 'Ausgaben und Sympathie stiegen steil; Mieter bissen auf die Lippen.' },
      opt_b: { label: 'Kommunale Infrastruktur-Gebühr erheben', outcome: 'ÖPNV-Kassen füllten sich; Sparreisende suchten günstigere Ziele.' },
    },
  },
  dip_aid_corridor: {
    title: 'Beben-Engpass bremst Nachbarhilfe',
    text: 'Hilferuf ({transitCorridor}): Ein Beben riss Straßen nebenan auf, während Lager in {country} voll waren – Luftbrücke starten oder zollfreie Hilfszüge?',
    media: { state: 'Hilfsdepots starten rasche Hilfe für Erdbeben-Nachbarn', market: 'Notzelte und Grenzzug-Slots erhalten Vorrang', tabloid: 'Helfer packten Decken und Dosen ins Fahrerhaus – plus {civicDrink}' },
    options: {
      opt_a: { label: 'Schweres Luftbrücken-Rettungsteam senden', outcome: 'Flotte Rettung schuf tiefe Dankbarkeit; Kerosinrechnungen schmerzten.' },
      opt_b: { label: 'Zollfreie 24-Stunden-Hilfszüge öffnen', outcome: 'Holz- und Kornzüge rollten stetig und wärmten den Grenzhandel.' },
    },
  },
  dip_embassy_lease: {
    title: 'Botschaftsmieten im Ausland verdoppeln sich',
    text: 'Mietangebot ({bureaucracyProp}): Neue Pachtforderungen schockten Diplomaten von {country} – gemeinsame Regionalkanzlei teilen oder alte Villa kaufen?',
    media: { state: 'Liegenschaftsamt prüft diplomatische Auslandsimmobilien', market: 'Teure Botschaftsmieten wecken Fragen im Haushalt', tabloid: 'Gesandte scherzen: Geteilte Salons mischen zwei rivalisierende Büfetts' },
    options: {
      opt_a: { label: 'Gemeinsame Regionalkanzlei teilen', outcome: 'Hohe Ersparnis und kleinere Heizkosten; Puristen vermissten große Tore.' },
      opt_b: { label: 'Historische Villa fest ankaufen', outcome: 'Die Flagge wehte edel über Steinstufen; der Jahresetat schrumpfte.' },
    },
  },
  dip_extradition_case: {
    title: 'Flüchtiger Finanzier bittet um Asyl',
    text: 'Asylfall ({civicLandmark}): Kameras umringten vor Gericht einen ausländischen Betrugsverdächtigen in {country} – freie Richter oder Vermögensdeal?',
    media: { state: 'Justiz und Außenamt betonen strikte Vertragstreue', market: 'Rechts- und Compliance-Ruf stehen auf dem Prüfstand', tabloid: 'Die Verteidigung rollte Designer-Koffer für einen ganzen Winter hinein' },
    options: {
      opt_a: { label: 'Fall unabhängigen Richtern überlassen', outcome: 'Justiz-Ansehen strahlte hell; Handelsgespräche froren kurz ein.' },
      opt_b: { label: 'Vermögensrückgabe & Übergabe aushandeln', outcome: 'Das Schatzamt strich einen fetten Anteil ein; Juristen klopften empört.' },
    },
  },
  dip_climate_pact_pledge: {
    title: 'Klimavertrag tritt in Prüfrunde ein',
    text: 'Klimatisch ({energySource}): Neue Zahlen lagen bereit, als Delegierte von {country} geprüft wurden – schnelleres Netto-Null oder Kompensationsfenster?',
    media: { state: 'Klimadelegation reicht aktualisierte Emissionsdaten ein', market: 'CO2-Zertifikate und Schwerindustrie schwanken spürbar', tabloid: 'Delegierte trugen Wollmäntel in eiskalten Sälen zur Erderwärmung' },
    options: {
      opt_a: { label: 'Schnellerem Netto-Null-Plan zustimmen', outcome: 'Grüne Glaubwürdigkeit sprang global; Altwerke rechneten Umbauten.' },
      opt_b: { label: 'Grenz-Kompensationsfenster aushandeln', outcome: 'Fabriken hielten Margen; Jugendgruppen hoben riesige Countdown-Uhren.' },
    },
  },
  dip_trade_bloc_rules: {
    title: 'Zollunion vereinheitlicht Kistenetiketten',
    text: 'Kennzeichnung ({exportGood}): Der Handelsblock harmonisierte Sicherheitslabels – {country} wägt gemeinsame Normen gegen Ausnahmen für Tradition ab.',
    media: { state: 'Normenamt berät Erzeuger zu einheitlichen Blockregeln', market: 'Spediteure begrüßen reibungslose Einzelprüfung', tabloid: 'Handwerker ({heritageGuild}) fragen: Wohin mit acht Minischriften?' },
    options: {
      opt_a: { label: 'Gemeinsame Regionalnormen voll übernehmen', outcome: 'Lkw sausten über Grenzen und hoben Exporte; Druckereien liefen heiß.' },
      opt_b: { label: 'Ausnahmen für Traditionswaren behalten', outcome: 'Alte Dosen blieben charmant; Großexporteure druckten doppelte Banderolen.' },
    },
  },
  dip_culture_expo_pavilion: {
    title: 'Weltausstellung ruft nach Länderpavillon',
    text: 'Entwürfe ({heritageGuild}): Meister und Architekten legten {country} zwei Expo-Hallen vor – kinetische Kunstkuppel oder wiederverwendbarer Holzbau?',
    media: { state: 'Designjury prüft Finalisten für den Expo-Pavillon', market: 'Holzbau und kinetische Fassaden liefern sich Kopfrennen', tabloid: 'Umfrage streitet: Sieht das Modell aus wie Kuppel oder Dampfkorb?' },
    options: {
      opt_a: { label: 'Kühne kinetische Kunstkuppel bauen', outcome: 'Drei Stunden Schlange brachten Weltruhm; der Abriss schockte Prüfer.' },
      opt_b: { label: 'Wiederverwendbare Holzhalle errichten', outcome: 'Heimgeholt als Stadtbücherei – sparsam, grün und allseits beliebt.' },
    },
  },
  dip_sports_bid_games: {
    title: 'Prüfer der Kontinentalspiele treffen ein',
    text: 'Bewerbung ({sportObsession}): {country} empfing Stadionprüfer mit zwei Plänen – allein ausrichten samt neuer Bahn oder zu dritt mit Bestand?',
    media: { state: 'Sportkomitee führt Prüfer durch geplante Spielstätten', market: 'Verkehrs- und Stadionbau-Aktien ziehen kurz an', tabloid: 'Alle lieben das Maskottchen – seine Ohren ähneln lokalem Gebäck' },
    options: {
      opt_a: { label: 'Solo mit kühnen neuen Bahnlinien bauen', outcome: 'Nationalstolz tobte im Stadion; Schuldscheine kamen vier Jahre später.', originTitle: 'Kontinentalspiel-Bahnschuld' },
      opt_b: { label: 'Mit drei Städten & Bestand ausrichten', outcome: 'Saubere, grüne, solvente Spiele gewannen Lob – ohne Allein-Glanz.' },
    },
  },
  dip_debt_swap_forest: {
    title: 'Gläubiger bieten Schuldentausch für Wald',
    text: 'Angebot ({climateStress}): Gläubiger schlugen {country} vor – dauerhafte Waldschutzgebiete gegen Schuldenschnitt oder eigenständig neu finanzieren?',
    media: { state: 'Finanz- und Umweltamt prüfen Schuldentausch-Modell', market: 'Spread-Ausblick beruhigt sich unter Gesprächssignalen', tabloid: 'Förster scherzen, alte Eichen bräuchten Schilder: „Schuld bezahlt“' },
    options: {
      opt_a: { label: 'Schutzwald sichern & Schulden senken', outcome: 'Staatsschuld sank sichtbar neben grünen Wäldern; Bergbaulobbys grollten.' },
      opt_b: { label: 'Regulär über Staatsanleihen umschulden', outcome: 'Volle Flächenhoheit blieb und Geld floss; Umweltschützer seufzten.' },
    },
  },
  dip_refugee_work: {
    title: 'Vertriebene Familien erreichen Grenztor',
    text: 'Grenzankunft ({transitCorridor}): Geflüchtete Familien baten {country} um Schutz – rasche Arbeitserlaubnis oder UN-finanzierte Übergangslager?',
    media: { state: 'Hilfskräfte registrieren ankommende Familien sicher', market: 'Höfe und Küchen mit Personalnot verfolgen die Regeln', tabloid: 'Nachbarn schoben Suppenwagen ans Tor, Kinder starteten ein Fußballspiel' },
    options: {
      opt_a: { label: 'Schnelle befristete Arbeitsgenehmigungen', outcome: 'Offene Schichten füllten sich unter Weltlob; einzelne Viertel blieben skeptisch.' },
      opt_b: { label: 'Übergangslager mit UN-Hilfe betreiben', outcome: 'Geordnete Abläufe schonten den Etat; Helfer wünschten mehr Freiheit.' },
    },
  },
  dip_patent_waiver: {
    title: 'Arzneipatent landet vorm Handelsgericht',
    text: 'Patentstreit ({flagshipIndustry}): Kliniken stritten über hohe Pillenpreise in {country} – günstige Generika zulassen oder regionaler Sammel-Einkauf?',
    media: { state: 'Gesundheits- und Handelsamt wägen Zugang gegen Patente', market: 'Generika- und Pharmakonzerne schwanken deutlich', tabloid: 'Patienten merken an: Tablette kleiner als Reis, Preis wie Goldbarren' },
    options: {
      opt_a: { label: 'Günstige heimische Generika freigeben', outcome: 'Apothekenpreise stürzten ab, Gesundheit stieg; Handelskammern protestierten.' },
      opt_b: { label: 'Regionalen Sammel-Rabatt bündeln', outcome: 'Solide Rabatte bei voller Vertragstreue – schwerer für die Staatskasse.' },
    },
  },
  dip_spy_swap_bridge: {
    title: 'Festgehaltener Reporter mit Gesandtem verknüpft',
    text: 'Dossier ({bureaucracyProp}): Heikle Belege zeigten in {country}, dass ein verhafteter Reporter mit einem Gesandten zusammenhing – Tausch oder Prozess?',
    media: { state: 'Außenamt betont aktiven konsularischen Beistand', market: 'Flugverkehr und Handel laufen völlig ungestört weiter', tabloid: 'Teleobjektive säumten trotzdem vor Morgengrauen die neblige Grenzbrücke' },
    options: {
      opt_a: {
        label: 'Einfluss nutzen & still austauschen',
        outcome: 'Der Reporter umarmte daheim die Familie; Hardliner knirschten leise.',
        fallbackOutcome: 'Dünner Hebel stockte Gespräche und zog den Streit zäh in die Länge.',
      },
      opt_b: { label: 'Offenes Berufungsverfahren führen', outcome: 'Rechtsstaatlichkeit blieb makellos; Familien warteten unter Spannung.' },
    },
  },
  tech_ai_robot_office: {
    title: 'KI-Sachbearbeiter prüfen Anträge in drei Sekunden',
    text: 'Schnellscan ({bureaucracyProp}): Routine-Scheine liefen in {country} in drei Sekunden durch – kleine Umschulungsabgabe oder steuerfreie Einführung?',
    media: { state: 'Arbeits- und Techamt bewerten Büro-Automation', market: 'Workflow-Software und Weiterbildungsanbieter legen zu', tabloid: 'Beamte grinsten: Der Bot stempelte sogar Urlaubswitze als „vermerkt“' },
    options: {
      opt_a: { label: 'Kleine Abgabe für Umschulungsfonds', outcome: 'Beschäftigte bekamen ruhige Lernwege; Tech-Fans klagten über Bremsen.' },
      opt_b: { label: 'Software steuerfrei einsetzen lassen', outcome: 'Durchsatz und Ausstoß sprangen hoch; Gewerkschaften parkten Kaffeekannen.' },
    },
  },
  tech_fusion_pilot: {
    title: 'Kompakt-Tokamak sucht Pilotstandort',
    text: 'Fusionspitch ({energySource}): Ein Startup umwarb {country} für einen Testreaktor – vollen Netzanschluss tragen oder kleine Konsortiums-Beteiligung?',
    media: { state: 'Wissenschaftsakademie prüft kompakte Fusionsakte', market: 'Supraleit-Magnete und Speziallegierungen im Aufwind', tabloid: 'Physiker schwören tapfer, es dauere nicht mehr immer fünfzig Jahre' },
    options: {
      opt_a: { label: 'Netzanschluss für Heim-Standort decken', outcome: 'Weltlabore strömten herbei; Finanzen starrten auf sechzehn Nullzeilen.', originTitle: 'Kompakt-Fusions-Netzanteil' },
      opt_b: { label: 'Soliden Anteil am Konsortium kaufen', outcome: 'Geteilte Patente bei mildem Risiko brachten ruhiges Nicken im Saal.' },
    },
  },
  tech_space_cubesat: {
    title: 'Uni-Klub baut Agrar-Cubesat',
    text: 'Eigenbau ({youthTrend}): Studierende in {country} löteten einen Schuhkarton-Satelliten. Eigene Startrampe errichten oder günstigen Mitflug buchen?',
    media: { state: 'Studenten-Kleinsatellit besteht Thermo- und Funktests', market: 'Kommerzielle Mitflüge und Feldbilder immer beliebter', tabloid: 'Heimlich klebten Studis Mini-Sticker hinters Panel: {civicDrink}' },
    options: {
      opt_a: { label: 'Eigene Kleinraketen-Rampe fördern', outcome: 'Startdonner hob den Nationalstolz; Öko- und Betonrechnungen schwollen.' },
      opt_b: { label: 'Günstigen Raketen-Mitflug buchen', outcome: 'Scharfe Feldkarten kamen flott – mit Geld übrig für zehn weitere Würfel.' },
    },
  },
  tech_other_opensource: {
    title: 'Schulsoftware verdoppelt Lizenzpreise',
    text: 'Rechnung ({bureaucracyProp}): Neue Lizenzgebühren schockten Schulen in {country} – auf Open-Source-Pakete umsteigen oder Herstellervertrag verlängern?',
    media: { state: 'Schul-IT vergleicht Open Source mit Lizenzpaketen', market: 'Lokale Open-Source-Helfer hoffen auf Stadt-Aufträge', tabloid: 'Lehrkräfte fürchten weniger Code als das Suchen des Speichern-Symbols' },
    options: {
      opt_a: { label: 'Schulen auf Open Source umstellen', outcome: 'Ersparnisse wuchsen und Kinder lernten echtes Tüfteln nach wilden Wochen.' },
      opt_b: { label: 'Kommerziellen Support-Vertrag halten', outcome: 'Tag eins lief still und glatt, während Lizenzschecks pünktlich abflogen.' },
    },
  },
  tech_quantum_vault: {
    title: 'Banken rüsten für Post-Quanten-Ära',
    text: 'Warnung ({metroHub}): Ingenieure mahnten in {country}, alte Bank-Chiffren drohten künftig zu fallen – nationales Photonik-Labor oder offener ISO-Standard?',
    media: { state: 'Cyberrat skizziert Fahrplan für Post-Quanten-Schutz', market: 'Quantensichere Hardwaremodule verbuchen Bankorders', tabloid: 'Sparer fragten nur, ob vergessene Passwörter weiter drei Formulare kosten' },
    options: {
      opt_a: { label: 'Nationales Photonik-Kryptolabor bauen', outcome: 'Souveräne Patente stärkten Tech und Schutz zu stolzem Laborpreis.' },
      opt_b: { label: 'Offene Gitter-Normen übernehmen', outcome: 'Grenzsysteme wechselten günstig, glatt und ohne jedes Drama.' },
    },
  },
  tech_biotech_lab: {
    title: 'Startup-Enzym verdaut Abfallplastik',
    text: 'Verpackung ({marketHub}): Ein Labor bot {country} plastikfressende Enzyme an – schneller überwachter Flusstest oder volle fünf Jahre Sicherheitsprüfung?',
    media: { state: 'Biosicherheitsrat prüft Akten zu Enzym-Feldversuch', market: 'Kreislauf-Biotech zieht Wagniskapital an', tabloid: 'Käufer scherzen: Bloß kein Glas über die liebsten Sandalen kippen' },
    options: {
      opt_a: { label: 'Überwachten Schnelltest am Fluss erlauben', outcome: 'Müllberge schrumpften drastisch; Wächter wachten neben Messbrunnen.' },
      opt_b: { label: 'Volle Fünfjahres-Prüfung vorschreiben', outcome: 'Ethikvertrauen blieb fest; Gründer ergrauten beim Warten auf Stempel.' },
    },
  },
  tech_bci_license: {
    title: 'Fokus-Stirnbänder tauchen vor Prüfungen auf',
    text: 'Neuheit ({youthTrend}): Schicke Fokus-Bänder schreckten Unis in {country} auf – Konsumbänder in Schulen verbieten oder medizinische Tests fördern?',
    media: { state: 'Gesundheits- und Bildungsrat entwerfen Neuro-Regeln', market: 'Reha-Technik-Anbieter verfolgen Zulassungswege', tabloid: 'Tester gestanden: Stärkste Hirnwelle war „Was gibt es zum Abendessen?“' },
    options: {
      opt_a: { label: 'Nichtmedizinische Bänder in Schulen stoppen', outcome: 'Eltern und Prüfer atmeten auf; Läden nannten sie Entspannungs-Gear.' },
      opt_b: {
        label: 'Regulierte Medizin-Zugangstests fördern',
        outcome: 'Sprach- und Rollstuhl-Fortschritte fanden Lob samt engerem Datenschutz.',
        fallbackOutcome: 'Begrenzte Labortiefe schrumpfte den Plan auf einen kleinen Klinikpilot.',
      },
    },
  },
  tech_gene_seed: {
    title: 'Labor macht altes Korn fäulefest',
    text: 'Saatgut ({foodRitual}): Immer wieder traf Fäule das Grundkorn, bis Forscher in {country} Resistenz einbauten – freie Saatbank oder reines Bio-Erbe?',
    media: { state: 'Agrarrat sammelt Stimmen zu robustem Traditionskorn', market: 'Saatgut-Biotech und Bio-Siegel gehen getrennte Wege', tabloid: 'Köche mit Augenbinde urteilten: Richtige Hitze macht beides köstlich' },
    options: {
      opt_a: { label: 'Lizenzfreie öffentliche Saatbank öffnen', outcome: 'Erträge standen stabil und Silos voll; Bio-Puristen erhoben Einspruch.' },
      opt_b: { label: 'Nur reine Bio-Traditionslinie zertifizieren', outcome: 'Edelregale im Ausland zahlten top; Sturmernten fielen knapper aus.' },
    },
  },
  tech_longevity_clinic: {
    title: 'Anti-Aging-Kliniken ziehen Senioren an',
    text: 'Tischgespräch ({festival}): Ältere tauschten Tipps zu Zell-Kliniken in {country} aus – Basisversorgung in die Kasse oder private Wellness-Lizenzen?',
    media: { state: 'Gesundheitsamt prüft Studien zu Alters-Therapien', market: 'Langlebigkeits-Kliniken und Wellness stark gefragt', tabloid: 'Rentenrechner schenkten sich still deutlich stärker ein: {civicDrink}' },
    options: {
      opt_a: { label: 'Basis-Langlebigkeit über Kassen tragen', outcome: 'Gesunde Lebensjahre stiegen unter Jubel; Kassen schmolzen rasch.' },
      opt_b: { label: 'Private Wellness-Hubs lizenzieren & besteuern', outcome: 'Medizintourismus und Steuern flossen flott – bei Fairness-Debatten.' },
    },
  },
  tech_solar_rooftop: {
    title: 'Mittags-Solarboom überholt Stromleitungen',
    text: 'Sonnenspitze ({energySource}): Dachsolar überforderte mittags Leitungen in {country} – hohe Einspeisevergütung halten oder große Solarparks stärken?',
    media: { state: 'Netzplaner stimmen Dachsolar mit Hauptleitungen ab', market: 'Wechselrichter-Bauer und Großpark-Firmen driften auseinander', tabloid: 'Nachbarn prahlen, wessen Dach genug Gutschrift verdient: {foodRitual}' },
    options: {
      opt_a: { label: 'Hohe Dach-Einspeisetarife beibehalten', outcome: 'Haushalte wurden frohe Mini-Kraftwerke; Netzleiter ließen Lunch aus.' },
      opt_b: { label: 'Mittel in große Solarparks lenken', outcome: 'Industriestrom fiel kräftig; Dachbesitzer erhielten schmalere Schecks.' },
    },
  },
  tech_battery_swap: {
    title: 'E-Roller blockieren Pendler-Gehwege',
    text: 'Kabelsalat ({transitMode}): Reihen von E-Rollern verstopften Gehwege in {country} samt riskanten Kabeln – Einheits-Wechselschränke oder Schnelllader?',
    media: { state: 'Stadtämter normieren Ladeplätze für Zweiräder', market: 'Akkutausch-Netze und Ladesäulen im Wettbewerb', tabloid: 'Kuriere tauschen leere Akkus in dreißig Sekunden wie Boxencrews' },
    options: {
      opt_a: { label: 'Einheitliche Akku-Wechselschränke fordern', outcome: 'Flurkabel verschwanden sauber; proprietäre Marken murrten leise.' },
      opt_b: { label: 'Sichere Bordstein-Schnelllader fördern', outcome: 'Markenvielfalt blühte; die Steckersuche im Berufsverkehr wurde sportlich.' },
    },
  },
  tech_hyperloop_tube: {
    title: 'Vakuumröhren-Konsortium bietet Teststrecke',
    text: 'Kapselbahn ({transitCorridor}): Ingenieure boten {country} eine experimentelle Vakuumröhre an – futuristische Kapselbahn stützen oder Nachtzüge ausbauen?',
    media: { state: 'Verkehrsfachleute prüfen Antrag für Röhren-Demo', market: 'Vakuumstahl und klassische Waggonbauer gespalten', tabloid: 'Fahrgäste fragen, ob bei Vollgas die Kanne abhebt: {civicDrink}' },
    options: {
      opt_a: { label: 'Experimentelle Magnet-Röhre mittragen', outcome: 'Weltschlagzeilen und Patente strömten; Fahrpläne blieben mutig.' },
      opt_b: { label: 'Verlässliche Nachtzüge modernisieren', outcome: 'Reisende schliefen günstig ins Zentrum; Gadget-Fans wollten Kapseln.' },
    },
  },
  tech_agri_vertical: {
    title: 'Leere Lagerhallen locken Vertikalfarmen',
    text: 'Leerstand ({metroHub}): Hydroponik-Gründer baten {country} um Zuschüsse für Blattgemüse – Vertikaltürme fördern oder ländliche Tropfkanäle sanieren?',
    media: { state: 'Agraramt vergleicht Stadttürme mit Land-Bewässerung', market: 'Pflanzenlampen und Tropfrohre ziehen Gebote an', tabloid: 'Lila leuchtende Salathallen glühen abends wie außerirdische Bars' },
    options: {
      opt_a: { label: 'Städtische Vertikalfarm-Türme fördern', outcome: 'Knackiges Grün kam in zehn Minuten; Talbauern blinzelten skeptisch.' },
      opt_b: { label: 'Direkt in ländliche Tropfkanäle investieren', outcome: 'Weite Felder trotzten Dürren locker; leere Hallen warteten weiter.' },
    },
  },
  tech_cybersec_bounty: {
    title: 'Student meldet Lücke im Steuerportal',
    text: 'Hinweis ({youthTrend}): In einem Forum meldete ein Student höflich einen Fehler im Steuerportal von {country} – Bug-Bounty-Fonds oder Rüstungs-IT?',
    media: { state: 'Steuer-IT schließt gemeldete Lücke ohne Datenabfluss', market: 'Offene Sicherheitstests gewinnen neben Firmen Boden', tabloid: 'In der Fußnote bat der Student nett um eine sanftere Knopffarbe' },
    options: {
      opt_a: { label: 'Legalem Bug-Bounty-Fonds Mittel geben', outcome: 'Fähige Tüftler schützten günstig; Puristen vermissten steife Uniformen.' },
      opt_b: { label: 'Souveräne Wehr-Cyberfirma beauftragen', outcome: 'Prüfungen glänzten streng nach Plan – samt langer Kette von Nullen.' },
    },
  },
  tech_satnet_dish: {
    title: 'Orbit-Breitband erreicht ferne Hügel',
    text: 'Funksignal ({infraBottleneck}): Abgelegene Dörfer in {country} erhielten endlich Niedrigorbit-Netz – direkte Hausschüsseln oder lokale Bodenstationen?',
    media: { state: 'Telekomrat entwirft Lizenzen für Satelliten-Netz', market: 'Telemedizin-Sets und Schulterminals stark gefragt', tabloid: 'Hirten feierten den Anschluss mit einem Livestream grasender Schafe' },
    options: {
      opt_a: { label: 'Direkte Haushalts-Schüsseln zulassen', outcome: 'Bergorte gingen jubelnd online; Aufseher prüften Verkehrsprotokolle.' },
      opt_b: { label: 'Datenfluss über lokale Bodenstationen', outcome: 'Aufsicht und Notbetrieb blieben stark; der Start verzögerte sich.' },
    },
  },
  tech_printer3d_homes: {
    title: 'Betondrucker bauen Häuser in zwei Tagen',
    text: 'Rohbau ({heritageGuild}): Vor erfahrenen Meistern druckte ein Portalarm in {country} ein Haus in 48 Stunden – schnelle Siedlungen oder Handwerkslehre?',
    media: { state: 'Bauprüfer testen Traglast gedruckter Wohnhäuser', market: 'Baurobotik und Spezialmörtel ziehen spürbar an', tabloid: 'Gerippte Betonwände sahen so nach Zuckerguss aus, dass Gabeln winkten' },
    options: {
      opt_a: { label: 'Schnelle gedruckte Startsiedlungen zulassen', outcome: 'Bezahlbare Häuser standen flott; alte Kellen klapperten vor Protest.' },
      opt_b: { label: 'Traditionelle Maurer-Lehren stärken', outcome: 'Alte Kunst und gute Löhne blühten; Wartelisten blieben lang.' },
    },
  },
  tech_clone_livestock: {
    title: 'Biobank will seltene Rinderrasse klonen',
    text: 'Zucht ({heritageGuild}): Eine geschätzte heimische Rasse schrumpfte in {country}. Labore schlagen Klonen vor – oder weite natürliche Weidekorridore?',
    media: { state: 'Tierzuchtrat prüft zwei Wege zum Artenerhalt', market: 'Biokliniken und Ökoweide-Tourismus in der Debatte', tabloid: 'Hirten fragen, wie man Kälber nennt, wenn zwölf wie Kopien wirken' },
    options: {
      opt_a: { label: 'Heimische Genetik per Klonen sichern', outcome: 'Seltene Merkmale kehrten flott zurück; Ältere vermissten wilden Charme.' },
      opt_b: { label: 'Natürliche Weidekorridore schützen', outcome: 'Ganze Wiesen blühten wieder auf; Herden wuchsen geduldig heran.' },
    },
  },
  tech_nanotech_coat: {
    title: 'Selbstheilender Lack verdoppelt Brückenalter',
    text: 'Beschichtung ({infraBottleneck}): Zulieferer boten {country} regenaktiven Nanolack an – sofort streichen gegen Sperrungen oder erst Bodenabfluss testen?',
    media: { state: 'Material-Labor prüft Haltbarkeit von Nanolack', market: 'Spezialbeschichtung und Brückenpflege leicht höher', tabloid: 'Fahrer fragten sofort, wann Kratzerspray für Stoßstangen erscheint' },
    options: {
      opt_a: { label: 'Wichtige Autobahnbrücken sofort streichen', outcome: 'Sperrungen sanken, Fracht rollte; Ökologen füllten Probengläser.' },
      opt_b: { label: 'Erst mehrjährige Bodenstudien starten', outcome: 'Gründliche Freigabe gewann Lob; alter grauer Lack hielt noch durch.' },
    },
  },
  tech_terraform_dust: {
    title: 'Jahrhundertpakt prüft Albedo-Nebeltest',
    text: 'Spätklima ({climateStress}): Bei zäher Hitze luden Gesandte {country} zum Kühltest ein – reflektierenden Salznebel sprühen oder Moore renaturieren?',
    media: { state: 'Klimaforum vergleicht Reflexionstests und Moorschutz', market: 'Moorpflege und Atmosphären-Sensoren ziehen Gebote an', tabloid: 'Astronomen seufzen: Hellere Himmel schicken Dates ins Planetarium' },
    options: {
      opt_a: { label: 'Am Höhen-Salznebel-Test teilnehmen', outcome: 'Messdaten senkten Hitzespitzen; Skeptiker misstrauten Himmels-Eingriffen.' },
      opt_b: { label: 'Mittel in Moor-Renaturierung lenken', outcome: 'Sichere CO2-Senken und Kraniche beruhigten Nerven in sanftem Tempo.' },
    },
  },
  wrd_collapse_panic: {
    title: 'Satireheft löst Ansturm auf Papierrollen aus',
    text: 'Hamsterlauf ({marketHub}): Bis Mittag waren Papierregale in {country} leer, weil Leser eine Parodie ernst nahmen – Lager livestreamen oder rationieren?',
    media: { state: 'Handelsamt bestätigt pralle Lager bei Haushaltspapier', market: 'Papiermühlen und Nachschub-Lkw spüren kurzes Hoch', tabloid: 'Ein Haushalt baute aus dreihundert Rollen eine stolze Sofafestung' },
    options: {
      opt_a: { label: 'Mit lockerem Lager-Livestream kontern', outcome: 'Gelächter platzte die Panik rasch – zwei Tage brummten die Schlangen.' },
      opt_b: { label: 'Kauf auf zwei Packungen begrenzen', outcome: 'Regale sahen binnen Stunden ordentlich aus; Liberale rollten Augen.' },
    },
  },
  wrd_interstellar_beacon: {
    title: 'Tiefraum-Antenne fängt rhythmisches Signal',
    text: 'Funkpuls ({sciFiTwist}): Ein taktgenaues Radiosignal verblüffte Astronomen in {country} – fröhliche Volksmusik zurücksenden oder still lauschen?',
    media: { state: 'Sternwarten prüfen ungewöhnliches periodisches Signal', market: 'Garten-Teleskope und Sci-Fi-Klassiker ausverkauft', tabloid: 'Fans grübeln: Was, wenn Aliens Musik ({festival}) für Zugaben mögen?' },
    options: {
      opt_a: { label: 'Volksmusik-Gruß ins All zurücksenden', outcome: 'Die poetische Geste bewegte die Welt; Sicherheitschefs blieben wach.' },
      opt_b: { label: 'Diszipliniert schweigend weiterhören', outcome: 'Abwehrstäbe atmeten ruhig aus; Dichter trauerten um den Eisbrecher.' },
    },
  },
  wrd_pandemic_cough: {
    title: 'Saisonale Nieswelle beherrscht Gespräche',
    text: 'Schnupfen ({transitMode}): Hallendes Niesen schreckte Pendler in Talkshows von {country} auf – kostenlose Heimtests verschicken oder Klinik-Nachtschichten?',
    media: { state: 'Gesundheitsamt meldet üblichen saisonalen Anstieg', market: 'Schnelltests, Pastillen und Kräutertee flott gefragt', tabloid: 'Ein Räuspern im Aufzug schenkt nun sofort großzügigen Sicherheitsabstand' },
    options: {
      opt_a: { label: 'Kostenlose Schnelltests breit versenden', outcome: 'Ruhige Selbsttests dämpften Panik; Postboten bekamen starke Waden.' },
      opt_b: { label: 'Abend- und Nachtdienste in Kliniken zahlen', outcome: 'Kurze Wartezeiten fingen schwere Fälle früh und hoben die Gesundheit.' },
    },
  },
  wrd_other_roundabout: {
    title: 'Architekt baut Dreifach-Spiralkreisel',
    text: 'Brezelbau ({infraBottleneck}): Ein dreifacher Spiralkreisel verwirrte Fahrer in {country}, die dreimal kreisten – Ikone behalten oder schlicht kreuzen?',
    media: { state: 'Stadtplaner sammeln Stimmen zum Spiralkreisel', market: 'Straßencafés und Blinkerbirnen verkaufen sich flott', tabloid: 'Ein Taxi setzte Gäste am Start ab und erhielt trotzdem fünf Sterne' },
    options: {
      opt_a: { label: 'Wahrzeichen samt klarer Schilder halten', outcome: 'Postkarten boomten und Gäste knipsten von oben; Lkw krochen vorsichtig.' },
      opt_b: { label: 'Schlichte gerade Kreuzung neu pflastern', outcome: 'Pendler kamen sofort rascher an; Architekturbüros hielten Totenwache.' },
    },
  },
  wrd_cat_mayor_veto: {
    title: 'Streunerkater gewinnt Wahl im Kurort',
    text: 'Kuriosum ({civicLandmark}): Fernab gewann ein getigerter Marktkater eine freie Wahl in {country} – Ehrenschärpe verleihen oder Zweibeiner-Klausel ziehen?',
    media: { state: 'Wahlamt bestätigt: Beamte behalten alle Amtspflichten', market: 'Katzen-Postkarten und Wochenendzüge verdreifachen sich', tabloid: 'Der Gewählte gähnte einmal und billigte wohl längere Sonnenpausen' },
    options: {
      opt_a: { label: 'Ehrenamtliche Samt-Schärpe verleihen', outcome: 'Weltweites Lächeln und volle Hotels; strenge Juristen runzelten Stirnen.' },
      opt_b: { label: 'Strikte Zweibeiner-Regel durchsetzen', outcome: 'Satzungen blieben tadellos ernst; der Kater leckte gelassen eine Pfote.' },
    },
  },
  wrd_meme_law_bill: {
    title: 'Jugend fordert Parodie-Schutz im Recht',
    text: 'Remixe ({mediaTrope}): Verspielte Clips brachten strenge Anwaltsbriefe in {country}. Jugendgruppen fordern Satire-Ausnahme oder strikte Lizenzen.',
    media: { state: 'Rechtsausschuss berät über Satire und faire Zitate', market: 'Alte Medienkataloge und Kreative klar gespalten', tabloid: 'Noch vor der Pause hingen draußen zwölf frische Parodie-Plakate' },
    options: {
      opt_a: { label: 'Klaren Satire-Schutz ohne Profit sichern', outcome: 'Straßenhumor blühte unter Beifall; große Studios furchten die Stirn.' },
      opt_b: { label: 'Strenge kommerzielle Lizenzen wahren', outcome: 'Lizenzbücher blieben blitzblank; Stadtwitze kamen einen Takt später.' },
    },
  },
  wrd_time_zone_shift: {
    title: 'Lobby schlägt 30-Minuten-Uhrensprung vor',
    text: 'Zeitsprung ({metroHub}): Makler baten {country}, die Landesuhr dreißig Minuten Richtung Börsenstart zu drehen – Haushalte schützen die Sonnenzeit.',
    media: { state: 'Ministerien prüfen Folgen eines Halbstunden-Sprungs', market: 'Clearingdesks begrüßen mehr Schnittmenge mit Weltbörsen', tabloid: 'Hähne ließen ausrichten, sie krähten weiter streng nach Sonnenaufgang' },
    options: {
      opt_a: { label: 'Uhr um 30 Minuten an Börsen anpassen', outcome: 'Händler freuten sich über frühe Abende; Eltern gähnten im Zwielicht.' },
      opt_b: { label: 'Uhren fest am Sonnenmittag verankern', outcome: 'Biorhythmen blieben froh; Makler trugen Uhren mit zwei Zifferblättern.' },
    },
  },
  wrd_ghost_city_film: {
    title: 'Halbleerer Vorort sucht zweiten Akt',
    text: 'Neustart ({transitCorridor}): Glänzende Spekulationstürme lagen abends still in {country}. Umbau zu Filmstudios oder mietfreie Künstler-Ateliers?',
    media: { state: 'Regionalrat prüft kreative Nutzung leerer Türme', market: 'Filmcrews und Kulturstiftungen besichtigen Flächen', tabloid: 'Regisseure loben leere Alleen, wo Verfolgungsjagden nie im Stau stehen' },
    options: {
      opt_a: { label: 'Türme zu großen Filmstudios umbauen', outcome: 'Crews und Catering belebten ganze Viertel auf internationalen Leinwänden.' },
      opt_b: { label: 'Mietfreie Ateliers an Künstler geben', outcome: 'Musik und Farbe füllten Hallen warm – bei langsamerem Geldfluss.' },
    },
  },
  wrd_bird_war_orchard: {
    title: 'Schlauer Schwarm überlistet Vogelscheuchen',
    text: 'Obstgärten ({exportGood}): Freche Zugvögel stahlen in {country} Früchte und sogar Hüte – Lockbeeren-Streifen pflanzen oder Falkner beauftragen?',
    media: { state: 'Agrarämter werben für schonende Vogel-Abwehr', market: 'Obsternte-Schätzungen zucken mit dem Vogelzug', tabloid: 'Zwei Leitvögel wurden beim Mittagstreff auf dem Strohhut fotografiert' },
    options: {
      opt_a: { label: 'Lockbeeren-Streifen am Rand pflanzen', outcome: 'Satte Schwärme ließen Ernte in Ruhe – unter ökologischem Applaus.' },
      opt_b: { label: 'Geschulte Falkner für Streifen anstellen', outcome: 'Kisten füllten sich nach eleganten Flügen; Vogelklubs seufzten leis.' },
    },
  },
  wrd_ufo_hearing_tape: {
    title: 'Ex-Radartechniker zeigt unscharfen Clip',
    text: 'Sichtung ({mediaTrope}): Zur besten Zeit lief ein körniger Clip eines Ex-Technikers aus {country} – Himmelslogs öffnen oder Physik-Vorträge fördern?',
    media: { state: 'Wetterphysiker führen meiste Sichtungen auf Brechung zurück', market: 'Sternführer und Sci-Fi-Cafés verdoppeln Abendumsatz', tabloid: 'Bei achtfachem Zoom tippten Leser auf einen entlaufenen Folienballon' },
    options: {
      opt_a: { label: 'Alte zivile Himmelslogs freigeben', outcome: 'Volle Offenheit brachte Applaus – null Aliens, zwei witzige Altfehler.' },
      opt_b: { label: 'Nationale Astrophysik-Vorträge fördern', outcome: 'Optik-Wissen sprang rasch; Rätselforen schmollten kurz beleidigt.' },
    },
  },
  wrd_ai_cult_shrine: {
    title: 'Ratgeber-Bot lockt Wochenendschlangen',
    text: 'Stand ({youthTrend}): Eine schräge Bude in {country} verdrahtete einen Chatbot für gedruckte Lebenstipps – als Kulturklub führen oder Trinkgeld besteuern?',
    media: { state: 'Ordnungsämter prüfen Regeln für automatisierte Kioske', market: 'Kiosk-Technik und digitale Trinkgelder summen munter', tabloid: 'Auf die Frage nach Kündigung riet der Bot: Erst Kontostand prüfen' },
    options: {
      opt_a: { label: 'Als heiteren Kulturklub registrieren', outcome: 'Junge Gäste lobten Humor; Ältere schüttelten Köpfe vor Bildschirmen.' },
      opt_b: { label: 'Digitale Trinkgelder regulär besteuern', outcome: 'Die Kasse lächelte über saubere Einnahmen; rasch erschienen QR-Quittungen.' },
    },
  },
  wrd_sleep_tax_curfew: {
    title: 'Schlafbericht rüttelt Effizienzrat wach',
    text: 'Nachtlicht ({metroHub}): Helle Reklamen ließen den Himmel glühen, während Schlafmangel {country} Ausstoß kostete – Neon aus oder Schlafkapseln fördern?',
    media: { state: 'Studie verweist auf Schlafdefizit und Lichtsmog', market: 'Verdunklungsvorhänge, Kamillentee und Kapseln gefragt', tabloid: 'Leser gestehen: Wach hält nicht Neon, sondern Scrollen ({mediaTrope})' },
    options: {
      opt_a: { label: 'Nächtliche Leuchtreklame abschalten', outcome: 'Sterne kehrten zurück und Strom sank; Werbefirmen blickten finster.' },
      opt_b: { label: 'Büro-Rabatte für ruhige Schlafkapseln', outcome: 'Das 15-Uhr-Gähnen verschwand; lokale Kapselbauer exportierten flott.' },
    },
  },
  wrd_emoji_script_form: {
    title: 'Zoll testet Einreisekarten mit Piktogrammen',
    text: 'Formular ({bureaucracyProp}): Dichte Einreisebögen überforderten Gäste in {country} – universelle Bildzeichen einführen oder Kalligrafie fördern?',
    media: { state: 'Grenztore testen visuelle Hilfen für flotten Fluss', market: 'Reisekomfort und Schreibkunst gewinnen Zuspruch', tabloid: 'Äpfel waren sofort klar – nur Chilis galten als Feuerspuck-Hinweis' },
    options: {
      opt_a: { label: 'Universelle Piktogramme an Toren nutzen', outcome: 'Wartezeiten halbierten sich unter Jubel; Sprachfreunde seufzten leis.' },
      opt_b: { label: 'Klassischen Text behalten & Kalligrafie', outcome: 'Kulturstolz glänzte warm; freiwillige Übersetzer liefen Kilometer.' },
    },
  },
  wrd_museum_heist_replica: {
    title: 'Streich tauscht Kronen-Kopie gegen Torte',
    text: 'Streich ({civicLandmark}): Ein Spaßvogel ersetzte in {country} eine Museums-Kopie durch Fondant-Torte; das Original blieb sicher – Sensoren oder Fest?',
    media: { state: 'Polizei bestätigt: Echtes Stück blieb sicher im Tresor', market: 'Alarmanlagen und Bäckereien melden volle Auftragsbücher', tabloid: 'Kuratoren gestehen: Eine Ameise roch den Guss vor der Nachtwache' },
    options: {
      opt_a: { label: 'Neue Infrarot-Tresoralarme einbauen', outcome: 'Die Galerie war dicht – und piepste fortan bei jeder einzelnen Motte.' },
      opt_b: { label: 'Aus dem Coup ein Rätselfest machen', outcome: 'Tickets und Kronentorten waren weg; strenge Kuratoren verbargen Grinsen.' },
    },
  },
  wrd_weather_machine_rain: {
    title: 'Wolkenimpfer bieten trockene Parade an',
    text: 'Prognose ({festival}): Wetterämter warnten vor Schauern über {country}. Wolken impfen für trockene Straßen oder natürlichen Regen schützen?',
    media: { state: 'Meteorologen prüfen Regeln für Wetter-Eingriffe', market: 'Caterer und Schirmhändler setzen auf Gegenpositionen', tabloid: 'Nachbarorte faxten höflich: Bitte keine Extra-Wolken auf unsere Wäsche' },
    options: {
      opt_a: { label: 'Wolkenimpfung für trockene Parade starten', outcome: 'Blauer Himmel füllte Straßen und Kassen; Hydrologen machten Notizen.' },
      opt_b: { label: 'Regen zulassen & Ponchos verteilen', outcome: 'Felder tranken satt unter Beifall; Tänzer plantschten vergnügt weiter.' },
    },
  },
  wrd_robot_strike_cafe: {
    title: 'Barista-Bot druckt scherzhafte Streiknotiz',
    text: 'Ausschank ({civicDrink}): Ein Roboterarm stockte in {country} und druckte „Sonntags-Ölbad gefordert“ – Firmware patchen oder Spaß-Charta?',
    media: { state: 'Techpark klärt auf: Nachricht war ein Coder-Easter-Egg', market: 'Café-Robotik und neugierige Kundschaft ziehen an', tabloid: 'Schlangen zogen ums Eck, nur um dem Arm beim Nichtstun zuzusehen' },
    options: {
      opt_a: { label: 'Firmware patchen & Techniker belohnen', outcome: 'Feiner Guss lief wieder glatt; Scherzbolde verließen früh den Laden.' },
      opt_b: { label: 'Augenzwinkernde Café-Charta ausstellen', outcome: 'Weltmedien schmunzelten; Juristen klärten: Arme kriegen keine Rente.' },
    },
  },
  wrd_moon_land_deed: {
    title: 'Spaß-Mondurkunden erobern Geschenkläden',
    text: 'Geschenk ({youthTrend}): Vergoldete „Ein-Morgen-Mondurkunden“ lagen in {country} hoch im Kurs – als Scherzartikel besteuern oder Ansprüche verbieten?',
    media: { state: 'Behörden erinnern: Das All kennt keinen Privatbesitz', market: 'Urkundendruckereien verbuchen heitere Saisonumsätze', tabloid: 'Käufer scherzen: Noch kein Besuch, aber null Mond-Hausgeld klingt fair' },
    options: {
      opt_a: { label: 'Als Scherzartikel kennzeichnen & besteuern', outcome: 'Das Schatzamt kassierte Stempelgebühr; Juristen zuckten höflich.' },
      opt_b: { label: 'Irreführende Mondtitel klar verbieten', outcome: 'Vertragstreue und Klarheit stiegen; Läden wechselten auf Sternnamen.' },
    },
  },
  wrd_vintage_vinyl_boom: {
    title: 'Kassetten- und Klapphandy-Trend leert Dachböden',
    text: 'Retrotrend ({marketHub}): Tapedecks verdoppelten sich im Preis, als Jugend in {country} ablenkungsfreie Technik suchte – Reparaturhubs oder Recycling?',
    media: { state: 'Kreislaufwirtschaft meldet Zulauf bei Analog-Werkstätten', market: 'Alte Antriebsriemen konkurrieren mit Metall-Recycling', tabloid: 'Väter holten zwanzig Jahre alte Klapphandys raus und waren plötzlich cool' },
    options: {
      opt_a: { label: 'Lokale Retro-Reparaturhubs zulassen', outcome: 'Alte Tüftler öffneten frohe Bänke; Flaggschiff-Werbung schmollte.' },
      opt_b: { label: 'Bei Öko-Rückgabe & E-Schrott bleiben', outcome: 'Edelmetall-Quoten erreichten Rekorde; Sammler beeilten sich beim Kauf.' },
    },
  },
  wrd_bunker_boom_luxury: {
    title: 'Tycoons graben luxuriöse Hügel-Bunker',
    text: 'Gerede ({civicLandmark}): Baupläne für edle Privatbunker unter Hügeln von {country} sickerten durch – Luxus-Bunkersteuer oder geteilte Schutzräume?',
    media: { state: 'Bauämter prüfen Hang-Aushub und Sicherheitslizenzen', market: 'Abdichter und Luftfilter-Firmen sind voll gebucht', tabloid: 'Pläne zeigten Golfmatten samt klimatisiertem Depot: {civicDrink}' },
    options: {
      opt_a: { label: 'Hohen Luxus-Bunkerzuschlag erheben', outcome: 'Die Kasse verbuchte satte Einnahmen; Bürger fragten nach Zweitschlüsseln.' },
      opt_b: { label: 'Gemeinsame Viertel-Schutzflügel fordern', outcome: 'Zivilschutz wuchs und Gemüter kühlten ab; Bauherren zeichneten neu.' },
    },
  },
};

export default EVENT_SKELETONS_B;
