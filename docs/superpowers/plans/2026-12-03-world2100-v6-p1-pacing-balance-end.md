# World 2100 v6-P1（交互节奏、双选平衡、结算深化）Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 World 2100 从「连年阻塞弹窗 + 单选/优劣解 + 简陋结算」升级为 `one-in-8b` 式三栏滚动节奏（均值 26–36 次弹窗/百年）、全量严格 2 选 1 无支配解事件、以及 193 国 7 维可切换榜单与动态百年综述结算页（`zh-CN` + `en` 基准先交付）。

**Architecture:** 在 `sim.js`/`world_sim.js` 增补轻量百年遥测并保证快照序列化完整；在 `event_runner.js` 引入硬必发层 + `gap` 概率门控与 `applyAmbientLog`，在 `main.js` 实现可中断的 `40ms/年` 动画快进；用 11 维效用向量 `validateOptionBalance()` 锁死全部交互事件为 2 个可点击且非支配的选项；新增纯逻辑 `chronicle_review.js` 与 `review.js`（`zh-CN`/`en`），最后重构纯逻辑 RTL 三栏主屏与 193 国结算页并同步海报。

**Tech Stack:** Pure HTML5 + ES Modules (Node `v24`, `node --test`), Zero runtime dependencies, Headless Google Chrome 157 for E2E smoke.

**Spec:** `docs/superpowers/specs/2026-12-03-world2100-v6-overhaul-design.md` (§1–§4, §7 P1, §8)

## Global Constraints

- 严格 193 个联合国会员国，时间跨度 2000–2100，2000–2026 零吞并 + `histVal` 锁死 + 陪跑国 `selfStack` 快照一键接管。
- 零构建、零运行时依赖（`devDependencies` 仅 `flag-icons`、`sharp`）。
- 逻辑文件零硬编码中文；基调为冷幽默讽刺史书体，零在世政治人物、零疆域争端、零歧视；`classroomMode` 核/崩溃权重 `<= 0.1`。
- 纯逻辑 RTL CSS（`0` 物理 `left`/`right` 布局属性），`1280×800` 与 `390×844` 零横向溢出。
- P1 阶段 `zh-CN` 与 `en` 达到 0 错误 0 警告；其余 11 语种通过 `js/i18n/index.js` 既有英文字段级回退安全运行（零报错），统一在 P2 末补齐。
- 禁止在主会话直接 `read_file` `.png`/`.jpg` 文件；`git push` 前必须经用户明确确认。

## Review Focus

- **Era 1 同年多精确史实撞车**（如 `USA` 2025 年 2 条精确事件）：必须仅弹最高权重 1 条，另一条写入 `world_headline` 非阻塞编年史，不能丢事件或连弹 2 次。（Pinned in Task 2）
- **陪跑国接管与 `restoreCountryState` 旧快照兼容**：老存档或 2026 年快照缺少 P1 新增遥测字段（如 `peakPowerRank`、`highlights`、`lastMajorEventYear`）时不得出现 `NaN` / `undefined` 崩溃。（Pinned in Task 1）
- **假双选死锁（`cond` 失败或 `pc`/`swissFund`/`treasury` 为 0）**：交互事件 2 个按钮必须始终 `enabled === true`（国库走债务滚动、其余走 `fallbackOption`），同时 `swissFund` 降级不得泄露 Gate 7 黑金收益。（Pinned in Task 3 & Task 4）
- **`stepToChoice` 快进中途暂停 / 切页 / 触发死亡**：必须清理动画定时器，不能出现双定时器重叠或越界到 2101 年。（Pinned in Task 2）
- **提前死亡国家（如 2018 年解体）与 11 语种英文回退结算页**：`chronicle_review.js` 仅 1 个 `eraStamp` 时不报错；`ar` RTL 与 `de` 超长词在 `390×844` 193 国榜单与三栏主屏零横向溢出。（Pinned in Task 5 & Task 6）

## File Structure

- Create: `js/engine/chronicle_review.js` — 纯逻辑 6 段动态百年综述、6 维 `S/A/B/C/D` 成绩单与 18+ 史官毒舌评语生成器。
- Create: `js/i18n/locales/zh-CN/review.js`, `js/i18n/locales/en/review.js` — 综述双基准语言包（导出 `REVIEW_COPY`）。
- Create: `tests/v6_p1_pacing_balance.test.mjs`, `tests/chronicle_review.test.mjs` — P1 节奏、平衡校验与综述专项单测。
- Modify: `js/engine/sim.js`, `js/engine/world_sim.js`, `js/engine/peers.js` — 百年遥测与初始对照字段 + 序列化兼容。
- Modify: `js/engine/event_runner.js`, `js/main.js` — 弹窗概率门控、`world_headline`、`applyAmbientLog`、`getAvailableOptions` 零禁用、动画版 `stepToChoice`。
- Modify: `scripts/validate_events.mjs`, `scripts/validate_i18n.mjs`, `scripts/sim_headless.mjs` — `validateOptionBalance`、预警并集校验、`review.js` 校验、`applyAmbientLog` 接入与 Gate 9 弹窗密度门禁。
- Modify: `js/data/events/{chains,history_2000_2026,culture_small,common,choices,future_tech,nations_top20}.js` — 补齐 30 chain + 28 targetOptions + 3 sea-level 2-opt + 3 swissFund fallback + 重调 247 组超标主选项数值。
- Modify: `js/i18n/index.js`, `js/i18n/locales/{zh-CN,en}/{ui,events_chains,events_history,events_culture_a,events_culture_b,events_common_choices,events_choices_a,events_choices_b,events_future_a,events_future_b,events_nations}.js` — 可选 `review` 加载与新增文案。
- Modify: `js/ui/{render,newspaper,poster,scene_banner}.js`, `css/{main,newspaper,dq-theme}.css` — 三栏主屏、内联施政快捷条、日志微 delta 标签、193 国 7 维榜单、综述展示与海报同步。

---

### Task 1: State Telemetry & Snapshot Compatibility

**Files:**
- Modify: `js/engine/sim.js:257-380`, `js/engine/sim.js:389-453`, `js/engine/sim.js:780-1087`
- Modify: `js/engine/world_sim.js:380-465`
- Test: `tests/sim.test.mjs`

**Interfaces:**
- Consumes: `COUNTRIES_BY_ISO3`, `computeInitRankMaps` (`js/engine/sim.js`)
- Produces:
  - `CountryState` fields: `initGdp`, `initGdpPpp`, `initMetrics` (8-key object), `peakPowerRank`, `peakPowerYear`, `worstPowerRank`, `worstPowerYear`, `peakProsperityRank`, `peakProsperityYear`, `peakGdp`, `peakGdpYear`, `regimeChanges` (`Array<{year,from,to}>`), `choiceCount`, `policySwitchCount`, `crisisSurvived`, `highlights` (`Array<{year,kind,eventId?,labelKey?,rankBefore?,rankAfter?}>`, capped at 12), `lastMajorEventYear` (init `1997`), `majorEventCount` (init `0`), `lastUltimatumPopupYear` (init `1990`).
  - `export function updateRankTelemetry(st, powerRank, prosperityRank, year)` in `js/engine/sim.js`.
  - `export function recordHighlight(st, entry)` in `js/engine/sim.js` (keeps max 12 items, prioritizing rank jumps/singularities/bankruptcy/regime changes).
  - `world.nations[iso3]` fields: `initProsperityRank`, `initGdp`, `initPop`.

- [ ] **Step 1: Write failing tests in `tests/sim.test.mjs`**

```js
it('initializes and tracks century telemetry and tolerates legacy snapshots without new fields', () => {
  const st = createCountryState('USA', makeRng(7));
  assert.equal(st.initGdp, st.gdp);
  assert.equal(st.lastMajorEventYear, 1997);
  assert.equal(st.majorEventCount, 0);
  assert.equal(st.peakPowerRank, st.initPowerRank);
  assert.deepEqual(st.regimeChanges, []);
  updateRankTelemetry(st, 3, 5, 2030);
  assert.equal(st.worstPowerRank, Math.max(st.initPowerRank, 3));
  for (let i = 0; i < 16; i += 1) recordHighlight(st, { year: 2010 + i, kind: 'choice', eventId: `e${i}` });
  assert.equal(st.highlights.length, 12);
  const raw = serializeCountryState(st);
  delete raw.peakPowerRank;
  delete raw.highlights;
  delete raw.lastMajorEventYear;
  const restored = restoreCountryState(raw);
  assert.ok(Number.isFinite(restored.peakPowerRank));
  assert.ok(Array.isArray(restored.highlights));
  assert.equal(restored.lastMajorEventYear, 1997);
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/sim.test.mjs`
Expected: FAIL (`updateRankTelemetry` not exported / `lastMajorEventYear` undefined).

- [ ] **Step 3: Implement telemetry fields and helpers in `js/engine/sim.js` and `js/engine/world_sim.js`**

Initialize new fields in `createCountryState`, record `policySwitchCount` and `regimeChanges` in `switchPolicy`, update `peakGdp`/`peakGdpYear` and `crisisSurvived` (bankruptcy recovery / ultimatum cleared) in `stepCountryYear`, backfill defaults inside `ensureStateCollections` + `restoreCountryState`, and set `initProsperityRank`, `initGdp`, `initPop` right after initial ranking in `createWorldState`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/sim.test.mjs tests/world_and_peers.test.mjs`
Expected: PASS (0 failures).

- [ ] **Step 5: Commit**

```bash
git add js/engine/sim.js js/engine/world_sim.js tests/sim.test.mjs
git commit -m "feat(sim): add century telemetry and world init baselines with snapshot backfill"
```

---

### Task 2: `one-in-8b` Pacing Gate, `applyAmbientLog`, and Animated `stepToChoice`

**Files:**
- Modify: `js/engine/event_runner.js:294-415`
- Modify: `js/main.js:160-206`, `js/main.js:351-405`, `js/main.js:616-779`
- Test: `tests/v6_p1_pacing_balance.test.mjs`, `tests/loop_controller.test.mjs`, `tests/events_runner.test.mjs`

**Interfaces:**
- Consumes: `st.lastMajorEventYear`, `st.majorEventCount`, `st.lastUltimatumPopupYear`, `updateRankTelemetry` (Task 1)
- Produces:
  - `pickYearlyEvents(st, world, rng, eventPool = ALL_EVENTS, opts = {})` returns `{ majorEvent, logs, worldHeadlines, mediaKeys }`. Supports `opts.forceMajor === true` for isolated weighting tests.
  - `export function applyAmbientLog(st, ev)` in `js/engine/event_runner.js` — applies passive micro-effects (`ev.ambientEffects || ev.options?.[0]?.effects`, clamped `[-2, +2]` per macro metric) and returns `{ deltas }` (non-zero keys only).
  - `REGULAR_MAJOR_PROB_BY_GAP` = `{ 2: 0.18, 3: 0.38, 4: 0.62, 5: 0.85, 6: 1.0 }` (Era 1 global exact bonus at `gap === 2`: `0.28`).
  - `GameController.stepToChoice(opts = {})` — when `opts.instant` or `this._isInstantStep()` (reducedMotion or no timer) runs sync `while`; otherwise steps at `40ms/year` using `_stepTimerId`, cleared cleanly by `stopLoop()` / `pause()` / `goHome()` / `_enterEnd()`.

- [ ] **Step 1: Write failing tests in `tests/v6_p1_pacing_balance.test.mjs` & `tests/loop_controller.test.mjs`**

Test cases:
1. 20-seed 100-year `pickYearlyEvents` sample across `['USA','BRA','KEN','CHE','TUV']` yields non-reflection `majorEvent` mean inside `[24, 38]` (no longer `100`).
2. `gap < 2` suppresses regular non-mandatory popup; `gap >= 6` guarantees popup when eligible pool is non-empty.
3. Era 1 same-year exact collision (`USA` 2025 with 2 exact direct-party events): only 1 returned as `majorEvent`, second returned inside `worldHeadlines` (non-blocking) and recorded in `onceFired`.
4. `applyAmbientLog(st, logEv)` mutates `st` and returns non-zero `deltas` object clamped `[-2, 2]`.
5. `stepToChoice()` async `40ms` timer stops immediately when `pause()` or `goHome()` is called mid-run, never double-schedules, and never advances past year `2100`.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/v6_p1_pacing_balance.test.mjs tests/loop_controller.test.mjs`
Expected: FAIL (`applyAmbientLog` missing, `USA` triggers ~100 popups).

- [ ] **Step 3: Implement pacing gate, `worldHeadlines`, `applyAmbientLog`, and animated `stepToChoice`**

In `js/engine/event_runner.js`:
- Layer 1 (hard mandatory): `seaLevelRisk` (`2035/2050/2062`), due `scheduledChains`, `activeUltimatums` when `year - st.lastUltimatumPopupYear >= 2`, Era 1 direct-party exact-year (`year - st.lastMajorEventYear >= 1`, highest-weighted wins; remaining same-year exact matches push into `worldHeadlines`).
- Layer 2 (regular gated): roll `REGULAR_MAJOR_PROB_BY_GAP[Math.min(6, gap)]` (skip if `gap < 2`, unless `opts.forceMajor`). Unfired Era 1 global exact events on quiet years append to `worldHeadlines`.
- Layer 3 (logs): `majorEvent` year draws `0–1` log; quiet year draws `1–2` logs (50%/50% so quiet years never feel empty).
- Update `st.lastMajorEventYear = year` & `st.majorEventCount += 1` when `majorEvent` fires.

In `js/main.js`:
- Call `updateRankTelemetry` after reconciling `powerRank`/`prosperityRank`; apply `applyAmbientLog` to each `logEv` and push `{ year, kind: 'ambient', eventId, category, subtype, deltas }`; push each `worldHeadlines` entry as `{ year, kind: 'world_headline', eventId, category, subtype }`; increment `st.choiceCount` on `_applyEventResolution`; update `stepToChoice(opts)` for `40ms` single-timer stepping with clean cancellation in `stopLoop()`.
- Update any existing unit tests in `tests/events_runner.test.mjs` that relied on un-gated consecutive popups to pass `{ forceMajor: true }`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/v6_p1_pacing_balance.test.mjs tests/events_runner.test.mjs tests/loop_controller.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add js/engine/event_runner.js js/main.js tests/v6_p1_pacing_balance.test.mjs tests/events_runner.test.mjs tests/loop_controller.test.mjs
git commit -m "feat(pacing): add one-in-8b event probability gate, ambient log deltas, and 40ms stepToChoice"
```

---

### Task 3: 11-Dim Option Balance Validator & Zero-Disabled-Button Resolver

**Files:**
- Modify: `scripts/validate_events.mjs:140-230`
- Modify: `js/engine/event_runner.js:220-238`, `js/engine/event_runner.js:449-530`
- Test: `tests/validators.test.mjs`, `tests/v6_p1_pacing_balance.test.mjs`

**Interfaces:**
- Consumes: `ALL_EVENTS`, `createCountryState` (`js/engine/sim.js`)
- Produces:
  - `export function computeOptionVector(opt, sampleStates?)` in `scripts/validate_events.mjs` — returns `{ economy, happiness, liberty, stability, tech, military, prestige, ecology, fiscal, faction, special }` (`inertia` one-shot `0.70` discount; `techLevels` `+3/lvl`; `scheduleChain` `+1.5`; `clearUltimatums` `+4`; `claimSingularity` `+8`; `setHasNukes` `+6`; sea-level survival `setFlags` `+6`; `secretProgress` `+0.15/pt`; `addWonder` `+6`; `worldEffects.globalNuclearWinter` `-0.4/pt`; probabilistic `chance`/`outcomes` EV; `dynamicEffects` 3-fixture `['TUV','BRA','USA']` mean).
  - `export function validateOptionBalance(ev, errors)` — enforces `arr.length === 2` on all interactive (`type !== 'log'`) `options`/`actorOptions`/`targetOptions`/`externalOptions`; strict relative trade-off `max(A-B) >= 1.5 && max(B-A) >= 1.5`; `|S(A) - S(B)| <= 6.0`; exempts `fallbackOption` from Pareto parity; requires `fallbackOption` whenever `opt.cond`, `opt.cost?.pc > 0`, or `opt.cost?.swissFund > 0` is present.
  - `sea_level_warning_2035/2050/2062` check: each has `options.length === 2`, and the **union** across the 3 years includes `super_seawall`, `cloud_nation`, `floating_city`.
  - `getAvailableOptions(st, world, ev)` marks both options `enabled: true` when `fallbackOption` handles unmet `cond`/`pc`/`swissFund` (with `willFallback: true`, `fallbackReason: 'cond' | 'pc' | 'swissFund'`) and rolls short `treasury` into debt without disabling.

- [ ] **Step 1: Write failing tests in `tests/validators.test.mjs` & `tests/v6_p1_pacing_balance.test.mjs`**

Assert:
1. Single-option interactive event fails `validateOptionBalance`.
2. Pure disaster loss pair (`A: { stability: -1, treasury: -20 }`, `B: { stability: -6, treasury: 0 }`) **passes** strict relative trade-off + `|ΔS| <= 6`.
3. Pareto-dominated pair fails; pair with `|ΔS| = 9.5` fails.
4. Option with `cost: { swissFund: 10 }` and NO `fallbackOption` fails validator; WITH `fallbackOption`, `getAvailableOptions` returns `enabled: true, willFallback: true, fallbackReason: 'swissFund'` when `st.swissFund = 0` and resolving executes `fallbackOption` without leaking main effects (Gate 7).
5. `sea_level_warning` union rule passes 2-opt split across `2035/2050/2062` and rejects missing `floating_city` in union.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/validators.test.mjs tests/v6_p1_pacing_balance.test.mjs`
Expected: FAIL (`validateOptionBalance` not exported).

- [ ] **Step 3: Implement `computeOptionVector`, `validateOptionBalance`, and zero-disabled `getAvailableOptions` / `resolveEventOption`**

Keep `validateEvents(..., { checkBalance: true })` default-on in `scripts/validate_events.mjs` (temporary opt-out NOT used in production CLI). Ensure `resolveEventOption` triggers `opt.fallbackOption` when `!condPassed || !pcOk || !swissOk` instead of deducting missing `pc`/`swissFund` into negative values.

- [ ] **Step 4: Run targeted unit tests (note: full-repo balance run flips green in Task 4)**

Run: `node --test tests/v6_p1_pacing_balance.test.mjs`
Expected: New synthetic unit tests PASS; record exact baseline count of failing real events via `node scripts/validate_events.mjs --stage m1 | tail -n 10`.

- [ ] **Step 5: Commit**

```bash
git add scripts/validate_events.mjs js/engine/event_runner.js tests/v6_p1_pacing_balance.test.mjs tests/validators.test.mjs
git commit -m "feat(validator): add 11-dim strict 2-option balance validator and fallback clickability"
```

---

### Task 4: Upgrade & Rebalance All 506 Authored Events + `zh-CN`/`en` Copy

**Files:**
- Modify: `js/data/events/{chains,history_2000_2026,culture_small,common,choices,future_tech,nations_top20}.js`
- Modify: `js/i18n/locales/zh-CN/{events_chains,events_history,events_culture_a,events_culture_b,events_common_choices,events_choices_a,events_choices_b,events_future_a,events_future_b,events_nations}.js`
- Modify: `js/i18n/locales/en/{events_chains,events_history,events_culture_a,events_culture_b,events_common_choices,events_choices_a,events_choices_b,events_future_a,events_future_b,events_nations}.js`
- Test: `scripts/validate_events.mjs`, `scripts/validate_i18n.mjs`, `tests/validators.test.mjs`

**Interfaces:**
- Consumes: `validateOptionBalance` (Task 3)
- Produces: 100% of `506` events passing `node scripts/validate_events.mjs --stage m1` (`0` single-option interactive events, `0` dominated pairs, `0` `|ΔS| > 6`, `0` missing fallbacks) and `node scripts/validate_i18n.mjs --langs zh-CN,en` (`0` errors, `0` warnings).

- [ ] **Step 1: Add 2nd option to `30` `chain` act2/act3 events + `zh-CN`/`en` copy**

Give every `act2` & `act3` chain node in `js/data/events/chains.js` a distinct, meaningful 2nd satirical policy trade-off (unique `key`, `label`, `outcome` in `zh-CN` & `en` `events_chains.js`).

- [ ] **Step 2: Add 2nd option to `28` Era 1 `targetOptions` + `zh-CN`/`en` copy**

In `js/data/events/history_2000_2026.js`, expand every 1-element `targetOptions` to 2 options (preserve at least 1 `dynamicEffects` option per event, both with `cond` + `fallbackOption`) and add localized copy in `zh-CN`/`en` `events_history.js`.

- [ ] **Step 3: Split `sea_level_warning_2035 / 2050 / 2062` to strictly 2 options + update copy**

`2035`: `super_seawall` vs `wait_and_see` (note later coastal tech paths remain open); `2050`: `cloud_nation` vs `wait_and_see`; `2062`: `floating_city` vs `wait_and_see` (`js/data/events/culture_small.js` + `zh-CN`/`en`). Balance option costs/effects to satisfy `|ΔS| <= 6` including `+6` survival flag value.

- [ ] **Step 4: Rebalance all remaining failing 2-opt groups (~247 groups incl. 30 Pareto-dominated) & add missing `fallbackOption`s (incl. 3 `swissFund`)**

Write/run a temporary audit readout via `node scripts/validate_events.mjs --stage m1` to enumerate exact failing event IDs across all 7 event modules; rebalance deltas/costs/factions preserving each event's thematic tension, add missing `fallbackOption` + `fallbackOutcome` in `zh-CN`/`en`, and soften any blatantly one-sided option labels in `zh-CN`/`en` (keeping unchanged keys intact across the other 11 locales).

- [ ] **Step 5: Verify strict gates & commit**

Note: Existing `tests/i18n_m3.test.mjs:175` and `tests/validators.test.mjs:362` assert `validateI18n({ stage: 'm3' })` across all 13 locales; per the approved P1 `zh-CN`+`en` boundary, temporarily scope those two repo-level assertions to `langs: ['zh-CN', 'en']` with an explicit `// TODO(v6-p2-task5): restore stage:'m3' after unified 11-lang pass` comment (keep `validate_i18n.mjs --stage m3` itself strictly enforced and unchanged, and keep temp-dir missing-bundle tests intact).

Run: `node scripts/validate_events.mjs --stage m1 && node scripts/validate_i18n.mjs --langs zh-CN,en && node --test tests/validators.test.mjs tests/events_runner.test.mjs`
Expected: ALL PASS (`0` errors, `0` warnings for `zh-CN,en`).

```bash
git add js/data/events js/i18n/locales/zh-CN js/i18n/locales/en tests/validators.test.mjs
git commit -m "feat(events): enforce strict 2-option non-dominated balance across all 506 events"
```

---

### Task 5: Dynamic Century Chronicle Review Engine + `zh-CN`/`en` `review.js`

**Files:**
- Create: `js/engine/chronicle_review.js`
- Create: `js/i18n/locales/zh-CN/review.js`, `js/i18n/locales/en/review.js`
- Modify: `js/i18n/index.js:267-288`
- Modify: `js/i18n/locales/zh-CN/ui.js`, `js/i18n/locales/en/ui.js`
- Modify: `scripts/validate_i18n.mjs`
- Test: `tests/chronicle_review.test.mjs`

**Interfaces:**
- Consumes: `CountryState` telemetry (Task 1), `WorldState`, `peers`, `ending`, `t()` / `loadLocaleBundle()`
- Produces:
  - `export function buildCenturyReview(st, world, peers = [], ending = null)` returning:
    `{ arcKey, rankDelta, prospDelta, overallGrade, sections: Array<{ id, titleKey, bodyKey, params }>, grades: Array<{ id, grade: 'S'|'A'|'B'|'C'|'D', score, labelKey, commentKey, params }>, turningPoints: Array<{ year, kind, labelKey, params }>, peerSummary: { total, survived, aheadCount, avgRankDelta }, verdictKey, verdictParams, posterOneLinerKey, posterOneLinerParams }`
  - `export function buildDetailedRankings(world, st, peers = [], opts = { sortBy: 'power', continent: 'all', status: 'all', query: '', lang: 'en' })` returning `{ rows, totalActive, totalFallen, playerIndex, continentRank, continentTotal, sizeGroupPercentile }`.
  - `REVIEW_COPY` flattened into `bundle.flat` via `importOptionalLocale('review', 'REVIEW_COPY', code)` (missing in other 11 langs during P1 safely merges `en` fallback).

- [ ] **Step 1: Write failing tests in `tests/chronicle_review.test.mjs`**

Assert:
1. Full 100-year survived run returns 6 sections, 6 `grades` (`economy, welfare, tech, fiscal, diplomacy, integrity`) each in `S/A/B/C/D`, `verdictKey` resolving in `zh-CN` & `en` with zero `{unreplaced}` placeholders.
2. Early death in year `2012` with only `1` `eraStamp` and `0` peers returns valid review without throwing or `NaN`.
3. `buildDetailedRankings` handles all 7 sort tabs (`power, prosperity, gdp, tech, military, pop, happiness`), continent filter, status filter, localized search, `rankDelta = initRank - finalRank`, and returns exact `193` rows when unfiltered.
4. Zero hardcoded Chinese characters in `js/engine/chronicle_review.js`.
5. `ar` locale (missing `review.js` during P1) falls back cleanly to `en` `REVIEW_COPY` without console errors.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/chronicle_review.test.mjs`
Expected: FAIL (`chronicle_review.js` not found).

- [ ] **Step 3: Implement `chronicle_review.js`, `review.js` (`zh-CN` & `en`), UI keys, i18n loader, and `validate_i18n` check**

Include 18+ distinct satirical registrar verdict templates in `REVIEW_COPY` keyed by outcome × rank trajectory × stability × `swissFund`/`secretLedger` tier. Add new P1 UI keys (3-column headers, inline focus bar, 7 ranking tabs, filters, jump-to-player `±5`, expand 193, global summary strip, `world_headline` label) to `zh-CN/ui.js` and `en/ui.js`. Update `validate_i18n.mjs` to validate `REVIEW_COPY` for requested langs (and check zero hardcoded Chinese in `chronicle_review.js`).

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/chronicle_review.test.mjs tests/i18n_and_ui_core.test.mjs && node scripts/validate_i18n.mjs --langs zh-CN,en`
Expected: PASS (`0` errors, `0` warnings for `zh-CN,en`).

- [ ] **Step 5: Commit**

```bash
git add js/engine/chronicle_review.js js/i18n/index.js js/i18n/locales/zh-CN/{review,ui}.js js/i18n/locales/en/{review,ui}.js scripts/validate_i18n.mjs tests/chronicle_review.test.mjs
git commit -m "feat(review): add dynamic century chronicle review engine, 193-nation ranking model, and zh-CN/en copy"
```

---

### Task 6: Three-Column UI, Detailed End Screen, Poster Sync, Headless Gate 9 & Chrome E2E

**Files:**
- Modify: `js/ui/render.js:710-931`, `js/ui/render.js:1074-1230`
- Modify: `js/ui/newspaper.js`, `js/ui/poster.js`
- Modify: `css/main.css`, `css/newspaper.css`, `css/dq-theme.css`
- Modify: `scripts/sim_headless.mjs:170-210`, `scripts/sim_headless.mjs:966-1173`
- Test: `tests/i18n_and_ui_core.test.mjs`, `tests/i18n_m3.test.mjs`

**Interfaces:**
- Consumes: `buildCenturyReview`, `buildDetailedRankings` (Task 5), `applyAmbientLog`, `stepToChoice` (Task 2)
- Produces: Pure logical RTL 3-column game screen, interactive 193-nation ranking table & review panel on end screen, poster grade/delta/verdict line, `sim_headless.mjs` Gate 9 (`survivedMajorMean` in `[26, 36]`, `P10 >= 20`, `P90 <= 44`).

- [ ] **Step 1: Upgrade `renderGameScreen` & pure logical CSS to 3-column `one-in-8b` layout**

Desktop `>= 1121px`: `minmax(250px, 285px) minmax(0, 1fr) minmax(240px, 275px)` (`col-left`: resources/metrics/factions; `col-center`: 16:9 scene banner + **inline `budgetFocus`/`diploStance` quick strip** + collapsible tech/regime/secret drawer + scrolling chronicle timeline with category/subtype pill, `world_headline` style & compact delta chips + 3-voice media strip; `col-right`: 6-official 2×3 portrait mood wall + peers bar + 10×10 century grid). Tablet `761–1120px`: 2 cols. Mobile `<= 760px`: 1 col with `col-center` first and `min-inline-size: 0; overflow-wrap: anywhere`. Zero physical `left`/`right` layout properties.

- [ ] **Step 2: Upgrade `renderEndScreen` with 7-dim 193-nation ranking table & dynamic century review**

Wire stateful client controls in `renderApp` (tab switching, continent/status select, search input without full scroll jump, `定位我国 ±5 名` button, `Top 20 / 全部 193 国` toggle) using `buildDetailedRankings`. Render global summary strip + full 6-part `buildCenturyReview` panel (era arcs, turning points, 6-dim `S/A/B/C/D` grade cards, peer delta summary, satirical verdict card). Ensure all numeric cells wrap `<bdi dir="ltr">`.

- [ ] **Step 3: Sync compact grade, rank delta (`▲/▼`), and 1-line verdict onto `js/ui/poster.js` (`1080×1440`)**

Use existing `fitWrappedBlock` / `fitFontToWidth` / `isolateRtlText` helpers so RTL (`ar`) and CJK/Devanagari/German never truncate or overlap.

- [ ] **Step 4: Wire `applyAmbientLog` & Gate 9 into `scripts/sim_headless.mjs` and calibrate if needed**

In `runSimulatedGame`, apply `applyAmbientLog` for every returned `logEv`, track non-reflection `majorEvent` count on survived-to-2100 runs, and assert Gate 9 (`mean` in `[26, 36]`, `p10 >= 20`, `p90 <= 44`). Run `npm run sim:headless`; if any of the 8 existing macro gates drifts, calibrate strictly in spec §4.1.4 order (1. event/ambient magnitudes & targeted scripts; 2. `auto_agent`/`sim` local constants within `±15%`; never silently relax gate thresholds). Also verify zero physical `left`/`right` CSS via existing test.

- [ ] **Step 5: Run full P1 gate suite + Headless Chrome 157 E2E**

Run:
- `npm test`
- `node scripts/validate_events.mjs --stage m1`
- `node scripts/validate_i18n.mjs --langs zh-CN,en`
- `npm run sim:headless`
- Headless `/usr/bin/google-chrome --headless=new --no-sandbox` smoke script against local static HTTP server across `zh-CN, en, ar, de` at `1280×800` and `390×844` verifying: 3-column render, quiet ambient years scroll without modal, `stepToChoice` stops on 2-option modal with both buttons enabled, end-screen 193-nation tab/search/expand/±5 jump + review block, `1080×1440` PNG poster export, `0` console/HTTP 4xx-5xx errors, `0` horizontal overflow (text-only report, do NOT read screenshots in main session).

Expected: ALL PASS.

- [ ] **Step 6: Commit**

```bash
git add js/ui css js/main.js scripts/sim_headless.mjs tests
git commit -m "feat(v6-p1): ship 3-column one-in-8b UI, 193-nation rankings, dynamic review, and Gate 9 pacing"
```
