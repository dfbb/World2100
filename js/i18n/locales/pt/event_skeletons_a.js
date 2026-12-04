/**
 * Culture choice event skeletons A (60 keys, pt).
 * Short gender-neutral appositive/colon openings keep a distinctive culture slot
 * early (inside first 16 chars) so all 40-char normalized prefixes stay 100% unique.
 * Era-[1,2,3] entries avoid anachronistic sci-fi buzzwords.
 */
export const EVENT_SKELETONS_A = {
  dis_flood_levee: {
    title: 'Diques Cedem Sob Cheia Histórica',
    text: 'Em {metroHub}, diques vazaram sob {climateStress} em {country}. O gabinete avalia comprar várzeas para parques-esponja ou erguer muros mais altos.',
    media: { state: 'Comando de cheias monitora réguas de água sem interrupção', market: 'Cimento hidráulico e obras de drenagem atraem novas propostas', tabloid: 'Patos selvagens declaram bancos da margem novo píer de hidroavião' },
    options: {
      opt_a: { label: 'Comprar várzeas para parques-esponja', outcome: 'Áreas alagáveis absorveram o pico enquanto construtoras olhavam plantas molhadas.', originTitle: 'Parques-esponja: {metroHub}' },
      opt_b: { label: 'Erguer muros de concreto mais altos', outcome: 'Lojistas comemoraram piso seco; os juncos da outra margem sumiram à noite.', originTitle: 'Muros de cheia: {metroHub}' },
    },
  },
  dis_fire_brush: {
    title: 'Fumaça da Seca Cobre os Subúrbios',
    text: 'Sob {climateStress}, encostas secas queimaram em {country}, junto a {metroHub}. Bombeiros propõem queima controlada ou frota pesada de aviões-tanque.',
    media: { state: 'Defesa florestal reforça cuidados contra fumaça na estiagem', market: 'Aluguel de aviões-tanque e seguros madeireiros sobem firme', tabloid: 'Roupa no varal agora ganha aroma cortesia de churrasco defumado' },
    options: {
      opt_a: { label: 'Exigir queimas controladas de mato', outcome: 'O combustível no solo caiu rápido, embora antigos estranhem fogo contra fogo.', originTitle: 'Mandato de queima controlada' },
      opt_b: { label: 'Alugar frotas aéreas de aviões-tanque', outcome: 'Voos rasantes renderam belas fotos; Finanças apelou para antiácidos.' },
    },
  },
  dis_other_mudslide: {
    title: 'Deslizamento Corta Ligação Serrana',
    text: 'Via {transitCorridor}, encostas encharcadas cederam e isolaram vilas de {country}. Engenheiros debatem realocar povoados ou fixar redes de aço.',
    media: { state: 'Equipes limpam escombros para reabrir o escoamento serrano', market: 'Pedidos de tirantes de aço e sondagem de talude sobem', tabloid: 'Cabras pularam a barreira para inspecionar cinco quilômetros de fila' },
    options: {
      opt_a: { label: 'Realocar vilas para vales seguros', outcome: 'O risco acabou de vez; veteranos ainda carregaram moinhos morro abaixo.', originTitle: 'Mudança de vale: {transitCorridor}' },
      opt_b: { label: 'Fixar redes de aço nas encostas', outcome: 'Ruas antigas ficaram intactas, deixando fiscais contando pinos a cada chuva.' },
    },
  },
  dis_quake_code: {
    title: 'Vistoria Sísmica Reprova Prédios Antigos',
    text: 'Em {civicLandmark}, auditoria sísmica alertou {country} via {bureaucracyProp}: exigir reforço estrutural imediato ou distribuir vales-seguro.',
    media: { state: 'Habitação revisa resistência sísmica de blocos antigos', market: 'Engenharia de reforço sobe enquanto seguradoras pisam no freio', tabloid: 'Servidores alinham capacetes bem ao lado de {civicDrink}' },
    options: {
      opt_a: { label: 'Exigir reforço com subsídio parcial', outcome: 'Andaimes bateram o ano todo até as xícaras pararem de tremer.', originTitle: 'Reforço sísmico: {civicLandmark}' },
      opt_b: { label: 'Distribuir vales de seguro sísmico', outcome: 'Construtoras respiraram e o caixa fluiu; inquilinos olham o teto.' },
    },
  },
  dis_heatwave_siesta: {
    title: 'Onda de Calor Recorde Amolece Asfalto',
    text: 'Em {marketHub}, o chão amoleceu ao meio-dia com {climateStress} forçando a rede de {country}. Debate: pausa obrigatória ou térmicas no talo.',
    media: { state: 'Meteorologia recomenda evitar exposição no pico do meio-dia', market: 'Combustível de pico sobe e varejo migra para o fim da tarde', tabloid: 'Feirantes pedem incluir {civicDrink} grátis como item de segurança' },
    options: {
      opt_a: { label: 'Decretar pausa obrigatória ao meio-dia', outcome: 'Cidadãos cochilaram sem culpa enquanto donos de almoço miravam o caixa.' },
      opt_b: { label: 'Ligar térmicas de reserva no máximo', outcome: 'Lojas ficaram árticas e fábricas giraram; chaminés e contas dispararam.' },
    },
  },
  dis_volcano_ash: {
    title: 'Nuvem de Cinzas Trava Carga Aérea',
    text: 'Lotes de {exportGood} acumularam nas pistas quando cinzas fecharam os céus de {country}. Exportadores pedem desvio terrestre ou bônus às aéreas.',
    media: { state: 'Aviação acompanha de perto a dispersão de cinzas em altitude', market: 'Frete terrestre salta com pausa temporária de voos', tabloid: 'Retidos fundaram um clube gastronômico com entregas de {foodRitual}' },
    options: {
      opt_a: { label: 'Desviar carga via {transitCorridor}', outcome: 'Vagões e carretas salvaram pedidos e ainda cortaram emissões.' },
      opt_b: { label: 'Pagar bônus de desvio às aéreas', outcome: 'Cargas urgentes chegaram no prazo, seguidas por contas salgadas de turbina.' },
    },
  },
  dis_blizzard_salt: {
    title: 'Nevasca Severa Paralisa Comboios',
    text: 'Em {infraBottleneck}, neve alta travou o frete de inverno em {country}. O gabinete decide entre queimar reservas térmicas ou decretar folga.',
    media: { state: 'Equipes de limpeza e depósitos ativam protocolo de inverno', market: 'Combustível de aquecimento sobe com previsão de frio longo', tabloid: 'Vizinhos bebem {civicDrink} quente dando notas aos limpa-neves' },
    options: {
      opt_a: { label: 'Queimar reservas para manter rotas', outcome: 'Vias ficaram limpas e a produção segurou; ecologistas olharam o sal.' },
      opt_b: { label: 'Decretar semana cívica paga de neve', outcome: 'Calçadas encheram de bonecos tortos enquanto o frete congelava.' },
    },
  },
  dis_gridout_battery: {
    title: 'Apagões Rotativos Atingem Bairros',
    text: 'Com {energySource} em queda no fim da tarde, bairros de {country} apagaram. Planos: microrredes de baterias ou turno noturno nas fábricas.',
    media: { state: 'Operador elétrico equilibra pico entre ramais regionais', market: 'Sistemas de bateria e geradores atraem forte procura', tabloid: 'Jantar à luz de velas com {foodRitual} voltou à moda sem telas' },
    options: {
      opt_a: { label: 'Instalar microrredes de baterias', outcome: 'Quedas viraram nota de rodapé e subestações ganharam status de arte.', originTitle: 'Armazenamento em microrrede' },
      opt_b: { label: 'Mover indústria pesada para a noite', outcome: 'Tesouro ficou folgado enquanto chefes drenavam bules de {civicDrink}.' },
    },
  },
  dis_smog_plate: {
    title: 'Inversão Térmica Prende Névoa Densa',
    text: 'Por {transitMode}, névoa densa derrubou a visibilidade de inverno em {country}. Debate: rodízio de placas ou filtros de ar grátis em casa.',
    media: { state: 'Órgão ambiental emite aviso sereno de inversão térmica', market: 'Vendas de purificadores e refis domésticos dobram', tabloid: 'Apresentador apontou a janela cinza e mediu visão em braçadas' },
    options: {
      opt_a: { label: 'Aplicar rodízio alternado de placas', outcome: 'O céu azul voltou em três dias; grupos de motoristas chiaram por três semanas.' },
      opt_b: { label: 'Distribuir filtros de ar domésticos', outcome: 'O trânsito seguiu igual enquanto os filtros escureciam feito nanquim.' },
    },
  },
  dis_sinkhole_plaza: {
    title: 'Cratera no Centro Engole Parada',
    text: 'Perto de {transitMode}, uma cratera partiu o asfalto em {country} de madrugada. Laudos culpam poços fundos: travar bombeio ou concretar logo.',
    media: { state: 'Equipes isolam afundamento urbano sem registro de feridos', market: 'Pedidos de sonar de solo e concreto rápido aceleram', tabloid: 'Pedestres batizaram o buraco e formaram fila organizada para selfies' },
    options: {
      opt_a: { label: 'Congelar extração de água profunda', outcome: 'O subsolo estabilizou aos poucos enquanto usinas refaziam contas.', originTitle: 'Trava de bombeio subterrâneo' },
      opt_b: { label: 'Preencher cratera com concreto rápido', outcome: 'A segunda-feira fluiu no horário; geólogos deixaram uma nota cortês.' },
    },
  },
  dis_acidrain_stack: {
    title: 'Chuva Ácida Corrói Estátuas Históricas',
    text: 'Entre {heritageGuild}, guardiões levaram lascas corroídas à câmara de {country}. Ministros avaliam filtros em chaminés ou verniz nas obras.',
    media: { state: 'Conservadores reúnem-se com indústria sobre emissões', market: 'Fabricantes de lavadores de gás sobem; fundições antigas caem', tabloid: 'Resina nova deixou estátuas seculares brilhando igual boneco na caixa' },
    options: {
      opt_a: { label: 'Exigir filtros em chaminés pesadas', outcome: 'A chuva voltou mansa; mestres sorriram enquanto margens encolheram.' },
      opt_b: { label: 'Selar monumentos com resina clara', outcome: 'Fornos não pararam um turno; restauradores passaram pincel suspirando.' },
    },
  },
  dis_asteroid_drill: {
    title: 'Asteroide Próximo Gera Debate de Defesa',
    text: 'Antes mesmo de {sciFiTwist}, radares acharam risco ínfimo de passagem sobre {country}. Cientistas pedem antena conjunta; práticos, silos.',
    media: { state: 'Astrônomos reforçam que a chance de impacto segue irrisória', market: 'Construtoras de antenas e silos secos registram movimento', tabloid: 'Em {mediaTrope}, apostam que a rocha miraria direto no arquivo fiscal' },
    options: {
      opt_a: { label: 'Cofinanciar radar global de desvio', outcome: 'Prestígio científico decolou; eleitores perguntaram pelo sinal do celular.' },
      opt_b: { label: 'Encher silos urbanos subterrâneos', outcome: 'A despensa acalmou o país enquanto astrônomos guardavam slides.' },
    },
  },
  econ_crash_bailout: {
    title: 'Banco Regional Balança Sob Rumores',
    text: 'Em {flagshipIndustry}, a liquidez secou e filas de saque dobraram esquinas em {country}. Banco central indaga: salvar só poupadores ou títulos?',
    media: { state: 'Supervisão reafirma solidez dos colchões bancários centrais', market: 'Spreads subordinados abrem com corrida por ativos seguros', tabloid: 'Fila do saque levou banquinho, {civicDrink} e dicas ousadas de ação' },
    options: {
      opt_a: { label: 'Garantir só poupança; deixar bônus', outcome: 'Feirantes vibraram alto; mesas de dívida cancelaram banquetes.' },
      opt_b: { label: 'Recapitalizar tudo via dívida pública', outcome: 'O pânico sumiu ao meio-dia enquanto a dívida crescia em silêncio.' },
    },
  },
  econ_inflation_basket: {
    title: 'Cesta Básica Sobe Mês Após Mês',
    text: 'Itens de {foodRitual} encareceram em todo o mercado de {country}. Tesouro cogita tabelar básicos; banco central mira a taxa de juros.',
    media: { state: 'Estatística divulga revisão trimestral da cesta familiar', market: 'Varejo e juros soberanos oscilam com falas oficiais', tabloid: 'Até o cargo {satireTitle} apareceu desembrulhando sanduíche frio' },
    options: {
      opt_a: { label: 'Tabelar básicos com reembolso estatal', outcome: 'As mesas respiraram na hora, mas prateleiras esvaziaram antes do caminhão.', originTitle: 'Teto de preços na cesta' },
      opt_b: { label: 'Subir a taxa básica de juros', outcome: 'Os preços esfriaram no prazo; mutuários fitaram alertas em silêncio.', originTitle: 'Alta de juros do BC' },
    },
  },
  econ_boom_windfall: {
    title: 'Salto nas Exportações Enche o Caixa',
    text: 'Remessas de {exportGood} renderam superávit inesperado ao caixa de {country}. Deputados disputam abater dívida ou pagar dividendo cidadão.',
    media: { state: 'Balança comercial e receita superam projeção orçamentária', market: 'Perspectiva soberana melhora e varejo aguarda consumo', tabloid: 'No almoço, cidadãos já gastaram o cheque hipotético de três jeitos' },
    options: {
      opt_a: { label: 'Abater dívida soberana mais cara', outcome: 'Agências aplaudiram firme; famílias acharam virtude fiscal abstrata.' },
      opt_b: { label: 'Enviar dividendo único aos cidadãos', outcome: 'Multidões lotaram {marketHub} à noite sob murmúrios de economistas.' },
    },
  },
  econ_other_guild: {
    title: 'Cooperativas Encaram Hipermercados',
    text: 'Grupo {heritageGuild} recorreu ao governo de {country} com redes gigantes mirando os bairros. Comércio avalia cortar taxas ou abrir âncoras.',
    media: { state: 'Ministério estuda equilíbrio entre pequenas lojas e redes', market: 'Expansão do grande varejo aguarda regras de zoneamento', tabloid: 'Padeiros prometem cerco de amostra grátis se abrir hipermercado' },
    options: {
      opt_a: { label: 'Cortar taxas de lojas artesanais', outcome: 'O charme das travessas ficou intacto; caçadores de atacado suspiraram.' },
      opt_b: { label: 'Receber hipermercados âncora', outcome: 'Receita e turnos saltaram; letreiros antigos foram parar em museus.' },
    },
  },
  econ_debt_bond: {
    title: 'Juros em Alta Apertam o Tesouro',
    text: 'Painéis em {metroHub} mostraram custo de dívida em alta para {country}. Finanças propõe títulos à diáspora ou concessão de pedágios.',
    media: { state: 'Tesouro detalha plano de prazos para obras de capital', market: 'Concessões rodoviárias atraem fundos globais de infra', tabloid: 'Motoristas decoraram atalhos antes de pintarem a primeira cabine' },
    options: {
      opt_a: { label: 'Emitir títulos populares à diáspora', outcome: 'Compradores patrióticos encheram o livro, com futuros cupons na agenda.' },
      opt_b: { label: 'Conceder rodovias com pedágio', outcome: 'Dinheiro jorrou no caixa; motoristas fuzilaram as novas tarifas.' },
    },
  },
  econ_tradewar_quota: {
    title: 'Aduana Externa Trava Remessas Locais',
    text: 'Caixas de {exportGood} pararam em inspeções surpresa lá fora, abalando fábricas de {country}. Opções: cotas espelho ou feiras de compradores.',
    media: { state: 'Enviados registram queixa formal por atrasos abruptos', market: 'Fábricas exportadoras buscam diversificar destinos', tabloid: 'Gatos do porto quase adotaram as caixas retidas como camas' },
    options: {
      opt_a: { label: 'Aplicar cotas tarifárias de resposta', outcome: 'A plateia aplaudiu a receita, mas os dois cais ficaram mudos.' },
      opt_b: { label: 'Promover feiras rápidas alternativas', outcome: 'Novos contratos-piloto amorteceram o golpe; falcões acharam brando.' },
    },
  },
  econ_chips_fab: {
    title: 'Proposta de Chips Chega à Mesa',
    text: 'Com base em {flagshipIndustry}, consórcio convidou {country}: subsidiar sala limpa local ou aderir a um polo enxuto de design aberto.',
    media: { state: 'Conselho avalia propostas de microeletrônica de ponta', market: 'Parques industriais e fornecedores de silício se animam', tabloid: 'Folheto garantiu que água da torneira já serve para lavar wafers' },
    options: {
      opt_a: { label: 'Subsidiar sala limpa local de chips', outcome: 'Alas sem poeira subiram rápido enquanto tesouro e rede emagreciam.', originTitle: 'Sala limpa local de chips' },
      opt_b: { label: 'Entrar em polo aberto de design', outcome: 'Engenheiros plugaram em labs de topo; fãs de galpão sentiram falta.' },
    },
  },
  econ_housing_zoning: {
    title: 'Aluguéis Expulsam Jovens do Centro',
    text: 'Perto de {youthTrend}, aluguéis passaram o salário inicial em {country}. Planos: adensar eixos de transporte ou limitar juros ao 1º imóvel.',
    media: { state: 'Agências urbanas debatem moradia acessível para jovens', market: 'Construtoras e bancos observam votação de zoneamento', tabloid: 'Anúncio cobra extra por vista de uma telha de {civicLandmark}' },
    options: {
      opt_a: { label: 'Adensar lotes junto a {transitMode}', outcome: 'Apartamentos brotaram rápido; vizinhos discutiram sombra o verão todo.', originTitle: 'Adensamento em eixos viários' },
      opt_b: { label: 'Limitar juros do primeiro imóvel', outcome: 'Novos donos brindaram chaves enquanto bancos e técnicos suavam.' },
    },
  },
  econ_tax_digital: {
    title: 'Apps Globais Registram Lucro Fora',
    text: 'Serviços de {youthTrend} faturaram alto em {country}, mas pagaram imposto mínimo. Receita propõe taxa digital ou créditos de P&D local.',
    media: { state: 'Fisco atualiza diretrizes de comércio digital externo', market: 'Empresas de software monitoram minuta de taxa local', tabloid: 'Contadores admiram: nuvem fica no céu, recibo prefere ilhota ao sol' },
    options: {
      opt_a: { label: 'Criar imposto local sobre venda digital', outcome: 'Cofres encheram rápido e assinaturas subiram duas moedinhas.' },
      opt_b: { label: 'Trocar créditos de P&D por escritórios', outcome: 'Polos de código abriram vagas locais, reduzindo a arrecadação atual.' },
    },
  },
  econ_crypto_sandbox: {
    title: 'Quiosques de Token Lotam Esquinas',
    text: 'Diante de {marketHub}, caixas piscantes de moedas multiplicaram em {country}. Reguladores avaliam sandbox licenciado ou banir carteiras.',
    media: { state: 'Banco central alerta poupadores sobre tokens sem lastro', market: 'Fintechs reguladas divergem com debate de licenças', tabloid: 'Mercearias sorriem ao logo digital, mas dão troco só em cédula' },
    options: {
      opt_a: { label: 'Abrir sandbox regulatório licenciado', outcome: 'Fundadores elogiaram ousadia; compliance vigiou alertas às 3h.' },
      opt_b: { label: 'Banir carteiras de varejo sem lastro', outcome: 'Poupadores escaparam de tombos; fóruns soltaram música irônica.' },
    },
  },
  econ_strike_rail: {
    title: 'Condutores Pedem Escala de 4 Dias',
    text: 'Diante de {transitMode}, faixas pararam o trajeto em {country} por escalas menores: assinar reajuste gradual ou liberar vans privadas.',
    media: { state: 'Mediadores convocam reunião sobre turnos do transporte', market: 'Caronas e oficinas de bicicleta relatam alta procura', tabloid: 'Passageiros culparam o atraso por dois copos extras de {civicDrink}' },
    options: {
      opt_a: { label: 'Dar reajuste gradual e turno flexível', outcome: 'Frota rodou com sorrisos, acompanhada de subsídio mais gordo.' },
      opt_b: { label: 'Liberar alvarás a vans privadas', outcome: 'Vans peculiares cobriram rotas sob megafones até o anoitecer.' },
    },
  },
  econ_tariff_wto: {
    title: 'Corte Tarifário Testa Velhas Fábricas',
    text: 'Nomes de {flagshipIndustry} lotaram escadarias quando cortes abriram prateleiras em {country}: manter agenda ou pedir pausa temporária.',
    media: { state: 'Comércio revisa metas multilaterais de redução tarifária', market: 'Importados recuam enquanto linhas antigas ficam para trás', tabloid: 'Mal o biscoito rival baixou, latas clássicas dobraram o logotipo' },
    options: {
      opt_a: { label: 'Manter cortes tarifários agendados', outcome: 'Consumidores ganharam opções e prestígio; teares antigos suaram.' },
      opt_b: { label: 'Acionar pausa temporária de proteção', outcome: 'Plantas antigas tomaram fôlego sob olhares silenciosos de enviados.' },
    },
  },
  econ_pension_cliff: {
    title: 'Geração Prateada Pressiona Previdência',
    text: 'A cada {festival}, cresce a ala de aposentados em {country}. Atuários alertam: indexar idade à vida média ou usar títulos verdes.',
    media: { state: 'Relatório atuarial abre debate entre gerações sobre pensões', market: 'Títulos soberanos verdes longos mantêm demanda firme', tabloid: 'Estagiários brincam que se aposentam a tempo de {sciFiTwist}' },
    options: {
      opt_a: { label: 'Indexar aposentadoria à vida média', outcome: 'Contas ficaram no azul; resmungos na copa ferveriam três chaleiras.', originTitle: 'Fórmula indexada de pensão' },
      opt_b: { label: 'Destinar ganhos verdes às pensões', outcome: 'Pais e jovens aplaudiram enquanto o Tesouro buscava verba viária.' },
    },
  },
  pol_parliament_filibuster: {
    title: 'Orçamento Trava em Discurso Sem Fim',
    text: 'Dentro de {civicLandmark}, a oposição chegou à 30ª hora lendo receitas no orçamento de {country}: limitar fala ou acolher emendas rivais.',
    media: { state: 'Parlamentares seguem em exame prolongado do orçamento', market: 'Empreiteiras seguram gastos à espera da votação', tabloid: 'Estômago de taquígrafos roncou alto na parte de {foodRitual}' },
    options: {
      opt_a: {
        label: 'Usar capital político para encerrar',
        outcome: 'O martelo bateu antes da meia-noite sob tampos de mesa batendo.',
        fallbackOutcome: 'Sem votos para corte, o debate varou a aurora num acordo tímido.',
      },
      opt_b: { label: 'Incluir emendas locais da oposição', outcome: 'Todos sorriram na foto; doze microviadutos entraram na página 90.' },
    },
  },
  pol_protest_plaza: {
    title: 'Estudantes Acampam Contra Tarifa',
    text: 'Ante {civicLandmark}, barracas estudantis contestam tarifas de {transitMode} em {country}. Opções: audiência ao vivo ou área em parque.',
    media: { state: 'Líderes cívicos pedem diálogo sobre tarifa de transporte', market: 'Movimento central desvia de leve ao redor da praça', tabloid: 'Acampados montaram mesa de prova e jarra livre de {civicDrink}' },
    options: {
      opt_a: { label: 'Promover audiência pública na TV', outcome: 'Cortes afiados viralizaram, tarifa cedeu pouco e civis aplaudiram.' },
      opt_b: { label: 'Transferir atos para parque próprio', outcome: 'O piso central amanheceu limpo; jornais do campus capricharam no traço.' },
    },
  },
  pol_scandal_invoice: {
    title: 'Nota de Banquete Vira Chuva de Memes',
    text: 'Item de {bureaucracyProp} soltou recibo manchado de molho e o jantar de {country} virou piada: abrir livros ou abafar via operador.',
    media: { state: 'Auditoria confirma revisão de recibos oficiais de recepção', market: 'Reservas de banquetes de luxo esfriam perto de ministérios', tabloid: 'Em {mediaTrope}, deram garfo de ouro ao prato: {foodRitual}' },
    options: {
      opt_a: { label: 'Publicar notas em auditoria aberta', outcome: 'Dois assessores saíram; o rubor breve rendeu confiança pública.' },
      opt_b: {
        label: 'Quitar e silenciar via operador',
        outcome: 'O ruído morreu na sexta, restando um auditor de sobrancelha erguida.',
        fallbackOutcome: 'Com caixa discreto curto, jornais de domingo imprimiram tudo em cor.',
      },
    },
  },
  pol_other_holiday: {
    title: 'Câmara Debate Novo Feriado Cívico',
    text: 'Logo após {festival}, deputados propõem nova data no calendário de {country}: feriado pago de lazer ou dia nacional de voluntariado.',
    media: { state: 'Legislativo abre consulta pública sobre nova data cívica', market: 'Turismo comemora enquanto chefes de turno pedem cautela', tabloid: 'Pesquisa: eleitor homenageia qualquer tijolo que dê sono extra' },
    options: {
      opt_a: { label: 'Criar feriado cívico remunerado', outcome: 'Passagens e carne sumiram rápido; fábricas sorriram com esforço.' },
      opt_b: { label: 'Instituir dia de serviço comunitário', outcome: 'Parques ganharam mudas e bancos limpos; dorminhocos suspiraram.' },
    },
  },
  pol_election_audit: {
    title: 'Recontagem Apertada Divide Zonas',
    text: 'Pilhas de {bureaucracyProp} encheram cartórios em {country} após placar mínimo. Opções: publicar comprovantes em papel ou urnas digitais.',
    media: { state: 'Junta eleitoral segue rito legal para recontagem local', market: 'Fornecedores de TI cívica e gráficas ganham atenção', tabloid: 'Fiscais secaram três bules de {civicDrink} contando votos no sono' },
    options: {
      opt_a: { label: 'Publicar auditoria completa em papel', outcome: 'Saiu dois dias depois, mas nem derrotados acharam defeito.' },
      opt_b: { label: 'Acelerar quiosques de voto selados', outcome: 'Resultado veio igual encomenda; antigos confiam mais no papel.' },
    },
  },
  pol_coup_rumor: {
    title: 'Treino Noturno em Quartel Gera Boato',
    text: 'Fios de {mediaTrope} especularam sobre luzes em quartéis de {country}. Assessores sugerem rodar comandos cedo ou elevar auxílio-moradia.',
    media: { state: 'Defesa esclarece exercício rotineiro de prontidão noturna', market: 'Moeda oscilou em queda breve e recuperou-se à tarde', tabloid: 'Eram fogões novos no rancho, mas a rede escreveu série de 8 atos' },
    options: {
      opt_a: {
        label: 'Alternar generais de guarnição cedo',
        outcome: 'O controle civil venceu firme sob continências bem rígidas.',
        fallbackOutcome: 'Ordens travaram em atrasos frios e boatos duraram duas semanas.',
      },
      opt_b: { label: 'Reajustar moradia e renda dos quartéis', outcome: 'O moral subiu na hora; deputados civis encararam a fatura.' },
    },
  },
  pol_referendum_clock: {
    title: 'Fim da Troca de Hora Bate Assinaturas',
    text: 'Com {civicDrink} à mão, madrugadores pediram fim da troca de relógio em {country}. Gabinete avalia plebiscito ou painel técnico.',
    media: { state: 'Petição sobre fuso fixo supera validação de assinaturas', market: 'Malhas férreas e setor elétrico simulam horário permanente', tabloid: 'Só relógios de micro-ondas venceram, certos a cada seis meses' },
    options: {
      opt_a: { label: 'Convocar plebiscito nacional vinculante', outcome: 'Votação bateu eleição local; nada une mais que uma hora extra.' },
      opt_b: { label: 'Deixar painel técnico fixar o fuso', outcome: 'Gráficos impecáveis; povo duvida que peritos peguem ônibus cedo.' },
    },
  },
  pol_census_paper: {
    title: 'Censo Decenal Fica Atrás da Meta',
    text: 'Metade de {bureaucracyProp} ficou sem resposta pelo país em {country}. Estatísticos indagam: contratar recenseadores ou cruzar fiscos.',
    media: { state: 'Instituto pede envio rápido do questionário domiciliar', market: 'Vagas temporárias e ferramentas de dados ampliam verba', tabloid: 'Agentes somaram doze chás grátis e três tentativas de cupido' },
    options: {
      opt_a: { label: 'Contratar recenseadores de bairro', outcome: 'Dados ricos vieram com empregos e contas notáveis de sapateiro.' },
      opt_b: { label: 'Cruzar registros fiscais e civis', outcome: 'Rápido e barato; juristas de privacidade acamparam na porta.' },
    },
  },
  pol_constitution_term: {
    title: 'Comissão Revisa Freios do Executivo',
    text: 'Em {civicLandmark}, juristas entregaram parecer sobre equilíbrio em {country}: ampliar revisão do senado ou agilizar decretos do gabinete.',
    media: { state: 'Comissão constitucional entrega estudo não vinculante', market: 'Mesas externas avaliam previsibilidade institucional', tabloid: 'O debate migrou de divisão de poderes para veto no controle da TV' },
    options: {
      opt_a: { label: 'Reforçar controle da câmara alta', outcome: 'Índices legais brilharam; urgências passaram a andar em passo lento.' },
      opt_b: { label: 'Agilizar poder de decreto do gabinete', outcome: 'Licenças voaram no sinal verde; juristas escreveram textos ácidos.' },
    },
  },
  pol_bureaucracy_portal: {
    title: 'Carimbos Consomem Meio Expediente',
    text: 'Cada {bureaucracyProp} exigia sete carimbos em {country}, exaurindo lojistas. Reformistas propõem portal único ou guichês noturnos.',
    media: { state: 'Serviço público revisa filas para abertura de alvarás', market: 'Empresas de portal gov-tech preparam propostas', tabloid: 'Clientes da fila elegeram seu próprio {satireTitle} honorário' },
    options: {
      opt_a: { label: 'Criar portal digital de acesso único', outcome: 'Alvarás saíram em três minutos; veteranos lustram velhas almofadas.' },
      opt_b: { label: 'Abrir guichês à noite e fins de semana', outcome: 'Idosos offline aplaudiram o trato; tinta vermelha bateu recorde.' },
    },
  },
  pol_lobby_register: {
    title: 'Setores Redigem Minuta de Lei Pronta',
    text: 'Blocos de {flagshipIndustry} entregaram artigos adotados vírgula por vírgula em {country}. Debate: agenda de lobby ou conselhos mistos.',
    media: { state: 'Comitê de ética avalia regras de transparência setorial', market: 'Equipes de compliance acompanham minutas de divulgação', tabloid: 'Repórteres notaram que só a data da capa era texto original' },
    options: {
      opt_a: { label: 'Exigir registro público de lobby', outcome: 'Luz nos corredores rendeu aplausos; chás de lobby esvaziaram.' },
      opt_b: { label: 'Criar conselhos consultivos formais', outcome: 'Minutas práticas atraíram capital sob lupas de observadores.' },
    },
  },
  pol_media_broadcaster: {
    title: 'TV Pública Perde Público Jovem',
    text: 'Cortes de {mediaTrope} afastaram jovens do canal estatal de {country}. Cultura avalia financiar redações locais ou liberar anúncios.',
    media: { state: 'Emissora pública revisa estratégia multiplataforma', market: 'Anunciantes reavaliam faixas do noticiário noturno', tabloid: 'Âncoras vestiram moletom na chamada com cara de alerta de ciclone' },
    options: {
      opt_a: { label: 'Financiar redações locais autônomas', outcome: 'Furos cívicos floresceram — às vezes corando o próprio gabinete.' },
      opt_b: { label: 'Liberar anúncios na TV pública', outcome: 'O déficit sumiu; boletins solenes agora cortam para jingle de sabão.' },
    },
  },
  pol_court_backlog: {
    title: 'Processos Comerciais Levam Três Anos',
    text: 'Montes de {bureaucracyProp} travaram varas em {country} com ações de três anos. Justiça propõe mediação ou pequenas causas digitais.',
    media: { state: 'Judiciário apresenta plano em fases contra estoque', market: 'Contratos mais céleres animam pequenos credores', tabloid: 'Rivais brigando por placa já trocam mimos a cada {festival}' },
    options: {
      opt_a: { label: 'Ampliar painéis cívicos de mediação', outcome: 'Acordos saíram antes de esfriar {civicDrink}, mantendo a paz.' },
      opt_b: { label: 'Lançar pequenas causas digitais', outcome: 'Filas derreteram com aplauso empresarial; fãs de tribunal chiaram.' },
    },
  },
  pol_union_gig: {
    title: 'Entregadores Formam Guildas de Rua',
    text: 'Junto a {marketHub}, entregadores de {country} cobraram regras firmes. Trabalho avalia acordo coletivo ou poupança portátil.',
    media: { state: 'Ministério ouve plataformas e entregadores sobre proteção', market: 'Margens de entrega reagem às novas propostas', tabloid: 'Delegados ainda entregaram dois lotes de {foodRitual} no intervalo' },
    options: {
      opt_a: { label: 'Garantir negociação coletiva formal', outcome: 'Piso e bônus de chuva passaram; apps subiram de leve a taxa.' },
      opt_b: { label: 'Criar contas portáteis de benefício', outcome: 'Turnos seguiram ágeis e limpos; sindicatos cobraram mais força.' },
    },
  },
  pol_decentral_mayor: {
    title: 'Prefeitos Pedem Fatia Maior do IVA',
    text: 'Chefes de {metroHub} cobraram de {country} reter mais imposto local. Ministros avaliam descentralizar ou reforçar fundo solidário.',
    media: { state: 'Cúpula federativa debate fórmula nacional de partilha', market: 'Títulos municipais divergem entre polos ricos e rurais', tabloid: 'Prefeitos sacaram calculadoras de bolso em todo intervalo de café' },
    options: {
      opt_a: { label: 'Repassar fatia maior do IVA local', outcome: 'Grandes polos aceleraram obras; vilas remotas mandaram telegramas.' },
      opt_b: { label: 'Concentrar em fundo de equalização', outcome: 'Interior abriu clínicas novas; prefeitos de metrópole suspiraram.' },
    },
  },
  pol_amnesty_fines: {
    title: 'Multas Velhas Acumulam Poeira',
    text: 'Débitos de {transitMode} e guia lotaram gavetas em {country}, custando mais em selo que valor. Opções: anistia ou horas em parques.',
    media: { state: 'Tesouros locais revisam baixa de microdébitos antigos', market: 'Serviços de cobrança postal revisam estimativas', tabloid: 'A multa mais velha é anterior ao neto aprender a pedalar' },
    options: {
      opt_a: { label: 'Dar anistia única a multas leves', outcome: 'Pastas sumiram sob aplausos; bons pagadores cruzaram os braços.' },
      opt_b: { label: 'Trocar multas por mutirão em parques', outcome: 'Canteiros ficaram reais; pessoal de escritório massageou a lombar.' },
    },
  },
  pol_surveillance_cam: {
    title: 'Fornecedor Oferece Reconhecimento Facial',
    text: 'Sobre {infraBottleneck}, empresas ofertaram software facial a {country}. Interior avalia vetar biometria ou restringir a terminais.',
    media: { state: 'Painel de privacidade analisa regras para câmeras urbanas', market: 'Fornecedores de visão monitoram editais municipais', tabloid: 'Pedestres checam se máscaras de {festival} burlam a faixa' },
    options: {
      opt_a: { label: 'Recusar biometria facial de vez', outcome: 'Defensores vibraram aqui e fora; detetives voltaram à sola de sapato.' },
      opt_b: { label: 'Limitar leitura a grandes terminais', outcome: 'Batedores sumiram dos saguões; colunistas soltaram três críticas.' },
    },
  },
  pol_monarchy_heritage: {
    title: 'Ala Histórica Precisa de Telhado Novo',
    text: 'Ao lado de {civicLandmark}, ala cerimonial antiga gotejou em {country}. Cultura divide-se: restauro solene ou museu histórico aberto.',
    media: { state: 'Consulta pública debate reforma de ala palaciana', market: 'Fornecedores de restauro e ingressos turísticos animam-se', tabloid: 'Consenso total: o gato laranja do pátio tem mandato vitalício' },
    options: {
      opt_a: { label: 'Restaurar a casa cerimonial de Estado', outcome: 'Enviados elogiaram telhas reluzentes; {heritageGuild} celebrou.' },
      opt_b: { label: 'Abrir a ala como museu público', outcome: 'Escolas lotaram salas e lojinhas; puristas sentiram falta do silêncio.' },
    },
  },
  pol_coalition_cabinet: {
    title: 'Aliado Menor Ameaça Deixar Gabinete',
    text: 'Por {civicLandmark}, parceiro menor ameaçou sair da base de {country} por ecologia: ceder pasta ambiental ou tocar orçamento enxuto.',
    media: { state: 'Líderes da coalizão negociam pastas a portas fechadas', market: 'Títulos locais operam cautelosos com tratativas na câmara', tabloid: 'Líderes beberam {civicDrink} comparando o acordo a pastorear gatos' },
    options: {
      opt_a: { label: 'Entregar a pasta do meio ambiente', outcome: 'O pacto resistiu e metas verdes andaram; indústrias se mexeram.' },
      opt_b: { label: 'Tocar orçamento minoritário enxuto', outcome: 'O mercado aplaudiu rigor; toda sexta virou suspense no placar.' },
    },
  },
  pol_whistle_shield: {
    title: 'Servidor Vaza Planilha de Cadeiras',
    text: 'Cópia de {bureaucracyProp} vazou online com preços absurdos de cadeiras em {country}. Opções: lei de proteção a denunciantes ou sigilo.',
    media: { state: 'Controladoria examina tabela vazada de compras públicas', market: 'Padrões de transparência de fornecedores voltam ao foco', tabloid: 'Leitores perguntam se a cadeira de luxo também prepara {civicDrink}' },
    options: {
      opt_a: { label: 'Aprovar lei forte ao denunciante', outcome: 'Lances inflados sumiram e diretores ficaram muito educados.' },
      opt_b: { label: 'Apertar regras de sigilo interno', outcome: 'Corredores emudeceram; jornais de domingo emolduraram a charge.' },
    },
  },
  war_skirmish_outpost: {
    title: 'Disparos na Fronteira Assustam Vila',
    text: 'Além de {transitCorridor}, tiros breves em posto assustaram uma vila de {country}. Diplomatas pedem linha direta; generais, reforço.',
    media: { state: 'Defesa e chancelaria pedem calma nos postos de divisa', market: 'Seguro de frete fronteiriço registra leve alta pontual', tabloid: 'Três ovelhas ignoraram sirenes e foram as testemunhas mais calmas' },
    options: {
      opt_a: { label: 'Abrir apuração por linha direta', outcome: 'Feiras reabriram em três dias; falcões reclamaram de brandura.' },
      opt_b: { label: 'Reforçar postos avançados de vigia', outcome: 'A dissuasão endureceu e acalmou nervos; mediadores mandaram notas.' },
    },
  },
  war_worldwar_mobilize: {
    title: 'Rivalidade de Blocos Cobra Alinhamento',
    text: 'Telas de {mediaTrope} reprisaram manobras distantes, levando {country} a pesar neutralidade armada ou escolta a comboios aliados.',
    media: { state: 'Conselho de segurança avalia nova dinâmica de blocos', market: 'Seguro naval e metais de refúgio avançam juntos', tabloid: 'Moradores foram a {marketHub} comprar chá extra para ver notícias' },
    options: {
      opt_a: { label: 'Declarar neutralidade armada firme', outcome: 'Ruas e preços ficaram frios; aliados cortaram adjetivos calorosos.' },
      opt_b: { label: 'Enviar escoltas a comboios aliados', outcome: 'Peso em alianças e prontidão subiram; famílias marcaram datas.' },
    },
  },
  war_nuke_doctrine: {
    title: 'Cartilha Antiga de Abrigo Viraliza',
    text: 'Em {youthTrend}, um folheto antigo de defesa civil viralizou em {country}, reabrindo o debate: renovar sirenes ou pacto antinuclear.',
    media: { state: 'Defesa civil lembra que guias de preparo são rotineiros', market: 'Rádios de emergência e vistorias de abrigo sobem de leve', tabloid: 'Jovens refizeram kits com {foodRitual} em lata e baterias extras' },
    options: {
      opt_a: { label: 'Renovar sirenes e abrigos no subsolo', outcome: 'Testes provaram que funciona — derrubando dezenas de xícaras.' },
      opt_b: { label: 'Assinar pacto regional livre nuclear', outcome: 'Aplausos encheram plenários; técnicos guardaram mapas de reserva.' },
    },
  },
  war_other_reserve: {
    title: 'Depósitos da Reserva Pedem Reforma',
    text: 'Entre {sportObsession}, voluntários pediram modernizar depósitos de {country}: virar corpo de resgate ou comprar viaturas blindadas.',
    media: { state: 'Defesa estuda modernização de uso dual na reserva', market: 'Lances de kits de resgate e caminhões utilitários avançam', tabloid: 'Acharam biscoitos de 20 anos duros o bastante para calçar porta' },
    options: {
      opt_a: { label: 'Converter em batalhões de resgate', outcome: 'Botes e serras ganharam medalhas já na cheia seguinte.' },
      opt_b: { label: 'Comprar utilitários blindados novos', outcome: 'Desfiles ficaram impecáveis e ágeis; verdes olharam o diesel.' },
    },
  },
  war_blockade_stockpile: {
    title: 'Tensão em Estreito Encarece Frete',
    text: 'Mesmo com {energySource}, tensão num gargalo global encareceu cargas de {country}. Opções: ampliar estoques ou diversificar trilhos.',
    media: { state: 'Energia e transportes revisam reservas de rotas externas', market: 'Índices de frete sobem; tanques e ferrovias se beneficiam', tabloid: 'Até feirantes em {marketHub} dão aula de geografia de estreitos' },
    options: {
      opt_a: { label: 'Ampliar depósitos estratégicos', outcome: 'Acalmou o risco de falta, mas pesou em manutenção e carbono.' },
      opt_b: { label: 'Investir em conexões via {transitCorridor}', outcome: 'Alternativas terrestres diluíram riscos e agradaram vizinhos.' },
    },
  },
  war_cyberwar_grid: {
    title: 'Painéis Elétricos Flagram Sondagem',
    text: 'À noite, relés de {energySource} registraram varreduras externas em {country}. Equipes propõem chaves isoladas ou comando cibernético.',
    media: { state: 'Operadores confirmam serviço normal após alertas de rede', market: 'Cibersegurança industrial e diodos físicos avançam', tabloid: 'Veteranos riram: puxar o cabo segue invicto há décadas' },
    options: {
      opt_a: { label: 'Instalar relés manuais sem rede', outcome: 'Intrusos bateram no fio solto; técnicos subiram dois lances a mais.' },
      opt_b: { label: 'Criar comando ativo de ciberdefesa', outcome: 'Talento e dissuasão subiram; entidades cobraram limites claros.' },
    },
  },
  war_drone_swarm: {
    title: 'Drones Baratos Mudam Reconhecimento',
    text: 'Peças de {flagshipIndustry} reescreveram manuais táticos em {country}. Comandos avaliam bloqueadores de sinal ou formar pilotos locais.',
    media: { state: 'Labs de defesa avaliam protocolos de drones de baixa cota', market: 'Eletrônica de bloqueio e escolas de voo ganham pedidos', tabloid: 'Pipa gigante de aposentado confundiu vigia empolgado no terraço' },
    options: {
      opt_a: { label: 'Comprar bloqueadores antidrone em rede', outcome: 'Céus sensíveis trancaram — barrando câmeras piratas em {sportObsession}.' },
      opt_b: { label: 'Formar pilotos locais em larga escala', outcome: 'Capacidade ágil disparou; clubes de hobby viraram estrelas.' },
    },
  },
  war_mercenary_ban: {
    title: 'Empresas Privadas Cortejam Veteranos',
    text: 'Junto a {transitCorridor}, firmas privadas recrutaram veteranos de {country} para escolta. Câmara debate licença rígida ou contrato.',
    media: { state: 'Deputados redigem licenças para segurança privada armada', market: 'Prêmios de escolta em comboios agitam transportadoras', tabloid: 'Folheto parecia resort, mas letra miúda pedia capacete próprio' },
    options: {
      opt_a: { label: 'Licenciar e restringir terceirizadas', outcome: 'Monopólio estatal ganhou elogios; comboios reclamaram do custo.' },
      opt_b: { label: 'Contratar equipes sob licença na rota', outcome: 'Perdas de carga caíram logo; enviados encararam perguntas duras.' },
    },
  },
  war_peacekeep_blue: {
    title: 'ONU Pede Batalhão Médico e de Obra',
    text: 'Ante {civicLandmark}, telegrama azul pediu ajuda de {country} em missão de paz: enviar batalhão médico ou financiar logística.',
    media: { state: 'Chancelaria analisa pedido da ONU por apoio de engenharia', market: 'Hospitais de campanha e pontes modulares ganham foco', tabloid: 'Tropas esconderam latas de {civicDrink} para conquistar aliados' },
    options: {
      opt_a: { label: 'Enviar batalhão médico e de engenharia', outcome: 'Capacetes azuis ganharam respeito lá fora; despedidas emocionaram.' },
      opt_b: { label: 'Contribuir com fundo logístico robusto', outcome: 'Dever cumprido com tropas em casa; o Tesouro encolheu uma fatia.' },
    },
  },
  war_armsrace_budget: {
    title: 'Vizinhos Revelam Radar de Longo Alcance',
    text: 'Em loop, {mediaTrope} exibiu o novo radar vizinho. Em {country}, falcões pedem compra equivalente; pombas, pacto de transparência.',
    media: { state: 'Porta-voz da defesa destaca estabilidade regional equilibrada', market: 'Eletrônica de radar sobe sob olhar atento da área fiscal', tabloid: 'Ouvintes queriam saber se a antena assa gaivotas distraídas' },
    options: {
      opt_a: { label: 'Igualar gasto com radar aéreo novo', outcome: 'O céu ficou cristalino; pastas sociais esconderam suas listas.' },
      opt_b: { label: 'Liderar tratado regional transparente', outcome: 'Bilhões poupados sob aplausos; peritos exigiram vistorias sérias.' },
    },
  },
  war_navy_patrol: {
    title: 'Seguro Contra Pirataria Sobe em Rotas',
    text: 'Escoar {exportGood} por vias partilhadas ficou mais caro para {country}. Armadores avaliam modernizar patrulhas ou rastreio orbital.',
    media: { state: 'Parceiros coordenam passagem segura nas vias comerciais', market: 'Seguros de casco e rastreio orbital atraem contratos', tabloid: 'Capitães brincam: para cada cargueiro, há dois atuários no mar' },
    options: {
      opt_a: { label: 'Reequipar patrulheiros para escolta', outcome: 'Escolta visível derrubou ataques; maçaricos viraram a noite.' },
      opt_b: { label: 'Rachar rede regional de satélites', outcome: 'Olhos conjuntos cobriram tudo barato; velhos lobos estranharam.' },
    },
  },
  war_airstrike_shelter: {
    title: 'Auditoria Testa Tetos de Hospitais',
    text: 'No eixo {metroHub}, engenheiros apontaram tetos frágeis em hospitais de {country}: blindar subsolos ou ampliar radares interceptores.',
    media: { state: 'Saúde e defesa revisam infraestrutura cívica essencial', market: 'Concreto armado e sensores antiaéreos ganham contratos', tabloid: 'Porão blindado acabou de quebra com goteira de vinte anos' },
    options: {
      opt_a: { label: 'Blindar tetos e porões hospitalares', outcome: 'Equipes dormiram em paz — com abrigo extra ante {climateStress}.' },
      opt_b: { label: 'Ampliar rede de radares interceptores', outcome: 'O guarda-chuva fechou bem, fazendo a proposta fiscal tremer.' },
    },
  },
  war_insurgency_roads: {
    title: 'Contrabando Embosca Van em Vale Remoto',
    text: 'Além de {infraBottleneck}, contrabandistas atacaram van fiscal em vale de {country}. Opções: clínicas e estradas ou patrulhas móveis.',
    media: { state: 'Segurança restabelece calma em estradas afastadas do vale', market: 'Pavimentação rural e viaturas entram na pauta fiscal', tabloid: 'Moradores notaram: cartas levam semanas, viaturas chegam ao meio-dia' },
    options: {
      opt_a: { label: 'Investir em clínicas, escolas e vias', outcome: 'Comércio legal secou o contrabando — testando a paciência fiscal.', originTitle: 'Clínicas e vias no vale remoto' },
      opt_b: { label: 'Enviar patrulhas móveis às colinas', outcome: 'Depósitos sumiram logo; barreiras atrasaram carroças de fruta.' },
    },
  },
  war_siege_granary: {
    title: 'Simulação Aponta Estoque de 4 Dias',
    text: 'Apesar de {marketHub}, simulação alertou que cidades de {country} têm só quatro dias de comida: erguer silos ou cinturões agrícolas.',
    media: { state: 'Mesa de segurança alimentar mapeia estoques urbanos', market: 'Construtoras de silos e produtores locais ganham apoio', tabloid: 'Tempero de {foodRitual} sumiu da prateleira horas após a manchete' },
    options: {
      opt_a: { label: 'Construir silos metropolitanos fundos', outcome: 'Reservas encheram para vacas magras, com custo fixo de rodízio.' },
      opt_b: { label: 'Subsidiar cinturões verdes vizinhos', outcome: 'Verdura fresca chegou à mesa garantindo metade da despensa.' },
    },
  },
  war_spy_cipher: {
    title: 'Correio Acha Escuta em Bule Oficial',
    text: 'Ao coar {civicDrink}, um mensageiro de {country} achou microescuta sob o bule. Segurança avalia linhas cifradas ou expulsar adidos.',
    media: { state: 'Chancelaria reforça sigilo nas comunicações diplomáticas', market: 'Telefonia cifrada e varredura eletrônica lotam agendas', tabloid: 'Aposta dos tabloides: gravou só brigas ferozes por açúcar' },
    options: {
      opt_a: {
        label: 'Equipar embaixadas com linhas cifradas',
        outcome: 'A migração ocorreu em silêncio, servindo chiado puro aos espiões.',
        fallbackOutcome: 'Limites técnicos forçaram cifra provisória com remendos tensos.',
      },
      opt_b: { label: 'Expulsar os adidos implicados', outcome: 'Manchetes aplaudiram firmeza; vistos comerciais esfriaram à noite.' },
    },
  },
};

export default EVENT_SKELETONS_A;
