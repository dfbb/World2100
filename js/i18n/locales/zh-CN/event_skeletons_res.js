/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, zh-CN).
 * Strictly uses RESOURCE_PACKS slots and reads naturally across all 6 tags including landlocked.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: '季节强风暴逼近关键转运枢纽',
    text: '{chokePoint}拉响大风预警，{crisisTrigger}威胁{country}通往{exportPartner}的补给线：重金修筑防浪防洪屏障，还是提前把物资转囤内陆安全仓。',
    media: { state: '交通与应急部门全力保障重点货运枢纽防风安全', market: '防护工程建材与内陆周转仓储租金短线走高', tabloid: '老话常说{folkSaying}，货代连夜把雨衣穿进了调度室' },
    options: {
      opt_a: { label: '斥资筑牢枢纽防浪防洪挡墙屏障', outcome: '高标准工程扛住了连番狂风，{localLobby}连呼睡得踏实。' },
      opt_b: { label: '把紧俏货品提前分拨至内陆备灾仓', outcome: '花小钱保住了货架不断档，只是风暴过后的转运车队跑断了腿。' },
    },
  },
  res_dis_drought_basin: {
    title: '流域久旱考验出口与居民用水',
    text: '{geoFeature}蓄水位连降数月，{country}生产与自来水管网同时吃紧：对灌溉与工业装表定量配水，还是重金上马太阳能净水与淡化厂。',
    media: { state: '水利部门启动流域节水调度与备用水源论证', market: '智能水表、再生水与光伏淡化技术板块受关注', tabloid: '市民把每滴洗菜水都精准安排上了浇花“再就业”' },
    options: {
      opt_a: { label: '实行分表定量配水严控高耗水户', outcome: '生态基流保住了体面，{localLobby}看着缩水的用水额度皱紧眉头。' },
      opt_b: { label: '兴建太阳能循环净水与淡化枢纽', outcome: '水龙头重新哗哗欢唱、科技加分，财政单则显得颇有分量。' },
    },
  },
  res_dis_tsunami_buoy: {
    title: '区域强震拉响流域与外港警报',
    text: '{exportPartner}远方海域突发震动，波及{country}依赖的{geoFeature}联防带：布设传感预警浮标与监测站，还是扩建高地应急集合绿地公园。',
    media: { state: '地震与水文监测网络与周边伙伴保持实时数据共享', market: '水文传感监测设备与城市避险公园建设获支持', tabloid: '演习那天全镇跑最快的是抱着宠物笼的杂货店老板' },
    options: {
      opt_a: { label: '合建深水与流域实时传感预警网', outcome: '提前几分钟的预警信号赢得国际赞誉，科研口碑同步跃升。' },
      opt_b: { label: '在低洼带旁扩建高地避险绿地公园', outcome: '平时是市民散步好去处，急时就是稳稳托底的安全高台。' },
    },
  },
  res_dis_locust_belt: {
    title: '暖风把迁徙蝗群推向核心谷地',
    text: '{geoFeature}上空出现密集蝗虫侦察报告，威胁{country}当季收成与{asset}周边补给：出动航空生物喷洒扑灭，还是先发农户保底灾害补贴券。',
    media: { state: '农业植保部门联合周边地区严密拦截迁徙虫情', market: '生物防治制剂与农产品现货报价出现短线波动', tabloid: '田边稻草人面对百万蝗虫首次露出了“这活超纲”的表情' },
    options: {
      opt_a: { label: '组织航空低毒生物制剂集中拦截', outcome: '成片农田安然抢收保住供应，部分田埂益虫也受了点委屈。' },
      opt_b: { label: '发放农户保底补贴券并鼓励生态防治', outcome: '乡亲们腰包稳稳兜底、土地免受重药，季度产值略微瘦身。' },
    },
  },
  res_dis_oilspill_slick: {
    title: '危化燃料载具在关键通道发生渗漏',
    text: '{chokePoint}附近一辆满载重油的运载载具擦碰渗漏，威胁{country}水域与生态：扣船扣车追缴严苛清污保证金，还是先清理主线火速复航。',
    media: { state: '环保与交通应急力量已迅速布设围油栏控制扩散', market: '航运物流保费与应急吸油材料股短线异动', tabloid: '{localLobby}和环保义工难得在岸边同时急得团团转' },
    options: {
      opt_a: { label: '严惩追缴清污保证金彻底修复水域', outcome: '水鸟与清澈水面赢得全球喝彩，货主则对着延期违约金发愁。' },
      opt_b: { label: '优先抢通主干通道保住贸易畅行', outcome: '通关税收丝毫未掉、车船照转，生态学家在岸边记下沉重一笔。' },
    },
  },
  res_dis_dam_silt: {
    title: '库区泥沙淤积拖低水电出力',
    text: '{geoFeature}上游冲下的泥沙逐年垫高库底，拖累{country}电站发电效率：重金清淤改造大功率机组，还是增设模块化径流式小型水堰。',
    media: { state: '能源水利团队评估水库清淤与梯级优化综合方案', market: '大型疏浚工程船与小型水轮机供应商同台竞标', tabloid: '清出的细沙质量太好，差点被建筑队当场包圆盖球场' },
    options: {
      opt_a: { label: '全面清淤并换装高功率主力机组', outcome: '电网基荷重新澎湃有力，只是河道底泥搅动让鱼群搬了回趟家。' },
      opt_b: { label: '沿支流改建生态友好径流小水堰', outcome: '鱼道畅通、发电灵活分散，大工程爱好者觉得不够气派。' },
    },
  },
  res_dis_glacier_melt: {
    title: '高山积雪退缩催生脆弱冰碛湖',
    text: '{geoFeature}高处积雪加速消融，新形成的堰塞湖悬在{country}水源上游：架设虹吸泄洪管稳步降水位，还是划设国际气候科研监测保护区。',
    media: { state: '高山水文与应急勘测队加强上游融雪湖动态巡查', market: '高寒工程管材与野外自动气象站采购增加', tabloid: '科考队员自嘲山顶风大得连泡面盖子都得压两块石头' },
    options: {
      opt_a: { label: '优先施工架设虹吸泄洪安全管网', outcome: '下游城镇与公路彻底卸下悬湖心病，稳妥工程获一致认可。' },
      opt_b: { label: '设立生态保护区并联合全球科考', outcome: '珍贵数据与环保声望滚滚而来，周边开发商只好绕道而行。' },
    },
  },
  res_dis_coral_bleach: {
    title: '异常暖水波及共享水域与礁床',
    text: '{exportPartner}沿线及{country}共同守护的冷水与礁盘保护区出现白化警报：暂停观光潜游船艇让生态喘息，还是资助耐热幼苗人工育圃。',
    media: { state: '多边生态保护机构发布异常水温预警与护礁倡议', market: '滨水观光运营商与海洋生物育苗实验室反应不一', tabloid: '潜水教练暂改教陆地摄影，笑称鱼儿今年也需要休年假' },
    options: {
      opt_a: { label: '果断暂停商业观光航次封域休养', outcome: '自然群落缓缓恢复斑斓色彩，{localLobby}望着淡季账本直叹气。' },
      opt_b: { label: '重金资助耐热种群人工育圃修复', outcome: '科研团队育出顽强新苗、文旅也没停摆，国库先垫了笔厚款。' },
    },
  },
  res_econ_energy_grid: {
    title: '资源行情起伏震荡全国电价',
    text: '{crisisTrigger}令国际能源报价坐上过山车，{country}工业用电账单抖个不停：锁定多年期长协平抑价格，还是砸钱加速电网级储能扩容。',
    media: { state: '能源监管机构出台多项举措防范外部价格剧烈传导', market: '长协贸易商与大规模储能项目开发商走势分化', tabloid: '厂长每天起床第一件事不是看天气，而是刷能源期货红绿灯' },
    options: {
      opt_a: { label: '签署多年期固定价能源供应长协', outcome: '电费账单立刻稳如老狗、国库充盈，减碳进度却原地踏步。' },
      opt_b: { label: '重金押注电网级大容量储能建设', outcome: '清洁电力吞吐自如、科技美誉双收，短期财政先勒紧裤腰带。' },
    },
  },
  res_econ_infra_corridor: {
    title: '货运瓶颈卡住外贸发运长队',
    text: '{chokePoint}高峰期排起数公里车龙，拖慢{country}对接{exportPartner}的节奏：快速拓宽重载卡车公路，还是投资建设电气化货运支线。',
    media: { state: '交通部门加速推进重点外贸通道扩能疏堵工程', market: '沥青公路施工与电气化铁路装备企业齐盯招标', tabloid: '老司机在排队区练就了十分钟煮好一锅热面条的绝技' },
    options: {
      opt_a: { label: '花小钱快马加鞭拓宽重载公路', outcome: '车队很快呼啸通行、产值立升，路边灰尘与尾气也跟着热闹起来。' },
      opt_b: { label: '投资修建电气化高效货运铁道支线', outcome: '一趟专列顶上百辆卡车又静又绿，前期工期与预算考验耐心。' },
    },
  },
  res_econ_port_automation: {
    title: '核心集装箱场站逼近吞吐上限',
    text: '{asset}的龙门吊日夜连轴转，{country}场站吞吐量直逼极限：引入全自动无人夜班吊机，还是增聘一整个持证工会夜班梯队。',
    media: { state: '物流枢纽管委会论证扩容增效与稳岗就业双赢方案', market: '智能装卸控制系统与港务运营商股票受追捧', tabloid: '老师傅拍着驾驶室说：“机器手再稳，也听不出钢丝绳快喘气”' },
    options: {
      opt_a: { label: '引入全自动智能夜间装卸龙门吊', outcome: '吞吐纪录连夜刷新、科技感拉满，码头工会却举起了抗议标语。' },
      opt_b: { label: '扩招并培训第二支工会夜班队伍', outcome: '几千个家庭端稳饭碗、现场一片和气，效率增幅略逊机器一筹。' },
    },
  },
  res_econ_fund_reserve: {
    title: '主权资源储备基金冲上新里程碑',
    text: '{asset}源源不断积累下厚实家底，{country}主权基金突破整数大关：继续配置全球指数分散风险，还是抽出一笔直接翻新国内中小学。',
    media: { state: '主权基金管委会公布年度稳健收益与资产配置简报', market: '国际资产管理机构盛赞本国跨周期财政纪律', tabloid: '民间俗语{folkSaying}，家长们却觉得先把教室空调装上更实在' },
    options: {
      opt_a: { label: '增配全球多元化指数分散周期风险', outcome: '外汇利息滚雪球、评级机构微笑鼓掌，普通家庭感觉有点遥远。' },
      opt_b: { label: '划拨收益直投国内学校与科研楼', outcome: '宽敞实验室迎来欢笑声、民意高涨，基金经理轻叹少了一块复利。' },
    },
  },
  res_econ_mining_royalty: {
    title: '地质队在深层勘出关键矿脉',
    text: '{geoFeature}深部钻探传回捷报，一处高品位关键矿床花落{country}：快速拍卖开采权立刻变现，还是硬性要求中标方在本土建精炼厂。',
    media: { state: '自然资源部门核实新探明战略矿产储量与环保门槛', market: '国际矿业巨头与电池材料冶炼商闻风递交意向书', tabloid: '钻探队庆功宴刚散，附近小镇旅馆房价已先涨了一成' },
    options: {
      opt_a: { label: '公开拍卖矿权特许证快速充实国库', outcome: '巨额签字费瞬间到账拉动经济，民族派痛心“只卖原石不留工艺”。' },
      opt_b: { label: '强制绑定建设本土深加工精炼厂', outcome: '高薪技工与产业链逐步扎根，前期配套投入让财政咬了咬牙。', originTitle: '{geoFeature}本土精炼绑定令' },
    },
  },
  res_econ_harvest_silo: {
    title: '特大丰收把区域农贸仓库挤爆',
    text: '{geoFeature}今年风调雨顺迎来超级丰收，{country}谷物与鲜货多到堆满廊道：立刻放开现货抢赚外汇，还是投资扩建冷链平准缓冲粮仓。',
    media: { state: '农业与商务部门协力拓宽丰收季产销衔接渠道', market: '农产品出口配额与冷链仓储建设双双走热', tabloid: '老农乐得合不拢嘴，连院里拖拉机斗里都塞满了金黄谷袋' },
    options: {
      opt_a: { label: '趁高价放开现货出口赚足外汇', outcome: '国库与大农场主喜笑颜开，本地集市菜价倒比预想坚挺了些。' },
      opt_b: { label: '扩建冷链与恒温平准缓冲仓储', outcome: '来年淡季也不愁菜贵、民心安稳，财政先垫出一笔基建费。' },
    },
  },
  res_econ_tourism_cap: {
    title: '旺季游客把风景小径踩成闹市',
    text: '{geoFeature}成了热门打卡地，旺季人潮挤爆{country}生态步道，{localLobby}与环保派交锋：实行预约生态限流，还是扩建精品客运驿站。',
    media: { state: '文旅部门探讨热门景区承载力保护与品质升级', market: '精品民宿与生态导览服务商密切关注客流政策', tabloid: '山顶合影排队两小时，真正拍照时间只有紧张的十五秒' },
    options: {
      opt_a: { label: '推行每日预约制生态保护限流', outcome: '鸟鸣与清幽风景重回山野、口碑暴涨，商铺流水则温和回落。' },
      opt_b: { label: '扩建精品客运码头与接待驿站', outcome: '外汇与税收哗哗进账、人气爆棚，垃圾清运队却忙到脚不沾地。' },
    },
  },
  res_dip_border_rail_gauge: {
    title: '邻邦倡议打通统一轨距跨境货运',
    text: '{chokePoint}每次换装都要折腾半天，邻国提议与{country}合资铺设统一轨距直通线：共同出资一劳永逸，还是保留人工换装场保住缓冲。',
    media: { state: '多边交通工作组就跨境铁路轨距衔接举行技术磋商', market: '钢铁轨枕与跨国联运物流板块迎来利好预期', tabloid: '换装站旁卖热茶的大婶悄悄打听以后火车还会不会停下来歇脚' },
    options: {
      opt_a: { label: '合资修建统一轨距直通电气铁道', outcome: '货列一溜烟直抵{exportPartner}、运费骤降，保守派略嫌少道门闩。' },
      opt_b: { label: '保留传统边境换装场与本土掌控', outcome: '防务与本地装卸岗位稳如泰山，外贸商只好继续算等待时间。' },
    },
  },
  res_dip_maritime_eez: {
    title: '共享渔业水域引来远道捕捞船队',
    text: '{exportPartner}联管的协定水域与{country}传统渔获配额遭外来船队频繁擦边：推动签署多边捕捞配额协定，还是加密联合巡航与监测航标。',
    media: { state: '外交与渔业部门呼吁各方严格遵守区域养护协定', market: '远洋水产配额与海域监测浮标采购受到关注', tabloid: '渔民感叹鱼群不认边界线，全靠人类在地图上画虚线讲道理' },
    options: {
      opt_a: { label: '牵头签署多边联合捕捞配额协定', outcome: '鱼群休养生息、外交声望大涨，强硬派抱怨少了几分威严。' },
      opt_b: { label: '加密联合巡逻艇与监测信标布控', outcome: '越界捞鱼立时收敛、渔民拍手，区域气氛略微绷紧了半弦。' },
    },
  },
  res_dip_canal_toll: {
    title: '枯水期让关键运河与船闸大排长龙',
    text: '{chokePoint}因水位偏低通行放缓，等候通往{exportPartner}的货队望不到头，{country}管理方权衡：拍卖加急优先过闸权，还是坚持平价先到先得。',
    media: { state: '通道管理局采取分时调度保障枯水期通航安全', market: '优先通行槽位报价与区域运费指数双双走高', tabloid: '排在第八十位的船长表示足够把船壳重新刷一遍油漆' },
    options: {
      opt_a: { label: '公开拍卖少量加急优先通行槽位', outcome: '国库一夜大赚特赚，排在后面的中小伙伴国却写来酸溜溜抗议信。' },
      opt_b: { label: '严守统一平价与公平先到先得队列', outcome: '国际口碑与条约信誉满分，财政部长只好望队兴叹。' },
    },
  },
  res_tech_ocean_city_deck: {
    title: '模块化浮动平台方案抛出合作橄榄枝',
    text: '朝向{era3Dream}迈出一步，财团邀{country}在{geoFeature}宽阔水域或伙伴港共建浮动试验台：办成生态藻类科研台，还是设为自由贸易飞地。',
    media: { state: '科研与规划部门联合论证模块化浮动工程平台', market: '特种浮体材料与蓝色经济试验区概念走强', tabloid: '网友最关心站在上面喝热汤时，碗里的面会不会跟着波浪摇摆' },
    options: {
      opt_a: { label: '建成开放型生态藻类与水文科研台', outcome: '学术论文与低碳技术双丰收，赢得全球生态学界纷纷点赞。' },
      opt_b: { label: '特许运营低税率自由贸易创新飞地', outcome: '资本与订单蜂拥而至拉动经济，传统城区抱怨抢走了风头。' },
    },
  },
  res_wrd_cable_shark: {
    title: '国际海底光缆遭船锚与好奇大鱼擦伤',
    text: '连通{country}与{exportPartner}的跨境海底光缆干线突发轻微抖动，检修发现竟被船锚与好奇鱼群啃了一口：重铺双路铠装冗余缆，还是部署无线传感浮标。',
    media: { state: '通信运营商已启动备用路由，国内网络访问基本正常', market: '铠装光缆敷设与海事传感预警设备需求上升', tabloid: '网友玩笑称那条大鱼一定是不小心咬到了正在下载的超大补丁' },
    options: {
      opt_a: { label: '合资铺设双路重型铠装冗余干线', outcome: '通信稳如磐石再不怕单点刮蹭，顺带筑牢了{globalNiche}底座。' },
      opt_b: { label: '布设弹出式无线传感预警浮标网', outcome: '船锚还没落底就自动发提醒，黑科技口碑赢得一片惊叹。' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: '义工沿资源干线清理出整洁防火带',
    text: '{chokePoint}两侧的枯草杂灌被周末义工清得干干净净，{country}货列司机路过时纷纷鸣笛致谢。',
    media: { state: '干线沿线秋季防火隔离带清理工作顺利收官', market: '重点物资运输通道安全系数进一步提升', tabloid: '义工队的盒饭太丰盛，差点吸引隔壁镇也来抢活干' },
  },
  rlog_war_arms_depot: {
    title: '外贸通道巡检新竖起现代化物流雷达',
    text: '{megaproject}沿线增设数座新型气象与安防监测桅杆，{country}关键补给线的全天候视野更清晰了。',
    media: { state: '重要战略通道综合监测与应急保障设施升级完成', market: '通道运营安全评级获得承运商积极评价', tabloid: '高塔顶端的红色航标灯夜里成了货车司机辨认服务区的新地标' },
  },
  rlog_dip_treaty_water: {
    title: '区域资源共享议定书平稳通过年审',
    text: '{exportPartner}代表团与{country}专员只用一下午便签完年度资源共享复核纪要，全程没红过一次脸。',
    media: { state: '区域资源与生态合作年度审议取得圆满成功', market: '稳定可预期的跨境协定利好长期供应链布局', tabloid: '会后茶歇的甜点居然比谈判本身还多花了二十分钟' },
  },
  rlog_dip_expo_craft: {
    title: '国际贸易馆精彩展示本土山川物产',
    text: '{globalNiche}成为今年展馆最大亮点，{country}把矿石标本、风物美食和{geoFeature}微缩模型搬进了展厅。',
    media: { state: '国家贸易推介展生动呈现独特地理禀赋与产业优势', market: '多家海外采购商现场递出后续考察邀请', tabloid: '小朋友对着微缩火车模型挪不动步，硬把爸妈留多看了半小时' },
  },
  rlog_tech_bio_algae: {
    title: '中试生物池把高盐卤水变成肥料原料',
    text: '{asset}旁建起一座翠绿试验池，微藻悄无声息把{country}工业卤水转化成肥沃农用原料，环保派直呼神奇。',
    media: { state: '循环生物化工中试打通卤水减排与资源化新链条', market: '绿色特种肥料与工业副产利用前景受到看好', tabloid: '池水绿得像超大碗抹茶，研究员特意贴了“请勿试喝”提醒' },
  },
  rlog_tech_solar_micro: {
    title: '偏远作业营地告别轰鸣柴油发电机',
    text: '{geoFeature}深处的野外勘测营地拆掉老旧柴油机，换上追日光伏板后，{country}夜班队员终于听见了虫鸣。',
    media: { state: '偏远作业站点绿色微电网改造有效降低碳排放', market: '离网光伏储能套件替野外企业省下可观运油费', tabloid: '厨师感慨营地安静下来后，炒菜滋啦声突然变得很有仪式感' },
  },
  rlog_dis_oilspill_drill: {
    title: '清污小队突击围油栏演练拿了满分',
    text: '{chokePoint}清晨拉响无预告实战抽考，{country}应急小队十八分钟便拉起严密围油防线，裁判掐表连连点头。',
    media: { state: '水域与通道危化泄漏应急响应演练圆满达标', market: '规范化环保演练有助压降运营风险准备金', tabloid: '演练用的橘色浮漂在河面排成笑脸弧线，路人以为在办水上乐园' },
  },
  rlog_dis_dam_gauge: {
    title: '春季融雪把水库稳稳灌到黄金刻度',
    text: '{geoFeature}融雪来得不急不缓，{country}主力水库水位恰好停在涡轮机最高效的教科书刻度线上。',
    media: { state: '春汛来水均匀充沛为全年供水发电打下良好基础', market: '清洁水电出力预期乐观缓和夏季电价压力', tabloid: '调度室墙上的水位表盘指针稳得像被画师粘住了一样' },
  },
  rlog_wrd_cable_ping: {
    title: '深海与干线中继器重启后延迟骤降',
    text: '{globalNiche}数据中心欢呼一片——联接{country}与{exportPartner}的主干中继器例行重启后，网络延迟直降十四毫秒。',
    media: { state: '国际通信骨干链路例行优化提升跨境传输质量', market: '跨境金融与云端协作响应速度小幅改善', tabloid: '电竞玩家激动表示“以后输了再也不能甩锅给海底鲨鱼”' },
  },
  rlog_dis_locust_watch: {
    title: '高空巡查哨确认季风吹偏了迁徙虫群',
    text: '{geoFeature}观测站与轻型巡查机传来好消息：昨晚一阵及时转向风把迁徙蝗群吹离了{country}核心农区。',
    media: { state: '农林虫情立体监测显示主要产区暂未受明显侵扰', market: '粮食丰产预期企稳令农产品期货回落', tabloid: '农户笑着念叨老话{folkSaying}，这回总算吹对了方向' },
  },
  rlog_dis_coral_spawn: {
    title: '夜潜科考队拍到罕见礁床同步产卵',
    text: '{exportPartner}合作保护区传来浪漫捷报，{country}夜潜研究员镜头下满海粉色孢子如水下暴雪般同时升腾。',
    media: { state: '联合生态监测记录到礁群自然繁育积极信号', market: '海洋生态科普纪录片播映版权受多家频道青睐', tabloid: '摄影师兴奋得在面罩里差点吹出一串五线谱气泡' },
  },
  rlog_dip_canal_pilot: {
    title: '船闸引航员创下零拥堵周转新纪录',
    text: '{chokePoint}调度班组凭借丝滑配合，帮{country}与过境船车创下连续三十天零排队、零擦碰的漂亮纪录。',
    media: { state: '精细化调度管理大幅提升关键通道通行效率', market: '通道规费收入稳健增长，承运方纷纷点赞', tabloid: '班组奖品是一面锦旗外加一整箱手工烘焙饼干' },
  },
  rlog_tech_ocean_buoy: {
    title: '水流波浪发电试验驳船周末开门迎客',
    text: '为{era3Dream}探路的洁白波流发电试验平台举行开放日，{country}中小学生排着队摸清凉的透明发电浮筒。',
    media: { state: '新型水域可再生能源装置开展科普开放体验活动', market: '海洋与内河微能发电研发吸引高校产学研关注', tabloid: '有小学生认真发问：能不能造个缩小版放进自家浴缸充手电' },
  },
  rlog_dis_typhoon_kite: {
    title: '大风叫停短途接驳，备荒菜篮已提前到位',
    text: '{crisisTrigger}前哨刮起阵风，{chokePoint}临时停班半日，好在{country}超市早已提前两天补满鲜菜与面包。',
    media: { state: '前瞻性物资预置保障恶劣天气期间民生供应无虞', market: '商超冷链提前备货有效平抑短线菜价波动', tabloid: '早起抢购的居民发现货架比平时还满，只好淡定买了两根葱' },
  },
  rlog_dis_drought_cistern: {
    title: '雨水收集补贴让屋顶水箱集体装满',
    text: '{localLobby}与社区联手推广雨水蓄水桶补贴，一场透雨过后，{country}成片屋顶与庭院水箱咕嘟嘟喝了个饱。',
    media: { state: '居民雨水收集利用补贴计划取得扎实节水实效', market: '家用蓄水桶与简易过滤阀销量温和走高', tabloid: '阳台番茄用上免费天然雨水后，长势突然嚣张了许多' },
  },
  rlog_dis_tsunami_siren: {
    title: '年度防灾警报试鸣跑出三分钟疏散纪录',
    text: '{geoFeature}沿线与联防站开展年度防灾号角试鸣，{country}参与居民仅用三分钟便有序抵达指定高地广场。',
    media: { state: '年度防灾警报测试与群众疏散演练高效顺利完成', market: '社区应急演练稳固保险与基建安全评分', tabloid: '警报解除哨响完，广场顺手变成了大型邻里寒暄早茶会' },
  },
  rlog_dis_glacier_sensor: {
    title: '高海拔冰雪传感站传回完整冬季数据',
    text: '{megaproject}上游那座孤独的无人冰雪监测站熬过严冬，向{country}气象院发回百分百完整的反照率档案。',
    media: { state: '高寒自动监测站稳定运行为水文预报提供精准支撑', market: '耐极寒传感硬件技术通过严苛自然环境检验', tabloid: '科研群为这台勤劳小机器送上了整整两屏鼓掌表情' },
  },
  rlog_dip_maritime_chart: {
    title: '联合水文测绘刷新区域安全航道图',
    text: '{exportPartner}与{country}测绘船队协力完成新一轮水深与暗礁复测，过往货船终于拿到了十年一换的新海图。',
    media: { state: '多边联合水文测绘成果免费惠及区域过往商船', market: '航道精度提升助力压低区域物流意外风险', tabloid: '测绘员顺手标出一处沉睡半世纪的老铁锚，引来历史迷围观' },
  },
  rlog_econ_mining_assay: {
    title: '地质岩芯数据拍卖替地方国库添彩',
    text: '{asset}档案馆公开拍卖一批整理完备的历史岩芯化验资料，为{country}地方财政稳稳换回一笔意外盈余。',
    media: { state: '地质资料规范化市场服务有效盘活存量科研资产', market: '勘探企业竞相购入详实岩芯图谱减少盲目钻探', tabloid: '落槌那一刻，满头白发的档案馆管理员露出了摇滚明星般的微笑' },
  },
  rlog_econ_tourism_guide: {
    title: '国际旅行志把冷门秘境步道推上秋榜',
    text: '{geoFeature}一条安静的古老石板步道意外登上国际秋游推荐榜，{country}沿途小茶寮赶紧多备了两筐鲜果。',
    media: { state: '生态小众文旅路线获国际专业刊物重点推介', market: '地方特色民宿与向导服务迎来金秋预订潮', tabloid: '唯一担心的是：秘境上了热榜以后，还能不能继续叫秘境' },
  },
};

export default EVENT_SKELETONS_RES;
