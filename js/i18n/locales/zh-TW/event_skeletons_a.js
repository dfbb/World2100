/**
 * Culture choice event skeletons A (60 keys, zh-TW).
 * Appositive opening clauses place a distinctive culture slot inside the first 14 chars.
 * Era-[1,2,3] entries use era-timeless phrasing (no anachronistic sci-fi terms).
 */
export const EVENT_SKELETONS_A = {
  dis_flood_levee: {
    title: '汛期堤防告急：讓水還是加高',
    text: '{metroHub}一帶水位直逼警戒線，{climateStress}令{country}老舊河堤連夜滲水，內閣須在拆遷滯洪公園與加高混凝土防洪牆之間拍板。',
    media: { state: '防汛指揮部密切監測重點河段水位變化', market: '水利建材與濕地修復工程股短線活躍', tabloid: '河岸長椅已被野鴨正式接管為水上停機坪' },
    options: {
      opt_a: { label: '撥款回購低窪地改建滯洪公園', outcome: '濕地吞下了大半洪峰，建商捂著藍圖長嘆一口氣。', originTitle: '{metroHub}滯洪公園改造' },
      opt_b: { label: '快速加高加固混凝土防洪牆', outcome: '商區保住了乾爽，河道對岸的蘆葦蕩卻徹底沒了蹤影。', originTitle: '{metroHub}防洪牆加高工程' },
    },
  },
  dis_fire_brush: {
    title: '乾季山火煙霾籠罩城區',
    text: '{climateStress}把郊外荒坡烘得像火絨，嗆人煙霾飄進{country}的{metroHub}，消防署呈上計畫焚燒與重型滅火機兩份方案。',
    media: { state: '林火防控部門啟動乾季一級煙霾預警', market: '航空滅火租約與林務保險費率走高', tabloid: '曬在陽台的襯衫自帶淡淡炭火燒烤香氣' },
    options: {
      opt_a: { label: '推行科學計畫焚燒清理枯枝', outcome: '林下燃料大幅減少，只是傳統鄉紳對「以火攻火」唸叨了整季。', originTitle: '林區計畫焚燒防火帶' },
      opt_b: { label: '重金租購大型灑水滅火機群', outcome: '機群低空潑水場面震撼贏得掌聲，財政部長悄悄吞了片胃藥。' },
    },
  },
  dis_other_mudslide: {
    title: '土石流截斷高地要道',
    text: '{transitCorridor}沿線山坡連夜崩塌，{country}多座山村與外部貨運暫時失聯，工程隊爭論該整村搬遷還是滿山打錨索掛鋼網。',
    media: { state: '交通搶險隊伍正全速打通受阻高地幹線', market: '邊坡支護鋼材與地質勘探訂單增加', tabloid: '山羊輕鬆跳過坍方帶，順便圍觀了塞車長龍' },
    options: {
      opt_a: { label: '補貼高危村落遷往安全谷地', outcome: '地質隱患一勞永逸，老人們搬家時仍執意帶走了門前石磨。', originTitle: '{transitCorridor}避險搬遷' },
      opt_b: { label: '滿坡加裝鋼絲網與加固錨桿', outcome: '祖厝與貨運捷徑雙雙保住，每逢暴雨巡山員都得抬頭數螺絲。' },
    },
  },
  dis_quake_code: {
    title: '耐震複查揪出一批脆皮老樓',
    text: '{civicLandmark}周邊老舊建築耐震抽檢紅燈頻閃，{country}營建署拿著厚厚的{bureaucracyProp}請示：強制補強還是先推地震險補貼。',
    media: { state: '營建部門開展城市既有建築耐震安全普查', market: '結構補強承包商與產險族群走勢分化', tabloid: '商辦員工把安全帽擺在{civicDrink}旁當裝飾' },
    options: {
      opt_a: { label: '強制達標補強並提供財政補助', outcome: '鷹架叮噹響了一整年，樓板穩得連搖晃咖啡杯都難。', originTitle: '{civicLandmark}耐震補強令' },
      opt_b: { label: '改發地震險補貼券交給市場消化', outcome: '建商鬆了口氣、稅款也沒掉，只是租客看天花板眼神更謹慎了。' },
    },
  },
  dis_heatwave_siesta: {
    title: '破紀錄熱穹頂烤軟柏油路',
    text: '{marketHub}正午地面燙得能烤薄餅，{climateStress}逼近{country}電網極限，內閣權衡推行午間避暑休市還是全開調峰機組硬頂。',
    media: { state: '氣象部門提醒市民高溫時段減少戶外作業', market: '調峰燃料採購激增，午市零售客流後移', tabloid: '街頭攤販認真討論把免費{civicDrink}列為勞保' },
    options: {
      opt_a: { label: '推行法定午間避暑休市錯峰', outcome: '全民安穩睡了個長午覺，老闆們盯著掉頭的午間營收直撓頭。' },
      opt_b: { label: '全開備用調峰電廠保冷氣供應', outcome: '商場與工廠照常燈火通明，煙囪與電費帳單雙雙創下新高。' },
    },
  },
  dis_volcano_ash: {
    title: '鄰近火山灰雲逼停區域航班',
    text: '{exportGood}眼看就要爛在停機坪，高空火山灰雲迫使{country}大面積停飛，貨主催促政府決定改走鐵路還是給航司發風險補貼。',
    media: { state: '民航與氣象台聯合評估高空火山灰飄散軌跡', market: '陸路貨運運價飆升，航空族群短線承壓', tabloid: '滯留旅客在候機室靠{foodRitual}外送結成同鄉會' },
    options: {
      opt_a: { label: '補貼貨物改道{transitCorridor}陸運', outcome: '鐵路與貨車穩穩接住訂單，碳排放還意外降了一小截。' },
      opt_b: { label: '發放繞飛補貼保住高價值航線', outcome: '急件準時送達海外買家，只是洗飛機引擎的帳單令人倒抽涼氣。' },
    },
  },
  dis_blizzard_salt: {
    title: '寒流暴雪凍住冬季幹線',
    text: '{infraBottleneck}被齊膝積雪封得水洩不通，{country}供暖與貨車補給同步吃緊，內閣必須在動用應急燃料儲備和宣布全市雪假之間二選一。',
    media: { state: '市政除雪與能源保供機制全面啟動', market: '冬季取暖燃料現貨報價陡升', tabloid: '市民端著熱騰騰的{civicDrink}圍觀鏟雪車甩尾' },
    options: {
      opt_a: { label: '動用應急儲備燃料晝夜融雪通車', outcome: '主幹道恢復暢通保住產值，環保學者對著路邊融雪鹽直皺眉。' },
      opt_b: { label: '順勢宣布全國避雪帶薪休整週', outcome: '街頭堆滿奇形怪狀的雪人，單季物流報表則被凍住了一週。' },
    },
  },
  dis_gridout_battery: {
    title: '分區停電敲響配電網警鐘',
    text: '{energySource}在用電尖峰期出力波動，{country}近郊接連遭遇限電，能源官呈上社區微電網儲能與工業錯峰夜班兩套急方。',
    media: { state: '電網調度中心全力維護尖峰負載平衡', market: '分散式儲能與備用發電機詢問度大增', tabloid: '鄰里藉著燭光重拾{foodRitual}，竟沒人低頭滑屏' },
    options: {
      opt_a: { label: '斥資建設社區級微電網與儲能庫', outcome: '停電成了歷史名詞，技術派把變電所吹成了未來雕塑。', originTitle: '社區微電網儲能網' },
      opt_b: { label: '要求高耗能工廠改排離峰夜班', outcome: '國庫分文未花反倒省了錢，廠長和夜班保全一起喝光雙倍{civicDrink}。' },
    },
  },
  dis_smog_plate: {
    title: '冬季逆溫把濃霾鎖在盆地',
    text: '{transitMode}在灰白濃霧裡像海底潛艇般緩行，{country}空氣品質連亮警報，內閣爭辯實行單雙號限行還是免費發放空氣濾網。',
    media: { state: '環保與交管部門聯合發布重污染天氣提醒', market: '家用清淨設備與濾材銷量短線翻倍', tabloid: '氣象主播指著窗外白牆笑稱能見度僅限杯口' },
    options: {
      opt_a: { label: '實施汽機車單雙號限行減排', outcome: '藍天三天後重現，車主群組裡的吐槽聲卻繞城三圈不絕。' },
      opt_b: { label: '採購發放免費家用空氣清淨濾網', outcome: '大家出行自由得以保留，只是濾網黑得比財政報告還快。' },
    },
  },
  dis_sinkhole_plaza: {
    title: '鬧市路面坍塌吞掉半個月台',
    text: '{transitMode}主站前昨夜突然塌出天坑，勘察指向{country}過度抽取地下水，市政廳權衡叫停深井抽水還是速凝混凝土連夜填平。',
    media: { state: '應急部門迅速封控坍塌區域未致人員傷亡', market: '地下管網檢測與速凝水泥需求上升', tabloid: '路人隔著圍籬給大坑起了雅號並排隊打卡' },
    options: {
      opt_a: { label: '凍結地下水開採並修復暗河', outcome: '地基慢慢停止下沉，依賴廉價井水的工廠連夜重算成本。', originTitle: '地下水禁採穩基令' },
      opt_b: { label: '注入速凝混凝土火速恢復通車', outcome: '週一早尖峰準時暢通，地質學家只在備忘錄裡畫了個問號。' },
    },
  },
  dis_acidrain_stack: {
    title: '酸雨把百年雕像蝕出麻點',
    text: '{heritageGuild}怒氣沖沖捧著被酸雨腐蝕的石雕碎屑闖進國會，{country}環保署提出強制冶煉廠裝脫硫塔或給古蹟刷透明樹脂膜。',
    media: { state: '文物保護與工業減排聯席會議召開', market: '煙氣脫硫設備商與傳統冶煉廠悲喜各異', tabloid: '老雕像刷完亮面漆反光得像剛出廠公仔' },
    options: {
      opt_a: { label: '強制工業煙囪加裝脫硫除塵塔', outcome: '雨水恢復清冽，老工匠熱淚盈眶，重工業損益表略微發青。' },
      opt_b: { label: '先給古蹟群塗覆防酸透明樹脂', outcome: '工廠機器一刻沒停，文物修復師邊刷漆邊默默嘆氣。' },
    },
  },
  dis_asteroid_drill: {
    title: '近地小行星虛驚引發防災辯論',
    text: '{sciFiTwist}尚未完工，天文台先測出一顆掠地岩石的微小撞擊機率，{country}科學界力主合建偏轉雷達，務實派只想多囤城市糧倉。',
    media: { state: '太空監測機構強調軌道風險極低但保持追蹤', market: '深空雷達與應急耐儲糧族群同步異動', tabloid: '{mediaTrope}算出岩石若改道大概先砸中稅局' },
    options: {
      opt_a: { label: '出資參與國際深空偏轉監測陣', outcome: '科研聲望節節攀升，普通市民仍疑惑雷達能不能順便修好訊號。' },
      opt_b: { label: '擴建城市地下應急糧倉與水庫', outcome: '貨架穩如磐石民心大安，天文學家遺憾地收起了望遠鏡提案。' },
    },
  },
  econ_crash_bailout: {
    title: '區域銀行擠兌風聲四起',
    text: '{flagshipIndustry}資金鏈驟緊，{country}一家中型銀行門前排起提款長隊，央行急問：只保普通存戶存款，還是連債券交易台一併注資。',
    media: { state: '金融監理機構重申銀行體系流動性總體可控', market: '銀行債利差劇烈波動，避險資產走強', tabloid: '排隊阿伯自帶折凳與{civicDrink}聊起股票' },
    options: {
      opt_a: { label: '兜底普通存戶存款，債主自擔虧損', outcome: '菜市場阿嬤拍手稱快，機構債券經理默默取消了年度晚宴。' },
      opt_b: { label: '舉債全額注資穩住金融交易盤', outcome: '同業市場立刻止血回溫，公債數字與街頭怨氣一起悄悄抬高。' },
    },
  },
  econ_inflation_basket: {
    title: '民生菜籃子價格連月竄升',
    text: '{foodRitual}的食材帳單三個月漲了一截，{country}街頭熱議物價，財政部提議給主食設限價，央行則緊盯著升息按鈕。',
    media: { state: '統計單位發布單季消費者物價指數變動說明', market: '食品零售與債券殖利率對政策高度敏感', tabloid: '連{satireTitle}午休都改吃自家冷三明治' },
    options: {
      opt_a: { label: '補貼並對主食實施臨時限價', outcome: '餐桌立刻鬆了口氣，只是貨架空得比補貨單寫得還勤。', originTitle: '主食臨時限價令' },
      opt_b: { label: '果斷調升基準利率壓住通膨', outcome: '物價曲線被按住抬頭，房貸族看著月繳簡訊陷入長久沉默。', originTitle: '央行鐵腕升息控通膨' },
    },
  },
  econ_boom_windfall: {
    title: '出口暴漲帶來意外財政盈餘',
    text: '{exportGood}在海外賣到斷貨，{country}國庫帳面多出一筆可觀盈餘，朝野激辯該提前還清公債，還是給每位居民發一筆紅利支票。',
    media: { state: '本年度外貿順差與稅收收入雙雙超出預期', market: '主權信用展望獲調升，消費族群翹首以待', tabloid: '市民已替還沒影的紅利支票想好三種花法' },
    options: {
      opt_a: { label: '集中償還高息公共債務降槓桿', outcome: '評等機構頻頻點頭致意，街頭民眾覺得喜悅略顯抽象。' },
      opt_b: { label: '全民派發一次性景氣紅利支票', outcome: '{marketHub}當晚擠得水洩不通，經濟學家在角落輕嘆通膨風險。' },
    },
  },
  econ_other_guild: {
    title: '百年老舖迎戰大型連鎖賣場',
    text: '{heritageGuild}聯名遞交陳情書，稱外來巨型賣場把{country}街坊小店擠到牆角，商務部權衡減免小店規費還是放行旗艦賣場進駐。',
    media: { state: '商務部門調研傳統街區與現代零售協同發展', market: '連鎖零售龍頭選址計畫受政策窗口影響', tabloid: '老掌櫃揚言若賣場進巷口就辦免費試吃戰' },
    options: {
      opt_a: { label: '減免傳統小舖稅費並設保護區', outcome: '老街煙火氣完整保留，追求一站式低價的採購族略感遺憾。' },
      opt_b: { label: '引進旗艦大型賣場激活商業規模', outcome: '稅收與就業立竿見影，幾位老師傅把招牌捐給了城市博物館。' },
    },
  },
  econ_debt_bond: {
    title: '公債殖利率上行逼緊籌資口',
    text: '{metroHub}債券螢幕一片微紅，{country}新一期基建融資成本抬升，財長列出兩策：發行僑民愛國零售債，或出讓國道收費特許權。',
    media: { state: '財政部表示將優化債務期限與多元融資結構', market: '基建特許經營資產估值引國際買家關注', tabloid: '收費站還沒換老闆，司機先學會繞行小道' },
    options: {
      opt_a: { label: '面向本國與僑民發行小額零售債', outcome: '籌資帶著溫情牌順利落袋，只是未來幾年的利息也得按時兌現。' },
      opt_b: { label: '出讓部分幹線收費特許經營權', outcome: '國庫瞬間進帳豐厚，通勤族對著新調價的收費牌翻起白眼。' },
    },
  },
  econ_tradewar_quota: {
    title: '海外口岸突然卡緊本地貨品',
    text: '{exportGood}在主要買家海關被層層複檢，{country}出口商急得直跺腳，外交與貿易團隊爭論是對等設配額反制，還是急辦替代買家展銷會。',
    media: { state: '貿易部門就單邊通關壁壘向有關方嚴正交涉', market: '外向型製造業加速評估多元化訂單管道', tabloid: '滯港貨櫃裡的樣品差點被海關貓當新沙發' },
    options: {
      opt_a: { label: '祭出對等關稅配額強勢反制', outcome: '國內掌聲震天、關稅進帳，兩頭港口卻同時安靜了下來。' },
      opt_b: { label: '撥款火速舉辦多元海外買家洽談會', outcome: '新航線簽下一批試水單，強硬派批評此舉不夠解氣。' },
    },
  },
  econ_chips_fab: {
    title: '晶片封測巨頭拋出落腳競標',
    text: '{flagshipIndustry}迎來升級良機，一家晶片廠邀請{country}競標新園區：豪擲重金建本土無塵室，還是低成本加入跨境設計聯盟。',
    media: { state: '產業部門評估高端半導體供應鏈本土化方案', market: '電子園區用地與精密水電配套概念升溫', tabloid: '招商冊把本地水質誇得能直接洗奈米晶圓' },
    options: {
      opt_a: { label: '重金補貼興建本土封測無塵室', outcome: '無塵車間拔地而起，水電管網和財政儲備同時瘦了一圈。', originTitle: '本土晶片無塵室補貼' },
      opt_b: { label: '輕資產加入跨國晶片開源設計池', outcome: '工程師迅速接軌國際前沿，本土廠房派仍惦記摸得著的產線。' },
    },
  },
  econ_housing_zoning: {
    title: '年輕通勤族被高房價擠出城心',
    text: '{youthTrend}據點周邊房租連年飆漲，{country}畢業生通勤越拉越長，規劃署遞上放寬軌交沿線容積率與封頂房貸利率兩份方案。',
    media: { state: '都發與營建部門研議青年族群安居支持措施', market: '軌交沿線都更預期牽動房產與建材族群', tabloid: '合租廣告把「看得到{civicLandmark}」當加價理由' },
    options: {
      opt_a: { label: '放寬{transitMode}沿線容積率多蓋樓', outcome: '新公寓如雨後春筍冒頭，老街區鄰里為採光吵了整整一夏。', originTitle: '軌交沿線高密擴容令' },
      opt_b: { label: '財政貼息封頂首購族房貸利率', outcome: '首購買家眉開眼笑，財政帳本和商業銀行利差雙雙喊疼。' },
    },
  },
  econ_tax_digital: {
    title: '跨國應用把營收悄悄記在海外',
    text: '{youthTrend}裡最紅的幾款跨國軟體在{country}賺得盆滿缽滿，納稅單卻薄如蟬翼，稅務局請示開徵數位銷售稅還是用研發抵扣換留人。',
    media: { state: '國稅局研議完善跨境數位服務稅收徵管規則', market: '跨國科技服務商密切關注本地稅率動向', tabloid: '會計師感嘆伺服器在雲端，帳單飄去小島' },
    options: {
      opt_a: { label: '開徵本地數位服務銷售稅', outcome: '國庫進帳立竿見影，應用訂閱費悄無聲息漲了兩枚硬幣。' },
      opt_b: { label: '改以本地研發薪酬抵稅換取設點', outcome: '幾座研發中心順利落地招人，國庫短期先讓出了一塊蛋糕。' },
    },
  },
  econ_crypto_sandbox: {
    title: '街角小店冒出成排數位幣兌換亭',
    text: '{marketHub}巷口一夜冒出閃著綠燈的代幣機，{country}央行總裁皺緊眉頭：設持牌監理沙盒觀察，還是一刀切叫停無儲備錢包。',
    media: { state: '金融監理部門提醒民眾防範無背書代幣風險', market: '金融科技合規概念與電力監測族群波動', tabloid: '攤主稱收代幣全憑緣分，找零只認新紙鈔' },
    options: {
      opt_a: { label: '設立持牌有限監理沙盒試點', outcome: '創業者歡呼創新高地，合規官半夜三點還在盯鏈上警報。' },
      opt_b: { label: '果斷禁止無足額儲備代幣錢包', outcome: '散戶免於一夜歸零，極客論壇把央行編進了饒舌段子。' },
    },
  },
  econ_strike_rail: {
    title: '通勤司機要求推行四天輪班制',
    text: '{transitMode}車庫門前拉起整齊布條，{country}工會要求調薪並縮短排班，內閣必須在分階段加薪協議與開放民營接駁牌照間抉擇。',
    media: { state: '勞資調解委員會正就大眾運輸排班展開磋商', market: '早尖峰替代出行與共享運具訂單暴增', tabloid: '不少白領以「等車」為由多喝兩杯{civicDrink}' },
    options: {
      opt_a: { label: '簽署分階段加薪與彈性輪班協議', outcome: '車輪迅速重新滾動，司機笑臉迎客，營運補貼單胖了一圈。' },
      opt_b: { label: '放開民營中小巴臨時接駁牌照', outcome: '運力倒是五花八門地補齊了，工會大聲公在廣場響到天黑。' },
    },
  },
  econ_tariff_wto: {
    title: '降稅時間表讓本土老廠直冒冷汗',
    text: '{flagshipIndustry}中小廠主圍在商務部台階前，抱怨入世減稅讓{country}進口貨湧入太猛，內閣考慮如期降稅還是申請臨時防衛暫停。',
    media: { state: '經貿部門回應多邊關稅減讓與產業轉型關切', market: '進口消費品價格走低，本土傳統製造承壓', tabloid: '外國餅乾降價那天，老牌餅乾悄悄換大字體' },
    options: {
      opt_a: { label: '信守時間表如期推進關稅減讓', outcome: '國際口碑與消費選擇雙贏，部分老舊產線被迫含淚轉行。' },
      opt_b: { label: '援引條款申請階段性防衛暫停', outcome: '老廠贏得寶貴喘息期，貿易夥伴在會場上集體推了推眼鏡。' },
    },
  },
  econ_pension_cliff: {
    title: '人口老化逼近退休金平衡線',
    text: '{festival}裡銀髮方陣越來越龐大，{country}精算師遞來紅色預警：把退休年齡與預期壽命掛鉤，還是劃撥綠色公債收益填坑。',
    media: { state: '年金基金精算報告引發全社會跨世代大討論', market: '長期綠色債券與銀髮照護產業受機構青睞', tabloid: '新鮮人算出退休那天剛好能搭上{sciFiTwist}' },
    options: {
      opt_a: { label: '逐步將退休年齡與預期壽命掛鉤', outcome: '年金帳本長舒一口氣，茶水間怨氣濃得能泡開三壺茶。', originTitle: '彈性延後退休法案' },
      opt_b: { label: '專案劃撥綠色基建債券收益補庫', outcome: '長輩與年輕人齊聲按讚，財政部只好連夜另找基建預算。' },
    },
  },
  pol_parliament_filibuster: {
    title: '預算案卡在馬拉松式冗長辯論',
    text: '{civicLandmark}已連續挑燈辯論三十小時，反對黨把食譜都唸進了{country}預算案，執政黨權衡強行限時還是吸納對手附加條款。',
    media: { state: '國會就年度財政預算草案繼續深入審議', market: '財政撥款進度延遲令承包商略顯觀望', tabloid: '議員唸到{foodRitual}配料時速記員肚子響了' },
    options: {
      opt_a: {
        label: '動用政治資本強行啟動辯論限時',
        outcome: '預算案趕在零點前落槌通過，反對黨氣得把麥克風蓋得山響。',
        fallbackOutcome: '政治籌碼不足以壓住議場，辯論拖到清晨才勉強折衷收場，威信略損。',
      },
      opt_b: { label: '吸納在野黨民生附加條款換取過關', outcome: '各派握手言歡合影留念，預算單末尾多出十幾條地方小工程。' },
    },
  },
  pol_protest_plaza: {
    title: '學生因票價在廣場搭起帳篷陣',
    text: '{civicLandmark}台階前排滿彩色帳篷，{country}大學生抗議{transitMode}票價調漲，內政部請示舉辦直播聽證會還是劃定外圍公園集會區。',
    media: { state: '市政部門呼籲各界透過理性對話反映訴求', market: '市中心商圈人流短線繞行外圍街道', tabloid: '帳篷區自發支起免費{civicDrink}攤與複習角' },
    options: {
      opt_a: { label: '舉辦電視直播市民聽證會正面回應', outcome: '辯論金句洗版全網，票價折衷微調，自由派盛讚民主風度。' },
      opt_b: { label: '禮貌勸導移至外圍指定公園表達', outcome: '中心廣場隔日恢復整潔秩序，學生報社則登了整版諷刺漫畫。' },
    },
  },
  pol_scandal_invoice: {
    title: '部會晚宴天價發票引爆全網段子',
    text: '{bureaucracyProp}裡滑出一張沾著醬汁的晚宴報帳單，{country}網友把一盤配菜價格做成迷因圖，幕僚問：公開全部帳本還是私下擺平。',
    media: { state: '相關部門已責成審計機構核查公務接待明細', market: '高端餐飲接待訂單短期明顯降溫', tabloid: '{mediaTrope}連夜評出最貴{foodRitual}金叉獎' },
    options: {
      opt_a: { label: '徹底公開歷年帳本交給獨立審計', outcome: '幾名主管引咎離職，雖一時尷尬，政府公信力反而止跌回升。' },
      opt_b: {
        label: '動用秘密經費由中間人私下退賠降溫',
        outcome: '風波在週末前悄然平息，只有審計員對那頁空白存根眨了眨眼。',
        fallbackOutcome: '秘密帳戶餘額告急沒能堵住嘴，週日報紙把整本發票印成了特刊。',
      },
    },
  },
  pol_other_holiday: {
    title: '國會熱議增設新文化紀念日',
    text: '{festival}剛落幕，議員們順勢提議為{country}再添一天國定紀念日，焦點在於設為帶薪狂歡假還是定為全民社區志工服務日。',
    media: { state: '立法機構就增設公共文化紀念日徵詢意見', market: '文旅消費族群與製造業對假期看法各異', tabloid: '網友表示只要不用早起，紀念哪塊磚都行' },
    options: {
      opt_a: { label: '正式批准為全國帶薪文化假日', outcome: '烤肉爐與車票瞬間售罄，廠長看著排班表擠出禮貌微笑。' },
      opt_b: { label: '定為全民植樹與社區志工服務日', outcome: '公園種滿新樹苗、街道亮堂不少，想補眠的上班族略顯幽怨。' },
    },
  },
  pol_election_audit: {
    title: '地方計票焦灼引發覆核之爭',
    text: '{bureaucracyProp}堆成小山，{country}幾個選區票差微弱引發重新計票，選委會面臨抉擇：逐張公示紙本票根，還是採購電子計票亭提速。',
    media: { state: '選務機構嚴格依法推進選票覆核與資訊公開', market: '政務資訊化與安全印務供應商雙雙受關注', tabloid: '監票員靠三壺{civicDrink}撐到天亮數票' },
    options: {
      opt_a: { label: '公開全部紙本選票回執人工覆核', outcome: '結果雖晚出兩天，各政黨對著厚厚紙箱都沒了脾氣。' },
      opt_b: { label: '全面升級防竄改電子計票終端', outcome: '計票速度快到像寄快遞，傳統派卻堅持「摸得到紙才踏實」。' },
    },
  },
  pol_coup_rumor: {
    title: '深夜駐軍演練引來流言滿天飛',
    text: '{mediaTrope}突然瘋傳郊外兵營深夜燈火通明，{country}街頭耳語不斷，安全顧問給出兩策：提前輪調高階將領，或提高營房補貼安軍心。',
    media: { state: '國防部澄清係例行夜間戰備演練勿信謠言', market: '匯市早盤小幅抖動後逐步恢復平靜', tabloid: '原是營區廚房試新鍋，網友已編八集諜戰劇' },
    options: {
      opt_a: {
        label: '果斷提前輪調部分高階駐軍將領',
        outcome: '文官體制權威獲得重申，幾位老將軍臨別敬禮格外僵硬。',
        fallbackOutcome: '貿然調動遭遇冷處理與推諉，流言反倒多發酵了半個月。',
      },
      opt_b: { label: '撥款改善基層營房與軍眷津貼', outcome: '軍營怨氣煙消雲散、士氣高漲，文官議員暗自嘀咕預算偏斜。' },
    },
  },
  pol_referendum_clock: {
    title: '夏令時間存廢連署衝破門檻',
    text: '{civicDrink}攤前的早起族聯名集齊簽名，要求{country}徹底取消一年兩度的調錶折騰，內閣權衡交付全民公投還是交由專家委定奪。',
    media: { state: '調整標準時制與夏令時間連署進入受理程序', market: '航空鐵路時刻表與能源負載測算同步啟動', tabloid: '只有老微波爐時鐘靠半年自動校準大獲全勝' },
    options: {
      opt_a: { label: '付諸具約束力的全民公投決定', outcome: '投票率竟高過地方議會選舉，民眾為了多睡一小時空前團結。' },
      opt_b: { label: '委託科學評估委員會直接拍板', outcome: '方案兼顧電網與跨國交易時刻，民眾吐槽專家從不擠早班車。' },
    },
  },
  pol_census_paper: {
    title: '十年人口普查進度嚴重落後',
    text: '{bureaucracyProp}發出去一半還沒收回，{country}主計總處告急：聘僱大批社區普查員上門敲門，還是直接併網稅務與戶籍庫自動核驗。',
    media: { state: '全國人口普查進入攻堅期呼籲居民配合', market: '短期社區用工與政務資料清洗需求成長', tabloid: '普查員上門收穫十二杯熱茶與三份相親名單' },
    options: {
      opt_a: { label: '聘僱本地社區普查員逐戶訪談', outcome: '資料溫暖詳實還順手創造了職缺，就是鞋底補貼花掉不少。' },
      opt_b: { label: '合併稅務與公共登記資料自動核算', outcome: '省錢又神速，隱私倡議者立刻抱著法規手冊坐到了大門前。' },
    },
  },
  pol_constitution_term: {
    title: '修憲評估拋出權力制衡難題',
    text: '{civicLandmark}裡的法學泰斗交出厚厚藍皮書，建議重塑{country}行政與立法邊界：強化上院審查權，還是簡化內閣政令審批流程。',
    media: { state: '憲政制度評估委員會向國會提交諮詢報告', market: '長期政策可預期性成外資機構熱議焦點', tabloid: '街頭辯論一路吵到誰該握有遙控器否決權' },
    options: {
      opt_a: { label: '強化上院監督與行政制衡條款', outcome: '法治聲譽與輿論好評飆升，緊急法案推進速度則像老牛拉車。' },
      opt_b: { label: '精簡審批流程擴大內閣政令效率', outcome: '大專案批文一路綠燈，法學院教授連夜發表了萬字憂思錄。' },
    },
  },
  pol_bureaucracy_portal: {
    title: '辦張營業執照要排半天長隊',
    text: '{bureaucracyProp}蓋滿七個章才算走完一半流程，{country}小店主叫苦連天，政務署提議砸錢建一站式網辦入口，或先增開夜間人工窗口。',
    media: { state: '政務服務部門推出優化營商環境提速方案', market: '電子政務系統整合商迎來招標窗口期', tabloid: '排隊常客甚至推選出自己的{satireTitle}' },
    options: {
      opt_a: { label: '投資建設「一網通辦」數位入口', outcome: '執照三分鐘核發，老辦事員依依不捨地擦亮了退休印章盒。' },
      opt_b: { label: '增聘人手加開夜間與週末窗口', outcome: '不會用電腦的長輩連連稱讚，印泥消耗量再創年度紀錄。' },
    },
  },
  pol_lobby_register: {
    title: '產業公會代擬法案條文惹爭議',
    text: '{flagshipIndustry}幾家大公會悄悄遞上「範本條款」，{country}媒體發現連標點都一字未改，國會考慮強制公開遊說紀錄還是改建聯合諮詢委。',
    media: { state: '國會倫理委員會審議產業代表參政透明規則', market: '合規揭露成本與政策溝通機制受企業關注', tabloid: '記者調侃該法案唯一原創部分是封面日期' },
    options: {
      opt_a: { label: '立法強制公開全部遊說會面日誌', outcome: '陽光照進走廊贏得一片讚嘆，商會茶敘瞬間冷清了大半。' },
      opt_b: { label: '設立政企聯合諮詢委員會規範對接', outcome: '產業建言順暢落地、稅收提振，監督團體依然舉著放大鏡緊盯。' },
    },
  },
  pol_media_broadcaster: {
    title: '公共電視台收視滑坡求生記',
    text: '{mediaTrope}把年輕觀眾全拐去了新媒體平台，{country}公共廣電集團赤字擴大，文化部權衡資助地方獨立新聞室還是放開插播廣告。',
    media: { state: '公共廣電機構召開全媒體轉型與創新座談會', market: '廣告主對傳統廣電黃金時段報價趨於理性', tabloid: '老主播穿帽T錄預告片，表情像播防空警報' },
    options: {
      opt_a: { label: '專案資助地方獨立深度新聞室', outcome: '優質調查報導接連爆紅，偶爾把內閣自己也寫得臉紅心跳。' },
      opt_b: { label: '允許公共台引入商業贊助與廣告', outcome: '帳面立刻轉虧為盈，嚴肅新聞剛播完就響起洗碗精洗腦神曲。' },
    },
  },
  pol_court_backlog: {
    title: '商事官司排期拖到三年開外',
    text: '{bureaucracyProp}把法院檔案室塞到關不上門，{country}中小企業等判決等到頭髮花白，法務部建議擴建調解委員會或上線數位小額速裁。',
    media: { state: '司法機關推出多元調解舉措壓縮案件積壓', market: '合約履約效率改善預期利多中小商業信貸', tabloid: '原被告等開庭等成{festival}互送禮的熟人' },
    options: {
      opt_a: { label: '擴充社區與商會專業調解委員會', outcome: '大半糾紛在喝完一壺{civicDrink}前握手言和，鄰里和氣不少。' },
      opt_b: { label: '上線線上小額商事快速裁決通道', outcome: '積案如雪消融、商界叫好，老律師吐槽少了法庭上的戲劇感。' },
    },
  },
  pol_union_gig: {
    title: '街頭外送員自發組建行會',
    text: '{marketHub}外穿制服的外送員越聚越多，{country}零工族群呼籲明確保障，勞動部列出兩案：承認團體協商權，或補貼可攜式個人保障帳戶。',
    media: { state: '勞動部門調研新就業型態權益保障路徑', market: '即時外送平台用工成本與費率面臨重估', tabloid: '代表開會空檔還順手接了兩單{foodRitual}' },
    options: {
      opt_a: { label: '賦予零工外送員正式團體協商權', outcome: '底薪與雨天津貼寫進協議，平台順手把外送費悄悄調高了一格。' },
      opt_b: { label: '推出跨平台可攜式勞保儲蓄帳戶', outcome: '彈性接單與成長速度雙保全，工會代表覺得步子還是太小。' },
    },
  },
  pol_decentral_mayor: {
    title: '各縣市長聯名要求多留稅源',
    text: '{metroHub}與各地市政廳聯手向中央喊話，希望在{country}營業稅盤子裡多留一塊自用，財長權衡下放地方財權還是彙總做統籌分配款。',
    media: { state: '中央地方財政分配協調會議熱議稅源共享', market: '地方市政債與區域基建前景出現分化', tabloid: '富裕市長與偏鄉鎮長茶歇時猛撥算盤' },
    options: {
      opt_a: { label: '下放部分營業稅留成激活地方', outcome: '核心城市基建與招商火力全開，偏遠縣市趕緊發來加急電報。' },
      opt_b: { label: '集中統籌注入全國均衡發展基金', outcome: '偏鄉修通了新路與校舍，大城市市長滿臉寫著「又幫繳學費」。' },
    },
  },
  pol_amnesty_fines: {
    title: '陳年小額罰單堆成財政呆帳',
    text: '{transitMode}逃票與違停陳年罰單在{country}積壓成山，催繳郵資都快貴過罰款，內閣考慮來一次百年特赦，還是允許用公園志工時數折抵。',
    media: { state: '市政執法部門清理歷年小額未結罰單清冊', market: '市政催繳委外成本有望隨積案清理回落', tabloid: '最老罰單的違停車主已在幫孫子挑單車' },
    options: {
      opt_a: { label: '宣布一次性小額陳年罰單特赦', outcome: '市民歡呼鬆綁、卷宗一鍵清空，準時繳罰款的老實人撇了撇嘴。' },
      opt_b: { label: '推出公園清理志工時數折抵罰單', outcome: '全城花圃被修剪得像皇家園林，只是偷懶者腰痠背痛了三天。' },
    },
  },
  pol_surveillance_cam: {
    title: '交通監視器廠商兜售人臉比對包',
    text: '{infraBottleneck}的監視器準備換代，供應商熱情向{country}推銷全城生物辨識外掛，內政部爭論乾脆拒裝還是僅限大型樞紐啟用。',
    media: { state: '安全與隱私評估組審議公共影像採集規範', market: '安防視覺演算法企業關注市政採購邊界', tabloid: '市民研究戴{festival}彩繪面具過馬路合規否' },
    options: {
      opt_a: { label: '明確否決人臉辨識外掛守住隱私', outcome: '公民團體與海外觀察員一致按讚，警方則得靠老辦法盯線索。' },
      opt_b: { label: '嚴格限定僅在大型交通樞紐啟用', outcome: '車站扒手絕跡、破案提速，隱私專欄連三週發表尖銳質疑。' },
    },
  },
  pol_monarchy_heritage: {
    title: '古宮偏殿屋頂漏雨誰來定調',
    text: '{civicLandmark}旁的百年宮苑偏殿瓦片鬆動，{country}文化界分成兩派：原樣修繕保留禮儀殿堂，還是改造成親民公共歷史博物館。',
    media: { state: '國家古建築修繕與活化利用方案公開徵詢', market: '文旅門票預期與傳統建材工坊訂單升溫', tabloid: '常駐宮牆的橘貓成兩派唯一共識「榮譽館員」' },
    options: {
      opt_a: { label: '按傳統規制原貌修復禮儀殿堂', outcome: '外賓來訪氣派十足，{heritageGuild}為手藝傳承激動不已。' },
      opt_b: { label: '翻新開放為全民平價歷史博物館', outcome: '週末親子家庭擠滿展廳、文創熱賣，守舊派嘀咕少了肅穆感。' },
    },
  },
  pol_coalition_cabinet: {
    title: '執政聯盟小黨揚言甩手退席',
    text: '{civicLandmark}走廊裡氣氛緊張，聯盟裡的關鍵小黨因綠能議題威嚇撤出{country}內閣，首相權衡讓出環境部席次還是硬撐精簡少數派預算。',
    media: { state: '執政聯盟各黨高層就內閣分工閉門磋商', market: '政局協商節奏牽動本地股債短線波動', tabloid: '黨鞭一晚喝光四杯{civicDrink}自嘲開幼兒園' },
    options: {
      opt_a: { label: '禮讓環境部席次換取聯盟穩固', outcome: '內閣危機順利化解、環保議程提速，工業遊說團頓時坐立不安。' },
      opt_b: { label: '拒絕讓步轉推精簡版少數派預算', outcome: '財政瘦身博得商界喝采，今後每次表決都像走鋼索一樣刺激。' },
    },
  },
  pol_whistle_shield: {
    title: '辦事員洩出採購比價試算表',
    text: '{bureaucracyProp}的內部比價表昨夜現身網路，暴露{country}某批辦公椅貴得離譜，內閣面臨抉擇：立法保護吹哨者，還是收緊內部機密等級。',
    media: { state: '廉政與採購監管部門已核實網傳比價清單', market: '政府辦公採購招標透明化預期增強', tabloid: '網友考證天價轉椅能否幫{civicDrink}加熱' },
    options: {
      opt_a: { label: '通過吹哨者法律保護盾並整頓採購', outcome: '報價虛高現象大幅收斂，各部門主管開會時說話突然客氣起來。' },
      opt_b: { label: '收緊文件密級與內部流轉權限', outcome: '行政紀律瞬間肅然無聲，媒體則把封口令畫上了週日頭版。' },
    },
  },
  war_skirmish_outpost: {
    title: '邊境哨所摩擦驚動山谷小鎮',
    text: '{transitCorridor}盡頭的邊防哨所傳出零星交火警報，{country}邊境市集驟然冷清，軍方與外交部爭辯立即啟動熱線核查還是增援前沿陣地。',
    media: { state: '外交與邊防部門呼籲克制避免局勢升級', market: '邊境貿易運保費率與防務概念短線抬頭', tabloid: '誤闖隔離帶的牧羊成唯一淡定吃草目擊者' },
    options: {
      opt_a: { label: '啟動雙邊熱線聯合調查降溫', outcome: '邊境市集三天後重開煙火氣，鷹派議員抨擊姿態過於溫和。' },
      opt_b: { label: '調派機動部隊加固前沿哨所', outcome: '威懾力拉滿、邊境居民心安，國際調停官皺眉發來關切函。' },
    },
  },
  war_worldwar_mobilize: {
    title: '大國陣營拉扯逼近選邊時刻',
    text: '{mediaTrope}整晚都在播報遠方集團軍演消息，{country}被迫思考在大國對峙中的站位：宣布武裝中立自保，還是派艦隊參與聯合護航。',
    media: { state: '國家安全會議全面評估國際戰略格局演變', market: '航運險費與避險貴金屬報價同步上揚', tabloid: '市民衝進{marketHub}多囤兩罐茶邊看邊壓驚' },
    options: {
      opt_a: { label: '莊嚴宣布武裝中立專注本土安全', outcome: '民生平靜、市場鬆氣，外部盟友則在聲明裡少寫了兩句客套話。' },
      opt_b: { label: '承諾派遣護航力量分擔同盟防務', outcome: '軍事合作與國際份量大增，家裡軍眷卻把日曆圈得密密麻麻。' },
    },
  },
  war_nuke_doctrine: {
    title: '民防手冊突然在社群網翻紅',
    text: '{youthTrend}群組不知怎的轉發起一本泛黃民防小冊子，引發{country}全民熱議核威懾：撥款升級地下防空警報，還是簽署無核區倡議。',
    media: { state: '民防機構說明應急避險普及屬常態化工作', market: '應急手電筒與地下民防維護需求微升', tabloid: '年輕人改寫清單：「{foodRitual}配行動電源」' },
    options: {
      opt_a: { label: '全面翻新地下掩體與防空警報網', outcome: '試鳴那天聲震全城、戰備扎實，就是嚇翻了好幾桌下午茶。' },
      opt_b: { label: '高調簽署區域無核化倡議宣言', outcome: '和平外交贏得滿堂喝采，軍方參謀在白板前默默畫下備選線。' },
    },
  },
  war_other_reserve: {
    title: '老舊後備倉庫迎來翻新十字路',
    text: '{sportObsession}休賽期，一群後備志工提出改造{country}閒置軍需庫：轉型專業防災救援隊，還是更新一批裝甲運兵車。',
    media: { state: '國防動員部門研議後備力量平戰結合改革', market: '應急救援裝備與特種車輛採購迎來評估', tabloid: '倉庫深處翻出二十年前餅乾硬得能當門擋' },
    options: {
      opt_a: { label: '改組為專業化民防防災救援隊', outcome: '橡皮艇與破壞剪很快在汛期立了大功，民眾爭相送來熱湯。' },
      opt_b: { label: '採購新一代輪型裝甲運兵車輛', outcome: '閱兵方陣威風凜凜、戰力躍升，環保人士盯著油耗錶直搖頭。' },
    },
  },
  war_blockade_stockpile: {
    title: '遠洋咽喉風聲推高全球運價',
    text: '{energySource}雖分擔了部分負載，遠方海運咽喉緊張仍令{country}貨輪保費飆升，內閣權衡擴建戰略燃料庫還是拓寬陸路鐵路聯運。',
    media: { state: '能源與交通部門評估外部通道波動應變預案', market: '航運指數跳漲，儲油槽與跨國班列受青睞', tabloid: '連{marketHub}賣檸檬阿伯都學會分析海峽圖' },
    options: {
      opt_a: { label: '增建戰略燃料與應急物資儲備庫', outcome: '底氣十足不怕斷供，只是儲槽維護和碳帳本同樣沉甸甸。' },
      opt_b: { label: '投資打通多元化{transitCorridor}陸運線', outcome: '貨運不再把雞蛋放同一籃子，沿線鄰國也紛紛拍手歡迎。' },
    },
  },
  war_cyberwar_grid: {
    title: '電力調度網捕獲境外試探流量',
    text: '{energySource}監控台昨夜攔截一連串異常掃描，{country}資安中心急請批示：改用實體隔離繼電器守底線，還是組建主動網防司令部。',
    media: { state: '關鍵資訊基礎設施成功抵禦異常探測', market: '工業網路安全與硬體隔離設備族群走強', tabloid: '老電工得意說：「拔掉網路線三十年不過時」' },
    options: {
      opt_a: { label: '全面部署實體隔離與離線備份網', outcome: '駭客對著拔了網路線的開關束手無策，調度員只好多跑兩步樓梯。' },
      opt_b: { label: '斥資組建主動網路防禦司令部', outcome: '反制實力與技術人才齊飛，隱私團體憂心監控工具越界。' },
    },
  },
  war_drone_swarm: {
    title: '廉價多旋翼改寫現代偵察課本',
    text: '{flagshipIndustry}的空拍零件竟成了新防務熱詞，{country}國防委討論：優先採購反無人機干擾器，還是大規模培訓本土飛手梯隊。',
    media: { state: '防務科研機構關注低空小型飛行器防護規範', market: '射頻干擾與民用飛控培訓產業鏈升溫', tabloid: '公園阿伯風箏飛太高差點被誤判神秘編隊' },
    options: {
      opt_a: { label: '重點採購反無人機電子干擾盾', outcome: '要地低空穩如鐵桶，順便治住了偷拍{sportObsession}賽場的黑飛。' },
      opt_b: { label: '規模化建設本土飛手與戰術梯隊', outcome: '不對稱戰力直線竄升，航模協會成員一夜成了搶手教官。' },
    },
  },
  war_mercenary_ban: {
    title: '民營保全公司高薪挖角退役兵',
    text: '{transitCorridor}沿線商隊頻僱武裝護衛，幾家民營保全公司四處招攬{country}老兵，國會權衡從嚴發牌限制，還是委外部分車隊護航。',
    media: { state: '相關部門研議規範涉外民營安保資質監管', market: '跨境物流安保委外成本引發貨主討論', tabloid: '招募海報像渡假村，小字寫「自備防曬頭盔」' },
    options: {
      opt_a: { label: '嚴格立法限牌並收歸國家監管', outcome: '法治邊界清晰贏得國際讚譽，幾家商隊老闆愁起了護航帳單。' },
      opt_b: { label: '有條件聘用分擔外圍車隊護航', outcome: '貨運通道立時安穩省心，外交官則在國際論壇忙著寫解釋信。' },
    },
  },
  war_peacekeep_blue: {
    title: '聯合國致函商請派駐工兵醫療營',
    text: '{civicLandmark}收到一封藍色徽章急件，聯合國商請{country}支援海外維和醫療與修路任務：派本國藍盔營出征，還是改捐專案後勤經費。',
    media: { state: '外交部正積極評估參與聯合國維和行動請求', market: '野戰醫療器材與工程補給採購受關注', tabloid: '官兵打包塞進整箱{civicDrink}打算教友軍泡' },
    options: {
      opt_a: { label: '派遣精幹工兵與醫療維和營出征', outcome: '藍盔贏得國際盛譽與實戰經驗，送行月台灑滿不捨的淚光。' },
      opt_b: { label: '提供大額專案後勤與裝備捐助', outcome: '國際義務體面履行、子弟兵平安在家，財政單上劃去厚厚一筆。' },
    },
  },
  war_armsrace_budget: {
    title: '鄰國亮出新一代遠程警戒雷達',
    text: '{mediaTrope}連日回放周邊防務展的新雷達畫面，{country}安全圈頓時熱議：追加預算對等採購升級，還是倡議簽署區域軍事透明條約。',
    media: { state: '防務發言人強調維護地區戰略平衡與和平', market: '軍工電子族群短線走強，赤字預期升溫', tabloid: '網友關心那口大鍋雷達會不會烤焦路過海鷗' },
    options: {
      opt_a: { label: '追加軍費同步升級國產警戒雷達', outcome: '空情網滴水不漏、鷹派滿面春風，民生部會默默捂緊錢包。' },
      opt_b: { label: '牽頭推動區域軍力透明互信條約', outcome: '省下巨額軍費贏得國際掌聲，防務專家叮囑千萬留好核查條款。' },
    },
  },
  war_navy_patrol: {
    title: '關鍵水道海盜險費一路走高',
    text: '{exportGood}經由遠近水道與夥伴海港外運的保費翻倍，{country}航運界呼籲行動：翻新主力巡邏艇護航，還是合資接入區域衛星追蹤網。',
    media: { state: '交通與防務部門協力保障貿易水道通航安全', market: '海事保險與衛星船舶定位服務需求大漲', tabloid: '船長笑稱望遠鏡裡一半是貨輪一半精算師' },
    options: {
      opt_a: { label: '翻新巡邏艇編隊強化一線護航', outcome: '武裝護航立竿見影壓低劫船風險，船塢焊花亮了整個季度。' },
      opt_b: { label: '共建區域衛星追蹤與預警共享網', outcome: '花小錢看清千里航跡贏得盟友讚許，傳統水兵覺得少了砲聲威風。' },
    },
  },
  war_airstrike_shelter: {
    title: '精確打擊趨勢倒逼民防大體檢',
    text: '{metroHub}防務審計報告指出老式醫院與變電所屋頂過於單薄，{country}內閣須決定優先加固醫院掩體，還是擴建雷達攔截防空網。',
    media: { state: '防務與衛生部門聯合評估關鍵民生設施韌性', market: '特種防護建材與防空電子產業受到關注', tabloid: '醫院地下室加固完，先受惠的是不漏水病歷櫃' },
    options: {
      opt_a: { label: '優先加固醫院屋頂與地下救護區', outcome: '醫護與居民安全感大增，順帶扛住了{climateStress}的考驗。' },
      opt_b: { label: '斥巨資擴建遠程雷達與攔截網', outcome: '防空傘越撐越密實，財政赤字表則顯得有點透心涼。' },
    },
  },
  war_insurgency_roads: {
    title: '偏遠山谷走私集團伏擊緝私車',
    text: '{infraBottleneck}外的偏遠峽谷昨夜響起槍聲，一輛海關巡邏車遭伏擊，{country}內閣權衡修路建診所釜底抽薪，還是派機動巡警進山清剿。',
    media: { state: '執法部門已妥善處置偏遠谷地治安事件', market: '區域鄉村基建與邊境執法裝備預算受關注', tabloid: '山民吐槽平時寄信都難，今天見三撥制服人' },
    options: {
      opt_a: { label: '砸錢修通山谷公路、學校與診所', outcome: '合法生計取代了黑貨生意，只是見效慢得考驗財政耐心。', originTitle: '邊遠山谷通途民生計' },
      opt_b: { label: '迅速派遣機動巡邏隊進山清剿', outcome: '走私據點很快銷聲匿跡，層層路檢也讓正經果農皺起眉頭。' },
    },
  },
  war_siege_granary: {
    title: '供應鏈兵推爆出「四天口糧」警報',
    text: '{marketHub}平時琳瑯滿目，兵棋推演卻算出一旦斷鏈{country}大城僅剩四天存糧，內閣討論興建都會巨型糧倉還是補貼近郊菜籃農場。',
    media: { state: '糧食安全評估會議部署提升城市應急保供', market: '智慧糧儲設施與都市近郊農業族群走強', tabloid: '演習消息一出，{foodRitual}醬料被搶空兩排' },
    options: {
      opt_a: { label: '興建高標準都會地下儲備糧倉', outcome: '穀堆滿倉、戰備底氣十足，長年輪換保管費也不容小覷。' },
      opt_b: { label: '大力補貼近郊綠色蔬菜與農場帶', outcome: '市民天天吃上更鮮嫩的時蔬，危機時也能就地撐起半張餐桌。' },
    },
  },
  war_spy_cipher: {
    title: '使館信使揪出咖啡機裡的竊聽器',
    text: '{civicDrink}剛沖出一半，駐外使館信使竟在底座摸出一枚微型竊聽器，{country}安全部提議全面升級高強度加密專線，還是直接驅逐涉事武官。',
    media: { state: '外交部門強調堅決維護駐外機構通訊安全', market: '商用加密通訊設備與安全審計需求走高', tabloid: '小報猜測竊聽器錄最多的是「今天少放糖」' },
    options: {
      opt_a: {
        label: '秘密全面換裝高強度加密專線',
        outcome: '通訊鏈路悄無聲息完成換代，對方只收到滿屏雪花雜訊。',
        fallbackOutcome: '技術條件受限被迫採購折衷方案，勉強堵上漏洞卻漏了點顏面。',
      },
      opt_b: { label: '高調宣布驅逐數名涉事外方武官', outcome: '國民拍手稱快、硬氣十足，雙邊經貿簽證窗口隨即變冷。' },
    },
  },
};

export default EVENT_SKELETONS_A;
