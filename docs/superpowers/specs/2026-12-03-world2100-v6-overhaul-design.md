# World 2100 · v6 全面重构设计文档（节奏、事件 ×10、平衡双选、结算深度、16-bit 像素美术）

- **日期**：2026-12-03
- **分支**：`feat/world2100-m1-m3`（基线 `c1af8c1`）
- **状态**：已批准（2026-12-03，Approach A + P1 仅做 `zh-CN`/`en`、其余 11 语种统一在 P2 末一次补齐）
- **关联文档**：`docs/superpowers/specs/2026-12-03-world2100-design.md`（v5.1 原版规范）

---

## 1. 背景与目标

v5.1 已交付 M1–M3 完整闭环（193 联合国会员国、506 事件、28 事件图、24 官员立绘、13 语种、8 项无头门禁全过）。实玩暴露出 5 个核心体验问题：

1. **弹窗疲劳**：`pickYearlyEvents` 在 `js/engine/event_runner.js` 每回合无条件兜底抽取 `majorEvent`，导致 `450` 条 `newspaper` 事件几乎 **100/100 年连年阻塞弹窗**，倍速播放（`1×/2×/4×/8×`）与「下一件大事」形同虚设。
2. **事件重复度高**：仅 `28` 种 `category_subtype` 与 `506` 条事件（其中仅 `56` 条 `ticker` 日常日志），多周目与中后期重复感强。
3. **伪选择与单选项**：`30` 条 `chain` 后续（act2/act3）与 `28` 条 Era 1 `targetOptions` 仅 `1` 个选项；`3` 条海平面预警为 `4` 个选项；现网 `446` 组既有双选项（`417` `options` + `29` `actorOptions`）按完整效用向量（含财政、派系、延迟惯性与特殊收益）核算，有 **`30` 组存在帕累托支配**、**`247` 组净效用差 `|S(A)-S(B)| > 6`**（仅看宏观 8 维与国库简算为 `106` 条），存在明显优劣解。
4. **结算页信息单薄**：仅展示无数据的 Top 10 名单与 1 段静态结局文案，缺乏全量 193 国排名对比与本局百年轨迹综述评价。
5. **立绘风格升级需求**：需按用户提供的 `3rd/doc/char-prompt.txt`（3:4 竖版炭灰底 16-bit JRPG 像素人物）与更新后的 `3rd/doc/event-prompt.txt`（16:9 宽屏 16-bit JRPG 像素故事插画）全量重绘全部官员与事件立绘。

### 1.1 目标（Goals）
- 复刻 `3rd/proj/one-in-8b` 的「**自动滚动时间流为主、关键节点弹窗为辅**」交互节奏，存续至 2100 年的对局非反思阻塞弹窗**均值控制在 26–36 次（目标 ~31 次，P10–P90 区间 20–44 次）**，其余年份由日常编年史日志、场景横幅与内联施政驱动。
- 将事件类型从 `28` 扩充 `×5` 至 **`140` 种 `category_subtype`**；事件配图同比扩充 `×5` 至 **`140` 张 `16:9` (`1024×576`) 像素插画**。
- 将事件库从 `506` 扩充 `×10+` 至 **`5,476` 条确定性去重事件**（`506` 手写高光/史实 + `cul_choice_engine` `255` 骨架 × `22` 文化圈 / `6` 资源标签素材包展开），并同步完整覆盖 **全部 13 语种** 且总包体可控（`~12–14 MB`）。
- 全部交互式事件（含 `options`、`actorOptions`、`targetOptions`、`externalOptions`、链式后续与海平面预警）严格为 **2 个可点击选项**，且通过自动化**无支配解 / 双向代价 / 净效用差上限**门禁。
- 结算页升级为 **193 国多维可切换详细榜单** + **动态百年历史综述与史官评级**，同步精简映射至 `1080×1440` 导出海报。
- 全量重绘 **`24` 张官员立绘 (`480×640`, 3:4 炭灰底)** 与 **`140` 张事件插画 (`1024×576`, 16:9)**，统一为 crisp 16-bit JRPG 像素风。

### 1.2 非目标（Non-Goals）
- 不引入任何构建工具或运行时依赖（维持纯 HTML5 + ES Modules，`devDependencies` 仅保留 `flag-icons` 与 `sharp`）。
- 不重绘 5 套已验收的 UI / 图标图集（`assets/atlases/*.png`）与模糊世界地图（`assets/map/world_blur_dq.png`），也不改动 `js/vendor/pixelfx/`。
- 不改变 193 联合国会员国名单、2000–2100 纪年跨度、29 个结局 ID 体系与 8 项宏观数值平衡公式的既有基调。
- 不做在线排行榜、后端存档或多人联机。

### 1.3 反目标（Anti-Goals）
- 严禁把 `5,476 × 13` 语种预展开为静态大文件导致仓库语言包暴涨至 `80+ MB`。
- 严禁用「随机拼接废话」凑事件数量：每条展开事件必须由确定性 ID 与语境素材注入冲突本身，且通过 40 字符前缀去重。
- 严禁强行把 3:4 炭灰底人物立绘做低质量抠图导致深藏青像素描边缺损或脏边。
- 严禁出现真实在世政治人物姓名/肖像、疆域/领土争议、种族/性别歧视、物理 `left`/`right` 布局 CSS 或主会话直接读取 `.png`/`.jpg` 文件。

---

## 2. 硬约束与兼容性

- **国家集合**：严格 193 个联合国会员国（`js/data/countries_193.js`），已有 `22` 个 `culture`、`6` 个 `resourceTag`（`island, landlocked, microstate, minerals, oil, populous`）、`5` 个 `continent`。
- **题材与基调**：冷幽默讽刺史书体；极端题材限定局部战争/世界大战/核冬天/国家破产/极权内战崩溃，`classroomMode` 对核/崩溃事件权重 `<= 0.1`。
- **国际化**：13 语种（`zh-CN, en, zh-TW, es, pt, fr, ja, ko, de, hi, id, ar, ru`），逻辑文件零硬编码中文，按需动态 `import()`；`ar` 为 RTL，纯逻辑 CSS（`0` 物理 `left`/`right` 布局属性）。
- **既有契约**：`CountryState` 8 维指标维持顶层字段；2000–2026 零吞并 + `histVal` 锁死 + 陪跑国快照一键接管（`selfStack`）继续成立；原有 28 个 `EVENT_ILLUSTRATION_KEYS` 全部保留于 140 个 key 中。

---

## 3. 方案对比与选定路线（Approaches）

| 维度 | 方案 A（**已选定**） | 方案 B（已否决） |
| :--- | :--- | :--- |
| 分类体系 | 保留 `7` 大类 × `20` 子类 = **`140` 种** | 拆为 `35` 大类 × `4` 子类 = `140` 种（破坏现有引擎 `category` 钩子与平衡测试） |
| 13 语种 ×10 展开 | 运行时 `tEvent()` 按需插值（每语种维护 `event_skeletons.js` + `culture_packs.js` + `resource_packs.js`），总包体 `~12 MB` | 构建期静态预展开写盘，仓库膨胀至 `~80+ MB`、diff 不可读 |
| 人物立绘底色 | 保留 `char-prompt.txt` 指定的**炭灰平涂底**，UI 做成 `3:4` JRPG 像素肖像框（`480×640`） | 强行抠透明底（易伤深藏青/深棕描边，违背 `char-prompt.txt` 原意） |
| 交互选项数 | 全部 `newspaper` 交互事件严格 `2` 选项（含 `targetOptions`、`chain` 后续与 3 个海平面预警） | 对海平面预警保留 4 选项或保留单选确认框 |
| 交付节奏 | 拆为 **P1 → P2 → P3** 三个独立可验收阶段顺序推进 | 单次巨型提交（高回归风险、难定位问题） |

**选定原因**：用户在讨论中明确确认 **方案 A**。方案 A 在最小化引擎破坏与仓库膨胀的同时，完整兑现 `×5` 类型、`×10+` 真去重 13 语种事件、严格双选平衡与 164 张 16-bit 像素立绘刷新。

---

## 4. Phase 1（`v6-P1`）：交互节奏重构 + 双选项平衡 + 结算页深化

### 4.1 交互节奏与 `one-in-8b` 式调度模型

现网根因：`js/engine/event_runner.js` 的 `pickYearlyEvents()` 对 `majorCandidates` 无概率门控，实测美国 100 年弹出 **100 次**。参照 `3rd/proj/one-in-8b/js/engine/life.js`（20 局均值 76.3 岁触发 **30.9 次** 抉择，约 0.40 次/年），重设计如下：

#### 4.1.1 弹窗门控规则（`pickYearlyEvents`）
在 `CountryState` 新增 `lastMajorEventYear`（初始 `1997`，序列化保留）与 `majorEventCount`（初始 `0`）。每年按优先级判定：

1. **硬必发层（无视冷却，仍受 `once` 保护）**：
   - `seaLevelRisk` 强制预警年（`2035, 2050, 2062`）。
   - 到期的回旋镖事件链节点（`scheduledChains` 中 `dueYear <= year`）。
   - 派系最后通牒（`activeUltimatums` 存在且距离上次通牒弹窗 `>= 2` 年）。
   - Era 1（2000–2025）玩家作为**直接当事国**（`actors` 或 `targets`）的精确年份重大史实事件（`minYear === year && maxYear === year`），受 `year - lastMajorEventYear >= 1` 保护；若同年命中多条精确事件（如 `USA` 2025 年），**仅按最高权重弹出 1 条**，其余同年度精确事件直接记入非阻塞 `world_headline` 编年史流（不延后、不破坏 `maxYear`）。
2. **常规抉择概率门控（控制整体节奏）**：
   - 设 `gap = year - st.lastMajorEventYear`。
   - `gap < 2`：跳过常规弹窗（保证至少 **1 个平静滚动年** 喘息；硬必发层除外）。
   - `gap === 2`：触发概率 `0.18`（Era 1 存在全球精确史实事件时 `0.28`）。
   - `gap === 3`：触发概率 `0.38`。
   - `gap === 4`：触发概率 `0.62`。
   - `gap === 5`：触发概率 `0.85`。
   - `gap >= 6`：触发概率 `1.00`（防止超过 6 年无互动陷入枯燥）。
   - **统计口径与目标分布（全文统一）**：仅统计**存续至 2100 年**对局中的**非反思 `majorEvent` 阻塞弹窗数**（3 次 `2025/2050/2075` 反思节点另计）；硬必发层与常规层叠加后，**均值须落在 `26–36` 次（目标 ~`31` 次），P10–P90 落在 `20–44` 次**（非单局硬卡，允许危机/大国略高于均值）。
   - **平静年历史感**：Era 1 若某年有未弹窗的全球史实事件，自动将其以 `kind: 'world_headline'` 记入当年编年史流（不阻塞），避免 2000–2025 历史空白。
3. **日常编年史日志（每年必有烟火气）**：
   - 弹窗年抽取 `0–1` 条 `log/ticker` 事件；平静年抽取 `1–2` 条 `log/ticker` 事件（权重 `[0, 5, 5]` 保证平静年至少 `1` 条不空屏）。
   - **被动微效果结算**：新增 `applyAmbientLog(st, ev)`，平静年日志的轻量 `effects`（单维 `[-2, +2]`）直接生效（**`scripts/sim_headless.mjs` 同步调用 `applyAmbientLog`**，确保无头压测与浏览器行为一致），并把非零 delta 摘要存入 `historyLog` 条目（`kind: 'ambient', eventId, subtype, deltas`），在时间流卡片上用紧凑微标签展示（如 `📈 +1 · 🎉 -1`），让玩家边看滚动边感知国运起伏。

#### 4.1.4 弹窗减量后的 8/8 无头平衡再校准杠杆顺序
将年弹窗从 ~99 次降至 ~31 次并拉平双选差值后，若 `sim_headless` 8 项既有门禁中任意一项偏离，按以下**严格优先级**校准：
1. **首选**：调整单次事件与 `applyAmbientLog` 的数值幅度（含 `sim_headless.mjs` 接入 `applyAmbientLog`）及定向结局脚本的事件偏好权重。
2. **次选**：仅在首选仍无法达标时，微调 `auto_agent.js` 策略权重或 `sim.js`/`world_sim.js` 的局部年度阻尼常数（幅度不超过 `±15%`，不改变核心公式结构）。
3. **禁止私自放松**：绝不在未经用户明确确认的情况下放宽 8 项宏观门禁阈值。

> **我的设计裁定**：
> - `pickYearlyEvents` 保留可选参数 `opts.forceMajor`（默认 `false`）仅用于单元测试单点验证抽取权重，生产与无头压测一律走真实门控。
> - `REFLECT_CHECKPOINT_YEARS`（`2025, 2050, 2075`）保持为 3 次轻量反思停顿；若同年恰好有 `majorEvent`，仍沿用既有 `_deferredEvent` 队列，但在反思结束后才弹出。

#### 4.1.2 `stepToChoice` 平滑快进（参考 `one-in-8b`）
- 浏览器模式下，`GameController.stepToChoice({ instant = false })` 使用单一定时器按 **`40ms/年`** 逐年推进并实时刷新时间线与百年地图，直到命中下一个 `majorEvent`、反思节点、死亡或 2100 年；再次点击或点暂停可随时中断。
- 当 `reducedMotion === true` 或 `opts.instant === true`（单元测试/无头模式）时，保持同步 `while` 瞬间跳转。

#### 4.1.3 主屏三栏布局（纯逻辑 RTL CSS）
参照 `3rd/proj/one-in-8b/js/ui/render.js` 的信息层次，将 `renderGameScreen` 从 2 栏改为 3 栏：

- **桌面 `>= 1121px`**：`grid-template-columns: minmax(250px, 285px) minmax(0, 1fr) minmax(240px, 275px)`
  - **左栏（国家状态）**：核心资源 trio（国库/PC/黑金 + 负债率 + 黑金操作）、八维核心指标条、四大派系态度与通牒倒计时。
  - **中栏（历史主舞台）**：`16:9` 场景横幅（自动展示最近一次事件/当前时代 16:9 像素图叠层 + 宏观数据 pills）、**内联施政重心快捷条**（`budgetFocus` 与 `diploStance` 单击即切，无需滚动侧栏；科技升级与政体/秘密工程折叠为紧凑抽屉 tab）、百年编年史滚动时间流（含大类+子类徽章、微属性 delta 标签、平静年三声道媒体快讯条）。
  - **右栏（世界与内阁）**：6 位内阁官员 **`3:4` 炭灰底像素肖像情绪墙**（2×3 紧凑网格 + RTL 安全角标）、陪跑国实时动态卡（含当前排名与存亡）、`10×10` 百年地图（每格 = 1 年，颜色区分平静/抉择/危机/黄金/反思/奇点年）。
- **平板 `761px–1120px`**：`2` 栏（左+右合并为侧栏，中栏为主列）。
- **手机 `<= 760px`**：单栏纵排，中栏主舞台与时间流置顶，所有网格项强制 `min-inline-size: 0` 与 `overflow-wrap: anywhere`（保证 `de`/`ru` 超长词在 `390×844` 零横向溢出）。
- **零物理属性**：全部使用 `margin-inline-*`、`padding-inline-*`、`inset-inline-*`、`border-inline-*`、`text-align: start/end`。

---

### 4.2 严格双选项与无支配解平衡契约

#### 4.2.1 现有 506 条事件改造清单
- **`30` 条 `chain` 后续（15×act2 + 15×act3）**：全部补齐第 2 个具真实取舍的分支选项（act2 两个选项可带不同 `setFlags` / 惯性影响 act3 或终局；act3 两个选项代表不同收尾代价）。
- **`28` 条 Era 1 `targetOptions`**：全部从 1 选项扩充为 **2 个差异化应对选项**（至少 1 个保留 `dynamicEffects` 回调以维持 Era 1 动态承伤契约）。
- **`3` 条 `sea_level_warning_2035 / 2050 / 2062`**：从 4 选项拆分为每年 **严格 2 选项**，**且 3 个年份对 `seaLevelRisk` 国家均保持强制弹出**（即便 2035 已选 `super_seawall`，2050 与 2062 仍继续弹出，允许叠旗标升级为 `cloud_nation` 或 `floating_city`，完全兼容既有 `events_runner.test.mjs` 与定向结局脚本）：
  - `sea_level_warning_2035`：`super_seawall`（高国库+生态施工代价换实体防波堤） vs `wait_and_see`（保财政+短期民生红利，承受潮汐微侵蚀与学界批评；文案提示未来仍有新方案机会）。
  - `sea_level_warning_2050`：`cloud_nation`（财政投入+传统派不满换主权上云 `cloud_nation` + `digital_ark`） vs `wait_and_see`（守实体主权+短期补贴，生态与国际声望承压）。
  - `sea_level_warning_2062`：`floating_city`（巨额财政/举债 fallback 换海上浮城 `floating_city`） vs `wait_and_see`（撤离信托与短期稳态拨款，赌全球减排；若 2070 年仍无任一存续旗标则触发 `submerged`）。
  - 同步更新 `scripts/validate_events.mjs`：校验 3 个预警年的**选项并集**包含 `super_seawall`、`cloud_nation`、`floating_city`，且**每条预警 `options.length === 2`**。
- **`56` 条 `log/ticker` 日常事件**：保持纯日志身份，永不弹出报纸框；其 `effects` 放在 `ev.ambientEffects`（同时兼容读取 `ev.options?.[0]?.effects` 防止旧测试破坏）。
- **杜绝「假双选」（单按钮禁用死锁）**：在 `getAvailableOptions()` 中，交互事件的 2 个选项必须**全部可点击**。当 `cost.treasury` 不足时允许按既有 `applyTreasuryDelta` 滚入 `cumulativeDebt`；当 `cond()` 不满足或 `cost.pc` / `cost.swissFund` 不足时（含补齐现网缺失的 `3` 处 `swissFund` fallback），必须提供 `fallbackOption`（执行降级/举债/透支政治资本版本，按钮可点且显示柔和的「权宜执行」标签，**不再出现灰掉只剩 1 个能点的情况**）。`fallbackOption` 旨在惩罚前置条件/黑金不足以维护 Gate 7 黑金隔离，**豁免**对兄弟主选项的帕累托均势校验。

#### 4.2.2 量化平衡门禁 `validateOptionBalance(ev)`
写入 `scripts/validate_events.mjs`，对 **每一条交互事件的主选项组**（`options`、`actorOptions`、`targetOptions`、`externalOptions`）强制校验：

1. **数量**：`arr.length === 2`（零例外）。
2. **归一化效用向量 `V(opt)` 与总分 `S(opt)`**：
   - 宏观 8 维（`economy, happiness, liberty, stability, tech, military, prestige, ecology`）：`+1.0/点`。
   - 净财政维（`fiscal`）：`treasury` `+0.25/点`（`cost.treasury` `-0.25/点`）；`cumulativeDebt` `-0.30/点`；`pc` `+1.2/点`（`cost.pc` `-1.2/点`）；`swissFund` `+0.20/点`（`cost.swissFund` `-0.20/点`）。
   - 派系维（`faction`）：`sum(factions) * 0.15`。
   - **一次性延迟惯性（`inertia`）**：按 `sim.js:875` 实际逻辑（单次到期触发 `{ delayYears, deltas, factionDeltas }`），统一按 `0.70` 折现率并入对应维度（不乘 `years`）。
   - **特殊硬收益维（`special`）**：`techLevels` 每级 `+3.0`；`scheduleChain` `+1.5`；`clearUltimatums` `+4.0`；`worldEffects` 按 `globalNuclearWinter * -0.4` 等折算；`claimSingularity` `+8.0`；`setHasNukes` `+6.0`；`setFlags` 含海平面存续旗标（`super_seawall / cloud_nation / floating_city / digital_ark`）`+6.0`；`secretProgress` 每点 `+0.15`；`addWonder` `+6.0`。
   - 概率分支（`chance` / `outcomes`）：按期望值 `p * V(win) + (1 - p) * V(lose)` 计算。
   - `dynamicEffects` 函数选项：使用 3 组标准国家夹具（低/中/高体量）抽样均值计算 `V(opt)`（若提供 `balanceHint` 则校验与抽样均值误差 `<= 4`）。
3. **两条核心平衡硬规则（贴合灾难止损与红利分配的真实语义）**：
   - **严格相对取舍 / 非帕累托支配（Strict Relative Trade-off）**：比较 A、B 的 11 维净向量（8 宏观 + `fiscal` + `faction` + `special`），**必须同时满足 `max_k(A_k - B_k) >= 1.5` 且 `max_k(B_k - A_k) >= 1.5`**。这样既杜绝所有 30 组帕累托支配，又**不强制给纯灾难止损造假正收益、不给纯红利事件造假扣分**（「救灾保民生但多亏钱 vs 控债务但损民生」天然通过）。
   - **净效用差上限**：`|S(A) - S(B)| <= 6.0`（重调现网 `247` 组超标主选项的**数值**；仅当原选项文案存在明显贬义/愚蠢引导词时同步微调文案，避免无意义的 13 语种全文重写）。

#### 4.2.3 P1 vs P2 的 13 语种翻译同步口径（已由用户拍板）
- **P1 即刻交付 `zh-CN` 与 `en` 基准**：`review.js`（动态百年综述）、`30` 条 `chain` 第 2 选项、`28` 条 Era 1 `targetOptions` 第 2 选项、补齐的 `fallbackOutcome`、三栏与 193 国榜 UI key 在 **P1 阶段先完成 `zh-CN` 与 `en`（`validate_i18n --langs zh-CN,en` 0 错误 0 警告）**；其余 11 语种在 P1 期间通过 `js/i18n/index.js` 既有英文字段级回退安全运行（零报错、零未插值占位符）。对 P1 仅做数值微调的既有事件保留原 13 语种文案。
- **P2 末一次性全量补齐其余 11 语种**：在 P2 完成 `255` 骨架 + `22` 文化圈 + `6` 资源标签的 `zh-CN`/`en` 后，通过并行翻译子代理 **单轮统一翻译** 其余 11 语种（`zh-TW, es, pt, fr, ja, ko, de, hi, id, ar, ru`）的 P1 新增 key（`review.js` + 新增选项/UI）与 P2 展开模块（`event_skeletons.js` + `culture_packs.js` + `resource_packs.js`），在 P2 验收时使 `validate_i18n --stage m3` 达到 **全 13 语种 0 错误 0 警告**。

---

### 4.3 结算页深化：193 国详细榜单 + 动态百年综述评价

#### 4.3.1 新增状态遥测（`js/engine/sim.js` + `js/main.js`）
在 `createCountryState` 增加以下轻量字段（并在 `serializeCountryState` / `restoreCountryState` 与陪跑国快照完整保留）：
- `initGdp`、`initGdpPpp`、`initMetrics`（8 维 2000 年初值对象）。
- `peakPowerRank` / `peakPowerYear`、`worstPowerRank` / `worstPowerYear`。
- `peakProsperityRank` / `peakProsperityYear`、`peakGdp` / `peakGdpYear`。
- `regimeChanges`（整数数组 `[{ year, from, to }]`）。
- `choiceCount`（本局手动/自动抉择次数）、`policySwitchCount`、`crisisSurvived`（破产恢复/通牒化解/大战存活计数）。
- `highlights`（最多保留 12 条高光/至暗转折年记录 `{ year, kind, eventId, labelKey, rankBefore, rankAfter }`）。

在 `world.nations[iso3]` 补充 `initProsperityRank`、`initGdp`、`initPop`（`initPowerRank` 已存在）。

#### 4.3.2 详细国力排名模块（`renderEndScreen`）
- **7 维切换 tab**：综合国力（`powerScore`）、繁荣度（`prosperityScore`）、经济总量（`gdp`）、科技（`tech`）、军事（`military`）、人口（`pop`）、幸福度（`happiness`）。
- **筛选与交互**：大洲筛选（全部/亚/欧/非/美/大洋洲）、状态筛选（全部/存续/灭国或沉没）、国家名搜索（支持当前显示语种 + ISO3）、**「定位我国 ±5 名」** 快捷按钮、**「默认 Top 20 / 展开全部 193 国」** 切换。
- **每行列内容**（窄屏自动折叠次要列为卡片副行，保持零溢出）：
  - 当前名次 + **2000→终年名次变化徽章**（`▲+18` / `▼-5` / `—`）
  - 国旗 + 国家名（玩家国高亮，陪跑国带小标）
  - 综合分 / 繁荣分（双栏数字带 `<bdi dir="ltr">`）
  - 终年 GDP（与 2000 年倍率）、人口、科技、政体图标
  - 存续状态（存续 / AGI 奇点 / 超人奇点 / 已并入他国 / 沉没 / 核废土 / 解体）
- **全球格局摘要条**：2100 年（或终年）存续国数 / 灭国数 / 核冬天指数 / 奇点归属 / 玩家在同大洲与同初始体量组中的百分位。

#### 4.3.3 动态百年历史综述与评价（`js/engine/chronicle_review.js`）
纯逻辑模块（零硬编码中文），输出 `{ headlineKey, sections[], grades[], comparison, verdictKey, verdictParams }`：

1. **开局与终局定位**：从 2000 年初始排名/GDP/人均到终年排名变化的整体定性（逆袭飞升 / 守成霸主 / 稳健中坚 / 动荡沉浮 / 黯然落幕 / 提前谢幕）。
2. **三大时代弧光**：基于 `eraStamps`（2000 / 2026 / 2060 / 终年）分别概括「全球化尾声」「裂变重组」「奇点世纪」三段增速、科技跃迁与政体变化。
3. **高光与至暗时刻**：自动抽取 `peakPowerRank` 年、`worstPowerRank` 年、`peakGdp` 年、首次破产/奇点/核危机/重大政体更迭，以及最具戏剧性的 2–4 个关键抉择。
4. **六维执政成绩单（`S / A / B / C / D`）**：经济跃迁、民生幸福、科技远见、财政纪律、和平与外交、廉洁指数（挂钩 `swissFund` 与 `secretLedger` 丑闻次数！），每项附一句冷幽默短评。
5. **陪跑国横向对照**：与本局同行的陪跑国对比存续年数、综合名次变化与人均差距。
6. **史官毒舌总评**：按「最终结局 × 名次变化 × 政体稳定性 × 黑金规模」组合 18+ 套讽刺史书体终审评语。
7. **海报同步（`js/ui/poster.js`）**：在 `1080×1440` 导出海报中新增「排名变化 `▲/▼`」「总评级徽章（如 `A`）」与 1 行精简版史官总评，并复用 `fitWrappedBlock` 与 RTL 镜像逻辑。

---

## 5. Phase 2（`v6-P2`）：`140` 事件类型 + `cul_choice_engine` `5,476` 事件库 + 13 语种

### 5.1 完整 `140` 个 `EVENT_ILLUSTRATION_KEYS` 清单（`7` 大类 × `20` 子类）

保留全部既有 **28 个 key**（每类前 4 个加粗标注），每类新增 **16 个子类**，总计精确 **`140` 个 key**（`28 × 5 = 140`）。

| 大类 | 既有 4 子类（保留） | 新增 16 子类 |
| :--- | :--- | :--- |
| `disaster`（20） | **typhoon**, **flood**, **fire**, **other** | `quake`, `drought`, `heatwave`, `volcano`, `tsunami`, `blizzard`, `locust`, `oilspill`, `dam`, `gridout`, `smog`, `sinkhole`, `glacier`, `coral`, `acidrain`, `asteroid_scare` |
| `economy`（20） | **crash**, **inflation**, **boom**, **other** | `debt`, `tradewar`, `chips`, `housing`, `energy`, `tax`, `crypto`, `infra`, `port`, `fund`, `strike`, `mining`, `harvest`, `tourism`, `tariff`, `pension` |
| `politics`（20） | **parliament**, **protest**, **scandal**, **other** | `election`, `coup`, `referendum`, `census`, `constitution`, `bureaucracy`, `lobby`, `media`, `court`, `union`, `decentral`, `amnesty`, `surveillance`, `monarchy`, `coalition`, `whistle` |
| `war`（20） | **skirmish**, **worldwar**, **nuke**, **other** | `blockade`, `cyberwar`, `drone`, `mercenary`, `peacekeep`, `armsrace`, `navy`, `airstrike`, `insurgency`, `siege`, `spy`, `proxy`, `mutiny`, `draft`, `ceasefire`, `spacewar` |
| `diplomacy`（20） | **summit**, **sanction**, **banter**, **other** | `treaty`, `visa`, `aid`, `embassy`, `extradition`, `climate_pact`, `trade_bloc`, `border_rail`, `culture_expo`, `sports_bid`, `debt_swap`, `refugee`, `maritime`, `canal`, `patent`, `spy_swap` |
| `tech`（20） | **ai_robot**, **fusion**, **space**, **other** | `quantum`, `biotech`, `bci`, `gene`, `longevity`, `solar`, `battery`, `hyperloop`, `ocean_city`, `agri_tech`, `cybersec`, `satnet`, `printer3d`, `clone`, `nanotech`, `terraform` |
| `weird`（20） | **collapse**, **interstellar**, **pandemic**, **other** | `cat_mayor`, `meme_law`, `time_zone`, `ghost_city`, `bird_war`, `ufo_hearing`, `ai_cult`, `sleep_tax`, `emoji_script`, `undersea_cable`, `museum_heist`, `weather_machine`, `robot_strike`, `moon_land`, `vintage_revival`, `bunker_boom` |

所有既有 `506` 条手写事件在不破坏 `id` 的前提下，按内容重新映射到最贴切的 `140` 个子类（保证 140 个子类在全库中均有高覆盖，每子类不少于 `25` 条事件）。

### 5.2 确定性事件展开引擎（`js/data/events/cul_choice_engine.js`）

仿照 `3rd/proj/one-in-8b/js/data/cul-choice-engine.js` 的设计哲学：**「骨架定义冲突结构与双选数值，素材包把当地真实机构、产业、民俗、梗注入冲突本身，确定性展开、零随机拼接」**。

#### 5.2.1 事件规模构成
| 来源 | 计算方式 | 交互抉择 (`newspaper`, 2-opt) | 日常日志 (`ticker`, passive) | 合计 |
| :--- | :--- | ---: | ---: | ---: |
| 手写核心/史实/链式/Top20 | 既有 `506` 升级 | `450` | `56` | **`506`** |
| 文化圈抉择展开 | `120` 抉择骨架 × `22` 文化圈 | `2,640` | `0` | **`2,640`** |
| 文化圈日常日志展开 | `95` 日志骨架 × `22` 文化圈 | `0` | `2,090` | **`2,090`** |
| 地理/资源标签展开 | `20` 抉择 + `20` 日志骨架 × `6` `resourceTag` | `120` | `120` | **`240`** |
| **总计** | | **`3,210`** | **`2,266`** | **`5,476`** |

- 相对原 `506` 条：`5,476 / 506 =` **`10.82×`**。
- 交互/日志比例：`58.6%` 抉择 vs `41.4%` 日志（且单局按节奏门控实际弹出 ~31 条抉择 + 滚动 ~140 条日志，极难重复）。
- **140 个 `category_subtype` 精确覆盖**：`120` 文化抉择骨架 + `20` 资源抉择骨架 = **恰好 `140` 个抉择骨架**，保证 140 种 `category_subtype` **每类严格分配至少 `1` 个专属抉择骨架**（再叠加 `115` 个日志骨架与重映射后的 `506` 条手写事件，全库每子类不少于 `25` 条，120 个文化子类每类天然 `>= 22`，20 个资源子类每类补足 1 个文化日志骨架确保均 `>= 28` 条）。
- 时代覆盖：骨架按 Era 1（2000–2025）、Era 2（2026–2059）、Era 3（2060–2100）及跨时代 `[1,2]` / `[2,3]` / `[1,2,3]` 合理分布，避免 2005 年出现「太空电梯」或 2090 年出现「拨号上网」。

#### 5.2.2 22 文化圈素材包槽位（每圈 20 个泛化地域原型槽位）
**命名硬规则（防串国与疆域争端）**：因为单个 `culture` 最多覆盖 `24` 个国家（如 `west-north-euro` 24 国、`hispanic-latam` 18 国），所有 `22 × 20` 槽位**严禁使用绑定单一国家的真实城市名、首都名或争议边界名**（例如不得填「巴黎」「东京」），必须撰写**不绑定单一国家的文化圈典型原型短语**（如「老城拱廊金融区」「北方深水商港」「高原咖啡交易集市」「运河沿线议事广场」），再配合 `{country}` 动态注入玩家当前国名。严禁刻板印象或歧视，聚焦制度、基建、产业、市井幽默与冷知识：
`{ metroHub, civicLandmark, flagshipIndustry, exportGood, foodRitual, festival, civicDrink, bureaucracyProp, mediaTrope, youthTrend, infraBottleneck, energySource, climateStress, heritageGuild, marketHub, transitMode, sportObsession, satireTitle, sciFiTwist, transitCorridor }`

`6` 个 `resourceTag`（`island, landlocked, microstate, minerals, oil, populous`）各提供 10 个专属泛化槽位：
`{ geoFeature, asset, chokePoint, localLobby, exportPartner, crisisTrigger, megaproject, folkSaying, globalNiche, era3Dream }`

#### 5.2.3 确定性逻辑对象格式与 `id` 约定
```js
{
  id: 'gen_c_econ_debt_01__sinic',      // gen_c_<skel>__<culture> | gen_l_<skel>__<culture> | gen_r_<skel>__<res>
  templateKey: 'econ_debt_01',
  packType: 'culture',                 // 'culture' | 'resource'
  packId: 'sinic',
  era: 2,
  eras: [1, 2],
  category: 'economy',
  subtype: 'debt',
  type: 'choice',                      // 'choice' | 'log'
  presentation: 'newspaper',           // 'newspaper' | 'ticker'
  once: true,
  cooldown: 24,
  kind: 'econ_debt_01',                // 同骨架共享 kind，触发 8 年 0.1x 降权保护
  cultureTag: 'sinic',                 // 或 resourceReq: 'island'
  weight: 1.0,
  speakerRole: 'finance',
  fxKey: null,
  cond: (st) => st.culture === 'sinic',
  options: [ /* 严格 2 个通过 validateOptionBalance 的选项 */ ],
}
```
注：对 `culture` 展开事件，允许 1 个文化圈独占触发（`st.culture === packId`），因此单国实际可抽池约为：手写通用 + 国别/历史 + 本文化圈 `215` 条（`120` 抉择 + `95` 日志）+ 自身资源标签 `40–120` 条 = **每国约 460–660 条高度贴合本土语境的不重复事件**；全 193 国横跨 `5,476` 条不重复事件。时代风味通过骨架自身的 `eras` 区间与措辞体现（不做 3× 文案乘法变体），并保证每条展开事件的 40 字符归一化前缀在 `zh-CN` 与 `en` 均 **100% 唯一**（骨架模板必须把 `{metroHub}` / `{flagshipIndustry}` / `{foodRitual}` / `{geoFeature}` 等特色槽位放在 `text` 前 28 字内）。

#### 5.2.4 13 语种运行时按需展开（`js/i18n/index.js`）
P2 在每个语种目录 `js/i18n/locales/<lang>/` 新增 3 个轻量模块（`review.js` 已在 P1 交付）：
- `event_skeletons.js`：`255` 个骨架文案模板（`120` 文化抉择 + `95` 文化日志 + `40` 资源骨架），含 `title`、`text`、`media.{state,market,tabloid}`、`options.{a,b}.{label,outcome,fallbackOutcome}`。
- `culture_packs.js`：`22` 个文化圈 × `20` 泛化地域原型槽位本地化词典。
- `resource_packs.js`：`6` 个资源标签 × `10` 槽位本地化词典。

`tEvent(id, vars)` 查找顺序：
1. 若 `bundle.events[id]` 存在（506 条手写事件），走既有逻辑 + `en` 字段级回退。
2. 否则查 `EVENTS_BY_ID[id]` 的 `{ templateKey, packType, packId }`：合并 `en` 与当前语种的 `eventSkeletons[templateKey]`，用对应 `culturePacks[packId]`（或 `resourcePacks[packId]`）+ `vars`（`{country}`, `{year}`）做单次正则插值（LRU 缓存最近 `256` 条，避免重复渲染开销）。
3. **13 语种总包体估算**：`8.4 MB`（现有）+ `13 × ~0.32 MB`（新模块）≈ **`12.6 MB`**（相对静态展开节省 **> 84%**）。
4. **RTL / 语法自然度**：`ar`（及 `de`/`ru`/`fr`/`es`/`pt`）模板撰写时避免生硬屈折拼接，优先采用冒号/短句/同位语框架使名词短语槽位在任意格/性下自然通顺；数字与 ISO 标识统一包裹 `\u2066...\u2069`（`biDiIsolate`）。

#### 5.2.5 调度性能索引（`js/engine/event_runner.js`）
面对 `5,476` 条 `ALL_EVENTS`，不能每次 `pickYearlyEvents` 全表扫描 `5,476` 项（否则 `sim_headless.mjs` 2,229 局 × ~90 年 ≈ 10 亿次检查）。在 `event_runner.js` 启动时（首次调用缓存 `WeakMap<eventPool, index>`）按 `era` × `bucket`（`global` / `byCulture[c]` / `byResource[r]` / `byCountry[iso3]`）× `isLog` 预分桶，单年仅遍历 **~150–260 条** 候选，确保 `npm run sim:headless` 保持在 **`<= 75s`**。

---

## 6. Phase 3（`v6-P3`）：`24` 官员 + `140` 事件 16-bit 像素立绘全量刷新

### 6.1 风格规范（严格派生自 `3rd/doc/char-prompt.txt` & `event-prompt.txt`）

#### 6.1.1 官员像素立绘（`24` 张 = `6` 职位 × `4` 文化区变体）
- **文件命名（保持兼容）**：`assets/officials/{role}_{variant}.png`
  - `role`: `finance | military | interior | diplomacy | tech | broker`
  - `variant`: `east_asia | western | mena_south_asia | africa_latam`
- **尺寸与预算**：**`480×640`（精确 3:4 竖版）**，PNG，单张 `<= 180 KB`。
- **背景与构图**：完全遵循 `char-prompt.txt`：
  - 头顶留微边距、发顶至腰部、轻微四分之三转身、双肩完全在画框内；
  - 均匀方形像素网格、刻意像素簇、深藏青/深棕描边、阶梯阴影、暖色高光；
  - **炭灰平涂背景（flat charcoal `#26282e` 系）**，不做透明抠图；
  - 严禁文字、UI、边框、模糊、平滑渐变、真实在世政治人物长相。
- **内容替换**：将范例的「红发剑士」替换为对应**现代/近未来冷幽默治国官员**特征（例：`finance` 眼镜+账本怀表/金徽西装，`military` 勋章礼服+战术望远镜，`interior` 文件夹+茶杯/印章，`diplomacy` 丝巾/领结+礼宾徽章，`tech` 实验外套+复古光镜/终端板，`broker` 复古风衣+暗金袖扣+公文包），并融入 4 个文化区的得体服饰细节与自然肤色/发型多样性。

#### 6.1.2 事件像素插画（`140` 张 = `7` 大类 × `20` 子类）
- **文件命名（保持兼容）**：`assets/events/{category}_{subtype}.png`
- **尺寸与预算**：**`1024×576`（精确 16:9 宽屏）**，PNG，单张硬上限 `<= 400 KB`（目标均值 `160–240 KB`，140 张合计约 `22–34 MB`）。
- **构图与技法**：完全遵循新版 `event-prompt.txt`：
  - 单个 `16:9` 宽屏故事插画，彩色 16-bit JRPG 像素风；
  - 平视、中远景四分之三视角；
  - **三层叙事构图**：前景人物/互动与清晰可见的核心道具 + 中景环境框架 + 远景地标（用道路/桥梁/航道/管道/天际线把前景与远景相连）；
  - 人物姿态自然稳重，最高对比度落在面部、手部与核心道具；
  - 均匀方形像素网格、利落像素簇、阶梯阴影、随题材微调的彩色光线（暖午后光 / 霓虹夜色 / 暴风青灰 / 黄金黄昏，避免死黑一片）；
  - 严禁对话框、字幕、可读文字、UI、速度线、模糊、平滑渐变、真实政治人物肖像或敏感国界线地图。

### 6.2 P2 → P3 过渡期安全回退与终态校验
- 在 P2 完成、P3 尚未生成全部 112 张新图期间，`js/ui/atlas.js` 引入极小 manifest `AVAILABLE_EVENT_ART`（或在 `pack_atlas.mjs` 写入 `assets/events/manifest.json`）：仅当运行在过渡期时，缺失的新 `subtype` 自动回退至同大类 `${category}_other.png`，保证零 HTTP 404。
- **P3 完成后**，`validate_events.mjs --stage m2` / `--stage v6` 严格校验：
  - 全部 **`140`** 张 `assets/events/{key}.png` 存在、`1024×576`、`<= 400 KB`、非空白、且 140 张文件 SHA-256 与 8×8 感知均值哈希两两不重复。
  - 全部 **`24`** 张 `assets/officials/{role}_{variant}.png` 存在、`480×640`、`<= 180 KB`、四角为低饱和深炭灰底（`max(r,g,b) <= 85` 且 `max(r,g,b) - min(r,g,b) <= 28`），不再强制四角 `alpha === 0`（旧透明抠图模式保留在 `cleanPortrait(..., { mode: 'chroma-key' })` 供单元测试覆盖）。

### 6.3 打包脚本与 UI 容器适配
- `scripts/pack_atlas.mjs`：
  - `cleanPortrait` 新增 `mode: 'charcoal-frame'`（默认用于官员批处理）：智能上偏中心裁切为 `3:4`（`480×640`），跳过 `#FF00FF` BFS 抠图，保留完整炭灰底与深色像素描边，低抖动无损/调色板压图满足 `<= 180 KB`。
  - `packEventBanner` 默认尺寸从 `1024×640` 更新为 **`1024×576`**，`maxBytes` 默认 `400 * 1024`。
  - 新增 `scripts/art_prompts_v6.json`（完整收录 `24` 官员 + `140` 事件的英文 prompt、批次号、时代光影基调与构图三层要素，支持 `--batch <category|officials>` 断点续跑）。
- **UI 容器更新**：
  - `css/main.css`、`css/newspaper.css`、`css/dq-theme.css`：官员立绘框统一 `aspect-ratio: 3 / 4`、`background: #26282e`、复古双层像素边框、`object-fit: cover; object-position: 50% 15%`、`image-rendering: pixelated`；事件插画槽位统一 `aspect-ratio: 16 / 9`、`image-rendering: pixelated`。
  - `js/ui/poster.js`：同步更新海报内事件插画（`16:9` 裁切框）与代表官员肖像（`3:4` 炭灰底相框）绘制坐标与 `imageSmoothingEnabled = false` 开关。

### 6.4 164 张图分批并行生成策略
- 拆为 **8 个独立批次** 并行派发 `image-generator` subagent（每次控制并发 6–10 张防止限流/超时）：
  - Batch 0：`24` 张官员立绘（6 职位 × 4 变体）
  - Batch 1–7：`7` 个事件大类，每类 `20` 张（`disaster, economy, politics, war, diplomacy, tech, weird`）
- 原始 `.jpg` 归档至 `assets/raw/v6/`（已 gitignore），经 `node scripts/pack_atlas.mjs --only ...` 压入 `assets/officials/` 与 `assets/events/`。
- **图像上下文卫生**：主会话全程 **绝不** 直接 `read_file` `.png`/`.jpg`；通过 `sharp` 脚本批量指标质检 + 必要时派发独立 subagent 抽检并返回 **纯文本** 评审意见。

---

## 7. 验收门禁矩阵

| 阶段 | 必过检查 | 关键指标 |
| :--- | :--- | :--- |
| **P1** | `npm test`、`validate_events --stage m1`、`validate_i18n --langs zh-CN,en`、`sim_headless`、Chrome E2E | 存续至 2100 年非反思弹窗**均值 `26–36` 次（P10–P90 `20–44` 次）**；100% 交互主选项 **`options.length === 2`** 且全通过 `validateOptionBalance`（严格相对取舍 `>=1.5`、`0` 帕累托支配、`|S(A)-S(B)| <= 6`、`0` 单按钮禁用）；原有 **8/8** 无头平衡门禁全过；`zh-CN`/`en`（含 `review.js` 及新增选项/UI）0 错误 0 警告，其余 11 语种 `en` 回退可正常运行无 JS 报错；结算页 193 国 7 维榜单 + 动态百年综述在 `zh-CN, en, ar, de` 的 `1280×800` 与 `390×844` 零溢出、零报错；`1080×1440` 海报导出正常。 |
| **P2** | `npm test`、`validate_events --stage p2`、`validate_i18n --stage m3`、`sim_headless` | `EVENT_ILLUSTRATION_KEYS.length === 140`；`ALL_EVENTS.length >= 5,060`（目标 **`5,476`**）；`140` 子类每类 `>= 1` 专属抉择骨架且全库每类 `>= 25` 条；全部 `3,210` 交互事件通过严格 2 选 1 平衡校验；**统一补齐其余 11 语种（P1 新增 key + `review.js` + P2 三模块）**，`5,476 × 13` 展开文案 **0 错误、0 警告**，`zh-CN` & `en` 40 字前缀 **100% 唯一**；`sim_headless` 8/8 + 节奏门禁全过且耗时 `<= 75s`。 |
| **P3** | `npm test`、`validate_events --stage v6`、`sharp` 像素/哈希 QA、Chrome E2E | `24/24` 官员 PNG 为 **`480×640`**、`<= 180 KB`、四角炭灰底达标；`140/140` 事件 PNG 为 **`1024×576`**、`<= 400 KB`、零重复哈希、零空白/纯黑；旧过渡期 fallback 零触发；Chrome 157 多语种（含 `ar` RTL）实测 `0` console/HTTP 错误、`0` 溢出、海报导出正常。 |

---

## 8. 决策归属清单

### 8.1 用户明确决定
- 参考 `one-in-8b` 重设计交互节奏，告别连年弹窗。
- 事件类型 `×5`（`28 → 140`）、事件库 `×10`（`506 → 5,476`）、事件配图 `×5`（`28 → 140`）。
- 采用 `one-in-8b` `cul-choice-engine` 路线（手写高光/史实 + 确定性「骨架 × 国家/文化/时代素材包」展开引擎）并同步覆盖 13 语种。
- 全部交互事件提供 2 个无明显好坏之分的选项。
- 结算页增加详细国力排名数据与百年历史综述评价。
- 人物立绘参考 `3rd/doc/char-prompt.txt`、事件立绘参考更新后的 `3rd/doc/event-prompt.txt`，全量刷新。
- 选定 **方案 A**（P1→P2→P3 分期、7×20=140、运行时 13 语种展开、炭灰底 3:4 像素肖像框）。
- **13 语种翻译节奏**：P1 先做 `zh-CN` + `en`，其余 11 语种统一在 P2 末一次性补齐（含 P1 新增的 `review.js` / 选项 / UI 与 P2 展开模块）。

### 8.2 我方设计裁定（如不认同可随时调整）
- **弹窗密度与统计口径**：统一统计存续至 2100 年对局的**非反思 `majorEvent` 弹窗数**，硬门禁 **均值 `26–36`（目标 ~`31`）、P10–P90 `20–44`**；常规概率按 `gap=2..6` 为 `0.18 / 0.38 / 0.62 / 0.85 / 1.00`；Era 1 同年撞车精确事件仅弹最高权重 1 条，其余记为非阻塞 `world_headline`。
- **3 个海平面预警拆分与继续弹出**：`2035=super_seawall`、`2050=cloud_nation`、`2062=floating_city`，各自对阵 `wait_and_see`，3 年均保持强制弹出（允许叠旗标转向 `cloud_nation`/`floating_city`），兼容全部结局与既有单测。
- **无支配解规则（相对取舍替代绝对正负）**：采用 `11` 维效用向量（`inertia` 按 `sim.js:875` 单次到期 `0.70` 折现），要求**严格相对取舍**（`max(A-B)>=1.5` 且 `max(B-A)>=1.5`，不强行给纯灾难造假正收益）+ **`|S(A) - S(B)| <= 6.0`**；重调现网 `247` 组超标主选项数值，仅对明显贬义引导文案微调；`fallbackOption` 豁免帕累托均势以保留 Gate 7 黑金隔离。
- **平衡再校准优先级**：优先调事件与 `applyAmbientLog` 幅度（并接入 `sim_headless.mjs`） -> 次选微调 `auto_agent`/`sim` 局部常数（`±15%` 内） -> 绝不私自放宽 8/8 门禁。
- **P1/P2 模块归属**：`review.js` 归入 P1（P1 先建 `zh-CN`/`en` 并在 `js/i18n/index.js` 走英文字段级回退，其余 11 语种按用户决定统一于 P2 末补齐）。
- **P2 骨架数修正与去串国命名**：抉择骨架从 `130` 增至 **`140`**（`120` 文化 + `20` 资源），总计 `255` 骨架 / **`5,476` 事件**，实现 140 子类 1-to-1 覆盖；22 文化圈 20 槽位强制使用**不绑定单一国家的泛化地域原型**，避免瑞士出现巴黎等串国或疆域争议。
- **精确像素分辨率与预算**：官员 `480×640`（`<= 180 KB`），事件 `1024×576`（`<= 400 KB`）。
- **假双选防呆**：`cost.treasury` 不足走负债滚动、`cond`/`pc`/`swissFund` 不足补齐 `fallbackOption`（含现网缺失的 3 处 `swissFund`），确保 2 个按钮始终均可点击。

### 8.3 留给实施计划与执行者的细节
- `255` 个骨架的具体冷幽默文案与 `22` 文化圈 / `6` 资源标签泛化词槽的逐条撰写。
- `247` 组既有超标双选主选项（含 `30` 组帕累托支配）、`30` 条链式/`28` 条 Era 1 `targetOptions` 及 `3` 处缺失黑金 `fallbackOption` 的逐条数值微调（以通过 `validateOptionBalance` 与 `sim_headless` 8/8 门禁为准）。
- `140` 张事件图的逐条三层英文 scene prompt 细节（需遵循 `event-prompt.txt` 句式与禁令）。
- P1/P2/P3 内各子任务的并行拆分与提交粒度（在后续 `writing-plans` 中给出）。
