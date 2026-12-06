# World 2100 · 快捷国策自动暂停、全量国际化清理与内阁六卿建议系统设计文档

- **日期**：2026-12-06
- **基线提交**：`main` @ `8eaea2cc7dd763c679845b858cbd5ed7a3ac2dd9`
- **工作规模**：完整项目（横跨 `GameController` 循环暂停锁、13 语种 i18n 清理与缓存防脏、零 DOM 内阁建议引擎、可交互建言浮层、2 年预警头像震动与全套 E2E 验证）
- **状态**：待用户审批（方案 A 已选定；经独立构建审查后交付）

---

## 1. 意图与背景（Why）

当前游戏主界面（`.screen-game`）已完成双卷轴、内嵌态势图与单行 5 键快捷国策浮层，但实际游玩中暴露出三处核心体验断点：

1. **决策期间时间仍在流逝**：玩家在高倍速（`2x`/`4x`/`8x`）下点开快捷国策浮层权衡收益、冷却与协同规则时，年份仍在后台推进，容易错过时机或被突发报纸事件打断。
2. **多处英文残留与旧缓存回退风险**：浏览器 `<title>`、档案页核状态枚举、`REGISTRARS` 登记官人名、海报页眉、快捷国策冷却徽章 `CD`、报纸媒体区 `aria-label`、若干非英语 locale 文案（以及 `en`/`es`/`hi` 中的内部标识符 `secretLedger`）存在残留英文；此外动态 `import()` 语言包缺少 `?v=` 版本戳，若浏览器命中旧缓存的 locale 文件，会静默回退至英文（例如导致「百年世界史卷轴」退化为英文标题）。
3. **内阁六卿立绘缺乏战略引导与可玩交互**：右侧 6 位内阁官员头像（`finance` / `military` / `tech` / `diplomacy` / `interior` / `broker`）目前仅被动展示心情与短因，不可点击。玩家面对 193 国迥异开局与多项隐性负面突变阈值（债务破产、自由红线、派系通牒政变、海平面淹没、12 组正负协同）时，缺少分领域、带事前预警与一键执行的决策参谋。

---

## 2. 目标、非目标与反目标

### 2.1 目标（Goals）
- **G1 共享自动暂停锁**：打开快捷国策浮层、内阁建言浮层或世界态势图弹窗时自动冻结推进（包括中断 `stepToChoice` 快进定时器并保留年内进度条比例），关闭或完成选择后仅在“打开前未处于手动暂停、且仍处于可推进局内状态”时恢复。
- **G2 全量 13 语种残留英文清零与防缓存错配**：修复本次核查确认的全部硬编码/残留英文与代码标识符泄漏；为动态语言包加载增加稳定版本查询参数；在测试与校验脚本中固化回归门禁。
- **G3 自动推导国家目标 + 事前突变预警**：无需玩家手动勾选目标，按「现行危机 → 指标逼近负面突变预警 → 国家体量/禀赋/时代长期基线」三层规则自动推导当前国家目标，并保留长期基线上下文。
- **G4 内阁六卿差异化建言与一键执行**：点击任意内阁头像弹出锚定式建言浮层，展示该卿专属领域的诊断、关键指标距突变悬崖的余量、真实约束校验后的 1–2 条建言，并提供一键执行按钮（100% 复用 `GameController` 既有动作）。
- **G5 紧急预警头像震动（2 游戏年）**：当某位内阁监测到指标即将触发负面突变或已爆发危机时，该头像持续震动提醒；若玩家点击查看则立即停止震动，若未点击则持续 **2 个游戏年** 后自动停止震动（静态紧急小红点保留至风险解除）；严格遵循 `prefers-reduced-motion` 与局内减弱动效开关。

### 2.2 非目标（Non-Goals）
- **不改任何模拟数值平衡**：不调整 `sim.js`、`world_sim.js`、`causal_graph.js`、`factions.js`、`techs.js` 的任何公式、成本、冷却、阈值或 `BASE_YEAR_INTERVAL_MS`（`2500ms`）。
- **不新增绕过规则的“建言专属外挂动作”**：建言只能执行玩家本就可执行的 `switchPolicy`、`upgradeTechTrack`、`spendBlackMoney`（含定向安抚派系）。
- **不新增手动国家目标选择器 UI**（用户已明确：按国家体量与危机自动推导）。
- **不重写 `#hud-fx-root` 的 `pointer-events: none` 穿透契约**，不破坏既有悬浮预览气泡、滚动数字与战斗飘字。
- **不修改 `formatCompactNumber` 的国际简写单位**（`T`/`B`/`M`/`K`）及已确认保留的通用品牌/缩写词（见 §6.3）。

### 2.3 反目标（Anti-Goals）
- **禁止静默覆盖手动暂停**：玩家主动点了暂停后打开快捷国策或建言，关闭时绝不能擅自恢复游戏。
- **禁止无脑推荐换国策**：当前已是该领域最优方案时，应给出“维持现行方略（`hold`）”而非诱导玩家白花 PC 来回切换；缺少资源/冷却/科技锁时必须诚实展示禁用原因。
- **禁止六卿同质化复读**：两位大臣不得在常规状态下反复推销同一视角与同一按钮。
- **禁止开局噪点轰炸与永久抖动**：平稳大国在 2000 年开局不得出现误报震动；未点击的震动超过 2 个游戏年必须自动停振，避免整局视觉疲劳。
- **禁止意外抹零秘密工程或无提示触发 3 年政体阵痛**：涉及清零 `secretProgress` 或政体 3 年阵痛、黑金泄密风险的一键执行，必须在按钮旁显式展示警告徽章。

---

## 3. 约束与决策归属

### 3.1 仓库硬性不变量
- 严格 193 个联合国会员国，时间跨度 `2000–2100`，零在世真实政客，零歧视、零疆域争端、零「种族灭绝」字样，冷幽默讽刺史书体。
- 零构建步骤、零运行时外部依赖（纯 HTML5 + 原生 ESM）。
- `js/i18n/locales/` 之外零硬编码中文（`js/data/countries_193.js` 数据及 `js/i18n/index.js` 中 66 字 `SUPPORTED_LANGS`/`UN_COUNTRY_OVERRIDES` 元数据除外）。
- `css/*.css`（含注释原文及去注释文本）必须保持 **`0` 个物理 `left`/`right` 布局属性** 与 **`0` 个 `drop-shadow(`**。
- 全 13 语种（`zh-CN`, `en`, `zh-TW`, `es`, `pt`, `fr`, `ja`, `ko`, `de`, `hi`, `id`, `ar`, `ru`）100% 键对齐，`validate_i18n.mjs --stage m3` 必须 `0 error, 0 warning`。
- 运行时单一定时器（`js/main.js:507` `setInterval`，`2500/1250/625/313 ms`）。
- `.screen-game` 增量 patch 必须保留既有 `<img>`（6 张官员立绘、场景大图）与态势图 `<canvas>` DOM 节点实例。

### 3.2 决策归属清单

**用户已明确确认：**
1. 选定 **方案 A**（独立零 DOM `js/ui/cabinet_advisor.js` + 复用 `policy_brief.js` + 锚定式可交互 `.advisor-popover` + 共享自动暂停原因集合 + 全量 i18n 修复）。
2. 国家目标完全**按国家体量与危机自动推导**，不设手动目标切换。
3. 点开内阁建言支持**一键执行**。
4. 自动国策目标必须包含**国家指标接近负面突变前的提前预警建议**。
5. 紧急预警建议需令对应**内阁头像震动**，若玩家不点击则**持续 2 个游戏年**。
6. 6 位内阁官员的建言方向与领域必须**有明确区分度**。

**本次设计作出的默认裁定（审阅时可一句话推翻）：**
1. **D1 · 执行后自动收起与恢复规则**：
   - 快捷国策的 4 个单选槽（`budgetFocus` / `diploStance` / `regimeTrack` / `secretProject`）切换成功后**立即关闭浮层并释放自动暂停**；若点击被禁用项、当前已选项或触屏首次 arm，则保持打开与暂停。
   - 快捷国策的 **科技升级（`tech`）** 标签：升级成功后若仍有其他可升级路线（`hasAnyUpgradableTech === true`）则**保持打开与暂停**以便连续升级，若已无可升级项则**自动关闭并恢复**；浮层标题栏右侧补一个 `×` 关闭按钮方便随时退出恢复。
   - 内阁建言浮层（`.advisor-popover`）：点击一键执行且成功（`res.ok === true`）后，**立即关闭建言浮层、弹出确认语音气泡并释放自动暂停**；执行失败则保持打开并在按钮上触发抖动与失败提示气泡。
2. **D2 · 触屏建言一键执行**：在 `.advisor-popover` 内点击「立即执行」按钮在桌面与触屏均**单击即执行**（因玩家已先点击头像展开卡片并完整阅读诊断、成本、收益与风险徽章，本身即完成确认前置）；快捷国策浮层保持既有触屏双击 arm 行为不变。
3. **D3 · 通用品牌与缩写词保留名单**：保留 `World 2100`、`PowerScore`/`ProsperityScore`（仅英文 `en` 原词，区分大小写）、`GDP`、`PPP`、`AI`、`AGI`、`R&D`（`ar` 顺手改为地道 `البحث والتطوير`）、`PC`、`IMF`、`V-Dem`、`UFO`、`ISO3`、`Top 15`/`Top 10`/`Top 20`、`Lv.{lvl}`、`T`/`B`/`M`/`K`、`PPT`、`EPC`、`SF`（`fr` 中 `GDP`/`PPP` 统一改为法语惯用的 `PIB`/`PPA`，见 §6.2）。
4. **D4 · 震动时间基准**："持续 2 年"按**游戏内推进年份**计算（`0 <= currentYear - startYear < 2`，即触发当年 `Y` 与 `Y+1` 年震动，进入 `Y+2` 年自动停止震动）；暂停期间不消耗这 2 年。玩家点击头像立即置 `acknowledged = true` 停振。同一 `alertKey` 不重复震动；若风险**升级为新 `alertKey`**（如 `faction_cliff:workers` 升级为 `ultimatum:workers`），重新开启 2 年震动窗口。
5. **D5 · 静态 ESM 缓存击穿范围**：零构建原生 ESM 下，`?v=20261206a` 覆盖 `index.html` 的 CSS/`js/main.js` 入口及 `js/i18n/index.js` 的 7 个动态 `import()` locale 根文件（不引入全仓 `importmap` 也不重写约 160 个静态相对子模块 `import`，避免破坏 Node 原生测试与增加维护面；传递静态子模块依赖服务端 `Cache-Control` 缓存头或强刷）。
6. **D6 · 永久事件 flag 与全局战争推导边界**：不改 `sim.js`/`world_sim.js`/`history_2000_2026.js` 的模拟平衡或清除逻辑；`cabinet_advisor.js` 对永不清除的 `pandemic_active`/`sanctioned` 采用**有限时效窗口**判定（结合 `historyLog` 事件年份），并直接从 `world.nations` 只读派生 `globalWorldWar` 与 `atWar`（详见 §7.1–§7.3）。

---

## 4. 方案对比（Approaches）

| 方案 | 核心做法 | 优点 | 权衡与取舍 |
| :--- | :--- | :--- | :--- |
| **方案 A（已选定）** | 新建零 DOM 纯函数模块 `js/ui/cabinet_advisor.js`，复用 `policy_brief.js` 评估候选动作；在 `.mood-wall-panel` 内挂载锚定式 `.advisor-popover`；`GameController` 引入 `_autoPauseReasons` 共享暂停锁；全量清理 i18n 并加 `?v=` 防缓存。 | 左侧资源/指标/派系栏全程可见，一键执行时能直接看到滚动数字与飘字反馈；不破坏 `#hud-fx-root` `pointer-events: none` 契约；纯逻辑可完整单测 193 国覆盖与边界条件。 | 需精心处理桌面 LTR/RTL（纯逻辑 CSS）与窄屏（`<1120px`）流内降级布局；新增约 80–95 个 i18n key × 13 语种。 |
| 方案 B | 居中「御前会议」大弹窗，内含 6 位内阁标签页与国策汇总。 | 展示空间充裕，可同时浏览多卿对比。 | 遮挡主界面 HUD，执行动作时看不到左侧指标滚动与飘字反馈；打开成本偏重，与“点头像即弹建言”的轻快直觉略有距离。 |
| 方案 C | 复用 `hud_fx.js` 气泡放开 `pointer-events`，用静态 `if/else` 阈值拼接建议。 | 改动量最小、文案键最少（~35 key）。 | 破坏 `#hud-fx-root` 穿透隔离；不走 `policy_brief.js` 易推荐被冷却/时代/科技锁死的无效动作；难承载预警余量、风险徽章与一键执行按钮。 |

---

## 5. 架构设计一：共享自动暂停锁（`js/main.js` + `js/ui/render.js`）

### 5.1 控制器状态与 API（`js/main.js`）
在 `GameController` 新增两个私有状态字段与三个公开方法：
- `this._autoPauseReasons = new Set();` — 合法 reason：`'policy-popover'`、`'advisor-popover'`、`'world-map'`（允许任意非空字符串）。
- `this._pausedBeforeAutoPause = null;` — 类型 `boolean | null`；仅在 `_autoPauseReasons` 从空变为非空时记录当时的 `this.paused`。

```js
acquireAutoPause(reason, { silent = false } = {})
releaseAutoPause(reason, { silent = false } = {})
clearAutoPauseReasons() // 内部重置：_autoPauseReasons.clear(); _pausedBeforeAutoPause = null;
```

**精确状态迁移规则：**
1. **`acquireAutoPause(reason)`**：
   - 若 `!reason` 或 `this.screen !== 'game'` 或 `!this.st`，返回 `false`。
   - 若 `_autoPauseReasons.size === 0`，记录 `this._pausedBeforeAutoPause = Boolean(this.paused)`。
   - 若 `_autoPauseReasons.has(reason)` 且已冻结，直接返回 `true`（幂等，不重复 emit render）。
   - 执行 `_autoPauseReasons.add(reason)`。
   - 若 `!this.paused`：
     - 设 `this.paused = true`；
     - 调用 `this.stopLoop()`（保留既有 `_yearBaseProgress` 年内进度，同时清除 `_stepTimerId`）；
     - `this._setLastAction({ kind: 'auto_pause', reason })`；
     - 若 `!silent`，调用 `this._emitRender()`。
   - 否则（原本已暂停）若 `this._stepTimerId !== null`（暂停态快进中）：
     - 调用 `this.stopLoop()` 停掉快进定时器；
     - 若 `!silent`，调用 `this._emitRender()`。
2. **`releaseAutoPause(reason, { silent = false } = {})`**：
   - 若 `!reason` 或 `!this._autoPauseReasons.delete(reason)`，返回 `false`。
   - 若 `_autoPauseReasons.size > 0`（仍有其他浮层/弹窗持有锁），保持暂停，返回 `false`。
   - 集合已清空：读取 `const wasPaused = this._pausedBeforeAutoPause; this._pausedBeforeAutoPause = null;`。
   - 仅当 `wasPaused === false` 且 `this.screen === 'game'` 且 `this.st && !this.st.dead && Number(this.st.year) < 2100` 时：
     - 设 `this.paused = false`；
     - 调用 `this.startLoop()`（内部 `js/main.js:491-502` 已自带 `!awaitChoice && pendingEvent === null && pendingReflectYear === null` 门禁，因此即便处于事件等待态也不会误启定时器，且在事件抉择结束后 `resolveEventChoice` 看到 `!this.paused` 能正常恢复循环，不会卡死暂停！）；
     - `this._setLastAction({ kind: 'auto_resume', reason })`；
     - 若 `!silent`，调用 `this._emitRender()`。
   - 若 `wasPaused === true`：保持 `this.paused = true`，不启动定时器；若 `!silent` 无需强刷（或仅在 `autoPaused` 标志变化时刷新）。
   - **返回值**：仅当本次调用**实际将 `this.paused` 从 `true` 恢复为 `false`** 时返回 `true`，其余情况返回 `false`（供 `renderApp` 兜底同步首帧 `vm`）。
3. **手动控制覆盖规则**：
   - `pause()`：若 `_autoPauseReasons.size > 0`，将 `this._pausedBeforeAutoPause = true`（确保后续关闭浮层后仍维持玩家手动暂停）。
   - `resume()`、`setSpeed()`：调用 `clearAutoPauseReasons()`（玩家主动点击播放/倍速即接管控制权）。
   - `stepToChoice()`：若 `this._autoPauseReasons.size > 0`，**先将 `this.paused` 恢复为 `Boolean(this._pausedBeforeAutoPause)`**，再调用 `clearAutoPauseReasons()`。这样既保留既有手动暂停态快进契约（`tests/loop_controller.test.mjs:905-907`，`paused` 维持 `true`），也确保“运行中 → 开浮层自动暂停 → 点 `step-choice` 快进 → 解决事件”后 `resolveEventChoice`（`main.js:733`）看到 `this.paused === false` 而正常恢复循环，不会永久卡死暂停。
4. **生命周期清理**：
   - `goHome()`、`openDossier()`、`startGame()`、`_enterEnd()`、`experiencePeer()`、`exitExperience()` 均调用 `clearAutoPauseReasons()`。
5. **`openWorldMapWithPause` 复用**：
   - `js/main.js:1413` 改调 `ctrl.acquireAutoPause('world-map')` 与 `onClose: () => ctrl.releaseAutoPause('world-map')`（保留无该方法时的 duck-type 兼容兜底，不破坏既有单测 `tests/loop_controller.test.mjs:892-931`）。
6. **`ViewModel` 与进度条提示**：
   - `getViewModel()` 新增 `autoPaused: Boolean(this._autoPauseReasons.size > 0 && this._pausedBeforeAutoPause === false)`；`_getYearClock()` 同步暴露 `autoPaused`。
   - 当 `yearClock.autoPaused === true` 时，`year-progress` 状态标签显示 `t('game.year_auto_paused')`（如简中「决策暂停 · 选完自动继续」），视觉上复用暂停样式并区分于手动暂停。

### 5.2 UI 浮层联动与 9 类边界场景（`js/ui/render.js`）
`bootstrapWorld2100` 新增 2 个 action 回调传给 `renderApp`：
- `onAutoPauseAcquire: (reason, opts) => ctrl.acquireAutoPause(reason, opts)`
- `onAutoPauseRelease: (reason, opts) => ctrl.releaseAutoPause(reason, opts)`

**联动与防竞态要点：**
1. **快捷国策 ↔ 内阁建言直接切换**：先 `acquireAutoPause(nextReason)` 再关闭旧浮层并 `releaseAutoPause(prevReason)`，集合全程非空，时间轴零闪烁。
2. **同一浮层内切标签/换大臣**：保持同一 reason 持有，不释放再获取。
3. **快捷国策成功执行**：
   - `policy` 槽位：`res?.ok !== false` → 关闭 `.quick-policy-popover`，**将 `confirm` 语音气泡锚定到可见工具栏按钮 `[data-policy-menu="${ctrl.slot}"]`**（避免隐藏后 `chip.getBoundingClientRect()` 为 `0×0` 导致移动端气泡错位），再释放 `'policy-popover'`。
   - `tech` 槽位：`res?.ok !== false` → 读取最新 `uiState.vmRef.current.st`；若 `!hasAnyUpgradableTech(nextSt, year)` 则自动关闭、锚定 `[data-policy-menu="tech"]` 弹确认气泡并释放 `'policy-popover'`；否则保持打开与暂停（继续锚定升级行按钮）。
   - `policy`/`tech` 失败、点击 `current` 项、触屏首次 arm：保持打开与暂停。
4. **顶部栏手动按钮顺序**：`onAppClick` 冒泡早于 `onDocClick`。点击 `toggle-pause` / `[data-speed]` / `step-choice` 时，先关闭当前打开的快捷国策与建言浮层（但不触发多余的 `auto_resume`），再执行玩家主动指令（`ctrl.togglePause` / `setSpeed` / `stepToChoice`）。
   - **细节点**：若当前处于**自动暂停**（`vm.autoPaused === true`）且玩家点击顶部栏「继续（`ui.play`）」，`ctrl.togglePause()` 调 `ctrl.resume()` 清除锁并恢复运行，同时浮层关闭，与按钮文案完全一致。
5. **切换语言（`onLangChange`）**：`runKey` 含 `lang` 与 `dir`，切语言会触发 `teardownGameUi(appEl)` 重建 `.screen-game` DOM。
   - **异步拉取期间保持暂停**：`onAppChange` 处理 `lang-select` 时**不提前释放**自动暂停；在 `bootstrapWorld2100` 的 `onLangChange` 中，`await setLang(code)` 完成**之后**、`renderNow()` **之前**，依次调用 `ctrl.releaseAutoPause('policy-popover', { silent: true })` 与 `ctrl.releaseAutoPause('advisor-popover', { silent: true })`，保证 `renderNow()` 拿到的是释放后的最新 `ctrl.getViewModel()`（首帧顶栏按钮与进度条状态零错配）。
   - **直接调用 `renderApp()` 的单测兜底**：`teardownGameUi(appEl)` 若检测到 `uiState.activePolicyMenu` 或 `uiState.activeAdvisorRole` 非空，以 `{ silent: true }` 调用 `onAutoPauseRelease`；若任一调用返回 `true`（表示控制器当场恢复运行），`renderApp` 用 `{ ...vm, paused: false, autoPaused: false, yearClock: vm.yearClock ? { ...vm.yearClock, paused: false, autoPaused: false, running: Boolean(!vm.awaitChoice && !vm.yearClock.waiting && !vm.yearClock.ended) } : vm.yearClock }` 作为本次重建渲染的 `effectiveVm`，避免旧快照残留一整 tick。
6. **报纸事件/反思弹窗弹出（`vm.awaitChoice === true`）**：`patchGameScreen` 检测到 `vm.awaitChoice` 时自动收起打开的快捷国策/建言浮层并静默释放对应 reason（不提前恢复循环，因 `startLoop` 受 `awaitChoice` 拦截）。
7. **点击空白区与 `Escape`**：
   - `onDocClick` 判断目标同时不在 `[data-hud="quick-policy-panel"]` 与 `[data-hud="mood-wall-panel"]` 内时，关闭对应打开的浮层并释放锁。
   - `Escape` 键关闭当前打开的浮层（快捷国策与/或建言）并释放锁，同时把焦点温和归还给对应触发按钮（若在 `.advisor-popover` 内按下 `Escape` 则回到 `.official-card[data-role]`）。
8. **外部推进测试兼容性**：`patchGameScreen` 在 `vm.awaitChoice === false` 时**继续保留** `uiState.activePolicyMenu` 与 `uiState.activeAdvisorRole`（确保 `tests/i18n_and_ui_core.test.mjs:1813` 既有契约继续通过）。

---

## 6. 架构设计二：全量国际化清理与缓存防脏

### 6.1 代码层硬编码清理清单（共 6 处）

| # | 位置 | 现状 | 修复方案 |
| :---: | :--- | :--- | :--- |
| 1 | `index.html:41` + `js/i18n/index.js:232-244` | `<title>World 2100 · Century Statecraft Simulator</title>` 永不随 locale 变更 | `applyDocumentLocale(meta)` 在更新 `lang`/`dir` 后同步 `document.title = t('ui.app_title')`（仅当 `title && title !== 'ui.app_title'` 且 `document` 可写）；`index.html` 保持 `en` 初始 `<title>` 供无 JS 兜底。 |
| 2 | `js/ui/render.js:448` | `t('dossier.nukes_yes', { status: c.init2000.nukeStatus })` 直接输出 `'declared'` / `'undeclared'` / `'none'` | 改为 `t('dossier.nukes_yes', { status: t(\`dossier.nuke_status.${statusKey}\`) })`，全 13 语种补齐 `dossier.nuke_status.none` / `.declared` / `.undeclared`（实测 7 个拥核国均为 `declared`，但 3 枚举全部覆盖）。 |
| 3 | `js/ui/poster.js:604` | 硬编码 `'WORLD 2100 · CENTURY ARCHIVE'` | 改为 `t('poster.kicker')`（并用 `isolateRtlText(..., isRtl)` 保持 RTL 安全）。 |
| 4 | `js/ui/render.js:84-90, 407, 1956` | 硬编码英文人名数组 `REGISTRARS` (`Lin Mo`, `Elena Vance`, `Tariq Al-Mansoor`, `Kenji Sato`, `Sofia Morales`) | 改为索引 key `dossier.registrar.0`..`dossier.registrar.4`，全 13 语种提供地道音译/本土写法（简中如 `林墨`、`埃琳娜·万斯`、`塔里克·曼苏尔`、`佐藤健二`、`索菲亚·莫拉莱斯`；全为虚构人名，零在世政客）。 |
| 5 | `js/ui/render.js:654, 2812` | 硬编码 `CD ${cdYears}` 外交冷却徽章 | 改为 `t('game.quick_cd_badge', { years: cdYears })`（简中 `冷 {years}年` 或 `冷却 {years}` 保持单行紧凑宽度；英文 `CD {years}`）。 |
| 6 | `js/ui/newspaper.js:272` | 硬编码 `aria-label="media"` | 改为 `aria-label="${escapeHtml(t('game.media_strip_title'))}"`（复用既有全 13 语种已译 key）。 |

### 6.2 语言包残留英文清理清单（`js/i18n/locales/*`）

| # | 影响语种 | 文件与 Key | 现状 | 修复目标 |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `zh-CN`, `zh-TW` | `ui.js`: `world.tab_power`, `world.tab_prosperity` | `综合国力榜 (Power)` / `国富民强榜 (Prosperity)`（及繁体版） | 去掉括号英文 → `综合国力榜` / `国富民强榜`（繁：`綜合國力榜` / `國富民強榜`）。 |
| 2 | `pt` | `ui.js`: `world.tab_power`, `world.tab_prosperity` | `PowerScore (Geral)` / `ProsperityScore (Per Capita)` | 改为地道葡语：`Índice de Poder (Geral)` / `Prosperidade (Per Capita)`。 |
| 3 | `zh-CN`, `zh-TW` | `ui.js`: `dossier.hook_template` | `Era I 历史事件节点（{kind}）`（及繁体版） | 改为 `第一时代历史事件节点（{kind}）` / `第一時代歷史事件節點（{kind}）`。 |
| 4 | `zh-CN`, `zh-TW`, `ja`, `ko` | `ui.js`: `newspaper.extra_badge` | 含 `EXTRA!`（`号外 · EXTRA!`、`號外 · EXTRA!`、`号外 · EXTRA!`、`EXTRA · 긴급 호외`） | 改为纯本土号外头衔：`特大号外` / `特大號外` / `緊急号外` / `긴급 호외`（`es`/`pt`/`fr`/`de` 的 `EXTRA` 为原生报业惯用词，保留）。 |
| 5 | `en`, `es`, `hi` | `ui.js`: `game.swiss_action_desc` | 泄漏内部驼峰标识符 `secretLedger` | 改为自然语言：英文 `secret ledger`、西语 `libro secreto`、印地语 `गुप्त बही`。 |
| 6 | `zh-TW` | `endings.js`: `immortal_aristocracy.title` | `永生不老長生 Club` | 改为 `永生不老長生俱樂部`。 |
| 7 | `fr` | `ui.js`: `metric.gdp`, `metric.gdpPpp`, `world.player_rank_delta`, `end.era_stamps_count`, `end.rank_tab.gdp`, `end.col.gdp`, `end.col.delta` | `GDP`/`PPP` 未用 `PIB`/`PPA`（`es`/`pt` 已用 `PIB`，`de` 已用 `BIP`，`id` 已用 `PDB`，`ru` 已用 `ВВП`）；`end.col.delta` 与 `world.player_rank_delta`（`L400`）含 `vs 2000` | 法语 `GDP` → `PIB`、`PPP` → `PPA`；`vs 2000` → `Δ 2000`（`Archive` 与 `Continent` 为法语原生词，保持不变）。 |
| 8 | `ar` | `ui.js`: `policy.budgetFocus.tech_gamble` (`L144`), `game.tech_upgrade` (`L353`), `game.tech_tag` (`L379`) | 混入拉丁缩写 `R&D` | 替换为地道阿拉伯语 `البحث والتطوير`（保持 RTL 纯净）。 |
| 9 | `de` | `ui.js`: `mood.label.clown` | `"Popcorn"`（虽为借词可核对是否改 `Schaulust` / 保留，交由实现者按词长与德语语感确认；`de` 其余相同项如 `Pause`/`Inflation`/`Protest`/`Bunker`/`Patent`/`Status` 为纯正德语同形词，保留）。 | 仅修正明显未译项，不破坏原生同形词。 |

> **说明**：`game.world_chronicle_group` 经实测已在全部 13 语种完整翻译（简中 `百年世界史卷轴`、繁中 `百年世界史卷軸`、英 `Century World Chronicle` 等），且 5,476 条展开事件在非拉丁语种中 0 条回退英文。用户此前看到英文标题的主因是浏览器命中旧缓存的语言包或旧版静态资源，配合下文 §6.4 缓存防脏缓解。

### 6.3 通用保留白名单（不强行替换）
`World 2100`、`PowerScore` / `ProsperityScore`（仅英文 `en` 原词，PascalCase）、`GDP`（在 `zh`/`en`/`ja`/`ko`/`hi`/`ar` 保留通用缩写）、`PPP`、`AI`、`AGI`、`R&D`（在 `en`/`fr`/`ko`/`id` 保留通用缩写；`ar` 已按 §6.2 #8 本土化）、`PC`、`IMF`、`V-Dem`、`UFO`、`ISO3`、`Top 15` / `Top 10` / `Top 20`、`Lv.`、`T`/`B`/`M`/`K`、`PPT`、`EPC`、`SF`、`UN`/`EU`/`WTO` 等国际专有缩写。

### 6.4 动态语言包缓存防脏（`js/i18n/index.js` + `index.html`）
- 在 `js/i18n/index.js` 导出常量 `export const LOCALE_BUNDLE_VERSION = '20261206a';`。
- `importOptionalLocale`（`js/i18n/index.js:286`）改为：
  ```js
  const mod = await import(`./locales/${langCode}/${pathSuffix}.js?v=${LOCALE_BUNDLE_VERSION}`);
  ```
  - 兼容浏览器 HTTP 缓存击穿（避免旧 `zh-CN/ui.js` 等 7 个动态 locale 入口与新 `render.js` 混载导致静默回退英文）。
  - 兼容 Node.js 原生 ESM `file://` 动态 `import()`（需在单测中实测验证）。
- 同步在 `index.html` 的 3 个 `<link rel="stylesheet">` 与 `<script type="module" src="js/main.js">` 末尾附加相同版本戳 `?v=20261206a`。
- **已知边界（D5）**：原生无构建 ESM 中，静态相对 `import`（如 `main.js → i18n/index.js`、`events.js → 子文件`）不会继承入口 `?v=`；本项目不引入全仓 `importmap` 或子模块重写脚本，传递依赖的彻底失效由静态服务器 `Cache-Control` 响应头或浏览器强刷保障。

### 6.5 自动化防回退门禁
- 在 `scripts/validate_i18n.mjs` 与 `tests/i18n_and_ui_core.test.mjs` 新增断言：
  1. 全 13 语种 `ui.js` / `review.js` / `endings.js` **零小写开头驼峰内部标识符泄漏**（**严格区分大小写**：`\b[a-z]+[A-Z][A-Za-z0-9]*\b` 且显式禁止 `secretLedger`、`nukeStatus`、`budgetFocus`、`diploStance`、`regimeTrack`、`secretProject`、`powerScore`、`prosperityScore` 等代码字段名出现在 `{var}` 之外；不误伤 `en/ui.js` 中 PascalCase 的 `PowerScore`/`ProsperityScore`）。
  2. `zh-CN` / `zh-TW` `ui.js` 与 `endings.js` 不得出现 `EXTRA`、`Era I`、`(Power)`、`(Prosperity)`、`Club`。
  3. `setLang('zh-CN')` / `setLang('en')` / `setLang('ar')` 同步更新 `document.title === t('ui.app_title')`。
  4. 档案页渲染拥核国（如 `CHN`）时不得出现裸英文 `declared`、`undeclared` 或 `Lin Mo`..`Sofia Morales`。
  5. 海报与快捷国策冷却徽章均通过 `t(...)` 输出，不含硬编码 `'WORLD 2100 · CENTURY ARCHIVE'` 与裸 `'CD '`（非英语下）；`fr/ui.js` 零 `vs 2000` / `GDP` 残留；`ar/ui.js` 零 `R&D` 残留。

---

## 7. 架构设计三：内阁六卿建议系统（`js/ui/cabinet_advisor.js`）

### 7.1 模块边界与导出接口
新建纯函数、零 DOM 模块 **`js/ui/cabinet_advisor.js`**（仅导入 `sim.js` 常量与 `computeScandalLeakProb`、`factions.js`、`techs.js`、`causal_graph.js`、`countries_193.js`、`policy_brief.js`）：

```js
export const ADVISOR_ROLES = Object.freeze([
  'finance', 'military', 'tech', 'diplomacy', 'interior', 'broker',
]);

export function estimateAnnualTrends(st, worldCtx)
// -> { deltas: Record<metric, number>, netFiscal: number, activeSynergies: Array<{id, positive}> }

export function detectCabinetAlerts(st, worldCtx, countryMeta)
// -> Record<role, CabinetAlert | null> + sorted allAlerts[]

export function inferNationalGoal(st, worldCtx, countryMeta)
// -> { goalId, layer: 'crisis'|'warning'|'baseline', baselineGoalId, reasonKey, reasonParams, primaryAlert, alerts }

export function buildMinisterAdvice(st, worldCtx, role, opts)
// -> { role, goal, urgency: 'urgent'|'advisory'|'steady', alert, domainKey,
//      diagnosisKey, diagnosisParams, metricChip, recommendations: AdviceAction[0..2],
//      holdKey, holdParams }

export function buildAllCabinetAdvice(st, worldCtx, opts)
// -> { goal, byRole: Record<role, MinisterAdvice> }

export function syncAdvisorShakeState(shakeMap, adviceByRole, currentYear)
// -> pure/deterministic update returning { finance: boolean, ... } (whether each portrait shakes now)

export function acknowledgeAdvisorShake(shakeMap, role)
// -> marks shakeMap[role].acknowledged = true
```

**复用 `sim.js` / `causal_graph.js` 常量**：直接从 `sim.js` 导入 `ANNUAL_REVENUE_BASE`（`100`）、`DEBT_BANKRUPTCY_RATIO`（`1.8`）、`DEBT_BANKRUPTCY_STREAK`（`3`）、`LIBERTY_REDLINE`（`25`）、`computeScandalLeakProb`；从 `sim.js` 额外导出 `hasSeaLevelSurvival(st)`（现 `sim.js:632` 为内部纯函数，零逻辑改动仅加 `export`），避免复制 8 个生存 flag 列表。

### 7.2 三层自动国家目标推导（`inferNationalGoal`）

1. **长期基线目标 `baselineGoalId`**（始终计算，覆盖全部 193 国；实测 2000 年分布均衡）：
   - `base_great_power`（大国争霸，2000 年 21 国）：`powerRank <= 15` 或 (`pop >= 60_000_000 && gdp >= 300_000_000_000`)。
   - `base_singularity_sprint`（奇点破格，Era II+ 动态跃升）：`year >= 2026` 且 (`tech >= 75 || prosperityRank <= 20`) 且 `worldCtx.singularityHolders` 中 `agi` 或 `superhuman` 至少 1 席仍空缺。
   - `base_island_haven`（岛屿/微型精治，2000 年 58 国）：`initPop < SMALL_NATION_POP_THRESHOLD (15M)` 且含 `microstate` / `island` / `seaLevelRisk` 标签或 `initPop < 1_500_000`。
   - `base_prosperity_hub`（富裕精锐，2000 年 17 国）：`gdpPpp >= 18_000` 或 `prosperityRank <= 35`。
   - `base_resource_transition`（资源转型，2000 年 31 国）：含 `oil` 或 `minerals` 标签。
   - `base_developing_catchup`（追赶腾飞，2000 年 46 国）：`gdpPpp < 6_000` 或 `economy < 42`。
   - `base_balanced_rise`（稳健崛起，2000 年 20 国）：其余中等规模/中等收入国家默认目标。
   - *注*：`base_singularity_sprint` 置于 `base_great_power` 之后或前？置于 **`base_great_power` 之后**（大国自身也在 `base_great_power` 中冲奇点，而中小高科富国如瑞士/新加坡/日本等在 2026+ 可直接升格为 `base_singularity_sprint` 破格争霸）。
**只读状态提取与永久 flag 防锁死规则（不改 `sim.js`/`world_sim.js`/事件表）**：
- `opts.world` 可选传入 `WorldState`（UI 调用方直接传入 `vm.world`）：
  - **`atWar`**：`Boolean(worldCtx.atWar || world?.nations?.[st.iso3]?.atWarWith || hasEntry(st.flags, '_world_war_active') || hasEntry(st.flags, 'at_war'))`（注：`_world_war_active` 由 `world_sim.js:506-508` 实时增删，真实有效；`war_losing` 仅作可选防御读取）。
  - **`globalWorldWar`**：`Boolean(worldCtx.globalWorldWar)` 或（当传入 `world.nations` 时）统计处于 `atWarWith != null` 的国家数 `>= 12`（即至少 6 组同时交战）。
  - **`bankrupt`（破产危机）**：**仅**判定 `debtRatio > DEBT_BANKRUPTCY_RATIO (1.8)` 或 `debtHighStreak >= 1` 或 `hasEntry(st.flags, 'bankrupt')`；**绝不**读取永不清除的 `imf_restructured` flag（避免破产一次后终身锁在危机态）。
  - **`pandemicRecent`（防 `hist_2020_global_pandemic` 永久锁死）**：因 `history_2000_2026.js:1778` 写入的 `pandemic_active` 永不清除，仅在满足以下任一时判为活跃：`worldCtx.pandemic === true`、或 `hasEntry(st.flags, 'pandemic_active')` 且（`historyLog` 中最近一条匹配 `eventId === 'hist_2020_global_pandemic'` 或 `optionKey === 'strict_quarantine_masks'` 的记录距当前年 `<= 4` 年；若单测夹具无 `historyLog` 记录，则仅在 `year >= 2020 && year <= 2024` 生效）。
  - **`sanctionedRecent`（防 `history_2000_2026.js:1900` 永久锁死）**：`sanctioned` 同样永不清除，仅在满足以下任一时判为活跃：`worldCtx.sanctioned === true`、或 `hasEntry(st.flags, 'sanctioned')` 且（`historyLog` 中最近一条 `optionKey === 'reroute_eastbound_pipes'` 或带 `sanction` 的事件距当前年 `<= 6` 年；无匹配记录时仅当 `year <= 2028` 生效）。超时后自动退出制裁预警，改由 `prestige < 22 && deltas.prestige <= 0` 接管。

2. **第一层：现行危机覆盖（`layer: 'crisis'`，按严格优先级命中首条）**：
   1. `crisis_nuclear_survival`：`nuked` 或 `globalNuclearWinter >= 20`
   2. `crisis_war_defense`：`warLosing`（可选输入）或 `atWar` 或 `globalWorldWar`
   3. `crisis_fiscal_rescue`：`debtRatio > 1.8` 或 `debtHighStreak >= 1` 或 `hasFlag('bankrupt')`（不含 `imf_restructured`）
   4. `crisis_regime_stability`：`ultimatumCount > 0` 或 `zeroStabilityStreak >= 1` 或 `stability < 25` 或 `undergroundRevolt`
   5. `crisis_sea_level`：`st.seaLevelRisk && year >= 2050 && !hasSeaLevelSurvival(st)`
   6. `crisis_ecology_pandemic`：`pandemicRecent` 或 `ecology < 22`
3. **第二层：负面突变事前预警覆盖（`layer: 'warning'`，无现行危机时按 `severity` 最高项命中）**：
   - `warn_debt_cliff`（债务逼近破产线 `180%` 或国库赤字见底）
   - `warn_faction_cliff`（派系逼近通牒线 `20`）
   - `warn_stability_cliff`（稳定/幸福逼近衰减或 `PC -1` 悬崖）
   - `warn_liberty_cliff`（自由逼近或刚跌破正交红线 `25`、尚未爆发地下起义）
   - `warn_synergy_trap`（负协同已触发或逼近触发）
   - `warn_sea_level_early`（`seaLevelRisk` 岛国 `2030–2049` 尚未建成生存方案）
   - `warn_ecology_cliff`（生态逼近 `35`/`30` 衰减线）
   - `warn_defense_vacuum`（`year >= 2024` 军力偏低面临 2026 吞并解禁）
   - `warn_diplomacy_risk`（受制裁、声望坠崖或大战期间激进姿态）
   - `warn_scandal_risk`（秘密账本泄密概率 `>= 30%` 或近期丑闻）
4. **第三层：长期基线（`layer: 'baseline'`）**：无危机且无预警时直接采用 `baselineGoalId`。

### 7.3 六卿专属领域、动作池与负面突变预警阈值（严格去重）

每位内阁拥有**互斥的主动作池**与**专属诊断视角**，常规状态下绝不出现两卿推荐同一按钮：

| 内阁 (`role`) | 专属领域与视角 | 主动作池（严格区分） | 紧急预警触发条件（`urgency = 'urgent'`，驱动头像震动 2 年）与精确 `alertKey` |
| :--- | :--- | :--- | :--- |
| **`finance`** 财政大臣 | 国库现金流、债务破产防线、产业与税制结构、财政负协同 | `budgetFocus`: `balanced` / `industry` / `tax_haven`；极端破产且 `secretProgress < 40` 时可建议中止 `secretProject: 'none'` | `finance:debt_bankrupt`（`debtRatio > 1.8` 或 `debtHighStreak >= 1`）<br>`finance:debt_cliff`（`debtRatio >= 1.35`，或 `debtRatio >= 1.0 && netFiscal < 0`）<br>`finance:deficit_drain`（`treasury <= 18 && netFiscal < 0`）<br>`finance:fiscal_black_hole`（激活 `fiscal_black_hole`）<br>`finance:guns_crash_cliff`（`budgetFocus === 'military' && economy < 42`，悬崖 `35`）<br>`finance:smog_cliff`（`budgetFocus === 'industry' && ecology < 36`，悬崖 `30`） |
| **`military`** 国防将军 | 战时动员、吞并威慑、核威慑、军工现代化 | `budgetFocus: 'military'`；`secretProject: 'nuke'`（`year >= 2020 && !hasNukes`）；Era II+ `tech: 'robotics'`（机械化防务） | `military:nuclear_crisis`（`nuked || globalNuclearWinter >= 20`）<br>`military:war_active`（`warLosing || atWar || globalWorldWar`）<br>`military:defense_vacuum`（`year >= 2024 && military < 25 && diploStance !== 'ally_bloc'`）<br>`military:doomsday_high`（`doomsdayClock >= 70 && !hasNukes && year >= 2020`） |
| **`tech`** 首席科学家 | 科技树研发、科研豪赌、奇点奇观、绿色聚变/生态科技、海平面方舟 | `tech`: `ai` / `fusion` / `biotech` / `space` / `interstellar`（及冲 `superhuman_legion` 时 `robotics`）；`budgetFocus: 'tech_gamble'`；`secretProject`: `space_elevator` / `immortality` / `ai_overlord` / `star_ark` | `tech:sea_level_critical`（`seaLevelRisk && year >= 2050 && !hasSeaLevelSurvival`）<br>`tech:sea_level_early`（`seaLevelRisk && year >= 2030 && !hasSeaLevelSurvival`）<br>`tech:ecology_cliff`（`ecology < 35`，或 `ecology < 41 && deltas.ecology < 0`）<br>`tech:silicon_job_steal`（`robotics >= 2 && !hasFlag('ubi')`；`>=3` 时已触发负协同，`===2` 为事前预警） |
| **`diplomacy`** 外交发言人 | 国际姿态、阵营避险、制裁应对、核泄密制裁、国家声望 | `diploStance`: `neutral` / `ally_bloc` / `wolf_diplomacy` / `expansion` / `isolation` | `diplomacy:nuke_sanctions`（激活 `nuke_ledger_leak_sanctions`：`ally_bloc` + `nuke`）<br>`diplomacy:offshore_empty_city`（激活 `offshore_empty_city`：`isolation` + `tax_haven`）<br>`diplomacy:sanctioned`（`sanctionedRecent`，限时 6 年防永久锁死）<br>`diplomacy:prestige_cliff`（`prestige < 22 && deltas.prestige <= 0`）<br>`diplomacy:war_stance_exposure`（`(globalWorldWar || doomsdayClock >= 70) && (diploStance === 'expansion' || diploStance === 'wolf_diplomacy')`） |
| **`interior`** 内政主管 | 宪政政体、自由正交红线（`<25`）、社会稳定与解体防线、民生福利 | `regimeTrack`: 6 种政体；`budgetFocus: 'welfare'` | `interior:stability_critical`（`zeroStabilityStreak >= 1 || stability < 25`）<br>`interior:stability_cliff`（`stability < 32 || (stability < 38 && deltas.stability < 0)`）<br>`interior:liberty_redline`（`liberty < 25` 或 `lowLibertyStreak >= 1` 或 `undergroundRevolt`）<br>`interior:liberty_approaching`（`liberty >= 25 && liberty < 33 && deltas.liberty < 0`）<br>`interior:happiness_cliff`（`happiness < 33 || (happiness < 39 && deltas.happiness < 0)`）<br>`interior:regime_schizophrenia`（`strongman && liberty > 68`，悬崖 `75`）<br>`interior:immortal_riot`（激活 `immortal_class_riot`） |
| **`broker`** 神秘顾问 | 八大派系暗线平衡、通牒/政变拆除（`<20`）、瑞士黑金调配、泄密丑闻风控 | `swiss`: 定向 `appeaseFaction(fid)`（`+14` 且 `>=30` 撤销通牒）与通用 `spendSwiss()`（稳 `+2`、最低派系 `+10`） | `broker:ultimatum:<fid>`（存在 `activeUltimatums[fid]`，按最早 `deadlineYear` 排序）<br>`broker:faction_cliff:<fid>`（未镇压派系 `factionLowYears[fid] >= 1` 或满意度 `< 26`）<br>`broker:scandal_risk`（`computeScandalLeakProb(st) >= 0.30 || scandalRecent`；无通牒时主推 **克制持有 `hold`** 并警告泄密概率！） |

**轨迹预测公式（`estimateAnnualTrends`，严格对齐 `stepCountryYear` 全部确定性扣减）**：
- 复用 `CAUSAL_GRAPH.evalStep(st)` 与 `CAUSAL_GRAPH.evalSynergies(st)`，汇总 8 项指标与国库年化 delta；
- 计入 **Top-10 官僚拖累**（`sim.js:818, 1038-1040, 1074`）：`drag = (powerRank >= 1 && powerRank <= 10) ? Number(((11 - powerRank) * 0.06).toFixed(4)) : 0`，`netFiscal -= drag * 5`，`deltas.economy -= drag * 1.5`；
- 计入 **税效、债息与政体阵痛**（`sim.js:816-820, 1084-1096`）：`ANNUAL_REVENUE_BASE * ((regimeDef.treasuryEfficiency ?? 1) - 1)`、`-cumulativeDebt * 0.04`，以及 `regimePainYearsRemaining > 0` 时的 `transitionPainDeltas / 3`；
- 计入 **核冬天持续扣减**（`sim.js:1075-1078`）：`nuclearWinter > 0` 时 `deltas.ecology -= nuclearWinter * 0.25`、`deltas.happiness -= nuclearWinter * 0.15`；
- 计入 **自由正交红线扣减**（`sim.js:1125-1131`）：`liberty < LIBERTY_REDLINE (25)` 时 `deltas.stability -= 0.5`、`deltas.prestige -= 0.4`（若 `lowLibertyStreak >= 1` 额外 `deltas.stability -= 0.4`）；
- 计入 **高支持率/榜首抗议票扣减**（`sim.js:1140-1144`）：`happiness > 75 || (rank1Streak ?? 0) >= 3` 时 `deltas.stability -= 0.4`；
- 额外读取 `getPendingInertiaHints(st)` 仅用于 UI 提示，不改任何状态。

*(复核注：2000 年实测计入全量确定性扣减后，`BRA` rank 6 `netFiscal = -0.97`、`IND` rank 4 `netFiscal = -4.88`、`USA` rank 1 `netFiscal = +0.28`，因开局国库 `97–109` 且债务率 `0.15–0.25`，代表大国 `USA`/`JPN`/`FRA`/`BRA`/`IND`/`DEU`/`CHE`/`TUV` 仍全部 `0` 项误报震动。)*

**安全阀与反蠢规则（避免坑害玩家）**：
- **保护在建奇观/工程**：当 `st.secretProgress >= 40` 时，除非处于 `crisis_fiscal_rescue`，否则不建议切换 `secretProject`；任何 `model.resetProgressPct > 0` 的推荐必须附带 `warnings: [{ kind: 'reset_secret', pct }]` 警告徽章。
- **慎推政体切换**：`regimeTrack` 消耗 `4–5 PC` 且有 3 年阵痛。当 `stability < 28` 时，`interior` 优先建议 `budgetFocus: 'welfare'` 止血，除非触发 `liberty < 25`（地下起义）或 `regime_schizophrenia`；任何政体切换推荐必须附带 `warnings: [{ kind: 'regime_pain', years: 3 }]`。
- **黑金克制**：若 `broker` 监测到 `scandal_risk` 且无活跃最后通牒，推荐「按兵不动（`hold`）」而非继续刷黑金加速曝光。
- **不推 `guns_over_butter_crash` 踩坑**：`economy < 42` 时 `military` 绝不推荐切入 `budgetFocus: 'military'`；若已触发则提示军工过载，Era II+ 推荐 `tech: 'robotics'`，Era I 提示协调财政大臣降档（给出 `hold` 说明，不与 `finance` 的 `balanced` 按钮重复）。
- **2000 年开局校准**：经 193 国实测，`USA`（`ecol: 37`）、`BRA`、`CHE`、`DEU`、`FRA`、`IND`、`JPN` 在 2000 年均 `0` 项误报震动；`TUV`（`prestige: 16`, `neutral` 带来 `+0.4/yr`）因 `deltas.prestige > 0` 不误报；`CHN`（`lib: 11`）准确触发 `interior:liberty_redline`（震动 2000–2001 共 2 年，未点击则在 2002 年自动停振）；`AFG`（`stab: 15`, `lib: 7`, `hap: 31`）准确触发内政预警。

**候选动作真实性校验**：每条 `AdviceAction` 必须附带真实 `briefModel`（`buildPolicyBriefModel` / `buildTechBriefModel` / `buildSwissBriefModel`），直接决定：
- `executable: briefModel.status === 'ready'`
- 若 `status === 'current'` 或 `already_completed` 或 `max`，自动跳过该候选，不产生无效按钮；
- 若 `status` 为 `insufficient_pc` / `cooldown` / `era_locked` / `tech_locked` / `treasury_low` / `tech_low` / `insufficient_swiss`，仍可作为**诚实受阻建言**展示（按钮置 `aria-disabled="true"` 并标注精确缺口，如 `需 2 PC · 当前 1`）。
- 若所有候选均已到位且无更好方案，输出 `recommendations: []` + `holdKey`（冷幽默“维持现行方略”点评）。

### 7.4 2 年紧急预警震动状态机（`syncAdvisorShakeState`）
存储在 `uiState.advisorShakeMap`（按 `runBaseKey = ${iso3}:${runToken}:${selfStack.length}` 作用域隔离——**切语言时不重置已读状态**，开新局/接管陪跑国/回首页时清空）：

```js
// shakeMap[role] = { alertKey: string, startYear: number, acknowledged: boolean }
```

- 无 `alert`（`advice.urgency !== 'urgent'` 或 `!advice.alert`）→ `delete shakeMap[role]`，返回 `false`（风险解除立即停振）。
- 首次出现或 `prev.alertKey !== alert.alertKey`（新警报或警报升级）→ 写入 `{ alertKey: alert.alertKey, startYear: currentYear, acknowledged: false }`，返回 `true`。
- 相同 `alertKey`：
  - 若 `entry.acknowledged === true` → 返回 `false`（玩家已点击过）。
  - 若 `currentYear < entry.startYear`（年份回退兜底）→ 重置 `entry.startYear = currentYear`，返回 `true`。
  - 返回 `(currentYear - entry.startYear) < 2`（触发年 `Y` 与 `Y+1` 年震动，到 `Y+2` 年自动停止震动！）。
- **DOM 与无障碍映射**：
  - `.official-card[data-role]` 保持 `<img class="official-portrait-img">` 节点实例不变；
  - `data-advisor-urgency="urgent|advisory|steady"`；
  - `data-advisor-alert="<alertKey>"`（无警报时移除属性）；
  - `classList.toggle('is-advisor-shaking', isShaking)`；
  - 右上角（`inset-block-start: 4px; inset-inline-end: 4px;`）渲染 `<span class="official-alert-dot" aria-hidden="true"></span>`（`urgent` 时可见，停振后仍保留直至风险解除）；
  - CSS 动效：轻量间歇式铃铛/卡片微震 `@keyframes advisor-card-shake`（`transform: translateX(...) rotate(...)`，每 `1.8s` 周期短促震动约 `0.45s` 后停顿，避免高频鬼畜伤眼；**零 `left`/`right`、零 `drop-shadow(`**）；
  - 当 `@media (prefers-reduced-motion: reduce)` 或 `.reduced-motion`（`isReducedMotion()`）生效时，`animation: none`，改用静态高对比度危险描边提示。

### 7.5 交互界面与文本线框图

```text
右侧栏 .mood-wall-panel
┌──────────────────────────────────┐
│ 🎭 内阁与民意心情                 │
│ [⚠ 预警：债务逼近破产 · 基线：大国] │  <- 自动国策目标条 (.advisor-goal-pill)
│ ┌──────────┐  ┌──────────┐       │
│ │ [立绘] 🔴 │  │ [立绘]    │       │  <- 🔴 = urgent；财政头像微震(.is-advisor-shaking)
│ │ 财政大臣  │  │ 国防将军  │       │
│ │ 担忧      │  │ 镇定      │       │
│ └──────────┘  └──────────┘       │
│ ... (其余 4 位内阁卡片均为 <button>) │
│ ▶ 人民心情 10×10 方格阵           │
└──────────────────────────────────┘

点击「财政大臣」后（游戏自动暂停；左侧指标栏完全不被遮挡）：
       桌面 LTR 浮于右侧栏 inline-start 侧（RTL 自动镜像到另一侧）
       ┌─────────────────────────────────────────┐
       │ [头像] 财政大臣 · 财政与债务风控     [×] │
       │ 🎯 当前目标：债务预警防线                │
       │    长期基线：大国争霸                    │
       │ ─────────────────────────────────────── │
       │ ⚠ 债务率 148%（距 180% 破产线余 32%）   │
       │ 「债主们已经在会议室排队等 PPT 了，再烧  │
       │  赤字三年内就得请 IMF 来管账。」         │
       │                                         │
       │ 建议 1 · 改切「平衡预算」                │
       │ [1 PC] [国库 +1/年] [稳定 +0.4/年]      │
       │ ┌─────────────────────────────────────┐ │
       │ │      ⚡ 一键执行：切换平衡预算       │ │
       │ └─────────────────────────────────────┘ │
       │                                         │
       │ 建议 2 · 改切「避税港」                  │
       │ [1 PC] [国库 +3/年] [声望 -0.5/年]      │
       │ [＋ 协同：世界保险箱]                   │
       │ ┌─────────────────────────────────────┐ │
       │ │       ⚡ 一键执行：切换避税港        │ │
       │ └─────────────────────────────────────┘ │
       └─────────────────────────────────────────┘
```

**HTML5 合法性与布局规则：**
- `js/ui/mood_view.js` 中 `.official-card` 由 `<div class="official-card">` 升级为 `<button type="button" class="official-card" data-role="..." data-mood="..." data-advisor-role="..." aria-expanded="false" aria-controls="cabinet-advisor-popover">`，内部子元素改为 `<span>`（保持类名 `.official-portrait-wrap`、`.official-portrait-img`、`.official-meta`、`.official-role-name`、`.official-mood-tag`、`.official-mood-reason` 完全不变，CSS 补 `display: block/flex; text-align: inherit; border: 1px solid transparent; font: inherit; color: inherit; cursor: pointer;` 保持原貌与 `:hover`/`:focus-visible` 反馈）。
- `.advisor-popover` 挂载于 `.mood-wall-panel` 内部、`.cabinet-officials-grid` 之后（`id="cabinet-advisor-popover"`, `role="region"`, `data-hud="advisor-popover"`, `hidden` 默认隐藏）：
  - **桌面宽屏（`min-width: 1121px`）**：`.mood-wall-panel { position: relative; }`（已核查 `css/main.css:204-284` `.game-layout` / `.game-col--right` / `.panel-card` 均**无** `overflow: hidden`）；`.advisor-popover` 使用纯逻辑属性 `position: absolute; inset-inline-end: calc(100% + 10px); inset-block-start: var(--advisor-anchor-y, 28px); inline-size: min(360px, 40vw); max-block-size: min(76vh, 560px); overflow-y: auto; z-index: 45;`。
  - `--advisor-anchor-y` 由点击卡片相对 `.mood-wall-panel` 的 `offsetTop` 钳位计算，保证弹窗垂直对齐该行大臣且不超出视口底边。
  - **平板/移动端（`max-width: 1120px`，含 `390×844`）**：降级为 `position: static; inline-size: 100%; max-block-size: none; margin-block-start: var(--space-2);`，零横向溢出（`overflowX === 0`），点击头像后紧贴六卿网格下方展开。
  - **严格 RTL 支持**：全文件零物理 `left`/`right`（使用 `inset-inline-start`/`inset-inline-end`/`margin-inline`/`padding-inline`/`border-inline`），零 `drop-shadow(`（统一用 `box-shadow`）。
- **与 `#hud-fx-root` 语音气泡协作**：打开 `.advisor-popover` 时立即调用 `hideOfficialBubble(appEl, false)`；一键执行成功关闭 `.advisor-popover` 后，调用 `showOfficialBubble(..., 'confirm', portraitCardEl, nextVm)` 给出确认反馈。

### 7.6 新增 i18n Key 规划（约 85–95 个 key × 13 语种）
全部遵循冷幽默讽刺史书体，零禁用城市名，零在世政客，全 13 语种 100% 对齐：
- **自动暂停与快捷国策（~4 key）**：`game.year_auto_paused`、`game.quick_cd_badge`、`ui.close`（复用若已有，否则新增）
- **i18n 清理补键（~9 key）**：`dossier.nuke_status.{none,declared,undeclared}`、`dossier.registrar.{0..4}`、`poster.kicker`
- **国家目标（~19 key）**：`advisor.goal_label`、`advisor.baseline_label`、`advisor.layer.{crisis,warning,baseline}`、`advisor.goal.base_{great_power,singularity_sprint,island_haven,prosperity_hub,resource_transition,developing_catchup,balanced_rise}`、`advisor.goal.crisis_{nuclear_survival,war_defense,fiscal_rescue,regime_stability,sea_level,ecology_pandemic}`、`advisor.goal.warn_{debt_cliff,faction_cliff,stability_cliff,liberty_cliff,synergy_trap,sea_level_early,ecology_cliff,defense_vacuum,diplomacy_risk,scandal_risk}`
- **六卿专属领域副标题（6 key）**：`advisor.domain.{finance,military,tech,diplomacy,interior,broker}`
- **六卿诊断与预警文案（~36 key）**：对应 §7.3 每个 `alertKey` 的 1 句冷幽默预警诊断（带 `{val}` / `{cliff}` / `{margin}` / `{faction}` / `{years}` / `{pct}` 占位符）+ 每卿 1–2 句基线/常态建议诊断 + 每卿 1 句 `hold` 维持点评。
- **建言卡片 UI 标签（~14 key）**：`advisor.panel_aria`、`advisor.card_hint`、`advisor.urgency.{urgent,advisory,steady}`、`advisor.rec_badge`、`advisor.rec_alt`、`advisor.exec_policy`、`advisor.exec_tech`、`advisor.exec_swiss_faction`、`advisor.exec_swiss_auto`、`advisor.blocked_prefix`、`advisor.warn_secret_reset`、`advisor.warn_regime_pain`、`advisor.warn_scandal_prob`、`advisor.margin_chip`、`advisor.shake_hint`

*(复用既有 key：`official.*`、`metric.*`、`policy.*`、`tech.track.*`、`faction.*`、`synergy.*` 及 `policy_brief` 既有的受阻原因 key，避免冗余膨胀。)*

---

## 8. 留给实现者（Builder）自主裁定的细节

以下事项不影响产品行为契约，实现与规划阶段可直接决定，无需再次回问：
- `advisor-card-shake` 的具体像素幅度（建议 `±2px` / `±1.2deg`）、总周期与 easing 曲线。
- `cabinet_advisor.js` 内部对同域多个基线候选动作的细粒度打分权重（须满足 §7.3 互斥主动作池与反蠢安全阀）。
- `.advisor-popover` 内 delta 芯片与协同芯片的 HTML 复用方式（可复用 `render.js` / `hud_fx.js` 既有格式辅助函数）。
- `de` 语种 `mood.label.clown`（`"Popcorn"`）是否维持借词或微调为德语口语词。
- 新增 i18n key 在各 `js/i18n/locales/<code>/ui.js` 中的插入位置与分组注释格式（但 `en` 与其他 12 语种键集必须完全一致）。
- 测试文件组织方式：建议新建 `tests/cabinet_advisor.test.mjs` 专测自动目标推导、193 国全覆盖、预警阈值、六卿域区分度与 2 年震动状态机；自动暂停锁测试补入 `tests/loop_controller.test.mjs`；UI 交互与 i18n 防泄漏测试补入 `tests/i18n_and_ui_core.test.mjs`（并按需同步 `L1831-1845` 快捷国策自动收起后的点击前置）。

---

## 9. 验证与验收标准

实现完成后必须全部通过以下实证检查：
1. **单元测试**：`node --test tests/*.test.mjs` 全量 PASS（含新增 `cabinet_advisor.test.mjs`、共享自动暂停 9 类边界、i18n 防泄漏与 `?v=` 动态加载）。
2. **多语种与事件校验**：
   - `node scripts/validate_i18n.mjs --stage m3` → 13/13 语种 `0 error, 0 warning`；
   - `node scripts/validate_events.mjs --stage v6` → PASS。
3. **静态卫生门禁**：
   - `css/*.css` 物理 `left`/`right` 布局属性数 `=== 0`，`drop-shadow(` 数 `=== 0`（含注释原文与去注释）；
   - `js/i18n/locales/` 之外零非法硬编码中文；
   - 13 语种零 `secretLedger` 等内部驼峰标识符泄漏。
4. **真实无头 Chrome E2E**（0 console/page error，0 404）：
   - **桌面 `1440×900` `zh-CN`**：`document.title` 为中文；档案页拥核国无 `declared`、登记官为中文；开局运行中点开快捷国策 → 自动暂停且年内进度条冻结 → 选定国策后浮层收起、弹确认气泡、自动恢复；手动暂停状态下点开再关闭 → 保持暂停；点击 `tech` 连续升级与自动收起；切语言 **`zh-CN → en → zh-CN`**（用 IIFE 避免全局 `const` 重声明）验证标题、`百年世界史卷轴` 双向切换且打开浮层时切语言不会卡死暂停；点击 6 位内阁头像验证领域差异、自动暂停、一键执行后指标更新且浮层关闭恢复；注入临近突变状态验证对应头像 `.is-advisor-shaking` 震动，推进 2 游戏年后未点击自动停振，或点击后立即停振。
   - **桌面 RTL `1440×900` `ar-EG`**：`.advisor-popover` 正确镜像，无横向溢出（`overflowX === 0`）。
   - **移动端 `390×844` `en-US`**：`.advisor-popover` 流内展开，5 键快捷国策与六卿网格无溢出（`overflowX === 0`），点击一键执行与 `confirm` 气泡锚点有效（非 `0×0`）。
   - **减弱动效（`reducedMotion`）**：紧急预警头像 `animationName === 'none'`，静态警告描边与 `.official-alert-dot` 正常显示。
