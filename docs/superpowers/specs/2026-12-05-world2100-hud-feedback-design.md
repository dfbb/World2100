# World 2100 · HUD 动态反馈与中栏布局重构设计文档（v2 合并版）

- **日期**：2026-12-05
- **分支**：`feat/world2100-m1-m3`（基线 `81c7750`）
- **状态**：已批准（2026-12-05 用户确认；已纳入首轮 Builder-check 4 项修订与中栏 3 项布局重构）
- **相关规范**：`docs/superpowers/specs/2026-12-03-world2100-design.md`、`docs/superpowers/specs/2026-12-03-world2100-v6-overhaul-design.md`

---

## 1. 背景与目标意图（Intent & Why）

在 `731d835` 将基础年时钟调整为 `2500 ms/年` 后，`1×` 节奏已易于阅读，但游戏主屏（`screen-game`）仍存在两大体验短板：

1. **动态反馈与时间感不足**：缺少当年时间流逝进度条；调整政策仅静默扣 `PC`、缺少官员角色化后果提示与失败反馈；数值变化均为瞬切，缺少醒目战斗浮字与原地滚数；`renderApp` 全量 `appEl.innerHTML` 重建导致 `.dq-bar__fill` 原生过渡从未生效、主图每年闪烁。
2. **中栏空间效率与世界观感知偏弱**：快捷国策与高阶抽屉占据多行纵向空间；世界态势图藏在弹窗按钮里难以边推进边观察全球格局；陪跑国与 193 国的重大局势变化（战争、吞并、核爆、破产、政变、奇点等）缺少与「百年国史卷轴」并列展示的独立时间轴。

本设计在不改动任何模拟平衡公式、事件触发概率与 `2500 ms/年` 基准时钟的前提下，将 **HUD 动态反馈系统（方案 B）** 与 **中栏三项布局重构** 合并落地。

---

## 2. 范围界定（Goals / Non-Goals / Anti-Goals）

### 2.1 目标（Goals）
1. **当年进度条**：在中栏 `.scene-panel` 内 `.macro-pills`（GDP / PPP / 人口 / 预期寿命）正下方新增细长横向进度条，显示当年流逝进度、当前年份、百分比与运行态（倍速 / 暂停 / 待决策 / 快进 / 终局）。
2. **单行 5 按钮快捷国策**：将原 `财政倾斜`、`外交姿态` 与高阶抽屉的 `科技赛道`、`政体路线`、`秘密工程` 合并为 **1 排 5 个等宽触发按钮**，移除世界态势图入口按钮；点击任一按钮在下方展开**悬浮 Popover 面板**（零布局抖动，默认收起保持严格单行）。
3. **双卷轴 50/50 并排展示**：在快捷国策下方将原「百年国史卷轴」位置等分为左右两栏——**「百年国史卷轴」**与**「百年世界史卷轴」**（汇总陪跑国重大事件、全球战争/核爆/吞并/奇点/沉没/解体与 Era 1 全球历史头条），优化窄栏排版、对齐与换行；三方媒体栏保持全宽置于双卷轴下方。
4. **内嵌实时世界态势图**：将原世界态势图直接内嵌于**三方媒体栏正下方**（游戏主屏中栏最下方），取消快捷国策上的弹窗入口按钮，随每年推进原地重绘 Canvas 与 Top 15 榜单。
5. **官员无焦点发言泡泡（方案 1）**：悬停/聚焦任意政策选项（含 4 槽位全部 23 项）、科技升级或瑞士黑金按钮时，由对应官员弹出无焦点后果预览泡泡；切换确认或被拒时刷新为对应选项的简短冷幽默官腔短评 + 生效/拒批芯片（`3.8s` / `2.6s` 自动淡出）。触屏端采用「首点预览 + 再点确认」。
6. **醒目浮动战斗文字 + 原地逐位滚数**：所有屏幕可见数值变化均原地从个位数级快速滚动（`tabular-nums` 防抖动），关联变动在目标锚点上方弹出醒目战斗文字（如 `-2 PC`、`-10 $`、`+3 经济`、`▲2`）。
7. **游戏页轻量局部刷新 + 六组扩展动效**：同局刷新原地更新 DOM，保留 `renderScreenHtml` 纯字符串契约，复活 `.dq-bar__fill` 平滑过渡并补齐 6 组高性价比动态动画。

### 2.2 非目标（Non-Goals）
- 不修改任何模拟数值公式、政策 `PC` 消耗（维持 `1–5 PC`，需求中 `-20 PC` 为格式示例）、冷却/阵痛年限、事件概率或 `BASE_YEAR_INTERVAL_MS`（`2500`）。
- 不引入任何第三方库或构建工具（零运行时依赖纯 HTML5 + ESM）。
- 不删除 `openWorldMapModal` / `closeWorldMapModal` / `drawWorldMapCanvas` / `buildWorldMapModel` 既有导出（保留以兼容既有单测）。
- 不修改 `home`、`dossier` 页面为增量刷新；`end` 页面仅首次进入当次结算时执行一次摘要与评分滚入。
- 不改变 `index.html` 结构与 `#btn-fx` 职责（`#btn-fx` 继续控制 `pixelfx` 粒子画布与结局全屏转场）。

### 2.3 反目标（Anti-Goals）
- 官员泡泡与战斗浮字**绝不**拦截点击（`pointer-events: none`）、**绝不**抢占焦点、**绝不**触发视口溢出或横向滚动条。
- 双卷轴在桌面 `50/50` 并排时**绝不**出现过窄挤压、断词混乱、年份与正文错位或不等高参差。
- `8×`（`313 ms/年`）与 `stepToChoice`（`40 ms/年` / `instant`）下**绝不**堆积重叠浮字或卡顿。
- 切换国家、重开同国、切换语言、进出陪跑国接管（`experiencePeer` / `exitExperience`）、`goHome()` 时**绝不**将旧局数值差当成本局增量滚数或爆浮字。
- **绝不**引入任何物理 `left` / `right` CSS 布局属性或 `drop-shadow(`。

---

## 3. 硬性约束（Constraints）

1. **纯逻辑 RTL CSS 审计（0 违规）**：`css/main.css`、`css/dq-theme.css`、`css/newspaper.css`（含注释原文与去注释文本）严禁出现 `margin-left/right`、`padding-left/right`、`border-left/right`、`scroll-margin/padding-left/right`、`border-top/bottom-left/right-radius`、独立属性 `left:` / `right:`、`text-align: left/right`、`float/clear: left/right` 以及 `drop-shadow(`。
2. **RTL 浮层坐标隔离与独立叠层 `#hud-fx-root`** *(Builder-check #2 工程决策)*：
   - 因 `index.html:16` 的 `#fx-root` 带 `aria-hidden="true"` 且 `z-index: 990` 高于 `.newspaper-backdrop`（`900`），`hud_fx.js` **不复用 `#fx-root`**，而在浏览器端首次初始化时在 `#modal-root` **之前**懒创建兄弟容器 `<div id="hud-fx-root">`（`position: fixed; inset: 0; z-index: 850; pointer-events: none; overflow: hidden;`、**无 `aria-hidden`**）。
   - `#hud-fx-root` 内部创建 `<div class="hud-fx-stage" dir="ltr">`，使用 `inset-inline-start: 0; inset-block-start: 0; transform: translate3d(x, y, 0)` 精确对齐 `getBoundingClientRect()` 物理视口坐标；内部 `.official-bubble`（`role="status" aria-live="polite"`）与 `.combat-float`（自身标 `aria-hidden="true"`）显式设置 `dir="${getDir(lang)}"`，彻底解决阿拉伯语 RTL 坐标翻转与读屏静默问题，且 `index.html` 保持零改动。
3. **13 语种全量一致（0 错误 0 警告）**：全部新增 UI 键同步写入 13 个 `js/i18n/locales/*/ui.js`，占位符 100% 对齐，通过 `node scripts/validate_i18n.mjs --stage m3`。长度上限：`uiMaxChars = 240`，非 CJK `max(36, ceil(zhLen * 6.0))`，CJK `max(36, ceil(zhLen * 1.8))`；零真实在世政要、零歧视、零 `种族灭绝`、零 `BANNED_CITY_RE` 单国地名。
4. **逻辑与文案严格解耦**：`js/**/*.js`（`js/i18n/locales/` 除外）零硬编码中文字符（`/[\u4E00-\u9FFF]/`）。
5. **单定时器 `interval` 契约**：`GameController.startLoop()` 保持仅创建 1 个 `setInterval(..., ms)`，`ms` 严格等于 `Math.max(40, Math.round(BASE_YEAR_INTERVAL_MS / speed))`（`2500 / 1250 / 625 / 313`）。
6. **无头 Node 安全降级**：所有新增与修改模块在无 `window` / `document` / `requestAnimationFrame` / `performance` / `getBoundingClientRect` / Canvas 2D 上下文或使用轻量 stub DOM 的测试中零抛错。
7. **减动效统一遵守**：`prefers-reduced-motion: reduce` 或 `body.reduced-motion` 开启时：数值瞬跳终值、跳过位移战斗浮字、禁用扫光与脉冲关键帧、官员泡泡直接显隐无弹跳。

---

## 4. 方案对比与选型（Approaches）

| 方案 | 核心做法 | 权衡 | 结论 |
| :--- | :--- | :--- | :--- |
| **方案 A** | 保留 `renderApp` 全量 `innerHTML` 重绘；挂载后回填旧值与旧条宽再过渡 | 改动小，但每次年跳仍重建主图、Canvas 与 Popover，闪烁明显，`8×` 回流重 | 放弃 |
| **方案 B** | 保留 `renderScreenHtml` 纯字符串契约；`screen === 'game'` 同局按 `data-*` 锚点局部刷新 + `hud_fx.js` 独立反馈层 + `world_map.js` 内嵌 Canvas 原地重绘 | 多约 200 行局部 patch，但 `.dq-bar__fill` 原生过渡复活、主图与地图 Canvas 零重建闪烁、5 按钮 Popover 展开态不被年跳打断、`8×` 性能最佳 | **已选定（用户确认 B）** |
| **方案 C** | 先做 HUD 补丁，下轮再重构局部 DOM 与中栏布局 | 需编写并废弃重复胶水代码，总成本更高 | 放弃 |

---

## 5. 中栏合并布局总览

```text
+-----------------------------------------------------------------------+
| [ 16:9 场景插画 (.scene-banner-stage) ]                               |
| [GDP $1.21T] [PPP $14.2K] [人口 1.26B] [寿命 72]  (.macro-pills)      |
| 2004年  █████████████░░░░░░░░░  1× · 54%          (.year-progress)    |
+-----------------------------------------------------------------------+
| [财政:端水] [外交:中立] [科技:Lv.0] [政体:议会] [秘密:无]             | <- 单行 5 按钮
|   (点击任一钮 -> 正下方悬浮 Popover 面板，零页面跳动，默认收起)       |
+-----------------------------------+-----------------------------------+
| 📜 百年国史卷轴 (50%)             | 🌐 百年世界史卷轴 (50%)           |
| [2004] [抉择] [经济·市场]         | [2004] [🇵🇱 波兰] [战争]           |
| 标题与正文全宽换行、起始端对齐    | 标题与正文全宽换行、起始端对齐    |
+-----------------------------------+-----------------------------------+
| [ 官媒 ]              [ 财经 ]              [ 八卦 ]                  | <- 全宽三方媒体
+-----------------------------------------------------------------------+
| 🌍 世界态势图 · 无疆域模糊热点 · 2004        [末日钟 15 · 存续193国] | <- 三方媒体正下方
| [ 实时 Canvas (约62%) + 图例 ]    [ 国力 / 繁荣 Top 15 (约38%) ]      |
+-----------------------------------------------------------------------+
```

---

## 6. 详细设计（Detailed Design）

### 6.1 模块划分

- **新增 `js/ui/policy_brief.js`**（纯逻辑、零 DOM）：官员精准映射 `resolvePolicyOfficialRole(slot, optionId)`；基于 `POLICY_SLOTS` / `REGIME_DEFS` / `POLICY_CAUSAL_EFFECTS` / `SYNERGY_RULES` / `FACTION_PAIRS` / `TECH_TRACKS` 生成政策、科技升级与瑞士黑金后果模型。
- **新增 `js/ui/hud_fx.js`**（浏览器动效与浮层管理，Node 安全降级）：管理 `#hud-fx-root`（`z-index: 850`），统一驱动 **年内进度条 `rAF`**、**原地逐位滚数**、**浮动战斗文字**、**无焦点官员发言泡泡**；按 `appEl` 用 `WeakMap` 隔离快照。
- **改造 `js/engine/world_sim.js`**：在 `createWorldState` 初始化 `world.worldLog = []`；在 `stepWorldYear` 中记录 `2026+` 全球重大局势事件（开战、和约、吞并、核打击、奇点夺取、岛国沉没、国家解体、末日钟跨 `50/75` 警戒线、核冬天开启）。
- **改造 `js/main.js`**：
  - 增加 monotonic `runToken`、`lastActionMeta` 与 `yearClock`（保持单 `setInterval` 契约）。
  - 在 `advanceOneYear()` 中收集 **4 个陪跑国** 当年重大事件（`bankruptcy`、`ultimatum`、`coup_reset`、`scandal_leak`、`secret_project_complete`、`regime_change`、阵亡、排名跳变 `>= 10`、奇点夺取）及 Era 1 `world_headline`，写入 `world.worldLog`（上限保留最近 `240` 条，避免无限膨胀；同时继续保留 `st.historyLog` 中的 `world_headline` 以兼容既有单测）。
  - `resolveEventChoice` / `submitReflection` 中若未暂停且未结束，先 `this.startLoop()` 再 `this._emitRender()`，保证 `vm.yearClock.running === true`。
- **改造 `js/ui/world_map.js`**：抽出可复用纯函数 `buildWorldMapPanelHtml(model, opts)`（供弹窗与中栏内嵌共用，保留 `openWorldMapModal` 原签名）与原地更新助手 `syncWorldMapPanel(panelEl, world, playerIso3, rankMode)`（保留 `<canvas>` 节点仅重绘像素与榜单）。
- **改造 `js/ui/render.js`**：
  - `.macro-pills` 下方加入 `.year-progress`。
  - 重构 `renderQuickPolicyStrip` 为**单行 5 按钮 + 悬浮 Popover 面板**，取消世界态势图入口按钮。
  - 重构 `.chronicle-panel` 为**左右 50/50 并排双卷轴**（国史 + 世界史）+ **全宽三方媒体栏**。
  - 在三方媒体栏正下方嵌入实时世界态势图 `.world-map-inline`。
  - `.synergy-strip` 纯展示层实时调用 `CAUSAL_GRAPH.evalSynergies(st)` *(Builder-check #4 工程决策)*。
  - 新增 `patchGameScreen(appEl, vm, actions)` 实现同局原地局部刷新。
- **改造 `css/main.css` & `css/dq-theme.css`**：纯逻辑 RTL CSS、双卷轴紧凑排版与换行规则、单行 5 按钮与 Popover 样式、内嵌态势图响应式栅格、进度条/泡泡/浮字/6 组扩展动画与减动效规则。

---

### 6.2 年内进度条与时钟同步

- **位置**：`.panel-card.scene-panel` 内 `.macro-pills` 正下方。
- **结构**：极紧凑元信息行（起始端 `barYear` 如 `2004年`，末端状态如 `1× · 54%` / `已暂停 · 54%` / `待批阅` / `快进中` / `终局`）+ `6px` 细长圆角轨道（移动端 `5px`），填充条沿 `inline-size` 推进（RTL 自动从右向左）。
- **单 `setInterval` 无缝同步**：
  - `GameController` 维护 `_yearBaseProgress`（`0..1`）、`_yearTickStartedAt`、`yearTickDurationMs`（支持注入 `options.nowFn`，默认 `performance.now()`，Node 回退 `Date.now()`）。
  - `startGame()` / `advanceOneYear()` / `experiencePeer()` / `exitExperience()` / `goHome()` 将 `_yearBaseProgress` 归 `0`；`advanceOneYear()` 若 `interval` 仍在运行，重置 `_yearTickStartedAt = now()`。
  - `stopLoop()` 在清除 `interval` 前固化当前视觉进度 `_yearBaseProgress = clamp(base + (1 - base) * clamp((now() - startedAt) / durationMs, 0, 0.99), 0, 0.99)`，暂停时**精确冻结不归零**。
  - `startLoop()` 仍只调度 1 个 `setInterval(..., fullMs)`（`2500 / 1250 / 625 / 313`），置 `_yearTickDurationMs = fullMs`、`_yearTickStartedAt = now()`；恢复或切速后进度从 `_yearBaseProgress` 平滑推进至 `100%`，并在到达 `100%` 瞬间触发 `tickYear()`（跨年轨道闪 `180ms` 金光）。
  - `switchPolicy()` / `upgradeTechTrack()` / `spendBlackMoney()` / `toggleAuto()` 不重启 `interval`，进度条丝滑无卡顿。
  - `stepToChoice()`（`40 ms/年`）显示斜纹脉冲态，避免 `25Hz` 频闪。

---

### 6.3 单行 5 按钮快捷国策与悬浮 Popover

- **严格单行 5 按钮**（`grid-template-columns: repeat(5, minmax(0, 1fr))`，`gap: 6px`；移除原卡片标题栏大占位与世界态势图入口按钮，整体压缩为一行紧凑控制栏）：
  1. `budgetFocus`（财政倾斜）：图标 + 简标题 + 当前选中政策简称
  2. `diploStance`（外交姿态）：图标 + 简标题 + 当前姿态简称（冷却中显琥珀色 `CD N` 微标）
  3. `tech`（科技赛道）：图标 + 简标题 + 已升级总等级（如 `Lv.3`，有可升级项时带小金点提示）
  4. `regimeTrack`（政体路线）：图标 + 简标题 + 当前政体简称（阵痛期显警告微标）
  5. `secretProject`（秘密工程）：图标 + 简标题 + 当前工程简称或 `45%` 进度微标
- **文字防溢出**：每个按钮采用双行极简排布（上行：图标 + 类目名；下行：当前值 `text-overflow: ellipsis; white-space: nowrap; overflow: hidden;`），`min-inline-size: 0`；超窄屏（`<= 560px`）启用 `overflow-x: auto` 横向不换行滚动或紧凑 `font-size: 0.7rem` 保持严格单行。
- **展开交互（悬浮 Popover）** *(默认提案)*：
  - 点击任一按钮时，在快捷国策栏正下方弹出 `position: absolute; inset-block-start: calc(100% + 6px); inset-inline: 0; z-index: 40;` 的 `.quick-policy-popover`（不推开下方双卷轴，**零页面跳动**）。
  - 面板内容：`budgetFocus` / `diploStance` / `regimeTrack` / `secretProject` 均展示**可悬停/聚焦快速芯片组**（`[data-quick-policy-slot]`，含 `PC` 消耗/冷却/阵痛标签与秘密工程进度条）；`tech` 展示 6 条科技赛道行（`[data-upgrade-tech]`）。
  - 全部 5 个面板保留在 DOM 中以 `hidden` 切换，**同局局部 patch 时保留当前展开的菜单键 `activePolicyMenu`**（年跳不关面板！）；点击同一按钮、点击面板外区域或按 `Escape` 收起。
  - 锁定/冷却/`PC` 不足的芯片使用 `aria-disabled="true"` + `.is-disabled` 类（保留鼠标悬停与聚焦事件以便触发官员预览泡泡；点击时拦截并播 `warn` 泡泡与轻抖）。
- **单测同步**：更新 `tests/i18n_and_ui_core.test.mjs:765-770`，验证单行 5 按钮（`data-policy-menu`）与 4 组 `data-quick-policy-slot`、双卷轴及内嵌态势图。

---

### 6.4 百年国史卷轴 & 百年世界史卷轴（50/50 并排）

#### 数据模型（`world.worldLog`）
`world.worldLog` 为纯可序列化对象数组（自动随 `cloneWorldSnapshot` / `restoreWorldSnapshot` 在陪跑国接管与返回时完整保留时间线，上限 `240` 条），统一结构：

| `kind` | 来源 | 关键字段 | 严重级样式 |
| :--- | :--- | :--- | :--- |
| `world_headline` | `pickYearlyEvents`（Era 1 全球历史头条） | `year, eventId, category, subtype` | `--headline` |
| `peer_bankruptcy` | 陪跑国 `historyLog` | `year, iso3, bankruptCount, isPeer: true` | `--warn` |
| `peer_coup` | 陪跑国 `historyLog` | `year, iso3, factionId, regime, isPeer: true` | `--warn` |
| `peer_ultimatum` | 陪跑国 `historyLog` | `year, iso3, factionId, isPeer: true` | `--warn` |
| `peer_scandal` | 陪跑国 `historyLog` | `year, iso3, ledgerCount, isPeer: true` | `--warn` |
| `peer_project` | 陪跑国 `historyLog` | `year, iso3, projectId, isPeer: true` | `--gold` |
| `peer_regime` | 陪跑国 `regimeChanges` | `year, iso3, from, to, isPeer: true` | `--info` |
| `peer_rank_jump` | 陪跑国年排名差 `>= 10` | `year, iso3, rankBefore, rankAfter, isPeer: true` | `--gold` / `--warn` |
| `peer_death` | 陪跑国阵亡（未与 `war_annex`/`war_nuke` 重复时） | `year, iso3, reason, isPeer: true` | `--crisis` |
| `war_start` | `stepWorldYear` 新开战 | `year, attacker, defender, involvesPeer` | `--warn` |
| `war_treaty` | `stepWorldYear` 战争和约 | `year, victor, loser, involvesPeer` | `--ambient` |
| `war_annex` | `stepWorldYear` 战争吞并 | `year, victor, loser, involvesPeer` | `--crisis` |
| `war_nuke` | `stepWorldYear` 核打击终结 | `year, victor, target, winter, involvesPeer` | `--crisis` |
| `singularity` | `tryAiSingularityRace` 或陪跑国夺取奇点 | `year, iso3, track, isPeer` | `--gold` |
| `nation_submerged` | `stepWorldYear` 岛国沉没 | `year, iso3, isPeer` | `--crisis` |
| `nation_dissolved` | `stepWorldYear` 国家解体 | `year, iso3, isPeer` | `--warn` |
| `global_alert` | 末日钟首次越过 `50` / `75` 或核冬天首次 `>= 20` | `year, alertKind, value` | `--crisis` |

- **双栏去重与降噪**：
  - 百年国史卷轴过滤掉 `kind === 'world_headline'`（仅展示本国事件、政策、科技、回旋镖、危机与反思）；
  - 百年世界史卷轴展示 `world.worldLog`，同时兜底并入仅存在于 `st.historyLog` 的 `world_headline`（按 `year + eventId` 去重，确保既有合成单测通过）；
  - 凡涉及 **4 个陪跑国** 的条目均附带精致小国旗（`18×13px`）与「陪跑」微标（高亮左/起始侧色条），让玩家一眼追到陪跑国命运；
  - 若 `2026+` 单年 AI 普通和约过多，涉及陪跑国/玩家/核爆/吞并/奇点的事件全部保留，普通 AI 局部开战/和约单年合计上限 3 条防止刷屏。
  - 若玩家主动接管陪跑国（`experiencePeer`），本国卷轴自然显示新国史，世界史卷轴显示该历史快照点的 `world.worldLog`。

#### 排版、对齐与换行规范（重点）
- **栅格**：`.chronicle-dual-grid` 使用 `display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); align-items: stretch;`。
  - 桌面 `> 960px`（中栏约 `850px`）：两栏严格 `50/50`（每栏约 `420px`，内宽约 `390px`），标题栏对齐（同 `min-block-size`、计数徽章 `tabular-nums` 贴末端）、滚动区等高（`block-size: 380px`）、各自独立 `.dq-scroll` 滚动且各自记录 `scrollTop`。
  - 窄屏 `<= 960px`：自动切换为 `grid-template-columns: minmax(0, 1fr)` 上下堆叠（滚动区 `max-block-size: 280px`）。
- **条目卡片重构（解决窄栏挤字与错位）**：
  - 由旧版“左侧年份宽列 + 右侧窄正文”改为 **「两段纵向紧凑排版」**：
    - **元信息顶行（`.chronicle-meta-row`）**：`display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px;`——依次放 `chronicle-year`（等宽 `tabular-nums`）、国旗 + 国家名（世界史条目）、事件类型标签、精简分类/子类型徽章；统一 `line-height: 1.25`。
    - **标题与正文（`.chronicle-body`）**：占满卡片 **100% 内宽**，`text-align: start;`、`line-height: 1.52;`、`font-size: 0.81rem;`（标题 `0.84rem` 加粗）、`overflow-wrap: break-word; word-break: normal; hyphens: auto;`（避免英文/德文/俄文单词被 `anywhere` 在任意字母处粗暴切断，仅对超长无空格 token 折行）、CJK 标点与数字用 `biDiNum` 隔离，阿拉伯语 `ar` 下自动右对齐。
    - **数值芯片行（`.chronicle-deltas`）**：紧凑 `flex-wrap: wrap; gap: 4px;`，芯片 `white-space: nowrap;` 避免把 `+3` 和指标名拆成两行。
    - **统一视觉基线**：左右卷轴使用一致的卡片内边距（`padding-block: 7px; padding-inline: 9px;`）、起始侧 `3px` 状态色条（`border-inline-start`）与 `border-radius`，空态文案居中对齐且等高。
- **三方媒体栏**：`.game-media-section` 位于 `.chronicle-dual-grid` **正下方**，跨满中栏 **100% 宽度**（维持 3 列并排，不被双卷轴压扁）。

---

### 6.5 内嵌实时世界态势图（三方媒体正下方）

- **落点**：用户明确确认——位于游戏主屏 `.game-col--center` 内、**`.game-media-section`（三方媒体）正下方**（作为独立 `<section class="panel-card world-map-inline" data-hud="world-map-inline">`）。
- **取消入口**：移除快捷国策中的 `data-action="open-world-map"` 按钮（同时保留 `world_map.js` 的 `openWorldMapModal` 与 `main.js` 的 `openWorldMapWithPause` 导出以兼容既有测试）。
- **内部布局**：
  - 紧凑顶栏：标题 + 无疆域说明 + 年份（滚动数字） + 紧凑末日钟进度条（含 `clock` 滚数与 `存续 N 国` 徽章）。
  - 主体栅格（`grid-template-columns: minmax(0, 1.55fr) minmax(240px, 1fr); gap: var(--space-2);`，约 `62% / 38%`；`<= 780px` 堆叠为单列）：
    - 起始侧：实时 `<canvas class="world-map-canvas" width="960" height="540">`（CSS `inline-size: 100%; aspect-ratio: 16 / 9;`）+ 5 色圆点图例行。
    - 末端侧：综合国力 / 人民繁荣切换 Tab + 玩家排名横幅 + 紧凑可滚动 `Top 15` 列表（高度与 Canvas 视觉对齐，保留玩家选中的 `worldMapRankMode`）。
- **原地重绘**：同局 `patchGameScreen` **不重建 `<canvas>` DOM**，仅调用 `syncWorldMapPanel()` 刷新末日钟条、玩家排名横幅、Top 15 行（含陪跑国与玩家高亮）并调用 `drawWorldMapCanvas()` 重绘热点；在 `stepToChoice(instant)` 中仅循环结束后绘制一次，在 `40 ms/年` 异步快进中每 2 年或停止时重绘以保持高帧率。

---

### 6.6 官员映射、政策后果口径与无焦点发言泡泡

#### 官员精准分派
- `budgetFocus`：`military` → `military`、`tech_gamble` → `tech`、其余 4 项 → `finance`。
- `diploStance`：全部 5 项 → `diplomacy`。
- `regimeTrack`：全部 6 项 → `interior`。
- `secretProject`：`nuke` → `military`、`none` → `interior`、其余 4 项奇观 → `tech`。
- 科技升级 → `tech`；瑞士黑金 / 安抚派系 → `broker`。

#### 统一数值展示口径 *(Builder-check #3 工程决策)*
- **立即代价与状态**：`pcCost`（含小国折扣，与 `sim.js:553-558` 100% 一致）；状态枚举 `current / ready / insufficient_pc / cooldown / era_locked / tech_locked / already_completed`。
- **年化指标效果**：统一展示**选项自身年化绝对值**（来自 `POLICY_CAUSAL_EFFECTS[slot][opt]`，键 `hud.per_year: '{delta}/年'`，如 `经济 +1.4/年`）。
- **政体特有项**：
  - `pcRecovery`：`hud.pc_recovery: 'PC 恢复 +{val}/年'`；
  - `treasuryEfficiency !== 1.0`：`hud.tax_efficiency: '税率效率 {pct}% ({delta}/年)'`（`delta = Math.round(ANNUAL_REVENUE_BASE * (eff - 1))`，如 `106% (+6/年)`、`92% (-8/年)`，与 `sim.js:816-820` 严格一致）；
  - `transitionPainDeltas`：统一展示 **3 年总量**（键 `hud.pain_summary: '阵痛 {years} 年共：{deltas}'`，如 `阵痛 3 年共：稳定 -5 · 经济 -3 · 国库 -4`，与 `REGIME_DEFS` 整数完全一致，避免 `-1.67/年` 小数碎片）。
- **福利生育率**：`budgetFocus === 'welfare'` 补充 `hud.birth_bonus: '生育率 +{val}‰'`（`+1.5`，对应 `sim.js:669`）。
- **派系目标倾向**：严格读取 `FACTION_PAIRS[].{leftDef,rightDef}.policyAffinities[slot][opt]`（不读未生效的 `REGIME_DEFS.factionAffinity`），按绝对值降序最多展示前 4 项（`↑`/`↑↑`、`↓`/`↓↓`）。
- **协同 / 反协同联动**：对比 `CAUSAL_GRAPH.evalSynergies(st)` 与浅拷贝假设态 `hypothetical`，展示 `gainedSynergies`（将触发，正绿/负红）与 `lostSynergies`（将解除）。
- **秘密工程提示**：工期 `durationYears`、切换清空当前 `secretProgress%` 警告、`nuke` 记入密账警告。

#### 触发机制与触屏二次确认 *(Builder-check #1 默认提案)*
- **鼠标 / 键盘（`pointerType !== 'touch'`）**：`pointerenter`（`80ms` 防抖）/ `focusin`（立即）展示 `preview` 泡泡，`pointerleave` / `focusout`（`140ms` 延迟）收起；点击立即执行并切为 `confirm`（`3800ms` 自动淡出，加粗显示对应选项讽刺官腔短评）或 `warn`（`2600ms` 自动淡出 + 按钮轻抖 + `PC` 格 `! PC` 浮字）。
- **触屏端（`pointerType === 'touch'`）**：屏蔽合成 `pointerenter` 闪烁；对可执行的政策/科技/黑金按钮实行 **「首点预览（进入 `.is-touch-armed` 待确认态 + 弹出官员预览泡泡与『再点一次确认』提示）→ 再点同一按钮确认执行」**，点击空白处、其他按钮或按 `Escape` 自动解除；对不可执行项（锁定/冷却/余额不足）首点直接弹 `warn` 泡泡。
- **锚定与退化**：
  - 桌面宽屏（`> 1120px` 且右栏对应 `.official-card[data-role]` 在视口内）：贴该官员卡片内联起始侧（LTR 靠左、RTL 靠右），小三角指向头像，给 `.official-card` 叠加 `.is-speaking` 高亮。
  - 窄屏（`<= 1120px`）或官员卡片滚出视口：退化为带 **3:4 迷你像素头像（`36×48px`）** 的悬浮泡泡，锚定在触发控件上方/下方安全区内。
  - `#modal-root` 存在打开的弹窗（报纸 / 反思 / 档案）时自动隐藏泡泡。

---

### 6.7 浮动战斗文字与原地逐位滚数

- **战斗浮字（挂 `#hud-fx-root > .hud-fx-stage[dir="ltr"]`）**：
  - 高对比描边胶囊（使用 `text-shadow` 与 `box-shadow`，**禁止 `drop-shadow(`**），`tabular-nums`，`pointer-events: none`，节点 `aria-hidden="true"`。
  - 极性：正向翠绿（`.is-pos`）、负向朱红（`.is-neg`）、主动消耗琥珀金红（`.is-cost`）；`debtRatio` / `bankruptCount` / `doomsdayClock` / `powerRank` / `prosperityRank` 采用“越低越好”反向极性。
  - 防重叠：同锚点 `350ms` 内垂直偏移 `±18px` + 水平交替 `±10px` + `70ms` 错峰；单帧最多 **10** 条，全局存活上限 **28** 条；仅对视口内可见且宽高 `> 0` 的锚点发射。
  - **弹窗帧处置** *(Builder-check #2 工程决策)*：`advanceOneYear()` 当帧触发报纸或反思弹窗（`vm.awaitChoice === true`）时，跳过该帧会被遮罩挡住的年跳浮字；待玩家在报纸上做出抉择关闭弹窗后，以**主动操作阈值**弹出清晰的抉择变化浮字。
  - **阈值矩阵**：
    - 主动操作（政策/科技/黑金/报纸抉择）：资源/8 指标/排名/派系/末日钟/债务 `|Δ| >= 1` 全显；`LE >= 1`，宏观 GDP/PPP/Pop 展示文本变化即显。
    - 年跳 `1×–2×`：资源/8 指标/排名/末日钟 `>= 1`；派系展开 `>= 2` / 折叠 `>= 3`；`LE >= 1`；宏观 `|Δ%| >= 2%`；债务 `>= 5%`。
    - 年跳 `4×`：资源/排名/末日钟 `>= 1`；指标 `>= 2`；派系 `>= 3 / >= 4`；宏观 `>= 4%`；债务 `>= 8%`。
    - 年跳 `8×`：资源/排名 `>= 3`；指标 `>= 4`；派系 `>= 6 / >= 8`；`LE >= 2`；宏观 `>= 6%`；债务 `>= 12%`；末日钟 `>= 2`。
    - `stepToChoice` / `reducedMotion` / 切局切语：静默。
- **原地逐位滚数**：
  - 覆盖顶栏（年份、双排名）、宏观条（`gdp/gdpPpp/pop/le`）、年内进度条年份、左侧资源/债务/密账/破产、8 项指标、4 对派系徽章与 8 项派系明细、末日钟、存续国数、秘密工程 `%`、6 条科技 `Lv`、双卷轴计数、百年格进度、陪跑国排名、民众情绪图例 `%`，以及终局结算页首次进入的摘要与 6 项评分。
  - 整数按整步单调增减（`|Δ| <= 6` 用近线性使个位数逐格清晰跳动，其余 `easeOutCubic`），中途新变化从**当前已显示中间值**接力；紧凑宏观数插值原始浮点后经 `formatCompactNumber()` 格式化，驱动最末显示位平滑跳动；滚动中挂 `.is-num-up` / `.is-num-down` 微高亮。
  - 自适应时长：主动操作 `240–420ms`；`1×` `260–480ms`；`2×` `200–320ms`；`4×` `150–210ms`；`8×` `110ms`；终局入场 `550ms`；`stepToChoice` / `reducedMotion` `0ms`。
  - 全部滚数与进度条共享 `hud_fx.js` 内**唯一 `rAF` 调度循环**。

---

### 6.8 游戏页轻量局部刷新 & 六组扩展动效

- **局部刷新条件**：`vm.screen === 'game'` 且存在 `.screen-game[data-run-key="${iso3}:${runToken}:${lang}:${dir}:${selfStack.length}"]` 且具备标准 DOM 方法时走 `patchGameScreen`；否则全量挂载并 `hudFx.reset()`。
- **原地更新范围**：顶栏、左侧资源/指标/`synergy-strip`（纯展示层实时调用 `CAUSAL_GRAPH.evalSynergies(st)`）、左侧派系、主图（仅 `src`/`eventId`/`stage` 变化时替换并重绑 `onerror`）、宏观条、年内进度条、单行 5 按钮与 Popover 内容（保留 `activePolicyMenu` 展开态）、**左右双卷轴**（新增 `<= 12` 条时仅顶部前置插入 `.is-new-entry` 并裁剪至 120 条，保持阅读中 `scrollTop`）、三方媒体（仅文案变更淡入）、**内嵌世界态势图**（保留 `<canvas>` 原地重绘，保留 Tab 状态）、右栏 6 官员（头像 `<img>` 永不重建，仅 `mood` 变化替换徽章弹跳）、10×10 民众格、陪跑国与百年 100 格。
- **事件委托**：首次挂载 `.screen-game` 时通过 `actionsRef` 单一委托绑定 `click`、`pointerenter/leave`、`focusin/out`、`keydown[Escape]` 与外部点击收起 Popover/触屏 armed 态，局部刷新仅更新 `actionsRef.current`。
- **六组扩展动效**：
  1. `.dq-bar__fill` 平滑过渡（`--hud-bar-ms` 随倍速自适应：`340 / 180 / 100ms`）；
  2. 排名上升绿弹/下降红抖、陪跑国排名轻闪与阵亡灰化、债务 `>= 100%` 脉冲、内嵌态势图末日钟抖动与 `>= 50` 呼吸边；
  3. 资源单元格染色短闪（`.flash-pos / .flash-neg / .flash-cost`）、派系 `< 30` 与通牒沙漏呼吸脉冲；
  4. 官员情绪徽章 `.is-mood-pop`、发言官员 `.is-speaking`、百年格新年份 `.is-year-ping`、民众格 `.is-cell-flash`；
  5. 双卷轴新条目 `.is-new-entry` 滑入高亮、三方媒体 `.is-media-swap` 淡入、协同条 `.is-synergy-pulse` 闪入；
  6. 科技升级 `Lv` 弹跳、终局结算页首次进入摘要/评分错峰滚入。

---

### 6.9 13 语种 UI 新增键清单

同步写入全部 13 个 `js/i18n/locales/*/ui.js`（约 **62** 个紧凑键，全部经 `validate_i18n --stage m3` 验证 0 errors / 0 warnings）：

1. **23 条政策官腔短评**（`policy.quip.<slot>.<option>`，`zh-CN` 12–22 字冷幽默讽刺体）+ **2 条关联短评**（`policy.quip.tech_upgrade`、`policy.quip.swiss_spend`）。
2. **年内进度条与气泡结构化标签**：
   `hud.year_progress_aria`、`hud.year_state_running`、`hud.year_state_paused`、`hud.year_state_waiting`、`hud.year_state_stepping`、`hud.year_state_ended`、`hud.bubble_preview`、`hud.bubble_active`、`hud.bubble_confirmed`、`hud.bubble_blocked`、`hud.touch_confirm_hint`（`再点一次确认执行`）、`hud.per_year`、`hud.pc_recovery`、`hud.tax_efficiency`（`{pct}% ({delta}/年)`）、`hud.birth_bonus`、`hud.pain_summary`（`阵痛 {years} 年共：{deltas}`）、`hud.project_duration`、`hud.project_reset_pct`、`hud.nuke_ledger_warn`、`hud.synergy_gain`、`hud.synergy_lose`、`hud.no_annual_delta`、`hud.reason_insufficient_pc`、`hud.reason_cooldown`、`hud.reason_era_locked`、`hud.reason_tech_locked`、`hud.reason_already_completed`、`hud.reason_insufficient_treasury`、`hud.reason_insufficient_tech`、`hud.reason_insufficient_swiss`、`hud.float_pc_short`、`hud.float_bankrupt`（资源符号 `PC` / `$` / `S$` 以带 `{val}` 模板或符号常量输出，避免触发 `maybeWarnUntranslated`）。
3. **单行 5 按钮与世界史卷轴标签**：
   `game.world_chronicle_group`（`百年世界史卷轴`）、`game.world_chronicle_empty`（`世界尚在静默运转，重大变局将实时载入此处。`）、`game.peer_tag`（`陪跑`）、`worldlog.war_start`、`worldlog.war_treaty`、`worldlog.war_annex`、`worldlog.war_nuke`、`worldlog.singularity`、`worldlog.submerged`、`worldlog.dissolved`、`worldlog.peer_bankrupt`、`worldlog.peer_coup`、`worldlog.peer_ultimatum`、`worldlog.peer_scandal`、`worldlog.peer_project`、`worldlog.peer_regime`、`worldlog.peer_rank_up`、`worldlog.peer_rank_down`、`worldlog.peer_death`、`worldlog.alert_doomsday`、`worldlog.alert_nuclear_winter`。

---

## 7. 我方代拟的默认决策清单（供审批核对）

1. **5 按钮快捷国策展开方式**：采用正下方悬浮 Popover（不推开双卷轴，保持严格单行），年跳不自动关闭。
2. **触屏端点击交互**：`pointerType === 'touch'` 采用「首点预览 + 再点确认」，点空白/`Escape` 取消。
3. **独立浮层 `#hud-fx-root`**：懒创建于 `#modal-root` 前（`z-index: 850`、保留 `aria-live="polite"`、不改 `index.html`）；弹窗触发帧跳过年跳浮字，抉择结算后播清晰浮字。
4. **预览数值口径**：政策显示选项自身年化绝对值；政体税率括号附年财政差额；过渡阵痛显示 3 年总量。
5. **左栏协同条实时同步**：纯展示层实时调用 `evalSynergies(st)`，不改变 `sim.js` 写入契约。
6. **世界史去重与降噪**：国史过滤 `world_headline` 至世界史；陪跑国事件带国旗与「陪跑」徽标全部保留；`2026+` 普通 AI 局部开战/和约单年上限 3 条；`world.worldLog` 保留最近 `240` 条。

---

## 8. 留给实施者的细节（Left to the Builder）

- 四套时代主题（`era-1/2/3/nuclear`）下进度条、Popover、气泡与战斗浮字的精确色值、阴影与缓动曲线。
- `patchGameScreen` 内部子函数拆分粒度与锚点命名细节。
- 13 语种 25 条讽刺官腔短评与 `worldlog.*` 的地道本土化润色（须严格通过合规与地名黑名单）。
- 浮字错峰像素常数与 `40 ms/年` 异步快进下地图重绘节流步长。

---

## 9. 验证与验收标准（Verification Plan）

1. **单元测试（`node --test --test-reporter=spec tests/*.test.mjs`，0 fail）**：
   - 新增 `tests/policy_brief.test.mjs`（23 选项官员映射、`pcCost` 与 `sim.switchPolicy` 一致、绝对年化、税率差额、3 年阵痛总量、`FACTION_PAIRS.policyAffinities`、协同增减、科技/黑金模型）。
   - 新增 `tests/hud_fx.test.mjs`（逐位滚数单调与接力、紧凑数滚数、战斗浮字阈值/反向极性/错峰/上限、弹窗帧静默、`#hud-fx-root` 叠层与 RTL `dir="ltr"` 舞台、触屏二次确认状态机、Node 无 DOM 安全）。
   - 更新 `tests/loop_controller.test.mjs`（`yearClock` 状态机与单 `setInterval` 契约、`runToken`、`world.worldLog` 生成/上限/陪跑国接管快照恢复）。
   - 更新 `tests/i18n_and_ui_core.test.mjs`（单行 5 按钮、双卷轴 50/50 渲染与 `world_headline` 去重、三方媒体下方内嵌态势图且无入口按钮、增量 patch 保留主图/官员头像/Canvas DOM 节点、纯逻辑 RTL CSS 0 违规、无硬编码中文）。
2. **数据与国际化校验**：
   - `node scripts/validate_i18n.mjs --stage m3`（13/13 语种 PASS，0 errors，0 warnings）。
   - `node scripts/validate_events.mjs --stage v6`（PASS）。
3. **真实无头 Chrome E2E 冒烟**：
   - 桌面 `1440×900`：年内进度条平滑推进/暂停冻结/续播无缝；单行 5 按钮严格一行且 Popover 零抖动；双卷轴 `50/50` 对齐换行整齐无溢字；三方媒体正下方世界态势图实时重绘且 Top 15 Tab 可切；悬停预览与切换确认泡泡、`-PC` 浮字、逐位滚数、`.dq-bar__fill` 过渡与失败抖动均正常。
   - 窄屏 `390×844`：触屏首点预览/再点确认、迷你头像泡泡、双卷轴与态势图堆叠且零横向溢出。
   - 阿拉伯语 RTL（`ar`）：进度条反向、双卷轴右对齐、浮字与泡泡视口内精确定位。
   - 减动效模式：滚数瞬跳、零位移浮字、控制台 0 报错 / 0 404。
