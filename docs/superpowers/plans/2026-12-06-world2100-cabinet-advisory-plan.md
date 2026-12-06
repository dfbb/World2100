# World 2100 · 自动暂停、全量国际化清理与内阁六卿建议系统实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为 World 2100 实现共享自动暂停锁（快捷国策/内阁建言/态势图）、13 语种残留英文全量清理与入口/动态语言包 `?v=` 防缓存，以及带三层自动目标推导、负面突变事前预警、2 游戏年头像震动与一键执行的内阁六卿建议系统。

**Architecture:** `GameController`（`js/main.js`）以 `_autoPauseReasons` `Set` 与 `_pausedBeforeAutoPause` 统一管理所有浮层暂停；i18n 层（`js/i18n/index.js`、`index.html`、`scripts/validate_i18n.mjs`）同步 `document.title`、追加 `LOCALE_BUNDLE_VERSION` 并固化防泄漏门禁；新增零 DOM 纯函数模块 `js/ui/cabinet_advisor.js` 复用 `sim.js`/`causal_graph.js`/`policy_brief.js` 完成轨迹预测、目标推导、互斥六卿建言与 2 年震动状态机，最后通过 `mood_view.js` + `render.js` + `hud_fx.js` + 纯逻辑 `css/main.css` 接入可交互 `.advisor-popover`。

**Tech Stack:** 原生 HTML5 + Vanilla JS (ES Modules)、纯逻辑 CSS（零构建、零运行时依赖）、Node.js 原生 `node --test`、无头 Chrome 157 CDP E2E。

**Spec:** [docs/superpowers/specs/2026-12-06-world2100-cabinet-advisory-design.md](../specs/2026-12-06-world2100-cabinet-advisory-design.md)（commit `d181dcb`）

## Global Constraints

- 严格 193 个联合国会员国、时间跨度 `2000–2100`、零在世真实政客、零歧视、零疆域争端、零「种族灭绝」字样、冷幽默讽刺史书体。
- 零构建步骤、零运行时外部依赖；**零模拟数值平衡改动**（不改 `sim.js`/`world_sim.js`/`causal_graph.js`/`factions.js`/`techs.js`/事件表规则与 `BASE_YEAR_INTERVAL_MS = 2500`，仅从 `sim.js` 导出既有纯函数 `hasSeaLevelSurvival`）。
- 运行时保持单一定时器（`js/main.js:507` `setInterval`，`2500/1250/625/313 ms`）；不破坏 `#hud-fx-root` `pointer-events: none` 穿透契约。
- `js/i18n/locales/` 之外零硬编码中文（`js/data/countries_193.js` 数据及 `js/i18n/index.js` 66 字元数据除外）。
- `css/*.css`（含注释原文及去注释）保持 **`0` 个物理 `left`/`right` 布局属性** 与 **`0` 个 `drop-shadow(`**。
- 全 13 语种（`zh-CN`, `en`, `zh-TW`, `es`, `pt`, `fr`, `ja`, `ko`, `de`, `hi`, `id`, `ar`, `ru`）100% 键对齐，`node scripts/validate_i18n.mjs --stage m3` 必须 `0 error, 0 warning`。
- `.screen-game` 增量 patch 必须保留既有 `<img>`（6 张官员立绘、场景大图）与态势图 `<canvas>` DOM 节点实例。
- 本地提交遵循 TDD 小步提交；未经用户明确确认与预览 diff/命令，**严禁 `git push`**。

## Review Focus

1. **多锁乱序释放与手动暂停保护**：`policy-popover`、`advisor-popover`、`world-map` 重叠持有并乱序（FIFO）释放，以及持有期间玩家点击 `pause()`，绝不能提前恢复或抹掉原始手动暂停（Task 1、Task 5 单测固化）。
2. **永久事件 flag 长局不锁死**：2020 年触发 `pandemic_active`、`sanctioned` 或破产写入 `imf_restructured` 后，推进到 2055 年（无论是否含 `historyLog` 记录）均不得锁死在危机目标或永久亮起外交红点（Task 3 单测固化）。
3. **打开浮层期间切语言竞态**：异步 `setLang()` 期间保持暂停、完成后渲染前静默释放，直接调用 `renderApp()` 重建时首帧 `vm` 同步更新且 `advisorShakeMap` 已读态按 `runBaseKey` 跨语言保留（Task 5 单测固化）。
4. **高进度奇观与脆弱稳定度安全阀**：`secretProgress >= 40` 时不轻率建议切换工程（除非 `crisis_fiscal_rescue`），`stability < 28` 时不轻率建议 3 年政体阵痛，低进度切换与政体切换均必须带显式风险徽章（Task 3、Task 5 单测固化）。
5. **残缺/异构状态防御**：`st` 缺省 `factions`/`historyLog`/`techLevels`，`flags` 为 `Array` / `Set` / 普通对象，或省略 `opts.world` 时，`estimateAnnualTrends` / `buildAllCabinetAdvice` 均不抛错且返回 6 卿合法 key（Task 3 单测固化）。

---

## File Structure

- `js/main.js` — 共享自动暂停锁（`acquireAutoPause`/`releaseAutoPause`/`clearAutoPauseReasons`）、`autoPaused` 视图字段、`openWorldMapWithPause` 复用、`bootstrapWorld2100` 回调与异步 `onLangChange` 释放顺序。
- `index.html` — CSS 与 `js/main.js` 入口 `?v=20261206a` 缓存戳。
- `js/i18n/index.js` — `LOCALE_BUNDLE_VERSION = '20261206a'`、动态 `import()` `?v=`、`applyDocumentLocale` 同步 `document.title`。
- `js/ui/poster.js`、`js/ui/newspaper.js` — 消除硬编码海报页眉与 `aria-label="media"`。
- `scripts/validate_i18n.mjs` — 区分大小写的驼峰标识符泄漏门禁、`zh-CN`/`zh-TW`/`fr`/`ar` 残留英文门禁。
- `js/i18n/locales/<code>/ui.js`（13 个文件）及 `js/i18n/locales/zh-TW/endings.js` — 清理既有英文残留，补齐基础新 key（Task 2）与全部 `advisor.*` key（Task 4）。
- `js/engine/sim.js` — 仅增加 1 词 `export` 导出 `hasSeaLevelSurvival`（`L632`）。
- `js/ui/cabinet_advisor.js`（新建）— 零 DOM 三层目标推导、全量确定性轨迹预测、六卿互斥建议与 2 游戏年震动状态机。
- `js/ui/mood_view.js` — `.official-card` 升级为合法 HTML5 `<button type="button">`（内部改为 `<span>`），支持 urgency/alert 属性、红点 `.official-alert-dot` 与 `.is-advisor-shaking`。
- `js/ui/hud_fx.js` — `resolveYearProgressStatusText` 支持 `yearClock.autoPaused`。
- `js/ui/render.js` — 档案页核状态与登记官译名、冷却 `CD` 译文键（Task 2）；快捷国策自动暂停/收起 + `×` 关闭键、确认气泡锚点回退、内阁目标徽章与 `.advisor-popover` 渲染/增量 patch/事件委托、2 年震动状态同步（Task 5）。
- `css/main.css` — 纯逻辑 RTL 样式：`<button>` `.official-card`、`.advisor-goal-pill`、`.official-alert-dot`、`@keyframes advisor-card-shake`（含 reduced-motion 静态描边降级）、桌面锚定 & `<1120px` 流内 `.advisor-popover`。
- `tests/loop_controller.test.mjs`、`tests/i18n_and_ui_core.test.mjs`、`tests/hud_fx.test.mjs`、`tests/cabinet_advisor.test.mjs`（新建）— 全量单测覆盖。

---

### Task 1: 共享自动暂停锁（`js/main.js`）

**Files:**
- Modify: `js/main.js:200-237` (constructor), `js/main.js:278-341` (`_getYearClock`/`getViewModel`), `js/main.js:343-446` (`goHome`/`openDossier`/`startGame`), `js/main.js:511-557` (`setSpeed`/`pause`/`resume`), `js/main.js:921-940` (`_enterEnd`), `js/main.js:1123-1155` (`stepToChoice`), `js/main.js:1295-1380` (`experiencePeer`/`exitExperience`), `js/main.js:1413-1428` (`openWorldMapWithPause`)
- Test: `tests/loop_controller.test.mjs`

**Interfaces:**
- Consumes: 既有 `GameController` 循环与 `stepToChoice` 状态字段（`this.paused`, `this.timer`, `this._stepTimerId`, `this._yearBaseProgress`, `this.awaitChoice`, `this.pendingEvent`, `this.pendingReflectYear`）。
- Produces:
  - `ctrl.acquireAutoPause(reason: string, opts?: { silent?: boolean }) => boolean`
  - `ctrl.releaseAutoPause(reason: string, opts?: { silent?: boolean }) => boolean`（**仅当本次调用实际将 `this.paused` 从 `true` 恢复为 `false` 时返回 `true`**）
  - `ctrl.clearAutoPauseReasons() => void`
  - `ctrl.getViewModel().autoPaused: boolean` 与 `ctrl.getViewModel().yearClock.autoPaused: boolean`（`this._autoPauseReasons.size > 0 && this._pausedBeforeAutoPause === false`）

- [ ] **Step 1: 在 `tests/loop_controller.test.mjs` 编写共享自动暂停锁失败测试**

覆盖 9 个断言组（使用文件既有假定时器与 `nowFn` 夹具）：
1. 运行中 `acquireAutoPause('policy-popover')` → `paused === true`、`autoPaused === true`、`timer === null`、`_yearBaseProgress > 0` 被保留；重复 acquire 幂等不增 `renderCount`；`releaseAutoPause('policy-popover')` 返回 `true` 并恢复 `paused === false`、`autoPaused === false`、单一定时器重启。
2. 已手动暂停时 `acquireAutoPause('policy-popover')` → `autoPaused === false`；若正在暂停态 `stepToChoice()` 则清除 `_stepTimerId`；`releaseAutoPause('policy-popover')` 返回 `false` 且保持 `paused === true`、0 个定时器。
3. **重叠多锁 FIFO 乱序释放**：运行中依次 acquire `'policy-popover'`、`'advisor-popover'`、`'world-map'`；释放 `'policy-popover'` 返回 `false`（仍暂停）；释放 `'world-map'` 返回 `false`（仍暂停）；释放 `'advisor-popover'` 返回 `true` 并恢复运行。
4. 持有锁期间调用 `ctrl.pause()` → `_pausedBeforeAutoPause` 翻为 `true`、`autoPaused === false`；随后释放全部锁返回 `false`，保持手动暂停。
5. 持有锁期间调用 `ctrl.resume()` 或 `ctrl.setSpeed(2)` → 清空全部锁并立即运行；后续 `releaseAutoPause` 返回 `false` 且无副作用。
6. **自动暂停态调用 `stepToChoice()`**：运行中 acquire `'policy-popover'`（`paused === true, autoPaused === true`）→ 调 `stepToChoice()` → 先恢复 `this.paused = false` 再清锁 → 触发事件后调 `resolveEventChoice(...)` 自动重启循环（对照：手动暂停态 acquire 后调 `stepToChoice()` 仍维持 `paused === true`）。
7. `awaitChoice === true` 且原本 `paused === false` 时 acquire + release → 恢复 `paused === false` 但 `startLoop()` 不启动定时器；待 `resolveEventChoice` 时正常启动。
8. 6 个生命周期转换（`goHome` / `openDossier` / `startGame` / `_enterEnd` / `experiencePeer` / `exitExperience`）均清空 `_autoPauseReasons` 与 `_pausedBeforeAutoPause`。
9. `openWorldMapWithPause` 走 `acquireAutoPause('world-map')` / `releaseAutoPause('world-map')`（含与 `'policy-popover'` 重叠不早恢复，及无该方法 stub `ctrl` 的 duck-type 兜底）；`{ silent: true }` 不触发 `_onRender`。

- [ ] **Step 2: 运行测试确认失败**

Run: `node --test tests/loop_controller.test.mjs`
Expected: FAIL（`ctrl.acquireAutoPause is not a function`）

- [ ] **Step 3: 在 `js/main.js` 实现共享自动暂停锁与 `openWorldMapWithPause` 迁移**

按 Spec §5.1 精确实现：
- `constructor` 初始化 `this._autoPauseReasons = new Set();` 与 `this._pausedBeforeAutoPause = null;`。
- 实现 `clearAutoPauseReasons()`、`acquireAutoPause(reason, { silent = false } = {})`、`releaseAutoPause(reason, { silent = false } = {})`。
- `pause()` 在 `_autoPauseReasons.size > 0` 时置 `this._pausedBeforeAutoPause = true`；`resume()` 与 `setSpeed()` 调用 `this.clearAutoPauseReasons()`；`stepToChoice()` 在非 cancel 分支且 `_autoPauseReasons.size > 0` 时先 `this.paused = Boolean(this._pausedBeforeAutoPause)` 再 `this.clearAutoPauseReasons()`。
- `_getYearClock()` 与 `getViewModel()` 暴露 `autoPaused`。
- `goHome`、`openDossier`、`startGame`、`_enterEnd`、`experiencePeer`、`exitExperience` 均调用 `this.clearAutoPauseReasons()`。
- `openWorldMapWithPause` 优先调用 `ctrl.acquireAutoPause('world-map')` / `ctrl.releaseAutoPause('world-map')`，保留 duck-type 兼容分支。

- [ ] **Step 4: 运行测试确认通过**

Run: `node --test tests/loop_controller.test.mjs`
Expected: PASS（含全部既有测试与新增自动暂停锁测试）

- [ ] **Step 5: 提交 Task 1**

```bash
git add js/main.js tests/loop_controller.test.mjs
git commit -m "feat(loop): add shared auto-pause reason lock to GameController"
```

---

### Task 2: 核心 i18n 清理、缓存防脏与防回退门禁

**Files:**
- Modify: `index.html:43-51`
- Modify: `js/i18n/index.js:232-244`, `js/i18n/index.js:284-294`
- Modify: `js/ui/render.js:84-90`, `js/ui/render.js:405-410`, `js/ui/render.js:448`, `js/ui/render.js:654`, `js/ui/render.js:1956`, `js/ui/render.js:2812`
- Modify: `js/ui/poster.js:604`
- Modify: `js/ui/newspaper.js:272`
- Modify: `js/i18n/locales/<code>/ui.js`（全部 13 语种）
- Modify: `js/i18n/locales/zh-TW/endings.js`（`immortal_aristocracy.title`）
- Modify: `scripts/validate_i18n.mjs`（`validateUiSection` / `validateEndingsSection` / `validateReviewSection` 增补门禁）
- Test: `tests/i18n_and_ui_core.test.mjs`

**Interfaces:**
- Produces:
  - `export const LOCALE_BUNDLE_VERSION = '20261206a'`（`js/i18n/index.js`）
  - 13 语种新增 11 个基础 UI key：
    - `game.year_auto_paused`（含 `{pct}`，如 `zh-CN`: `'决策暂停 · {pct}%'`，`en`: `'Auto-Paused · {pct}%'`）
    - `game.quick_cd_badge`（含 `{years}`，如 `zh-CN`: `'冷{years}年'`，`en`: `'CD {years}'`）
    - `dossier.nuke_status.none` / `dossier.nuke_status.declared` / `dossier.nuke_status.undeclared`
    - `dossier.registrar.0` .. `dossier.registrar.4`（5 个虚构登记官人名的本土译写，零在世政客）
    - `poster.kicker`（如 `zh-CN`: `'World 2100 · 百年国史档案馆'`，`en`: `'WORLD 2100 · CENTURY ARCHIVE'`）

- [ ] **Step 1: 在 `tests/i18n_and_ui_core.test.mjs` 编写 i18n 清理与防泄漏失败测试**

断言：
1. `LOCALE_BUNDLE_VERSION` 为非空字符串，动态切换 `zh-CN` / `en` / `ar` 正常加载且同步 `document.title === t('ui.app_title')`（使用 mock `document`）。
2. `zh-CN` 档案页渲染 `CHN` 不含裸 `declared`/`undeclared` 及 `Lin Mo`..`Sofia Morales`，终局页观察员亦本地化。
3. `zh-CN` 快捷国策外交冷却徽章（`diploCooldownUntil = year + 2`）不含裸 `'CD '`；`newspaper.js` 渲染媒体区 `aria-label` 不等于 `'media'`；`js/ui/poster.js` 源码不含硬编码 `'WORLD 2100 · CENTURY ARCHIVE'`。
4. 全 13 语种 `ui.js`/`review.js`/`endings.js` 去 `{var}` 后零小写开头驼峰内部标识符（严格区分大小写：禁止 `secretLedger`、`nukeStatus`、`budgetFocus`、`diploStance`、`regimeTrack`、`secretProject`、`powerScore`、`prosperityScore` 等；放行英文 PascalCase `PowerScore`/`ProsperityScore`）。
5. `zh-CN`/`zh-TW` 不含 `EXTRA`、`Era I`、`(Power)`、`(Prosperity)`、`Club`；`pt` 不含 `PowerScore`/`ProsperityScore`；`fr` 不含 `GDP`/`PPP`/`vs 2000`；`ar` 不含 `R&D`；`ja`/`ko` `newspaper.extra_badge` 不含 `EXTRA`。

- [ ] **Step 2: 运行测试确认失败**

Run: `node --test tests/i18n_and_ui_core.test.mjs`
Expected: FAIL（`document.title` 未同步、`declared` 裸输出、`secretLedger` 泄漏等）

- [ ] **Step 3: 实施代码层 6 处修复与缓存防脏**

- `js/i18n/index.js`：导出 `LOCALE_BUNDLE_VERSION = '20261206a'`；`importOptionalLocale` 改为 ``import(`./locales/${langCode}/${pathSuffix}.js?v=${LOCALE_BUNDLE_VERSION}`)``；`applyDocumentLocale(meta)` 在可写时同步 `document.title = t('ui.app_title')`（仅当 `title && title !== 'ui.app_title'`）。
- `index.html:43-51`：3 个 `<link rel="stylesheet">` 与 `js/main.js` 追加 `?v=20261206a`。
- `js/ui/render.js`：
  - 移除硬编码 `REGISTRARS` 英文数组，改为 `const REGISTRAR_COUNT = 5;` 并使用 `t(\`dossier.registrar.${idx}\`)`（`L407`, `L1956`）；
  - `L448` 改为 `t('dossier.nukes_yes', { status: t(\`dossier.nuke_status.${c.init2000.nukeStatus || 'none'}\`) })`；
  - `L654` & `L2812` 改为 `t('game.quick_cd_badge', { years: cdYears })`。
- `js/ui/poster.js:604`：改为 `const kickerText = isolateRtlText(t('poster.kicker'), isRtl);`。
- `js/ui/newspaper.js:272`：改为 `aria-label="${escapeHtml(t('game.media_strip_title'))}"`。

- [ ] **Step 4: 清理 13 语种既有残留并补齐 11 个基础 UI key**

按 Spec §6.2 精确更新（全 13 语种补齐 `Interfaces` 所列 11 个 key）：
- `zh-CN` & `zh-TW` `ui.js`：`world.tab_power` / `world.tab_prosperity` 去括号英文、`dossier.hook_template` 改 `第一时代`/`第一時代`、`newspaper.extra_badge` 改 `特大号外`/`特大號外`。
- `zh-TW/endings.js`：`immortal_aristocracy.title` 改 `永生不老長生俱樂部`。
- `ja` & `ko` `ui.js`：`newspaper.extra_badge` 改 `緊急号外` / `긴급 호외`。
- `pt/ui.js`：`world.tab_power` → `Índice de Poder (Geral)`，`world.tab_prosperity` → `Prosperidade (Per Capita)`。
- `en`, `es`, `hi` `ui.js`：`game.swiss_action_desc` 去除 `secretLedger`（改为自然语言 `secret ledger` / `libro secreto` / `गुप्त बही`）。
- `fr/ui.js`：`metric.gdp`、`metric.gdpPpp`、`end.era_stamps_count`、`end.rank_tab.gdp`、`end.col.gdp` 中 `GDP`/`PPP` 改 `PIB`/`PPA`；`end.col.delta` 与 `world.player_rank_delta`（`L400`）中 `vs 2000` 改 `Δ 2000`（保留法语原生 `Archive`/`Continent`）。
- `ar/ui.js`：`policy.budgetFocus.tech_gamble`、`game.tech_upgrade`、`game.tech_tag` 中 `R&D` 改 `البحث والتطوير`。

- [ ] **Step 5: 在 `scripts/validate_i18n.mjs` 固化防回退门禁**

增加严格区分大小写的内部驼峰标识符检测（对 `ui.js`/`review.js`/`endings.js` 去掉 `{...}` 后扫描 `\b(?:secretLedger|nukeStatus|budgetFocus|diploStance|regimeTrack|secretProject|powerScore|prosperityScore)\b` 及通用 `\b[a-z]+[A-Z][A-Za-z0-9]*\b` 白名单外词项，如 `mRNA`/`DeFi`/`Web3`/`SaaS`/`iOS`/`WiFi`/`AfCFTA`/`kWh`/`MWh`/`TWh` 若出现于文案则放行）及 §6.5 #2/#5 的语种残留检查。

- [ ] **Step 6: 运行测试与 `validate_i18n` 确认全绿**

Run: `node --test tests/i18n_and_ui_core.test.mjs tests/poster_and_media.test.mjs 2>/dev/null || node --test tests/i18n_and_ui_core.test.mjs` 且 `node scripts/validate_i18n.mjs --stage m3`
Expected: 单测全 PASS；`validate_i18n` 13/13 语种 `0 error, 0 warning`（`708` UI keys）。

- [ ] **Step 7: 提交 Task 2**

```bash
git add index.html js/i18n/index.js js/ui/render.js js/ui/poster.js js/ui/newspaper.js js/i18n/locales scripts/validate_i18n.mjs tests/i18n_and_ui_core.test.mjs
git commit -m "fix(i18n): eliminate residual English leaks, sync title, add cache-bust and validator guards"
```

---

### Task 3: 零 DOM 内阁六卿建议引擎（`js/ui/cabinet_advisor.js`）

**Files:**
- Modify: `js/engine/sim.js:632`（仅 `function hasSeaLevelSurvival` → `export function hasSeaLevelSurvival`）
- Create: `js/ui/cabinet_advisor.js`
- Create: `tests/cabinet_advisor.test.mjs`

**Interfaces:**
- Consumes:
  - `js/engine/sim.js`: `ANNUAL_REVENUE_BASE`, `DEBT_BANKRUPTCY_RATIO`, `DEBT_BANKRUPTCY_STREAK`, `LIBERTY_REDLINE`, `METRIC_KEYS`, `computeScandalLeakProb`, `hasSeaLevelSurvival`, `getPendingInertiaHints`
  - `js/data/factions.js`: `POLICY_SLOTS`, `REGIME_DEFS`, `FACTION_IDS`, `SMALL_NATION_POP_THRESHOLD`, `FACTION_ULTIMATUM_THRESHOLD`
  - `js/data/techs.js`: `TECH_TRACKS`, `TECH_TRACK_IDS`, `SINGULARITY_WONDERS`
  - `js/data/causal_graph.js`: `compileCausalGraph`
  - `js/data/countries_193.js`: `COUNTRIES_BY_ISO3`
  - `js/ui/policy_brief.js`: `buildPolicyBriefModel`, `buildTechBriefModel`, `buildSwissBriefModel`
- Produces (`js/ui/cabinet_advisor.js`):
  - `export const ADVISOR_ROLES = Object.freeze(['finance', 'military', 'tech', 'diplomacy', 'interior', 'broker'])`
  - `export const ADVISOR_I18N_KEYS`（frozen array/set 列出本模块可能发出的全部 `advisor.*` 键，供 Task 4 与单测自动核对 100% 覆盖！）
  - `export function estimateAnnualTrends(st, worldCtx = {})` → `{ deltas: Record<string, number>, netFiscal: number, bureaucracyDrag: number, activeSynergies: Array<{ id: string, positive: boolean }>, inertiaHints: object }`
  - `export function detectCabinetAlerts(st, worldCtx = {}, countryMeta = null, opts = {})` → `{ byRole: Record<role, CabinetAlert|null>, allAlerts: CabinetAlert[] }`，每条 `CabinetAlert`: `{ role, alertKey, goalId, layer: 'crisis'|'warning', severity: number, diagnosisKey: string, diagnosisParams: object, metricChip: { metricKey: string, val: number|string, cliff: number|string, margin: number|string } | null }`
  - `export function inferNationalGoal(st, worldCtx = {}, countryMeta = null, opts = {})` → `{ goalId: string, layer: 'crisis'|'warning'|'baseline', baselineGoalId: string, primaryAlert: CabinetAlert|null, alerts: CabinetAlert[] }`
  - `export function buildMinisterAdvice(st, worldCtx = {}, role, opts = {})` → `{ role, goal, urgency: 'urgent'|'advisory'|'steady', alert, domainKey, diagnosisKey, diagnosisParams, metricChip, recommendations: AdviceAction[], holdKey: string|null, holdParams: object }`
    - `AdviceAction`: `{ kind: 'policy'|'tech'|'swiss', slot?: string, optionId?: string, trackId?: string, factionId?: string|null, amount?: number, executable: boolean, briefModel: object, warnings: Array<{ kind: 'reset_secret'|'regime_pain'|'scandal_risk'|'nuke_ledger', pct?: number, years?: number }> }`（`recommendations.length <= 2`）
  - `export function buildAllCabinetAdvice(st, worldCtx = {}, opts = {})` → `{ goal, byRole: Record<role, MinisterAdvice> }`
  - `export function syncAdvisorShakeState(shakeMap, adviceByRole, currentYear)` → `Record<role, boolean>`
  - `export function acknowledgeAdvisorShake(shakeMap, role)` → `boolean`

- [ ] **Step 1: 新建 `tests/cabinet_advisor.test.mjs` 编写失败测试**

覆盖以下全部核心与 Review Focus 断言：
1. **193 国 2000 年全覆盖**：遍历 `COUNTRIES_193`，`buildAllCabinetAdvice` 无异常，每国命中 6 个有效基线之一（分布之和 === 193，`base_great_power:21, base_island_haven:58, base_prosperity_hub:17, base_resource_transition:31, base_developing_catchup:46, base_balanced_rise:20`），Era II+ 高科富国且奇点未占满时命中 `base_singularity_sprint`。
2. **2000 年零误报震动校准**：`USA`, `JPN`, `FRA`, `BRA`, `IND`, `DEU`, `CHE`, `TUV` 在 2000 年 6 卿 `urgency !== 'urgent'`（0 误报）；`CHN` 命中 `interior:liberty_redline`；`AFG` 命中 `interior:stability_critical`。
3. **`estimateAnnualTrends` 全量确定性扣减对齐**：验证 `BRA`（rank 6）`netFiscal ≈ -0.97`、`IND`（rank 4）`netFiscal ≈ -4.88`、`USA`（rank 1）`netFiscal ≈ +0.28`；验证 `nuclearWinter`、`liberty < 25`（含 `lowLibertyStreak >= 1`）、`happiness > 75`/`rank1Streak >= 3`、`regimePainYearsRemaining > 0` 扣减均与 `sim.js` 一致。
4. **永久 flag 防锁死**：`pandemic_active` 在 2021 年触发危机，到 2026/2055 年自动失效（含带/不带 `historyLog` 两种夹具）；`sanctioned` 在 6 年窗内触发 `diplomacy:sanctioned`，超时自动失效；`imf_restructured` 永不触发 `crisis_fiscal_rescue`。
5. **只读战争派生**：`_world_war_active` 或 `world.nations[iso3].atWarWith` 触发 `crisis_war_defense` 与 `military:war_active`；`world.nations` 中 12 个交战国触发 `globalWorldWar`。
6. **六卿严格互斥主动作池**：对典型危机态与基线态断言任意两卿 `recommendations` 不产生相同 `(kind, slot, optionId, trackId, factionId)` 动作（常规与 `guns_over_butter_crash` 下均成立）。
7. **安全阀与诚实受阻状态**：`secretProgress = 65` 非破产态不建议切走 `secretProject`；`secretProgress = 25` 若建议切换必含 `reset_secret` 警告；`stability = 22` 且无自由红线/政体分裂时 `interior` 推 `welfare` 而非 `regimeTrack`；任何 `regimeTrack` 必含 `regime_pain` 警告；`broker` 在 `leakProb >= 0.30` 且无通牒时返回 `recommendations: []` + `holdKey`；`pc = 0` 时返回 `executable: false` + 真实 `briefModel.status === 'insufficient_pc'`；`current`/`already_completed`/`max` 绝不出现在 `recommendations`。
8. **2 游戏年震动状态机**：新 `alertKey` 在 `Y` 年与 `Y+1` 年返回 `true`，`Y+2` 年返回 `false`；点击 `acknowledgeAdvisorShake` 当年立刻返回 `false`；`alertKey` 升级（如 `broker:faction_cliff:workers` → `broker:ultimatum:workers`）重新开启 2 年震动；警报解除后 `delete shakeMap[role]` 且再次出现时重新震动；年份回退时重置 `startYear`。
9. **残缺/异构状态防御**：`st` 缺省 `factions`/`historyLog`/`techLevels`，`flags` 分别传 `Array`、`Set`、`{}`，`world` 传 `null` 均不抛错。

- [ ] **Step 2: 运行测试确认失败**

Run: `node --test tests/cabinet_advisor.test.mjs`
Expected: FAIL（`Cannot find module '../js/ui/cabinet_advisor.js'`）

- [ ] **Step 3: 导出 `hasSeaLevelSurvival` 并实现 `js/ui/cabinet_advisor.js`**

- `js/engine/sim.js:632`：`function hasSeaLevelSurvival(st)` → `export function hasSeaLevelSurvival(st)`（零行为改动）。
- `js/ui/cabinet_advisor.js` 按 Spec §7.1–§7.4 精确实现所有导出函数与 `ADVISOR_I18N_KEYS` 清单（复用 `hasEntry` 同时支持 `Set`/`Array`/plain object）。
- 完整锁定每条 `alertKey` 对应的 `advisor.diag.<role>.<id>`、基线诊断 `advisor.base.<role>.<id>` 与维持文案 `advisor.hold.<role>`（及 `advisor.hold.broker_restraint` / `advisor.hold.military_overstretch`），确保零动态拼接拼写漂移。

- [ ] **Step 4: 运行测试确认通过**

Run: `node --test tests/cabinet_advisor.test.mjs tests/sim.test.mjs`
Expected: PASS（0 fail）

- [ ] **Step 5: 提交 Task 3**

```bash
git add js/engine/sim.js js/ui/cabinet_advisor.js tests/cabinet_advisor.test.mjs
git commit -m "feat(advisor): add pure zero-DOM six-minister advisory and shake engine"
```

---

### Task 4: 内阁六卿建议 13 语种文案包

**Files:**
- Modify: `js/i18n/locales/<code>/ui.js`（全部 13 语种：`en`, `zh-CN`, `zh-TW`, `es`, `pt`, `fr`, `ja`, `ko`, `de`, `hi`, `id`, `ar`, `ru`）
- Modify: `tests/cabinet_advisor.test.mjs`（新增全 13 语种 `ADVISOR_I18N_KEYS` 覆盖与插值占位符零遗漏断言）

**Interfaces:**
- Consumes: Task 3 导出的 `ADVISOR_I18N_KEYS`（精确键集与占位符变量名），以及既有已译 13 语种 key（`ui.close`, `official.*`, `metric.*`, `policy.*`, `tech.track.*`, `faction.*`, `synergy.*`, `hud.per_year`, `hud.pain_summary`, `hud.project_reset_pct`, `hud.nuke_ledger_warn`, `hud.synergy_gain`, `hud.synergy_lose`, `hud.reason_*`）。
- Produces: 全 13 语种完整的 `advisor.*` 文案（冷幽默讽刺史书体、零禁用城市名、零在世政客、零驼峰标识符泄漏、`zh-CN`/`zh-TW`/`ar`/`fr` 符合 Task 2 门禁），包含：
  - 目标与层级：`advisor.goal_label`, `advisor.baseline_label`, `advisor.layer.{crisis,warning,baseline}`, 7 个 `advisor.goal.base_*`, 6 个 `advisor.goal.crisis_*`, 10 个 `advisor.goal.warn_*`
  - 六卿领域：`advisor.domain.{finance,military,tech,diplomacy,interior,broker}`
  - 全部 `advisor.diag.*` / `advisor.base.*` / `advisor.hold.*`（与 `ADVISOR_I18N_KEYS` 1:1 对齐）
  - 浮层 UI 标签：`advisor.panel_aria`, `advisor.card_hint`, `advisor.urgency.{urgent,advisory,steady}`, `advisor.rec_badge`, `advisor.rec_alt`, `advisor.exec_policy`, `advisor.exec_tech`, `advisor.exec_swiss_faction`, `advisor.exec_swiss_auto`, `advisor.warn_scandal_prob`, `advisor.margin_chip`, `advisor.goal_pill_crisis`, `advisor.goal_pill_baseline`

- [ ] **Step 1: 在 `tests/cabinet_advisor.test.mjs` 追加 `ADVISOR_I18N_KEYS` 13 语种完整性失败测试**

断言：对 `SUPPORTED_LANGS` 全部 13 个 `ui.js`，`ADVISOR_I18N_KEYS` 中每个键均存在且非空，占位符集合与 `en` 完全一致；且运行 `buildAllCabinetAdvice` 遍历危机/预警/基线夹具时，发出的所有 `goalId`、`domainKey`、`diagnosisKey`、`holdKey` 均在 `ADVISOR_I18N_KEYS` 内且 `t(key, params)` 不残留 `{var}`。

- [ ] **Step 2: 运行测试确认失败**

Run: `node --test tests/cabinet_advisor.test.mjs`
Expected: FAIL（缺失 `advisor.*` keys）

- [ ] **Step 3: 编写 `en` 与 `zh-CN` 基准 `advisor.*` 文案，随后分批翻译写入其余 11 语种**

保持冷幽默讽刺史书体与紧凑字长（移动端 `390px` 下目标徽章与按钮不撑爆换行）；注意 `ar` 不用 `R&D`、`fr` 不用 `GDP`/`vs 2000`、`zh-TW` 不用 `Club`/`EXTRA`。为避免单轮超长输出，按 2–3 批（`en`+`zh-CN`+`zh-TW` → `ja`+`ko`+`ru`+`ar`+`hi` → `es`+`pt`+`fr`+`de`+`id`）原子写入。

- [ ] **Step 4: 运行全 13 语种校验与单测**

Run: `node scripts/validate_i18n.mjs --stage m3 && node --test tests/cabinet_advisor.test.mjs`
Expected: `validate_i18n` 13/13 语种 `0 error, 0 warning`；`cabinet_advisor.test.mjs` 全 PASS。

- [ ] **Step 5: 提交 Task 4**

```bash
git add js/i18n/locales tests/cabinet_advisor.test.mjs
git commit -m "feat(i18n): add 13-locale copy for six-minister cabinet advisory system"
```

---

### Task 5: 交互 UI 集成、2 年头像震动与纯逻辑 RTL 样式

**Files:**
- Modify: `js/ui/mood_view.js:75-102`, `js/ui/mood_view.js:170-192`
- Modify: `js/ui/hud_fx.js:761-768`
- Modify: `js/ui/render.js:483-500`, `js/ui/render.js:615-621`, `js/ui/render.js:697-700`, `js/ui/render.js:1499-1504`, `js/ui/render.js:1630-1636`, `js/ui/render.js:2247-2265`, `js/ui/render.js:2335-2375`, `js/ui/render.js:2497-2665`, `js/ui/render.js:2915-2965`, `js/ui/render.js:3013-3060`, `js/ui/render.js:3296-3336`
- Modify: `js/main.js:1463-1515`（`bootstrapWorld2100` 注入 `onAutoPauseAcquire` / `onAutoPauseRelease` 及异步 `onLangChange` 释放顺序）
- Modify: `css/main.css`（`.official-card` button 重置、`.quick-popover-close`、`.advisor-goal-pill`、`.official-alert-dot`、`@keyframes advisor-card-shake` + reduced-motion 降级、`.advisor-popover` 桌面逻辑定位 + `<=1120px` 流内降级）
- Test: `tests/i18n_and_ui_core.test.mjs`, `tests/hud_fx.test.mjs`

**Interfaces:**
- Consumes:
  - Task 1: `actions.onAutoPauseAcquire(reason, opts)`, `actions.onAutoPauseRelease(reason, opts) => boolean`, `vm.autoPaused`, `vm.yearClock.autoPaused`
  - Task 2 & Task 4: `game.year_auto_paused`, `ui.close`, 全部 `advisor.*` 与 `hud.*` 复用 key
  - Task 3: `buildAllCabinetAdvice`, `syncAdvisorShakeState`, `acknowledgeAdvisorShake`, `ADVISOR_ROLES`
- Produces:
  - 可点击 `<button type="button" class="official-card" data-role="..." data-advisor-role="..." data-advisor-urgency="urgent|advisory|steady" aria-expanded="false" aria-controls="cabinet-advisor-popover">`（内部 `<span>`，保留 `.official-portrait-img` 实例）
  - 快捷国策浮层标题栏关闭键 `[data-action="close-policy-popover"]`
  - `.advisor-goal-pill[data-hud="advisor-goal-pill"]`（显示自动推导目标与长期基线）
  - `#cabinet-advisor-popover.advisor-popover[data-hud="advisor-popover"]` 含关闭键 `[data-action="close-advisor-popover"]` 与一键执行键 `[data-advisor-exec]`（`data-exec-kind`, `data-exec-slot`/`data-exec-value`/`data-exec-track`/`data-exec-faction`）
  - `runBaseKey = ${st.iso3}:${vm.runToken ?? 0}:${(vm.selfStack || []).length}` 保持 `advisorShakeMap` 跨语言不丢失

- [ ] **Step 1: 在 `tests/i18n_and_ui_core.test.mjs` 与 `tests/hud_fx.test.mjs` 编写失败测试**

覆盖：
1. `hud_fx.test.mjs`：`yearClock.autoPaused === true` 时 `[data-hud="year-progress-status"]` 渲染 `t('game.year_auto_paused', { pct })`（区别于 `hud.year_state_paused`）。
2. `i18n_and_ui_core.test.mjs`：
   - 快捷国策点开调 `onAutoPauseAcquire('policy-popover')`；切换单选国策成功 → 浮层自动关闭、`confirm` 气泡锚定到 `[data-policy-menu="${slot}"]`、调 `onAutoPauseRelease('policy-popover')`；点击禁用/当前项/触屏首次 arm → 保持打开不释放；点击 `[data-action="close-policy-popover"]` / 空白区 / `Escape` → 关闭并释放。
   - 科技（`tech`）标签升级成功后：若仍有其他可升级路线 → 保持打开与暂停；若无剩余可升级项 → 自动关闭并释放。
   - **快捷国策 ↔ 内阁建言直接切换**：先 `acquire('advisor-popover')` 再 `release('policy-popover')`（校验调用顺序数组），无空窗闪烁。
   - **6 个 `.official-card` 为 `<button type="button">`** 且无嵌套 `<div>`/非法交互元素；增量 patch 跨年推进后 **6 张 `.official-portrait-img` 节点严格 `===` 复用**。
   - 点击内阁头像：调 `onAutoPauseAcquire('advisor-popover')`、立即清除 `.is-advisor-shaking`（`acknowledgeAdvisorShake`）、展开 `.advisor-popover` 显示领域/目标/诊断/建议；点击 `[data-advisor-exec]`（含触屏单击 `pointerType: 'touch'`）立即执行对应 `onSwitchPolicy`/`onUpgradeTech`/`onAppeaseFaction`/`onSpendSwiss`，成功则关闭浮层、弹 `confirm` 气泡并释放锁，失败则保持打开；含 `reset_secret` / `regime_pain` 风险徽章断言。
   - 2 游戏年震动：`Y` 与 `Y+1` 年含 `.is-advisor-shaking`，`Y+2` 年自动移除 `.is-advisor-shaking` 但保留 `data-advisor-urgency="urgent"` 与 `.official-alert-dot`。
   - **切语言 `runKey` 变化**：`teardownGameUi` 静默释放打开的 popover reason，若返回 `true` 则首帧重建 `effectiveVm` 显示运行态（非旧 `paused: true`），且同 `runBaseKey` 下已点击停振的 `advisorShakeMap` **不会**在切语言后重新震动；`vm.awaitChoice === true` 时 `patchGameScreen` 自动关闭浮层并静默释放。
   - 同步更新 `tests/i18n_and_ui_core.test.mjs:1831-1845`（若 `readyChip` 切换成功后自动收起，点击 `currentChip` 前先重新点开 `budgetFocus` 按钮，保持原断言意图）。

- [ ] **Step 2: 运行测试确认失败**

Run: `node --test tests/hud_fx.test.mjs tests/i18n_and_ui_core.test.mjs`
Expected: FAIL

- [ ] **Step 3: 改造 `mood_view.js` 与 `hud_fx.js`**

- `js/ui/mood_view.js`：`renderOfficialWithMood` 输出 `<button type="button" class="official-card" ...>`，内部改为 `<span>`，增加可选 `advisorMeta`（`urgency`, `alertKey`, `isShaking`, `isOpen`）与 `.official-alert-dot`；`renderCabinetMoodStrip` 兼容无 `advisorData` 的既有调用（确保旧单测零回归）。
- `js/ui/hud_fx.js:761-768`：`resolveYearProgressStatusText` 在 `paused` 分支前增加 `if (yearClock.autoPaused) return t('game.year_auto_paused', { pct: pctInt });`。

- [ ] **Step 4: 改造 `render.js` 与 `main.js` 集成自动暂停与 `.advisor-popover`**

- `js/ui/render.js`：
  - `resolveYearProgressState` 增加 `yearClock.autoPaused` 分支。
  - 快捷国策浮层 5 个 pane 标题栏加紧凑 `×` 关闭键 `[data-action="close-policy-popover"]`（`aria-label="${t('ui.close')}"`）。
  - `.mood-wall-panel` 内渲染 `.advisor-goal-pill` + `renderCabinetMoodStrip(..., { advisorData, activeAdvisorRole, shakeFlags })` + `#cabinet-advisor-popover`（含关闭键、目标/长期基线、紧急余量 chip、诊断语、0–2 条建言卡含复用 `hud.*` delta/协同/警告/受阻原因芯片与一键执行键，或 `hold` 点评）。
  - `uiState` 新增 `activeAdvisorRole`、`advisorShakeMap`、`runBaseKey`（仅当 `runBaseKey` 变化时重置 `advisorShakeMap`，切语言保留）。
  - 实现 `setActivePolicyMenu` / `setActiveAdvisorRole` 联动 `onAutoPauseAcquire` / `onAutoPauseRelease`，切换时先 acquire 新锁再 release 旧锁；`teardownGameUi` 静默释放并向 `renderApp` 返回 `didResume` 以修正首帧 `effectiveVm`；`patchGameScreen` 在 `vm.awaitChoice` 时自动收起并静默释放；顶栏 `toggle-pause` / `[data-speed]` / `step-choice` 先收起浮层再调控制器动作；`Escape` 关闭浮层并归还焦点。
  - `--advisor-anchor-y` 根据点击卡片相对 `.mood-wall-panel` 的 `offsetTop` 钳位（无真实 layout 时安全降级 `28px`）。
- `js/main.js:1463-1515`：`bootstrapWorld2100` 注入 `onAutoPauseAcquire` / `onAutoPauseRelease`；`onLangChange` 改为 `await setLang(code); ctrl.releaseAutoPause('policy-popover', { silent: true }); ctrl.releaseAutoPause('advisor-popover', { silent: true }); renderNow();`。

- [ ] **Step 5: 在 `css/main.css` 编写纯逻辑 RTL 样式与 2 年震动动效**

- `<button type="button" class="official-card">` 重置（`appearance: none; font: inherit; color: inherit; cursor: pointer; position: relative;`）+ `:hover` / `:focus-visible` / `.is-advisor-open` 高亮。
- `.official-alert-dot` 使用 `position: absolute; inset-block-start: 4px; inset-inline-end: 4px;`。
- `@keyframes advisor-card-shake` 使用 `transform: translateX(...) rotate(...)` 间歇式微震（`1.8s` 周期，约前 25% 轻震其余静默）；`@media (prefers-reduced-motion: reduce)` 与 `.reduced-motion` 下 `animation: none` + 静态危险色 `outline` 描边。
- `.mood-wall-panel { position: relative; }`；桌面（`min-width: 1121px`）`.advisor-popover` 用 `position: absolute; inset-inline-end: calc(100% + 10px); inset-block-start: var(--advisor-anchor-y, 28px); inline-size: min(360px, 40vw); max-block-size: min(76vh, 560px); overflow-y: auto; z-index: 45;`；`@media (max-width: 1120px)` 降级为 `position: static; inline-size: 100%; max-block-size: none; margin-block-start: var(--space-2);`。
- 严格 **0** 物理 `left`/`right` 布局属性（注释中亦禁用）与 **0** `drop-shadow(`。

- [ ] **Step 6: 运行测试与 CSS 静态检查**

Run: `node --test tests/hud_fx.test.mjs tests/i18n_and_ui_core.test.mjs` 及 CSS 物理属性 / `drop-shadow(` 扫描脚本
Expected: 单测全 PASS；物理 `left`/`right` 计数 `0`，`drop-shadow(` 计数 `0`。

- [ ] **Step 7: 提交 Task 5**

```bash
git add js/ui/mood_view.js js/ui/hud_fx.js js/ui/render.js js/main.js css/main.css tests/hud_fx.test.mjs tests/i18n_and_ui_core.test.mjs
git commit -m "feat(ui): wire quick-policy auto-pause and interactive six-minister advisory popover"
```

---

### Task 6: 全量回归校验与真实无头 Chrome E2E 验收

**Files:**
- Scratch E2E script (temporary, deleted after pass): `<appDataDir>/brain/d643cb4d-56c6-48e0-88ff-546cc12276c7/scratch/e2e_cabinet_verify.mjs`
- Only modify product/test files if E2E surfaces a genuine defect (and commit the fix separately).

**Interfaces:**
- Consumes: Tasks 1–5 全部改动。
- Produces: 可核验的原始命令输出证据（单测计数、i18n/events 校验、静态门禁、Chrome E2E 4 模式通过记录）。

- [ ] **Step 1: 运行全量离线测试与校验门禁**

Run (batched):
- `node --test tests/*.test.mjs`
- `node scripts/validate_i18n.mjs --stage m3`
- `node scripts/validate_events.mjs --stage v6`
- CSS 物理 `left`/`right` 与 `drop-shadow(` 双重检查（原文含注释 + 去注释）
- `js/` 非 `locales/` 硬编码中文检查（除 `countries_193.js` 与 `i18n/index.js` 66 字元数据）
- 13 语种 `secretLedger` / 残留英文检查

Expected: 全部 exit `0`，`0` fail，`0` warning。

- [ ] **Step 2: 编写并运行真实无头 Chrome E2E 验证脚本**

启动本地临时 HTTP 静态服务，在无头 Chrome 中断言 **0 console error / 0 pageerror / 0 HTTP 404**，覆盖：
1. **桌面 `1440×900` `zh-CN`**：`document.title` 为中文；档案页 `CHN` 不含 `declared` 与英文登记官；开局运行中点开快捷国策 → 自动暂停、进度条显示决策暂停文案且冻结 → 切换 `budgetFocus` 后浮层自动收起、弹确认气泡、自动恢复推进；手动暂停后点开再关闭 → 保持暂停；切语言 **`zh-CN → en → zh-CN`（IIFE 作用域，防全局 `const` 重声明）** 验证 `<title>` 与「百年世界史卷轴 / Century World Chronicle」双向切换，且浮层打开期间切语言不卡死暂停；依次点击 6 位内阁头像验证领域文案互斥、自动暂停、一键执行后指标/国策变更且自动收起恢复；`CHN` 2000 年 `interior` 含 `.is-advisor-shaking`，点击后立即停振；另开一局不点击推进至 2002 年验证 2 年后自动停振且静态 `.official-alert-dot` 仍在。
2. **桌面 RTL `1440×900` `ar-EG`**：`dir="rtl"`、打开 `.advisor-popover` 正确镜像、整页 `scrollWidth <= clientWidth`（`overflowX === 0`）、UI 不含 `R&D`。
3. **移动端 `390×844` `en-US`**：5 键快捷国策单行且 `overflowX === 0`；`.advisor-popover` 流内展开且 `overflowX === 0`；快捷国策切换后 `confirm` 气泡锚点 rect 宽高非 `0`。
4. **减弱动效（`reducedMotion`）**：紧急头像 `getComputedStyle(el).animationName === 'none'`，静态描边与 `.official-alert-dot` 正常。

*(注意：不截 `.png`/`.jpg` 在主会话 `read_file`，纯 DOM/computedStyle/CDP 文本断言输出。)*

- [ ] **Step 3: 清理临时脚本并核查 `git status` / `git log`**

删除 `scratch/e2e_cabinet_verify.mjs`，确保临时 HTTP 服务与 Chrome 进程已退出，确认 `git status --short` 干净。如发现并修复了缺陷，补跑受影响测试并独立提交。

---

## Self-Review Record

- **Spec coverage**：自动暂停锁（§5.1–§5.2）→ Task 1 + Task 5；6 处代码层 i18n + 13 语种 9 类残留 + `?v=20261206a` + 防回退门禁（§6.1–§6.5）→ Task 2；`hasSeaLevelSurvival` 导出 + 零 DOM 建议引擎/3 层目标/全量确定性轨迹/永久 flag 限时/只读战争/互斥动作池/安全阀/2 年震动（§7.1–§7.4）→ Task 3；13 语种 `advisor.*` 文案（§7.6）→ Task 4；`<button>` 立绘/目标徽章/`.advisor-popover`/RTL 逻辑 CSS/交互细节（§7.5）→ Task 5；全量校验与 4 模式 Chrome E2E（§9）→ Task 6。无遗漏。
- **Type & name consistency**：`acquireAutoPause` / `releaseAutoPause`（返回 `boolean`）/ `clearAutoPauseReasons`、`autoPaused`、`LOCALE_BUNDLE_VERSION`、`ADVISOR_ROLES` / `ADVISOR_I18N_KEYS`、`estimateAnnualTrends` / `detectCabinetAlerts` / `inferNationalGoal` / `buildMinisterAdvice` / `buildAllCabinetAdvice` / `syncAdvisorShakeState` / `acknowledgeAdvisorShake`、`runBaseKey`、`game.year_auto_paused`、`game.quick_cd_badge`、`poster.kicker`、`dossier.nuke_status.*`、`dossier.registrar.*` 全文一致。
- **Review Focus**：5 条高危失效模式已全部落入对应任务的显式测试断言。
- **Proportion**：计划 6 个任务约 ~280 行，紧凑无代码抄写，与 442 行 spec 比例恰当。
