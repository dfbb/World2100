/**
 * Culture choice event skeletons B (60 keys, zh-TW).
 * Appositive opening clauses place a distinctive culture slot inside the first 14 chars.
 * Era-[1,2,3] entries use era-timeless phrasing (no anachronistic sci-fi terms).
 */
export const EVENT_SKELETONS_B = {
  war_proxy_aid: {
    title: '鄰邦內耗牽動國內各路說客',
    text: '{civicLandmark}外各派遊說團體遞滿陳情書，鄰近地區動盪波及{country}邊境，內閣權衡送出中立醫療包還是幫邊境民團做防務培訓。',
    media: { state: '外交部重申堅持勸和促談並提供人道關懷', market: '醫藥急救包與邊境安保器材出口詢單增加', tabloid: '茶館裡每位阿伯都自帶紅藍鉛筆講解局勢' },
    options: {
      opt_a: { label: '派遣中立醫療物資與野戰救護隊', outcome: '國際口碑與人道讚譽飆升，強硬派私下抱怨少了威懾籌碼。' },
      opt_b: { label: '秘密資助並培訓邊境友方巡防團', outcome: '邊防緩衝立見成效，外交官在多邊記者會上卻擦了三回汗。' },
    },
  },
  war_mutiny_rations: {
    title: '駐軍抱怨口糧發硬軍餉遲到',
    text: '{foodRitual}飄香的傍晚，偏遠營區卻因發霉麵包與遲發津貼鬧起靜坐，{country}國防部急問：徹查供貨承包商，還是先調離營區主官。',
    media: { state: '軍方後勤部門正全面核查基層伙食與津貼', market: '軍需食品招標資格面臨嚴格複審', tabloid: '士兵展示的硬餅乾竟敲出清脆木魚聲' },
    options: {
      opt_a: { label: '補齊津貼並徹查剋扣伙食承包商', outcome: '營區重現熱飯熱湯與響亮口號，兩家關係戶商行連夜關門。' },
      opt_b: { label: '低調調離營區主官壓住風聲', outcome: '國庫省下整頓大錢、表面迅速平息，只是餐廳菜湯依舊寡淡。' },
    },
  },
  war_draft_lottery: {
    title: '工兵團招募告急亮起黃燈',
    text: '{youthTrend}風潮正盛，願意報考{country}工兵與技術連的年輕人越來越少，軍方提出增設文職技術替代役，或乾脆大幅提高志願役薪資。',
    media: { state: '兵役與人事部門探討現代技術兵員招募機制', market: '大學工科畢業生面臨國防與民企雙向爭搶', tabloid: '募兵廣告把營區 Wi-Fi 標得比體測還醒目' },
    options: {
      opt_a: { label: '增設網路與民防技術替代役通道', outcome: '大批理科生順利補齊短板，自由派吐槽變相擴大了役期範圍。' },
      opt_b: { label: '大幅提高職業技術兵薪資與福利', outcome: '報名隊排到街角、兵員精幹自願，財政部默默劃掉一筆預算。' },
    },
  },
  war_ceasefire_monitor: {
    title: '區域停火協議邀派中立觀察員',
    text: '{civicDrink}桌上擺著一紙停火備忘錄，交戰雙方共同請{country}居中核查：在本國首都主辦和談，還是派出中立雷達監測小組駐點。',
    media: { state: '多方讚賞本國推動地區停火核查的建設角色', market: '高端會務接待與雷達監測租賃需求升溫', tabloid: '禮賓司最頭痛的是把兩位代表座位隔夠遠' },
    options: {
      opt_a: { label: '在本國主辦高規格停火調解峰會', outcome: '和平東道主聲名遠播、鄰邦握手言和，市政交通陪塞了四天。' },
      opt_b: { label: '派遣中立雷達與工程監測小隊', outcome: '硬核技術贏得雙方信服，順便幫本國偵測隊攢足了實戰履歷。' },
    },
  },
  war_spacewar_debris: {
    title: '反衛星試驗攪起近地碎片雲',
    text: '{sciFiTwist}藍圖剛鋪開，域外一次反衛星試驗就讓軌道飄滿金屬碎屑，{country}航太署權衡推動禁試條約，還是花大錢給通訊衛星加護盾。',
    media: { state: '航太測控中心嚴密追蹤近地軌道新增碎片', market: '衛星保險費率跳漲，太空防護材料獲追捧', tabloid: '天文迷戲稱現在抬頭數星星得先剔除螺絲釘' },
    options: {
      opt_a: { label: '牽頭倡議全球軌道反衛禁試條約', outcome: '全球科學界起立鼓掌，軍方私下提醒「紙面條約擋不住彈片」。' },
      opt_b: { label: '重金加固並機動升級本國衛星群', outcome: '通訊與偵察星網固若金湯，航太預算表則像火箭般直衝雲霄。' },
    },
  },
  dip_summit_hosting: {
    title: '區域年度峰會輪值花落本國',
    text: '{metroHub}彩旗待掛，區域多邊峰會今年輪到{country}作東：藉機鋪設綠色觀光電車驚豔外賓，還是勤儉辦一場遠端視訊連線峰會。',
    media: { state: '外交部有序推進年度區域合作峰會籌備', market: '飯店會展與低碳市政交通族群迎來利多', tabloid: '市民祈禱外賓車隊別剛好堵住早餐店巷口' },
    options: {
      opt_a: { label: '藉峰會升級綠色街車與低碳場館', outcome: '外媒盛讚城市氣質煥然一新，市民也實打實留下了新電車。' },
      opt_b: { label: '改辦精簡務實的遠端視訊連線會', outcome: '省下一大筆鮮花紅毯錢，就是合影截圖裡總有人忘了開麥克風。' },
    },
  },
  dip_sanction_waiver: {
    title: '第三方制裁卡住關鍵備料貨輪',
    text: '{flagshipIndustry}生產線突然缺了幾箱進口精密閥件，受第三方制裁外溢影響，{country}須決定申請民生豁免，還是重金扶持本土替代件。',
    media: { state: '經貿部門就單邊措施波及正常貿易展開溝通', market: '工業備料國產替代供應商股價應聲走強', tabloid: '老師傅盯著停機喊：「再不來貨就手搓一個」' },
    options: {
      opt_a: { label: '循外交管道申請民生與醫療豁免', outcome: '備料很快順利通關保住產值，民族派批評總看別人臉色。' },
      opt_b: { label: '撥款攻關切換本土與友岸供應鏈', outcome: '半年後自主閥件裝機運轉，雖多花了不少學費，腰桿徹底硬了。' },
    },
  },
  dip_banter_mascot: {
    title: '鄰國旅遊廣告搶認招牌名菜',
    text: '{foodRitual}竟被鄰國宣傳片寫成「百年獨家特產」，{country}網友瞬間炸鍋，外交部糾結：發起幽默廚藝擂台賽，還是遞交嚴肅禮賓照會。',
    media: { state: '文旅部門歡迎周邊民眾親臨品嚐正宗風味', market: '本土餐飲與調味料出口借勢熱度大漲', tabloid: '{satireTitle}開味蕾主權會，全員吃胖兩斤' },
    options: {
      opt_a: { label: '順勢邀鄰國合辦幽默廚藝擂台賽', outcome: '兩國民眾笑成一片、遊客暴漲，最終誰也沒算清秘方歸誰。' },
      opt_b: { label: '遞交措辭考究的正式禮賓抗議函', outcome: '國內老饕拍案叫好，鄰國回信裡則貼心附了一張沾醬建議表。' },
    },
  },
  dip_other_sistercity: {
    title: '市長們扎堆上報二十對姊妹市',
    text: '{festival}招待酒會剛散，各地市長一口氣提交了二十份海外姊妹市意向書，{country}外事辦權衡主推青年學生交換，還是聚焦商會經貿對接。',
    media: { state: '地方外事交流持續升溫助力多領域合作', market: '跨境遊學服務與中小出口商會迎來新機遇', tabloid: '統計五年來姊妹市互贈最多的是鑰匙與掛曆' },
    options: {
      opt_a: { label: '設立青年學生與學者互訪獎學金', outcome: '走廊裡多了歡聲笑語與聯合論文，兩代人的友誼悄悄扎根。' },
      opt_b: { label: '聚焦務實商會對接與雙向招商展', outcome: '剪綵當天就簽下實打實訂單，就是紀念碑少了幾分浪漫詩意。' },
    },
  },
  dip_treaty_river: {
    title: '跨境流域分水協定面臨續簽',
    text: '{climateStress}讓跨境大河水量忽高忽低，協定到期前{country}與鄰國坐上談判桌：簽硬性流量計約束條約，還是保留彈性季節磋商。',
    media: { state: '跨境水資源聯合委員會就新協定舉行會談', market: '水電調度與下游灌區農產預期緊盯結果', tabloid: '兩岸漁民先達共識：魚游過界算自願移民' },
    options: {
      opt_a: { label: '簽署裝設即時流量計的硬性條約', outcome: '濕地生態與國際美譽雙豐收，本地水庫調度空間略微收緊。' },
      opt_b: { label: '改為靈活機動的季節性部長磋商', outcome: '旱季發電與灌溉更有餘地，鄰邦報紙卻連寫三篇質疑社論。' },
    },
  },
  dip_visa_waiver: {
    title: '遠端辦公客推高熱門街區房租',
    text: '{marketHub}周邊的咖啡館坐滿敲鍵盤的外國長遊客，{country}景區房租水漲船高，移民署權衡推行九十天互免簽證，還是加收市政印花稅。',
    media: { state: '出入境部門評估人員往來與社區承載平衡', market: '民宿短租與精品餐飲營業額節節攀升', tabloid: '老房東學會三種外語說：「下月房租微調」' },
    options: {
      opt_a: { label: '與夥伴國互開九十天免簽便利', outcome: '旅遊外匯與國際好感齊飛，本地租客看著房租單直嘆氣。' },
      opt_b: { label: '對長居訪客徵收市政基建印花稅', outcome: '國庫穩穩進帳補貼公車維護，部分背包客轉頭搜起了別家機票。' },
    },
  },
  dip_aid_corridor: {
    title: '鄰國強震導致救災物流梗阻',
    text: '{transitCorridor}對面鄰邦突發強震、公路受損嚴重，{country}救援庫房已備齊帳篷，內閣選擇派出重型空運救援隊，還是開通零關稅救災專列。',
    media: { state: '我國第一時間向受災鄰國慰問並籌備援助', market: '應急帳篷與跨境鐵路優先保障人道物資', tabloid: '志工連夜打包千箱{civicDrink}與毛毯裝車' },
    options: {
      opt_a: { label: '星夜派出重型運輸機與醫療救援隊', outcome: '黃金時間救出大批傷患贏得崇高敬意，航空燃油帳單頗為壯觀。' },
      opt_b: { label: '開闢零關稅24小時救災鐵路專列', outcome: '源源不絕的建材與糧袋穩步送達，順帶跑通了跨境聯運新線。' },
    },
  },
  dip_embassy_lease: {
    title: '海外大都會使館租金翻倍暴漲',
    text: '{bureaucracyProp}上的續租報價讓外交部倒抽一口涼氣，{country}幾處駐外館處租金暴漲：與友邦合租共享辦公樓，還是乾脆買棟歷史洋房。',
    media: { state: '外交資產管理部門統籌優化駐外辦公布局', market: '海外核心區商辦租售比成預算聽證焦點', tabloid: '大使笑稱合租怕鄰居國慶酒會簽證隊串門' },
    options: {
      opt_a: { label: '與友好鄰國合租共享區域使館樓', outcome: '每年省下大筆外匯還省電減碳，禮賓保守派覺得略顯寒酸。' },
      opt_b: { label: '果斷斥資購入一棟百年歷史洋房', outcome: '掛上國旗氣派非凡、長遠保值，當年的財政報表卻癟下去一塊。' },
    },
  },
  dip_extradition_case: {
    title: '知名金融嫌犯入境申請庇護',
    text: '{civicLandmark}旁的法庭突然被媒體包圍，一名涉案富豪在{country}申請暫緩引渡：完全交由獨立法官裁決，還是雙邊談判追回贓款換移交。',
    media: { state: '司法與外交部門將嚴格依法律與條約處理', market: '跨境金融合規與資產託管聲譽受市場關注', tabloid: '嫌犯律師團行李箱多得像參加國際時裝週' },
    options: {
      opt_a: { label: '嚴守司法獨立由合議庭公開審理', outcome: '法治金字招牌熠熠生輝，就是拖長的雙邊經貿會談略顯冷場。' },
      opt_b: { label: '外交斡旋達成贓款分成與移交協議', outcome: '國庫分回一筆可觀涉案資產，法學教授在專欄裡猛敲桌子。' },
    },
  },
  dip_climate_pact_pledge: {
    title: '氣候大會減排承諾進入核查期',
    text: '{energySource}成績單擺上國際核查桌，{country}代表團在大會上權衡：簽下更陡峭的淨零時間表，還是爭取碳權抵換緩衝窗口。',
    media: { state: '氣候談判代表團積極參與全球減排盤點', market: '碳權價格與高耗能出口企業估值應聲起伏', tabloid: '會場冷氣太強，代表穿厚西裝談全球暖化' },
    options: {
      opt_a: { label: '承諾更積極的淨零排放時間表', outcome: '環保聲譽與綠能轉型雙雙領跑，傳統廠主看著改造成本皺眉。' },
      opt_b: { label: '爭取跨國碳權抵換過渡窗口', outcome: '製造業守住短期利潤與稅源，青年環保團在廣場舉起大倒數牌。' },
    },
  },
  dip_trade_bloc_rules: {
    title: '區域關稅同盟統一商品標籤標準',
    text: '{exportGood}包裝線迎來大考，區域關稅同盟要求統一成分與安全標籤，{country}須在全面接軌統一標準與保留本土例外清單間抉擇。',
    media: { state: '標檢與商務部門就區域標準互認徵詢意見', market: '跨境電商與大出口商歡迎一次檢測多國行', tabloid: '{heritageGuild}問罐頭怎塞八種語言小字' },
    options: {
      opt_a: { label: '全面採納區域統一標籤與互認規則', outcome: '貨車通關快如閃電、出口走高，幾家手工作坊忙著重印包裝紙。' },
      opt_b: { label: '堅持保留本土傳統品類豁免清單', outcome: '老字號鬆了口氣保住特色，跨境大賣家卻得繼續貼兩套標籤。' },
    },
  },
  dip_culture_expo_pavilion: {
    title: '世界博覽會邀建標誌性國家館',
    text: '{heritageGuild}與先鋒建築師同時遞來草圖，下屆世博會{country}展館怎麼蓋：砸重金造動態機械穹頂，還是搭一座展後可拆裝的木構館。',
    media: { state: '世博會國家館設計方案進入最終評審階段', market: '綠建木結構與智慧帷幕承包商激烈競標', tabloid: '網友爭論模型像蓮蓬、飛碟還是巨型蒸籠' },
    options: {
      opt_a: { label: '重金打造炫目動態機械藝術穹頂', outcome: '排隊打卡長達三小時、全球洗版，撤展拆除費讓會計差點暈倒。' },
      opt_b: { label: '建造可整體拆裝複用的生態木構館', outcome: '閉幕後直接運回本國當社區圖書館，省錢環保又賺足好感。' },
    },
  },
  dip_sports_bid_games: {
    title: '洲際運動會考察團抵境驗收',
    text: '{sportObsession}熱浪席捲街頭，洲際奧會考察團走下舷梯，{country}籌備組面臨抉擇：藉申辦大修新捷運獨辦，還是聯合周邊三城節儉合辦。',
    media: { state: '體育與市政部門熱情迎接運動會考察團', market: '體育場館與軌道交通概念股迎來脈衝行情', tabloid: '吉祥物被誇可愛，唯獨耳朵極像特產點心' },
    options: {
      opt_a: { label: '獨辦盛會並配套興建新軌交幹線', outcome: '全民歡呼盛世榮光，只是幾年後還款通知單也準時敲響大門。', originTitle: '洲際運動會獨辦債' },
      opt_b: { label: '聯合鄰近三城複用舊館綠色合辦', outcome: '花小錢辦出清爽大氣的賽事，雖然獨享聚光燈少了些許排面。' },
    },
  },
  dip_debt_swap_forest: {
    title: '債權團拋出「債務換自然」方案',
    text: '{climateStress}令生態議價升溫，國際債權團向{country}提議：劃定永久生態保護區換取大筆減債，還是直接發新主權債滾動再融資。',
    media: { state: '財政與環保部門聯合評估綠色債務置換', market: '違約風險緩釋預期帶動次級債市走穩', tabloid: '護林員笑稱每棵古樹該掛「已抵債」銅牌' },
    options: {
      opt_a: { label: '鎖定生態保護地換取大額債務核銷', outcome: '公債山頭驟矮一截、森林永續青翠，礦產開發派氣得直拍桌子。' },
      opt_b: { label: '婉拒附條件置換，自主發債再融資', outcome: '資源開發自主權穩握在手、短期資金充裕，綠債觀察員略表遺憾。' },
    },
  },
  dip_refugee_work: {
    title: '鄰近衝突迫使流離家庭越境求助',
    text: '{transitCorridor}邊檢站湧入大批躲避戰亂的家庭，{country}面臨一道良心與治理考題：核發快速合法工作許可，還是申請國際機構合建安置營。',
    media: { state: '人道協調部門妥善登記安置越境避險家庭', market: '餐飲農務等缺工產業關注臨時工作證政策', tabloid: '社區主婦自發推餐車送熱湯，孩子踢起球' },
    options: {
      opt_a: { label: '開闢快速通道核發臨時合法工作證', outcome: '缺工職缺迅速補齊、贏得國際讚譽，部分本地選區響起焦慮雜音。' },
      opt_b: { label: '攜手聯合國機構共管過渡安置營', outcome: '邊境秩序井然可控、財政壓力較輕，人權團體呼籲給予更多自由。' },
    },
  },
  dip_patent_waiver: {
    title: '救命藥專利糾紛鬧上貿易法庭',
    text: '{flagshipIndustry}藥廠與跨國原廠對簿公堂，一款關鍵慢病藥在{country}價格高昂：啟動強制授權學名藥，還是聯合多國抱團集採殺價。',
    media: { state: '衛生與貿易部門平衡藥品可及與專利保護', market: '本土學名藥與跨國創新藥廠估值雙向震盪', tabloid: '老病友嘆藥片像米粒，價籤卻沉得像金條' },
    options: {
      opt_a: { label: '授權本土藥廠緊急生產平價學名藥', outcome: '藥價暴跌九成、百姓熱淚盈眶，跨國商會迅速遞上抗議信。' },
      opt_b: { label: '聯合區域夥伴開展大宗集中議價', outcome: '體面壓下大半藥價並守住國際規則，就是財政墊付得挺厚實。' },
    },
  },
  dip_spy_swap_bridge: {
    title: '記者被扣案意外牽出外方外交官',
    text: '{bureaucracyProp}機密夾裡夾著一份棘手情報：一名{country}記者在境外被扣，疑似與本國扣查的外方人員掛鉤，選擇低調換人還是公開二審。',
    media: { state: '外交部全力開展領事保護保障公民權益', market: '雙邊商貿航班未受個案波及維持平穩', tabloid: '陰雨清晨的跨境大橋擠滿蹲守攝影記者' },
    options: {
      opt_a: {
        label: '動用政治資本促成低調秘密交換',
        outcome: '記者平安返鄉與家人相擁落淚，強硬派在暗處直咬牙。',
        fallbackOutcome: '籌碼略欠火候談判橫生枝節，風波拖延數週損及些許外交顏面。',
      },
      opt_b: { label: '堅持法治程序公開審理涉案案件', outcome: '法庭透明公正穩住國內秩序，營救記者的漫長等待卻揪緊人心。' },
    },
  },
  tech_ai_robot_office: {
    title: '市政AI櫃員三秒審完一疊表格',
    text: '{bureaucracyProp}剛掃進機器三秒便自動批覆，智慧辦公浪潮席捲{country}，內閣權衡徵收自動化轉職培訓費，還是免稅鼓勵企業火速部署。',
    media: { state: '勞動與科技部門研議智慧辦公對就業影響', market: '企業軟體自動化與職業再培訓族群雙走熱', tabloid: '老科員發現AI連假單冷笑話都標註「已閱」' },
    options: {
      opt_a: { label: '對自動化職位微徵費設立轉職基金', outcome: '員工安心學起新技能、社會穩如磐石，科技派嘟囔步伐變慢。' },
      opt_b: { label: '免稅放行企業全速擁抱智慧辦公', outcome: '審批效率與產值火箭竄升，工會在廣場搭起了抗議咖啡攤。' },
    },
  },
  tech_fusion_pilot: {
    title: '緊湊型核融合試驗堆尋覓落腳點',
    text: '{energySource}工程師集體沸騰，一家核融合新創想在{country}建示範堆：重金擔保併網配套搶獨享，還是輕量入股跨國研發財團分攤風險。',
    media: { state: '能源科研機構評估緊湊型核融合中試可行', market: '高溫超導磁體與特種材料供應鏈獲追捧', tabloid: '物理學家笑稱：「這次不再是永遠五十年」' },
    options: {
      opt_a: { label: '重金承保併網設施拿下示範堆', outcome: '科學界目光齊聚本國，財政部長看著十六位數帳單緩緩閉眼。', originTitle: '核融合示範堆併網押注' },
      opt_b: { label: '輕量入股跨國聯合核融合研究財團', outcome: '花小錢坐穩技術共享席次，穩健務實贏得兩院溫和派鼓掌。' },
    },
  },
  tech_space_cubesat: {
    title: '大學團隊手搓出對地觀測立方星',
    text: '{youthTrend}社團裡走出硬核英雄，{country}大學生造出一顆鞋盒大的農業觀測衛星，科技部請示：自建本土發射場，還是買張火箭共乘票。',
    media: { state: '本國大學自主研製微型觀測衛星通過聯測', market: '商業航太共乘發射與遙測農業前景看好', tabloid: '學生把{civicDrink}貼紙貼在衛星太陽翼背' },
    options: {
      opt_a: { label: '立項建設本土小型商業發射場', outcome: '點火轟鳴振奮全國士氣，就是環評與基建支票厚得像詞典。' },
      opt_b: { label: '搭國際商業火箭共乘低成本入軌', outcome: '三個月後田間高清雲圖傳回實驗室，省下的錢夠造十顆新星。' },
    },
  },
  tech_other_opensource: {
    title: '公立學校軟體續約帳單翻了跟斗',
    text: '{bureaucracyProp}裡夾著高昂辦公軟體續約單，{country}教育部面臨抉擇：全面遷移至開源免費套件，還是續簽商業廠商一站式維運合約。',
    media: { state: '教育資訊化部門對比開源與商業軟體成本', market: '本地開源維運商有望分享校園採購份額', tabloid: '電腦老師最怕校長找不到存檔按鈕在哪裡' },
    options: {
      opt_a: { label: '全面遷往開源軟體並培養本地社群', outcome: '國庫大省一筆、學生順手學會改程式碼，前兩週教務處雞飛狗跳。' },
      opt_b: { label: '續簽商業廠商託管合約圖個省心', outcome: '開學第一天零故障平穩運行，財政部默默劃走年度授權費。' },
    },
  },
  tech_quantum_vault: {
    title: '銀行加密體系迎戰後量子升級',
    text: '{metroHub}清算中心發出前瞻預警，舊金鑰十年內恐被算力攻破，{country}須決定砸錢建國家級光子實驗室，還是採用國際開放格密碼標準。',
    media: { state: '金融與資安部門提前部署後量子密碼遷移', market: '量子安全晶片與銀行核心升級需求抬頭', tabloid: '存戶只問忘記密碼是否還要跑銀行填三表' },
    options: {
      opt_a: { label: '重金建設自主光子與量子加密實驗室', outcome: '核心專利握緊在手、國防與科研雙豐收，經費單沉甸甸。' },
      opt_b: { label: '直接採用開放國際後量子格密碼標準', outcome: '銀行系統低成本平滑過渡、跨境清算無縫相容，務實高效。' },
    },
  },
  tech_biotech_lab: {
    title: '神奇降解酶號稱幾天「吃掉」塑膠',
    text: '{marketHub}的塑膠袋終於遇上剋星？一家生技團隊請求{country}批准河畔中試廠：開綠燈快速實測，還是嚴守五年生物安全長週期審查。',
    media: { state: '科技與環保部門聯合審查降解酶安全報告', market: '綠色生物製造與再生包裝吸引創投矚目', tabloid: '市民打趣別把這種酶潑在心愛塑膠拖鞋上' },
    options: {
      opt_a: { label: '開放受控河畔中試工廠快速驗證', outcome: '廢塑膠堆積如山迅速縮水，保守派緊盯監測井生怕出意外。' },
      opt_b: { label: '堅持完整五年生物安全合規審查', outcome: '科研倫理口碑拉滿、民眾心裡踏實，只是新創團隊差點熬白頭。' },
    },
  },
  tech_bci_license: {
    title: '非侵入腦波頭環悄悄溜進考場外',
    text: '{youthTrend}圈子爆紅一款宣稱能提升專注力的腦波頭環，{country}教育部與食藥署急商：一律禁止帶入校園，還是資助醫療輔具臨床試驗。',
    media: { state: '教育與衛福部門高度關注消費級腦機規範', market: '神經復健輔具與腦機介面研發企業受關注', tabloid: '實測戴上後大腦最專注的是「晚餐吃啥」' },
    options: {
      opt_a: { label: '明令禁止非醫療腦波頭環進入校園', outcome: '家長與監考老師長吁一口氣，極客商店連夜把海報改成冥想儀。' },
      opt_b: {
        label: '納入監管並資助醫療助殘臨床試驗',
        outcome: '輪椅控車與失語輔助取得突破，隱私監管條文也順勢加厚。',
        fallbackOutcome: '前沿科研基礎略顯薄弱，僅落地基礎復健試點，進展比預期溫和。',
      },
    },
  },
  tech_gene_seed: {
    title: '實驗室育出抗疫病本土老糧種',
    text: '{foodRitual}的核心穀物連年遭枯萎病減產，農試所用基因技術育出抗病新株，{country}農業部權衡建免專利公共種子庫，還是堅守純有機原種。',
    media: { state: '農業科研機構就抗病糧種推廣聽取意見', market: '現代種業與高端有機農產形成路線分化', tabloid: '老廚師盲測宣布：火候夠都能燜出脆鍋巴' },
    options: {
      opt_a: { label: '建立免版稅公共抗病種子共享庫', outcome: '產量與糧倉穩步抬升，出口有機標籤擁護者對此頗有微詞。' },
      opt_b: { label: '嚴守純有機原種品牌溢價認證', outcome: '精品農產海外賣出高價、鄉土口碑大漲，抗災產量略顯吃緊。' },
    },
  },
  tech_longevity_clinic: {
    title: '細胞抗衰療法掀起銀髮諮詢潮',
    text: '{festival}席間長輩們不再聊血壓，全在打聽最新細胞修復診所，{country}衛福部面臨兩難：將基礎項目納入公醫健保，還是放行高端私立診所。',
    media: { state: '衛福部門審慎評估抗衰老臨床與公平可及', market: '生物抗衰與高端醫療照護成為資金熱點', tabloid: '年金精算師聽完又給自己續了杯{civicDrink}' },
    options: {
      opt_a: { label: '將基礎抗衰健檢與干預納入健保', outcome: '國民健康壽命再上一格、民意沸騰，健保帳本卻瘦得驚心動魄。' },
      opt_b: { label: '發牌許可私立高端抗衰診所並課稅', outcome: '醫療旅遊與稅收滾滾而來，街頭關於「長壽貧富差」的爭論不絕。' },
    },
  },
  tech_solar_rooftop: {
    title: '午間光電太猛把電網撐到打嗝',
    text: '{energySource}疊加晴好午後，屋頂太陽能發電一度超出{country}輸電餘量，能源署權衡高價收購居民餘電，還是集中建設荒地大型電站。',
    media: { state: '能源部門加快協調分散式光電與電網消納', market: '家用逆變器與大型集中光電展開博弈', tabloid: '鄰里攀比今天賣電錢夠買幾頓{foodRitual}' },
    options: {
      opt_a: { label: '繼續高補貼收購居民屋頂餘電', outcome: '千家萬戶變身微型電廠喜笑顏開，電網調度員午休全泡了湯。' },
      opt_b: { label: '轉向低成本集中式大型電站配儲', outcome: '度電成本斷崖下降、工業用電歡呼，散戶屋主覺得甜頭變少。' },
    },
  },
  tech_battery_swap: {
    title: '電動機車大軍擠滿城市快車道',
    text: '{transitMode}轉乘口停滿琳瑯滿目的電動機車，{country}消防最愁雜牌電池充電：強制統一換電站介面，還是廣建路邊快充樁。',
    media: { state: '交管與營建部門規範電動機車安全充換電', market: '標準換電站與路邊快充網迎來資本卡位戰', tabloid: '外送員三十秒換完電池瀟灑得像F1進站' },
    options: {
      opt_a: { label: '強制推行全國統一標準換電站', outcome: '樓梯間飛線徹底絕跡、街道更安全，幾家專有介面廠商直跳腳。' },
      opt_b: { label: '補貼各廠商廣鋪路邊安全快充樁', outcome: '技術百花齊放、車主選擇自由，就是尖峰期搶車位像打游擊。' },
    },
  },
  tech_hyperloop_tube: {
    title: '真空磁浮財團上門兜售示範管線',
    text: '{transitCorridor}迎來大膽提案：財團邀{country}合建低真空超高速管道示範段，交通部權衡押注未來管道，還是踏實升級既有夜間臥鋪快鐵。',
    media: { state: '交通部論證超高速管道與既有軌網升級', market: '真空鋼管與傳統鐵路車輛股價分道揚鑣', tabloid: '乘客疑惑時速破千賣{civicDrink}會不會飛' },
    options: {
      opt_a: { label: '支持建設實驗性真空磁浮示範段', outcome: '科技頭條洗版全球、專利湧現，只是工期與票價依然頗具想像力。' },
      opt_b: { label: '把預算全投給既有夜間臥鋪快鐵', outcome: '一覺醒來準點進城、票價親民環保，科技迷略顯意猶未盡。' },
    },
  },
  tech_agri_vertical: {
    title: '空置舊倉庫引來垂直水耕創客',
    text: '{metroHub}邊緣的大批舊廠房閒置多年，水耕創業者向{country}申請補貼種高樓萵苣，農業部權衡扶持都市垂直農場，還是修繕鄉村滴灌渠。',
    media: { state: '現代農業探索城市立體種植與鄉村節水', market: 'LED 植物補光燈與農田滴灌管材訂單成長', tabloid: '紫光閃閃的生菜大樓像外星人開的沙拉吧' },
    options: {
      opt_a: { label: '補貼舊倉改造都市垂直水耕農場', outcome: '從貨架到餐桌只要十分鐘、零農藥，鄉下菜農看得直眨眼。' },
      opt_b: { label: '把資金優先投向鄉村節水滴灌網', outcome: '萬頃良田抗旱保收、農村笑逐顏開，老倉庫只好再等等新租客。' },
    },
  },
  tech_cybersec_bounty: {
    title: '白帽駭客順手揪出報稅網站漏洞',
    text: '{youthTrend}裡一名大學生禮貌來信，指出{country}報稅網頁藏著高危漏洞，資安辦權衡設立公開漏洞懸賞金，還是委外給大型防務安全商。',
    media: { state: '稅務資訊部門即時修補未發生資料外洩', market: '群眾測試平台與傳統資安委外展開討論', tabloid: '那名大學生順便建議把按鈕換色較護眼' },
    options: {
      opt_a: { label: '設立透明合法的官方漏洞賞金計畫', outcome: '民間高手紛紛變身守門員、花小錢辦大事，鷹派略嫌不夠嚴肅。' },
      opt_b: { label: '高價聘請大型國有防務資安總包', outcome: '機房森嚴合規、審計無可挑剔，預算單上多出了一長串零。' },
    },
  },
  tech_satnet_dish: {
    title: '低軌衛星寬頻訊號照進偏遠深山',
    text: '{infraBottleneck}外的無訊號牧村第一次能接上高速低軌衛星網，{country}通傳會須抉擇：允許居民直裝小碟天線，還是強制經本土閘道站落地。',
    media: { state: '通訊監理機構研議低軌衛星落地許可規則', market: '偏鄉遠距醫療與線上教育終端銷量升溫', tabloid: '牧羊人剛連上網就直播山坡羊群吃草' },
    options: {
      opt_a: { label: '放開執照允許居民直連用戶天線', outcome: '山村瞬間連通世界、歡聲雷動，監理部門對著跨境流量撓頭。' },
      opt_b: { label: '要求訊號必須經本土閘道站落地', outcome: '資料主權與應急可控雙保全，就是開網進度慢了整整兩季。' },
    },
  },
  tech_printer3d_homes: {
    title: '巨型水泥印表機兩天蓋出小平房',
    text: '{heritageGuild}石匠圍觀一台轟鳴的龍門機械臂：四十八小時噴完一棟平房，{country}營建署權衡放行速建青年社區，還是保留傳統學徒名額。',
    media: { state: '營建部門開展3D列印住宅耐震耐久評估', market: '建築機器人與特種乾拌砂漿企業受關注', tabloid: '新房外牆波紋酷似巨型鮮奶油蛋糕' },
    options: {
      opt_a: { label: '快速核准列印住宅解決首購安居', outcome: '青年低價新房如蘑菇冒出，傳統泥水匠公會氣得摔了抹刀。' },
      opt_b: { label: '設限並重點資助傳統石匠學徒制', outcome: '百年手藝與體面藍領飯碗雙雙保住，新房交屋排期依舊偏長。' },
    },
  },
  tech_clone_livestock: {
    title: '生物庫提議複製瀕危本土名牛',
    text: '{heritageGuild}牧民珍視的一種稀有本土牲畜數量告急，實驗室向{country}提交複製保種方案：投入體細胞複製復壯，還是劃地保護野生草場。',
    media: { state: '畜牧遺傳資源專家組評估多元保種路線', market: '生物育種服務與生態牧場旅遊獲討論', tabloid: '牧童苦惱小牛長一樣取名只能靠編號' },
    options: {
      opt_a: { label: '資助實驗室複製復壯優良畜群', outcome: '珍稀基因迅速擴群、乳肉品質穩定，傳統派總覺得少了點野趣。' },
      opt_b: { label: '擴大天然草場與遷徙生態廊道', outcome: '整個草原生態隨之復甦欣欣向榮，牧業產值提升則更像慢火燉湯。' },
    },
  },
  tech_nanotech_coat: {
    title: '自修復奈米塗層號稱橋壽翻倍',
    text: '{infraBottleneck}的鋼橋又要大修，材料廠推銷淋雨就能自動填縫的奈米漆，{country}交通署權衡立刻全網刷漆省大錢，還是先測土壤徑流。',
    media: { state: '交通科研院評估自修復奈米防腐塗層性能', market: '前沿奈米材料與橋梁養護承包商受關注', tabloid: '車主盼早日推出汽車防刮家用噴霧版' },
    options: {
      opt_a: { label: '率先在主幹橋梁全面推廣刷塗', outcome: '維修封路驟減、物流效率大漲，生態學者忙著拎桶採樣測溪水。' },
      opt_b: { label: '先開展嚴格土壤與雨水徑流評估', outcome: '環評扎實安心、贏得學術美譽，老橋只好先靠傳統灰漆撐兩年。' },
    },
  },
  tech_terraform_dust: {
    title: '世紀地球工程協定邀測反照率',
    text: '{climateStress}在世紀後半葉仍步步進逼，國際氣候聯盟邀{country}參與降溫試驗：高空噴灑微細海鹽霧增反光，還是修復萬頃泥炭濕地。',
    media: { state: '氣候會議激辯干預型降溫與自然固碳路線', market: '生態濕地修復與大氣觀測裝備同迎大單', tabloid: '天文學家怨天空泛白觀星得改去投影廳' },
    options: {
      opt_a: { label: '加入高空微鹽霧反照率降溫試驗', outcome: '前沿數據震動學界、酷暑峰值回落，傳統派擔憂攪亂老天脾氣。' },
      opt_b: { label: '堅定投入泥炭地與自然濕地恢復', outcome: '穩妥固碳零副作用、候鳥成群歸來，雖然降溫曲線走得慢些。' },
    },
  },
  wrd_collapse_panic: {
    title: '一本諷刺末日小冊引發囤紙潮',
    text: '{marketHub}的衛生紙貨架半天被搬空，源頭竟是{country}一本惡搞小冊被當真新聞，內閣權衡笑著開直播逛滿倉倉庫，還是臨時限購穩秩序。',
    media: { state: '商務部門澄清日用品庫存充裕勿盲目搶購', market: '造紙與賣場補貨物流迎來短暫脈衝高峰', tabloid: '有家庭囤三百捲紙把客廳搭成白色城堡' },
    options: {
      opt_a: { label: '幽默直播開放國家滿倉倉庫闢謠', outcome: '滿屏笑聲化解了搶購潮、公信力加分，超市門口照樣擠了兩天。' },
      opt_b: { label: '果斷對日用品實行每人限購兩串', outcome: '貨架瞬間恢復整齊克制，只是自由派嫌管得連衛生紙都不放過。' },
    },
  },
  wrd_interstellar_beacon: {
    title: '深空大鍋收到節奏奇特電波脈衝',
    text: '{sciFiTwist}觀測站深夜傳回一段精準如節拍器的遙遠訊號，{country}學者屏住呼吸：回發一段本國民謠合輯打招呼，還是嚴守靜默只聽不回。',
    media: { state: '天文學界聯合排查異常深空訊號自然成因', market: '民用望遠鏡與科幻周邊圖書一夜售罄', tabloid: '樂迷吵翻：外星人聽完{festival}神曲來催更怎辦' },
    options: {
      opt_a: { label: '大方回發一首本國民謠與問候碼', outcome: '浪漫壯舉載入全球史冊、街頭歡呼，安全顧問捂著額頭一夜沒睡。' },
      opt_b: { label: '嚴守黑暗森林紀律保持靜默監聽', outcome: '防務與謹慎派長舒一口氣，詩人嘆息錯過了宇宙級破冰時刻。' },
    },
  },
  wrd_pandemic_cough: {
    title: '換季噴嚏潮衝上街頭巷尾熱議榜',
    text: '{transitMode}車廂裡此起彼落的「哈啾」聲嚇壞不少{country}上班族，衛生署評估：給家庭免費寄送快篩試劑，還是加開社區診所夜診。',
    media: { state: '疾管署監測顯示係季節呼吸道波動可控', market: '快篩耗材與潤喉糖草本茶銷量走高', tabloid: '電梯裡清一下嗓子立刻獲得一公尺寬空間' },
    options: {
      opt_a: { label: '向居民免費郵寄居家快速篩檢盒', outcome: '大家在家安心自篩零恐慌，郵差的背包重得像在行軍拉練。' },
      opt_b: { label: '撥款加開社區醫院與藥局夜間門診', outcome: '看病不排隊、重症早發現，衛生系統口碑與人均壽命悄悄加分。' },
    },
  },
  wrd_other_roundabout: {
    title: '先鋒建築師揭幕三層螺旋大圓環',
    text: '{infraBottleneck}剛落成一座酷似麻花的三重螺旋圓環雕塑，{country}司機轉三圈還沒找到出口，市政廳糾結保留網紅奇觀還是改直行路口。',
    media: { state: '市政規劃局就新圓環交通動線聽取意見', market: '周邊拍照咖啡攤與方向燈維修略見繁忙', tabloid: '計程車司機繞一圈送回起點竟獲五星好評' },
    options: {
      opt_a: { label: '保留奇特雕塑並加裝醒目導引牌', outcome: '明信片銷量飆升、遊客專程空拍，早尖峰貨車依舊小心翼翼。' },
      opt_b: { label: '乾脆俐落重鋪成標準十字路口', outcome: '通行效率瞬間提速三成，建築學院連夜舉辦了小型追悼沙龍。' },
    },
  },
  wrd_cat_mayor_veto: {
    title: '橘貓在旅遊小鎮補選高票奪魁',
    text: '{civicLandmark}之外的渡假小鎮爆出奇聞：一隻常駐魚市的流浪花貓靠手寫選票贏了{country}鎮長補選，內政部頒榮譽綬帶還是嚴守條例。',
    media: { state: '選委會強調正式職務仍依法由官員履職', market: '小鎮貓咪文創與週末觀光客流暴漲三倍', tabloid: '新「鎮長」就職演說：打哈欠並批准延長午睡' },
    options: {
      opt_a: { label: '順應民意授予榮譽禮儀項圈與綬帶', outcome: '全球媒體爭相報導、遊客笑盈盈打卡，老派官僚默默扶正眼鏡。' },
      opt_b: { label: '鐵面重申公職人員須為兩足公民', outcome: '選務法規毫髮無損、嚴肅體面，落選貓咪淡定舔了舔爪子。' },
    },
  },
  wrd_meme_law_bill: {
    title: '青年論壇連署保護幽默諷刺二創',
    text: '{mediaTrope}帶火大批幽默拼貼與諷刺漫畫，版權方卻頻發律師函，{country}國會權衡立法確立諷刺豁免條款，還是維持嚴格商業授權保護。',
    media: { state: '智財委員會就公共表達與著作權開聽證會', market: '傳統傳媒版權庫與獨立創作者立場分明', tabloid: '聽證會簡報剛播完，十分鐘誕生十二張迷因' },
    options: {
      opt_a: { label: '把非營利幽默諷刺寫入著作權豁免', outcome: '創意段子百花齊放、言論氛圍輕鬆，幾家版權巨頭皺緊眉頭。' },
      opt_b: { label: '堅持嚴格授權打擊未經許可改編', outcome: '原創授權收入穩健體面，街頭笑話的傳播速度慢了半拍。' },
    },
  },
  wrd_time_zone_shift: {
    title: '商界提議把國家時鐘撥快半小時',
    text: '{metroHub}交易所聯名上書，稱將{country}標準時間平移三十分鐘能完美銜接大市場開盤，民眾卻糾結要不要放棄貼合日照的太陽正午。',
    media: { state: '相關部門論證調整標準時區對生活影響', market: '跨國金融清算機構稱同步開盤有助降本', tabloid: '公雞協會聲明無論調不調錶明天照天亮啼' },
    options: {
      opt_a: { label: '微調半小時與核心貿易樞紐同步', outcome: '交易員歡呼少熬半小時夜，摸黑送小孩上學的家長哈欠連天。' },
      opt_b: { label: '堅守符合自然日照的傳統太陽時', outcome: '作息舒適節能環保，金融圈只好繼續盯著雙錶盤手錶上班。' },
    },
  },
  wrd_ghost_city_film: {
    title: '半空新城高樓尋覓「第二人生」',
    text: '{transitCorridor}旁一座開發過頭的新城夜裡亮燈寥寥，{country}財政不想背著空樓吃灰：改造成大型影視片場，還是免租給獨立藝術家。',
    media: { state: '地方政府積極探索空置樓宇多元化活化', market: '影視搭景產業與文創孵化機構前來踏勘', tabloid: '導演讚拍飛車戲不用清場，連鴿子都配合' },
    options: {
      opt_a: { label: '改造為國際化大型影視拍攝片場', outcome: '劇組與便當生意帶旺整片街區，空樓搖身變成熱門電影取景地。' },
      opt_b: { label: '推出免租三年獨立藝術家駐村公寓', outcome: '畫室與樂團聲填滿整條長街，煙火氣回來了，租金收入待長遠。' },
    },
  },
  wrd_bird_war_orchard: {
    title: '機靈候鳥大軍徹底識破稻草人',
    text: '{exportGood}果園遭成群聰明候鳥精準光顧，連稻草人帽子都被叼去築巢，{country}農業局權衡另種免費漿果緩衝帶，還是請專業馴鷹隊巡邏。',
    media: { state: '林農部門倡導生態友好化解鳥果衝突', market: '當季鮮果收成預期牽動產地收購價格', tabloid: '果農氣笑：兩隻領頭鳥站在稻草人肩開會' },
    options: {
      opt_a: { label: '在果園外圍補種誘食漿果緩衝帶', outcome: '候鳥吃飽滿意離去、生態拍手稱讚，果園利潤稍微分出一角。' },
      opt_b: { label: '聘請傳統馴鷹巡護隊威懾驅離', outcome: '豐收果籃滿滿噹噹、鷹隼英姿颯爽，愛鳥社團略感心疼。' },
    },
  },
  wrd_ufo_hearing_tape: {
    title: '退休雷達員亮出模糊碟形錄影',
    text: '{mediaTrope}昨晚被一段發灰的舊錄影洗版，退休操作員稱當年拍到不明光點，{country}軍方權衡解密全部空情檔案，還是辦科普講座拆解折射。',
    media: { state: '航空氣象專家稱多數光點屬大氣折射現象', market: '天文科普書與科幻主題咖啡館客流翻倍', tabloid: '網友放大八倍堅稱只是當年飛走的氣球' },
    options: {
      opt_a: { label: '索性解密陳年民航與空情監測卷宗', outcome: '透明態度贏得滿堂喝采，雖沒找到外星人，卻抖出兩樁舊誤報。' },
      opt_b: { label: '贊助全國天文物理與氣象科普巡講', outcome: '科學素養穩步提升、謠言不攻自破，神秘學論壇略顯失落。' },
    },
  },
  wrd_ai_cult_shrine: {
    title: '「演算法解惑亭」引來週末排隊',
    text: '{youthTrend}街角冒出一家裝滿螢幕的小亭，用聊天程式幫路人抽籤寫人生建議，{country}內政部權衡按文化社團備案，還是對打賞照章課稅。',
    media: { state: '內政與稅務部門關注新型數位打卡點規範', market: '文創互動終端與街頭小額支付頗為熱鬧', tabloid: '有人問該辭職否，螢幕答「先查房租餘額」' },
    options: {
      opt_a: { label: '視作趣味創意文化俱樂部登記備案', outcome: '年輕人稱讚社會包容有趣，傳統長輩對著會鞠躬的螢幕直搖頭。' },
      opt_b: { label: '明確將電子打賞納入商業服務課稅', outcome: '國庫笑著多出一筆「賽博功德稅」，小亭立刻貼上正規發票碼。' },
    },
  },
  wrd_sleep_tax_curfew: {
    title: '失眠報告驚動經濟效率委員會',
    text: '{metroHub}深夜燈火亮如白晝，調研稱睡眠不足拖累了{country}工作效率，衛福部提議午夜關閉商業巨幕霓虹，或補貼企業午休靜音艙。',
    media: { state: '國民健康調查呼籲重視作息與光害治理', market: '遮光窗簾、助眠飲品與午休艙銷量齊升', tabloid: '市民坦白睡不著是凌晨還在追{mediaTrope}' },
    options: {
      opt_a: { label: '立法午夜熄滅非必要巨幅霓虹燈', outcome: '星空重回城市窗前、電費大省，夜經濟廣告商集體喊虧。' },
      opt_b: { label: '發放補貼鼓勵商辦裝午休靜音艙', outcome: '下午三點不再滿屋打哈欠，科技公司趁機把睡艙賣成了爆款。' },
    },
  },
  wrd_emoji_script_form: {
    title: '海關試辦全象形圖示入境申報卡',
    text: '{bureaucracyProp}太厚總讓外國遊客填錯，{country}口岸試水純象形圖示申報卡，文化部與海關爭論推廣通用圖示，還是加碼傳統書法文化課。',
    media: { state: '口岸管理部門持續優化國際旅客通關導引', market: '旅遊便利度評分與文化培訓需求雙升溫', tabloid: '遊客秒懂禁帶水果，卻把辣椒看成會噴火' },
    options: {
      opt_a: { label: '全境口岸與車站推廣通用象形圖示', outcome: '通關排隊長龍縮短一半、外賓按讚，文字學教授輕輕嘆了口氣。' },
      opt_b: { label: '保留規範文本並資助傳統書法課堂', outcome: '人文底蘊與民族雅趣贏得讚譽，機場志工翻譯隊多忙了幾小時。' },
    },
  },
  wrd_museum_heist_replica: {
    title: '展廳大盜用翻糖蛋糕掉包禮冠',
    text: '{civicLandmark}旁的博物館爆出離奇竊案：禮冠複刻件竟被換成逼真翻糖蛋糕，還好真品鎖在庫房，{country}文化部權衡升級安防或辦推理節。',
    media: { state: '警方確認文物原件無恙正追查惡作劇嫌犯', market: '智慧安防與本地烘焙名店意外雙雙爆紅', tabloid: '館長坦承若非螞蟻爬上台差點真沒看出' },
    options: {
      opt_a: { label: '撥款全面升級展廳紅外線安防網', outcome: '庫房安全躍居世界一流，連蒼蠅飛過展櫃都要觸發三聲提示。' },
      opt_b: { label: '順水推舟舉辦幽默偵探推理文化節', outcome: '門票與同款禮冠蛋糕賣爆全城，正統策展人紅著臉躲進辦公室。' },
    },
  },
  wrd_weather_machine_rain: {
    title: '人工消雨作業包辦慶典大晴天？',
    text: '{festival}大遊行週末預報有雨，氣象作業隊向{country}請示：派飛機播撒催化劑換取晴空遊行，還是順其自然守護流域正常降水循環。',
    media: { state: '氣象部門就慶典人工影響天氣徵詢意見', market: '露天慶典餐飲贊助與雨具攤商各自押注', tabloid: '下游鄉鎮傳真：「趕雲可以別全倒我家」' },
    options: {
      opt_a: { label: '起飛作業確保遊行週末萬里無雲', outcome: '慶典盛況空前、商圈賺翻，生態專家盯著偏低的流域雨量記一筆。' },
      opt_b: { label: '尊重自然降水循環，發雨衣照常遊行', outcome: '農田喝飽雨水、環評贏盡好評，花車演員濕漉漉跳完最難忘一舞。' },
    },
  },
  wrd_robot_strike_cafe: {
    title: '咖啡機器人當機印出「罷工信」',
    text: '{civicDrink}吧台裡的機械臂韌體抽風，吐出一張要求「週日塗潤滑油休假」的紙條，{country}街頭樂翻：更新修補程式獎技師，或發趣味憲章。',
    media: { state: '科技園區澄清異常提示係工程師遺留彩蛋', market: '智慧餐飲維運與話題咖啡館客流暴漲', tabloid: '顧客排長隊只為看機械臂在休息牌後發呆' },
    options: {
      opt_a: { label: '迅速更新韌體並給維運技師發獎金', outcome: '出杯恢復順暢高效、老闆笑開花，段子手們遺憾熱鬧散得太快。' },
      opt_b: { label: '幽默頒發全球首張「咖啡機保養憲章」', outcome: '旅遊話題紅遍多國社群網，嚴肅法學者連夜申明機器不能領年金。' },
    },
  },
  wrd_moon_land_deed: {
    title: '創意「月球地契」網店賣成爆款',
    text: '{youthTrend}送禮榜首竟是一張燙金月球一英畝趣味證書，{country}消保會犯了難：當成創意印花紀念品照章課稅，還是直接下架以防誤導。',
    media: { state: '市場監管提醒外太空天體不適用私人買賣', market: '創意禮盒印刷商與文創電商訂單爆棚', tabloid: '買家曬單稱雖登不上去但免繳月球管理費' },
    options: {
      opt_a: { label: '註明純屬紀念並按創意印花課稅', outcome: '國庫輕鬆進帳、情侶浪漫依舊，國際太空法學者無奈聳了聳肩。' },
      opt_b: { label: '以誤導產權宣稱為由下架整頓', outcome: '消費環境清朗、國際履約得分走高，店主改賣「命名星星卡片」。' },
    },
  },
  wrd_vintage_vinyl_boom: {
    title: '卡帶與掀蓋手機復古潮掃空舊倉',
    text: '{marketHub}二手攤的卡帶隨身聽價格翻倍，{country}年輕人追捧無彈窗老設備，商務部權衡發牌扶持復古維修坊，還是堅持電子回收補貼。',
    media: { state: '循環經濟調研稱復古維修帶動街區小店', market: '舊件翻新與正規電子拆解回收爭搶貨源', tabloid: '老爸翻出二十年前掀蓋機重奪時尚話語權' },
    options: {
      opt_a: { label: '發牌扶持社區復古電子維修工坊', outcome: '老手藝老師傅重出江湖笑逐顏開，最新款旗艦機銷量略微臉黑。' },
      opt_b: { label: '堅持舊換新與環保電子回收計畫', outcome: '貴金屬回收率創新高、科技迭代順暢，復古玩家連呼手慢無。' },
    },
  },
  wrd_bunker_boom_luxury: {
    title: '富豪悄悄在遠郊山坡挖豪華地堡',
    text: '{civicLandmark}酒會私下熱傳私人地下酒窖兼避難所圖紙，引發{country}輿論譁然，財政部提議課徵豪華地堡奢侈稅，或改建社區共享掩體。',
    media: { state: '規劃與民防部門排查遠郊地下工程許可', market: '高端地下防水工程與民防通風詢問活躍', tabloid: '設計圖竟配有恆溫{civicDrink}室與果嶺' },
    options: {
      opt_a: { label: '對私人豪華地下堡壘加徵重額奢侈稅', outcome: '國庫狠狠進帳一筆，民眾卻仍嘀咕「危機來時能不能順便借個門」。' },
      opt_b: { label: '強制新掘坑道劃出社區共享避難區', outcome: '鄰里關係瞬間融洽、民防容量暴漲，豪宅建商嘆氣改起了圖紙。' },
    },
  },
};

export default EVENT_SKELETONS_B;
