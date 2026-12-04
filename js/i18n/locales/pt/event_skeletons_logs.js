/**
 * Culture ambient log event skeletons (95 keys, pt).
 * Short gender-neutral appositive/colon openings place a distinctive culture slot
 * inside the first ~16 chars. Era-[1,2,3] entries avoid anachronistic buzzwords;
 * waterfront items stay landlocked-safe.
 */
export const EVENT_SKELETONS_LOGS = {
  clog_dis_typhoon_shutter: {
    title: 'Fita de Tormenta Esgota em Ferragens',
    text: 'Lojas em {marketHub} esgotaram fita de tormenta ao amanhecer enquanto lojistas de {country} cruzavam vitrines antes da rajada.',
    media: { state: 'Meteorologia orienta prender janelas e vasos de varanda', market: 'Fita adesiva e pilhas de lanterna têm giro forte de manhã', tabloid: 'Um café de esquina montou mural geométrico chique na vidraça' },
  },
  clog_dis_drought_lawn: {
    title: 'Parques Trocam Grama Por Pedregulho',
    text: 'Após {climateStress}, equipes urbanas de {country} trocaram gramados sedentos por canteiros de brita e arbustos nativos firmes.',
    media: { state: 'Paisagismo econômico em água avança dentro do prazo', market: 'Mudas nativas resistentes e brita de jardim sobem de leve', tabloid: 'Cães do bairro lamentaram a aposentadoria dos aspersores' },
  },
  clog_dis_tsunami_sign: {
    title: 'Setas Luminosas de Subida São Repintadas',
    text: 'Rumo a {civicLandmark}, setas fluorescentes de rota alta receberam tinta nova, guiando corredores noturnos e pedestres em {country}.',
    media: { state: 'Defesa civil renova placas luminosas para áreas elevadas', market: 'Manutenção de tinta refletiva fecha dentro do orçamento', tabloid: 'Turistas perdidos seguiram setas direto ao melhor pôr do sol' },
  },
  clog_dis_locust_net: {
    title: 'Hortas Cobrem Temperos Com Tela Fina',
    text: 'Ervas de {foodRitual} atraíram insetos no verão, e horticultores de {country} estenderam telas brancas como pequenos toldos.',
    media: { state: 'Agronomia incentiva tela fina em vez de spray químico', market: 'Maços frescos sobem de leve e rolos de tela voam', tabloid: 'Cigarras cantaram tão alto que feirantes ganharam eco grátis' },
  },
  clog_dis_oilspill_bird: {
    title: 'Aula de Resgate de Aves Lota Salão',
    text: 'Voluntários de {youthTrend} lotaram oficina hídrica em {country} para treinar lavagem suave com detergente em penas de teste.',
    media: { state: 'Treino juvenil reforça prontidão nas bacias hidrográficas', market: 'Detergentes vegetais neutros ganham simpatia comunitária', tabloid: 'Patos de borracha saíram do curso brilhando mais que louça' },
  },
  clog_dis_dam_tour: {
    title: 'Passarela de Vertedouro Abre ao Público',
    text: 'Junto a {energySource}, engenheiros abriram passarela no vertedouro para famílias de {country} verem comportas de outono.',
    media: { state: 'Grandes represas recebem visitas de segurança no outono', market: 'Pousadas rurais e ônibus de fim de semana têm leve alta', tabloid: 'A pergunta líder seguiu sendo se há peixes gigantes lá embaixo' },
  },
  clog_dis_glacier_post: {
    title: 'Fotos Seculares de Neve Lotam Galeria',
    text: 'Com apoio de {heritageGuild}, galeria de {country} exibiu encostas nevadas de cem anos ao lado de cliques atuais sob silêncio.',
    media: { state: 'Acervo fotográfico registra mudanças alpinas de longo prazo', market: 'Guias ecológicos e livros científicos aumentam retiradas', tabloid: 'Aposentado reconheceu a mula do avô num canto de foto de 1920' },
  },
  clog_dis_coral_glass: {
    title: 'Protetor Mineral Esgota em Quiosques',
    text: 'Antes de {festival}, protetores solares seguros para a água sumiram das bancas de viagem de {country} antes da reposição.',
    media: { state: 'Guias verdes impulsionam itens certificados ao ar livre', market: 'Cosméticos limpos e artigos de viagem crescem firme', tabloid: 'Balconistas brincam: zinco grosso deixa turista parecendo glacê' },
  },
  clog_econ_energy_meter: {
    title: 'Placar de Economia Agita Vizinhança',
    text: 'Em ramais de {energySource}, um ranking anônimo de economia transformou vizinhos de {country} em rivais de apagar interruptor.',
    media: { state: 'Corte voluntário no pico ajuda a firmar a rede noturna', market: 'Medidores inteligentes e itens econômicos avançam', tabloid: 'Bloco Três tomou {civicDrink} ao luar para manter a liderança' },
  },
  clog_econ_infra_bridge: {
    title: 'Tinta Nova Alegra Viaduto da Manhã',
    text: 'Trecho de {infraBottleneck} amanheceu em tinta azul-ardósia anticorrosiva, alegrando o pico de {country} sem fechar faixa.',
    media: { state: 'Pintura preventiva em pontes conclui antes da meta', market: 'Tintas protetivas e equipes viárias mantêm ritmo estável', tabloid: 'Motoristas já pedem pintar um pilar como código de barras' },
  },
  clog_econ_port_ferry: {
    title: 'Aduana Corta 40 Minutos em Encomendas',
    text: 'Volumes de {exportGood} saíram mais rápido em {country} após scanners ágeis cortarem quarenta minutos na liberação média.',
    media: { state: 'Digitalização aduaneira reduz atrito a pequenos envios', market: 'Giro regional de encomendas melhora nas exportadoras', tabloid: 'Veteranos do carimbo comemoraram folga precoce para os pulsos' },
  },
  clog_econ_fund_audit: {
    title: 'Relatório de Reservas Vence Prêmio',
    text: 'Nascido de {bureaucracyProp}, o livreto anual de reservas de {country} venceu de surpresa um prêmio nacional de design gráfico.',
    media: { state: 'Cadernos fiscais claros recebem elogios de transparência', market: 'Prestação limpa de reservas acalma mesas de longo prazo', tabloid: 'Jurados pularam os gráficos, mas amaram a paleta calmante' },
  },
  clog_econ_mining_museum: {
    title: 'Pedreira Antiga Recebe Concerto Acústico',
    text: 'Antiga cava de {flagshipIndustry} recebeu cordas sob luz quente, encantando plateias de {country} com eco natural cristalino.',
    media: { state: 'Áreas industriais recuperadas brilham como palcos culturais', market: 'Concertos noturnos impulsionam jantares na vizinhança', tabloid: 'No bis, o maestro reverenciou educadamente o próprio eco' },
  },
  clog_econ_harvest_fair: {
    title: 'Abóbora Campeã Exige Empilhadeira',
    text: 'Na feira {marketHub}, a abóbora gigante campeã de {country} precisou de empilhadeira emprestada só para subir na balança.',
    media: { state: 'Feiras sazonais destacam vigor da agricultura regional', market: 'Bancas artesanais e trens de passeio seguem animados', tabloid: 'O vencedor creditou cantarolar modas aos ramos ao amanhecer' },
  },
  clog_econ_tourism_stamp: {
    title: 'Carimbos em Estações Criam Passeios',
    text: 'Paradas de {transitMode} lançaram carimbos colecionáveis, levando passageiros de {country} a visitar vilas tranquilas no domingo.',
    media: { state: 'Microturismo com selos leva movimento alegre ao interior', market: 'Bilhetes fora de pico e cadernos de carimbo vendem bem', tabloid: 'Colecionador fechou o álbum e provou seis sopas por acaso' },
  },
  clog_dip_rail_dining: {
    title: 'Expresso de Divisa Ganha Vagão Duplo',
    text: 'Em trens de {transitCorridor}, novo vagão-café combinou pães de {country} com geleias de pomares do país vizinho.',
    media: { state: 'Hospitalidade ferroviária estreita laços cotidianos', market: 'Ocupação internacional e vendas de bordo avançam', tabloid: 'Passageiros criaram mania: biscoito vizinho em {civicDrink}' },
  },
  clog_dip_maritime_regatta: {
    title: 'Flotilha de Amizade Atrai Multidões',
    text: 'Depois de {festival}, maquetes navais e marinheiros parceiros abriram mostras à beira d’água para famílias de {country}.',
    media: { state: 'Intercâmbio náutico cultiva boa vontade na região', market: 'Restaurantes de orla e lembranças registram dia forte', tabloid: 'Crianças perguntaram se bússola de latão acha salgadinho' },
  },
  clog_dip_canal_lantern: {
    title: 'Eclusa Histórica Marca Milionésima Barca',
    text: 'Mestres de {heritageGuild} penduraram lanternas de papel em antiga eclusa de {country} pela milionésima travessia segura.',
    media: { state: 'Patrimônio hidroviário celebra marco moderno de carga', market: 'Frete fluvial limpo mantém custos unitários competitivos', tabloid: 'O barqueiro número um milhão levou rosas e {civicDrink}' },
  },
  clog_tech_ocean_kelp: {
    title: 'Café Flutuante Serve Pão de Algas',
    text: 'Curiosos de {youthTrend} lotaram café sobre flutuador em {country} servindo pão assado de alface-do-mar bem crocante.',
    media: { state: 'Alimentos aquáticos inspiram gastronomia cívica criativa', market: 'Lanches sustentáveis de alga ganham leve tração', tabloid: 'Cartão na mesa avisa: segure o chapéu e a última fatia' },
  },
  clog_wrd_cable_map: {
    title: 'Pôster de Cabos Submarinos Esgota',
    text: 'Em loja de {metroHub}, pôster retrô mapeando cabos de fibra que chegam às redes de {country} esgotou antes do almoço.',
    media: { state: 'Mostra de telecom revela artérias digitais invisíveis', market: 'Edições impressas de museu fecham temporada em alta', tabloid: 'Leitores descobriram que fotos de gato nadam meio planeta' },
  },
  clog_dis_quake_drill: {
    title: 'Alunos Gabaritam Treino de Tremor',
    text: 'Perto de {civicLandmark}, crianças de {country} foram sob as carteiras em vinte segundos usando minicapacetes amarelos.',
    media: { state: 'Treinos escolares mantêm hábitos de segurança afiados', market: 'Kits infantis de emergência seguem em compra estável', tabloid: 'Um aluno perdeu dois segundos salvando o ursinho de pelúcia' },
  },
  clog_dis_volcano_spa: {
    title: 'Geólogos Atestam Termas Bem Quentinhas',
    text: 'Após checar {energySource}, geólogos confirmaram fendas calmas em {country} — e avisaram que as piscinas termais estão ótimas.',
    media: { state: 'Monitores geotérmicos confirmam base vulcânica serena', market: 'Pousadas termais do vale registram maior ocupação', tabloid: 'No PDF oficial só faltou uma linha: "leve seus chinelos"' },
  },
  clog_dis_blizzard_plow: {
    title: 'Concurso Batiza Limpa-Neve Com Trocadilho',
    text: 'Fãs de {transitMode} votaram em peso para pintar um trocadilho gelado na lâmina líder que limpa ruas de {country}.',
    media: { state: 'Batismo bem-humorado eleva engajamento no inverno', market: 'Pesquisas de aprovação dos serviços urbanos sobem', tabloid: 'Crianças aplaudem da janela feito paparazzi de caminhão' },
  },
  clog_dis_gridout_candle: {
    title: 'Apagão Breve Vira Violão na Varanda',
    text: 'Quadra em {metroHub} apagou por quinze minutos e vizinhos de {country} acenderam lanternas cantando com um violão do 3º andar.',
    media: { state: 'Equipes elétricas restabelecem ramal local rapidamente', market: 'Desarme residencial isolado não afeta carga industrial', tabloid: 'Quando o poste acendeu, metade do pátio gritou "bis!"' },
  },
  clog_dis_smog_breeze: {
    title: 'Frente Fria Revela Picos Distantes',
    text: 'Acima de {civicLandmark}, vento fresco varreu o céu e revelou serras distantes aos passageiros de {country} cedo pela manhã.',
    media: { state: 'Ventos de outono elevam qualidade do ar no país', market: 'Trilhas e mesas em terraços têm leve alta de procura', tabloid: 'Redes lotaram com mil fotos quase iguais do mesmo céu azul' },
  },
  clog_dis_sinkhole_cone: {
    title: 'Equipe Tapa Afundamento de Madrugada',
    text: 'Fora de {infraBottleneck}, asfalto novo sumiu com famosa valeta antes do sol, encerrando desvios em zigue-zague em {country}.',
    media: { state: 'Tapa-buracos rápido resolve falhas viárias de rotina', market: 'Manutenção asfáltica segue confortável na verba prevista', tabloid: 'Moradores deram adeus ao cone laranja que vigiou duas semanas' },
  },
  clog_dis_acidrain_ph: {
    title: 'Escola Mede Chuva Mais Limpa da Década',
    text: 'Entre fases de {climateStress}, estudantes de química em {country} mediram o pH de chuva mais equilibrado em dez anos.',
    media: { state: 'Metas contínuas de ar geram melhora real na chuva', market: 'Indústria em conformidade limpa ganha elogios públicos', tabloid: 'O professor comemorou passando duas folhas extras de tarefa' },
  },
  clog_dis_asteroid_star: {
    title: 'Chuva de Meteoros Enche Colinas de Mantas',
    text: 'Pário a {festival}, chuva inofensiva de meteoros lotou morros de {country} com cadeiras, pijamas e {civicDrink}.',
    media: { state: 'Transmissão de observatórios reúne famílias ao ar livre', market: 'Mantas, garrafas térmicas e binóculos vendem rápido', tabloid: 'Cada risco no céu gerou dez pedidos por segundas mais curtas' },
  },
  clog_econ_tradewar_label: {
    title: 'Clientes Comparam Selos de Origem no Chá',
    text: 'Com dose de {civicDrink}, fregueses matinais de {country} compararam divertidos as letrinhas de origem sob potes de geleia.',
    media: { state: 'Consumidores demonstram interesse por selos locais', market: 'Itens regionais e importados mantêm disputa tranquila', tabloid: 'Fábrica imprimiu "feito na esquina" maior que a fruta' },
  },
  clog_econ_chips_wafer: {
    title: 'Faculdade Abre Ala de Litografia',
    text: 'Apoiada por {flagshipIndustry}, escola técnica de {country} abriu ala estudantil de chips já lotada de calouros.',
    media: { state: 'Ensino técnico amplia prática em microeletrônica', market: 'Equipamentos de lab e parcerias no campus se expandem', tabloid: 'Primeiras fotos de traje branco lembraram astronautas felizes' },
  },
  clog_econ_housing_balcony: {
    title: 'Cooperativa Vence Prêmio de Sombra',
    text: 'Obra em {metroHub}: bloco cooperativo ganhou prêmio em {country} por pátios de trepadeira que puxam brisa cruzada.',
    media: { state: 'Resfriamento passivo traz conforto prático a novos prédios', market: 'Brises de baixo carbono e alvenaria ganham interesse', tabloid: 'Moradores juram só ter ligado o ar duas vezes no verão' },
  },
  clog_econ_strike_coffee: {
    title: 'Piquete no Almoço Acaba Com Salgados',
    text: 'Nas docas de {marketHub}, piquete educado fechou em paz quando gerentes de {country} trouxeram assados e ajustaram turnos.',
    media: { state: 'Diálogo local construtivo encerra impasse de escala', market: 'Pausa de uma hora traz impacto mínimo nos despachos', tabloid: 'Testemunhas elegeram o acordo mais cheiroso do ano' },
  },
  clog_econ_tariff_cheese: {
    title: 'Ajuste de Código Barateia Cítricos',
    text: 'Numa linha de {bureaucracyProp}, ajuste discreto baixou em duas moedas o preço dos cítricos nas quitandas de {country}.',
    media: { state: 'Revisões técnicas tarifárias entram em vigor sem ruído', market: 'Frutas importadas equilibram oferta junto a pomares', tabloid: 'Só programadores fiscais notaram, editando casas à meia-noite' },
  },
  clog_econ_pension_chess: {
    title: 'Centro Sênior Amplia Xadrez ao Ocaso',
    text: 'Sob árvores de {civicLandmark}, doze mesas de pedra viraram ponto de xadrez e caminhada de aposentados em {country}.',
    media: { state: 'Parques de envelhecimento ativo ampliam lazer noturno', market: 'Calçados de caminhada e clubes locais mantêm demanda', tabloid: 'A regra de plateia muda raramente sobrevive ao terceiro lance' },
  },
  clog_pol_coup_rumor_cat: {
    title: 'Comboio Viral Eram Vans de Marmita',
    text: 'Frisson em {mediaTrope} por dez vans escuras em {country} acabou em riso: equipe de filme levando caixas de {foodRitual}.',
    media: { state: 'Polícia confirma que comboio era de produtora licenciada', market: 'Boato passageiro some sem efeito nas mesas de câmbio', tabloid: 'O diretor agradeceu a audiência e divulgou a data de estreia' },
  },
  clog_pol_census_surname: {
    title: 'Censo Divulga Nomes de Bebê em Alta',
    text: 'Mais viva que {bureaucracyProp}, a lista anual de nomes de {country} virou o documento oficial mais lido do ano.',
    media: { state: 'Estatística publica nota cultural anual sobre nomes', market: 'Lembranças personalizadas e livros infantis aproveitam', tabloid: 'O nome líder é tão comum que um chamado vira cinco cabeças' },
  },
  clog_pol_const_pocket: {
    title: 'Constituição de Bolso Vira Moda',
    text: 'Dentro de bolsas de {youthTrend}, edições finas de pano da carta de {country} entraram em segunda tiragem surpresa.',
    media: { state: 'Livretos cívicos compactos conquistam leitores jovens', market: 'Gráficas universitárias registram tiragem aquecida', tabloid: 'Calouros notam: o livrinho também calça mesa bamba com classe' },
  },
  clog_pol_amnesty_book: {
    title: 'Atlas Volta 40 Anos Atrasado',
    text: 'Perto de {heritageGuild}, pacote pardo devolveu um atlas escolar de {country} com quarenta anos de atraso e bilhete fofo.',
    media: { state: 'Semana sem multa recupera dezenas de obras antigas', market: 'Cadastros e visitas a bibliotecas sobem no fim de semana', tabloid: 'Bibliotecárias perdoaram multa gigante por uma lata de balas' },
  },
  clog_pol_monarchy_guard: {
    title: 'Banda de Honra Toca Pop de Surpresa',
    text: 'Diante de {civicLandmark}, guarda de metais trocou marcha rígida por pot-pourri pop de {country} sob aplausos.',
    media: { state: 'Cerimônia tradicional encanta público com arranjo leve', market: 'Cafés da praça e passeios guiados ganham movimento', tabloid: 'O tarol manteve cara de pedra — salvo uma sobrancelha marota' },
  },
  clog_pol_coalition_tea: {
    title: 'Líderes Rivais Dividem Térmica na Chuva',
    text: 'Dose quente de {civicDrink} quebrou o gelo quando temporal prendeu dois líderes rivais de {country} falando de esportes.',
    media: { state: 'Cortesia parlamentar marca pausa chuvosa no plenário', market: 'Tom moderado entre partidos sustenta títulos calmos', tabloid: 'Única briga relatada: três ou cinco minutos de infusão' },
  },
  clog_war_skirmish_whistle: {
    title: 'Sentinelas Devolvem Bola de Vôlei',
    text: 'Nas cercas de {transitCorridor}, uma bola cruzou a linha até guardas vizinhos e de {country} sorrirem e devolverem no toque.',
    media: { state: 'Equipes de divisa mantêm coordenação cortês diária', market: 'Faixas fronteiriças de carga operam dentro da rotina', tabloid: 'Leitores sugerem pendurar uma rede oficial todo domingo' },
  },
  clog_war_worldwar_archive: {
    title: 'Museu Digitaliza Cartas de Paz',
    text: 'Com ajuda de {heritageGuild}, arquivistas de {country} digitalizaram cartas seculares de armistício grátis para o mundo.',
    media: { state: 'Acervo histórico de cartas de paz estreia online', market: 'Bolsas de preservação digital ganham apoio acadêmico', tabloid: 'Várias cartas terminavam iguais: "guarde um pouco de {foodRitual}"' },
  },
  clog_war_blockade_cargo: {
    title: 'Seguradoras Ajustam Mapa de Desvio',
    text: 'Agentes de {exportGood} receberam nota curta com atualização de mapas de {country} em torno de treinos navais distantes.',
    media: { state: 'Comércio divulga avisos rotineiros de rotas externas', market: 'Fretes longos registram leve ajuste sazonal', tabloid: 'Gestores lamentaram mais um marca-texto seco nos mapas' },
  },
  clog_war_cyberwar_patch: {
    title: 'Correção às 3h Barra Banner Brincalhão',
    text: 'Técnico em {metroHub} atualizou o portal do clima de {country} às 3h, barrando piadistas com um emoticon gigante.',
    media: { state: 'Rotina contínua de TI mantém portais cívicos estáveis', market: 'Manutenção preventiva preserva orçamentos de defesa', tabloid: 'Duas caixas misteriosas de salgados brotaram no teclado dele' },
  },
  clog_war_drone_race: {
    title: 'Drones de Resgate do Campus Levam Ouro',
    text: 'Ao lado de {sportObsession}, pilotos estudantis de {country} guiaram drones leves por arcos de fumaça rumo ao ouro.',
    media: { state: 'Equipe universitária brilha em copa de busca e resgate', market: 'Startups de bateria leve e aviônica observam formandos', tabloid: 'O capitão agradeceu o reflexo a caçar libélulas no quintal' },
  },
  clog_war_mercenary_audit: {
    title: 'Conselho Reforça Crachá de Vigilantes',
    text: 'Normas em {bureaucracyProp} agora exigem que cada vigilante privado em {country} use placa com número verificável.',
    media: { state: 'Licenciamento privado ganha mais clareza e fiscalização', market: 'Agências credenciadas reforçam confiança dos clientes', tabloid: 'Guardas aprovaram: crachá brilhante ajuda no estacionamento' },
  },
  clog_war_peacekeep_band: {
    title: 'Banda Recebe Médicos de Missão de Paz',
    text: 'No calor de {festival}, metais na pista e abraços receberam médicos capacetes-azuis de {country} de volta para casa.',
    media: { state: 'Médicos humanitários recebem honras ao fim da missão', market: 'Imagem externa positiva reforça parcerias regionais', tabloid: 'Até o carrinho de malas piscou faróis no ritmo da marcha' },
  },
  clog_war_airstrike_radar: {
    title: 'Estagiários Rastreiam Balão Fujão',
    text: 'Sobre {infraBottleneck}, balão meteorológico solto virou prova surpresa gabaritada por novatos do tráfego aéreo de {country}.',
    media: { state: 'Novatos da aviação exibem precisão no rastreio de rotina', market: 'Indicadores de segurança aérea seguem em alta regional', tabloid: 'O balão pousou suave sobre uma plantação assustada de abóbora' },
  },
  clog_war_insurgency_radio: {
    title: 'Rádio Serrana Ganha Repetidor Solar',
    text: 'Com kits de {energySource}, equipes instalaram repetidores solares em serras de {country}, limpando previsões e modas.',
    media: { state: 'Rede pública de rádio amplia alcance em vales altos', market: 'Telecom solar fora da rede ganha pedidos municipais', tabloid: 'O primeiro pedido musical ajudou a achar uma cabra sumida' },
  },
  clog_war_siege_biscuit: {
    title: 'Padaria Oficial Cria Biscoito Saboroso',
    text: 'Usando notas de {foodRitual}, padaria civil de {country} lançou biscoitos de emergência que trilheiros disputam nas lojas.',
    media: { state: 'Rodízio de estoque aprimora sabor e valor nutricional', market: 'Marca de trilha ajuda a custear manutenção de depósitos', tabloid: 'Fiscais brincam: maior risco ao estoque é a hora do lanche' },
  },
  clog_war_spy_pigeon: {
    title: 'Anilha Suspeita Era de Clube de Pombos',
    text: 'Em beirais de {civicLandmark}, pombo gorducho de anilha intrigou guardas de {country} até um clube reclamar seu 3º lugar.',
    media: { state: 'Checagem de anilha termina bem com reencontro no clube', market: 'Clubes de columbofilia ganham breve destaque na mídia', tabloid: 'Durante a triagem, o suspeito limpou um pires de sementes' },
  },
  clog_war_proxy_brief: {
    title: 'Livro Branco Pede Distensão Serena',
    text: 'Feito como {bureaucracyProp}, o relatório diplomático de {country} pediu diálogo com tanta elegância que virou citação.',
    media: { state: 'Livro branco reafirma metas pacíficas na região', market: 'Tom diplomático previsível acalma mesas de comércio', tabloid: 'Linguistas deram nota dez em ironia fina no capítulo três' },
  },
  clog_war_mutiny_chef: {
    title: 'Cozido Novo Eleva Moral do Quartel',
    text: 'Receitas de {foodRitual} entraram nos caldeirões de {country}, deixando a fila do jantar mais rápida que o toque de alvorada.',
    media: { state: 'Cardápio local renovado melhora o clima nas unidades', market: 'Compra direta do campo beneficia produtores vizinhos', tabloid: 'Capitães admitem: prêmio máximo agora é a primeira concha' },
  },
  clog_war_draft_boots: {
    title: 'Intendência Lança Coturno Respirável',
    text: 'Ideias de {heritageGuild} moldaram botas mais leves e arejadas aos recrutas de {country}, derrubando pedidos de curativo.',
    media: { state: 'Melhoria ergonômica eleva conforto cotidiano da tropa', market: 'Curtumes locais e solados técnicos garantem encomendas', tabloid: 'Veteranos apertaram a palmilha: "cinco anos atrasado"' },
  },
  clog_war_ceasefire_bell: {
    title: 'Sinos Marcam Aniversário de Trégua',
    text: 'Em volta de {civicLandmark}, três badaladas ao meio-dia marcaram o aniversário de trégua enquanto {country} pausava calmo.',
    media: { state: 'Cerimônias discretas lembram marco de cessar-fogo', market: 'Paz duradoura sustenta fluxo estável na fronteira', tabloid: 'No terceiro toque, os pombos decolaram em esquadrilha reta' },
  },
  clog_war_spacewar_laser: {
    title: 'Radares Mapeiam Chave Inglesa em Órbita',
    text: 'De mesas de {sciFiTwist}, analistas de {country} refinaram a rota de uma chave solta há dez anos para satélites desviarem.',
    media: { state: 'Catálogo orbital protege satélites de comunicação ativos', market: 'Alertas precisos de detritos ganham novos assinantes', tabloid: 'Equipe apelidou a ferramenta supersônica de "inquilina teimosa"' },
  },
  clog_dip_other_stamp: {
    title: 'Selo Conjunto Homenageia Grous',
    text: 'Desenhado por {heritageGuild}, selo conjunto de grous migratórios gerou fila ao amanhecer nos correios de {country}.',
    media: { state: 'Emissão conjunta celebra fauna compartilhada na divisa', market: 'Folhas filatélicas abrem com boa procura de colecionadores', tabloid: 'Como ninguém manda carta, quase tudo foi direto à moldura' },
  },
  clog_dip_aid_blanket: {
    title: 'Comboio de Cobertores Recebe Elogios',
    text: 'Por vias de {transitCorridor}, caminhões voluntários levaram cobertores de {country}, virando capa agradecida no vizinho.',
    media: { state: 'Comboios solidários reforçam laços de boa vizinhança', market: 'Logística beneficente transcorre sem atrasos na rota', tabloid: 'Motoristas voltaram vazios — mas cobertos de maçãs de brinde' },
  },
  clog_dip_embassy_garden: {
    title: 'Rosas de Embaixada Abrem ao Público',
    text: 'Cheiro de {civicDrink} cruzou portões quando consulados em {country} abriram jardins de rosas no dia cultural.',
    media: { state: 'Jardins abertos promovem intercâmbio descontraído', market: 'Viveiros locais e caminhadas guiadas ganham impulso', tabloid: 'O jardineiro-chefe venceu diplomatas em selfies dando dicas' },
  },
  clog_dip_extradition_desk: {
    title: 'Cartórios Cortam Papelada Pela Metade',
    text: 'Cada maço de {bureaucracyProp} perdeu metade do peso após escrivães de {country} e parceiros unificarem apostilamento.',
    media: { state: 'Regras mútuas de cartório facilitam trâmites cidadãos', market: 'Taxas de legalização de contratos caem de forma clara', tabloid: 'Balanças postais estranharam envelopes subitamente leves' },
  },
  clog_dip_bloc_plug: {
    title: 'Viajantes Celebram Tomada Unificada',
    text: 'Em trechos de {transitCorridor}, viajantes festejaram quando {country} e vizinhos adotaram padrão único de carregador.',
    media: { state: 'Conectores harmonizados simplificam viagens regionais', market: 'Fabricantes de acessórios passam a usar molde único', tabloid: 'A gaveta emaranhada de adaptadores vira peça de folclore' },
  },
  clog_dip_sports_cheer: {
    title: 'Futsal Juvenil Avança nos Acréscimos',
    text: 'Torcida de {sportObsession} explodiu quando o futsal juvenil de {country} marcou no fim e passou da fase de grupos.',
    media: { state: 'Seleção juvenil recebe elogios pela campanha aguerrida', market: 'Lanchonetes noturnas e camisas registram pico alegre', tabloid: 'O goleiro creditou a defesa a reflexo e café reforçado' },
  },
  clog_dip_debtswap_tree: {
    title: 'Fiscais Validam Milionésima Árvore',
    text: 'Encostas sob {climateStress} ficaram verdes com auditores validando a milionésima muda em pacto verde de {country}.',
    media: { state: 'Marcos auditados fortalecem confiança em finanças verdes', market: 'Títulos ambientais soberanos retêm demanda institucional', tabloid: 'A muda um milhão ganhou fita maior que o próprio tronco' },
  },
  clog_dip_refugee_bakery: {
    title: 'Padaria de Fusão Gera Fila na Aurora',
    text: 'Esquina de {marketHub}: padaria de recém-chegados uniu especiarias à massa de {country}, lotando a calçada ao nascer do sol.',
    media: { state: 'Ruas acolhedoras ajudam novos moradores a empreender', market: 'Comércio artesanal de bairro mostra vigor constante', tabloid: 'A rosca de cardamomo e sal some sempre às 8h05 em ponto' },
  },
  clog_dip_patent_open: {
    title: 'Faculdade Abre Patente de Filtro de Barro',
    text: 'Unindo {heritageGuild} e poros de lab, universidade de {country} abriu grátis o projeto de filtro cerâmico de água.',
    media: { state: 'Pesquisa pública partilha filtragem simples e barata', market: 'Engenharia aberta amplia prestígio em editais globais', tabloid: 'A linha um do artigo agradeceu ao oleiro do andar de baixo' },
  },
  clog_dip_spyswap_chess: {
    title: 'Aperto de Mão Encerra Troca de Malas',
    text: 'Saguão de {metroHub}: aperto de mão encerrou em paz meses de confusão de malas entre {country} e posto rival.',
    media: { state: 'Equipes consulares resolvem incidente rotineiro de mala', market: 'Viagens e comércio bilaterais seguem sem qualquer abalo', tabloid: 'Boato: o baú trocado tinha casacos e dois potes de molho' },
  },
  clog_tech_bci_music: {
    title: 'Piloto Ajuda Compositor a Criar Música',
    text: 'Clínica em {civicLandmark}: compositor paralisado de {country} estreou acordes suaves guiados por tiara neural leve.',
    media: { state: 'Tecnologia médica assistiva abre horizontes na arte', market: 'Capacetes não invasivos atraem bolsas filantrópicas', tabloid: 'Cinco minutos de aplausos emocionaram até o médico sisudo' },
  },
  clog_tech_battery_bus: {
    title: 'Ônibus Elétricos Aposentam Fumaça',
    text: 'Rotas de {transitMode} estrearam carros elétricos silenciosos nas avenidas de {country}, baixando o volume das calçadas.',
    media: { state: 'Frota limpa reduz ruído urbano e fumaça de escapamento', market: 'Carregadores de garagem e manutenção seguem aquecidos', tabloid: 'Único ajuste: prestar atenção aos ônibus em modo ninja' },
  },
  clog_tech_agri_bee: {
    title: 'Microfones em Colmeias Avisam Cedo',
    text: 'Junto a {exportGood}, microfones minúsculos leram o zumbido e alertaram apicultores de {country} duas semanas antes.',
    media: { state: 'Sensores rurais de baixo consumo protegem polinizadores', market: 'Kits acústicos para cooperativas ganham adesão firme', tabloid: 'Criadores riem que agora fazem "exame vocal" das abelhas' },
  },
  clog_tech_print3d_bench: {
    title: 'Bancos Impressos Vencem Teste de Sombra',
    text: 'Designers de {youthTrend} imprimiram bancos com tampinhas recicladas, batendo ripas de ferro em praça de {country}.',
    media: { state: 'Mobiliário reciclado dá vida nova a resíduos urbanos', market: 'Editais de mobília circular ganham novas parcelas', tabloid: 'Critério líder: não queima no verão nem gela no inverno' },
  },
  clog_tech_clone_orchid: {
    title: 'Lab Devolve Orquídea Rara ao Penhasco',
    text: 'Com artistas de {heritageGuild}, labs de {country} devolveram centenas de orquídeas raras à rocha nativa original.',
    media: { state: 'Recuperação vegetal fortalece biodiversidade local', market: 'Ingressos de jardim botânico e ecoturismo sobem leve', tabloid: 'Guardas escondem as coordenadas até de primos curiosos' },
  },
  clog_tech_nano_window: {
    title: 'Vidro Autolimpante Alivia o Ar no Verão',
    text: 'Prédios em {metroHub} testaram vidros solares autolimpantes, deixando os relógios de luz de {country} mais calmos.',
    media: { state: 'Fachadas inteligentes geram economia simples no calor', market: 'Reformas de vidro comercial acumulam novas consultas', tabloid: 'Limpadores ganharam turno leve e tempo extra para a vista' },
  },
  clog_wrd_meme_sign: {
    title: 'Painel Rodoviário Conquista Com Piada',
    text: 'Acima de {transitCorridor}, placa eletrônica exibiu "sem pressa, {foodRitual} espera em casa", cativando motoristas em {country}.',
    media: { state: 'Avisos leves ampliam lembrança de segurança viária', market: 'Batidas leves no feriado caem ligeiramente no trecho', tabloid: 'Leitores pediram o mesmo redator para boletos de imposto' },
  },
  clog_wrd_timezone_watch: {
    title: 'Torre Bate Meio-Dia Duas Vezes',
    text: 'No alto de {civicLandmark}, pino esquecido tocou meio-dia duas vezes em {country}, dando sessenta segundos extras de almoço.',
    media: { state: 'Equipe de relojoaria conclui ajuste fino mecânico', market: 'Registros eletrônicos de mercado seguem intactos', tabloid: 'Pombos assustados deram uma volta e pousaram sem graça' },
  },
  clog_wrd_ghost_skate: {
    title: 'Patinadores Revivem Átrio Vazio',
    text: 'Fãs de {youthTrend} alugaram saguão de mármore em {country} para noites retrô de patins e vinil, animando lojas vizinhas.',
    media: { state: 'Contratos criativos devolvem vida a átrios ociosos', market: 'Patins clássicos e quiosques de bebida sobem firme', tabloid: 'Após três plantões vendo, o vigia comprou joelheiras' },
  },
  clog_wrd_bird_crow: {
    title: 'Corvos Trocam Lixo Por Amendoim',
    text: 'Em gramados de {marketHub}, comedouro ensinou corvos de {country} em dois dias a trocar papéis soltos por amendoins.',
    media: { state: 'Projeto lúdico inspira conversa alegre contra lixo', market: 'Mostras interativas impulsionam visitas ao parque', tabloid: 'Ajustaram a fenda após um corvo rasgar um bilhete em dez' },
  },
  clog_wrd_ufo_lantern: {
    title: 'Triângulo Luminoso Era Clube de Pipa',
    text: 'Canais de {mediaTrope} quase cravaram disco voador antes de achar pipeiros de {country} ensaiando formação com lanternas.',
    media: { state: 'Aviação lembra clubes noturnos de registrar avisos', market: 'Pipas acrobáticas de LED vendem rápido pela rede', tabloid: 'O clube pediu desculpas — e convidou todos para sábado' },
  },
  clog_wrd_aicult_poem: {
    title: 'Quiosque da Sorte Passa a Fazer Haicais',
    text: 'Sob arcos de {marketHub}, máquina curiosa deixou conselhos sérios e passou a dar tercetos sobre descanso em {country}.',
    media: { state: 'Arte digital de rua leva calma e leveza ao centro', market: 'Moedas em quiosques interativos sobem com firmeza', tabloid: 'Servidor cansado tirou três poemas e comprou flores' },
  },
  clog_wrd_sleeptax_owl: {
    title: 'Cúpulas Devolvem a Via Láctea ao Céu',
    text: 'Postes de {metroHub} receberam chapéus voltados ao chão, mostrando a Via Láctea nítida aos quintais de {country}.',
    media: { state: 'Iluminação direcionada une segurança e céu noturno', market: 'Luminárias LED de baixo ofuscamento avançam bem', tabloid: 'Aves noturnas confusas enfim acertaram a hora de dormir' },
  },
  clog_wrd_emoji_plaque: {
    title: 'Mapa Põe Gato no Vagão do Silêncio',
    text: 'Mapas de {transitMode} puseram gato cochilando no carro silencioso, cortando oito decibéis de conversa em {country}.',
    media: { state: 'Sinalização amigável recebe elogios de passageiros', market: 'Broches esmaltados do gato somem das bilheterias', tabloid: 'Vence dez multas: ninguém ousa acordar gato dormindo' },
  },
  clog_wrd_heist_key: {
    title: 'Quadro Sumido Estava Atrás do Cabide',
    text: 'Susto em {heritageGuild} passou quando pequena tela sumida de {country} apareceu atrás do cabide de casacos do curador.',
    media: { state: 'Galeria atualiza inventário interno da reserva técnica', market: 'Alarme cômico eleva visitas no fim de semana', tabloid: 'Diretor corado pagou {civicDrink} grátis aos vigias' },
  },
  clog_wrd_weather_rainbow: {
    title: 'Arco-Íris Duplo Pausa o Clássico',
    text: 'Em duelo de {sportObsession}, chuva com sol ergueu arco-íris duplo e rivais de {country} pararam juntos para fotografar.',
    media: { state: 'Clássico termina em clima sereno de esportividade', market: 'Reprises e lembranças de jogo registram leve alta', tabloid: 'O árbitro deu um minuto extra por "pausa cênica"' },
  },
  clog_wrd_botstrike_roomba: {
    title: 'Robô Varredor Dança Até o Acorde Final',
    text: 'No piso de {civicLandmark}, varredor cercado pela plateia orbitou um sanfoneiro de {country} até o último acorde.',
    media: { state: 'Sensores de limpeza urbana desviam bem de multidões', market: 'Chapéu do músico e cafés da praça faturam extra', tabloid: 'Plateia debate se desviou de pés ou só amou a valsa' },
  },
  clog_wrd_moon_cake: {
    title: 'Doce de Cratera Vira Hit do Equinócio',
    text: 'Padeiros de {foodRitual} moldaram folhados com crateras lunares, esgotando vitrines em {country} antes do meio-dia.',
    media: { state: 'Confeitaria espacial anima padarias tradicionais', market: 'Latas sazonais elevam faturamento de bairro', tabloid: 'Críticos debatem morder o mar norte antes da borda sul' },
  },
  clog_wrd_vintage_tram: {
    title: 'Bonde de Madeira Esgota Passeio',
    text: 'Fãs de {transitMode} aplaudiram bonde de mogno restaurado tilintando por {country} com três gerações sorrindo.',
    media: { state: 'Passeio histórico enriquece programas de família', market: 'Bilhetes nostálgicos esgotam com três semanas', tabloid: 'Cobrador picotou o papelão com estalo de cinema' },
  },
  clog_wrd_bunker_cheese: {
    title: 'Túnel Velho Matura Queijo Campeão',
    text: 'Laticínios de {heritageGuild} alugaram túnel desativado em colina de {country} e levaram ouro já na primeira peça.',
    media: { state: 'Galerias ociosas ganham uso produtivo e gastronômico', market: 'Queijos maturados e degustações lotam agenda', tabloid: 'Único efeito: brisa irresistível de queijo no respiro norte' },
  },
  clog_dis_other_rainbow: {
    title: 'Vizinhos Limpam Bueiros Antes da Chuva',
    text: 'Com aviso de {climateStress}, moradores de {country} varreram folhas das grades, mantendo a água longe das lojas.',
    media: { state: 'Mutirões locais reforçam drenagem contra temporais', market: 'Lojistas térreos evitam sinistros por alagamento', tabloid: 'Voluntários celebraram meias secas com {foodRitual}' },
  },
  clog_pol_election_dog: {
    title: 'Cães nas Urnas Dominam as Redes',
    text: 'Na porta de {civicLandmark}, cães pacientes na coleira tornaram a eleição em {country} um desfile de rabos abanando.',
    media: { state: 'Seções relatam votação tranquila durante todo o dia', market: 'Gravatinhas pet e cafés para viagem sobem forte', tabloid: 'Um corgi de boné venceu como "fiscal mais calmo"' },
  },
  clog_pol_lobby_badge: {
    title: 'Lista de Visitas Esvazia Café da Câmara',
    text: 'Pedidos de {civicDrink} caíram firme na semana em que a câmara de {country} publicou a agenda ao vivo de visitantes.',
    media: { state: 'Registro aberto de visitas opera conforme previsto', market: 'Relações institucionais adaptam-se à nova norma', tabloid: 'Baristas lamentam: só sobraram repórteres fugindo da chuva' },
  },
  clog_pol_surv_lens: {
    title: 'Ouvidoria Apaga Fitas Urbanas Antigas',
    text: 'Assinando {bureaucracyProp}, o ouvidor de {country} conduziu o descarte de gravações viárias de três anos sob elogios.',
    media: { state: 'Auditorias de retenção cumprem prazos de privacidade', market: 'Servidores municipais recuperam bom espaço em disco', tabloid: 'Cidadãos vibram: saídas descabeladas de manhã sumiram' },
  },
  clog_pol_whistle_box: {
    title: 'Caixa de Ideias Corta 80 Linhas de Fax',
    text: 'Até {satireTitle} piscou quando sugestão anônima poupou a {country} o aluguel mensal de oitenta linhas de fax empoeiradas.',
    media: { state: 'Sugestões internas cortam custos antigos de custeio', market: 'Economias pontuais liberam fôlego operacional', tabloid: 'O aparelho mais velho imprimiu último papel por um calendário' },
  },
  clog_war_navy_beacon: {
    title: 'Farol Antigo Ganha LED Solar',
    text: 'Com células de {energySource}, farol secular de pedra em {country} trocou a lâmpada por LED solar de maior alcance.',
    media: { state: 'Reforma limpa preserva marco e amplia visibilidade', market: 'Óptica solar durável atrai novas consultas', tabloid: 'Ex-faroleiro sorriu: luz mais forte e menos cheiro de óleo' },
  },
  clog_tech_gene_vault: {
    title: 'Cofre Guarda 100.000ª Semente',
    text: 'Sob aplausos de {heritageGuild}, o cofre frio de {country} selou sua centésima milésima variedade agrícola local.',
    media: { state: 'Marco no banco de sementes reforça base alimentar', market: 'Acervo resiliente apoia pesquisas agronômicas futuras', tabloid: 'O item 100.000 foi um pacotinho de feijão roxo de avó' },
  },
  clog_wrd_collapse_zine: {
    title: 'Zine Elege Melhores Bancos Para Sonhar',
    text: 'Saído de {mediaTrope}, zine grampeado avaliou trinta bancos de parque em {country} por ângulo solar e zero fofoca.',
    media: { state: 'Publicações de bairro retratam humor cívico leve', market: 'Livrarias independentes e cafés de praça ganham fôlego', tabloid: 'O banco número um teve fila de vinte pessoas no domingo' },
  },
  clog_wrd_cat_station: {
    title: 'Gato Chefe Cochila Sobre a Catraca',
    text: 'Passageiros de {transitMode} passaram na ponta dos pés no pico de {country} para não acordar o gato na catraca dois.',
    media: { state: 'Mascote da estação traz leveza ao trajeto matinal', market: 'Cartões temáticos de patinha esgotam em trinta minutos', tabloid: 'Equipe frisa: salário é fixo em duas latas de peixe/mês' },
  },
};

export default EVENT_SKELETONS_LOGS;
