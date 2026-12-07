# World 2100 · `sim-v3.9` 四轨卡牌构筑、无吞并地缘与多维胜利主版本合并设计文档

- **日期**：2026-12-06
- **基线提交**：`main` @ `6a898016e1317aed046aeec7589ddb70d9ae05a9`（tag `sim-v3.9-perfect-twenty`，Python 模拟器 `20/20 PASS`，`goal_penalty = 0.0`）
- **前置资产**：`sim/card/img/` 已生成全部 `112` 张 `1672×941` 8-bit RGB 原始像素插画（`289.0 MB`）及结构化题词 `sim/card/img/prompts.json`（`303.0 KB`）
- **工作规模**：完整项目（跨数据同步管线、112 张卡图压缩、3 个核心引擎模块、`sim.js`/`world_sim.js`/`peers.js`/`auto_agent.js` 集成、主界面抽卡与战略行动 UI、内嵌世界地图、内阁六卿参谋、结算海报与全 `13` 语种本地化）
- **状态**：已批准（方案 1 已选定；已通过独立构建审查并完成全部 6 项代码冲突收口，进入实施计划与 native `swarm` 并行开发）

---

## 0. 决策归属总览

| 决策项 | 结论 | 归属 |
| :--- | :--- | :--- |
| 旧机制与 `sim-v3.9` 的关系 | 全面切换为 `sim-v3.9` 规则；撤掉旧 `tech` 直选、`secretProject` 奇观直选与 `2026+` 灭国吞并；保留 `budget / diplo / regime` 3 姿态槽、瑞士密账、`506` 个年度叙事事件与六大臣框架 | **用户已定** |
| 13 语种国际化交付节奏 | 本轮一步到位补齐全 `13` 语种（`zh-CN / en / zh-TW / es / pt / fr / ja / ko / de / hi / id / ar / ru`），保持 `validate_i18n.mjs` 零缺键与零英文残留硬门控 | **用户已定** |
| 主界面操作入口与抽卡节奏 | 原位保留中栏单行 5 按钮：`预算` / `外交` / `政体` / `四轨抽卡`（可抽亮角标，手动点开并自动暂停弹出大窗） / `战略行动`（收拢 8 项地缘与财政操作） | **用户已定** |
| 实现架构 | **方案 1**：`sim/` JSON 保持单一事实源，脚本导出同步 ESM 数据；拆出 `card_draft.js` / `geopolitics.js` / `victory.js` 3 个纯函数引擎模块挂接现有 `sim.js`，保留 6 派系、因果惯性与陪跑国接管 | **用户已定** |
| 年度核心方程与开局资源 | 全面切换为 `sim/engine.py` 底盘（开局 `treasury 16–52 / debt 0 / pc 4`、关闭旧 `TECH_TRACKS.passiveDeltasPerLevel`、`>82` 高位 `0.55×` 摩擦、`sim/engine.py` 6 条带衰减协同、新版国力与崩溃公式），仅保留 `factions.js` 6 派系通牒与事件 `inertiaQueue` | **用户已定** |
| `506` 事件结构奖励与缩放 | 温和转译且**不改 13 语种事件文案**：直发奇观/奇点受 `2` 座上限与 `science >= 4` 护栏约束（超限/未达标转 `+tech / +prestige` 补偿且不占奇观配额），`techLevels +1` 保留（封顶 5 级）；`cost.treasury` 与 `inertia` 同乘 `EVENT_DELTA_SCALE` | **用户已定** |
| `2000–2026` 历史锚定锁 | 保留非玩家/陪跑国 `2000–2026` 历史 `gdp / pop / le` 曲线锚定，同时**放开 Era 1 抽卡与地缘博弈**（AI 军事/政变保护玩家不被打至 `2026`） | **用户已定** |
| `p_bloc_founder` 与第 3 席奇点 | 严格以 `sim/` 源码为单一权威：`p_bloc_founder` 选卡当场建新团（已在前 2 强团选留团时改给 `+6 凝聚 / +4 声望`）；全球唯一奇点为 `AGI / 超人 / 星际方舟 (star_ark)` 共 **3 席** | **我方默认裁决**（对齐源码） |
| 玩家进攻风险约束与免费槽 | `military_strike` 与 `coup_vassal` 统一禁止对同集团成员/仆从出手；免费仆从槽含排名加成（`2 + mods.vassal_slots + (rank<=5 ? 4 : rank<=15 ? 2 : 0)`）；拥核/强敌/超槽仅约束 AI，**真人玩家可主动冒险出手（带红色高危警告，含拥核 `1.8%` 核交火即死）**，海陆双可达允许自选兵种 | **我方默认裁决**（可推翻） |
| 抽卡折扣、在建奇观与排水口 | 抽卡成本折扣上限 `0.45`（对齐 `cards.py:170`）；`activeProject` 计入 `2` 座奇观上限（修复可卡出第 3 座边界），在建期间仅禁抽其他定时奇观卡（不锁死整条 `secret` 轨）；海平面存活同时认可卡/奇观标志与事件 `super_seawall / floating_city`；`sovereign_sink` 在 `y>=2042 && wonders<2` 允许真人自选“建地标奇观”或“仅投专项基金” | **我方默认裁决**（可推翻） |
| `issue_bond` 防刷与校准越界预案 | 终局杠杆债高额加分（`+72 / +61`）绑定 `debt_leverage` 标志或 `(ecoPicks>=4 & bondsIssued>=2)`，防 2099 末期空转白嫖；若 `EVENT_DELTA_SCALE ∈ [0.35, 0.85]` 未达门禁，优先引入 JS 独有层护栏（如 `FACTION_COUP_SCALE`），**不私自改动 `sim/design/balance.json`**，仍不达标则停下回报数据由用户裁决 | **我方默认裁决**（可推翻） |
| 112 张卡图格式与原图托管 | 输出 `1024×576` **WebP** 进 `assets/cards/<id>.webp`（目标总计约 `10–15 MB`）；`sim/card/img/*.png`（`289.0 MB` 原图）加入 `.gitignore`，保留 `sim/card/img/prompts.json` 入库 | **我方默认裁决**（可推翻） |
| `506` 事件数值叠加护栏 | 保留现行事件触发与选项差异，新增单一可调系数 `EVENT_DELTA_SCALE`（默认起点 `0.55`，由 JS 无头千局校准锁定），防止与 112 卡年度产值叠加导致数值膨胀 | **我方默认裁决**（可推翻） |
| `sim/card/img/` 112 张图的抽样/全量压缩核验 | 采用 `sharp` 缩放 `1024×576` WebP（`quality: 84, effort: 6, smartSubsample: true`）并设单张上限 `220 KB` 级联降质兜底，确保像素集群锐利且首屏懒加载轻快 | **我方默认裁决**（可推翻） |
| 缓存版本戳 | `index.html` 资源 `?v=` 与 `js/i18n/index.js` 的 `LOCALE_BUNDLE_VERSION` 统一升至 `20261206d` | **我方默认裁决**（可推翻） |

---

## 1. 意图与背景（Why）

主版本（`js/` + `css/` + `index.html`）已具备完整的零构建 Web 外壳、193 国真实 2000 年数据、506 个 13 语种叙事事件、140 张像素事件图、双卷轴史书、内嵌世界态势图、共享自动暂停锁与六大臣预警头像。但原有玩法依赖静态 6 条科技直选与单一 `secretProject` 槽位，后期容易囤钱、构筑区分度弱、且 `2026+` 灭国吞并会抹除小国主体。

此前在 `sim/` 中完成的 `sim-v3.9-perfect-twenty` 爽感沙盒设计已通过 Python 5 种子 `2,100` 局全量扫描 **`20/20` 硬门控（`goal_penalty = 0.0`）** 及全 193 国 `2,702` 局零崩溃验证，并完成了 `112` 张冷幽默欧美文化梗卡牌与 `112` 张对应 `16:9` 像素插画。本次合并的目标是让玩家在浏览器主版本中直接玩到这套经过定量验证的完整沙盒循环，同时不丢失主版本已打磨的叙事事件、派系博弈、因果惯性、陪跑国接管与 13 语种体验。

---

## 2. 目标、非目标与反目标

### 2.1 目标（Goals）
- **G1 完整落地四轨三选一构筑**：`tech / secret / domestic / diplomacy` 四轨共 `112` 张卡、`22` 条零空白 `lane` 套装协同、`10` 座跨轨奇观（含 `4` 座定时奇观）+ `6` 座主权地标奇观（共用上限 `2` 座），带分纪元上限 `[3, 4, 6]`、冷却、落选冷却、保底、重掷、互斥与全部 `112` 张 `16:9` 像素插画。
- **G2 完整落地无吞并地缘博弈**：彻底取消运行期灭国吞并，改用傀儡仆从国（严防附庸环）；区分蓝水/区域海军跨海投送（含内陆国借港出海 `navy <= 50`）与严格陆连陆军 BFS；落地五大历史基线集团（`77` 预设 + `116` 摇摆）、盟主篡位、自建集团、禁止同集团互挖，以及玩家 `8` 项主动战略/财政操作。
- **G3 完整落地五维《文明》胜利 + `bloc` 集体胜**：百年累计账本 `VictoryAccumulator`、`5` 个体轴（`science / domination / economic / diplomatic / utopia`，**无 `shadow` 轴**）+ `bloc` 集体胜（`hegemon_leader` / `coalition_victor`）、去顶 `raw_overall` + `syn_bonus`、多死因（`dissolved / submerged / nuked`）、`29` 史称优先级桥接与终局集团排行榜。
- **G4 保持单一事实源**：`sim/card/*.json` 与 `sim/design/*.json` 继续驱动 Python `sim/`；JS 侧通过同步脚本生成零依赖 ESM 快照，并以自动化单测强制深相等。
- **G5 保持主版本既有品质**：保留单行 5 按钮布局、共享自动暂停锁、506 个叙事事件、6 派系最后通牒、因果惯性、瑞士密账、陪跑国一键接管、`ZzFX` 音效、`13` 语种动态加载（默认 `en`，`ar` 全 RTL 逻辑 CSS）与零缺键/零英文泄漏门禁。

### 2.2 非目标（Non-Goals）
- **NG1 不引入构建工具或运行时依赖**：继续坚持纯静态零构建 ES Module（开发期脚本可使用现有 Node + `sharp`）。
- **NG2 不做新旧双模式并存**：不提供“经典版 / 卡牌版”切换开关。
- **NG3 不新增 `localStorage` 局内存档系统**：核查 `js/main.js` 确认现有版本无局内持久化存档（`localStorage` 仅存语言、课堂模式、特效/音效开关、反思记录与 reduced-motion）；`serializeCountryState` / `restoreCountryState` 仅服务于内存 `peers.js` / `selfStack` 一键接管快照。
- **NG4 不修改 `sim/goal.md` 阈值或反作弊口径**：不回改 Python `sim/` 玩法规则（如需补导出只读常量仅做零语义改动）。
- **NG5 不自动 `git push` 或把 `289 MB` 原始 PNG 推入远端仓库**。

### 2.3 反目标（Anti-Goals）
- **AG1 双轨数值打架**：若旧 `tech` 升级成本/被动或旧 `secretProject` 仍可触发，会直接破坏 `sim-v3.9` 经济节奏与奇观配额。
- **AG2 强制弹窗打断推演**：攒够钱绝不自动弹出抽卡大窗打断高倍速观史，必须由玩家主动点角标开启（开启时自动暂停）。
- **AG3 机翻腔与敏感红线**：13 语种翻译严禁丢失冷幽默基调，严禁出现任何在世政治人物、歧视表述、真实疆域争端或英文残留泄漏。
- **AG4 仓库膨胀与首屏卡顿**：绝不把 `289 MB` 原始 PNG 直接打包为网页运行时资源，也不在游戏启动时预加载全部 `112` 张卡图（仅在抽卡窗/卡组总览按需懒加载 `loading="lazy"`）。

---

## 3. 硬约束与不变量

1. **193 个联合国会员国主体不变**：时间跨度 `2000–2100`，零灭国吞并；即使被军事打击或政变，目标国仍保留 `active` 主体并转为仆从国。
2. **基线安全与合规**：冷幽默讽刺史书体，零在世政治人物、零歧视、零疆域争端；五大基线集团仅作为 2000–2026 游戏平衡抽象分组。
3. **无 `shadow` 胜利轴**：胜利维度严格限定为 `science / domination / economic / diplomatic / utopia` 五个体轴 + `bloc` 集体胜 + `score` 兜底（死亡为 `collapse`）。
4. **同步纯 ESM 引擎契约**：`js/data/*` 与 `js/engine/*` 禁止顶层 `await fetch()` 与 DOM 依赖，必须可在无头 Node `node --test` 中直接同步 `import`。
5. **13 语种与 RTL 契约**：默认 `en`（浏览器语言自动检测且不污染 `localStorage`），`ar` 下 `dir="rtl"` 且全部新增样式使用逻辑 CSS 属性（`margin-inline`、`padding-inline`、`inset-inline`、`border-inline`）。
6. **既有关键常量严格一致**：`EXTRA_LAND_LINKS`（68 条显式陆邻边）、`VAST_LAND_NATIONS`（41 国）、`OLD_WORLD_CONTINENTS`（`europe / asia / africa`）、`resourceTag` 白名单（`island / landlocked / microstate / minerals / oil / populous`）在 Python 与 JS 中逐条一致。

---

## 4. 备选方案与选定架构（Approaches）

### 方案 1（已选定）：单一事实源同步 ESM + 3 个独立纯函数引擎模块
- **数据层**：`sim/card/*.json` 与 `sim/design/*.json` 继续作为唯一事实源；新增 `scripts/sync_sim_data.mjs` 生成同步 ESM `js/data/cards_112.js`、`js/data/sim_design.js` 及 `js/i18n/locales/zh-CN/cards.js`，单测执行全字段深相等与 `--check` 漂移检测。
- **引擎层**：保留现有 `sim.js`（派系/最后通牒/因果惯性/瑞士密账/序列化）、`event_runner.js`（506 事件）、`peers.js`（陪跑国接管）和 `mood.js`；将 `sim/` 新系统拆为 3 个零 DOM 纯函数模块：`js/engine/card_draft.js`、`js/engine/geopolitics.js`、`js/engine/victory.js`，通过清晰状态契约接入 `sim.js` 与 `world_sim.js`。
- **优势**：模块边界清晰、完全兼容同步 ESM 测试与静态托管、Python `sim/` 可持续调参并一键回流前端、完整保留主版本叙事与派系厚度。
- **代价**：新增 1 个数据同步脚本与 3 个引擎模块，且需用 `sim_headless.mjs` 校准 `506` 事件叠加缩放系数。

### 方案 2（未采纳）：运行时 `fetch('sim/*.json')` + 原地扩写 `sim.js` / `world_sim.js`
- **做法**：启动时异步 `fetch()` 读取 `sim/` JSON，并把抽卡、地缘、胜利逻辑直接并入 `sim.js`（1695 行）和 `world_sim.js`（1336 行）。
- **淘汰原因**：两份核心文件会膨胀至 `3000+` 行难以维护；破坏现有零 `fetch` 同步 ESM 测试约定；线上静态部署必须暴露整个 `sim/` 研发目录。

### 方案 3（未采纳）：逐行直译 Python `sim/engine.py`，剥离 6 派系与因果惯性
- **做法**：废弃 `factions.js` 派系最后通牒与 `causal_graph.js` 延迟惯性，`506` 事件退化为纯文案外壳。
- **淘汰原因**：虽能最省力复现 `sim-v3.9` 原始数值，但会砍掉主版本已打磨的派系博弈、因果延迟张力与事件抉择乐趣，违背“合并而非降级”的体验目标。

---

## 5. 单一事实源与卡图资产管线

### 5.1 数据同步脚本：`scripts/sync_sim_data.mjs`
读取以下一手来源：
1. `sim/card/{tech,secret,domestic,diplomacy}.json`（`28 × 4 = 112` 张卡）
2. `sim/card/synergies.json`（`22` 条 `lane` 套装协同）
3. `sim/design/{balance,blocs,policies}.json`
4. `sim/data_loader.py` 的 `EXTRA_LAND_LINKS` 与 `sim/config.py` 的 `VAST_LAND_NATIONS`、`OLD_WORLD_CONTINENTS`（为避免脆弱正则解析 Python，可在 `sim/design/geo_links.json` 外置一份只读 JSON 由 `sync_sim_data.mjs` 读取，并用 `sim/test_sim.py` 校验 `geo_links.json` 与 Python 常量逐项相等；不改动 Python 任何逻辑行为）。

输出以下纯 ESM 文件（带 `// AUTO-GENERATED by scripts/sync_sim_data.mjs — DO NOT EDIT DIRECTLY` 头注释与确定性 key 排序）：
- `js/data/cards_112.js`：导出 `PILLARS`、`CARDS_112`（不含中文正文，仅保留纯机制字段与 `artPath: "assets/cards/<id>.webp"`，严格践行逻辑与文案解耦）、`CARDS_BY_ID`、`CARDS_BY_PILLAR`、`LANE_SYNERGIES`（不含中文正文）、`LANE_IDS`、`CARD_WONDER_IDS`、`SINK_WONDERS`（6 轴地标奇观 + `world_expo_spire` 兜底映射）。
- `js/data/sim_design.js`：导出 `SIM_BALANCE`、`SIM_BLOCS`（不含中文正文）、`SIM_POLICIES`、`GEO_LINKS`（`EXTRA_LAND_LINKS` / `VAST_LAND_NATIONS` / `OLD_WORLD_CONTINENTS`）。
- `js/i18n/locales/zh-CN/cards.js`：导出简体中文 `cards`（112 × 5 字段）、`lanes`（22 × 2 字段：`name / desc`）、`blocs`（5 × 2 字段：`name / doctrine`）、`sinkWonders`（7 条地标奇观名与短述）。

支持 `--check` 模式：重新在内存中生成并逐字节比对磁盘文件，若存在漂移则退出码 `1` 并打印差异路径。

### 5.2 卡图压缩管线：`scripts/pack_cards.mjs`
- 输入：`sim/card/img/<id>.png`（`112` 张 `1672×941` 8-bit RGB 原始 PNG，共 `289.0 MB`）。
- 输出：`assets/cards/<id>.webp`（`112` 张 `1024×576` WebP，对应 `16:9` 卡牌主视觉，单张默认 `quality: 84, effort: 6`，超 `220 KB` 时按 `[78, 72, 66, 60]` 级联压缩，预期总计约 `10–15 MB`）+ `assets/cards/manifest.json`（记录 `version / count / format / width / height / files`）。
- 校验模式：`--check` 验证 `112/112` 张与 `CARDS_112` 一一对应、魔数为有效 `RIFF...WEBP`、尺寸 `1024×576`、单张 `<= 220 KB`（且 `>= 8 KB` 非空图）。
- `.gitignore` 追加 `sim/card/img/*.png` 与 `sim/card/img/.codex_logs/`，确保 `289.0 MB` 原图不进入 Git 历史，同时保留 `sim/card/img/prompts.json` 与 `assets/cards/*.webp` 受控入库。

---

## 6. 核心引擎模块与集成契约

### 6.1 模块 A：`js/engine/card_draft.js`（四轨三选一与套装协同）
精确对齐 `sim/cards.py` 与 `sim/design/balance.json`：
- **四轨与上限**：`tech / secret / domestic / diplomacy`；每轨整局上限 `6` 张（总计 `24 / 112`）；分纪元单轨上限 `ERA_PILLAR_CAPS = [3, 4, 6]`（`Era 1: 2000–2025`、`Era 2: 2026–2059`、`Era 3: 2060–2100`）。
- **冷却与频率**：每年玩家最多完成 `1` 次抽卡（`st.lastDraftYear < st.year`）；同轨冷却在 `Era 1/2` 为 `DRAFT_MIN_YEAR_GAP = 2` 年，在 `Era 3` 为 `DRAFT_ERA3_MIN_GAP = 18` 年（与 `sim/engine.py` 口径一致）。
- **抽卡成本 `computeDraftCost(st, pillar, mods)`**：
  - 国库成本按 `DRAFT_BASE_TREASURY_COST[pillar]` × `DRAFT_PILLAR_GROWTH^pillarPicks` × `(1 + DRAFT_GLOBAL_GROWTH * totalPicks)` × `(1 - min(0.45, draft_cost_disc + (pillar === 'tech' ? bloc_tech_discount : 0)))` 计算，最低 `$6.0`（精确复刻 `sim/cards.py:165-175` 与 `sim/engine.py:543`）。
  - `PC` 成本按 `tier = min(4, 1 + floor(pillarPicks / 2))` 查 `DRAFT_PC_COST_BY_TIER`（`1→1, 2→2, 3→2, 4→3`）。
- **资格判定 `isCardEligible(card, st, worldCtx)`**：
  - 检查未拥有、`year >= card.min_year`、`requires_lanes`、`min_metrics`、`excludes` 对称互斥（`t_cobot_workshops <-> t_dark_factories`、`t_blackbox_oligopoly <-> t_aligned_open_ai`、`p_global_min_tax <-> d_offshore_clearing`）、`grants_nuke && st.hasNukes` 排除、`requires_coastal`（含借港出海判定）、`requires_continental`（非岛国）。
  - **奇观配额与在建项目（我方裁决）**：`st.wonders.size + (st.activeProject ? 1 : 0) < WONDER_MAX_QUOTA`（`2` 座，修复 `cards.py:198` 未计入在建奇观可能卡出第 3 座的边界 bug）；在建定时奇观期间仅禁止再抽 `project_years > 0` 的定时卡，**不锁死整条 `secret` 轨**（`sim/engine.py:541` 原为 AI 封锁整轨；AI 仍可选保持该习惯，真人玩家体验更顺畅）。
- **加权 3 选 1 `drawThreeOptions(st, pillar, worldCtx, rng)`**：
  - 权重 = `RARITY_BASE_WEIGHTS[rarity]` × 时代倍率（`ERA2_TIER2_WEIGHT_MULT=1.22`、`ERA3_TIER3_WEIGHT_MULT=1.35`、`ERA2_LEGENDARY_WEIGHT_MULT=1.45`、`ERA3_LEGENDARY_WEIGHT_MULT=1.95`）× `favored_geo` 亲和 × `favored_policies` 亲和 × 已选 `lane/axis` 承诺加权 × 落选冷却惩罚（`DISCARD_WEIGHT_MULT = 0.08`，持续 `3` 年）× 保底倍率（连续 `DRAFT_PITY_STREAK = 3` 次未出稀有/传奇时 `× 1.9`）。
  - 无放回抽 3 张，同选单已出现同 `lane` 时降权 `SAME_LANE_SLOT_MULT = 0.42`。
  - **候选锁定（防 S/L 刷牌）**：玩家当年在同一轨道打开抽卡窗若“暂不抽取”关闭，当年再次打开该轨仍展示同一组 3 张候选（存入 `st.pendingDraft = { year, pillar, optionIds, rerollsUsed }`），避免免费反复开关白嫖重掷。
  - **重掷 `rerollDraftOptions(st, pillar, worldCtx, rng)`**：扣除 `DRAFT_REROLL_PC_COST = 2` PC 与 `DRAFT_REROLL_TREASURY_BASE = 8.0` 递增国库（计入 `fiscal_spent_sum` / `era3_spent_sum`），将当前 3 张暂压入排除集重新抽 3 张。
- **选卡生效 `activateCard(st, cardId, world, year)`**：
  - 扣费、记入 `st.ownedCards` / `picksByPillar` / `lastDraftYearByPillar` / `lastDraftYear`、落选 2 张进 `discardCooldown`（`3` 年）、更新 `pityStreak`、应用 `instant`（`swiss → swissFund`）、`tech_grant`（更新 `st.techLevels[ai|biotech|fusion|robotics|space]` 并重算 `techTrackSum`）、`set_flags`（8 个标志：`agi_ready / cloud_nation / debt_leverage / digital_ark / found_bloc / money_printer / superhuman_ready / ubi`）、`grants_nuke`（点亮 `hasNukes`）、`secret_ledger`（记入密账）。
  - **奇观立项与 `star_ark` 首发**：`project_years > 0`（秘密轨 4 座：`space_elevator` 3y、`immortality` 3y、`ai_overlord` 3y、`star_ark` 4y）写入 `st.activeProject` 按年推进（受 `mods.project_speed` 加速，收年维持费 `PROJECT_ANNUAL_UPKEEP = 2.0`）；其余 6 座（`artificial_sun / warp_array / eden_biosphere / mega_foundry / seven_seas_armada / world_assembly_hall`）即时竣工入 `st.wonders` 并置 `<wonder_id>_complete`。`star_ark` 竣工时若 `world.singularityStarArk === null`，立即锁定第 3 席全球唯一奇点。
  - **`p_bloc_founder` 当场建团（对齐 `engine.py:421` 与 `diplomacy.json:688`）**：选卡赋予 `found_bloc` 标志；若玩家非仆从且非现任盟主，**当场触发建团**（若玩家当时身处全球排名前 2 强团，弹窗提供二选一：「立即自立新团」或「留在现团，换取集团凝聚 `+6.0` + 声望 `+4.0`」），保证与 13 语种卡面文案完全一致。
- **套装与修正汇总 `deriveCardMods(ownedIds)`**：
  - 汇总卡牌 `annual`、维持费（`RARITY_UPKEEP`: `0.14 / 0.36 / 0.72 / 1.25` + `WONDER_ANNUAL_UPKEEP = 1.25`）、全部 `23` 个 `mods` 键（`anti_coup, bloc_cohesion_bonus, bloc_tech_discount, bloc_trade_bonus, bureaucracy_relief, coup_bonus, debt_gdp_boost, draft_cost_disc, eco_export_rate, gdp_mult, land_hops, le_tech_bonus, mediation_bonus, oecd_shield, open_science_share, project_speed, strike_bonus, tech_gain_mult, turmoil_siphon, vassal_loyalty_bonus, vassal_slots, vassal_tribute_mult, war_profiteer`）、以及全部 `22` 条 `lane` 的 `per_stack_from_2`（`count >= 2`）与 `tier3_bonus`（`count >= 3`）。

### 6.2 模块 B：`js/engine/geopolitics.js` & `world_sim.js`（无吞并地缘与 8 项战略操作）
精确对齐 `sim/geopolitics.py` 与 `sim/data_loader.py`：
- **静态地理图 `buildWorldGeo()`**（模块初始化构建一次并冻结）：
  - 基于 `COUNTRIES_193` 的 `mapXY` 计算 `193×193` 欧氏距离矩阵、`isLandlocked / isIsland / isCoastal`（严格按 `resourceTag`）、对称陆邻表（排除岛国与大洋洲、隔绝地中海欧非直连、纳入 `VAST_LAND_NATIONS` 半径 `0.066` vs 默认 `0.044`、`68` 条 `EXTRA_LAND_LINKS`、非岛屿大陆国至少补齐 2 个陆邻）。
- **军兵种与情报初始化 `initNavyArmyIntel(country)`**：为所有 193 国（含玩家 `st`）新增 `army`、`navy`、`intel` 三个 `0–100` 指标（精确复刻 `sim/geopolitics.py:229`）。
- **零吞并仆从体系**：
  - 移除 `world_sim.js` 中 `2026+` 灭国吞并（`fallen / annexed`）状态迁移；战争胜利或政变成功统一调用 `setVassal(world, overlordIdx, targetIdx, loyalty = 62)`，严格运行 `_wouldCreateCycle` 防附庸环。
  - `hasCoastalAccess(world, idx)`：本土临海或拥有临海仆从（借港出海 `navy` 上限 `50`）。
  - `getNavyReachable(world, idx)`：`navy >= 55` 蓝水触达全部临海/岛国；`navy >= 38` 触达距离 `<= 0.26` 的区域临海国。
  - `getArmyReachable(world, idx)`：启用 `STRICT_CONTIGUOUS_ARMY_VASSALS = true`，仅沿**与本土陆路相连**的仆从国做 BFS 延伸（`army >= 66` 或 `mods.land_hops` 升为 2+ 跳），严禁跨海政变傀儡当陆军跳板。
  - 每年结算仆从朝贡（`1.1–3.6` × `vassal_tribute_mult`）、驻军费（`0.68`）、超槽过扩（**免费仆从槽对齐 `engine.py:788`**：`BASE_FREE_VASSAL_SLOTS(2) + mods.vassal_slots + (powerRank <= 5 ? 4 : powerRank <= 15 ? 2 : 0)`；超槽按 `2.7` 线性 + `0.68` 二次扣国库并降忠诚 `-1.5`；仆从 `> 6` 触发稳定/幸福过扩消耗，暗战代理政权按 `0.44×` 折减）、航道护航红利（`NAVAL_TRADE_DIVIDEND = 4.2`）、陆桥过境红利（`LAND_CORRIDOR_DIVIDEND = 3.8`）及低忠诚叛乱（`< 23` 连续 `2` 年独立）。
- **2000–2026 历史锚定锁（用户已定）**：
  - `world_sim.js` 与 `peers.js` 继续在 `2000–2026` 将非玩家国与陪跑国的 `gdp / pop / le` 锚定到 `world_history.js` 真实历史曲线（保留现有历史纵深与零偏差基准）。
  - 同时**放开 Era 1（2001–2026）抽卡与地缘博弈**：摇摆国入团、集团峰会、政变、叛乱、篡位、2008 起 AI 军事打击、2022 起自建集团均按 `sim/geopolitics.py` 正常演化；**AI 军事打击与政变在 `year <= 2026` 保护玩家不被选为目标**（对齐 `geopolitics.py`）。对应更新 `world_and_peers.test.mjs` 中“Era 1 冻结 AI 地缘”的旧断言，保留“Era 1 `gdp/pop/le` 历史锁”断言。
- **目标硬约束与 AI / 真人分层（我方裁决）**：
  - **硬禁止（AI 与真人统一）**：严禁自攻、严禁形成附庸环、严禁对**同集团成员或同集团仆从**发动 `military_strike` 或 `coup_vassal`（统一 `FORBID_INTRA_BLOC_COUPS` 与 `engine.py:819`）。
  - **软风险（仅 AI 强制过滤，真人放行+红字警告）**：AI 沿用 `engine.py:791,820,860` 的 `curVassals < freeSlots + 2`、避开拥核国与战力比（打击 `< 0.72×` / 政变 `< 0.85×`）；**真人玩家允许冒险出手**，但在目标卡片与二次确认上标红提示具体风险（拥核目标触发 `geopolitics.py:704` `1.8%` 核交火即死、低胜率、超槽二次过扩成本）；海陆双可达目标允许真人玩家手动选择 `海军投送` 或 `陆军陆连`。
- **五大历史基线集团与动态演化**：
  - 取代旧 `deriveBloc`：`us_bloc`（USA）、`eu_bloc`（DEU）、`ru_bloc`（RUS）、`cn_bloc`（CHN）、`in_bloc`（IND），`77` 国预设核心/初期仆从 + `116` 国不结盟摇摆；应用 `blocs.json` 的 `power_mult / ai_growth_bonus / ai_tech_bonus / attract_bonus` 与 `BLOC_MACRO_CYCLE_AMP = 0.090` 宏观周期波。
  - **禁止同集团互挖**：`FORBID_INTRA_BLOC_COUPS = true` 同时约束 AI 与玩家。
  - **盟主篡位**：成员/仆从综合国力连续 `USURP_STREAK = 2` 年超过盟主 `USURP_RATIO`（玩家 `0.93` / AI `0.96`，或盟主 `stability < 48` 时 `0.85`）触发易主；仆从篡位自动独立，满足条件可反收无核旧宗主为仆从。
  - **世界新闻流**：入团、峰会、建团、篡位、独立、打击、政变、调停、榜首易主、奇点抢注均写入现有 `worldLog`（百年世界史卷轴），并累计 `world.blocRank1Changes`。
- **玩家 8 项主动战略/财政操作契约**（均由纯函数校验 `canExecuteAction` 并返回 `{ ok, reasonKey, cost, previewProb }`）：

| 操作 ID | 分组 | 前置条件 | 消耗与冷却 | 核心效果与副作用 |
| :--- | :--- | :--- | :--- | :--- |
| `break_free` | 集团外交 | 玩家为仆从、`y >= 2006`，满足实力 `>= 0.28×宗主 & stab>=55` 或 `宗主stab<36` 或 `y>=2022 & treasury>=35` | `3 PC`（即时） | 脱离宗主恢复完全主权，`prestige +4.0` |
| `join_bloc` | 集团外交 | 不结盟、非仆从、`y >= 2004`、`prestige >= 40` | `2 PC` | 加入选定活跃集团（含 5 大与自建集团） |
| `switch_bloc` | 集团外交 | 已有集团且非盟主、非仆从、本团排名 `>= 3`、`y >= 2036`、`prestige >= 52` | `3 PC` | 战略转投目标强团（如 `#1` 集团）争夺盟主权 |
| `bloc_summit` | 集团外交 | 已有集团、非仆从、`prestige >= 48` | `8$`（内部整合）或 `9$`（拉拢）+ `2 PC`，共享 `actionCd` `3` 年 | 成员 `>= 36` 或凝聚 `< 74` 时自动为**内部整合峰会**（凝聚 `+5.5`、声望 `+1.8`）；否则选定/推荐摇摆国游说入团（成功后凝聚 `+3.0`、声望 `+2.0`） |
| `found_bloc` | 集团外交 | 非仆从、非现任盟主、`y >= 2016`、活跃集团 `< 10`；满足 `(rank<=18 & prestige>=58 & (vassals>=2 或 gdpShare>=1.8%))` 或持有 `found_bloc` 标志且 `(rank<=45 或 prestige>=66)` | `3 PC` | 自立新集团并任盟主（支持自动生成讽刺团名） |
| `mediate` | 集团外交 | 当年全球存在冲突（`warsThisYear + coupsThisYear > 0`）、`prestige >= 45` | `2 PC`，共享 `actionCd` `3` 年 | 按 `clamp(0.32 + mediation_bonus + (prestige-50)*0.005, 0.15, 0.88)` 判定；成功得 `prestige +3.5, treasury +6.5, happiness +1.0`，集团凝聚 `+2.2`，`mediations +1` |
| `military_strike` | 军事暗战 | 目标 `active`、**非同集团成员/仆从**、无附庸环、在海军或陆连可达集内（双可达可选兵种；拥核/超槽标红预警） | `13$` + `2 PC`，共享 `actionCd` `3` 年 | 胜负按海陆投送公式；胜则收为仆从并得 `STRIKE_LOOT_TREASURY = 9.5$`；拥核目标带 `1.8%` 核交火即死风险；消耗战争疲惫 `STRIKE_EXHAUST_STAB = 5.0`（陆军占领额外 `-1.1` 稳定） |
| `coup_vassal` | 军事暗战 | 目标 `active`、非同集团成员/仆从（`FORBID_INTRA_BLOC_COUPS`）、无附庸环 | `6 S$`（瑞士黑钱，`2` 年黑钱冷却）**或** `14$` 国库 + `2 PC`，共享 `actionCd` `3` 年 | 按 `attempt_coup_vassal` 概率公式（`0.04–0.86`）；成功扶植傀儡并得 `+3.5$ / +1.5 S$`，国内反噬 `COUP_BLOWBACK_STAB = 0.20` |
| `issue_bond` | 财政工程 | `y >= 2022`、`cumulativeDebt < 195`（`4` 年冷却） | `debt +48` | 即时 `+22$` 国库、`economy +2.6`、`gdp ×1.016`；扣稳定（债 `>120` 扣 `2.8`，否则 `1.3`）与幸福（`1.9` / `0.9`），计入 `era3_inflow_sum` |
| `sovereign_sink` | 财政工程 | `y >= 2032`、国库 `>=` 纪元阈值（`Era 2: 195` / `Era 3: 395`，满卡 `×0.9`）、冷却 `5` 年（`>=$445` 可提前 3 年开安全阀） | **奇观**：`94$ + 1 PC`（`y>=2042` 且奇观 `<2`）；**专项基金**：`max(46, treasury×0.22)`（`>=$445` 取 `0.34`）不跌破纪元底线（`135/340`） | 玩家自选 6 轴之一；`y>=2042` 且配额 `<2` 时**真人可二选一**「竣工地标奇观（`orbital_collider / global_command_citadel / world_clearing_arcology / century_peace_palace / pan_bloc_parliament / biosphere_sky_garden`）」或「仅投专项基金（保留奇观槽）」；AI 沿用 `engine.py:931` 优先建奇观；基金叠加 `sinkBonusByAxis`（单轴上限 `9.0`）并获对应指标加成 |

*(注：瑞士密账原有的应急用途如平息危机/降丑闻保留在「财政工程」子区中，与 `coup_vassal` 共享 `swissCooldownUntil` `2` 年冷却。)*

### 6.3 模块 C：`js/engine/victory.js` & `js/data/endings.js`（多维胜利与史称桥接）
精确对齐 `sim/scoring.py`：
- **`VictoryAccumulator`（31 个累计字段）**：按年累计科技溢出、军力投送、仆从年数、峰值仆从与势力圈 GDP 占比、成功政变/傀儡战、经济/财政支出/Era 3 收支守恒（完整计入年度正财政、调停酬金、战利品、卡牌 `instant.treasury > 0`、发债现金、事件正现金与对称 `overext`）、声望、盟主年数、和平年数、调停次数、幸福/寿命/生态/自由度、各姿态年数与被附庸年数。
- **6 维评分**：5 个体轴 `science / domination / economic / diplomatic / utopia`（按 `AXIS_SCALE` 与 `AXIS_PICK_POINTS` 归一化至 `0–125`，展示截断 `0–100`）+ `bloc` 集体胜（`2100` 年所在集团全球 `#1`、`active` 成员 `>= 4`、凝聚达标；盟主 `hegemon_leader` 享 `1.08×` 与 `+7.4` 总分加成，核心成员 `coalition_victor` 为 `0.80×`）。
- **去顶总分与协同精通**：`rawOverall` 按 `OVERALL_WEIGHTS=[0.78, 0.06, 0.02]` × `0.58 + 42.1` 叠加存活分、`synBonus = min(30, max(0, stacks - 9) * 8.4)`、奇观/奇点加分与杠杆债存活回报；`overallScore = clamp(round(rawOverall), 0, 100)` 映射 `S(>=86) / A(>=70) / B(>=52) / C(>=34) / D(<34)`。
  - **杠杆债防刷门控（我方裁决，对齐 `scoring.py:247` 原意）**：`+72.0` `eco_base` 仅在持有 `debt_leverage` 卡牌标志且 `(debt >= 25 || bankruptCount >= 1)` 时授予；`+61.0` 仅在 `ecoPicks >= 4 && (bondsIssued >= 2 || bankruptCount >= 1) && debt >= 55` 时授予，杜绝非经济流派在 `2099` 年单次发债空转白嫖。
- **全球唯一奇点竞赛（共 3 席，对齐 `engine.py:413` / `geopolitics.py:1365` / `scoring.py:159,204,405`）**：
  - **`AGI`**（`singularityAgi`）与 **`超人`**（`singularitySuperhuman`）：全球各仅 1 席，`4×` 国力倍率（不修改 GDP，国亡释放）；玩家科技等级/路线通道要求 `science` 轴已选卡 `>= 4`（防搭便车），同时保留 `agi_ready / superhuman_ready` 传奇标志卡专属爆发突破。
  - **`星际方舟`**（`singularityStarArk`）：第 3 席全球唯一首发荣誉（由 `s_star_ark` 竣工或 AI `y >= 2076` / `tech >= 142` 抢注），决定科技轴 `+15` vs `+6` 分、`+1.5` 总分加分与 `star_pioneer` 史称判定。
- **多死因崩溃与海平面存活**：低稳持续崩溃（`stability <= 2` 连续 `6` 年，对齐 `sim/engine.py`）、海平面淹没（`submerged`；存活判定**同时认可**卡牌/奇观标志与旧事件标志 `super_seawall / floating_city`）、以及穷兵黩武的拥核低声望霸权崩溃触发 `40%` 核反击毁灭（`nuked`）与进攻拥核国 `1.8%` 核交火即死。
- **29 史称兼容**：沿用全部 `29` 个既有 `endings.js` ID（零破坏现有 13 语种 `endings.js` 翻译！），按 `sim/scoring.py` 的罕见特色史称 + `primary_victory` 优先级顺序判定，`annexed` 保留定义仅作历史 key 兼容、运行期不再触发。

### 6.4 `sim.js` / `causal_graph.js` / `peers.js` / `event_runner.js` / `auto_agent.js` 集成细节
- **年度核心方程与开局资源（用户已定：全面切换 `sim/engine.py` 底盘）**：
  - **开局资源**（对齐 `sim/engine.py:319`）：`treasury = round(clamp(18 + init.economy * 0.32, 16, 52), 2)`、`cumulativeDebt = 0`、`pc = 4`、`swissFund = round(clamp(18 - init.liberty * 0.12, 5, 22))`；替换旧 `sim.js:537` 的 `85–115$ / debt 10–40 / pc 5`。
  - **关闭旧科技被动**：`causal_graph.js` 彻底停用 `TECH_TRACKS.passiveDeltasPerLevel` 年度产出，避免与 112 卡年度收益双轨叠加。
  - **替换旧政策协同规则**：将 `causal_graph.js` 中无衰减旧 `SYNERGY_RULES`（如 `infinite_compute_dividend`、`world_vault`、`fiscal_black_hole`）切换为 `sim/engine.py:1022` 的 `6` 条带衰减协同规则（含 `TAX_HAVEN_OECD` 第 8 年起衰减、`SCANDAL` 冷却 `2` 年与阶梯缩放），并同步更新 `policy_brief.js` 与 `cabinet_advisor.js` 展示。
  - **高位摩擦与宏观规则**：启用 `sim/engine.py:1138` 的指标 `> 82` 正增量 `0.55×` 边际摩擦、抗议票、`y <= 2028` 早期改革缓冲（防低自由度开局国连环 `LIBERTY_REDLINE` 死锁）、以及 `sim/geopolitics.py:902` 含 `proj_factor` 与 `sphere_factor` 的 `computePowerScore`。
- **字段映射**：
  - `sim` 的 `swiss` → `st.swissFund`；`debt` → `st.cumulativeDebt`；
  - `st` 新增：`army`, `navy`, `intel`, `ownedCards` (`string[]`), `picksByPillar`, `lastDraftYear`, `lastDraftYearByPillar`, `discardCooldown`, `pityStreak`, `pendingDraft`, `activeProject`, `sinkCooldownUntil`, `sinkUses`, `sinkBonusByAxis`, `bondCooldownUntil`, `bondsIssued`, `actionCooldownUntil`, `customBlocFounded`, `victoryAcc`, `lastVictorySnapshot`（实时迷你进度）。
  - `st.policies` 移除 `secretProject`（仅保留 `budgetFocus / diploStance / regimeTrack`），年度修正/效率/PC 回复读取 `SIM_POLICIES`（`sim/design/policies.json`）。
  - 直接移除旧直选入口（`enactUbiPolicy` / `accelerateSecretProject` / 手动科技升级）调用并同步更新对应测试；`ubi` 标志改由内政卡 `d_ubi_charter` 赋予，定时奇观加速改由卡牌 `mods.project_speed` 驱动。
- **`506` 叙事事件叠加护栏与结构奖励转译（用户已定：不改 13 语种事件文案）**：
  - `event_runner.js` 照常按现行逻辑抽取与展示 506 个 13 语种事件与 140 张像素事件图。
  - **统一数值缩放**：事件选项执行时，对 `effects` 常规指标、`treasury`、`swissFund`、**`cost.treasury`** 以及 **38 处延迟 `inertia` 块**统一乘以 `EVENT_DELTA_SCALE`（默认 `0.55`），避免收益 `0.55×` 而现金成本 `1.0×` 的收支剪刀差；`gdpMul / popMul` 的偏离量 `(mul - 1)` 同样乘以 `EVENT_DELTA_SCALE`；`factionDeltas`、`flags`、`onceFired`、死因保护与事件链调度保持原样。
  - **结构奖励温和转译**（针对 `future_tech.js` 与 `event_runner.js:978-1036`，零改动 13 语种文案）：
    - `addWonders`（`5` 处）：若玩家 `st.wonders.size + (st.activeProject ? 1 : 0) < WONDER_MAX_QUOTA` 且未持有同名奇观，允许记录；若已达 `2` 座上限或同名已建/在建，则不突破上限，自动转译为 `prestige +4, tech +4`（若有在建奇观额外推进 `1` 年进度）并写一条史书注记。
    - `claimSingularity`（`4` 处）：**绝不写入 `st.wonders` 挤占 2 座奇观配额**；仅当对应奇点席位仍空缺 **且** 玩家满足 `science` 轴已选卡 `>= 4` 时授予标准 **`4×`** 国力倍率（覆盖旧 `mult: 5`）；否则自动转译为科研突破奖励（`tech +6, prestige +4`）。
    - `techLevels +1`（`51` 处，含 `interstellar`）：保留发放并封顶 `5` 级（保持事件抉择爽感）。
  - 若事件选项给予 `treasury > 0` 且 `year >= 2060`，记入 `victoryAcc.era3InflowSum` 保持 Era 3 现金流守恒。
- **6 派系 & 因果惯性**：保留 `stepFactionsAndUltimatums` 与 `inertiaQueue`，保证内阁心情与危机戏剧性；派系倒逼政变切换政体后不再导致灭国，并预留 `FACTION_COUP_SCALE`（默认 `1.0`）供阶段 6 必要时校准。
- **陪跑国一键接管（`peers.js`）**：`serializeCountryState` 与 `restoreCountryState` 完整序列化/恢复上述全部新字段（`Set` ↔ `Array`、深拷贝 `victoryAcc` / `discardCooldown` / `pendingDraft`），确保接管任意陪跑国后其卡组、仆从、集团、奇观与 6 轴账本零丢失。AI 陪跑国亦通过升级版 `auto_agent.js` 每年按 `sim` 策略自动抽卡与执行地缘操作。
- **旧 `js/data/techs.js`**：保留 `ERA_TECH_CAPS`、`TECH_TRACKS`（用于读取 6 轨 ID 与 `st.techLevels` 展示兼容）和 `SINGULARITY_WONDERS`（门槛改读 `SIM_BALANCE.singularity`），移除旧手动升级科技费用路径。

---

## 7. UI / UX 设计与线框草图

### 7.1 主界面中栏（原位单行 5 按钮）
保留现有三栏 `.screen-game` 骨架与 50/50 双卷轴史书 + 内嵌世界态势图，中栏顶部快捷政策栏原位更新为单行 5 键（任意弹层/弹窗打开均通过 `GameController` 共享暂停锁自动暂停，关闭且打开前未手动暂停时恢复）：

```text
┌──────────────────────────────────────────────────────────────────────┐
│ [ 预算: 均衡 ▾ ] [ 外交: 中立 ▾ ] [ 政体: 议会 ▾ ] [ ★ 四轨抽卡 (2) ] [ ⚔ 战略行动 ] │
├──────────────────────────────────┬───────────────────────────────────┤
│  本国百年史书卷轴 (50%)           │  百年世界史卷轴 (50%)              │
│  · 卡牌生效 / 奇观竣工 / 叙事事件  │  · 五强易主 / 篡位 / 建团 / 奇点   │
├──────────────────────────────────┴───────────────────────────────────┤
│  内嵌世界态势图  [按集团着色] [可达圈: 海/陆]      [国家榜 | 集团榜]   │
│  (地图 Canvas + 仆从连线 + Top 15 国家或 Top 10 集团实时排行)         │
└──────────────────────────────────────────────────────────────────────┘
```

- `四轨抽卡` 按钮在至少 1 条轨道满足 `$` + `PC` + 纪元上限 + 冷却时显示可抽轨道数角标（如 `(2)`）并微光提示，**绝不自动弹窗打断推演**。
- `战略行动` 按钮在当年存在高价值可操作项（如可独立、可调停、或国库达到 Era 2/3 排水口阈值）时亮起轻量提示点。

### 7.2 四轨三选一抽卡大窗（Modal）
```text
┌──────────────────────────────────────────────────────────────────────┐
│ 国家构筑 · 四轨三选一    [科技 2/3 ●] [秘密 1/3] [内政 2/3 ●] [外交 0/3] │ [已选卡组 5/24] [×]
│ 本次费用: $18 · 1 PC | 冷却: 就绪 | 稀有保底: 2/3 | 活跃套装: [算力 2★] [能源 1]
├──────────────────────┬──────────────────────┬────────────────────────┤
│ ┌──────────────────┐ │ ┌──────────────────┐ │ ┌────────────────────┐ │
│ │  16:9 WebP 卡图  │ │ │  16:9 WebP 卡图  │ │ │   16:9 WebP 卡图   │ │
│ └──────────────────┘ │ └──────────────────┘ │ └────────────────────┘ │
│ [稀有·奇观] 轨道名   │ [普通·引擎] 轨道名   │ [罕见·破局] 轨道名     │
│ 卡牌标题             │ 卡牌标题             │ 卡牌标题               │
│ “冷幽默欧美梗引言”    │ “冷幽默欧美梗引言”    │ “冷幽默欧美梗引言”      │
│ + 收益速览           │ + 收益速览           │ + 收益速览             │
│ - 代价与年维持费     │ - 代价与年维持费     │ - 代价与年维持费       │
│ ◆ 套装协同提示       │ ◆ 套装协同提示       │ ◆ 套装协同提示         │
│    [ 选择此卡 ]      │    [ 选择此卡 ]      │     [ 选择此卡 ]       │
├──────────────────────┴──────────────────────┴────────────────────────┤
│  [ ↻ 重掷 (2 PC · $8) ]     说明：落选 2 张冷却 3 年     [ 暂不抽取 ] │
└──────────────────────────────────────────────────────────────────────┘
```

- 窄屏（`< 900px`）自动切为单列可滚卡片；RTL（`ar`）自动镜像 Tab、徽章与边栏顺序。
- `[已选卡组 N/24]` 子页签按四轨展示已拥有卡牌缩略图、在建定时奇观倒计时（如 `赤道轨道天梯：剩余 2 年`）、以及 `22` 条 `lane` 套装阶梯进度（`>=2` 绿标、`>=3` 金标）。
- 存在对称互斥关系时，在卡面显著标注红色互斥徽章（若已选互斥卡则该卡不会出现在候选中；若未选则提示“选择后将锁定排除 `<对方卡名>`”）。

### 7.3 战略行动浮层 / 抽屉
- 三分组 Tab：`集团与外交`（独立 / 入团 / 转投强团 / 集团峰会或内部整合 / 自建集团 / 调停）、`军事与暗战`（军事打击收仆从 / 隐秘政变收傀儡，后者提供「瑞士黑钱 `6 S$`」与「国库 `14$`」双支付切换）、`财政与工程`（主权债杠杆 / Era 2–3 超级工程排水口 + 6 轴单选 / 原瑞士密账应急）。
- 打击/政变目标选择器：默认只列合法目标（自动排除同集团成员/仆从与附庸环），显示国旗、国名、通道徽章（`蓝水海军` / `区域海军` / `陆连 1 跳` / `陆连 2 跳` / `借港出海` / `全球暗战`）、预估成功率、战利品与稳定代价，支持按名称搜索或点击内嵌地图节点直接定位。

### 7.4 内嵌世界地图（`world_map.js`）
- 颜色映射切换为按 **活跃集团** 着色（5 大基线集团固定辨识色 + 自建集团调色板 + 不结盟中性羊皮纸灰），宗主-仆从之间绘制细虚线/小锚标。
- 右侧榜支持 `[国家榜 | 集团榜]` 切换；集团榜展示排名 `#1..#N`、团名、盟主国旗、成员+仆从数、GDP 占比与凝聚力条。
- 玩家悬停/切换「可达圈」时高亮海军可达（青蓝环）与陆连可达（琥珀环）。

### 7.5 左侧 HUD、内阁六卿（`cabinet_advisor.js`）与结算海报（`poster.js`）
- **左侧状态栏**：在 `military` 下方折叠/紧凑展示 `陆军 / 海军 / 情报` 三小条、`所属集团 + 排名 + 仆从数 (N/槽位)`、奇观配额 `N/2`，以及可展开的 **6 轴实时进度条**（5 个体轴 + `bloc`）。
- **内阁六卿预警映射**（保留 2 年未读震动与 `reduced-motion` 尊重）：
  - `finance`（财政）：债务破产悬崖、发债过热、`tax_haven` 衰减、**国库盈余触发 Era 2/3 排水口提醒（`>$195 / $395 / $445`）**；一键直达「财政与工程」。
  - `military`（军事）：战争疲惫、**帝国过扩（仆从 `> 6`）**、**仆从忠诚 `< 23` 叛乱预警**、陆连/蓝水阈值达成提示；一键直达「军事与暗战」。
  - `tech`（科技）：奇点竞赛窗口提醒（缺 `science` 轴 `< 4` 张卡警告）、AI 逼近奇点、在建定时奇观进度、`tech` 轨可抽提醒；一键直达 `tech` 抽卡。
  - `diplomacy`（外交）：**集团凝聚 `< 74` 或规模 `>= 36` 提醒开内部整合峰会**、可调停冲突、篡位窗口（国力逼近盟主 `0.93×`）、`diplomacy` 轨可抽提醒；一键直达「集团与外交」或 `diplomacy` 抽卡。
  - `interior`（内政）：自由红线（尊重 `y <= 2028` 缓冲）、稳定/幸福崩盘、派系最后通牒、`domestic` 轨可抽提醒；一键直达 `domestic` 抽卡。
  - `broker`（秘策）：密账丑闻风险、瑞士黑钱冷却就绪、反政变缺口、`secret` 轨可抽提醒；一键直达 `secret` 抽卡。
- **结算海报 & 百年复盘（`poster.js` / `chronicle_review.js`）**：
  - 展示主胜利路线徽章（`5` 轴 / `bloc` 含 `盟主霸权` 或 `核心成员` / `综合评分` / `中途崩溃`）、等级 `S–D` + `overallScore`（附 `rawOverall` 与套装协同加分 `+synBonus`）、`29` 史称与副徽章、6 轴横向对比条、已建成奇观、核心套装、以及 **2100 终局集团排行榜 Top 5**。

---

## 8. 全 13 语种国际化与冷幽默本地化规范

### 8.1 模块划分与懒加载
- 每个语言目录 `js/i18n/locales/<lang>/` 新增 `cards.js`（由 `js/i18n/index.js` 在 `loadLocaleBundle` 中通过 `?v=${LOCALE_BUNDLE_VERSION}` 动态 `import` 并展平或挂载 `bundle.cards`），新增辅助函数 `tCard(id)`、`tLane(lane)`、`tBloc(blocId)`、`tSinkWonder(wonderId)`（带 `en` 回退链）。
- 每个 `<lang>/cards.js` 包含：
  - `cards`: `112` 条 × `5` 字段（`name / tagline / upside / tradeoff / synergy_hint` = `560` 字符串）
  - `lanes`: `22` 条 × `2` 字段（`name / desc` = `44` 字符串）
  - `blocs`: `5` 条 × `2` 字段（`name / doctrine` = `10` 字符串）+ 自建集团名模板 `customBlocNames`
  - `sinkWonders`: `7` 条 × `2` 字段（`name / desc` = `14` 字符串）
- 约 `100–120` 条新界面文案（抽卡窗、8 项战略操作、不可用原因、可达通道徽章、6 轴/7 角色/4 轨道/4 稀有度、集团榜、世界新闻模板、六卿新预警、海报新标签）写入 `js/i18n/locales/<lang>/ui.js`。

### 8.2 翻译策略与质量门禁
- `zh-CN/cards.js`：由 `scripts/sync_sim_data.mjs` 直接从 `sim/` 同步，零人工漂移。
- `en/cards.js`：作为西方文化梗的原生表达基准，**重现而非字面直译**梗点（*Yes, Minister*、*Dr. Strangelove*、*Hitchhiker's Guide*、*Dune*、*2001*、*Catch-22*、*Monty Python*、*Silicon Valley*、*Succession*、*Black Mirror*、*Factorio*、printer goes brrr、Schrödinger's treaty 等），同时严守零在世政治人物、零歧视、零疆域争端。
- 其余 `11` 语种（`zh-TW, es, pt, fr, ja, ko, de, hi, id, ar, ru`）：以 `zh-CN + en` 双基准分批并行翻译；保留冷幽默语气与 `{var}` 插值占位符原名。
- 升级 `scripts/validate_i18n.mjs`：
  - 校验全部 `13` 语种 `cards.js` 覆盖 `112` 卡 × `5` 字段、`22` `lane`、`5` 集团、`7` 主权奇观，零缺键、零空串；
  - 校验 `{var}` 占位符集合与 `en` 一致；
  - 扩展 `LOCALE_UI_RESIDUAL_RULES` 拦截未翻译英文残留（允许已知专有术语如 `AI / AGI / STEM / GDP / UBI / OECD` 白名单）。

---

## 9. 验证策略与验收门禁

1. **数据同步与零漂移**：`node scripts/sync_sim_data.mjs --check` 退出码 `0`；`python3 -m unittest sim.test_sim -v` 全过（含 `geo_links.json` 校验）。
2. **卡图资产**：`node scripts/pack_cards.mjs --check` 确认 `112/112` 张 `1024×576` WebP 有效且单张 `<= 220 KB`。
3. **单元测试**：`node --test tests/*.test.mjs` 全绿，覆盖新增：
   - `tests/card_draft.test.mjs`（分纪元上限、冷却、保底、重掷、候选锁定防刷、对称互斥、22 套装、10 奇观、23 个 `mods` 与 8 个 `flags`）
   - `tests/geopolitics.test.mjs`（零吞并、防附庸环、严格陆连 BFS 零跨海跳板、借港出海、禁同集团互挖、5 大集团、篡位、建团、8 项战略操作前置/冷却）
   - `tests/victory.test.mjs`（累计账本、5 轴 + `bloc`、去顶 `rawOverall` + `synBonus`、奇点 `science>=4` 护栏、3 死因、29 史称桥接）
   - `tests/sim_parity.test.mjs`（JS `cards_112.js` / `sim_design.js` 与 `sim/` JSON 深相等 + 陪跑国 `serialize/restore` 完整往返）
4. **i18n 与事件校验**：`node scripts/validate_i18n.mjs`（13 语种零缺键/零残留）与 `node scripts/validate_events.mjs` 全绿。
5. **JS 无头平衡回归与越界预案**：升级 `scripts/sim_headless.mjs` 驱动多种流派策略（含 506 事件叠加）跑分层批量模拟（建议 `>= 360` 局快扫 + `1,000+` 局终验），校准 `EVENT_DELTA_SCALE` 使核心指标健康（零崩溃、零吞并、零跨海陆军跳板、6 轴胜利分布均衡 `H_norm >= 0.78`、Era 3 现金溢出 `< 10%`、末选年中位数 `2072–2096`、5 大集团无单一垄断 `max <= 50%`、稳健存活 `>= 85%`）。
   - **越界预案（我方裁决）**：若仅调 `EVENT_DELTA_SCALE ∈ [0.35, 0.85]` 仍未达标，**按顺序执行**：① 优先调整 JS 独有层护栏系数（如事件 `techLevels` 封顶或派系政变惩罚系数 `FACTION_COUP_SCALE`）；② **禁止私自修改 `sim/design/balance.json`**（防止静默破坏 Python `20/20`）；③ 若 JS 独有层仍无法收口，暂停并附上实测遥测报告交由用户拍板（决定回改 `balance.json` 重跑 Python 还是放宽门禁）。
6. **浏览器 E2E 冒烟**：启动本地静态服务，无头 Chrome 验证开局选国 → 推进年份 → 触发叙事事件 → 亮角标点开四轨抽卡（确认自动暂停 & 16:9 WebP 正常加载）→ 重掷与选卡 → 已选卡组与套装展示 → 战略行动（峰会/打击/政变/发债/排水口）→ 内嵌地图切集团榜 → 六卿预警点击与震动消除 → 切 `ar` 验证 RTL 布局 → 结算海报 6 轴与集团榜，全程 `0` console error、`0` HTTP 404。

---

## 10. 留给构建者的裁决（Left to the Builder）

- 抽卡大窗、战略行动抽屉、卡组总览、集团榜的具体 CSS token 命名、微动效与 `ZzFX` 音效 preset 映射（需沿用既有羊皮纸 + 16-bit DQ 主题与 `reduced-motion` 约定）。
- 目标选择列表的排序/搜索 UI 细节与地图 Canvas 虚线/可达圈具体像素线宽。
- `scripts/pack_cards.mjs` 作为独立脚本或 `scripts/pack_atlas.mjs --cards` 子命令的组织方式。
- `sim/design/geo_links.json` 的精确 key 命名（只要 `sync_sim_data.mjs` 与 `sim/test_sim.py` 共享同一文件）。
- 11 语种并行翻译的脚本拆分与分批 worker 调度方式。
- `EVENT_DELTA_SCALE` 在 `[0.35, 0.85]` 区间内的最终校准小数（以 `sim_headless.mjs` 实测为准）。

---

## 11. 建议实施阶段（供 `writing-plans` 展开）

1. **阶段 1 · 数据与卡图底座**：`geo_links.json`、`sync_sim_data.mjs`（生成 `cards_112.js` / `sim_design.js` / `zh-CN/cards.js`）、`pack_cards.mjs`（112 WebP 入 `assets/cards/`）、`.gitignore` 更新。
2. **阶段 2 · 三大纯函数引擎**：`card_draft.js`、`geopolitics.js`、`victory.js` 及对应单元测试。
3. **阶段 3 · 核心主循环集成**：接入 `sim.js`、`world_sim.js`、`peers.js`、`endings.js`、`auto_agent.js`、`main.js`（含 506 事件 `EVENT_DELTA_SCALE` 护栏、暂停锁与旧入口退场），修复既有引擎测试。
4. **阶段 4 · UI、地图、六卿与结算**：单行 5 键升级、四轨抽卡大窗与卡组总览、战略行动抽屉、世界地图集团着色与集团榜、`cabinet_advisor.js`、`policy_brief.js`、`poster.js`、`chronicle_review.js`、`css/*`（含 RTL）与 `index.html` `?v=20261206d`。
5. **阶段 5 · 全 13 语种本地化**：先精校 `en/cards.js` + `en/ui.js` + `zh-CN/ui.js`，再并行补齐其余 `11` 语种并扩展 `validate_i18n.mjs` 全绿。
6. **阶段 6 · 无头平衡校准与 E2E 终验**：升级并运行 `sim_headless.mjs` 校准 `EVENT_DELTA_SCALE`，跑全量单测、Python 回归与无头浏览器 E2E。
