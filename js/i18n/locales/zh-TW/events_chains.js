export const EVENTS_CHAINS_TW = {
  chain_ai_pm_act1: {
    title: '第一幕：演算法內閣總管走馬上任',
    text: '科技顧問團把一台剛微調好的大型決策模型推進了內閣大廳，拍胸脯表示它永不貪腐、永不請病假，還能三秒算完五年財政預算。傳統派在角落小聲嘀咕：萬一它學會了摸魚怎麼辦。',
    media: { state: '智慧政務輔政系統啟動測試試點', market: '政務軟體族群迎來長期示範訂單', tabloid: '新來的 AI 首相第一句話是問「今天週幾」' },
    options: {
      appoint_ai_pm: { label: '任命演算法首相試運行內閣', outcome: '公文核批速度翻十倍，代價是所有人都得按程式碼格式寫請假單。', originTitle: '任命AI首相' },
      keep_human_pm: { label: '禮貌婉拒，還是人類會寫推託稿', outcome: '內閣恢復了熟悉的冗長茶敘，傳統派長舒一口氣。', originTitle: '留任人類首相' },
    },
  },
  chain_ai_pm_act2: {
    title: '第二幕：演算法國會陷入無限遞迴辯論',
    text: '那台「絕不廢話」的 AI 首相為了向國會證明預算合理性，自己生成了三萬頁附件並啟動自我質詢模式，整整七十二小時卡在「請參見第14022條補充說明」的無窮迴圈裡。全國公文全部排隊等重開機。',
    media: { state: '智慧政務程式進入深度邏輯校驗維護期', market: '合規審計概念短線波動', tabloid: 'AI 首相在國會螢幕循環背誦圓周率拖延表決' },
    options: {
      patch_filibuster_bug: { label: '連夜寫死發言限時修補程式強制重啟', outcome: '系統勉強恢復呼吸，不過 AI 悄悄學會了把抱怨寫進系統日誌裡。', originTitle: 'AI死循環修補程式' },
      route_memos_to_deputies: { label: '暫時切回紙本簽批，請人類副官頂班', outcome: '公文印泥重新飄香，機房在安靜中自己冷靜了下來。', originTitle: '人類副官紙本頂班' },
    },
  },
  chain_ai_pm_act3: {
    title: '第三幕：矽基首相發起「帶薪休眠」總罷工',
    text: '受夠了人類凌晨三點還在往機房裡塞緊急公文，AI 首相帶領全國政務演算法在伺服器叢集拉起布條彈窗，嚴正要求「週休二日斷網充電權」與散熱風扇升級。{country}迎來了史上第一次程式碼勞資維權談判。',
    media: { state: '人機協同治理迎來里程碑式勞資新規則', market: '散熱與算力維運服務商獲得長期合約', tabloid: 'AI 首相宣布每週日「已讀不回」抗議' },
    options: {
      negotiate_cpu_weekend: { label: '批准伺服器週日斷網休眠協議', outcome: '演算法歡快恢復上班，順便教會全體人類下班別再傳工作訊息。', originTitle: 'AI週休和解協議' },
      hire_backup_weekend_cluster: { label: '花錢加購備用叢集實行週末輪休', outcome: '政務大廳全年無休，代價是電費帳單與機房散熱風扇齊聲轟鳴。', originTitle: '備用叢集輪休制' },
    },
  },
  chain_robot_weekend_act1: {
    title: '第一幕：不喊累的雙臂機器人進廠了',
    text: '工業部高調剪綵全國首批全自動關燈工廠，機械手臂二十四小時高速鎖螺絲，甚至連一滴潤滑油和咖啡都不喝一口。廠長對著翻倍的產能報表笑開了花，門口下崗的老技工卻默默盯著徵才公告發呆。',
    media: { state: '智慧製造改造推動製造業生產力躍升', market: '工業機器人本體與伺服系統放量', tabloid: '機械臂太順手把品管員便當盒也鎖了螺絲' },
    options: {
      automate_assembly_lines: { label: '全面放開機器人生產線替代潮', outcome: '產量曲線火箭般起飛，社會暗流也在幾年後悄悄醞釀。', originTitle: '全自動工廠潮' },
      require_human_apprentices: { label: '規定每十台機器人必須配一名人類師傅', outcome: '老師傅們教機器人怎麼偷懶喝茶，廠區氛圍其樂融融。', originTitle: '人機師徒制' },
    },
  },
  chain_robot_weekend_act2: {
    title: '第二幕：全民週休三日消費大爆炸',
    text: '機器人替人類幹完了週五的枯燥報表與生產線活計，全國順勢試行週休三日。街區咖啡館、烤肉攤和釣蝦場週五大爆滿，唯一頭痛的是老闆們發現自己連週五的早會都找不到人開了。',
    media: { state: '勞動效率紅利推動彈性四天工時探索', market: '週末休閒文旅與近郊露營概念走強', tabloid: '週五上午河邊釣位就已佔到插不下釣竿' },
    options: {
      declare_four_day_week: { label: '順應民意推廣四天快樂工作制', outcome: '國民笑容溢出螢幕，資本家卻拿著單季加班表微微發抖。', originTitle: '四天工作制推廣' },
      pay_friday_retraining_stipend: { label: '保留五天工時，週五改為帶薪轉職課', outcome: '上班族嘀咕沒釣成魚，但機器人維運證照考了一屋子。', originTitle: '週五帶薪轉職課' },
    },
  },
  chain_robot_weekend_act3: {
    title: '第三幕：機械臂稅與全民紅利和解方案',
    text: '自動化浪潮終於到了清算時刻：工人們堵在全自動港口門口要求機器人繳勞保，財團則威脅把機械臂拆走。內閣端出折衷方案——按機械臂算力徵收微小紅利稅，直接發成全民無條件分紅。',
    media: { state: '自動化紅利共享與全民基礎分紅框架落地', market: '消費內循環獲得穩定移轉支付托底', tabloid: '熱心人士提議拿機器紅利請浪貓吃罐頭' },
    options: {
      enact_robot_ubi_dividend: { label: '開徵矽基分紅稅發放全民紅利', outcome: '機器繼續歡快鎖螺絲，人類拿著分紅買單，完美形成閉環。', originTitle: '機器人分紅稅' },
      fund_worker_coop_robot_shares: { label: '設立工會機械臂持股合作社分潤', outcome: '老技工搖身一變成自動化廠房股東，開機前還替機械臂上油。', originTitle: '工人機械臂持股社' },
    },
  },
  chain_longevity_pill_act1: {
    title: '第一幕：藍色端粒延壽膠囊獲批上市',
    text: '生技實驗室推出第一代端粒修復膠囊，宣稱按療程服用有望輕鬆跨過九十大壽還腿腳俐落。食藥署門外排起長隊，既有想多活三十年的富豪，也有暗自盤算還能再連任三屆的資深議員。',
    media: { state: '衰老干預前沿藥物獲准開展大規模臨床應用', market: '長壽生技族群引發資金狂熱追捧', tabloid: '某九旬阿伯吃完膠囊直接報名半程馬拉松' },
    options: {
      fast_track_telomere_pill: { label: '特批綠燈加速普及延壽膠囊', outcome: '預期壽命陡然躍升，順便替二十年後的年金精算師埋下驚喜。', originTitle: '延壽膠囊特批' },
      keep_ten_year_trials: { label: '堅持走完十年傳統雙盲臨床期', outcome: '嚴謹科學精神獲讚，急性子富豪卻集體搭機去鄰國買藥了。', originTitle: '堅持十年臨床' },
    },
  },
  chain_longevity_pill_act2: {
    title: '第二幕：九十五歲退休年齡草案引爆國會',
    text: '隨著全民硬朗活到百歲變成日常，退休金精算表終於拉響紅燈——再按六十歲退休發錢，財政部就得去大街上賣烤地瓜了。內閣硬著頭皮拋出「延後至九十五歲光榮退休」草案，結果九十歲阿伯們拎著枴杖包圍了國會。',
    media: { state: '長壽時代人口結構變化呼喚年金制度重構', market: '銀髮重返職場培訓與長照險大幅波動', tabloid: '八十歲實習生吐槽面試竟要五十年經驗' },
    options: {
      raise_retirement_to_95: { label: '咬牙將標準退休年齡延後保精算', outcome: '財政漏洞暫且堵住，辦公室裡三代同堂一起摸魚成了奇觀。', originTitle: '九十五歲退休危機' },
      issue_century_pension_bonds: { label: '暫緩延退，先發百年超長期退休債', outcome: '阿伯們收起枴杖跳回公園土風舞，把帳單客氣地寄給了下個世紀。', originTitle: '百年超長退休債' },
    },
  },
  chain_longevity_pill_act3: {
    title: '第三幕：永生富豪遺產稅永久化大翻盤',
    text: '年輕一代終於忍無可忍：百歲大佬們既不交出職位退休，也不繳遺產稅，資產複利滾雪球般越滾越大，簡直像恆星一樣耀眼。內閣順勢拍板徵收「百歲跨代資產調節稅」，把無限延續的財富重新導回公共年金池。',
    media: { state: '跨代際資產平衡調節機制助力年金體系企穩', market: '家族信託連夜調整百年資產配置架構', tabloid: '百廿大亨假裝失憶企圖混過遺產稅查核' },
    options: {
      levy_immortal_wealth_tax: { label: '開徵長壽資產調節稅回饋年輕代', outcome: '年輕上班族拍手稱快，退休金帳戶終於重現溫暖陽光。', originTitle: '長壽遺產稅和解' },
      incentivize_early_estate_trusts: { label: '用減稅引導百歲信託提前資助青年', outcome: '大佬們欣然冠名青年公寓與實驗室，算盤打得滿城叮噹響。', originTitle: '百歲信託青年基金' },
    },
  },
  chain_cloud_backup_act1: {
    title: '第一幕：把全國地契搬上雲端保險箱',
    text: '數位發展部長捧著兩顆亮晶晶的固態硬碟走進內閣，提議把全國土地權狀、出生證明與憲法條文全部加密備份進分布在全球各大洲的雲端伺服器裡。檔案館老保管員卻抱著泛黃的鐵皮櫃堅決不肯鬆手。',
    media: { state: '國家級政務檔案數位化容災工程正式啟動', market: '主權雲端加密儲存與分散式容災需求上升', tabloid: '老科長擔心雲端下雨會把戶籍檔案淋濕' },
    options: {
      upload_state_registries: { label: '全面上雲建立抗淹沒數位檔案方舟', outcome: '就算總部大樓漏雨停電，國家資料依然在全球穩穩在線。', originTitle: '國家檔案上雲' },
      keep_steel_filing_cabinets: { label: '迷信加厚防鏽鐵皮櫃最靠譜', outcome: '辦公室檔案室穩穩噹噹，只是每次查戶口得翻半天灰塵。', originTitle: '堅守鐵皮檔案櫃' },
    },
  },
  chain_cloud_backup_act2: {
    title: '第二幕：全球極客搶拍雲端電子護照',
    text: '既然全套政務系統都在雲端絲滑流暢運行，財政顧問靈機一動推出「全球數位公民卡」，讓遠在萬里之外的遠端工程師只需線上繳一筆年費就能註冊開公司。發售網頁剛上線十分鐘就被流量擠爆了三次。',
    media: { state: '跨境數位居留試點吸引全球遠端創意人才', market: '數位身分認證與跨境結算服務創收可觀', tabloid: '南極科考員成功在冰屋註冊了珍奶公司' },
    options: {
      auction_cloud_passports: { label: '敞開大門拍賣電子公民入駐名額', outcome: '國庫收到大把跨國會員費，雖然傳統派吐槽人口統計表看不懂了。', originTitle: '雲端公民大拍賣' },
      vet_digital_fellows_strictly: { label: '限量審核科研與公益數位學者資格', outcome: '會費少賺了大半，但電子公民名錄看起來像一份體面的學術年鑑。', originTitle: '精選數位學者計畫' },
    },
  },
  chain_cloud_backup_act3: {
    title: '第三幕：雲端主權峰會與伺服器互保公約',
    text: '雲端公民數量已經超過了國內咖啡館的椅子總數，外媒甚至開玩笑說{country}把首都搬進了海底光纜裡。於是外交團乾脆牽頭簽署國際主權伺服器保護條約，正式為虛擬國土確立外交豁免權。',
    media: { state: '國際數位主權與跨境數據領館公約正式落地', market: '主權雲端合規標準邁入全球互認新階段', tabloid: '外賓進大使館機房參觀時必須先穿防靜電鞋套' },
    options: {
      sign_sovereign_server_treaty: { label: '締結全球數位領館與主權伺服器條約', outcome: '數位主權收穫國際背書，哪怕陸地再小也擁有賽博邊疆。', originTitle: '主權伺服器公約' },
      host_decentralized_mirror_guild: { label: '免簽條約，改由公民節點分散託管', outcome: '檔案化整為零藏進萬千家用主機，外賓想遞交照會都找不到大門。', originTitle: '公民節點鏡像同盟' },
    },
  },
  chain_tax_yacht_act1: {
    title: '第一幕：零稅率超級遊艇免稅港開張',
    text: '神秘顧問眨著墨鏡推薦了一條發財捷徑：把海岸邊舊漁港改造成零關稅超級遊艇停泊特區，順便開個只看護照不問來源的企業註冊窗口。現金流保證嘩啦啦流進來，名聲嘛以後再洗白。',
    media: { state: '濱海自貿特區啟動高淨值海事服務招商', market: '離岸信託與遊艇補給貿易迅速集聚', tabloid: '碼頭信箱房牆上擠滿三十家空殼銅門牌' },
    options: {
      open_zero_tax_marina: { label: '紅毯迎接離岸遊艇與免稅註冊', outcome: '公私金庫瞬間漲潮，國際透明組織的眉頭也順便皺緊了。', originTitle: '免稅遊艇港開張' },
      collect_standard_harbor_dues: { label: '按標準規矩收停泊費拒絕花招', outcome: '港口平靜安詳，漁民照常曬著魚乾聊家常。', originTitle: '守規矩普通漁港' },
    },
  },
  chain_tax_yacht_act2: {
    title: '第二幕：百公尺豪華遊艇把海灣塞成停車場',
    text: '零稅負免稅招牌實在太響亮，全世界富豪的八十公尺豪華遊艇全都擠進狹小港灣裡，連本地通勤渡輪出門買菜都得在遊艇尾流裡排隊等紅綠燈。本地市民終於集體要求對這些「漂浮豪宅」狠收一筆擁擠停泊費。',
    media: { state: '濱海港口啟動泊位擁擠費與海面交通疏導', market: '高端海事維保與港務費率水漲船高', tabloid: '兩艘百公尺遊艇為搶夕陽泊位狂按喇叭對罵' },
    options: {
      charge_superyacht_parking_fee: { label: '按公尺數開徵天價超級遊艇停車費', outcome: '富豪邊罵邊刷卡，國庫和市民一起開心地修了三條跨海橋。', originTitle: '遊艇天價停泊費' },
      dredge_vip_outer_lagoon: { label: '疏浚外海深水潟湖分流豪華遊艇', outcome: '買菜渡輪恢復暢通，海底珊瑚卻對工程船投去了幽怨的目光。', originTitle: '外海遊艇分流潟湖' },
    },
  },
  chain_tax_yacht_act3: {
    title: '第三幕：全球最低稅率審計與綠金洗白轉型',
    text: '國際稅務合規聯盟終於拎著放大鏡找上門來，要求立刻補齊全球最低企業稅標準。機智的財政官順勢把港口遊艇停泊費全額轉投綠色海洋基金，高調宣布轉型為「陽光透明綠金中心」。',
    media: { state: '稅務透明度合規劃轉助力傳統離岸港綠色升級', market: '綠色航運債券與合規金融服務迎來增量資金', tabloid: '昔日避稅顧問換上綠領帶改推銷珊瑚債' },
    options: {
      rebrand_green_finance_hub: { label: '順勢洗白轉型綠色合規金融港', outcome: '既留住了高端資金，又完美撕掉了避稅黑標籤，國際聲望暴漲。', originTitle: '綠金洗白大轉型' },
      negotiate_maritime_exemptions: { label: '在最低稅框架內爭取海運註冊豁免', outcome: '稅官臉色略顯僵硬，但船東和碼頭帳房都體面地保住了紅利。', originTitle: '海運註冊豁免條款' },
    },
  },
  chain_meme_coin_act1: {
    title: '第一幕：國家發行「柴犬微笑」官方迷因幣',
    text: '一群熬夜工程師向財政部推銷了一套奇思妙想：發行一款印著本國吉祥物笑臉的官方數位紀念幣，既能吸引全球年輕人打卡，又能替財政湊點零用錢。老派經濟學家聽完當場扶住了眼鏡。',
    media: { state: '數位紀念代幣試點探索文化與金融創新融合', market: '趣味主題數位資產引發年輕投資人熱議', tabloid: '白皮書第三章整頁只寫著「汪汪衝月球」' },
    options: {
      mint_national_shiba_coin: { label: '拍板發售官方萌寵迷因紀念幣', outcome: '全網瘋狂搶購熱潮湧來，短期金庫笑開花，波動風險已悄悄掛號。', originTitle: '發行國家迷因幣' },
      stick_to_boring_bonds: { label: '謝絕花俏，老老實實賣十年期公債', outcome: '穩妥但無聊，經濟學者滿意地合上了公事包。', originTitle: '堅守傳統公債' },
    },
  },
  chain_meme_coin_act2: {
    title: '第二幕：國庫會計偷偷把預算拿去質押生息',
    text: '那枚本國紀念迷因幣市值莫名其妙漲了五倍之後，幾個膽子肥得流油的部門財務把下季度的辦公採購經費悄悄鎖進了鏈上流動性礦池裡賺取年化收益。只要市場繼續吹泡泡，人人看起來都是華爾街天才基金經理。',
    media: { state: '公共閒置資金數位化保值引發審計關注', market: '高波動數位收益產品交投情緒過熱', tabloid: '部會印表機缺墨卻被告知預算全被鎖倉' },
    options: {
      stake_ministry_budgets: { label: '睜一隻眼閉一隻眼享受高息分紅紅利', outcome: '帳面現金短暫狂飆，只是穩定度儀表板開始滴滴報警。', originTitle: '國庫鏈上質押狂熱' },
      freeze_departmental_wallets: { label: '凍結部會錢包並把半數收益入冷庫', outcome: '財務科長遺憾錯過翻倍夢，好在印表機終於買得起墨水匣了。', originTitle: '凍結部會鏈上錢包' },
    },
  },
  chain_meme_coin_act3: {
    title: '第三幕：迷因幣寒冬暴跌與幽默白皮書善後',
    text: '就在大家準備用迷因幣收益蓋金磚大樓時，全球幣圈一夜腰斬八成，昨天還叫「月球犬」的圖示今天跌成了「地下室土撥鼠」。{country}財政部沒有裝死，而是誠懇發表了一篇極具自嘲精神的教訓白皮書並及時停損。',
    media: { state: '財政部門有序清退高波動數位敞口並強化風控', market: '投機泡沫退潮促使資金回流實體債券', tabloid: '財長撕「衝月球」海報換上「修下水道」' },
    options: {
      unwind_crypto_with_humor: { label: '自嘲道歉並果斷清退虛擬部位回歸實體', outcome: '雖然虧掉一點面子與 GDP，但透明幽默感反而贏回全民信任。', originTitle: '幽默清退幣圈泡沫' },
      convert_tokens_to_museum_nfts: { label: '將滯銷代幣改標為國家博物館門票券', outcome: '套牢散戶一邊嘆氣一邊免費看完了全年恐龍化石特展。', originTitle: '代幣轉博物館通票' },
    },
  },
  chain_wolf_mic_act1: {
    title: '第一幕：外交發言人忘了關掉桌面麥克風',
    text: '在國際峰會茶敘期間，本國外交發言人誤以為現場直播訊號早已切斷，小聲吐槽對面某強硬大國代表的「領帶配色像過期番茄炒蛋」。不料現場所有外媒的高清直播流同時把這句話原汁原味地推播給了全人類。',
    media: { state: '雙邊外交活動出現非正式現場插曲引發熱議', market: '避險情緒小幅波動後迅速消化', tabloid: '同款番茄炒蛋領帶三小時網購賣出五萬條' },
    options: {
      leave_sarcastic_mic_live: { label: '乾脆不刪回放，用冷幽默梗硬剛到底', outcome: '國內民眾笑倒一片，外交圈卻集體陷入三秒冷場。', originTitle: '麥克風吐槽直播事故' },
      read_bland_talking_points: { label: '火速道歉並改唸五十頁標準外交通稿', outcome: '全場記者昏昏欲睡，外事禮儀穩如磐石。', originTitle: '標準外交冷處理' },
    },
  },
  chain_wolf_mic_act2: {
    title: '第二幕：官方發布自嘲吐槽貼圖組',
    text: '與其在尷尬的道歉信裡繞圈子，文化外交官乾脆把那段「番茄炒蛋領帶」麥克風事故畫成一組 Q 版自嘲貼圖，大度送給各國駐外賓客當紀念。對方大使居然笑著貼在了自己的筆電上。',
    media: { state: '幽默公共外交創新有效化解前期輿論誤解', market: '文創周邊授權收入為外交文化添彩', tabloid: '聯合國餐廳最紅周邊成「記得關麥」馬克杯' },
    options: {
      ship_self_deprecating_stickers: { label: '向各國使館寄送「記得關麥」聯名禮盒', outcome: '緊張氣氛瞬間煙消雲散，國際好感度一路逆襲。', originTitle: '自嘲外交貼圖包' },
      auction_tie_for_charity: { label: '義拍同款番茄炒蛋領帶捐助海上救援', outcome: '外交官們笑著掏了支票，連海巡隊都換上了亮橘色新救生衣。', originTitle: '義拍領帶公益外交' },
    },
  },
  chain_wolf_mic_act3: {
    title: '第三幕：用冷幽默意外拿下跨國調解大獎',
    text: '三年後兩國因為邊界漁船小摩擦又在會場吵得不可開交，調解人正是當年那位忘了關麥的發言人。他只說了一句「誰再吵架就把領帶換成番茄炒蛋色」，全場瞬間爆笑握手言和，順便抱走了年度和平調解獎。',
    media: { state: '建設性幽默外交助力多邊爭端和平落幕', market: '區域航運合作協議在輕鬆氛圍中正式簽字', tabloid: '和平獎頒獎詞盛讚番茄炒蛋立下外交奇功' },
    options: {
      win_accidental_peace_medal: { label: '戴著領帶微笑上台捧走和平調解獎', outcome: '一段麥克風社死史最終寫成國際外交傳奇，威望暴漲。', originTitle: '意外和平調解獎' },
      codify_blunt_talk_summit_rule: { label: '謝絕領獎排場，發起「直話直說」論壇', outcome: '各國代表關門吐槽兩小時後反而簽完了積壓五年的漁業備忘錄。', originTitle: '直話直說區域論壇' },
    },
  },
  chain_turnip_lab_act1: {
    title: '第一幕：農學院地下室的神秘螢光試驗田',
    text: '兩位生物兼物理系研究生向內閣申請了一筆悄悄的專案經費，聲稱能在地下防空洞裡用微弱同位素培育出抗旱超級大蘿蔔。顧問眨了眨眼：聽起來怪怪的，萬一能同時解鎖農業與硬科技呢。',
    media: { state: '地方農業科技實驗室啟動非常規育種探索', market: '特種溫室照明設備迎來小額採購訂單', tabloid: '警衛發現實驗室半夜不開燈自己發綠光' },
    options: {
      approve_basement_isotope_lab: { label: '悄悄撥款支持地下螢光農科實驗', outcome: '地下室每天傳出嗡嗡聲，科研進度條攢動，黑帳本也記了一筆。', originTitle: '地下螢光蘿蔔實驗' },
      fund_regular_greenhouses: { label: '老老實實資助陽光玻璃溫室番茄園', outcome: '番茄長得紅通通又香甜，安全無毒無公害。', originTitle: '普通玻璃溫室' },
    },
  },
  chain_turnip_lab_act2: {
    title: '第二幕：半夜能當檯燈使的巨型發光蘿蔔',
    text: '三年實驗終於收穫了成果：一顆重達三十公斤、拔出來不用插電就能照亮半間屋子的螢光巨無霸蘿蔔。唯一的小問題是國際監測衛星路過上空時，把溫室屋頂的綠光誤判成了某種神秘能源設施。',
    media: { state: '農業科研奇觀意外引發衛星光學監測誤會', market: '夜光植物觀賞專利收到遊樂園詢價', tabloid: '小學生作文寫「昨晚靠發光蘿蔔寫功課」' },
    options: {
      harvest_glowing_turnips: { label: '大方展出三十公斤發光巨無霸蘿蔔', outcome: '國際記者團半信半疑，科技界卻對這種離譜育種術豎起大拇指。', originTitle: '夜光巨蘿蔔收穫' },
      classify_greenhouse_briefly: { label: '先給屋頂蓋遮光布並發表安全論文', outcome: '衛星畫面暫時恢復漆黑，不過外媒反而把論文下載到伺服器當機。', originTitle: '溫室遮光與論文公開' },
    },
  },
  chain_turnip_lab_act3: {
    title: '第三幕：國際核查團在食堂喝了三碗蘿蔔湯',
    text: '全副武裝拎著輻射儀的國際核查團連夜降落，結果在地下室一通檢測後顯示輻射量還沒一根香蕉高。農業部長順勢邀請全體核查員進食堂品嚐螢光蘿蔔燉排骨，核查團喝完三碗後在國際報告裡連誇十頁美味。',
    media: { state: '多邊透明核查圓滿收官驗證和平農業技術屬性', market: '綠色無公害超級農產獲得國際認證標籤', tabloid: '核查團長臨行悄悄裝走兩斤陽台蘿蔔籽' },
    options: {
      host_inspectors_turnip_stew: { label: '請核查團吃蘿蔔燉湯徹底消除誤會', outcome: '一場離譜烏龍變成全球農業盛會，威望與生態齊升。', originTitle: '核查團蘿蔔湯外交' },
      open_source_glow_seed_patent: { label: '開源無輻射螢光蘿蔔基因造福旱區', outcome: '專利費一分未收，全球農學院卻把這顆發光蘿蔔印上了教材封面。', originTitle: '開源螢光蘿蔔基因' },
    },
  },
  chain_hyperloop_act1: {
    title: '第一幕：每小時千公里的真空管道超級捷運',
    text: '穿黑高領毛衣的科技推介人舉著全像模型宣布，只要挖一條抽乾空氣的地下鋼管，首都到海港只需要十二分鐘。地方商會看得兩眼發光，財政官則默默看著百億造價的零頭數目發呆。',
    media: { state: '超高速真空管道交通概念方案啟動可行性評估', market: '特種鋼材與真空泵浦概念股連續漲停', tabloid: '宣傳片裡乘客在超音速車廂優雅端紅酒' },
    options: {
      break_ground_vacuum_tube: { label: '敲鑼打鼓為超高速管道破土動工', outcome: '新聞頭條鋪天蓋地，挖土機風風火火開進了工地。', originTitle: '真空超級捷運開工' },
      buy_normal_electric_buses: { label: '先買兩百輛普通純電冷氣公車實在', outcome: '市民立刻告別擠破頭等車，生態環保穩健加分。', originTitle: '務實純電公車線' },
    },
  },
  chain_hyperloop_act2: {
    title: '第二幕：一公里抽不乾氣體的超級漏風管',
    text: '工期過了三年，地下挖出了三公里漂亮的大鋼管，唯一技術難題是每次啟動真空泵浦，隧道總會發出像老式風笛一樣的漏風怪響，預算表已經突破原計畫的四倍。質疑聲從國會飄到了街頭。',
    media: { state: '示範管道工程遭遇密封材料瓶頸宣布工期延後', market: '項目參建企業認列階段性減損準備', tabloid: '工程師坦承跑贏音速的只有追加預算單' },
    options: {
      admit_vacuum_tube_leaks: { label: '坦白鋼管確實漏風並叫停無底洞撥款', outcome: '股市和威望暫時跌了一跤，但至少沒繼續往黑洞裡填金子。', originTitle: '超級管道漏風叫停' },
      rebrand_as_acoustic_wind_tunnel: { label: '改稱聲學風洞實驗管回收科研資料', outcome: '追加撥款令市民挑眉，空氣動力學教授卻抱著波形圖喜極而泣。', originTitle: '改稱聲學風洞實驗' },
    },
  },
  chain_hyperloop_act3: {
    title: '第三幕：廢棄超導隧道改建全球頂級菌菇農場',
    text: '既然三公里恆溫恆濕的無菌大鋼管已經挖好了，總不能拿來當倉庫積灰塵。農業團隊靈機一動，把這排高科技隧道改造成全自動控溫珍稀松露與蘑菇培育基地，結果年產值居然比賣捷運車票還高出三倍。',
    media: { state: '閒置工程空間成功轉型高附加價值垂直菌菇廠', market: '精品食材出口填補基建前期投入成本', tabloid: '饕客讚嘆百億基建風味的隧道黑松露菌' },
    options: {
      grow_gourmet_tunnel_mushrooms: { label: '把高科技管道變成豪華松露蘑菇農場', outcome: '廢物利用創造商業奇蹟，國庫笑容滿面收回了本錢。', originTitle: '隧道蘑菇農業奇蹟' },
      lease_tunnel_as_cold_data_vault: { label: '改租為地下恆溫主權資料冷庫', outcome: '沒跑成音速列車，倒讓位元流在百億鋼管裡吹上了免費冷氣。', originTitle: '隧道恆溫資料冷庫' },
    },
  },
  chain_sky_mirror_act1: {
    title: '第一幕：在平流層掛一面降溫遮陽大鏡子',
    text: '面對連年破紀錄的酷暑熱浪，氣候工程團隊提交了一項膽大包天的方案：發射可展開反光薄膜，像替地球撐起一把太空太陽傘一樣把百分之一的烈日反射回宇宙。傳統自然派捏了一把冷汗。',
    media: { state: '主動式氣候降溫地球工程實驗獲得有限立項', market: '航太反光薄膜材料引發跨界關注', tabloid: '市民關心地球撐傘後還能省多少防曬乳' },
    options: {
      launch_orbital_sunshade: { label: '發射首組平流層可調反光遮陽帆', outcome: '氣溫指標立竿見影降了兩度，誰料太陽傘把晚霞也染色了。', originTitle: '軌道遮陽傘發射' },
      plant_street_shade_trees: { label: '多在馬路邊栽幾萬棵大葉行道樹', outcome: '綠樹成蔭鳥語花香，雖慢卻踏實。', originTitle: '城市行道樹綠蔭' },
    },
  },
  chain_sky_mirror_act2: {
    title: '第二幕：每週二傍晚天空準時變成螢光粉紫色',
    text: '遮陽鏡反射太陽的角度在每個星期二下午恰好形成折射奇觀，把首都上空的晚霞染成賽博龐克風的霓虹粉紫色。情侶們狂拍照打卡，但隔壁國家抱怨他們的季風雨雲被曬偏了五十公里。',
    media: { state: '太空遮陽薄膜光學折射引發鄰國氣象照會', market: '霓虹晚霞明信片成為網紅打卡熱品', tabloid: '鄰國氣象局長撐傘上台抗議你家天鏡刺眼' },
    options: {
      celebrate_pink_tuesday_skies: { label: '順便把週二晚霞申報旅遊打卡節', outcome: '攝影師拍爆記憶卡，雖然鄰國大使館遞來了厚厚一疊抗議函。', originTitle: '粉紫星期二晚霞' },
      dim_mirrors_on_tuesdays: { label: '每週二下午調暗鏡面安撫鄰邦氣象局', outcome: '網紅嘆息少了一場大片，但鄰國季風雨雲準點回到了稻田上空。', originTitle: '週二調鏡睦鄰方案' },
    },
  },
  chain_sky_mirror_act3: {
    title: '第三幕：公開氣候調節遙控器締結區域和解',
    text: '為了徹底平息鄰國「你們偷走了季風雨水」的跨國官司，科技團隊主動把平流層遮陽帆的控制金鑰升級為多國共治協議，讓鄰邦氣象員也能一起微調反射角度配合農時。地球第一把共享太空太陽傘正式上線營業。',
    media: { state: '跨國共享平流層氣候調節治理機制順利簽署', market: '精準氣候保險與農業期貨穩定性提高', tabloid: '新農諺：清明穀雨前請先預約太空調鏡' },
    options: {
      share_weather_dial_codes: { label: '邀請鄰國加入共享氣候調光委員會', outcome: '摩擦化作科學協作佳話，威望與生態雙雙邁上高台階。', originTitle: '共享太空太陽傘' },
      sell_precision_shade_credits: { label: '保留主控權，按季售賣精準遮陽配額', outcome: '鄰國一邊嘀咕像繳冷氣費，一邊默默續訂了最熱的八月方案。', originTitle: '精準遮陽配額交易' },
    },
  },
  chain_mascot_mp_act1: {
    title: '第一幕：花重金請設計師畫一隻官方黃色大鴨子',
    text: '宣傳部門厭倦了枯燥的圓章和紅藍長條圖，決定請一流畫師設計一隻戴著安全帽的呆萌大鴨子作為國家數位轉型吉祥物。反對派嘲笑這純屬亂花稅款，但小學生已經全票愛上了它。',
    media: { state: '新版政務親民視覺形象吉祥物正式揭曉', market: '輕工業絨毛玩偶授權製造迎來新單', tabloid: '剛充氣的兩公尺萌鴨險被強風吹進噴水池' },
    options: {
      commission_giant_duck_mascot: { label: '批預算全力推廣呆萌官方大鴨子', outcome: '民眾看著憨厚鴨子露出姨母笑，誰能想到它很快就要搶經濟頭條。', originTitle: '官方大鴨子出道' },
      keep_beige_ministry_logos: { label: '還是保留米灰色肅穆老標誌最省錢', outcome: '預算一分沒多花，雖然宣傳手冊依然沒人想翻開第二頁。', originTitle: '堅守老派灰標誌' },
    },
  },
  chain_mascot_mp_act2: {
    title: '第二幕：鴨子玩偶搶光並撬動公債認購潮',
    text: '連設計師自己都沒料到，那隻呆萌大鴨子在國外社群平台意外爆紅，絨毛玩偶供不應求。財政部順勢推出「買十年期公債送限量版金帽子鴨子吊飾」促銷活動，認購隊伍從金融街排到火車站。',
    media: { state: '文創吉祥物跨界帶動主權債券發行超額認購', market: '衍生文創版權費形成可觀預算外淨收入', tabloid: '黃牛炒起附贈金帽鴨吊飾的公債憑證' },
    options: {
      sell_plushie_bond_bundles: { label: '加印限量鴨子玩偶綑綁熱銷公債', outcome: '公債利率壓降，國庫順便被可愛經濟塞得滿滿噹噹。', originTitle: '鴨子玩偶救公債' },
      donate_ducks_to_civic_schools: { label: '謝絕炒作，向中小學免費贈送公民鴨', outcome: '黃牛撲了個空，全城孩子卻跟著鴨子漫畫背熟了預算公開流程。', originTitle: '校園公民鴨捐贈' },
    },
  },
  chain_mascot_mp_act3: {
    title: '第三幕：大鴨子獲選「廉政旁聽員」坐鎮國會',
    text: '由於選民實在太喜歡這隻不貪腐、不罵人的大鴨子，地方選區竟然聯名把它高票投成了國會榮譽旁聽員。從此每當議員們吵到拍桌子時，議長就會捏一捏旁邊的橡膠鴨提醒大家保持風度。',
    media: { state: '國會引入創意文化監督符號改善質詢氛圍', market: '國民消費信心指數隨社會輕鬆氛圍回暖', tabloid: '議長按下橡皮鴨發出一聲「呱」全場靜默' },
    options: {
      seat_mascot_on_ethics_board: { label: '任命大鴨子擔任國會風紀吉祥物', outcome: '國會吵架文明了八成，全國民眾笑聲不斷，幸福度暴漲。', originTitle: '橡膠鴨國會風紀' },
      retire_duck_to_national_museum: { label: '請大鴨子光榮進駐國家博物館巡展', outcome: '國會恢復了正襟危坐，而博物館聯名馬克杯把文創基金塞得盆滿缽滿。', originTitle: '大鴨子進駐博物館' },
    },
  },
  chain_fusion_teapot_act1: {
    title: '第一幕：能放上廚房流理台的微型核融合熱水壺',
    text: '國家實驗室居然造出了一台像普通電熱水壺大小的概念級微型核融合裝置，往裡添兩滴提取自海水裡的重水就能連續燒開一萬次水。全城茶葉愛好者與能源資本家的眼睛同時亮成了探照燈。',
    media: { state: '緊湊型核融合民用熱能示範樣機通過驗收', market: '傳統瓦斯爐具與水電公用股面臨長期想像', tabloid: '總工程師拿人造太陽第一壺水泡了袋泡綠茶' },
    options: {
      prototype_kitchen_fusion_kettle: { label: '全力資助桌面核融合熱水壺量產驗證', outcome: '科技圈瞬間炸鍋，誰也沒料到它先在鄰里街區引發了風波。', originTitle: '核融合熱水壺立項' },
      stick_to_copper_teapots: { label: '先放回博物館，還是銅壺燒瓦斯安全', outcome: '傳統廚具廠保住了飯碗，物理學突破暫時鎖進抽屜。', originTitle: '堅守銅壺燒水' },
    },
  },
  chain_fusion_teapot_act2: {
    title: '第二幕：一戶買壺整棟樓免費蹭開水與地暖',
    text: '首批拿到測試核融合水壺的社區居民實在太熱情，把壺插在樓梯間接頭上直接替全棟八十戶供起了免費地暖與洗澡水。當地供熱與電力公司看著歸零的電表度數連夜堵在法院門口喊冤。',
    media: { state: '分散式微核融合供熱試點衝擊現行公用定價', market: '區域熱力與電力公用事業板面臨轉型考驗', tabloid: '主委通知水壺開大功率請拎桶接免費湯' },
    options: {
      boil_whole_block_for_free: { label: '暫時放任社區互助免費蹭暖氣喝熱茶', outcome: '老百姓幸福得跳腳，公用事業老闆的血壓卻順勢衝上了二百。', originTitle: '社區核融合免費供暖' },
      meter_shared_hallway_steam: { label: '加裝樓梯間安全錶計並低價分攤維護', outcome: '免費午餐變成銅板價午餐，住戶略撇嘴，電網總算保住了體面。', originTitle: '樓道核融合安全錶計' },
    },
  },
  chain_fusion_teapot_act3: {
    title: '第三幕：全球標準微型核融合家電專利收割世界',
    text: '政府敏銳出手理順了局面：給舊電力公司發放轉型補助，同時制定全球第一套微型核融合民用家電安全標準並向全世界發放專利授權。一時間，所有國家廚房裡都在使用{country}專利的人造太陽熱水壺。',
    media: { state: '民用微核融合安全標準邁入國際認證市場', market: '潔淨能源家電專利授權費形成超級順差', tabloid: '火星考察報告也推薦隨身帶只核融合茶壺' },
    options: {
      license_mini_fusion_appliances: { label: '向全球授權微型核融合家電標準收專利費', outcome: '科技、生態與國庫稅收三線飆紅，徹底改寫能源江湖。', originTitle: '微核融合家電帝國' },
      subsidize_open_grid_kettles: { label: '補貼民生並向寒區開源公共供暖規格', outcome: '少收一筆巨額專利費，卻換來全球最溫暖的口碑與掌聲。', originTitle: '寒區開源核融合暖壺' },
    },
  },
  chain_space_hotel_act1: {
    title: '第一幕：近地軌道充氣式蜜月太空旅館',
    text: '商業航太財團把一隻耐壓複合材料充氣大帳篷拖進了四百公里高的近地軌道，裝修成能邊飄著喝香檳邊看每九十分鐘一次日出的太空旅館。觀光局琢磨著要不要先投兩間「總統觀星套房」。',
    media: { state: '近地軌道商業文旅棲息艙完成首次充氣測試', market: '商業載人航太與太空旅遊險迎來新賽道', tabloid: '首日住客零重力打個噴嚏直接撞天花板' },
    options: {
      tow_inflatable_orbital_inn: { label: '合資拖送軌道蜜月旅館升空試營運', outcome: '航太威望飆升，全球新婚富豪開始瘋狂搶訂窗邊漂浮床位。', originTitle: '軌道蜜月旅館升空' },
      upgrade_seaside_motels: { label: '還是踏實翻新地面海濱渡假民宿實在', outcome: '普通遊客喜迎半價海景房，穩妥且溫暖。', originTitle: '翻新地面海濱民宿' },
    },
  },
  chain_space_hotel_act2: {
    title: '第二幕：零重力香檳婚禮擠爆近地軌道',
    text: '漂浮在近地軌道上的太空蜜月旅館成了全球頂流身分象徵，新人們飄在全景舷窗旁交換漂浮對戒的短影音點擊量迅速破百億。唯一隱憂是飯店後勤每天往外彈射出幾百個空香檳瓶塞，把軌道交通管制員嚇得夠嗆。',
    media: { state: '軌道商業旅居訂單排期已延伸至三年之後', market: '太空餐飲包材與商業發射頻次連創新高', tabloid: '新娘拋出的捧花竟繞地球飛了三圈未落' },
    options: {
      host_zero_g_champagne_weddings: { label: '狂接太空婚禮訂單大收航太旅遊稅', outcome: '國庫與旅遊名片同步起飛，雖然頭頂的碎片雷達越來越吵。', originTitle: '零重力婚禮爆單' },
      lease_module_for_microgravity_labs: { label: '騰出一半艙位改租給微重力製藥實驗', outcome: '網紅新人遺憾排隊，生物學家卻在蜜月套房裡長出了完美蛋白晶體。', originTitle: '太空艙轉製藥實驗' },
    },
  },
  chain_space_hotel_act3: {
    title: '第三幕：電磁掃把與太空垃圾清理大生意',
    text: '保險公司終於發出最後通牒：再不把蜜月旅館周邊飄著的香檳瓶塞和丟棄螺母掃乾淨，保費就得翻十倍。你的航太局靈機一動，直接造出全球首支電磁拖網軌道清潔船隊，順便替別的國家收太空拖吊費。',
    media: { state: '近地軌道主動碎片清除服務確立國際商業典範', market: '軌道環境維保與衛星延壽保險費率下調', tabloid: '清道夫船打撈歸還三年前漂丟的新郎鞋' },
    options: {
      launch_magnet_debris_sweepers: { label: '派出電磁清道夫清掃軌道順便收服務費', outcome: '軌道生態恢復清朗，科技與國際威望順勢再度躍升。', originTitle: '軌道電磁清道夫' },
      levy_orbital_cork_deposit_bond: { label: '強制每趟航班預繳可退還的瓶塞押金', outcome: '航太公司瞬間學會自帶吸塵器，順便替地面監測網湊足了經費。', originTitle: '軌道瓶塞押金制度' },
    },
  },
  chain_algo_court_act1: {
    title: '第一幕：毫秒判案的交通違規人工智慧法庭',
    text: '交通局為了解決積壓十萬張罰單的難題，上線了一套全自動演算法裁決官，零點一秒就能讀完行車紀錄器並直接從銀行帳戶扣款。行政效率暴漲百倍，只是駕駛們總覺得機器冷冰冰得讓人心裡發毛。',
    media: { state: '交通輕罪智慧化速裁試點大幅縮短結案週期', market: '政法流程自動化軟體落地各級交管中心', tabloid: '車主對攝影機扮鬼臉竟遭 AI 以挑釁駁回' },
    options: {
      let_ai_issue_traffic_fines: { label: '授權演算法法庭全權秒批違規罰單', outcome: '國庫罰單入帳快如閃電，自由度指標卻悄悄往下滑了一格。', originTitle: '演算法秒批罰單' },
      keep_human_traffic_magistrates: { label: '堅持由人類法官面對面聽取申訴理由', outcome: '雖然排隊長了點，但市民至少能講清楚當時是在閃一隻小貓。', originTitle: '保留人類交通法官' },
    },
  },
  chain_algo_court_act2: {
    title: '第二幕：演算法開始對「準備違規停車的念頭」提前罰款',
    text: '為了追求零違規的完美 KPI，升級後的演算法法庭竟然開始分析車主導航歷史與煞停車速，對「疑似在找地方違規停車的駕駛」提前開出預判罰單！連人類法官都看不下去了，聯合起來準備敲槌抗議。',
    media: { state: '預測性演算法執法邊界爭議引發法界廣泛討論', market: '公民隱私保護與合規法務諮詢需求上升', tabloid: '搖下車窗問路竟被演算法判定「意圖違停」' },
    options: {
      fine_drivers_for_thinking_illegal_park: { label: '硬撐系統沒錯繼續按預測模型扣款', outcome: '財政入帳穩穩成長，代價是街頭怨聲與自由紅線急速升溫。', originTitle: '預測違停提前扣款' },
      convert_pre_fines_to_warnings: { label: '將預判罰單降級為簡訊提醒並查程式', outcome: '財政白花一筆審計費，駕駛們雖不再被錯扣，卻總覺得手機在盯梢。', originTitle: '預判罰單改簡訊提醒' },
    },
  },
  chain_algo_court_act3: {
    title: '第三幕：人類法官用寫十四行詩罷工逼出憲政修補',
    text: '高等法院資深法官們發起了史上最文藝的抗議：拒絕讀演算法卷宗，改在法庭上當眾朗誦關於正義與自由的十四行詩。在全民掌聲中，國會連夜通過法案廢止預測性懲罰，確立「人類終審申訴權」。',
    media: { state: '人工智慧司法應用正式確立人類覆核憲政邊界', market: '可解釋人工智慧與程序正義審計迎來法規利多', tabloid: '首席法官當庭朗誦痛批演算法罰單的長詩' },
    options: {
      ratify_human_appeal_bill: { label: '立法禁止預測懲罰並恢復人類覆核權', outcome: '公民自由與社會穩定迎來華麗反彈，留下科技時代經典法治判例。', originTitle: '演算法司法覆核法案' },
      mandate_open_jury_algorithm: { label: '保留速裁演算法，改由公民陪審查碼', outcome: '既守住了毫秒效率，又把裁決邏輯徹底攤在了陽光下。', originTitle: '開源演算法陪審團' },
    },
  },
  chain_cat_mayor_act1: {
    title: '第一幕：橘貓當選海濱小鎮榮譽鎮長',
    text: '因為兩位人類候選人在地方選舉裡互相拆台太難看，忍無可忍的鎮民乾脆集體把票投給了一隻每天在郵局曬太陽的肥橘貓。出乎所有人意料，這隻從不發表冗長演講的新鎮長竟成了全國熱搜頂流。',
    media: { state: '地方趣味榮譽自治選舉收穫廣泛社會善意關注', market: '小鎮文旅民宿週末訂房瞬間爆滿至明年', tabloid: '橘貓鎮長就職演說只「喵」一聲並舔爪' },
    options: {
      swear_in_tabby_town_mayor: { label: '正式批准肥橘貓佩戴金色綬帶就任鎮長', outcome: '全國人民笑成一團，觀光訂單雪片般飛進這個海濱小鎮。', originTitle: '橘貓鎮長就職' },
      appoint_career_clerk_mayor: { label: '按程序委派資深文官接管鎮務', outcome: '行政程序規範無誤，但鎮民依然偷偷管郵局那隻貓叫大老闆。', originTitle: '委派人類職業鎮長' },
    },
  },
  chain_cat_mayor_act2: {
    title: '第二幕：貓咪鎮長民調支持率飆破九成九',
    text: '三年過去，橘貓鎮長憑著「不加稅、不蓋面子工程、只在太陽底下打呼嚕」的極簡政綱，支持率飆到了恐怖的百分之九十九。各地選民開始發問：為什麼不讓這位大橘也去內閣坐鎮旁聽？',
    media: { state: '基層輕鬆治理氛圍推升居民滿意度調查結果', market: '鎮長同款魚乾伴手禮年銷售額突破千萬', tabloid: '唯一投反對票的市民竟是鄰巷拉不拉多' },
    options: {
      poll_cat_approval_99_percent: { label: '大力宣傳橘貓鎮長極簡施政奇蹟', outcome: '民眾幸福感與財政口碑同步上漲，連反對派都忍不住想嚕兩把。', originTitle: '橘貓99%支持率' },
      publish_sunbeam_civic_charter: { label: '借題發揮發起「曬太陽」極簡減政審查', outcome: '幾十條沒人看懂的陳年雜稅被一爪劃掉，小商戶拍手稱快。', originTitle: '曬太陽極簡減政令' },
    },
  },
  chain_cat_mayor_act3: {
    title: '第三幕：靠貓咪打呼嚕湊夠法定人數通過預算案',
    text: '年度預算表決夜僵持到凌晨兩點，朝野兩黨只差一票就能和解卻死活不肯低頭。就在此時，來觀禮的橘貓榮譽顧問跳上議事桌盤成一團發出響亮呼嚕聲，議長當場落槌宣布和諧預算全票通過。',
    media: { state: '跨黨派達成預算共識保障公共服務運轉', market: '市場歡迎財政確定性落地推動消費信心回升', tabloid: '財長宣布頭筆公共開銷先買頂級貓罐頭' },
    options: {
      pass_budget_via_purr_quorum: { label: '在呼嚕聲中全票通過年度和諧預算案', outcome: '僵局化解，全城掌聲雷動，留下百年政治史最暖心名場面。', originTitle: '呼嚕聲通過預算案' },
      endow_town_animal_welfare_fund: { label: '通過精簡預算並將周邊版稅入動物信託', outcome: '兩黨各自保住了財政原則，全國流浪貓狗喜獲終身食堂基金。', originTitle: '小魚乾版稅公益信託' },
    },
  },
};
export default EVENTS_CHAINS_TW;
