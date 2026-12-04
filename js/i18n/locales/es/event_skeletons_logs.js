/**
 * Culture ambient log event skeletons (95 keys, es).
 * Short unique lead-ins place a distinctive culture slot inside the first 16 chars.
 * Neutral colon / bare-preposition framing avoids gender/number mismatches around {slot}.
 * Era-[1,2,3] entries avoid anachronistic buzzwords; waterfront items stay landlocked-safe.
 */
export const EVENT_SKELETONS_LOGS = {
  clog_dis_typhoon_shutter: {
    title: 'Ferreterías Agotan Cinta de Tormenta',
    text: 'Puestos de {marketHub} agotaron cinta al alba cuando tiendas de {country} cruzaron vidrios antes de un chubasco.',
    media: { state: 'Meteorología aconseja asegurar persianas y macetas', market: 'Cinta adhesiva y pilas de linterna rotan con rapidez', tabloid: 'Un café diseñó un mural geométrico entero con cinta' },
  },
  clog_dis_drought_lawn: {
    title: 'Parques Cambian Césped Por Grava',
    text: 'Post-{climateStress}, cuadrillas de {country} cambiaron césped sediento por grava nativa y arbustos sobrios.',
    media: { state: 'Paisajismo eficiente avanza según calendario municipal', market: 'Plantones nativos y grava ornamental repuntan leve', tabloid: 'Perros del barrio lloran el retiro de aspersores giratorios' },
  },
  clog_dis_tsunami_sign: {
    title: 'Repintan Flechas Luminosas de Altura',
    text: 'Tras {civicLandmark}, flechas luminosas cuesta arriba estrenaron pintura guiando a corredores y paseantes de {country}.',
    media: { state: 'Emergencias renueva señales luminosas hacia zonas altas', market: 'Mantenimiento de pintura reflectante cumple presupuesto', tabloid: 'Turistas perdidos hallaron así la mejor vista del ocaso' },
  },
  clog_dis_locust_net: {
    title: 'Productores Cubren Hierbas Con Malla',
    text: 'Hierbas de {foodRitual} atrajeron insectos, y huertas de {country} tendieron fina malla blanca cual tolditos.',
    media: { state: 'Agronomía fomenta malla fina frente a químicos pesados', market: 'Manojos frescos suben leve mientras la malla vuela', tabloid: 'Cigarras cantaron tan fuerte que dieron eco gratis al mercado' },
  },
  clog_dis_oilspill_bird: {
    title: 'Taller de Rescate Aviar Llena Sala',
    text: 'Jóvenes de {youthTrend} llenaron clínica en {country} practicando lavado suave con jabón en plumas de ensayo.',
    media: { state: 'Simulacros juveniles refuerzan respuesta en cuencas', market: 'Detergentes vegetales suaves ganan aplauso vecinal', tabloid: 'Patitos de goma salieron brillando más que porcelana' },
  },
  clog_dis_dam_tour: {
    title: 'Pasarela de Aliviadero Abre al Otoño',
    text: 'Cerca de {energySource}, ingenieros abrieron una pasarela para que familias de {country} vieran compuertas.',
    media: { state: 'Embalses principales celebran jornadas de puertas abiertas', market: 'Posadas rurales y lanzaderas suman ganancias modestas', tabloid: 'Pregunta líder: si viven peces gigantes ahí abajo' },
  },
  clog_dis_glacier_post: {
    title: 'Fotos Centenarias de Nieve en Sala',
    text: 'Con {heritageGuild}, una galería de {country} colgó cumbres de hace un siglo junto a tomas nuevas del alba.',
    media: { state: 'Archivos fotográficos muestran cambios alpinos seculares', market: 'Folletos eco y libros de ciencia suben en préstamos', tabloid: 'Un jubilado ubicó la mula de su abuelo en toma de 1920' },
  },
  clog_dis_coral_glass: {
    title: 'Vuela Protector Solar Mineral',
    text: 'Previo a {festival}, el protector seguro para fauna acuática se agotó en kioscos viajeros de {country}.',
    media: { state: 'Guías verdes impulsan cuidado solar eco-certificado', market: 'Cosmética limpia y equipo de viaje crecen firmes', tabloid: 'El zinc espeso dejó turistas brillando cual glaseado' },
  },
  clog_econ_energy_meter: {
    title: 'Tabla Eléctrica Desata Racha de Ahorro',
    text: 'Ramales de {energySource}: un ranking anónimo convirtió a vecinos de {country} en fieros rivales del interruptor.',
    media: { state: 'Ahorro voluntario en pico estabiliza la red nocturna', market: 'Contadores inteligentes y equipos eficientes repuntan', tabloid: 'Bloque Tres tomó {civicDrink} a la luna para ser líder' },
  },
  clog_econ_infra_bridge: {
    title: 'Pintura Nueva Alegra Paso Elevado',
    text: 'Tramo de {infraBottleneck} amaneció en azul pizarra antioxidante, alegrando colas de {country} sin cortar carril.',
    media: { state: 'Pintado preventivo de puentes concluye antes de plazo', market: 'Recubrimientos y cuadrillas viales mantienen ritmo firme', tabloid: 'Choferes piden pintar un pilar como código de barras' },
  },
  clog_econ_port_ferry: {
    title: 'Aduana Recorta Cuarenta Minutos',
    text: 'Paquetes de {exportGood} salieron antes de {country} tras agilizar escáneres y recortar cuarenta minutos.',
    media: { state: 'Digitalización aduanera reduce fricción a exportadores', market: 'Mejora rotación regional de paquetería comercial', tabloid: 'Selladores veteranos celebran dar tregua a la muñeca' },
  },
  clog_econ_fund_audit: {
    title: 'Informe Fiscal Gana Oro en Diseño',
    text: 'Nacido de {bureaucracyProp}, el folleto anual de reservas de {country} arrasó el premio nacional de diseño gráfico.',
    media: { state: 'Folletos fiscales claros cosechan aplauso ciudadano', market: 'Informes nítidos tranquilizan a mesas de bonos largos', tabloid: 'Jurado admite saltar curvas, pero amó la paleta serena' },
  },
  clog_econ_mining_museum: {
    title: 'Vieja Cantera Acoge Concierto Acústico',
    text: 'Cantera de {flagshipIndustry}: cuerdas bajo lámparas cálidas pasmaron a público de {country} con eco natural.',
    media: { state: 'Sitios industriales recuperados brillan como escenarios', market: 'Conciertos patrimoniales elevan cenas en la zona', tabloid: 'Al saludar, el director hizo venia a su propio eco' },
  },
  clog_econ_harvest_fair: {
    title: 'Calabaza Campeona Exige Montacargas',
    text: 'Báscula en {marketHub}: la calabaza ganadora de {country} precisó un montacargas de almacén solo para pesarse.',
    media: { state: 'Ferias comarcales lucen agricultura regional resistente', market: 'Puestos locales y trenes de excursión mantienen auge', tabloid: 'El ganador atribuye todo a tararear al amanecer' },
  },
  clog_econ_tourism_stamp: {
    title: 'Sellos de Estación Animan Excursiones',
    text: 'Apeaderos de {transitMode} lanzaron sellos tallados llevando viajeros de {country} a pueblos calmos el domingo.',
    media: { state: 'Sellos de microturismo animan paradas secundarias', market: 'Billetes valle y álbumes de bolsillo se venden rápido', tabloid: 'Un fan completó el álbum y probó seis tiendas de fideos' },
  },
  clog_dip_rail_dining: {
    title: 'Expreso Suma Vagón de Doble Cocina',
    text: 'A bordo de {transitCorridor}, un vagón desayuno unió bollos de {country} con mermeladas de huertos vecinos.',
    media: { state: 'Hospitalidad ferroviaria estrecha lazos cotidianos', market: 'Suben leve ocupación internacional y ventas de bar', tabloid: 'Nace manjar de culto: galleta vecina en {civicDrink}' },
  },
  clog_dip_maritime_regatta: {
    title: 'Flotilla Amistosa Atrae Multitudes',
    text: 'Cierre de {festival}: maquetas de veleros y marinos socios abrieron muestras ribereñas alegres en {country}.',
    media: { state: 'Intercambios náuticos avivan cordialidad regional', market: 'Locales ribereños y recuerdos anotan cifras alegres', tabloid: 'Niños preguntan si las brújulas hallan meriendas' },
  },
  clog_dip_canal_lantern: {
    title: 'Esclusa Celebra Su Barcaza Millón',
    text: 'Manos de {heritageGuild} colgaron faroles en una vieja esclusa de {country} por su millón de pasos seguros.',
    media: { state: 'Patrimonio fluvial celebra hito de carga moderna segura', market: 'Barcazas limpias conservan costes unitarios bajos', tabloid: 'El patrón millón ganó rosas y caja de {civicDrink}' },
  },
  clog_tech_ocean_kelp: {
    title: 'Café en Pontón Sirve Pan de Algas',
    text: 'Curiosos de {youthTrend} llenaron un café flotante en {country} probando crujiente pan plano de alga tostada.',
    media: { state: 'Alimentos acuáticos inspiran cocina cívica creativa', market: 'Aperitivos sostenibles de alga ganan impulso suave', tabloid: 'Tarjetas avisan sujetar sombrero y última rebanada' },
  },
  clog_wrd_cable_map: {
    title: 'Póster Retro de Cables Se Agota',
    text: 'Tienda en {metroHub}: un mapa vintage de cables submarinos ligados a {country} se agotó antes de almorzar.',
    media: { state: 'Muestras telecom destacan arterias digitales invisibles', market: 'Láminas de museo registran sólidos márgenes anuales', tabloid: 'Compradores asumen que cada foto felina cruza océanos' },
  },
  clog_dis_quake_drill: {
    title: 'Escolares Brillan Con Minicascos',
    text: 'Aulas en {civicLandmark}: escolares de {country} cubrieron cabezas en veinte segundos con cascos amarillos.',
    media: { state: 'Simulacros escolares mantienen reflejos seguros', market: 'Kits infantiles de seguridad sostienen compras firmes', tabloid: 'Un niño perdió dos segundos salvando a su oso de felpa' },
  },
  clog_dis_volcano_spa: {
    title: 'Termas Declaradas en Punto Ideal',
    text: 'Revisión en {energySource}: geólogos reportaron calma en {country} y añadieron nota alegre sobre sus termas.',
    media: { state: 'Monitores geotérmicos confirman base volcánica serena', market: 'Casas termales anotan mayor ocupación de fin de semana', tabloid: 'Al PDF oficial solo le faltó avisar: traigan chanclas' },
  },
  clog_dis_blizzard_plow: {
    title: 'Concurso Bautiza Quitanieves Líder',
    text: 'Usuarios de {transitMode} votaron pintar un chiste helado en la pala quitanieves líder de calles de {country}.',
    media: { state: 'Concurso lúdico impulsa cercanía invernal ciudadana', market: 'Aprobación de servicios municipales sube levemente', tabloid: 'Niños vitorean la pala desde ventanas como paparazzi' },
  },
  clog_dis_gridout_candle: {
    title: 'Apagón Breve Desata Coro en Balcones',
    text: 'Cuadra de {metroHub}: quince minutos sin luz llevaron a vecinos de {country} a cantar con guitarra y faroles.',
    media: { state: 'Cuadrillas restauran rápido breve disparo eléctrico', market: 'Fallo aislado deja intacta la carga industrial', tabloid: 'Al volver farolas, medio patio gritó «otra, otra»' },
  },
  clog_dis_smog_breeze: {
    title: 'Frente Otoñal Destapa Picos Lejanos',
    text: 'Sobre {civicLandmark}, un frente frío barrió nubes regalando a {country} vistas de cumbres antes del desayuno.',
    media: { state: 'Vientos favorables elevan calidad del aire nacional', market: 'Equipo de paseo y terrazas altas anotan leve alza', tabloid: 'Redes llenas de mil fotos idénticas del mismo azul' },
  },
  clog_dis_sinkhole_cone: {
    title: 'Asfaltan Bache Famoso Antes del Alba',
    text: 'Junto a {infraBottleneck}, cuadrillas taparon un bache célebre antes del alba cerrando el eslalon en {country}.',
    media: { state: 'Equipos ágiles resuelven defectos menores en calzada', market: 'Asfaltado rutinario cumple holgado el presupuesto', tabloid: 'Vecinos despiden con cariño al cono de dos semanas' },
  },
  clog_dis_acidrain_ph: {
    title: 'Liceo Mide Lluvia Más Limpia en Años',
    text: 'Tregua en {climateStress}: alumnos de química en {country} registraron la lluvia más equilibrada de la década.',
    media: { state: 'Normas limpias sostenidas mejoran la lluvia medida', market: 'Cumplimiento industrial de baja emisión suma elogios', tabloid: 'El profe celebró dejando dos hojas extra de práctica' },
  },
  clog_dis_asteroid_star: {
    title: 'Lluvia de Meteoros Llena Colinas',
    text: 'Como en {festival}, meteoros inocuos llenaron prados altos de {country} con sillas, pijamas y {civicDrink}.',
    media: { state: 'Directo del observatorio reúne familias bajo el pico', market: 'Mantas, termos y prismáticos se despachan veloces', tabloid: 'Cada estrella fugaz pide diez lunes más cortos' },
  },
  clog_econ_tradewar_label: {
    title: 'Compradores Leen Etiquetas Con Té',
    text: 'Probando {civicDrink}, compradores de {country} compararon alegres el origen diminuto bajo tarros de mermelada.',
    media: { state: 'El público muestra vivo interés por sellos locales', market: 'Despensa local e importada compiten en calma', tabloid: 'Una marca puso «hecho aquí al lado» mayor que la fruta' },
  },
  clog_econ_chips_wafer: {
    title: 'Escuela Abre Sala de Litografía',
    text: 'Apoyo de {flagshipIndustry}: un politécnico de {country} estrenó aula de chips agotada por novatos.',
    media: { state: 'Escuelas técnicas amplían práctica microelectrónica', market: 'Proveedores de lab y vínculos campus se expanden', tabloid: 'Fotos en traje blanco parecen astronautas risueños' },
  },
  clog_econ_housing_balcony: {
    title: 'Pisos Co-Op Ganan Premio por Sombra',
    text: 'Solar en {metroHub}: una cooperativa de {country} ganó premio por patios con parra que refrescan sin ruido.',
    media: { state: 'Diseño pasivo aporta confort práctico a vivienda nueva', market: 'Celosías y albañilería fresca interesan a promotores', tabloid: 'Vecinos presumen prender el aire solo dos veces en julio' },
  },
  clog_econ_strike_coffee: {
    title: 'Piquete Breve Cierra Con Bollos',
    text: 'Muelles de {marketHub}: un piquete cortés cerró rápido al traer jefes de {country} bollos tibios y ajustes.',
    media: { state: 'Diálogo local resuelve ajuste horario en almacén', market: 'Pausa de una hora deja impacto mínimo en despachos', tabloid: 'Votado el acuerdo laboral más hojaldrado del año' },
  },
  clog_econ_tariff_cheese: {
    title: 'Ajuste Arancelario Baja Cítricos',
    text: 'Enmienda en {bureaucracyProp}: un código discreto bajó dos monedas los cítricos en tiendas de {country}.',
    media: { state: 'Actualización arancelaria técnica rige sin tropiezos', market: 'Fruta estacional equilibra bien la oferta local', tabloid: 'Solo nóminas lo notó, corrigiendo céntimos de noche' },
  },
  clog_econ_pension_chess: {
    title: 'Centro Mayor Amplía Ajedrez de Tarde',
    text: 'Árboles de {civicLandmark}: doce mesas pétreas hicieron polo de la liga vespertina de ajedrez en {country}.',
    media: { state: 'Parques de envejecimiento activo amplían ocio diario', market: 'Calzado de paseo y clubes mantienen demanda estable', tabloid: 'La regla de mirar callado dura hasta la jugada tres' },
  },
  clog_pol_coup_rumor_cat: {
    title: 'Convoy Viral Era Furgón de Almuerzo',
    text: 'Revuelo en {mediaTrope} por diez furgones oscuros en {country} acabó en risas: rodaje trayendo {foodRitual}.',
    media: { state: 'Policía aclara que la caravana pertenecía a un rodaje', market: 'Rumor fugaz se disipa sin efecto en los mercados', tabloid: 'El productor dio gracias y anunció fecha de estreno' },
  },
  clog_pol_census_surname: {
    title: 'Censo Publica Nombres en Alza',
    text: 'Más vivo que {bureaucracyProp}, el ránking de nombres de bebés en {country} fue el texto oficial más leído.',
    media: { state: 'Estadística difunde nota cultural anual de nombres', market: 'Recuerdos personalizados y cuentos se suman rápido', tabloid: 'El nombre líder gira cinco cabezas al gritar en clase' },
  },
  clog_pol_const_pocket: {
    title: 'Carta de Bolsillo Triunfa en Campus',
    text: 'Bolsos de {youthTrend}: finos tomos en tela de la carta nacional de {country} lograron segunda tirada sorpresa.',
    media: { state: 'Folletos cívicos breves conectan con lectores jóvenes', market: 'Imprentas universitarias reportan viva demanda', tabloid: 'Novatos elogian que además nivela pupitres cojos' },
  },
  clog_pol_amnesty_book: {
    title: 'Devuelven Atlas Cuarenta Años Tarde',
    text: 'Calleja de {heritageGuild}: un paquete devolvió un atlas de {country} tras cuarenta años con carta tierna.',
    media: { state: 'Semana sin multas recupera decenas de tomos raros', market: 'Carnés de biblioteca y visitas de sábado repuntan', tabloid: 'Bibliotecarios perdonaron fortuna por lata de mentas' },
  },
  clog_pol_monarchy_guard: {
    title: 'Banda de Honor Toca Pop Sorpresa',
    text: 'Frente a {civicLandmark}, guardias de bronce cambiaron marcha seria por pop de {country} entre aplausos.',
    media: { state: 'Ceremonia tradicional encanta con popurrí lúdico', market: 'Cafés de plaza y visitas guiadas toman brío', tabloid: 'El tamborilero siguió pétreo salvo una ceja pícara' },
  },
  clog_pol_coalition_tea: {
    title: 'Rivales Comparten Termo Bajo Lluvia',
    text: 'Calor de {civicDrink} templó ánimos al atrapar un aguacero a dos rivales de {country} charlando de deporte.',
    media: { state: 'Cordialidad parlamentaria destaca en pausa lluviosa', market: 'Tono sereno entre bancadas respalda bonos calmos', tabloid: 'Su único pleito fue tres o cinco minutos de infusión' },
  },
  clog_war_skirmish_whistle: {
    title: 'Centinelas Devuelven Balón Perdido',
    text: 'Vallas de {transitCorridor}: un balón de vóley cruzó la línea y guardias de {country} lo volearon de vuelta.',
    media: { state: 'Personal fronterizo sostiene trato cortés cotidiano', market: 'Carriles de carga operan en calma y sin retrasos', tabloid: 'Proponen colgar red oficial allí cada domingo' },
  },
  clog_war_worldwar_archive: {
    title: 'Digitalizan Cartas de Paz del Siglo',
    text: 'Junto a {heritageGuild}, archiveros de {country} escanearon gratis frágiles cartas de armisticio al mundo.',
    media: { state: 'Colección histórica epistolar de paz abre en línea', market: 'Becas digitales suman respaldo entre universidades', tabloid: 'Decenas cierran igual: guardando sitio a {foodRitual}' },
  },
  clog_war_blockade_cargo: {
    title: 'Aseguradoras Ajustan Mapa de Rodeo',
    text: 'Envíos de {exportGood} sumaron nota de dos páginas al actualizar seguros de {country} por maniobras lejanas.',
    media: { state: 'Comercio difunde avisos náuticos externos de rutina', market: 'Cláusulas largas registran ajuste estacional leve', tabloid: 'Logística llora otro rotulador seco sobre mapas' },
  },
  clog_war_cyberwar_patch: {
    title: 'Parche Nocturno Frena Broma Web',
    text: 'Técnico en {metroHub} parcheó el clima de {country} a las 3 a.m., frenando un cartel sonriente bromista.',
    media: { state: 'Higiene TI continua mantiene portales sin fallos', market: 'Parcheo básico sostiene presupuestos estables', tabloid: 'Dos cajas anónimas de bollos amanecieron en su mesa' },
  },
  clog_war_drone_race: {
    title: 'Drones de Rescate Ganan Copa Local',
    text: 'Junto a {sportObsession}, alumnos de {country} volaron drones de rescate entre aros de humo ganando oro.',
    media: { state: 'Equipo universitario brilla en copa de rescate aéreo', market: 'Baterías ligeras y aviónica siguen a graduados', tabloid: 'El capitán atribuye destreza a perseguir libélulas' },
  },
  clog_war_mercenary_audit: {
    title: 'Placas Visibles Para Guardas Privados',
    text: 'Guía de {bureaucracyProp} exige ahora que todo guarda comercial en {country} porte chapa serial verificable.',
    media: { state: 'Licencias privadas suman control público más nítido', market: 'Agencias acreditadas ganan confianza de clientes', tabloid: 'Guardas aprueban: las chapas brillan en el parking' },
  },
  clog_war_peacekeep_band: {
    title: 'Banda Recibe a Médicos Cascos Azules',
    text: 'Calor de {festival}: metales y abrazos recibieron en pista a médicos de {country} al cerrar misión fuera.',
    media: { state: 'Homenaje a médicos humanitarios por servicio ejemplar', market: 'Buena imagen exterior refuerza lazos con socios', tabloid: 'Hasta el carro de maletas parpadeó luces al compás' },
  },
  clog_war_airstrike_radar: {
    title: 'Aprendices Rastrean Globo Fugado',
    text: 'Cielo de {infraBottleneck}: un globo solar suelto dio examen sorpresa que novatos de {country} bordaron.',
    media: { state: 'Aprendices aéreos lucen rastreo rutinario impecable', market: 'Seguridad aérea sostiene sólida nota regional', tabloid: 'El globo posó suave sobre un huerto de calabazas' },
  },
  clog_war_insurgency_radio: {
    title: 'Radio Serrana Suma Repetidores Solares',
    text: 'Con {energySource}, cuadrillas fijaron repetidores solares en crestas de {country} para partes y folclore.',
    media: { state: 'Radio pública rural amplía cobertura en valles altos', market: 'Telecom solar aislada suma demanda comarcal', tabloid: 'La primera canción pedida halló una cabra perdida' },
  },
  clog_war_siege_biscuit: {
    title: 'Panadería Crea Galleta de Ración Rica',
    text: 'Toques de {foodRitual}: una panadería civil de {country} horneó galletas de reserva que piden senderistas.',
    media: { state: 'Rotación de reservas mejora sabor y valor nutritivo', market: 'Venta como snack ayuda a costear depósitos', tabloid: 'Mayor riesgo del almacén: picoteo en pausa del té' },
  },
  clog_war_spy_pigeon: {
    title: 'Paloma Anillada Era de Club Local',
    text: 'Cornisa de {civicLandmark}: una paloma con anilla intrigó a guardias de {country} hasta reclamarla su club.',
    media: { state: 'Control rutinario termina en alegre reencuentro', market: 'Clubes columbófilos gozan breve foco mediático', tabloid: 'Bajo interrogatorio, vació serena un plato de alpiste' },
  },
  clog_war_proxy_brief: {
    title: 'Libro Blanco Pide Calma y Diálogo',
    text: 'Cual {bureaucracyProp}, el informe exterior anual de {country} pidió diálogo con prosa citada toda la semana.',
    media: { state: 'Libro blanco reafirma metas regionales pacíficas', market: 'Tono diplomático previsible calma mesas comerciales', tabloid: 'Lingüistas dan sobresaliente al capítulo tres' },
  },
  clog_war_mutiny_chef: {
    title: 'Nuevo Guiso Eleva Moral en Cuartel',
    text: 'Platos de {foodRitual} llegaron a ollas de tropa en {country}, formando filas más puntuales que la diana.',
    media: { state: 'Mejor rancho local fortalece ánimo de unidades', market: 'Compras directas a granjas apoyan al entorno', tabloid: 'El mayor premio al mérito es primer cazo de caldo' },
  },
  clog_war_draft_boots: {
    title: 'Estrenan Botas Ligeras y Frescas',
    text: 'Consejo de {heritageGuild} diseñó botas frescas para reclutas de {country}, bajando pedidos de tiritas.',
    media: { state: 'Calzado ergonómico mejora comodidad rutinaria', market: 'Curtidurías locales y suelas técnicas suman pedidos', tabloid: 'Veteranos palpan plantillas: «cinco años tarde»' },
  },
  clog_war_ceasefire_bell: {
    title: 'Campanas Recuerdan Aniversario de Paz',
    text: 'Entorno de {civicLandmark}: tres toques calmos al mediodía recordaron la tregua en una pausa de {country}.',
    media: { state: 'Actos sobrios honran hito regional de alto el fuego', market: 'Dividendos de paz respaldan tráfico fronterizo', tabloid: 'Al tercer toque, palomas alzaron vuelo en escuadra' },
  },
  clog_war_spacewar_laser: {
    title: 'Mapean Llave Inglesa en Órbita',
    text: 'Mesas de {sciFiTwist}: analistas de {country} afinaron la órbita de una vieja llave para esquivarla limpio.',
    media: { state: 'Equipos orbitales protegen satélites en servicio', market: 'Alertas precisas de basura ganan suscriptores', tabloid: 'La apodan «la okupa supersónica más terca del cielo»' },
  },
  clog_dip_other_stamp: {
    title: 'Sello Conjunto Honra a las Grullas',
    text: 'Arte de {heritageGuild}: un sello conjunto de grullas abrió en {country} y socios con colas al amanecer.',
    media: { state: 'Emisión común celebra fauna migratoria regional', market: 'Pliegos filatélicos anotan viva demanda inicial', tabloid: 'Sin cartas que enviar, casi todos fueron a marcos' },
  },
  clog_dip_aid_blanket: {
    title: 'Camiones Voluntarios Ganan Aplauso',
    text: 'Carriles de {transitCorridor}: camiones con mantas de {country} cosecharon portada agradecida del país vecino.',
    media: { state: 'Convoyes solidarios afirman lazos de vecindad', market: 'Logística benéfica rueda fluida y sin retrasos', tabloid: 'Choferes volvieron vacíos pero cubiertos de manzanas' },
  },
  clog_dip_embassy_garden: {
    title: 'Jardín Consular Abre por Cultura',
    text: 'Olor a {civicDrink} cruzó rejas al abrir consulados en {country} sus rosaledas históricas a visitas.',
    media: { state: 'Jardines abiertos alientan intercambio distendido', market: 'Viveros locales y paseos guiados suman impulso', tabloid: 'El jardinero ganó más selfis que los embajadores' },
  },
  clog_dip_extradition_desk: {
    title: 'Oficiales Reducen a Mitad Apostillas',
    text: 'Peso de {bureaucracyProp} cayó a la mitad al pactar {country} y socios listas mutuas de apostilla rápida.',
    media: { state: 'Reglas notariales ágiles facilitan trámites civiles', market: 'Bajan tarifas de legalización en contratos externos', tabloid: 'Básculas postales notan sobres mucho más livianos' },
  },
  clog_dip_bloc_plug: {
    title: 'Viajeros Celebran Enchufe Único',
    text: 'Paradas de {transitCorridor}: viajeros aplaudieron al unificar {country} y vecinos el cargador de viaje.',
    media: { state: 'Conectores armonizados simplifican viajes en la zona', market: 'Accesorios adoptan moldes regionales únicos', tabloid: 'El cajón de cables misteriosos pasa al folclore' },
  },
  clog_dip_sports_cheer: {
    title: 'Futsal Juvenil Pasa en el Descuento',
    text: 'Afición de {sportObsession} estalló al marcar el futsal juvenil de {country} en el descuento y avanzar.',
    media: { state: 'Selección juvenil recibe elogios por gran torneo', market: 'Locales nocturnos y camisetas anotan breve alza', tabloid: 'El portero atribuye la parada a reflejos y desayuno' },
  },
  clog_dip_debtswap_tree: {
    title: 'Verifican el Árbol Millón en Cuenca',
    text: 'Laderas de {climateStress} reverdecen al certificar el plantón millón bajo un bono verde de {country}.',
    media: { state: 'Reforestación verificada eleva confianza verde', market: 'Bonos ambientales soberanos atraen demanda estable', tabloid: 'El árbol millón llevó lazo más alto que su tronco' },
  },
  clog_dip_refugee_bakery: {
    title: 'Panadería Fusión Forma Cola al Alba',
    text: 'Esquina de {marketHub}: un horno recién llegado mezcló especias con masa de {country} agotando al alba.',
    media: { state: 'Calles acogedoras impulsan comercios florecientes', market: 'Puestos artesanales muestran sólida resiliencia', tabloid: 'La trenza de cardamomo vuela a las 8:05 cada día' },
  },
  clog_dip_patent_open: {
    title: 'Universidad Libera Filtro Cerámico',
    text: 'Barro de {heritageGuild} y lab: una universidad de {country} publicó gratis planos de filtro de agua.',
    media: { state: 'Ciencia pública comparte filtro útil de bajo coste', market: 'Ingeniería abierta gana respaldo en becas globales', tabloid: 'La línea uno agradece arcilla extra al alfarero' },
  },
  clog_dip_spyswap_chess: {
    title: 'Saludo Breve Zanja Lío de Maletas',
    text: 'Terminal de {metroHub}: un apretón cerró el cruce de valijas diplomáticas entre {country} y otro puesto.',
    media: { state: 'Equipos consulares resuelven error rutinario de valija', market: 'Viajes y comercio bilateral operan con normalidad', tabloid: 'Dicen que llevaba abrigos y dos tarros de salsa' },
  },
  clog_tech_bci_music: {
    title: 'Piloto Ayuda a Compositor a Tocar',
    text: 'Clínica en {civicLandmark}: un compositor de {country} estrenó acordes con diadema neural no invasiva.',
    media: { state: 'Tecnología asistencial abre nuevos horizontes de arte', market: 'Diademas de rehabilitación captan fondos filantrópicos', tabloid: 'Cinco minutos de aplauso emocionaron al jefe médico' },
  },
  clog_tech_battery_bus: {
    title: 'Buses Eléctricos Jubilan Línea Ruidosa',
    text: 'Flota de {transitMode}: coches eléctricos mudos recorren avenidas de {country} bajando el ruido a susurro.',
    media: { state: 'Transporte limpio recorta humo y ruido callejero', market: 'Cargadores de cochera y servicio siguen activos', tabloid: 'Único reto peatonal: afinar oído ante buses ninja' },
  },
  clog_tech_agri_bee: {
    title: 'Micros en Colmena Alertan a Tiempo',
    text: 'Flores de {exportGood}: minimicros captaron tonos de zumbido avisando ácaros en {country} dos semanas antes.',
    media: { state: 'Sensores rurales protegen a polinizadores clave', market: 'Kits acústicos cooperativos ganan uso estable', tabloid: 'Apicultores bromean con hacer «chequeo vocal» diario' },
  },
  clog_tech_print3d_bench: {
    title: 'Bancos Impresos Ganan Prueba Solar',
    text: 'Taller de {youthTrend} imprimió bancos de tapones reciclados ganando a rejillas de hierro en {country}.',
    media: { state: 'Mobiliario reciclado da nueva vida al residuo urbano', market: 'Licitaciones circulares suman partidas modestas', tabloid: 'Nota clave: no quema en julio ni hiela en enero' },
  },
  clog_tech_clone_orchid: {
    title: 'Devuelven Orquídea Rara al Risco',
    text: 'Pincel de {heritageGuild}: labs de {country} devolvieron cientos de orquídeas raras a su roca nativa.',
    media: { state: 'Recuperación vegetal fortalece flora autóctona', market: 'Jardines botánicos y ecoturismo crecen suave', tabloid: 'Guardas ocultan coordenadas hasta a sus primos' },
  },
  clog_tech_nano_window: {
    title: 'Vidrio Autolimpiable Baja el Clima',
    text: 'Torres de {metroHub} probaron paneles solares limpios calmando medidores de agosto en {country}.',
    media: { state: 'Fachadas inteligentes ahorran frío sin complicaciones', market: 'Cristalería técnica suma consultas comerciales', tabloid: 'Limpiadores disfrutan turnos suaves y buenas vistas' },
  },
  clog_wrd_meme_sign: {
    title: 'Panel Vial Triunfa Con Chiste Blanco',
    text: 'Arco de {transitCorridor}: un cartel puso «sin prisa, {foodRitual} espera», conquistando a {country}.',
    media: { state: 'Lemas amables mejoran recuerdo de seguridad vial', market: 'Bajan leve roces menores en operación salida', tabloid: 'Piden poner al mismo autor en avisos de Hacienda' },
  },
  clog_wrd_timezone_watch: {
    title: 'Reloj Toca Dos Veces por Segundo Extra',
    text: 'Torre de {civicLandmark}: un perno dio dos veces las doce en {country}, regalando un minuto de almuerzo.',
    media: { state: 'Relojeros completan rápido ajuste de precisión', market: 'Sellos horarios bancarios siguen sin alteración', tabloid: 'Palomas despegaron, dieron giro y volvieron tímidas' },
  },
  clog_wrd_ghost_skate: {
    title: 'Patines Reviven Atrio Silencioso',
    text: 'Fans de {youthTrend} alquilaron un atrio calmo en {country} para noches disco en patines, animando locales.',
    media: { state: 'Usos temporales devuelven calidez a galerías', market: 'Patines clásicos y kioscos vecinos suben fuerte', tabloid: 'Tras tres turnos, el guarda compró sus rodilleras' },
  },
  clog_wrd_bird_crow: {
    title: 'Cuervos Canjean Basura Por Maní',
    text: 'Césped de {marketHub}: un comedero enseñó a cuervos de {country} a cambiar papeles por dos maníes.',
    media: { state: 'Ingenio urbano aviva charla alegre por calles limpias', market: 'Muestras interactivas impulsan visitas al parque', tabloid: 'Ajustaron ranura: un cuervo partió un ticket en diez' },
  },
  clog_wrd_ufo_lantern: {
    title: 'Triángulo de Luz Era Club de Cometas',
    text: 'Edición de {mediaTrope} casi dio alerta ovni antes de ver a un club de {country} ensayando faroles.',
    media: { state: 'Aviación recuerda avisar vuelos nocturnos de cometa', market: 'Cometas LED e hilos luminosos se venden rápido', tabloid: 'El club pidió disculpas e invitó al sábado a las ocho' },
  },
  clog_wrd_aicult_poem: {
    title: 'Kiosco de Fortuna Escribe Haikus',
    text: 'Arcos de {marketHub}: un kiosco cambió consejos serios por breves poemas de descanso en {country}.',
    media: { state: 'Arte callejero digital añade calma al centro', market: 'Cabinas interactivas de moneda crecen constantes', tabloid: 'Un oficial leyó tres versos y llevó flores a casa' },
  },
  clog_wrd_sleeptax_owl: {
    title: 'Farolas Con Visera Devuelven Estrellas',
    text: 'Afueras de {metroHub}: farolas con capucha dejaron ver la Vía Láctea a niños de {country} desde casa.',
    media: { state: 'Alumbrado dirigido equilibra seguridad y cielo oscuro', market: 'Luminarias LED bajas en brillo avanzan firmes', tabloid: 'Aves nocturnas recuperan al fin su horario normal' },
  },
  clog_wrd_emoji_plaque: {
    title: 'Gato Dormido Señala Vagón Silencioso',
    text: 'Mapas de {transitMode} pusieron un gato pidiendo calma, bajando ocho decibelios la charla en {country}.',
    media: { state: 'Señalética amable cosecha elogios de pasajeros', market: 'Pines del gato silencioso vuelan en taquillas', tabloid: 'Vence a diez multas: nadie despierta a un gato' },
  },
  clog_wrd_heist_key: {
    title: 'Hallan Cuadro Tras un Perchero',
    text: 'Susto en {heritageGuild}: un paisaje extraviado en {country} apareció tras el perchero del curador.',
    media: { state: 'Galería actualiza registro interno de almacén', market: 'Falsa alarma cómica sube leve visitas de sábado', tabloid: 'El director invitó {civicDrink} a guardas una semana' },
  },
  clog_wrd_weather_rainbow: {
    title: 'Arcoíris Doble Pausa Clásico un Minuto',
    text: 'En pleno {sportObsession}, un sol con lluvia pintó doble arcoíris y rivales de {country} tomaron fotos.',
    media: { state: 'Clásico de fin de semana cierra en tono ejemplar', market: 'Repeticiones y recuerdos del duelo suben alegres', tabloid: 'Árbitro sumó un minuto por «pausa escénica»' },
  },
  clog_wrd_botstrike_roomba: {
    title: 'Barredora Orbita a Músico Callejero',
    text: 'Losas de {civicLandmark}: un robot cercado por público rodeó cortés a un acordeón de {country} al final.',
    media: { state: 'Sensores urbanos esquivan multitudes con seguridad', market: 'Propinas y terrazas de plaza ganan buen ambiente', tabloid: 'Debaten si esquivaba zapatos o amaba los valses' },
  },
  clog_wrd_moon_cake: {
    title: 'Pastel Cráter Arrasa en Equinoccio',
    text: 'Hornos de {foodRitual} sellaron hojaldres como cráteres lunares, agotando vitrinas de {country} al mediodía.',
    media: { state: 'Repostería espacial anima panaderías clásicas', market: 'Latas de temporada impulsan ventas de barrio', tabloid: 'Debate serio: morder el mar norte o el borde sur' },
  },
  clog_wrd_vintage_tram: {
    title: 'Tranvía de Madera Agota Boletos',
    text: 'Fans de {transitMode} celebraron el retorno de un coche de caoba en {country} con tres generaciones.',
    media: { state: 'Viajes patrimoniales enriquecen domingos familiares', market: 'Billetes nostálgicos agotados tres semanas antes', tabloid: 'Revisores pican cartón con chasquido de película' },
  },
  clog_wrd_bunker_cheese: {
    title: 'Viejo Túnel Madura Queso Campeón',
    text: 'Quesos de {heritageGuild}: un túnel en desuso de {country} ganó oro mundial ya con su primera rueda.',
    media: { state: 'Bóvedas ociosas logran uso culinario productivo', market: 'Lácteos curados y catas llenan toda su agenda', tabloid: 'Efecto lateral: deliciosa brisa cerca del respiradero' },
  },
  clog_dis_other_rainbow: {
    title: 'Vecinos Despejan Rejillas Antes del Agua',
    text: 'Aviso de {climateStress}: vecinos de {country} barrieron hojas de sumideros salvando tiendas del chaparrón.',
    media: { state: 'Equipos vecinales refuerzan defensa pluvial local', market: 'Comercios en planta baja evitan costosos daños', tabloid: 'Brindaron por calcetines secos con {foodRitual}' },
  },
  clog_pol_election_dog: {
    title: 'Perros en Urnas Dominan las Redes',
    text: 'Puerta de {civicLandmark}: perros con correa volvieron comicios de {country} un desfile de colas alegres.',
    media: { state: 'Mesas electorales reportan jornada calma y cortés', market: 'Pajaritas caninas y cafés para llevar suben alegres', tabloid: 'Un corgi con gorra fue «veedor más sereno»' },
  },
  clog_pol_lobby_badge: {
    title: 'Registro Público Calma Café Oficial',
    text: 'Pedidos de {civicDrink} cayeron justo cuando la cámara de {country} publicó en vivo su lista de visitas.',
    media: { state: 'Divulgación rutinaria de accesos funciona sin fallos', market: 'Asuntos públicos se adaptan rápido al registro', tabloid: 'Baristas: solo quedan reporteros huyendo de la lluvia' },
  },
  clog_pol_surv_lens: {
    title: 'Privacidad Borra Cintas Antiguas',
    text: 'Firma en {bureaucracyProp}: defensoría de {country} borró cintas viales de tres años con aplauso general.',
    media: { state: 'Auditorías cumplen plazos legales de retención', market: 'Servidores municipales liberan espacio útil', tabloid: 'Alivio vecinal: adiós grabaciones recién despiertos' },
  },
  clog_pol_whistle_box: {
    title: 'Buzón Corta Ochenta Líneas de Fax',
    text: 'Hasta {satireTitle} parpadeó cuando un buzón anónimo ahorró a {country} ochenta viejas líneas de fax.',
    media: { state: 'Sugerencias internas recortan gasto fijo heredado', market: 'Pequeños ahorros liberan fondos para servicios', tabloid: 'El fax más viejo solo pedía almanaques de pared' },
  },
  clog_war_navy_beacon: {
    title: 'Faro Histórico Pasa a LED Solar',
    text: 'Celdas de {energySource}: un faro pétreo centenario de {country} estrenó LED solar con mayor alcance.',
    media: { state: 'Reforma verde cuida hito histórico y mejora alcance', market: 'Óptica solar marina capta interés portuario', tabloid: 'Antiguo farero: más luz y menos humo de queroseno' },
  },
  clog_tech_gene_vault: {
    title: 'Banco Sella Variedad Cien Mil',
    text: 'Vítores de {heritageGuild}: la bóveda fría de {country} selló su variedad agrícola número cien mil.',
    media: { state: 'Hito semillero refuerza base alimentaria futura', market: 'Patrimonio agrario respalda investigación local', tabloid: 'La cien mil fue un sobre de judías moradas caseras' },
  },
  clog_wrd_collapse_zine: {
    title: 'Fanzine Puntúa Bancos Para Soñar',
    text: 'Eco de {mediaTrope}: un folleto evaluó en serio treinta bancos de {country} por sol y cero chismes.',
    media: { state: 'Fanzines vecinales cultivan humor cívico sereno', market: 'Librerías indie y carros de café anotan repunte', tabloid: 'El banco número uno tuvo cola de veinte el domingo' },
  },
  clog_wrd_cat_station: {
    title: 'Gato Jefe Duerme Sobre el Torno',
    text: 'Fila de {transitMode}: viajeros pasaron de puntillas en {country} para no despertar a un atigrado.',
    media: { state: 'Mascota de estación alegra viajes matutinos', market: 'Tarjetas con huella se agotan en treinta minutos', tabloid: 'Oficial: su sueldo son dos latas de pescado al mes' },
  },
};

export default EVENT_SKELETONS_LOGS;
