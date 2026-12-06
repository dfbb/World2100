# World 2100 · 复合结局、ZzFX 音效、内阁意识形态张力、第二时代双波解锁与数值平衡设计文档

- **日期**：2026-12-06
- **基线提交**：`main` @ `fc1bb61db725f9f50da7392f7ccc61aecda7a91b`（`fc1bb61`）
- **架构前提**：零构建、零运行时依赖 Vanilla JS ES Modules；Wave 1（引擎/数据/音频/建议纯逻辑）与 Wave 2（DOM/CSS/13 语种 i18n/缓存版本戳）分波交付
- **缓存防脏版本戳**：`?v=20261206b`（Wave 2 统一切换，替代 `20261206a`）
- **状态**：已获批实施（Wave 1 核心实现完成并通过 9/9 蒙特卡洛门禁）

---

## 1. 范围与显式非目标

### 1.1 获批实施项（#2–#6）
- **#2 复合结局与 Lv.4 科技结局降级**：保留全部 29 个结局 ID 与 `evaluateEnding` 向后兼容字段；仅 3 个真奇观/全球独占奇点保留在 Tier 2；将 4 个非独占 Lv.4 科技/第二时代工程结局降级至强身份 Tier 3–5 结局之后、泛化兜底结局之前；新增 `subBadges`（`0..2` 枚兼容副徽章）。
- **#3 ZzFX v1.4.0 复古程序化音效**：引入 MIT 协议 `ZzFXMicro.js` v1.4.0（改为严格懒加载 `AudioContext`，零顶层副作用），封装 `sfx_bridge.js`（10 组 DQ 风格短音效、手势解锁、防抖与全局密度上限、`localStorage` 持久化开关）。
- **#4 内阁六卿意识形态张力**：在 `cabinet_advisor.js` 既有 6 卿建言与一键执行之上，新增结构化 `tradeoffs`（0–3 条具体代价）、`dissent`（严格异位大臣 1 行反讽异议）与 `stance`（`'cautious' | 'bold' | null` 对比标签），并遵守离岸黑金 2 年冷却。
- **#5 第二时代双波解锁与行内协同预览**：将 `robotics`、`space` 与 `space_elevator` 的 `minYear` 由 `2026` 延至 `2034`（保留 `ai`、`biotech`、`fusion`、`immortality`、`ai_overlord` 为 `2026`）；在 `policy_brief.js` 扩展 `diffSynergies` 增量字段、`.quick-chip` 行内 `synergyBadge` 与 `buildTechBriefBadge`。
- **#6 数值平衡与黑金约束**：收紧 `budgetFocus.military` 与 `world_vault` 协同收益；收窄 `technocracy` 与 `commune` 年度财政差（`16 -> 8`）；新增离岸黑金 2 年冷却（`swissCooldownUntil`）及随 `secretLedger.length` 递增、上限 `2.0x` 的泄密惩罚。

### 1.2 显式非目标（Non-Goals）
- **严格跳过 #1 跨局元进度（Meta layer）**：不新增任何跨局解锁、局外天赋树、永久加成、成就点数商店或跨局存档状态，保持每局 193 国 `2000–2100` 公平独立开局。
- **不放宽 9 项无头蒙特卡洛门禁阈值**：`scripts/sim_headless.mjs` 仅允许调整纯玩法 `TARGETED_SCENARIOS` 策略脚本以适配降级后的结局优先级，禁止修改任何 Gate 1–9 判定公式或阈值。
- **不新增硬编码中文与违规内容**：逻辑 JS（除 `js/i18n/locales/`、`js/data/countries_193.js`、`js/i18n/index.js` 外）零 CJK；严格保持 193 个 UN 会员国、`2000–2100` 时间跨度、零在世政治人物、零歧视/灭绝措辞。

---

## 2. 精确公式与模块契约

### 2.1 #2 复合结局与优先级重排（`js/data/endings.js`）

`ENDINGS` 保持 29 个唯一 ID、严格递增 `priority`（`1..29`）且保留各自 `tier` 值（4 个降级结局保持 `tier: 'singularity'`，确保 `chronicle_review.js` 等既有消费者向后兼容）。

| 优先级段 | 分组 | 结局 ID | `tier` |
|---|---|---|---|
| `1..4` | Tier 1 早期崩塌中断 | `nuked`, `submerged`, `annexed`, `dissolved` | `collapse` |
| `5..7` | Tier 2 真奇观 / 全球独占奇点 | `star_pioneer`, `superhuman_island`, `agi_hegemon` | `singularity` |
| `8..11` | Tier 3 小国逆袭与扩张 | `mini_juggernaut`, `cloud_republic`, `small_rich_paradise`, `iron_conqueror` | `comeback` |
| `12..15` | Tier 4 大国与地缘站位 | `century_superpower`, `nuclear_deterrence_empire`, `diplomatic_grand_mediator`, `green_ark_guardian` | `hegemon` |
| `16..22` | Tier 5 强身份 / 讽刺政体 | `iou_perpetual`, `tax_haven_monarch`, `financial_magician`, `shadow_kleptocracy`, `cyber_dystopia_censor`, `oligarch_shareholder_state`, `commune_dreamer` | `satire` |
| `23..26` | Tier 5b 降级非独占 Lv.4 科技 / 二时代工程 | `cyber_deity`, `immortal_aristocracy`, `orbital_ascension`, `fusion_utopia` | `singularity` |
| `27..28` | Tier 5c 泛化 / 温和存活兜底 | `chill_island_watcher`, `turbulent_survivor` | `satire` |
| `29` | Tier 6 默认兜底 | `ordinary_century` | `default` |

**谓词核查说明**：`cyber_deity`（`ai_overlord`）、`immortal_aristocracy`（`immortality`）、`orbital_ascension`（`space_elevator`）保留原有 `hasWonder(...) || hasFlag(...) || getTechLevel(...) >= 4` 完整谓词，`fusion_utopia` 保持纯科技 `fusion >= 4 && ecology >= 65 && economy >= 65`。三项第二时代秘密工程在自然 2,200 局中被 AI 分别建成 804 / 666 / 525 次，不属于全球独占奇点或第三时代 `star_ark`，故整体置于 `23..26`：既让位于全部 15 个强身份 Tier 3–5 结局（`8..22`），又高于泛化兜底 `chill_island_watcher` / `turbulent_survivor`（避免早期破产一次后逆袭建成科技奇观却被判为普通动荡幸存者，同时维持自然结局覆盖率 `>= 75%`）。

**`evaluateEnding(st, world)` 返回契约**：
```js
{
  id, tier, priority, titleKey, summaryKey,
  keywords, keywordKeys, // 均保留 4 个 ending.<id>.kw1..kw4
  subBadges: Array<{ id: string, titleKey: string, tier: string }> // 长度 0..2
}
```
- **副徽章筛选规则**：
  1. 扫描 `ENDINGS` 收集全部命中项；首项为 `primary`（无命中回退 `ordinary_century`）。
  2. 永远排除 `primary.id`、`ordinary_century` 及所有 `tier === 'collapse'` 项（防止存活局带死亡徽章，也防止 `nuked` 叠 `dissolved`）。
  3. 若 `primary.tier === 'collapse'`，额外排除 `turbulent_survivor`、`chill_island_watcher`、`cloud_republic` 等隐含“存活/避险成功”的矛盾徽章。
  4. 互斥对过滤：`turbulent_survivor` ↔ `chill_island_watcher`；`diplomatic_grand_mediator` ↔ `{ iron_conqueror, nuclear_deterrence_empire }`（主结局与已选副徽章均校验）。
  5. 强身份与科技徽章优先于 `chill_island_watcher`、`turbulent_survivor` 排序，截断至最多 `2` 枚。直接复用既有 `ending.<id>.title` 键（13 语种已就绪）。
- **状态流转**：`sim.js` 不持有 `ending`；`js/main.js` `_enterEnd()` 将 `evaluateEnding(this.st, worldCtx)` 写入 `this.ending` 并经 `vm.ending` 传入 `renderEndScreen` 与 `poster.js`（二者亦在缺省时直接调用 `evaluateEnding`），因此 `subBadges` 自动透传，无需修改 `sim.js` 状态字段。

---

### 2.2 #3 ZzFX 复古程序化音效（`js/vendor/zzfx/*`, `js/ui/sfx_bridge.js`）

- **上游来源**：`KilledByAPixel/ZzFX` `master` commit `ac5a4727a44e5506a12f7340087e0b889cfd69dc`（`ZzFXMicro.js` v1.4.0，MIT License，`Copyright (c) 2019 Frank Force`）。
- **关键改造（`js/vendor/zzfx/zzfx.js`）**：移除顶层 `new AudioContext`，改为 `getAudioContext()` / `unlockAudioContext()` 懒加载与 headless 安全降级；默认音量 `ZZFX_DEFAULT_VOLUME = 0.25`、`ZZFX_SAMPLE_RATE = 44100`；导出 `zzfxG`（纯数学采样生成，Node 可直接测试）、`zzfxP`、`zzfx`、`zzfxV`、`getMasterVolume`、`setMasterVolume`、`resetAudioContext`。
- **桥接层（`js/ui/sfx_bridge.js`）**：
  - 存储键：`SFX_STORAGE_KEY = 'world2100_sfx_enabled'`，默认开启（`true`），写入 `'1'` / `'0'`，读取兼容 `'true'` / `'false'` 与异常存储回退。独立于 `prefers-reduced-motion`。
  - 10 组预设（`SFX_PRESETS` + 多声部 `SFX_SEQUENCES`）：`ui_click`、`policy_stamp`、`tech_upgrade`、`swiss_clink`、`advisor_alert`、`event_news`、`milestone_fanfare`、`era_bell`、`crisis_alarm`、`ending_chord`。
  - 保护机制：分预设防抖冷却（`SFX_COOLDOWNS_MS`，`45ms–500ms`）+ 全局密度上限（`5` 次 / `300ms`）；导出 `initSfx`（幂等挂载一次性 passive `pointerdown`/`keydown` 解锁监听并返回 teardown）、`unlockSfx`、`playSfx`、`isSfxEnabled`、`setSfxEnabled`、`toggleSfx`、`renderPresetSamples`、`resetSfxState`。

---

### 2.3 #4 内阁六卿意识形态张力（`js/ui/cabinet_advisor.js`）

保留全部既有导出与 6 卿角色集合（`finance` / `military` / `tech` / `diplomacy` / `interior` / `broker`），每条建言新增 3 个纯数据字段（零硬编码文案）：
- **`tradeoffs`**（`0..3` 项，确定性顺序：`anti_synergy` → `lost_synergy` → `leak_prob` → 最大负面年化 `metric` [预留 1 位给最不满 `faction`] → 无负面年化指标时补充一次性 `cost`）：
  - `{ kind: 'metric', metric, delta }`（`delta < 0`）
  - `{ kind: 'faction', factionId, strong }`
  - `{ kind: 'anti_synergy', synergyId }` / `{ kind: 'lost_synergy', synergyId }`
  - `{ kind: 'leak_prob', deltaPct, afterPct }`（基于 `computeScandalLeakProb` 前后差值）
  - `{ kind: 'cost', amount, currency: 'treasury' | 'swiss' }`
- **`dissent`**：`null` 或 `{ role, key, params }`，严格保证 `dissent.role !== advisor.role` 且 `dissent.role ∈ ADVISOR_ROLES`；`params` 附带 `factionKey`/`synergyKey`/`metricKey` 供 `render.js` 翻译插值。
- **`stance`**：`'cautious' | 'bold' | null`；当 `recommendations.length >= 2` 且风险强度分差 `>= 0.2` 时标记（不改变既有主/次排序）。
- **黑金冷却联动**：防御性读取 `Math.max(0, (st?.swissCooldownUntil ?? 0) - (st?.year ?? 0))`；常规低派系提示在冷却期转为 `holdKey: 'advisor.swiss_cooldown'`（`{ years }`），紧急通牒/悬崖建言保留诚实条目并标 `executable: false`、`cooldownRemaining: years`、`disabledReasonKey: 'advisor.swiss_cooldown'`。

---

### 2.4 #5 第二时代双波解锁与行内协同预览

**数据层双波解锁（`js/data/techs.js`, `js/data/factions.js`）**：

| 波次 | 时代 | `minYear` | 科技轨（`TECH_TRACKS`） | 秘密工程（`POLICY_SLOTS.secretProject`） |
|---|---|---|---|---|
| Era 1 | 1 | `2020` | — | `nuke` |
| Era 2 · Wave 1 | 2 | `2026` | `ai`, `biotech`, `fusion` | `immortality`, `ai_overlord` |
| Era 2 · Wave 2 | 2 | `2034` | `robotics`, `space` | `space_elevator` |
| Era 3 | 3 | `2060` | `interstellar` | `star_ark` |

**预览模型层（`js/ui/policy_brief.js`）**：
- `diffSynergies(beforeState, afterState)`：导出并返回 `{ gainedSynergies, lostSynergies }`，每项 `{ id, labelKey, positive, deltas }`。
- `buildSynergyBadge(gained, lost)` 与 `model.synergyBadge`：当前激活/已竣工/满级/无差异时为 `null`；否则返回 `{ kind: 'gain_pos'|'gain_neg'|'clear_neg'|'lose_pos'|'mixed', tone, labelKey, gainedPosCount, gainedNegCount, lostPosCount, lostNegCount, netDeltas /* top 2 by |value| */, primaryId }`。
- `buildTechBriefBadge(st, techId)`：返回 `eraWave`（`1 | 2`）、`lockedUntilYear`、`yearsUntilUnlock`、`synergyBadge`、`activeSynergies`、`unlocksProjects` 等字段，支持 `.quick-chip` 与科技项免悬停行内展示（含移动端）。
- `buildSwissBriefModel(st, factionId?, amount?)`：新增 `cooldownRemaining`，`status` 优先级为 `'cooldown' > 'ready' > 'insufficient_swiss'`。

---

### 2.5 #6 数值平衡、黑金冷却与泄密惩罚递增

**静态常数调整**：

| 文件 | 目标项 | 调整前 | 调整后 |
|---|---|---|---|
| `js/data/causal_graph.js` | `POLICY_CAUSAL_EFFECTS.budgetFocus.military.tech` | `1.0` | `0.35` |
| `js/data/causal_graph.js` | `POLICY_CAUSAL_EFFECTS.budgetFocus.military.economy` | `0.55` | `0.15` |
| `js/data/causal_graph.js` | `POLICY_CAUSAL_EFFECTS.budgetFocus.military.treasury` | `-1.2` | `-2.0` |
| `js/data/causal_graph.js` | `SYNERGY_RULES['world_vault'].deltas.treasury` | `7` | `4` |
| `js/data/causal_graph.js` | `SYNERGY_RULES['world_vault'].deltas.economy` | `1.5` | `1.0` |
| `js/data/factions.js` | `REGIME_DEFS.technocracy.treasuryEfficiency` | `1.06` | `1.03` |
| `js/data/factions.js` | `REGIME_DEFS.commune.treasuryEfficiency` | `0.92` | `0.96` |
| `js/data/factions.js` | `REGIME_DEFS.commune.deltas.treasury` | `-2` | `-1` |

*财政差核验*（`ANNUAL_REVENUE_BASE = 100`）：
- 调整前：`technocracy = +6`，`commune = -8 + (-2) = -10`，年差 `16`。
- 调整后：`technocracy = +3`，`commune = -4 + (-1) = -5`，年差 `8`。

**黑金 2 年冷却（`js/engine/sim.js`）**：
- `SWISS_COOLDOWN_YEARS = 2`；`createCountryState` 初始化 `swissCooldownUntil: 0`；`ensureStateCollections` 对缺失/非有限历史快照默认补 `0`。
- `getSwissCooldownRemaining(state)`：返回 `Math.max(0, Number(state?.swissCooldownUntil ?? 0) - Number(state?.year ?? 0))`（非有限值安全回退 `0`）。
- `spendSwissFund(st, amount, reasonKey)`：
  - 冷却校验置于余额校验之前：若 `cooldownRemaining > 0`，返回 `{ ok: false, reason: 'swiss_cooldown', cooldownRemaining, cooldownUntil }`（**与外交 `'cooldown'` 区分**，避免误用 `hud.reason_cooldown` 外交文案），不扣款、不写 `secretLedger`。
  - 成功后写入 `st.swissCooldownUntil = year + 2`，返回 `{ ok: true, remaining, ledgerCount, cooldownUntil }`。

**泄密惩罚随账本递增（`js/engine/sim.js`）**：
- 基础惩罚：`SCANDAL_LEAK_BASE_PENALTY = { prestige: -6, stability: -5, happiness: -4 }`。
- 倍率公式：`computeScandalLeakScale(ledgerLen) = min(2.0, 1 + max(0, count - 1) * 0.25)`（`count <= 0` 返回 `1.0`；`SCANDAL_LEAK_SCALE_STEP = 0.25`、`SCANDAL_LEAK_MAX_SCALE = 2.0`）。
- 惩罚取整：`computeScandalLeakPenalty(stOrCount)` 对每项取 `-Math.round(|base| * scale)`：
  - `1` 笔（`1.00x`）：`{ prestige: -6, stability: -5, happiness: -4 }`
  - `2` 笔（`1.25x`）：`{ prestige: -8, stability: -6, happiness: -5 }`
  - `3` 笔（`1.50x`）：`{ prestige: -9, stability: -8, happiness: -6 }`
  - `4` 笔（`1.75x`）：`{ prestige: -11, stability: -9, happiness: -7 }`
  - `>= 5` 笔（`2.00x` 上限）：`{ prestige: -12, stability: -10, happiness: -8 }`
- `stepCountryYear` 触发 `scandal_leak` 时应用 `leakPenalty`，并在 `historyLog` 条目中保留 `year, kind, ledgerCount` 的同时附加 `scale` 与 `penalty`。

---

## 3. Wave 2 缓存防脏与 i18n 接入点

### 3.1 `?v=20261206b` 替换清单（Wave 2 执行）
- `index.html:43–45`（`main.css`、`dq-theme.css`、`newspaper.css`）及 `index.html:51`（`js/main.js`）
- `js/i18n/index.js:292`（`export const LOCALE_BUNDLE_VERSION = '20261206b';`）
- `tests/i18n_and_ui_core.test.mjs:2011`（版本戳断言同步）

### 3.2 新增 UI i18n 键汇总（13 语种齐备）
- **#2 复合结局胶水键（3 键）**：`end.sub_badges_label`、`end.sub_badge_prefix`、`poster.sub_badges_label`（副徽章标题直接复用 `ending.<id>.title`）。
- **#6 黑金冷却提示键（1 键）**：`hud.reason_swiss_cooldown`（参数 `{years}`；与外交 `hud.reason_cooldown` 分离）。
- **#3 音效顶栏键（2 键）**：`ui.theme_sfx_on`、`ui.theme_sfx_off`。
- **#4 / #5 建议与协同预览键（23 键）**：见 `advisor-dev` 交付清单（`policy.synergy_badge.*` 5 键、`tech.badge.*` 2 键、`advisor.swiss_cooldown`、`advisor.stance.*` 2 键、`advisor.tradeoff_label`、`advisor.dissent_label`、`advisor.dissent.*` 11 键）。

---

## 4. 无头蒙特卡洛 9/9 门禁实测对比（`node scripts/sim_headless.mjs`）

| 门禁 | 基线（`fc1bb61`） | 调整后 | 结果 |
|---|---|---|---|
| Gate 1（异常 / NaN / 100 格情绪） | `nan=0`, `moodFail=0/22896` | `nan=0`, `moodFail=0/22821` | PASS |
| Gate 2（早死 `10–25%` / Era1 零吞并 / 破产 5 年恢复） | `18.60%` (`186/1000`), `annex=0`, `259/380 (68.2%)` | `19.80%` (`198/1000`), `annex=0`, `262/381 (68.8%)` | PASS |
| Gate 3（小国逆袭与 Top10 轮廓） | `devProspTop30=75.00%`, `expSingPowerTop20=4.50%`, `viol=0` | `devProspTop30=71.50%`, `expSingPowerTop20=4.00%`, `viol=0` | PASS |
| Gate 4（防重复 `once=0`, `<8y <10%`） | `once=0`, `1.67%` (`1040/62425`) | `once=0`, `1.33%` (`822/61674`) | PASS |
| Gate 5（反单一强势策略 `<=1.5`, 底线 `>=15%`） | `p20=1.020`, `pr30=1.064`, `minTopTier=52.00%` | `p20=1.041`, `pr30=1.110`, `minTopTier=38.00%` | PASS |
| Gate 6（结局覆盖：定向 `100%` + 自然 `>=75%`） | `targeted=29/29`, `natural=24/29 (82.8%)` | `targeted=29/29`, `natural=22/29 (75.9%)` | PASS |
| Gate 7（黑金隔离与自由红线 `<25`） | `swissViol=0`, `probe=true`, `revolt=true` | `swissViol=0`, `probe=true`, `revolt=true` | PASS |
| Gate 8（奇点独占 / GDP `1.6x` / 2000–2026 锁定） | `0 / 0 / 0` | `0 / 0 / 0` | PASS |
| Gate 9（节奏密度 `mean 26–36, P10>=20, P90<=44`） | `n=1850`, `mean=29.89`, `p10=27`, `p50=30`, `p90=33` | `n=1842`, `mean=29.61`, `p10=27`, `p50=29`, `p90=32` | PASS |

**4 策略 200 局对比（TopTier / ProspTop30 / PowerTop20 / Alive）**：
- `tech`：`75.0% -> 75.5%` | `75.0% -> 75.5%` | `25.0% -> 24.5%` | `92.5% -> 93.5%`
- `military`：`52.0% -> 38.0%` | `50.5% -> 33.5%` | `7.5% -> 9.0%` | `74.0% -> 76.5%`
- `tax_haven`：`71.0% -> 66.5%` | `70.5% -> 65.5%` | `19.0% -> 19.5%` | `84.5% -> 83.0%`
- `balanced`：`69.0% -> 68.5%` | `68.5% -> 68.0%` | `25.5% -> 25.5%` | `90.5% -> 88.5%`
