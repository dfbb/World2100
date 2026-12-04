/**
 * Culture ambient log event skeletons (95 keys, zh-TW).
 * Appositive opening clauses place a distinctive culture slot inside the first 10 chars.
 * Era-[1,2,3] entries use era-timeless phrasing; waterfront items stay landlocked-safe.
 */
export const EVENT_SKELETONS_LOGS = {
  clog_dis_typhoon_shutter: {
    title: '暴風前夕五金行膠帶售罄',
    text: '{marketHub}五金攤的防風膠帶一早被搶空，{country}店主們淡定貼出「米」字窗花迎接過境強風。',
    media: { state: '氣象署提醒市民提前檢查門窗與陽台花盆', market: '五金防風膠帶與手電筒電池銷量小幅走高', tabloid: '街角咖啡店把防風膠帶貼成了藝術幾何圖案' },
  },
  clog_dis_drought_lawn: {
    title: '市政草坪換裝耐旱石景園',
    text: '{climateStress}過後，{country}多座公園把耗水草坪改成碎石與耐旱灌木，園藝隊總算能少背兩桶水。',
    media: { state: '節水型城市園林改造穩步推進成效顯著', market: '耐旱鄉土苗木與景觀碎石採購溫和成長', tabloid: '公園灑水車失業後，愛追水花的小狗略失落' },
  },
  clog_dis_tsunami_sign: {
    title: '濱水疏散夜光箭頭翻新亮相',
    text: '{civicLandmark}通往高地的夜光疏散箭頭重新刷漆，{country}水岸夜跑族誇它比路燈還指路。',
    media: { state: '應急管理部門完成水岸避險路線標示更新', market: '夜光市政塗料與應急標牌維護如期落地', tabloid: '迷路遊客順著箭頭竟找到全城最佳觀景台' },
  },
  clog_dis_locust_net: {
    title: '花農給香草攤罩上細密防蟲紗',
    text: '{foodRitual}所需的香草嫩葉引來盛夏鳴蟲，{country}菜農給菜畦罩起白紗，遠看像一排迷你蚊帳。',
    media: { state: '農技部門推廣物理防蟲網減少田間用藥', market: '當季鮮香草價格微調，農用防蟲紗走俏', tabloid: '蟬鳴聲太大，攤主吆喝被迫自帶迴音效果' },
  },
  clog_dis_oilspill_bird: {
    title: '洗碗精救鳥志工課座無虛席',
    text: '{youthTrend}青年週末湧向水域保護站，認真練習用溫水與溫和洗劑幫{country}水鳥清理油污羽毛。',
    media: { state: '青年環保志工服務夯實水域生態應急力量', market: '公益生態培訓帶動溫和環保洗劑品牌關注', tabloid: '教學用塑膠鴨子被志工擦得鋥亮反光' },
  },
  clog_dis_dam_tour: {
    title: '秋日水庫洩洪觀景橋限期開放',
    text: '{energySource}配套水庫開放秋日工程步道，{country}家庭扶老攜幼走上大壩聽水利員講防洪故事。',
    media: { state: '重點水利樞紐舉辦開放日普及防災知識', market: '周邊休閒農場與秋遊短途車票迎小高峰', tabloid: '工程師最常被問的依然是「水裡有大魚嗎」' },
  },
  clog_dis_glacier_post: {
    title: '百年雪線對比照登上城市展牆',
    text: '{heritageGuild}翻出一百年前的高山雪線老照片，與{country}今晨實拍並排展出，引得路人駐足良久。',
    media: { state: '氣候檔案展覽呼籲關注高寒生態變化', market: '低碳出遊與生態科普圖書借閱量走高', tabloid: '老人竟在老照片角落認出祖父牽過的騾子' },
  },
  clog_dis_coral_glass: {
    title: '海洋友善防曬乳在驛站賣斷貨',
    text: '{festival}出遊季剛開場，無害配方的生態友善防曬乳便在{country}旅遊小亭賣到補貨。',
    media: { state: '綠色文旅推動環保洗護成為出遊新風尚', market: '生態認證日化與戶外用品零售穩步升溫', tabloid: '老闆笑稱今年遊客擦完防曬臉白得像瓷盤' },
  },
  clog_econ_energy_meter: {
    title: '社區智慧電錶排行榜激起勝負欲',
    text: '{energySource}供電街區試行匿名節電榜單，{country}鄰里為爭「本月最省電樓棟」紛紛隨手關燈。',
    media: { state: '居民離峰節電意識提升助力電網平穩度峰', market: '智慧計量錶具與節能家電換新溫和走高', tabloid: '三號樓住戶去走廊蹭月光喝{civicDrink}' },
  },
  clog_econ_infra_bridge: {
    title: '高架橋新刷防鏽漆點亮早尖峰',
    text: '{infraBottleneck}跨線橋連夜換上清爽淺灰藍防鏽漆，{country}早班通勤族表示塞車時心情都亮了幾分。',
    media: { state: '市政橋梁預防性養護工程提前高品質完工', market: '環保防腐塗料與路橋養護企業業績平穩', tabloid: '車主提議下次順便把橋墩畫成巨大條碼' },
  },
  clog_econ_port_ferry: {
    title: '口岸包裹平均通關縮短四十分鐘',
    text: '{exportGood}發運大廳優化掃碼查驗動線後，{country}中小商戶的跨境包裹平均提速整整四十分鐘。',
    media: { state: '口岸通關便利化改革持續降低物流成本', market: '跨境小包與區域貿易周轉效率穩步改善', tabloid: '海關印章師傅打趣手腕能提前下班了' },
  },
  clog_econ_fund_audit: {
    title: '主權儲備年報意外奪下設計大獎',
    text: '{bureaucracyProp}出身的年度儲備簡報因排版極簡清新，意外捧回{country}平面設計雙年展金獎。',
    media: { state: '財政資訊公開手冊以清晰圖表贏得好評', market: '透明穩健的資產揭露提振債權人信心', tabloid: '評審坦承沒全看懂折線圖，但配色太療癒' },
  },
  clog_econ_mining_museum: {
    title: '退役採石場變身露天聲學音樂廳',
    text: '{flagshipIndustry}舊礦坑經生態修復後迎來弦樂之夜，{country}聽眾驚嘆岩壁迴響勝過豪華劇院。',
    media: { state: '廢棄工礦遺址文旅活化走出綠色新路', market: '工業遺產夜間演藝拉動周邊餐飲消費', tabloid: '演出結束後，指揮家認真向回聲也鞠了躬' },
  },
  clog_econ_harvest_fair: {
    title: '秋收市集冠軍南瓜動用堆高機稱重',
    text: '{marketHub}豐收擂台爆出笑聲，{country}今年頭號巨型南瓜沉到只好借倉庫堆高機緩緩抬上地磅。',
    media: { state: '各地豐收市集喜慶開鑼展現現代農藝碩果', market: '特色農特產與鄉村秋遊消費雙雙走暖', tabloid: '冠軍農戶透露秘訣：早晚對瓜藤哼民謠' },
  },
  clog_econ_tourism_stamp: {
    title: '車站紀念印章帶火週末慢遊潮',
    text: '{transitMode}沿線小站推出限量手繪紀念章，{country}上班族週末揣著小本子專門搭車蓋章。',
    media: { state: '「交通+文旅」微創新有效激活沿線人氣', market: '短途鐵路車票與文創手帳本銷量齊升', tabloid: '集章達人補齊最後一站順便吃遍六家麵店' },
  },
  clog_dip_rail_dining: {
    title: '跨境快車加掛雙味早餐餐車',
    text: '{transitCorridor}跨境列車新添雙國風味早餐車廂，{country}旅客左手本土點心右手鄰邦果醬吃得不亦樂乎。',
    media: { state: '跨境鐵路客運升級促進沿線人文交流', market: '國際聯運載客率與餐車特產零售同步提升', tabloid: '最紅混搭是鄰國脆餅沾本地{civicDrink}' },
  },
  clog_dip_maritime_regatta: {
    title: '友好帆船編隊帶來週末水岸聯展',
    text: '{festival}餘韻未散，多國古典帆船模型與夥伴港友好編隊聯手在{country}水岸廣場舉行開放日。',
    media: { state: '國際航海文化交流增進地區人民友誼', market: '水岸文創與週末家庭餐飲迎來客流小高峰', tabloid: '孩子圍著老船長問指南針能不能找零食' },
  },
  clog_dip_canal_lantern: {
    title: '古船閘掛燈籠慶百萬艘次通航',
    text: '{heritageGuild}工匠點亮河道古閘兩側紙燈籠，慶祝{country}這處老水利設施安全放行第一百萬艘次駁船。',
    media: { state: '內河航運遺產在安全高效運行中煥發新生', market: '綠色水運低成本優勢持續惠及大宗貨主', tabloid: '第一百萬艘船老大獲贈鮮花與{civicDrink}' },
  },
  clog_tech_ocean_kelp: {
    title: '水上浮台咖啡館賣火海藻薄餅',
    text: '{youthTrend}圈子的新寵是一座可移動水上浮台小店，{country}食客搶著嚐鮮酥脆的生態海藻烤薄餅。',
    media: { state: '藍色食品創新與水域休閒展現多元活力', market: '替代蛋白與生態藻類食品受年輕族群歡迎', tabloid: '店主提醒：風大時請抓緊帽子和最後一塊餅' },
  },
  clog_wrd_cable_map: {
    title: '復古海底光纜海報在博物館售罄',
    text: '{metroHub}科博館印製的復古風國際光纜線路圖一日售空，{country}極客爭相買回家裱框掛客廳。',
    media: { state: '通訊科普展生動呈現全球互聯基礎設施', market: '博物館文創印品與科普出版營收亮眼', tabloid: '買家感嘆自己發的每張貓照都橫跨半個地球' },
  },
  clog_dis_quake_drill: {
    title: '小學生戴迷你安全帽滿分演練',
    text: '{civicLandmark}旁小學舉行防震演習，{country}孩子們二十秒整齊鑽進課桌下，連班長的小熊玩偶都沒落下。',
    media: { state: '校園防災常態化演練提升師生應急素養', market: '兒童防災包與教學安全器具採購平穩', tabloid: '唯一超時是一年級新生堅持先扶正水壺' },
  },
  clog_dis_volcano_spa: {
    title: '地熱監測隊宣布溫泉水溫「正好」',
    text: '{energySource}地質巡檢例行檢測後宣布數據平穩，順便附註{country}山谷溫泉今年水溫格外舒適。',
    media: { state: '地熱監測網運行平穩兼顧能源與溫泉旅遊', market: '山谷溫泉民宿週末訂房率應聲走高', tabloid: '嚴謹報告末尾只差一句「建議自備拖鞋」' },
  },
  clog_dis_blizzard_plow: {
    title: '全城投票給鏟雪車起出諧音神名',
    text: '{transitMode}沿線市民熱情參與徵名，{country}市政廳把得票最高的諧音冷笑話正式噴塗在主力鏟雪車頭。',
    media: { state: '市政冬季清雪趣味互動拉近與市民距離', market: '市民對公共市政服務滿意度溫和回升', tabloid: '孩子趴窗台守候只為看「鏟雪俠一號」駛過' },
  },
  clog_dis_gridout_candle: {
    title: '短暫跳電催生陽台吉他大合唱',
    text: '{metroHub}某街區變壓器跳電十五分鐘，{country}住戶乾脆推窗點起小燈，跟著三樓的木吉他齊唱老歌。',
    media: { state: '供電搶修隊快速排除局部故障獲鄰里按讚', market: '社區零星配電檢修不影響整體工業負載', tabloid: '復電那一刻，半棟樓齊喊「再唱一首」' },
  },
  clog_dis_smog_breeze: {
    title: '清冽秋風吹散薄霾露出身後遠山',
    text: '{civicLandmark}上空一夜刮過爽利冷空氣，{country}市民清晨抬頭驚喜拍到久違的連綿遠峰剪影。',
    media: { state: '冷空氣擴散轉好，多地空氣品質躍居優良', market: '戶外健行裝備與景觀咖啡座客流小增', tabloid: '社群一早洗出一千張角度幾乎一樣的藍天照' },
  },
  clog_dis_sinkhole_cone: {
    title: '施工隊趕在早尖峰前填平頑固坑',
    text: '{infraBottleneck}慢車道一處顛簸半月的路面小坑終於在黎明前鋪平，{country}單車族不必再表演蛇形繞樁。',
    media: { state: '市政道路快修班組高效消除小微路面隱患', market: '日常道路微維護支出處於正常預算區間', tabloid: '駐守坑邊兩週的橘色三角錐光榮退休' },
  },
  clog_dis_acidrain_ph: {
    title: '中學化學社測出十年最清澈雨水',
    text: '{climateStress}間隙的一場小雨讓{country}中學實驗社歡呼：本季雨水酸鹼度創下十年來最健康讀數。',
    media: { state: '持續空污治理推動區域降水品質穩步向好', market: '綠色合規製造形象獲民眾積極認可', tabloid: '指導老師趁機多出兩頁滴定計算題慶祝' },
  },
  clog_dis_asteroid_star: {
    title: '無害流星雨把山頂公園變睡衣趴',
    text: '{festival}之外最熱鬧的夜晚降臨，一場準時流星雨讓{country}市民裹著毯子帶{civicDrink}擠滿草坡。',
    media: { state: '天文科普機構直播流星雨吸引百萬觀眾', market: '野餐墊、保溫瓶與望遠鏡短線熱賣', tabloid: '剛喊完「流星」，十人同時許願「別加班」' },
  },
  clog_econ_tradewar_label: {
    title: '早餐桌上流行比對商品產地貼紙',
    text: '{civicDrink}配早報的空檔，{country}主婦和上班族津津有味地翻看果醬瓶底的產地小字互相推薦。',
    media: { state: '消費者品質意識與本土品牌關注同步提升', market: '貨架本土替代與進口品類保持溫和博弈', tabloid: '某品牌把「本地裝瓶」印得比品名大三號' },
  },
  clog_econ_chips_wafer: {
    title: '理工學院啟用嶄新教學微影教室',
    text: '{flagshipIndustry}迎來新鮮血液，{country}一所理工學院揭幕明亮的微電子教學無塵室，大一新生排滿預約。',
    media: { state: '產學合作助力半導體基礎人才培養提速', market: '精密教學儀器與校企聯合研發合作升溫', tabloid: '學生穿無塵衣合影被吐槽像「待發射麵條人」' },
  },
  clog_econ_housing_balcony: {
    title: '合作公寓憑通風庭院摘得建築獎',
    text: '{metroHub}一處平價合作公寓因巧借自然穿堂風和藤蔓遮陰，奪得{country}年度宜居設計大獎。',
    media: { state: '被動式節能住宅理念為城市安居提供範本', market: '綠色建材與低碳住宅設計詢問度穩增', tabloid: '住戶驕傲宣布去年整個七月冷氣只開兩次' },
  },
  clog_econ_strike_coffee: {
    title: '午休一小時快閃請願配酥餅收場',
    text: '{marketHub}幾家倉庫員工在午休拉起文明布條，{country}店長端出熱茶與點心坐下談妥，一點半準時復工。',
    media: { state: '理性平和的勞資溝通有效化解一線分歧', market: '短暫午間停頓未對當日物流造成明顯影響', tabloid: '路人評價這是史上最香甜可口的勞資談判' },
  },
  clog_econ_tariff_cheese: {
    title: '稅則微調讓當季柑橘降了兩枚幣',
    text: '{bureaucracyProp}裡一行不起眼的稅號修訂生效後，{country}超市裡的進口當季柑橘悄悄換上親民價籤。',
    media: { state: '海關例行技術性稅則調整平穩落地實施', market: '生鮮水果進口與本地果園季節錯峰競爭', tabloid: '只有財務軟體工程師為小數點加班半小時' },
  },
  clog_econ_pension_chess: {
    title: '社區銀髮中心擴建黃昏棋藝健走',
    text: '{civicLandmark}綠蔭下的石桌又添了十二張，{country}退休棋友把黃昏象棋和健走聯賽辦得風生水起。',
    media: { state: '樂齡社區文體設施覆蓋率穩步提升', market: '銀髮健走鞋與社區文體服務穩健成長', tabloid: '觀棋不語古訓在第三回合常被熱情擊碎' },
  },
  clog_pol_coup_rumor_cat: {
    title: '網傳「神秘車隊」原是劇組便當車',
    text: '{mediaTrope}清晨熱傳一段十輛黑車排隊的影片，查證後竟是{country}古裝劇組趕早送{foodRitual}便當。',
    media: { state: '警方幽默澄清網傳車隊係劇組後勤車輛', market: '短線烏龍消息未對市場交易產生波瀾', tabloid: '製片順勢打廣告稱「熱菜準點，新劇下月播」' },
  },
  clog_pol_census_surname: {
    title: '統計署公布本年度新生兒菜市場名',
    text: '{bureaucracyProp}之外最受{country}民眾喜愛的官方文件出爐——年度新生兒命名榜單引爆全網話題。',
    media: { state: '人口統計部門發布年度趣味姓名觀察報告', market: '母嬰文創客製與繪本出版推出聯名款', tabloid: '榜首名字太熱門，幼稚園喊一聲五人回頭' },
  },
  clog_pol_const_pocket: {
    title: '袖珍版憲法小冊在大學校園爆紅',
    text: '{youthTrend}帆布包裡多出一位新常客：裝幀精巧的{country}袖珍憲章手冊竟被法律系新生買到加印。',
    media: { state: '法治讀物輕量化設計深受青年族群歡迎', market: '法律出版社平裝科普系列銷量創近年新高', tabloid: '學生打趣這本手冊厚度剛好墊平搖晃課桌' },
  },
  clog_pol_amnesty_book: {
    title: '逾期四十年的老地圖冊悄悄歸還',
    text: '{heritageGuild}旁市立圖書館收到牛皮紙包裹，裡面是四十年前借出的{country}地圖冊，附著誠懇道歉條。',
    media: { state: '圖書館免罰還書週促成多批珍貴舊籍回流', market: '公共閱讀空間熱度與借閱人次雙雙回溫', tabloid: '館長免去天價滯納金，只收下一盒薄荷糖' },
  },
  clog_pol_monarchy_guard: {
    title: '儀隊交接突然奏響流行金曲組曲',
    text: '{civicLandmark}門前肅穆的交接儀式畫風一轉，銅管樂隊一本正經吹起{country}熱歌串燒，遊客掌聲雷動。',
    media: { state: '傳統禮儀融入現代音樂展現開放親和形象', market: '廣場周邊紀念品與觀光巴士生意紅火', tabloid: '鼓手全程面無表情，副歌時眉毛微挑一下' },
  },
  clog_pol_coalition_tea: {
    title: '朝野黨鞭雨中共飲保溫杯熱茶',
    text: '{civicDrink}暫時融化了議場唇槍舌戰——午後雷陣雨耽誤散會，{country}兩位對立黨鞭在屋簷下笑聊球賽。',
    media: { state: '國會休會期間各方展現文明互敬議事風範', market: '溫和務實的政治氛圍令債市保持平穩', tabloid: '兩人唯一分歧是茶葉該悶三分鐘還是五分鐘' },
  },
  clog_war_skirmish_whistle: {
    title: '邊境哨兵禮貌把飛過界排球扔回',
    text: '{transitCorridor}邊檢站旁出現暖心一幕：一顆打偏的排球越過隔離網，{country}與鄰邦哨兵微笑隔空傳回。',
    media: { state: '邊境一線官兵保持友好克制維護口岸祥和', market: '口岸日常貨車往來暢通有序', tabloid: '網友建議下次在界線拉張正規網辦友誼賽' },
  },
  clog_war_worldwar_archive: {
    title: '歷史館將百年停戰家書全數位化',
    text: '{heritageGuild}學者攜手檔案館，把上世紀泛黃的和平停戰家書高畫質上網，供{country}與全球讀者免費查閱。',
    media: { state: '珍貴反戰與和平文獻數位化面向大眾開放', market: '數位典藏技術與文史公益專案獲好評', tabloid: '許多信尾寫著：「回家先吃頓{foodRitual}」' },
  },
  clog_war_blockade_cargo: {
    title: '遠洋演習後航運險商微調繞行圖',
    text: '{exportGood}承運商收到新版航線簡報，因遠方海峽例行演習，{country}幾家險商把繞行預案微調了兩頁。',
    media: { state: '海事與經貿平台及時發布國際航道提示', market: '部分遠洋航線附加費出現小幅季節波動', tabloid: '貨代經理嘆自己的地圖標記筆又畫空一支' },
  },
  clog_war_cyberwar_patch: {
    title: '市政伺服器連夜修補擋住惡搞頁',
    text: '{metroHub}政務網維運員凌晨三點搶先安裝修補程式，成功把想給{country}天氣頁掛笑臉的惡作劇擋在門外。',
    media: { state: '市政資安值守機制敏捷高效築牢防護牆', market: '基礎資安維運投入持續獲得預算認可', tabloid: '隔天值班室桌上悄悄多出兩盒慰問點心' },
  },
  clog_war_drone_race: {
    title: '大學救援無人機隊包辦障礙賽冠亞',
    text: '{sportObsession}之外的新鮮喝采響起，{country}大學生操控輕型搜救多旋翼精準穿越煙霧環，奪下區域冠軍。',
    media: { state: '青年科技團隊在搜救飛行器競賽斬獲佳績', market: '民用搜救飛控與電池輕量化研發受矚目', tabloid: '隊長稱手感全靠小時候在院子追蜻蜓練出' },
  },
  clog_war_mercenary_audit: {
    title: '保全發牌委升級識別證透明新規',
    text: '{bureaucracyProp}增添一頁清清楚楚的新規：{country}所有持證商業保全須配戴可查驗編號識別證，杜絕冒牌。',
    media: { state: '商業保全規範化與證照透明再上台階', market: '正規持牌物業與運鈔企業口碑提升', tabloid: '商場保全伯伯笑稱新證反光好，晚上顯眼' },
  },
  clog_war_peacekeep_band: {
    title: '歸國藍盔醫療隊在停機坪迎銅管樂',
    text: '{festival}般的掌聲迴盪在機場，圓滿結束海外援助任務的{country}藍盔醫護剛下舷梯便迎來家屬擁抱。',
    media: { state: '維和醫療分隊圓滿完成國際任務平安凱旋', market: '國際公益形象提升助推雙邊交流向暖', tabloid: '軍樂隊吹太投入，引導車也跟著閃了兩下燈' },
  },
  clog_war_airstrike_radar: {
    title: '航管學員滿分鎖定誤闖氣象氣球',
    text: '{infraBottleneck}上空一隻掙脫繩索的白色氣象氣球，成了{country}航管雷達班最逼真的隨堂考，全員零失誤追蹤。',
    media: { state: '航管日常實操訓練檢驗精準態勢感知能力', market: '民航安全運行紀錄保持區域前列', tabloid: '那隻氣球最後優雅降落在郊外一片南瓜田' },
  },
  clog_war_insurgency_radio: {
    title: '高地社區電台架起太陽能中繼站',
    text: '{energySource}技術員翻山越嶺，給{country}偏遠山谷電台裝上太陽能中繼塔，氣象預報與民謠從此不再沙沙響。',
    media: { state: '偏遠山區應急廣播與文化覆蓋進一步完善', market: '離網小型光電通訊設備在鄉村推廣順暢', tabloid: '開播首日點歌台第一通是幫鄰居找山羊' },
  },
  clog_war_siege_biscuit: {
    title: '民防烘焙廠推出意外好吃壓縮餅',
    text: '{foodRitual}香料師跨界幫忙調配，{country}新一批應急儲備餅乾酥香不噎人，竟讓露營愛好者四處求購。',
    media: { state: '應急物資輪換兼顧營養儲存與口感體驗', market: '戶外乾糧聯名零售有望反哺民防倉儲', tabloid: '試吃官最怕管理員忍不住先偷吃當下午茶' },
  },
  clog_war_spy_pigeon: {
    title: '疑似「密碼腳環」原是賽鴿季軍',
    text: '{civicLandmark}屋簷落下一隻帶金屬編號環的肥鴿子，{country}警衛緊張查驗半天，結果是鄰市迷路的賽鴿季軍。',
    media: { state: '虛驚一場的飛禽腳環核查已由協會領回', market: '地方賽鴿與鳥類繫放科普順帶獲關注', tabloid: '「嫌疑鴿」留置期間淡定吃光整碟葵花籽' },
  },
  clog_war_proxy_brief: {
    title: '外交部白皮書呼籲區域冷靜克制',
    text: '{bureaucracyProp}般嚴謹的新版區域白皮書發布，{country}重申對話解紛立場，措辭優雅得被外媒引用了一整週。',
    media: { state: '年度外交白皮書闡明和平合作與穩定願景', market: '清晰穩健的外交基調安撫跨境投資人', tabloid: '語言學教授評第三章為「委婉滿分範文」' },
  },
  clog_war_mutiny_chef: {
    title: '新任伙房班長一鍋燉菜點亮士氣',
    text: '{foodRitual}家常手藝搬進了兵營大灶，{country}偏遠哨所的晚飯隊伍比集合哨響得還整齊，餐盤光得像剛洗過。',
    media: { state: '基層營區伙食精細化保障贏得官兵按讚', market: '本地生鮮直供營區拉動周邊農戶增收', tabloid: '連長笑稱最有效獎勵是優先打鍋底濃湯' },
  },
  clog_war_draft_boots: {
    title: '軍需署全面換裝透氣護腳閱兵靴',
    text: '{heritageGuild}製鞋匠參與改良鞋楦，{country}新配發的禮儀與訓練靴輕便透氣，新兵再也不用貼滿 OK 繃。',
    media: { state: '後勤裝備人性化升級改善日常訓練舒適度', market: '本土機能鞋材與製革工坊拿到穩健訂單', tabloid: '老兵摸鞋墊嘆：「福利比我退伍晚了五年」' },
  },
  clog_war_ceasefire_bell: {
    title: '水岸鐘聲靜靜紀念區域停火週年',
    text: '{civicLandmark}與水岸廣場在正午齊鳴三聲清越鐘響，{country}市民默立片刻，隨後照常端起熱茶微笑前行。',
    media: { state: '各界舉行簡樸莊重活動紀念和平停火週年', market: '和平紅利持續為區域商貿提供堅實依托', tabloid: '廣場白鴿配合滿分，三聲鐘響剛好飛過太陽' },
  },
  clog_war_spacewar_laser: {
    title: '軌控中心精準標出太空漂流扳手',
    text: '{sciFiTwist}雷達班更新近地清單，順手給一把十年前遺落的軌道扳手標上精準軌跡，替{country}衛星避開小麻煩。',
    media: { state: '太空目標精密編目持續守護在軌衛星安全', market: '商業衛星碰撞預警服務獲多國客戶信賴', tabloid: '值班員替時速兩萬公里扳手取名「釘子戶」' },
  },
  clog_dip_other_stamp: {
    title: '多國聯合發行遷徙候鳥紀念郵票',
    text: '{heritageGuild}畫師執筆，{country}與沿線夥伴同步發行白鶴紀念郵票，郵局清晨六點就排起了長龍。',
    media: { state: '聯合紀念郵票生動詮釋生態與人文相通', market: '郵政文創精品發行帶動集郵市場小回溫', tabloid: '唯一遺憾是寄信人少，郵票大多住進相框' },
  },
  clog_dip_aid_blanket: {
    title: '志工醫療卡車隊贏得鄰國盛讚',
    text: '{transitCorridor}駛出一支滿載毛毯與常備藥的志工車隊，{country}司機晝夜兼程，收穫鄰邦頭版暖心致謝。',
    media: { state: '民間跨境人道互助書寫鄰里守望佳話', market: '公益基金會物資採購與運輸高效順暢', tabloid: '返程車廂空了，駕駛室塞滿老鄉送的蘋果' },
  },
  clog_dip_embassy_garden: {
    title: '領館文化開放日玫瑰花園擠滿人',
    text: '{civicDrink}香氣飄過熟鐵欄杆，外方館處與{country}外事園藝師聯手開放百年玫瑰庭院，市民拍照停不下來。',
    media: { state: '外交機構開放日搭建民間友好交流橋梁', market: '花卉園藝與週末城市漫步經濟悄然升溫', tabloid: '園丁伯伯成全場明星，忙抄防蚜蟲偏方' },
  },
  clog_dip_extradition_desk: {
    title: '跨境法務書記把公證流程砍一半',
    text: '{bureaucracyProp}終於成功瘦身！{country}與鄰國司法聯絡處啟用互認清單，涉外公證來回蓋章次數直接減半。',
    media: { state: '跨境司法文書互認便利企業與僑民往來', market: '涉外商事合規時間成本得到切實壓降', tabloid: '郵局員工表示寄往領館的牛皮袋明顯變薄' },
  },
  clog_dip_bloc_plug: {
    title: '區域統一通用充電插頭令旅客歡呼',
    text: '{transitCorridor}上的出差族集體鬆了口氣，區域標準互認生效後，在{country}與鄰邦再也不用背一袋轉接頭。',
    media: { state: '區域電器介面標準化切實便利民眾出行', market: '電子配件廠商穩步切換統一介面產線', tabloid: '抽屜裡纏成毛線球的舊充電線走入歷史' },
  },
  clog_dip_sports_cheer: {
    title: '青年五人制足球驚險逼和晉級',
    text: '{sportObsession}之夜沸騰全城，{country}青年隊在補時最後一秒扳平比數晉級淘汰賽，街邊小館掌聲掀翻屋頂。',
    media: { state: '我國青年體育健兒頑強拚搏展現昂揚風貌', market: '宵夜餐飲與運動服飾零售迎歡慶小高潮', tabloid: '門將賽後笑說最後撲救靠直覺與昨天吃飽' },
  },
  clog_dip_debtswap_tree: {
    title: '綠債核查員點亮第一百萬棵樹苗',
    text: '{climateStress}曾困擾的荒坡如今泛起新綠，獨立核查組確認{country}綠色債券專案已種活第一百萬棵樹苗。',
    media: { state: '綠色金融賦能流域生態修復交出佳績', market: '本國綠色主權債在國際 ESG 組合走紅', tabloid: '「第1,000,000號」樹苗繫著比自己高的絲帶' },
  },
  clog_dip_refugee_bakery: {
    title: '新住民融合麵包坊排起歡快晨隊',
    text: '{marketHub}轉角新開的麵包小舖把異鄉香料揉進本地麵團，{country}街坊清早排著長隊邊聊邊等出爐。',
    media: { state: '包容友善的社區氛圍助力新住民創業融入', market: '特色烘焙與街區小微商業活力十足', tabloid: '老闆娘發明的肉桂鹹脆捲八點零五分售罄' },
  },
  clog_dip_patent_open: {
    title: '公立大學免費開源陶瓷濾芯圖紙',
    text: '{heritageGuild}陶土工藝遇上大學實驗室，{country}科研團隊把低成本微孔陶瓷淨水設計免費向全球開放。',
    media: { state: '本國大學以開源科技助力飲水安全公益', market: '學術聲譽提升吸引更多國際聯合基金', tabloid: '論文致謝第一行寫給提供陶泥的老窯工' },
  },
  clog_dip_spyswap_chess: {
    title: '低調握手化解外交行李烏龍案',
    text: '{metroHub}機場一場禮貌簡短的領事握手，圓滿結束拖延數月的外交信使行李錯拿風波，{country}與外方相視一笑。',
    media: { state: '雙方透過專業外交溝通妥善化解事務誤會', market: '雙邊正常人文與經貿往來不受影響', tabloid: '據傳錯拿的箱子裡有兩罐捨不得扔的辣醬' },
  },
  clog_tech_bci_music: {
    title: '醫院助漸凍作曲家用腦波奏和弦',
    text: '{civicLandmark}旁的復健音樂廳響起溫暖和弦，{country}一位行動不便的作曲家藉助非侵入頭環完成了首演。',
    media: { state: '醫療助殘科技突破為特殊族群點亮藝術光', market: '非侵入復健輔具研發贏得公益資金青睞', tabloid: '謝幕掌聲五分鐘，連嚴肅主治醫師都落淚' },
  },
  clog_tech_battery_bus: {
    title: '靜音電動公車接替冒煙舊車隊',
    text: '{transitMode}迎來綠色換代，一批幾乎聽不見引擎聲的新電動公車駛入{country}林蔭大道，路邊說話不用再喊了。',
    media: { state: '城市公車電動化顯著降低沿街噪音與排放', market: '電動客車維保與場站充電樁穩步推進', tabloid: '唯一不習慣的是車太安靜，溜到身旁沒聽到' },
  },
  clog_tech_agri_bee: {
    title: '聲學蜂箱感測器提前揪出蜂蟎',
    text: '{exportGood}果園邊的木蜂箱裝上微型麥克風，透過嗡嗡頻率變化替{country}蜂農提前兩週預警蟲害。',
    media: { state: '智慧生態農業微創新守護授粉昆蟲健康', market: '低功耗農業物聯網套件在合作社普及', tabloid: '蜂農笑稱現在每天得幫蜜蜂做「嗓音健檢」' },
  },
  clog_tech_print3d_bench: {
    title: '再生塑膠列印長椅奪舒適度冠軍',
    text: '{youthTrend}創意團隊用回收瓶蓋列印出波浪形長椅，在{country}林蔭廣場盲測中擊敗傳統鐵椅奪得第一。',
    media: { state: '廢塑膠高值化循環利用裝點城市公共空間', market: '再生材料市政家具訂單出現溫和成長', tabloid: '最大優點是夏天不燙屁股、冬天不冰大腿' },
  },
  clog_tech_clone_orchid: {
    title: '植物園成功復育懸崖珍稀野蘭',
    text: '{heritageGuild}植物繪師見證喜訊：{country}科研團隊將一度僅存七株的崖壁野蘭成功繁育並放歸原生地。',
    media: { state: '生物多樣性異地保育與野外回歸傳捷報', market: '生態研學與國家植物園門票熱度微升', tabloid: '巡山員嚴守崖壁座標，連自家親戚都沒說' },
  },
  clog_tech_nano_window: {
    title: '自潔隔熱玻璃讓商辦盛夏省大電',
    text: '{metroHub}兩座辦公樓試裝自潔奈米塗層玻璃，{country}八月酷暑期間冷氣電錶轉得明顯悠閒了許多。',
    media: { state: '建築節能新材料試點為城市減碳開新路', market: '節能帷幕改造業務受到商業地產商關注', tabloid: '高空洗窗工表示變輕鬆，剛好能多看風景' },
  },
  clog_wrd_meme_sign: {
    title: '國道路牌靠冷笑話標語紅遍全網',
    text: '{transitCorridor}電子看板改寫「別搶那兩秒，家裡{foodRitual}跑不了」，{country}交警意外收穫滿屏按讚。',
    media: { state: '溫馨幽默的交通安全提示提升駕駛專注度', market: '連假幹線輕微追撞理賠率出現小幅回落', tabloid: '小編被強烈要求加雞腿並接管稅局簡訊' },
  },
  clog_wrd_timezone_watch: {
    title: '老鐘樓忘調閏秒正午歡快敲兩次',
    text: '{civicLandmark}百年鐘樓因技師忘拔校準銷，正午連敲兩遍報時，{country}上班族順理成章多享了一分鐘午休。',
    media: { state: '市政時鐘維護小組已完成精密機械校時', market: '城市金融交易系統標準授時未受影響', tabloid: '廣場鴿子被敲懵，起飛半圈又尷尬落回' },
  },
  clog_wrd_ghost_skate: {
    title: '直排輪青年把空商場變復古舞廳',
    text: '{youthTrend}社團租下{country}冷清商場的光滑大理石中庭，週末播老唱片辦滑輪趴，連樓下奶茶店都救活了。',
    media: { state: '閒置商業空間臨時文體利用煥發社區活力', market: '滑輪裝備與老商圈周邊飲品客流明顯回溫', tabloid: '商場保全伯伯站崗三週後也悄悄買了護膝' },
  },
  clog_wrd_bird_crow: {
    title: '聰明公園烏鴉學會撿菸蒂換花生',
    text: '{marketHub}旁公園試放一台自動投餵器，{country}幾隻機靈烏鴉兩天就摸透規則：叼來紙屑就能彈出兩粒花生。',
    media: { state: '趣味環保互動裝置引發市民愛護環境熱議', market: '科普創意裝置吸引親子家庭週末高頻造訪', tabloid: '管理員急改機口，有烏鴉企圖撕碎紙換十次' },
  },
  clog_wrd_ufo_lantern: {
    title: '夜空發光三角原是風箏社彩排',
    text: '{mediaTrope}差點又炒出外星頭條，結果查明{country}夜空那排懸停的發光三角只是風箏社在排練夜光陣型。',
    media: { state: '航管與民間風箏社提醒夜間放飛提前報備', market: '夜光風箏與戶外LED彩燈銷量意外小漲', tabloid: '社長連夜道歉，順便宣布週六晚免費公演' },
  },
  clog_wrd_aicult_poem: {
    title: '街角抽籤機突然改行寫溫柔短詩',
    text: '{marketHub}門口的趣味電子籤筒升級後不再講大道理，改向{country}路人列印「今晚早睡，風很溫柔」的三行小詩。',
    media: { state: '數位互動文創以輕鬆暖意豐富街頭文化', market: '街角自助文創終端小額流水穩步提升', tabloid: '加班族連抽三次湊成押韻絕句決定買花回家' },
  },
  clog_wrd_sleeptax_owl: {
    title: '防眩光路燈罩把銀河請回近郊',
    text: '{metroHub}外圍換裝向下聚光的暗空友善燈罩，{country}郊區孩子第一次不用跑去深山就指出了清晰的銀河。',
    media: { state: '綠色照明改造兼顧行車安全與暗空保護', market: '高效定向LED燈具市政採購平穩推進', tabloid: '幾隻習慣通宵鳴叫的夜鳥終於準時收工睡覺' },
  },
  clog_wrd_emoji_plaque: {
    title: '軌交路線圖用小貓標出靜音車廂',
    text: '{transitMode}新版指標畫上一隻豎爪噓聲的打盹小貓，{country}乘客看一眼就會心一笑，車廂立刻安靜了八分貝。',
    media: { state: '友善型大眾運輸視覺指標贏得乘客好評', market: '軌道交通文創徽章順勢上架廣受歡迎', tabloid: '比十條罰款告示管用，沒人忍心吵醒畫裡貓' },
  },
  clog_wrd_heist_key: {
    title: '失蹤畫作竟安穩靠在衣帽架後面',
    text: '{heritageGuild}虛驚一場：盤點時失蹤兩天的十九世紀風景小畫，原來被{country}館長順手倚在衣帽架後等修框。',
    media: { state: '美術館已完成館藏流轉登記流程優化覆核', market: '烏龍新聞反而帶動週末展廳參觀微幅成長', tabloid: '館長紅著臉請保全喝了一週{civicDrink}賠罪' },
  },
  clog_wrd_weather_rainbow: {
    title: '雙道彩虹懸球場暫停德比一分鐘',
    text: '{sportObsession}激戰正酣，陣雨過後體育場上空架起亮麗雙彩虹，{country}兩隊球迷罕見停下互嗆一起抬頭拍照。',
    media: { state: '週末聯賽在熱烈友好與絕美天色中落幕', market: '賽事轉播收視與球場紀念照熱度飆升', tabloid: '裁判補時多加一分鐘，理由笑寫「賞奇觀」' },
  },
  clog_wrd_botstrike_roomba: {
    title: '掃地機器人繞手風琴手轉完一曲',
    text: '{civicLandmark}石板上出現療癒一幕：一台自動清掃機被樂聲困在人群裡，禮貌繞著{country}手風琴手轉到曲終。',
    media: { state: '市政智慧清潔設備避障安全經受人流檢驗', market: '街頭藝人打賞與廣場商業人氣雙雙沾光', tabloid: '觀眾熱議它到底是避障還是單純愛圓舞曲' },
  },
  clog_wrd_moon_cake: {
    title: '隕石坑造型點心成春分爆款禮盒',
    text: '{foodRitual}老字號腦洞大開，烤出表面凹凸酷似月球隕石坑的酥皮點心，在{country}節氣當天被搶購一空。',
    media: { state: '傳統烘焙融合航太創意為老字號注新動能', market: '節令創意禮盒銷量帶動食品加工小回溫', tabloid: '顧客認真研究先咬「寧靜海」還「第谷坑」' },
  },
  clog_wrd_vintage_tram: {
    title: '修復木殼老電車週日環線一票難求',
    text: '{transitMode}博物館把一輛半世紀前的紅木路面電車修葺一新，{country}祖孫三代排著隊聽那聲清脆老銅鈴。',
    media: { state: '歷史交通工具活化豐富週末親子文旅供給', market: '懷舊觀光車票提前三週宣告全部售罄', tabloid: '老車掌掛上硬紙票夾，剪票聲自帶電影濾鏡' },
  },
  clog_wrd_bunker_cheese: {
    title: '退役防空坑道變冠軍乳酪熟成窖',
    text: '{heritageGuild}發現郊外恆溫恆濕的退役隧道堪稱天然寶庫，租來熟成{country}手工乳酪竟一舉抱回國際金獎。',
    media: { state: '閒置地下空間轉型特色食品倉儲實現雙贏', market: '高端手工乳品與洞穴品鑑預訂緊俏', tabloid: '路過隧道通風口時，整條山道飄著濃郁奶香' },
  },
  clog_dis_other_rainbow: {
    title: '暴雨前志工隊搶先清通排水孔蓋',
    text: '{climateStress}預警一發，{country}社區志工拎著鐵耙上街清光落葉，晚上傾盆大雨竟沒漫過一家店鋪門檻。',
    media: { state: '鄰里守望與基層防澇志工築牢安全底線', market: '臨街商舖順利避開積水財產損失', tabloid: '清掃完街坊在茶棚分完大鍋{foodRitual}' },
  },
  clog_pol_election_dog: {
    title: '「陪主人投票萌犬」霸榜週末熱圖',
    text: '{civicLandmark}與各投開票所外拴滿乖巧等待的小狗，{country}網友瘋狂轉發，硬把嚴肅選舉日刷成萌寵節。',
    media: { state: '選舉日各地投開票所秩序井然平和溫馨', market: '寵物小領結與社區咖啡外帶迎意外小高峰', tabloid: '戴小禮帽的柯基被評「最穩健觀察員」' },
  },
  clog_pol_lobby_badge: {
    title: '訪客日曆公開後國會咖啡館變安靜',
    text: '{civicDrink}銷路突然少了一半——自從{country}國會走廊上線即時訪客公示欄，以前天天偶遇的說客明顯變少了。',
    media: { state: '國會政務公開透明舉措運行平穩廣獲讚譽', market: '公共事務顧問業加快適應規範申報流程', tabloid: '咖啡師嘆：「現在常駐的只剩躲雨記者了」' },
  },
  clog_pol_surv_lens: {
    title: '隱私專員監督清空過期交通錄影',
    text: '{bureaucracyProp}簽署完畢，{country}獨立隱私專員現場見證刪除三年前過期監視磁碟，民眾紛紛豎起大拇指。',
    media: { state: '公共資料留存期限審計嚴格落實隱私法規', market: '市政儲存機房順帶騰出可觀硬碟擴容預算', tabloid: '市民笑稱三年前蓬頭買早餐黑歷史安全了' },
  },
  clog_pol_whistle_box: {
    title: '匿名節儉信箱省下大筆閒置傳真費',
    text: '{satireTitle}都沒料到：一隻掛在樓梯間的匿名建議箱幫{country}查出八十條還在扣費的積灰傳真專線，立省一筆。',
    media: { state: '機關厲行節約與內部建言管道成效明顯', market: '行政冗餘通訊開支壓減釋放更多民生預算', tabloid: '最老傳真機上次收紙是為了訂年度掛曆' },
  },
  clog_war_navy_beacon: {
    title: '百年航標燈塔換裝太陽能新燈芯',
    text: '{energySource}微改建來到水岸高崖，{country}一座百年石砌航標燈塔悄然換上高效太陽能LED燈芯，射程反增兩成。',
    media: { state: '傳統航標綠色升級兼顧文保與航行安全', market: '高耐久海洋級節能燈具獲多地港務關注', tabloid: '老守塔人退休感言：「更亮但少點煤油味」' },
  },
  clog_tech_gene_vault: {
    title: '本土種子庫迎來第十萬份樣本',
    text: '{heritageGuild}與農學家齊聚低溫庫房，慶祝{country}第十萬份地方特色作物種子正式封存建檔。',
    media: { state: '國家農業種質資源保育邁上重要里程碑', market: '長期農業抗逆育種底盤進一步夯實', tabloid: '第十萬份是山村阿嬤珍藏半輩子的紫甜豆' },
  },
  clog_wrd_collapse_zine: {
    title: '冷幽默小報評選「最適合發呆長椅」',
    text: '{mediaTrope}衍生出一本薄薄油印小冊，認真評測{country}三十張公園長椅的曬太陽角度與躲避八卦指數。',
    media: { state: '民間都市生活趣味讀物折射輕鬆社會心態', market: '獨立書店與公園咖啡車週末人氣走俏', tabloid: '奪冠長椅隔天就被排隊體驗，徹底失了清靜' },
  },
  clog_wrd_cat_station: {
    title: '榮譽貓站長穩睡在刷卡閘門頂',
    text: '{transitMode}早尖峰出現最自覺隊伍：{country}乘客紛紛輕手輕腳刷卡，只怕吵醒閘門頂上曬太陽的胖花貓。',
    media: { state: '車站友善小動物互動為早尖峰增添暖意', market: '印有貓站長爪印限量交通卡半小時售罄', tabloid: '站務員澄清牠不領薪，月結兩袋小魚乾' },
  },
};

export default EVENT_SKELETONS_LOGS;
