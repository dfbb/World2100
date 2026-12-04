/**
 * Culture choice event skeletons A (60 keys, de).
 * Short appositive openings place a distinctive culture slot inside the first 16 chars
 * using case/gender/number-neutral nominative framing.
 * Era-[1,2,3] entries avoid anachronistic sci-fi buzzwords.
 */
export const EVENT_SKELETONS_A = {
  dis_flood_levee: {
    title: 'Hochwasser setzt Deichen stark zu',
    text: 'Deichdruck ({metroHub}): Pegel sickerten in {country} bei scharfer Lage ({climateStress}). Das Kabinett wägt Tiefland-Schwammparks gegen höhere Betonmauern ab.',
    media: { state: 'Flutstab überwacht Pegelstände rund um die Uhr', market: 'Wasserbau-Zement und Feuchtgebiet-Firmen erhalten Gebote', tabloid: 'Wildenten erklären Uferbänke feierlich zum neuen Wasserflughafen' },
    options: {
      opt_a: { label: 'Tiefland für Schwammparks aufkaufen', outcome: 'Auen schluckten die Flutspitze; Bauträger seufzten über nasse Pläne.', originTitle: 'Schwammparks: {metroHub}' },
      opt_b: { label: 'Höhere Beton-Flutmauern rasch gießen', outcome: 'Trockene Läden jubelten; das Schilf am Gegenufer verschwand über Nacht.', originTitle: 'Flutmauern: {metroHub}' },
    },
  },
  dis_fire_brush: {
    title: 'Trockenzeit-Rauch hüllt Vororte ein',
    text: 'Rauchfront ({climateStress}): Dürre Hänge loderten in {country} (Ort: {metroHub}). Feuerwehrchefs schlagen Kontrollbrände oder schwere Löschflugzeuge vor.',
    media: { state: 'Forstämter setzen Rauchschutz-Regeln der Trockenzeit durch', market: 'Löschtanker-Charter und Holzpolicen ziehen kräftig an', tabloid: 'Balkonwäsche trägt jetzt kostenlos ein rauchiges Grillaroma' },
    options: {
      opt_a: { label: 'Geplante Kontrollbrände anordnen', outcome: 'Totholz sank stark, auch wenn Ältere über Feuer gegen Feuer murrten.', originTitle: 'Kontrollbrand-Mandat' },
      opt_b: { label: 'Schwere Löschflugzeug-Flotten leasen', outcome: 'Tiefflüge begeisterten Kameras; der Finanzminister nahm leise Magentabletten.' },
    },
  },
  dis_other_mudslide: {
    title: 'Erdrutsch kappt Hochland-Verbindung',
    text: 'Hangrutsch ({transitCorridor}): Nasse Hänge brachen ab und schnitten Bergorte in {country} ab. Ingenieure streiten über Umsiedlung oder Stahlnetze.',
    media: { state: 'Straßentrupps räumen Geröll für wichtige Frachtwege', market: 'Felsanker-Stahl und Hangvermessung ziehen spürbar an', tabloid: 'Ziegen hüpften vorbei und prüften einen fünf Kilometer langen Lkw-Stau' },
    options: {
      opt_a: { label: 'Dörfer in sichere Täler umsiedeln', outcome: 'Rutschgefahr sank dauerhaft; Rentner schleppten ihre Steinmühlen talwärts.', originTitle: 'Talumzug: {transitCorridor}' },
      opt_b: { label: 'Stahl-Fangnetze am Hang verankern', outcome: 'Alte Gassen blieben stehen; Prüfer zählen nun nach jedem Sturm die Bolzen.' },
    },
  },
  dis_quake_code: {
    title: 'Bebenprüfung rügt spröde Hochhäuser',
    text: 'Prüfbericht ({civicLandmark}): Ein Bebencheck in {country} bemängelte Altbauten per dicker Mappe ({bureaucracyProp}) – Nachrüstung oder Versicherungsgutscheine.',
    media: { state: 'Bauämter prüfen Standfestigkeit älterer Wohnblöcke', market: 'Sanierungsbüros steigen, Immobilienversicherer bleiben vorsichtig', tabloid: 'Büroteams parken Schutzhelme ordentlich am Platz – daneben: {civicDrink}' },
    options: {
      opt_a: { label: 'Nachrüstung per Zuschuss durchsetzen', outcome: 'Gerüste klapperten ein Jahr lang, bis keine Teetasse mehr zitterte.', originTitle: 'Bebencode: {civicLandmark}' },
      opt_b: { label: 'Zuschuss-Gutscheine für Bebenpolicen geben', outcome: 'Bauherren atmeten auf und Kassen blieben flott; Mieter musterten Decken.' },
    },
  },
  dis_heatwave_siesta: {
    title: 'Rekord-Hitzeglocke weicht Asphalt auf',
    text: 'Gluthitze ({marketHub}): Mittags wurde der Asphalt weich, als das Netz in {country} ächzte ({climateStress}). Pflicht-Mittagsruhe oder Spitzenkraftwerke?',
    media: { state: 'Wetterdienste raten, die grelle Mittagshitze zu meiden', market: 'Spitzenlast-Brennstoff steigt, Einkäufe wandern in den Abend', tabloid: 'Händler fordern: Gratis-Rationen ({civicDrink}) als Schutzkleidung!' },
    options: {
      opt_a: { label: 'Verlängerte Mittagsruhe anordnen', outcome: 'Bürger genossen schuldfreien Schlaf; Mittagsgastronomen blickten finster.' },
      opt_b: { label: 'Reserve-Spitzenkraftwerke voll fahren', outcome: 'Malls blieben arktisch und Werke liefen; Schlote und Rechnungen stiegen.' },
    },
  },
  dis_volcano_ash: {
    title: 'Vulkanasche legt Luftfracht lahm',
    text: 'Aschewolke ({exportGood}): Kisten stapelten sich auf Rollfeldern, als Asche den Himmel über {country} schloss. Exporteure bitten um Bahn-Umleitung oder Prämien.',
    media: { state: 'Luftämter beobachten Höhenasche rund um die Uhr', market: 'Landfracht-Raten springen, Passagierflüge pausieren', tabloid: 'Gestrandete gründeten eine Snackgilde – Menü: {foodRitual}' },
    options: {
      opt_a: { label: 'Fracht umleiten ({transitCorridor})', outcome: 'Waggons und Lkw retteten die Aufträge und senkten nebenbei Abgase leicht.' },
      opt_b: { label: 'Airlines Umweg- und Gefahrenboni zahlen', outcome: 'Eilkisten kamen pünktlich an – gefolgt von gesalzenen Triebwerksrechnungen.' },
    },
  },
  dis_blizzard_salt: {
    title: 'Eiswelle stoppt Winterkonvois',
    text: 'Kältewelle ({infraBottleneck}): Knietiefe Verwehungen lähmten Winterfracht in {country}. Das Kabinett wählt zwischen Heizreserven und bezahlter Schneewoche.',
    media: { state: 'Räumdienste und Depots aktivieren Winterprotokolle', market: 'Spotpreise für Heizstoff ziehen bei Frostprognose an', tabloid: 'Nachbarn wärmten sich ({civicDrink}) und benoteten Pflug-Drifts wie Juroren' },
    options: {
      opt_a: { label: 'Strategische Brennstoffreserven nutzen', outcome: 'Achsen blieben frei und Ausstoß stabil; Ökologen starrten auf Streusalz.' },
      opt_b: { label: 'Bezahlte Schneeruhe-Woche ausrufen', outcome: 'Gehwege füllten sich mit schiefen Schneemännern; Quartalsfracht fror ein.' },
    },
  },
  dis_gridout_battery: {
    title: 'Stromabschaltungen treffen Außenbezirke',
    text: 'Abendspitze ({energySource}): Nachlassende Leistung ließ Außenblöcke in {country} erlöschen. Planer wägen Viertel-Batterien gegen Nachtschichten ab.',
    media: { state: 'Netzleitstellen gleichen Abendlast regional aus', market: 'Batteriespeicher und Notstromgeräte rege nachgefragt', tabloid: 'Kerzenschein-Abend ({foodRitual}) wieder modern – ganz ohne Bildschirm' },
    options: {
      opt_a: { label: 'Viertel-Batteriespeicher aufbauen', outcome: 'Flackern wurde Fußnote; Ingenieure lobten Trafohäuser als Stadtkunst.', originTitle: 'Viertel-Mikronetzspeicher' },
      opt_b: { label: 'Schwerindustrie in Nachtschichten legen', outcome: 'Die Kasse blieb prall; Meister leerten Doppelkannen – Inhalt: {civicDrink}.' },
    },
  },
  dis_smog_plate: {
    title: 'Winterinversion hält dichten Smog fest',
    text: 'Inversion ({transitMode}): Dichter Winterdunst raubte in {country} die Sicht. Das Kabinett streitet über wechselnde Fahrverbote oder Gratis-Luftfilter.',
    media: { state: 'Umweltämter geben ruhige Winter-Inversionshinweise aus', market: 'Absatz von Heim-Luftfiltern und Kartuschen verdoppelt sich', tabloid: 'Wettermoderatoren zeigten ans graue Fenster: Sichtweite zwei Armlängen' },
    options: {
      opt_a: { label: 'Wechselnde Kennzeichen-Verbote verfügen', outcome: 'Nach drei Tagen war der Himmel blau; Fahrerchats brüllten drei Wochen.' },
      opt_b: { label: 'Kostenlose Haushalts-Luftfilter verteilen', outcome: 'Fahrgewohnheiten blieben heil, Filter färbten sich rascher als Tinte.' },
    },
  },
  dis_sinkhole_plaza: {
    title: 'Erdfall im Zentrum schluckt Haltestelle',
    text: 'Bodensenke ({transitMode}): Ein plötzlicher Krater riss nachts den Asphalt in {country} auf. Tiefpumpen als Ursache: Grundwasser sperren oder Schnellbeton?',
    media: { state: 'Einsatzkräfte sperren Senkstelle ohne Verletzte ab', market: 'Bodenradar-Checks und Schnellbeton leicht stärker gefragt', tabloid: 'Passanten tauften das Loch und standen brav für Erinnerungs-Selfies an' },
    options: {
      opt_a: { label: 'Tiefes Grundwasserpumpen einfrieren', outcome: 'Der Untergrund beruhigte sich langsam; Großverbraucher rechneten neu.', originTitle: 'Grundwasser-Pumpstopp' },
      opt_b: { label: 'Krater mit Schnellbeton verfüllen', outcome: 'Der Montag rollte pünktlich an; Geologen hinterließen eine höfliche Fußnote.' },
    },
  },
  dis_acidrain_stack: {
    title: 'Saurer Regen zerfrisst alte Statuen',
    text: 'Steinfraß ({heritageGuild}): Verärgerte Meister brachten bröckelnde Steinsplitter ins Parlament von {country} – Rauchgaswäscher fordern oder Harz auftragen?',
    media: { state: 'Denkmalschutz berät mit Industrie über Emissionen', market: 'Filterbauer steigen, ältere Schmelzhütten geben nach', tabloid: 'Frisches Harz lässt alte Statuen glänzen wie verpackte Vinylfiguren' },
    options: {
      opt_a: { label: 'Rauchgaswäscher für Großschlote vorschreiben', outcome: 'Der Regen wurde wieder mild; Bildhauer strahlten, Hüttenmargen zuckten.' },
      opt_b: { label: 'Denkmäler mit klarem Harz versiegeln', outcome: 'Öfen liefen ohne Pause weiter; Restauratoren pinselten und seufzten leise.' },
    },
  },
  dis_asteroid_drill: {
    title: 'Erdnaher Brocken weckt Vorsorgestreit',
    text: 'Himmelsalarm ({sciFiTwist}): Sternwarten maßen einen winzigen Risiko-Ausschlag über {country}. Forscher fordern Abwehrradar, Pragmatiker Kornspeicher.',
    media: { state: 'Bahnwächter betonen: Einschlagchance bleibt winzig', market: 'Tiefraum-Antennen und Kornspeicher-Bauer leicht bewegt', tabloid: 'Runde ({mediaTrope}) wettet: Jeder Brocken zielt direkt auf Steuerakten' },
    options: {
      opt_a: { label: 'Globales Abwehrradar mitfinanzieren', outcome: 'Wissenschaftsruhm stieg; Wähler fragten, ob es Funklöcher schließt.' },
      opt_b: { label: 'Unterirdische Stadtsilos füllen', outcome: 'Vorratsnerven ruhten rasch, während Astronomen ihre Folien wegpackten.' },
    },
  },
  econ_crash_bailout: {
    title: 'Regionalbank wackelt nach Gerüchten',
    text: 'Bankstress ({flagshipIndustry}): Liquidität fror ein, Schlangen zogen durch {country}. Notenbanker fragen: nur Kleinsparer schützen oder auch Anleihedesks?',
    media: { state: 'Finanzaufsicht nennt Kernpolster der Banken weiter solide', market: 'Nachrang-Spreads weiten sich, sichere Häfen gefragt', tabloid: 'Stammgäste in der Schlange: Hocker, Aktientipps und {civicDrink}' },
    options: {
      opt_a: { label: 'Nur Spareinlagen schützen; Anleihen offen', outcome: 'Markthändler jubelten laut; Bonddesks sagten Frühlingsbankette ab.' },
      opt_b: { label: 'Gesamtes Haus per Staatsschuld stützen', outcome: 'Interbanken-Panik verflog bis Mittag; das Schuldenbuch wuchs still.' },
    },
  },
  econ_inflation_basket: {
    title: 'Warenkorb steigt Monat für Monat',
    text: 'Preisschub ({foodRitual}): Alltagszutaten verteuerten sich spürbar in {country}. Das Schatzamt erwägt Preisdeckel, die Notenbank kreist über dem Leitzins.',
    media: { state: 'Statistikamt veröffentlicht Quartals-Warenkorbdaten', market: 'Lebensmittelhandel und Anleiherenditen reagieren nervös', tabloid: 'Sogar Amt „{satireTitle}“ packte mittags kalte Stullen aus' },
    options: {
      opt_a: { label: 'Grundpreise per Staatsrabatt deckeln', outcome: 'Esstische atmeten sofort auf, doch leere Regale schlugen den Nachschub.', originTitle: 'Grundnahrungs-Preisdeckel' },
      opt_b: { label: 'Leitzins der Zentralbank anheben', outcome: 'Preissprünge kühlten planmäßig ab; Hauskäufer starrten still auf Mails.', originTitle: 'Leitzinserhöhung' },
    },
  },
  econ_boom_windfall: {
    title: 'Exportsegen füllt Staatskasse',
    text: 'Sondergewinn ({exportGood}): Flotte Ausfuhren spülten einen unerwarteten Überschuss nach {country}. Schulden tilgen oder Bürgerschecks verschicken?',
    media: { state: 'Handelsbilanz und Steuereingänge übertreffen Etatplan', market: 'Ratingausblick hellt sich auf; Handel hofft auf Konsum', tabloid: 'Bürger gaben den fiktiven Scheck beim Mittagessen schon dreimal aus' },
    options: {
      opt_a: { label: 'Teure Staatsschulden vorzeitig tilgen', outcome: 'Ratinganalysten nickten warm; Haushalte fanden Disziplin etwas abstrakt.' },
      opt_b: { label: 'Einmalige Bürgerdividende auszahlen', outcome: 'Abends war es voll ({marketHub}), während Ökonomen leise brummelten.' },
    },
  },
  econ_other_guild: {
    title: 'Kleine Läden treffen auf Riesenmalls',
    text: 'Bittschrift ({heritageGuild}): Kleine Händler wandten sich an {country}, als Großmärkte Viertel anvisierten. Gebühren senken oder Megamärkte begrüßen?',
    media: { state: 'Handelsamt prüft Balance zwischen Läden und Ketten', market: 'Ausbaupläne großer Märkte warten auf Baurechts-Klarheit', tabloid: 'Bäcker drohen bei Mall-Start mit endloser Gratis-Häppchen-Belagerung' },
    options: {
      opt_a: { label: 'Gebühren für kleine Eckläden senken', outcome: 'Straßencharme blieb heil; Schnäppchenjäger seufzten leise.' },
      opt_b: { label: 'Große Flaggschiff-Märkte zulassen', outcome: 'Steuern und Jobs stiegen flott; alte Ladenschilder kamen ins Museum.' },
    },
  },
  econ_debt_bond: {
    title: 'Steigende Zinsen drücken Schatzamt',
    text: 'Renditedruck ({metroHub}): Auf den Schirmen stiegen Kreditkosten für {country}. Finanzen schlagen Diaspora-Kleinanleihen oder Mautkonzessionen vor.',
    media: { state: 'Schatzamt präsentiert breiteren Laufzeitenplan', market: 'Mautstraßen-Lizenzen locken globale Infrastrukturfonds', tabloid: 'Fahrer lernten Schleichwege auswendig, noch ehe eine Schranke stand' },
    options: {
      opt_a: { label: 'Kleine Diaspora-Volksanleihen ausgeben', outcome: 'Heimatnahe Käufer füllten das Buch – samt künftigen Zinsterminen.' },
      opt_b: { label: 'Staatliche Mautstraßen verpachten', outcome: 'Geld floss sofort ins Hauptbuch; Pendler starrten auf neue Preistafeln.' },
    },
  },
  econ_tradewar_quota: {
    title: 'Auslandszoll bremst heimische Lieferungen',
    text: 'Zollstau ({exportGood}): Kisten hingen bei plötzlichen Prüfungen im Ausland fest und trafen Werke in {country}. Gegenquoten oder flinke Käufermessen?',
    media: { state: 'Handelsgesandte rügen abrupte Grenzverzögerungen', market: 'Exportwerke suchen rasch breitere Absatzmärkte', tabloid: 'Gestrandete Musterkisten wurden fast von Hafenkatzen als Bett adoptiert' },
    options: {
      opt_a: { label: 'Spiegelnde Vergeltungsquoten verhängen', outcome: 'Beifall für Zolleinnahmen – während beide Kais verdächtig still wurden.' },
      opt_b: { label: 'Schnelle Käufermessen neu ausrichten', outcome: 'Frische Probeorders dämpften den Schlag; Falken nannten es zu höflich.' },
    },
  },
  econ_chips_fab: {
    title: 'Chip-Packaging-Gebot liegt auf dem Tisch',
    text: 'Anfrage ({flagshipIndustry}): Ein Halbleiter-Konsortium lud {country} ein – heimischen Reinraum fördern oder schlankem Design-Verbund beitreten?',
    media: { state: 'Industrierat bewertet Vorschläge für Mikroelektronik', market: 'Gewerbeparks und Siliziumzulieferer ziehen kräftig an', tabloid: 'Broschüren lobten Leitungswasser als fast rein genug zum Wafer-Spülen' },
    options: {
      opt_a: { label: 'Heimischen Packaging-Reinraum fördern', outcome: 'Staubfreie Hallen standen flott; Kasse und Stromnetz magerten ab.', originTitle: 'Heimischer Chip-Reinraum' },
      opt_b: { label: 'Offenem Grenz-Designverbund beitreten', outcome: 'Ingenieure dockten an Toplabore an; Fabrikfans vermissten Stahldächer.' },
    },
  },
  econ_housing_zoning: {
    title: 'Pendler aus Kernvierteln verdrängt',
    text: 'Mietdruck ({youthTrend}): Rund um Szenelagen überholten Mieten in {country} jedes Einstiegsgehalt. Nachverdichtung an Linien oder Zinsdeckel für Erstkäufer?',
    media: { state: 'Stadtämter prüfen Konzepte für bezahlbares Wohnen', market: 'Baufirmen und Banken verfolgen Baurechts-Abstimmung', tabloid: 'Inserate kosten Aufpreis für einen Dachziegel Blick: {civicLandmark}' },
    options: {
      opt_a: { label: 'Nachverdichten ({transitMode})', outcome: 'Neue Wohnungen wuchsen rasch; Nachbarn stritten den Sommer über Schatten.', originTitle: 'Nachverdichtung am Verkehr' },
      opt_b: { label: 'Hypothekenzins für Erstkäufer deckeln', outcome: 'Erstkauf-Paare stießen an; Haushälter und Banken zuckten zusammen.' },
    },
  },
  econ_tax_digital: {
    title: 'Globale Apps buchen Umsätze offshore',
    text: 'Steuerlücke ({youthTrend}): Gefragte Dienste kassierten flott in {country}, reichten aber dünne Steuerbögen ein – Digitalabgabe oder F&E-Gutschriften?',
    media: { state: 'Steueramt schärft Leitlinien für digitalen Handel', market: 'Internationale Softwarefirmen prüfen Abgabenentwürfe', tabloid: 'Prüfer staunen: Server leben in Wolken, Belege lieben sonnige Inseln' },
    options: {
      opt_a: { label: 'Lokale Digital-Umsatzsteuer einführen', outcome: 'Die Kasse füllte sich rasch; Abos kosteten still zwei Münzen mehr.' },
      opt_b: { label: 'F&E-Gutschriften gegen Büros tauschen', outcome: 'Entwicklerbüros eröffneten vor Ort – bei etwas magerer Sofortsteuer.' },
    },
  },
  econ_crypto_sandbox: {
    title: 'Token-Automaten drängen in Eckläden',
    text: 'Automaten ({marketHub}): Blinkende Coin-Kioske wuchsen in {country} wie Pilze. Aufseher wägen eine lizenzierte Sandbox gegen ein Wallet-Verbot ab.',
    media: { state: 'Notenbank warnt Sparer vor ungedeckten Token-Ständen', market: 'Regulierte Zahlungs-Fintechs reagieren uneinheitlich', tabloid: 'Händler lächeln bei Token-Logos und geben Wechselgeld streng in Papier' },
    options: {
      opt_a: { label: 'Lizenzierte Prüf-Sandbox öffnen', outcome: 'Gründer lobten Mut; Prüfer starrten noch nach 3 Uhr früh auf Alarme.' },
      opt_b: { label: 'Ungedeckte Kleinanleger-Wallets verbieten', outcome: 'Sparer mieden Abstürze; Coderforen droppten ein sarkastisches Mixtape.' },
    },
  },
  econ_strike_rail: {
    title: 'Fahrpersonal fordert Viertage-Schichtplan',
    text: 'Warnstreik ({transitMode}): Ordentliche Banner stoppten Pendler in {country}, da Gewerkschaften kürzere Pläne fordern – Stufenplus oder private Shuttle?',
    media: { state: 'Schlichter laden zu Gesprächen über Schichtpläne', market: 'Fahrgemeinschaften und Radwerkstätten melden Hochbetrieb', tabloid: 'Pendler schoben Verspätungen gern auf zwei Tassen extra: {civicDrink}' },
    options: {
      opt_a: { label: 'Stufen-Lohnplus & flexible Schichten geben', outcome: 'Räder rollten wieder mit froher Crew – samt fetterem ÖPNV-Zuschuss.' },
      opt_b: { label: 'Private Shuttle-Lizenzen vergeben', outcome: 'Schräge Vans füllten Routen; Megafone hallten bis in den Abend.' },
    },
  },
  econ_tariff_wto: {
    title: 'Geplante Zollsenkung prüft alte Werke',
    text: 'Zollrunde ({flagshipIndustry}): Mittelständler füllten Stufen in {country}, als Vertrags-Senkungen Regale öffneten – Zeitplan halten oder Schutzpause?',
    media: { state: 'Handelsamt prüft multilaterale Zoll-Meilensteine', market: 'Importwaren sinken leicht, ältere Linien geraten zurück', tabloid: 'Kaum wurden fremde Kekse billiger, bekamen Traditionsdosen größere Logos' },
    options: {
      opt_a: { label: 'Geplante Zollsenkungen einhalten', outcome: 'Käufer bekamen Auswahl und Lob; alte Werke rüsteten tränenreich um.' },
      opt_b: { label: 'Befristete Schutzpause anmelden', outcome: 'Altbetriebe holten Luft, während Gesandte schweigend Brillen rückten.' },
    },
  },
  econ_pension_cliff: {
    title: 'Starke Seniorenjahrgänge dehnen Rentenkasse',
    text: 'Demografie ({festival}): Jahr für Jahr wird der Rentner-Block im Festzug von {country} länger. Rentenalter koppeln oder Grünanleihen-Zins abzweigen?',
    media: { state: 'Rentengutachten stößt Generationendebatte an', market: 'Langlaufende grüne Staatsanleihen stabil gefragt', tabloid: 'Praktikanten scherzen: Rente gibt es passend zum Start ({sciFiTwist})' },
    options: {
      opt_a: { label: 'Rentenalter an Lebenserwartung koppeln', outcome: 'Zahlen wurden grün; das Murren im Pausenraum hätte drei Kessel geheizt.', originTitle: 'Indexierte Rentenformel' },
      opt_b: { label: 'Grünanleihen-Erträge für Renten binden', outcome: 'Alt und Jung klatschten; das Schatzamt suchte neues Straßengeld.' },
    },
  },
  pol_parliament_filibuster: {
    title: 'Haushaltsgesetz steckt in Dauerrede fest',
    text: 'Dauerrede ({civicLandmark}): Die Opposition erreichte Stunde dreißig mit Rezepten im Etatprotokoll von {country} – Redezeit kappen oder Anträge einbauen?',
    media: { state: 'Abgeordnete prüfen den Jahresetat in langer Sitzung', market: 'Staatsaufträge pausieren bis zur Schlussabstimmung', tabloid: 'Bei Kapitel „{foodRitual}“ knurrten hörbar die Mägen der Stenografen' },
    options: {
      opt_a: {
        label: 'Einfluss nutzen & Redezeit deckeln',
        outcome: 'Der Hammer fiel vor Mitternacht; Rivalen knallten laut Pultdeckel zu.',
        fallbackOutcome: 'Ohne Mehrheit fürs Ende zog sich der Streit bis zum verlegenen Morgendeal.',
      },
      opt_b: { label: 'Lokale Rivalen-Anträge einbauen', outcome: 'Jede Fraktion lächelte fürs Foto; zwölf Mini-Brücken landeten auf Seite 90.' },
    },
  },
  pol_protest_plaza: {
    title: 'Studierende zelten gegen Fahrpreiserhöhung',
    text: 'Zeltreihe ({civicLandmark}): Vor den Stufen protestierten Studierende in {country} gegen Tarife ({transitMode}) – TV-Bürgerforum oder Parkzone?',
    media: { state: 'Stadtführung wirbt für sachlichen Dialog zu Fahrpreisen', market: 'Laufkundschaft weicht rund um das Zentrum leicht aus', tabloid: 'Camper boten Gratis-Ausschank ({civicDrink}) neben stillen Lerntischen' },
    options: {
      opt_a: { label: 'Öffentliches Bürgerforum im TV ausrichten', outcome: 'Spitze Clips gingen viral, Preise sanken mild, Bürgervereine klatschten.' },
      opt_b: { label: 'Kundgebungen in festen Park verlegen', outcome: 'Morgens glänzte das Pflaster; Uniblätter druckten bissige Cartoons.' },
    },
  },
  pol_scandal_invoice: {
    title: 'Gala-Catering-Rechnung zündet Memes',
    text: 'Belegfund ({bureaucracyProp}): Ein soßenfleckiger Zettel rutschte heraus und machte Beilagenpreise in {country} zum Spott – alles öffnen oder still regeln?',
    media: { state: 'Rechnungshof bestätigt Prüfung von Bewirtungsbelegen', market: 'Edle Bankettbuchungen in Behördennähe kühlen jäh ab', tabloid: 'Format {mediaTrope} vergab die Goldgabel für teuerstes Menü ({foodRitual})' },
    options: {
      opt_a: { label: 'Alle Rechnungen offen prüfen lassen', outcome: 'Zwei Gehilfen gingen; kurze Scham wich wachsendem Bürgervertrauen.' },
      opt_b: {
        label: 'Per Makler still begleichen & glätten',
        outcome: 'Bis Freitag verstummte der Spott; nur ein Prüfer hob die Braue.',
        fallbackOutcome: 'Diskrete Mittel fehlten – Sonntagsblätter druckten jeden Beleg in Farbe.',
      },
    },
  },
  pol_other_holiday: {
    title: 'Parlament prüft neuen Kulturerbe-Tag',
    text: 'Kalender ({festival}): Kurz nach dem Trubel schlugen Hinterbänkler für {country} einen neuen Tag vor – bezahlter Feiertag oder Ehrenamtstag?',
    media: { state: 'Kammer startet Bürgerumfrage zu neuem Gedenktag', market: 'Touristik jubelt, Schichtbetriebe mahnen zur Vorsicht', tabloid: 'Umfrage: Wähler ehren jeden alten Ziegel, der Ausschlafen erlaubt' },
    options: {
      opt_a: { label: 'Vollen bezahlten Feiertag ausrufen', outcome: 'Zugplätze und Grillgut waren weg; Schichtplaner lächelten tapfer.' },
      opt_b: { label: 'Nationalen Ehrenamtstag festlegen', outcome: 'Parks bekamen Setzlinge und saubere Bänke; Langschläfer seufzten leis.' },
    },
  },
  pol_election_audit: {
    title: 'Hauchdünne Nachzählung spaltet Bezirke',
    text: 'Stapel ({bureaucracyProp}): Nach knappen Ergebnissen füllten Ordner die Säle in {country}. Wahlleiter wägen offene Papierbelege gegen E-Terminals ab.',
    media: { state: 'Wahlbehörde folgt gesetzlicher Nachzähl-Ordnung', market: 'Wahl-IT und Sicherheitsdruckereien ziehen Blicke an', tabloid: 'Zähler leerten drei Kannen ({civicDrink}) und zählten im Schlaf Schafe' },
    options: {
      opt_a: { label: 'Komplette Papier-Prüfpfade veröffentlichen', outcome: 'Zahlen kamen zwei Tage später, doch selbst Verlierer nickten ruhig.' },
      opt_b: { label: 'Manipulationssichere E-Kioske vorziehen', outcome: 'Werte kamen wie Expresspakete; Ältere schworen weiter auf Papier.' },
    },
  },
  pol_coup_rumor: {
    title: 'Nachtübung in Kasernen nährt Geflüster',
    text: 'Flurfunk ({mediaTrope}): Wilde Threads spekulierten über helle Kasernen in {country}. Berater raten zu früher Kommando-Rotation oder mehr Wohngeld.',
    media: { state: 'Verteidigungsamt nennt Nachtübung reine Routine', market: 'Währung zuckte kurz und erholte sich am Nachmittag', tabloid: 'Es waren nur neue Küchenherde – Foren schrieben dennoch acht Folgen Thriller' },
    options: {
      opt_a: {
        label: 'Hohe Standort-Kommandeure früh rotieren',
        outcome: 'Zivile Aufsicht stand fest; scheidende Generäle grüßten messerscharf.',
        fallbackOutcome: 'Befehle stockten eisig, sodass Gerüchte zwei Wochen länger kursierten.',
      },
      opt_b: { label: 'Kasernen-Wohn- und Familiengeld erhöhen', outcome: 'Lagerlaune schoss über Nacht hoch; zivile Abgeordnete prüften die Kosten.' },
    },
  },
  pol_referendum_clock: {
    title: 'Petition gegen Zeitumstellung erreicht Ziel',
    text: 'Unterschrift ({civicDrink}): Frühaufsteher in {country} sammelten genug Stimmen gegen das Uhrendrehen – bindender Volksentscheid oder Fachgremium?',
    media: { state: 'Petition zur Einheitszeit besteht Unterschriftenprüfung', market: 'Fahrpläne und Stromplaner rechnen dauerhafte Uhrzeit durch', tabloid: 'Allein alte Mikrowellen siegten – sie gingen alle sechs Monate richtig' },
    options: {
      opt_a: { label: 'Bindenden Volksentscheid ansetzen', outcome: 'Mehr Beteiligung als bei Kommunalwahlen – eine Stunde eint das Land.' },
      opt_b: { label: 'Fachgremium die Zeitzone wählen lassen', outcome: 'Netz und Handel bekamen saubere Tabellen; Wähler zweifelten an Experten.' },
    },
  },
  pol_census_paper: {
    title: 'Zehnjahres-Zensus hinkt dem Ziel hinterher',
    text: 'Rücklauf ({bureaucracyProp}): Die Hälfte aller Zählbögen in {country} fehlte noch. Statistiker fragen: Zähler an Türen schicken oder Register koppeln?',
    media: { state: 'Zensusamt bittet vor Fristende um rasche Rückgabe', market: 'Zeitarbeit im Feld und Datenwerkzeuge erhalten Etatplus', tabloid: 'Zähler verbuchten zwölf Gratis-Tees und drei ungefragte Verkuppler' },
    options: {
      opt_a: { label: 'Nachbarschafts-Zähler anstellen', outcome: 'Warme, präzise Daten und lokale Jobs – plus stolze Schusterrechnungen.' },
      opt_b: { label: 'Steuer- und Melderegister zusammenführen', outcome: 'Schnell und sparsam; Datenschützer parkten mit Gesetzbüchern vorm Tor.' },
    },
  },
  pol_constitution_term: {
    title: 'Verfassungsrat prüft Machtkontrolle',
    text: 'Gutachten ({civicLandmark}): Juristen übergaben {country} ein Blaubuch zur Gewaltenteilung – Oberhaus stärken oder Kabinettsdekrete straffen?',
    media: { state: 'Verfassungsrat legt unverbindlichen Prüfbericht vor', market: 'Auslandsdesks prüfen langfristige Planbarkeit der Politik', tabloid: 'Am Esstisch driftete der Streit zum Veto-Recht bei der Fernbedienung' },
    options: {
      opt_a: { label: 'Kontrolle der zweiten Kammer stärken', outcome: 'Rechtsstaats-Indizes glänzten; Eilgesetze krochen fortan sehr höflich.' },
      opt_b: { label: 'Dekretrechte des Kabinetts straffen', outcome: 'Lizenzen rauschten bei Grün durch; Professoren schrieben zehn düstere Seiten.' },
    },
  },
  pol_bureaucracy_portal: {
    title: 'Genehmigungsstempel fressen halben Arbeitstag',
    text: 'Amtsweg ({bureaucracyProp}): Ein Antrag brauchte sieben Stempel in {country} und erschöpfte Läden. Reformer bieten ein Single-Sign-on-Portal oder Abendbüros.',
    media: { state: 'Verwaltung überprüft Wartezeiten bei Gewerbescheinen', market: 'Gov-Tech-Anbieter bereiten Portal-Angebote vor', tabloid: 'Wartesaal-Stammgäste kürten zum Spaß ein Ehrenamt: {satireTitle}' },
    options: {
      opt_a: { label: 'Digitalportal mit Einzel-Login bauen', outcome: 'Scheine druckten in drei Minuten; Rentner polierten alte Stempelkissen.' },
      opt_b: { label: 'Abend- und Wochenendschalter öffnen', outcome: 'Offline-Ältere lobten Herzlichkeit; Bestellungen für Stempelfarbe explodierten.' },
    },
  },
  pol_lobby_register: {
    title: 'Verbände liefern fertigen Gesetzestext',
    text: 'Vorlage ({flagshipIndustry}): Große Verbände reichten Abgeordneten in {country} Klauseln ein – samt Komma übernommen. Lobbyregister oder gemeinsame Räte?',
    media: { state: 'Ethikausschuss berät Regeln für Interessengruppen', market: 'Compliance-Teams verfolgen Entwürfe zur Offenlegung', tabloid: 'Reporter merkten: Einziger eigener Satz im Entwurf war das Deckblattdatum' },
    options: {
      opt_a: { label: 'Öffentliche Lobby-Trefflisten vorschreiben', outcome: 'Licht flutete die Flure unter Applaus; Industrie-Teerunden leerten sich.' },
      opt_b: { label: 'Formelle gemeinsame Beiräte einrichten', outcome: 'Praxisnahe Entwürfe lockten Geld; Wächter polierten ihre Lupen.' },
    },
  },
  pol_media_broadcaster: {
    title: 'Öffentlicher Sender verliert junge Zuschauer',
    text: 'Quoten ({mediaTrope}): Flinke Feeds zogen die Jugend vom Staatssender in {country} weg. Kulturchefs wägen freie Lokalredaktionen gegen TV-Werbung ab.',
    media: { state: 'Rundfunkrat überprüft plattformübergreifendes Programm', market: 'Werbekunden bewerten klassische Abendslots neu', tabloid: 'Alte Sprecher trugen im Promo-Spot Hoodies mit Sturmwarnungs-Ernst' },
    options: {
      opt_a: { label: 'Unabhängige Lokalredaktionen fördern', outcome: 'Gute Recherchen blühten auf – und ließen das Kabinett gelegentlich erröten.' },
      opt_b: { label: 'Werbespots im Staats-TV zulassen', outcome: 'Defizite schwanden rasch; ernste News blenden nun direkt zu Seifen-Jingles.' },
    },
  },
  pol_court_backlog: {
    title: 'Wirtschaftsklagen ziehen sich drei Jahre',
    text: 'Aktenberg ({bureaucracyProp}): Überquellende Bündel blockierten Gerichte in {country} jahrelang. Justiz schlägt Schlichtungsstellen oder digitale Kleinklagen vor.',
    media: { state: 'Justiz stellt Mehrspur-Plan gegen Rückstände vor', market: 'Schnellere Vertragsurteile freuen kleine Kreditgeber', tabloid: 'Zwei Streitgegner warteten so lang, dass sie nun feiern: {festival}' },
    options: {
      opt_a: { label: 'Zunft- und Bürgerschlichtung ausbauen', outcome: 'Die meisten Fälle endeten, bevor die Tasse abkühlte ({civicDrink}).' },
      opt_b: { label: 'Schnelle digitale Kleinklage-Gerichte starten', outcome: 'Berge schmolzen unter Wirtschafts-Lob; Prozessfans vermissten Drama.' },
    },
  },
  pol_union_gig: {
    title: 'Lieferfahrer gründen Straßengilden',
    text: 'Bündnis ({marketHub}): Vor den Toren organisierten sich Kuriere in {country} für fairere Regeln – Tarifrecht gewähren oder mobile Vorsorgekonten?',
    media: { state: 'Arbeitsamt berät mit Plattformen und Kurieren', market: 'Margen von Lieferdiensten reagieren auf Schutzpläne', tabloid: 'Delegierte schafften in der Pause noch zwei Lieferungen ({foodRitual})' },
    options: {
      opt_a: { label: 'Formelles Tarifverhandlungsrecht geben', outcome: 'Grundlohn und Regenbonus kamen; Apps drehten Gebühren leicht hoch.' },
      opt_b: { label: 'Mobile Vorsorge-Sparkonten fördern', outcome: 'Flexible Schichten blieben flott; Gewerkschaften wünschten mehr Biss.' },
    },
  },
  pol_decentral_mayor: {
    title: 'Städte fordern größeren Steueranteil',
    text: 'Finanzstreit ({metroHub}): Boomende Bürgermeister baten {country} um mehr Anteil an der Mehrwertsteuer – lokale Abgabe oder Finanzausgleich?',
    media: { state: 'Städtegipfel ringt um nationale Steuerverteilung', market: 'Kommunalanleihen spalten sich zwischen Stadt und Land', tabloid: 'Stadt- und Dorfchefs tippten in jeder Kaffeepause am Taschenrechner' },
    options: {
      opt_a: { label: 'Größeren MwSt.-Anteil an Städte geben', outcome: 'Metropolen zogen Projekte vor; Landorte schickten knackige Telegramme.' },
      opt_b: { label: 'Mittel im Ausgleichsfonds bündeln', outcome: 'Randregionen bauten Kliniken; Großstädte seufzten über Rechnungen.' },
    },
  },
  pol_amnesty_fines: {
    title: 'Alte Strafzettel setzen Staub an',
    text: 'Mahnbücher ({transitMode}): Offene Kleinbußen in {country} stapelten sich, bis Porto den Betrag überstieg – Amnestie oder Parkpflege-Gutschrift?',
    media: { state: 'Stadtkassen prüfen Abschreibung alter Kleinstrafen', market: 'Briefdienstleister kürzen Prognosen für Mahnpost', tabloid: 'Das älteste Knöllchen ist älter als das erste Fahrrad des Enkels' },
    options: {
      opt_a: { label: 'Einmalige Amnestie für Kleinbußen geben', outcome: 'Akten verschwanden unter Jubel; pünktliche Zahler verschränkten die Arme.' },
      opt_b: { label: 'Bußen gegen Park-Ehrenamt tauschen', outcome: 'Beete glänzten wie Schlossparks; Büromenschen rieben müde Rücken.' },
    },
  },
  pol_surveillance_cam: {
    title: 'Verkehrsfirma bietet Gesichtserkennung an',
    text: 'Kamera-Test ({infraBottleneck}): Anbieter offerierten {country} optionale Biometrie-Software. Innenressort wägt Ablehnung gegen enge Knoten-Scans ab.',
    media: { state: 'Gremium prüft Datenschutz bei öffentlichen Kameras', market: 'Bildanalyse-Anbieter beobachten Vergaberegeln', tabloid: 'Pendler prüfen scherzhaft, ob Masken ({festival}) am Zebrastreifen gelten' },
    options: {
      opt_a: { label: 'Biometrische Zusatzsoftware klar ablehnen', outcome: 'Bürgerrechtler jubelten daheim und draußen; Kripo setzte auf Schuhsohlen.' },
      opt_b: { label: 'Abgleich auf große Knoten begrenzen', outcome: 'Taschendiebe mieden Hallen; Kolumnisten schrieben drei scharfe Texte.' },
    },
  },
  pol_monarchy_heritage: {
    title: 'Alter Palastflügel braucht neues Dach',
    text: 'Sanierung ({civicLandmark}): Ein jahrhundertealter Zeremonienflügel in {country} tropfte – Pracht-Restaurierung oder offenes Geschichtsmuseum?',
    media: { state: 'Öffentliche Debatte über historischen Dachflügel läuft', market: 'Denkmalhandwerk und Museumstickets leicht belebt', tabloid: 'Beide Lager einig: Der rote Hofkater behält lebenslanges Wohnrecht' },
    options: {
      opt_a: { label: 'Zeremonielles Staatshaus restaurieren', outcome: 'Gäste lobten glänzende Ziegel; Zunft {heritageGuild} strahlte stolz.' },
      opt_b: { label: 'Flügel als offenes Museum umwidmen', outcome: 'Schulklassen füllten Säle und Shop; Traditionalisten vermissten Stille.' },
    },
  },
  pol_coalition_cabinet: {
    title: 'Kleiner Partner droht mit Koalitionsbruch',
    text: 'Flurkrise ({civicLandmark}): Ein Juniorpartner drohte beim Thema Ökologie mit Auszug aus dem Kabinett von {country} – Umweltressort oder Minderheitsetat?',
    media: { state: 'Koalitionsspitzen beraten diskret über Ressorts', market: 'Heimische Anleihen handeln während Gesprächen vorsichtig', tabloid: 'Vier Tassen ({civicDrink}) – Einpeitscher nannten es Katzen-Hüten' },
    options: {
      opt_a: { label: 'Umweltministerium an Partner abgeben', outcome: 'Der Pakt hielt und Ökoregeln liefen; Industrielobbys rückten Stühle.' },
      opt_b: { label: 'Schlanken Minderheitsetat allein fahren', outcome: 'Märkte lobten Disziplin; jeder Freitag im Plenum wurde zum Krimi.' },
    },
  },
  pol_whistle_shield: {
    title: 'Beamter leakt Preisliste für Bürostühle',
    text: 'Datenleck ({bureaucracyProp}): Eine Tabelle landete im Netz und zeigte absurde Stuhlpreise in {country} – Hinweisgeberschutz oder strengere Geheimhaltung?',
    media: { state: 'Vergabewächter prüfen geleakte Preisliste der Behörde', market: 'Transparenzregeln für Staatslieferanten neu im Fokus', tabloid: 'Kommentare fragen, ob der Luxusstuhl auch selbst aufbrüht: {civicDrink}' },
    options: {
      opt_a: { label: 'Starkes Hinweisgeber-Schutzgesetz bauen', outcome: 'Aufgeblähte Gebote schwanden; Chefs sprachen auffallend höflich im Flur.' },
      opt_b: { label: 'Geheimhaltungsregeln schärfer anziehen', outcome: 'Flure wurden still; Sonntagsredaktionen rahmten eine spitze Karikatur.' },
    },
  },
  war_skirmish_outpost: {
    title: 'Schusswechsel am Außenposten schreckt Ort',
    text: 'Grenzmeldung ({transitCorridor}): Kurzes Feuer am Posten weckte einen Grenzort in {country}. Diplomaten wollen eine Hotline-Prüfung, Militärs Verstärkung.',
    media: { state: 'Außen- und Wehramt mahnen an Grenzen zur Ruhe', market: 'Grenzfracht-Versicherung zieht kurz leicht an', tabloid: 'Drei verirrte Schafe ignorierten Sirenen als ruhigster Augenzeugen-Trupp' },
    options: {
      opt_a: { label: 'Bilaterale Hotline-Prüfung eröffnen', outcome: 'Märkte öffneten nach drei Tagen ruhig; Falken nannten es zu weich.' },
      opt_b: { label: 'Vordere Beobachtungsposten verstärken', outcome: 'Abschreckung stieg und Nerven ruhten; Vermittler schickten Sorgennoten.' },
    },
  },
  war_worldwar_mobilize: {
    title: 'Großblock-Rivalität drängt zur Wahl',
    text: 'Sondersendung ({mediaTrope}): In Dauerschleife liefen ferne Blockmanöver – {country} wägt bewaffnete Neutralität gegen Geleitschutz für Konvois ab.',
    media: { state: 'Sicherheitsrat prüft verschärfte Großblock-Dynamik', market: 'Frachtpolicen und sichere Metalle steigen gemeinsam', tabloid: 'Käufer holten zwei Extra-Teedosen ({marketHub}) für ruhige Nachrichten' },
    options: {
      opt_a: { label: 'Disziplinierte bewaffnete Neutralität wählen', outcome: 'Straßen und Preise blieben kühl; Partner strichen warme Adjektive.' },
      opt_b: { label: 'Geleiteinheiten für Konvois zusagen', outcome: 'Bündnisgewicht und Bereitschaft stiegen; Familien markierten Kalender.' },
    },
  },
  war_nuke_doctrine: {
    title: 'Altes Zivilschutz-Heft geht viral',
    text: 'Fundstück ({youthTrend}): Eine verstaubte Schutzbroschüre trendete unerwartet in {country} – Kellersirenen modernisieren oder atomwaffenfreie Zone stützen?',
    media: { state: 'Zivilschutz betont: Vorsorgehefte sind reine Routine', market: 'Kurbelradios und Bunkerprüfungen ziehen leicht an', tabloid: 'Jugend packte Notsets um – Konserven ({foodRitual}) plus Powerbank' },
    options: {
      opt_a: { label: 'Sirenen und Schutzräume modernisieren', outcome: 'Probeläufe belegten Funktion – und verschütteten Dutzende Nachmittagstees.' },
      opt_b: { label: 'Regionalen Atomfrei-Pakt unterzeichnen', outcome: 'Weltbeifall füllte Säle; Planer hielten still ihre Reservekarten bereit.' },
    },
  },
  war_other_reserve: {
    title: 'Wochenend-Reservedepots warten auf Umbau',
    text: 'Saisonpause ({sportObsession}): Freiwillige baten um Umbau alter Depots in {country} – Umwandlung in Katastrophenschutz oder Kauf gepanzerter Lkw?',
    media: { state: 'Wehrplaner prüfen zivil-militärische Reserve-Reform', market: 'Rettungstechnik und Radfahrzeuge stehen zur Prüfung', tabloid: 'Trupps fanden zwanzig Jahre alte Kekse – hart genug als Türkeil' },
    options: {
      opt_a: { label: 'In Katastrophenschutz-Einheiten umbauen', outcome: 'Boote und Sägen holten bei der nächsten Flut Orden unter viel Beifall.' },
      opt_b: { label: 'Moderne gepanzerte Nutzfahrzeuge kaufen', outcome: 'Paraden wirkten messerscharf und mobil; Grüne prüften Tankbücher.' },
    },
  },
  war_blockade_stockpile: {
    title: 'Ferne Seeweg-Sorge treibt Frachtraten',
    text: 'Engpass ({energySource}): Spannung an einem globalen Nadelöhr hob Frachtpreise für {country}. Brennstofflager füllen oder Bahnwege ausbauen?',
    media: { state: 'Energie- und Verkehrsamt prüfen äußere Routenpuffer', market: 'Frachtindizes steigen; Tanks und Bahnstrecken profitieren', tabloid: 'Selbst Zitronenhändler ({marketHub}) erklären jetzt Meerengen-Geografie' },
    options: {
      opt_a: { label: 'Strategische Brennstofflager erweitern', outcome: 'Versorgungsnerven ruhten – neben stolzen Tank- und CO2-Bilanzen.' },
      opt_b: { label: 'Ausweichwege stärken ({transitCorridor})', outcome: 'Landrouten streuten Risiko klug und brachten warmes Nachbar-Nicken.' },
    },
  },
  war_cyberwar_grid: {
    title: 'Netz-Konsolen melden fremde Sondierung',
    text: 'Nachtalarm ({energySource}): Relais meldeten verdächtige Auslandsscans in {country}. Cyberteams fordern Luftspalt-Schalter oder aktives Cyberkommando.',
    media: { state: 'Versorger melden normalen Betrieb nach Scan-Warnung', market: 'Industrie-Cyberschutz und Hardware-Dioden legen zu', tabloid: 'Alte Elektriker grinsen: Stecker ziehen bleibt seit Jahrzehnten ungeschlagen' },
    options: {
      opt_a: { label: 'Manuelle Luftspalt-Relais einbauen', outcome: 'Angreifer prallten an toter Leitung ab; Techniker liefen zwei Treppen mehr.' },
      opt_b: { label: 'Aktives Cyber-Abwehrkommando gründen', outcome: 'Talente und Abschreckung stiegen; Bürgerrechtler prüften Befugnisse.' },
    },
  },
  war_drone_swarm: {
    title: 'Billige Quadcopter ändern Aufklärung',
    text: 'Umbruch ({flagshipIndustry}): Handelsübliche Teile schrieben Handbücher in {country} um. Kommandos wägen Drohnen-Störsender gegen Piloten-Ausbildung ab.',
    media: { state: 'Wehrlabore prüfen Tiefflug-Protokolle für Drohnen', market: 'Funkstörtechnik und Flugschulen erhalten frische Orders', tabloid: 'Ein riesiger Parkdrachen narrte kurz einen übereifrigen Dach-Späher' },
    options: {
      opt_a: { label: 'Gestaffelte Drohnen-Störtechnik kaufen', outcome: 'Schutzzonen blieben dicht – auch für illegale Kameras ({sportObsession}).' },
      opt_b: { label: 'Heimische Drohnenpiloten breit ausbilden', outcome: 'Flinke Fähigkeit wuchs schnell; Modellflug-Warte wurden heiß begehrt.' },
    },
  },
  war_mercenary_ban: {
    title: 'Private Sicherheitsfirmen werben Veteranen',
    text: 'Anwerbung ({transitCorridor}): Private Firmen lockten Ex-Soldaten aus {country} für Geleitschutz. Strenge Lizenzpflicht oder Konvoi-Verträge?',
    media: { state: 'Parlament entwirft Lizenzen für private Wachfirmen', market: 'Prämien für Grenz-Geleitschutz sorgen für Debatte', tabloid: 'Flyer klangen wie Urlaub – Kleingedrucktes: eigenen Helm mitbringen' },
    options: {
      opt_a: { label: 'Anbieter streng lizenzieren & begrenzen', outcome: 'Klares Gewaltmonopol brachte Weltlob; Spediteure seufzten über Kosten.' },
      opt_b: { label: 'Geprüfte Teams für Konvois beauftragen', outcome: 'Verluste sanken sofort, während Gesandte spitze Fragen beantworteten.' },
    },
  },
  war_peacekeep_blue: {
    title: 'UN erbittet Pionier- und Sanitätseinheit',
    text: 'Depesche ({civicLandmark}): Ein blaues Schreiben bat {country} um Hilfe für eine Friedensmission – Bataillon entsenden oder Logistik-Zuschuss zahlen?',
    media: { state: 'Außenamt prüft UN-Anfrage zu Pionier-Unterstützung', market: 'Feldlazarette und Modulbrücken rücken in den Fokus', tabloid: 'Truppen packten Vorrat ein ({civicDrink}), um Verbündete zu gewinnen' },
    options: {
      opt_a: { label: 'Pionier- und Sanitätsbataillon entsenden', outcome: 'Blauhelme gewannen hohen Respekt; am Bahnhof glänzten feuchte Augen.' },
      opt_b: { label: 'Großen Logistik-Beitrag überweisen', outcome: 'Pflicht höflich erfüllt, Truppen blieben daheim; Kasse verlor ein Stück.' },
    },
  },
  war_armsrace_budget: {
    title: 'Nachbarn zeigen neues Fernradar',
    text: 'Debatte ({mediaTrope}): Endlos liefen Clips eines fremden Abwehrradars. In {country} fordern Falken Nachziehen, Tauben einen Transparenzpakt.',
    media: { state: 'Wehrsprecher betont ausgewogene Regionalstabilität', market: 'Radarelektronik steigt, Haushälter prüfen Spielraum', tabloid: 'Anrufer fragten vor allem, ob die Riesenschüssel Möwen toasten kann' },
    options: {
      opt_a: { label: 'Mit neuem Luftraum-Radar nachziehen', outcome: 'Das Luftbild wurde glasklar; Sozialminister versteckten still Wunschlisten.' },
      opt_b: { label: 'Regionalen Transparenzvertrag anstoßen', outcome: 'Milliarden blieben im Tresor unter Beifall; Prüfer forderten Kontrollen.' },
    },
  },
  war_navy_patrol: {
    title: 'Piraterie-Versicherung zieht kräftig an',
    text: 'Seehandel ({exportGood}): Transporte über gemeinsame Wasserwege wurden für {country} teurer – Patrouillenboote rüsten oder Satelliten-Tracking teilen?',
    media: { state: 'Partner koordinieren sichere Fahrt auf Handelswegen', market: 'Kaskoversicherer und Satelliten-Ortung im Aufwind', tabloid: 'Kapitäne scherzen: Auf einen Frachter kommen heute zwei Versicherer' },
    options: {
      opt_a: { label: 'Patrouillenboote für Geleit nachrüsten', outcome: 'Sichtbare Eskorten drückten Überfälle; Werftbrenner glühten spät.' },
      opt_b: { label: 'Regionales Satelliten-Tracking mittragen', outcome: 'Geteilte Augen deckten Routen günstig ab; Seebären vermissten Nebelhörner.' },
    },
  },
  war_airstrike_shelter: {
    title: 'Prüfung testet Dächer ziviler Gebäude',
    text: 'Schutzcheck ({metroHub}): Ingenieure meldeten dünne Dächer bei Kliniken und Bahnhöfen in {country} – Keller härten oder Radar-Abfangnetz ausbauen?',
    media: { state: 'Gesundheits- und Wehrteams prüfen Kerninfrastruktur', market: 'Stahlbeton und Luftabwehr-Sensoren sammeln Aufträge', tabloid: 'Gehärtete Klinikkeller lösten nebenbei ein zwanzig Jahre altes Dachleck' },
    options: {
      opt_a: { label: 'Klinikdächer und sichere Keller härten', outcome: 'Teams und Familien schliefen ruhiger – auch Schutz bei Lage: {climateStress}.' },
      opt_b: { label: 'Fernradar- und Abfangnetz ausbauen', outcome: 'Der Schutzschirm schloss sich spürbar; Etatentwürfe fröstelten.' },
    },
  },
  war_insurgency_roads: {
    title: 'Schmuggler überfallen Zollwagen im Tal',
    text: 'Vorfall ({infraBottleneck}): In einem abgelegenen Tal von {country} stoppten Schmuggler einen Zollwagen – Kliniken & Straßen bauen oder mobile Ranger?',
    media: { state: 'Sicherheitskräfte stellen Ruhe auf Bergstraßen her', market: 'Landstraßenbau und Einsatzwagen rücken in den Etat', tabloid: 'Dörfler merkten an: Briefe dauern Wochen, Uniformen kamen bis Mittag' },
    options: {
      opt_a: { label: 'Kliniken, Schulen & Straßen im Tal bauen', outcome: 'Legalhandel trocknete Schmuggel aus – eine Geduldsprobe für den Etat.', originTitle: 'Talkliniken und Landstraßen' },
      opt_b: { label: 'Mobile Ranger-Streifen in Berge senden', outcome: 'Verstecke schwanden flott; Kontrollen bremsten ehrliche Obstkarren.' },
    },
  },
  war_siege_granary: {
    title: 'Planspiel zeigt nur vier Tage Vorrat',
    text: 'Planspiel ({marketHub}): Trotz voller Stände warnte eine Übung in {country} vor nur vier Tagen Stadtvorrat – Großsilos bauen oder stadtnahe Höfe?',
    media: { state: 'Ernährungsstab kartiert städtische Notreserven', market: 'Silobauer und stadtnahe Gärtnereien gefragt', tabloid: 'Stunden nach der Meldung waren zwei Regale leer – Gewürz: {foodRitual}' },
    options: {
      opt_a: { label: 'Tiefe Großstadt-Kornsilos errichten', outcome: 'Reserven wuchsen sicher für magere Zeiten – samt laufender Pflege.' },
      opt_b: { label: 'Stadtnahe Agrargürtel bezuschussen', outcome: 'Knackiges Grün füllte Tische und deckte die halbe Krisenkammer.' },
    },
  },
  war_spy_cipher: {
    title: 'Kurier findet Wanze unter Kaffeekanne',
    text: 'Abhörfund ({civicDrink}): Beim Aufbrühen fand ein Kurier von {country} eine Mini-Wanze unter der Kanne – verschlüsselte Leitungen oder Ausweisung?',
    media: { state: 'Außenamt bekräftigt strengen Schutz der Funkwege', market: 'Krypto-Telefonie und Abhörprüfer melden volle Bücher', tabloid: 'Blätter wetten, die Wanze hörte meist erbitterte Zucker-Debatten mit' },
    options: {
      opt_a: {
        label: 'Botschaften auf Krypto-Hotlines umrüsten',
        outcome: 'Leitungen wechselten lautlos und fütterten Lauscher mit purem Rauschen.',
        fallbackOutcome: 'Technikgrenzen erzwangen ein Behelfsgerät, das Lecks holprig stopfte.',
      },
      opt_b: { label: 'Beteiligte ausländische Attachés ausweisen', outcome: 'Schlagzeilen lobten Rückgrat; Handelsvisa kühlten über Nacht ab.' },
    },
  },
};

export default EVENT_SKELETONS_A;
