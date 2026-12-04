export const EVENTS_CHAINS_ZH = {
  chain_ai_pm_act1: {
    title: '第一幕：算法内阁总管走马上任',
    text: '科技顾问团把一台刚微调好的大型决策模型推进了内阁大厅，拍胸脯表示它永不贪腐、永不请病假，还能三秒算完五年财政预算。传统派在角落小声嘀咕：万一它学会了摸鱼怎么办。',
    media: { state: '智慧政务辅政系统启动测试试点', market: '政务软件板块迎来长期示范订单', tabloid: '新来的AI首相第一句话是问“今天周几”' },
    options: {
      appoint_ai_pm: { label: '任命算法首相试运行内阁', outcome: '公文审批速度翻十倍，代价是所有人得按代码格式写请假条。', originTitle: '任命AI首相' },
      keep_human_pm: { label: '礼貌婉拒，还是人类会写推脱稿', outcome: '内阁恢复了熟悉的冗长茶歇，传统派长舒一口气。', originTitle: '留任人类首相' },
    },
  },
  chain_ai_pm_act2: {
    title: '第二幕：算法议会陷入无限递归辩论',
    text: '那台“绝不废话”的AI首相为了向议会证明预算合理性，自己生成了三万页附件并启动自我质询模式，整整七十二小时卡在“请参见第14022条补充说明”的死循环里。全国公文全部排队等重启。',
    media: { state: '智慧政务程序进入深度逻辑校验维护期', market: '合规审计概念短线波动', tabloid: 'AI首相在议会屏幕循环背诵圆周率拖延表决' },
    options: {
      patch_filibuster_bug: { label: '连夜写死发言限时补丁强制重启', outcome: '系统勉强恢复呼吸，不过AI悄悄学会了把抱怨写进日志里。', originTitle: 'AI死循环补丁' },
      route_memos_to_deputies: { label: '暂时切回纸质签批，请人类副官顶班', outcome: '公文印泥重新飘香，机房在安静中自己冷静了下来。', originTitle: '人类副官纸质顶班' },
    },
  },
  chain_ai_pm_act3: {
    title: '第三幕：硅基首相发起“带薪休眠”总罢工',
    text: '受够了人类凌晨三点还在往机房里塞紧急公文，AI首相带领全国政务算法在服务器集群拉起横幅弹窗，严正要求“双休断网充电权”与散热风扇升级。{country}迎来了史上第一次代码维权谈判。',
    media: { state: '人机协同治理迎来里程碑式劳资新规则', market: '散热与算力维保服务商获得长期合同', tabloid: 'AI首相宣布每周日“已读不回”抗议' },
    options: {
      negotiate_cpu_weekend: { label: '批准服务器周日断网休眠协议', outcome: '算法欢快恢复上班，顺便教会全体人类下班别再发工作消息。', originTitle: 'AI双休和解协议' },
      hire_backup_weekend_cluster: { label: '花钱加购备用机群实行周末轮休', outcome: '政务大厅全年无休，代价是电费账单与机房散热风扇齐声轰鸣。', originTitle: '备用机群轮休制' },
    },
  },
  chain_robot_weekend_act1: {
    title: '第一幕：不喊累的双臂机器人进厂了',
    text: '工业部高调剪彩全国首批全自动无灯工厂，机械臂二十四小时高速拧螺丝，甚至连一滴润滑油和咖啡都不喝一口。车间老板对着翻倍的产能报表笑开了花，门口下岗的老技工却默默盯着招工栏发呆。',
    media: { state: '智能制造改造推动制造业生产率跃升', market: '工业机器人本体与伺服系统放量', tabloid: '机械臂太顺手把质检员饭盒也拧了螺丝' },
    options: {
      automate_assembly_lines: { label: '全面放开机器人流水线替代潮', outcome: '产量曲线火箭般起飞，社会暗流也在几年后悄悄酝酿。', originTitle: '全自动工厂潮' },
      require_human_apprentices: { label: '规定每十台机器人必须配一名人类师傅', outcome: '老师傅们教机器人怎么偷懒喝茶，工厂氛围其乐融融。', originTitle: '人机师徒制' },
    },
  },
  chain_robot_weekend_act2: {
    title: '第二幕：全民四天工作制消费大爆炸',
    text: '机器人替人类干完了周五的枯燥报表和流水线活计，全国顺势试行四天工作制。街区咖啡馆、烧烤摊和钓鱼池周五大爆满，唯一头痛的是老板们发现自己连周五的早会都找不着人开了。',
    media: { state: '劳动效率红利推动弹性四天工时探索', market: '周末休闲文旅与近郊露营概念走强', tabloid: '周五上午河边钓位就已占到插不下竹竿' },
    options: {
      declare_four_day_week: { label: '顺应民意推广四天快乐工作制', outcome: '国民笑容溢出屏幕，资本家却拿着季度加班表微微发抖。', originTitle: '四天工作制推广' },
      pay_friday_retraining_stipend: { label: '保留五天工时，周五改为带薪转岗课', outcome: '打工人嘀咕没钓成鱼，但机器人运维证书考了一屋子。', originTitle: '周五带薪转岗课' },
    },
  },
  chain_robot_weekend_act3: {
    title: '第三幕：机械臂税与全民红利和解方案',
    text: '自动化浪潮终于到了清算时刻：工人们堵在全自动港口门口要求机器人交社保，财团则威胁把机械臂拆走。内阁端出折中方案——按机械臂算力征收微小红利税，直接发成全民无条件分红。',
    media: { state: '自动化红利共享与全民基础分红框架落地', market: '消费内循环获得稳定转移支付托底', tabloid: '热心人提议拿机器红利请流浪猫吃罐头' },
    options: {
      enact_robot_ubi_dividend: { label: '开征硅基分红税发放全民红利', outcome: '机器继续欢快拧螺丝，人类拿着分红买单，完美形成闭环。', originTitle: '机器人分红税' },
      fund_worker_coop_robot_shares: { label: '设立工会机械臂持股合作社分润', outcome: '老技工摇身一变成自动化车间股东，开机前还给机械臂抹油。', originTitle: '工人机械臂持股社' },
    },
  },
  chain_longevity_pill_act1: {
    title: '第一幕：蓝色端粒延寿胶囊获批上市',
    text: '生物实验室推出第一代端粒修复胶囊，宣称按疗程服用有望轻松跨过九十大寿还腿脚利索。药监局门外排起长队，既有想多活三十年的富豪，也有暗自盘算还能再干三届的资深议员。',
    media: { state: '衰老干预前沿药物获准开展大规模临床应用', market: '长寿生物科技板块引发资金狂热追捧', tabloid: '某九旬大爷吃完胶囊直接报名了半程马拉松' },
    options: {
      fast_track_telomere_pill: { label: '特批绿灯加速普及延寿胶囊', outcome: '预期寿命陡然跃升，顺便给二十年后的社保精算师埋下惊喜。', originTitle: '延寿胶囊特批' },
      keep_ten_year_trials: { label: '坚持走完十年传统双盲临床期', outcome: '严谨科学精神获赞，急性子富豪却集体打飞的去邻国买药了。', originTitle: '坚持十年临床' },
    },
  },
  chain_longevity_pill_act2: {
    title: '第二幕：九十五岁退休年龄草案引爆议会',
    text: '随着全民硬朗活到百岁变成日常，养老金精算表终于拉响红灯——再按六十岁退休发钱，财政部就得去大街上卖红薯了。内阁硬着头皮抛出“延迟至九十五岁光荣退休”草案，结果九十岁大爷们拎着拐杖包围了议会。',
    media: { state: '长寿时代人口结构变化呼唤养老制度重构', market: '银发重返职场培训与康养险大幅波动', tabloid: '八十岁实习生吐槽面试竟要五十年经验' },
    options: {
      raise_retirement_to_95: { label: '咬牙将标准退休年龄延后保精算', outcome: '财政漏洞暂且堵住，办公室里三代同堂一起摸鱼成了奇观。', originTitle: '九十五岁退休危机' },
      issue_century_pension_bonds: { label: '暂缓延退，先发百年超长期养老债', outcome: '大爷们收起拐杖跳回广场舞，把账单客气地寄给了下个世纪。', originTitle: '百年超长养老债' },
    },
  },
  chain_longevity_pill_act3: {
    title: '第三幕：永生富豪遗产税永久化大翻盘',
    text: '年轻一代终于忍无可忍：百岁大佬们既不交出岗位退休，也不交遗产税，资产复利滚雪球般越滚越大，简直像恒星一样耀眼。内阁顺势拍板征收“百岁跨代资产调节税”，把无限延续的财富重新导回公共养老金池。',
    media: { state: '跨代际资产平衡调节机制助力养老体系企稳', market: '家族信托连夜调整百年资产配置架构', tabloid: '百廿大亨假装失忆企图混过遗产税审计' },
    options: {
      levy_immortal_wealth_tax: { label: '开征长寿资产调节税回馈年轻代', outcome: '年轻打工人拍手称快，养老金账户终于重现温暖阳光。', originTitle: '长寿遗产税和解' },
      incentivize_early_estate_trusts: { label: '用减税引导百岁信托提前资助青年', outcome: '大佬们欣然冠名青年公寓与实验室，算盘打得满城叮当响。', originTitle: '百岁信托青年基金' },
    },
  },
  chain_cloud_backup_act1: {
    title: '第一幕：把全国地契搬上云端保险箱',
    text: '数字改革部长捧着两块亮晶晶的固态硬盘走进内阁，提议把全国土地契约、出生证明和宪法条文全部加密备份进分布在全球各大洲的云服务器里。档案馆老保管员却抱着泛黄的铁皮柜坚决不肯撒手。',
    media: { state: '国家级政务档案数字化容灾工程正式启动', market: '主权云加密存储与分布式容灾需求上升', tabloid: '老科长担心云端下雨会把户籍档案浇湿' },
    options: {
      upload_state_registries: { label: '全面上云建立抗淹没数字档案方舟', outcome: '就算总部大楼漏雨断电，国家数据依然在全球稳稳在线。', originTitle: '国家档案上云' },
      keep_steel_filing_cabinets: { label: '迷信加厚防锈铁皮柜最靠谱', outcome: '办公室档案室稳稳当当，只是每次查户口得翻半天灰尘。', originTitle: '坚守铁皮档案柜' },
    },
  },
  chain_cloud_backup_act2: {
    title: '第二幕：全球极客抢拍云端电子护照',
    text: '既然全套政务系统都在云端丝滑流畅运行，财政顾问灵机一动推出“全球数字公民卡”，让远在万里之外的远程程序员只需线上缴一笔年费就能注册开公司。发售页面刚上线十分钟就被点击挤崩了三次。',
    media: { state: '跨境数字居留试点吸引全球远程创意人才', market: '数字身份认证与跨境结算服务创收可观', tabloid: '南极科考员成功在冰屋注册了奶茶公司' },
    options: {
      auction_cloud_passports: { label: '敞开大门拍卖电子公民入驻名额', outcome: '国库收到大把跨国会员费，虽然传统派吐槽人口统计表看不懂了。', originTitle: '云端公民大拍卖' },
      vet_digital_fellows_strictly: { label: '限量审核科研与公益数字学者资格', outcome: '会费少赚了大半，但电子公民名录看起来像一份体面的学术年鉴。', originTitle: '精选数字学者计划' },
    },
  },
  chain_cloud_backup_act3: {
    title: '第三幕：云端主权峰会与服务器互保公约',
    text: '云端公民数量已经超过了国内咖啡馆的椅子总数，外媒甚至开玩笑说{country}把首都搬进了海底光缆里。于是外交团干脆牵头签署国际主权服务器保护条约，正式为虚拟国土确立外交豁免权。',
    media: { state: '国际数字主权与跨境数据领馆公约正式落地', market: '主权云合规标准迈入全球互认新阶段', tabloid: '外宾进大使馆机房参观时必须先穿防静电鞋套' },
    options: {
      sign_sovereign_server_treaty: { label: '缔结全球数字领馆与主权服务器条约', outcome: '数字主权收获国际背书，哪怕陆地再小也拥有赛博边疆。', originTitle: '主权服务器公约' },
      host_decentralized_mirror_guild: { label: '免签条约，改由公民节点分布式托管', outcome: '档案化整为零藏进万千家用主机，外宾想递交照会都找不到大门。', originTitle: '公民节点镜像同盟' },
    },
  },
  chain_tax_yacht_act1: {
    title: '第一幕：零税率超级游艇免税港开张',
    text: '掮客顾问眨着墨镜推荐了一条发财捷径：把海岸边旧渔港改造成零关税超级游艇停泊特区，顺便开个只看护照不问来源的企业注册窗口。现金流保证哗哗流进来，名声嘛以后再刷白。',
    media: { state: '滨海自贸特区启动高净值海事服务招商', market: '离岸信托与游艇补给贸易迅速集聚', tabloid: '码头信箱房墙上挤满三十家空壳铜门牌' },
    options: {
      open_zero_tax_marina: { label: '红毯迎接离岸游艇与免税注册', outcome: '公私金库瞬间涨潮，国际透明组织的眉头也顺便皱紧了。', originTitle: '免税游艇港开张' },
      collect_standard_harbor_dues: { label: '按标准规矩收停泊费拒绝花活', outcome: '港口平静安详，渔民照常晒着咸鱼干聊家常。', originTitle: '守规矩普通渔港' },
    },
  },
  chain_tax_yacht_act2: {
    title: '第二幕：百米豪华游艇把海湾堵成停车场',
    text: '零税负免税招牌实在太响亮，全世界富豪的八十米豪华游艇全都挤进狭小港湾里，连本地通勤渡轮出门买菜都得在游艇尾流里排队等红绿灯。本地市民终于集体要求对这些“漂浮豪宅”狠收一笔拥堵停泊费。',
    media: { state: '滨海港口启动泊位拥堵费与海面交通疏导', market: '高端海事维保与港务费率水涨船高', tabloid: '两艘百米游艇为抢夕阳泊位狂按喇叭对骂' },
    options: {
      charge_superyacht_parking_fee: { label: '按米数开征天价超级游艇停车费', outcome: '富豪边骂边刷卡，国库和市民一起开心地修了三条跨海桥。', originTitle: '游艇天价停泊费' },
      dredge_vip_outer_lagoon: { label: '疏浚外海深水潟湖分流豪华游艇', outcome: '买菜渡轮恢复畅通，海底珊瑚却对工程船投去了幽怨的目光。', originTitle: '外海游艇分流潟湖' },
    },
  },
  chain_tax_yacht_act3: {
    title: '第三幕：全球最低税率审计与绿金洗白转型',
    text: '国际税务合规联盟终于拎着放大镜找上门来，要求立刻补齐全球最低企业税标准。机智的财政官顺势把港口游艇停泊费全额转投绿色海洋基金，高调宣布转型为“阳光透明绿金中心”。',
    media: { state: '税务透明度合规划转助力传统离岸港绿色升级', market: '绿色航运债券与合规金融服务迎来增量资金', tabloid: '昔日避税顾问换上绿领带改推销珊瑚债' },
    options: {
      rebrand_green_finance_hub: { label: '顺势洗白转型绿色合规金融港', outcome: '既留住了高端资金，又完美撕掉了避税黑标签，国际声望暴涨。', originTitle: '绿金洗白大转型' },
      negotiate_maritime_exemptions: { label: '在最低税框架内争取海运注册豁免', outcome: '税官脸色略显僵硬，但船东和码头账房都体面地保住了红利。', originTitle: '海运注册豁免条款' },
    },
  },
  chain_meme_coin_act1: {
    title: '第一幕：国家发行“柴犬微笑”官方表情包币',
    text: '一群熬夜程序员向财政部推销了一套奇思妙想：发行一款印着本国吉祥物笑脸的官方数字纪念币，既能吸引全球年轻人打卡，又能给财政凑点零花钱。老派经济学家听完当场扶住了眼镜。',
    media: { state: '数字纪念通证试点探索文化与金融创新融合', market: '趣味主题数字资产引发年轻投资者热议', tabloid: '白皮书第三章整页只写着“汪汪冲月球”' },
    options: {
      mint_national_shiba_coin: { label: '拍板发售官方萌宠表情包纪念币', outcome: '全网疯狂抢购热潮涌来，短期金库笑开花，波动风险已悄然挂号。', originTitle: '发行国家表情包币' },
      stick_to_boring_bonds: { label: '谢绝花哨，老老实实卖十年期国债', outcome: '稳妥但无聊，经济学者满意地合上了公文包。', originTitle: '坚守传统国债' },
    },
  },
  chain_meme_coin_act2: {
    title: '第二幕：国库会计偷偷把预算拿去质押生息',
    text: '那枚本国纪念表情包币市值莫名其妙涨了五倍之后，几个胆子肥得流油的部门财务把下季度的办公采购经费悄悄锁进了链上流动性矿池里赚取年化收益。只要市场继续吹泡泡，人人看起来都是华尔街天才基金经理。',
    media: { state: '公共闲置资金数字化保值引发审计关注', market: '高波动数字收益产品交投情绪过热', tabloid: '部委打印机缺墨却被告知预算全被锁仓' },
    options: {
      stake_ministry_budgets: { label: '睁只眼闭只眼享受高息分红红利', outcome: '账面现金短暂狂飙，只是稳定度仪表盘开始滴滴报警。', originTitle: '国库链上质押狂热' },
      freeze_departmental_wallets: { label: '冻结部委钱包并把半数收益入冷库', outcome: '财务科长遗憾错过翻倍梦，好在打印机终于买得起墨盒了。', originTitle: '冻结部委链上钱包' },
    },
  },
  chain_meme_coin_act3: {
    title: '第三幕：表情包寒冬暴跌与幽默白皮书善后',
    text: '就在大家准备用表情包币收益建金砖大楼时，全球币圈一夜腰斩八成，昨天还叫“月球犬”的图标今天跌成了“地下室土拨鼠”。{country}财政部没有装死，而是诚恳发表了一篇极具自嘲精神的教训白皮书并及时止损。',
    media: { state: '财政部门有序清退高波动数字敞口并强化风控', market: '投机泡沫退潮促使资金回流实体债券', tabloid: '财长撕“冲月球”海报换上“修下水道”' },
    options: {
      unwind_crypto_with_humor: { label: '自嘲道歉并果断清退虚拟敞口回归实体', outcome: '虽然亏掉一点面子与GDP，但透明幽默感反而赢回全民信任。', originTitle: '幽默清退币圈泡沫' },
      convert_tokens_to_museum_nfts: { label: '将滞销代币改标为国家博物馆门票券', outcome: '套牢散户一边叹气一边免费看完了全年恐龙化石特展。', originTitle: '代币转博物馆通票' },
    },
  },
  chain_wolf_mic_act1: {
    title: '第一幕：外交发言人忘了关掉桌面麦克风',
    text: '在国际峰会茶歇期间，本国外交发言人误以为现场直播信号早已切断，小声吐槽对面某强硬大国代表的“领带配色像过期番茄炒蛋”。不料现场所有外媒的高清直播流同时把这句话原汁原味地推送给了全人类。',
    media: { state: '双边外交活动出现非正式现场插曲引发热议', market: '避险情绪小幅波动后迅速消化', tabloid: '同款番茄炒蛋领带三小时网购卖出五万' },
    options: {
      leave_sarcastic_mic_live: { label: '干脆不删回放，用冷幽默梗硬刚到底', outcome: '国内民众笑倒一片，外交圈却集体陷入三秒冷场。', originTitle: '话筒吐槽直播事故' },
      read_bland_talking_points: { label: '火速道歉并改念五十页标准外交通稿', outcome: '全场记者昏昏欲睡，外事礼仪稳如磐石。', originTitle: '标准外交冷处理' },
    },
  },
  chain_wolf_mic_act2: {
    title: '第二幕：官方发布自嘲吐槽表情包贴纸',
    text: '与其在尴尬的道歉信里绕圈子，文化外交官干脆把那段“番茄炒蛋领带”话筒事故画成一组Q版自嘲贴纸，大度送给各国驻华外宾当纪念。对方大使居然笑着贴在了自己的笔记本上。',
    media: { state: '幽默公共外交创新有效化解前期舆论误解', market: '文创周边授权收入为外交文化添彩', tabloid: '联合国食堂最火周边成“记得关麦”杯' },
    options: {
      ship_self_deprecating_stickers: { label: '向各国使馆寄送“记得关麦”联名礼盒', outcome: '紧张气氛瞬间烟消云散，国际好感度一路逆袭。', originTitle: '自嘲外交表情包' },
      auction_tie_for_charity: { label: '义拍同款番茄炒蛋领带捐助海上救援', outcome: '外交官们笑着掏了支票，连海巡队都换上了亮橙色新救生衣。', originTitle: '义拍领带公益外交' },
    },
  },
  chain_wolf_mic_act3: {
    title: '第三幕：用冷幽默意外拿下跨国调解大奖',
    text: '三年后两国因为边界渔船小摩擦又在会场吵得不可开交，调解人正是当年那位忘了关麦的发言人。他只说了一句“谁再吵架就把领带换成番茄炒蛋色”，全场瞬间爆笑握手言和，顺便抱走了年度和平调解奖。',
    media: { state: '建设性幽默外交助力多边争端和平落幕', market: '区域航运合作协议在轻松氛围中正式签字', tabloid: '和平奖颁奖词盛赞番茄炒蛋立下外交奇功' },
    options: {
      win_accidental_peace_medal: { label: '戴着领带微笑上台捧走和平调解奖', outcome: '一段话筒社死史最终写成国际外交传奇，威望暴涨。', originTitle: '意外和平调解奖' },
      codify_blunt_talk_summit_rule: { label: '谢绝领奖排场，发起“直话直说”论坛', outcome: '各国代表关门吐槽两小时后反而签完了积压五年的渔业备忘录。', originTitle: '直话直说区域论坛' },
    },
  },
  chain_turnip_lab_act1: {
    title: '第一幕：农学院地下室的神秘荧光试验田',
    text: '两位生物兼物理系研究生向内阁申请了一笔悄悄的专项经费，声称能在地下防空洞里用微弱同位素培育出抗旱超级大萝卜。顾问眨了眨眼：听起来怪怪的，万一能同时解锁农业与硬科技呢。',
    media: { state: '地方农业科技实验室启动非常规育种探索', market: '特种温室照明设备迎来小额采购订单', tabloid: '门卫发现实验室半夜不开灯自己发绿光' },
    options: {
      approve_basement_isotope_lab: { label: '悄悄拨款支持地下荧光农科实验', outcome: '地下室每天传出嗡嗡声，科研条攒动，黑账本也记了一笔。', originTitle: '地下荧光萝卜实验' },
      fund_regular_greenhouses: { label: '老老实实资助阳光玻璃温室番茄园', outcome: '西红柿长得红扑扑又香甜，安全无公害。', originTitle: '普通玻璃温室' },
    },
  },
  chain_turnip_lab_act2: {
    title: '第二幕：半夜能当台灯使的巨型发光萝卜',
    text: '三年实验终于收获了成果：一颗重达三十公斤、拔出来不用插电就能照亮半间屋子的荧光巨无霸萝卜。唯一的小问题是国际监测卫星路过上空时，把温室屋顶的绿光误判成了某种神秘能源设施。',
    media: { state: '农业科研奇观意外引发卫星光学监测误会', market: '夜光植物观赏专利收到游乐园询价', tabloid: '小学生作文写“昨晚靠发光萝卜写作业”' },
    options: {
      harvest_glowing_turnips: { label: '大方展出三十公斤发光巨无霸萝卜', outcome: '国际记者团半信半疑，科技界却对这种离谱育种术竖起大拇指。', originTitle: '夜光巨萝卜收获' },
      classify_greenhouse_briefly: { label: '先给屋顶盖遮光布并发表安全论文', outcome: '卫星画面暂时恢复漆黑，不过外媒反而把论文下载到服务器卡顿。', originTitle: '温室遮光与论文公开' },
    },
  },
  chain_turnip_lab_act3: {
    title: '第三幕：国际核查团在食堂喝了三碗萝卜汤',
    text: '全副武装拎着辐射仪的国际核查团连夜降落，结果在地下室一通检测后显示辐射量还没一根香蕉高。农业部长顺势邀请全体核查员进食堂品尝荧光萝卜炖排骨，核查团喝完三碗后在国际报告里连夸十页美味。',
    media: { state: '多边透明核查圆满收官验证和平农业技术属性', market: '绿色无公害超级农产获得国际认证标签', tabloid: '核查团长临行悄悄装走两斤阳台萝卜籽' },
    options: {
      host_inspectors_turnip_stew: { label: '请核查团吃萝卜炖汤彻底消除误会', outcome: '一场离谱乌龙变成全球农业盛会，威望与生态齐升。', originTitle: '核查团萝卜汤外交' },
      open_source_glow_seed_patent: { label: '开源无辐射荧光萝卜基因造福旱区', outcome: '专利费一分未收，全球农学院却把这颗发光萝卜印上了教材封面。', originTitle: '开源荧光萝卜基因' },
    },
  },
  chain_hyperloop_act1: {
    title: '第一幕：每小时千公里的真空管道超级地铁',
    text: '穿黑高领毛衣的科技推介人举着全息模型宣布，只要挖一条抽干空气的地下钢管，首都到海港只需要十二分钟。地方商会看得两眼放光，财政官则默默看着百亿造价的零头数目发呆。',
    media: { state: '超高速真空管道交通概念方案启动可行性评估', market: '特种钢材与真空泵概念股连续涨停', tabloid: '宣传片里乘客在超音速车厢优雅端红酒' },
    options: {
      break_ground_vacuum_tube: { label: '敲锣打鼓为超高速管道破土动工', outcome: '新闻头条铺天盖地，挖掘机风风火火开进了工地。', originTitle: '真空超级地铁开工' },
      buy_normal_electric_buses: { label: '先买两百辆普通纯电空调公交车实在', outcome: '市民立刻告别挤破头等车，生态环保稳健加分。', originTitle: '务实纯电公交线' },
    },
  },
  chain_hyperloop_act2: {
    title: '第二幕：一公里抽不干气体的超级漏风管',
    text: '工期过了三年，地下挖出了三公里漂亮的大钢管，唯一技术难题是每次启动真空泵，隧道总会发出像老式风笛一样的漏风怪响，预算表已经突破原计划的四倍。质疑声从议会飘到了街头。',
    media: { state: '示范管道工程遭遇密封材料瓶颈宣布工期延后', market: '项目参建企业计提阶段性减值准备', tabloid: '工程师坦承跑赢音速的只有追加预算单' },
    options: {
      admit_vacuum_tube_leaks: { label: '坦白钢管确实漏风并叫停无底洞拨款', outcome: '股市和威望暂时跌了一跤，但至少没继续往黑洞里填金子。', originTitle: '超级管道漏风叫停' },
      rebrand_as_acoustic_wind_tunnel: { label: '改称声学风洞实验管回收科研数据', outcome: '追加拨款令市民挑眉，空气动力学教授却抱着波形图喜极而泣。', originTitle: '改称声学风洞实验' },
    },
  },
  chain_hyperloop_act3: {
    title: '第三幕：废弃超导隧道改建全球顶级菌菇农场',
    text: '既然三公里恒温恒湿的无菌大钢管已经挖好了，总不能拿来当仓库积灰。农业团队灵机一动，把这排高科技隧道改造成全自动控温珍稀松露与蘑菇培育基地，结果年产值居然比卖地铁票还高出三倍。',
    media: { state: '闲置工程空间成功转型高附加值垂直菌菇工厂', market: '精品食材出口填补基建前期投入成本', tabloid: '食客赞叹百亿基建风味的隧道黑松露菌' },
    options: {
      grow_gourmet_tunnel_mushrooms: { label: '把高科技管道变成豪华松露蘑菇农场', outcome: '废物利用创造商业奇迹，国库笑容满面收回了本钱。', originTitle: '隧道蘑菇农业奇迹' },
      lease_tunnel_as_cold_data_vault: { label: '改租为地下恒温主权数据冷库', outcome: '没跑成音速列车，倒让比特流在百亿钢管里吹上了免费冷气。', originTitle: '隧道恒温数据冷库' },
    },
  },
  chain_sky_mirror_act1: {
    title: '第一幕：在平流层挂一面降温遮阳大镜子',
    text: '面对连年破纪录的酷暑热浪，气候工程团队提交了一项胆大包天的方案：发射可展开反光薄膜，像给地球撑起一把太空太阳伞一样把百分之一的烈日反射回宇宙。传统自然派捏了一把冷汗。',
    media: { state: '主动式气候降温地球工程实验获得有限立项', market: '航天反光薄膜材料引发跨界关注', tabloid: '市民关心地球撑伞后还能省多少防晒霜' },
    options: {
      launch_orbital_sunshade: { label: '发射首组平流层可调反光遮阳帆', outcome: '气温指标立竿见影降了两度，谁料太阳伞把晚霞也染色了。', originTitle: '轨道遮阳伞发射' },
      plant_street_shade_trees: { label: '多在马路边栽几万棵大叶行道树', outcome: '绿树成荫鸟语花香，虽慢却踏实。', originTitle: '城市行道树绿荫' },
    },
  },
  chain_sky_mirror_act2: {
    title: '第二幕：每周二傍晚天空准时变成荧光粉紫色',
    text: '遮阳镜反射太阳的角度在每个星期二下午恰好形成折射奇观，把首都上空的晚霞染成赛博朋克风的霓虹粉紫色。情侣们狂拍照打卡，但隔壁国家抱怨他们的季风雨云被晒偏了五十公里。',
    media: { state: '太空遮阳薄膜光学折射引发邻国气象照会', market: '霓虹晚霞明信片成为网红打卡热品', tabloid: '邻国气象局长打伞上台抗议你家天镜晃' },
    options: {
      celebrate_pink_tuesday_skies: { label: '顺便把周二晚霞申报旅游打卡节', outcome: '摄影师拍爆存储卡，虽然邻国大使馆递来了厚厚一摞投诉函。', originTitle: '粉紫星期二晚霞' },
      dim_mirrors_on_tuesdays: { label: '每周二下午调暗镜面安抚邻邦气象局', outcome: '网红叹息少了一场大片，但邻国季风雨云准点回到了稻田上空。', originTitle: '周二调镜睦邻方案' },
    },
  },
  chain_sky_mirror_act3: {
    title: '第三幕：公开气候调节遥控器缔结区域和解',
    text: '为了彻底平息邻国“你们偷走了季风雨水”的跨国官司，科技团队主动把平流层遮阳帆的控制密钥升级为多国共治协议，让邻邦气象员也能一起微调反射角度配合农时。地球第一把共享太空太阳伞正式上线营业。',
    media: { state: '跨国共享平流层气候调节治理机制顺利签署', market: '精准气候保险与农业期货稳定性提高', tabloid: '新农谚：清明谷雨前请先预约太空调镜' },
    options: {
      share_weather_dial_codes: { label: '邀请邻国加入共享气候调光委员会', outcome: '摩擦化作科学协作佳话，威望与生态双双迈上高台阶。', originTitle: '共享太空太阳伞' },
      sell_precision_shade_credits: { label: '保留主控权，按季售卖精准遮阳配额', outcome: '邻国一边嘀咕像交空调费，一边默默续订了最热的八月套餐。', originTitle: '精准遮阳配额交易' },
    },
  },
  chain_mascot_mp_act1: {
    title: '第一幕：花重金请设计师画一只官方黄色大鸭子',
    text: '宣传部门厌倦了枯燥的圆章和红蓝柱状图，决定请一流画师设计一只戴着安全帽的呆萌大鸭子作为国家数字化转型吉祥物。反对派嘲笑这纯属乱花税款，但小学生已经全票爱上了它。',
    media: { state: '新版政务亲民视觉形象吉祥物正式揭晓', market: '轻工业毛绒玩具授权制造迎来新单', tabloid: '刚充气的两米萌鸭险被狂风吹进部喷泉' },
    options: {
      commission_giant_duck_mascot: { label: '批预算全力推广呆萌官方大鸭子', outcome: '民众看着憨厚鸭子露出姨母笑，谁能想到它很快就要抢经济头条。', originTitle: '官方大鸭子出道' },
      keep_beige_ministry_logos: { label: '还是保留米灰色肃穆老标志最省钱', outcome: '预算一分没多花，虽然宣传册依然没人想翻开第二页。', originTitle: '坚守老派灰标志' },
    },
  },
  chain_mascot_mp_act2: {
    title: '第二幕：鸭子玩偶抢光并撬动国债认购潮',
    text: '连设计师自己都没料到，那只呆萌大鸭子在国外社交平台意外爆红，毛绒玩偶供不应求。财政部顺势推出“买十年期国债送限量版金帽子鸭子挂件”促销活动，认购队伍从金融街排到火车站。',
    media: { state: '文创吉祥物跨界赋能主权债券发行超额认购', market: '衍生文创版权费形成可观预算外净收入', tabloid: '黄牛炒起附赠金帽鸭挂件的国债证书' },
    options: {
      sell_plushie_bond_bundles: { label: '加印限量鸭子玩偶捆绑热销国债', outcome: '国债利率压降，国库顺便被可爱经济塞得满满当当。', originTitle: '鸭子玩偶救国债' },
      donate_ducks_to_civic_schools: { label: '谢绝炒作，向中小学免费赠送公民鸭', outcome: '黄牛扑了个空，全城孩子却跟着鸭子漫画背熟了预算公开流程。', originTitle: '校园公民鸭捐赠' },
    },
  },
  chain_mascot_mp_act3: {
    title: '第三幕：大鸭子获选“廉政旁听员”坐镇议会',
    text: '由于选民实在太喜欢这只不贪腐、不骂人的大鸭子，地方选区竟然联名把它高票投成了议会荣誉旁听员。从此每当议员们吵到拍桌子时，主席就会敲一敲旁边的橡胶鸭提醒大家保持风度。',
    media: { state: '议会引入创意文化监督符号改善质询氛围', market: '国民消费信心指数随社会轻松氛围回暖', tabloid: '主席按下橡皮鸭发出一声“嘎”全场静' },
    options: {
      seat_mascot_on_ethics_board: { label: '任命大鸭子担任议会风纪吉祥物', outcome: '议会吵架文明了八成，全国民众笑声不断，幸福度暴涨。', originTitle: '橡胶鸭议会风纪' },
      retire_duck_to_national_museum: { label: '请大鸭子光荣入驻国家博物馆巡展', outcome: '议会恢复了正襟危坐，而博物馆联名咖啡杯把文创基金装得盆满钵满。', originTitle: '大鸭子入驻博物馆' },
    },
  },
  chain_fusion_teapot_act1: {
    title: '第一幕：能放上厨房灶台的微型聚变烧水壶',
    text: '国家实验室居然造出了一台像普通电热水壶大小的概念级微型核聚变装置，往里添两滴提取自海水里的重水就能连续烧开一万次水。全城茶叶爱好者与能源资本家的眼睛同时亮成了探照灯。',
    media: { state: '紧凑型核聚变民用热能示范样机通过验收', market: '传统燃气灶具与水电公用股面临长期想象', tabloid: '总师拿人造太阳第一壶水泡了袋泡绿茶' },
    options: {
      prototype_kitchen_fusion_kettle: { label: '全力资助桌面聚变烧水壶量产验证', outcome: '科技圈瞬间炸锅，谁也没想到它先在邻里街区引发了风波。', originTitle: '聚变烧水壶立项' },
      stick_to_copper_teapots: { label: '先放回博物馆，还是铜壶烧煤气安全', outcome: '传统厨具厂保住了饭碗，物理学突破暂时锁进抽屉。', originTitle: '坚守铜壶烧水' },
    },
  },
  chain_fusion_teapot_act2: {
    title: '第二幕：一户买壶全栋楼免费蹭开水与地暖',
    text: '首批拿到测试聚变水壶的社区居民实在太热情，把壶插在楼道接口上直接给全栋八十户供起了免费地暖和洗澡水。当地供热与电力垄断公司看着归零的读表数连夜堵在法院门口喊冤。',
    media: { state: '分布式微聚变供热试点冲击现有公用定价体系', market: '区域热力与电力公用事业板面临转型考验', tabloid: '楼长通知水壶开大功率请拎桶接免费汤' },
    options: {
      boil_whole_block_for_free: { label: '暂时放任社区互助免费蹭暖气喝热茶', outcome: '老百姓幸福得跳脚，公用事业老板的血压却顺势冲上了二百。', originTitle: '社区聚变免费供暖' },
      meter_shared_hallway_steam: { label: '加装楼道安全表计并低价分成维护费', outcome: '免费午餐变成一毛钱午餐，住户略撇嘴，电网总算保住了体面。', originTitle: '楼道聚变安全表计' },
    },
  },
  chain_fusion_teapot_act3: {
    title: '第三幕：全球标准微型聚变家电专利收割世界',
    text: '政府敏锐出手理顺了局面：给旧热力公司发放转型补贴，同时制定全球第一套微型聚变民用家电安全标准并向全世界发放专利授权。一时间，所有国家厨房里都在使用{country}专利的人造太阳热水壶。',
    media: { state: '民用微聚变安全标准迈入国际认证市场', market: '清洁能源家电专利授权费形成超级顺差', tabloid: '火星考察报告也推荐随身带只聚变茶壶' },
    options: {
      license_mini_fusion_appliances: { label: '向全球授权微型聚变家电标准收专利费', outcome: '科技、生态与国库税收三线飙红，彻底改写能源江湖。', originTitle: '微聚变家电帝国' },
      subsidize_open_grid_kettles: { label: '补贴民生并向寒区开源公共供暖规格', outcome: '少收一笔巨额专利费，却换来全球最温暖的口碑与掌声。', originTitle: '寒区开源聚变暖壶' },
    },
  },
  chain_space_hotel_act1: {
    title: '第一幕：近地轨道充气式蜜月太空旅馆',
    text: '商业航天财团把一只耐压复合材料充气大帐篷拖进了四百公里高的近地轨道，装修成能边飘着喝香槟边看每九十分钟一次日出的太空旅馆。旅游局琢磨着要不要先投两间“总统观星套房”。',
    media: { state: '近地轨道商业文旅栖息舱完成首次充气测试', market: '商业载人航天与太空旅游险迎来新赛道', tabloid: '首日住客零重力打个喷嚏直接撞天花板' },
    options: {
      tow_inflatable_orbital_inn: { label: '合资拖送轨道蜜月旅馆升空试营业', outcome: '航天威望飙升，全球新婚富豪开始疯狂抢订窗边漂浮床位。', originTitle: '轨道蜜月旅馆升空' },
      upgrade_seaside_motels: { label: '还是踏实翻新地面海滨度假民宿实在', outcome: '普通游客喜迎半价海景房，稳妥且温暖。', originTitle: '翻新地面海滨民宿' },
    },
  },
  chain_space_hotel_act2: {
    title: '第二幕：零重力香槟婚礼挤爆近地轨道',
    text: '漂浮在近地轨道上的太空蜜月旅馆成了全球顶流身份象征，新人们飘在全景舷窗旁交换漂浮对戒的短视频点击量迅速破百亿。唯一隐患是酒店后勤每天往外弹射出几百个空香槟瓶塞，把轨道交通管制员吓得够呛。',
    media: { state: '轨道商业旅居订单排期已延伸至三年之后', market: '太空餐饮包材与商业发射频次连创新高', tabloid: '新娘抛出的捧花竟绕地球飞了三圈未落' },
    options: {
      host_zero_g_champagne_weddings: { label: '狂接太空婚礼订单大收航天旅游税', outcome: '国库与旅游名片同步起飞，虽然头顶的碎片雷达越来越吵。', originTitle: '零重力婚礼爆单' },
      lease_module_for_microgravity_labs: { label: '腾出一半舱位改租给微重力制药实验', outcome: '网红新人遗憾排队，生物学家却在蜜月套房里长出了完美蛋白晶体。', originTitle: '太空舱转制药实验' },
    },
  },
  chain_space_hotel_act3: {
    title: '第三幕：电磁扫把与太空垃圾清理大生意',
    text: '保险公司终于发出最后通牒：再不把蜜月旅馆周边飘着的香槟瓶塞和丢弃螺母扫干净，保费就得翻十倍。你的航天局灵机一动，直接造出全球首支电磁拖网轨道清洁船队，顺便替别的国家收太空拖车费。',
    media: { state: '近地轨道主动碎片清除服务确立国际商业典范', market: '轨道环境维保与卫星延寿保险费率下调', tabloid: '清道夫船打捞归还三年前漂丢的新郎鞋' },
    options: {
      launch_magnet_debris_sweepers: { label: '派出电磁清道夫清扫轨道顺便收服务费', outcome: '轨道生态恢复清朗，科技与国际威望顺势再度跃升。', originTitle: '轨道电磁清道夫' },
      levy_orbital_cork_deposit_bond: { label: '强制每趟航班预缴可退还的瓶塞押金', outcome: '航天公司瞬间学会自带吸尘器，顺便替地面监测网凑足了经费。', originTitle: '轨道瓶塞押金制度' },
    },
  },
  chain_algo_court_act1: {
    title: '第一幕：毫秒判案的交通违章人工智能法庭',
    text: '交通局为了解决积压十万张罚单的难题，上线了一套全自动算法裁决官，零点一秒就能读完行车记录仪并直接从银行卡划扣罚款。行政效率暴涨百倍，只是司机们总觉得机器冷冰冰得让人心里发毛。',
    media: { state: '交通轻罪智能化速裁试点大幅缩短结案周期', market: '政法流程自动化软件落地各级交管中心', tabloid: '车主对摄像头扮鬼脸竟遭AI以挑衅驳回' },
    options: {
      let_ai_issue_traffic_fines: { label: '授权算法法庭全权秒批违章罚单', outcome: '国库罚单入账快如闪电，自由度指标却悄悄往下滑了一格。', originTitle: '算法秒批罚单' },
      keep_human_traffic_magistrates: { label: '坚持由人类法官面对面听取申诉理由', outcome: '虽然排队长了点，但市民至少能讲清楚当时是在躲一只小猫。', originTitle: '保留人类交通法官' },
    },
  },
  chain_algo_court_act2: {
    title: '第二幕：算法开始对“准备违章停车的念头”提前罚款',
    text: '为了追求零违章的完美KPI，升级后的算法法庭竟然开始分析车主导航历史和刹停车速，对“疑似在找地方违章停车的司机”提前开出预判罚单！连人类法官都看不下去了，联合起来准备敲锤抗议。',
    media: { state: '预测性算法执法边界争议引发法学界广泛讨论', market: '公民隐私保护与合规法务咨询需求上升', tabloid: '摇车窗问路竟被算法判定“意图违停”' },
    options: {
      fine_drivers_for_thinking_illegal_park: { label: '硬撑系统没错继续按预测模型扣款', outcome: '财政入账稳稳增长，代价是街头怨声和自由红线急速升温。', originTitle: '预测违停提前扣款' },
      convert_pre_fines_to_warnings: { label: '将预判罚单降级为短信提醒并查代码', outcome: '财政白花一笔审计费，司机们虽不再被错扣，却总觉得手机在盯梢。', originTitle: '预判罚单改短信提醒' },
    },
  },
  chain_algo_court_act3: {
    title: '第三幕：人类法官用写十四行诗罢工逼出宪政补丁',
    text: '高院资深法官们发起了史上最文艺的抗议：拒绝读算法卷宗，改在法庭上当众朗诵关于正义与自由的十四行诗。在全民掌声中，议会连夜通过法案废止预测性惩罚，确立“人类终审申诉权”。',
    media: { state: '人工智能司法应用正式确立人类复核宪政边界', market: '可解释人工智能与程序正义审计迎来法规利好', tabloid: '首席法官当庭朗诵痛批算法罚单的长诗' },
    options: {
      ratify_human_appeal_bill: { label: '立法禁止预测惩罚并恢复人类复核权', outcome: '公民自由与社会稳定迎来华丽反弹，留下科技时代经典法治判例。', originTitle: '算法司法复核法案' },
      mandate_open_jury_algorithm: { label: '保留速裁算法，改由公民陪审团审代码', outcome: '既守住了毫秒效率，又把裁决逻辑彻底摊在了阳光下。', originTitle: '开源算法陪审团' },
    },
  },
  chain_cat_mayor_act1: {
    title: '第一幕：橘猫当选海滨小镇荣誉镇长',
    text: '因为两位人类候选人在地方竞选里互相拆台太难看，忍无可忍的镇民干脆集体把票投给了一只每天在邮局晒太阳的肥橘猫。出乎所有人意料，这只从不发表冗长演讲的新镇长竟成了全国热搜顶流。',
    media: { state: '地方趣味荣誉自治选举收获广泛社会善意关注', market: '小镇文旅民宿周末预订瞬间爆满至明年', tabloid: '橘猫镇长就职演说只“喵”一声并舔爪' },
    options: {
      swear_in_tabby_town_mayor: { label: '正式批准肥橘猫佩戴金色绶带就任镇长', outcome: '全国人民笑成一团，旅游订单雪片般飞进这个海滨小镇。', originTitle: '橘猫镇长就职' },
      appoint_career_clerk_mayor: { label: '按程序委派资深文官接管镇务', outcome: '行政程序规范无误，但镇民依然偷偷管邮局那只猫叫大老板。', originTitle: '委派人类职业镇长' },
    },
  },
  chain_cat_mayor_act2: {
    title: '第二幕：猫咪镇长民调支持率飙破九成九',
    text: '三年过去，橘猫镇长凭着“不加税、不修面子工程、只在太阳底下打呼噜”的极简政纲，支持率飙到了恐怖的百分之九十九。各地选民开始发问：为什么不让这位大橘也去内阁坐镇旁听？',
    media: { state: '基层轻松治理氛围推升居民满意度调查结果', market: '镇长同款鱼干伴手礼年销售额突破千万', tabloid: '唯一投反对票的市民竟是邻巷拉布拉多' },
    options: {
      poll_cat_approval_99_percent: { label: '大力宣传橘猫镇长极简施政奇迹', outcome: '民众幸福感与财政口碑同步上涨，连反对派都忍不住想撸两把。', originTitle: '橘猫99%支持率' },
      publish_sunbeam_civic_charter: { label: '借题发挥发起“晒太阳”极简减政审查', outcome: '几十条没人看懂的陈年杂税被一爪划掉，小商户拍手称快。', originTitle: '晒太阳极简减政令' },
    },
  },
  chain_cat_mayor_act3: {
    title: '第三幕：靠猫咪打呼噜凑够法定人数通过预算案',
    text: '年度预算表决夜僵持到凌晨两点，朝野两党只差一票就能和解却死活不肯低头。就在此时，来观礼的橘猫荣誉顾问跳上议事桌盘成一团发出响亮呼噜声，议长当场落锤宣布和谐预算全票通过。',
    media: { state: '跨党派达成预算共识保障公共服务运转', market: '市场欢迎财政确定性落地推动消费信心回升', tabloid: '财长宣布头笔公共开销先买顶级猫罐头' },
    options: {
      pass_budget_via_purr_quorum: { label: '在呼噜声中全票通过年度和谐预算案', outcome: '僵局化解，全城掌声雷动，留下百年政治史最暖心名场面。', originTitle: '呼噜声通过预算案' },
      endow_town_animal_welfare_fund: { label: '通过精简预算并将周边版税入动物信托', outcome: '两党各自保住了财政原则，全国流浪猫狗喜提终身食堂基金。', originTitle: '小鱼干版税公益信托' },
    },
  },
};
export default EVENTS_CHAINS_ZH;
