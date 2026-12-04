/**
 * Culture choice event skeletons B (60 keys, es).
 * Short unique lead-ins place a distinctive culture slot inside the first 16 chars.
 * Neutral colon / bare-preposition framing avoids gender/number mismatches around {slot}.
 */
export const EVENT_SKELETONS_B = {
  war_proxy_aid: {
    title: 'Crisis Vecina Activa Grupos Rivales',
    text: 'Fuera de {civicLandmark}, grupos rivales presionaron a {country} por disturbios vecinos: botiquines neutrales o milicia fronteriza.',
    media: { state: 'Exteriores subraya diplomacia serena y alivio médico', market: 'Botiquines de campaña y seguridad fronteriza suben', tabloid: 'Ancianos en tetería despliegan mapas y marcan con cucharas' },
    options: {
      opt_a: { label: 'Enviar botiquines y médicos neutrales', outcome: 'Prestigio humanitario en alza; halcones lamentaron poca palanca.' },
      opt_b: { label: 'Entrenar y financiar milicia fronteriza', outcome: 'Colchón limítrofe firme; enviados sudaron en ruedas de prensa.' },
    },
  },
  war_mutiny_rations: {
    title: 'Guarnición Protesta Raciones y Pagas',
    text: 'Con aroma a {foodRitual}, un campamento de {country} hizo sentada por pan rancio y atrasos: auditar proveedores o rotar jefe.',
    media: { state: 'Logística de defensa revisa a fondo raciones de tropa', market: 'Contratos de rancho militar enfrentan controles estrictos', tabloid: 'Una galleta alzada golpeó la mesa como mazo de madera' },
    options: {
      opt_a: { label: 'Pagar atrasos y auditar contratistas', outcome: 'Volvieron guiso caliente y saludos; dos firmas desaparecieron.' },
      opt_b: { label: 'Trasladar en silencio al jefe de unidad', outcome: 'Ahorro en auditoría y menos ruido, aunque la sopa siguió aguada.' },
    },
  },
  war_draft_lottery: {
    title: 'Ingenieros Afrontan Falta de Reclutas',
    text: 'Con auge en {youthTrend}, pocos egresados postularon a ingenieros de {country}: servicio tech civil o subir sueldos.',
    media: { state: 'Juntas de personal estudian vías modernas de reclutamiento', market: 'Ingenieros recién graduados sopesan ofertas estatales', tabloid: 'Carteles anuncian ancho de banda más grande que marchas' },
    options: {
      opt_a: { label: 'Crear ruta de servicio cívico y tech', outcome: 'Graduados cubrieron huecos clave; liberales fruncieron el ceño.' },
      opt_b: { label: 'Subir fuerte la paga a especialistas', outcome: 'Colas voluntarias dieron la vuelta; el Tesoro hizo mueca.' },
    },
  },
  war_ceasefire_monitor: {
    title: 'Tregua Regional Pide Veedores Neutrales',
    text: 'Junto a {civicDrink} llegó una oferta para que {country} vigile una tregua: acoger diálogo en casa o enviar radares neutrales.',
    media: { state: 'Enviados celebran propuesta constructiva de verificación', market: 'Hoteles de congresos y alquiler radar ganan demanda', tabloid: 'Protocolo suda para espaciar dos sillas rivales al milímetro' },
    options: {
      opt_a: { label: 'Acoger mesa de mediación de alto nivel', outcome: 'Prestigio mediador brillante; el tráfico cedió cuatro días.' },
      opt_b: { label: 'Desplegar equipos neutrales de radar', outcome: 'Registros limpios convencieron a todos y curtieron técnicos.' },
    },
  },
  war_spacewar_debris: {
    title: 'Ensayo Antisatélite Riega Chatarra',
    text: 'Cerca de {sciFiTwist}, un ensayo ajeno sembró metralla orbital sobre {country}: impulsar veto internacional o blindar satélites.',
    media: { state: 'Domos de rastreo catalogan fragmentos en órbita baja', market: 'Seguros satelitales y aleaciones de blindaje repuntan', tabloid: 'Astrónomos filtran pernos de titanio al pedir deseos' },
    options: {
      opt_a: { label: 'Liderar tratado de veto orbital', outcome: 'Ovación global científica; generales: un papel no frena pernos.' },
      opt_b: { label: 'Blindar y maniobrar satélites propios', outcome: 'Enlaces intactos mientras el gasto espacial alcanzó órbita.' },
    },
  },
  dip_summit_hosting: {
    title: 'Turno de Cumbre Regional Llega a Casa',
    text: 'Calles de {metroHub} lucieron banderas al tocarle cumbre regional a {country}: estrenar tranvía verde o foro telemático austero.',
    media: { state: 'Exteriores ultima preparativos de la cumbre anual', market: 'Hotelería y transporte bajo en carbono esperan contratos', tabloid: 'Vecinos rezan que comitivas no cierren su calle de desayuno' },
    options: {
      opt_a: { label: 'Estrenar tranvías verdes y salones', outcome: 'Prensa elogió el brillo y los vecinos conservaron los coches.' },
      opt_b: { label: 'Celebrar cumbre frugal por vídeo', outcome: 'Millones ahorrados; dos enviados hablaron con micro mudo.' },
    },
  },
  dip_sanction_waiver: {
    title: 'Sanciones Ajenas Frenan Repuestos',
    text: 'Líneas de {flagshipIndustry} pararon al retener sanciones externas válvulas hacia {country}: pedir exención o proveedor local.',
    media: { state: 'Comercio plantea efectos colaterales a países sancionadores', market: 'Fabricantes locales de válvulas suben por sustitución', tabloid: 'Torneros juran tallar latón de repuesto en el almuerzo' },
    options: {
      opt_a: { label: 'Solicitar exención comercial formal', outcome: 'Cajas pasaron rápido manteniendo turnos; halcones bufaron.' },
      opt_b: { label: 'Financiar cambio a proveedores locales', outcome: 'Piezas locales calzaron en invierno: más caro hoy, firme luego.' },
    },
  },
  dip_banter_mascot: {
    title: 'Anuncio Vecino Reclama Plato Local',
    text: 'Receta de {foodRitual} salió en anuncio vecino como invento exclusivo, pasmando a {country}: duelo culinario o nota formal fría.',
    media: { state: 'Turismo invita a probar la receta local original', market: 'Especias y fondas regionales capitalizan el revuelo alegre', tabloid: '«{satireTitle}» preside cata y sale dos tallas más ancho' },
    options: {
      opt_a: { label: 'Proponer duelo culinario amistoso', outcome: 'Risas y reservas por las nubes; nadie zanjó la especia secreta.' },
      opt_b: { label: 'Enviar protesta formal de protocolo', outcome: 'Puristas aplaudieron; vecinos mandaron guía cortés de salsas.' },
    },
  },
  dip_other_sistercity: {
    title: 'Alcaldes Proponen Veinte Hermanamientos',
    text: 'Post-{festival}, alcaldes elevaron veinte pactos de hermanamiento en {country}: financiar becas escolares o cámaras comerciales.',
    media: { state: 'Intercambios municipales amplían lazos culturales', market: 'Viajes estudiantiles y cámaras exploran parejas nuevas', tabloid: 'Auditoría: regalos estrella siguen siendo llaves y almanaques' },
    options: {
      opt_a: { label: 'Financiar becas de alumnos y docentes', outcome: 'Campus vibraron con labs conjuntos y lazos por décadas.' },
      opt_b: { label: 'Centrar pactos en cámaras de comercio', outcome: 'Pedidos firmados alegraron gremios, con menos placas poéticas.' },
    },
  },
  dip_treaty_river: {
    title: 'Renuevan Pacto de Cuenca Compartida',
    text: 'Fuerte {climateStress} alteró ríos fronterizos al renovar {country} su tratado hídrico: medidores vinculantes o citas flexibles.',
    media: { state: 'Comisión conjunta negocia reglas para la próxima década', market: 'Hidroeléctricas y regantes vigilan de cerca los caudales', tabloid: 'Pescadores zanjan: pez que cruza boya es turista voluntario' },
    options: {
      opt_a: { label: 'Firmar pacto con aforo en tiempo real', outcome: 'Humedales y enviados felices; presas en estiaje más justas.' },
      opt_b: { label: 'Optar por mesas ministeriales flexibles', outcome: 'Turbinas locales libres; prensa vecina publicó duros editoriales.' },
    },
  },
  dip_visa_waiver: {
    title: 'Visitantes Remotos Suben Alquileres',
    text: 'Cafés de {marketHub} rebosaron de portátiles al subir rentas en {country}: exención mutua 90 días o tasa cívica de entrada.',
    media: { state: 'Fronteras equilibra turismo ágil y oferta de vivienda', market: 'Pisos cortos y bistrós de barrio reportan ventas vivas', tabloid: 'Caseros dicen «leve ajuste de renta» en tres idiomas' },
    options: {
      opt_a: { label: 'Abrir exención mutua de 90 días', outcome: 'Gasto y simpatía disparados; inquilinos locales mordieron labios.' },
      opt_b: { label: 'Cobrar tasa cívica de infraestructura', outcome: 'Arcas viales llenas; viajeros ahorrativos miraron otros vuelos.' },
    },
  },
  dip_aid_corridor: {
    title: 'Sismo Bloquea Ayuda al País Vecino',
    text: 'Puertas de {transitCorridor}: un sismo partió vías vecinas con almacenes llenos en {country}; puente aéreo o trenes sin arancel.',
    media: { state: 'Depósitos movilizan socorro rápido tras sismo vecino', market: 'Carpas de emergencia y surcos férreos toman prioridad', tabloid: 'Voluntarios meten latas extra de {civicDrink} y mantas' },
    options: {
      opt_a: { label: 'Despachar puente aéreo de rescate', outcome: 'Rescates veloces y gratitud eterna; queroseno a precio de oro.' },
      opt_b: { label: 'Abrir tren solidario 24 h sin arancel', outcome: 'Madera y grano fluyeron constantes, templando el comercio.' },
    },
  },
  dip_embassy_lease: {
    title: 'Se Duplica Alquiler de Embajada Externa',
    text: 'Cifras en {bureaucracyProp} pasmaron a diplomáticos de {country} por arriendos fuera: cancillería compartida o comprar villa.',
    media: { state: 'Patrimonio exterior revisa inmuebles diplomáticos fuera', market: 'Alquileres de legaciones entran en lupa presupuestaria', tabloid: 'Enviados temen mezclar bandejas de canapés en salón común' },
    options: {
      opt_a: { label: 'Compartir edificio consular regional', outcome: 'Ahorro anual y menos calefacción; puristas extrañan portón.' },
      opt_b: { label: 'Comprar villa histórica como sede fija', outcome: 'Bandera lucida sobre piedra; el presupuesto del año adelgazó.' },
    },
  },
  dip_extradition_case: {
    title: 'Financiero Prófugo Pide Asilo Local',
    text: 'Cortes de {civicLandmark}: cámaras rodearon a un sospechoso pidiendo asilo en {country}; fallo judicial libre o retorno bilateral.',
    media: { state: 'Justicia y exteriores prometen apego estricto a tratados', market: 'A prueba reputación de custodia y cumplimiento externo', tabloid: 'La defensa trajo maletas de lujo para toda una gira invernal' },
    options: {
      opt_a: { label: 'Dejar el caso a jueces independientes', outcome: 'Crédito judicial brillante; charlas comerciales se enfriaron.' },
      opt_b: { label: 'Pactar entrega y retorno de activos', outcome: 'Tesoro cobró fuerte recuperación; juristas golpearon atriles.' },
    },
  },
  dip_climate_pact_pledge: {
    title: 'Acuerdo Climático Entra en Auditoría',
    text: 'Datos de {energySource} llegaron a la mesa climática ante delegados de {country}: acelerar cero neto o ventana de compensación.',
    media: { state: 'Delegación entrega inventario actualizado de emisiones', market: 'Créditos de carbono y exportadores pesados oscilan', tabloid: 'Delegados usan abrigo en sala helada debatiendo calentamiento' },
    options: {
      opt_a: { label: 'Asumir calendario más rápido cero neto', outcome: 'Prestigio verde en alza; plantas viejas calculan reformas.' },
      opt_b: { label: 'Pedir ventana externa de compensación', outcome: 'Fábricas guardaron margen; jóvenes alzaron relojes gigantes.' },
    },
  },
  dip_trade_bloc_rules: {
    title: 'Bloque Unifica Etiquetas de Cajas',
    text: 'Embalajes de {exportGood} afrontan reforma al unir normas el bloque de {country}: adoptar sello común o blindar excepciones.',
    media: { state: 'Normativa consulta a productores sobre sello armonizado', market: 'Cargadores celebran paso ágil con inspección única', tabloid: 'En {heritageGuild} preguntan cómo caben ocho letras por lata' },
    options: {
      opt_a: { label: 'Adoptar normas regionales compartidas', outcome: 'Camiones volaron en aduana; talleres reimprimieron envases.' },
      opt_b: { label: 'Mantener exención para bienes típicos', outcome: 'Latas clásicas intactas; grandes exportadores doblan fundas.' },
    },
  },
  dip_culture_expo_pavilion: {
    title: 'Expo Mundial Pide Pabellón Nacional',
    text: 'Artes de {heritageGuild} y arquitectos compiten por la Expo de {country}: domo cinético audaz o pabellón modular de madera.',
    media: { state: 'Jurado revisa propuestas finalistas para la Expo Mundial', market: 'Madera técnica y fachadas cinéticas pujan con brío', tabloid: 'Encuestas dudan si la maqueta parece domo o vaporera' },
    options: {
      opt_a: { label: 'Encargar un audaz domo artístico', outcome: 'Colas de tres horas en foco global; desmontaje millonario.' },
      opt_b: { label: 'Alzar sala modular de madera reusable', outcome: 'Volvió intacta como biblioteca vecinal: verde y querida.' },
    },
  },
  dip_sports_bid_games: {
    title: 'Llegan Inspectores de Juegos Regionales',
    text: 'Pasión por {sportObsession}: {country} recibió inspectores con dos planes; sede en solitario con trenes nuevos o coorganizar.',
    media: { state: 'Comité deportivo guía visita por sedes candidatas', market: 'Constructora vial y estadios repuntan brevemente', tabloid: 'La mascota triunfa: sus orejas clavan los bollos locales' },
    options: {
      opt_a: { label: 'Organizar solo con nuevas líneas viales', outcome: 'Orgullo en gradas; los cupones de deuda llegaron cuatro años después.', originTitle: 'Deuda vial de juegos regionales' },
      opt_b: { label: 'Coorganizar en tres urbes ya equipadas', outcome: 'Juegos verdes y solventes con elogio, sin foco exclusivo.' },
    },
  },
  dip_debt_swap_forest: {
    title: 'Acreedores Proponen Canje Deuda-Bosque',
    text: 'Frente a {climateStress}, bonistas ofrecieron a {country} blindar bosques por quita de deuda o refinanciar con bonos propios.',
    media: { state: 'Finanzas y ambiente examinan mecánica del canje verde', market: 'Diferencial soberano se estabiliza durante el diálogo', tabloid: 'Guardas bromean con colgar chapa «pagado» a viejos robles' },
    options: {
      opt_a: { label: 'Proteger reservas para recortar deuda', outcome: 'Deuda menor junto a bosques vivos; mineras mascullaron.' },
      opt_b: { label: 'Refinanciar con bonos soberanos clásicos', outcome: 'Autonomía intacta y liquidez firme; ecologistas suspiraron.' },
    },
  },
  dip_refugee_work: {
    title: 'Familias Desplazadas Llegan al Paso',
    text: 'Puesto de {transitCorridor}: familias que huyen pidieron amparo a {country}; permisos ágiles de trabajo o campos con ONU.',
    media: { state: 'Equipos humanitarios registran familias con seguridad', market: 'Granjas y cocinas con vacantes siguen reglas de permiso', tabloid: 'Vecinos llevan sopa caliente y niños arman partido al paso' },
    options: {
      opt_a: { label: 'Otorgar permisos laborales temporales', outcome: 'Vacantes cubiertas con aplauso global; cierta inquietud local.' },
      opt_b: { label: 'Cogestionar campos con ayuda de ONU', outcome: 'Logística ordenada alivió gasto; ONG piden más movilidad.' },
    },
  },
  dip_patent_waiver: {
    title: 'Patente de Fármaco Llega a Tribunal',
    text: 'Clínicas de {flagshipIndustry} riñeron por medicinas caras en {country}: autorizar genéricos locales o compra regional conjunta.',
    media: { state: 'Salud y comercio equilibran acceso y propiedad intelectual', market: 'Genéricos y farmacéuticas globales oscilan con fuerza', tabloid: 'Pacientes: la pastilla mide menos que arroz y cuesta oro' },
    options: {
      opt_a: { label: 'Autorizar genéricos locales asequibles', outcome: 'Bajaron precios y subió salud; cámaras externas protestaron.' },
      opt_b: { label: 'Sumarse a compra regional con descuento', outcome: 'Rebaja digna dentro de tratados, con mayor peso en caja.' },
    },
  },
  dip_spy_swap_bridge: {
    title: 'Periodista Detenido Ligado a Enviado',
    text: 'Oculto en {bureaucracyProp} había prueba delicada sobre un reportero de {country} y un enviado: canje discreto o juicio abierto.',
    media: { state: 'Exteriores recalca asistencia consular activa al ciudadano', market: 'Vuelos comerciales y comercio siguen sin alteraciones', tabloid: 'Teleobjetivos llenan igual el puente brumoso antes del alba' },
    options: {
      opt_a: {
        label: 'Usar influencia para un canje discreto',
        outcome: 'El reportero abrazó a su familia; duros apretaron dientes.',
        fallbackOutcome: 'Poca palanca trabó el trato, alargando semanas de tensión.',
      },
      opt_b: { label: 'Celebrar juicio abierto de apelación', outcome: 'Debido proceso impecable en casa; espera tensa en familias.' },
    },
  },
  tech_ai_robot_office: {
    title: 'Oficiales IA Revisan Actas en Segundos',
    text: 'Desde {bureaucracyProp}, permisos rutinarios salieron en tres segundos en {country}: tasa de reciclaje o despliegue libre.',
    media: { state: 'Trabajo y tech evalúan cambios en oficina automatizada', market: 'Software de flujo y escuelas de adultos avanzan juntos', tabloid: 'El bot selló «tomado en nota» incluso a chistes de permiso' },
    options: {
      opt_a: { label: 'Cobrar micro-tasa para reciclaje laboral', outcome: 'Transición serena de plantilla; firmas tech ven freno leve.' },
      opt_b: { label: 'Permitir adopción libre de impuestos', outcome: 'Productividad disparada; sindicatos aparcaron termos fuera.' },
    },
  },
  tech_fusion_pilot: {
    title: 'Tokamak Compacto Busca Sede Piloto',
    text: 'Técnicos de {energySource} vibraron al tentar una startup de fusión a {country}: costear conexión local o cuota en consorcio.',
    media: { state: 'Academia estudia expediente de piloto compacto de fusión', market: 'Imanes superconductores y aleaciones cobran impulso', tabloid: 'Físicos juran que ya no faltan siempre cincuenta años' },
    options: {
      opt_a: { label: 'Financiar conexión a red en sede local', outcome: 'Labs del mundo acudieron; Finanzas miró una factura eterna.', originTitle: 'Conexión local piloto fusión' },
      opt_b: { label: 'Tomar cuota prudente en consorcio', outcome: 'Patentes compartidas con riesgo acotado y calma en cámara.' },
    },
  },
  tech_space_cubesat: {
    title: 'Club Universitario Crea Cubesat Agrario',
    text: 'Desde {youthTrend}, alumnos de {country} armaron un satélite tamaño caja de zapatos: levantar rampa propia o vuelo compartido.',
    media: { state: 'Microsatélite escolar supera ensayos térmicos y de radio', market: 'Lanzamientos compartidos e imagen agraria ganan adeptos', tabloid: 'Pegaron en secreto calcomanías de {civicDrink} tras el panel' },
    options: {
      opt_a: { label: 'Construir pequeña rampa nacional', outcome: 'Rugido de despegue alzó moral; cuentas de cemento crecieron.' },
      opt_b: { label: 'Reservar plaza frugal compartida', outcome: 'Mapas nítidos en meses con saldo para diez cubos más.' },
    },
  },
  tech_other_opensource: {
    title: 'Licencias Escolares Doblan Su Precio',
    text: 'Cobros en {bureaucracyProp} sacudieron escuelas de {country} al cerrar presupuesto: migrar a código abierto o renovar soporte.',
    media: { state: 'Equipos TI comparan suites abiertas y con licencia', market: 'Cooperativas locales de soporte abierto miran licitaciones', tabloid: 'Docentes temen menos al código que perder el botón Guardar' },
    options: {
      opt_a: { label: 'Migrar aulas a software libre abierto', outcome: 'Fuerte ahorro y aprendizaje real tras dos semanas movidas.' },
      opt_b: { label: 'Renovar contrato comercial de soporte', outcome: 'Primer día sin sustos mientras cheques salieron fuera.' },
    },
  },
  tech_quantum_vault: {
    title: 'Banca Prepara Cifrado Poscuántico',
    text: 'Expertos de {metroHub} alertaron sobre cifrado bancario en {country}: fundar lab fotónico nacional o adoptar estándar abierto.',
    media: { state: 'Consejo ciber financiero traza hoja poscuántica', market: 'Módulos seguros cuánticos suman pedidos bancarios', tabloid: 'Clientes solo preguntan si la clave olvidada pide tres hojas' },
    options: {
      opt_a: { label: 'Fundar lab nacional de cifrado fotónico', outcome: 'Patentes soberanas para tech y defensa, a alto coste.' },
      opt_b: { label: 'Adoptar estándares abiertos de retículo', outcome: 'Migración rápida y barata en redes sin drama alguno.' },
    },
  },
  tech_biotech_lab: {
    title: 'Enzima Digiere Plástico Residual',
    text: 'Envases de {marketHub} hallaron rival cuando un lab ofreció enzimas a {country}: prueba fluvial rápida o revisión de cinco años.',
    media: { state: 'Bioseguridad inspecciona archivos de enzima diseñada', market: 'Bio-startups de empaque circular atraen capital riesgo', tabloid: 'Bromean con no derramar un frasco en sandalias favoritas' },
    options: {
      opt_a: { label: 'Aprobar prueba fluvial vigilada rápida', outcome: 'Basura menguó drástico con veedores pegados a cada pozo.' },
      opt_b: { label: 'Exigir revisión segura de cinco años', outcome: 'Confianza ética intacta; fundadores encanecieron esperando.' },
    },
  },
  tech_bci_license: {
    title: 'Diademas Neurales Cerca de Exámenes',
    text: 'Puestos de {youthTrend}: diademas de enfoque alarmaron campus de {country}; vetarlas en aulas o financiar ensayos médicos.',
    media: { state: 'Salud y educación redactan guía de wearables neurales', market: 'Firmas de neurorehabilitación siguen rutas de licencia', tabloid: 'Probadores: la onda cerebral líder fue «qué hay de cenar»' },
    options: {
      opt_a: { label: 'Vetar diademas no médicas en escuelas', outcome: 'Padres y jurados tranquilos; tiendas las venden para relax.' },
      opt_b: {
        label: 'Financiar ensayos médicos regulados',
        outcome: 'Avances de habla y movilidad aplaudidos con más privacidad.',
        fallbackOutcome: 'Poca base de lab limitó el plan a un piloto clínico modesto.',
      },
    },
  },
  tech_gene_seed: {
    title: 'Lab Logra Grano Ancestral Sin Plaga',
    text: 'Cereal de {foodRitual} caía por tizón hasta que {country} editó resistencia: banco público sin regalías o linaje orgánico puro.',
    media: { state: 'Agronomía consulta a fincas sobre semilla resistente', market: 'Biotec semillera y sello orgánico toman rutas opuestas', tabloid: 'Chefs a ciegas fallan: con buen fuego ambas saben igual' },
    options: {
      opt_a: { label: 'Abrir banco público sin regalías', outcome: 'Cosechas firmes y silos llenos; puristas orgánicos objetaron.' },
      opt_b: { label: 'Certificar linaje solo orgánico puro', outcome: 'Estantes prémium pagaron alto; tormentas dejaron menos kilo.' },
    },
  },
  tech_longevity_clinic: {
    title: 'Clínicas Antiedad Atraen a Mayores',
    text: 'Cenas de {festival}: mayores hablaron de clínicas celulares en {country}; cubrir lo básico en sanidad o gravar centros privados.',
    media: { state: 'Salud revisa evidencia clínica sobre terapias de edad', market: 'Clínicas de longevidad y bienestar reciben fuertes pujas', tabloid: 'Actuarios pensionales se sirven {civicDrink} mucho más recio' },
    options: {
      opt_a: { label: 'Cubrir cuidado básico en red pública', outcome: 'Subió vida sana entre vítores; presupuesto médico enflaqueció.' },
      opt_b: { label: 'Licenciar y gravar centros privados', outcome: 'Turismo médico e ingresos ágiles en medio de debate social.' },
    },
  },
  tech_solar_rooftop: {
    title: 'Solar en Tejados Supera al Cableado',
    text: 'Picos de {energySource} desbordaron redes al mediodía en {country}: mantener pagos altos a techos o invertir en parques grandes.',
    media: { state: 'Red coordina solar distribuida con líneas troncales', market: 'Divergen inversores caseros y grandes parques solares', tabloid: 'Vecinos presumen qué tejado paga ya gratis {foodRitual}' },
    options: {
      opt_a: { label: 'Mantener pagos altos a techos solares', outcome: 'Hogares felices como minicentrales; despacho sin almuerzo.' },
      opt_b: { label: 'Mover fondos a grandes parques solares', outcome: 'Luz mayorista barata para fábricas; techos cobran menos.' },
    },
  },
  tech_battery_swap: {
    title: 'Patinetes Eléctricos Llenan Aceras',
    text: 'Salidas de {transitMode}: filas de motos eléctricas enredaron cables en {country}; cabinas de cambio únicas o cargadores viales.',
    media: { state: 'Seguridad urbana estandariza puntos de carga ligera', market: 'Compiten redes de cambio de batería y cargadores rápidos', tabloid: 'Repartidores cambian pilas en treinta segundos tipo boxes' },
    options: {
      opt_a: { label: 'Exigir cabinas únicas de intercambio', outcome: 'Adiós alargadores en pasillos; marcas cerradas rezongaron.' },
      opt_b: { label: 'Subvencionar cargadores viales seguros', outcome: 'Modelos diversos libres; buscar enchufe se volvió deporte.' },
    },
  },
  tech_hyperloop_tube: {
    title: 'Consorcio Ofrece Tubo al Vacío Demo',
    text: 'Para {transitCorridor}, ingenieros ofrecieron a {country} un tubo experimental al vacío: respaldar cápsula o renovar tren cama.',
    media: { state: 'Expertos revisan expediente de tubo ultrarrápido', market: 'Tubo de acero al vacío y tren clásico dividen opiniones', tabloid: 'Dudan si el carrito de {civicDrink} despega a crucero' },
    options: {
      opt_a: { label: 'Respaldar demo experimental maglev', outcome: 'Portadas globales y patentes; horarios aún muy optimistas.' },
      opt_b: { label: 'Modernizar trenes cama nocturnos', outcome: 'Sueño directo al centro y barato; fans tech querían tubo.' },
    },
  },
  tech_agri_vertical: {
    title: 'Naves Vacías Atraen Granjas Verticales',
    text: 'Bordes de {metroHub}: naves vacías atrajeron hidropónicos pidiendo becas a {country}; torres urbanas o reparar riego rural.',
    media: { state: 'Agro combina pruebas urbanas con obras hídricas rurales', market: 'Suben luces de cultivo y proveedores de riego por goteo', tabloid: 'Lechugas bajo luz violeta brillan como bar alienígena' },
    options: {
      opt_a: { label: 'Subvencionar torres urbanas verticales', outcome: 'Hojas frescas sin pesticida en diez min; valles parpadearon.' },
      opt_b: { label: 'Invertir directo en canales rurales', outcome: 'Campos vastos vencieron sequías; naves vacías esperaron.' },
    },
  },
  tech_cybersec_bounty: {
    title: 'Alumno Avisa Fallo en Portal Fiscal',
    text: 'Foros de {youthTrend}: un estudiante reportó con cortesía un fallo fiscal en {country}; lanzar recompensas o firma de defensa.',
    media: { state: 'TI fiscal corrige fallo sin filtración alguna de datos', market: 'Pruebas abiertas ganan terreno junto a firmas de defensa', tabloid: 'La posdata sugería suavizar el color chillón de un botón' },
    options: {
      opt_a: { label: 'Crear fondo legal de recompensas', outcome: 'Talento aficionado cuida puertas barato; rigoristas dudaron.' },
      opt_b: { label: 'Contratar firma soberana de defensa', outcome: 'Auditoría impecable bajo protocolo y una larga fila de ceros.' },
    },
  },
  tech_satnet_dish: {
    title: 'Banda Orbital Llega a Sierras Remotas',
    text: 'Más allá de {infraBottleneck}, aldeas de {country} lograron señal satelital: licenciar antenas directas o pasarelas locales.',
    media: { state: 'Telecom redacta licencias para internet satelital', market: 'Telemedicina y escuelas remotas impulsan terminales', tabloid: 'Pastores estrenan red emitiendo ovejas en alta definición' },
    options: {
      opt_a: { label: 'Licenciar antenas directas en hogares', outcome: 'Pueblos serranos celebraron online; reguladores vigilan.' },
      opt_b: { label: 'Exigir paso por estaciones locales', outcome: 'Control y respaldo fuertes, atrasando el estreno meses.' },
    },
  },
  tech_printer3d_homes: {
    title: 'Impresoras Alzan Casas en Dos Días',
    text: 'Ante {heritageGuild}, oficiales de {country} vieron imprimir una casa en 48 h: certificar lotes rápidos o blindar oficios.',
    media: { state: 'Vivienda prueba resistencia de casas impresas en 3D', market: 'Robótica de obra y morteros especiales ganan peso', tabloid: 'Paredes onduladas parecen glaseado y vecinos piden tenedor' },
    options: {
      opt_a: { label: 'Certificar lotes impresos asequibles', outcome: 'Casas baratas surgieron pronto; paletas protestaron.' },
      opt_b: { label: 'Respaldar aprendizajes de albañilería', outcome: 'Oficio secular y buen sueldo vivos; las listas siguieron.' },
    },
  },
  tech_clone_livestock: {
    title: 'Biobanco Propone Clonar Raza Rara',
    text: 'Cuidada por {heritageGuild}, una raza nativa mermó en {country}: clonar líneas ganaderas o blindar amplios pastos silvestres.',
    media: { state: 'Comité genético revisa dos rutas de conservación', market: 'Clínicas biogenéticas y ecoturismo entran al debate', tabloid: 'Pastores dudan cómo nombrar doce terneros fotocopiados' },
    options: {
      opt_a: { label: 'Preservar genética nativa con clonación', outcome: 'Rasgos raros repuntaron limpio; mayores añoran lo silvestre.' },
      opt_b: { label: 'Proteger corredores de pasto natural', outcome: 'Praderas enteras florecieron mientras el hato creció lento.' },
    },
  },
  tech_nanotech_coat: {
    title: 'Pintura Autocurativa Dobla Vida Vial',
    text: 'Arcos de {infraBottleneck}: ofrecieron nanopintura por lluvia a {country}; pintar puentes ya o estudiar escorrentía primero.',
    media: { state: 'Materiales evalúa durabilidad de nanopintura en puentes', market: 'Recubrimientos nano y mantenimiento vial ganan pujas', tabloid: 'Choferes piden spray igual para rayones de parachoques' },
    options: {
      opt_a: { label: 'Recubrir puentes clave de inmediato', outcome: 'Cayeron cierres y voló carga; ecólogos tomaron muestras.' },
      opt_b: { label: 'Medir primero impacto en suelos', outcome: 'Aval verde riguroso aplaudido; la vieja pintura aguantó.' },
    },
  },
  tech_terraform_dust: {
    title: 'Pacto Propone Niebla Salina Albedo',
    text: 'Persiste {climateStress} a fin de siglo y piden a {country} sumarse a ensayo frío: rociar bruma salina o restaurar turberas.',
    media: { state: 'Foro climático compara reflexión solar y turberas', market: 'Restauración de humedales y sensores captan fondos', tabloid: 'Astrónomos suspiran: cielo pálido manda citas al planetario' },
    options: {
      opt_a: { label: 'Unirse al ensayo alto de bruma salina', outcome: 'Datos punteros bajaron picos; escépticos recelan del cielo.' },
      opt_b: { label: 'Volcar fondos en restaurar turberas', outcome: 'Carbono seguro y grullas de vuelta a paso más sereno.' },
    },
  },
  wrd_collapse_panic: {
    title: 'Sátira Desata Fiebre por Papel',
    text: 'Pasillos de {marketHub} vaciaron papel al mediodía al tomar lectores de {country} una parodia por real: vídeo de almacén o tope.',
    media: { state: 'Comercio confirma abasto sobrado de papel doméstico', market: 'Papeleras y repartidores anotan breve pico de trabajo', tabloid: 'Una casa levanta sofá-fortaleza con trescientos rollos' },
    options: {
      opt_a: { label: 'Reírse y emitir almacenes llenos', outcome: 'La risa pinchó el pánico con confianza tras dos días de cola.' },
      opt_b: { label: 'Limitar compra a dos paquetes por casa', outcome: 'Estantes pulcros en horas; liberales pusieron ojos en blanco.' },
    },
  },
  wrd_interstellar_beacon: {
    title: 'Antena Capta Pulso Rítmico Lejano',
    text: 'Relés de {sciFiTwist}: un pulso radial exacto asombró a astrónomos de {country}; emitir música folclórica o silencio estricto.',
    media: { state: 'Observatorios verifican inusual señal periódica lejana', market: 'Se agotan telescopios caseros y clásicos de ciencia ficción', tabloid: 'Debaten si alienígenas pedirán bis de temas de {festival}' },
    options: {
      opt_a: { label: 'Responder con saludo musical folclórico', outcome: 'Gesto poético emocionó al mundo; defensa no pegó ojo.' },
      opt_b: { label: 'Mantener escucha silenciosa disciplinada', outcome: 'Defensa exhaló tranquila; poetas lamentaron callar.' },
    },
  },
  wrd_pandemic_cough: {
    title: 'Oleada de Estornudos Domina Charlas',
    text: 'Ecos en {transitMode}: estornudos inquietaron programas en {country}. Salud duda: enviar test caseros gratis o ampliar clínicas.',
    media: { state: 'Salud confirma repunte respiratorio estacional normal', market: 'Pruebas rápidas, pastillas e infusiones se mueven ágiles', tabloid: 'Carraspear en ascensor ya otorga metro extra al instante' },
    options: {
      opt_a: { label: 'Enviar test rápidos gratis a hogares', outcome: 'Control sereno sin pánico; carteros sacaron gemelos recios.' },
      opt_b: { label: 'Ampliar turnos nocturnos de clínica', outcome: 'Poca espera y detección pronta mejoraron la salud pública.' },
    },
  },
  wrd_other_roundabout: {
    title: 'Estrenan Glorieta de Triple Espiral',
    text: 'Justo en {infraBottleneck}, una rotonda triple mareó choferes en {country} dando tres vueltas: dejar el icono o cruce simple.',
    media: { state: 'Urbanismo recoge opiniones sobre el nudo en espiral', market: 'Cafés mirador y bombillas de intermitente venden más', tabloid: 'Taxista vuelve al punto inicial y recibe cinco estrellas' },
    options: {
      opt_a: { label: 'Conservar el icono con señal clara', outcome: 'Auge de postales y fotos aéreas; camiones ruedan despacio.' },
      opt_b: { label: 'Repavimentar un cruce recto normal', outcome: 'Viajes más rápidos al instante; arquitectos hacen velorio.' },
    },
  },
  wrd_cat_mayor_veto: {
    title: 'Gato Callejero Gana Voto de Balneario',
    text: 'Lejos de {civicLandmark}, un atigrado de lonja ganó voto escrito en {country}: banda honoraria o regla estricta de dos piernas.',
    media: { state: 'Junta electoral aclara que técnicos retienen la firma', market: 'Se triplican postales felinas y trenes de fin de semana', tabloid: 'El electo bosteza una vez aprobando siestas más largas' },
    options: {
      opt_a: { label: 'Otorgar banda de terciopelo honoraria', outcome: 'Sonrisas globales y hoteles llenos; juristas serios bufan.' },
      opt_b: { label: 'Aplicar la norma estricta bípeda', outcome: 'Estatuto pulcro y solemne; el gato se lamió una pata.' },
    },
  },
  wrd_meme_law_bill: {
    title: 'Jóvenes Piden Escudo Para Parodias',
    text: 'Remezclas de {mediaTrope} recibieron cartas legales en {country}: blindar excepción satírica o mantener licencias estrictas.',
    media: { state: 'Comité de autor oye posturas sobre sátira y adaptación', market: 'Catálogos clásicos y creadores indie dividen bandos', tabloid: 'Doce parodias nuevas cuelgan fuera antes del receso' },
    options: {
      opt_a: { label: 'Codificar escudo satírico sin lucro', outcome: 'Humor callejero en flor; grandes estudios fruncen ceño.' },
      opt_b: { label: 'Sostener licencias comerciales firmes', outcome: 'Regalías pulcras y en orden; los chistes van medio compás lento.' },
    },
  },
  wrd_time_zone_shift: {
    title: 'Proponen Correr el Reloj Media Hora',
    text: 'Mesas de {metroHub} pidieron a {country} mover el reloj treinta minutos hacia bolsas globales; hogares defienden el sol real.',
    media: { state: 'Ministerios analizan impacto de correr 30 minutos el huso', market: 'Cámaras celebran mayor solape con campanas globales', tabloid: 'Gallos avisan que seguirán cantando al alba verdadera' },
    options: {
      opt_a: { label: 'Correr 30 min hacia grandes mercados', outcome: 'Operadores cenan antes; padres caminan bostezando a oscuras.' },
      opt_b: { label: 'Mantener el reloj anclado al mediodía', outcome: 'Ritmo vital sano y barato; corredores usan reloj doble.' },
    },
  },
  wrd_ghost_city_film: {
    title: 'Barrio Vacío Busca Segunda Vida',
    text: 'Al lado de {transitCorridor}, torres nuevas dormían vacías en {country}: convertirlas en platós de cine o talleres gratis.',
    media: { state: 'Junta regional busca uso creativo para torres vacías', market: 'Productoras de cine y becas culturales visitan solares', tabloid: 'Directores aman calles donde persecuciones no hallan atasco' },
    options: {
      opt_a: { label: 'Transformar torres en estudios de cine', outcome: 'Rodajes y catering revivieron manzanas en pantallas globales.' },
      opt_b: { label: 'Ceder estudios sin renta a artistas', outcome: 'Música y lienzo llenaron pasillos, con retorno más pausado.' },
    },
  },
  wrd_bird_war_orchard: {
    title: 'Bandada Astuta Burla Espantapájaros',
    text: 'Huertos de {exportGood} perdieron fruta ante aves osadas en {country} que robaban sombreros: setos señuelo o cetreros.',
    media: { state: 'Agro fomenta medidas amables ante aves migratorias', market: 'Previsiones de fruta oscilan según rutas de migración', tabloid: 'Dos aves líderes almuerzan sobre el sombrero del muñeco' },
    options: {
      opt_a: { label: 'Plantar franjas señuelo de bayas', outcome: 'Bandadas saciadas dejaron la cosecha con aplauso verde.' },
      opt_b: { label: 'Contratar patrullas de cetrería', outcome: 'Cajas llenas bajo vuelos ágiles; clubes de aves suspiran.' },
    },
  },
  wrd_ufo_hearing_tape: {
    title: 'Retirado Muestra Vídeo Borroso',
    text: 'Bloque de {mediaTrope} repitió un clip granuloso de radar en {country}: desclasificar archivos aéreos o dar charlas de ciencia.',
    media: { state: 'Físicos atribuyen casi todo avistamiento a refracción', market: 'Guías astronómicas y cafés sci-fi doblan ventas de noche', tabloid: 'Con zoom 8x, lectores ven un globo metálico fugado' },
    options: {
      opt_a: { label: 'Desclasificar viejos registros aéreos', outcome: 'Transparencia aplaudida: cero ovnis, dos fallos graciosos.' },
      opt_b: { label: 'Patrocinar charlas de astrofísica', outcome: 'Subió cultura óptica rápido; foros de misterio se apagaron.' },
    },
  },
  wrd_ai_cult_shrine: {
    title: 'Cabina de Consejos Bot Forma Colas',
    text: 'Caseta de {youthTrend}: un bot imprimía consejos vitales en {country}. Dudan si registrarlo como club cultural o gravar propinas.',
    media: { state: 'Municipio revisa licencias para cabinas automáticas', market: 'Hardware interactivo y propinas digitales zumban ágiles', tabloid: 'Si renunciar el lunes, el bot dice: mira el alquiler primero' },
    options: {
      opt_a: { label: 'Registrarlo como club cultural lúdico', outcome: 'Jóvenes celebraron humor; mayores niegan ante pantallas.' },
      opt_b: { label: 'Gravar propinas como lectura comercial', outcome: 'Tesoro sonríe con cobros pulcros; ya emiten recibo QR.' },
    },
  },
  wrd_sleep_tax_curfew: {
    title: 'Insomnio Sacude Panel de Eficiencia',
    text: 'Luces de {metroHub} brillaban toda la noche al ligar estudios insomnio y caída en {country}: apagar neón o subsidiar cabinas siesta.',
    media: { state: 'Salud alerta por déficit de sueño y brillo nocturno', market: 'Cortinas opacas, manzanilla y cabinas siesta repuntan', tabloid: 'Lectores: el insomnio no es neón, es mirar {mediaTrope}' },
    options: {
      opt_a: { label: 'Apagar vallas neón de madrugada', outcome: 'Volvieron estrellas y bajó la luz; agencias fruncen ceño.' },
      opt_b: { label: 'Dar rebajas por cabinas de siesta', outcome: 'Adiós bostezos a las tres; fabricantes exportan con brío.' },
    },
  },
  wrd_emoji_script_form: {
    title: 'Aduana Prueba Tarjetas Con Iconos',
    text: 'Hojas de {bureaucracyProp} enredaban turistas en {country}, probando pictogramas: iconos universales o becar caligrafía.',
    media: { state: 'Fronteras prueban guías visuales para agilizar pasos', market: 'Facilidad turística y artes tradicionales ganan público', tabloid: 'Entienden manzana tachada, pero el chile parece dragón' },
    options: {
      opt_a: { label: 'Adoptar pictogramas en los puertos', outcome: 'Colas a la mitad entre aplausos; lingüistas suspiran leve.' },
      opt_b: { label: 'Mantener texto y apoyar caligrafía', outcome: 'Orgullo cultural vivo; traductores caminan kilómetros.' },
    },
  },
  wrd_museum_heist_replica: {
    title: 'Cambian Corona Réplica Por Pastel',
    text: 'Cerca de {civicLandmark}, un bromista cambió una réplica en {country} por tarta mientras la real dormía en bóveda: sensores o fiesta.',
    media: { state: 'Policía confirma que la pieza real sigue en bóveda', market: 'Alarmas y pastelerías locales disparan sus pedidos', tabloid: 'Una hormiga notó el glaseado antes que el guardia nocturno' },
    options: {
      opt_a: { label: 'Instalar alarmas infrarrojas nuevas', outcome: 'Seguridad hermética: suena incluso si cruza una polilla.' },
      opt_b: { label: 'Volver el lance un festival de misterio', outcome: 'Volaron entradas y tartas corona; curadores ocultan risa.' },
    },
  },
  wrd_weather_machine_rain: {
    title: 'Avión Ofrece Secar el Desfile',
    text: 'Antes de {festival}, prevén lluvia en {country}. Ofrecen sembrar nubes para calles secas o dejar intacta la lluvia de cuenca.',
    media: { state: 'Meteorólogos revisan reglas de modificación climática', market: 'Catering y vendedores de paraguas cruzan apuestas', tabloid: 'Pueblo vecino pide por fax no tirar agua sobre su ropa' },
    options: {
      opt_a: { label: 'Sembrar nubes para desfile seco', outcome: 'Cielo despejado y cajas llenas; hidrólogos toman notas.' },
      opt_b: { label: 'Dejar llover y repartir impermeables', outcome: 'Campos bebieron con aplauso verde; danzas chapotearon.' },
    },
  },
  wrd_robot_strike_cafe: {
    title: 'Bot Barista Imprime Nota de Huelga',
    text: 'Sirviendo {civicDrink}, un brazo robot en {country} imprimió pedir «baño de aceite dominical»: parchear código o carta lúdica.',
    media: { state: 'Parque tech aclara que fue broma interna de código', market: 'Repuntan soporte robótico y curiosos en cafetería', tabloid: 'Colas de una manzana solo para ver al brazo quieto' },
    options: {
      opt_a: { label: 'Parchear firmware y premiar técnicos', outcome: 'Servicio sedoso de vuelta; bromistas salieron temprano.' },
      opt_b: { label: 'Emitir carta irónica de cafetería', outcome: 'Media sonrisa global; juristas aclaran: cero pensión bot.' },
    },
  },
  wrd_moon_land_deed: {
    title: 'Títulos Lunares Arrasan en Tiendas',
    text: 'Moda en {youthTrend}: «parcelas lunares» doradas invadieron {country}. Dudan si gravarlas como souvenir o vetar engaños.',
    media: { state: 'Reguladores recuerdan que el espacio prohíbe escrituras', market: 'Imprentas de regalo anotan alegre alza estacional', tabloid: 'No pueden visitarla, pero celebran cero cuota vecinal' },
    options: {
      opt_a: { label: 'Rotular como broma y cobrar timbre', outcome: 'Tesoro sumó tasas limpias; juristas espaciales asintieron.' },
      opt_b: { label: 'Prohibir reclamos lunares engañosos', outcome: 'Más rigor y claridad; tiendas pasan a bautizar estrellas.' },
    },
  },
  wrd_vintage_vinyl_boom: {
    title: 'Casetes y Móviles de Tapa Vacían Áticos',
    text: 'Tiendas de {marketHub}: caseteras doblaron precio en {country} por moda sin pantallas; centros retro o reciclaje electrónico.',
    media: { state: 'Economía circular destaca afluencia en talleres analógicos', market: 'Correas vintage compiten con recicladores de metal', tabloid: 'Padres sacan móviles de hace veinte años y son geniales' },
    options: {
      opt_a: { label: 'Licenciar talleres vecinales retro', outcome: 'Veteranos reabren bancos felices; anuncios nuevos gruñen.' },
      opt_b: { label: 'Priorizar canje y reciclaje de metal', outcome: 'Récord limpio en metales finos; fans corren a liquidar.' },
    },
  },
  wrd_bunker_boom_luxury: {
    title: 'Magnates Excavan Búnkeres de Lujo',
    text: 'Rumores en {civicLandmark} revelaron refugios privados de lujo en {country}: recargo suntuario o exigir ala vecinal compartida.',
    media: { state: 'Urbanismo audita excavaciones y permisos en laderas', market: 'Impermeabilización y filtros de aire agotan agenda', tabloid: 'Planos incluyen cava de {civicDrink} y tapete de golf' },
    options: {
      opt_a: { label: 'Imponer fuerte recargo a búnkeres lujo', outcome: 'Entraron ingresos nítidos; vecinos preguntan por llaves.' },
      opt_b: { label: 'Exigir alas compartidas de refugio', outcome: 'Subió defensa civil y calma; magnates redibujan planos.' },
    },
  },
};

export default EVENT_SKELETONS_B;
