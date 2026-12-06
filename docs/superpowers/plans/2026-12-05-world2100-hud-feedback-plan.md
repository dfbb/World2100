# World 2100 HUD 动态反馈与中栏布局重构 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the intra-year progress bar, single-row 5-button quick policy bar with floating popover, 50/50 side-by-side dual century chronicles (player + world/peers), inline live world map below the 3-party media strip, non-focus official policy speech bubbles (13 locales), floating combat delta text, in-place digit-rolling counters, incremental game-screen DOM patching, and 6 bonus animation groups.

**Architecture:** Preserve `renderScreenHtml()` as a pure HTML string function for SSR/unit-test compatibility while upgrading `renderApp()` to run `patchGameScreen()` in place for matching `runKey` values. Keep simulation math and the single `setInterval` contract (`2500 / 1250 / 625 / 313 ms`) untouched; extract pure policy consequence analysis into `js/ui/policy_brief.js` and isolate all browser `rAF`/floating-overlay state inside `js/ui/hud_fx.js` mounted on a lazily created `#hud-fx-root` (`z-index: 850`, no `aria-hidden`, internal `dir="ltr"` coordinate stage).

**Tech Stack:** Native HTML5, ES Modules (zero runtime dependencies), Node built-in test runner (`node --test`), CSS logical properties, Canvas 2D (`js/ui/world_map.js`), existing i18n/event validators (`scripts/validate_i18n.mjs`, `scripts/validate_events.mjs`), headless Chrome for E2E smoke.

**Spec:** `docs/superpowers/specs/2026-12-05-world2100-hud-feedback-design.md`

## Global Constraints

- Strictly **193 UN Member States**, span **2000–2100**, deadpan satirical chronicle tone, zero living real political figures, zero discrimination, zero genocide wordings, zero `BANNED_CITY_RE` single-nation city/landmark names.
- Zero runtime dependencies, zero build step; do **not** modify `index.html`, policy PC costs (`1–5 PC`), `BASE_YEAR_INTERVAL_MS` (`2500`), or event/balance math.
- Pure logical RTL CSS (**0** violations in both raw and comment-stripped `css/main.css`, `css/dq-theme.css`, `css/newspaper.css`): no `margin-left/right`, `padding-left/right`, `border-left/right`, `scroll-margin/padding-left/right`, `border-top/bottom-left/right-radius`, standalone `left:` / `right:`, `text-align: left/right`, `float/clear: left/right`, or `drop-shadow(`.
- Zero hardcoded Chinese (`/[\u4E00-\u9FFF]/`) in any `js/**/*.js` outside `js/i18n/locales/`.
- **13 locales** (`zh-CN`, `en`, `zh-TW`, `es`, `pt`, `fr`, `ja`, `ko`, `de`, `hi`, `id`, `ar`, `ru`): 100% key and `{placeholder}` parity; `uiMaxChars = 240`, non-CJK `max(36, ceil(zhLen * 6.0))`, CJK `max(36, ceil(zhLen * 1.8))`; `node scripts/validate_i18n.mjs --stage m3` must exit `0` with **0 errors and 0 warnings**.
- Single active `setInterval` invariant: `GameController.startLoop()` creates strictly 1 `interval` timer with `ms = Math.max(40, Math.round(BASE_YEAR_INTERVAL_MS / speed))` (`2500 / 1250 / 625 / 313`).
- Node headless safety: all UI modules must run without throwing when `window`, `document`, `requestAnimationFrame`, `performance`, `getBoundingClientRect`, or Canvas 2D context are absent or stubbed.
- Reduced motion: `prefers-reduced-motion: reduce` and `body.reduced-motion` (`isReducedMotion()`) snap numbers immediately (`0ms`), emit 0 displacement combat floats, disable pulse/shimmer keyframes, and toggle bubbles without bounce.
- Preserve existing exports `openWorldMapModal`, `closeWorldMapModal`, `drawWorldMapCanvas`, `buildWorldMapModel`, and `openWorldMapWithPause`.

## Review Focus

1. **Same-country restart / peer takeover snapshot bleed** — restarting the same `iso3` with identical `_baseSeed` (e.g. `2087 → 2000`) or entering/exiting `experiencePeer` must increment `runToken`, force full remount + `hudFx.reset()`, and produce zero phantom combat floats or reverse counter rolls (pinned in Tasks 3 & 4).
2. **Arabic (`ar`) RTL coordinate flip & modal z-index occlusion** — `#hud-fx-root` sits before `#modal-root` at `z-index: 850` (below `.newspaper-backdrop` `900`) with NO `aria-hidden` on root, uses an inner `.hud-fx-stage[dir="ltr"]` so `getBoundingClientRect()` aligns physically in RTL, and sets `dir="rtl"` inside bubbles/floats (pinned in Tasks 4 & 7).
3. **Locked / cooldown / insufficient-PC button hover & rejection safety** — replacing native `disabled` with `aria-disabled="true"` + `.is-disabled` preserves hover/focus preview, must still prevent unauthorized `switchPolicy` / `upgradeTechTrack` / `spendBlackMoney` execution, and must emit `warn` bubble + `! PC` float on click (pinned in Tasks 6 & 7).
4. **Synthetic `world_headline` compatibility & peer death deduplication** — `world_headline` entries present only in `st.historyLog` render once inside the World Chronicle (excluded from Player Chronicle, deduplicated by `year:eventId`), and a peer killed by `war_annex` or `war_nuke` logs only the war entry, never a duplicate `peer_death` in the same year (pinned in Tasks 3 & 6).
5. **High-speed `8×` / `stepToChoice` throttling & mid-roll handoff** — overlapping counter updates start from the live displayed midpoint (never snapping backward); combat floats cap at `10/frame` and `28` alive, emit `0` during `stepToChoice` (`40ms/yr` & `instant`) and modal-opening frames (`awaitChoice === true`), and `world.worldLog` stays capped at `240` (pinned in Tasks 3 & 4).

## File Structure

- **Create**: `js/ui/policy_brief.js` — pure zero-DOM policy/tech/swiss consequence calculator and official role resolver.
- **Create**: `js/ui/hud_fx.js` — `#hud-fx-root` overlay manager, shared `rAF` scheduler for year progress bar & rolling counters, combat delta floaters, non-focus official speech bubbles, and touch double-tap arming.
- **Create**: `tests/policy_brief.test.mjs` — unit tests for `js/ui/policy_brief.js`.
- **Create**: `tests/hud_fx.test.mjs` — unit tests for `js/ui/hud_fx.js` pure helpers and stub-DOM lifecycle.
- **Modify**: `js/i18n/locales/{zh-CN,en,zh-TW,es,pt,fr,ja,ko,de,hi,id,ar,ru}/ui.js` — add 78 localized UI keys (25 official quips, 32 `hud.*`, 3 `game.*`, 18 `worldlog.*`).
- **Modify**: `js/engine/world_sim.js` — initialize `world.worldLog = []`, record capped `2026+` global geopolitical & hazard log entries.
- **Modify**: `js/main.js` — add `runToken`, `nowFn`, `yearClock`, `lastActionMeta`, peer/headline `worldLog` ingestion, `startLoop()` before `_emitRender()` on choice/reflection resume.
- **Modify**: `js/ui/world_map.js` — extract `buildWorldMapPanelHtml` and `syncWorldMapPanel` for live inline rendering while keeping modal exports intact.
- **Modify**: `js/ui/render.js` — render `.year-progress`, single-row 5-button quick policy bar + floating popover, 50/50 dual chronicle scrolls, full-width 3-party media strip, inline world map directly beneath media, real-time display-layer `.synergy-strip`, delegated events via `actionsRef`, `patchGameScreen()`, and `hudFx` integration.
- **Modify**: `css/main.css`, `css/dq-theme.css` — pure logical RTL layout & typography styles, animations for all 6 bonus groups, reduced-motion overrides.
- **Modify**: `tests/loop_controller.test.mjs`, `tests/i18n_and_ui_core.test.mjs` — cover new controller clock, `worldLog`, embedded map, dual scroll, single-row 5-button policy bar, and incremental patch DOM preservation.

---

### Task 1: 13 语种 UI 文案键补齐（78 个键）

**Files:**
- Modify: `js/i18n/locales/zh-CN/ui.js`
- Modify: `js/i18n/locales/en/ui.js`
- Modify: `js/i18n/locales/{zh-TW,es,pt,fr,ja,ko,de,hi,id,ar,ru}/ui.js`
- Test: `tests/i18n_and_ui_core.test.mjs` (plus `scripts/validate_i18n.mjs --stage m3`)

**Interfaces:**
- Produces: exact **78** new `UI_COPY` keys across all 13 locales with identical `{placeholder}` tokens:
  - **23 policy quips** (`zh-CN` 12–22 chars, deadpan satirical, zero placeholders):
    - `policy.quip.budgetFocus.{balanced,industry,tech_gamble,welfare,military,tax_haven}`
    - `policy.quip.diploStance.{neutral,ally_bloc,wolf_diplomacy,expansion,isolation}`
    - `policy.quip.regimeTrack.{parliament,strongman,technocracy,oligarchy,commune,monarchy}`
    - `policy.quip.secretProject.{none,nuke,space_elevator,immortality,ai_overlord,star_ark}`
  - **2 action quips** (zero placeholders): `policy.quip.tech_upgrade`, `policy.quip.swiss_spend`
  - **32 `hud.*` keys**:
    - `hud.year_progress_aria` (`{year}`, `{pct}`)
    - `hud.year_state_running` (`{speed}`, `{pct}`)
    - `hud.year_state_paused` (`{pct}`)
    - `hud.year_state_waiting`
    - `hud.year_state_stepping`
    - `hud.year_state_ended`
    - `hud.bubble_preview`, `hud.bubble_active`, `hud.bubble_confirmed`, `hud.bubble_blocked`
    - `hud.touch_confirm_hint`
    - `hud.per_year` (`{delta}`)
    - `hud.pc_recovery` (`{val}`)
    - `hud.tax_efficiency` (`{pct}`, `{delta}`)
    - `hud.birth_bonus` (`{val}`)
    - `hud.pain_summary` (`{years}`, `{deltas}`)
    - `hud.project_duration` (`{years}`)
    - `hud.project_reset_pct` (`{pct}`)
    - `hud.nuke_ledger_warn`
    - `hud.synergy_gain` (`{name}`), `hud.synergy_lose` (`{name}`)
    - `hud.no_annual_delta`
    - `hud.reason_insufficient_pc` (`{need}`, `{have}`)
    - `hud.reason_cooldown` (`{years}`)
    - `hud.reason_era_locked` (`{year}`)
    - `hud.reason_tech_locked` (`{reqs}`)
    - `hud.reason_already_completed`
    - `hud.reason_insufficient_treasury` (`{need}`)
    - `hud.reason_insufficient_tech` (`{need}`)
    - `hud.reason_insufficient_swiss` (`{need}`)
    - `hud.float_pc_short`, `hud.float_bankrupt`
  - **3 `game.*` keys**:
    - `game.world_chronicle_group` (`百年世界史卷轴` / `Century World Chronicle`)
    - `game.world_chronicle_empty`
    - `game.peer_tag` (`陪跑` / `Peer`)
  - **18 `worldlog.*` keys**:
    - `worldlog.war_start` (`{attacker}`, `{defender}`)
    - `worldlog.war_treaty` (`{victor}`, `{loser}`)
    - `worldlog.war_annex` (`{victor}`, `{loser}`)
    - `worldlog.war_nuke` (`{victor}`, `{target}`, `{winter}`)
    - `worldlog.singularity` (`{country}`, `{wonder}`)
    - `worldlog.submerged` (`{country}`)
    - `worldlog.dissolved` (`{country}`)
    - `worldlog.peer_bankrupt` (`{country}`, `{count}`)
    - `worldlog.peer_coup` (`{country}`, `{faction}`, `{regime}`)
    - `worldlog.peer_ultimatum` (`{country}`, `{faction}`)
    - `worldlog.peer_scandal` (`{country}`, `{count}`)
    - `worldlog.peer_project` (`{country}`, `{project}`)
    - `worldlog.peer_regime` (`{country}`, `{from}`, `{to}`)
    - `worldlog.peer_rank_up` (`{country}`, `{from}`, `{to}`)
    - `worldlog.peer_rank_down` (`{country}`, `{from}`, `{to}`)
    - `worldlog.peer_death` (`{country}`, `{reason}`)
    - `worldlog.alert_doomsday` (`{clock}`)
    - `worldlog.alert_nuclear_winter` (`{level}`)
  - *(Note: numeric resource tags like `-2 PC`, `-10 $`, `-8 S$` use symbol constants in `hud_fx.js` so `maybeWarnUntranslated` stays at 0 warnings.)*

- [ ] **Step 1: Write failing coverage assertion in `tests/i18n_and_ui_core.test.mjs`**

Add an assertion inside the `UI_COPY` parity test verifying that for every `slot` and `opt` in `POLICY_SLOTS`, `policy.quip.${slot.id}.${opt.id}` exists in both `zhUi` and `enUi`, plus `policy.quip.tech_upgrade`, `policy.quip.swiss_spend`, `hud.year_progress_aria`, `hud.tax_efficiency`, `hud.pain_summary`, `hud.touch_confirm_hint`, `game.world_chronicle_group`, `game.peer_tag`, and `worldlog.war_start`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/i18n_and_ui_core.test.mjs`
Expected: FAIL mentioning missing `policy.quip.budgetFocus.balanced`.

- [ ] **Step 3: Add all 78 keys to `zh-CN/ui.js` and `en/ui.js`, then translate & insert across the other 11 `js/i18n/locales/*/ui.js`**

Keep `zh-CN` quips 12–22 chars and avoid all `BANNED_CITY_RE` tokens and compliance blacklist terms. Keep `zh-TW` authentically Traditional Chinese and distinct enough where idiomatic; keep non-CJK translations concise so `targetStr.length <= Math.min(240, Math.max(36, Math.ceil(zhLen * 6.0)))`. For CJK (`zh-TW`, `ja`, `ko`), stay within `Math.max(36, Math.ceil(zhLen * 1.8))`. Check placeholder order/names match `zh-CN` verbatim.

- [ ] **Step 4: Run validator and unit test**

Run: `node scripts/validate_i18n.mjs --stage m3 && node --test tests/i18n_and_ui_core.test.mjs`
Expected: `13/13` locales PASS with `0 errors` and `0 warnings`; `i18n_and_ui_core.test.mjs` PASS.

- [ ] **Step 5: Commit**

```bash
git add js/i18n/locales/*/ui.js tests/i18n_and_ui_core.test.mjs
git commit -m "feat(i18n): add 78 HUD feedback, policy quip, and world chronicle keys across 13 locales"
```

---

### Task 2: 纯逻辑政策/科技/黑金后果模型 `js/ui/policy_brief.js`

**Files:**
- Create: `js/ui/policy_brief.js`
- Test: `tests/policy_brief.test.mjs`

**Interfaces:**
- Consumes: `POLICY_SLOTS`, `REGIME_DEFS`, `FACTION_PAIRS`, `SMALL_NATION_POP_THRESHOLD` from `../data/factions.js`; `POLICY_CAUSAL_EFFECTS`, `compileCausalGraph` from `../data/causal_graph.js`; `TECH_TRACKS`, `isTechTrackUnlocked` from `../data/techs.js`; `ANNUAL_REVENUE_BASE` from `../engine/sim.js`.
- Produces (exported from `js/ui/policy_brief.js`):
  - `resolvePolicyOfficialRole(slot, optionId) -> 'finance' | 'military' | 'tech' | 'diplomacy' | 'interior' | 'broker'`
  - `computePolicyPcCost(slotDef, st) -> number`
  - `formatSignedNumber(val) -> string` (e.g. `1.4 -> '+1.4'`, `2.0 -> '+2'`, `-3 -> '-3'`)
  - `buildPolicyBriefModel(st, slot, optionId, opts = {}) -> { kind: 'policy', role, slot, optionId, labelKey, quipKey, status, blockReason, pcCost, currentPc, cooldownYears, cooldownRemaining, minYear, missingTechs, annualDeltas: Array<{ key, value }>, pcRecovery: number|null, taxEfficiency: { pct, annualDelta }|null, birthBonus: number|null, transitionPain: { years, deltas: Array<{ key, value }> }|null, projectDurationYears: number|null, resetProgressPct: number, logsNukeLedger: boolean, factionAffinities: Array<{ id, weight, dir: 'up'|'down', strong: boolean }>, gainedSynergies: Array<{ id, positive }>, lostSynergies: Array<{ id, positive }> }`
  - `buildTechBriefModel(st, trackId) -> { kind: 'tech', role: 'tech', trackId, labelKey, quipKey: 'policy.quip.tech_upgrade', level, maxLevel, nextLevel, status: 'max'|'era_locked'|'tech_low'|'treasury_low'|'ready', minYear, reqTech, treasuryCost, passiveDeltas: Array<{ key, value }>, gainedSynergies, lostSynergies }`
  - `buildSwissBriefModel(st, factionId = null, amount = 8) -> { kind: 'swiss', role: 'broker', factionId, quipKey: 'policy.quip.swiss_spend', cost: amount, currentSwiss, status: 'ready'|'insufficient_swiss', immediateDeltas: Array<{ key, value }>, targetFactionId: string|null, factionGain: number }`

- [ ] **Step 1: Write failing unit tests in `tests/policy_brief.test.mjs`**

Pin these assertions:
- Every one of the 23 options across 4 `POLICY_SLOTS` maps to its exact official role (`budgetFocus.military -> 'military'`, `budgetFocus.tech_gamble -> 'tech'`, other 4 `budgetFocus -> 'finance'`, all 5 `diploStance -> 'diplomacy'`, all 6 `regimeTrack -> 'interior'`, `secretProject.nuke -> 'military'`, `secretProject.none -> 'interior'`, other 4 `secretProject -> 'tech'`).
- `computePolicyPcCost` matches `sim.switchPolicy` actual PC deduction for both large (`CHN`, rank `<= 10`) and small (`SGP`, `< 15M` pop, rank `> 10` on `regimeTrack` `5 -> 4`).
- `buildPolicyBriefModel` returns absolute annual deltas matching `POLICY_CAUSAL_EFFECTS` (e.g. `industry`: `economy +1.4, ecology -1.1, treasury +2`), `welfare` `birthBonus === 1.5`, `regimeTrack.technocracy` `taxEfficiency = { pct: 106, annualDelta: 6 }`, `regimeTrack.commune` `taxEfficiency = { pct: 92, annualDelta: -8 }`, `regimeTrack.parliament` `taxEfficiency === null`, `regimeTrack.strongman` `pcRecovery === 3` and `transitionPain = { years: 3, deltas: [{ key: 'stability', value: -6 }, { key: 'liberty', value: -5 }, { key: 'treasury', value: -3 }] }` (3-year totals!).
- `factionAffinities` reads strictly from `FACTION_PAIRS[].{leftDef,rightDef}.policyAffinities` (max 4 sorted by `|weight|` desc; `strong: Math.abs(weight) >= 1.2`), NOT `REGIME_DEFS.factionAffinity`. (Verify on `monarchy` where `tradition: 1.4, nationalists: 0.6, accel: -0.6` from `FACTION_PAIRS` — note `accel` is `-0.6` in `FACTION_PAIRS` vs `-0.5` in `REGIME_DEFS`!)
- Synergy diff detects `gainedSynergies` (`budgetFocus: 'tax_haven'` while `diploStance: 'neutral'` gains `world_vault` positive; while `regimeTrack: 'commune'` gains `fiscal_black_hole` negative) and `lostSynergies` when switching away from `tax_haven`.
- Secret project switching reports `resetProgressPct: 45` when `st.secretProgress === 45`, `logsNukeLedger: true` for `nuke`, and `status: 'already_completed'` when in `st.wonders` or `st.hasNukes`.
- Status precedence: `current`, `already_completed`, `era_locked`, `tech_locked`, `cooldown`, `insufficient_pc`, `ready`.
- `buildTechBriefModel` computes hypothetical `techLevels` synergy gains (e.g. `fusion` Lv.1 → Lv.2 while `tech_gamble` gains `infinite_compute_dividend`).
- `buildSwissBriefModel` picks targeted faction (`+14`) or lowest faction (`+10` + `stability +2`), matching `main.js:511-520`.
- Zero hardcoded Chinese characters in `js/ui/policy_brief.js`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/policy_brief.test.mjs`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `js/ui/policy_brief.js`**

Compile a module-local `CAUSAL_GRAPH = compileCausalGraph()` once. In `buildPolicyBriefModel`, shallow-clone `st` with `policies: { ...(st.policies || {}), [slot]: optionId }` (do NOT mutate `st`). For `secretProject` `nuke`, set `status = 'already_completed'` when `st.hasNukes` and for wonders when `st.wonders?.has?.(optionId)` or array/object match. Keep zero DOM references and zero Chinese characters.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/policy_brief.test.mjs`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add js/ui/policy_brief.js tests/policy_brief.test.mjs
git commit -m "feat(ui): add pure policy_brief consequence and official role model"
```

---

### Task 3: 世界史事件日志与控制器时钟遥测（`world_sim.js` + `main.js`）

**Files:**
- Modify: `js/engine/world_sim.js:355-467,776-1179`
- Modify: `js/main.js:164-290,321-485,525-820,918-1045`
- Test: `tests/loop_controller.test.mjs`

**Interfaces:**
- Produces on `world` (`world_sim.js`):
  - `export const WORLD_LOG_LIMIT = 240`
  - `export function pushWorldLogEntry(world, entry) -> void` (initializes `world.worldLog` if absent, appends plain serializable entry, trims oldest beyond `WORLD_LOG_LIMIT`)
  - `world.worldLog: Array<object>` populated with `war_start`, `war_treaty`, `war_annex`, `war_nuke`, `singularity`, `nation_submerged`, `nation_dissolved`, `global_alert` (`alertKind: 'doomsday_50' | 'doomsday_75' | 'nuclear_winter_20'`), keeping all peer/player/nuke/annex/singularity/hazard entries while capping routine non-peer non-player `war_start` + `war_treaty` to `3` per year.
  - `world._alertFlags: { doomsday50: boolean, doomsday75: boolean, nuclearWinter20: boolean }` (auto-cloned by `cloneWorldSnapshot`).
- Produces on `GameController` (`main.js`):
  - Constructor accepts optional `options.nowFn` (defaults to `() => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now())`).
  - `this.runToken: number` (starts at `0`, increments on `startGame`, `goHome`, `experiencePeer`, `exitExperience`).
  - `this.lastActionMeta: { kind: string, seq: number, slot?: string, value?: string, trackId?: string, factionId?: string, reason?: string, pcCost?: number, secretResetFrom?: number }` (never mutates old object passed to render; updates on `startGame`, `advanceOneYear`, `switchPolicy` ok/fail, `upgradeTechTrack` ok/fail, `spendBlackMoney` ok/fail, `resolveEventChoice`, `submitReflection`, `stepToChoice`, `pause`/`resume`/`setSpeed`).
  - `getViewModel()` adds:
    - `runToken`
    - `lastActionMeta`
    - `yearClock: { year, running, paused, waiting, stepping, ended, speed, baseProgress, startedAt, durationMs }`
  - `advanceOneYear()` records peer milestones into `world.worldLog` (`peer_bankruptcy`, `peer_coup`, `peer_ultimatum`, `peer_scandal`, `peer_project`, `peer_regime`, `peer_rank_jump` when `|Δ| >= 10`, `singularity`, `peer_death` ONLY if no `war_annex`/`war_nuke` entry killed that peer in the same year), and mirrors Era 1 `worldHeadlines` into `world.worldLog` (while still pushing `world_headline` onto `st.historyLog` for legacy test compatibility).
  - `resolveEventChoice()` and `submitReflection()` invoke `this.startLoop()` **before** `this._emitRender()` when resuming.

- [ ] **Step 1: Write failing tests in `tests/loop_controller.test.mjs`**

Pin assertions covering:
- Single `setInterval` (`2500 / 1250 / 625 / 313 ms`) stays strictly green.
- With injected fake `nowFn`: `startGame` yields `yearClock = { year: 2000, running: true, baseProgress: 0, startedAt: 1000, durationMs: 2500 }`; advancing clock `+1250ms` and calling `pause()` freezes `baseProgress === 0.5, running: false, paused: true, startedAt: null`; calling `resume()` at `t = 5000` sets `running: true, baseProgress: 0.5, startedAt: 5000, durationMs: 2500`; calling `setSpeed(2)` at `t = 5500` freezes/preserves progress (`0.5 + 0.5 * 0.2 = 0.6`), sets `durationMs: 1250`; firing `tickYear()` resets `baseProgress === 0` and refreshes `startedAt`.
- `switchPolicy` while running does NOT change `startedAt` or `timerId`, sets `lastActionMeta.kind === 'policy'` (and `kind === 'policy_fail', reason: 'insufficient_pc'` when PC is insufficient, without losing `timerId`), and records `secretResetFrom` when resetting non-zero `secretProgress`.
- `resolveEventChoice` emits render with `vm.yearClock.running === true` when `!ctrl.paused`.
- **Review Focus #1**: restarting the **same country** (`startGame('SGP')` twice with identical seed) increments `runToken` (`2 > 1`); `experiencePeer` and `exitExperience` each increment `runToken`.
- **Review Focus #4 & #5**: `world.worldLog` captures Era 1 `world_headline`, peer `bankruptcy`/`coup_reset`/`secret_project_complete`/`rank_jump>=10`, `2026+` wars/annexations/nukes/singularities, caps at `WORLD_LOG_LIMIT (240)`, caps routine non-peer/non-player wars+treaties at `3/year`, never double-logs `peer_death` when `war_annex`/`war_nuke` already recorded that peer in the same `year`, and survives `experiencePeer` / `exitExperience` snapshot restore without leaking future entries.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/loop_controller.test.mjs`
Expected: FAIL on missing `yearClock` / `runToken` / `worldLog`.

- [ ] **Step 3: Implement `world.worldLog` in `js/engine/world_sim.js` and clock/peer-log telemetry in `js/main.js`**

- In `world_sim.js`: export `WORLD_LOG_LIMIT = 240` and `pushWorldLogEntry(world, entry)`. Add `world.worldLog = []` and `world._alertFlags = { doomsday50: false, doomsday75: false, nuclearWinter20: false }` in `createWorldState`. Emit entries inside `tryAiSingularityRace`, `stepGeopoliticsAndHazards`, and the post-ranking alert check of `stepWorldYear`.
- In `main.js`: snapshot each peer's pre-step `historyLog.length`, `regimeChanges.length`, `powerRank`, `singularityTrack`, and `dead` before `stepPeersYear` / `stepWorldYear`, then collect post-step deltas after `stepWorldYear` and call `pushWorldLogEntry`. Do **not** call `this._emitRender()` on failed `switchPolicy` / `upgradeTechTrack` / `spendBlackMoney`; record `lastActionMeta`, leave the running `interval` untouched, and return `{ ok: false, reason }` so `render.js` triggers `hudFx` warn feedback directly.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/loop_controller.test.mjs tests/world_and_peers.test.mjs` (or `node --test tests/*.test.mjs` if filename differs)
Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add js/engine/world_sim.js js/main.js tests/loop_controller.test.mjs
git commit -m "feat(engine,clock): track worldLog milestones and intra-year yearClock telemetry"
```

---

### Task 4: 独立 HUD 反馈与动画层 `js/ui/hud_fx.js`

**Files:**
- Create: `js/ui/hud_fx.js`
- Test: `tests/hud_fx.test.mjs`

**Interfaces:**
- Consumes: `t`, `getLang`, `getDir`, `biDiNum` from `../i18n/index.js`; `getOfficialPortraitUrl`, `resolveOfficialVariant` from `./atlas.js`; `isReducedMotion` from `./era_themes.js`.
- Produces (exported from `js/ui/hud_fx.js`):
  - Pure testable helpers:
    - `computeYearProgressPct(yearClock, nowMs) -> number` (`0..100`)
    - `getRollDurationMs(absDelta, { isAction, speed, isCompact, isEnd, reducedMotion, stepping }) -> number`
    - `interpolateRollValue(from, to, progress01, { isCompact }) -> number` (uses linear curve for integer `|to - from| <= 6` so ones-digit steps stay crisp; `easeOutCubic` otherwise)
    - `resolveDeltaPolarity(key, delta, { isCostAction }) -> 'pos' | 'neg' | 'cost' | 'warn'` (inverse polarity for `debtRatio`, `bankruptCount`, `doomsdayClock`, `powerRank`, `prosperityRank`)
    - `shouldEmitCombatFloat(key, absDelta, pctDelta, { isAction, speed, expanded, stepping, reducedMotion, awaitChoice }) -> boolean`
    - `createTouchArmState() -> { arm(id), isArmed(id), clear(), getArmedId() }`
  - Runtime controller API:
    - `ensureHudFxStage(doc, modalRoot) -> { root, stage } | null` (lazily creates `<div id="hud-fx-root">` inserted **before** `#modal-root`, NO `aria-hidden`, containing `<div class="hud-fx-stage" dir="ltr">`)
    - `resetHudFx(appEl) -> void` (cancels active rolls/progress rAF for `appEl`, removes active floats & bubble, clears snapshot & touch arm state)
    - `syncGameHudFx(appEl, modalRoot, vm, opts = {}) -> void` (updates snapshot, schedules rolling counters with live-midpoint handoff, spawns throttled combat floats max `10/frame` & `28` alive with per-anchor stagger, syncs `.year-progress` fill/status + `180ms` rollover flash, auto-hides bubble if `#modal-root` has active dialog child)
    - `showOfficialBubble(appEl, modalRoot, model, mode, anchorEl, vm) -> void` (`mode: 'preview' | 'confirm' | 'warn'`; desktop anchors to inline-start of visible `.official-card[data-role]` + adds `.is-speaking`; narrow `<= 1120px` or off-viewport card falls back to `36×48` 3:4 mini-portrait floating bubble near `anchorEl`; `confirm` auto-hides after `3800ms`, `warn` after `2600ms`)
    - `schedulePreviewBubble(appEl, modalRoot, model, anchorEl, vm, immediate = false) -> void` (`80ms` debounce for pointer hover, `0ms` for keyboard focus)
    - `scheduleHidePreviewBubble(appEl, delayMs = 140) -> void`
    - `hideOfficialBubble(appEl, force = false) -> void`
    - `emitAnchorWarnFloat(appEl, modalRoot, selector, text, lang) -> void` (e.g. `! PC` on `[data-num-key="pc"]`)
    - `animateEndEntrance(appEl, vm) -> void` (one-shot `550ms` staggered roll on first arrival per `endRankRunKey`, skipped on `reducedMotion`)

- [ ] **Step 1: Write failing unit tests in `tests/hud_fx.test.mjs`**

Pin assertions covering:
- `computeYearProgressPct`: returns `baseProgress * 100` when paused, interpolates `50 → 75` halfway through resumed tick, clamps to `100` when ended, `0` when waiting after rollover.
- `interpolateRollValue`: integer `12 → 10` is monotonic (`12, 11, 10`, zero decimals); compact float interpolates smoothly.
- `getRollDurationMs`: returns `0` for `reducedMotion` or `stepping`; shrinks monotonically across `1× → 2× → 4× → 8×` (`8× === 110`).
- `resolveDeltaPolarity`: `treasury +5 -> 'pos'`, `pc -2` with `isCostAction: true -> 'cost'`, `debtRatio +10 -> 'neg'`, `debtRatio -10 -> 'pos'`, `powerRank -2 -> 'pos'` (rank improved `#5 -> #3`), `powerRank +3 -> 'neg'`, `doomsdayClock +5 -> 'neg'`.
- `shouldEmitCombatFloat`: returns `false` on `stepping`, `reducedMotion`, and `awaitChoice` (modal-opening frame!); obeys exact threshold matrix across `isAction`, `1×–2×`, `4×`, and `8×` (including collapsed vs expanded faction thresholds).
- `createTouchArmState`: first tap arms ID, second tap on same ID returns `isArmed === true`, tap on different ID replaces armed ID, `clear()` resets.
- **Review Focus #1, #2 & #5**: with minimal stub DOM, `ensureHudFxStage` inserts `#hud-fx-root` before `#modal-root` with NO `aria-hidden` attribute and inner `.hud-fx-stage` having `dir="ltr"`; combat float has `aria-hidden="true"` and inner `dir="rtl"` under `ar`; official bubble has `role="status"` and `aria-live="polite"`; `resetHudFx` clears snapshot so next `syncGameHudFx` emits **0** combat floats (simulating same-country restart / peer takeover); live float count never exceeds `28` and single-frame batch never exceeds `10`; mid-roll handoff reads active displayed value instead of jumping back; calling all exported functions with `null` DOM in Node throws zero errors.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/hud_fx.test.mjs`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `js/ui/hud_fx.js`**

Store per-`appEl` state in a `WeakMap` (`snapshot`, `activeRolls`, `rollDisplays`, `rafId`, `yearClock`, `lastYear`, `floats`, `anchorStagger`, `bubbleEl`, `bubbleMode`, `bubbleTimers`, `touchArm`, `speakingRole`, `endAnimatedKey`). Use a single `rAF` tick per `appEl` servicing both `yearClock` bar fill and `activeRolls` map; auto-stop `rAF` when neither is active. Guard all DOM metrics with `getBoundingClientRect` checks (`width > 0 && height > 0` and intersecting `[0, vw] × [0, vh]`). Use zero Chinese characters.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/hud_fx.test.mjs`
Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add js/ui/hud_fx.js tests/hud_fx.test.mjs
git commit -m "feat(ui): add independent hud_fx overlay, rolling counters, floats, and official bubbles"
```

---

### Task 5: 可复用内嵌世界态势图（`js/ui/world_map.js`）

**Files:**
- Modify: `js/ui/world_map.js:347-498`
- Test: `tests/loop_controller.test.mjs`

**Interfaces:**
- Produces (new exports in `js/ui/world_map.js`, preserving all existing exports):
  - `buildWorldMapPanelHtml(model, opts = {}) -> string` (`opts.embedded = false` renders modal header + close btn; `opts.embedded = true` renders compact inline `.world-map-inline` body with `data-num-key="mapYear"`, `data-num-key="doomsdayClock"`, `data-num-key="activeNations"`, `<canvas class="world-map-canvas" width="960" height="540">`, legend, Power/Prosperity tabs, `.world-player-rank`, and `.world-rank-list`)
  - `syncWorldMapPanel(panelEl, world, playerIso3, rankMode = 'power', opts = {}) -> object` (updates doomsday bar `--bar-pct` & color, heading, `.world-player-rank`, active tab classes, `.world-rank-list` innerHTML, and redraws the **existing** `<canvas>` node via `drawWorldMapCanvas` unless `opts.skipCanvas === true`)

- [ ] **Step 1: Write failing test in `tests/loop_controller.test.mjs`**

Assert:
- `buildWorldMapPanelHtml(model, { embedded: true })` emits `.world-map-inline`, `world-map-canvas`, `data-rank-mode="power"`, `data-rank-mode="prosperity"`, `data-num-key="doomsdayClock"`, and NO `.world-close-btn` or modal backdrop.
- `syncWorldMapPanel` preserves the exact `<canvas>` object reference across year updates and updates `.world-top-heading`, `.world-player-rank`, and tab active classes when switching `power → prosperity`.
- Existing `openWorldMapModal` tests continue passing unchanged.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/loop_controller.test.mjs`
Expected: FAIL on missing `buildWorldMapPanelHtml` / `syncWorldMapPanel`.

- [ ] **Step 3: Refactor `js/ui/world_map.js`**

Extract `buildWorldMapPanelHtml` from `buildWorldModalHtml` (have `buildWorldModalHtml` wrap it inside `.world-map-modal`). Implement `syncWorldMapPanel` with safe null/stub checks so Node tests without Canvas 2D context skip drawing cleanly without throwing.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/loop_controller.test.mjs`
Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add js/ui/world_map.js tests/loop_controller.test.mjs
git commit -m "feat(ui): extract embeddable live world map panel with in-place canvas sync"
```

---

### Task 6: 中栏重构、局部 DOM 刷新与纯逻辑 RTL 样式（`render.js` + CSS）

**Files:**
- Modify: `js/ui/render.js:1-85,435-699,877-1095,1125-1200,1660-1820`
- Modify: `css/main.css`
- Modify: `css/dq-theme.css`
- Test: `tests/i18n_and_ui_core.test.mjs`

**Interfaces:**
- Consumes: `policy_brief.js` (`computePolicyPcCost`, `buildPolicyBriefModel`, `buildTechBriefModel`, `buildSwissBriefModel`), `hud_fx.js` (`resetHudFx`, `syncGameHudFx`, `showOfficialBubble`, `schedulePreviewBubble`, `scheduleHidePreviewBubble`, `hideOfficialBubble`, `emitAnchorWarnFloat`, `animateEndEntrance`, `createTouchArmState`), `world_map.js` (`buildWorldMapModel`, `buildWorldMapPanelHtml`, `syncWorldMapPanel`), `causal_graph.js` (`compileCausalGraph`).
- Produces:
  - `renderScreenHtml('game', vm)` outputs:
    - `.screen-game[data-run-key="${iso3}:${runToken}:${lang}:${dir}:${selfStack.length}"]`
    - `.year-progress[data-hud="year-progress"]` directly inside `.scene-panel` beneath `.macro-pills`
    - Single-row `.quick-policy-bar` with 5 equal-width buttons (`data-policy-menu="budgetFocus" | "diploStance" | "tech" | "regimeTrack" | "secretProject"`) and **NO** `data-action="open-world-map"` button; floating `.quick-policy-popover` beneath holding the 5 `data-policy-panel` panes (`hidden` when closed), all 4 policy slots rendered as hoverable `[data-quick-policy-slot]` chips with `aria-disabled` + `.is-disabled` instead of native `disabled`
    - `.chronicle-dual-grid` splitting 50/50 between Player Chronicle (`data-hud="chronicle-player"`, excluding `world_headline`) and World Chronicle (`data-hud="chronicle-world"`, merging `world.worldLog` + any `st.historyLog` `world_headline` deduplicated by `${year}:${eventId}`), each entry using two-tier layout (`.chronicle-meta-row` on top + full-width `.chronicle-body` below)
    - Full-width `.game-media-section` directly below `.chronicle-dual-grid`
    - Inline `.world-map-inline` (`buildWorldMapPanelHtml(..., { embedded: true })`) directly below `.game-media-section`
    - `.synergy-strip` computed in pure display layer via `CAUSAL_GRAPH.evalSynergies(st)`
    - Stable `data-num-key` / `data-num-fmt` / `data-bar-key` / `data-hud` attributes across all visible counters and bars (including end-screen summary pills and 6 review grade scores)
  - `renderApp()` runs `patchGameScreen(appEl, modalRoot, vm, actionsRef)` when `runKey` matches and `appEl` supports standard DOM mutation (`typeof appEl.ownerDocument?.createElement === 'function'`), keeping single delegated listeners via `actionsRef`, preserving scene `<img>` when `src`/`stage` unchanged (rebinding `onerror` when changed), preserving official portrait `<img>`s (only swapping `.official-mood-badge` + `.is-mood-pop` on mood change), preserving `<canvas>`, preserving `activePolicyMenu` / `worldMapRankMode` / `<details>.open` / both `scrollTop`s, prepending up to `12` new entries in each scroll with `.is-new-entry`, and wiring `hudFx`.

- [ ] **Step 1: Update and add failing tests in `tests/i18n_and_ui_core.test.mjs`**

Update lines `765-770` and add targeted tests pinning:
- `.year-progress` appears **after** `.macro-pills` inside `.scene-panel`.
- All 5 `data-policy-menu` buttons (`budgetFocus`, `diploStance`, `tech`, `regimeTrack`, `secretProject`) exist; all 4 `data-quick-policy-slot` chip groups exist; `data-action="open-world-map"` is **absent**.
- Dual scrolls (`data-hud="chronicle-player"` and `data-hud="chronicle-world"`) render side-by-side; **Review Focus #4**: synthetic `world_headline` placed only in `st.historyLog` renders **once** inside `chronicle-world` and **zero** times inside `chronicle-player`; when present in both `world.worldLog` and `st.historyLog`, renders only once.
- `.world-map-inline` renders strictly **after** `.game-media-section` in DOM order (`html.indexOf('world-map-inline') > html.indexOf('game-media-section')`).
- **Review Focus #3**: locked / insufficient-PC / cooldown chips emit `aria-disabled="true"` and `is-disabled` (not native `disabled`), and clicking them invokes `warn` feedback without mutating `st.policies`.
- Pure display `.synergy-strip` immediately reflects `world_vault` when `st.policies` is set to `tax_haven + neutral` even if `st.activeSynergies` is empty.
- Pure RTL logical CSS static audit stays at **0** violations (no `left:`/`right:`/`drop-shadow(` even in comments!) and `js/ui/render.js` has **0** Chinese characters.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/i18n_and_ui_core.test.mjs`
Expected: FAIL on missing `.year-progress`, `data-policy-menu`, `chronicle-world`, `.world-map-inline`.

- [ ] **Step 3: Implement `js/ui/render.js` changes and `patchGameScreen()`**

Keep `formatWorldLogItem(item, lang)` formatting all 17 `world.worldLog` kinds cleanly with `18×13px` flag icons and `game.peer_tag` pill for peer-involving rows. Wire single delegated event handling (`click`, `pointerenter`/`pointerleave` in capture or `pointerover`/`pointerout` tracking active button, `focusin`/`focusout`, `keydown[Escape]`, document outside-click to dismiss Popover & touch arm state). Keep `renderApp()`'s stub-DOM fallback working so line `975` (`fakeImg.onerror`) stays green. On failed policy/tech/swiss clicks (`res.ok === false` or `aria-disabled="true"`), trigger `showOfficialBubble(..., 'warn', ...)` + button `.anim-shake-x` + `! PC` float on `[data-num-key="pc"]` when `insufficient_pc`.

- [ ] **Step 4: Add pure logical RTL CSS in `css/main.css` and `css/dq-theme.css`**

Double-check **zero** comments or rules contain physical `left`/`right` tokens or `drop-shadow(`. Implement:
- `.year-progress` thin `6px` (`5px` mobile) bar, running/paused/waiting/stepping/ended visual states, rollover flash `@keyframes yearRollFlash`.
- `.quick-policy-bar` strict 1-row 5-column grid + `.quick-policy-popover` floating tray (`z-index: 40`, responsive safe width) + `.is-disabled` + `.is-touch-armed`.
- `.chronicle-dual-grid` (`repeat(2, minmax(0, 1fr))` `> 960px`, `1fr` `<= 960px`), equal `block-size: 380px` scrolls, `.chronicle-meta-row` + full-width `.chronicle-body` (`text-align: start; overflow-wrap: break-word; word-break: normal; line-height: 1.52;`), `tabular-nums`, peer accent bar (`border-inline-start`).
- `.world-map-inline` responsive `1.55fr / 1fr` grid (`<= 780px` stack), compact doomsday bar & aligned Top-15 scroll height.
- `#hud-fx-root` (`z-index: 850`), `.hud-fx-stage`, `.official-bubble` (pointer-events none, arrow indicator, `36×48` 3:4 mini-portrait with `#26282e` + `object-fit: cover` + `object-position: 50% 15%` + `image-rendering: pixelated` + `inset` border), `.combat-float` (`text-shadow` outline, `.is-pos/.is-neg/.is-cost/.is-warn`, `--lg/--md`).
- All 6 bonus animations (`.dq-bar__fill` `--hud-bar-ms`, `.anim-bump-up`, `.anim-shake-x`, `.anim-pop`, `.flash-pos/.flash-neg/.flash-cost`, crisis breathing pulse, `.is-mood-pop`, `.is-speaking`, `.is-year-ping`, `.is-cell-flash`, `.is-new-entry`, `.is-media-swap`, `.is-synergy-pulse`, `.is-num-up/.is-num-down`).
- Full `@media (prefers-reduced-motion: reduce)` and `.reduced-motion` overrides.

- [ ] **Step 5: Run tests to verify they pass**

Run: `node --test tests/i18n_and_ui_core.test.mjs tests/loop_controller.test.mjs tests/policy_brief.test.mjs tests/hud_fx.test.mjs`
Expected: All PASS.

- [ ] **Step 6: Commit**

```bash
git add js/ui/render.js css/main.css css/dq-theme.css tests/i18n_and_ui_core.test.mjs
git commit -m "feat(ui): redesign center column with 5-btn policy bar, dual chronicles, inline world map, and live HUD FX"
```

---

### Task 7: 全量回归校验 + 真实无头 Chrome E2E 冒烟验证

**Files:**
- Modify (only if E2E reveals a real bug): targeted fix in owning file + regression test

**Interfaces:**
- Verifies all deliverables end-to-end against `docs/superpowers/specs/2026-12-05-world2100-hud-feedback-design.md` §9.

- [ ] **Step 1: Run full test suite & data/i18n validators**

Run: `node --test --test-reporter=spec tests/*.test.mjs && node scripts/validate_i18n.mjs --stage m3 && node scripts/validate_events.mjs --stage v6`
Expected: 100% unit tests PASS (`0 fail`), `validate_i18n` `13/13` PASS (`0 errors`, `0 warnings`), `validate_events` PASS.

- [ ] **Step 2: Run headless Chrome E2E verification across 4 modes**

Start an ephemeral local static server on `127.0.0.1` (random free port), launch headless Chrome (CDP/Playwright if installed, matching v6-P3 smoke setup), and assert:
1. **Desktop `1440×900` (`zh-CN`)**:
   - `.year-progress` sits inside `.scene-panel` directly below `.macro-pills`; fill width advances at `1×`, freezes strictly > `0%` on pause without dropping to `0%`, resumes smoothly past frozen value, resets cleanly on year tick.
   - All 5 `[data-policy-menu]` buttons share the **same `top` row** (`Math.abs(maxTop - minTop) <= 2px`); clicking one opens `.quick-policy-popover` without shifting `.chronicle-dual-grid` `getBoundingClientRect().top` (`<= 1px` delta!); no `open-world-map` button exists.
   - `chronicle-player` and `chronicle-world` sit side-by-side (`|leftWidth - rightWidth| <= 4px`, equal height), `scrollWidth <= clientWidth` (no horizontal text overflow).
   - `.world-map-inline` sits directly below `.game-media-section`; its `<canvas>` renders non-blank pixels; switching `power ↔ prosperity` updates heading and preserves the `<canvas>` DOM node.
   - Across 2+ year ticks, existing `.official-portrait-img`, `.world-map-canvas`, and `.dq-bar__fill` DOM node identities remain identical (`===`).
   - Hovering a policy chip spawns `.official-bubble` inside `#hud-fx-root` (`z-index: 850`, no `aria-hidden`, `pointer-events: none`, active focus unchanged); clicking switches policy, shows `confirm` quip bubble, emits `-PC` `.combat-float`, and rolls `[data-num-key="pc"]`.
   - Clicking an insufficient-PC or locked chip blocks switch, spawns `warn` bubble, and emits warn float.
   - Advance past `2026` (via speed `8×` or `stepToChoice`) and verify `chronicle-world` displays peer/world events with no overflow and `stepToChoice` does not flood floats.
2. **Narrow `390×844` (`zh-CN`, touch dispatch)**:
   - Touch first-tap arms chip (`.is-touch-armed`) + shows mini-portrait bubble (`36×48`) without deducting `PC`; second-tap executes switch & deducts `PC`.
   - Dual scrolls and inline world map stack cleanly; `document.documentElement.scrollWidth <= window.innerWidth + 1`.
3. **Arabic RTL `1440×900` (`ar`)**:
   - `document.documentElement.dir === 'rtl'`; `#hud-fx-root .hud-fx-stage` has `dir="ltr"`; spawned `.official-bubble` and `.combat-float` rects lie strictly inside `[0, 1440] × [0, 900]` with inner `dir="rtl"`.
4. **Reduced motion**:
   - Toggling reduced motion sets `body.reduced-motion`, emits `0` `.combat-float` nodes on policy switch, and updates numbers directly.
5. **Global cleanliness**: `0` console errors, `0` uncaught `pageerror`, `0` failed network requests / `404`.
6. Stop ephemeral server and clean up any temporary scratch files (do **not** commit scratch screenshots; if inspecting any PNG screenshot, delegate to an isolated read-only subagent returning text-only findings).

- [ ] **Step 3: Fix any verified E2E defect (if found) and re-run Step 1 & Step 2**

Only if Step 2 discovers an issue; commit with a focused `fix(ui): ...` commit.

---

## Self-Review Check (Completed)

1. **Spec coverage**: Year progress bar (§6.2) → Tasks 3, 4, 6; single-row 5-btn quick policy + Popover (§6.3) → Task 6; dual 50/50 chronicles + `world.worldLog` (§6.4) → Tasks 1, 3, 6; inline world map below media strip + remove button (§6.5) → Tasks 5, 6; official mapping + absolute annual / tax diff / 3y total pain / touch confirm / non-focus bubble (§6.6) → Tasks 1, 2, 4, 6; combat floats + `#hud-fx-root` + modal-frame skip + rolling counters (§6.7) → Task 4, 6; incremental `patchGameScreen` + real-time `.synergy-strip` + 6 bonus animation groups (§6.8) → Task 6; 13 locales 78 keys (§6.9) → Task 1; full verification + Chrome E2E (§9) → Task 7. **0 gaps.**
2. **Count consistency check**: Task 1 exact breakdown verified: `23` policy quips + `2` action quips + `32` `hud.*` keys + `3` `game.*` keys + `18` `worldlog.*` keys = **78** keys (aligned across File Structure, Task 1 heading, and Interfaces).
3. **Type & signature consistency**: `computePolicyPcCost`, `buildPolicyBriefModel`, `buildTechBriefModel`, `buildSwissBriefModel`, `WORLD_LOG_LIMIT`, `pushWorldLogEntry`, `ensureHudFxStage`, `resetHudFx`, `syncGameHudFx`, `showOfficialBubble`, `schedulePreviewBubble`, `scheduleHidePreviewBubble`, `hideOfficialBubble`, `emitAnchorWarnFloat`, `animateEndEntrance`, `createTouchArmState`, `buildWorldMapPanelHtml`, `syncWorldMapPanel` match identically across producer and consumer tasks.
4. **Review Focus**: All 5 uncovered failure modes are explicitly pinned to owning tasks' test steps.
5. **Proportion**: Concise, decision-complete, zero bloated code transcripts.
