# World2100 · 架构深化 7 项候选规格（Architecture Deepening Spec）

- **日期**：2026-12-25
- **基线提交**：`main` @ `9474a11`（本文所有行号均以此提交为准；实施时以符号名为准，行号只用于定位）
- **输入**：`GLOSSARY.md`、`docs/adr/0001-sim-directory-read-only.md`、`docs/adr/0002-world-internal-geostate-and-legacy-i18n-keys.md`、`architecture_blueprint.md`（Hybrid Blueprint），以及对当前代码的只读核验
- **状态**：Pass 1（MF-1…MF-6）与 Pass 2（P2-MF-1…P2-MF-5）的所有问题均已修订 · 待最终核验签字
- **术语**：领域词严格取自 `GLOSSARY.md`（**World**、**Nation**、**Bloc**、**Singularity**、**Session**、**Peer**、**Year Turn**、**Victory Axis**、**Epithet**、**Cabinet Forecast**、**Overlay**）；结构词严格取自 `codebase-design`（module、interface、implementation、depth、deep、shallow、seam、adapter、leverage、locality）

---

## Problem Statement

维护者（以及在本仓库工作的 agent）每改一条地缘、年度或顾问规则，都要在 10 个以上的文件里同步同一份知识：

- **World** 的内部 `geoState` 泄漏到 `geopolitics.js` 之外的 15 个文件：`strategic_drawer` 58 处、`cabinet_advisor` 45 处、`victory` 69 处、`sim` 38 处、`main` 21 处、`sim_headless` 22 处……。`render`、`poster`、`chronicle_review` 各自手写一份 `geoArg` adapter 来拼 `singularityStarArk`。`starArk` 持有者在 `world.singularityStarArk`、`world.singularityHolders.starArk`、`world.geoState.singularityStarArk` 三处镜像，写入点分散在 `world_sim`、`event_runner`、`card_draft`、`sim`。`main.js` 直接 `defineProperty(w, '_nationList' | '_rng')`，快照时再手动剥离这些隐藏字段。
- **Year Turn** 的顺序写了两份：一份在 `GameController.advanceOneYear`，一份在 `sim_headless.mjs` 的手写循环里，后者还带着约 375 行 `stepArchetypeTurn`（`sim_headless.mjs:596-970`）。两条循环会悄悄漂移，于是"无头平衡数据"和"玩家实际玩到的游戏"不再是同一个游戏。
- **Epithet** 元数据文件 `js/data/endings.js` 反向 import `js/engine/victory.js` 与 `card_draft.js`（`data → engine` 倒挂），并保留 29 个已经不再使用的 `match` 谓词。
- **Cabinet Forecast** 由 `cabinet_advisor.estimateAnnualTrends`（约 230 行）逐段镜像 `sim.stepCountryYear` 的确定性公式。镜像版本在 clamp 之前用旧值一次性求和，没有经过真实结算的分阶段 clamp、红线阈值与 `rank1Streak` 自增，所以在边界附近会对玩家给出错误的预报。
- **Overlay** 的自动暂停簿记散落在约 22 处：`render.js` 约 15 处、`main.js` 约 7 处 `onAutoPauseAcquire/Release`，外加 9 处 `clearAutoPauseReasons()`。时代/核冬判定在 `render.js` 里重复了 3 次，`world_map.js` 又写了一次，而 `era_themes.resolveEraTheme` 早已存在。`hud_fx.js` 有 22 处直接调用全局 `setTimeout`/`clearTimeout`，测试只能真实等待 20ms。
- pre-v3.9 兼容桩仍在导出，其中 `UBI_POLICY_COST.minRoboticsLevel` **仍被活代码读取**。`js/engine/chronicle_review.js` import 了 `../i18n/index.js`（`engine → i18n` 倒挂）。
- `npm run validate:m1` 经 `validate_events.mjs → pack_atlas.mjs` 传递加载了 `sharp`，只为拿 4 个键集常量。运行时与校验脚本各写一份 locale slice 模块的形状归一化。`index.html` 硬编码了 4 处 `?v=20261206d` 和一份语种集合，没有任何校验守卫。

## Solution

把上述每份知识收进**一个** deep module。调用方只需学一个小 interface，修改与验证集中在一处（locality），调用方由此获得 leverage：

1. **World** module 独占 `geoState` 与 RNG。外部调用方只看到公开 World 数据和一组 World 函数；需要 geo 的 engine 协作者（`sim.stepCountryYear`、`victory`）只能通过 World 交给它们的参数拿到 geo，不能从 `world` 对象上读。
2. **Session** module 独占 **Year Turn** 顺序、**Peer** 名单与接管栈。`GameController` 和 `sim_headless.mjs` 驱动同一个 Session。
3. **Epithet** 元数据回归纯数据；**Epithet** 判定归 Victory 实现所有。
4. **Cabinet Forecast** 与真实结算执行同一段确定性流水线，所以不可能对不上。
5. **Overlay** 的开合状态与暂停映射集中到一个小 module。HUD 派生值只计算一次。`hud_fx` 的计时器改走已有的 timing 注入通道。
6. 删除 pre-v3.9 死桩，但先把唯一的活依赖改名保值；engine 层不再 import i18n。
7. 新增零 I/O 的 `js/data/contracts.js`，只承载**确实重复**或**确实造成倒挂**的常量，切断 `validate:m1` 对 `sharp` 的传递依赖。

对玩家而言，游戏行为、数值、文案、13 个语种、29 个 **Epithet** 都不变；唯一可见的变化是 **Cabinet Forecast** 在阈值附近变得准确（这正是 04 要修的缺陷）。对维护者而言，每条规则只有一个家。

---

## Global Constraints（全文强制）

用户原话：**只改必须修改的问题，不要过度设计，不要防御式编程**。落为以下可审查规则：

- **R1 · 2-adapter 规则**：任何新 seam 都必须在本 spec 中点名至少 2 个真实 adapter（通常是生产 + 测试）。只有 1 个 adapter 的"可扩展点"一律不建。
- **R2 · 零 pub/sub**：不引入 `subscribe`、observer 或事件总线。需要知道"发生了什么"时，由函数直接返回结构化结果（facts）。
- **R3 · 零防御膨胀**：新 interface 内部不对本 module 自己产出的数据做 `typeof x === 'object' ? x : {}`、`?.` 链式兜底或多级 fallback。interface 的输入契约写在本 spec 里，违约就抛错或自然失败，不静默纠正。迁移时**不得**把旧代码里的兜底搬进新 interface；已有兜底只在被改动的函数内顺手删除，不为删兜底而打开无关文件。
- **R4 · 零模板重写**：`render.js` 的 HTML 模板字符串、CSS 类名、DOM 结构、13 语种 RTL 样式一字不改；只允许替换模板之外的派生计算与事件绑定。
- **R5 · touch-only 去重**：`num`/`clamp`/`round1`/`round2`/`escapeHtml` 等小工具（现有 3/14/3/6/8 份拷贝）只在**因本 spec 其他条目而被修改**的文件里改为 import 共享版本，不为去重单独打开文件。
- **R6 · 不改数值**：系数、阈值、RNG 消费顺序一律不变。例外只有两处：04 的预报修正（只影响顾问显示，不影响结算），以及 02 的 D1–D3（见 H9）。
- **R7 · 替换而非叠加**：深化后的 module 只在它的 interface 上测试；旧的浅层测试迁移或删除，不保留双份。
- **R8 · 保留现有函数名**：被保留的现有导出不改名（例如 `createWorldState`、`getWorldCtx`、`refreshRankings`、`claimSingularityBonus`）。只为吸收泄漏而新增的函数才起新名字，以免产生无收益的改名 churn。

---

## Live Hazards（必须显式守住）

- **H1 · `sim/` 只读（ADR-0001）**：`sim/**` 零改动。`sim_headless` 的 14 组 profile 从 `sim/agents.py` 语义镜像到 `js/data/agent_profiles.js`，不在 `sim/` 下新增或修改任何文件。验证方式：`git diff --stat 9474a11 -- sim/` 输出为空。
- **H2 · `geoState` 内部化 + i18n 键保全（ADR-0002）**：`geopolitics.js` 的数值索引数组结构原样保留，只是从 `world.geoState` 属性搬进 World module 私有的 `WeakMap<World, Private>`，**不**与 `world.nations` 合并。29 个 **Epithet** ID（含 `annexed`，已核验为 29 个 `makeEnding`）与 13 个 locale 目录下的全部现有 i18n 键（含 `policy.secretProject.*`，`render.js:1376,1467,1692` 与 `poster.js:228,480` 仍在使用）一律保留。
- **H3 · `js/engine/sim.js:1859` 活代码**：3 年福利 UBI 被动解锁读取 `UBI_POLICY_COST.minRoboticsLevel`（值为 `2`）。必须**先**新增 `export const UBI_WELFARE_MIN_ROBOTICS = 2;` 并改写这一行，**然后**才能删除 `UBI_POLICY_COST`。`tests/sim.test.mjs:866-870` 的行为断言（3 年福利授予 UBI）保留，常量断言改为指向新名字。
- **H4 · `js/data/events/history_2000_2026.js` 的 tech 回退值是 `30`**：`isTechReady = (minTech) => (st) => Number(st?.tech ?? 30) >= minTech`（第 10 行定义，第 791 行 `cond: isTechReady(30)` 等处使用）；而 `future_tech.js:10` 的 `hasTech` 回退值是 `0`。统一为 `techAtLeast(minTech, fallback = 0)` 时，history 必须传 `fallback = 30`，否则缺少 `tech` 字段的稀疏夹具会改变事件可用性。
- **H5 · `js/ui/hud_fx.js` 的 22 处 `setTimeout`/`clearTimeout`**：全部改为调用每个 app `state` 上的计时函数（经已有的 `applyTimingOpts` 注入，默认是全局计时器），一处都不能漏。守卫测试断言源文件中裸 `setTimeout(`/`clearTimeout(` 的出现次数为 0（`state.` 前缀的调用不计）。
- **H6 · `scripts/validate_events.mjs` 传递加载 `sharp`**：来源是 `import { ATLAS_KEY_SETS, OFFICIAL_ROLES, OFFICIAL_VARIANTS, UI_SLICE_KEYS } from './pack_atlas.mjs'`（第 17-22 行），而 `pack_atlas.mjs:4` 有 `import sharp from 'sharp'`。把这 4 个常量（都是自包含字面量，已核验）移入 `js/data/contracts.js`，`pack_atlas.mjs` 与 `validate_events.mjs` 都从 `contracts.js` 取。`validate_events.mjs` 的静态 import 闭包中不得出现 `sharp`。
- **H7 · 层级倒挂恰好 3 处**（已核验）：`js/data/endings.js:10-11`（`data → engine`，2 处）与 `js/engine/chronicle_review.js:14`（`engine → i18n`，1 处）。修完后层级守卫测试必须为绿，且不允许新增例外。
- **H8 · `swiss` / `swissFund` 合并语义不改**：`sim.js:464` 现行规则是"`swissFund` 优先，否则取 `swiss`"。全仓事件/卡牌数据中没有同时含两个键的条目（已 grep 核验），因此**不**引入 `normalizeSwissDeltas`，也不改这一语义。
- **H9 · 无头基线**：Wave 1、2、4 是纯重构，`sim:headless` 报告必须与基线逐字节一致（剔除 `meta.elapsedSec`、`meta.runsPerSec`、`meta.workers` 后比较）。Wave 3 只允许下列预先点名的差异来源，其余任何差异都视为回归：
  - **D1**：auto-agent 的年前动作改用盐值派生的独立 RNG，不再与年度结算共用 `stepRng`（现状：`main.js:1597,1606` 与 `sim_headless.mjs:1117-1120` 共用同一实例）。
  - **D2**：headless 的年度 RNG 与初始种子派生改用 Session 的派生方式（等于现 `GameController` 的方式）。
  - **D3**：headless 改用 `GameController` 的年度步骤顺序，包括 `updateRankTelemetry`、快照捕获、事件结算后的 `syncCountryStateIntoNation` 等，凡是旧 headless 循环与之不同之处。

---

## Seams（测试 seam 清单）

遵循"优先已有 seam、越高越好、越少越好"。本 spec 只使用以下 seam：

- **S1 · World interface**（in-process，无 adapter）：所有 **World** 行为测试都经由 01 列出的 World 函数。`geopolitics.js` 与 `victory.js` 中接收 geo 参数的函数是 World 的 internal seam，可以由 `tests/geopolitics.test.mjs`、`tests/victory.test.mjs` 用普通 geo 夹具直接测试，但不得经由 `world.geoState`。
- **S2 · Session interface**（in-process，无 adapter）：**Year Turn** 顺序、**Peer** 接管与快照都经由 Session 函数测试。
- **S3 · `GameController` 现有的 `timerApi` / `nowFn` / `storage` seam**（已存在；2 个 adapter：浏览器全局对象 + 测试 fake）：用于 loop-parity 与 **Overlay** 暂停行为测试。
- **S4 · `hud_fx` 现有的 `applyTimingOpts` seam**（已存在；本 spec 把 `setTimeout`/`clearTimeout` 补进同一通道；2 个 adapter：全局计时器 + 测试 fake）。
- **S5 · `sim:headless` CLI 报告**（已存在）：端到端平衡回归。
- **S6 · 静态源码守卫**（新增 1 个测试文件，不是运行时 seam）：层级纯净、`geoState` 封口、`sharp` 闭包、`hud_fx` 裸计时器计数。

**明确不建**：`OverlayPort`、`DomPort`、World/Session/HUD 的 `subscribe`、`query(lens)` 字符串查询、`includeAttribution` 开关、`previewCabinetAction`、`runToEnd`、`era_themes` 的 `{ storage, matchMedia }` 注入、i18n 的 `{ loader, onLoadError }` 注入（理由见 Further Notes）。

---

## User Stories

### World（01）

1. 作为维护者，我希望 `world` 对象上不再有 `geoState` 属性，以便修改地缘数组布局时只需改 World 及其 internal seam 的测试。
2. 作为 UI 作者，我希望从公开的 `world.nations[iso3]`（`blocId`、`overlordIso3`、`vassalCount`、`army`、`navy`、`intel` 等现有镜像字段）与 `world.blocs` 读取展示数据，以便地图、抽屉和编年回看不必理解数值索引数组。
3. 作为维护者，我希望 **Singularity** 持有者只有一个公开字段 `world.singularityHolders`（键为 `agi` / `superhuman` / `starArk`），以便删掉顶层 `singularityStarArk` 镜像，消除不一致。
4. 作为 `GameController`，我希望用 `snapshotWorld(world)` / `restoreWorld(snapshot)` 完成存档与 **Peer** 接管回放，以便不再手动剥离 `_nationList`、`_rng`、`getWorldCtx`。
5. 作为战略抽屉，我希望从 `legalTargetsFor(world, st, actionId, opts)` 拿到不含 i18n 的领域候选记录（含 `probPct` 与 `warnings`），再自己负责本地化、搜索和排序，以便删掉抽屉自带的 BFS、环检测和同盟判断，同时不让 engine 依赖 i18n。
6. 作为世界地图，我希望调用 `reachabilityFor(world, iso3, extraHops)` 得到与现 `computeReachabilitySets` 相同形状的可达集，以便地图不再接触 geo。
7. 作为顾问、auto-agent 和 `GameController`，我希望用 `previewStrategicAction` / `executeStrategicAction` 判定并执行战略行动，以便预判与执行共用同一份规则。
8. 作为 `render`、`poster`、`chronicle_review`、`main` 和 `sim_headless`，我希望调用 `evaluateVictoryFor(world, st)` / `evaluateEndingFor(world, st, opts)`，而不是手拼 `geoArg`，以便删除重复的 adapter。
9. 作为抽卡面板、auto-agent 和 `GameController`，我希望从 `draftContextFor(world, st)` 拿到沿海、海岛、Bloc、宗主等抽卡上下文，以便这份逻辑只写一次。
10. 作为 `GameController` 和 auto-agent，我希望用 `resolveBlocFounder(world, st, choice, rng)` 完成"建立新 Bloc / 留在原 Bloc"的抉择，以便 `stay` 分支的凝聚力加成不再由 UI 层直接改写。
11. 作为平衡审计者，我希望 `auditArmyContiguity` 与 `countVassalCycles` 由 World 提供，以便 `sim_headless` 的 gate 不变，且不必接触 geo。
12. 作为测试作者，我希望经由 World 函数构造状态并做断言，以便内部重构（例如 ADR-0002 中的备选方案"合并 `geoState` 与 `world.nations`"）不会破坏测试。

### Session / Year Turn（02）

13. 作为玩家，我希望 UI 和无头模拟跑的是同一个 **Year Turn**，以便平衡报告描述的就是我玩到的游戏。
14. 作为 `GameController`，我希望调用 `beginYear(session)` 推进一年并拿到 `TurnOutcome`，以便自己只负责计时、暂停和渲染。
15. 作为 `GameController`，我希望在有待决事件时调用 `resolveYearChoice(session, optionKey)` 完成本年收尾，以便事件结算顺序只有一个真源。
16. 作为玩家，我希望在年中切换政策、抽卡、执行战略行动、处理 Bloc 抉择，并且这些动作不推进年份，以便自由阶段与年度结算语义分明。
17. 作为玩家，我希望本国崩溃后可以接管 **Peer**，也可以退出接管回到自己的历史，以便现有 `experiencePeer` / `exitExperience` 的行为保持不变。
18. 作为维护者，我希望 5 年快照和崩溃前快照由 Session 统一捕获，以便接管与回放读取同一份数据。
19. 作为 World 的维护者，我希望 World 对 `peers.js`、`auto_agent.js` 和 Session 零依赖，以便 World 可以独立测试。
20. 作为平衡设计者，我希望 14 组 archetype profile（11 组核心 + 3 组对照）以纯数据形式放在 `js/data/` 下，以便 `sim/` 保持只读，同时 JS 侧仍与 `sim/agents.py` 对齐。
21. 作为平衡设计者，我希望 `auto_agent` 接收 profile 参数来驱动抽卡、战略、政策和事件选择，以便 `sim_headless` 可以删除 `stepArchetypeTurn` 和手写的年度循环。
22. 作为维护者，我希望有一条 loop-parity 测试证明：`GameController` 自动模式与直接驱动 Session 得到相同的终局快照，以便 UI 层无法再偷偷携带领域逻辑。

### Epithet & Victory Axis（03）

23. 作为维护者，我希望 `js/data/endings.js` 只包含冻结元数据（29 项 `ENDINGS`、`ENDINGS_BY_ID`、`BOTTOM_50_POP_ISO3`），以便 data 层对 engine 零依赖。
24. 作为维护者，我希望 `evaluateEnding` 归 Victory 实现所有，以便 **Epithet** 判定与 **Victory Axis** 判定只有一个家。
25. 作为本地化维护者，我希望 `annexed` 仍在 `ENDINGS` 中，但运行时永远不会产出（强制映射为 `dissolved`），以便 13 个语种的键和历史编年回看不会断裂。
26. 作为玩家，我希望结局页仍然最多显示 2 个副徽章（`subBadges <= 2`），以便现有呈现不变。
27. 作为平衡设计者，我希望 `BOTTOM_50_PCT_POP_CUTOFF = 6_032_267` 原值保留在 Victory 实现中，以便与 `sim/scoring.py` 比特级一致。

### Cabinet Forecast（04）

28. 作为玩家，我希望内阁顾问预报的年度增量与真实结算的确定性部分完全一致，在 `[0,100]` 边界、liberty 25 / happiness 75 阈值、到期惯性和 `rank1Streak` 跨 3 时也一样，以便我可以信任顾问。
29. 作为维护者，我希望 `forecastCabinetYear(st, worldCtx)` 与 `stepCountryYear` 执行同一段确定性代码，并且不修改 `st` 和 World，以便改公式只需改一处，打开顾问也不会改变游戏状态。
30. 作为顾问 UI，我希望 `forecastCabinetYear` 返回与现 `estimateAnnualTrends` 形状相同的结果，以便顾问的下游呈现代码不变。

### Overlay & HUD ViewModel（05）

31. 作为玩家，我希望打开任意 **Overlay** 时游戏自动暂停，全部关闭后恢复到打开前的暂停状态，以便现有体验不变。
32. 作为玩家，我希望在政策弹层与顾问弹层之间切换时，游戏不会闪一下恢复运行，以便暂停保持稳定。
33. 作为维护者，我希望"**Overlay** id → 暂停原因 → 互斥关系"集中在一个小 module 里，以便删除 `render.js` 与 `main.js` 中零散的 acquire/release/clear 调用。
34. 作为维护者，我希望重置（切换速度、回到首页、进入/退出接管等）同时清掉 **Overlay** 打开态与暂停原因，以便 `isOpen(id)` 永远不会与暂停原因失步。
35. 作为维护者，我希望时代与核冬判定统一调用 `era_themes.resolveEraTheme`，以便阈值 `2026`/`2060`/`20` 只写一次。
36. 作为维护者，我希望 `renderGameScreen` 与 `patchGameScreen` 共享同一份 HUD 派生值，以便两条渲染路径不再各算一遍。
37. 作为测试作者，我希望用 fake 计时器驱动 `hud_fx`，以便删除真实的 `setTimeout(r, 20)` 等待，让测试确定且快速。

### Pre-v3.9 Shims & Engine Purity（06）

38. 作为维护者，我希望删除 `UBI_POLICY_COST`、`RUSH_PROJECT_COST`、`canEnactUbi`、`canAccelerateSecretProject`、`ALLIED_RD_TECH_DISCOUNT`、`getTechCostDiscount`、`getTechUpgradeCost` 以及对应的死 UI 绑定，以便 interface 只描述 v3.9 中真实存在的规则。
39. 作为维护者，我希望 3 年福利 UBI 解锁行为在清理后完全不变，以便不误删活规则。
40. 作为维护者，我希望 `chronicle_review.buildDetailedRankings` 通过参数接收国名解析函数，以便 engine 层不依赖 i18n 的全局语言状态。
41. 作为维护者，我希望有一条守卫测试锁死"`js/data/` 不 import engine/ui/i18n、`js/engine/` 不 import ui/i18n"，以便层级倒挂不再回潮。

### Shared Contracts & Validation（07）

42. 作为 CI 维护者，我希望 `npm run validate:m1` 不加载 `sharp`，以便校验可以在没有原生图像库的环境里运行。
43. 作为维护者，我希望 `METRIC_KEYS`、`OFFICIAL_ROLES` 等确实重复的常量只有一个定义，以便新增一项时不会漏改另一份。
44. 作为维护者，我希望运行时与 `validate_i18n.mjs` 共用一个 locale slice 模块归一化函数，以便 `cards` 等特殊形状只需描述一次。
45. 作为发布者，我希望 `validate:m1` 校验 `index.html` 的 4 处 `?v=` 等于 `LOCALE_BUNDLE_VERSION`，且内联语种集合与 RTL 集合等于 `SUPPORTED_LANGS`，以便改版本号或新增语种时不会漏改 `index.html`。
46. 作为事件作者，我希望 history 与 future_tech 事件共用 `techAtLeast(minTech, fallback)`，且 history 保留回退值 `30`，以便事件可用性零变化。

---

## Implementation Decisions

### 01 · World（in-process）

**Module 边界**

- `world_sim` 是唯一的 interface。
- implementation 包括 `geopolitics` 中所有接收 per-World geo 参数的函数（`rebuildVassalLists`、`wouldCreateCycle`、`setVassal`、`releaseVassal`、`hasCoastalAccess`、`get*Reachable`、`isSameBlocOrVassal`、`computeSphereGdp`、`computeVassalTributeAndOverext`、`preview*Prob`、`foundNewBloc`、`refreshBlocRankings`、`stepAiGeopoliticsYear`、`canExecuteStrategicAction`、`executeStrategicAction`、`initGeoWorld`、`serializeGeoState`、`restoreGeoState`），以及 `victory` 中接收 geo 参数的函数。
- **无状态导出可在任何地方直接 import**：`PORT_BORROW_NAVY_CAP`、`SINK_AXES`、`STRATEGIC_ACTION_IDS`、`getWorldGeo()`（冻结的 193 国静态地理表，与具体 World 无关）、`initNavyArmyIntel(country)`、`computeFreeVassalSlots(powerRank, mods)`、`computeNationPowerV39(...)`。判定规则：参数列表里不含 per-World geo 对象的导出就是无状态的。
- **依赖方向**：`world_sim` → `geopolitics`、`victory`、`sim`、`card_draft`。`victory` 只 import data，**不** import `world_sim`，因此不成环。`sim`、`card_draft`、`event_runner`、`peers` 不得 import `world_sim` 中会形成环的部分；`event_runner` 与 `peers` 现已 import `world_sim`，保持不变。

**公开数据**

- `World` 是可 `structuredClone` 的普通对象，保留现有公开字段：`year`、`seed`、`nations`、`blocs`、`blocOrder`、`blocRankings`、排名字段、`singularityHolders`、`nuclearWinter`、`doomsdayClock`、`classroomMode`、世界日志等。
- **删除**的属性：`geoState`、`_nationList`、`_rng`、`getWorldCtx`、`singularityStarArk`。
- `world.singularityHolders` 的合法键只有 `agi | superhuman | starArk`。`'star_ark'` 仍然是 wonder/卡牌 id 和 i18n 键片段，不变。

**私有状态**：module 级 `WeakMap<World, { geo, rng, nationList }>`，其中 `geo` 就是现在的 `geoState`，结构原样保留（ADR-0002）。

**公开字段与 geo 的同步契约**

- `singularityHolders`、`nuclearWinter`、`doomsdayClock` 这三个公开字段，是 World 之外的 engine 协作者的写入面：
  - `event_runner`（`1091-1104`、`1182-1189`）
  - `card_draft.applyCardEffects`（`483-485`；它不能 import `world_sim`，因为 `world_sim` 已经 import 了 `card_draft`）
- 每个 World 函数在**入口处**把这三个字段写入 geo，在**返回前**沿用现有 `syncGeoToWorld` 的 geo→公开 方向回写。
- 这等价于现状。现状是两边同时写，而且 `world_sim:230-243` 本就以公开字段为准。
- 所有 `singularityStarArk` 读点改为 `singularityHolders.starArk`：`auto_agent.js:506`、`main.js:873,976`、`chronicle_review.js:1551`、`poster.js:471`、`world_map.js:169`、`sim_headless.mjs:773,1346`、`getWorldCtx` 第 565 行。

**Interface**

除特别注明外，现有签名不变（R8）。

- 保留的现有导出：
  - `createWorldState(playerIso3, rng, opts)`：返回的 World 不再带隐藏属性。
  - `refreshRankings(world)`：调用点保持现状。**不**额外引入"每个函数自动刷新排名"，因为那会改变排名遥测的时序，破坏 H9。
  - `getWorldCtx(world, iso3)`：返回形状不含 `singularityStarArk`，且**经审定修订（review-fixer）不再暴露可变 `geoState` 属性**：`world -> geoState` 改为经 `geopolitics.js` 内部 `WeakMap`（`bindWorldGeo` / `getBoundWorldGeo`）绑定，供 `sim.js` 通过 `worldCtx.world` 读取（保留 `worldCtx?.geoState` 仅供存量单测夹具兼容）。
    - `world.getWorldCtx` 属性删除后，调用点按两类机械替换。
    - 现有写成"`typeof world.getWorldCtx === 'function' ? world.getWorldCtx(iso3) : <最小 ctx>`"的位置，改为 `isWorld(world) ? getWorldCtx(world, iso3) : <原最小 ctx 不变>`：`render.js:2287,2742,3132,4332,4682`、`hud_fx.js:1011`、`poster.js:255`、`chronicle_review.js:1392`。漏改不会报错，但 HUD 预报、民意网格和海报会悄悄退化为空上下文，所以每一处都必须改。
    - 直接调用的位置（传入的一定是 World），改为 `getWorldCtx(world, iso3)`：`main.js:1407,1628,1765`、`sim_headless.mjs:1136,1243,1319,1325`。
    - 测试改写：`cabinet_advisor.test.mjs:2005`、`chronicle_review.test.mjs:804,811`、`i18n_and_ui_core.test.mjs:2705`、`loop_controller.test.mjs:493,565,638,2745`、`sim.test.mjs:905,997`、`world_and_peers.test.mjs` 中 `65-416` 段的全部 `world.getWorldCtx(...)` 调用。`i18n_m3.test.mjs:308-318,506` 中注入假 `getWorldCtx` 属性的夹具，改为用 `createWorldState` 构造真实 World。
  - `applyPendingPeerSync`、`syncCountryStateIntoNation`、`stepWorldYear`、`claimSingularityBonus`。
  - `computePowerScore`、`computeProsperityScore`、`WORLD_LOG_LIMIT`、`pushWorldLogEntry`、`createWorldNewsHandler`。
- 新增函数（每个都吸收已核验的泄漏点）：
  - `isWorld(value)` → `boolean`（即 `WeakMap.has`）。替换 `auto_agent.js:213,433,528,716` 中"`world.geoState` 是否存在"的判断；auto-agent 仍可以在没有 World 的测试中调用。
  - `snapshotWorld(world)` → 纯数据。`restoreWorld(snapshot)` → `World`。吸收 `main.js:171-179` 的 `cloneWorldSnapshot`、`main.js:236-269` 的 `defineProperty`/`restoreGeoState` 操作，以及 `main` 唯一一处 `syncGeoToWorld` 调用。不变量：`restoreWorld(snapshotWorld(w))` 在所有 World 函数上的行为与 `w` 等价。
  - `previewStrategicAction(world, st, actionId, payload, cardMods)` → 现 `canExecuteStrategicAction` 的返回值。调用方：`strategic_drawer`、`cabinet_advisor`、`main`、`auto_agent`、`sim_headless`。
  - `executeStrategicAction(world, st, actionId, payload, rng, cardMods)` → 现 `geopolitics.executeStrategicAction` 的返回值。内部完成现在由调用方负责的 `onNews` 构造与 geo→公开 同步（逐个对照 `main.executeStrategicAction`、`auto_agent`、`sim_headless` 现有的前后处理，确保等价）。
  - `legalTargetsFor(world, st, actionId, opts)` → 不含任何 i18n 的领域候选记录数组。每条记录对应现 `buildLegalTargetList` 记录中的非本地化字段：`iso3`、`blocId`、`bloc`、`overlordIso3`、`probPct`、`warnings`、`check` 等。它吸收的是 `strategic_drawer.js:197-278` 中的 geo 计算：可达集、环检测、同盟判断、`canExecuteStrategicAction`。
    - `strategic_drawer.buildLegalTargetList(actionId, st, world, opts)` 留在 UI 层，签名中的 `geoState` 改为 `world`。它包装 `legalTargetsFor`，负责本地化字段（`getLang`/`countryName`/`tBloc` 生成的 `name`/`blocName`/`overlordName`）、`opts.search` 过滤和排序，这样不会制造 `engine → i18n` 倒挂（H7）。
    - `tests/i18n_and_ui_core.test.mjs:3240,3258` 随签名一起改写。
  - `reachabilityFor(world, iso3, extraHops, forces = null)` → 现 `world_map.computeReachabilitySets` 的返回值 `{ navyIso3, army1Iso3, army2Iso3, armyIso3, allyIso3, navyMode, portBorrowed, hasData }`，函数整体迁入（该函数不含 i18n）。`world_map.js` 不保留转发层，`tests/chronicle_review.test.mjs:24,1115` 改为从 `world_sim` import `reachabilityFor`。
  - **非 World 输入**：`evaluateVictoryFor`、`evaluateEndingFor`、`singularityUnlockFor`、`draftContextFor`、`reachabilityFor` 收到非 World 参数（`!isWorld(world)`，例如测试夹具 `{}`）时，按"geo 为 `null`"处理。这与现有代码对"没有 `geoState` 的 world"的处理完全相同：`render.js:862`/`poster.js:327` 的 `geoArg = null`、`world_map.js:249` 返回 `hasData: false`、`main.js:844-846` 回退到静态 `meta`。这是保留现有分支，不是新增兜底。其余 World 函数收到非 World 参数时自然失败（R3）。
  - `draftContextFor(world, st)` → 现 `main._buildDraftGeoCtx` 的返回值（`main.js:837-862`，字段为 `isCoastal`、`hasCoastalAccess`、`isIsland`、`isLandlocked`、`pIdx`、`blocId`、`bloc`、`inTop2Bloc`、`isBlocLeader`、`isVassal`）。同时替换 `auto_agent.js:210-221` 与 `card_draft_modal.js:75` 中的等价拼装。
  - `resolveBlocFounder(world, st, choice, rng, opts = {})`，其中 `choice ∈ { 'found', 'stay' }`（`opts.force` 用于强制建盟）。吸收 `main.resolveBlocFounderChoice` 的 geo 部分（包括 `stay` 分支 `bloc.cohesion + 6` 的 clamp），以及 `auto_agent` 和 `sim_headless` 对 `foundNewBloc` 的直接调用。返回 `{ ok, reason, blocId }`，`prestige + 4` 仍然由调用方作用于 `st`（与现状一致）。
  - `evaluateVictoryFor(world, st, opts)`、`evaluateEndingFor(world, st, opts)`：在 World 内部**只构建一次** `geoArg`（`{ ...geo, singularityStarArk: holders.starArk }`，与现 `render.js:862-867` 的构造一致），然后调用 `victory.evaluateVictory(st, st.victoryAcc, cardMods, geoArg)` / `victory.evaluateEnding(st, geoArg, opts)`。替换 `render.js:862-870`、`poster.js:327-335`、`chronicle_review.js:1395-1403`、`main.js:877` 以及 `sim_headless.mjs:1316` 的调用。
  - `singularityUnlockFor(world, st, cardMods)` → 包装 `victory.checkPlayerSingularityUnlock`，供 `cabinet_advisor.js:1180` 使用。`sim.js:1935` 继续用 ctx 中的 geo 直接调用。
  - `auditArmyContiguity(world, iso3, extraHops, army, targetIso3 = null)` → `{ violations, checkedNations }`、`countVassalCycles(world)` → `number`，以及并列导出的 `getLandComponents()`。从 `sim_headless.mjs:410-538,972-1008` 整体迁入（含 `strictContiguousLandBfs`）；`sim_headless` 的调用频率保持不变（年度 / 每 25 年）。
  - 公开顶层计数器镜像（经审定同步 Plan）：`totalUsurpations`、`customBlocsCreated`、`totalCoups`、`totalStrikes`。
- 取消导出（仅被测试或内部使用）：`syncGeoToWorld`、`releaseSingularityIfHeld`。

**`sim` 的 geo 访问**：`stepCountryYear` 继续通过 `worldCtx.geoState` 读写 geo（包括 `1627-1677` 的 `geoNation.army/navy/vassalTributeMult` 写透，以及 `claimSingularitySlotInPlace`）。这样做是为了守住 H9：把这些逻辑搬进 World 等于重写年度数学，风险与 ADR-0002 否决的合并方案相当。`sim.js:1895` 的 `starArkTarget = worldRef || geoState` 改为 `worldRef`。

**封闭清单规则**：`cabinet_advisor`、`render`、`card_draft_modal`、`strategic_drawer`、`world_map`、`chronicle_review` 中的其余 geo 读取，只能改用上面列出的函数或公开 Nation/Bloc 字段。

- 唯一允许的扩展是：当清单内的调用方需要原样读取某个 geo Nation 字段时，在 `syncGeoToWorld` 的公开镜像中补上这个字段。目前已知需要补的是 `vassalRevoltStreak`（`cabinet_advisor.js:548,563` 用它判定叛乱预警等级，现在没有镜像）。
- 如果需求超出"补镜像字段"的范围，必须先修订本 spec，不得私加 World 函数。

### 02 · Session / Year Turn（in-process）

**Module**：新增 Session module。`GameController` 保留计时、速度、暂停、屏幕切换、存储、**Overlay**、反思提示（`pendingReflectYear`）和渲染；所有领域推进都委托给 Session。

**Interface**

- `createSession({ playerIso3, seed, withPeers, enableEvents, classroomMode })` → `Session`。
  - Session 持有 World、玩家 `st`、**Peer** 名单、快照 Map 和 `selfStack` 接管栈。
  - `withPeers`、`enableEvents` 供 `sim_headless` 使用（`sim_headless.mjs:1944` 约 95% 的任务以 `withPeers: false` 运行，`--no-events` 对应 `enableEvents: false`）。
  - `classroomMode` 透传给 `createCountryState` / `createWorldState`，与现 `main.js:553-556` 一致。
- `beginYear(session)` → `TurnOutcome`。
- `resolveYearChoice(session, optionKey)` → `TurnOutcome`。只在 `phase === 'choice'` 时合法，否则抛错。
- 年中函数（不推进年份）：
  - `switchPolicy(session, slot, value)`
  - `openDraft(session, pillar)`、`rerollDraft(session, pillar)`、`pickDraft(session, cardId, opts)`：内部使用 `draftContextFor`；`activateCard` 完成 `star_ark` 时写 `singularityHolders.starArk`。
  - `resolveBlocFounder(session, choice)`
  - `executeAction(session, actionId, payload)`
  - `takeoverPeer(session, iso3, year)`、`exitPeerTakeover(session)`
  - `setClassroomMode(session, enabled)`：替换 `main.js:515-516` 直接改写 `st` / `world` 的做法。
- `yearRngSeed(session, year)` → `number`，供驱动方为 auto-agent 派生独立 RNG（D1）：`makeRng((yearRngSeed(session, year) ^ AUTO_AGENT_SALT) >>> 0)`。`AUTO_AGENT_SALT` 是 Session 导出的常量。

`TurnOutcome` 的形状（这个决定来自 Blueprint 方案 A/B 的结构化返回）：

```js
{ phase: 'choice' | 'resolved' | 'ended', pending: Event | null, facts: Array<Fact>, cues: Array<Cue> }
```

- `facts` 承载现 `_collectPeerWorldLogs`、世界日志和 highlight 等"发生了什么"的信息。
- `cues` 承载 UI 反馈提示，即现 `_setLastAction` 中的领域部分。
- 不提供 `subscribe`。

**Year Turn 顺序**：以 `GameController.advanceOneYear` 的现行顺序为唯一真源：

1. 年度 RNG：`makeRng((seed ^ Math.imul(year, 2654435761)) >>> 0)`，由 `beginYear` 独占。
2. `stepCountryYear`
3. `stepPeersYear`
4. `stepWorldYear`
5. `updateRankTelemetry`
6. `applyPendingPeerSync`
7. 快照捕获
8. 终局判定
9. `pickYearlyEvents`；有重大事件时返回 `phase: 'choice'`
10. `resolveYearChoice`：执行事件结算、`syncCountryStateIntoNation`，以及 post-choice 的排名与 highlight

`refreshRankings` 的调用时机由 Session 内部固定，调用方看不到它。

**依赖方向**：Session → World、`sim`、`peers`、`event_runner`。World 不 import `peers`、`auto_agent` 或 Session。auto-agent 由驱动方（`GameController` 自动模式、`sim_headless`）调用，Session 不 import `auto_agent`。

**无头同源**

- 新增 `js/data/agent_profiles.js`，内容是现 `sim_headless.mjs:112-388` 中 `AGENT_PROFILES` 的纯数据部分（目标胜利轴、抽卡权重、政策偏好、事件策略、`isControl`/`highRisk` 标记）。`CORE_BUILD_IDS` 等派生集合随之迁移。
- `auto_agent` 现有 4 个导出（`chooseAutoOption`、`autoDraftCard`、`autoStrategicAction`、`autoMaintainPolicies`）的 `strategy` 参数扩展为也接受 profile 对象；字符串策略（`'balanced'` 等）保持现行行为。`stepArchetypeTurn` 中的决策逻辑迁入 `auto_agent` 内部。
- `sim_headless.mjs` 删除 `stepArchetypeTurn` 和手写年度循环，改为每年依次执行：
  1. 用独立 RNG（D1）和 profile 调用 auto-agent 的年前动作，通过 Session 的年中函数生效；
  2. `beginYear`；
  3. 若返回 `choice`，则 `resolveYearChoice(auto pick)`。
- 报告聚合、gate、CLI 参数与输出格式不变。审计 gate 改用 World 的 `auditArmyContiguity` / `countVassalCycles`。
- `GameController` 自动模式同样改用 D1 的独立 RNG 调用 `autoMaintainPolicies` / `chooseAutoOption`。

**不建**：`runToEnd`。它只有 headless 一个调用方，循环只有 3 行，不需要进入 interface。

### 03 · Epithet & Victory Axis（in-process · Wave 1）

- `js/data/endings.js` 只导出：
  - `BOTTOM_50_POP_ISO3`
  - `ENDINGS`：29 项，每项只有 `id`、`tier`、`priority` 及现有的 i18n key 字段，**没有 `match`**
  - `ENDINGS_BY_ID`
- 删除所有 `match` 谓词和只被这些谓词使用的辅助函数（`qualifiesStarPioneer` 等）。删除 `BOTTOM_50_POP_CUTOFF`（全仓无引用，已 grep 核验）。文件中零 `../engine/` import。
- `evaluateEnding`、`isSmallNation`、`isBottom50Pop` 迁入 `victory`，返回形状不变，保留 `annexed → dissolved` 强制映射和最多 2 个 `subBadges`。`BOTTOM_50_PCT_POP_CUTOFF = 6_032_267` 保持原值。
- **Wave 1 的签名**：`evaluateEnding(st, world, opts)` 原样迁移，内部仍读 `world.geoState`（现 `endings.js:336-339` 的行为）。
- **Wave 2 的签名**：01 落地时改为 `evaluateEnding(st, geoArg, opts)`，只由 `world_sim.evaluateEndingFor` 调用。
- Wave 1 中更新 import 路径的调用方：`render`、`poster`、`main`、`chronicle_review`、`sim_headless`。`world_sim`、`validate_i18n` 和测试仍从 `endings.js` 读取元数据。

### 04 · Cabinet Forecast（in-process · Wave 2，先于 01）

**唯一真源**：`stepCountryYear` 中现有的分阶段确定性流水线，依次是：

1. `rank1Streak` 自增与官僚拖累；
2. DAG / 卡牌 / 协同 / Bloc 红利 / 维护费；
3. Stage 1：`> 82` 时 `0.55x` 摩擦，然后 clamp 到 `[0,100]`；
4. Stage 2：处理到期的 `inertiaQueue`；
5. Stage 3：clamp 后 `liberty < 25` 红线；
6. Stage 4：clamp 后 `happiness > 75 || rank1Streak >= 3`；
7. 人口与 GDP 追赶；
8. 财政平衡与破产判定。

这一段约在 `sim.js:1527-1872`，对应代码注释中的步骤 1–6，位于 `stepRng` 的首次使用（`sim.js:1877`，步骤 7"黑钱泄露"）之前，是连续的、不消费 RNG 的代码，已核验。

**抽取方式**

- 把这段代码原样、不重排地抽成 `sim` 内部私有函数 `runDeterministicStages(st, worldCtx, cardMods)`。它修改传入的 `st`，并返回分解结果 `{ netFiscal, bureaucracyDrag, activeSynergies, cardUpkeep, wonderUpkeep, projUpkeep, totalUpkeep, worldVaultDeltas }`。
- 现在位于 Bloc 红利段（`1627-1640`）的 3 个 geo 写透赋值（`geoNation.army = st.army`、`geoNation.navy = st.navy`、`geoNation.vassalTributeMult`）**提前**到 `stepCountryYear` 调用该函数之前。这样做与原顺序等价：这 3 个值依赖的 `st.army`、`st.navy`、`mods` 在军力收敛（位于 Stage 1 之后）之前都不会变，而原位置之前也没有任何 geo 读取。提前之后，`runDeterministicStages` 对 World 只读。
- `stepCountryYear` 对真实 `st` 调用 `runDeterministicStages`，其后的随机检定顺序不变。H9 用字节级基线守住这一点。
- **海陆红利用 `st` 的实时军力计算**：
  - 现状：`geopolitics.computeVassalTributeAndOverext` 从 `geoState.nations[idx].navy/army` 计算 `navalDividend`/`landDividend`（`geopolitics.js:1002-1007`）。
  - 问题：预报不写入 `geoNation`。如果年中的事件或卡牌改过 `st.army/navy`，预报会读到陈旧值。
  - 修法：给该函数末尾增加参数 `forces = { army, navy }`，红利计算改读 `forces`。`runDeterministicStages` 始终传入 `{ army: st.army, navy: st.navy }`。
  - 等价性：在 `stepCountryYear` 中，这两个值与刚写进 `geoNation` 的值相同，数值不变；在预报中则不再依赖 `geoNation`。贡赋倍率 `tMult` 已经从传入的 `mods` 派生（`geopolitics.js:1028`），不需要覆盖。`cabinet_advisor.js:817-824` 现在用 `st.navy/army` 覆盖的意图，由此收进 `sim`。

**新增导出** `forecastCabinetYear(st, worldCtx)`：

- 先 `structuredClone(st)`，然后对副本调用 `runDeterministicStages`。
- 返回值与现 `estimateAnnualTrends` 形状一致：`{ deltas: post − pre（按 METRIC_KEYS 逐项）, netFiscal, bureaucracyDrag, activeSynergies, inertiaHints: getPendingInertiaHints(st), cardUpkeep, wonderUpkeep, projUpkeep, totalUpkeep, worldVaultDeltas }`。
- 不消费 RNG，不修改 `st`，不修改 World。

**顾问侧**

- 删除 `cabinet_advisor.estimateAnnualTrends`，`buildAdvisorContext` 改为调用 `forecastCabinetYear`。由此 `cabinet_advisor.js:795-835` 对 `worldCtx.geoState` 的读取一并消失。
- 顾问在阈值附近显示的数值会变为与真实结算一致，这是本条目要修的缺陷，属于预期变化。

**不改** `policy_brief`：已核验 `policy_brief.js:14-21` 已经从 `causal_graph` import 世界金库常量和 `computeWorldVaultDeltas`，没有重复。

**不建**：`previewCabinetAction`（目前没有"假设性政策对比"的调用方）、`includeAttribution` 开关（`stepCountryYear` 只跑玩家 + 4 个 **Peer**，返回完整分解的开销可以忽略）。

### 05 · Overlay & HUD ViewModel（local-substitutable · Wave 4）

**Overlay module**

- 构造：`createOverlayHud({ acquire, release, clear })` → `{ open(id, opts), close(id, opts), reset(), isOpen(id) }`。
- 依赖注入有 2 个真实 adapter：`GameController` 的 `acquireAutoPause` / `releaseAutoPause` / `clearAutoPauseReasons`（生产），以及测试记录器。
- **Overlay** id 集合就是现有的暂停原因：`draft-modal`、`bloc-founder`、`strategic-drawer`、`world-map`、`policy-popover`、`advisor-popover`。
- 函数语义：
  - `open(id, opts)` → `boolean`，即 `acquire` 的返回值。`opts`（含 `{ silent }`）原样透传。
  - `close(id, opts)` → `boolean`（`resumed`），即 `release` 的返回值。`opts` 原样透传。`GameController` 中依赖这个返回值的 `close*` 方法保持现状（`main.js:1090,1136,1173`）。
  - `reset()`：清空打开集合并调用 `clear`，**不触发恢复运行**，语义与现 `clearAutoPauseReasons` 一致。
- 互斥表：`policy-popover` ⟷ `advisor-popover`；`draft-modal` → `bloc-founder` 的交接同样按"先占后放"处理（`main.js:1023,1027`）。`open(id)` 先 acquire 新 id，再以 `{ silent: true }` 关闭互斥对象，保持现 `render.js:3154-3160,3184-3190` 的顺序，避免闪一下恢复运行。
- 不变量：对集合中的每个 id，`isOpen(id)` 当且仅当该暂停原因被持有；并且 `GameController.draftModal !== null` 当且仅当 `isOpen('draft-modal')`，`strategicDrawer !== null` 当且仅当 `isOpen('strategic-drawer')`。暂停原因的引用计数和"恢复到打开前状态"仍由 `GameController` 现有逻辑负责，不搬家。
- 调用点替换：
  - `render.js` 中直接调用 `actions.onAutoPauseAcquire/Release` 的约 15 处，改为调用 `actions.onOverlayOpen/onOverlayClose`，它们映射到 `overlay.open/close`；
  - `main.js` 中 7 处 acquire/release（含 `world-map`，`2082-2094`）改为 `overlay.open/close`；
  - 9 处 `clearAutoPauseReasons()` 调用（`main.js:465,497,540,666,771,1561,1806,1982,2008`）改为 `overlay.reset()`。

**HUD 派生**

- 在 `render.js` 内新增一个私有函数（不导出），一次性计算 `renderGameScreen` 与 `patchGameScreen` 共用的派生值（时代、核冬、主题精灵键等），两条路径都调用它。
- 时代与核冬一律调用 `era_themes.resolveEraTheme(year, nuclearWinter)`，消除 `render.js:2281-2283`、`3973`、`4328-4330` 的重复。
- `world_map.js:717,722` 改用 `NUCLEAR_WINTER_THEME_THRESHOLD`。
- HTML 模板零改动（R4）。

**`hud_fx` 计时器**：`applyTimingOpts` 增加 `setTimeout` / `clearTimeout` 两项，默认取全局函数；22 处调用全部改为调用 `state` 上的对应函数（命名由实现者决定，但须一致）。

**escapeHtml**：只在本条目已修改的 `render.js`、`hud_fx.js`、`world_map.js` 中改为 import 共享实现（R5），其余 5 份不动。

**不建**：`OverlayPort`、`DomPort`、`era_themes` 的存储 / `matchMedia` 注入（`hud_fx` 与 `render` 已经接受 `vm.reducedMotion` 覆盖，测试不需要全局桩）。

### 06 · Pre-v3.9 Shims & Engine Purity（in-process · Wave 1）

按顺序执行：

1. `sim`：新增 `UBI_WELFARE_MIN_ROBOTICS = 2`，改写第 1859 行读取它（H3）。
2. 从 `sim` 中删除 `UBI_POLICY_COST`、`RUSH_PROJECT_COST`、`canEnactUbi`、`canAccelerateSecretProject`，以及第 32-33、59-60 行对 `getTechCostDiscount` / `getTechUpgradeCost` 的 import 与再导出。
3. 从 `causal_graph` 中删除 `ALLIED_RD_TECH_DISCOUNT`、`getTechCostDiscount`、`getTechUpgradeCost`。
4. 删除 `techs.TECH_TRACKS.*.passiveDeltasPerLevel` 字段，以及 `causal_graph.js:5,338,360` 与 `techs.js:4` 中提到它的注释。
5. `mood.js:267`：删除 `ctx.policies.secretProject` 死分支（v3.9 没有这个政策槽，全仓也没有写入方），保留 `swissFund >= 30` 条件。
6. 删除 `main.js:2169` 的 `removedActionRes`，以及 `main.js:2225-2227` 的 `onUpgradeTech`/`onEnactUbi`/`onRushProject`。删除 `render.js:4838-4871` 中 `enact-ubi` / `rush-project` / `data-upgrade-tech` 的绑定（模板已经不再产出这些属性，已 grep 核验）。`render.js:1370-1376`、`1407` 的编年日志分支仍在使用，保留。
7. `chronicle_review`：
   - 删除对 `../i18n/index.js` 的 import。
   - `buildDetailedRankings(world, st, peers, opts)` 的 `opts` 新增 `resolveName: (country) => string`。未传时行名取 `country.iso3`，这是契约规定的行为，不是兜底。
   - `opts.lang` 目前只用于国名（已核验），随 `getLang` 一并删除。
   - `render.js` 的 4 处调用（`2750`、`2754`、`4908`、`4979`）传入 `(c) => countryName(c.iso2, lang)`。
   - 2 个 adapter：生产 i18n 解析器，以及测试解析器（对应 `tests/chronicle_review.test.mjs:642` 的中文名查询用例）。
8. 13 个语种的 i18n 键全部不动（H2）。

### 07 · Shared Contracts & Validation（local-substitutable · Wave 1）

- 新增 `js/data/contracts.js`：零 I/O，不从 engine/ui/i18n/scripts import 任何东西，**只**包含：
  - `ATLAS_KEY_SETS`、`OFFICIAL_ROLES`、`OFFICIAL_VARIANTS`、`UI_SLICE_KEYS`：从 `pack_atlas.mjs` 迁入（H6）；`mood_view.js` 中的 `OFFICIAL_ROLES` 副本改为 import；
  - `METRIC_KEYS`：现在 `sim.js` 与 `validate_events.mjs` 各有一份；`sim` 改为再导出，以免破坏现有 import；
  - `MOOD_KEYS`（经 Coordinator T01 方案 A 裁决迁入 `contracts.js`，并由 `js/engine/mood.js` 再导出以兼容现有 import）；
  - `techAtLeast(minTech, fallback = 0)` → `(st) => Number(st?.tech ?? fallback) >= minTech`（H4）；
  - `num`、`clamp`、`round1`、`round2`、`escapeHtml` 的共享实现（供 R5 使用；`METRIC_KEYS` 已 `Object.freeze`）。
- **不迁入**（单一定义、无重复、无倒挂）：`EVENT_CATEGORIES`（只有 `pack_atlas` 与 `audit_art_v6` 使用，二者本来就依赖 `sharp`）、`PILLARS`、`LOCALE_BUNDLE_VERSION`、`CONTINENTS`、`REGIONS`、`LOCALE_SLICES`。
- `scripts/validate_events.mjs`：只改 import 来源；CLI、导出和 `package.json` 命令都不变。**不**拆分为 `validate_events_pure` / `validate_art_assets` 两个文件：切断 `sharp` 只需改 import，拆分出来的文件没有第二个 adapter。
- i18n：
  - 抽出 `normalizeLocaleSliceModule(mod, exportName, sliceKey)` → 对象或 `null`，由 `js/i18n/index.js` 导出。运行时的 `importOptionalLocale` 把 `null` 映射为 `{}`，`validate_i18n.mjs:1473-1490` 保留 `null`。这两个调用方就是两个 adapter。
  - `validate_i18n.mjs` 新增 `validateIndexHtmlParity`，纳入 `--stage m1` 与 `--stage m3`，检查三项：
    - (a) `index.html` 中恰好存在 **4 处** `?v=`，且其值均等于 `LOCALE_BUNDLE_VERSION`；
    - (b) 内联 `supported` 集合 ∪ `{zh-CN, zh-TW}` 等于 `SUPPORTED_LANGS` 的 code 集合；
    - (c) 内联的 RTL 判定集合等于 `dir === 'rtl'` 的 code 集合。

---

## Testing Decisions

**好测试的定义**：只经由 module interface 断言可观察的结果（返回值、公开 World 数据、DOM 输出、暂停状态、CLI 报告）；不读私有字段，不 spy 内部函数；内部重构之后测试应当不需要改。

### 新增 / 迁移

- **World**（扩充 `tests/world_and_peers.test.mjs`）：
  - `Object.keys(world)` 不含 `geoState`/`_nationList`/`_rng`/`getWorldCtx`/`singularityStarArk`；
  - `restoreWorld(snapshotWorld(w))` 与 `w` 行为等价；
  - `claimSingularityBonus` 的唯一持有语义，原 `216-234` 用例改为断言 `singularityHolders`；
  - 外部写 `singularityHolders.starArk` / `nuclearWinter` 之后，下一次 World 调用能看到新值；
  - `legalTargetsFor` / `reachabilityFor` 覆盖现有合法目标与可达集用例；
  - `resolveBlocFounder('stay')` 的凝聚力 `+6` 并 clamp；
  - `auditArmyContiguity` / `countVassalCycles` 在一个初始 World 上返回 0。
- **Session**（新建 `tests/session.test.mjs`）：
  - `beginYear` / `resolveYearChoice` 的 phase 转移；
  - 在非 `choice` 阶段调用 `resolveYearChoice` 会抛错；
  - 年中函数不推进年份；
  - `takeoverPeer` / `exitPeerTakeover` 往返；
  - 5 年快照存在；
  - `withPeers: false` 时 **Peer** 名单为空。
- **loop-parity**（写在 `tests/loop_controller.test.mjs` 内）：对 3 个 seed 分别比较两种运行到 2100 的终局 `snapshotWorld(world)` 与玩家 `st`，二者必须严格相等：
  - `GameController` 配 fake `timerApi`、即时步进、`autoMode = true`；
  - 直接驱动 Session：每年用 D1 的独立 RNG 调用 `autoMaintainPolicies(st, world, 'balanced', autoRng)`，然后 `beginYear`，遇到 `choice` 时调用 `chooseAutoOption(..., 'balanced', autoRng)` 并 `resolveYearChoice`。
- **Epithet**：
  - `tests/rules_data.test.mjs:375-468` 的运行时判定用例迁入 `tests/victory.test.mjs`，继续用普通夹具直接调用 `victory` 的函数（internal seam）；
  - `rules_data.test.mjs` 改为断言 `ENDINGS.length === 29`、包含 `annexed`、任何一项都没有 `match` 字段；`isBottom50Pop` 的用例（`391`）随之迁移。
- **Cabinet Forecast**（`tests/cabinet_advisor.test.mjs:330-404` 迁入 `tests/sim.test.mjs`）：
  - `forecastCabinetYear` 调用前后，`st` 与 World 深度相等（不修改任何状态）；
  - 在 `[0,100]` 边界、liberty 24/26、happiness 74/76、到期的 `inertiaQueue`、`rank1Streak === 2` 这些夹具上，`forecastCabinetYear(st, ctx).deltas` 与"第 7–11 步无副作用"（无泄露概率、派系平稳、无进行中项目、不触发崩溃）的 `stepCountryYear` 前后差值逐项误差 `< 1e-4`。
  - 原 `405` 用例的 `r1Base` 夹具按新的（正确的）期望值更新。
  - 顾问测试改为只测呈现。
- **Overlay**（`tests/loop_controller.test.mjs`）：
  - 以测试记录器作为 adapter：`open('policy-popover')` 之后 `open('advisor-popover')`，记录到的序列中 acquire(advisor) 必须早于 release(policy, `{ silent: true }`)；`close` 返回 `release` 的布尔值；`reset()` 只调用 `clear`，不调用 `release`。
  - `GameController` 集成：弹层切换期间 `paused` 始终为 `true`；在 `setSpeed`、`stepToChoice`、`experiencePeer`、`exitExperience` 之后，所有 id 的 `isOpen` 都为 `false`，且 `draftModal === null`、`strategicDrawer === null`。
- **hud_fx**：`tests/hud_fx.test.mjs:893` 的 `await new Promise((r) => setTimeout(r, 20))` 改为手动推进 fake 计时器。
- **chronicle_review**：`resolveName` 参与排序和 `query` 过滤；未传时以 `iso3` 作为国名。
- **UBI**：`tests/sim.test.mjs:866-870` 保留行为断言，常量断言改为 `UBI_WELFARE_MIN_ROBOTICS === 2`。
- **techAtLeast**：对缺少 `tech` 的 `st`，`techAtLeast(30, 30)(st) === true`、`techAtLeast(31, 30)(st) === false`、`techAtLeast(1)(st) === false`。
- **i18n**：`validateIndexHtmlParity` 的正例与反例（篡改一个 `?v=`、删掉一个语种，都应报错）。
- **静态守卫**（新建 `tests/architecture_guards.test.mjs`，即 S6）：
  1. `js/data/**` 中不出现 `from '../engine/`、`'../ui/'`、`'../i18n/'`；`js/engine/**` 中不出现 `'../ui/'`、`'../i18n/'`、`'../main'`。
  2. 在 `js/`、`scripts/`、`tests/` 中，标识符 `geoState`（含注释）只允许出现在以下文件：`js/engine/world_sim.js`、`geopolitics.js`、`sim.js`、`victory.js`，以及 `tests/geopolitics.test.mjs`、`tests/victory.test.mjs`、`tests/architecture_guards.test.mjs`（守卫自身）。
  3. 从 `scripts/validate_events.mjs` 出发递归解析相对 import，整个闭包中不出现 `'sharp'` 说明符。
  4. `js/ui/hud_fx.js` 中裸 `setTimeout(` / `clearTimeout(` 的出现次数为 0。
  5. `js/data/endings.js` 中不出现 `match`。
  6. `js/` 与 `scripts/` 中不出现 `singularityStarArk`，但 `geopolitics.js`、`world_sim.js`、`victory.js` 与 `sim.js`（`buildVictoryGeoAdapter` 内部字段）例外。

### 删除 / 改写（replace, don't layer）

- `tests/sim.test.mjs`：
  - `32-34`、`173-176`：`canEnactUbi` / `canAccelerateSecretProject` / `UBI_POLICY_COST`；
  - `36-37`、`920-921`：`getTechUpgradeCost` / `getTechCostDiscount`；
  - `909`：顶层 `world.singularityStarArk` 改为断言 `singularityHolders.starArk`。
- `tests/rules_data.test.mjs:24-25,332`：`getTechCostDiscount` / `getTechUpgradeCost`。
- `tests/world_and_peers.test.mjs:22-23` 与 `tests/loop_controller.test.mjs:12`：不再 import 已取消导出的 `releaseSingularityIfHeld`；对 `claimSingularityBonus` 的断言改为检查公开字段。
- 断言或设置顶层 `world.singularityStarArk` 的用例，全部改为使用 `singularityHolders.starArk`：
  - `tests/card_draft.test.mjs:781-808`
  - `tests/chronicle_review.test.mjs:999-1001,1188`
  - （`tests/geopolitics.test.mjs:180,773,781` **不改**：那里的 `world` 是 `initGeoWorld(...)` 返回的内部 geo 对象，字段名本来就是 `singularityStarArk`。）
- `evaluateEnding` 的 import 迁移：`tests/chronicle_review.test.mjs:9`、`tests/loop_controller.test.mjs:9`、`tests/world_and_peers.test.mjs:10` 在 Wave 1 改为从 `victory` import；在 Wave 2 改为使用 `world_sim.evaluateEndingFor`。`loop_controller.test.mjs:9` 中 `BOTTOM_50_POP_ISO3` 的 import 保持指向 `endings.js`。
- `tests/i18n_and_ui_core.test.mjs:1727,1953,2368,2617`：删除 fixture 中的 `onUpgradeTech` 处理器（模板已不再产出触发它的元素）。
- 各测试中直接读写 `world.geoState` 的断言（`loop_controller` 3 处、`chronicle_review` 4 处、`i18n_and_ui_core` 2 处、`cabinet_advisor` 2 处、`world_and_peers` 5 处），改写为经由 World 函数或公开数据断言。
- `cabinet_advisor.test.mjs` 中针对 `estimateAnnualTrends` 的公式用例：已迁到 sim，删除。

### Prior art

- `tests/sim_parity.test.mjs`：用子进程运行脚本并断言输出，作为守卫测试与 CLI 测试的风格参考。
- `tests/loop_controller.test.mjs`：用 fake `timerApi` 驱动 `GameController`，作为 loop-parity 与 **Overlay** 集成测试的参考。
- `tests/cabinet_advisor.test.mjs:330`：预报与结算的一致性测试，作为 forecast 测试的参考。

---

## Verification Commands

每个 Wave 结束时，以下命令必须全部通过：

```bash
npm test
npm run validate:m1
git diff --stat 9474a11 -- sim/          # 必须为空（H1）
```

**无头基线（H9）**：Wave 1 开始前，在 `9474a11` 上采集一次：

```bash
npm run sim:headless -- --mode quick --workers 1 --json /tmp/w2100-baseline.json
```

- **Wave 1、2、4 之后**：用相同参数生成 `/tmp/w2100-after.json`，剔除 `meta.elapsedSec`、`meta.runsPerSec`、`meta.workers` 后，与基线做 JSON 深度相等比较。
- **Wave 3 之后**：
  - `npm run sim:headless -- --mode quick --workers 1` 退出码为 `0`（`allPass`），且 `passCount` 不低于基线；
  - 与基线的每一处差异都必须归因到 D1、D2 或 D3，并在 PR 描述中逐条列出；
  - 无法归因的差异视为回归。Wave 3 完成后的报告成为新基线。

**冒烟**：每个 PR 用 `npm run sim:headless -- --mode quick --seeds 1 --per-group 1 --workers 1` 做快速自检，要求退出码为 `0`。

---

## Wave Order

- **Wave 1 · 底座封口**：07 → 03 → 06。风险低，删多加少。
- **Wave 2 · 引擎纵深**：04 → 01。纯重构，要求字节级基线一致。04 先行，这样 `cabinet_advisor` 对 geo 的预报读取会在 01 封口之前消失。
- **Wave 3 · 统一主循环**：02。唯一允许出现可归因数值变化（D1–D3）的 Wave。
- **Wave 4 · 表现层收束**：05。

每个 Wave 都可以独立合并、独立回滚。

---

## Out of Scope

- 合并 `geoState` 与 `world.nations`（ADR-0002 已否决，留作 World 内部的后续重构）。
- 把 `sim.stepCountryYear` 中读写 geo 的部分（附庸贡赋、势力圈、沿海、奇点槽位）迁入 World。原因见 01 中"`sim` 的 geo 访问"。
- 删除 `annexed`、`policy.secretProject.*` 或任何 locale 键（ADR-0002）。
- 修改 `sim/**`、Python 模拟器、`sim/scoring.py` 或任何平衡数值（ADR-0001、R6）。
- 任何对 `render.js` 模板、CSS、RTL 样式的重写（R4）。
- i18n 加载失败的处理：`importOptionalLocale` 的缓存与告警语义、`{ loader, onLoadError }` 注入、`WARNED_LOCALES` 清理。
- 收敛 `victory.resolveGeoContext` 与 `isBottom50Pop` 中的多级回退链。本 spec 不动数值路径。
- `render.js` 中 `tech` 条 `year >= 2026 ? 200 : 100` 的显示上限。这是展示刻度，没有证据表明它是缺陷。
- 在未被本 spec 修改的文件中去重小工具（R5）。
- 新增 **Overlay** 类型、动态注册 **Overlay**，或 HUD 订阅机制。
- "每个 World 函数自动刷新排名"的不变量（会改变排名遥测时序）。

---

## Further Notes

### 相对 Hybrid Blueprint 的有意收窄（附核验证据）

- **World 函数沿用现有名字并按调用方补齐**（R8），不照搬 Blueprint 的 `reconcile` / `advanceYear` / `contextFor` 等新名字。改名只会带来 churn；而 `reconcile` 若合并 `applyPendingPeerSync` 与 `syncCountryStateIntoNation`，会改变它们在年度中的相对时机。
- **`evaluateVictoryFor` / `evaluateEndingFor` 由 World 包装，而不是让 `victory` 读取公开 World 字段**：`victory.resolveGeoContext` 读取的是 `powerRanks`、`vassalsOf`、`blocRankings` 等 geo 字段，配有多级回退。改读公开字段会走到不同的回退分支，结果不保证比特级一致。改为由 World 构造一次 `geoArg`，计算路径与现状完全相同，而且 `victory` 不 import `world_sim`，不会成环。
- **i18n 的 `{ loader, onLoadError }` 注入移出范围**：它属于加固，不是本次深化的必须项；用户约束优先。
- **不拆分 `validate_events.mjs`**：`sharp` 依赖只来自 4 个常量的 import，改 import 就能解决（H6）；拆分出来的两个文件各自只有 1 个 adapter。
- **`contracts.js` 只收重复或倒挂的常量**：grep 核验 `PILLARS`、`CONTINENTS`、`REGIONS`、`MOOD_KEYS`、`LOCALE_BUNDLE_VERSION`、`EVENT_CATEGORIES` 都只有一处定义（或者只被 `sharp` 使用方用到）。
- **不引入 `normalizeSwissDeltas`**：没有任何数据同时含 `swiss` 与 `swissFund`（H8），改语义没有收益，只有风险。
- **不建 `previewCabinetAction` / `includeAttribution`**：前者没有调用方，后者没有可测的性能问题。
- **不改 `policy_brief`**：它已经从 `causal_graph` import 了同一组常量。
- **时代阈值归 05 而不是 04**：`era_themes.resolveEraTheme` 已经存在，而且时代不是 **Cabinet Forecast** 的概念。
- **不建 `era_themes` 存储注入**：测试已经可以通过 `vm.reducedMotion` 覆盖，不存在第二个 adapter 的需求。
- **Session 不提供 `runToEnd`**：只有 1 个调用方。

### Review 记录

- **Pass 1（carbon-reviewer）**：MF-1（World↔Victory 契约、`reachabilityFor` 签名、无状态导出、`getWorldCtx` 字段）、MF-2（`singularityStarArk` 全部写入/读取点、Bloc 抉择与抽卡上下文）、MF-3（预报改为复用分阶段流水线；删除 `policy_brief` 条目）、MF-4（Session 参数、World 审计函数、RNG 隔离 D1–D3）、MF-5（`{ silent }` 透传、`close` 返回值、`reset` 收口）、MF-6（守卫自身排除、测试迁移清单补全）已全部修订。
- **Pass 2（carbon-reviewer）**：
  - P2-MF-1：`legalTargetsFor` 只返回不含 i18n 的字段，本地化留在抽屉；`computeReachabilitySets` 的测试改为 import `reachabilityFor`。
  - P2-MF-2：列出 `world.getWorldCtx` 属性的全部生产调用点与测试调用点，并规定替换方式。
  - P2-MF-3：补上 `vassalRevoltStreak` 公开镜像；规定非 World 输入按 geo 为 `null` 处理（保留现有分支）。
  - P2-MF-4：`computeVassalTributeAndOverext` 增加 `forces` 参数。
  - P2-MF-5：把 `geopolitics.test` 移出改写清单；补上 3 个测试文件的 `evaluateEnding` import 迁移。

### 文件路径说明

`to-spec` 模板建议 Implementation Decisions 中不写文件路径。本 spec 仍保留了精确的路径与行号，因为验收标准要求显式守住已核验的活风险点，而且 Review 需要逐点核对。实施时以符号名为准。
