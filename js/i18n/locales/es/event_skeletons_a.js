/**
 * Culture choice event skeletons A (60 keys, es).
 * Short unique lead-ins place a distinctive culture slot inside the first 16 chars.
 * Neutral colon / bare-preposition framing avoids gender/number mismatches around {slot}.
 */
export const EVENT_SKELETONS_A = {
  dis_flood_levee: {
    title: 'Diques Ceden Bajo Crecida Alta',
    text: 'En {metroHub}, filtraciones y {climateStress} golpearon {country}. El gabinete sopesa comprar vegas esponja o alzar muros más altos.',
    media: { state: 'Mando hídrico vigila niveles de crecida día y noche', market: 'Cemento hidráulico y obras de humedal atraen pujas', tabloid: 'Patos declaran bancos inundados su nueva base de hidroaviones' },
    options: {
      opt_a: { label: 'Comprar vegas bajas para parques esponja', outcome: 'Humedales tragaron la punta de crecida; promotores miraron planos mojados.', originTitle: 'Parques esponja: {metroHub}' },
      opt_b: { label: 'Verter rápido muros de hormigón altos', outcome: 'Tiendas secas celebraron; los juncales de la otra orilla desaparecieron.', originTitle: 'Muros antiagua: {metroHub}' },
    },
  },
  dis_fire_brush: {
    title: 'Humo Seco Cubre Barrios Periféricos',
    text: 'Bajo {climateStress}, laderas secas ardieron en {country} cerca de {metroHub}: quemas controladas o fletar aviones cisterna.',
    media: { state: 'Autoridad forestal refuerza cautelas por humo estacional', market: 'Suben fletes de hidroaviones y primas de seguro maderero', tabloid: 'La ropa tendida en balcón gana gratis aroma a barbacoa' },
    options: {
      opt_a: { label: 'Ordenar quemas controladas de maleza', outcome: 'Bajó fuerte la carga seca; mayores rezongaron de combatir fuego con fuego.', originTitle: 'Mandato de quema controlada' },
      opt_b: { label: 'Fletar flotas aéreas de agua pesadas', outcome: 'Descargas rasantes lucieron en TV; Hacienda tomó antiácidos en silencio.' },
    },
  },
  dis_other_mudslide: {
    title: 'Deslave Corta Enlace de Montaña',
    text: 'Sobre {transitCorridor}, taludes blandos aislaron pueblos de {country}. Ingenieros debaten reubicar aldeas o anclar mallas de acero.',
    media: { state: 'Cuadrillas despejan rocas para reabrir ruta esencial', market: 'Pernos de anclaje y estudios de ladera ganan pedidos', tabloid: 'Cabras cruzan el deslave para revisar una cola de cinco km' },
    options: {
      opt_a: { label: 'Financiar traslado a valles seguros', outcome: 'El riesgo cayó para siempre; jubilados bajaron hasta sus molinos.', originTitle: 'Traslado vial: {transitCorridor}' },
      opt_b: { label: 'Anclar redes metálicas en las laderas', outcome: 'Callejas ancestrales siguieron ahí; inspectores cuentan pernos cada lluvia.' },
    },
  },
  dis_quake_code: {
    title: 'Auditoría Sísmica Señala Bloques Frágiles',
    text: 'En {civicLandmark}, revisión vía {bureaucracyProp} marcó viejos edificios en {country}: exigir refuerzos o dar bonos de seguro.',
    media: { state: 'Vivienda revisa solidez estructural en bloques veteranos', market: 'Suben ingenierías de refuerzo; aseguradoras toman cautela', tabloid: 'Oficinistas colocan cascos junto a tazas de {civicDrink}' },
    options: {
      opt_a: { label: 'Exigir refuerzos con ayuda parcial', outcome: 'Andamios sonaron todo el año hasta dejar quietas las tazas de té.', originTitle: 'Refuerzo sísmico: {civicLandmark}' },
      opt_b: { label: 'Repartir bonos de seguro antisísmico', outcome: 'Constructoras respiraron con ventas vivas; inquilinos miran techos.' },
    },
  },
  dis_heatwave_siesta: {
    title: 'Ola de Calor Ablanda el Asfalto',
    text: 'En {marketHub}, el suelo cedió con {climateStress} apretando redes en {country}: pausa obligatoria al mediodía o plantas pico al tope.',
    media: { state: 'Meteorología pide evitar el sol en horas centrales', market: 'Sube fuel de respaldo y el comercio migra al anochecer', tabloid: 'Puestos piden declarar {civicDrink} equipo oficial de seguridad' },
    options: {
      opt_a: { label: 'Decretar pausa laboral al mediodía', outcome: 'Siestas sin culpa alegraron calles; jefes miraron cajas planas.' },
      opt_b: { label: 'Exprimir centrales de reserva al máximo', outcome: 'Tiendas heladas y telares en marcha; humos y facturas subieron juntos.' },
    },
  },
  dis_volcano_ash: {
    title: 'Ceniza Volcánica Frena Carga Aérea',
    text: 'Lotes de {exportGood} se apilaron en pista al cerrar cielos de {country} por ceniza: desvío terrestre o primas aéreas de riesgo.',
    media: { state: 'Aviación sigue de cerca la dispersión alta de ceniza', market: 'Suben fletes por tierra mientras aerolíneas pausan vuelos', tabloid: 'Varados arman club gastronómico en torno a {foodRitual}' },
    options: {
      opt_a: { label: 'Desviar carga vía {transitCorridor}', outcome: 'Vagones y camiones salvaron pedidos y bajaron algo las emisiones.' },
      opt_b: { label: 'Pagar bonos de rodeo a aerolíneas', outcome: 'Entregas urgentes llegaron a hora, seguidas de caras limpiezas de motor.' },
    },
  },
  dis_blizzard_salt: {
    title: 'Helada Profunda Detiene Convoyes',
    text: 'En {infraBottleneck}, nieve hasta la rodilla trabó carga en {country}: quemar reservas térmicas o decretar semana blanca pagada.',
    media: { state: 'Quitanieves y depósitos activan protocolos invernales', market: 'Combustible térmico spot sube ante frío prolongado', tabloid: 'Vecinos con {civicDrink} puntúan derrapes de quitanieves' },
    options: {
      opt_a: { label: 'Quemar fuel de reserva para abrir vías', outcome: 'Arterias despejadas y producción firme; ecólogos miran montes de sal.' },
      opt_b: { label: 'Decretar semana cívica pagada por nieve', outcome: 'Muñecos torcidos llenaron aceras; el flete trimestral se congeló.' },
    },
  },
  dis_gridout_battery: {
    title: 'Apagones Rotativos en Barrios Externos',
    text: 'Al caer {energySource} al anochecer, barrios de {country} quedaron a oscuras: microrredes de baterías o turnos fabriles de noche.',
    media: { state: 'Despacho eléctrico equilibra picos entre ramales', market: 'Integradores de baterías y respaldo reciben fuertes consultas', tabloid: 'Vuelve {foodRitual} a luz de vela y nadie mira una pantalla' },
    options: {
      opt_a: { label: 'Instalar microrredes vecinales de batería', outcome: 'Cortes pasaron a anécdota; ingenieros llamaron arte a subestaciones.', originTitle: 'Microrredes vecinales batería' },
      opt_b: { label: 'Mover fábricas pesadas a turno nocturno', outcome: 'Tesoro holgado mientras capataces vaciaban jarras de {civicDrink}.' },
    },
  },
  dis_smog_plate: {
    title: 'Inversión Invernal Atrapa Esmog Denso',
    text: 'Rutas de {transitMode}: bruma espesa borró la vista en {country}. El gabinete debate matrículas alternas o filtros caseros gratis.',
    media: { state: 'Ambiente emite avisos serenos por inversión invernal', market: 'Se duplican ventas de purificadores y cartuchos de filtro', tabloid: 'Presentadores miden visibilidad por la ventana en largos de brazo' },
    options: {
      opt_a: { label: 'Imponer restricción por matrícula alterna', outcome: 'Cielo azul en tres días; chats de conductores rugieron tres semanas.' },
      opt_b: { label: 'Repartir filtros de aire gratis a hogares', outcome: 'El tráfico siguió intacto mientras filtros ennegrecían como tinta.' },
    },
  },
  dis_sinkhole_plaza: {
    title: 'Socavón Céntrico Traga Parada Vial',
    text: 'Paradas de {transitMode}: un socavón partió la calzada en {country}. Culpan al bombeo: frenar pozos o rellenar con hormigón rápido.',
    media: { state: 'Emergencias acordonó el hundimiento sin heridos', market: 'Crecen pedidos de sonar de subsuelo y fraguado rápido', tabloid: 'Peatones bautizan el hoyo y hacen cola para selfi recuerdo' },
    options: {
      opt_a: { label: 'Congelar extracción profunda de acuífero', outcome: 'El suelo asentó despacio; plantas sedientas recalcularon recibos.', originTitle: 'Freno al bombeo subterráneo' },
      opt_b: { label: 'Rellenar el cráter con hormigón exprés', outcome: 'El lunes rodó sin retrasos; geólogos dejaron una nota muy cortés.' },
    },
  },
  dis_acidrain_stack: {
    title: 'Lluvia Ácida Pica Estatuas Antiguas',
    text: 'Desde {heritageGuild}, llevaron lascas dañadas a la cámara de {country}: exigir filtros a fundiciones o sellar estatuas con resina.',
    media: { state: 'Patrimonio e industria dialogan sobre emisiones ácidas', market: 'Suben filtros de chimenea y ceden fundiciones veteranas', tabloid: 'La resina dejó estatuas centenarias brillando como juguetes' },
    options: {
      opt_a: { label: 'Exigir lavadores de gas en chimeneas', outcome: 'La lluvia suavizó; talladores sonrieron y fundiciones apretaron margen.' },
      opt_b: { label: 'Cubrir monumentos con resina clara', outcome: 'Hornos no pararon un turno; restauradores barnizaron suspirando.' },
    },
  },
  dis_asteroid_drill: {
    title: 'Roca Cercana Aviva Debate Preventivo',
    text: 'Antes de {sciFiTwist}, observatorios vieron leve riesgo orbital sobre {country}: antena conjunta de desvío o silos de grano.',
    media: { state: 'Astrónomos subrayan que el riesgo sigue siendo mínimo', market: 'Despiertan antenas espaciales y acciones de silos secos', tabloid: 'En {mediaTrope} apuestan que la roca iría directo a Hacienda' },
    options: {
      opt_a: { label: 'Cofinanciar radar global de desvío', outcome: 'Subió prestigio científico; votantes preguntan si mejora la señal móvil.' },
      opt_b: { label: 'Llenar silos urbanos subterráneos', outcome: 'Nervios calmos en despensas; astrónomos guardaron sus diapositivas.' },
    },
  },
  econ_crash_bailout: {
    title: 'Banco Regional Tiembla por Rumores',
    text: 'Sector {flagshipIndustry}: la liquidez heló y brotaron colas en {country}. Banca central duda: cubrir solo ahorristas o también bonos.',
    media: { state: 'Supervisores afirman que los colchones bancarios son firmes', market: 'Se abren diferenciales bancarios y suben activos refugio', tabloid: 'La cola lleva taburetes, {civicDrink} y consejos bursátiles' },
    options: {
      opt_a: { label: 'Garantizar depósitos y soltar bonistas', outcome: 'Tendajones aplaudieron; mesas de deuda cancelaron su cena de gala.' },
      opt_b: { label: 'Recapitalizar todo con deuda pública', outcome: 'Pánico interbancario disuelto al mediodía; libros de deuda más altos.' },
    },
  },
  econ_inflation_basket: {
    title: 'Canasta Básica Sube Mes Tras Mes',
    text: 'Insumos de {foodRitual} subieron sin pausa en {country}. Hacienda sugiere topar básicos; el banco central apunta a los tipos.',
    media: { state: 'Estadística publica alza trimestral de la cesta hogar', market: 'Tiemblan súper y deuda soberana ante avisos de política', tabloid: 'Vieron a {satireTitle} abrir un sándwich frío traído de casa' },
    options: {
      opt_a: { label: 'Topar precios básicos con reembolsos', outcome: 'Mesas respiraron al punto, pero estantes vacíos ganaron al camión.', originTitle: 'Tope a precios básicos' },
      opt_b: { label: 'Subir tipos de referencia del banco', outcome: 'La inflación cedió puntual; hipotecados miraron alertas en silencio.', originTitle: 'Alza de tipos centrales' },
    },
  },
  econ_boom_windfall: {
    title: 'Boom Exportador Engorda las Arcas',
    text: 'Envíos de {exportGood} dejaron superávit sorpresa en {country}. Diputados debaten amortizar deuda o girar cheque ciudadano.',
    media: { state: 'Balanza comercial e ingresos baten las metas anuales', market: 'Mejora nota soberana; comercios miran posible consumo', tabloid: 'Familias ya gastaron tres veces el cheque imaginario al almorzar' },
    options: {
      opt_a: { label: 'Amortizar deuda soberana costosa', outcome: 'Analistas asintieron cálidos; hogares hallaron la virtud algo abstracta.' },
      opt_b: { label: 'Enviar cheque dividendo único', outcome: 'Multitudes llenaron {marketHub} al ocaso; economistas murmuraron.' },
    },
  },
  econ_other_guild: {
    title: 'Cooperativas Frente a Hipermercados',
    text: 'Gremio {heritageGuild}: comercios pidieron amparo a {country} ante megatiendas. Comercio sopesa bajar tasas o abrir hipermercados.',
    media: { state: 'Comercio estudia equilibrio entre tiendas y cadenas', market: 'Grandes superficies aguardan claridad de zonificación', tabloid: 'Panaderos juran asedio de muestras gratis si abre un súper' },
    options: {
      opt_a: { label: 'Recortar tasas a tiendas de barrio', outcome: 'El calor vecinal resistió intacto; cazadores de ofertas suspiraron.' },
      opt_b: { label: 'Abrir paso a grandes hipermercados', outcome: 'Impuestos y turnos subieron; rótulos antiguos pasaron a museos.' },
    },
  },
  econ_debt_bond: {
    title: 'Rentabilidades Altas Aprietan al Tesoro',
    text: 'Pantallas de {metroHub}: subió el coste de deuda de {country}. Finanzas propone bonos a la diáspora o ceder peajes viales.',
    media: { state: 'Tesoro presenta plan diverso de vencimientos de obra', market: 'Concesiones viales atraen fondos globales de infra', tabloid: 'Conductores memorizan atajos antes de repintar cabinas' },
    options: {
      opt_a: { label: 'Emitir bonos minoristas a la diáspora', outcome: 'Suscripción patriótica plena, dejando cupones anotados a futuro.' },
      opt_b: { label: 'Arrendar concesiones de peaje estatal', outcome: 'Entró caja al instante; viajeros fulminaron los nuevos carteles.' },
    },
  },
  econ_tradewar_quota: {
    title: 'Aduana Ajena Frena Envíos Locales',
    text: 'Cajas de {exportGood} encallaron en inspecciones externas inquietando a {country}: cuotas espejo o ferias exprés de clientes.',
    media: { state: 'Enviados plantean queja formal por demoras abruptas', market: 'Fábricas exportadoras buscan carteras más diversificadas', tabloid: 'Gatos portuarios casi adoptan cajas de muestra como cama' },
    options: {
      opt_a: { label: 'Imponer cuotas espejo en respuesta', outcome: 'Aplauso local por aranceles mientras ambos muelles callaron.' },
      opt_b: { label: 'Montar ferias rápidas para otros socios', outcome: 'Contratos prueba aliviaron el golpe; halcones lo vieron muy tibio.' },
    },
  },
  econ_chips_fab: {
    title: 'Llega Oferta de Empaquetado de Chips',
    text: 'Impulso de {flagshipIndustry}: un consorcio invitó a {country} a subvencionar sala limpia propia o sumarse a red abierta de diseño.',
    media: { state: 'Industria evalúa propuestas de alta microelectrónica', market: 'Polígonos y proveedores de silicio repuntan con fuerza', tabloid: 'Folletos dicen que el agua local casi sirve para lavar obleas' },
    options: {
      opt_a: { label: 'Subvencionar sala limpia nacional', outcome: 'Naves sin polvo surgieron rápido; Tesoro y red eléctrica adelgazaron.', originTitle: 'Sala limpia nacional de chips' },
      opt_b: { label: 'Unirse a consorcio abierto de diseño', outcome: 'Ingenieros entraron en labs punteros; nostálgicos pidieron techos fabriles.' },
    },
  },
  econ_housing_zoning: {
    title: 'Alquileres Expulsan a Jóvenes del Centro',
    text: 'Alrededor de {youthTrend}, rentas superaron sueldos iniciales en {country}: densificar ejes viales o topar hipoteca inicial.',
    media: { state: 'Urbanismo revisa planes de acceso para jóvenes activos', market: 'Constructoras de corredor y banca siguen el voto urbano', tabloid: 'Anuncios cobran extra por ver una teja de {civicLandmark}' },
    options: {
      opt_a: { label: 'Densificar suelo junto a {transitMode}', outcome: 'Brotaron pisos rápido; vecinos riñeron por la sombra todo el verano.', originTitle: 'Densificación en eje vial' },
      opt_b: { label: 'Topar interés de primera hipoteca', outcome: 'Compradores brindaron con llaves; Tesoro y bancos torcieron gesto.' },
    },
  },
  econ_tax_digital: {
    title: 'Apps Globales Facturan en el Exterior',
    text: 'Servicios de {youthTrend} cobraron fuerte en {country} declarando impuestos mínimos: tasa digital local o créditos de I+D.',
    media: { state: 'Hacienda actualiza guía sobre comercio digital externo', market: 'Firmas globales de software vigilan borradores fiscales', tabloid: 'Contables ríen: servidores viven en nubes, recibos en cayos' },
    options: {
      opt_a: { label: 'Crear impuesto local a ventas digitales', outcome: 'Entró caja rápido mientras cuotas sumaron dos discretas monedas.' },
      opt_b: { label: 'Canjear créditos I+D por oficinas locales', outcome: 'Abrieron centros de ingeniería contratando jóvenes, con menos cobro hoy.' },
    },
  },
  econ_crypto_sandbox: {
    title: 'Cajeros de Tokens Llenan Esquinas',
    text: 'Frente a {marketHub}, kioscos parpadeantes de criptos brotaron en {country}: entorno regulado con licencia o veto sin respaldo.',
    media: { state: 'Banco central advierte sobre cabinas de tokens sin aval', market: 'Fintech de pagos reguladas divergen ante posibles licencias', tabloid: 'Tenderos sonríen al logo cripto, pero dan cambio en papel' },
    options: {
      opt_a: { label: 'Abrir entorno regulado con licencias', outcome: 'Fundadores celebraron audacia; control vigila alertas a las 3 a.m.' },
      opt_b: { label: 'Prohibir carteras minoristas sin respaldo', outcome: 'Ahorristas evitaron sustos; foros tech sacaron disco sarcástico.' },
    },
  },
  econ_strike_rail: {
    title: 'Choferes Piden Turnos de Cuatro Días',
    text: 'Cocheras de {transitMode}: piquetes ordenados pararon viajes en {country} pidiendo jornada menor; alza gradual o lanzaderas privadas.',
    media: { state: 'Mediadores convocan mesa sobre turnos de transporte', market: 'Coche compartido y talleres de bici disparan demanda', tabloid: 'Viajeros culpan alegres al paro por dos tazas extra de {civicDrink}' },
    options: {
      opt_a: { label: 'Dar alzas graduales y turnos flexibles', outcome: 'Ruedas giraron con sonrisas y un subsidio vial algo más rollizo.' },
      opt_b: { label: 'Licenciar lanzaderas privadas alternas', outcome: 'Furgonetas curiosas cubrieron rutas entre megáfonos hasta el ocaso.' },
    },
  },
  econ_tariff_wto: {
    title: 'Rebajas Arancelarias Retan Viejas Plantas',
    text: 'Dueños de {flagshipIndustry} llenaron escaleras al bajar aranceles en {country}: cumplir calendario o activar pausa temporal.',
    media: { state: 'Comercio revisa hitos de rebaja arancelaria multilateral', market: 'Bajan bienes importados mientras plantas clásicas rezagan', tabloid: 'Al bajar galletas rivales, las latas locales agrandaron logo' },
    options: {
      opt_a: { label: 'Mantener rebajas pactadas en calendario', outcome: 'Más oferta y buena fama global; telares viejos se reconvirtieron.' },
      opt_b: { label: 'Invocar pausa temporal de salvaguarda', outcome: 'Fábricas tomaron aire; enviados ajustaron gafas en silencio.' },
    },
  },
  econ_pension_cliff: {
    title: 'Cohorte Plateada Aprieta Pensiones',
    text: 'Cada {festival}, la fila jubilada crece más en {country}. Actuarios piden indexar edad a vida o destinar rentas de bono verde.',
    media: { state: 'Informe actuarial aviva debate entre generaciones', market: 'Papel soberano verde a largo plazo capta demanda firme', tabloid: 'Becarios juran jubilarse justo al abordar {sciFiTwist}' },
    options: {
      opt_a: { label: 'Indexar jubilación a esperanza de vida', outcome: 'Balances en verde; quejas en cocina hervirían tres teteras.', originTitle: 'Jubilación indexada a vida' },
      opt_b: { label: 'Asignar rentas verdes al fondo pensional', outcome: 'Padres y jóvenes aplaudieron; Hacienda buscó fondos viales.' },
    },
  },
  pol_parliament_filibuster: {
    title: 'Presupuesto Encalla en Debate Eterno',
    text: 'Dentro de {civicLandmark}, opositores leyeron recetas treinta horas en {country}: limitar tiempos o sumar enmiendas rivales.',
    media: { state: 'Legisladores siguen largo escrutinio del presupuesto anual', market: 'Contratistas pausan gastos a la espera de votación', tabloid: 'Rugieron estómagos taquígrafos en el bloque de {foodRitual}' },
    options: {
      opt_a: {
        label: 'Gastar capital político para topar debate',
        outcome: 'El mazo cayó antes de medianoche entre golpes de pupitre.',
        fallbackOutcome: 'Sin votos para cierre, la sesión siguió al alba en pacto tímido.',
      },
      opt_b: { label: 'Incluir anexos locales de la oposición', outcome: 'Todos sonrieron en la foto; doce viaductos entraron en página 90.' },
    },
  },
  pol_protest_plaza: {
    title: 'Estudiantes Acampan por Alza de Tarifa',
    text: 'Ante {civicLandmark}, carpas juveniles cuestionaron tarifas de {transitMode} en {country}: foro televisado o parque alterno.',
    media: { state: 'Líderes llaman a diálogo constructivo sobre tarifas', market: 'El tráfico peatonal céntrico desvía ligeramente', tabloid: 'Campistas ponen termo de {civicDrink} junto a mesas de estudio' },
    options: {
      opt_a: { label: 'Realizar foro público televisado', outcome: 'Clips virales, tarifa algo menor y aplauso de grupos civiles.' },
      opt_b: { label: 'Mover marchas a un parque designado', outcome: 'Baldosas pulcras al alba; diarios campus sacaron viñetas duras.' },
    },
  },
  pol_scandal_invoice: {
    title: 'Factura de Gala Desata Memes',
    text: 'De {bureaucracyProp} cayó un recibo manchado volviendo chiste las cenas en {country}: abrir libros o zanjar vía intermediario.',
    media: { state: 'Auditoría confirma revisión de vales de hospitalidad', market: 'Se enfrían reservas de banquetes cerca de ministerios', tabloid: 'En {mediaTrope} premian con tenedor de oro a {foodRitual}' },
    options: {
      opt_a: { label: 'Publicar todas las facturas para auditoría', outcome: 'Dos asesores dimitieron; sonrojo breve y más confianza pública.' },
      opt_b: {
        label: 'Reembolsar y acallar vía intermediario',
        outcome: 'El rumor cedió el viernes, dejando un auditor con ceja alzada.',
        fallbackOutcome: 'Sin fondos discretos, el domingo imprimieron cada recibo a color.',
      },
    },
  },
  pol_other_holiday: {
    title: 'Cámara Estudia Nuevo Feriado Cívico',
    text: 'Tras {festival}, diputados propusieron sumar un día cívico en {country}: festivo pagado pleno o jornada nacional de voluntariado.',
    media: { state: 'Parlamento abre consulta sobre ajustes del calendario', market: 'Turismo celebra; jefes de planta piden cautela', tabloid: 'Encuestas: votantes honran cualquier ladrillo si deja dormir' },
    options: {
      opt_a: { label: 'Declarar festivo cívico pagado completo', outcome: 'Volaron billetes y carne de picnic; plantas sonrieron resignadas.' },
      opt_b: { label: 'Fijar día comunitario de voluntariado', outcome: 'Parques ganaron árboles y bancos limpios; dormilones suspiraron.' },
    },
  },
  pol_election_audit: {
    title: 'Recuento Ajustado Divide Distritos',
    text: 'Pilas de {bureaucracyProp} llenaron salas de {country} tras empate técnico: publicar actas en papel o comprar urnas digitales.',
    media: { state: 'Junta electoral sigue protocolo legal de recuento', market: 'Proveedores TI cívicos e imprentas ganan atención', tabloid: 'Escrutadores vacían tres urnas de {civicDrink} contando ovejas' },
    options: {
      opt_a: { label: 'Publicar trazabilidad íntegra en papel', outcome: 'Llegó dos días tarde, pero ni perdedores presentaron queja.' },
      opt_b: { label: 'Adoptar rápido cabinas digitales selladas', outcome: 'Actas exprés; mayores insistieron en que el papel da más calma.' },
    },
  },
  pol_coup_rumor: {
    title: 'Ejercicios Nocturnos Desatan Susurros',
    text: 'Hilos de {mediaTrope} especularon sobre cuarteles encendidos en {country}: rotar altos mandos antes o subir vivienda militar.',
    media: { state: 'Defensa aclara que fueron maniobras nocturnas de rutina', market: 'La moneda cedió breve antes de recuperarse por la tarde', tabloid: 'Eran estufas nuevas de cocina, pero foros escribieron saga' },
    options: {
      opt_a: {
        label: 'Rotar pronto a jefes de guarnición',
        outcome: 'Mando civil firme mientras salientes saludaron muy tiesos.',
        fallbackOutcome: 'Órdenes lentas alargaron rumores ociosos dos semanas extra.',
      },
      opt_b: { label: 'Subir paga familiar y vivienda en cuartel', outcome: 'Moral disparada en bases; diputados civiles miraron la factura.' },
    },
  },
  pol_referendum_clock: {
    title: 'Fin al Cambio de Hora Logra Firmas',
    text: 'Entre {civicDrink}, madrugadores juntaron firmas para dejar fijo el reloj en {country}: plebiscito vinculante o panel técnico.',
    media: { state: 'Petición de horario estándar supera control de firmas', market: 'Ferrocarriles y red modelan relojes permanentes', tabloid: 'Solo ganan viejos microondas, en hora cada seis meses' },
    options: {
      opt_a: { label: 'Convocar plebiscito nacional vinculante', outcome: 'Superó elecciones locales; nada une más que una hora de sueño.' },
      opt_b: { label: 'Dejar que un panel técnico fije el huso', outcome: 'Gráficas pulcras; votantes dudan que expertos tomen bus al alba.' },
    },
  },
  pol_census_paper: {
    title: 'Censo Decenal Queda Bajo Meta',
    text: 'Media remesa de {bureaucracyProp} seguía sin volver en {country}. Estadística duda: encuestadores locales o cruzar padrón fiscal.',
    media: { state: 'Oficina censal pide entregar formularios antes del cierre', market: 'Personal temporal y herramientas cívicas elevan presupuesto', tabloid: 'Censadores suman doce tés gratis y tres celestinas espontáneas' },
    options: {
      opt_a: { label: 'Contratar censadores puerta a puerta', outcome: 'Datos cálidos y empleo local, junto a recias cuentas de zapatero.' },
      opt_b: { label: 'Cruzar registros fiscales y civiles', outcome: 'Rápido y barato; juristas de privacidad acamparon con códigos.' },
    },
  },
  pol_constitution_term: {
    title: 'Comisión Revisa Contrapesos del Poder',
    text: 'Juristas en {civicLandmark} entregaron informe a {country}: ampliar control del senado o agilizar decretos de gabinete.',
    media: { state: 'Comisión entrega estudio constitucional no vinculante', market: 'Mesas externas miden previsibilidad política a largo plazo', tabloid: 'Debates en casa derivan al veto sobre el mando del televisor' },
    options: {
      opt_a: { label: 'Reforzar control de la cámara alta', outcome: 'Brilló el Estado de derecho; leyes urgentes avanzaron corteses.' },
      opt_b: { label: 'Agilizar facultad de decreto ministerial', outcome: 'Permisos volaron en verde; catedráticos escribieron diez páginas.' },
    },
  },
  pol_bureaucracy_portal: {
    title: 'Sellos Comen Media Jornada Laboral',
    text: 'Tramitar {bureaucracyProp} exigía siete sellos en {country}, agotando comercios: portal digital único o ventanillas nocturnas.',
    media: { state: 'Función pública revisa esperas en licencias comerciales', market: 'Contratistas gov-tech preparan ofertas de portal único', tabloid: 'La fila elige en broma su propio {satireTitle} honorario' },
    options: {
      opt_a: { label: 'Lanzar portal digital de clave única', outcome: 'Permisos en tres minutos; retirados lustran viejos tampones.' },
      opt_b: { label: 'Abrir ventanillas en tardes y festivos', outcome: 'Mayores celebraron trato humano; tinta roja batió récord.' },
    },
  },
  pol_lobby_register: {
    title: 'Gremios Redactan Borrador de Ley',
    text: 'Líderes de {flagshipIndustry} pasaron cláusulas adoptadas coma por coma en {country}: registro público de citas o mesas mixtas.',
    media: { state: 'Comité ético sopesa marcos de transparencia sectorial', market: 'Equipos legales vigilan borradores de divulgación', tabloid: 'Reporteros notan que lo único original de la ley fue la fecha' },
    options: {
      opt_a: { label: 'Exigir registro público de reuniones', outcome: 'Luz en pasillos y aplauso cívico; tés sectoriales se vaciaron.' },
      opt_b: { label: 'Crear juntas asesoras mixtas formales', outcome: 'Textos ágiles animaron inversión; veedores pulieron sus lupas.' },
    },
  },
  pol_media_broadcaster: {
    title: 'Canal Público Pierde Público Joven',
    text: 'Clips de {mediaTrope} alejaron jóvenes de la TV estatal de {country}: becar medios locales indie o abrir publicidad en el canal.',
    media: { state: 'Radiotelevisión pública revisa estrategia multiplataforma', market: 'Anunciantes revalúan franjas nocturnas tradicionales', tabloid: 'Presentadores lucen sudadera con tono de alerta ciclónica' },
    options: {
      opt_a: { label: 'Financiar redacciones locales indie', outcome: 'Prosperaron exclusivas cívicas, sonrojando a veces al gabinete.' },
      opt_b: { label: 'Autorizar anuncios en la TV pública', outcome: 'Déficit borrado pronto; boletines saltan directo a jabones.' },
    },
  },
  pol_court_backlog: {
    title: 'Juicios Mercantiles Duran Tres Años',
    text: 'Fardos de {bureaucracyProp} atascaron juzgados en {country} durante tres años: paneles de mediación o corte digital menor.',
    media: { state: 'Poder judicial presenta plan contra atraso de causas', market: 'Contratos más ágiles animan a pequeños prestamistas', tabloid: 'Dos rivales de letrero ya se dan regalos cada {festival}' },
    options: {
      opt_a: { label: 'Ampliar mesas cívicas de mediación', outcome: 'Casos resueltos antes de enfriarse {civicDrink}, en plena calma.' },
      opt_b: { label: 'Abrir juzgado digital de menor cuantía', outcome: 'El atasco cedió rápido; amantes del estrado extrañaron drama.' },
    },
  },
  pol_union_gig: {
    title: 'Repartidores Crean Gremios Urbanos',
    text: 'Junto a {marketHub}, repartidores de {country} pidieron reglas estables: negociación colectiva formal o cuentas portables de ahorro.',
    media: { state: 'Trabajo consulta a plataformas y mensajeros por garantías', market: 'Márgenes de reparto reaccionan a propuestas laborales', tabloid: 'Delegados aún colaron dos entregas de {foodRitual} en receso' },
    options: {
      opt_a: { label: 'Reconocer negociación colectiva formal', outcome: 'Pasaron piso salarial y bono lluvia; apps subieron leve su tarifa.' },
      opt_b: { label: 'Dotar cuentas portables de ahorro', outcome: 'Turnos ágiles y limpios; sindicatos pidieron mayor firmeza.' },
    },
  },
  pol_decentral_mayor: {
    title: 'Alcaldes Piden Mayor Tajada de IVA',
    text: 'Alcaldes de {metroHub} pidieron a {country} retener más IVA local: cesión fiscal municipal o fondo nacional de compensación.',
    media: { state: 'Cumbre debate la fórmula nacional de reparto fiscal', market: 'Divergen bonos de grandes urbes y municipios rurales', tabloid: 'Alcaldes ricos y rurales pulsan calculadoras en el café' },
    options: {
      opt_a: { label: 'Ceder mayor cuota municipal de IVA', outcome: 'Metrópolis aceleraron obras; pueblos enviaron telegramas secos.' },
      opt_b: { label: 'Nutrir un fondo común de compensación', outcome: 'Regiones abrieron clínicas; grandes alcaldes suspiraron.' },
    },
  },
  pol_amnesty_fines: {
    title: 'Viejas Multas Acumulan Polvo',
    text: 'Multas de {transitMode} impagas crecieron en {country} hasta costar más el correo: amnistía única o horas en parques.',
    media: { state: 'Tesoros locales estudian depurar multas menores antiguas', market: 'Correos certificadores ajustan previsiones por limpieza', tabloid: 'La multa más vieja nació antes que el nieto del infractor' },
    options: {
      opt_a: { label: 'Conceder amnistía única de multas leves', outcome: 'Expedientes borrados entre vítores; puntuales cruzaron brazos.' },
      opt_b: { label: 'Canjear multas por cuidado de parques', outcome: 'Parterres como jardines reales; oficinistas con agujetas.' },
    },
  },
  pol_surveillance_cam: {
    title: 'Proveedor Ofrece Lectura Facial Vial',
    text: 'Pórticos de {infraBottleneck}: firmas ofrecieron software facial a {country}. Interior duda: rechazar biometría o acotar a nodos.',
    media: { state: 'Comisión revisa normas de privacidad en cámaras viales', market: 'Empresas de analítica siguen reglas de compra municipal', tabloid: 'Vecinos miran si máscaras de {festival} violan el paso cebra' },
    options: {
      opt_a: { label: 'Rechazar módulos biométricos faciales', outcome: 'Elogios dentro y fuera; detectives vuelven al viejo patrullaje.' },
      opt_b: { label: 'Limitar lectura a grandes terminales', outcome: 'Carteristas huyeron pronto; columnistas lanzaron tres críticas.' },
    },
  },
  pol_monarchy_heritage: {
    title: 'Ala Histórica Requiere Nuevo Techo',
    text: 'Junto a {civicLandmark}, un ala ceremonial goteaba en {country}: restauración solemne plena o museo público de historia.',
    media: { state: 'Abren consulta sobre reforma del ala palaciega antigua', market: 'Repuntan oficios históricos y entradas culturales', tabloid: 'Ambos bandos pactan: el gato naranja conserva plaza vitalicia' },
    options: {
      opt_a: { label: 'Restaurar la sede ceremonial íntegra', outcome: 'Enviados admiraron tejas; {heritageGuild} sacó pecho orgulloso.' },
      opt_b: { label: 'Abrir el ala como museo público', outcome: 'Escolares llenaron salas y tienda; puristas extrañaron silencio.' },
    },
  },
  pol_coalition_cabinet: {
    title: 'Socio Menor Amenaza Con Salir',
    text: 'Pasillos de {civicLandmark}: socio menor amenazó dejar el pacto de {country} por ecología; ceder cartera verde o minoría austera.',
    media: { state: 'Líderes de coalición negocian carteras a puerta cerrada', market: 'Bonos locales cotizan cautos ante diálogo parlamentario', tabloid: 'Portavoces beben cuatro {civicDrink} comparando esto con gatos' },
    options: {
      opt_a: { label: 'Entregar la cartera de medio ambiente', outcome: 'El pacto siguió y avanzó agenda verde; lobbies mudaron sillas.' },
      opt_b: { label: 'Gobernar en minoría con gasto austero', outcome: 'Empresas aplaudieron rigor; cada viernes hubo voto de infarto.' },
    },
  },
  pol_whistle_shield: {
    title: 'Filtran Lista Cara de Sillas Oficiales',
    text: 'Una hoja de {bureaucracyProp} reveló sillas absurdas en {country}. El gabinete sopesa blindar denunciantes o endurecer secreto.',
    media: { state: 'Veedores revisan tabla interna filtrada de compras', market: 'Reglas de transparencia estatal vuelven al centro del foco', tabloid: 'Preguntan si la silla giratoria también sirve {civicDrink}' },
    options: {
      opt_a: { label: 'Aprobar ley firme de protección cívica', outcome: 'Ofertas infladas cayeron al instante; jefes hablan muy cortés.' },
      opt_b: { label: 'Endurecer clasificación de documentos', outcome: 'Pasillos mudos; dominicales enmarcaron una viñeta mordaz.' },
    },
  },
  war_skirmish_outpost: {
    title: 'Tiroteo Fronterizo Sobresalta Pueblo',
    text: 'Hitos de {transitCorridor}: ráfagas breves alarmaron frontera en {country}. Enviados piden línea directa; mandos, refuerzos.',
    media: { state: 'Defensa y exteriores llaman a la calma en la frontera', market: 'Seguro de flete fronterizo repunta de forma pasajera', tabloid: 'Tres ovejas ignoraron sirenas como testigos más serenos' },
    options: {
      opt_a: { label: 'Abrir pesquisa por línea directa bilateral', outcome: 'Puestos reabrieron en tres días; halcones lo tacharon de blando.' },
      opt_b: { label: 'Reforzar puestos avanzados de vigía', outcome: 'Subió disuasión y calma local; mediadores enviaron inquietud.' },
    },
  },
  war_worldwar_mobilize: {
    title: 'Rivalidad Global Presiona Alineamiento',
    text: 'Noches de {mediaTrope} repitieron maniobras de bloques, retando a {country}: neutralidad armada en casa o escolta aliada fuera.',
    media: { state: 'Consejo de seguridad analiza tensión entre grandes bloques', market: 'Seguros navales y metales refugio suben al unísono', tabloid: 'Vecinos toman {marketHub} por dos latas extra de té' },
    options: {
      opt_a: { label: 'Declarar neutralidad armada rigurosa', outcome: 'Calles y precios serenos; aliados podaron adjetivos cálidos.' },
      opt_b: { label: 'Aportar escoltas a convoyes aliados', outcome: 'Peso y apresto crecieron rápido; familias marcaron calendarios.' },
    },
  },
  war_nuke_doctrine: {
    title: 'Vieja Guía Civil Se Vuelve Viral',
    text: 'En {youthTrend}, un viejo folleto de refugio se volvió viral en {country}: renovar sirenas y sótanos o pacto libre nuclear.',
    media: { state: 'Defensa civil recuerda que los folletos son rutinarios', market: 'Suben leve radios de emergencia y revisiones de refugio', tabloid: 'Jóvenes arman mochilas con {foodRitual} en lata y cargador' },
    options: {
      opt_a: { label: 'Modernizar sirenas y refugios urbanos', outcome: 'Pruebas confirmaron equipo vivo, derramando decenas de tés.' },
      opt_b: { label: 'Firmar compromiso regional sin armas', outcome: 'Aplauso en asambleas; estrategas guardaron planos discretos.' },
    },
  },
  war_other_reserve: {
    title: 'Depósitos de Reserva Piden Reforma',
    text: 'Entre {sportObsession}, voluntarios pidieron renovar reservas de {country}: cuerpo de rescate civil o camiones blindados.',
    media: { state: 'Defensa evalúa uso dual moderno para reservistas', market: 'Equipo de rescate y vehículos tácticos entran a revisión', tabloid: 'Hallan galletas de hace veinte años aptas para trabar puertas' },
    options: {
      opt_a: { label: 'Convertir en batallones de rescate', outcome: 'Lanchas y sierras ganaron medallas en la siguiente crecida.' },
      opt_b: { label: 'Adquirir camiones utilitarios blindados', outcome: 'Desfiles impecables y ágiles; verdes miraron registros de fuel.' },
    },
  },
  war_blockade_stockpile: {
    title: 'Tensión Marítima Dispara Fletes',
    text: 'Pese a {energySource}, un roce lejano encareció cargas para {country}: ampliar reservas de fuel o diversificar rutas terrestres.',
    media: { state: 'Energía y transporte revisan colchones en rutas externas', market: 'Fletes saltan; tanques y corredores férreos se benefician', tabloid: 'Hasta fruteros en {marketHub} dan cátedra de estrechos' },
    options: {
      opt_a: { label: 'Ampliar depósitos estratégicos de fuel', outcome: 'Nervios calmos junto a alto mantenimiento y huella de carbono.' },
      opt_b: { label: 'Invertir en enlaces de {transitCorridor}', outcome: 'Alternativas en tierra repartieron riesgo con aplauso vecino.' },
    },
  },
  war_cyberwar_grid: {
    title: 'Consolas Detectan Sondeo Externo',
    text: 'De noche, relés de {energySource} captaron rastreos en {country}: aislar mandos manuales o fundar mando ciber activo.',
    media: { state: 'Eléctrica confirma servicio normal tras alertas de rastreo', market: 'Ciberseguridad industrial y diodos físicos ganan pulso', tabloid: 'Técnicos ríen: desenchufar el cable sigue invicto hace décadas' },
    options: {
      opt_a: { label: 'Instalar relés manuales aislados', outcome: 'Intrusos rebotaron en vacío; operarios suben dos pisos extra.' },
      opt_b: { label: 'Crear mando activo de ciberdefensa', outcome: 'Talento y disuasión subieron; juristas cuestionaron alcance.' },
    },
  },
  war_drone_swarm: {
    title: 'Drones Baratos Cambian la Doctrina',
    text: 'Piezas de {flagshipIndustry} reescribieron manuales en {country}: comprar inhibidores antidrón o formar pilotos locales en masa.',
    media: { state: 'Labs evalúan protocolos de baja cota no tripulada', market: 'Inhibidores de radio y escuelas de vuelo suman pedidos', tabloid: 'Una cometa gigante despistó breve a un vigía de azotea' },
    options: {
      opt_a: { label: 'Comprar inhibidores antidrón en capas', outcome: 'Cielos cerrados, frenando también tomas pirata de {sportObsession}.' },
      opt_b: { label: 'Formar en masa pilotos locales de dron', outcome: 'Capacidad ágil disparada; clubes de ocio ahora son élite.' },
    },
  },
  war_mercenary_ban: {
    title: 'Firmas Privadas Tentan Veteranos',
    text: 'Junto a {transitCorridor}, contratistas captaron retirados de {country} como escoltas: licencia rígida o contratarlos en ruta.',
    media: { state: 'Cámara redacta licencias para firmas de seguridad', market: 'Primas de escolta fronteriza abren debate entre cargadores', tabloid: 'Folletos parecen hotel, pero letra chica pide traer casco' },
    options: {
      opt_a: { label: 'Licenciar y limitar firmas privadas', outcome: 'Monopolio estatal aplaudido fuera; caravanas lamentan coste.' },
      opt_b: { label: 'Contratar equipos para escoltar convoyes', outcome: 'Mermas cayeron al instante; enviados respondieron preguntas.' },
    },
  },
  war_peacekeep_blue: {
    title: 'ONU Pide Unidad Médica e Ingeniería',
    text: 'Cable en {civicLandmark}: la ONU pidió apoyo de paz a {country}; desplegar batallón médico-ingeniero o aportar fondo logístico.',
    media: { state: 'Exteriores estudia pedido ONU de apoyo en ingeniería', market: 'Hospitales de campaña y puentes modulares cobran foco', tabloid: 'Tropas guardan latas extra de {civicDrink} para aliados' },
    options: {
      opt_a: { label: 'Desplegar batallón médico e ingeniero', outcome: 'Cascos azules ganaron hondo respeto; despedida con lágrimas.' },
      opt_b: { label: 'Aportar fuerte subvención logística', outcome: 'Compromiso cubierto con tropas en casa; Tesoro cedió tajada.' },
    },
  },
  war_armsrace_budget: {
    title: 'Vecino Estrena Radar de Largo Alcance',
    text: 'Sin pausa, {mediaTrope} mostró el nuevo radar vecino. En {country}, halcones piden igualar compra; palomas, pacto transparente.',
    media: { state: 'Defensa subraya la estabilidad regional equilibrada', market: 'Electrónica radar sube bajo lupa fiscal de analistas', tabloid: 'Oyentes preguntan si la antena tuesta gaviotas al pasar' },
    options: {
      opt_a: { label: 'Igualar gasto en radar aéreo moderno', outcome: 'Cielo cristalino; bienestar escondió rápido su lista de deseos.' },
      opt_b: { label: 'Impulsar tratado regional transparente', outcome: 'Ahorro millonario con aplauso; expertos piden inspecciones.' },
    },
  },
  war_navy_patrol: {
    title: 'Sube Seguro de Piratería en Rutas',
    text: 'Mover {exportGood} por vías compartidas se encareció para {country}: renovar patrulleras o compartir rastreo satelital.',
    media: { state: 'Socios marítimos coordinan paso seguro comercial', market: 'Seguros de casco y rastreo orbital reciben más pujas', tabloid: 'Capitanes ven en prismáticos un carguero por cada dos actuarios' },
    options: {
      opt_a: { label: 'Renovar patrulleras para escoltar rutas', outcome: 'Escolta visible bajó ataques; diques soldaron hasta tarde.' },
      opt_b: { label: 'Cofinanciar rastreo satelital regional', outcome: 'Ojos comunes cubrieron rutas barato; marinos añoran sirenas.' },
    },
  },
  war_airstrike_shelter: {
    title: 'Auditoría Evalúa Techos Civiles',
    text: 'Obras en {metroHub}: defensa alertó techos finos en hospitales de {country}; blindar sótanos médicos o ampliar interceptores.',
    media: { state: 'Salud y defensa revisan infraestructura civil crítica', market: 'Hormigón armado y sensores aéreos suman contratos', tabloid: 'Blindar el sótano cerró de paso una gotera de veinte años' },
    options: {
      opt_a: { label: 'Blindar techos y sótanos hospitalarios', outcome: 'Calma en familias, con refugio útil extra ante {climateStress}.' },
      opt_b: { label: 'Ampliar red de radares interceptores', outcome: 'Paraguas defensivo más denso; presupuestos tiritaron.' },
    },
  },
  war_insurgency_roads: {
    title: 'Contrabando Embosca Furgón en Valle',
    text: 'Tras {infraBottleneck}, contrabandistas atacaron aduanas en {country}: abrir clínicas y caminos o enviar patrullas móviles.',
    media: { state: 'Fuerzas restablecen calma en vías rurales serranas', market: 'Asfalto rural y patrulleros entran en partida pública', tabloid: 'Vecinos: las cartas tardan semanas, las sirenas una hora' },
    options: {
      opt_a: { label: 'Financiar clínicas, escuelas y caminos', outcome: 'Comercio legal secó el contrabando, probando la paciencia fiscal.', originTitle: 'Clínicas y vías en valle' },
      opt_b: { label: 'Enviar patrullas móviles a las sierras', outcome: 'Cayeron depósitos ocultos; controles frenaron carros de fruta.' },
    },
  },
  war_siege_granary: {
    title: 'Simulacro Halla Despensa de Cuatro Días',
    text: 'Pese a {marketHub}, un juego logístico advirtió cuatro días de abasto en {country}: silos urbanos o huertas periurbanas.',
    media: { state: 'Mesa alimentaria evalúa reservas urbanas de emergencia', market: 'Constructores de silos y cinturón verde ganan apoyo', tabloid: 'Volaron dos baldas de {foodRitual} tras el titular del ensayo' },
    options: {
      opt_a: { label: 'Construir silos metropolitanos hondos', outcome: 'Reservas altas para vacas flacas, con rotación constante.' },
      opt_b: { label: 'Subvencionar huertas periurbanas', outcome: 'Verdura fresca diaria cubriendo media despensa de crisis.' },
    },
  },
  war_spy_cipher: {
    title: 'Hallan Micrófono en Cafetera Oficial',
    text: 'Al servir {civicDrink}, un correo de {country} halló un micro bajo la jarra: cifrar líneas o expulsar agregados implicados.',
    media: { state: 'Exteriores reafirma estricta seguridad de comunicaciones', market: 'Telefonía cifrada y barridos electrónicos llenan agenda', tabloid: 'Apuestan que el micro solo grabó peleas por el azúcar' },
    options: {
      opt_a: {
        label: 'Dotar embajadas de líneas cifradas',
        outcome: 'Cambio limpio en silencio, dando a espías pura estática.',
        fallbackOutcome: 'Límites técnicos forzaron un cifrado interino algo tosco.',
      },
      opt_b: { label: 'Expulsar a los agregados implicados', outcome: 'Titulares celebraron pulso firme; visas se enfriaron de noche.' },
    },
  },
};

export default EVENT_SKELETONS_A;
