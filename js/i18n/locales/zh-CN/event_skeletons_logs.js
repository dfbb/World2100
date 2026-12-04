/**
 * Culture ambient log event skeletons (95 keys, zh-CN).
 * Appositive opening clauses place a distinctive culture slot inside the first 10 chars.
 * Era-[1,2,3] entries use era-timeless phrasing; waterfront items stay landlocked-safe.
 */
export const EVENT_SKELETONS_LOGS = {
  clog_dis_typhoon_shutter: {
    title: '暴风前夕五金店胶带售罄',
    text: '{marketHub}五金摊的防风胶带一早被抢空，{country}店主们淡定贴出“米”字窗花迎接过境强风。',
    media: { state: '气象台提示市民提前检查门窗与阳台花盆', market: '五金防风胶带与手电电池销量小幅走高', tabloid: '街角咖啡店把防风胶带贴成了艺术几何图案' },
  },
  clog_dis_drought_lawn: {
    title: '市政草坪换装耐旱石景园',
    text: '{climateStress}过后，{country}多座公园把费水草坪改成碎石与耐旱灌木，园艺队总算能少背两桶水。',
    media: { state: '节水型城市园林改造稳步推进成效显著', market: '耐旱乡土苗木与景观碎石采购温和增长', tabloid: '公园洒水车失业后，爱追水花的小狗略感失落' },
  },
  clog_dis_tsunami_sign: {
    title: '滨水疏散夜光箭头翻新亮相',
    text: '{civicLandmark}通往高地的夜光疏散箭头重新刷漆，{country}水岸夜跑族夸它比路灯还指路。',
    media: { state: '应急管理部门完成水岸避险路线标识更新', market: '夜光市政涂料与应急标牌维护按期落地', tabloid: '迷路游客顺着高地箭头竟意外找到了全城最佳观景台' },
  },
  clog_dis_locust_net: {
    title: '花农给香草摊罩上细密防虫纱',
    text: '{foodRitual}所需的香草嫩叶引来盛夏鸣虫，{country}菜农给菜畦罩起白纱，远看像一排迷你蚊帐。',
    media: { state: '农技部门推广物理防虫网减少田间药剂使用', market: '应季鲜香草价格微调，农用防虫纱走俏', tabloid: '蝉鸣声太大，摊主吆喝被迫自带混响效果' },
  },
  clog_dis_oilspill_bird: {
    title: '洗洁精救鸟志愿课坐无虚席',
    text: '{youthTrend}青年周末涌向水域保护站，认真练习用温水与温和洗剂帮{country}水鸟清理油污羽毛。',
    media: { state: '青年环保志愿服务夯实水域生态应急力量', market: '公益生态培训带动温和环保洗剂品牌关注', tabloid: '教学用塑料鸭子被志愿者擦得锃亮反光' },
  },
  clog_dis_dam_tour: {
    title: '秋日大坝泄洪观景桥限期开放',
    text: '{energySource}配套水库开放秋日工程步道，{country}家庭扶老携幼走上大坝听水利员讲防洪故事。',
    media: { state: '重点水利枢纽举办公众开放日普及防灾知识', market: '周边农家乐与秋游短途车票迎来小高峰', tabloid: '工程师最常回答的问题依然是“水里到底有没有大鱼”' },
  },
  clog_dis_glacier_post: {
    title: '百年雪线对比照登上城市展墙',
    text: '{heritageGuild}翻出一百年前的高山雪线老照片，与{country}今晨实拍并排展出，引得路人驻足良久。',
    media: { state: '气候档案展览呼吁全社会关注高寒生态变化', market: '低碳出游与生态科普图书借阅量走高', tabloid: '有位老人竟在老照片角落认出了祖父当年牵过的骡子' },
  },
  clog_dis_coral_glass: {
    title: '亲水环保防晒霜在驿站卖断货',
    text: '{festival}出游季刚开场，无害配方的生态亲水防晒霜便在{country}旅游小亭卖到补货。',
    media: { state: '绿色文旅倡议推动环保洗护用品成为出游新风尚', market: '生态认证日化与户外用品零售稳步升温', tabloid: '小店老板笑称今年游客涂完防晒脸白得像刚出炉的{foodRitual}' },
  },
  clog_econ_energy_meter: {
    title: '社区智能电表排行榜激起胜负欲',
    text: '{energySource}供电街区试行匿名节电榜单，{country}邻里为争“本月最省电楼栋”纷纷随手关灯。',
    media: { state: '居民错峰节电意识提升助力电网平稳度峰', market: '智能计量表具与节能家电换新需求温和走高', tabloid: '三号楼住户集体去走廊蹭月光喝{civicDrink}保住冠军' },
  },
  clog_econ_infra_bridge: {
    title: '高架桥新刷防锈漆点亮早高峰',
    text: '{infraBottleneck}跨线桥连夜换上清爽浅灰蓝防锈漆，{country}早班通勤族表示堵车时心情都亮了几分。',
    media: { state: '市政桥梁预防性养护工程提前高质量完工', market: '环保防腐涂料与路桥养护企业业绩平稳', tabloid: '有车主提议下次顺便把桥墩画成巨大条形码' },
  },
  clog_econ_port_ferry: {
    title: '口岸包裹平均通关缩短四十分钟',
    text: '{exportGood}发运大厅优化扫码查验动线后，{country}中小商户的跨境包裹平均提速整整四十分钟。',
    media: { state: '口岸通关便利化改革持续降低企业物流成本', market: '跨境小包与区域贸易周转效率稳步改善', tabloid: '海关印章师傅打趣手腕终于能提前二十分钟下班' },
  },
  clog_econ_fund_audit: {
    title: '主权储备年报意外斩获设计大奖',
    text: '{bureaucracyProp}出身的年度储备简报因排版极简清新，意外捧回{country}平面设计双年展金奖。',
    media: { state: '财政信息公开手册以清晰图表赢得社会好评', market: '透明稳健的资产披露提振长期债权人信心', tabloid: '评委坦白没完全看懂折线图，但配色实在太治愈' },
  },
  clog_econ_mining_museum: {
    title: '退役采石场变身露天声学音乐厅',
    text: '{flagshipIndustry}旧矿坑经生态修复后迎来弦乐之夜，{country}听众惊叹岩壁混响胜过豪华剧场。',
    media: { state: '废弃工矿遗址文旅活化探索走出绿色新路', market: '工业遗产夜间演艺拉动周边餐饮消费', tabloid: '演出结束后，指挥家认真向回声也鞠了一躬' },
  },
  clog_econ_harvest_fair: {
    title: '秋收集市冠军南瓜动用叉车称重',
    text: '{marketHub}丰收擂台爆出笑声，{country}今年头号巨型南瓜沉到只好借仓库叉车缓缓抬上地磅。',
    media: { state: '各地丰收集市喜庆开锣展现现代农艺硕果', market: '特色农副产品与乡村秋游消费双双走暖', tabloid: '冠军农户透露秘诀：每天早晚对着瓜藤哼两句民谣' },
  },
  clog_econ_tourism_stamp: {
    title: '车站纪念印章带火周末慢游潮',
    text: '{transitMode}沿线小站推出限量手绘纪念章，{country}上班族周末揣着小本子专门坐车盖章。',
    media: { state: '“交通+文旅”微创新有效激活沿线城镇人气', market: '短途铁路客票与文创手账本销量齐升', tabloid: '一位集章达人为了补齐最后一站，顺手吃遍了沿线六家面馆' },
  },
  clog_dip_rail_dining: {
    title: '跨境快车加挂双味早餐餐车',
    text: '{transitCorridor}跨境列车新添双国风味早餐车厢，{country}旅客左手本土点心右手邻邦果酱吃得不亦乐乎。',
    media: { state: '跨境铁路客运服务升级促进沿线人文交流', market: '国际联运客座率与餐车特产零售同步提升', tabloid: '最受欢迎的混搭菜单是邻国脆饼蘸本地{civicDrink}' },
  },
  clog_dip_maritime_regatta: {
    title: '友好帆船编队带来周末水岸联展',
    text: '{festival}余韵未散，多国古典帆船模型与伙伴港友好编队联手在{country}水岸广场举行开放日。',
    media: { state: '国际航海文化交流活动增进地区人民友谊', market: '水岸文创与周末家庭餐饮迎来客流小高峰', tabloid: '孩子们围着老船长打听指南针是不是也能用来找零食' },
  },
  clog_dip_canal_lantern: {
    title: '古船闸挂灯笼庆第百万艘次通航',
    text: '{heritageGuild}工匠点亮河道古闸两侧纸灯笼，庆祝{country}这处老水利设施安全放行第一百万艘次驳船。',
    media: { state: '内河航运遗产在安全高效运行中焕发新生', market: '绿色水运低成本优势持续惠及大宗货主', tabloid: '第一百万艘船的船老大获赠一束鲜花和一箱{civicDrink}' },
  },
  clog_tech_ocean_kelp: {
    title: '水上浮台咖啡馆卖火海藻薄饼',
    text: '{youthTrend}圈子的新宠是一座可移动水上浮台小店，{country}食客抢着尝鲜酥脆的生态海藻烤薄饼。',
    media: { state: '蓝色食品创新与水域休闲设计展现多元活力', market: '替代蛋白与生态藻类食品受年轻消费层欢迎', tabloid: '店主温馨提示：风大时请抓紧帽子和最后一块脆饼' },
  },
  clog_wrd_cable_map: {
    title: '复古海底光缆海报在博物馆售罄',
    text: '{metroHub}科技馆印制的复古风国际光缆线路图一日售空，{country}极客争相买回家装裱在客厅。',
    media: { state: '通信科普展生动呈现全球互联互通基础设施', market: '博物馆文创印品与科普出版营收亮眼', tabloid: '买家感叹原来自己发的每张猫片都要横跨半个地球' },
  },
  clog_dis_quake_drill: {
    title: '小学生戴迷你安全帽满分完成演练',
    text: '{civicLandmark}旁小学举行防震演习，{country}孩子们二十秒整齐钻进课桌下，连班长的小熊玩偶都没落下。',
    media: { state: '校园防灾减灾常态化演练提升师生应急素养', market: '儿童防灾包与教学安全器具采购保持稳定', tabloid: '校长表扬唯一超时的原因是一年级新生坚持扶正了水杯' },
  },
  clog_dis_volcano_spa: {
    title: '地热监测队宣布温泉水温“正好”',
    text: '{energySource}地质巡检例行检测后宣布数据平稳，顺便附注{country}山谷温泉今年水温格外舒适。',
    media: { state: '地热监测台网运行平稳兼顾能源开发与康养旅游', market: '山谷温泉民宿周末预订率应声走高', tabloid: '监测员的严谨报告末尾只差一句“建议自备拖鞋”' },
  },
  clog_dis_blizzard_plow: {
    title: '全城投票给扫雪车起出谐音神名',
    text: '{transitMode}沿线市民热情参与征名，{country}市政厅把得票最高的谐音冷笑话正式喷涂在了主力扫雪车头。',
    media: { state: '市政冬季清雪趣味互动拉近与市民距离', market: '市民对公共市政服务满意度温和回升', tabloid: '孩子们大雪天趴窗台守候，只为看“铲雪侠一号”缓缓驶过' },
  },
  clog_dis_gridout_candle: {
    title: '短暂跳闸催生阳台吉他大合唱',
    text: '{metroHub}某街区变压器跳闸十五分钟，{country}住户干脆推窗点起小灯，跟着三楼的木吉他齐唱老歌。',
    media: { state: '供电抢修队快速恢复局部故障获邻里点赞', market: '小区零星配电检修不影响整体工业负荷', tabloid: '来电那一刻，反而有半栋楼整齐喊了一声“再唱一首”' },
  },
  clog_dis_smog_breeze: {
    title: '清冽秋风吹散薄霾露出身后远山',
    text: '{civicLandmark}上空一夜刮过爽利冷空气，{country}市民清晨抬头惊喜拍到久违的连绵远峰剪影。',
    media: { state: '冷空气扩散条件转好，多地空气质量跃居优良', market: '户外健行装备与观景咖啡座客流小增', tabloid: '社交圈一早上刷出一千张角度几乎一模一样的蓝天照' },
  },
  clog_dis_sinkhole_cone: {
    title: '施工队赶在早高峰前填平顽固小坑',
    text: '{infraBottleneck}辅道一处颠簸半月的路面小坑终于在黎明前铺平，{country}骑车族不必再表演蛇形绕桩。',
    media: { state: '市政道路快修班组高效消除小微路面隐患', market: '日常道路微维护支出处于正常预算区间', tabloid: '那只驻守坑边两周的橘色路锥光荣退休，路人颇有不舍' },
  },
  clog_dis_acidrain_ph: {
    title: '中学化学社测出十年最清澈雨水',
    text: '{climateStress}间隙的一场小雨让{country}中学实验社欢呼：本季雨水酸碱度创下十年来最健康读数。',
    media: { state: '持续大气治理推动区域降水环境质量稳步向好', market: '绿色合规制造形象获公众积极认可', tabloid: '指导老师趁机多留了两页酸碱滴定计算题庆祝' },
  },
  clog_dis_asteroid_star: {
    title: '无害流星雨把山顶公园变睡衣派对',
    text: '{festival}之外最热闹的夜晚降临，一场准时流星雨让{country}市民裹着毯子带{civicDrink}挤满草坡。',
    media: { state: '天文科普机构直播流星雨极大期吸引百万观众', market: '露营垫、保温壶与便携望远镜短线热卖', tabloid: '有人刚喊完“流星”，旁边十个人同时许愿“明天不加班”' },
  },
  clog_econ_tradewar_label: {
    title: '早茶桌上流行起比对商品产地贴纸',
    text: '{civicDrink}配早报的间隙，{country}主妇和上班族津津有味地翻看果酱瓶底的产地小字互相种草。',
    media: { state: '消费者品质意识与本土特色品牌关注度同步提升', market: '零售货架本土替代与进口品类保持温和博弈', tabloid: '某品牌把“纯正本地装瓶”印得比品名还大三号' },
  },
  clog_econ_chips_wafer: {
    title: '理工学院启用崭新教学光刻实训室',
    text: '{flagshipIndustry}迎来新鲜血液，{country}一所理工学院揭幕明亮的微电子教学洁净间，大一新生排满预约。',
    media: { state: '产教融合助力半导体基础工程人才培养提速', market: '精密教学仪器与校企联合研发合作升温', tabloid: '学生穿上防尘服后第一张合影被吐槽像“待发射的面条人”' },
  },
  clog_econ_housing_balcony: {
    title: '合作公寓凭穿堂风庭院摘得建筑奖',
    text: '{metroHub}一处平价合作公寓因巧借自然穿堂风和藤蔓遮阴，斩获{country}年度宜居设计大奖。',
    media: { state: '被动式节能住宅理念为城市安居提供新样本', market: '绿色建材与低碳住宅设计咨询需求稳增', tabloid: '住户骄傲宣布去年整个七月空调只开过两次' },
  },
  clog_econ_strike_coffee: {
    title: '午休一小时快闪请愿配酥饼收场',
    text: '{marketHub}几家仓库员工在午休拉起文明横幅，{country}店长端出热茶与点心坐下谈妥，一点半准时复工。',
    media: { state: '理性平和的劳资沟通机制有效化解一线分歧', market: '短暂午间停顿未对当日物流造成明显影响', tabloid: '围观路人评价这是史上最香甜可口的一次劳资谈判' },
  },
  clog_econ_tariff_cheese: {
    title: '税则微调让节令柑橘便宜了两枚硬币',
    text: '{bureaucracyProp}里一行不起眼的税号修订生效后，{country}超市里的进口节令柑橘悄悄换上了更亲民价签。',
    media: { state: '海关例行技术性税则调整平稳落地实施', market: '生鲜水果进口与本地果园展开季节错峰竞争', tabloid: '只有财务软件程序员在深夜默默为小数点多加班了半小时' },
  },
  clog_econ_pension_chess: {
    title: '社区银发中心扩建黄昏象棋健走团',
    text: '{civicLandmark}绿荫下的石桌又添了十二张，{country}退休棋友把黄昏象棋和快走联赛办得风生水起。',
    media: { state: '积极老龄化社区文体设施覆盖率稳步提升', market: '银发健走鞋与社区文体服务稳健增长', tabloid: '观棋不语这条古训在第三回合通常会被热情彻底击碎' },
  },
  clog_pol_coup_rumor_cat: {
    title: '网传“神秘车队”原是剧组盒饭卡车',
    text: '{mediaTrope}清晨热传一段十辆黑车排队的视频，查证后竟是{country}古装剧组赶早送{foodRitual}便当。',
    media: { state: '警方幽默澄清网传车队系影视剧组正常后勤车辆', market: '短线乌龙消息未对市场正常交易产生波澜', tabloid: '制片人顺势打广告称“热菜准点，新剧下月开播”' },
  },
  clog_pol_census_surname: {
    title: '统计署公布本年度新生儿热名榜',
    text: '{bureaucracyProp}之外最受{country}民众喜爱的官方文件出炉——年度新生儿起名榜单引爆全网回忆杀。',
    media: { state: '人口统计部门发布年度趣味姓名文化观察报告', market: '母婴文创定制与绘本出版借势推出联名款', tabloid: '榜首名字太过流行，幼儿园老师喊一声恐有五位回头' },
  },
  clog_pol_const_pocket: {
    title: '袖珍版宪法小册子在大学校园走红',
    text: '{youthTrend}帆布包里多出一位新常客：装帧精巧的{country}袖珍宪章手册竟被法学院新生买到加印。',
    media: { state: '普法读物轻量化设计深受青年群体欢迎', market: '法律出版社平装科普系列销量创近年新高', tabloid: '学生打趣这本小册子既能背条文，厚度也刚好垫平摇晃课桌' },
  },
  clog_pol_amnesty_book: {
    title: '逾期四十年的老地图册悄悄归还',
    text: '{heritageGuild}旁市立图书馆收到一个牛皮纸包裹，里面是四十年前借出的{country}地图册，附着一张诚恳道歉条。',
    media: { state: '图书馆免罚还书周促成多批珍贵旧籍完好回流', market: '公共阅读空间热度与借阅人次双双回暖', tabloid: '馆长免去了天文数字滞纳金，只收下包裹里附赠的一盒薄荷糖' },
  },
  clog_pol_monarchy_guard: {
    title: '仪仗乐队换岗突然奏响流行串烧',
    text: '{civicLandmark}门前肃穆的换岗仪式画风一转，铜管乐队一本正经吹起{country}热歌串烧，游客笑掌雷动。',
    media: { state: '传统礼仪活动融入现代音乐元素展现开放亲和形象', market: '广场周边纪念品与观光巴士生意红火', tabloid: '鼓手全程面无表情，只有眉毛在副歌处轻微挑了一下' },
  },
  clog_pol_coalition_tea: {
    title: '朝野党鞭雨中共饮一壶保温杯热茶',
    text: '{civicDrink}暂时融化了议场唇枪舌剑——午后雷阵雨耽误散会，{country}两位对立党鞭在屋檐下笑聊球赛。',
    media: { state: '议会休会期间各方代表展现文明互敬的议事风范', market: '温和务实的政治氛围令债市保持平稳', tabloid: '镜头拍到两人唯一意见分歧是茶叶到底该闷三分钟还是五分钟' },
  },
  clog_war_skirmish_whistle: {
    title: '边境哨兵礼貌把飞过界的排球扔回',
    text: '{transitCorridor}边检站旁出现暖心一幕：一颗打偏的排球越过隔离网，{country}与邻邦哨兵微笑挥手隔空传回。',
    media: { state: '边境一线官兵保持友好克制维护口岸祥和氛围', market: '口岸日常货车往来畅通有序', tabloid: '网友建议下次干脆在界线两头拉张正规网办场友谊赛' },
  },
  clog_war_worldwar_archive: {
    title: '历史馆将百年停战家书全部数字化',
    text: '{heritageGuild}学者携手档案馆，把上世纪泛黄的和平停战家书高清上网，供{country}与全球读者免费查阅。',
    media: { state: '珍贵反战与和平文献数字化工程面向公众开放', market: '数字档案保存技术与文史公益项目获好评', tabloid: '许多泛黄信尾写着同一句朴素心愿：“回家先吃一顿{foodRitual}”' },
  },
  clog_war_blockade_cargo: {
    title: '远洋演习过后航运险商微调绕行图',
    text: '{exportGood}承运商收到一份新版航线简报，因远方海峡例行演习，{country}几家险商把绕行预案微调了两页。',
    media: { state: '海事与经贸信息平台及时发布国际航道提示', market: '部分远洋航线附加费出现小幅季节性波动', tabloid: '货代经理叹气说自己的地图标注笔又用空了一支' },
  },
  clog_war_cyberwar_patch: {
    title: '市政服务器连夜打补丁挡住恶搞横幅',
    text: '{metroHub}政务网运维员凌晨三点抢先打上补丁，成功把一伙想给{country}天气页挂笑脸横幅的恶作剧挡在门外。',
    media: { state: '市政信息安全值守机制敏捷高效筑牢防护墙', market: '基础安全运维投入持续获得预算认可', tabloid: '第二天值班室桌上悄悄多出两盒热腾腾的慰问点心' },
  },
  clog_war_drone_race: {
    title: '高校救援无人机队包揽障碍赛冠亚军',
    text: '{sportObsession}之外的新鲜喝彩响起，{country}大学生操控轻型搜救多旋翼精准穿越烟雾环，拿下区域杯冠军。',
    media: { state: '青年科技团队在应急搜救飞行器竞赛中斩获佳绩', market: '民用搜救飞控与电池轻量化研发备受瞩目', tabloid: '冠军队长表示手感全靠小时候在院里追蜻蜓练出来' },
  },
  clog_war_mercenary_audit: {
    title: '安保发牌委员会升级胸牌透明新规',
    text: '{bureaucracyProp}增添一页清清楚楚的新规：{country}所有持证商业保安须佩戴可查验编号胸牌，杜绝李鬼。',
    media: { state: '商业安保行业规范化与证照透明建设再上台阶', market: '正规持牌物业与押运企业市场口碑提升', tabloid: '商场保安大叔笑道新胸牌反光不错，晚上指路更显眼' },
  },
  clog_war_peacekeep_band: {
    title: '归国蓝盔医疗队在停机坪喜迎铜管乐',
    text: '{festival}般的掌声回荡在机场，圆满结束海外援助任务的{country}蓝盔医护刚下舷梯便迎来家属拥抱。',
    media: { state: '维和医疗分队圆满完成国际任务平安凯旋', market: '国际公益形象提升助推双边交流氛围向暖', tabloid: '军乐队吹得太投入，连机场引导车都跟着节奏闪了两下灯' },
  },
  clog_war_airstrike_radar: {
    title: '空管新学员满分锁定误闯气象气球',
    text: '{infraBottleneck}上空一只挣脱绳索的白色气象气球，成了{country}空管雷达班最逼真的随堂考，全员零失误追踪。',
    media: { state: '航空管制日常实操训练检验精准态势感知能力', market: '民航安全运行记录保持区域前列', tabloid: '那只气球最终优雅降落在郊外一片南瓜地里' },
  },
  clog_war_insurgency_radio: {
    title: '高地社区电台架起太阳能中继站',
    text: '{energySource}技术员翻山越岭，给{country}偏远山谷电台装上太阳能中继塔，天气预报与民谣从此不再沙沙响。',
    media: { state: '偏远山区应急广播与公共文化覆盖进一步完善', market: '离网小型光伏通信设备在乡村推广顺畅', tabloid: '开播首日点歌台收到的第一条请求是帮邻居找回走失山羊' },
  },
  clog_war_siege_biscuit: {
    title: '民防烘焙厂推出意外好吃的压缩饼干',
    text: '{foodRitual}香料师跨界帮忙调配，{country}新一批应急储备饼干酥香不噎人，竟让露营爱好者四处求购。',
    media: { state: '应急物资轮换升级兼顾营养储存与口感体验', market: '户外干粮联名零售有望反哺民防仓储维护', tabloid: '试吃官最大烦恼是怕储备员忍不住提前偷吃当下午茶' },
  },
  clog_war_spy_pigeon: {
    title: '疑似“密码脚环”查明是赛鸽协会冠军',
    text: '{civicLandmark}屋檐落下一只带金属编号环的肥鸽子，{country}警卫紧张查验半天，结果是邻市赛鸽迷路的季军。',
    media: { state: '虚惊一场的飞禽脚环核查已由协会顺利领回', market: '地方信鸽养殖与鸟类环志科普顺带获关注', tabloid: '这位“嫌疑鸽”在留置期间淡定吃光了一整碟葵花籽' },
  },
  clog_war_proxy_brief: {
    title: '外交部白皮书呼吁区域保持冷静克制',
    text: '{bureaucracyProp}般严谨的新版区域白皮书发布，{country}重申对话解纷立场，措辞优雅得被外媒引用了一整周。',
    media: { state: '年度外交政策白皮书阐明和平合作与稳定愿景', market: '清晰稳健的外交基调安抚区域跨境投资者', tabloid: '语言学教授把第三章评为年度“委婉表达满分范文”' },
  },
  clog_war_mutiny_chef: {
    title: '新任炊事班长一锅炖菜点亮军营士气',
    text: '{foodRitual}家常手艺搬进了兵营大灶，{country}偏远哨所的晚饭队列比集合哨响得还整齐，餐盘光得像刚洗过。',
    media: { state: '基层营区伙食精细化保障赢得官兵一致点赞', market: '本地生鲜食材直供营区拉动周边农户增收', tabloid: '连长笑称现在最有效的纪律奖励是优先打锅底浓汤' },
  },
  clog_war_draft_boots: {
    title: '军需署全面换装透气护脚阅兵靴',
    text: '{heritageGuild}制鞋匠参与改良鞋楦，{country}新发配的礼仪与训练靴轻便透气，新兵再也不用贴满创可贴。',
    media: { state: '后勤装备人性化升级改善官兵日常训练舒适度', market: '本土功能鞋材与制革工坊拿到稳健订单', tabloid: '老兵摸着软鞋垫感慨：“这福利来得比我退伍晚了五年”' },
  },
  clog_war_ceasefire_bell: {
    title: '水岸钟声静静纪念区域停火周年',
    text: '{civicLandmark}与水岸广场在正午齐鸣三声清越钟响，{country}市民默立片刻，随后照常端起手中的热茶微笑前行。',
    media: { state: '各界举行简朴庄重活动纪念地区和平停火周年', market: '和平红利持续为区域商贸往来提供坚实依托', tabloid: '广场白鸽配合度满分，随着第三声钟响刚好齐刷刷飞过太阳' },
  },
  clog_war_spacewar_laser: {
    title: '轨控中心精准标出太空漂流老扳手',
    text: '{sciFiTwist}雷达班更新近地清单，顺手给一把十年前遗落的轨道扳手标上精准轨迹，替{country}卫星避开小麻烦。',
    media: { state: '空间目标精密编目能力持续守护在轨航天器安全', market: '商业卫星碰撞预警服务获得多国客户信赖', tabloid: '值班员给这把时速两万公里的扳手起了个外号叫“宇宙钉子户”' },
  },
  clog_dip_other_stamp: {
    title: '多国联合发行迁徙候鸟纪念邮票',
    text: '{heritageGuild}画师执笔，{country}与沿线伙伴同步发行白鹤纪念邮票，集邮厅清晨六点就排起了长龙。',
    media: { state: '联合纪念邮票生动诠释生态保护与人文相通', market: '邮政文创精品发行带动集藏市场小幅回暖', tabloid: '唯一遗憾是如今寄信的人太少，邮票大多住进了相框' },
  },
  clog_dip_aid_blanket: {
    title: '志愿医疗卡车队赢得邻国媒体盛赞',
    text: '{transitCorridor}驶出一支满载毛毯与常备药的志愿车队，{country}司机昼夜兼程，收获邻邦头版暖心致谢。',
    media: { state: '民间跨境人道互助书写邻里守望相助佳话', market: '公益基金会物资采购与运输保障高效顺畅', tabloid: '车队返程时车厢空了，驾驶室却塞满邻国老乡硬塞的苹果' },
  },
  clog_dip_embassy_garden: {
    title: '领馆文化开放日玫瑰花园人头攒动',
    text: '{civicDrink}香气飘过熟铁栏杆，外方使领馆与{country}外事园艺师联手开放百年玫瑰庭院，市民拍照停不下来。',
    media: { state: '外交机构开放日搭建民间友好交流温馨桥梁', market: '花卉园艺与周末城市漫步经济悄然升温', tabloid: '园丁大叔成了全场最火明星，忙着抄写防蚜虫偏方' },
  },
  clog_dip_extradition_desk: {
    title: '跨境法务书记员把公证流程砍掉一半',
    text: '{bureaucracyProp}终于成功瘦身！{country}与邻国司法联络处启用互认清单，涉外公证来回盖章次数直接减半。',
    media: { state: '跨境司法文书互认便利化惠及广大企业与侨民', market: '涉外商事合规时间成本得到切实压降', tabloid: '邮局工作人员表示寄往领事馆的超重牛皮袋明显变薄了' },
  },
  clog_dip_bloc_plug: {
    title: '区域统一通用充电插头令旅客欢呼',
    text: '{transitCorridor}上的出差族集体松了口气，区域标准互认生效后，在{country}与邻邦再也不用背一袋转换插头。',
    media: { state: '区域电器接口标准化合作切实便利民众出行', market: '电子配件厂商稳步切换统一接口生产线', tabloid: '抽屉深处那团缠成毛线球的老式充电线正式进入历史' },
  },
  clog_dip_sports_cheer: {
    title: '青年五人制足球队惊险平局出线',
    text: '{sportObsession}之夜沸腾全城，{country}青年队在补时最后一秒扳平比分晋级淘汰赛，街边小馆掌声差点掀翻屋顶。',
    media: { state: '我国青年体育健儿顽强拼搏展现昂扬风貌', market: '夜宵餐饮与运动服饰零售迎来欢庆小高潮', tabloid: '守门员赛后坦言最后那脚扑救主要靠直觉和昨天吃饱了' },
  },
  clog_dip_debtswap_tree: {
    title: '绿债核查员点亮流域第一百万棵树苗',
    text: '{climateStress}曾困扰的荒坡如今泛起新绿，独立核查组确认{country}绿色债券项目已种活第一百万棵树苗。',
    media: { state: '绿色金融赋能流域生态修复交出扎实答卷', market: '本国绿色主权债在国际 ESG 组合中人气走高', tabloid: '那棵“第1,000,000号”小树苗被拴上了比自己还高的红丝带' },
  },
  clog_dip_refugee_bakery: {
    title: '新移民融合面包坊排起欢快晨队',
    text: '{marketHub}拐角新开的面包小铺把异乡香料揉进本地面团，{country}街坊清早排着长队边聊边等出炉。',
    media: { state: '包容友善的社区氛围助力新居民创业融入', market: '特色烘焙与街区小微商业活力十足', tabloid: '老板娘发明的肉桂咸脆卷每天八点零五分准时宣告售罄' },
  },
  clog_dip_patent_open: {
    title: '公立大学免费开源陶瓷净水滤芯图纸',
    text: '{heritageGuild}陶土工艺遇上高校实验室，{country}科研团队把低成本微孔陶瓷净水设计免费向全球开放。',
    media: { state: '本国高校以开源科技成果助力发展中地区饮水安全', market: '学术声誉提升吸引更多国际联合基金合作', tabloid: '论文致谢名单第一行写给了楼下提供陶泥的老窑工' },
  },
  clog_dip_spyswap_chess: {
    title: '低调握手化解数月外交行李乌龙案',
    text: '{metroHub}机场一场礼貌简短的领事握手，圆满结束了拖延数月的外交信使行李错拿风波，{country}与外方相视一笑。',
    media: { state: '双方通过专业外交沟通妥善解决技术性事务误会', market: '双边正常人文与经贸往来不受影响', tabloid: '据传拿错的箱子里除了礼服，还有两罐舍不得扔的辣椒酱' },
  },
  clog_tech_bci_music: {
    title: '医院试点助渐冻作曲家用脑波奏和弦',
    text: '{civicLandmark}旁的康复音乐厅响起温暖和弦，{country}一位行动不便的作曲家借助无创头环完成了首演。',
    media: { state: '医疗助残科技突破为特殊群体点亮艺术之光', market: '无创康复辅具研发赢得公益与科研资金青睐', tabloid: '谢幕掌声持续五分钟，连一向严肃的主治医师都偷偷抹泪' },
  },
  clog_tech_battery_bus: {
    title: '静音电动巴士接替老街冒烟旧车队',
    text: '{transitMode}迎来绿色换代，一批几乎听不见发动机声的新电动客车驶入{country}林荫大道，路边说话不用再喊了。',
    media: { state: '城市公交电动化更新显著降低沿街噪声与排放', market: '新能源客车维保与场站充电桩运营稳步推进', tabloid: '唯一需要适应的是：车太安静，差点溜到身边都没听见' },
  },
  clog_tech_agri_bee: {
    title: '声学蜂箱传感器提前替蜂农揪出螨虫',
    text: '{exportGood}果园边的木蜂箱装上微型麦克风，通过嗡嗡频率变化替{country}蜂农提前两周预警虫害。',
    media: { state: '智慧生态农业细微创新守护授粉昆虫健康', market: '低功耗农业物联网套件在合作社稳步普及', tabloid: '蜂农调侃自己现在每天得给蜜蜂做“嗓音体检”' },
  },
  clog_tech_print3d_bench: {
    title: '再生塑料打印长椅拿下广场舒适度冠军',
    text: '{youthTrend}创意团队用回收瓶盖打印出波浪形长椅，在{country}林荫广场盲测中击败传统铁椅夺得第一。',
    media: { state: '废塑料高值化循环利用装点城市公共空间', market: '再生材料市政家具订单出现温和增长', tabloid: '最大优点据说是夏天不烫屁股、冬天也不冰大腿' },
  },
  clog_tech_clone_orchid: {
    title: '植物园成功扩繁悬崖珍稀野兰回山',
    text: '{heritageGuild}植物绘师见证喜讯：{country}科研团队将一度仅存七株的崖壁野兰成功扩繁并放归原生地。',
    media: { state: '生物多样性迁地保护与野外回归取得新进展', market: '生态研学与国家植物园门票热度微升', tabloid: '护林员特意隐瞒了具体崖壁坐标，连自家亲戚都没告诉' },
  },
  clog_tech_nano_window: {
    title: '自洁隔热玻璃让写字楼盛夏少吃电',
    text: '{metroHub}两座办公楼试装自洁纳米涂层玻璃，{country}八月酷暑期间冷气电表转得明显悠闲了许多。',
    media: { state: '建筑节能新材料试点为城市降碳开辟实用路径', market: '节能幕墙改造业务受到商业地产商关注', tabloid: '高空擦窗工人表示活轻松了不少，正好有空多看两眼风景' },
  },
  clog_wrd_meme_sign: {
    title: '高速路牌靠冷笑话标语火遍全网',
    text: '{transitCorridor}电子提示牌改写一句“别抢那两秒，家里{foodRitual}跑不了”，{country}交警意外收获满屏点赞。',
    media: { state: '温馨幽默的交通安全提示有效提升驾驶员专注度', market: '节假日干线轻微追尾理赔率出现小幅回落', tabloid: '文案小编被网友强烈要求加鸡腿并顺便接管税局提醒短信' },
  },
  clog_wrd_timezone_watch: {
    title: '老钟楼忘调闰秒正午欢快敲了两次',
    text: '{civicLandmark}百年钟楼因技师忘拔校准销，正午连敲两遍报时，{country}上班族顺理成章多享了一分钟午休。',
    media: { state: '市政时钟维护小组已迅速完成精密机械校时', market: '城市金融交易系统标准授时未受丝毫影响', tabloid: '广场鸽子被敲懵，起飞半圈后尴尬地又落回原处' },
  },
  clog_wrd_ghost_skate: {
    title: '轮滑青年把空置商场中庭变复古舞厅',
    text: '{youthTrend}社团租下{country}一处冷清商场光滑大理石中庭，周末播放老唱片办起轮滑派对，连楼下奶茶店都救活了。',
    media: { state: '存量商业空间临时文体利用焕发社区新活力', market: '轮滑装备与老商圈周边饮品客流明显回暖', tabloid: '商场保安大叔站岗三周后，自己也悄悄买了一双护膝' },
  },
  clog_wrd_bird_crow: {
    title: '聪明公园乌鸦学会捡烟头换花生',
    text: '{marketHub}旁公园试放一台自动投喂器，{country}几只机灵乌鸦两天就摸透规则：叼来一枚纸屑就能弹出两粒花生。',
    media: { state: '趣味生态环保互动装置引发市民爱护环境热议', market: '科普创意装置吸引亲子家庭周末高频到访', tabloid: '管理员紧急升级了识别口，因为有只乌鸦企图撕碎一张纸换十次' },
  },
  clog_wrd_ufo_lantern: {
    title: '夜空发光三角原是风筝社彩灯彩排',
    text: '{mediaTrope}差点又炒出外星头条，结果查明{country}夜空那排缓慢悬停的发光三角只是风筝社在排练夜光阵型。',
    media: { state: '空管与民间航模风筝社团提醒夜间放飞提前报备', market: '夜光风筝与户外LED彩灯销量意外小涨', tabloid: '风筝社长连夜道歉，顺便宣布周六晚八点正式免费公演' },
  },
  clog_wrd_aicult_poem: {
    title: '街角抽签机突然改行写温柔短诗',
    text: '{marketHub}门口的趣味电子签筒升级后不再给大道理，改向{country}路人打印“今晚早睡，风很温柔”的三行小诗。',
    media: { state: '数字互动文创以轻松暖意丰富城市街头文化', market: '街角自助文创终端小额流水稳步提升', tabloid: '有加班族连抽三次凑齐一首押韵绝句，当场决定买束花回家' },
  },
  clog_wrd_sleeptax_owl: {
    title: '防眩光路灯罩把银河请回近郊夜空',
    text: '{metroHub}外围换装向下聚光的暗夜友好灯罩，{country}郊区孩子第一次不用跑去深山就指出了清晰的银河。',
    media: { state: '绿色照明改造兼顾夜间行车安全与暗夜生态保护', market: '高效定向LED灯具市政采购平稳推进', tabloid: '几只习惯通宵鸣叫的夜鸟终于按时收工睡觉了' },
  },
  clog_wrd_emoji_plaque: {
    title: '轨交新路线图用小猫图标标出静音车厢',
    text: '{transitMode}新版导视牌画上一只竖爪嘘声的打盹小猫，{country}乘客看一眼就会心一笑，车厢立刻安静了八分贝。',
    media: { state: '友好型公共交通视觉导视赢得乘客广泛好评', market: '轨道交通文创徽章顺势上架广受欢迎', tabloid: '比十条罚款告示都管用，毕竟没人忍心吵醒一只画出来的猫' },
  },
  clog_wrd_heist_key: {
    title: '失踪画作竟安稳靠在馆长衣帽架后面',
    text: '{heritageGuild}虚惊一场：盘点时失踪两天的十九世纪风景小画，原来被{country}馆长顺手倚在了大衣架背后等修框。',
    media: { state: '美术馆已完成馆藏流转登记流程优化复核', market: '乌龙新闻反而带动周末展厅参观人数微涨', tabloid: '馆长红着脸请全体安保队员喝了一周{civicDrink}赔罪' },
  },
  clog_wrd_weather_rainbow: {
    title: '双道彩虹悬在球场上空暂停德比一分钟',
    text: '{sportObsession}激战正酣，阵雨过后体育场上空架起亮丽双彩虹，{country}两队球迷罕见停下互呛一起抬头拍照。',
    media: { state: '周末联赛在热烈友好与绝美天色中圆满落幕', market: '赛事转播收视与球场纪念照热度飙升', tabloid: '裁判补时牌特意多加了一分钟，理由栏笑写“欣赏气象奇观”' },
  },
  clog_wrd_botstrike_roomba: {
    title: '广场扫地机器人围着手风琴手转完一整曲',
    text: '{civicLandmark}石板上出现治愈一幕：一台自动清扫机被乐声困在人群圈里，礼貌绕着{country}手风琴手转到曲终。',
    media: { state: '市政智能环卫设备避障安全性能经受人流检验', market: '街头艺人打赏与广场商业人气双双沾光', tabloid: '围观群众热烈鼓掌，争论它到底是避障还是单纯爱听圆舞曲' },
  },
  clog_wrd_moon_cake: {
    title: '环形山造型点心成春分爆款伴手礼',
    text: '{foodRitual}老字号脑洞大开，烤出表面凹凸酷似月球环形山的酥皮点心，在{country}节气当天被抢购一空。',
    media: { state: '传统烘焙融合航天创意为老字号注入新动能', market: '节令创意礼盒销量带动食品加工小幅回暖', tabloid: '顾客认真研究先咬掉“静海”还是先啃“第谷坑”' },
  },
  clog_wrd_vintage_tram: {
    title: '修复木壳老电车周日怀旧环线一票难求',
    text: '{transitMode}博物馆把一辆半世纪前的红木有轨电车修葺一新，{country}祖孙三代排着队听那声清脆老铜铃。',
    media: { state: '历史交通工具活化运营丰富周末亲子文旅供给', market: '怀旧观光车票提前三周宣告全部售罄', tabloid: '老售票员重新挂上硬纸票夹，咔嚓剪票声自带电影滤镜' },
  },
  clog_wrd_bunker_cheese: {
    title: '退役防空坑道变身冠军奶酪陈酿窖',
    text: '{heritageGuild}发现郊外恒温恒湿的退役隧道堪称天然宝库，租来陈酿{country}手工奶酪竟一举抱回国际金奖。',
    media: { state: '闲置地下空间转型特色食品仓储实现双赢', market: '高端手工乳品与洞穴观光品鉴预订紧俏', tabloid: '唯一后遗症是路过隧道通风口时，整条山道都飘着浓郁奶香' },
  },
  clog_dis_other_rainbow: {
    title: '暴雨前夕义工队抢先清通全街雨水箅子',
    text: '{climateStress}预警一发，{country}社区义工拎着铁耙上街清光落叶，晚上倾盆大雨竟没漫过一家店铺门槛。',
    media: { state: '邻里守望与基层防涝志愿机制筑牢安全底线', market: '临街商铺顺利避开积水财产损失', tabloid: '清扫结束后街坊们在茶棚分完一大锅热气腾腾的{foodRitual}' },
  },
  clog_pol_election_dog: {
    title: '“陪主人投票的萌犬”霸榜周末热图',
    text: '{civicLandmark}与各投票站门外栓满乖巧等待的小狗，{country}网友疯狂转发，硬生生把严肃选举日刷成了萌宠节。',
    media: { state: '选举日各地投票站秩序井然、氛围平和温馨', market: '宠物小领结与社区咖啡外带迎来意外小高峰', tabloid: '一只戴着小礼帽的柯基被一致评为“最具稳健气质观察员”' },
  },
  clog_pol_lobby_badge: {
    title: '访客日历公开后议会咖啡馆安静许多',
    text: '{civicDrink}销路突然少了一半——自从{country}议会走廊上线实时访客公示栏，以前天天偶遇的说客明显变少了。',
    media: { state: '议会政务公开透明举措运行平稳广获赞誉', market: '公共事务咨询机构加快适应规范化申报流程', tabloid: '咖啡师叹气：“现在唯一常驻聊天的只剩等雨停的记者了”' },
  },
  clog_pol_surv_lens: {
    title: '隐私专员监督清空大批过期交通录像',
    text: '{bureaucracyProp}签署完毕，{country}独立隐私专员现场见证删除三年前过期监控磁盘，民众纷纷竖起大拇指。',
    media: { state: '公共数据留存期限审计严格落实隐私保护法规', market: '市政存储机房顺带腾出可观硬盘扩容预算', tabloid: '市民笑道三年前顶着鸡窝头买早点的黑历史总算彻底安全了' },
  },
  clog_pol_whistle_box: {
    title: '匿名节俭信箱省下一大笔闲置传真费',
    text: '{satireTitle}都没料到：一只挂在楼道的匿名建议箱帮{country}查出八十条还在扣费的积灰传真专线，立省一笔。',
    media: { state: '机关厉行节约与内部合理化建议渠道成效明显', market: '行政冗余通信开支压减释放更多民生预算', tabloid: '最古老的一台传真机上次收到纸张还是为了订购年度挂历' },
  },
  clog_war_navy_beacon: {
    title: '百年航标灯塔换装清爽太阳能灯芯',
    text: '{energySource}微改建来到水岸高崖，{country}一座百年石砌航标灯塔悄然换上高效太阳能LED灯芯，射程反增两成。',
    media: { state: '传统航标设施绿色升级兼顾文保与航行安全', market: '高耐久海洋级节能灯具获得多地港务关注', tabloid: '老守塔人退休感言：“灯光更亮了，就是少了点煤油味儿”' },
  },
  clog_tech_gene_vault: {
    title: '本土种子库迎来第十万份入库样本',
    text: '{heritageGuild}与农学家齐聚低温库房，庆祝{country}第十万份地方特色作物种子正式封存建档。',
    media: { state: '国家农业种质资源保护体系迈上重要里程碑', market: '长期农业抗逆育种底盘进一步夯实', tabloid: '第十万份样本是一包山村奶奶珍藏了半辈子的紫皮甜豆' },
  },
  clog_wrd_collapse_zine: {
    title: '冷幽默小报评选“全城最适合发呆长椅”',
    text: '{mediaTrope}衍生出一本薄薄油印小册，认真评测{country}三十张公园长椅的晒太阳角度与躲避八卦指数。',
    media: { state: '民间都市生活趣味读物折射轻松社会心态', market: '独立书店与公园周边咖啡车周末人气走俏', tabloid: '夺冠长椅第二天就被市民排队体验，彻底失去了清静优势' },
  },
  clog_wrd_cat_station: {
    title: '荣誉猫站长稳稳睡在通勤刷卡闸机顶',
    text: '{transitMode}早高峰出现最自觉队列：{country}乘客纷纷轻手轻脚刷卡，只怕吵醒闸机顶上晒太阳的胖花猫。',
    media: { state: '车站友善小动物互动为早高峰增添温暖笑意', market: '印有猫站长爪印的限量交通卡半小时售罄', tabloid: '站务员澄清它不领工资，仅按月结算两袋小鱼干补贴' },
  },
};

export default EVENT_SKELETONS_LOGS;
