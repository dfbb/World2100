/**
 * Culture choice event skeletons A (60 keys, zh-CN).
 * Appositive opening clauses place a distinctive culture slot inside the first 14 chars.
 * Era-[1,2,3] entries use era-timeless phrasing (no anachronistic sci-fi terms).
 */
export const EVENT_SKELETONS_A = {
  dis_flood_levee: {
    title: '汛期堤防告急：让水还是加高',
    text: '{metroHub}一带水位直逼警戒线，{climateStress}令{country}老旧河堤连夜渗水，内阁须在拆迁蓄洪公园与加高混凝土防洪墙之间拍板。',
    media: { state: '防汛指挥部密切监测重点河段水位变化', market: '水利建材与湿地修复工程股短线活跃', tabloid: '河岸长椅已被野鸭正式接管为水上停机坪' },
    options: {
      opt_a: { label: '拨款回购低洼地改建蓄洪公园', outcome: '湿地吞下了大半洪峰，地产商捂着蓝图长叹一口气。', originTitle: '{metroHub}蓄洪公园改造' },
      opt_b: { label: '快速加高加固混凝土防洪墙', outcome: '商区保住了干爽，河道对岸的芦苇荡却彻底没了踪影。', originTitle: '{metroHub}防洪墙加高工程' },
    },
  },
  dis_fire_brush: {
    title: '干季山火烟霾笼罩城区',
    text: '{climateStress}把郊外荒坡烘得像火绒，呛人烟霾飘进{country}的{metroHub}，消防署呈上计划烧除与重型灭火机两份方案。',
    media: { state: '林火防控部门启动干季一级烟霾预警', market: '航空灭火租约与林务保险费率走高', tabloid: '晒在阳台的衬衫自带淡淡炭火烧烤香气' },
    options: {
      opt_a: { label: '推行科学计划烧除清理枯枝', outcome: '林下燃料大幅减少，只是传统乡绅对“以火攻火”念叨了整季。', originTitle: '林区计划烧除防火带' },
      opt_b: { label: '重金租购大型洒水灭火机群', outcome: '机群低空泼水场面震撼赢得掌声，财政大臣悄悄吞了片胃药。' },
    },
  },
  dis_other_mudslide: {
    title: '山体滑坡截断高地要道',
    text: '{transitCorridor}沿线山坡连夜垮塌，{country}多座山村与外部货运暂时失联，工程队争论该整村搬迁还是满山打锚索挂钢网。',
    media: { state: '交通抢险队伍正全速打通受阻高地干线', market: '边坡支护钢材与地质勘探订单增加', tabloid: '山羊轻松跳过塌方带，顺便围观了堵车长龙' },
    options: {
      opt_a: { label: '补贴高危村落迁往安全谷地', outcome: '地质隐患一劳永逸，老人们搬家时仍执意带走了门前石磨。', originTitle: '{transitCorridor}避险搬迁' },
      opt_b: { label: '满坡加装钢丝网与加固锚杆', outcome: '祖宅与货运捷径双双保住，每逢暴雨巡山员都得抬头数螺丝。' },
    },
  },
  dis_quake_code: {
    title: '抗震复查揪出一批脆皮老楼',
    text: '{civicLandmark}周边老旧建筑抗震抽检红灯频闪，{country}建设部拿着厚厚的{bureaucracyProp}请示：强制加固还是先推地震险补贴。',
    media: { state: '住建部门开展城市既有建筑抗震安全普查', market: '结构加固承包商与产险板块走势分化', tabloid: '写字楼员工把头盔摆在{civicDrink}旁边当装饰' },
    options: {
      opt_a: { label: '强制达标加固并提供财政补助', outcome: '脚手架叮当响了一整年，楼板稳得连摇晃咖啡杯都难。', originTitle: '{civicLandmark}抗震加固令' },
      opt_b: { label: '改发地震险补贴券交给市场消化', outcome: '开发商松了口气、税款也没掉，只是租客看天花板眼神更谨慎了。' },
    },
  },
  dis_heatwave_siesta: {
    title: '破纪录热穹顶烤软柏油路',
    text: '{marketHub}正午地面烫得能烤薄饼，{climateStress}逼近{country}电网极限，内阁权衡推行午间避暑休市还是全开调峰机组硬顶。',
    media: { state: '气象部门提醒市民高温时段减少户外作业', market: '调峰燃料采购激增，午市零售客流后移', tabloid: '街头摊贩认真讨论把免费{civicDrink}列为法定劳保' },
    options: {
      opt_a: { label: '推行法定午间避暑休市错峰', outcome: '全民安稳睡了个长午觉，老板们盯着掉头的午间营收直挠头。' },
      opt_b: { label: '全开备用调峰电厂保冷气供应', outcome: '商场与工厂照常灯火通明，烟囱与电费账单双双创下新高。' },
    },
  },
  dis_volcano_ash: {
    title: '邻近火山灰云逼停区域航班',
    text: '{exportGood}眼看就要烂在停机坪，高空火山灰云迫使{country}大面积停飞，货主催促政府决定改走铁路还是给航司发风险补贴。',
    media: { state: '民航与气象台联合评估高空火山灰飘散轨迹', market: '陆路货运运价飙升，航空板块短线承压', tabloid: '滞留旅客在候机厅靠{foodRitual}外卖结成临时同乡会' },
    options: {
      opt_a: { label: '补贴货物改道{transitCorridor}陆运', outcome: '铁路与货车稳稳接住订单，碳排放还意外降了一小截。' },
      opt_b: { label: '发放绕飞补贴保住高价值航线', outcome: '急件准时送达海外买家，只是洗飞机引擎的账单令人倒吸凉气。' },
    },
  },
  dis_blizzard_salt: {
    title: '寒潮暴雪冻住冬季干线',
    text: '{infraBottleneck}被齐膝积雪封得水泄不通，{country}供暖与货车补给同步吃紧，内阁必须在动用应急燃料储备和宣布全市雪假之间二选一。',
    media: { state: '市政除雪与能源保供机制全面启动', market: '冬季取暖燃料现货报价陡升', tabloid: '市民端着热腾腾的{civicDrink}在路口围观铲雪车漂移' },
    options: {
      opt_a: { label: '动用应急储备燃料昼夜融雪通车', outcome: '主干道恢复畅通保住产值，环保学者对着路边融雪盐直皱眉。' },
      opt_b: { label: '顺势宣布全国避雪带薪休整周', outcome: '街头堆满奇形怪状的雪人，季度物流报表则被冻住了一周。' },
    },
  },
  dis_gridout_battery: {
    title: '轮流停电敲响配电网警钟',
    text: '{energySource}在用电尖峰期出力波动，{country}近郊接连遭遇拉闸限电，能源官呈上社区微电网储能与工业错峰夜班两套急方。',
    media: { state: '电网调度中心全力维护高峰负荷平衡', market: '分布式储能与备用发电机咨询量大增', tabloid: '邻里借着烛光重拾{foodRitual}，竟没人低头刷屏' },
    options: {
      opt_a: { label: '斥资建设社区级微电网与储能库', outcome: '停电成了历史名词，技术派把变电站吹成了未来雕塑。', originTitle: '社区微电网储能网' },
      opt_b: { label: '要求高耗能工厂改排低谷夜班', outcome: '国库分文未花反倒省了钱，厂长和夜班保安一起喝光了双倍{civicDrink}。' },
    },
  },
  dis_smog_plate: {
    title: '冬季逆温把浓霾锁在盆地',
    text: '{transitMode}在灰白浓雾里像海底潜艇般缓行，{country}空气质量连亮警报，内阁争辩实行单双号限行还是免费发放空气滤芯。',
    media: { state: '环保与交管部门联合发布重污染天气提醒', market: '家用净化设备与滤材销量短线翻番', tabloid: '气象主播指着窗外白墙笑称今天能见度仅限杯口' },
    options: {
      opt_a: { label: '实施机动车单双号限行减排', outcome: '蓝天三天后重现，车主群里的吐槽声却绕城三圈不绝。' },
      opt_b: { label: '采购发放免费家用空气净化滤芯', outcome: '大家出行自由得以保留，只是滤芯黑得比财政报告还快。' },
    },
  },
  dis_sinkhole_plaza: {
    title: '闹市路面塌陷吞掉半个站台',
    text: '{transitMode}主站前昨夜突然塌出大坑，勘察指向{country}过度抽取地下水，市政厅权衡叫停深井抽水还是速凝混凝土连夜填平。',
    media: { state: '应急部门迅速封控塌陷区域未致人员伤亡', market: '地下管网检测与速凝水泥需求上升', tabloid: '路人隔着围挡给大坑起了雅号并排队打卡留念' },
    options: {
      opt_a: { label: '冻结地下水开采并修复暗河', outcome: '地基慢慢停止下沉，依赖廉价井水的工厂连夜重算成本。', originTitle: '地下水禁采稳基令' },
      opt_b: { label: '注入速凝混凝土火速恢复通车', outcome: '周一早高峰准时畅通，地质学家只在备忘录里画了个问号。' },
    },
  },
  dis_acidrain_stack: {
    title: '酸雨把百年雕像蚀出麻点',
    text: '{heritageGuild}怒气冲冲捧着被酸雨腐蚀的石雕碎屑闯进议会，{country}环保署提出强制冶炼厂装脱硫塔或给古迹刷透明树脂膜。',
    media: { state: '文物保护与工业减排联席会议召开', market: '烟气脱硫设备商与传统冶炼厂悲喜各异', tabloid: '老雕像刷完亮面漆在阳光下反光得像新出厂手办' },
    options: {
      opt_a: { label: '强制工业烟囱加装脱硫除尘塔', outcome: '雨水恢复清冽，老工匠热泪盈眶，重工业利润表略微发青。' },
      opt_b: { label: '先给古迹群涂覆防酸透明树脂', outcome: '工厂机器一刻没停，文物修复师边刷漆边默默叹气。' },
    },
  },
  dis_asteroid_drill: {
    title: '近地小行星虚惊引发备灾辩论',
    text: '{sciFiTwist}尚未完工，天文台先测出一颗掠地岩石的微小撞击概率，{country}科学界力主合建偏转雷达，务实派只想多囤城市粮仓。',
    media: { state: '空间监测机构强调轨道风险极低但保持跟踪', market: '深空雷达与应急耐储粮板块同步异动', tabloid: '{mediaTrope}连夜算出岩石若改道大概会先砸中税局大楼' },
    options: {
      opt_a: { label: '出资参与国际深空偏转监测阵', outcome: '科研声望节节攀升，普通市民仍疑惑雷达能不能顺便修好信号。' },
      opt_b: { label: '扩建城市地下应急粮仓与水库', outcome: '货架稳如磐石民心大安，天文学家遗憾地收起了望远镜提案。' },
    },
  },
  econ_crash_bailout: {
    title: '区域银行挤兑风声四起',
    text: '{flagshipIndustry}资金链骤紧，{country}一家中型银行门前排起取款长队，央行急问：只保普通储户存款，还是连债券交易台一并注资。',
    media: { state: '金融监管机构重申银行体系流动性总体可控', market: '银行债利差剧烈波动，避险资产走强', tabloid: '排队大爷自带折凳与{civicDrink}，顺便交流起炒股心得' },
    options: {
      opt_a: { label: '兜底普通储户存款，债主自担亏损', outcome: '菜市场大妈拍手称快，机构债券经理默默取消了年度晚宴。' },
      opt_b: { label: '举债全额注资稳住金融交易盘', outcome: '同业市场立刻止血回暖，公债数字与街头怨气一起悄悄抬高。' },
    },
  },
  econ_inflation_basket: {
    title: '民生菜篮子价格连月蹿升',
    text: '{foodRitual}的食材账单三个月涨了一截，{country}街头热议物价，财政部提议给主食设限价，央行则紧盯着加息按钮。',
    media: { state: '统计局发布季度居民消费价格指数变动说明', market: '食品零售与债券收益率对政策风声高度敏感', tabloid: '连{satireTitle}都在午休时改吃自家带的冷三明治' },
    options: {
      opt_a: { label: '补贴并对主食实施临时限价', outcome: '餐桌立刻松了口气，只是货架空得比补货单写得还勤。', originTitle: '{foodRitual}主食限价令' },
      opt_b: { label: '果断上调基准利率压住通胀', outcome: '物价曲线被按住抬头，房贷族看着月供短信陷入长久沉默。', originTitle: '央行铁腕加息控通胀' },
    },
  },
  econ_boom_windfall: {
    title: '出口暴涨带来意外财政盈余',
    text: '{exportGood}在海外卖到断货，{country}国库账面多出一笔可观盈余，朝野激辩该提前还清公债，还是给每位居民发一笔红利支票。',
    media: { state: '本年度外贸顺差与税收收入双双超出预期', market: '主权信用展望获调升，消费板块翘首以待', tabloid: '市民已替还没影的红利支票安排好了三种花法' },
    options: {
      opt_a: { label: '集中偿还高息公共债务降杠杆', outcome: '评级机构频频点头致意，街头民众觉得喜悦略显抽象。' },
      opt_b: { label: '全民派发一次性景气红利支票', outcome: '{marketHub}当晚挤得水泄不通，经济学家在角落轻叹通胀风险。' },
    },
  },
  econ_other_guild: {
    title: '百年老铺迎战大型连锁商超',
    text: '{heritageGuild}联名递交陈情书，称外来巨型卖场把{country}街坊小店挤到墙角，商务部权衡减免小店规费还是放行旗舰商超入驻。',
    media: { state: '商务部门调研传统商业街区与现代零售协同发展', market: '连锁零售龙头选址计划受政策窗口影响', tabloid: '老掌柜扬言若卖场开进巷口就举办免费试吃持久战' },
    options: {
      opt_a: { label: '减免传统小铺税费并设保护区', outcome: '老街烟火气完整保留，追求一站式低价的采购族略感遗憾。' },
      opt_b: { label: '引进旗舰大型商超激活商业规模', outcome: '税收与就业立竿见影，几位老师傅把招牌捐给了城市博物馆。' },
    },
  },
  econ_debt_bond: {
    title: '国债收益率上行逼紧筹资口',
    text: '{metroHub}债券屏幕一片微红，{country}新一期基建融资成本抬升，财长列出两策：发行侨民爱国零售债，或出让国道收费特许权。',
    media: { state: '财政部表示将优化债务期限与多元融资结构', market: '基建特许经营资产估值引来国际买家关注', tabloid: '收费站栏杆还没换老板，司机先学会了绕行乡间小道' },
    options: {
      opt_a: { label: '面向本国与侨民发行小额零售债', outcome: '筹资带着温情牌顺利落袋，只是未来几年的利息也得按时兑现。' },
      opt_b: { label: '出让部分干线收费特许经营权', outcome: '国库瞬间进账丰厚，通勤族对着新调价的收费牌翻起白眼。' },
    },
  },
  econ_tradewar_quota: {
    title: '海外口岸突然卡紧本地货品',
    text: '{exportGood}在主要买家海关被层层复检，{country}出口商急得直跺脚，外交与贸易团队争论是对等设配额反制，还是急办替代买家展销会。',
    media: { state: '贸易部门就单边通关壁垒向有关方提出严正交涉', market: '外向型制造企业加速评估多元化订单渠道', tabloid: '滞港集装箱里的样品差点被海关猫咪当成新沙发' },
    options: {
      opt_a: { label: '出台对等关税配额强势反制', outcome: '国内掌声震天、关税进账，两头港口却同时安静了下来。' },
      opt_b: { label: '拨款火速举办多元海外买家洽谈会', outcome: '新航线签下一批试水单，强硬派批评此举不够解气。' },
    },
  },
  econ_chips_fab: {
    title: '芯片封测巨头抛出落户竞标',
    text: '{flagshipIndustry}迎来升级良机，一家芯片厂邀请{country}竞标新园区：豪掷重金建本土洁净室，还是低成本加入跨境设计联盟。',
    media: { state: '产业部门评估高端半导体供应链本土化方案', market: '电子园区用地与精密水电配套概念升温', tabloid: '招商册把本地水质夸得像能直接洗净纳米晶圆' },
    options: {
      opt_a: { label: '重金补贴兴建本土封测洁净室', outcome: '无尘车间拔地而起，水电管网和财政储备同时瘦了一圈。', originTitle: '本土芯片洁净室补贴' },
      opt_b: { label: '轻资产加入跨国芯片开源设计池', outcome: '工程师迅速接轨国际前沿，本土厂房派仍惦记着摸得着的产线。' },
    },
  },
  econ_housing_zoning: {
    title: '年轻通勤族被高房价挤出城心',
    text: '{youthTrend}据点周边房租连年飙涨，{country}毕业生通勤越拉越长，规划署递上放宽轨交沿线容积率与封顶按揭利率两份方案。',
    media: { state: '住建与规划部门研究青年群体安居支持措施', market: '轨交沿线旧改预期牵动地产与建材板块', tabloid: '合租广告把“能看到{civicLandmark}屋角”写成了加价理由' },
    options: {
      opt_a: { label: '放宽{transitMode}沿线容积率多盖楼', outcome: '新公寓如雨后春笋冒头，老街区邻里为采光吵了整整一夏。', originTitle: '轨交沿线高密扩容令' },
      opt_b: { label: '财政贴息封顶首套房按揭利率', outcome: '刚需买家眉开眼笑，财政账本和商业银行息差双双喊疼。' },
    },
  },
  econ_tax_digital: {
    title: '跨国应用把营收悄悄记在海外',
    text: '{youthTrend}里最火的几款跨国软件在{country}赚得盆满钵满，纳税单却薄如蝉翼，税务局请示开征数字销售税还是用研发抵扣换留人。',
    media: { state: '税务总局研究完善跨境数字服务税收征管规则', market: '跨国科技服务商密切关注本地税率动向', tabloid: '会计师感叹服务器明明在云端，账单却总飘去晴朗小岛' },
    options: {
      opt_a: { label: '开征本地数字服务销售税', outcome: '国库进账立竿见影，应用订阅费悄无声息涨了两枚硬币。' },
      opt_b: { label: '改以本地研发薪酬抵税换取设点', outcome: '几座研发中心顺利落地招人，国库短期先让出了一块蛋糕。' },
    },
  },
  econ_crypto_sandbox: {
    title: '街角小店冒出成排数字币兑换亭',
    text: '{marketHub}巷口一夜冒出闪着绿灯的代币机，{country}央行行长皱紧眉头：设持牌监管沙盒观察，还是一刀切叫停无储备钱包。',
    media: { state: '金融监管部门提示公众防范无背书虚拟代币风险', market: '金融科技合规概念与电力监测板块出现波动', tabloid: '摊主称收代币全凭缘分，找零还是只认脆生生纸币' },
    options: {
      opt_a: { label: '设立持牌有限监管沙盒试点', outcome: '创业者欢呼创新高地，合规官半夜三点还在盯链上警报。' },
      opt_b: { label: '果断禁止无足额储备代币钱包', outcome: '散户免于一夜归零，极客论坛把央行编进了说唱段子。' },
    },
  },
  econ_strike_rail: {
    title: '通勤司机要求推行四天轮班制',
    text: '{transitMode}车库门前拉起整齐横幅，{country}工会要求涨薪并缩短排班，内阁必须在分阶段加薪协议与开放私营接驳牌照间抉择。',
    media: { state: '劳资调解委员会正就公共交通排班方案展开磋商', market: '早高峰通勤替代出行与共享载具订单暴增', tabloid: '不少白领顺理成章以“等车”为由多喝了两杯{civicDrink}' },
    options: {
      opt_a: { label: '签署分阶段加薪与弹性轮班协议', outcome: '车轮迅速重新滚动，司机笑脸迎客，运营补贴单胖了一圈。' },
      opt_b: { label: '放开私营中小巴临时接驳牌照', outcome: '运力倒是五花八门地补齐了，工会喇叭声在广场响到天黑。' },
    },
  },
  econ_tariff_wto: {
    title: '降税时间表让本土老厂直冒冷汗',
    text: '{flagshipIndustry}中小厂主围在商务部台阶前，抱怨入世减税让{country}进口货涌入太猛，内阁考虑按期降税还是申请临时保障暂停。',
    media: { state: '经贸部门回应多边关税减让安排与产业转型关切', market: '进口消费品价格走低，本土传统制造承压', tabloid: '货架上外国饼干降价那天，老牌饼干盒悄悄换大了字体' },
    options: {
      opt_a: { label: '信守时间表按期推进关税减让', outcome: '国际口碑与消费选择双赢，部分老旧产线被迫含泪转行。' },
      opt_b: { label: '援引条款申请阶段性保障暂停', outcome: '老厂赢得宝贵喘息期，贸易伙伴在会场上集体推了推眼镜。' },
    },
  },
  econ_pension_cliff: {
    title: '人口老龄化逼近养老金平衡线',
    text: '{festival}里银发方阵越来越庞大，{country}精算师递来红色预警：把退休年龄与预期寿命挂钩，还是划拨绿色国债收益填坑。',
    media: { state: '社保基金精算报告引发全社会跨代际大讨论', market: '长期绿色债券与银发康养产业受机构青睐', tabloid: '职场新人算出自己退休那天刚好能坐上{sciFiTwist}' },
    options: {
      opt_a: { label: '逐步将退休年龄与预期寿命挂钩', outcome: '社保账本长舒一口气，茶水间怨气浓得能泡开三壶茶。', originTitle: '弹性延迟退休法案' },
      opt_b: { label: '专项划拨绿色基建债券收益补库', outcome: '长辈与年轻人齐声点赞，财政部只好连夜另找基建预算。' },
    },
  },
  pol_parliament_filibuster: {
    title: '预算案卡在马拉松式冗长辩论',
    text: '{civicLandmark}已连续挑灯辩论三十小时，反对派把食谱都念进了{country}预算案，执政党权衡强行限时钟还是吸纳对手附加条款。',
    media: { state: '议会就年度财政预算草案继续开展深入审议', market: '财政拨款进度延迟令承包商略显观望', tabloid: '议员念到{foodRitual}配料表时，速记员肚子响彻全场' },
    options: {
      opt_a: {
        label: '动用政治资本强行启动辩论限时',
        outcome: '预算案赶在零点前落槌通过，反对派气得把话筒盖得山响。',
        fallbackOutcome: '政治筹码不足以压住议场，辩论拖到清晨才勉强折中收场，威信略损。',
      },
      opt_b: { label: '吸纳在野党民生附加条款换取过关', outcome: '各派握手言欢合影留念，预算单末尾多出十几条地方小工程。' },
    },
  },
  pol_protest_plaza: {
    title: '学生因票价在广场搭起帐篷阵',
    text: '{civicLandmark}台阶前排满彩色帐篷，{country}高校学子抗议{transitMode}票价上调，内政部请示举办直播听证会还是划定外围公园集会区。',
    media: { state: '市政部门呼吁各界通过理性对话反映交通诉求', market: '市中心商圈人流短线绕行外围街道', tabloid: '帐篷区甚至自发支起免费{civicDrink}摊与期末复习角' },
    options: {
      opt_a: { label: '举办电视直播市民听证会正面回应', outcome: '辩论金句刷屏全网，票价折中微调，自由派盛赞民主风度。' },
      opt_b: { label: '礼貌劝导移至外围指定公园表达', outcome: '中心广场次日恢复整洁秩序，学生报社则登了整版讽刺漫画。' },
    },
  },
  pol_scandal_invoice: {
    title: '部委晚宴天价发票引爆全网段子',
    text: '{bureaucracyProp}里滑出一张沾着酱汁的晚宴报销单，{country}网民把一盘配菜价格做成表情包，幕僚问：公开全部账本还是私下斡旋摆平。',
    media: { state: '相关部门表示已责成审计机构核查公务接待明细', market: '高端餐饮接待订单短期明显降温', tabloid: '{mediaTrope}连夜评出年度最贵{foodRitual}金叉奖' },
    options: {
      opt_a: { label: '彻底公开历年账本交给独立审计', outcome: '几名主管引咎离席，虽一时尴尬，政府公信力反而止跌回升。' },
      opt_b: {
        label: '动用秘密经费由中间人私下退赔降温',
        outcome: '风波在周末前悄然平息，只有审计员对那页空白存根眨了眨眼。',
        fallbackOutcome: '秘密账户余额告急没能堵住嘴，周日报纸把整本发票印成了特刊。',
      },
    },
  },
  pol_other_holiday: {
    title: '议会热议增设新文化纪念日',
    text: '{festival}刚落幕，议员们顺势提议为{country}再添一天全国纪念日，焦点在于设为带薪狂欢假还是定为全民社区志愿服务日。',
    media: { state: '立法机构就增设公共文化纪念日征询社会意见', market: '文旅消费板块与制造企业对假期安排观点各异', tabloid: '网友一致表示只要不用早起，纪念哪块历史砖头都行' },
    options: {
      opt_a: { label: '正式批准为全国带薪文化假日', outcome: '烧烤炉与车票瞬间售罄，厂长看着排班表挤出礼貌微笑。' },
      opt_b: { label: '定为全民植树与社区志愿服务日', outcome: '公园种满新树苗、街道亮堂不少，想补觉的上班族略显幽怨。' },
    },
  },
  pol_election_audit: {
    title: '地方计票焦灼引发复核之争',
    text: '{bureaucracyProp}堆成小山，{country}几个选区票差微弱引发重新计票，选委会面临抉择：逐张公示纸质回执，还是采购电子计票亭提速。',
    media: { state: '选举管理机构严格依法推进选票复核与信息公开', market: '政务信息化与安全印务供应商双双受关注', tabloid: '监票员靠三壶{civicDrink}撑到天亮，数羊时都在报票数' },
    options: {
      opt_a: { label: '公开全部纸质票据回执人工复核', outcome: '结果虽晚出两天，各党派对着厚厚纸箱都没了脾气。' },
      opt_b: { label: '全面升级防篡改电子计票终端', outcome: '计票速度快到像发快递，传统派却坚持“摸得到纸才踏实”。' },
    },
  },
  pol_coup_rumor: {
    title: '深夜驻军演练引来流言满天飞',
    text: '{mediaTrope}突然疯传郊外兵营深夜灯火通明，{country}街头耳语不断，安全顾问给出两策：提前轮换高阶将领，或提高营房补贴安军心。',
    media: { state: '国防部澄清系例行夜间战备拉动呼吁勿信谣言', market: '汇市早盘小幅抖动后逐步恢复平静', tabloid: '原是营区食堂新锅试火，不过评论区依然编出了八集谍战剧' },
    options: {
      opt_a: {
        label: '果断提前轮换部分高阶驻军将领',
        outcome: '文官体制权威得到重申，几位老将军临别敬礼格外僵硬。',
        fallbackOutcome: '贸然调动遭遇冷处理与推诿，流言反倒多发酵了半个月。',
      },
      opt_b: { label: '拨款改善基层营房与军属津贴', outcome: '军营怨气烟消云散、士气高涨，文官议员暗自嘀咕预算偏斜。' },
    },
  },
  pol_referendum_clock: {
    title: '夏令时存废请愿冲破法定门槛',
    text: '{civicDrink}摊前的早起族联名集齐签名，要求{country}彻底取消一年两度的拨表折腾，内阁权衡交付全民公投还是交由专家委定夺。',
    media: { state: '关于调整标准时制与夏令时安排的联署进入受理程序', market: '航空铁路时刻表与能源负荷测算同步启动', tabloid: '全城只有老式微波炉时钟靠半年一次“自然校准”大获全胜' },
    options: {
      opt_a: { label: '付诸具有约束力的全民公投决定', outcome: '投票率竟高过地方议会选举，民众为了多睡一小时空前团结。' },
      opt_b: { label: '委托科学评估委员会直接拍板', outcome: '方案兼顾电网与跨国交易时刻，民众吐槽专家从不挤早班车。' },
    },
  },
  pol_census_paper: {
    title: '十年人口普查进度严重落后',
    text: '{bureaucracyProp}发出去一半还没收回，{country}统计署告急：雇佣大批社区普查员上门敲门，还是直接并网税务与户籍库自动核验。',
    media: { state: '全国人口普查进入攻坚阶段呼吁居民积极配合', market: '短期社区用工与政务数据清洗需求增长', tabloid: '普查员上门收获了十二杯热茶和三位热心阿姨的相亲名单' },
    options: {
      opt_a: { label: '雇佣本地社区普查员逐户访谈', outcome: '数据温暖详实还顺手创造了岗位，就是鞋底补贴花掉不少。' },
      opt_b: { label: '合并税务与公共登记数据自动核算', outcome: '省钱又神速，隐私倡导者立刻抱着法规手册坐到了大门前。' },
    },
  },
  pol_constitution_term: {
    title: '修宪评估抛出权力制衡难题',
    text: '{civicLandmark}里的法学泰斗交出厚厚蓝皮书，建议重塑{country}行政与立法边界：强化上院审查权，还是简化内阁政令审批流程。',
    media: { state: '宪政制度评估委员会向议会提交年度咨询报告', market: '长期政策可预期性成为外资机构热议焦点', tabloid: '街头辩论从政体一直吵到谁该拥有遥控器最终否决权' },
    options: {
      opt_a: { label: '强化上院监督与行政制衡条款', outcome: '法治声誉与舆论好评飙升，紧急法案推进速度则像老牛拉车。' },
      opt_b: { label: '精简审批流程扩大内阁政令效率', outcome: '大项目批文一路绿灯，法学院教授连夜发表了万字忧思录。' },
    },
  },
  pol_bureaucracy_portal: {
    title: '办张营业执照要排半天长队',
    text: '{bureaucracyProp}盖满七个章才算走完一半流程，{country}小店主叫苦连天，政务署提议砸钱建一站式网办门户，或先增开晚间人工窗口。',
    media: { state: '政务服务部门推出优化营商环境提速讨论方案', market: '电子政务系统集成商迎来招标窗口期', tabloid: '排队大厅的常客甚至推选出了自己的{satireTitle}' },
    options: {
      opt_a: { label: '投资建设“一网通办”数字门户', outcome: '执照三分钟出证，老办事员依依不舍地擦亮了退休印章盒。' },
      opt_b: { label: '增聘人手加开晚间与周末窗口', outcome: '不会用电脑的长辈连连称赞，印泥消耗量再创年度纪录。' },
    },
  },
  pol_lobby_register: {
    title: '行业协会代拟法案条文惹争议',
    text: '{flagshipIndustry}几家大公会悄悄递上“范本条款”，{country}媒体发现连标点都一字未改，议会考虑强制公开游说记录还是改建联合咨询委。',
    media: { state: '议会道德委员会审议行业代表参政透明化规则', market: '合规披露成本与政策沟通机制受到企业关注', tabloid: '记者调侃那份法案唯一原创的部分是封面页的日期' },
    options: {
      opt_a: { label: '立法强制公开全部游说会面日志', outcome: '阳光照进走廊赢得一片赞叹，商会茶叙瞬间冷清了大半。' },
      opt_b: { label: '设立政企联合咨询委员会规范对接', outcome: '产业建言顺畅落地、税收提振，监督团体依然举着放大镜紧盯。' },
    },
  },
  pol_media_broadcaster: {
    title: '公共电视台收视滑坡求生记',
    text: '{mediaTrope}把年轻观众全拐去了新媒体平台，{country}公共广播集团赤字扩大，文化部权衡资助地方独立新闻室还是放开国营台插播广告。',
    media: { state: '公共广电机构召开全媒体转型与内容创新座谈会', market: '广告主对传统广播黄金时段报价趋于理性', tabloid: '老播音员被迫试穿卫衣录预告片，表情宛如宣读防空警报' },
    options: {
      opt_a: { label: '专项资助地方独立深度新闻室', outcome: '优质调查报道接连出圈，偶尔把内阁自己也写得脸红心跳。' },
      opt_b: { label: '允许公共台引入商业赞助与广告', outcome: '账面立刻扭亏为盈，严肃新闻刚播完就响起洗洁精欢快神曲。' },
    },
  },
  pol_court_backlog: {
    title: '商事官司排期拖到三年开外',
    text: '{bureaucracyProp}把法院档案室塞到关不上门，{country}中小企业等判决等到头发花白，司法部建议扩建调解委员会或上线数字小额速裁。',
    media: { state: '司法机关推出多元解纷举措力争压缩案件积压', market: '合同履约效率改善预期利好中小商业信贷', tabloid: '有对争一块招牌的原被告等开庭等成了每逢{festival}互送礼的熟人' },
    options: {
      opt_a: { label: '扩充社区与商会专业调解委员会', outcome: '大半纠纷在喝完一壶{civicDrink}前握手言和，邻里和气不少。' },
      opt_b: { label: '上线在线小额商事快速裁决通道', outcome: '积案如雪消融、商界叫好，老律师吐槽少了法庭上的戏剧感。' },
    },
  },
  pol_union_gig: {
    title: '街头配送骑手自发组建行会',
    text: '{marketHub}外穿制服的配送员越聚越多，{country}零工群体呼吁明确保障，劳工部列出两案：承认集体谈判权，或补贴可携带个人保障账户。',
    media: { state: '人社部门调研新就业形态劳动者权益保障路径', market: '即时配送平台用工成本与服务费率面临重估', tabloid: '骑手代表开会间隙还不忘顺手接了两单热腾腾的{foodRitual}' },
    options: {
      opt_a: { label: '赋予零工骑手正式集体谈判权', outcome: '底薪与雨天津贴写进协议，平台顺手把配送费悄悄调高了一格。' },
      opt_b: { label: '推出跨平台可携带社保储蓄账户', outcome: '弹性接单与成长速度双保全，工会代表觉得步子还是太小。' },
    },
  },
  pol_decentral_mayor: {
    title: '各省市长联名要求多留税源',
    text: '{metroHub}与各地市政厅联手向中央喊话，希望在{country}增值税盘子里多留一块自用，财长权衡下放地方财权还是汇总做均等化转移支付。',
    media: { state: '央地财政分配协调会议就税源共享展开热烈讨论', market: '地方市政债与区域基建项目前景出现分化', tabloid: '富裕市长与偏远镇长在茶歇时各自把算盘拨得噼啪作响' },
    options: {
      opt_a: { label: '下放部分增值税留成激活地方', outcome: '核心城市基建与招商火力全开，偏远省份赶紧发来加急电报。' },
      opt_b: { label: '集中统筹注入全国均衡发展基金', outcome: '落后地区修通了新路与校舍，大城市市长满脸写着“又帮交学费”。' },
    },
  },
  pol_amnesty_fines: {
    title: '陈年小额罚单堆成财政死账',
    text: '{transitMode}逃票与违停陈年罚单在{country}积压成山，催缴邮费都快贵过罚款，内阁考虑来一次百年特赦，还是允许用公园志愿劳动抵扣。',
    media: { state: '市政执法部门清理历年小额未结行政罚单台账', market: '市政催缴外包成本有望随积案清理回落', tabloid: '最老的一张罚单开出时，违停车主如今已在帮孙子挑自行车' },
    options: {
      opt_a: { label: '宣布一次性小额陈年罚单特赦', outcome: '市民欢呼松绑、卷宗一键清空，按时交罚款的老实人撇了撇嘴。' },
      opt_b: { label: '推出公园清理志愿工时折抵罚单', outcome: '全城花坛被修剪得像皇家园林，只是偷懒者腰酸背痛了三天。' },
    },
  },
  pol_surveillance_cam: {
    title: '交通探头厂商兜售人脸比对包',
    text: '{infraBottleneck}的摄像头准备换代，供应商热情向{country}推销全城生物识别插件，内政部争论干脆拒装还是仅限大型枢纽启用。',
    media: { state: '安全与隐私评估组审议公共场所图像采集规范', market: '安防视觉算法企业关注市政采购合规边界', tabloid: '市民开始研究戴着{festival}彩绘面具过斑马线是否合乎交规' },
    options: {
      opt_a: { label: '明确否决人脸识别插件守住隐私', outcome: '公民团体与海外观察员一致点赞，警方则得靠老办法盯线索。' },
      opt_b: { label: '严格限定仅在大型交通枢纽启用', outcome: '车站扒手绝迹、破案提速，隐私专栏连续三周发表尖锐质疑。' },
    },
  },
  pol_monarchy_heritage: {
    title: '古宫偏殿屋顶漏雨谁来定调',
    text: '{civicLandmark}旁的百年宫苑偏殿瓦片松动，{country}文化界分成两派：原样修缮保留礼仪殿堂，还是改造成亲民公共历史博物馆。',
    media: { state: '国家古建筑修缮与活化利用方案公开征求意见', market: '文旅门票预期与传统建材工坊订单升温', tabloid: '一只常驻宫墙的橘猫成为两派唯一同意保留的“荣誉馆员”' },
    options: {
      opt_a: { label: '按传统规制原貌修复礼仪殿堂', outcome: '外宾来访气派十足，{heritageGuild}为手艺传承激动不已。' },
      opt_b: { label: '翻新开放为全民平价历史博物馆', outcome: '周末研学家庭挤满展厅、文创热卖，守旧派嘀咕少了肃穆感。' },
    },
  },
  pol_coalition_cabinet: {
    title: '执政联盟小党扬言甩手退席',
    text: '{civicLandmark}走廊里气氛紧张，联盟里的关键小党因绿能议题威吓撤出{country}内阁，首相权衡让出环境部席位还是硬撑精简少数派预算。',
    media: { state: '执政联盟各党高层就内阁分工举行闭门磋商', market: '政局协商节奏牵动本地股债短线波动', tabloid: '党鞭一晚上喝光四杯{civicDrink}，笑称自己其实在经营幼儿园' },
    options: {
      opt_a: { label: '礼让环境部席位换取联盟稳固', outcome: '内阁危机顺利化解、环保议程提速，工业游说团顿时坐立不安。' },
      opt_b: { label: '拒绝让步转推精简版少数派预算', outcome: '财政瘦身博得商界喝彩，今后每次表决都像走钢丝一样刺激。' },
    },
  },
  pol_whistle_shield: {
    title: '办事员泄出采购比价电子表',
    text: '{bureaucracyProp}的内部比价表昨夜现身网络，暴露{country}某批办公椅贵得离谱，内阁面临抉择：立法保护吹哨人，还是收紧内部涉密等级。',
    media: { state: '纪检与采购监管部门已介入核实网传比价清单', market: '政府办公采购招标流程透明化预期增强', tabloid: '网友认真考证那把天价转椅是不是能自带{civicDrink}加热功能' },
    options: {
      opt_a: { label: '出台吹哨人法律保护盾并整顿采购', outcome: '报价虚高现象大幅收敛，各部门主管开会时说话突然客气起来。' },
      opt_b: { label: '收紧文件密级与内部流转权限', outcome: '行政纪律瞬间肃然无声，媒体则把封口令画上了周日头版。' },
    },
  },
  war_skirmish_outpost: {
    title: '边境哨所摩擦惊动山谷小镇',
    text: '{transitCorridor}尽头的边防哨所传出零星交火警报，{country}边境集市骤然冷清，军方与外交部争辩立即启动热线核查还是增援前沿阵地。',
    media: { state: '外交与边防部门呼吁保持克制避免局势升级', market: '边境贸易运保费率与防务概念短线抬头', tabloid: '误闯隔离带的几只牧羊成了唯一淡定吃草的现场目击者' },
    options: {
      opt_a: { label: '启动双边热线联合调查降温', outcome: '边境集市三天后重开烟火气，鹰派议员抨击姿态过于温和。' },
      opt_b: { label: '调派机动部队加固前沿哨所', outcome: '威慑力拉满、边境居民心安，国际调停官皱眉发来关切函。' },
    },
  },
  war_worldwar_mobilize: {
    title: '大国阵营拉扯逼近选边时刻',
    text: '{mediaTrope}整晚都在播报远方集团军演消息，{country}被迫思考在大国对峙中的站位：宣布武装中立自保，还是派舰队参与联合护航。',
    media: { state: '国家安全会议全面评估国际战略格局最新演变', market: '航运险费与避险贵金属报价同步上扬', tabloid: '市民冲进{marketHub}多囤了两罐茶叶，以备边看新闻边压惊' },
    options: {
      opt_a: { label: '庄严宣布武装中立专注本土安全', outcome: '民生平静、市场松气，外部盟友则在声明里少写了两句客套话。' },
      opt_b: { label: '承诺派遣护航力量分担同盟防务', outcome: '军事合作与国际分量大增，家里军属却把日历圈得密密麻麻。' },
    },
  },
  war_nuke_doctrine: {
    title: '民防手册突然在社交网翻红',
    text: '{youthTrend}群组不知怎的转发起一本泛黄民防小册子，引发{country}全民热议核威慑：拨款升级地下防空警报，还是签署无核区倡议。',
    media: { state: '民防机构说明应急避险知识普及属常态化工作', market: '应急手电与地下人防工程维护需求微升', tabloid: '年轻人把防空包清单改成了“{foodRitual}罐头配充电宝指南”' },
    options: {
      opt_a: { label: '全面翻新地下掩体与防空警报网', outcome: '试鸣那天声震全城、战备扎实，就是吓翻了好几桌下午茶。' },
      opt_b: { label: '高调签署区域无核化倡议宣言', outcome: '和平外交赢得满堂喝彩，军方参谋在白板前默默画下备选线。' },
    },
  },
  war_other_reserve: {
    title: '老旧预备役仓库迎来翻新十字路',
    text: '{sportObsession}休赛期，一群预备役志愿者提出改造{country}闲置军需库：转型专业抗灾救援队，还是更新一批装甲输送车。',
    media: { state: '国防动员部门研究预备役力量平战结合改革方案', market: '应急救援装备与特种车辆采购迎来评估', tabloid: '仓库最深处还翻出二十年前没拆封的军用饼干，硬得能当门挡' },
    options: {
      opt_a: { label: '改组为专业化民防抗灾救援队', outcome: '冲锋舟与破拆剪很快在汛期立了大功，民众争相送来热汤。' },
      opt_b: { label: '采购新一代轮式装甲输送车辆', outcome: '阅兵方阵威风凛凛、战力跃升，环保人士盯着油耗表直摇头。' },
    },
  },
  war_blockade_stockpile: {
    title: '远洋咽喉风声推高全球运价',
    text: '{energySource}虽分担了部分负荷，远方海运咽喉紧张仍令{country}货轮保费飙升，内阁权衡扩建战略燃料库还是拓宽陆路铁路联运。',
    media: { state: '能源与交通部门联合评估外部通道波动应对预案', market: '航运指数跳涨，储油罐与跨国班列受青睐', tabloid: '连{marketHub}卖进口柠檬的大叔都学会了分析海峡地图' },
    options: {
      opt_a: { label: '增建战略燃料与应急物资储备库', outcome: '底气十足不怕断供，只是储罐维护和碳账本同样沉甸甸。' },
      opt_b: { label: '投资打通多元化{transitCorridor}陆运线', outcome: '货运不再把鸡蛋放一只篮子里，沿线邻国也纷纷拍手欢迎。' },
    },
  },
  war_cyberwar_grid: {
    title: '电力调度网捕获境外试探流量',
    text: '{energySource}监控台昨夜拦截一连串异常扫描，{country}网安中心急请批示：改用物理隔离继电器守底线，还是组建主动网防司令部。',
    media: { state: '关键信息基础设施防护体系成功抵御异常探测', market: '工业网络安全与硬件隔离设备板块走强', tabloid: '老电工得意地表示：“拔掉网线那一招，三十年不过时”' },
    options: {
      opt_a: { label: '全面部署物理隔离与离线备份网', outcome: '黑客对着拔了网线的开关束手无策，调度员只好多跑两步楼梯。' },
      opt_b: { label: '斥资组建主动网络防御司令部', outcome: '反制实力与技术人才齐飞，隐私团体忧心监控工具越界。' },
    },
  },
  war_drone_swarm: {
    title: '廉价多旋翼改写现代侦察课本',
    text: '{flagshipIndustry}的航拍零件竟成了新防务热词，{country}国防委讨论：优先采购反无人机干扰器，还是大规模培训本土飞手梯队。',
    media: { state: '防务科研机构关注低空小型飞行器防护与规范', market: '射频干扰与民用飞控培训产业链升温', tabloid: '公园大爷的风筝因飞得太高险些被误判为“神秘编队”' },
    options: {
      opt_a: { label: '重点采购反无人机电子干扰盾', outcome: '要地低空稳如铁桶，顺便治住了偷拍{sportObsession}赛场的黑飞。' },
      opt_b: { label: '规模化建设本土飞手与战术梯队', outcome: '不对称战力直线蹿升，航模协会成员一夜成了抢手教官。' },
    },
  },
  war_mercenary_ban: {
    title: '私营安保公司高薪挖角退役兵',
    text: '{transitCorridor}沿线商队频雇武装护卫，几家私营安保公司四处招揽{country}老兵，议会权衡从严发牌限制，还是外包部分车队护航。',
    media: { state: '相关部门研究规范涉外私营安保企业资质监管', market: '跨境物流安保外包成本引发货主讨论', tabloid: '招聘海报写得比度假村还诱人，唯独小字注着“自备防晒与头盔”' },
    options: {
      opt_a: { label: '严格立法限牌并收归国家监管', outcome: '法治边界清晰赢得国际赞誉，几家商队老板愁起了护航账单。' },
      opt_b: { label: '有条件聘用分担外围车队护航', outcome: '货运通道立时安稳省心，外交官则在国际论坛忙着写解释信。' },
    },
  },
  war_peacekeep_blue: {
    title: '联合国致函商请派驻工兵医疗营',
    text: '{civicLandmark}收到一封蓝色徽章急件，联合国商请{country}支援海外维和医疗与修路任务：派本国蓝盔营出征，还是改捐专项后勤经费。',
    media: { state: '外交部表示正积极评估参与联合国维和行动请求', market: '野战医疗器材与工程补给采购受关注', tabloid: '官兵打包行李时没忘塞进整箱{civicDrink}，打算教友军怎么冲泡' },
    options: {
      opt_a: { label: '派遣精干工兵与医疗维和营出征', outcome: '蓝盔赢得国际盛誉与实战经验，送行站台洒满不舍的泪光。' },
      opt_b: { label: '提供大额专项后勤与装备捐助', outcome: '国际义务体面履行、子弟兵平安在家，财政单上划去厚厚一笔。' },
    },
  },
  war_armsrace_budget: {
    title: '邻国亮出新一代远程警戒雷达',
    text: '{mediaTrope}连日回放周边防务展的新雷达画面，{country}安全圈顿时热议：追加预算对等采购升级，还是倡议签署区域军事透明条约。',
    media: { state: '防务发言人强调维护地区战略平衡与和平稳定', market: '军工电子板块短线走强，财政赤字预期升温', tabloid: '网友关心那口大锅雷达转起来会不会顺便烤焦路过海鸥' },
    options: {
      opt_a: { label: '追加军费同步升级国产警戒雷达', outcome: '空情网滴水不漏、鹰派满面春风，民生部委默默捂紧钱包。' },
      opt_b: { label: '牵头推动区域军力透明互信条约', outcome: '省下巨额军费赢得国际掌声，防务专家叮嘱千万留好核查条款。' },
    },
  },
  war_navy_patrol: {
    title: '关键水道海盗险费一路走高',
    text: '{exportGood}经由远近水道与伙伴海港外运的保费翻番，{country}航运界呼吁行动：翻新主力巡逻艇护航，还是合资接入区域卫星追踪网。',
    media: { state: '交通与防务部门协力保障重点贸易水道通航安全', market: '海事保险与卫星船舶定位服务需求大涨', tabloid: '船长笑称如今望远镜里一半是货轮，一半是保险精算师' },
    options: {
      opt_a: { label: '翻新巡逻艇编队强化一线护航', outcome: '武装护航立竿见影压低劫船风险，船坞焊花亮了整个季度。' },
      opt_b: { label: '共建区域卫星追踪与预警共享网', outcome: '花小钱看清千里航迹赢得盟友赞许，传统水兵觉得少了炮声威风。' },
    },
  },
  war_airstrike_shelter: {
    title: '精确打击趋势倒逼民防大体检',
    text: '{metroHub}防务审计报告指出老式医院与变电站屋顶过于单薄，{country}内阁须决定优先加固医院掩体，还是扩建雷达拦截防空网。',
    media: { state: '国家防务与卫生部门联合评估关键民生设施韧性', market: '特种防护建材与防空电子产业受到关注', tabloid: '医院地下室刚加固完，最先受益的是不再漏水的病历柜' },
    options: {
      opt_a: { label: '优先加固医院屋顶与地下救护区', outcome: '医护与居民安全感大增，顺带扛住了{climateStress}的考验。' },
      opt_b: { label: '斥巨资扩建远程雷达与拦截网', outcome: '防空伞越撑越密实，财政赤字表则显得有点透心凉。' },
    },
  },
  war_insurgency_roads: {
    title: '偏远山谷走私团伙伏击缉私车',
    text: '{infraBottleneck}外的偏远峡谷昨夜响起枪声，一辆海关巡逻车遭伏击，{country}内阁权衡修路建诊所釜底抽薪，还是派机动巡警进山清剿。',
    media: { state: '执法部门已妥善处置偏远谷地治安事件并加强巡查', market: '区域乡村基建与边境执法装备预算受关注', tabloid: '山民吐槽平时寄封信都难，这回一天见了三拨穿制服的人' },
    options: {
      opt_a: { label: '砸钱修通山谷公路、学校与诊所', outcome: '合法生计取代了黑货生意，只是见效慢得考验财政耐心。', originTitle: '边远山谷通途民生计' },
      opt_b: { label: '迅速派遣机动巡逻队进山清剿', outcome: '走私据点很快销声匿迹，层层路卡也让正经果农皱起眉头。' },
    },
  },
  war_siege_granary: {
    title: '供应链兵推爆出“四天口粮”警报',
    text: '{marketHub}平时琳琅满目，兵棋推演却算出一旦断链{country}大城仅剩四天存粮，内阁讨论兴建都会巨型粮仓还是补贴近郊菜篮子农场。',
    media: { state: '粮食安全评估会议部署提升城市应急保供能力', market: '智慧粮储设施与都市近郊农业板块走强', tabloid: '演习消息刚出，{foodRitual}酱料就被抢空了两排货架' },
    options: {
      opt_a: { label: '兴建高标准都会地下储备粮仓', outcome: '谷堆满仓、战备底气十足，常年轮换保管费也不容小觑。' },
      opt_b: { label: '大力补贴近郊绿色蔬菜与农场带', outcome: '市民天天吃上更鲜嫩的时蔬，危机时也能就地撑起半张餐桌。' },
    },
  },
  war_spy_cipher: {
    title: '使馆信使揪出咖啡机里的窃听器',
    text: '{civicDrink}刚冲出一半，驻外使馆信使竟在底座摸出一枚微型窃听器，{country}安全部提议全面升级高强度加密专线，还是直接驱逐涉事武官。',
    media: { state: '外交部门强调将坚决维护驻外机构通信安全', market: '商用加密通信设备与安全审计需求走高', tabloid: '小报猜测那枚窃听器过去半年录下最多的情报是“今天少放糖”' },
    options: {
      opt_a: {
        label: '秘密全面换装高强度加密专线',
        outcome: '通信链路悄无声息完成换代，对方只收到满屏雪花杂音。',
        fallbackOutcome: '技术条件受限被迫采购折中方案，勉强堵上漏洞却漏了点颜面。',
      },
      opt_b: { label: '高调宣布驱逐数名涉事外方武官', outcome: '国民拍手称快、硬气十足，双边经贸签证窗口随即变冷。' },
    },
  },
};

export default EVENT_SKELETONS_A;
