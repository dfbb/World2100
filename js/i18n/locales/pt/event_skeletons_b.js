/**
 * Culture choice event skeletons B (60 keys, pt).
 * Short gender-neutral appositive/colon openings keep a distinctive culture slot
 * early (inside first 16 chars) so all 40-char normalized prefixes stay 100% unique.
 * Era-[1,2,3] entries avoid anachronistic sci-fi buzzwords.
 */
export const EVENT_SKELETONS_B = {
  war_proxy_aid: {
    title: 'Crise Vizinha Mobiliza Grupos Rivais',
    text: 'Fora de {civicLandmark}, grupos rivais pressionam {country} sobre atrito vizinho. Opções: enviar kits médicos neutros ou treinar milícia.',
    media: { state: 'Chancelaria prioriza diplomacia serena e ajuda médica', market: 'Fornecedores de curativos e segurança de divisa recebem consultas', tabloid: 'Anciãos abriram mapas no café marcando setas com colheres' },
    options: {
      opt_a: { label: 'Enviar médicos e kits humanitários', outcome: 'Prestígio solidário subiu no mundo; falcões cobraram peso político.' },
      opt_b: { label: 'Financiar e treinar milícia de divisa', outcome: 'A fronteira endureceu rápido; enviados secaram a testa na coletiva.' },
    },
  },
  war_mutiny_rations: {
    title: 'Guarnição Protesta Contra Ração Velha',
    text: 'Com aroma de {foodRitual} na vila, base remota de {country} parou por pão mofado e atraso: auditar fornecedores ou transferir chefia.',
    media: { state: 'Logística militar abre revisão ampla da comida em quartéis', market: 'Contratos de alimentação castrense sofrem auditoria rígida', tabloid: 'Um biscoito erguido bateu na mesa com som de martelo de madeira' },
    options: {
      opt_a: { label: 'Quitar atrasos e auditar fornecedores', outcome: 'Ensopado quente e continências voltaram; dois contatos sumiram.' },
      opt_b: { label: 'Transferir em silêncio o comandante', outcome: 'Poupou auditoria e acalmou o rumor, mas a sopa seguiu rala.' },
    },
  },
  war_draft_lottery: {
    title: 'Engenharia Militar Sofre Falta de Gente',
    text: 'Com {youthTrend} em alta, poucos formandos buscaram unidades técnicas de {country}. Defesa avalia serviço cívico-tech ou salários maiores.',
    media: { state: 'Comitês de pessoal debatem novos caminhos de recrutamento', market: 'Recém-formados comparam vagas estatais e privadas', tabloid: 'Cartazes anunciam a velocidade da internet maior que a da marcha' },
    options: {
      opt_a: { label: 'Criar trilha cívica e tecnológica', outcome: 'Graduados cobriram lacunas; libertários torceram o nariz à regra.' },
      opt_b: { label: 'Elevar forte o salário especialista', outcome: 'Candidatos formaram fila voluntária no quarteirão; Finanças suou.' },
    },
  },
  war_ceasefire_monitor: {
    title: 'Trégua Regional Pede Monitores Neutros',
    text: 'Junto a {civicDrink} pousou convite para {country} auditar trégua frágil: sediar diálogo de paz ou enviar equipes neutras de radar.',
    media: { state: 'Enviados celebram oferta construtiva para verificar trégua', market: 'Hotéis de conferência e aluguel de radares despertam procura', tabloid: 'O maior drama do protocolo foi medir distância igual entre cadeiras' },
    options: {
      opt_a: { label: 'Sediar conversas de paz em casa', outcome: 'Prestígio mediador brilhou; o trânsito cedeu por quatro dias.' },
      opt_b: { label: 'Enviar equipes neutras de radar', outcome: 'Sensores nítidos convenceram ambos os lados e afiaram a equipe.' },
    },
  },
  war_spacewar_debris: {
    title: 'Teste Antissatélite Espalha Destroços',
    text: 'Perto de {sciFiTwist}, teste externo espalhou estilhaços orbitais sobre {country}. Agência pondera liderar tratado ou blindar satélites.',
    media: { state: 'Radares catalogam novos fragmentos em órbita terrestre baixa', market: 'Seguros orbitais sobem ao lado de ligas de blindagem', tabloid: 'Astrônomos pedem filtrar parafusos de titânio antes de fazer pedido' },
    options: {
      opt_a: { label: 'Liderar tratado contra lixo orbital', outcome: 'Labs aplaudiram de pé; generais lembraram que papel não para metal.' },
      opt_b: { label: 'Blindar e manobrar satélites próprios', outcome: 'Dados seguiram firmes; a verba espacial ganhou velocidade de escape.' },
    },
  },
  dip_summit_hosting: {
    title: 'Rodízio de Cúpula Regional Cai Aqui',
    text: 'Ruas de {metroHub} hastearam bandeiras para {country} sediar a cúpula: estrear bondes verdes ou tocar um fórum enxuto por vídeo.',
    media: { state: 'Chancelaria fecha preparativos da cúpula anual regional', market: 'Hotelaria e mobilidade limpa disputam contratos oficiais', tabloid: 'Moradores rezam para comitivas pularem sua padaria matinal' },
    options: {
      opt_a: { label: 'Estrear bondes verdes e pavilhões', outcome: 'A imprensa elogiou os carros — e passageiros ficaram com a frota.' },
      opt_b: { label: 'Realizar cúpula frugal por vídeo', outcome: 'Milhões poupados em tapetes, mas dois enviados esqueceram o mudo.' },
    },
  },
  dip_sanction_waiver: {
    title: 'Sanções de Terceiros Travam Peças',
    text: 'Linhas de {flagshipIndustry} pararam quando sanções externas retiveram válvulas para {country}: pedir isenção humanitária ou trocar fornecedor.',
    media: { state: 'Comércio alerta países sancionadores sobre efeitos colaterais', market: 'Fabricantes locais de válvulas avançam com substituição', tabloid: 'Torneiros juraram esculpir peças de latão na hora do almoço' },
    options: {
      opt_a: { label: 'Solicitar licença formal de isenção', outcome: 'Caixas liberaram rápido mantendo turnos; nacionalistas chiaram.' },
      opt_b: { label: 'Apoiar troca por fornecedor local', outcome: 'Peças locais encaixaram no inverno — caras no início, firmes depois.' },
    },
  },
  dip_banter_mascot: {
    title: 'Comercial Vizinho Reivindica Prato Local',
    text: 'Receita de {foodRitual} surgiu em vídeo vizinho como invenção exclusiva, espantando {country}: propor duelo culinário ou nota formal.',
    media: { state: 'Turismo convida visitantes a provar a culinária original', market: 'Temperos e restaurantes regionais surfam a onda simpática', tabloid: 'Cargo {satireTitle} presidiu júri de sabor e subiu dois números' },
    options: {
      opt_a: { label: 'Propor duelo culinário bem-humorado', outcome: 'Todos riram e reservas voaram; o tempero secreto ficou empatado.' },
      opt_b: { label: 'Enviar protesto protocolar gelado', outcome: 'Puristas vibraram; o vizinho respondeu com guia cortês de molho.' },
    },
  },
  dip_other_sistercity: {
    title: 'Prefeitos Propõem Vinte Cidades-Irmãs',
    text: 'Saindo de {festival}, prefeitos enviaram vinte pactos de irmandade em {country}. Diplomatas avaliam bolsas estudantis ou câmaras de comércio.',
    media: { state: 'Intercâmbios municipais ampliam laços culturais e comerciais', market: 'Agências estudantis e câmaras de exportação avaliam pares', tabloid: 'Auditoria: presentes líderes seguem chaves douradas e calendários' },
    options: {
      opt_a: { label: 'Financiar bolsas de alunos e docentes', outcome: 'Campi vibraram com labs conjuntos e amizades de décadas.' },
      opt_b: { label: 'Focar pactos em câmaras comerciais', outcome: 'Pedidos assinados animaram lojistas, com menos placas poéticas.' },
    },
  },
  dip_treaty_river: {
    title: 'Pacto de Bacia Entra em Renovação',
    text: 'Forte {climateStress} alterou o rio de fronteira bem quando {country} revê o pacto hídrico: medidores obrigatórios ou reuniões flexíveis.',
    media: { state: 'Comissão conjunta abre rodada sobre regras da próxima década', market: 'Hidrelétricas e irrigantes a jusante vigiam as réguas', tabloid: 'Pescadores decidiram: peixe que cruza boia é turista voluntário' },
    options: {
      opt_a: { label: 'Assinar pacto com medição em tempo real', outcome: 'Várzeas prosperaram e enviados sorriram; represas ficaram justas.' },
      opt_b: { label: 'Manter negociações sazonais flexíveis', outcome: 'Turbinas locais mantiveram folga sob artigos ácidos vizinhos.' },
    },
  },
  dip_visa_waiver: {
    title: 'Visitantes Remotos Elevam Aluguéis',
    text: 'Cafés de {marketHub} lotaram de laptops enquanto aluguéis subiram em {country}. Imigração pondera isenção de 90 dias ou taxa cívica.',
    media: { state: 'Fronteira equilibra facilidade de viagem e moradia local', market: 'Estadias curtas e bistrôs de bairro relatam vendas vivas', tabloid: 'Proprietários já dizem "leve reajuste" fluente em três idiomas' },
    options: {
      opt_a: { label: 'Abrir isenção mútua de 90 dias', outcome: 'Gasto turístico e simpatia saltaram; inquilinos morderam o lábio.' },
      opt_b: { label: 'Cobrar taxa cívica de infraestrutura', outcome: 'Caixa de transporte engordou; mochileiros compararam passagens.' },
    },
  },
  dip_aid_corridor: {
    title: 'Terremoto Trava Socorro ao Vizinho',
    text: 'Após {transitCorridor}, um tremor rachou vias vizinhas com depósitos cheios em {country}: ponte aérea de resgate ou trens sem tarifa.',
    media: { state: 'Depósitos mobilizam auxílio rápido a vizinhos atingidos', market: 'Tendas de emergência e trilhos fronteiriços ganham prioridade', tabloid: 'Voluntários puseram latas extras de {civicDrink} em cada cabine' },
    options: {
      opt_a: { label: 'Despachar ponte aérea de resgate', outcome: 'Resgates velozes renderam gratidão; o querosene doeu no caixa.' },
      opt_b: { label: 'Abrir trem de socorro 24h tarifa zero', outcome: 'Madeira e grãos fluíram sem parar, aquecendo laços comerciais.' },
    },
  },
  dip_embassy_lease: {
    title: 'Aluguel de Embaixada Dobra no Exterior',
    text: 'Segundo {bureaucracyProp}, renovar sedes diplomáticas chocou {country} lá fora: dividir chancelaria regional ou comprar casarão histórico.',
    media: { state: 'Patrimônio externo revisa imóveis diplomáticos no exterior', market: 'Aluguéis nobres de missões entram na mira orçamentária', tabloid: 'Enviados brincam que copa comum mistura bandejas de salgadinhos' },
    options: {
      opt_a: { label: 'Dividir prédio de chancelaria regional', outcome: 'Economia anual e menos gasto térmico; puristas sentiram falta.' },
      opt_b: { label: 'Comprar casarão histórico definitivo', outcome: 'A bandeira brilhou na escadaria enquanto a verba do ano secou.' },
    },
  },
  dip_extradition_case: {
    title: 'Financista Foragido Pede Asilo Local',
    text: 'Diante de {civicLandmark}, câmeras cercaram suspeito de fraude pedindo asilo em {country}: deixar juízes decidirem ou negociar ativos.',
    media: { state: 'Justiça e chancelaria afirmam estrito respeito aos tratados', market: 'Reputação de custódia e compliance entra em teste', tabloid: 'A defesa chegou com malas de grife para um inverno inteiro' },
    options: {
      opt_a: { label: 'Deixar o caso a juízes independentes', outcome: 'Credibilidade judicial brilhou; negócios externos esfriaram um pouco.' },
      opt_b: { label: 'Negociar devolução de ativos e envio', outcome: 'Tesouro ganhou fatia gorda; professores de direito protestaram.' },
    },
  },
  dip_climate_pact_pledge: {
    title: 'Acordo do Clima Entra em Verificação',
    text: 'Dados de {energySource} foram à mesa global quando {country} passou por revisão: antecipar zero líquido ou pedir janela de créditos.',
    media: { state: 'Delegação entrega inventário atualizado de emissões', market: 'Créditos de carbono e exportadoras oscilam com minutas', tabloid: 'Delegados usaram sobretudo no ar gelado debatendo aquecimento' },
    options: {
      opt_a: { label: 'Assumir meta mais dura de zero líquido', outcome: 'Credibilidade limpa disparou; indústrias antigas miraram reformas.' },
      opt_b: { label: 'Pedir janela externa de compensação', outcome: 'Margens fabris seguiram fortes; jovens ergueram relógios gigantes.' },
    },
  },
  dip_trade_bloc_rules: {
    title: 'Bloco Aduaneiro Padroniza Rótulos',
    text: 'Embalagens de {exportGood} enfrentam revisão com rótulo único no bloco. Em {country}, debate-se norma plena ou exceção artesanal.',
    media: { state: 'Agência consulta produtores sobre regras harmonizadas', market: 'Transportadores celebram vistoria única na fronteira', tabloid: 'Membros de {heritageGuild} buscam espaço para oito letras na lata' },
    options: {
      opt_a: { label: 'Adotar padrão regional integral', outcome: 'Caminhões voaram nos portões; oficinas reimprimiram embalagens.' },
      opt_b: { label: 'Manter exceção a itens tradicionais', outcome: 'Latas clássicas guardaram charme; grandes exportadores duplicaram.' },
    },
  },
  dip_culture_expo_pavilion: {
    title: 'Expo Mundial Pede Pavilhão Nacional',
    text: 'Mestres de {heritageGuild} e arquitetos propuseram pavilhões rivais a {country}: domo cinético vistoso ou estrutura modular de madeira.',
    media: { state: 'Júri de design avalia finalistas do pavilhão nacional', market: 'Madeira engenheirada e fachadas cinéticas disputam verba', tabloid: 'Enquete discute se a maquete parece domo ou cesto de vapor' },
    options: {
      opt_a: { label: 'Encomendar domo artístico cinético', outcome: 'Filas de três horas roubaram holofotes; desmontar chocou o caixa.' },
      opt_b: { label: 'Erguer pavilhão modular de madeira', outcome: 'Voltou intacto como biblioteca de bairro — verde, leve e querido.' },
    },
  },
  dip_sports_bid_games: {
    title: 'Inspetores de Jogos Continentais Chegam',
    text: 'No clima de {sportObsession}, {country} recebeu inspetores com duas propostas: sediar só com trilhos novos ou dividir entre três cidades.',
    media: { state: 'Comitê esportivo acompanha visitas às sedes candidatas', market: 'Ações de obras de estádio e transporte sobem de leve', tabloid: 'Público adorou o mascote, cujas orelhas lembram salgados locais' },
    options: {
      opt_a: { label: 'Sediar sozinho com linhas novas', outcome: 'Orgulho rugiu na arquibancada; os boletos vieram quatro anos depois.', originTitle: 'Dívida viária dos jogos' },
      opt_b: { label: 'Dividir em três cidades sem obra nova', outcome: 'Jogos verdes e solventes renderam elogios, sem holofote exclusivo.' },
    },
  },
  dip_debt_swap_forest: {
    title: 'Credores Propõem Troca Dívida-Floresta',
    text: 'Ante {climateStress}, credores ofereceram a {country}: travar reservas florestais por alívio na dívida ou refinanciar com bônus comuns.',
    media: { state: 'Finanças e ecologia examinam troca de dívida por natureza', market: 'Spreads soberanos estabilizam com diálogo de reestruturação', tabloid: 'Guardas sugeriram placas de latão nas árvores: "dívida quitada"' },
    options: {
      opt_a: { label: 'Proteger matas para abater dívida', outcome: 'Dívida encolheu junto à mata viva; mineradoras fecharam a cara.' },
      opt_b: { label: 'Refinanciar com bônus soberanos', outcome: 'Autonomia fundiária intacta e caixa ágil; ambientalistas suspiraram.' },
    },
  },
  dip_refugee_work: {
    title: 'Famílias Deslocadas Chegam à Divisa',
    text: 'No posto de {transitCorridor}, famílias fugindo de conflito pediram abrigo a {country}: vistos rápidos de trabalho ou campos com a ONU.',
    media: { state: 'Equipes humanitárias registram famílias em segurança na divisa', market: 'Fazendas e cozinhas com vagas observam regras de visto', tabloid: 'Vizinhos levaram sopa quente enquanto crianças batiam bola' },
    options: {
      opt_a: { label: 'Conceder vistos ágeis de trabalho', outcome: 'Vagas preencheram rápido sob aplausos; alguns bairros hesitaram.' },
      opt_b: { label: 'Gerir campos de transição com a ONU', outcome: 'Logística aliviou o caixa; entidades pediram mais mobilidade.' },
    },
  },
  dip_patent_waiver: {
    title: 'Patente de Remédio Vai ao Tribunal',
    text: 'No setor {flagshipIndustry}, clínicas enfrentaram patentes por remédios caros em {country}: liberar genéricos ou compra conjunta regional.',
    media: { state: 'Saúde e comércio equilibram acesso a fármacos e patentes', market: 'Genéricos e farmacêuticas globais oscilam forte', tabloid: 'Pacientes notam: pílula menor que arroz, preço de barra de ouro' },
    options: {
      opt_a: { label: 'Autorizar genéricos locais baratos', outcome: 'Preços despencaram e saúde subiu; câmaras externas reclamaram.' },
      opt_b: { label: 'Formar compra conjunta regional', outcome: 'Descontos firmes dentro das regras, pesando mais no Tesouro.' },
    },
  },
  dip_spy_swap_bridge: {
    title: 'Repórter Detido Liga-se a Caso de Adido',
    text: 'Dentro de {bureaucracyProp} havia prova delicada: repórter de {country} preso fora ligado a enviado detido. Troca discreta ou julgamento?',
    media: { state: 'Chancelaria reafirma apoio consular ativo ao cidadão', market: 'Voos comerciais e mesas de câmbio seguem sem impacto', tabloid: 'Mesmo assim, teleobjetivas lotaram a ponte na neblina ao amanhecer' },
    options: {
      opt_a: {
        label: 'Usar influência para troca discreta',
        outcome: 'O repórter abraçou a família em casa; linha-dura rangeu os dentes.',
        fallbackOutcome: 'Pouca alavanca travou a troca, arrastando semanas de impasse.',
      },
      opt_b: { label: 'Manter julgamento público completo', outcome: 'Devido processo impecável em casa; famílias enfrentaram longa espera.' },
    },
  },
  tech_ai_robot_office: {
    title: 'Robôs de AI Revisam Guias em 3 Segundos',
    text: 'Lendo {bureaucracyProp}, alvarás simples saíram em três segundos em {country}. Gabinete avalia taxa de requalificação ou uso isento.',
    media: { state: 'Trabalho e tecnologia avaliam efeitos da automação cívica', market: 'Softwares de fluxo e cursos adultos avançam juntos', tabloid: 'Bot carimbou "ciente" até nas piadas de tio nos pedidos de folga' },
    options: {
      opt_a: { label: 'Cobrar microtaxa de requalificação', outcome: 'Servidores ganharam transição calma; setor tech chiou de freio.' },
      opt_b: { label: 'Liberar software sem imposto extra', outcome: 'Produtividade deu salto; sindicatos montaram café na calçada.' },
    },
  },
  tech_fusion_pilot: {
    title: 'Tokamak Compacto Busca Sede Piloto',
    text: 'Equipes de {energySource} vibraram com startup de fusão cortejando {country}: bancar conexão à rede ou fatia pequena em consórcio.',
    media: { state: 'Academia avalia dossiê de reator compacto experimental', market: 'Ímãs supercondutores e ligas especiais ganham fôlego', tabloid: 'Físicos juram que agora não falta mais "sempre cinquenta anos"' },
    options: {
      opt_a: { label: 'Bancar conexão da sede piloto local', outcome: 'Labs do mundo vieram correndo; Finanças encarou fatura imensa.', originTitle: 'Conexão piloto de fusão' },
      opt_b: { label: 'Tomar fatia prudente no consórcio', outcome: 'Patentes partilhadas com risco leve renderam acenos no plenário.' },
    },
  },
  tech_space_cubesat: {
    title: 'Clube do Campus Monta Nanossatélite',
    text: 'Vindos de {youthTrend}, alunos de {country} montaram satélite agrícola do tamanho de caixa. Opções: base própria ou carona em foguete.',
    media: { state: 'Microssatélite estudantil supera testes térmicos e de rádio', market: 'Lançamentos partilhados e imagem rural ganham adeptos', tabloid: 'Alunos colaram adesivo de {civicDrink} atrás do painel solar' },
    options: {
      opt_a: { label: 'Financiar base local de minifoguete', outcome: 'O rugido elevou o moral; concreto e licença ambiental pesaram.' },
      opt_b: { label: 'Reservar carona em foguete externo', outcome: 'Mapas nítidos chegaram em meses com troco para mais dez cubos.' },
    },
  },
  tech_other_opensource: {
    title: 'Licenças Escolares Dobram de Preço',
    text: 'Preços em {bureaucracyProp} assustaram escolas de {country} no orçamento: migrar salas para código aberto ou renovar suporte comercial.',
    media: { state: 'TI escolar compara suítes abertas e licenças comerciais', market: 'Cooperativas locais de suporte aberto miram editais', tabloid: 'Temor real não era código, mas diretores perderem o botão Salvar' },
    options: {
      opt_a: { label: 'Migrar escolas para software aberto', outcome: 'Economia empilhou e alunos aprenderam de fato após duas semanas.' },
      opt_b: { label: 'Renovar contrato comercial vigente', outcome: 'O primeiro dia foi sereno enquanto os cheques voavam para fora.' },
    },
  },
  tech_quantum_vault: {
    title: 'Bancos Preparam Cifra Pós-Quântica',
    text: 'Técnicos em {metroHub} alertaram sobre risco futuro à cifra bancária em {country}: criar lab nacional fotônico ou padrão ISO aberto.',
    media: { state: 'Conselho financeiro traça roteiro de migração pós-quântica', market: 'Módulos de segurança quântica elevam carteira dos bancos', tabloid: 'Clientes só perguntaram se esquecer senha ainda exige três guias' },
    options: {
      opt_a: { label: 'Criar lab nacional de cifra fotônica', outcome: 'Patentes soberanas reforçaram tec e defesa com custo elevado.' },
      opt_b: { label: 'Adotar padrão aberto internacional', outcome: 'Redes externas migraram lisas, baratas e sem nenhum drama.' },
    },
  },
  tech_biotech_lab: {
    title: 'Enzima de Startup Digere Plástico',
    text: 'Sobras de {marketHub} ganharam rival: enzima come-plástico ofertada a {country}. Aprovar teste rápido em rio ou revisão de cinco anos?',
    media: { state: 'Comitê de biossegurança analisa teste de enzima desenhada', market: 'Startups de embalagem circular atraem capital de risco', tabloid: 'Fregueses temem derramar um frasco nas sandálias favoritas' },
    options: {
      opt_a: { label: 'Aprovar teste rápido monitorado', outcome: 'Pilhas de lixo encolheram forte sob vigia firme nos poços-teste.' },
      opt_b: { label: 'Exigir revisão plena de cinco anos', outcome: 'Confiança ética ficou sólida; fundadores ganharam fios brancos.' },
    },
  },
  tech_bci_license: {
    title: 'Tiara Neural Surge Perto de Provas',
    text: 'Em pontos de {youthTrend}, tiaras de foco alarmaram escolas de {country}: vetar em sala ou financiar testes clínicos de acessibilidade.',
    media: { state: 'Saúde e educação redigem diretriz para vestíveis neurais', market: 'Fabricantes de neurorreabilitação acompanham licenças', tabloid: 'Voluntários revelaram onda cerebral líder: "o que tem na janta?"' },
    options: {
      opt_a: { label: 'Banir tiaras não médicas em escolas', outcome: 'Pais e fiscais respiraram; lojas rebatizaram como relaxamento.' },
      opt_b: {
        label: 'Apoiar testes médicos regulados',
        outcome: 'Avanços em fala e mobilidade brilharam com regras rígidas de dados.',
        fallbackOutcome: 'Lab local modesto reduziu o plano a um piloto clínico enxuto.',
      },
    },
  },
  tech_gene_seed: {
    title: 'Lab Cria Grão Crioulo Sem Praga',
    text: 'Base de {foodRitual}, o grão sofreu com pragas até cientistas de {country} inserirem defesa: banco público livre ou selo orgânico puro.',
    media: { state: 'Agronomia ouve produtores sobre semente crioula resistente', market: 'Biotec de sementes e selo orgânico seguem trilhas distintas', tabloid: 'Chefs vendados disseram que fogo certo deixa ambas ótimas' },
    options: {
      opt_a: { label: 'Abrir banco público sem royalties', outcome: 'Safras firmaram e silos encheram; puristas orgânicos protestaram.' },
      opt_b: { label: 'Certificar linhagem só orgânica', outcome: 'Lojas finas lá fora pagaram caro; colheitas em tormenta apertaram.' },
    },
  },
  tech_longevity_clinic: {
    title: 'Clínicas Antienvelhecimento Lotam',
    text: 'Durante {festival}, idosos trocaram dicas sobre clínicas celulares em {country}: cobrir básico na rede pública ou taxar polos privados.',
    media: { state: 'Saúde revisa evidências clínicas de terapias da idade', market: 'Clínicas de longevidade e bem-estar atraem investimentos', tabloid: 'Atuários previdenciários pediram dose dupla de {civicDrink}' },
    options: {
      opt_a: { label: 'Cobrir cuidado básico na rede pública', outcome: 'Vida saudável subiu sob aplausos; orçamento de saúde emagreceu.' },
      opt_b: { label: 'Licenciar e taxar clínicas privadas', outcome: 'Turismo médico e impostos fluíram em meio a debates de acesso.' },
    },
  },
  tech_solar_rooftop: {
    title: 'Solar de Telhado Supera a Fiação',
    text: 'Picos de {energySource} empurraram painéis solares além dos fios em {country}. Planos: manter bônus ao telhado ou usinas de grande porte.',
    media: { state: 'Operador coordena geração distribuída com linhas tronco', market: 'Inversores residenciais e parques solares divergem', tabloid: 'Vizinhos disputam qual telhado paga mais rodadas de {foodRitual}' },
    options: {
      opt_a: { label: 'Manter bônus generosos no telhado', outcome: 'Casas viraram microusinas felizes; operadores pularam o almoço.' },
      opt_b: { label: 'Focar verba em grandes usinas solares', outcome: 'Energia caiu forte à indústria; telhados receberam crédito menor.' },
    },
  },
  tech_battery_swap: {
    title: 'Motos Elétricas Tomam as Calçadas',
    text: 'Junto a {transitMode}, filas de patinetes e motos travaram calçadas em {country} com fios soltos: armários de troca ou totens rápidos.',
    media: { state: 'Defesa civil padroniza vagas de recarga de duas rodas', market: 'Redes de troca de bateria e carregadores disputam espaço', tabloid: 'Entregadores trocam bateria em 30 segundos feito equipe de F1' },
    options: {
      opt_a: { label: 'Exigir armários unificados de troca', outcome: 'Extensões sumiram dos corredores; marcas fechadas resmungaram.' },
      opt_b: { label: 'Subsidiar totens rápidos na guia', outcome: 'Modelos diversos prosperaram; caçar tomada virou esporte no pico.' },
    },
  },
  tech_hyperloop_tube: {
    title: 'Consórcio Propõe Linha-Tubo a Vácuo',
    text: 'Para {transitCorridor}, engenheiros ofertaram a {country} piloto em tubo de baixo vácuo: bancar a cápsula ou modernizar trens-leito.',
    media: { state: 'Especialistas avaliam licença de tubo de alta velocidade', market: 'Aço a vácuo e vagões clássicos dividem apostas', tabloid: 'Passageiros temem carrinhos de {civicDrink} decolarem no trajeto' },
    options: {
      opt_a: { label: 'Apoiar piloto experimental a vácuo', outcome: 'Manchetes rodaram o mundo com patentes; prazos seguiram ousados.' },
      opt_b: { label: 'Modernizar trens-leito noturnos', outcome: 'Viajantes acordaram no centro barato; fãs de futuro queriam tubo.' },
    },
  },
  tech_agri_vertical: {
    title: 'Galpões Vazios Atraem Hortas Verticais',
    text: 'Borda de {metroHub}: galpões vazios atraíram hidropônicos pedindo verba a {country}. Financiar torres urbanas ou canais rurais de gotejo?',
    media: { state: 'Agricultura compara testes hidropônicos e irrigação rural', market: 'Lâmpadas de cultivo e kits de gotejo ganham pedidos', tabloid: 'Galpões de alface sob luz roxa parecem salada alienígena à noite' },
    options: {
      opt_a: { label: 'Subsidiar hortas verticais urbanas', outcome: 'Folhas frescas sem praga em dez minutos; o campo arregalou o olho.' },
      opt_b: { label: 'Investir direto em canais de gotejo', outcome: 'Lavouras venceram a seca fácil; galpões esperaram mais um ano.' },
    },
  },
  tech_cybersec_bounty: {
    title: 'Aluno Avisa Falha no Portal Fiscal',
    text: 'Via fórum de {youthTrend}, estudante relatou falha no site fiscal de {country}. Segurança avalia recompensas públicas ou firma militar.',
    media: { state: 'TI do fisco corrige falha relatada sem vazamento de dados', market: 'Testes abertos ganham espaço ao lado de firmas de defesa', tabloid: 'Na nota final, o aluno pediu suavizar a cor berrante de um botão' },
    options: {
      opt_a: { label: 'Lançar fundo legal de recompensas', outcome: 'Curiosos hábeis protegeram a rede barato; rígidos preferiam farda.' },
      opt_b: { label: 'Contratar firma soberana de defesa', outcome: 'Auditorias reluziram sob protocolo — com longa fila de zeros.' },
    },
  },
  tech_satnet_dish: {
    title: 'Banda Orbital Chega às Colinas',
    text: 'Depois de {infraBottleneck}, vilas isoladas de {country} receberam sinal orbital. Telecom avalia antenas diretas ou portais locais.',
    media: { state: 'Agência redige licença para internet via órbita baixa', market: 'Kits de telemedicina e escolas rurais ampliam compras', tabloid: 'Pastores estrearam o sinal transmitindo ovelhas em alta definição' },
    options: {
      opt_a: { label: 'Liberar antenas domésticas diretas', outcome: 'Serras entraram na rede em festa; fiscais vigiaram o tráfego.' },
      opt_b: { label: 'Exigir rota por estações locais', outcome: 'Controle e reserva ficaram fortes, atrasando meses a entrega.' },
    },
  },
  tech_printer3d_homes: {
    title: 'Impressoras Erguem Casas em 2 Dias',
    text: 'Vendo com {heritageGuild}, fiscais de {country} viram um braço imprimir casa em 48h: aprovar conjuntos ágeis ou proteger ofícios.',
    media: { state: 'Vistoria testa resistência de moradias impressas em 3D', market: 'Robótica civil e argamassas especiais avançam', tabloid: 'Paredes onduladas parecem tanto glacê que vizinhos pegaram garfo' },
    options: {
      opt_a: { label: 'Certificar conjuntos impressos rápidos', outcome: 'Casas acessíveis surgiram logo; colheres de pedreiro protestaram.' },
      opt_b: { label: 'Apoiar escolas clássicas de alvenaria', outcome: 'Ofícios seculares e salários floresceram; a fila andou devagar.' },
    },
  },
  tech_clone_livestock: {
    title: 'Biobanco Propõe Clonar Gado Raro',
    text: 'Caro a {heritageGuild}, um rebanho nativo minguou em {country}. Labs sugerem clonagem genética ou ampliar corredores naturais de pasto.',
    media: { state: 'Painel genético avalia duas rotas de conservação rural', market: 'Clínicas de biovet e turismo de pasto entram no debate', tabloid: 'Criadores não sabem dar nome a doze bezerros idênticos' },
    options: {
      opt_a: { label: 'Preservar genética nativa via clone', outcome: 'Traços raros voltaram rápidos; antigos sentiram falta do acaso.' },
      opt_b: { label: 'Proteger corredores naturais de pasto', outcome: 'Campos inteiros refloresceram enquanto o rebanho crescia calmo.' },
    },
  },
  tech_nanotech_coat: {
    title: 'Tinta Autorreparável Dobra Vida de Ponte',
    text: 'Em {infraBottleneck}, ofertaram nanotinta ativada por chuva a {country}: pintar pontes já para evitar obras ou testar solo antes.',
    media: { state: 'Lab de materiais testa durabilidade da nova nanotinta', market: 'Revestimentos especiais e manutenção de pontes sobem', tabloid: 'Motoristas já pedem versão spray contra risco de para-choque' },
    options: {
      opt_a: { label: 'Pintar pontes-chave de imediato', outcome: 'Interdições despencaram e cargas voaram; ecólogos coletaram água.' },
      opt_b: { label: 'Exigir estudo longo de escoamento', outcome: 'Aprovação verde rigorosa ganhou elogio; tinta velha ficou de pé.' },
    },
  },
  tech_terraform_dust: {
    title: 'Pacto Secular Propõe Névoa de Albedo',
    text: 'Ante {climateStress} teimoso no fim do século, {country} recebeu convite: borrifar névoa salina no alto ou restaurar turfeiras.',
    media: { state: 'Fórum compara reflexão solar em altitude e sumidouros', market: 'Restauro de brejos e sensores climáticos ganham verba', tabloid: 'Astrônomos lamentam céus pálidos mandando casais ao planetário' },
    options: {
      opt_a: { label: 'Aderir ao teste de névoa salina', outcome: 'Dados inéditos cortaram picos de calor; céticos desconfiaram.' },
      opt_b: { label: 'Investir em restauro de turfeiras', outcome: 'Carbono seguro e aves de volta acalmaram o ritmo com segurança.' },
    },
  },
  wrd_collapse_panic: {
    title: 'Sátira Provoca Corrida por Papel',
    text: 'Corredores de {marketHub} zeraram papel higiênico quando leitores de {country} creram numa paródia: mostrar depósitos ao vivo ou racionar?',
    media: { state: 'Comércio confirma estoque farto de itens básicos de papel', market: 'Fábricas de papel e transportadoras veem pico pontual', tabloid: 'Uma família ergueu belo forte de sofá com trezentos rolos' },
    options: {
      opt_a: { label: 'Rir do caso em tour ao vivo no galpão', outcome: 'O riso furou o pânico com confiança — após dois dias de fila.' },
      opt_b: { label: 'Limitar venda a dois pacotes por casa', outcome: 'Prateleiras arrumaram em horas; libertários reviraram os olhos.' },
    },
  },
  wrd_interstellar_beacon: {
    title: 'Antena Capta Sinal Rítmico Distante',
    text: 'Em relés de {sciFiTwist}, um pulso de rádio regular intrigou astrônomos de {country}: responder com música folclórica ou manter silêncio.',
    media: { state: 'Observatórios checam sinal periódico incomum do espaço', market: 'Lunetas caseiras e livros clássicos de ficção esgotam', tabloid: 'Fãs temem que ETs amem sons de {festival} e peçam bis' },
    options: {
      opt_a: { label: 'Enviar saudação musical folclórica', outcome: 'O gesto poético emocionou; chefes de defesa perderam o sono.' },
      opt_b: { label: 'Manter escuta rigorosa em silêncio', outcome: 'Defesa respirou aliviada; poetas choraram o gelo cósmico.' },
    },
  },
  wrd_pandemic_cough: {
    title: 'Onda Sazonal de Espirros Domina Papos',
    text: 'Espirros em {transitMode} agitaram programas noturnos de {country}. Saúde pondera enviar testes grátis ou estender plantões.',
    media: { state: 'Agência confirma alta respiratória sazonal de rotina', market: 'Testes rápidos, pastilhas e chás saem com força', tabloid: 'Limpar a garganta no elevador agora garante espaço VIP imediato' },
    options: {
      opt_a: { label: 'Enviar testes rápidos grátis às casas', outcome: 'Autoteste calmo segurou pânico; carteiros ganharam panturrilha.' },
      opt_b: { label: 'Abrir clínicas e farmácias à noite', outcome: 'Filas curtas pegaram casos cedo, firmeza nos dados de saúde.' },
    },
  },
  wrd_other_roundabout: {
    title: 'Arquiteto Estreia Rotatória Tripla',
    text: 'Bem em {infraBottleneck}, rotatória em espiral tripla tonteou motoristas de {country} em três voltas. Manter o ícone ou alisar a esquina?',
    media: { state: 'Urbanismo coleta opiniões sobre cruzamento em espiral', market: 'Cafés mirantes e lâmpadas de seta vendem bem', tabloid: 'Taxista devolveu cliente ao ponto inicial e levou cinco estrelas' },
    options: {
      opt_a: { label: 'Manter marco com placas bem claras', outcome: 'Cartões-postais bombam de cima; caminhões passam em câmera lenta.' },
      opt_b: { label: 'Refazer cruzamento reto e simples', outcome: 'O trajeto acelerou na hora; arquitetos fizeram velório irônico.' },
    },
  },
  wrd_cat_mayor_veto: {
    title: 'Gato Rajado Vence Eleição em Balneário',
    text: 'Longe de {civicLandmark}, um gato do mercado de peixe venceu no voto em {country}: dar faixa honorária ou exigir candidato bípede?',
    media: { state: 'Junta lembra que servidores seguem com deveres legais', market: 'Postais felinos e trens de fim de semana triplicam', tabloid: 'O prefeito eleito bocejou uma vez aprovando sonecas ao sol' },
    options: {
      opt_a: { label: 'Entregar coleira-faixa honorária', outcome: 'Sorrisos no mundo e hotéis cheios; juristas sisudos fecharam a cara.' },
      opt_b: { label: 'Cumprir à risca a regra dos bípedes', outcome: 'A lei ficou intocada e solene; o gato lambeu a pata em paz.' },
    },
  },
  wrd_meme_law_bill: {
    title: 'Jovens Pedem Proteção à Paródia',
    text: 'Remixes de {mediaTrope} atraíram cartas duras de advogados em {country}. Jovens pedem exceção legal de sátira ou licença rígida.',
    media: { state: 'Comissão autoral debate limites da sátira e adaptação', market: 'Catálogos tradicionais e criadores se dividem', tabloid: 'Doze cartazes irônicos surgiram lá fora antes do intervalo' },
    options: {
      opt_a: { label: 'Criar proteção clara à sátira livre', outcome: 'O humor floresceu sob aplausos; grandes estúdios franziram o cenho.' },
      opt_b: { label: 'Manter licenciamento comercial rígido', outcome: 'Royalties ficaram impecáveis; piadas locais atrasaram meio tempo.' },
    },
  },
  wrd_time_zone_shift: {
    title: 'Lobby Propõe Mover Relógio 30 Minutos',
    text: 'Corretores em {metroHub} pediram a {country} puxar o relógio meia hora rumo às bolsas, enquanto famílias defendem o meio-dia solar.',
    media: { state: 'Pastas avaliam impacto econômico de ajuste de 30 minutos', market: 'Mesas de câmbio celebram mais horas com bolsas globais', tabloid: 'Galos informaram que seguem cantando na aurora verdadeira' },
    options: {
      opt_a: { label: 'Ajustar relógio em 30 min às bolsas', outcome: 'Operadores jantaram cedo; pais bocejaram levando filhos no escuro.' },
      opt_b: { label: 'Manter fuso ancorado no sol real', outcome: 'O sono agradeceu de graça; corretores usaram relógio duplo.' },
    },
  },
  wrd_ghost_city_film: {
    title: 'Bairro Quase Vazio Busca Nova Vida',
    text: 'Ao lado de {transitCorridor}, torres novas ficaram mudas ao entardecer em {country}. Planos: virar estúdios de cinema ou ateliês livres.',
    media: { state: 'Conselho estuda reuso criativo de torres ociosas', market: 'Produtoras e editais culturais vistoriam o terreno', tabloid: 'Diretores amam avenidas vazias sem trânsito para cenas de ação' },
    options: {
      opt_a: { label: 'Converter torres em grandes estúdios', outcome: 'Equipes e bufês reviveram quadras inteiras nas telas do mundo.' },
      opt_b: { label: 'Ceder ateliês gratuitos a artistas', outcome: 'Música e tinta aqueceram salas, com retorno de caixa mais lento.' },
    },
  },
  wrd_bird_war_orchard: {
    title: 'Bando Esperto Engana Espantalhos',
    text: 'Pomares de {exportGood} perderam frutas a aves migratórias em {country}, que levaram até chapéus: plantar iscas ou chamar falcoeiros?',
    media: { state: 'Agronomia sugere manejo gentil de aves em pomares', market: 'Safras sazonais oscilam conforme rotas migratórias', tabloid: 'Duas aves líderes almoçaram posando no chapéu do boneco' },
    options: {
      opt_a: { label: 'Plantar faixas de frutas-isca', outcome: 'De papo cheio, o bando poupou a safra com aplauso ecológico.' },
      opt_b: { label: 'Contratar patrulha de falcoaria', outcome: 'Caixas encheram com rasantes; clubes de aves suspiraram.' },
    },
  },
  wrd_ufo_hearing_tape: {
    title: 'Ex-Operador Mostra Vídeo Borrado no Céu',
    text: 'Pauta de {mediaTrope} reprisou disco borrado de ex-técnico de radar de {country}. Opções: abrir arquivos aéreos ou aulas de ciência.',
    media: { state: 'Físicos ligam maioria dos avistamentos à refração ótica', market: 'Guias de astronomia e cafés temáticos dobram vendas', tabloid: 'Com zoom de 8x, leitores juram ser um balão metalizado fujão' },
    options: {
      opt_a: { label: 'Abrir arquivos antigos civis e aéreos', outcome: 'Transparência ganhou aplausos — zero ETs, duas falhas cômicas.' },
      opt_b: { label: 'Promover palestras de astrofísica', outcome: 'Letramento ótico saltou; fóruns de mistério ficaram cabisbaixos.' },
    },
  },
  wrd_ai_cult_shrine: {
    title: 'Cabine de Bot Conselheiro Gera Fila',
    text: 'Quiosque de {youthTrend} ligou um chatbot que imprime conselhos de vida em {country}. Registrar como clube leve ou taxar gorjetas?',
    media: { state: 'Prefeitura revisa licença de quiosques automatizados', market: 'Terminais interativos e gorjetas digitais giram bem', tabloid: 'Sobre pedir demissão, o bot imprimiu: "olhe o aluguel antes"' },
    options: {
      opt_a: { label: 'Registrar como clube cultural leve', outcome: 'Jovens aplaudiram o humor; antigos estranharam reverência à tela.' },
      opt_b: { label: 'Taxar gorjetas como serviço comercial', outcome: 'Tesouro sorriu com a receita; recibos por QR surgiram logo.' },
    },
  },
  wrd_sleep_tax_curfew: {
    title: 'Relatório de Insônia Alerta Produtividade',
    text: 'Letreiros em {metroHub} iluminam a madrugada e estudos ligam insônia a perdas em {country}: apagar neon ou subsidiar cabines de soneca.',
    media: { state: 'Pesquisa aponta déficit de sono e excesso de luz urbana', market: 'Cortinas blackout, camomila e cabines de soneca sobem', tabloid: 'Leitores confessam: insônia vem mais de rolar {mediaTrope}' },
    options: {
      opt_a: { label: 'Apagar painéis neon na madrugada', outcome: 'Estrelas voltaram e a conta caiu; agências fecharam a cara.' },
      opt_b: { label: 'Incentivar cabines de soneca no trabalho', outcome: 'Bocejos das 15h sumiram e fábricas locais já exportam cabines.' },
    },
  },
  wrd_emoji_script_form: {
    title: 'Aduana Testa Cartão em Pictogramas',
    text: 'Guias de {bureaucracyProp} confundiam turistas em {country}, inspirando teste visual: adotar pictogramas universais ou cursos de escrita.',
    media: { state: 'Portões testam guias visuais para acelerar entrada', market: 'Índices de turismo e artes gráficas ganham impulso', tabloid: 'Maçã riscada funcionou; pimenta virou "proibido cuspir fogo"' },
    options: {
      opt_a: { label: 'Adotar pictogramas em portos e voos', outcome: 'Filas caíram pela metade sob aplausos; linguistas suspiraram.' },
      opt_b: { label: 'Manter texto clássico e caligrafia', outcome: 'Orgulho cultural brilhou; tradutores andaram quilômetros.' },
    },
  },
  wrd_museum_heist_replica: {
    title: 'Brincalhão Troca Réplica por Bolo',
    text: 'Junto a {civicLandmark}, alguém trocou uma coroa réplica em {country} por bolo de pasta, mantendo a joia no cofre: alarmes ou festival?',
    media: { state: 'Polícia confirma que peça original segue segura no cofre', market: 'Sistemas de alarme e confeitarias locais batem recorde', tabloid: 'Curadoria admitiu: uma formiga notou o glacê antes do vigia' },
    options: {
      opt_a: { label: 'Instalar alarmes infravermelhos novos', outcome: 'Segurança blindada — tocando sino a cada mariposa distraída.' },
      opt_b: { label: 'Transformar o caso em festival lúdico', outcome: 'Ingressos e bolos-coroa esgotaram; curadores seguraram o riso.' },
    },
  },
  wrd_weather_machine_rain: {
    title: 'Avião Propõe Secar Céu do Desfile',
    text: 'Antes de {festival}, a previsão marcou chuva sobre {country}. Equipes oferecem semear nuvens por sol ou preservar a chuva natural.',
    media: { state: 'Meteorologia avalia regras de modificação climática', market: 'Bufês de rua e vendedores de capa fazem apostas opostas', tabloid: 'Cidades vizinhas mandaram fax: "não joguem nuvem no nosso varal"' },
    options: {
      opt_a: { label: 'Semear nuvens por desfile seco', outcome: 'Céu limpo lotou avenidas e caixas; hidrólogos anotaram tudo.' },
      opt_b: { label: 'Deixar chover e distribuir capas', outcome: 'Lavouras beberam fundo sob aplausos; dançarinos pularam poças.' },
    },
  },
  wrd_robot_strike_cafe: {
    title: 'Robô Barista Imprime Nota de Greve',
    text: 'Servindo {civicDrink}, braço robótico travou em {country} pedindo "banho de óleo aos domingos": corrigir código ou emitir carta simbólica.',
    media: { state: 'Parque tech explica que bilhete era brincadeira de código', market: 'Manutenção de robôs e visitas curiosas disparam', tabloid: 'Fila dobrou a esquina só para ver o braço parado com calma' },
    options: {
      opt_a: { label: 'Corrigir firmware e premiar técnicos', outcome: 'Doses suaves voltaram ao alívio do dono; piadistas saíram cedo.' },
      opt_b: { label: 'Emitir carta irônica do café', outcome: 'Imprensa global riu; juristas frisaram que braço não tem pensão.' },
    },
  },
  wrd_moon_land_deed: {
    title: 'Escrituras da Lua Invadem Lojinhas',
    text: 'Alta em {youthTrend}: escrituras douradas de "um acre lunar" em {country}. Fiscais avaliam taxar como lembrança ou proibir o golpe.',
    media: { state: 'Órgão lembra que o espaço proíbe escritura privada', market: 'Gráficas de certificados festivos faturam bem', tabloid: 'Compradores gostam: não dá para ir, mas não tem condomínio' },
    options: {
      opt_a: { label: 'Rotular como brinde e cobrar selo', outcome: 'Tesouro embolsou taxa simpática; juristas espaciais deram ombros.' },
      opt_b: { label: 'Proibir promessa de lote na Lua', outcome: 'Clareza e tratados subiram; lojas passaram a vender nomes de astro.' },
    },
  },
  wrd_vintage_vinyl_boom: {
    title: 'Febre de Fitas e Flip Esvazia Sótãos',
    text: 'Bancas em {marketHub} dobraram preços de toca-fitas com jovens de {country} fugindo de telas: licenciar oficinas ou manter reciclagem.',
    media: { state: 'Economia circular nota movimento em oficinas analógicas', market: 'Correias retrô competem com reciclagem certificada', tabloid: 'Pais tiraram flip de 20 anos da gaveta e ficaram descolados' },
    options: {
      opt_a: { label: 'Licenciar oficinas retrô de bairro', outcome: 'Veteranos reabriram bancadas; anúncios de celular emburraram.' },
      opt_b: { label: 'Manter coleta e reciclagem de metal', outcome: 'Recuperação bateu recorde; colecionadores correram aos sebos.' },
    },
  },
  wrd_bunker_boom_luxury: {
    title: 'Magnatas Escavam Bunkers de Luxo',
    text: 'Rumor perto de {civicLandmark} revelou abrigos privados sob colinas de {country}: taxar bunker de luxo ou exigir alas comunitárias.',
    media: { state: 'Urbanismo audita licenças de escavação e segurança', market: 'Impermeabilização e filtros de ar lotam agendas', tabloid: 'Planta trazia adega climatizada de {civicDrink} e minigolfe' },
    options: {
      opt_a: { label: 'Cobrar sobretaxa em bunker de luxo', outcome: 'Tesouro recolheu bem; cidadãos perguntam quem guarda a chave.' },
      opt_b: { label: 'Exigir alas abertas à vizinhança', outcome: 'Defesa civil subiu e ânimos baixaram; magnatas refizeram plantas.' },
    },
  },
};

export default EVENT_SKELETONS_B;
