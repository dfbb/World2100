# World 2100 · `sim-v3.9` 主版本合并实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Executed via Antigravity native `swarm` in 5 dependency-ordered waves with strictly disjoint file ownership (`workspace: "inherit"` so `pack_cards.mjs` reads untracked `sim/card/img/*.png` without merge conflicts). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将已通过 Python `20/20` 门控的 `sim-v3.9-perfect-twenty` 整套爽感沙盒设计（112 张四轨卡牌 + 112 张 `16:9` 像素卡图、22 套装协同、10+6 座奇观、无吞并仆从与海陆分轨投送、5 大历史基线集团、8 项战略/财政操作、5 维《文明》轴 + `bloc` 集体胜）合并进零构建主版本，保留 `506` 个叙事事件、6 派系、因果惯性、陪跑国一键接管与全 `13` 语种零缺键门控。

**Architecture:** 采用已批准的**方案 1**：`sim/card/*.json`、`sim/design/*.json` 与新增只读 `sim/design/geo_links.json` 保持单一事实源，经 `scripts/sync_sim_data.mjs` 导出零依赖同步 ESM（`js/data/cards_112.js`、`js/data/sim_design.js`、`js/i18n/locales/zh-CN/cards.js`）。引擎拆出 `card_draft.js`、`geopolitics.js`、`victory.js` 三个零 DOM 纯函数模块挂接 `sim.js`（切换为 `sim/engine.py` 年度底盘与开局资源）与 `world_sim.js`（锁 2000–2026 `gdp/pop/le` 曲线 + 放开 Era 1 地缘）。UI 原位升级中栏单行 5 按钮并抽离 `card_draft_modal.js` 与 `strategic_drawer.js`。

**Tech Stack:** Zero-build Vanilla JS (ES Modules), HTML5 Canvas, Logical RTL CSS, Node.js `node --test`, `sharp` (dev-only WebP compression), Python 3 `unittest` (`sim.test_sim`).

**Spec:** `docs/superpowers/specs/2026-12-06-world2100-sim-v39-merge-design.md` (status: 已批准, baseline `6a898016e1317aed046aeec7589ddb70d9ae05a9`).

## Global Constraints

- **193 UN Member States invariant**：时间 `2000–2100`，零灭国吞并；战争与政变仅产生仆从国，严防附庸环。
- **Zero-build, zero-runtime-deps, sync ESM**：`js/data/*` 与 `js/engine/*` 严禁顶层 `await fetch()` 与 DOM 依赖，必须支持 `node --test` 直接同步 `import`。
- **No `shadow` victory axis**：仅 `science / domination / economic / diplomatic / utopia` 五个体轴 + `bloc` 集体胜 + `score` 兜底（死亡 `collapse`）。
- **Safety & copy**：冷幽默讽刺史书体 + 欧美文化梗；零在世政治人物、零歧视、零疆域争端；`13` 语种零缺键、零英文残留、`ar` 全逻辑 RTL CSS。
- **Do NOT mutate `sim/` balance**：严禁擅自修改 `sim/design/balance.json` / `blocs.json` / `policies.json` / `sim/card/*.json`；严禁把 `289 MB` 的 `sim/card/img/*.png` 提交进 Git；严禁 `git push`。
- **Shared auto-pause lock**：打开抽卡大窗、战略行动抽屉、政策浮层、内阁建言或态势图弹窗均冻结时钟，关闭且此前未手动暂停时恢复；攒够抽卡资源**绝不**自动弹窗打断。
- **Cache busting**：`index.html` 与 `js/i18n/index.js` (`LOCALE_BUNDLE_VERSION`) 统一升至 `20261206d`。

## Review Focus

以下 5 类高危边界已分别钉入对应 Task 的测试用例中：

1. **在建奇观超配与重复立项**（Task 3）：已有 `1` 座建成奇观 + `1` 座在建 `activeProject` 时，`isCardEligible` 必须拒绝任何 `wonder_id !== null` 的卡（修复 `cards.py:198` 可能卡出第 3 座奇观的边界）；在建期间仅屏蔽 `project_years > 0` 定时卡，不锁死普通 `secret` 轨卡。
2. **当年免费开关抽卡窗白嫖刷牌**（Task 3）：玩家在 `year` 年打开 `pillar` 轨抽卡后点「暂不抽取」关闭，同年再开同一轨必须返回 `st.pendingDraft` 锁定的同一组 3 张卡；切年或选卡后清空；仅花 `2 PC + $` 重掷才重新抽 3 张。
3. **跨海政变傀儡当陆军跳板与附庸环**（Task 4）：内陆/大陆国政变收编岛国或跨洋临海国为仆从后，`getArmyReachable` 严禁借该跨海仆从延伸陆军 BFS（`STRICT_CONTIGUOUS_ARMY_VASSALS`）；`A→B→C` 链条禁止 `C` 收编 `A`；严禁对同集团成员或同集团仆从发动 `military_strike` 或 `coup_vassal`。
4. **事件结构奖励挤占奇观槽与成本剪刀差**（Task 6）：`future_tech.js` 的 `claimSingularity` 绝不可写入 `st.wonders` 占 `2` 座配额，且 `science < 4` 卡时转译为 `tech +6, prestige +4`；`cost.treasury` 与 `inertia` 必须同乘 `EVENT_DELTA_SCALE`，避免开局 `16–52$` 国库遇到未缩放 `34$` 成本变成全负选项陷阱。
5. **末期单次发债空转白嫖杠杆高分**（Task 5）：未持有 `debt_leverage` 标志且在 `2099` 年仅发债 `1` 次（`bondsIssued < 2`）的非经济流派不得触发 `+72 / +61` `eco_base` 杠杆加分；陪跑国一键接管 `serializeCountryState -> restoreCountryState` 后新字段（`Set/Array/pendingDraft/activeProject/victoryAcc`）必须无损往返（Task 6）。

---

## Wave 1 · 数据底座、112 卡图压缩与英文原生梗文案（3 路并行）

### Task 1: 单一事实源导出管线 (`data-sync-dev`)

**Files:**
- Create: `sim/design/geo_links.json`
- Create: `scripts/sync_sim_data.mjs`
- Create: `js/data/cards_112.js` (generated)
- Create: `js/data/sim_design.js` (generated)
- Create: `js/i18n/locales/zh-CN/cards.js` (generated)
- Modify: `sim/test_sim.py` (append `test_geo_links_json_matches_python`)
- Test: `tests/sim_parity.test.mjs`

**Interfaces:**
- Consumes: `sim/card/{tech,secret,domestic,diplomacy,synergies}.json`, `sim/design/{balance,blocs,policies,geo_links}.json`
- Produces:
  - `js/data/cards_112.js`: `PILLARS`, `VICTORY_AXES`, `VALID_ROLES`, `CARDS_112` (112 frozen objs, no `*_zh`, has `artPath: "assets/cards/${id}.webp"`), `CARDS_BY_ID`, `CARDS_BY_PILLAR`, `LANE_SYNERGIES` (22 frozen objs, no `*_zh`), `LANE_IDS`, `CARD_WONDER_IDS`, `SINK_WONDERS` (`{ science:'orbital_collider', domination:'global_command_citadel', economic:'world_clearing_arcology', diplomatic:'century_peace_palace', bloc:'pan_bloc_parliament', utopia:'biosphere_sky_garden', fallback:'world_expo_spire' }`).
  - `js/data/sim_design.js`: `SIM_BALANCE`, `SIM_BLOCS` (5 objs, no `*_zh`), `SIM_BLOCS_BY_ID`, `SIM_POLICIES`, `GEO_LINKS` (`{ extraLandLinks, vastLandNations, oldWorldContinents }`).
  - `js/i18n/locales/zh-CN/cards.js`: default export `{ cards, lanes, blocs, sinkWonders, customBlocNames }`.

- [ ] **Step 1: 导出 `sim/design/geo_links.json` 并追加 `sim/test_sim.py` 校验**
  - 复制 `sim/data_loader.py` 的 68 条 `EXTRA_LAND_LINKS` 与 `sim/config.py` 的 41 国 `VAST_LAND_NATIONS`、`OLD_WORLD_CONTINENTS` 到只读 JSON。
  - 在 `sim/test_sim.py` 新增 `test_geo_links_json_matches_python` 断言逐项相等。
- [ ] **Step 2: 编写 `tests/sim_parity.test.mjs`（先红）**
  - 断言 `CARDS_112.length === 112`、`LANE_IDS.length === 22`、`SIM_BLOCS.length === 5`、`GEO_LINKS.extraLandLinks.length === 68`、`vastLandNations.length === 41`。
  - 直接读取 `sim/card/*.json` 与 `sim/design/*.json`，断言机制字段与 `js/data/*.js` 深相等、`cards_112.js` 不含任何 `*_zh` 键、`zh-CN/cards.js` 覆盖 112×5 卡文案 + 22×2 套装 + 5×2 集团 + 7×2 主权奇观 + `customBlocNames`（>=10 条）。
- [ ] **Step 3: 实现 `scripts/sync_sim_data.mjs`（支持 `--check`）并运行生成**
  - 确定性 key 排序、带 `AUTO-GENERATED` 头注释；`--check` 逐字节比对磁盘文件，漂移则退出码 `1`。
- [ ] **Step 4: 验证通过**
  - Run: `node scripts/sync_sim_data.mjs && node scripts/sync_sim_data.mjs --check && node --test tests/sim_parity.test.mjs && python3 -m unittest sim.test_sim -v`
  - Expected: 全部 PASS（`sim.test_sim` 10/10）。

### Task 2: 112 张卡图 WebP 压缩管线与 `.gitignore` (`card-art-dev`)

**Files:**
- Create: `scripts/pack_cards.mjs`
- Create: `assets/cards/<id>.webp` (112 files, `1024×576`, `<= 220 KB`)
- Create: `assets/cards/manifest.json`
- Modify: `.gitignore` (append `sim/card/img/*.png` and `sim/card/img/.codex_logs/`)
- Test: `tests/pack_cards.test.mjs`

**Interfaces:**
- Consumes: `sim/card/img/<id>.png` (`112` files `1672×941`), `sim/card/{tech,secret,domestic,diplomacy}.json`
- Produces: `assets/cards/<id>.webp` (`1024×576` WebP), `assets/cards/manifest.json` (`{ version: 6, format: 'webp', width: 1024, height: 576, count: 112, files: { [id]: { path, bytes } } }`).

- [ ] **Step 1: 更新 `.gitignore`**，确保 `sim/card/img/*.png` 与 `sim/card/img/.codex_logs/` 被忽略（保留 `sim/card/img/prompts.json` 可追踪）。
- [ ] **Step 2: 编写 `scripts/pack_cards.mjs`（支持 `--check`）**
  - 用 `sharp` 将全部 `112` 张 PNG 缩放至 `1024×576`（`fit: 'fill'`，`kernel: 'lanczos3'`）输出 WebP（默认 `quality: 84, effort: 6, smartSubsample: true`；超 `220 KB` 时按 `[78, 72, 66, 60, 52]` 级联压缩）。
  - 写入 `assets/cards/manifest.json`；`--check` 校验 `112/112` 存在、RIFF/WEBP 魔数、`1024×576` 尺寸、`8 KB <= bytes <= 220 KB`。
- [ ] **Step 3: 编写 `tests/pack_cards.test.mjs` 并运行**
  - Run: `node scripts/pack_cards.mjs && node scripts/pack_cards.mjs --check && node --test tests/pack_cards.test.mjs`
  - Expected: `112/112` PASS，总体积报告在 `8–20 MB` 区间，`git status --short sim/card/img/` 不列出 `.png`。

### Task 3 (Wave 1 并行): 原生英文冷幽默卡牌包 `en/cards.js` (`en-cards-dev`)

**Files:**
- Create: `js/i18n/locales/en/cards.js`

**Interfaces:**
- Consumes: `sim/card/{tech,secret,domestic,diplomacy,synergies}.json`, `sim/design/blocs.json`
- Produces: `js/i18n/locales/en/cards.js` default export `{ cards: { [id]: { name, tagline, upside, tradeoff, synergy_hint } }, lanes: { [lane]: { name, desc } }, blocs: { [id]: { name, doctrine } }, sinkWonders: { [id]: { name, desc } }, customBlocNames: string[] }`（12 条讽刺团名模板）。

- [ ] **Step 1: 按 4 轨逐卡重写地道英文冷幽默文案**
  - 还原欧美经典政治/科幻/官僚梗（*Yes, Minister*, *Dr. Strangelove*, *Hitchhiker's Guide*, *Dune*, *2001*, *Catch-22*, *Monty Python*, *Silicon Valley*, *Succession*, *Black Mirror*, *Factorio*, printer goes brrr 等），禁止机翻腔、零中文残留、零在世政治人物/歧视/疆域争端。
  - 7 座 `sinkWonders` key 严格为：`orbital_collider`, `global_command_citadel`, `world_clearing_arcology`, `century_peace_palace`, `pan_bloc_parliament`, `biosphere_sky_garden`, `world_expo_spire`。
- [ ] **Step 2: 语法与完整性自检**
  - Run: `node --input-type=module -e 'import m from "./js/i18n/locales/en/cards.js"; console.log(Object.keys(m.cards).length, Object.keys(m.lanes).length, Object.keys(m.blocs).length, Object.keys(m.sinkWonders).length, m.customBlocNames.length)'`
  - Expected: `112 22 5 7 12`，且零 CJK 字符、零空字符串。

---

## Wave 2 · 三大纯函数引擎 + 11 语种 `cards.js` 并行翻译（7 路并行，零文件重叠）

### Task 4: 四轨抽卡与套装引擎 (`draft-engine-dev`)

**Files:**
- Create: `js/engine/card_draft.js`
- Test: `tests/card_draft.test.mjs`

**Interfaces:**
- Consumes: `js/data/cards_112.js`, `js/data/sim_design.js`
- Produces (`js/engine/card_draft.js`):
  - `getEraPillarCap(year) -> number` (`[3, 4, 6]`)
  - `getPillarCooldownGap(year) -> number` (`2` in Era 1/2, `18` in Era 3)
  - `computeDraftCost(pillar, pillarPicks, totalPicks, costDiscount = 0) -> { treasury, pc, tier }`（折扣上限 **`0.45`**，最低 `$6.0`）
  - `computeRerollCost(rerollsUsed = 0) -> { treasury, pc }` (`pc = 2`, `treasury = 8 * (1 + 0.5 * rerollsUsed)`)
  - `canDraftPillar(st, pillar, mods) -> { ok, reason, cost, cap, picked, cdRemaining }`
  - `getDraftablePillars(st, mods) -> string[]`
  - `isCardEligible(card, st, geoCtx) -> boolean`（计入 `activeProject` 奇观配额，仅屏蔽 `project_years > 0` 定时卡而不锁整条 `secret` 轨）
  - `computeCardWeight(card, st, ownedMeta, year, discardCd, pityStreak) -> number`
  - `openOrGetPendingDraft(st, pillar, geoCtx, rng) -> { year, pillar, optionIds, rerollsUsed }`（**锁定 `st.pendingDraft` 防同年开关刷牌**）
  - `rerollPendingDraft(st, pillar, geoCtx, rng) -> { ok, reason, pending, spent }`
  - `activateCard(st, cardId, opts) -> { card, wonderCompleted, projectStarted, starArkClaimed, blocFounderAction }`（处理 `instant`、`swiss→swissFund`、`tech_grant`、`set_flags`、`grants_nuke`、`secret_ledger`、定时奇观与 `p_bloc_founder` 二选一）
  - `stepActiveProject(st, mods, world) -> { completed, wonderId, starArkClaimed } | null`
  - `deriveCardMods(ownedIds) -> { annual, mods, laneCounts, activeLanes, tier3Lanes, totalStacks, upkeep, axisPickCounts, pillarPickCounts, synAxisBonus }`
  - `tickDiscardCooldown(discardCd, rejectedIds = []) -> void`

- [ ] **Step 1: 编写失败测试 `tests/card_draft.test.mjs`**（含 Review Focus #1 在建奇观防超配 3 座、普通 secret 卡不锁死；Review Focus #2 `pendingDraft` 防同年白嫖刷牌；折扣上限 `0.45`；3 组对称互斥；`22` 条套装 `>=2`/`>=3`；保底 `3` 次 `×1.9`；`Era 3` `18` 年冷却；`p_bloc_founder` 留团/建团分支）。
- [ ] **Step 2: 跑 `node --test tests/card_draft.test.mjs` 确认红灯**。
- [ ] **Step 3: 参照 `sim/cards.py` 实现 `js/engine/card_draft.js`**（纯函数/显式状态变更，零 DOM）。
- [ ] **Step 4: 跑 `node --test tests/card_draft.test.mjs` 确认全绿**。

### Task 5: 无吞并地缘与 10 项玩家战略操作引擎 (`geo-engine-dev`)

**Files:**
- Create: `js/engine/geopolitics.js`
- Test: `tests/geopolitics.test.mjs`

**Interfaces:**
- Consumes: `js/data/countries_193.js`, `js/data/sim_design.js`, `js/data/cards_112.js`
- Produces (`js/engine/geopolitics.js`):
  - `getWorldGeo() -> WorldGeo`（单次构建冻结：`countries, byIso3, idxByIso3, landNeighbors, coastalIndices, distMatrix`）
  - `initNavyArmyIntel(country) -> { navy, army, intel }`（复刻 `sim/geopolitics.py:229`）
  - `initGeoWorld(nationsByIso3, rng) -> GeoState`（5 大历史集团 77 国预设 + 116 摇摆、初始仆从、`vassalsOf`、`blocOrder`、`blocRank1Changes`、`singularityStarArk`）
  - `rebuildVassalLists(geoState)`, `wouldCreateCycle(geoState, overlordIdx, targetIdx) -> boolean`, `setVassal(...)`, `releaseVassal(...)`
  - `hasCoastalAccess(geoState, idx) -> boolean`
  - `getNavyReachable(geoState, idx) -> Set<number>`, `getArmyReachable(geoState, idx, extraHops = 0) -> Set<number>`（严格 `STRICT_CONTIGUOUS_ARMY_VASSALS`）, `getMilitaryReachable(geoState, idx, extraHops = 0) -> { navy, army, all }`
  - `computeFreeVassalSlots(powerRank, mods) -> number`（`2 + vassal_slots + (rank<=5 ? 4 : rank<=15 ? 2 : 0)`）
  - `computeVassalTributeAndOverext(geoState, idx, mods, isProxyHeavy) -> { tribute, garrison, overextTreasury, overextStab, overextHappy, loyaltyHit }`
  - `computeSphereGdp(geoState, idx) -> number`
  - `computeNationPowerV39(nation, year, vassalCount, sphereGdp, totalGlobalGdp) -> number`（含 `proj_factor` & `sphere_factor`）
  - `previewCoupProb(geoState, attIdx, tgIdx) -> number`, `previewStrikeProb(geoState, attIdx, tgIdx, mode) -> number`
  - `refreshBlocRankings(geoState, year, onNews) -> BlocRankSnapshot[]`
  - `stepAiGeopoliticsYear(geoState, year, rng, playerIso3, onNews) -> { warsThisYear, coupsThisYear, usurpations, customBlocsFounded }`（`year <= 2026` 保护玩家不被 AI 打击/政变）
  - `canExecuteStrategicAction(actionId, st, geoState, payload) -> { ok, reasonKey, cost, warnings, previewProb, modeOptions }`
  - `executeStrategicAction(actionId, st, geoState, payload, rng, onNews) -> { ok, outcome, logEntry, deltas }`
    - 完整支持 10 个 `actionId`：`break_free`, `join_bloc`, `switch_bloc`, `bloc_summit`, `found_bloc`, `mediate`, `military_strike`（支持 `mode: 'navy'|'army'`）, `coup_vassal`（支持 `payWith: 'swiss'|'treasury'`）, `issue_bond`, `sovereign_sink`（支持 `axis` + `sinkMode: 'wonder'|'fund'`）。

- [ ] **Step 1: 编写失败测试 `tests/geopolitics.test.mjs`**（含 Review Focus #3 跨海仆从绝不当陆军跳板、附庸环拦截、禁同集团打击与政变；免费槽前 5 强 `+4` / 前 15 强 `+2`；拥核国对真人返回 `warnings: ['nuclear_risk']` 且允许执行；5 大集团 77 预设 + 116 摇摆校验；盟主篡位；`bloc_summit` `>=36` 成员或 `<74` 凝聚自动转内部整合；10 项操作前置/冷却/扣费）。
- [ ] **Step 2: 跑 `node --test tests/geopolitics.test.mjs` 确认红灯**。
- [ ] **Step 3: 参照 `sim/data_loader.py`、`sim/geopolitics.py` 与 `sim/engine.py:635-980` 实现 `js/engine/geopolitics.js`**。
- [ ] **Step 4: 跑 `node --test tests/geopolitics.test.mjs` 确认全绿**。

### Task 6: 五维《文明》轴 + `bloc` 集体胜与 29 史称引擎 (`victory-engine-dev`)

**Files:**
- Create: `js/engine/victory.js`
- Test: `tests/victory.test.mjs`

**Interfaces:**
- Consumes: `js/data/sim_design.js`, `js/data/cards_112.js`
- Produces (`js/engine/victory.js`):
  - `createVictoryAccumulator() -> VictoryAcc`（31 个累计字段）
  - `cloneVictoryAccumulator(acc) -> VictoryAcc`
  - `recordAnnualVictoryLedger(acc, st, worldSnapshot) -> void`
  - `scoreToGrade(score) -> 'S'|'A'|'B'|'C'|'D'`
  - `checkPlayerSingularityUnlock(st, geoState, cardMods) -> 'agi'|'superhuman'|null`（强制 `science` 轴已选卡 `>= 4` 或持有 `agi_ready / superhuman_ready`）
  - `evaluateVictory(st, acc, cardMods, geoState) -> VictoryReport`（`axisScores`, `axisCapped`, `blocScore`, `primaryVictory`, `leadingAxis`, `blocVictory`, `blocVictoryRole`, `playerBlocRank`, `playerBlocId`, `rawOverall`, `overallScore`, `grade`, `synBonus`, `legacyEndingId`, `blocRankings`）

- [ ] **Step 1: 编写失败测试 `tests/victory.test.mjs`**（含 Review Focus #5 末期 1 次发债不吃 `+72/+61` 杠杆高分、持 `debt_leverage` 或 `ecoPicks>=4 && bondsIssued>=2` 正常触发；`science < 4` 阻止科技等级奇点误触；`star_ark` 第 3 席唯一奇点 `+15` vs `+6`；`hegemon_leader` vs `coalition_victor` 分差；`synBonus` 基线 `9` 每层 `8.4` 上限 `30`；3 死因 `dissolved/submerged/nuked`；全部返回的 `legacyEndingId` 均属于 29 个既有史称且不含 `annexed`）。
- [ ] **Step 2: 跑 `node --test tests/victory.test.mjs` 确认红灯**。
- [ ] **Step 3: 参照 `sim/scoring.py` 实现 `js/engine/victory.js`**。
- [ ] **Step 4: 跑 `node --test tests/victory.test.mjs` 确认全绿**。

### Task 7 (Wave 2 并行, 4 路分片): 11 语种 `cards.js` 翻译 (`l10n-cjk-dev`, `l10n-euro1-dev`, `l10n-euro2-dev`, `l10n-global-dev`)

**Files:**
- `l10n-cjk-dev`: `js/i18n/locales/{zh-TW,ja,ko}/cards.js`
- `l10n-euro1-dev`: `js/i18n/locales/{es,pt,fr}/cards.js`
- `l10n-euro2-dev`: `js/i18n/locales/{de,ru}/cards.js`
- `l10n-global-dev`: `js/i18n/locales/{hi,id,ar}/cards.js`

**Interfaces:**
- Consumes: `js/i18n/locales/zh-CN/cards.js`, `js/i18n/locales/en/cards.js`
- Produces: 同构 default export `{ cards(112×5), lanes(22×2), blocs(5×2), sinkWonders(7×2), customBlocNames(12) }`。

- [ ] **Step 1**: 各分片工人基于 `zh-CN` + `en` 双基准地道翻译分配语种，保持冷幽默讽刺史书体与欧美文化梗（零英文长句残留、零敏感政治人物/歧视/疆域争端）。
- [ ] **Step 2**: 用 Node 脚本逐语种断言 key 集合与 `en/cards.js` 全等、无空串、无语法错误。

---

## Wave 3 · 核心主循环集成与 i18n 内核升级（2 路并行）

### Task 8: `sim.js` / `world_sim.js` / `peers.js` / `event_runner.js` / `main.js` 集成 (`core-loop-dev`)

**Files:**
- Modify: `js/data/techs.js`（奇点门槛读 `SIM_BALANCE.singularity`，保留 `TECH_TRACKS` 元数据与 `ERA_TECH_CAPS`）
- Modify: `js/data/causal_graph.js`（关闭 `passiveDeltasPerLevel` 年产出；旧 `SYNERGY_RULES` 切换为 `sim/engine.py:1022` 6 条带衰减协同规则）
- Modify: `js/data/factions.js`（移除 `POLICY_SLOTS.secretProject`；`budgetFocus / diploStance / REGIME_DEFS` 年度修正读 `SIM_POLICIES`）
- Modify: `js/data/endings.js`（`evaluateEnding` 桥接 `evaluateVictory`，`annexed` 仅保留定义不触发）
- Modify: `js/engine/sim.js`（开局 `16–52$ / debt 0 / pc 4`、`army/navy/intel`、新增卡牌/排水口/发债/账本字段、`>82` `0.55×` 摩擦、`y<=2028` 改革缓冲、6 年 `<=2` 稳崩溃 + `40%` 拥核核反击、`hasSeaLevelSurvival` 兼认卡与事件标志、`EVENT_DELTA_SCALE = 0.55`、`FACTION_COUP_SCALE = 1.0`、移除 `enactUbiPolicy / accelerateSecretProject`、完整 `serializeCountryState / restoreCountryState`）
- Modify: `js/engine/event_runner.js`（事件 `effects / cost.treasury / inertia / (gdpMul-1) / (popMul-1)` 同乘 `EVENT_DELTA_SCALE`；温和转译 `addWonders` 与 `claimSingularity` 不占奇观槽、尊重 `science>=4` 与 `4×` 倍率，不改 13 语种文案；`y>=2060` 正现金计入 `era3InflowSum`）
- Modify: `js/engine/world_sim.js`（接入 `geopolitics.js`，退役 `2026+` 吞并，保留 `2000–2026` `gdp/pop/le` 历史锁并放开 Era 1 地缘，AI 保护玩家至 `2026`，3 席唯一奇点 `agi / superhuman / star_ark`）
- Modify: `js/engine/peers.js`（陪跑国年度同步卡牌/地缘/奇观，一键接管快照完整往返）
- Modify: `js/engine/auto_agent.js`（升级支持自动按轨抽卡、定时奇观与战略/排水口决策）
- Modify: `js/main.js`（暴露 `openDraftModal / pickDraftCard / rerollDraft / closeDraftModal / executeAction / resolveBlocFounderChoice`，全部接入共享自动暂停锁）
- Modify tests: `tests/sim.test.mjs`, `tests/world_and_peers.test.mjs`, `tests/events_runner.test.mjs`, `tests/loop_controller.test.mjs`, `tests/rules_data.test.mjs`, `tests/v6_p1_pacing_balance.test.mjs`

- [ ] **Step 1**: 更新 `tests/events_runner.test.mjs`（钉入 Review Focus #4：`claimSingularity` 不写入 `st.wonders`、`<4` 科学卡转译补偿、`cost.treasury` 与 `inertia` 同乘 `EVENT_DELTA_SCALE`）与 `tests/sim.test.mjs`（钉入 Review Focus #5 `serializeCountryState/restoreCountryState` 新字段无损往返 + `16–52$` 开局 + `>82` 摩擦）。
- [ ] **Step 2**: 依次改造 `js/data/*`、`js/engine/*` 与 `js/main.js`（保持纯同步 ESM，零 DOM 泄漏）。
- [ ] **Step 3**: 更新旧引擎测试中已退役的旧断言（Era 1 AI 地缘冻结、旧开局 `85–115$`、旧 `secretProject` / `annexed`），跑全套引擎单测。
  - Run: `node --test tests/sim.test.mjs tests/world_and_peers.test.mjs tests/events_runner.test.mjs tests/loop_controller.test.mjs tests/rules_data.test.mjs tests/card_draft.test.mjs tests/geopolitics.test.mjs tests/victory.test.mjs tests/sim_parity.test.mjs tests/v6_p1_pacing_balance.test.mjs`
  - Expected: 全部 PASS。

### Task 9: i18n 内核、双基准 `ui.js` 新键与校验器 (`i18n-core-dev`)

**Files:**
- Modify: `js/i18n/index.js`（`LOCALE_BUNDLE_VERSION = '20261206d'`；懒加载 `./locales/${langCode}/cards.js?v=...`；新增导出 `tCard(id)`, `tLane(lane)`, `tBloc(blocId)`, `tSinkWonder(wonderId)`, `tCustomBlocNames()`，带 `en` 回退链）
- Modify: `js/i18n/locales/zh-CN/ui.js`（新增约 110–130 条新 UI/行动/地图/六卿/结算键）
- Modify: `js/i18n/locales/en/ui.js`（同构英文基准）
- Modify: `scripts/validate_i18n.mjs`（校验全 13 语种 `cards.js` 零缺键、零空串、`{var}` 占位符一致与英文残留检测，白名单 `AI/AGI/STEM/GDP/UBI/OECD/NATO/EU` 等专有缩写）
- Modify: `tests/i18n_and_ui_core.test.mjs`, `tests/i18n_m3.test.mjs`

- [ ] **Step 1**: 锁定全部新增 `ui.*` key 命名空间（`policy.menu.draft`, `policy.menu.actions`, `draft.*`, `action.*`, `axis.*`, `pillar.*`, `rarity.*`, `role.*`, `map.tab.*`, `map.reach.*`, `world.news.*`, `advisor.diag.*`, `poster.v39.*`）写入 `zh-CN/ui.js` 与 `en/ui.js`。
- [ ] **Step 2**: 更新 `js/i18n/index.js` 与 `scripts/validate_i18n.mjs`。
- [ ] **Step 3**: 跑 `node --test tests/i18n_and_ui_core.test.mjs` 确认内核 PASS（记录 `ui.js` 新增 key 清单发给群板供 4 路 `l10n-*` 工人同步）。

---

## Wave 4 · 前端 UI、地图、六卿参谋、结算海报与 11 语种 `ui.js`（并行）

### Task 10: 单行 5 按钮、抽卡大窗与战略行动抽屉 (`draft-ui-dev`)

**Files:**
- Create: `js/ui/card_draft_modal.js`（4 轨 Tab、纪元上限、保底、3 卡 16:9 懒加载 WebP、冷幽默文案、互斥徽章、重掷、`[已选卡组 N/24]` + `22` 套装总览、`p_bloc_founder` 留团/建团二选一）
- Create: `js/ui/strategic_drawer.js`（3 分组 Tab、10 项操作、目标选择器 + 海/陆通道徽章 + 拥核 `1.8%` / 超槽红字警告 + 双可达兵种选择 + 黑钱/国库双支付 + 排水口奇观/基金二选一 + 原瑞士密账应急）
- Modify: `js/ui/render.js`（中栏单行 5 按钮升级：`预算 / 外交 / 政体 / 四轨抽卡(角标) / 战略行动`；左侧 HUD 新增 `army/navy/intel`、集团/仆从、奇观 `N/2`、可展开 6 轴迷你进度条；挂接两新弹窗）
- Modify: `js/ui/policy_brief.js`（移除旧 `secretProject` / 手动科技 brief，对齐 6 条带衰减协同）
- Modify: `js/ui/hud_fx.js`, `js/ui/sfx_bridge.js`（补抽卡/奇观/政变/打击/峰会反馈音与浮字）
- Modify: `css/main.css`, `css/dq-theme.css`（全逻辑 RTL 属性、`<900px` 窄屏单列、`reduced-motion` 尊重）
- Modify: `index.html`（资源 `?v=20261206d`）
- Modify: `tests/policy_brief.test.mjs`, `tests/hud_fx.test.mjs`, `tests/sfx_bridge.test.mjs`

- [ ] **Step 1**: 实现 `card_draft_modal.js` 与 `strategic_drawer.js`（纯 HTML 构建 + 事件委托，所有文案走 `t()/tCard()/tLane()/tBloc()/tSinkWonder()`，零硬编码中文/英文）。
- [ ] **Step 2**: 接入 `render.js`、`policy_brief.js`、`hud_fx.js`、`sfx_bridge.js`、`css/*` 与 `index.html`。
- [ ] **Step 3**: 跑 `node --test tests/policy_brief.test.mjs tests/hud_fx.test.mjs tests/sfx_bridge.test.mjs` PASS。

### Task 11: 内嵌世界地图集团榜 & 结算海报 (`map-poster-dev`)

**Files:**
- Modify: `js/ui/world_map.js`（按活跃集团着色、宗主-仆从细虚线/锚标、海/陆可达圈切换、`[国家榜 | 集团榜]` 切换）
- Modify: `js/ui/poster.js`（主胜利路线徽章、等级 + `overallScore` + `rawOverall` + `+synBonus`、6 轴对比条、已建奇观、核心套装、Top 5 集团排行榜）
- Modify: `js/engine/chronicle_review.js`（百年复盘纳入卡组构筑、套装、奇观、仆从与集团历程）
- Modify: `css/newspaper.css`（海报 6 轴条与集团榜样式，全逻辑 RTL）
- Modify: `tests/chronicle_review.test.mjs`

- [ ] **Step 1**: 升级 `world_map.js` Canvas 渲染与集团榜 HTML。
- [ ] **Step 2**: 升级 `poster.js`、`chronicle_review.js` 与 `css/newspaper.css`。
- [ ] **Step 3**: 跑 `node --test tests/chronicle_review.test.mjs` PASS。

### Task 12: 内阁六卿新规则预警 (`cabinet-v39-dev`)

**Files:**
- Modify: `js/ui/cabinet_advisor.js`
- Modify: `tests/cabinet_advisor.test.mjs`

- [ ] **Step 1**: 按 spec §7.5 升级 6 位大臣诊断与 2 年震动预警（`finance` 排水口/发债过热、`military` 过扩 `>6`/叛乱 `<23`/海陆阈值、`tech` 奇点 `science>=4`/在建奇观、`diplomacy` 凝聚 `<74` 或规模 `>=36` 内部整合/篡位窗口 `0.93×`/调停、`interior` 自由红线含 `y<=2028` 缓冲/派系通牒、`broker` 丑闻/黑钱冷却/反政变），移除旧直选科技/秘密计划 CTA，改为打开对应抽卡轨或战略行动 Tab。
- [ ] **Step 2**: 更新并运行 `node --test tests/cabinet_advisor.test.mjs` PASS。

### Task 13a (Wave 4 并行，复用 `l10n-*` 工人): 11 语种 `ui.js` 新键补齐

- [ ] **Step 1**: 4 路 `l10n-*` 工人同步补齐 `js/i18n/locales/<lang>/ui.js` 全部新增 key（与 `zh-CN/ui.js` & `en/ui.js` 对齐，保留 `{var}`）。
- [ ] **Step 2**: Run `node scripts/validate_i18n.mjs && node --test tests/i18n_m3.test.mjs` → 全 `13` 语种 `0` 缺键、`0` 英文残留。

---

## Wave 5 · JS 无头平衡校准、全量回归与浏览器 E2E 终验

### Task 13: 无头平衡校准与全套自动化门禁 (`js-balance-dev`)

**Files:**
- Modify: `scripts/sim_headless.mjs`
- Possibly tune: `EVENT_DELTA_SCALE` (and `FACTION_COUP_SCALE` only if needed) in `js/engine/sim.js` — **NEVER mutate `sim/design/balance.json`**

- [ ] **Step 1**: 升级 `scripts/sim_headless.mjs` 跑多流派分层批量模拟（含 `506` 事件），先跑 `>= 360` 局快扫校准 `EVENT_DELTA_SCALE ∈ [0.35, 0.85]`，再跑 `1,000+` 局终验：零崩溃、零吞并、零跨海陆军跳板、`H_norm >= 0.78`、Era 3 `>$500 < 10%`、末选年中位数 `2072–2096`、5 大集团最大占比 `<= 50%`、稳健存活 `>= 85%`。（若超限先调 `FACTION_COUP_SCALE` 等 JS 独有护栏；仍未达标则立即停下上报实测数据。）
- [ ] **Step 2**: 运行全套门禁命令并记录完整原始输出：
  - `node scripts/sync_sim_data.mjs --check`
  - `node scripts/pack_cards.mjs --check`
  - `node scripts/validate_i18n.mjs`
  - `node scripts/validate_events.mjs`
  - `node --test tests/*.test.mjs`
  - `python3 -m unittest sim.test_sim -v`

### Task 14: 无头浏览器 E2E 冒烟与视觉截图 (`e2e-audit-dev`)

- [ ] **Step 1**: 启动临时本地静态 HTTP 服务，用无头 Chrome 跑端到端脚本验证：选国开局 → 推进年份 → 触发事件 → 亮角标手动开四轨抽卡（断言自动暂停 & `assets/cards/*.webp` 加载 `naturalWidth === 1024`）→ 同年关开锁定 `pendingDraft` → 重掷 → 选卡 → 已选卡组 `1/24` 与套装显示 → 战略行动抽屉（3 Tab + 目标列表 + 风险提示 + 峰会/发债）→ 内嵌地图切集团榜 → 六卿头像点击建言 → 切 `ar` 验证 `dir="rtl"` → 结算海报 6 轴与 Top 5 集团榜；全程 `0` console error、`0` uncaught exception、`0` HTTP 404。
- [ ] **Step 2**: 将关键全窗截图保存到工人自身 `<appData>/brain/<convId>/` 目录并按 `Screenshot: <abs_path> | <desc>` 发帖供 Swarm Overview 展示（主协调会话不加载大图）。

---

## Self-Review Check (Completed)
- **Spec coverage**：§5 数据与卡图（Tasks 1–2）、§6.1 抽卡（Task 4）、§6.2 地缘与 10 操作（Task 5）、§6.3 胜利与 3 奇点（Task 6）、§6.4 `sim.js` 底盘/事件转译/历史锁/陪跑国（Task 8）、§7 UI/地图/六卿/海报（Tasks 10–12）、§8 全 13 语种（Tasks 3, 7, 9, 13a）、§9 校准与 E2E（Tasks 13–14）无遗漏。
- **Disjoint ownership**：每波次内各 worker 修改的文件集合严格互不相交。
- **Type consistency**：统一 `swissFund` / `cumulativeDebt` / `pendingDraft` / `activeProject` / `victoryAcc` / `tCard / tLane / tBloc / tSinkWonder` / `SINK_WONDERS` 7 key / `LOCALE_BUNDLE_VERSION = '20261206d'`。
- **Review Focus**：5 类高危边界全部映射到对应 Task 的断言步骤。
