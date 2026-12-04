/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, zh-TW).
 * Strictly uses RESOURCE_PACKS slots and reads naturally across all 6 tags including landlocked.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: '季節強風暴逼近關鍵轉運樞紐',
    text: '{chokePoint}拉響強風預警，{crisisTrigger}威脅{country}通往{exportPartner}的補給線：重金修築防浪防洪屏障，還是提前把物資轉囤內陸安全倉。',
    media: { state: '交通與應急部門全力保障重點貨運防風安全', market: '防護工程建材與內陸倉儲租金短線走高', tabloid: '老話說{folkSaying}，貨代連夜穿雨衣進調度室' },
    options: {
      opt_a: { label: '斥資築牢樞紐防浪防洪擋牆屏障', outcome: '高標準工程扛住了連番狂風，{localLobby}連呼睡得踏實。' },
      opt_b: { label: '把緊俏貨品提前分撥至內陸備災倉', outcome: '花小錢保住了貨架不斷檔，只是風暴過後的轉運車隊跑斷了腿。' },
    },
  },
  res_dis_drought_basin: {
    title: '流域久旱考驗出口與居民用水',
    text: '{geoFeature}蓄水位連降數月，{country}生產與自來水管網同時吃緊：對灌溉與工業裝錶定量配水，還是重金興建太陽能淨水與淡化廠。',
    media: { state: '水利部門啟動流域節水調度與備用水源論證', market: '智慧水錶、再生水與光電淡化技術受關注', tabloid: '市民把每滴洗菜水都精準安排去澆花' },
    options: {
      opt_a: { label: '實行分錶定量配水嚴控高耗水戶', outcome: '生態基流保住了體面，{localLobby}看著縮水的用水額度皺緊眉頭。' },
      opt_b: { label: '興建太陽能循環淨水與淡化樞紐', outcome: '水龍頭重新嘩嘩歡唱、科技加分，財政單則顯得頗有份量。' },
    },
  },
  res_dis_tsunami_buoy: {
    title: '區域強震拉響流域與外港警報',
    text: '{exportPartner}遠方海域突發震動，波及{country}依賴的{geoFeature}聯防帶：布設感測預警浮標與監測站，還是擴建高地應急集合綠地公園。',
    media: { state: '地震與水文監測網與周邊夥伴即時共享資料', market: '水文感測設備與城市避險公園建設獲支持', tabloid: '演習那天跑最快的是抱寵物籠的雜貨店老闆' },
    options: {
      opt_a: { label: '合建深水與流域即時感測預警網', outcome: '提前幾分鐘的預警訊號贏得國際讚譽，科研口碑同步躍升。' },
      opt_b: { label: '在低窪帶旁擴建高地避險綠地公園', outcome: '平時是市民散步好去處，急時就是穩穩托底的安全高台。' },
    },
  },
  res_dis_locust_belt: {
    title: '暖風把遷徙蝗群推向核心谷地',
    text: '{geoFeature}上空出現密集蝗蟲偵察報告，威脅{country}當季收成與{asset}周邊補給：出動航空生物噴灑撲滅，還是先發農戶保底災害補貼券。',
    media: { state: '農業防檢部門聯合周邊嚴密攔截遷徙蟲情', market: '生物防治製劑與農產現貨報價短線波動', tabloid: '田邊稻草人面對百萬蝗蟲露出「超綱」表情' },
    options: {
      opt_a: { label: '組織航空低毒生物製劑集中攔截', outcome: '成片農田安然搶收保住供應，部分田埂益蟲也受了點委屈。' },
      opt_b: { label: '發放農戶保底補貼券並鼓勵生態防治', outcome: '鄉親們荷包穩穩兜底、土地免受重藥，單季產值略微瘦身。' },
    },
  },
  res_dis_oilspill_slick: {
    title: '危化燃料載具在關鍵通道滲漏',
    text: '{chokePoint}附近一輛滿載重油的運載載具擦撞滲漏，威脅{country}水域與生態：扣船扣車追繳嚴苛清污保證金，還是先清理主線火速復航。',
    media: { state: '環保與交通應急力量已迅速布設攔油索', market: '航運物流保費與應急吸油材料股短線異動', tabloid: '{localLobby}和環保志工難得一起急得團團轉' },
    options: {
      opt_a: { label: '嚴懲追繳清污保證金徹底修復水域', outcome: '水鳥與清澈水面贏得全球喝采，貨主則對著延期違約金發愁。' },
      opt_b: { label: '優先搶通主幹通道保住貿易暢行', outcome: '通關稅收絲毫未掉、車船照轉，生態學家在岸邊記下沉重一筆。' },
    },
  },
  res_dis_dam_silt: {
    title: '庫區泥沙淤積拖低水電出力',
    text: '{geoFeature}上游沖下的泥沙逐年墊高庫底，拖累{country}電站發電效率：重金清淤改造大功率機組，還是增設模組化川流式小型水堰。',
    media: { state: '能源水利團隊評估水庫清淤與梯級優化方案', market: '大型疏浚船與小型水輪機廠商同台競標', tabloid: '清出的細沙品質太好差點被包圓去蓋球場' },
    options: {
      opt_a: { label: '全面清淤並換裝高功率主力機組', outcome: '電網基荷重新澎湃有力，只是河道底泥攪動讓魚群搬了趟家。' },
      opt_b: { label: '沿支流改建生態友好川流小水堰', outcome: '魚道暢通、發電靈活分散，大工程愛好者覺得不夠氣派。' },
    },
  },
  res_dis_glacier_melt: {
    title: '高山積雪退縮催生脆弱冰磧湖',
    text: '{geoFeature}高處積雪加速消融，新形成的堰塞湖懸在{country}水源上游：架設虹吸洩洪管穩步降水位，還是劃設國際氣候科研保護區。',
    media: { state: '高山水文與勘測隊加強上游融雪湖巡查', market: '高寒工程管材與自動氣象站採購增加', tabloid: '科考隊自嘲風大到泡麵蓋得壓兩塊石頭' },
    options: {
      opt_a: { label: '優先施工架設虹吸洩洪安全管網', outcome: '下游城鎮與公路徹底卸下懸湖心病，穩妥工程獲一致認可。' },
      opt_b: { label: '設立生態保護區並聯合全球科考', outcome: '珍貴資料與環保聲望滾滾而來，周邊建商只好繞道而行。' },
    },
  },
  res_dis_coral_bleach: {
    title: '異常暖水波及共享水域與礁床',
    text: '{exportPartner}沿線及{country}共同守護的冷水與礁盤保護區出現白化警報：暫停觀光潛遊船艇讓生態喘息，還是資助耐熱幼苗人工復育。',
    media: { state: '多邊生態機構發布異常水溫預警與護礁倡議', market: '濱水觀光業者與海洋育苗實驗室反應不一', tabloid: '潛水教練改教陸地攝影笑稱魚兒休年假' },
    options: {
      opt_a: { label: '果斷暫停商業觀光航次封域休養', outcome: '自然群落緩緩恢復斑斕色彩，{localLobby}望著淡季帳本直嘆氣。' },
      opt_b: { label: '重金資助耐熱族群人工復育修復', outcome: '科研團隊育出頑強新苗、文旅也沒停擺，國庫先墊了筆厚款。' },
    },
  },
  res_econ_energy_grid: {
    title: '資源行情起伏震盪全國電價',
    text: '{crisisTrigger}令國際能源報價坐上雲霄飛車，{country}工業用電帳單抖個不停：鎖定多年期長約平抑價格，還是砸錢加速電網級儲能擴容。',
    media: { state: '能源監理機構出台舉措防範價格劇烈傳導', market: '長約貿易商與大規模儲能開發商走勢分化', tabloid: '廠長起床第一件事是刷能源期貨紅綠燈' },
    options: {
      opt_a: { label: '簽署多年期固定價能源供應長約', outcome: '電費帳單立刻穩如泰山、國庫充盈，減碳進度卻原地踏步。' },
      opt_b: { label: '重金押注電網級大容量儲能建設', outcome: '潔淨電力吞吐自如、科技美譽雙收，短期財政先勒緊褲帶。' },
    },
  },
  res_econ_infra_corridor: {
    title: '貨運瓶頸卡住外貿發運長隊',
    text: '{chokePoint}尖峰期排起數公里車龍，拖慢{country}對接{exportPartner}的節奏：快速拓寬重載卡車公路，還是投資建設電氣化貨運支線。',
    media: { state: '交通部門加速推進重點外貿通道疏堵工程', market: '公路施工與電氣化鐵路裝備齊盯招標', tabloid: '老司機在排隊區練出十分鐘煮熱麵絕技' },
    options: {
      opt_a: { label: '花小錢快馬加鞭拓寬重載公路', outcome: '車隊很快呼嘯通行、產值立升，路邊灰塵與廢氣也跟著熱鬧起來。' },
      opt_b: { label: '投資興建電氣化高效貨運鐵道支線', outcome: '一趟專列頂上百輛卡車又靜又綠，前期工期與預算考驗耐心。' },
    },
  },
  res_econ_port_automation: {
    title: '核心貨櫃場站逼近吞吐上限',
    text: '{asset}的龍門吊日夜連軸轉，{country}場站吞吐量直逼極限：引入全自動無人夜班吊機，還是增聘一整個持證工會夜班梯隊。',
    media: { state: '物流樞紐論證擴容增效與穩崗就業雙贏', market: '智慧裝卸系統與港務營運商股票受追捧', tabloid: '老師傅說：「機器手聽不出鋼索快喘氣」' },
    options: {
      opt_a: { label: '引入全自動智慧夜間裝卸龍門吊', outcome: '吞吐紀錄連夜刷新、科技感拉滿，碼頭工會卻舉起了抗議標語。' },
      opt_b: { label: '擴招並培訓第二支工會夜班隊伍', outcome: '幾千個家庭端穩飯碗、現場一片和氣，效率增幅略遜機器一籌。' },
    },
  },
  res_econ_fund_reserve: {
    title: '主權資源儲備基金衝上里程碑',
    text: '{asset}源源不絕累積下厚實家底，{country}主權基金突破整數大關：繼續配置全球指數分散風險，還是抽出一筆直接翻新國內中小學。',
    media: { state: '主權基金公布年度穩健收益與配置簡報', market: '國際資管機構盛讚本國跨週期財政紀律', tabloid: '俗語{folkSaying}，家長盼先裝教室冷氣' },
    options: {
      opt_a: { label: '增配全球多元化指數分散週期風險', outcome: '外匯利息滾雪球、評等機構微笑鼓掌，普通家庭感覺有點遙遠。' },
      opt_b: { label: '劃撥收益直投國內學校與科研樓', outcome: '寬敞實驗室迎來歡笑聲、民意高漲，基金經理輕嘆少了一塊複利。' },
    },
  },
  res_econ_mining_royalty: {
    title: '地質隊在深層勘出關鍵礦脈',
    text: '{geoFeature}深部鑽探傳回捷報，一處高品位關鍵礦床花落{country}：快速拍賣開採權立刻變現，還是硬性要求得標方在本土建精煉廠。',
    media: { state: '自然資源部門核實新探明礦產與環保門檻', market: '國際礦業巨頭與電池冶煉商遞交意向書', tabloid: '慶功宴剛散，附近小鎮旅館房價已漲一成' },
    options: {
      opt_a: { label: '公開拍賣礦權特許證快速充實國庫', outcome: '巨額簽約金瞬間入帳拉動經濟，民族派痛心「只賣原石不留工藝」。' },
      opt_b: { label: '強制綁定建設本土深加工精煉廠', outcome: '高薪技工與產業鏈逐步扎根，前期配套投入讓財政咬了咬牙。', originTitle: '{geoFeature}本土精煉綁定令' },
    },
  },
  res_econ_harvest_silo: {
    title: '特大豐收把區域農貿倉庫擠爆',
    text: '{geoFeature}今年風調雨順迎來超級豐收，{country}穀物與鮮貨多到堆滿廊道：立刻放開現貨搶賺外匯，還是投資擴建冷鏈平準緩衝糧倉。',
    media: { state: '農業與商務部門協力拓寬豐收產銷管道', market: '農產出口配額與冷鏈倉儲建設雙雙走熱', tabloid: '老農樂到連曳引機車斗都塞滿金黃穀袋' },
    options: {
      opt_a: { label: '趁高價放開現貨出口賺足外匯', outcome: '國庫與大農場主喜笑顏開，本地市場菜價倒比預想堅挺了些。' },
      opt_b: { label: '擴建冷鏈與恆溫平準緩衝倉儲', outcome: '來年淡季也不愁菜貴、民心安穩，財政先墊出一筆基建費。' },
    },
  },
  res_econ_tourism_cap: {
    title: '旺季遊客把風景步道踩成鬧市',
    text: '{geoFeature}成了熱門打卡地，旺季人潮擠爆{country}生態步道，{localLobby}與環保派交鋒：實行預約生態限流，還是擴建精品客運驛站。',
    media: { state: '文旅部門探討熱門景區承載力與品質升級', market: '精品民宿與生態導覽業者密切關注客流', tabloid: '山頂合影排隊兩小時，拍照只有十五秒' },
    options: {
      opt_a: { label: '推行每日預約制生態保護限流', outcome: '鳥鳴與清幽風景重回山野、口碑暴漲，商舖營收則溫和回落。' },
      opt_b: { label: '擴建精品客運碼頭與接待驛站', outcome: '外匯與稅收嘩嘩進帳、人氣爆棚，垃圾清運隊卻忙到腳不沾地。' },
    },
  },
  res_dip_border_rail_gauge: {
    title: '鄰邦倡議打通統一軌距跨境貨運',
    text: '{chokePoint}每次換裝都要折騰半天，鄰國提議與{country}合資鋪設統一軌距直通線：共同出資一勞永逸，還是保留人工換裝場保住緩衝。',
    media: { state: '多邊交通工作組就鐵路軌距銜接舉行磋商', market: '鋼鐵軌枕與跨國聯運物流族群迎來利多', tabloid: '賣熱茶阿姨打聽以後火車還會不會停靠' },
    options: {
      opt_a: { label: '合資興建統一軌距直通電氣鐵道', outcome: '貨列一溜煙直抵{exportPartner}、運費驟降，保守派略嫌少道門閂。' },
      opt_b: { label: '保留傳統邊境換裝場與本土掌控', outcome: '防務與本地裝卸職缺穩如泰山，外貿商只好繼續算等待時間。' },
    },
  },
  res_dip_maritime_eez: {
    title: '共享漁業水域引來遠道捕撈船隊',
    text: '{exportPartner}聯管的協定水域與{country}傳統漁獲配額遭外來船隊頻繁擦邊：推動簽署多邊捕撈配額協定，還是加密聯合巡航與監測航標。',
    media: { state: '外交與漁業部門呼籲嚴守區域養護協定', market: '遠洋水產配額與海域監測浮標採購受關注', tabloid: '漁民感嘆魚群不認邊界，全靠人類畫虛線' },
    options: {
      opt_a: { label: '牽頭簽署多邊聯合捕撈配額協定', outcome: '魚群休養生息、外交聲望大漲，強硬派抱怨少了幾分威嚴。' },
      opt_b: { label: '加密聯合巡邏艇與監測信標布控', outcome: '越界撈魚立時收斂、漁民拍手，區域氣氛略微繃緊了半弦。' },
    },
  },
  res_dip_canal_toll: {
    title: '枯水期讓關鍵運河船閘大排長龍',
    text: '{chokePoint}因水位偏低通行放緩，等候通往{exportPartner}的貨隊望不到頭，{country}管理方權衡：拍賣加急優先過閘權，還是堅持平價排隊。',
    media: { state: '通道管理局採分時調度保障枯水期通航', market: '優先通行槽位報價與區域運費雙雙走高', tabloid: '排第八十位船長稱夠把船殼重漆一遍了' },
    options: {
      opt_a: { label: '公開拍賣少量加急優先通行槽位', outcome: '國庫一夜大賺特賺，排在後面的中小夥伴國卻寫來酸溜溜抗議信。' },
      opt_b: { label: '嚴守統一平價與公平先到先得佇列', outcome: '國際口碑與條約信譽滿分，財政部長只好望隊興嘆。' },
    },
  },
  res_tech_ocean_city_deck: {
    title: '模組化浮動平台拋出合作橄欖枝',
    text: '朝向{era3Dream}邁出一步，財團邀{country}在{geoFeature}寬闊水域或夥伴港共建浮動試驗台：辦成生態藻類科研台，還是設為自由貿易飛地。',
    media: { state: '科研與規劃部門聯合論證浮動工程平台', market: '特種浮體材料與藍色經濟概念走強', tabloid: '網友最關心在上面喝熱湯麵會不會搖擺' },
    options: {
      opt_a: { label: '建成開放型生態藻類與水文科研台', outcome: '學術論文與低碳技術雙豐收，贏得全球生態學界紛紛按讚。' },
      opt_b: { label: '特許營運低稅率自由貿易創新飛地', outcome: '資本與訂單蜂擁而至拉動經濟，傳統城區抱怨搶走了風頭。' },
    },
  },
  res_wrd_cable_shark: {
    title: '國際海底光纜遭船錨與大魚擦傷',
    text: '連通{country}與{exportPartner}的跨境海底光纜幹線突發抖動，檢修發現竟被船錨與好奇魚群啃了一口：重鋪雙路鎧裝冗餘纜，或布無線浮標。',
    media: { state: '電信業者已啟用備援路由，上網基本正常', market: '鎧裝光纜敷設與海事感測預警需求上升', tabloid: '網友笑稱大魚咬到了正在下載的超大更新' },
    options: {
      opt_a: { label: '合資鋪設雙路重型鎧裝冗餘幹線', outcome: '通訊穩如磐石再不怕單點刮蹭，順帶築牢了{globalNiche}底座。' },
      opt_b: { label: '布設彈出式無線感測預警浮標網', outcome: '船錨還沒落底就自動發提醒，黑科技口碑贏得一片驚嘆。' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: '志工沿資源幹線清理出防火帶',
    text: '{chokePoint}兩側的枯草雜灌被週末志工清得乾乾淨淨，{country}貨列司機路過時紛紛鳴笛致謝。',
    media: { state: '幹線沿線秋季防火隔離帶清理順利收官', market: '重點物資運輸通道安全係數進一步提升', tabloid: '志工隊便當太豐盛，差點引隔壁鎮來搶活' },
  },
  rlog_war_arms_depot: {
    title: '外貿通道新豎起現代化物流雷達',
    text: '{megaproject}沿線增設數座新型氣象與安防監測桅桿，{country}關鍵補給線的全天候視野更清晰了。',
    media: { state: '戰略通道綜合監測與應急設施升級完成', market: '通道營運安全評等獲承運商積極評價', tabloid: '塔頂紅色航標燈成貨車辨認休息站新地標' },
  },
  rlog_dip_treaty_water: {
    title: '區域資源共享議定書平穩過年審',
    text: '{exportPartner}代表團與{country}專員只用一下午便簽完年度資源共享覆核紀錄，全程沒紅過一次臉。',
    media: { state: '區域資源與生態合作年度審議圓滿成功', market: '穩定可預期的跨境協定利多長期供應鏈', tabloid: '會後茶歇甜點居然比談判多花二十分鐘' },
  },
  rlog_dip_expo_craft: {
    title: '國際貿易館精彩展示本土山川物產',
    text: '{globalNiche}成為今年展館最大亮點，{country}把礦石標本、風物美食和{geoFeature}微縮模型搬進展廳。',
    media: { state: '國家貿易展生動呈現地理稟賦與產業優勢', market: '多家海外買家現場遞出後續考察邀請', tabloid: '小朋友盯著微縮火車硬把爸媽留了半小時' },
  },
  rlog_tech_bio_algae: {
    title: '中試生物池把高鹽滷水變肥料原料',
    text: '{asset}旁建起一座翠綠試驗池，微藻悄無聲息把{country}工業滷水轉化成肥沃農用原料，環保派直呼神奇。',
    media: { state: '循環生物化工打通滷水減排與資源化鏈條', market: '綠色特種肥料與副產利用前景受看好', tabloid: '池水綠得像大碗抹茶，旁貼「請勿試喝」' },
  },
  rlog_tech_solar_micro: {
    title: '偏遠作業營地告別轟鳴柴油機',
    text: '{geoFeature}深處的野外勘測營地拆掉老舊柴油機，換上追日光電板後，{country}夜班隊員終於聽見了蟲鳴。',
    media: { state: '偏遠站點綠色微電網改造有效降低碳排', market: '離網光儲套件替野外企業省下可觀運油費', tabloid: '廚師感慨安靜下來後炒菜聲很有儀式感' },
  },
  rlog_dis_oilspill_drill: {
    title: '清污小隊突擊攔油索演練拿滿分',
    text: '{chokePoint}清晨拉響無預告實戰抽考，{country}應急小隊十八分鐘便拉起嚴密攔油防線，裁判連連點頭。',
    media: { state: '水域與通道危化洩漏應急演練圓滿達標', market: '規範化環保演練有助壓降營運風險準備金', tabloid: '橘色浮漂排成笑臉弧線，路人以為開樂園' },
  },
  rlog_dis_dam_gauge: {
    title: '春季融雪把水庫灌到黃金刻度',
    text: '{geoFeature}融雪來得不急不緩，{country}主力水庫水位恰好停在渦輪機最高效的教科書刻度線上。',
    media: { state: '春汛來水均勻充沛為全年供水發電奠基', market: '潔淨水電預期樂觀緩和夏季電價壓力', tabloid: '調度室水位指針穩得像被畫師黏住一樣' },
  },
  rlog_wrd_cable_ping: {
    title: '深海與幹線中繼器重啟延遲驟降',
    text: '{globalNiche}資料中心歡呼一片——聯接{country}與{exportPartner}的主幹中繼器例行重啟後，網路延遲直降十四毫秒。',
    media: { state: '國際通訊骨幹例行優化提升跨境傳輸品質', market: '跨境金融與雲端協作回應速度小幅改善', tabloid: '電競玩家笑稱以後輸了不能再怪海底鯊魚' },
  },
  rlog_dis_locust_watch: {
    title: '高空巡查哨確認季風吹偏蟲群',
    text: '{geoFeature}觀測站與輕型巡查機傳來好消息：昨晚一陣及時轉向風把遷徙蝗群吹離了{country}核心農區。',
    media: { state: '農林蟲情立體監測顯示主產區暫無侵擾', market: '糧食豐產預期企穩令農產期貨回落', tabloid: '農戶笑唸{folkSaying}，這回吹對了方向' },
  },
  rlog_dis_coral_spawn: {
    title: '夜潛科考隊拍到礁床同步產卵',
    text: '{exportPartner}合作保護區傳來浪漫捷報，{country}夜潛研究員鏡頭下滿海粉色孢子如水下暴雪般同時升騰。',
    media: { state: '聯合生態監測記錄到礁群自然繁育好訊號', market: '海洋科普紀錄片版權受多家頻道青睞', tabloid: '攝影師興奮到在面鏡裡吹出一串音符氣泡' },
  },
  rlog_dip_canal_pilot: {
    title: '船閘引水人創零壅塞周轉紀錄',
    text: '{chokePoint}調度班組憑藉順暢配合，幫{country}與過境船車創下連續三十天零排隊、零擦撞的漂亮紀錄。',
    media: { state: '精細化調度管理大幅提升關鍵通道效率', market: '通道規費收入穩健成長，承運方紛按讚', tabloid: '班組獎品是一面錦旗外加一整箱手工餅乾' },
  },
  rlog_tech_ocean_buoy: {
    title: '波浪發電試驗駁船週末開放參觀',
    text: '為{era3Dream}探路的潔白波流發電試驗平台舉行開放日，{country}中小學生排隊摸清涼的透明發電浮筒。',
    media: { state: '新型水域再生能源裝置開展科普開放體驗', market: '海洋與內河微能發電吸引產學研關注', tabloid: '小學生認真發問：能否放進浴缸充手電筒' },
  },
  rlog_dis_typhoon_kite: {
    title: '強風停駛接駁，備糧已提前到位',
    text: '{crisisTrigger}前哨刮起陣風，{chokePoint}臨時停班半日，好在{country}超市早已提前兩天補滿鮮菜與麵包。',
    media: { state: '前瞻性物資預置保障惡劣天氣民生供應', market: '賣場冷鏈提前備貨有效平抑短線菜價', tabloid: '搶購居民見貨架爆滿，淡定買了兩根蔥' },
  },
  rlog_dis_drought_cistern: {
    title: '雨水收集補助讓屋頂水箱裝滿',
    text: '{localLobby}與社區聯手推廣雨水儲水桶補助，一場透雨過後，{country}成片屋頂與庭院水箱咕嘟嘟喝了個飽。',
    media: { state: '居民雨水收集利用補助計畫節水成效扎實', market: '家用儲水桶與簡易過濾閥銷量溫和走高', tabloid: '陽台番茄喝上天然雨水後長勢突然囂張' },
  },
  rlog_dis_tsunami_siren: {
    title: '年度防災警報跑出三分鐘疏散',
    text: '{geoFeature}沿線與聯防站開展年度防災號角試鳴，{country}參與居民僅用三分鐘便有序抵達指定高地廣場。',
    media: { state: '年度防災警報測試與群眾疏散高效完成', market: '社區應急演練穩固保險與基建安全評分', tabloid: '解除哨響完，廣場秒變大型鄰里早茶會' },
  },
  rlog_dis_glacier_sensor: {
    title: '高海拔冰雪感測站傳回完整資料',
    text: '{megaproject}上游那座孤獨的無人冰雪監測站熬過嚴冬，向{country}氣象院發回百分百完整的反照率檔案。',
    media: { state: '高寒自動監測站穩定運行支撐水文預報', market: '耐極寒感測硬體通過嚴苛自然環境檢驗', tabloid: '科研群為這台勤勞小機器洗版兩屏鼓掌' },
  },
  rlog_dip_maritime_chart: {
    title: '聯合水文測繪刷新區域安全海圖',
    text: '{exportPartner}與{country}測繪船隊協力完成新一輪水深與暗礁複測，過往貨船終於拿到十年一換的新海圖。',
    media: { state: '多邊聯合水文測繪成果免費惠及過往商船', market: '航道精度提升助力壓低區域物流意外風險', tabloid: '測繪員標出半世紀老鐵錨引來歷史迷圍觀' },
  },
  rlog_econ_mining_assay: {
    title: '地質岩芯資料拍賣替國庫添彩',
    text: '{asset}檔案館公開拍賣一批整理完備的歷史岩芯化驗資料，為{country}地方財政穩穩換回一筆意外盈餘。',
    media: { state: '地質資料規範化市場服務盤活存量資產', market: '探勘企業競購詳實岩芯圖譜減少盲目鑽探', tabloid: '落槌那刻，白髮管理員露出搖滾明星微笑' },
  },
  rlog_econ_tourism_guide: {
    title: '國際旅遊誌推冷門秘境上秋榜',
    text: '{geoFeature}一條安靜的古老石板步道意外登上國際秋遊推薦榜，{country}沿途小茶寮趕緊多備了兩筐鮮果。',
    media: { state: '生態小眾文旅路線獲國際專業刊物推介', market: '地方特色民宿與嚮導服務迎金秋預訂潮', tabloid: '唯一擔心是上了熱榜後還能不能叫秘境' },
  },
};

export default EVENT_SKELETONS_RES;
