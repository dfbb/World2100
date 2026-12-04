/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, es).
 * Strictly uses RESOURCE_PACKS slots and reads naturally across all 6 tags including landlocked.
 * Neutral colon / bare-preposition framing avoids gender/number mismatches around {slot}.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: 'Ciclón Estacional Amenaza Nodo de Carga',
    text: 'En {chokePoint}, fuertes ráfagas desataron {crisisTrigger} hacia {exportPartner} desde {country}: alzar muros o surtir depósitos internos.',
    media: { state: 'Transporte activa defensas por temporal en nodos de carga', market: 'Suben hormigón de barrera y alquiler de naves internas', tabloid: 'Como dicen, «{folkSaying}»: despachadores con chubasquero dentro' },
    options: {
      opt_a: { label: 'Construir barreras pesadas contra crecidas', outcome: 'Muros recios frenaron tormentas seguidas; {localLobby} durmió tranquilo.' },
      opt_b: { label: 'Adelantar carga clave en depósitos internos', outcome: 'Estantes siguieron llenos a bajo coste; luego camiones rodaron sin tregua.' },
    },
  },
  res_dis_drought_basin: {
    title: 'Cuenca Seca Aprieta Grifos y Envíos',
    text: 'Por {geoFeature}, los embalses bajaron meses enteros en {country}. El gabinete sopesa racionar riego o construir plantas solares de agua.',
    media: { state: 'Aguas presenta calendario de ahorro y planes de respaldo', market: 'Medidores inteligentes, reúso y desalación solar ganan pulso', tabloid: 'Familias ascienden el agua de lavar verduras a riego oficial' },
    options: {
      opt_a: { label: 'Racionar riego y poner contadores de agua', outcome: 'Hábitats clave conservaron caudal; {localLobby} torció el gesto por cupos.' },
      opt_b: { label: 'Invertir en reúso solar y plantas hídricas', outcome: 'Los grifos cantaron y subió la tech junto a una factura estatal formidable.' },
    },
  },
  res_dis_tsunami_buoy: {
    title: 'Sismo Regional Activa Alerta Conjunta',
    text: 'Hacia {exportPartner}, un sismo sacudió vigilancias ligadas a {country} y {geoFeature}: instalar boyas sensoras o ampliar parques altos.',
    media: { state: 'Equipos sísmicos e hídricos cruzan telemetría en tiempo real', market: 'Sensores de alerta temprana y parques refugio captan fondos', tabloid: 'En el simulacro, un tendero con periquito venció a todos cuesta arriba' },
    options: {
      opt_a: { label: 'Conectar boyas sensoras en agua y cuenca', outcome: 'Minutos extra de aviso ganaron aplauso global y orgullo científico.' },
      opt_b: { label: 'Ampliar parques verdes de reunión en loma', outcome: 'Paseos serenos con sol y terrazas refugio listas ante cualquier alerta.' },
    },
  },
  res_dis_locust_belt: {
    title: 'Vientos Cálidos Empujan Langostas al Valle',
    text: 'Sobre {geoFeature}, vigías rastrearon mangas densas hacia cosechas de {country} y {asset}: fumigación bio aérea o bonos al agricultor.',
    media: { state: 'Unidades agrarias coordinan intercepción regional de plagas', market: 'Suben insumos biológicos y cotizaciones spot de cereal', tabloid: 'Espantapájaros miran a un millón de langostas sintiéndose mal pagados' },
    options: {
      opt_a: { label: 'Lanzar vuelos con bioaspersión dirigida', outcome: 'Cosechas clave llegaron limpias a silos; insectos de seto guardaron perfil.' },
      opt_b: { label: 'Garantizar bonos agrarios y trampas eco', outcome: 'Productores y suelos resistieron sanos; el volumen trimestral cedió leve.' },
    },
  },
  res_dis_oilspill_slick: {
    title: 'Carguero de Fuel Fuga en Ruta Vital',
    text: 'Junto a {chokePoint}, un roce vertió crudo amenazando aguas de {country} y pesca aliada: exigir fianza estricta o reabrir paso pronto.',
    media: { state: 'Equipos de emergencia tienden barreras en la zona de fuga', market: 'Suben seguros de casco y proveedores de barreras absorbentes', tabloid: 'Por una vez, {localLobby} y voluntarios eco caminaron nerviosos juntos' },
    options: {
      opt_a: { label: 'Exigir fianza estricta y pausar el tránsito', outcome: 'Aguas claras y aves salvadas ganaron respeto; navieras pagaron demora.' },
      opt_b: { label: 'Limpiar rápido y reabrir la ruta principal', outcome: 'Los peajes apenas parpadearon; ecólogos archivaron muestras sombrías.' },
    },
  },
  res_dis_dam_silt: {
    title: 'Lodo en Embalse Recorta Energía Hidro',
    text: 'Bajo {geoFeature}, años de sedimento frenaron turbinas en {country}: dragar hondo para turbinas grandes o instalar azudes modulares.',
    media: { state: 'Ingenieros sopesan dragado profundo frente a azudes modulares', market: 'Dragadoras y fabricantes de minihidro compiten en licitación', tabloid: 'La arena dragada salió tan fina que pidieron canchas de vóley' },
    options: {
      opt_a: { label: 'Dragar embalses y renovar turbinas mayores', outcome: 'La carga base rugió de nuevo; el lodo removido sobresaltó breve a peces.' },
      opt_b: { label: 'Sumar azudes modulares de agua fluyente', outcome: 'Escalas de peces felices y energía repartida, sin drama de megapresa.' },
    },
  },
  res_dis_glacier_melt: {
    title: 'Deshielo Abre Lagunas de Morrena',
    text: 'Alto en {geoFeature}, el deshielo abrió lagunas frágiles sobre cuencas de {country}: instalar sifones ya o crear reserva científica.',
    media: { state: 'Hidrólogos alpinos vigilan diques naturales de laguna glaciar', market: 'Repuntan pedidos de tubería sifón y balizas meteorológicas', tabloid: 'Topógrafos juran que el viento exige dos piedras sobre la tapa del té' },
    options: {
      opt_a: { label: 'Instalar sifones de alivio controlados', outcome: 'Los valles bajos respiraron bajo desagües limpios y bien calculados.' },
      opt_b: { label: 'Declarar reserva climática internacional', outcome: 'Datos de élite y prestigio verde subieron; constructoras pasaron de largo.' },
    },
  },
  res_dis_coral_bleach: {
    title: 'Ola Cálida Pone a Prueba Arrecifes',
    text: 'Más allá de {exportPartner}, corrientes cálidas blanquearon santuarios ligados a {country}: pausar barcos turísticos o viveros de coral.',
    media: { state: 'Monitores marinos emiten alerta por aguas cálidas en reserva', market: 'Divergen operadores turísticos y laboratorios acuáticos', tabloid: 'Guías enseñan foto en tierra: bromean que los peces merecen pausa' },
    options: {
      opt_a: { label: 'Pausar embarcaciones para descanso natural', outcome: 'Colonias recobraron color despacio mientras {localLobby} revisaba caja.' },
      opt_b: { label: 'Financiar viveros de pólipos resistentes', outcome: 'Cepas fuertes sostuvieron turismo y fauna a mayor factura inicial.' },
    },
  },
  res_econ_energy_grid: {
    title: 'Vaivén de Recursos Sacude la Luz',
    text: 'Ante {crisisTrigger}, combustibles volátiles sacudieron tarifas en {country}: cerrar contratos fijos o acelerar baterías de red.',
    media: { state: 'Reguladores sopesan escudos ante giros globales del fuel', market: 'Dividen pujas contratos largos y baterías a escala de red', tabloid: 'Industriales miran futuros energéticos antes de abrir la ventana' },
    options: {
      opt_a: { label: 'Cerrar contratos fijos multianuales', outcome: 'Las tarifas se congelaron y subió caja, aunque el carbono quedó quieto.' },
      opt_b: { label: 'Acelerar baterías de almacenamiento en red', outcome: 'El despacho limpio domó picos con brillo; el Tesoro apretó el cinturón.' },
    },
  },
  res_econ_infra_corridor: {
    title: 'Cuello Logístico Frena Exportaciones',
    text: 'Vía {chokePoint}, colas kilométricas frenaron envíos de {country} hacia {exportPartner}: ensanchar autopista o electrificar riel.',
    media: { state: 'Transporte estudia mejoras de capacidad en ruta exportadora', market: 'Suben constructoras viales y pujas de electrificación férrea', tabloid: 'Camioneros perfeccionan fideos gourmet en diez minutos exactos' },
    options: {
      opt_a: { label: 'Ensanchar rápido carriles de carga pesada', outcome: 'Convoyes fluyeron alzando producción, junto a polvo y humo extra.' },
      opt_b: { label: 'Electrificar un ramal férreo de carga', outcome: 'Un tren callado suplió cien camiones tras un mayor desembolso inicial.' },
    },
  },
  res_econ_port_automation: {
    title: 'Patio de Contenedores al Límite',
    text: 'En torno a {asset}, las grúas operaron al tope en {country}: desplegar grúas nocturnas automáticas o abrir segundo turno sindical.',
    media: { state: 'Autoridad logística evalúa rendimiento y plan de plantilla', market: 'Software de grúa automática y operadores suben con fuerza', tabloid: 'Veteranos dicen que un robot no oye cuando un cable suena cansado' },
    options: {
      opt_a: { label: 'Automatizar grúas pórtico nocturnas', outcome: 'Cayeron récords de movimiento en una noche; brotaron pancartas afuera.' },
      opt_b: { label: 'Contratar segundo turno sindical nocturno', outcome: 'Sueldos firmes alegraron barrios vecinos a un ritmo algo más sereno.' },
    },
  },
  res_econ_fund_reserve: {
    title: 'Fondo Soberano Marca Nuevo Hito',
    text: 'Nutrido por {asset}, el ahorro soberano de {country} cruzó una cifra histórica: invertir en índices globales o renovar escuelas.',
    media: { state: 'Junta de reserva informa ganancias firmes y cartera sobria', market: 'Gestores globales elogian reglas de ahorro contracíclicas', tabloid: 'Citan «{folkSaying}», pero madres piden aulas frescas primero' },
    options: {
      opt_a: { label: 'Invertir fuera en fondos índice globales', outcome: 'El interés compuesto ganó aplausos; en casa se sintió algo lejano.' },
      opt_b: { label: 'Destinar ganancias a escuelas y labs', outcome: 'Aulas de ciencia entusiasmaron familias; gestores lamentaron rendimiento.' },
    },
  },
  res_econ_mining_royalty: {
    title: 'Sondeos Hallan Veta Crítica Profunda',
    text: 'Desde {geoFeature}, sondeos tocaron una rica veta mineral en {country}: subastar concesión exprés o exigir refinería local.',
    media: { state: 'Geología verifica ensayos profundos y normas ambientales', market: 'Mineras globales y refinadores de aleación alistan ofertas', tabloid: 'Horas tras el hallazgo, los moteles vecinos subieron diez por ciento' },
    options: {
      opt_a: { label: 'Subastar derechos rápidos de extracción', outcome: 'Primas enormes llenaron caja pronto; puristas criticaron exportar bruto.' },
      opt_b: { label: 'Exigir construir una refinería local', outcome: 'Empleo cualificado arraigó con paciencia tras mayor inversión inicial.', originTitle: 'Refino local: {geoFeature}' },
    },
  },
  res_econ_harvest_silo: {
    title: 'Cosecha Récord Desborda Silos',
    text: 'En {geoFeature}, lluvias benignas dieron cosecha récord en {country}: autorizar envíos spot o ampliar silos de cadena fría.',
    media: { state: 'Agro y comercio coordinan flujo estacional récord de grano', market: 'Permisos spot y constructores de silos fríos ganan foco', tabloid: 'Labriegos sonrieron tanto que hasta remolques rebosaron sacos' },
    options: {
      opt_a: { label: 'Autorizar exportaciones spot ágiles', outcome: 'Entraron divisas fuertes a raudales; el abasto local quedó algo tenso.' },
      opt_b: { label: 'Ampliar silos tampón y cadena de frío', outcome: 'Estantes en temporada flaca siguieron firmes tras gasto moderado.' },
    },
  },
  res_econ_tourism_cap: {
    title: 'Multitudes Llenan Rutas Escénicas',
    text: 'Rutas de {geoFeature}: la fama viral llenó {country} y enfrentó a {localLobby} con ecologistas; cupo diario o terminales boutique.',
    media: { state: 'Turismo evalúa límites de aforo en senderos frágiles', market: 'Posadas boutique y guías eco siguen de cerca el debate', tabloid: 'Senderistas hacen dos horas de cola para quince segundos de selfi' },
    options: {
      opt_a: { label: 'Fijar cupos diarios con permiso eco', outcome: 'Volvieron cantos de ave y prestigio; las cajas de recuerdos sonaron menos.' },
      opt_b: { label: 'Abrir terminales boutique ampliadas', outcome: 'Recibos e impuestos saltaron pronto; cuadrillas de limpieza doblaron turno.' },
    },
  },
  res_dip_border_rail_gauge: {
    title: 'Vecinos Proponen Enlace Férreo Único',
    text: 'Cada trasbordo en {chokePoint} cuesta medio día; vecinos proponen a {country} trocha unificada: cofinanciar vía o mantener patios.',
    media: { state: 'Comisión conjunta examina unificar trocha en la frontera', market: 'Repuntan acererías de riel y transitarios regionales', tabloid: 'Vendedores de té temen que trenes directos acaben con la merienda' },
    options: {
      opt_a: { label: 'Cofinanciar riel eléctrico directo único', outcome: 'La carga voló hacia {exportPartner}; halcones extrañaron un cerrojo.' },
      opt_b: { label: 'Mantener patios manuales de trasbordo', outcome: 'Turnos locales y control resistieron; cargadores miraban el reloj.' },
    },
  },
  res_dip_maritime_eez: {
    title: 'Banco Pesquero Atrae Flotas Rivales',
    text: 'Aguas de {exportPartner}: flotas lejanas rozaron cupos compartidos con {country}; pactar cuotas conjuntas o ampliar balizas.',
    media: { state: 'Exteriores y pesca piden respeto a las normas regionales', market: 'Cuotas de captura y balizas de rastreo captan interés', tabloid: 'Patrones suspiran: los peces no leen fronteras de tinta punteada' },
    options: {
      opt_a: { label: 'Firmar tratado multilateral de cuotas', outcome: 'Los cardúmenes repuntaron con aplauso; halcones pidieron más firmeza.' },
      opt_b: { label: 'Ampliar patrulleras y balizas conjuntas', outcome: 'El furtivismo bajó con aplauso local; enviados cruzaron notas secas.' },
    },
  },
  res_dip_canal_toll: {
    title: 'Bajo Caudal Atasca Paso Hídrico',
    text: 'Esclusas de {chokePoint}: poco caudal frenó convoyes entre {country} y {exportPartner}; subastar pases exprés o cola diplomática.',
    media: { state: 'Autoridad ajusta ventanas de esclusa por estiaje estacional', market: 'Suben cupos exprés y referencias regionales de flete', tabloid: 'El capitán ochenta bromea que le da tiempo a repintar el casco' },
    options: {
      opt_a: { label: 'Subastar cupos limitados prioritarios', outcome: 'El Tesoro cosechó peajes récord; socios pequeños enviaron cartas frías.' },
      opt_b: { label: 'Garantizar cola fija por orden de llegada', outcome: 'La confianza diplomática brilló; contables miraron tristes el saldo.' },
    },
  },
  res_tech_ocean_city_deck: {
    title: 'Cubierta Flotante Recibe Oferta Semilla',
    text: 'Rumbo a {era3Dream}, socios invitan a {country} a probar cubierta en {geoFeature} o bahía aliada: centro eco o enclave franco.',
    media: { state: 'Panel técnico revisa propuesta de plataforma modular', market: 'Pontones compuestos y fondos de zona franca se animan', tabloid: 'Lectores dudan si la sopa de fideos se mece los martes con oleaje' },
    options: {
      opt_a: { label: 'Montar cubierta abierta de estudio marino', outcome: 'Hallazgos públicos y elogios verdes llovieron desde labs del mundo.' },
      opt_b: { label: 'Crear un enclave ágil de libre comercio', outcome: 'Capital y tratos subieron rápido; urbes locales recelaron de tasas.' },
    },
  },
  res_wrd_cable_shark: {
    title: 'Ancla y Pez Rozan Fibra Submarina',
    text: 'Enlace {exportPartner}: una fibra externa hacia {country} falló tras roce de ancla y pez curioso; bucle blindado o boyas alerta.',
    media: { state: 'Operadores desvían tráfico a respaldo sin apenas cortes', market: 'Buques cableros blindados y boyas acústicas suman pedidos', tabloid: 'Jugadores juran que el pez mordió justo su parche del viernes' },
    options: {
      opt_a: { label: 'Tender doble bucle de fibra blindada', outcome: 'Enlaces firmes ante enganches, blindando tráfico de {globalNiche}.' },
      opt_b: { label: 'Desplegar boyas con alerta por radio', outcome: 'Anclas a la deriva disparan avisos antes de raspar un solo hilo.' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: 'Voluntarios Abren Cortafuegos Secos',
    text: 'Tras {chokePoint}, voluntarios abrieron cortafuegos limpios de maleza mientras convoyes de {country} tocaban bocina en gratitud.',
    media: { state: 'Desbroce estacional en corredores concluye sin incidentes', market: 'Líneas clave de recursos mejoran seguridad otoñal', tabloid: 'El almuerzo voluntario fue tan bueno que el condado vecino ayudó' },
  },
  rlog_war_arms_depot: {
    title: 'Auditoría Suma Mástiles de Radar',
    text: 'Junto a {megaproject}, inspectores activaron radares climáticos y logísticos que afinan rutas 24/7 en {country}.',
    media: { state: 'Corredores estratégicos completan mejora de sensores', market: 'Mejor vigilancia alegra a aseguradoras de larga distancia', tabloid: 'Las luces rojas del mástil ya sirven de referencia para cafés' },
  },
  rlog_dip_treaty_water: {
    title: 'Pacto de Recursos Pasa Revisión Serena',
    text: 'Con {exportPartner}, oficiales de {country} cerraron la revisión anual compartida en una tarde calma y sin levantar la voz.',
    media: { state: 'Protocolo regional de recursos supera chequeo de rutina', market: 'Reglas bilaterales previsibles calman a cargadores', tabloid: 'El té con postre duró veinte minutos más que la reunión formal' },
  },
  rlog_dip_expo_craft: {
    title: 'Pabellón Destaca Geografía Local',
    text: 'Vitrina {globalNiche}: el pabellón de {country} atrajo público con muestras minerales, bocados y maqueta de {geoFeature}.',
    media: { state: 'Feria comercial resalta geografía y oferta especializada', market: 'Compradores externos agendan visitas técnicas tras la expo', tabloid: 'Los trenes en miniatura atraparon media hora a padres y niños' },
  },
  rlog_tech_bio_algae: {
    title: 'Bioestanque Convierte Salmuera en Abono',
    text: 'Cerca de {asset}, un estanque verde usó algas tenaces para volver salmuera de {country} en fertilizante agrícola limpio.',
    media: { state: 'Piloto circular prueba reúso limpio de salmuera industrial', market: 'Abonos verdes suman compras estables de cooperativas', tabloid: 'Parece té matcha gigante y luce cartel estricto de no beber' },
  },
  rlog_tech_solar_micro: {
    title: 'Campamento Cambia Diésel por Solar',
    text: 'Fondo de {geoFeature}: un campamento de {country} cambió ruidoso diésel por paneles solares mudos y volvieron los grillos.',
    media: { state: 'Microrredes solares recortan envíos de fuel a zonas remotas', market: 'Operaciones de campo bajan carbono y coste de acarreo', tabloid: 'El cocinero dice que ahora freír suena dramático al ocaso' },
  },
  rlog_dis_oilspill_drill: {
    title: 'Cuadrillas Brillan en Simulacro Naval',
    text: 'Al alba en {chokePoint}, un simulacro sorpresa vio a equipos de {country} cerrar barrera flotante en dieciocho minutos.',
    media: { state: 'Equipos de contención rápida aprueban auditoría sorpresa', market: 'Alta preparación mantiene tranquilas las reservas de riesgo', tabloid: 'Boyas naranjas formaron una sonrisa que confundió a corredores' },
  },
  rlog_dis_dam_gauge: {
    title: 'Deshielo Clava Nivel Ideal en Turbinas',
    text: 'Deshielo en {geoFeature}: suaves aportes llenaron embalses de {country} justo en la raya con que sueñan los ingenieros.',
    media: { state: 'Aporte primaveral equilibrado respalda generación hidro', market: 'Energía limpia amortigua picos mayoristas de verano', tabloid: 'Agujas tan fijas que el turno miró si estaban pegadas' },
  },
  rlog_wrd_cable_ping: {
    title: 'Latencia Baja 14 ms Tras Reinicio',
    text: 'Nodos de {globalNiche}: servidores de {country} celebraron bajar 14 ms al reiniciar un repetidor hacia {exportPartner}.',
    media: { state: 'Mantenimiento troncal afina tiempos de respuesta digital', market: 'Nube y cámaras de compensación aceleran ligeramente', tabloid: 'Equipos esports pierden su última excusa con los tiburones' },
  },
  rlog_dis_locust_watch: {
    title: 'Vientos Salvan Cultivos de Langosta',
    text: 'Crestas de {geoFeature}: avionetas confirmaron que un giro nocturno desvió mangas lejos de granjas de {country}.',
    media: { state: 'Vigías regionales confirman cultivos clave intactos', market: 'Previsiones firmes calman futuros cercanos de cereal', tabloid: 'Labriegos ríen: «{folkSaying}» al fin jugó a su favor' },
  },
  rlog_dis_coral_spawn: {
    title: 'Buzos Graban Desove Coralino Nocturno',
    text: 'Santuario {exportPartner}: buzos de {country} emitieron un desove rosado sincronizado que parecía nieve bajo el agua.',
    media: { state: 'Monitores conjuntos registran reproducción coralina sana', market: 'Documentales naturales despiertan vivo interés televisivo', tabloid: 'Buzos sonrieron tanto que casi soplan burbujas musicales' },
  },
  rlog_dip_canal_pilot: {
    title: 'Prácticos Logran Mes Sin Atascos',
    text: 'Turno en {chokePoint}: prácticos guiaron tráfico de {country} treinta días seguidos sin colas ni un solo raspón de pintura.',
    media: { state: 'Planificación precisa eleva eficiencia en corredor clave', market: 'Peajes estables refuerzan el balance operativo trimestral', tabloid: 'Premio oficial: un banderín y una caja enorme de galletas' },
  },
  rlog_tech_ocean_buoy: {
    title: 'Barcaza Motriz Abre Puertas a Escolares',
    text: 'Anticipo de {era3Dream}: una barcaza de prueba abrió cubiertas en {country} para mostrar turbinas a estudiantes.',
    media: { state: 'Prototipo de energía acuática atrae visitas escolares', market: 'I+D en corrientes suma colaboración universitaria', tabloid: 'Un niño pidió versión de bañera para cargar su linterna' },
  },
  rlog_dis_typhoon_kite: {
    title: 'Vendaval Pausa Envíos; Despensa Llena',
    text: 'Antes de {crisisTrigger}, ráfagas frenaron {chokePoint} medio día, pero tiendas de {country} ya habían surtido temprano.',
    media: { state: 'Reservas anticipadas sostienen abasto durante chubascos', market: 'Cadenas frías previas frenan alzas breves en frescos', tabloid: 'Compradores alarmados hallaron más stock y llevaron dos cebollas' },
  },
  rlog_dis_drought_cistern: {
    title: 'Bono Pluvial Llena Aljibes Urbanos',
    text: 'Apoyo de {localLobby}: un bono de aljibes permitió que un chaparrón llenara miles de tanques caseros en {country}.',
    media: { state: 'Reembolsos pluviales aportan ahorro municipal constante', market: 'Bidones y filtros domésticos mantienen venta firme', tabloid: 'Tomates de balcón probaron lluvia gratis y doblaron porte' },
  },
  rlog_dis_tsunami_siren: {
    title: 'Sirena Anual Marca Récord de Tres Minutos',
    text: 'Sirena en {geoFeature}: el ensayo anual reunió con calma a vecinos de {country} en zonas altas en tres minutos exactos.',
    media: { state: 'Simulacro comunitario logra rápida respuesta ordenada', market: 'Buena preparación respalda notas cívicas estables', tabloid: 'Tras el aviso final, las lomas viraron en merienda con té' },
  },
  rlog_dis_glacier_sensor: {
    title: 'Sensor Alpino Supera Invierno Intacto',
    text: 'Cima de {megaproject}: un sensor autónomo aguantó ventiscas para enviar a labs de {country} datos impecables de albedo.',
    media: { state: 'Medidores de altura fortalecen pronósticos hídricos', market: 'Telemetría resistente al frío valida diseño local', tabloid: 'El chat científico premió a la cajita con cuarenta aplausos' },
  },
  rlog_dip_maritime_chart: {
    title: 'Sondeo Conjunto Actualiza Cartas',
    text: 'Equipo de {exportPartner}: botes de {country} cerraron nuevos sondeos entregando cartas náuticas limpias a patrones.',
    media: { state: 'Cartas hidrográficas cooperativas apoyan paso seguro', market: 'Mejores sondeos ayudan a moderar riesgos de tránsito', tabloid: 'Hallaron un ancla perdida hace cincuenta años para deleite local' },
  },
  rlog_econ_mining_assay: {
    title: 'Subasta de Testigos Deja Extra Alegre',
    text: 'Archivo {asset}: una subasta ordenada de antiguos ensayos de roca dio al Tesoro de {country} un grato superávit sorpresa.',
    media: { state: 'Archivos geológicos organizados generan valor público', market: 'Exploradores pujan por datos para evitar taladros inútiles', tabloid: 'Al caer el mazo, el archivero brilló como estrella de rock' },
  },
  rlog_econ_tourism_guide: {
    title: 'Revista Destaca Senda Oculta Local',
    text: 'Senda en {geoFeature}: un camino empedrado entró en lista otoñal de viajes, llenando de fruta teterías de {country}.',
    media: { state: 'Sendero de bajo impacto logra reconocimiento exterior', market: 'Posadas rurales y guías locales anotan reservas vivas', tabloid: 'Vecinos preguntan si una joya oculta viral sigue oculta' },
  },
};

export default EVENT_SKELETONS_RES;
