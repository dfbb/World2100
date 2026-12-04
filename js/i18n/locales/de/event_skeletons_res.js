/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, de).
 * Strictly uses RESOURCE_PACKS slots with gender/case-neutral appositive or colon framing.
 * Reads naturally across all 6 tags including landlocked.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: 'Saison-Zyklon bedroht Frachtknoten',
    text: 'Sturm ({chokePoint}): Schwere Böen lösten Alarm aus ({crisisTrigger}) entlang der Route von {country} Richtung {exportPartner} – Flutwände bauen oder Binnendepots füllen.',
    media: { state: 'Verkehrsstab aktiviert Sturmschutz an Frachtknoten', market: 'Schutzbeton und Binnenlager-Mieten ziehen spürbar an', tabloid: 'Volksmund: „{folkSaying}“ – Disponenten trugen drinnen Regenmäntel' },
    options: {
      opt_a: { label: 'Schwere Sturm- und Flutwände errichten', outcome: 'Verstärkte Mauern trotzten Sturmserien gelassen; Verband {localLobby} schlief ruhig.' },
      opt_b: { label: 'Wichtige Fracht in Binnendepots vorlagern', outcome: 'Regale blieben günstig voll, während Zubringer-Lkw danach pausenlos rollten.' },
    },
  },
  res_dis_drought_basin: {
    title: 'Trockenes Becken belastet Export und Netz',
    text: 'Dürre ({geoFeature}): Pegel sanken in {country} monatelang. Das Kabinett wägt ab zwischen knappen Wasserzählern und solaren Aufbereitungsanlagen.',
    media: { state: 'Wasseramt legt Sparplan und Notreserven vor', market: 'Smarte Zähler, Kreislaufnetze und Solar-Entsalzung gefragt', tabloid: 'Haushalte befördern jedes Gemüse-Spülwasser feierlich zum Blumendienst' },
    options: {
      opt_a: { label: 'Bewässerung rationieren & Zähler setzen', outcome: 'Kernhabitate blieben feucht, während Verband {localLobby} über enge Quoten murrte.' },
      opt_b: { label: 'In Solar-Recycling & Entsalzung investieren', outcome: 'Hähne sangen wieder und Tech sprang hoch – neben einer stolzen Staatsrechnung.' },
    },
  },
  res_dis_tsunami_buoy: {
    title: 'Regionalbeben löst gemeinsame Wache aus',
    text: 'Beben ({exportPartner}): Ein scharfer Erdstoß weckte Messwachen rund um {country} und Region {geoFeature} – Warnbojen vernetzen oder Hügelparks ausbauen.',
    media: { state: 'Seismik- und Hydroteams tauschen Echtzeit-Alarme aus', market: 'Warnbojen-Sensoren und Schutzparks erhalten frische Mittel', tabloid: 'Bei der Übung schlug ein Händler mit Sittichkäfig jeden Sprinter bergauf' },
    options: {
      opt_a: { label: 'Gemeinsame Wasser- und Beckenbojen vernetzen', outcome: 'Extra-Minuten Frühwarnung brachten Weltlob und nüchternen Forscherstolz.' },
      opt_b: { label: 'Grüne Sammel- und Hügelparks ausbauen', outcome: 'Ruhige Spazierwege bei Sonne, fertige Schutzterrassen im Alarmfall.' },
    },
  },
  res_dis_locust_belt: {
    title: 'Warme Winde treiben Schwärme in Täler',
    text: 'Schwarm ({geoFeature}): Späher meldeten dichte Züge nahe Ernten von {country} und Lagern ({asset}) – Bio-Sprühflüge starten oder Gutscheine sichern.',
    media: { state: 'Pflanzenschutz koordiniert regionale Schwarm-Abwehr', market: 'Bio-Sprühwerte und Spot-Getreidekurse bewegen sich leicht', tabloid: 'Vogelscheuchen starrten auf eine Million Heuschrecken und wirkten unterbezahlt' },
    options: {
      opt_a: { label: 'Gezielte Bio-Sprühflüge einsetzen', outcome: 'Kernernten erreichten Silos unversehrt; Heckeninsekten tauchten kurz ab.' },
      opt_b: { label: 'Bauerngutscheine & Ökofallen garantieren', outcome: 'Höfe blieben solvent und Böden sauber; die Quartalsernte sank leicht.' },
    },
  },
  res_dis_oilspill_slick: {
    title: 'Tanker leckt auf wichtiger Transitroute',
    text: 'Leck ({chokePoint}): Ein gestreifter Treibstofftransporter gefährdete Gewässer von {country} und Partnerfischerei – Kaution erzwingen oder Spur rasch öffnen.',
    media: { state: 'Notfall-Skimmer legen Sperren rund um die Leckzone aus', market: 'Rumpfversicherer und Ölsperren-Lieferanten legen zu', tabloid: 'Verband {localLobby} und Öko-Helfer schritten ausnahmsweise vereint nervös auf' },
    options: {
      opt_a: { label: 'Strenge Reinigungskaution & Pause fordern', outcome: 'Klares Wasser und gerettete Vögel brachten Respekt; Reeder zahlten Standgeld.' },
      opt_b: { label: 'Rasch abschöpfen & Hauptroute freigeben', outcome: 'Handelsmaut blinzelte kaum, während Ökologen düstere Proben notierten.' },
    },
  },
  res_dis_dam_silt: {
    title: 'Stauseeschlamm bremst Wasserkraft',
    text: 'Schlamm ({geoFeature}): Jahre voller Geschiebe stumpften Turbinen in {country} ab – tief ausbaggern oder modulare Laufwasserwehre setzen.',
    media: { state: 'Staudamm-Ingenieure prüfen Baggerung gegen Kleinwehre', market: 'Schwerbagger und Kleinwasserkraft-Bauer werben um Aufträge', tabloid: 'Der Baggersand wirkte so fein, dass Vereine um Volleyballplätze bettelten' },
    options: {
      opt_a: { label: 'Stauseen baggern & Großturbinen erneuern', outcome: 'Grundlast brüllte kräftig zurück; Grundschlamm erschreckte kurz die Fische.' },
      opt_b: { label: 'Modulare Laufwasserwehre ergänzen', outcome: 'Fischtreppen liefen munter und Strom verteilte sich ruhig ohne Damm-Drama.' },
    },
  },
  res_dis_glacier_melt: {
    title: 'Schneerückgang öffnet Moränenseen',
    text: 'Schmelze ({geoFeature}): Rasches Tauen formte fragile Moränenseen über Flüssen von {country} – Heberrohre legen oder Klimaschutzgebiet ausrufen.',
    media: { state: 'Hochgebirgs-Hydrologen überwachen saisonale Moränendämme', market: 'Kältefeste Heberrohre und Wetterbaken verzeichnen Orders', tabloid: 'Vermesser schwören: Oben braucht ein Nudeldeckel zwei Steine gegen den Wind' },
    options: {
      opt_a: { label: 'Kontrollierte Heber-Überläufe verlegen', outcome: 'Täler atmeten unter sauberen, nüchtern berechneten Abläufen sicher auf.' },
      opt_b: { label: 'Internationales Forschungsreservat gründen', outcome: 'Top-Klimadaten und grünes Prestige stiegen; Bautrupps hielten Abstand.' },
    },
  },
  res_dis_coral_bleach: {
    title: 'Warmwasserspitze prüft gemeinsame Riffe',
    text: 'Wärme ({exportPartner}): Warme Strömungen bleichten gemeinsame Schutzzonen mit {country} – Ausflugsboote pausieren oder robuste Korallen züchten.',
    media: { state: 'Gewässerämter melden Warmwasser-Warnung für Schutzzonen', market: 'Charteranbieter und Meeresbiologie-Labore driften auseinander', tabloid: 'Tauchguides lehren nun Landfotos: Auch Fische hätten Anspruch auf Urlaub' },
    options: {
      opt_a: { label: 'Kommerzielle Ausflugsboote vorerst pausieren', outcome: 'Kolonien gewannen langsam Farbe zurück; Verband {localLobby} prüfte Bücher.' },
      opt_b: { label: 'Hitzetolerante Aufzuchtstationen fördern', outcome: 'Robuste Laborbestände sicherten Tourismus und Riffe zu höherem Preis.' },
    },
  },
  res_econ_energy_grid: {
    title: 'Rohstoffschwankung rüttelt Strompreise',
    text: 'Krise ({crisisTrigger}): Unruhige Brennstoffmärkte schüttelten Werkstarife in {country} – Langfristverträge sichern oder Netzspeicher beschleunigen.',
    media: { state: 'Energieregulierer prüfen Puffer gegen Weltmarkt-Sprünge', market: 'Langfrist-Lieferanten und Netzspeicher-Bauer teilen Gebote', tabloid: 'Fabrikchefs prüfen Brennstoff-Futures, bevor sie morgens aus dem Fenster sehen' },
    options: {
      opt_a: { label: 'Feste Mehrjahres-Lieferverträge sichern', outcome: 'Strompreise froren ruhig ein und Kassen wuchsen; CO2-Abbau pausierte.' },
      opt_b: { label: 'Große Netz-Batteriespeicher beschleunigen', outcome: 'Saubere Steuerung glättete Spitzen souverän; das Schatzamt schnallte enger.' },
    },
  },
  res_econ_infra_corridor: {
    title: 'Frachtengpass bremst Exportkonvois',
    text: 'Stau ({chokePoint}): Kilometerlange Lkw-Schlangen verzögerten Sendungen von {country} (Ziel: {exportPartner}) – Fernstraßen weiten oder Güterbahn elektrifizieren.',
    media: { state: 'Verkehrsamt prüft Ausbauoptionen der Exportroute', market: 'Asphaltfirmen und Bahnelektrifizierung legen bei Geboten zu', tabloid: 'Wartende Fahrer kochen nun Gourmet-Nudeltöpfe in exakt zehn Minuten' },
    options: {
      opt_a: { label: 'Schwerlast-Fernstraßen rasch verbreitern', outcome: 'Konvois rollten flott und hoben Ausstoß – samt extra Staub und Abgas.' },
      opt_b: { label: 'Eigene Güterzweigbahn elektrifizieren', outcome: 'Ein leiser Zug ersetzte hundert Brummis sauber nach höherem Startbudget.' },
    },
  },
  res_econ_port_automation: {
    title: 'Containerhof läuft am Kapazitätslimit',
    text: 'Vollast ({asset}): Portalkräne arbeiteten in {country} am Anschlag – automatisierte Nachtkräne einführen oder zweite Gewerkschafts-Nachtschicht einstellen.',
    media: { state: 'Knotenbehörde prüft Umschlagtempo und Schichtmodelle', market: 'Kransoftware und Betreiberaktien ziehen kräftig an', tabloid: 'Alt-Kranführer meinen: Roboter hören nicht, wenn ein Stahlseil müde klingt' },
    options: {
      opt_a: { label: 'Schnelle Nacht-Portalkräne automatisieren', outcome: 'Umschlagrekorde fielen über Nacht, während Streikbanner am Tor auftauchten.' },
      opt_b: { label: 'Zweite Gewerkschafts-Nachtschicht aufbauen', outcome: 'Feste Löhne hoben die Stimmung im Viertel bei etwas ruhigerem Takt.' },
    },
  },
  res_econ_fund_reserve: {
    title: 'Rohstoff-Staatsfonds knackt Rekordmarke',
    text: 'Überschuss ({asset}): Die Sparreserve von {country} überschritt eine Schlagzeilenmarke – weltweit in Indizes anlegen oder heimische Schulen ausbauen.',
    media: { state: 'Fondsrat meldet disziplinierte Erträge und breite Streuung', market: 'Globale Vermögensverwalter loben antizyklische Sparregeln', tabloid: 'Alle zitieren „{folkSaying}“, doch Eltern fordern zuerst kühle Klassenzimmer' },
    options: {
      opt_a: { label: 'Weltweit breit in Indexfonds anlegen', outcome: 'Zinsen wuchsen sauber unter Rating-Beifall, wirkten daheim aber etwas fern.' },
      opt_b: { label: 'Erträge in Schulen und Labore lenken', outcome: 'Helle Laborflügel freuten Familien; Fondsmanager vermissten Zusatzzins.' },
    },
  },
  res_econ_mining_royalty: {
    title: 'Bohrtrupp entdeckt tiefe Erzader',
    text: 'Fund ({geoFeature}): Kernbohrungen trafen in {country} auf eine reiche Ader kritischer Metalle – schnelle Konzession versteigern oder Raffinerie fordern.',
    media: { state: 'Geologieamt prüft Tiefenproben und Umweltauflagen', market: 'Globale Bergbauer und Batterie-Raffinerien schreiben Gebote', tabloid: 'Stunden nach der Bohrparty stiegen Motelpreise an der Straße um zehn Prozent' },
    options: {
      opt_a: { label: 'Schnelle Abbau-Konzession versteigern', outcome: 'Fette Boni polsterten die Kasse sofort; Puristen beklagten Roh-Export.' },
      opt_b: { label: 'Bau einer lokalen Raffinerie vorschreiben', outcome: 'Gute Legierungsjobs wuchsen geduldig nach steilerer Startfinanzierung.', originTitle: 'Lokale Raffinerie: {geoFeature}' },
    },
  },
  res_econ_harvest_silo: {
    title: 'Rekordernte sprengt regionale Silos',
    text: 'Ernte ({geoFeature}): Günstiger Regen bescherte {country} volle Höfe und überlaufende Lager – Spot-Exporte freigeben oder Kühl- und Puffersilos bauen.',
    media: { state: 'Agrar- und Handelsämter lenken Rekord-Getreidefluss', market: 'Exportlizenzen und Kühllagerbauer rücken in den Fokus', tabloid: 'Bauern grinsten so breit, dass selbst Traktoranhänger voller Goldsäcke standen' },
    options: {
      opt_a: { label: 'Flotte Spot-Exportlieferungen freigeben', outcome: 'Devisen strömten in die Kasse, heimische Preise blieben leicht straff.' },
      opt_b: { label: 'Kühlketten und Puffersilos ausbauen', outcome: 'In mageren Monaten blieben Regale stabil und günstig nach solidem Silobau.' },
    },
  },
  res_econ_tourism_cap: {
    title: 'Hauptsaison füllt Panorama-Pfade',
    text: 'Andrang ({geoFeature}): Viraler Ruhm flutete Pfade in {country}; Verband {localLobby} stritt mit Ökogruppen – Öko-Tageslimit oder Boutique-Terminals.',
    media: { state: 'Tourismusamt prüft Besucherlimits auf sensiblen Routen', market: 'Boutique-Lodges und Öko-Guides verfolgen Quotenpläne', tabloid: 'Wanderer standen am Gipfel zwei Stunden an für fünfzehn Selfie-Sekunden' },
    options: {
      opt_a: { label: 'Tägliche Öko-Besucherquoten durchsetzen', outcome: 'Vogelgesang und Prestige kehrten schnell heim; Kassen klingelten sanfter.' },
      opt_b: { label: 'Größere Boutique-Besucherterminals öffnen', outcome: 'Umsatz und Steuern sprangen hoch, während Wegpfleger Doppelschichten schoben.' },
    },
  },
  res_dip_border_rail_gauge: {
    title: 'Nachbarn schlagen Einheits-Grenzgleis vor',
    text: 'Umladung ({chokePoint}): Jeder Wechsel frisst einen halben Tag; Nachbarn boten {country} eine Direktspur an – Einheitsgleis mitbauen oder Hand-Depots halten.',
    media: { state: 'Verkehrsrat prüft Angleichung der Grenz-Spurweiten', market: 'Schienenstahl und regionale Spediteure ziehen freundlich an', tabloid: 'Bahnhofs-Teekocher fragen höflich, ob Durchfahrzüge Snackpausen abschaffen' },
    options: {
      opt_a: { label: 'Direkte E-Einheitsbahn mitfinanzieren', outcome: 'Fracht sauste glatt Richtung {exportPartner}; Falken vermissten einen Riegel.' },
      opt_b: { label: 'Manuelle Grenz-Umschlaghöfe behalten', outcome: 'Ladeschichten und Kontrolle blieben fest; Spediteure schauten auf die Uhr.' },
    },
  },
  res_dip_maritime_eez: {
    title: 'Gemeinsame Fanggründe locken Rivalen',
    text: 'Fangzone ({exportPartner}): In gemeinsamen Gewässern mit Fangrechten von {country} streiften fremde Trawler Grenzen – Quotenpakt oder mehr Patrouillenbaken.',
    media: { state: 'Außen- und Fischereiämter mahnen regionale Regeln an', market: 'Fangquoten und Ortungsbaken gewinnen spürbar Interesse', tabloid: 'Kapitäne seufzen: Fische lesen keine Karten – nur Menschen streiten um Punkte' },
    options: {
      opt_a: { label: 'Multilateralen Quotenvertrag zeichnen', outcome: 'Bestände erholten sich sauber unter viel Lob; Falken vermissten Härte.' },
      opt_b: { label: 'Patrouillenboote und Baken ausbauen', outcome: 'Wildfang sank rasch unter Beifall daheim; Gesandte tauschten knappe Noten.' },
    },
  },
  res_dip_canal_toll: {
    title: 'Niedrigwasser staut gemeinsame Wasserstraße',
    text: 'Schleuse ({chokePoint}): Niedrigwasser staute Konvois vorbei an {country} Richtung {exportPartner} – Express-Slots versteigern oder faire Reihe halten.',
    media: { state: 'Wasserstraßenamt passt Schleusenzeiten an Niedrigpegel an', market: 'Express-Gebühren und Fracht-Benchmarks ziehen leicht an', tabloid: 'Kapitän Nummer achtzig scherzt, er habe genug Zeit für neuen Rumpfanstrich' },
    options: {
      opt_a: { label: 'Begrenzte Express-Slots versteigern', outcome: 'Das Schatzamt kassierte Sondermaut, kleinere Partner schickten frostige Post.' },
      opt_b: { label: 'Einheitliche Reihenfolge nach Vertrag wahren', outcome: 'Diplomatisches Vertrauen glänzte makellos; Haushälter blickten wehmütig.' },
    },
  },
  res_tech_ocean_city_deck: {
    title: 'Modulares Schwimmdeck weckt Startangebot',
    text: 'Vision ({era3Dream}): Geldgeber luden {country} zum Test eines Schwimmdecks auf weiten Gewässern ({geoFeature}) oder Partnerbuchten – Forschung oder Freizone.',
    media: { state: 'Ingenieurrat prüft modulare Schwimmplattform-Pläne', market: 'Verbundponton-Bauer und Sonderzonen-Fonds beleben sich', tabloid: 'Leser fragen vor allem, ob heiße Nudelsuppe dienstags bei Wellengang schwappt' },
    options: {
      opt_a: { label: 'Offenes Öko-Algen-Forschungsdeck tragen', outcome: 'Offene Durchbrüche und grünes Lob strömten aus Laboren weltweit herein.' },
      opt_b: { label: 'Flinke Freihandels-Enklave zulassen', outcome: 'Kapital und Deals schossen hoch; Festlandstädte beäugten Steuerkonkurrenz.' },
    },
  },
  res_wrd_cable_shark: {
    title: 'Seekabel von Anker und Fisch gestreift',
    text: 'Datenlink ({exportPartner}): Eine externe Tiefseeleitung nach {country} stolperte nach Kontakt mit Anker und neugierigem Fisch – Panzerschleife oder Bojen.',
    media: { state: 'Betreiber schwenken glatt auf Reserveleitungen um', market: 'Kabelschiffe und akustische Warnbojen sammeln Aufträge', tabloid: 'Gamer schwören, der Fisch habe genau in ihren Riesen-Freitagspatch gebissen' },
    options: {
      opt_a: { label: 'Schwere gepanzerte Doppelschleife legen', outcome: 'Leitungen hielten felsenfest und stärkten Nische {globalNiche}.' },
      opt_b: { label: 'Akustische Funk-Warnbojen ausbringen', outcome: 'Treibende Anker lösten Sofortalarm aus, bevor eine einzige Faser litt.' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: 'Helfer räumen trockene Brandschneisen',
    text: 'Schneise ({chokePoint}): Wochenendhelfer räumten dürres Gestrüpp sauber ab, während vorbeifahrende Frachtcrews in {country} dankend hupten.',
    media: { state: 'Saisonale Schneisenpflege schließt pünktlich im Plan ab', market: 'Rohstoffbahnen melden verbesserte Herbstsicherheit', tabloid: 'Die Helfer-Lunchboxen schmeckten so gut, dass der Nachbarkreis Hilfe anbot' },
  },
  rlog_war_arms_depot: {
    title: 'Korridor-Check setzt moderne Radarmasten',
    text: 'Ausbau ({megaproject}): Prüfer nahmen schlanke Wetter- und Logistikradare in Betrieb und schärften die 24/7-Lenkung in {country}.',
    media: { state: 'Transitkorridore schließen planmäßige Sensorpflege ab', market: 'Bessere Routensicht erfreut Fernfracht-Versicherer', tabloid: 'Blinkende rote Mastspitzen wurden rasch zum liebsten Café-Wegweiser' },
  },
  rlog_dip_treaty_water: {
    title: 'Rohstoffpakt besteht ruhige Jahresprüfung',
    text: 'Review ({exportPartner}): Gesandte und Beamte von {country} schlossen die jährliche Rohstoffprüfung an einem ruhigen Nachmittag ohne lautes Wort ab.',
    media: { state: 'Regionales Rohstoffprotokoll passiert Routinecheck glatt', market: 'Verlässliche Regeln beruhigen grenzüberschreitende Fracht', tabloid: 'Der Nachtisch-Tee danach dauerte amtlich zwanzig Minuten länger als die Runde' },
  },
  rlog_dip_expo_craft: {
    title: 'Messepavillon zeigt heimische Geografie',
    text: 'Schau ({globalNiche}): Der Pavillon von {country} zog volle Reihen an – mit Bohrkernen, Kostproben und einem Diorama (Motiv: {geoFeature}).',
    media: { state: 'Handelsschau rückt Landesgeografie und Spezialitäten vor', market: 'Auslandskäufer buchen nach der Messe Werksbesuche', tabloid: 'Winzige Modell-Güterzüge fesselten Kinder und Eltern eine halbe Stunde lang' },
  },
  rlog_tech_bio_algae: {
    title: 'Bioteich verwandelt Sole in Pflanzendünger',
    text: 'Pilot ({asset}): Ein smaragdgrüner Testteich verwandelte in {country} mittels zäher Algen industrielle Mineralsole in sauberen Felddünger.',
    media: { state: 'Pilot-Bioteich belegt Kreislaufnutzung für Industriesole', market: 'Grüner Spezialdünger findet stabile Genossenschaftskäufer', tabloid: 'Sieht aus wie Riesen-Matcha, trägt aber ein strenges Nicht-trinken-Schild' },
  },
  rlog_tech_solar_micro: {
    title: 'Feldcamp tauscht Diesel gegen Solartracker',
    text: 'Solarcamp ({geoFeature}): Ein abgelegenes Messteam in {country} ersetzte laute Diesel durch stille Solartracker – prompt zirpten wieder Grillen.',
    media: { state: 'Insel-Solarnetze sparen Treibstofffahrten zu Feldcamps', market: 'Fernbetrieb senkt CO2 und teure Tank-Transporte', tabloid: 'Der Campkoch scherzt, abends klinge das Bratpfannenzischen nun hochdramatisch' },
  },
  rlog_dis_oilspill_drill: {
    title: 'Skimmer-Teams glänzen bei Blitzübung',
    text: 'Übung ({chokePoint}): Im Morgengrauen legten Einsatzteams von {country} bei unangekündigtem Drill in achtzehn Minuten eine dichte Sperre aus.',
    media: { state: 'Einsatzteams bestehen unangekündigte Leckprüfung glatt', market: 'Gute Vorsorge hält Haftungsrücklagen angenehm ruhig', tabloid: 'Orange Schwimmer formten ein Smiley-Bogenstück und irritierten Jogger kurz' },
  },
  rlog_dis_dam_gauge: {
    title: 'Schneeschmelze trifft Lehrbuch-Marke',
    text: 'Pegel ({geoFeature}): Sanfte Schneeschmelze füllte die Speicher von {country} exakt bis zur Traumlinie, von der Ingenieure im Winter schwärmen.',
    media: { state: 'Ausgewogener Frühjahrszufluss stützt stabile Wasserkraft', market: 'Saubere Grundlast dämpft sommerliche Großhandelspreise', tabloid: 'Die Zeiger standen so still, dass Techniker prüften, ob sie angeklebt waren' },
  },
  rlog_wrd_cable_ping: {
    title: 'Latenz sinkt nach Neustart um 14 ms',
    text: 'Tempo ({globalNiche}): Server in {country} feierten 14 Millisekunden weniger Ping nach dem Neustart eines Verstärkers Richtung {exportPartner}.',
    media: { state: 'Routinewartung an Stammleitung schärft Antwortzeiten', market: 'Cloud-Arbeit und Clearing-Feeds laufen spürbar flotter', tabloid: 'E-Sport-Teams geben zu: Die Ausrede hungriger Haie ist offiziell vorbei' },
  },
  rlog_dis_locust_watch: {
    title: 'Spähflugzeuge geben Entwarnung für Felder',
    text: 'Entwarnung ({geoFeature}): Spähmaschinen bestätigten, dass ein nächtlicher Windwechsel wandernde Schwärme klar an Feldern von {country} vorbeilenkte.',
    media: { state: 'Regionale Wachen melden unversehrte Kernanbauflächen', market: 'Stabile Ernteaussicht beruhigt nahe Getreide-Futures', tabloid: 'Bauern schmunzelten: „{folkSaying}“ fiel diesmal endlich zu ihren Gunsten aus' },
  },
  rlog_dis_coral_spawn: {
    title: 'Nachttaucher filmen Korallen-Laichblüte',
    text: 'Blüte ({exportPartner}): Aus gemeinsamen Schutzrevieren funkten Nachttaucher von {country} rosa Korallenlaich wie sanften Unterwasserschnee.',
    media: { state: 'Gewässerteams verbuchen gesunde natürliche Riffbildung', market: 'Naturdoku-Rechte wecken rege Anfragen von Sendern', tabloid: 'Taucher grinsten unter Masken so breit, dass sie fast Luftblasen sangen' },
  },
  rlog_dip_canal_pilot: {
    title: 'Lotsen schaffen dreißig staufreie Tage',
    text: 'Rekord ({chokePoint}): Präzise Lotsen führten Verkehr in {country} dreißig makellose Tage ohne Rückstau und ohne einen einzigen Lackschaden durch.',
    media: { state: 'Exakte Taktung hebt Effizienz im Haupt-Frachtkorridor', market: 'Stetige Transitgebühren stärken das Quartalsergebnis', tabloid: 'Als Ehrung gab es einen stolzen Wimpel plus eine Riesenkiste Butterkekse' },
  },
  rlog_tech_ocean_buoy: {
    title: 'Strömungsbarke öffnet Deck für Schüler',
    text: 'Vorschau ({era3Dream}): Eine elegante Testbarke für Wasserströmung öffnete in {country} ihre Decks, damit Schulklassen leuchtende Turbinen sahen.',
    media: { state: 'Prototyp für Strömungsenergie lockt neugierige Schüler', market: 'Kleine Strömungsforschung gewinnt Uni-Kooperationen', tabloid: 'Ein Viertklässler fragte nach einer Wannen-Version für Taschenlampen' },
  },
  rlog_dis_typhoon_kite: {
    title: 'Böen stoppen Pendler; Vorrat schon drin',
    text: 'Vorsorge ({crisisTrigger}): Starke Böen pausierten Pendelverkehr ({chokePoint}) einen halben Tag, doch Händler in {country} hatten früh aufgestockt.',
    media: { state: 'Frühe Lagerpuffer sichern Grundwaren bei Sturmböen', market: 'Vorgelagerte Kühlketten bremsen kurze Preisspitzen', tabloid: 'Hamsterkäufer fanden vollere Regale als sonst und kauften nur zwei Zwiebeln' },
  },
  rlog_dis_drought_cistern: {
    title: 'Zisternen-Bonus füllt tausende Dachtanks',
    text: 'Bonus ({localLobby}): Gestützt von Kommunen und Verbänden füllte ein knackiger Wolkenbruch tausende frisch geförderte Regentanks in {country}.',
    media: { state: 'Regenwasser-Prämien liefern stetige kommunale Ersparnis', market: 'Regentonnen und simple Filterventile laufen stabil', tabloid: 'Balkontomaten kosteten Gratis-Regen und wuchsen prompt doppelt so stolz' },
  },
  rlog_dis_tsunami_siren: {
    title: 'Sirenenprobe trifft Drei-Minuten-Marke',
    text: 'Probe ({geoFeature}): Beim jährlichen Warnhorn-Drill sammelten sich Bewohner von {country} ruhig auf Anhöhen in glatten drei Minuten.',
    media: { state: 'Kommunale Evakuierungsübung erreicht flottes Ergebnis', market: 'Solide Vorsorgewerte stützen stabile Bewertungen', tabloid: 'Nach der Entwarnung wurden Sammelplätze spontan zu gemütlichen Teerunden' },
  },
  rlog_dis_glacier_sensor: {
    title: 'Höhensensor übersteht harten Winter',
    text: 'Wetterbox ({megaproject}): Ein einsamer Alpinsensor trotzte Winterstürmen und funkte Laboren in {country} einen tadellosen Albedo-Datensatz.',
    media: { state: 'Autonome Höhenmesser schärfen saisonale Wasserprognosen', market: 'Kältefeste Telemetrie bewährt sich im rauen Einsatz', tabloid: 'Im Forscherchat bekam die kleine Box vierzig klatschende Emojis verliehen' },
  },
  rlog_dip_maritime_chart: {
    title: 'Vermessung liefert frische Fahrwasserkarten',
    text: 'Lotung ({exportPartner}): Gemeinsame Messtrupps und Boote von {country} schlossen neue Tiefenmessungen ab und übergaben gestochen scharfe Karten.',
    media: { state: 'Gemeinsame Hydrografiekarten sichern ruhige Passage', market: 'Präzisere Lotungen mindern das Risiko von Grundberührung', tabloid: 'Zur Freude von Heimatfans wurde sogar ein fünfzig Jahre alter Anker kartiert' },
  },
  rlog_econ_mining_assay: {
    title: 'Bohrkern-Auktion bringt feinen Bonus',
    text: 'Archiv ({asset}): Eine katalogisierte Auktion alter Gesteinsproben-Daten bescherte dem Schatzamt von {country} einen heiteren Überschuss.',
    media: { state: 'Geordnete Geologie-Archive heben öffentlichen Nutzen', market: 'Erkunder zahlen gern für Daten statt unnötiger Bohrungen', tabloid: 'Beim letzten Hammerschlag strahlte der graue Archivar wie ein Rockstar' },
  },
  rlog_econ_tourism_guide: {
    title: 'Reisemagazin kürt versteckten Steinpfad',
    text: 'Geheimtipp ({geoFeature}): Ein stiller Steinpfad landete auf einer Herbst-Bestenliste; Teehütten in {country} legten sofort frisches Obst bereit.',
    media: { state: 'Sanfter Wanderpfad gewinnt internationale Beachtung', market: 'Dorfpensionen und lokale Guides melden rege Buchungen', tabloid: 'Anwohner fragen höflich, ob ein berühmter Geheimtipp noch geheim bleibt' },
  },
};

export default EVENT_SKELETONS_RES;
