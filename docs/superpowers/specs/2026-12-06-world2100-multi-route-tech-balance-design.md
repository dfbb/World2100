# World 2100 · 结构化平衡与多路线科技融资设计文档

- **日期**：2026-12-06
- **基线提交**：`origin/main` @ `91ca3a7`
- **实证依据**：`/ga_evaluating-gameplay-balance` 基线遥测报告（`balance_eval_report.json`，64 国分层抽样 × 23 策略 = 1,472 局）与真人百局战报（亚美尼亚 `ARM` `2000–2100`）
- **架构前提**：零构建、零运行时依赖 Vanilla JS ES Modules；Wave 1（数据/引擎/自动化代理/单测）与 Wave 2（`policy-ui-dev` DOM/CSS + `i18n-sync-dev` 13 语种文案 + 缓存版本戳）分波交付
- **缓存防脏版本戳**：`?v=20261206c`（Wave 2 统一切换，替代 `?v=20261206b`）
- **门禁状态**：`scripts/sim_headless.mjs` **9/9 PASS**（零放宽阈值）；所属 6 个单测文件 **74/74 PASS**

---

## 1. 范围与改动文件

### 1.1 Wave 1 引擎与数据改动（已实施）
- `js/data/techs.js`：科技商业化分红（`ai` / `robotics` / `fusion` 的 `passiveDeltasPerLevel.treasury`）。
- `js/data/causal_graph.js`：`world_vault` 2 年信任爬坡与信用门槛、`infinite_compute_dividend` 国库分红、新增 3 正 1 负协同（`SYNERGY_RULES` `12 → 16`），导出 `WORLD_VAULT_MIN_STREAK`、`WORLD_VAULT_MIN_PRESTIGE`、`WORLD_VAULT_MAX_DEBT`、`ALLIED_RD_TECH_DISCOUNT`、`getTechTrackSum`、`getTechCostDiscount`、`getTechUpgradeCost`。
- `js/data/endings.js`：`star_pioneer` 全球首发独占判定（`world.singularityHolders.starArk === st.iso3`）；`diplomatic_grand_mediator` 主动外交/施政门槛。
- `js/engine/sim.js`：新增状态字段与旧档补齐、`tax_haven` 切出资本外逃惯性、`tech_gamble` 二/三时代被动科技软顶、玩家可控 UBI 立法（`canEnactUbi` / `enactUbiPolicy`）及福利 3 年被动解锁 UBI、秘密工程加速（`canAccelerateSecretProject` / `accelerateSecretProject` / `getRushCooldownRemaining`）、`lowLibertyStreak > 20` 递进稳态压力、`secret_project_complete` 补齐 `project` 字段（同时保留 `projectId`）。
- `js/engine/world_sim.js`：`world.singularityHolders` 新增 `starArk: null` 首发里程碑追踪（不提供 PowerScore `3x–5x` 倍率）、`tryAiSingularityRace` AI 奇点概率微调（`0.08 → 0.12`）及 `2066+` 首发星舰方舟竞赛（`0.22`）。
- `js/engine/auto_agent.js`：对齐玩家黑金规则（`8` 黑金 → `+14` 支持度，达 `>= 30` 立即解除通牒）、动态读取 `POLICY_SLOTS.secretProject.options.*.minYear`、接入 `getTechUpgradeCost`、`robotics` Lv.2→Lv.3 前优先执行 UBI 立法（无 UBI 且非战时跳过）、富裕期自动加速秘密工程。
- `scripts/sim_headless.mjs`：仅更新 `TARGETED_SCENARIOS` 中 `star_pioneer`（开启工程加速）与 `fusion_utopia`（先升 `ai`/`space` 至 Lv.2 避开 `research_bubble` 与早期 `green_industrial_export` 抢占生态上限）；**未改动任何 Gate 1–9 阈值或公式**。
- 单测：`tests/rules_data.test.mjs`、`tests/sim.test.mjs`、`tests/world_and_peers.test.mjs`。

### 1.2 显式非目标
- 不触碰 `js/engine/chronicle_review.js`（由并行 `review-dev` 负责）。
- 不修改 `js/data/factions.js`（保留 `technocracy` `1.03` / `commune` `0.96` 财政效率差 `8` 既定不变量）。
- 不修改 `js/ui/*`、`js/main.js`、`js/i18n/*`、`css/*`、`index.html`（留交 Wave 2）。

---

## 2. 精确公式、状态字段与导出契约

### 2.1 ① 破除 `tax_haven ↔ tech_gamble` 零成本乒乓
- **状态字段**：`st.taxHavenStreak`（初始 `0`，`ensureStateCollections` 缺失补 `0`）。
- **年度推进顺序**：`stepCountryYear` 先执行 `evalSynergies(st)`，财政结算后若 `budgetFocus === 'tax_haven'` 则 `taxHavenStreak += 1`，否则归 `0`（破产强制切回 `balanced` 同步归 `0`）。因此切入避税天堂后需满 **2 个完整年度**（第 3 年结算时 `taxHavenStreak >= 2`）才激活 `world_vault`。
- **切出资本外逃**：`switchPolicy(st, 'budgetFocus', next)` 当 `prevValue === 'tax_haven' && next !== 'tax_haven'`：
  - 若 `taxHavenStreak >= TAX_HAVEN_FLIGHT_MIN_STREAK`（`3`），通过 `addInertia` 写入 2 条显式 `targetYear`（`year + 1`、`year + 2`）惯性记录：`originKey: 'inertia.capital_flight'`，`deltas: { treasury: -2.0, economy: -0.5 }`（显式 `targetYear` 避免小国 `delayYears - 1` 折叠）。
  - 无论是否触发外逃，立即重置 `st.taxHavenStreak = 0`。
- **`world_vault` 新条件**（增量保持 `{ treasury: 4, economy: 1.0, stability: 0.8 }`，`factionDeltas: { capitalists: 6, globalists: 3 }`）：
  ```js
  budgetFocus === 'tax_haven'
  && diploStance === 'neutral'
  && taxHavenStreak >= WORLD_VAULT_MIN_STREAK // 2
  && prestige >= WORLD_VAULT_MIN_PRESTIGE     // 35
  && cumulativeDebt < WORLD_VAULT_MAX_DEBT    // 60
  && debtHighStreak === 0
  ```

### 2.2 ② 三条非避税天堂正协同 + 统一科技费用函数（`SYNERGY_RULES`: `12 → 16`）

| ID | 极性 | 触发条件 | 年度指标增量 `deltas` | 派系增量 `factionDeltas` | 特殊字段 |
|---|---|---|---|---|---|
| `green_industrial_export` | `true` | `industry` && (`fusion >= 1` \|\| `robotics >= 1`) && `ecology >= 40` | `{ treasury: 3.5, ecology: 0.85, economy: 0.8, prestige: 0.4 }` | `{ workers: 3, capitalists: 4, accel: 2 }` | — |
| `allied_rd_pact` | `true` | `ally_bloc` && `tech_gamble` | `{ treasury: 2.8, tech: 0.5, prestige: 0.5 }` | `{ scholars: 4, globalists: 4 }` | `techCostDiscount: 0.20` |
| `cooperative_five_year` | `true` | `commune` && (`industry` \|\| `welfare`) && `stability >= 50` | `{ treasury: 4.5, economy: 1.1, tech: 0.5, ecology: 0.4 }` | `{ workers: 5, scholars: 2 }` | — |
| `research_bubble` | `false` | `tech_gamble` && (`(year >= 2032 && tech >= 75 && techTrackSum < 2)` \|\| `(year >= 2042 && tech >= 105 && techTrackSum < 4)`) | `{ stability: -1.1, happiness: -1.2, economy: -1.2, treasury: -2.5 }` | `{ workers: -3, capitalists: -3, scholars: -2 }` | — |

- `evalSynergies(st)` 透传 `techCostDiscount`（与既有 `projectSpeedBonus` 一致）。
- `getTechCostDiscount(st)`：累加激活协同的 `techCostDiscount`，夹紧 `[0, 0.9]`（当前 `allied_rd_pact` 激活时返回 `0.2`，否则 `0`）。
- `getTechUpgradeCost(st, trackId)`：`Math.max(1, Math.round(baseCost * (1 - getTechCostDiscount(st))))`（满级或无效轨返回 `0`）。
- 上述 3 个函数（含 `getTechTrackSum(st)`）与 `WORLD_VAULT_MIN_STREAK` 在 `js/data/causal_graph.js` 定义并在 `js/engine/sim.js` 原样再导出。

### 2.3 ③ 科技商业化分红（`js/data/techs.js` & `causal_graph.js`）
- `TECH_TRACKS.ai.passiveDeltasPerLevel.treasury = 0.25`（满级 `+1.25/yr`）
- `TECH_TRACKS.robotics.passiveDeltasPerLevel.treasury = 0.25`（满级 `+1.25/yr`）
- `TECH_TRACKS.fusion.passiveDeltasPerLevel.treasury = 0.35`（满级 `+1.75/yr`）
  - *校准说明*：初版 `0.35 / 0.35 / 0.45` 叠加 `allied_rd_pact` 后使小发展中国家 `smallExpSingRuns` 的 `PowerTop20` 触及 `8.0%–10.0%` 上沿；下调至 `0.25 / 0.25 / 0.35` 并配合 AI 奇点竞速 `0.08 → 0.12` 后，Gate 3 稳居 **`4.50%`**（`2%–8%` 区间正中），同时 5 条融资路线仍均可自给自足。
- `infinite_compute_dividend`（`tech_gamble` + `fusion >= 2`）：`deltas` 新增 `treasury: 2.5`。

### 2.4 A · 封堵 `mono_budget_tech_gamble` 单点挂机漏洞
- 新增/同步状态字段：`st.techTrackSum`（初始 `0`）、`st.policySwitchCount`（既有，成功 `switchPolicy` 自增）、`st.allyBlocYears`（初始 `0`，`diploStance === 'ally_bloc'` 年度自增）、`st.welfareUbiStreak`（初始 `0`）、`st.lastTechUpgradeYear`（初始 `2026`，`applyEffects` 中 `techTrack` 正向升级自动更新）。
- `research_bubble` 反协同（见 2.2 节）。*校准说明*：`stability` 由 `-1.6` 调至 `-1.1`、`happiness` 由 `-1.4` 调至 `-1.2`、`factionDeltas` 调至 `{ workers: -3, capitalists: -3, scholars: -2 }`，避免随机策略误触导致 Gate 2 早死超线，同时仍将 `mono_budget_tech_gamble` 的 `topTier` 从 `81.3%` 压降至 **`21.9%`**。
- 被动科技软顶（`sim.js` `stepCountryYear`）：当 `evalYear > 2026 && st.policies.budgetFocus === 'tech_gamble'` 时，令 `techSoftCeiling = 75 + getTechTrackSum(st) * 10`；若 `st.tech > techSoftCeiling && metricDeltas.tech > 0`，扣除 `POLICY_CAUSAL_EFFECTS.budgetFocus.tech_gamble.tech`（`1.8`），不低于 `0`。无需改动 `world_sim.js` 的 `computeProsperityScore(n)`（AI 国家无 `techLevels` 字段）。

### 2.5 B · 玩家可控 UBI 立法 + 福利被动解锁（`js/engine/sim.js`）
- 常量：`UBI_POLICY_COST = Object.freeze({ pc: 4, treasury: 32, minRoboticsLevel: 2 })`、`UBI_WELFARE_STREAK_YEARS = 3`、`UBI_WELFARE_MIN_ECONOMY = 55`。
- `canEnactUbi(st)` → `{ ok, reason, pcCost: 4, treasuryCost: 32 }`；`reason ∈ { null, 'dead_state', 'already_enacted', 'tech_locked', 'insufficient_pc', 'insufficient_treasury' }`。
- `enactUbiPolicy(st)`：扣除 `4 PC` 与 `32` 国库，设置 `st.flags.add('ubi')`，施加 `{ happiness: 4, stability: 3, economy: -1.5 }` 与 `{ workers: 8, tradition: 3, capitalists: -6 }`，写入 `historyLog`: `{ year, kind: 'policy_ubi' }`。
- 被动解锁：`!flags.has('ubi') && budgetFocus === 'welfare' && robotics >= 2 && economy >= 55` 连续 3 年（`st.welfareUbiStreak >= 3`）自动授予 `'ubi'`，写入 `historyLog`: `{ year: evalYear, kind: 'policy_ubi', via: 'welfare' }`；切离 `welfare` 或条件中断归 `0`。

### 2.6 D · 结局多样性（`world_sim.js` & `endings.js`）
- `world.singularityHolders`：`{ agi: null, superhuman: null, starArk: null }`。任意活跃国（玩家/同伴/AI）在 `evalYear >= 2060` 首个拥有 `'star_ark'` 时锁定 `world.singularityHolders.starArk = iso3`（纯首发里程碑，不修改 `singularityTrack`/`singularityMult`，不触发 Gate 8 奇点倍率）。
- AI 首发方舟竞赛（`tryAiSingularityRace`）：`evalYear >= 2066` 且 `starArk == null` 时，择 `tech >= 120` 最高分活跃非玩家/同伴 AI，以 `0.22/yr` 概率建成 `'star_ark'` 并占坑。
- `star_pioneer`（Tier 2, priority 5）：当 `world.singularityHolders` 含 `starArk` 键时严格要求 `starArk === st.iso3`（极简无 `starArk` 键单测夹具沿用 `hasWonder('star_ark') || (interstellar >= 4 && tech >= 170)`）。非首发建造者自然落入 Tier 3–5 强身份结局。
- `diplomatic_grand_mediator`（Tier 4, priority 14）：
  ```js
  prestige >= 80 && warsFought === 0 && !hasFlag(st, 'ever_at_war') && stability >= 65
  && (allyBlocYears >= 10 || policySwitchCount >= 4)
  ```

### 2.7 E · 第三时代 PC/国库消耗、`lowLibertyStreak` 风险、奇观高光与代理对齐
- **秘密工程加速（`sim.js`）**：
  - `RUSH_PROJECT_COST = Object.freeze({ pc: 4, treasury: 28, progressYears: 2, cooldownYears: 2 })`
  - 状态字段：`st.rushCooldownUntil`（初始 `0`）
  - `getRushCooldownRemaining(st)` → `Math.max(0, rushCooldownUntil - year)`
  - `canAccelerateSecretProject(st)` → `{ ok, reason, projectId?, pcCost, treasuryCost, progressGain?, cooldownRemaining, cooldownUntil? }`；`reason ∈ { null, 'dead_state', 'no_active_project', 'already_completed', 'rush_cooldown', 'insufficient_pc', 'insufficient_treasury' }`
  - `accelerateSecretProject(st)`：扣除 `4 PC` 与 `28` 国库，推进 `(100 / durationYears) * 2` 进度并设置 2 年冷却，记录 `{ year, kind: 'project_rush', projectId, project: projectId, progressAfter }`；若进度达 `>= 100` 立即调用共享 `completeSecretProject` 竣工。
- **长期低自由度递进压力（`sim.js`）**：`lowLibertyStreak > 20` 时每年追加 `stability -= Math.min(1.0, (streak - 20) * 0.035)`；`lowLibertyStreak > 30 && streak % 4 === 0` 时追加 `{ scholars: -0.8, globalists: -0.8, workers: -0.6 }`。
  - *校准权衡*：试验 `streak > 35` 每年 `{ scholars: -2.8, globalists: -2.8, workers: -2.2 }` 时，因 2000 年初始低自由度 UN 成员国在随机批量中成片解体，Gate 2 早死率飙升至 `31.20%`、破产 5 年恢复率跌至 `43.3%`；收敛至上述温和斜率后 Gate 2 稳守 `22.10%` / `63.4%`，`commit_regime_strongman` `rankScore` 由 `301.3` 温和回落至 `290.5`（存活 `100%`）。
- **奇观高光字段（`sim.js`）**：`completeSecretProject` 同时写入 `projectId` 与 `project` 字段至 `historyLog` 与 `recordHighlight`，同时兼容 `chronicle_review.test.mjs` 既有断言与 `review-dev` 命名转折点。
- **`auto_agent.js` 对齐**：
  - 紧急黑金安抚：`swissFund >= 8`，`spendSwissFund(st, 8, ...)`，`+14` 目标派系支持度，达到 `>= 30` 立即删除 `activeUltimatums[threatened]`。
  - 秘密工程解锁年份全部动态读取 `POLICY_SLOTS.secretProject.options[id].minYear`。
  - 科技升级费用改用 `getTechUpgradeCost(st, trackId)`。
  - 非随机策略在 `robotics` Lv.2→Lv.3 且无 `ubi` 时，优先 `enactUbiPolicy(st)`；若仍无 `ubi` 且非战时则跳过。
  - 非随机策略在 `pc >= 8 && treasury >= 90` 且有进行中秘密工程时调用 `accelerateSecretProject(st)`。

---

## 3. 新增 i18n 键清单（供 Wave 2 `i18n-sync-dev` 全 13 语种同步）

> `scripts/validate_i18n.mjs` 第 300 行与 `tests/i18n_and_ui_core.test.mjs` 第 447 行会自动校验所有 `SYNERGY_RULES` 对应的 `synergy.<id>` 键。所有新键均归入 `js/i18n/locales/<lang>/ui.js`。

| 键名 | 占位符 | 建议 `zh-CN` 文案 | 建议 `en` 文案 |
|---|---|---|---|
| `synergy.green_industrial_export` | — | `正协同【绿色工业出口】` | `Synergy [Green Industrial Exports]` |
| `synergy.allied_rd_pact` | — | `正协同【盟友联合研发】` | `Synergy [Allied R&D Pact]` |
| `synergy.cooperative_five_year` | — | `正协同【合作社五年计划】` | `Synergy [Cooperative Five-Year Plan]` |
| `synergy.research_bubble` | — | `反协同【纸面科研泡沫】` | `Anti-Synergy [Paper Research Bubble]` |
| `inertia.capital_flight` | — | `离岸资本外逃` | `Offshore Capital Flight` |
| `policy.action.enact_ubi` | — | `颁布全民基本收入（UBI）` | `Enact Universal Basic Income (UBI)` |
| `policy.action.ubi_enacted` | — | `UBI 已立法生效` | `UBI Enacted` |
| `policy.action.ubi_welfare_hint` | `{cur}`, `{need}` | `或维持福利预算满 {need} 年自动解锁（{cur}/{need}）` | `Or hold Welfare budget for {need} yrs ({cur}/{need})` |
| `policy.action.rush_project` | `{years}` | `加急推进工程（+{years} 年进度）` | `Accelerate Project (+{years} yrs)` |
| `policy.world_vault_ramp` | `{cur}`, `{need}` | `离岸信任累积中（{cur}/{need} 年）` | `Building offshore trust ({cur}/{need} yrs)` |
| `policy.tech_discount_badge` | `{pct}` | `盟友研发 -{pct}%` | `Allied R&D -{pct}%` |
| `hud.reason_rush_cooldown` | `{years}` | `工程加急冷却中，还需等待 {years} 年` | `Project rush on cooldown ({years} yrs remaining)` |
| `hud.reason_no_active_project` | — | `当前没有进行中的秘密工程` | `No active secret project` |
| `hud.reason_already_enacted` | — | `该法案已颁布生效` | `Already enacted` |

### Wave 2 非所属单测夹具适配提示
- `tests/policy_brief.test.mjs`（`L211, 239, 274, 319, 329`）：`world_vault` 预览夹具需补充 `taxHavenStreak: 2`（或改测 `policy_brief.js` 新爬坡预览）。
- `tests/cabinet_advisor.test.mjs`（`L1383-1395`）：`vaultSt` 夹具 `cumulativeDebt: 210, debtHighStreak: 1` 已不再满足 `world_vault` 信用门槛，需改为合法 `world_vault` 状态（`taxHavenStreak: 2, cumulativeDebt < 60, debtHighStreak: 0`）。
- `tests/i18n_and_ui_core.test.mjs`（`L447`、`L1568-1617`）：补齐 4 个新 `synergy.*` 文案键，并为 `SGP` 渲染夹具补 `st.taxHavenStreak = 2`。
- `tests/loop_controller.test.mjs`（`L2867`）：对齐 `tax_haven` 行内爬坡预览或 `taxHavenStreak: 2`。

---

## 4. 验证与前后校准指标

### 4.1 `scripts/sim_headless.mjs` 9/9 PASS（`2,229` 局，`55.97s`）
- **Gate 1**：`nanErrors=0, moodFailures=0/22751`
- **Gate 2**：`earlyDeath=22.10% (221/1000)`（目标 `10%–25%`），`era1Annex=0`，`bankruptRecovered5y=246/388 (63.4%)`（目标 `>= 50%`）
- **Gate 3**：`smallPool=112`，`devProspTop30=74.50%`（`> 30%`），`expSingPowerTop20=4.50%`（`2%–8%`），`top10ContourViolations=0`
- **Gate 4**：`onceRepeats=0`，`kind<8y=0.59% (356/60612)`（`< 10%`）
- **Gate 5**：`powerTop20Ratio=1.245`（`<= 1.5`），`prospTop30Ratio=1.082`（`<= 1.5`），`minTopTier=49.50%`（`>= 15%`）
  - `tech`: `alive=92.5% | PowerTop20=30.5% | ProspTop30=79.0% | TopTier=79.0%`
  - `military`: `alive=78.0% | PowerTop20=10.5% | ProspTop30=44.5% | TopTier=49.5%`
  - `tax_haven`: `alive=92.0% | PowerTop20=24.0% | ProspTop30=73.0% | TopTier=75.0%`
  - `balanced`: `alive=86.0% | PowerTop20=24.5% | ProspTop30=66.5% | TopTier=66.5%`
- **Gate 6**：`targeted=29/29 (missing: [])`，`natural=22/29 (75.9%)`（`>= 75%`）
- **Gate 7**：`swissViolations=0, probeSwiss=true, lowLibRevolt=true, revoltEvent=true`
- **Gate 8**：`singViolations=0, gdpCapViolations=0, peerLockViolations=0`
- **Gate 9**：`n=1829, mean=29.18, p10=27.0, p50=29.0, p90=32.0`

### 4.2 前后对比（`91ca3a7` 基线 vs 改动后，64 国分层同种子配对）

| 指标 / 策略 | 基线 (`91ca3a7`) | 改动后（原探针脚本） | 改动后（接入 UBI / 加速） |
|---|---|---|---|
| `rawScore` 探索/单调比 | `3.982x` | `7.961x` | `7.963x` |
| `rankScore` 探索/单调比 | `1.119x` | `1.512x` | `1.515x` |
| `progressScore` 探索/单调比 | `2.845x` | `5.103x` | `5.202x` |
| `topTier_pct` 探索/单调比 | `1.096x` | `3.922x` | `3.922x` |
| `mono_budget_tech_gamble` (`topTier` / `rank` / `prog`) | `81.3%` / `281.6` / `88.4` | `21.9%` / `193.2` / `45.6` | `21.9%` / `193.2` / `45.6` |
| `precise_synergy_opt` (`alive` / `topTier` / `rank` / `prog`) | `96.9%` / `89.1%` / `315.1` / `251.5` | `98.4%` / `85.9%` / `307.8` / `252.6` | `98.4%` / `85.9%` / `308.5` / `257.5` |
| `human_attentive` (`alive` / `dissolved` / `topTier` / `rank` / `negSyn`) | `90.6%` / `5` / `75.0%` / `260.0` / `14.1%` | `90.6%` / `5` / `76.6%` / `261.6` / `14.3%` | **`98.4%` / `0` / `84.4%` / `289.7` / `0.4%`** |
| `human_casual` (`alive` / `topTier` / `rank`) | `98.4%` / `76.6%` / `271.7` | `98.4%` / `76.6%` / `266.4` | `98.4%` / `76.6%` / `266.4` |
| `commit_regime_commune` (`alive` / `topTier` / `rank` / `prog` / `techSum`) | `89.1%` / `45.3%` / `212.5` / `70.5` / `3.9` | `92.2%` / `64.1%` / `244.4` / `115.8` / `8.6` | `92.2%` / `64.1%` / `244.4` / `115.8` / `8.6` |
| `commit_regime_technocracy` (`alive` / `topTier` / `rank` / `prog`) | `89.1%` / `89.1%` / `314.6` / `263.0` | `92.2%` / `92.2%` / `320.5` / `271.6` | `92.2%` / `92.2%` / `320.5` / `271.6` |
| `no_input` `diplomatic_grand_mediator` 占比 | `54.7%` (`35/64`) | **`0.0%` (`0/64`)** | **`0.0%` (`0/64`)** |
| `star_pioneer` 占比：`precise_synergy_opt` / `technocracy` / `parliament` / `auto_tax_haven` | `81.3%` / `84.4%` / `64.1%` / `65.6%` | `40.6%` / `48.4%` / `31.3%` / `29.7%` | `54.7%` / `48.4%` / `31.3%` / `29.7%` |

### 4.3 16 国 × 2 种子（32 局/路线）五条科技融资路线横向对比

| 路线 | 存活率 | `TopTier` | 均 `rankScore` | 均 `techSum` | 均奇观数 | 均破产 | 前三结局 |
|---|---:|---:|---:|---:|---:|---:|---|
| `vault_gamble` | `100.0%` | `100.0%` | `372.8` | `29.9` | `3.1` | `0.0` | `diplomatic_grand_mediator:14, star_pioneer:12, agi_hegemon:3` |
| `industry_gamble` | `100.0%` | `100.0%` | `372.3` | `30.0` | `3.1` | `0.0` | `star_pioneer:15, diplomatic_grand_mediator:9, green_ark_guardian:4` |
| `allied_gamble` | `100.0%` | `93.8%` | `356.0` | `26.3` | `2.6` | `0.5` | `diplomatic_grand_mediator:13, green_ark_guardian:7, star_pioneer:7` |
| `balanced_gamble` | `100.0%` | `93.8%` | `354.0` | `27.0` | `2.7` | `0.3` | `diplomatic_grand_mediator:16, star_pioneer:5, green_ark_guardian:3` |
| `commune_route` | `87.5%` | `75.0%` | `298.1` | `21.1` | `2.0` | `1.1` | `green_ark_guardian:10, star_pioneer:6, iou_perpetual:5` |

> 16 国样本：`USA, CHN, DEU, JPN, FRA, IND, BRA, KOR, SGP, SWE, POL, MEX, ARM, CHL, VNM, NGA`（种子 `101, 202`）。`industry_gamble` 与 `vault_gamble` 在排名分（`372.3` vs `372.8`）与科技满级数（`30.0` vs `29.9`）上完全并驾齐驱，全部 5 条路线均达到 `75%–100%` TopTier 且结局分化鲜明。
