/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, pt).
 * Strictly uses RESOURCE_PACKS slots and reads naturally across all 6 tags including landlocked.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: 'Ciclone Sazonal Ameaça Polo de Carga',
    text: 'Em {chokePoint}, vendavais causaram {crisisTrigger} nas rotas entre {country} e {exportPartner}: erguer barreiras ou estocar no interior.',
    media: { state: 'Comando de transportes ativa salvaguardas em polos de carga', market: 'Concreto de barreira e aluguel de depósitos internos sobem', tabloid: 'Como diz o povo, "{folkSaying}" — equipe de capa na sala' },
    options: {
      opt_a: { label: 'Construir barreiras fortes contra cheia', outcome: 'Muros firmes barraram tormentas seguidas; {localLobby} dormiu em paz.' },
      opt_b: { label: 'Pré-estocar cargas em depósitos internos', outcome: 'Prateleiras cheias a custo baixo; caminhões rodaram sem parar depois.' },
    },
  },
  res_dis_drought_basin: {
    title: 'Bacia Seca Aperta Exportação e Torneira',
    text: 'Por {geoFeature}, o nível hídrico caiu por meses em {country}. Gabinete avalia racionar irrigação ou erguer usinas solares de reuso.',
    media: { state: 'Conselho de águas apresenta escala de economia e reservas', market: 'Medidores, reuso fechado e dessalinização solar ganham foco', tabloid: 'Famílias promoveram cada copo de lavar verdura para regar flores' },
    options: {
      opt_a: { label: 'Racionar irrigação e instalar medidores', outcome: 'Mananciais seguiram vivos enquanto {localLobby} encarava cotas magras.' },
      opt_b: { label: 'Investir em reuso solar e tratamento', outcome: 'Torneiras cantaram e tec subiu ao lado de uma fatura formidável.' },
    },
  },
  res_dis_tsunami_buoy: {
    title: 'Tremor Regional Dispara Alerta Conjunto',
    text: 'Junto a {exportPartner}, tremor forte acionou alertas ligados a {country} e {geoFeature}: instalar boias sensoras ou parques altos.',
    media: { state: 'Equipes sísmicas e hídricas trocam telemetria em tempo real', market: 'Sensores de alerta e parques de refúgio recebem verba', tabloid: 'No treino, vendeiro com gaiola de periquito bateu todo corredor' },
    options: {
      opt_a: { label: 'Instalar sensores e boias de alerta', outcome: 'Minutos extras de aviso renderam elogios globais e orgulho técnico.' },
      opt_b: { label: 'Ampliar parques altos de encontro', outcome: 'Trilhas calmas no sol e terraços prontos de abrigo em alertas.' },
    },
  },
  res_dis_locust_belt: {
    title: 'Ventos Quentes Levam Gafanhotos ao Vale',
    text: 'Sobre {geoFeature}, vigias viram nuvens rumo às safras de {country} e depósitos de {asset}: pulverização biológica ou vales rurais.',
    media: { state: 'Defesa agrícola coordena interceptação regional das nuvens', market: 'Bioinsumos e cotações de grãos oscilam com leve cautela', tabloid: 'Espantalhos encararam um milhão de insetos pedindo aumento' },
    options: {
      opt_a: { label: 'Fazer voos de controle biológico', outcome: 'Safras centrais chegaram aos silos; insetos da borda sumiram.' },
      opt_b: { label: 'Garantir vales e armadilhas ecológicas', outcome: 'Produtores e solo seguiram sãos; colheita do trimestre cedeu pouco.' },
    },
  },
  res_dis_oilspill_slick: {
    title: 'Tanque Vaza em Via Vital de Escoamento',
    text: 'Junto a {chokePoint}, avaria em carga vazou óleo ameaçando águas de {country} e pesca parceira: exigir caução limpa ou reabrir rápido.',
    media: { state: 'Equipes lançam barreiras de contenção ao redor do vazamento', market: 'Seguros de transporte e barreiras absorventes sobem firme', tabloid: 'Tanto {localLobby} quanto voluntários concordaram no passo tenso' },
    options: {
      opt_a: { label: 'Exigir caução de limpeza e pausar rota', outcome: 'Águas limpas e aves salvas deram respeito; frete pagou atraso.' },
      opt_b: { label: 'Recolher rápido e liberar passagem', outcome: 'Pedágios mal piscaram enquanto ecólogos anotavam amostras ruins.' },
    },
  },
  res_dis_dam_silt: {
    title: 'Assoreamento Corta Geração Hídrica',
    text: 'Em {geoFeature}, anos de lodo reduziram turbinas em {country}: dragar fundo para turbinas grandes ou montar vertedouros modulares.',
    media: { state: 'Engenheiros comparam dragagem pesada e usinas modulares', market: 'Dragas e pequenas turbinas disputam novos editais', tabloid: 'Areia dragada saiu tão fina que pediram quadras de vôlei' },
    options: {
      opt_a: { label: 'Dragar e reformar turbinas grandes', outcome: 'A carga base rugiu de volta enquanto o lodo assustou peixes.' },
      opt_b: { label: 'Instalar açudes modulares a fio d’água', outcome: 'Escadas de peixe felizes e energia espalhada, sem obra gigante.' },
    },
  },
  res_dis_glacier_melt: {
    title: 'Recuo da Neve Expõe Lagos de Morena',
    text: 'Alto de {geoFeature}: degelo veloz abriu lagos frágeis acima das bacias de {country}. Instalar sifões já ou criar reserva científica?',
    media: { state: 'Hidrólogos alpinos vigiam barragens naturais de degelo', market: 'Tubos sifão para frio e estações climáticas ganham pedidos', tabloid: 'Topógrafos juram: vento no cume exige duas pedras na marmita' },
    options: {
      opt_a: { label: 'Instalar tubos sifão controlados', outcome: 'Vales abaixo respiraram calmos sob drenos bem calculados.' },
      opt_b: { label: 'Criar reserva internacional de estudo', outcome: 'Dados climáticos e prestígio verde subiram; obras ficaram fora.' },
    },
  },
  res_dis_coral_bleach: {
    title: 'Água Quente Testa Recifes Partilhados',
    text: 'Perto de {exportPartner}, correntes quentes branquearam santuários ligados a {country}: pausar barcos turísticos ou viveiros térmicos.',
    media: { state: 'Monitores emitem alerta de água quente em santuários', market: 'Operadoras de passeio e labs aquáticos tomam rumos opostos', tabloid: 'Guias dão aula de foto em terra: "peixe também tira férias"' },
    options: {
      opt_a: { label: 'Pausar passeios comerciais na área', outcome: 'Colônias retomaram cor devagar enquanto {localLobby} via o caixa.' },
      opt_b: { label: 'Financiar viveiros tolerantes ao calor', outcome: 'Matrizes firmes seguraram turismo e recife com custo maior.' },
    },
  },
  res_econ_energy_grid: {
    title: 'Oscilação de Insumo Sacode a Energia',
    text: 'Sob {crisisTrigger}, combustíveis voláteis abalaram tarifas fabris em {country}: travar contratos longos ou acelerar baterias na rede.',
    media: { state: 'Reguladores avaliam escudos contra oscilações externas', market: 'Fornecedores fixos e baterias de rede dividem apostas', tabloid: 'Donos de fábrica checam o barril antes de abrir a janela' },
    options: {
      opt_a: { label: 'Travar contratos fixos plurianuais', outcome: 'Tarifas congelaram e o caixa subiu; queda de carbono travou.' },
      opt_b: { label: 'Acelerar baterias em escala de rede', outcome: 'Despacho limpo domou picos; Tesouro apertou bem o cinto.' },
    },
  },
  res_econ_infra_corridor: {
    title: 'Gargalo Logístico Atrasa Exportações',
    text: 'Via {chokePoint}, filas enormes atrasaram cargas de {country} rumo a {exportPartner}: alargar rodovias ou eletrificar ramal férreo.',
    media: { state: 'Transportes avalia ampliar capacidade da rota exportadora', market: 'Asfalto pesado e eletrificação ferroviária sobem juntos', tabloid: 'Caminhoneiros já cozinham massa gourmet na fila em dez minutos' },
    options: {
      opt_a: { label: 'Alargar faixas pesadas da rodovia', outcome: 'Comboios fluíram elevando produção — com poeira e fumaça extra.' },
      opt_b: { label: 'Eletrificar ramal férreo de carga', outcome: 'Um trem silencioso trocou cem carretas após aporte inicial maior.' },
    },
  },
  res_econ_port_automation: {
    title: 'Pátio de Contêineres Bate o Limite',
    text: 'Em {asset}, guindastes rodaram no talo da capacidade em {country}: automatizar turno noturno ou contratar segunda equipe sindical.',
    media: { state: 'Autoridade do terminal analisa fluxo e planos de equipe', market: 'Software de pórticos automáticos avança com força', tabloid: 'Veteranos juram que robô não ouve quando o cabo está cansado' },
    options: {
      opt_a: { label: 'Automatizar guindastes na madrugada', outcome: 'Recordes caíram à noite enquanto faixas sindicais surgiam.' },
      opt_b: { label: 'Contratar segundo turno sindicalizado', outcome: 'Salários firmes alegraram bairros em ritmo um pouco mais calmo.' },
    },
  },
  res_econ_fund_reserve: {
    title: 'Fundo Soberano Atinge Marco Histórico',
    text: 'Nutrido por {asset}, o fundo soberano de {country} bateu marca inédita: investir em índices globais ou renovar escolas públicas.',
    media: { state: 'Conselho relata ganhos disciplinados e carteira equilibrada', market: 'Gestores globais elogiam regra anticíclica de poupança', tabloid: 'Citam "{folkSaying}", mas pais pedem salas frescas primeiro' },
    options: {
      opt_a: { label: 'Investir fora em índices diversos', outcome: 'Juros compostos renderam elogios, mas pareceram distantes aqui.' },
      opt_b: { label: 'Aplicar ganhos em escolas e labs', outcome: 'Alas novas encantaram famílias; gestores sentiram falta de juros.' },
    },
  },
  res_econ_mining_royalty: {
    title: 'Sondas Acham Veio de Minério Crítico',
    text: 'Sob {geoFeature}, sondas acharam veio rico em mineral crítico em {country}: leiloar concessão rápida ou exigir refino local.',
    media: { state: 'Geologia confirma teores fundos e diretrizes ambientais', market: 'Mineradoras e refinadores de ligas preparam propostas', tabloid: 'Horas após o brinde, pousadas da estrada subiram dez por cento' },
    options: {
      opt_a: { label: 'Leiloar direitos rápidos de extração', outcome: 'Bônus gordo encheu o cofre; críticos lamentaram exportar bruto.' },
      opt_b: { label: 'Exigir usina local de beneficiamento', outcome: 'Empregos qualificados criaram raiz após início mais pesado.', originTitle: 'Refino local: {geoFeature}' },
    },
  },
  res_econ_harvest_silo: {
    title: 'Supersafra Transborda Silos Regionais',
    text: 'De {geoFeature}, chuvas ideais trouxeram colheita recorde lotando pátios de {country}: liberar exportação já ou ampliar silos frios.',
    media: { state: 'Agricultura e comércio coordenam fluxo recorde de grãos', market: 'Licenças imediatas e construtoras de silos ganham foco', tabloid: 'Sorriso no campo ficou tão largo que encheu até os reboques' },
    options: {
      opt_a: { label: 'Liberar embarques rápidos à vista', outcome: 'Divisas jorraram no caixa; preços internos ficaram firmes.' },
      opt_b: { label: 'Ampliar silos frios e estoques', outcome: 'Entressafra ficou calma e barata após gasto moderado em silos.' },
    },
  },
  res_econ_tourism_cap: {
    title: 'Alta Temporada Lota Trilhas Cênicas',
    text: 'Por trilhas de {geoFeature}, fama viral lotou caminhos em {country} opondo {localLobby} e verdes: cota diária ou terminais boutique?',
    media: { state: 'Turismo avalia limite de visitantes em rotas frágeis', market: 'Pousadas finas e guias licenciados observam o debate', tabloid: 'Fila de duas horas no cume por quinze segundos de selfie' },
    options: {
      opt_a: { label: 'Aplicar cota diária de licença verde', outcome: 'Pássaros e prestígio voltaram; lojinhas giraram mais devagar.' },
      opt_b: { label: 'Abrir terminais turísticos boutique', outcome: 'Receita e impostos saltaram; equipe de limpeza dobrou turno.' },
    },
  },
  res_dip_border_rail_gauge: {
    title: 'Vizinhos Propõem Ferrovia Unificada',
    text: 'Cada baldeação em {chokePoint} gasta meio dia; vizinhos propuseram a {country} bitola única direta: cofinanciar ou manter pátio manual.',
    media: { state: 'Painel conjunto analisa alinhamento de bitola na divisa', market: 'Trilhos de aço e operadores regionais registram alta', tabloid: 'Vendedores de chá temem que trem direto acabe com a pausa' },
    options: {
      opt_a: { label: 'Cofinanciar ferrovia elétrica direta', outcome: 'Cargas voaram rumo a {exportPartner}; falcões estranharam.' },
      opt_b: { label: 'Manter pátios manuais de transbordo', outcome: 'Vagas locais e controle ficaram firmes; clientes olharam horas.' },
    },
  },
  res_dip_maritime_eez: {
    title: 'Área Pesqueira Atrai Frotas Rivais',
    text: 'Águas junto a {exportPartner} ligadas a direitos de {country} viram traineiras na borda: pacto de cotas ou ampliar boias de vigia.',
    media: { state: 'Chancelaria e pesca cobram respeito às regras regionais', market: 'Cotas e boias de rastreio aquático despertam interesse', tabloid: 'Mestres riem: peixe não lê fronteira, só gente briga por linha' },
    options: {
      opt_a: { label: 'Assinar tratado conjunto de cotas', outcome: 'Cardumes cresceram sob aplausos; falcões queriam mais dureza.' },
      opt_b: { label: 'Ampliar patrulha e boias conjuntas', outcome: 'Pesca ilegal caiu rápido; chancelarias trocaram notas secas.' },
    },
  },
  res_dip_canal_toll: {
    title: 'Estiagem Trava Via Hídrica Partilhada',
    text: 'Nas eclusas de {chokePoint}, água baixa represou comboios entre {country} e {exportPartner}: leiloar vagas expressas ou fila fixa.',
    media: { state: 'Autoridade ajusta janelas de eclusa com vazão baixa', market: 'Cotações expressas e fretes regionais registram alta', tabloid: 'Capitão número 80 teve tempo de repintar o casco inteiro' },
    options: {
      opt_a: { label: 'Leiloar vagas prioritárias limitadas', outcome: 'Tesouro faturou pedágio recorde; parceiros menores chiaram.' },
      opt_b: { label: 'Garantir fila única por ordem de chegada', outcome: 'Confiança diplomática brilhou; fiscais olharam com saudade.' },
    },
  },
  res_tech_ocean_city_deck: {
    title: 'Deck Flutuante Modular Atrai Aporte',
    text: 'Rumo a {era3Dream}, investidores propuseram a {country} testar deck flutuante em águas de {geoFeature}: polo de pesquisa ou zona livre?',
    media: { state: 'Engenharia analisa proposta de plataforma flutuante modular', market: 'Flutuadores compostos e fundos de zona especial se mexem', tabloid: 'Leitores só querem saber se sopa balança em terça de onda' },
    options: {
      opt_a: { label: 'Sediar deck aberto de pesquisa verde', outcome: 'Artigos e elogios ambientais chegaram de labs do mundo todo.' },
      opt_b: { label: 'Criar enclave ágil de livre comércio', outcome: 'Capital e negócios dispararam; cidades temem disputa fiscal.' },
    },
  },
  res_wrd_cable_shark: {
    title: 'Âncora e Peixe Raspam Fibra Submarina',
    text: 'Entre {exportPartner} e {country}, cabo submarino engasgou após âncora e peixe curioso rasparem a capa: anel blindado ou boias.',
    media: { state: 'Operadoras migram para rotas reserva com impacto mínimo', market: 'Navios de cabo blindado e boias acústicas ganham pedidos', tabloid: 'Gamers juram que o peixe mordeu bem no patch de sexta' },
    options: {
      opt_a: { label: 'Lançar anel reserva duplo blindado', outcome: 'Conexões firmes contra danos, blindando {globalNiche}.' },
      opt_b: { label: 'Instalar boias de alerta por rádio', outcome: 'Âncoras à deriva disparam aviso antes de tocar um único fio.' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: 'Voluntários Abrem Aceiros no Corredor',
    text: 'Além de {chokePoint}, voluntários limparam aceiros de mato seco enquanto trens de {country} buzinavam em agradecimento.',
    media: { state: 'Roçagem sazonal de corredores termina dentro da meta', market: 'Linhas centrais de insumos reforçam segurança no outono', tabloid: 'Marmita do mutirão era tão boa que o condado vizinho veio' },
  },
  rlog_war_arms_depot: {
    title: 'Corredor Ganha Torres Novas de Radar',
    text: 'Ao longo de {megaproject}, fiscais ativaram torres modernas de radar climático e logístico afinando rotas em {country}.',
    media: { state: 'Corredores estratégicos concluem atualização de sensores', market: 'Monitoramento contínuo acalma seguradoras de carga', tabloid: 'Luzes vermelhas no topo viraram ponto de café na estrada' },
  },
  rlog_dip_treaty_water: {
    title: 'Pacto de Recursos Passa Sem Atritos',
    text: 'Com enviados de {exportPartner}, equipe de {country} concluiu a revisão anual de recursos numa tarde sem levantar a voz.',
    media: { state: 'Protocolo regional de insumos vence checagem rotineira', market: 'Regras bilaterais estáveis tranquilizam exportadores', tabloid: 'O chá com doce durou vinte minutos a mais que a reunião' },
  },
  rlog_dip_expo_craft: {
    title: 'Pavilhão Destaca Geografia Nacional',
    text: 'Exibindo {globalNiche}, o estande de {country} atraiu público com amostras, quitutes e maquete em escala de {geoFeature}.',
    media: { state: 'Mostra comercial destaca geografia e itens de nicho', market: 'Compradores externos agendam visitas técnicas após feira', tabloid: 'Trenzinhos em miniatura prenderam pais e filhos meia hora' },
  },
  rlog_tech_bio_algae: {
    title: 'Lagoa Bio Transforma Salmoura em Adubo',
    text: 'Ao lado de {asset}, tanque verde usou algas fortes para converter salmoura mineral de {country} em fertilizante limpo.',
    media: { state: 'Piloto biológico prova reuso circular de salmoura', market: 'Fertilizantes verdes atraem pedidos de cooperativas', tabloid: 'Com cara de chá verde gelado, o tanque tem placa "não beba"' },
  },
  rlog_tech_solar_micro: {
    title: 'Base Remota Troca Diesel Por Solar',
    text: 'No fundo de {geoFeature}, acampamento técnico de {country} trocou geradores barulhentos por placas solares e trouxe grilos.',
    media: { state: 'Microrredes solares cortam frete de diesel no interior', market: 'Bases remotas reduzem carbono e custo de abastecimento', tabloid: 'Cozinheiro riu: o chiado da frigideira agora dá eco à noite' },
  },
  rlog_dis_oilspill_drill: {
    title: 'Equipes Gabaritam Treino de Contenção',
    text: 'Perto de {chokePoint} ao alvorecer, simulado surpresa viu equipes de {country} montarem barreira flutuante em 18 minutos.',
    media: { state: 'Resposta rápida passa por auditoria surpresa com folga', market: 'Prontidão firme mantém reservas de risco equilibradas', tabloid: 'Boias laranjas formaram sorriso que enganou corredores' },
  },
  rlog_dis_dam_gauge: {
    title: 'Degelo de Primavera Crava Meta Ideal',
    text: 'Degelo suave em {geoFeature} encheu represas de {country} bem na linha de manual que engenheiros sonham todo inverno.',
    media: { state: 'Afluência equilibrada garante geração hídrica segura', market: 'Energia limpa amortece tarifas atacadistas do verão', tabloid: 'Ponteiros ficaram tão fixos que checaram se havia cola' },
  },
  rlog_wrd_cable_ping: {
    title: 'Latência Cai 14ms Após Reinício',
    text: 'Servidores de {globalNiche} em {country} celebraram queda de 14ms no ping após reinício de repetidor para {exportPartner}.',
    media: { state: 'Manutenção rotineira acelera resposta de links tronco', market: 'Nuvem e mesas de liquidação registram ganho discreto', tabloid: 'Times de e-sport perderam a desculpa do tubarão faminto' },
  },
  rlog_dis_locust_watch: {
    title: 'Vento Desvia Nuvem e Poupa Lavouras',
    text: 'Acima de {geoFeature}, aviões-vigia confirmaram que o vento noturno afastou gafanhotos das plantações de {country}.',
    media: { state: 'Vigilância regional confirma lavouras centrais intactas', market: 'Safras firmes acalmam contratos futuros de grãos', tabloid: 'Produtores riram: enfim "{folkSaying}" jogou a favor' },
  },
  rlog_dis_coral_spawn: {
    title: 'Mergulhadores Filmam Desova de Corais',
    text: 'De áreas de {exportPartner}, mergulhadores de {country} transmitiram desova rosada em sincronia parecendo neve na água.',
    media: { state: 'Monitores registram reprodução natural saudável', market: 'Direitos de documentário atraem forte procura', tabloid: 'Sorrisos atrás da máscara quase viraram bolhas musicais' },
  },
  rlog_dip_canal_pilot: {
    title: 'Práticos Batem Recorde Sem Fila',
    text: 'Práticos de {chokePoint} conduziram tráfego de {country} por trinta dias limpos, sem atraso e sem um arranhão.',
    media: { state: 'Agenda precisa eleva eficiência do corredor de carga', market: 'Tarifas constantes reforçam o resultado trimestral', tabloid: 'O prêmio foi uma flâmula e caixa gigante de biscoitos' },
  },
  rlog_tech_ocean_buoy: {
    title: 'Barcaça de Correnteza Abre Visitas',
    text: 'Prévia de {era3Dream}: barcaça-teste de corrente e onda abriu convés em {country} para alunos verem turbinas acesas.',
    media: { state: 'Protótipo de energia aquática atrai estudantes no fim de semana', market: 'P&D em correnteza firma novas parcerias universitárias', tabloid: 'Aluno do 4º ano pediu versão de banheira para lanterna' },
  },
  rlog_dis_typhoon_kite: {
    title: 'Vento Pausa Barcas; Estoque Já Chegou',
    text: 'Antes de {crisisTrigger}, vento pausou linhas em {chokePoint} meio dia, mas mercados de {country} já estavam abastecidos.',
    media: { state: 'Estoques prévios mantêm básicos cheios sob rajadas', market: 'Cadeias frias adiantadas evitam altas pontuais', tabloid: 'Gente em pânico achou loja cheia e levou duas cebolas' },
  },
  rlog_dis_drought_cistern: {
    title: 'Bônus Enche Cisternas de Telhado',
    text: 'Apoiado por {localLobby} e prefeituras, bônus de cisterna fez uma chuva rápida encher milhares de caixas em {country}.',
    media: { state: 'Reuso de chuva doméstico gera economia contínua', market: 'Cisternas e filtros simples mantêm vendas firmes', tabloid: 'Tomates de varanda provaram água grátis e posaram chiques' },
  },
  rlog_dis_tsunami_siren: {
    title: 'Treino de Sirene Crava Três Minutos',
    text: 'Em torno de {geoFeature}, simulado anual levou moradores de {country} ao ponto alto em exatos três minutos calmos.',
    media: { state: 'Evacuação comunitária de rotina obtém resposta ágil', market: 'Bons índices de preparo sustentam nota cívica estável', tabloid: 'Fim do alarme virou piquenique espontâneo com chá no morro' },
  },
  rlog_dis_glacier_sensor: {
    title: 'Sensor de Gelo Vence o Inverno Inteiro',
    text: 'Acima de {megaproject}, sensor alpino solitário aguentou tempestades e enviou dados perfeitos aos labs de {country}.',
    media: { state: 'Sensores autônomos de altitude afinam previsão hídrica', market: 'Telemetria para frio extremo valida projeto robusto', tabloid: 'Grupo de pesquisa mandou quarenta palmas para a caixinha' },
  },
  rlog_dip_maritime_chart: {
    title: 'Pesquisa Atualiza Cartas de Passagem',
    text: 'Junto a {exportPartner}, barcos técnicos de {country} concluíram sondagens e entregaram cartas novas aos comandantes.',
    media: { state: 'Cartas hidrográficas conjuntas elevam segurança regional', market: 'Rotas mais precisas reduzem riscos de sinistros', tabloid: 'Mapearam até âncora perdida há 50 anos para fãs de história' },
  },
  rlog_econ_mining_assay: {
    title: 'Leilão de Testemunhos Rende Superávit',
    text: 'De arquivos de {asset}, leilão catalogado de antigas análises de rocha gerou receita surpresa ao cofre de {country}.',
    media: { state: 'Acervo geológico organizado gera valor público real', market: 'Exploradoras compram laudos para evitar furos inúteis', tabloid: 'Na batida do martelo, o arquivista brilhou como astro pop' },
  },
  rlog_econ_tourism_guide: {
    title: 'Revista Elege Trilha Escondida do País',
    text: 'Cruzando {geoFeature}, trilha calma de pedra entrou em guia de outono e cafés de {country} correram para estocar frutas.',
    media: { state: 'Trilha de baixo impacto ganha reconhecimento externo', market: 'Pousadas de vila e guias locais relatam boas reservas', tabloid: 'Locais indagam se joia famosa ainda conta como escondida' },
  },
};

export default EVENT_SKELETONS_RES;
