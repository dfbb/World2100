# World2100 · 架构深化实施计划（Tickets）

- **日期**：2026-12-25
- **Plan Author**：Claude Opus 5.5（`claude-opus-5-5`），按 `/to-tickets` 垂直切片方法编写
- **输入（只读）**：
  - Spec：`docs/superpowers/specs/2026-12-25-world2100-architecture-deepening-spec.md`（下称 **Spec**，已定稿，**禁止修改**）
  - `GLOSSARY.md`、`docs/adr/0001-sim-directory-read-only.md`、`docs/adr/0002-world-internal-geostate-and-legacy-i18n-keys.md`
- **基线提交**：`main` @ `9474a11`。行号均按此提交核对；实施时**以符号名为准**，行号只用于定位。
- **发布模式**：本地单文件文档模式（用户指令覆盖 skill 的"一票一文件 / 外部 tracker"）。**不创建任何外部 Issue**。

---

## 0. 如何使用本计划

### 0.1 Ticket 结构

每张 Ticket 包含以下内容：

- ID、标题、Wave、Spec 候选编号
- **Blocked by**（阻塞边）与**并行性**
- **交付**：完成后可观察到的端到端行为
- **文件清单**：修改 / 新增 / 删除。清单之外的文件**不得改动**；确有必要时先停下，按 §2 的决策点流程处理
- **TDD 步骤**：Red → Green → Refactor
- **验证命令**与**验收标准**：每条都引用 Spec 章节、User Story（US-n）、H1–H9 或 S6 #n

### 0.2 全局执行红线（每张 Ticket 都适用）

**Spec 约束**：R1–R8、H1–H9、S1–S6 与 ADR-0001/0002 原样适用。最常踩的几条：

- **R3**：不把旧兜底搬进新 interface；只在被改动的函数里顺手删除兜底。
- **R4**：`render.js` 的模板字符串、CSS 类名、DOM 结构一字不改。
- **R6**：数值、阈值、RNG 消费顺序不变。例外只有 04 的预报修正和 Wave 3 的 D1–D3。
- **R7**：旧的浅层测试迁移或删除，不保留双份。
- **R8**：保留的现有导出不改名。

**工程约束**：

- 只改必须改的地方，不新增 Spec 之外的抽象、开关、重命名或重构。
- 不写防御式代码。
- §2 的 12 条决策点已在 Plan Review Pass 1（board `#14`）全部裁决，按 §2 正文执行即可。遇到 §2 之外、Spec 也没覆盖的新情况时，**先停下**并上报，不要自行扩展 interface。

**`sim/**` 零改动（H1）**：每张 Ticket 结束时都执行 `git diff --stat 9474a11 -- sim/`，输出必须为空。

**R5 小工具去重**：分两类处理。

- `num`/`clamp`/`round1`/`round2`：只在本票因其他原因修改的文件里替换。并且只有当该文件里的副本与共享实现**对所有输入（含 `NaN`、`±Infinity`、`null`、`''`、数字字符串）返回值完全相同**时才替换。已知 `victory.js` 的 `round1`/`round2`（带 `Number.EPSILON`）与 `cabinet_advisor.js` 的 `round1`/`round2`（用 `toFixed`）语义不同，**不得替换**（R6 优先于 R5）。
- `escapeHtml`：按 Spec 05 的规定，只在 T20/T21 中替换 `render.js`、`world_map.js`、`hud_fx.js` 三处，其余 5 份不动。

**`contracts.js` 只放有调用方的条目**：Spec 07 中的"只包含"是上限清单。共享小工具由**第一张实际 import 它的 Ticket** 加入，不预先放入无人使用的导出。

### 0.3 通用验证命令块

后文用以下名字引用这些命令块。

**V-BASE**（每张 Ticket 结束时执行）：

```bash
npm test
npm run validate:m1
git diff --stat 9474a11 -- sim/          # 必须无输出（H1）
```

**V-H9**（Wave 1、2、4 的每张 Ticket 结束时执行，要求字节级一致）：

```bash
npm run sim:headless -- --mode quick --workers 1 --json /tmp/w2100-after.json; echo "exit=$?"
node -e '
const fs = require("fs"), assert = require("assert");
const load = (p) => { const j = JSON.parse(fs.readFileSync(p, "utf8")); for (const k of ["elapsedSec", "runsPerSec", "workers"]) delete j.meta[k]; return j; };
assert.deepStrictEqual(load("/tmp/w2100-after.json"), load(process.env.H9_BASE || "/tmp/w2100-baseline.json"));
console.log("H9 OK");'
```

- Wave 4 的 Ticket 执行前先设置 `H9_BASE=/tmp/w2100-baseline-w3.json`，即 T18 产出的新基线。
- 退出码必须与基线相同（见 T00 的记录）。

**V-SMOKE**（每张 Ticket 的快速自检，退出码必须为 0）：

```bash
npm run sim:headless -- --mode quick --seeds 1 --per-group 1 --workers 1
```

**V-GUARD**（S6 守卫，出现后的每张 Ticket 都要执行）：

```bash
node --test tests/architecture_guards.test.mjs
```

---

## 1. 总览：Ticket、Wave 与依赖

### 1.1 Ticket 列表

| ID | Spec 候选 | 标题 | Wave | Blocked by |
|---|---|---|---|---|
| T00 | — | 基线检查与无头报告基线快照 | 0 | — |
| T01 | 07-A | `contracts.js` 落地，`validate:m1` 不再加载 `sharp` | 1 | T00 |
| T02 | 07-B | `techAtLeast` 统一 history / future_tech 的科技门槛 | 1 | T01 |
| T03 | 07-C | locale slice 归一化共用，`index.html` 一致性校验 | 1 | T00 |
| T04 | 03 | **Epithet** 元数据回归纯数据，判定迁入 Victory | 1 | T01 |
| T05 | 06-A | UBI 门槛保值改名，删除 pre-v3.9 死桩 | 1 | T04 |
| T06 | 06-B | `chronicle_review` 去除 i18n 依赖，层级守卫上线 | 1 | T05 |
| T07 | 04 | **Cabinet Forecast** 与真实结算共用确定性流水线 | 2 | T02, T03, T06 |
| T08 | 01-A | World 私有态与存档生命周期（expand） | 2 | T07 |
| T09 | 01-B | Victory / **Epithet** 判定经由 World（`evaluate*For`） | 2 | T08 |
| T10 | 01-C | 战略行动、**Bloc** 抉择、抽卡上下文经由 World | 2 | T09 |
| T11 | 01-D | UI 侧 geo 读取经由 World（`legalTargetsFor` / `reachabilityFor` / 封闭清单） | 2 | T10 |
| T12 | 01-E | `sim_headless` 审计与残余 geo 读取（含 `auto_agent` 打击目标搜索）经由 World | 2 | T11 |
| T13 | 01-F | World 封口（contract）：删除隐藏属性与 `singularityStarArk` 镜像 | 2 | T12 |
| T14 | 02-A | 14 组 archetype profile 迁为纯数据 | 3 | T13 |
| T15 | 02-B | Session 核心：**Year Turn**、D1 独立 RNG、loop-parity | 3 | T13 |
| T16 | 02-C | Session 年中函数与 **Peer** 接管 | 3 | T15 |
| T17 | 02-D | `auto_agent` 接受 profile，吸收 archetype 决策逻辑 | 3 | T13, T14 |
| T18 | 02-E | `sim_headless` 改为驱动 Session（D1–D3 归因 + 新基线） | 3 | T14, T16, T17 |
| T19 | 05-A | **Overlay** module 与暂停簿记收口 | 4 | T18 |
| T20 | 05-B | HUD 派生值共享，时代判定统一走 `resolveEraTheme` | 4 | T19 |
| T21 | 05-C | `hud_fx` 计时器改走 timing 注入通道 | 4 | T18 |
| T22 | — | Final Verification | Final | T20, T21 |

共 **23 张 Ticket**。Wave 映射：

- Wave 0：T00
- Wave 1：T01–T06
- Wave 2：T07–T13
- Wave 3：T14–T18
- Wave 4：T19–T21
- Final：T22

### 1.2 依赖图

```text
T00 ─┬─ T01 ─┬─ T02 ───────────────┐
     │       └─ T04 ── T05 ── T06 ─┤
     └─ T03 ───────────────────────┤  (Wave 1 闸门)
                                   ▼
            T07 ── T08 ── T09 ── T10 ── T11 ── T12 ── T13   (Wave 2 闸门)
                                                      │
               ┌──────────────┬───────────────────────┤
               ▼              ▼                       ▼
              T14            T15 ── T16              (T13)
               │                     │                │
               └──── T17 ◄───────────┼────────────────┘
                      │              │
                      └──── T18 ◄────┘                (Wave 3 闸门，产出新基线)
                             │
                   ┌─────────┴─────────┐
                   ▼                   ▼
                  T19 ── T20          T21             (Wave 4 闸门)
                          └───── T22 ◄─┘
```

### 1.3 并行性说明

**可以按文件隔离并行的组合**：

| 组合 | 理由 |
|---|---|
| T03 ∥ T01 → T02 / T04 链 | T03 只改 `js/i18n/index.js`、`scripts/validate_i18n.mjs`、`tests/validators.test.mjs`、`tests/i18n_m3.test.mjs`，与其他 Wave 1 Ticket 没有文件交集 |
| T02 ∥ T04 | T02 改 `contracts.js` 与 2 个事件文件；T04 改 `endings.js`/`victory.js` 及调用方。两者都会**追加** `tests/rules_data.test.mjs` 中的不同 `describe`。后合入的一方 rebase 即可，无语义冲突 |
| T14 ∥ T15 | T14 只改 `js/data/agent_profiles.js`（新建）与 `sim_headless.mjs` 的 import；T15 改 `js/engine/session.js`（新建）、`main.js` 与测试 |
| T17 ∥ T15 / T16 | T17 只改 `js/engine/auto_agent.js` 与 `tests/events_runner.test.mjs`；Session 不 import `auto_agent`（Spec 02 依赖方向） |
| T21 ∥ T19 → T20 | T21 只改 `js/ui/hud_fx.js`、`tests/hud_fx.test.mjs`，并在 `tests/architecture_guards.test.mjs` 追加守卫 #4 |

**必须串行的组合**：

| 链 | 理由 |
|---|---|
| T01 → T04 → T05 → T06 | Spec 规定 Wave 1 的顺序是 07 → 03 → 06。另有文件交集：T01 创建守卫文件；T04/T05/T06 都改 `main.js`、`render.js`，T04/T06 都改 `chronicle_review.js` |
| T07 → T08 → … → T13 | Spec 规定 04 先于 01（顾问的 geo 预报读取要在 01 封口前消失）。T08–T13 是 expand → migrate → contract 链，彼此共享 `world_sim.js`、`main.js`、`sim_headless.mjs`、`cabinet_advisor.js` |
| T15 → T16 | 同改 `js/engine/session.js` 与 `main.js` |
| T18 | 需要 profile 数据（T14）、完整的 Session 年中函数（T16）和 profile 版 `auto_agent`（T17） |
| T19 → T20 | 同改 `js/ui/render.js` |

**Wave 闸门**：每个 Wave 都可以独立合并、独立回滚（Spec Wave Order）。前一 Wave 的闸门全部通过之前，不开始下一 Wave。

---

## 2. 决策点：Spec 歧义与遗漏（已裁决，实施前必读）

以下各条都经过对 `9474a11` 源码的只读核验。12 条决策点已在 **Plan Review Pass 1（board `#14`）全部裁决**，下文的"**裁决**"就是正式执行口径。任何 Ticket 都不再需要等待签字。

**DP-1 · `geoArg` 字段集不一致**（影响 T09）

- 现有的 geo adapter 有 4 种形态，字段各不相同：
  - `render.js:862-868`、`poster.js:327-333`、`chronicle_review.js:1395-1401`：`...geoState` + `blocRankings` + `singularityHolders` + `singularityStarArk`
  - `main.js:867-875`：在上述基础上多了 `powerRanks`、`prosperityRanks`
  - `endings.js:331-352` 的 `buildGeoAdapter`（`sim_headless` 和终局走这条路径）：再多出 `bottom50PopIso3`、`singularityAgi`、`singularitySuperhuman`
- `victory.js:250,262,462` 确实会读 `powerRanks`、`prosperityRanks`、`bottom50PopIso3`，而 `geoState` 本身没有这些字段。所以 Spec 01 说的"与 render.js:862-867 一致"如果照字面执行，会改变 `main`、终局与 `sim_headless` 的结果，破坏 H9。
- **裁决（批准）**：
  - `world_sim` 内部只构建一次 `geoArg`，字段集取**最全**的 `buildGeoAdapter` 形态：`...geo`，加上 `powerRanks`、`prosperityRanks`、`bottom50PopIso3`、`blocRankings`、`singularityHolders`、`singularityAgi`、`singularitySuperhuman`、`singularityStarArk`。`evaluateVictoryFor` 与 `evaluateEndingFor` 共用这一份。
  - T09 的 Red 步骤先写特征测试，以 T04 之后的 `victory.evaluateEnding(st, world)` 作为 oracle，对 3 类输入逐字段 `deepEqual`：真实 World（推进 30 年）、`{}`、最小 ctx `{ year }`。
  - render/poster/chronicle_review 的 `evaluateVictory` 结果会因字段补全而变化，这是已批准的预期变化，在 PR 中列出差异即可，不阻塞合并。

**DP-2 · 守卫 S6 #6 与 `sim.js` 冲突**（影响 T13）

- `sim.js` 在两处合法使用 `singularityStarArk` 这个名字：
  - `buildVictoryGeoAdapter`（1459-1482）把它作为 `geoArg` 的键名；
  - 1923-1924 写入 geo 内部字段。
- S6 #2 允许 `sim.js` 访问 geo，但 #6 的例外清单没有 `sim.js`。
- **裁决（批准）**：
  - #6 的例外清单加入 `js/engine/sim.js`，与 #2 对称。
  - `sim.js:1473` 的 `worldRef?.singularityStarArk` 改为 `worldRef?.singularityHolders?.starArk`，回退顺序不变。
  - `sim.js:1481` 的 `worldCtx?.singularityStarArk` 改为 `worldCtx?.singularityHolders?.starArk`（因为 `getWorldCtx` 删除了该字段）。
  - `sim.js:1917` 的 `worldRef.singularityStarArk = …` 改为写 `worldRef.singularityHolders.starArk`。
  - `sim.js:1895` 按 Spec 改为 `worldRef`。

**DP-3 · `victory` 将 import `card_draft.deriveCardMods`**（影响 T04）

- `evaluateEnding` 的默认 `cardMods` 与空 `st` 分支都需要 `deriveCardMods`。
- 这与 Spec 01"`victory` 只 import data"的字面描述不符。但 `card_draft.js` 只 import data（第 16-26 行），不会成环，Spec 的意图（不成环）仍然成立。
- **裁决（批准）**：接受这一 import（同层引用，不成环）。

**DP-4 · `isSmallNation` 在 `match` 删除后不再有调用方**（影响 T04）

- **裁决（批准）**：按 Spec 03 原样迁入 `victory` 并保留导出。

**DP-5 · 封闭清单规则覆盖、但 Spec 没有逐行列出的 geo 读点**（影响 T11、T13）

**裁决（批准）**：全部按 Spec 01"封闭清单规则"处理，改用 World 函数或公开 Nation/**Bloc** 字段。

| 位置 | 处理方式 |
|---|---|
| `render.js:686-699`（`resolvePlayerGeoSummary`） | 改读公开字段 |
| `poster.js:275,452-473` | `poster` 不在封闭清单名单内，但守卫 #2 强制，按同一规则处理 |
| `world_map.js:153,163-172,192,200-209,336-337` | 改读公开字段 |
| `chronicle_review.js:114-127,1530-1555` | 改读公开字段 |
| `card_draft_modal.js:455` | 改读 `vm.world.blocs` |
| `event_runner.js:1092-1102,1156,1184,1188` | 删除对 geo 的写入与回退，只写公开字段；World 在入口同步 |
| `peers.js:5` 注释中的 `world.geoState` | 守卫 #2 也检查注释，改写措辞 |
| `sim.js:1517` 的 `worldRef?.geoState` 回退 | 删除（R3，所在函数已被修改） |

**DP-6 · `sim_headless.mjs` 与 `auto_agent.js` 中 Spec 没有点名的 geo 读取**（影响 T10、T11、T12、T18）

- 涉及位置：
  - `sim_headless.mjs` 的 `stepArchetypeTurn`（596-970）：直接调用 `hasCoastalAccess`、`foundNewBloc`、`canExecuteStrategicAction`/`executeStrategicAction`、`getMilitaryReachable`、`isSameBlocOrVassal`、`wouldCreateCycle`，并直接读 `gs.nations`/`gs.blocs`/`gs.vassalsOf`；
  - `sim_headless.mjs` 1180-1188：`gn.status`；
  - `sim_headless.mjs` 1340-1400：`vassalsOf`、`singularity*`，以及 `gs.blocRank1Changes`/`totalUsurpations`/`customBlocsCreated`/`totalCoups`/`totalStrikes`；
  - `auto_agent.js:595-635`（`autoStrategicAction` 第 6 步）：读 `gs.vassalsOf[pIdx]`，调用 `getMilitaryReachable`/`isSameBlocOrVassal`/`wouldCreateCycle`（PMF-2）。
- 这些代码要到 Wave 3 才删除（或一直保留在 `auto_agent` 中），但 T13 封口时必须让它们不再读 `world.geoState`（守卫 #2），否则 T13 删除属性后会崩溃。
- **裁决**：
  - T10：战略、**Bloc**、抽卡上下文改用 `previewStrategicAction`/`executeStrategicAction`/`resolveBlocFounder`/`draftContextFor`。两个函数的封装边界按 PMF-3 执行，见 T10。
  - T11：`legalTargetsFor` 与 `reachabilityFor` 按 PMF-2 的要求实现，保证目标搜索与基线等价，见 T11。
  - T12：`sim_headless` 与 `auto_agent.js:595-635` 的目标搜索改用 T11 的函数，archetype 与 `auto_agent` 自己的额外过滤保留在调用侧；其余读取改读公开镜像。
  - **世界级计数器（批准）**：`totalUsurpations`、`customBlocsCreated`、`totalCoups`、`totalStrikes` 由 `syncGeoToWorld` 及 World 初始化镜像到公开 `world` 顶层，与 `world.blocRank1Changes` 同构，只读。
  - **逐次陆军打击 oracle（裁决选 (a)）**：`sim_headless.mjs:875-886` 在每次陆军打击时用 `strictContiguousLandBfs(gs, …).has(target)` 给 `audit.crossSeaArmyHops` 计数。处理方式：
    - `auditArmyContiguity(world, iso3, extraHops, army, targetIso3)` 增加可选第 5 参 `targetIso3`。传入时，检查目标是否在严格连通的陆路 BFS 内，返回值仍为 `{ violations, checkedNations }`；
    - T12 直接调用它；
    - T18 在 `inspectWorldLog` 捕获到玩家的 `bloc_vassal_strike`（`mode === 'army'`）时调用它；
    - gate 零删减。
  - 等价性一律以 V-H9 字节一致为准。

**DP-7 · `pack_atlas` 常量迁出后的现有导入方**（影响 T01）

- `scripts/audit_art_v6.mjs:8`、`tests/pack_atlas.test.mjs:19-22`、`tests/validators.test.mjs:15` 仍从 `pack_atlas.mjs` import 这些常量。
- **裁决（批准）**：`pack_atlas.mjs` 先从 `contracts.js` import，再原样 `export { … }`。这与 `sim` 再导出 `METRIC_KEYS` 是同一手法，上述 3 个文件零改动。

**DP-8 · Spec 行号偏差，以符号为准**（影响 T09、T12）

**裁决（批准）**：以符号为准，覆盖全部 `evaluateEndingFor` 调用点。

- `sim_headless.mjs:1316` 实际是 `countVassalCycles(world.geoState)`，属于 T12；`evaluateEnding` 在 1325，属于 T09。
- `evaluateEnding` 的调用点还包括以下几处，Spec 01 只列了 `geoArg` 所在行，T09 需要一并改为 `evaluateEndingFor`：
  - `render.js:2743`
  - `poster.js:377`
  - `main.js:1572,1574`
  - `chronicle_review.js:1129`
  - `sim_headless.mjs:1325`

**DP-9 · `restoreWorld` 的签名**（影响 T08）

- 现有的 `restoreWorldSnapshot(snap, playerIso3, rngSeed)`（`main.js:221-269`）会：
  - 按 `rngSeed` 重建 RNG；
  - 把 `playerIso3` 重新标为玩家，同时修改 geo 中的 `isPlayer`/`status`。
- 接管回放（`main.js:1952,1961`）依赖这两项行为。Spec 写的是 `restoreWorld(snapshot)`。
- **裁决（批准）**：签名定为 `restoreWorld(snapshot, playerIso3, rngSeed)`，与现有参数一一对应，行为不变。这样不需要另加"标记玩家"的 World 函数（Spec 禁止私加函数）。

**DP-10 · 计数偏差，以全量替换为准**（影响 T19、T20）

- `main.js` 中 acquire/release 的实际调用数比 Spec 写的 7 处多：
  - 类内 7 处：906、1023、1027、1090、1136、1161、1173；
  - `world-map` 3 处：2085、2090、2094；
  - 2281-2282 两处；
  - 2204-2205 两处 action 映射。
- `world_map.js` 中的 `nuclearWinter >= 20` 共 5 处：717、722、729、739、758。Spec 只点名了 717 和 722。
- **裁决（批准）**：全部替换（`main.js` 14 处、`world_map.js` 5 处），否则 US-33 与 US-35 不成立。

**DP-11 · 新 module 的路径**（Spec 未给出）

**裁决（批准）**：

- Session 放在 `js/engine/session.js`（engine 层，依赖 World、`sim`、`peers`、`event_runner`）。
- **Overlay** 放在 `js/ui/overlay_hud.js`（ui 层，由 `main.js` 注入 adapter）。

**DP-12 · archetype 的 pivot 归属**（影响 T17、T18）

- `stepArchetypeTurn:610-636` 的 adaptive pivot 决定的是"本局改用哪个 profile"，状态 `pivotState` 需要跨年保存。
- **裁决（批准）**：
  - pivot 判定留在驱动方（`sim_headless`），`auto_agent` 只接收当年生效的 profile 对象。这样不需要往 `st` 上加字段，也不新增导出。
  - 审计计数沿用现有 `--driver auto_agent` 分支（1122-1132）的做法：比较 `st` 前后差值。不向 `auto_agent` 传入 `audit` 对象（R2）。

---

## 3. Wave 0 · 基线

### T00 · 基线检查与无头报告基线快照（H9）

- **Wave**：0
- **Blocked by**：无，可以立即开始
- **并行性**：独占。所有 Ticket 都依赖它。
- **交付**：在 `9474a11` 上确认测试、校验、`sim/` 只读全部为绿，并得到一份经过自比较验证、确定可复现的无头基线报告。

**文件清单**：

- 修改：无
- 新增：无（产物只写到 `/tmp`）
- 删除：无

**步骤**（这一票不写代码，所以没有 Red/Green）：

1. 确认基线：`git rev-parse --short HEAD` 输出 `9474a11`；`git status --short` 中只有 `GLOSSARY.md`、`docs/adr/`、`docs/superpowers/` 下的未跟踪文档。
2. 执行 V-BASE，把 `npm test` 的通过数与失败数记到 `/tmp/w2100-baseline-notes.md`。
3. 采集基线：
   ```bash
   npm run sim:headless -- --mode quick --workers 1 --json /tmp/w2100-baseline.json; echo "exit=$?"
   ```
   记录退出码与 `allPass`、`passCount`、`totalGates`。
4. **确定性自检**：用相同参数再跑一次，输出到 `/tmp/w2100-baseline-rerun.json`，再执行 V-H9 的比较脚本（设置 `H9_BASE=/tmp/w2100-baseline.json`，比较对象改为 rerun 文件）。必须输出 `H9 OK`。否则 H9 闸门本身不可用，应立即停下并报告。
5. 执行 V-SMOKE，退出码必须为 0。

**验收标准**：

- [ ] V-BASE 全绿。若基线上已有失败用例，列入 notes 并停下报告，不带着红灯进入 Wave 1。
- [ ] `/tmp/w2100-baseline.json` 已生成，两次运行比较结果为 `H9 OK`（Spec Verification Commands、H9）。
- [ ] notes 中记录了：测试计数、headless 退出码、`passCount`/`totalGates`，以及 V-SMOKE 的结果。

---

## 4. Wave 1 · 底座封口（07 → 03 → 06）

### T01 · [07-A] `contracts.js` 落地，`validate:m1` 不再加载 `sharp`

- **Wave**：1
- **Blocked by**：T00
- **并行性**：可与 T03 并行。T02、T04 依赖本票（`contracts.js` 与守卫文件）。
- **交付**：
  - `npm run validate:m1` 的静态 import 闭包中不再出现 `sharp`；
  - `METRIC_KEYS`、`OFFICIAL_ROLES` 等重复常量只剩一个定义；
  - 守卫测试文件建立，并上线 S6 #3。

**文件清单**：

- 新增：
  - `js/data/contracts.js`：零 I/O，不 import engine/ui/i18n/scripts。内容只有：
    - `ATLAS_KEY_SETS`、`OFFICIAL_ROLES`、`OFFICIAL_VARIANTS`、`UI_SLICE_KEYS`：从 `pack_atlas.mjs:29-75` 逐字迁入；
    - `METRIC_KEYS`：从 `sim.js:78` 逐字迁入；
    - `clamp`、`round2`：逐字取自 `sim.js:173-181`。仅当本票确实把 `sim.js` 的副本替换为 import 时才加入（§0.2 R5）。
  - `tests/architecture_guards.test.mjs`：本票只写守卫 #3。
- 修改：
  - `scripts/pack_atlas.mjs`：删除 4 个常量的定义（29-75），改为从 `../js/data/contracts.js` import 并原样再导出（DP-7）。第 4 行 `import sharp` 保留。
  - `scripts/validate_events.mjs`：
    - 17-22 行的 import 来源从 `./pack_atlas.mjs` 改为 `../js/data/contracts.js`；
    - 删除第 55 行的本地 `METRIC_KEYS`，改为从 `contracts.js` import；
    - CLI、导出与 `package.json` 命令都不变。
  - `js/engine/sim.js`：
    - 第 78 行改为从 `contracts.js` import `METRIC_KEYS` 并再导出（`export { METRIC_KEYS }`），`FRICTION_METRIC_KEYS`（89）继续可用；
    - R5：`clamp`/`round2`（173-181）改为 import，前提是与共享实现逐字等价。
  - `js/ui/mood_view.js:15`：`OFFICIAL_ROLES` 改为从 `../data/contracts.js` import。`escapeHtml` **不动**（Spec 05）。
  - `tests/rules_data.test.mjs`：追加 1 条断言，`sim.METRIC_KEYS === contracts.METRIC_KEYS`（同一引用）。
- 不改：`scripts/audit_art_v6.mjs`、`tests/pack_atlas.test.mjs`、`tests/validators.test.mjs`（DP-7）。

**TDD**：

1. **Red**：
   - 新建 `tests/architecture_guards.test.mjs`。守卫 #3 从 `scripts/validate_events.mjs` 出发，递归解析相对路径的静态 `import … from '…'` 与 `export … from '…'`，断言整个闭包中没有说明符 `'sharp'`。
   - 执行 `node --test tests/architecture_guards.test.mjs`，预期**失败**，报告路径为 `validate_events.mjs → pack_atlas.mjs → sharp`。
   - 在 `tests/rules_data.test.mjs` 中加入 `METRIC_KEYS` 同一引用断言，此时会失败。
2. **Green**：
   - 新建 `contracts.js`，迁入常量；
   - 改写 `pack_atlas`（import + 再导出）、`validate_events`（改 import 来源，删除本地 `METRIC_KEYS`）、`sim.js`（再导出 `METRIC_KEYS`）、`mood_view.js`。
3. **Refactor**：
   - 删除 `pack_atlas.mjs` 与 `validate_events.mjs` 中因本票而失去用途的 import；
   - 确认 `contracts.js` 没有任何 `import` 语句。

**验证命令**：

```bash
node --test tests/architecture_guards.test.mjs tests/rules_data.test.mjs tests/pack_atlas.test.mjs tests/validators.test.mjs
# V-BASE, V-H9, V-SMOKE
```

**验收标准**：

- [ ] 守卫 #3 为绿：`validate_events.mjs` 的闭包中没有 `sharp`（H6、US-42、S6 #3）。
- [ ] `METRIC_KEYS`、`OFFICIAL_ROLES`、`OFFICIAL_VARIANTS`、`UI_SLICE_KEYS`、`ATLAS_KEY_SETS` 在 `js/` 与 `scripts/` 中各只有一处定义（US-43）。
- [ ] `contracts.js` 零 import。其中不含 Spec 07"不迁入"清单中的任何常量。
- [ ] `npm run validate:m1` 通过，`package.json` 未改动。
- [ ] V-H9 输出 `H9 OK`（R6、H9）。

---

### T02 · [07-B] `techAtLeast` 统一 history / future_tech 的科技门槛

- **Wave**：1
- **Blocked by**：T01（需要 `contracts.js`）
- **并行性**：可与 T04 并行（见 §1.3），也可与 T03 并行。
- **交付**：
  - history 与 future_tech 事件共用 `techAtLeast(minTech, fallback)`；
  - history 保留回退值 `30`；
  - 事件可用性零变化。

**文件清单**：

- 修改：
  - `js/data/contracts.js`：新增 `export const techAtLeast = (minTech, fallback = 0) => (st) => Number(st?.tech ?? fallback) >= minTech;`
  - `js/data/events/history_2000_2026.js`：
    - 删除第 10 行的 `isTechReady`，从 `../contracts.js` import `techAtLeast`；
    - 14 处 `isTechReady(n)` 全部改为 `techAtLeast(n, 30)`（H4）。
  - `js/data/events/future_tech.js`：
    - 删除第 10 行的 `hasTech`，import `techAtLeast`；
    - 32 处 `hasTech(n)` 全部改为 `techAtLeast(n)`。
  - `tests/rules_data.test.mjs`：新增一个 `techAtLeast` 的 `describe`。

**TDD**：

1. **Red**：在 `tests/rules_data.test.mjs` 写入 Spec 规定的 3 条断言，此时 import 失败：
   - 对缺少 `tech` 字段的 `st`：`techAtLeast(30, 30)(st) === true`；
   - `techAtLeast(31, 30)(st) === false`；
   - `techAtLeast(1)(st) === false`。
2. **Green**：在 `contracts.js` 中新增 `techAtLeast`。
3. **Refactor**：替换两个事件文件中的本地谓词，删除旧定义。确认 history 中**每一处**都传了 `30`：`grep -c "techAtLeast([0-9]*, 30)"` 的结果必须等于 14。

**验证命令**：

```bash
node --test tests/rules_data.test.mjs tests/events_runner.test.mjs
grep -c "isTechReady\|hasTech" js/data/events/history_2000_2026.js js/data/events/future_tech.js   # 两个文件都应为 0
# V-BASE, V-H9, V-SMOKE
```

**验收标准**：

- [ ] 3 条 Spec 断言为绿（US-46、H4）。
- [ ] history 中 14 处调用都传入 `fallback = 30`；future_tech 中 32 处都用默认值 `0`。
- [ ] V-H9 输出 `H9 OK`，证明事件可用性零变化。

---

### T03 · [07-C] locale slice 归一化共用，`index.html` 一致性校验

- **Wave**：1
- **Blocked by**：T00
- **并行性**：与 T01、T02、T04–T06 文件隔离，可以并行。
- **交付**：
  - 运行时与 `validate_i18n.mjs` 共用一个 slice 归一化函数；
  - `validate:m1` 会在 `index.html` 的 `?v=`、语种集合或 RTL 集合与 i18n 定义漂移时报错。

**文件清单**：

- 修改：
  - `js/i18n/index.js`：
    - 导出 `normalizeLocaleSliceModule(mod, exportName, sliceKey)`，返回对象或 `null`。逻辑是 `importOptionalLocale`（294-315）中 `mod[exportName]` → `mod.default` → `sliceKey === 'cards'` 特殊形状 → `null`；
    - `importOptionalLocale` 改为 `return normalizeLocaleSliceModule(mod, exportName, pathSuffix) ?? {};`，`catch` 与 `WARNED_LOCALES` 不动（Out of Scope）。
  - `scripts/validate_i18n.mjs`：
    - 1474-1488 行的分支改为 `bundle[bundleKey] = normalizeLocaleSliceModule(mod, exportName, bundleKey);`，保留 `null`；
    - 新增并导出 `validateIndexHtmlParity(html)`，返回错误数组，检查 Spec 07 规定的 (a)(b)(c) 三项；
    - 在 `--stage m1` 流程中读取 `index.html` 并调用它。
  - `tests/validators.test.mjs`：在 `describe('validate_i18n.mjs')` 中加入 parity 的正例与 2 个反例。
  - `tests/i18n_m3.test.mjs`：加入 `normalizeLocaleSliceModule` 的 4 种输入用例。
- 不改：`index.html`（当前已经一致：`?v=20261206d` × 4；`supported` 中 11 个语种加 `zh-CN`/`zh-TW` 共 13 个；RTL 只有 `ar`）。

**TDD**：

1. **Red**：
   - `normalizeLocaleSliceModule` 的 4 个用例：命中 `exportName`；命中 `default`；`cards` 特殊形状（缺失字段时补 `{}`/`[]`）；都不命中时返回 `null`。
   - `validateIndexHtmlParity(fs.readFileSync('index.html','utf8'))` 返回 `[]`。
   - 反例 1：把其中一个 `?v=` 改成 `?v=x`，应报错。
   - 反例 2：从 `supported` 中删掉 `'ko'`，应报错。
2. **Green**：实现这两个函数，替换两处调用，把 parity 检查接入 `--stage m1`。
3. **Refactor**：删除两处被替换的内联分支，确认没有遗留的重复形状描述。

**验证命令**：

```bash
node --test tests/validators.test.mjs tests/i18n_m3.test.mjs
npm run validate:m1
# V-BASE, V-H9, V-SMOKE
```

**验收标准**：

- [ ] `cards` 的特殊形状只在 `normalizeLocaleSliceModule` 中描述一次（US-44）。
- [ ] `validate:m1` 包含 `index.html` 一致性检查，正例与反例的测试都为绿（US-45）。
- [ ] 运行时语义不变：缺失时得到 `{}`，告警缓存不动。V-H9 输出 `H9 OK`。

---

### T04 · [03] **Epithet** 元数据回归纯数据，判定迁入 Victory

- **Wave**：1
- **Blocked by**：T01（Spec 规定的 Wave 1 顺序是 07 → 03，并且需要 T01 创建的守卫文件）
- **并行性**：可与 T02、T03 并行。与 T05、T06 串行（`main.js`、`render.js`、`chronicle_review.js` 有交集）。
- **交付**：
  - `js/data/endings.js` 只剩冻结元数据，零 engine import；
  - **Epithet** 判定由 `victory` 负责；
  - 29 个 ID（含 `annexed`）、`annexed → dissolved` 映射、最多 2 个副徽章都保持不变。

**文件清单**：

- 修改：
  - `js/data/endings.js`：
    - 删除第 10-11 行的 `../engine/` import（H7 中的 2 处）；
    - 删除 `BOTTOM_50_POP_CUTOFF`（15）；
    - 删除只被 `match` 使用的辅助函数（17-44 的 `hasCollectionItem`/`hasFlag`/`hasWonder`/`getPolicy`/`getTechLevel`/`getDebtRatio`，以及 `qualifiesStarPioneer` 等）；
    - 删除 `makeEnding` 的谓词参数和全部 29 个 `match`；
    - 把 `isSmallNation`（51）、`isBottom50Pop`（69）、`buildGeoAdapter`（331-352）、`evaluateEnding`（364-431）移出。
    - 最终只导出 `BOTTOM_50_POP_ISO3`、`ENDINGS`（29 项，只含 `id`/`tier`/`priority`/i18n key 字段）、`ENDINGS_BY_ID`。
    - 注释中不得出现 `match` 这个词（守卫 #5 是全文匹配）。
  - `js/engine/victory.js`：
    - 新增导出 `evaluateEnding(st, world, opts)`（Wave 1 签名，内部仍读 `world.geoState`）、`isSmallNation`、`isBottom50Pop`；
    - 新增私有函数 `buildGeoAdapter`；
    - 新增 import：`ENDINGS_BY_ID`/`BOTTOM_50_POP_ISO3`（`../data/endings.js`）、`COUNTRIES_BY_ISO3`、`SMALL_NATION_POP_THRESHOLD`、`deriveCardMods`（DP-3）；
    - `BOTTOM_50_PCT_POP_CUTOFF = 6_032_267`（第 18 行）不动（US-27）。
  - 调用方只改 import 路径：
    - `js/main.js:9`
    - `js/ui/render.js:14`
    - `js/ui/poster.js:24`（`ENDINGS_BY_ID` 仍从 `endings.js` 取，`evaluateEnding` 改为从 `victory` 取）
    - `js/engine/chronicle_review.js:10`
    - `scripts/sim_headless.mjs:31`（`ENDINGS` 仍从 `endings.js` 取）
  - 测试：
    - `tests/rules_data.test.mjs:28`：只保留 `ENDINGS`、`BOTTOM_50_POP_ISO3` 的 import。375-468 的运行时判定用例（含 391 的 `isBottom50Pop`）迁出，改为断言：`ENDINGS.length === 29`、包含 `annexed`、任何一项都没有 `match` 字段。
    - `tests/victory.test.mjs`：接收上述迁入的用例，从 `../js/engine/victory.js` import `evaluateEnding`、`isBottom50Pop`。
    - `tests/chronicle_review.test.mjs:9`、`tests/loop_controller.test.mjs:9`、`tests/world_and_peers.test.mjs:10`：`evaluateEnding` 改为从 `victory` import。`loop_controller` 中 `BOTTOM_50_POP_ISO3` 的 import 仍指向 `endings.js`。
    - `tests/architecture_guards.test.mjs`：追加守卫 #5，`js/data/endings.js` 中不出现 `match`。
- 不改：`js/engine/world_sim.js:18`、`scripts/validate_i18n.mjs:6`，以及其他只读取元数据的测试（`i18n_and_ui_core`、`validators`、`victory` 中对 `ENDINGS` 的 import）。

**TDD**：

1. **Red**：
   - 追加守卫 #5，此时失败（`endings.js` 中有 29 个 `match`）；
   - 改写 `rules_data` 中"没有 `match` 字段"的断言，此时失败；
   - 把 375-468 的用例原样搬到 `victory.test.mjs`，并把 import 改为 `victory`，此时失败（没有这个导出）。
2. **Green**：
   - 原样迁移 `evaluateEnding`、`buildGeoAdapter`、`isSmallNation`、`isBottom50Pop`；
   - 从 `endings.js` 删除谓词与辅助函数；
   - 更新 5 个生产调用方和 3 个测试文件的 import 路径。
3. **Refactor**：
   - 删除 `endings.js` 中因此不再使用的 import（`SMALL_NATION_POP_THRESHOLD` 等），保留 `COUNTRIES_193`，因为 `BOTTOM_50_POP_ISO3` 还需要它；
   - 确认 `victory.js` 不 import `world_sim`。

**验证命令**：

```bash
node --test tests/victory.test.mjs tests/rules_data.test.mjs tests/chronicle_review.test.mjs tests/loop_controller.test.mjs tests/world_and_peers.test.mjs
grep -n "from '../engine/" js/data/endings.js        # 必须无输出
# V-BASE, V-GUARD, V-H9, V-SMOKE
```

**验收标准**：

- [ ] `endings.js` 只导出 3 项，零 `../engine/` import，零 `match`（US-23、H7 中的 2 处、S6 #5）。
- [ ] `annexed` 仍在 `ENDINGS` 中，但运行时被映射为 `dissolved`；`subBadges.length <= 2`（US-25、US-26，迁移后的用例为绿）。
- [ ] `BOTTOM_50_PCT_POP_CUTOFF` 原值保留（US-27）。
- [ ] V-H9 输出 `H9 OK`。

---

### T05 · [06-A] UBI 门槛保值改名，删除 pre-v3.9 死桩

- **Wave**：1
- **Blocked by**：T04（同改 `main.js`、`render.js`；Spec 规定的顺序是 03 → 06）
- **并行性**：与 T06 串行（同改 `render.js`）。
- **交付**：
  - 3 年福利 UBI 的被动解锁行为不变，但读取的是新常量 `UBI_WELFARE_MIN_ROBOTICS`；
  - pre-v3.9 的死桩与死 UI 绑定全部删除；
  - 13 个语种的 i18n 键不动。

**文件清单**：

- 修改：
  - `js/engine/sim.js`：
    - 新增 `export const UBI_WELFARE_MIN_ROBOTICS = 2;`，第 1859 行改为读它（H3，**必须先做这一步**）；
    - 然后删除 `UBI_POLICY_COST`（121）、`RUSH_PROJECT_COST`（130）、`canEnactUbi`（609）、`canAccelerateSecretProject`（626），以及 32-33 行的 import 和 59-60 行的再导出（`getTechCostDiscount`/`getTechUpgradeCost`）。
  - `js/data/causal_graph.js`：
    - 删除 `ALLIED_RD_TECH_DISCOUNT`（27）、`getTechCostDiscount`（288）、`getTechUpgradeCost`（300）；
    - 删除第 5、338、360 行注释中提到 `passiveDeltasPerLevel` 的部分；
    - R5：`clamp`（45）仅在与共享实现逐字等价时改为 import。
  - `js/data/techs.js`：删除 6 处 `passiveDeltasPerLevel` 字段（27/37/47/57/67/77），以及第 4 行的注释。第 154 行的 `policy.secretProject.star_ark` 是 i18n 键，**保留**（H2）。
  - `js/engine/mood.js:267`：删除 `ctx.policies.secretProject` 分支，保留 `ctx.swissFund >= 30`。
  - `js/main.js`：删除 2169 行的 `removedActionRes`，以及 2225-2227 行的 `onUpgradeTech`/`onEnactUbi`/`onRushProject`。
  - `js/ui/render.js`：删除 4838-4871 行中 `enact-ubi`/`rush-project`/`data-upgrade-tech` 的绑定。1370-1376、1407、1467、1692 的编年日志分支**保留**（R4、H2）。
  - 测试：
    - `tests/sim.test.mjs`：删除 32-34、36-37 行的 import，以及 173-176、920-921 行；866-870 行保留"3 年福利授予 UBI"的行为断言，常量断言改为 `UBI_WELFARE_MIN_ROBOTICS === 2`，删除 `canEnactUbi` 的两行；
    - `tests/rules_data.test.mjs`：删除 24-25 行与 332-333 行；
    - `tests/i18n_and_ui_core.test.mjs`：删除 1727、1953、2368、2617 处夹具中的 `onUpgradeTech` 处理器。

**TDD**：

1. **Red**：
   - 在 `tests/sim.test.mjs:866-870` 加入 `UBI_WELFARE_MIN_ROBOTICS === 2`，此时 import 失败；
   - 新增断言：`sim` 模块上不存在 `UBI_POLICY_COST`、`RUSH_PROJECT_COST`、`canEnactUbi`、`canAccelerateSecretProject`、`getTechCostDiscount`、`getTechUpgradeCost` 这些属性（`import * as simModule`），此时失败。
2. **Green**：先新增常量并改写第 1859 行，跑一次测试确认 UBI 行为用例为绿；然后再删除死桩。
3. **Refactor**：
   - 删除 `render.js`/`main.js` 中因此失去用途的局部变量；
   - 确认 `grep -rn "UBI_POLICY_COST\|RUSH_PROJECT_COST\|canEnactUbi\|canAccelerateSecretProject\|ALLIED_RD_TECH_DISCOUNT\|getTechCostDiscount\|getTechUpgradeCost\|passiveDeltasPerLevel" js scripts tests` 只剩 `tests/cabinet_advisor.test.mjs:221,450` 的"不存在"断言与注释。

**验证命令**：

```bash
node --test tests/sim.test.mjs tests/rules_data.test.mjs tests/i18n_and_ui_core.test.mjs tests/mood.test.mjs tests/cabinet_advisor.test.mjs
# V-BASE, V-GUARD, V-H9, V-SMOKE
```

**验收标准**：

- [ ] 第 1859 行读取 `UBI_WELFARE_MIN_ROBOTICS`，3 年福利 UBI 用例为绿（H3、US-39）。
- [ ] US-38 列出的 7 个符号与死 UI 绑定全部删除。
- [ ] 13 个 locale 目录零改动：`git diff --stat 9474a11 -- js/i18n/locales/` 输出为空（H2）。
- [ ] V-H9 输出 `H9 OK`。

---

### T06 · [06-B] `chronicle_review` 去除 i18n 依赖，层级守卫上线

- **Wave**：1
- **Blocked by**：T05（同改 `render.js`）；也依赖 T04（`chronicle_review.js` 与守卫 #1 的前提）
- **并行性**：无，它是 Wave 1 的收尾。
- **交付**：
  - `buildDetailedRankings` 通过参数 `resolveName` 获取国名，engine 层不再 import i18n；
  - 层级守卫 S6 #1 上线，且没有任何例外。

**文件清单**：

- 修改：
  - `js/engine/chronicle_review.js`：
    - 删除第 14 行的 `../i18n/index.js` import（H7 中的第 3 处）；
    - `buildDetailedRankings(world, st, peers, opts)`（323）新增 `opts.resolveName`，未传时行名取 `country.iso3`；
    - 删除 `opts.lang` 及相关的 `getLang` 用法。
  - `js/ui/render.js`：2750、2754、4908、4979 四处调用传入 `resolveName: (c) => countryName(c.iso2, lang)`。
  - `tests/chronicle_review.test.mjs`：
    - 571、619、642-646、663、685 等处，原来依赖 `lang` 的用例改为传入测试解析器，其中 642 用 `(c) => countryName(c.iso2, 'zh-CN')`；
    - 新增"未传 `resolveName` 时以 `iso3` 作为国名"的用例。
  - `tests/architecture_guards.test.mjs`：追加守卫 #1（PMF-5）。做法是按解析后的真实路径判断层级，而不是匹配字面前缀：
    - 收集 `js/data/**` 与 `js/engine/**` 中**全部**相对说明符，包括多行 `import … from`、`export … from` 与动态 `import('…')`；
    - 用 `path.resolve(文件所在目录, 说明符)` 解析到真实路径；
    - `js/data/**` 不得解析进 `js/engine/`、`js/ui/`、`js/i18n/`、`js/main.js`、`scripts/`；
    - `js/engine/**` 不得解析进 `js/ui/`、`js/i18n/`、`js/main.js`、`scripts/`；
    - 这样二级子目录也不会漏检，例如 `js/data/events/*.js` 中的 `'../../engine/'`。

**TDD**：

1. **Red**：
   - 追加守卫 #1，此时失败，指向 `chronicle_review.js:14`；
   - 守卫自检：额外断言解析器能从一段多行 `import`、一段 `export … from`、一段动态 `import()` 的样例字符串中各取出 1 个说明符，并能把 `js/data/events/x.js` 中的 `'../../engine/sim.js'` 解析进 `js/engine/`。样例只写在测试内，不新增夹具文件；
   - 新增 `resolveName` 参与排序和 `query` 过滤的用例，以及未传时用 `iso3` 的用例，此时失败。
2. **Green**：删除 import，实现 `opts.resolveName`，更新 `render.js` 的 4 处调用。
3. **Refactor**：删除 `chronicle_review.js` 中因此不再使用的局部变量与 `lang` 参数。

**验证命令**：

```bash
node --test tests/chronicle_review.test.mjs tests/architecture_guards.test.mjs
# V-BASE, V-GUARD, V-H9, V-SMOKE
```

**验收标准**：

- [ ] 守卫 #1 为绿，且守卫中没有例外条目（US-40、US-41、H7、S6 #1）。
- [ ] 2 个 adapter 都已接入：生产 i18n 解析器（`render.js`）与测试解析器（`chronicle_review.test.mjs`）。
- [ ] V-H9 输出 `H9 OK`。

### Wave 1 闸门

在 T02、T03、T06 都合入后执行：

- V-BASE 全绿；
- V-GUARD 中 #1、#3、#5 为绿；
- V-H9 输出 `H9 OK`；
- `git diff --stat 9474a11 -- sim/` 输出为空。

---

## 5. Wave 2 · 引擎纵深（04 → 01）

01 属于**宽重构**：它要删除的 `world.geoState` 等属性，牵涉 15 个以上文件、约 700 处引用。因此按 `/to-tickets` 的 expand → migrate → contract 顺序拆分：

- **T08（expand）**：引入 `WeakMap` 私有态与新的 World 函数，暂时保留旧属性作为过渡，指向同一对象。
- **T09–T12（migrate）**：按调用面分批迁移，每批都保持绿灯和 H9 字节一致。
- **T13（contract）**：删除旧属性，上线守卫 #2 与 #6。

### T07 · [04] **Cabinet Forecast** 与真实结算共用确定性流水线

- **Wave**：2
- **Blocked by**：T02、T03、T06（Wave 1 闸门）
- **并行性**：无。Spec 规定它必须在 01 之前完成。
- **交付**：
  - 内阁顾问的年度预报与真实结算执行同一段确定性代码；
  - 在 `[0,100]` 边界、liberty 25、happiness 75、到期惯性、`rank1Streak` 跨 3 这些情况下，预报与结算一致；
  - 打开顾问不会修改 `st` 或 World。

**文件清单**：

- 修改：
  - `js/engine/sim.js`：
    - 把 `stepCountryYear`（1493 起）中 **1532–1872 行**的代码，**原样、不重排**地抽成私有函数 `runDeterministicStages(st, worldCtx, cardMods)`（PMF-1）。
      - 起点是 1531 行注释"Sync ranks and compute Top-10 bureaucracy drag"之下的 1532 行，包含 `powerRank` 同步、`updateRankTelemetry`、`bureaucracyDrag` 与 `st.rank1Streak` 自增（Spec 04 步骤 1），**不要**从 1545 行的"1. Evaluate compiled causal DAG"开始；
      - 终点是 1873 行"7. Black-money"之前；
      - 1528-1529 行的 `cardMods`/`mods` 仍在 `stepCountryYear` 中计算，作为参数传入。
      - 函数修改传入的 `st`，并返回 `{ netFiscal, bureaucracyDrag, activeSynergies, cardUpkeep, wonderUpkeep, projUpkeep, totalUpkeep, worldVaultDeltas }`。
    - 把 1627-1640 区段中 3 个 geo 写透赋值（`geoNation.army`、`geoNation.navy`、`geoNation.vassalTributeMult`）提前到调用 `runDeterministicStages` 之前。
    - 调用 `computeVassalTributeAndOverext` 时传入 `{ army: st.army, navy: st.navy }`。
    - 新增导出 `forecastCabinetYear(st, worldCtx)`：先 `structuredClone(st)`，再对副本调用 `runDeterministicStages`，返回值形状与旧 `estimateAnnualTrends` 一致（Spec 04）。
    - `stepRng` 的首次使用（1877）及之后的所有代码不动。第 464 行的 `swissFund`/`swiss` 合并规则不动（H8）。
  - `js/engine/geopolitics.js:978`：`computeVassalTributeAndOverext(geoState, idx, mods, isProxyHeavy, forces)`，1002-1007 行的红利计算改读 `forces.navy`/`forces.army`。`forces` 不设默认值（R3），因为所有调用方都会传。
  - `js/ui/cabinet_advisor.js`：
    - 删除 `estimateAnnualTrends`（716 起，含 795-835 对 `worldCtx.geoState` 的读取与 817-824 的覆盖逻辑）；
    - 974 行改为 `safeOpts._trends || forecastCabinetYear(safeSt, effectiveCtx)`；
    - 删除因此失去用途的 import 与常量（例如 69 行的 `FRICTION_METRIC_KEYS`，如果已无其他使用）；
    - 1180 行留给 T09。
  - 测试：
    - `tests/sim.test.mjs`：新增 forecast 用例，并接收 `tests/cabinet_advisor.test.mjs:330-460` 中的公式用例。原 `r1Base`（410）的期望值按正确结果更新。
    - `tests/cabinet_advisor.test.mjs`：
      - 删除第 26 行的 `estimateAnnualTrends` import 与 330-460 的 `describe`；
      - 删除 914、926 两个非对象输入的兜底用例（R3，新 interface 的输入契约不包括非对象）；
      - 1441 的用例如果是经由 `buildAdvisorContext` 测试呈现，保留并只改标题中的函数名，否则删除；
      - 其余用例只测呈现。
    - `tests/geopolitics.test.mjs:382-383`：补上 `forces` 实参，取该国家 geo 中的 `army`/`navy`。该测试属于 internal seam，允许直接接触 geo（S1）。

**TDD**：

1. **Red**：在 `tests/sim.test.mjs` 写入以下用例，此时全部失败（`forecastCabinetYear` 不存在）：
   - `forecastCabinetYear` 调用前后，`st` 与 World 深度相等；
   - 以下 7 组夹具上，`forecastCabinetYear(st, ctx).deltas` 与"第 7–11 步无副作用"的 `stepCountryYear` 前后差值逐项误差 `< 1e-4`：`[0,100]` 两端、liberty 24/26、happiness 74/76、到期的 `inertiaQueue`、`rank1Streak === 2`。"无副作用"指：无泄露概率、派系平稳、无进行中项目、不触发崩溃。
   - 可选的探索步骤（不提交）：用旧的 `estimateAnnualTrends` 跑同一组夹具，确认它在阈值附近与结算不一致。这一步用来证明缺陷存在。
2. **Green**：
   - 抽出 `runDeterministicStages`，`stepCountryYear` 改为调用它；
   - 提前 3 个写透赋值，给贡赋函数加 `forces` 参数；
   - 新增 `forecastCabinetYear`；
   - 顾问改为调用它，删除 `estimateAnnualTrends`。
3. **Refactor**：
   - 确认 `runDeterministicStages` 内部没有任何 geo 写入（对 World 只读）；
   - 删除 `cabinet_advisor.js` 中只被旧镜像使用的辅助函数和 import；
   - R5：`cabinet_advisor` 的 `round1`/`round2` 语义不同，**不替换**。

**验证命令**：

```bash
node --test tests/sim.test.mjs tests/cabinet_advisor.test.mjs tests/geopolitics.test.mjs
grep -n "estimateAnnualTrends" js scripts tests -r     # 必须无输出
# V-BASE, V-GUARD, V-H9（必须字节一致：抽取不改变结算）, V-SMOKE
```

**验收标准**：

- [ ] 预报与结算一致性用例在全部阈值夹具上为绿（US-28）。
- [ ] `forecastCabinetYear` 不消费 RNG，不修改 `st` 和 World（US-29）。
- [ ] 返回形状与旧 `estimateAnnualTrends` 相同，顾问下游呈现的测试不变（US-30）。
- [ ] `cabinet_advisor.js` 中 `geoState` 的引用减少，795-835 段已删除。
- [ ] V-H9 输出 `H9 OK`（Spec Wave Order 要求 Wave 2 字节一致）。

---

### T08 · [01-A] World 私有态与存档生命周期（expand）

- **Wave**：2
- **Blocked by**：T07
- **并行性**：无，它是 01 链的起点。
- **交付**：
  - World 的 geo、RNG、nation 列表由 module 私有的 `WeakMap` 持有；
  - `GameController` 用 `snapshotWorld`/`restoreWorld` 完成存档与接管回放，不再手动剥离或注入隐藏字段；
  - 外部写入的 3 个公开字段会在下一次 World 调用时被看到。
- **过渡期约束**：`world.geoState`、`_nationList`、`_rng`、`getWorldCtx`、`singularityStarArk` **暂时保留**，指向与 `WeakMap` 中相同的对象，由 T13 删除。

**文件清单**：

- 修改：
  - `js/engine/world_sim.js`：
    - 新增私有 `WeakMap<World, { geo, rng, nationList }>`，`createWorldState`（698-760）同时登记；
    - 新增导出 `isWorld(value)`；
    - `getWorldCtx`（541）的 `geoState` 字段改为从 `WeakMap` 取；
    - 181 行的 `_nationList` 读取改为从 `WeakMap` 取；
    - 1177 行的 `world._rng` 读取改为从 `WeakMap` 取；
    - 新增一个入口同步辅助（私有）：在每个公开 World 函数的入口把 `singularityHolders`、`nuclearWinter`、`doomsdayClock` 写入 geo；返回前继续沿用 `syncGeoToWorld` 的 geo → 公开方向；
    - `syncGeoToWorld`（279）的公开镜像补上 Nation 字段 `vassalRevoltStreak`（Spec 01 唯一点名的扩展）；
    - 新增导出 `snapshotWorld(world)`（纯数据）与 `restoreWorld(snapshot, playerIso3, rngSeed)`（DP-9）。
  - `js/main.js`：
    - 删除 `cloneWorldSnapshot`（171-179），1545、1600、1955 行改为调用 `snapshotWorld`；
    - 删除 `restoreWorldSnapshot`（221-269），1952、1961 行改为调用 `restoreWorld`；
    - 删除 `restoreGeoState`（34）、`syncGeoToWorld` 中只被这两个函数使用的 import（1009/1130/1256 的 `syncGeoToWorld` 留给 T10）。
  - `tests/world_and_peers.test.mjs`：新增用例：
    - `restoreWorld(snapshotWorld(w))` 与 `w` 行为等价：两份 World 各自推进 5 年，使用同一组 RNG 种子，最终的 `snapshotWorld` 严格相等；
    - 外部写 `singularityHolders.starArk`/`nuclearWinter` 后，下一次调用 `stepWorldYear` 能看到新值；
    - `isWorld(createWorldState(...)) === true`，`isWorld({}) === false`。

**TDD**：

1. **Red**：写入上述 3 组用例，此时失败（`snapshotWorld`/`restoreWorld`/`isWorld` 不存在）。
2. **Green**：
   - 实现 `WeakMap` 登记、`isWorld`、入口同步、`snapshotWorld`/`restoreWorld`；
   - `main.js` 的存档与回放改为调用新函数；
   - `restoreWorld` 原样保留"按 `rngSeed` 重建 RNG"与"重标玩家"的行为（`main.js:239-268` 的语义）。
3. **Refactor**：
   - 删除 `main.js` 中已失去用途的函数与 import；
   - 确认 `restoreWorld` 内部没有搬入旧的 `typeof … === 'object'` 兜底（R3）。

**验证命令**：

```bash
node --test tests/world_and_peers.test.mjs tests/loop_controller.test.mjs
# V-BASE, V-GUARD, V-H9, V-SMOKE
```

**验收标准**：

- [ ] `GameController` 中不再出现 `defineProperty(w, '_nationList' | '_rng')`、`cloneWorldSnapshot`、`restoreGeoState`（US-4）。
- [ ] `restoreWorld(snapshotWorld(w))` 的行为等价用例为绿（Spec 01 不变量）。
- [ ] 外部写入可见的用例为绿（Spec 01"公开字段与 geo 的同步契约"）。
- [ ] `loop_controller` 中的接管与回放用例全绿（US-17 保持不变）。
- [ ] V-H9 输出 `H9 OK`。

---

### T09 · [01-B] Victory / **Epithet** 判定经由 World（`evaluate*For`）

- **Wave**：2
- **Blocked by**：T08
- **并行性**：无（同改 `world_sim.js`、`main.js`、`sim_headless.mjs`、`cabinet_advisor.js`）。
- **交付**：
  - `render`、`poster`、`chronicle_review`、`main`、`sim_headless` 都改为调用 `evaluateVictoryFor`/`evaluateEndingFor`，不再各自手拼 `geoArg`；
  - `victory.evaluateEnding` 改为 Wave 2 签名。

**文件清单**：

- 修改：
  - `js/engine/world_sim.js`：
    - 新增私有函数，从 World 构建一次 `geoArg`，字段集按 DP-1 取 `buildGeoAdapter` 形态；
    - 新增导出：
      - `evaluateVictoryFor(world, st, opts)`；
      - `evaluateEndingFor(world, st, opts)`；
      - `singularityUnlockFor(world, st, cardMods)`，包装 `victory.checkPlayerSingularityUnlock`；
    - 非 World 输入（`!isWorld`）按"geo 为 `null`"处理（Spec 01"非 World 输入"）。
  - `js/engine/victory.js`：
    - `evaluateEnding(st, geoArg, opts)` 改为 Wave 2 签名，删除内部的 `buildGeoAdapter` 与对 `world.geoState` 的读取；
    - 空 `st` 分支所需的 `{ bottom50PopIso3 }` 保留在 `victory` 内部。
  - 替换的调用方：
    - `js/ui/render.js:858-870`（`safeEvaluateVictorySnapshot`）与 `2743`
    - `js/ui/poster.js:327-335` 与 `377`
    - `js/engine/chronicle_review.js:1129` 与 `1395-1403`
    - `js/main.js:864-878`（`_refreshPlayerVictorySnapshot`）与 `1572-1574`
    - `scripts/sim_headless.mjs:1325`
    - `js/ui/cabinet_advisor.js:1180` 改为 `singularityUnlockFor`
    - 以上各处删除对 `evaluateVictory`/`evaluateEnding` 的直接 import（如已无其他使用）。`sim.js:1935` 继续直接调用 `victory`，不改。
  - 测试：
    - `tests/chronicle_review.test.mjs:9,163,194,1016`、`tests/loop_controller.test.mjs:9,565`、`tests/world_and_peers.test.mjs:10,331`：改为调用 `world_sim.evaluateEndingFor(world, st)`；
    - `tests/victory.test.mjs`：T04 迁入的用例中，使用 `{}` 或 `null` 夹具的改为传 `geoArg` 形态（S1 internal seam）；使用真实 World 的改为调用 `evaluateEndingFor`；
    - `tests/world_and_peers.test.mjs`：新增 DP-1 特征测试。

**TDD**：

1. **Red（特征测试先行）**：
   - 在**改动任何生产代码之前**，于 `world_and_peers.test.mjs` 记录 T04 之后的 `victory.evaluateEnding(st, world)` 对 3 类输入的完整输出：推进 30 年的真实 World、`{}`、`{ year: 2030 }`。
   - 写断言：`evaluateEndingFor(world, st)` 的输出与上述记录逐字段 `deepEqual`。此时失败，因为函数不存在。
2. **Green**：
   - 实现 `geoArg` 构建与 3 个 `*For` 函数；
   - 切换 `victory.evaluateEnding` 的签名；
   - 逐个替换调用方。
3. **Refactor**：
   - 删除 `render`/`poster`/`chronicle_review`/`main` 中的手写 `geoArg`；
   - 对比 render/poster/chronicle_review 的 `evaluateVictory` 结果前后是否有差异。字段补全带来的差异是 DP-1 已批准的预期变化，在 PR 中列出即可。

**验证命令**：

```bash
node --test tests/world_and_peers.test.mjs tests/victory.test.mjs tests/chronicle_review.test.mjs tests/loop_controller.test.mjs tests/cabinet_advisor.test.mjs
grep -rn "geoArg" js/ui js/main.js js/engine/chronicle_review.js    # 必须无输出
# V-BASE, V-GUARD, V-H9, V-SMOKE
```

**验收标准**：

- [ ] 5 个调用方不再手拼 `geoArg`（US-8）。
- [ ] DP-1 特征测试为绿；`geoArg` 只在 `world_sim` 中按最全字段集构建一次；UI 显示值的差异（如有）已在 PR 中列出。
- [ ] `evaluateEnding` 只由 `world_sim.evaluateEndingFor` 调用（Spec 03 的 Wave 2 签名，US-24）。
- [ ] V-H9 输出 `H9 OK`。

---

### T10 · [01-C] 战略行动、**Bloc** 抉择、抽卡上下文经由 World

- **Wave**：2
- **Blocked by**：T09
- **并行性**：无（同改 `main.js`、`sim_headless.mjs`、`cabinet_advisor.js`、`world_sim.js`）。
- **交付**：
  - 顾问、`auto_agent`、`GameController`、`sim_headless` 通过 `previewStrategicAction`/`executeStrategicAction` 预判并执行战略行动，预判与执行共用同一份规则；
  - 抽卡上下文只写一次；
  - `stay` 分支的凝聚力 `+6` 不再由 UI 层直接写入。

**文件清单**：

- 修改：
  - `js/engine/world_sim.js`：新增导出：
    - `previewStrategicAction(world, st, actionId, payload, cardMods)`；
    - `executeStrategicAction(world, st, actionId, payload, rng, cardMods)`：封装边界按 PMF-3 执行，**只**包含以下 4 项：
      - 用 `createWorldNewsHandler` 构造 `onNews`；
      - 调用 `geopolitics.executeStrategicAction`；
      - `playerNuked` 处理（`st.dead = true`、`st.deathReason = 'nuked'`，对应 `main.js:1248-1251`）；
      - `syncGeoToWorld`。
      - **不**调用 `refreshRankings`，**不**写 `st.historyLog`。这两步留在 `main.js`（T16 再迁入 `Session.executeAction`），保证 `auto_agent`/`sim_headless` 在同一回合多次行动时的语义与基线一致（V-H9）。
    - `draftContextFor(world, st)`：内容是 `main._buildDraftGeoCtx`（837-862）的原样迁移，非 World 输入走静态 `meta` 回退；
    - `resolveBlocFounder(world, st, choice, rng, opts)`：吸收 `main.resolveBlocFounderChoice`（1100-1155）中的 geo 部分，包括 `stay` 分支 `cohesion + 6` 的 clamp，返回 `{ ok, reason, blocId }`。`opts?.force` 原样透传给 `foundNewBloc`，对应 `sim_headless.mjs:762` 的 `{ force: true }`（PMF-3）。
  - `js/main.js`：
    - `_buildDraftGeoCtx` 改为调用 `draftContextFor`；
    - `pickDraftCard`（943 起）中的 geo 读取改为调用 World 函数或读公开字段；
    - `resolveBlocFounderChoice` 改为调用 `resolveBlocFounder`，`prestige + 4` 仍由调用方作用于 `st`；
    - `canExecuteStrategicAction`（1184-1205）改为调用 `previewStrategicAction`；
    - `executeStrategicAction`（1206-1278）改为调用 World 函数，但 `historyLog.push`（1239-1246）、`refreshRankings` 与排名回写（1257-1259）、`_refreshPlayerVictorySnapshot`、`_setLastAction` 留在原处，相对顺序不变；
    - 删除 1009、1130、1256 行的 `syncGeoToWorld` 调用，以及 `geoCanExecuteStrategicAction` 等 import。
  - `js/engine/auto_agent.js`：
    - 213-221 行改为调用 `draftContextFor`，`isWorld` 判断替换 213、433、528、716 行的 `world?.geoState` 判断；
    - 433 起与 528 起的战略或 Bloc 路径改为调用 `previewStrategicAction`/`executeStrategicAction`/`resolveBlocFounder`；
    - 595-635 行（`autoStrategicAction` 第 6 步的打击目标搜索）依赖 T11 的 `reachabilityFor`/`legalTargetsFor`，留给 T12（PMF-2）；
    - 506-512 行的 `singularityStarArk` 留给 T13。
  - `scripts/sim_headless.mjs`（DP-6）：
    - `stepArchetypeTurn` 中 680-682 行（沿海、`playerBloc`）改为调用 `draftContextFor`；
    - 762 行的 `foundNewBloc(gs, pIdx, rng, { force: true, … })` 改为调用 `resolveBlocFounder(world, st, 'found', rng, { force: true })`；
    - 787-947 行所有 `canExecuteStrategicAction`/`executeStrategicAction` 改为调用 `previewStrategicAction`/`executeStrategicAction`；
    - 目标搜索（837-910）留给 T12。
  - `js/ui/cabinet_advisor.js`：战略可行性预判改为调用 `previewStrategicAction`。
  - `js/ui/card_draft_modal.js`：75 行改为调用 `draftContextFor`，455 行改读 `vm.world.blocs`（DP-5）。
  - 测试：
    - `tests/world_and_peers.test.mjs`：新增以下用例：
      - `resolveBlocFounder('stay')`：凝聚力 `+6` 并 clamp；
      - `resolveBlocFounder('found', …, { force: true })`：透传 `force`；
      - `draftContextFor` 字段集；
      - `previewStrategicAction` 与 `executeStrategicAction` 判定一致；
      - `executeStrategicAction` 不修改 `world.powerRankMap`，也不追加 `st.historyLog`（PMF-3 的封装边界）；
    - `tests/card_draft.test.mjs`、`tests/loop_controller.test.mjs` 中受影响的断言改为经由公开数据断言。

**TDD**：

1. **Red**：写入上述 World interface 用例，此时失败。
2. **Green**：
   - 实现 4 个函数；
   - 按以下顺序替换调用方，每完成一个就跑一次 V-SMOKE：`main` → `auto_agent` → `card_draft_modal` → `cabinet_advisor` → `sim_headless`。
3. **Refactor**：
   - 删除各调用方中重复的 `onNews` 构造与 `syncGeoToWorld` 调用；
   - 删除 `main.js` 中失去用途的 geopolitics import。

**验证命令**：

```bash
node --test tests/world_and_peers.test.mjs tests/loop_controller.test.mjs tests/card_draft.test.mjs tests/cabinet_advisor.test.mjs tests/events_runner.test.mjs
grep -n "syncGeoToWorld\|foundNewBloc\|geoCanExecuteStrategicAction\|geoExecuteStrategicAction" js/main.js js/engine/auto_agent.js scripts/sim_headless.mjs   # 必须无输出
# canExecuteStrategicAction 只允许剩下：main.js 自身的方法名（1184），以及留给 T12 的打击目标搜索（auto_agent.js:627、sim_headless.mjs:872/927）
# V-BASE, V-GUARD, V-H9, V-SMOKE
```

**验收标准**：

- [ ] 4 个调用方都通过 World 函数预判并执行战略行动（US-7）。
- [ ] `draftContextFor` 替换了 `main`、`auto_agent`、`card_draft_modal`、`sim_headless` 中的 4 份拼装（US-9）。
- [ ] `resolveBlocFounder('stay')` 用例为绿，`prestige + 4` 仍由调用方作用于 `st`（US-10）。
- [ ] `world_sim.executeStrategicAction` 只封装 PMF-3 规定的 4 项；`refreshRankings` 与 `historyLog` 仍在 `main.js`。
- [ ] V-H9 输出 `H9 OK`。

---

### T11 · [01-D] UI 侧 geo 读取经由 World（`legalTargetsFor` / `reachabilityFor` / 封闭清单）

- **Wave**：2
- **Blocked by**：T10
- **并行性**：无（同改 `cabinet_advisor.js`、`world_sim.js`；T12 依赖本票的 `legalTargetsFor`）。
- **交付**：
  - 战略抽屉、世界地图、编年回看、海报、顾问只读取公开 Nation/**Bloc** 字段或调用 World 函数；
  - 抽屉不再自带 BFS、环检测与同盟判断；
  - engine 层不依赖 i18n。

**文件清单**：

- 修改：
  - `js/engine/world_sim.js`：
    - 新增导出 `legalTargetsFor(world, st, actionId, opts)`：返回不含任何 i18n 的记录 `{ iso3, blocId, bloc, overlordIso3, probPct, warnings, check, … }`，吸收 `strategic_drawer.js:184-278` 中的 geo 计算。为守住 V-H9，按 PMF-2 遵守以下 3 条：
      - **陆路跳数**读真实的卡牌修饰符键名 `mods.land_hops`，与 `cards_112.js:4652,4939,5340`、`geopolitics.js:2072`、`auto_agent.js:599`、`sim_headless.mjs:831` 一致。**不要**沿用 `strategic_drawer.js:211` 误写的 `mods.land_hops_bonus`（它在基线上恒为 0）。
      - **每条记录保留单模式归属** `modeOptions`（该目标属于 army、navy 哪个可达集），以及调用方做选择所需的目标基础指标：`status`、`hasNukes`、`isPlayer`、`powerScore`、`sameBlocOrVassal`、`createsCycle` 等。这些都作为字段返回，**不作为过滤条件**。
      - `check`（即 `previewStrategicAction` 的结果）也只作为字段附带，不用来过滤。这样调用方可以照原逻辑先选目标、再预判（见 T12）。抽屉原本的过滤与排序继续由 `buildLegalTargetList` 在 UI 侧完成。
    - 新增导出 `reachabilityFor(world, iso3, extraHops, forces)`：由 `world_map.computeReachabilitySets`（255-332）整体迁入。可选第 4 参 `forces = { army, navy }` 用实时军力覆盖 `domain` 判定所用的军力（PMF-2）；未传时行为与原函数相同。非 World 输入返回 `hasData: false`。
  - `js/ui/strategic_drawer.js`：
    - `buildLegalTargetList(actionId, st, world, opts)`（197）签名中的 `geoState` 改为 `world`，内部包装 `legalTargetsFor`，自己负责本地化（`name`/`blocName`/`overlordName`）、`opts.search` 过滤和排序；
    - 删除 `computeOneHopArmySet`（184）；
    - `renderActiveBlocsSelectHtml`/`renderBlocTabHtml`/`renderMilitaryTabHtml`/`renderFiscalTabHtml`（304、361、506、609）的 `geoState` 参数改为 `world`，读取公开字段；
    - 525、559 行的调用随之更新；
    - 输出的 HTML 不变。
  - `js/ui/world_map.js`：
    - 删除 `computeReachabilitySets`，566、792 行改为调用 `world_sim` 的 `reachabilityFor`，**不保留转发层**；
    - 153、163-172、192、200-209、336-337 行改读公开字段（DP-5），其中 169、172 行的 `singularityStarArk` 改读 `singularityHolders.starArk`。
  - `js/ui/render.js:686-699`（`resolvePlayerGeoSummary`）：改读 `world.nations[iso3]` 的 `blocId`/`overlordIso3`/`vassalCount` 与 `world.blocs`。
  - `js/ui/poster.js:275,452-473`：改读公开字段与 `singularityHolders`（DP-5）。
  - `js/engine/chronicle_review.js:114-127,1530-1555`：改读公开 `vassalCount` 与 `singularityHolders`（DP-5）。
  - `js/ui/cabinet_advisor.js`：其余全部 geo 读取改读公开字段。548、563 行改读 `world.nations[iso3].vassalRevoltStreak`（镜像在 T08 中补上）。
  - 测试：
    - `tests/i18n_and_ui_core.test.mjs:3240,3258`：`buildLegalTargetList('military_strike', st, world, …)`；
    - `tests/chronicle_review.test.mjs:24,1115`：改为从 `../js/engine/world_sim.js` import `reachabilityFor`；
    - `tests/world_and_peers.test.mjs`：新增 `legalTargetsFor`/`reachabilityFor` 用例，覆盖现有合法目标与可达集的用例。

**TDD**：

1. **Red**：
   - **特征测试**：在 `tests/i18n_and_ui_core.test.mjs` 中，用固定夹具记录 `buildStrategicDrawerHtml` 在 military/fiscal/bloc 三个 tab 下的完整 HTML 字符串，以及 `buildLegalTargetList` 的完整结果，然后断言改造后严格相等。夹具中的国家不持有带 `land_hops` 的卡牌；`land_hops` 的修正另写一条用例，断言持有该卡牌时抽屉的可达目标比基线多出相应跳数内的国家（这是 PMF-2 批准的抽屉修正）；
   - 新增 `legalTargetsFor`/`reachabilityFor` 的 World interface 用例，此时失败。
2. **Green**：
   - 实现 2 个 World 函数；
   - 按以下顺序迁移：抽屉 → 地图 → render/poster/chronicle_review → 顾问。
3. **Refactor**：
   - 删除抽屉与地图中失去用途的 geopolitics import；
   - 执行 `grep -n "geoState" js/ui/*.js js/engine/chronicle_review.js`，只允许剩下 T13 负责的 `getWorldCtx` 相关行。

**验证命令**：

```bash
node --test tests/i18n_and_ui_core.test.mjs tests/chronicle_review.test.mjs tests/world_and_peers.test.mjs tests/cabinet_advisor.test.mjs
# V-BASE, V-GUARD, V-H9, V-SMOKE
```

**验收标准**：

- [ ] 抽屉的 HTML 与合法目标列表的特征测试严格相等（R4，US-5）。
- [ ] `world_map.js` 不再导出 `computeReachabilitySets`，可达集用例经由 `reachabilityFor` 为绿（US-6）。
- [ ] UI 只从公开字段读取展示数据（US-2；Spec 01 封闭清单规则；只补了 `vassalRevoltStreak` 一个镜像字段）。
- [ ] `world_sim.js` 没有 import i18n（H7，守卫 #1 仍为绿）。
- [ ] `legalTargetsFor` 读 `mods.land_hops`；每条记录带 `modeOptions` 与目标基础指标，不按 `check` 或同盟/成环过滤；`reachabilityFor` 支持可选的 `forces`（PMF-2）。
- [ ] V-H9 输出 `H9 OK`。

---

### T12 · [01-E] `sim_headless` 审计与残余 geo 读取经由 World

- **Wave**：2
- **Blocked by**：T11（需要 `legalTargetsFor`）
- **并行性**：无。
- **交付**：
  - `sim_headless` 的 gate 与审计频率不变，但审计由 World 提供；
  - headless 与 `auto_agent` 中不再直接读取 geo，为 T13 封口扫清障碍。

**文件清单**：

- 修改：
  - `js/engine/world_sim.js`：
    - 新增导出 `auditArmyContiguity(world, iso3, extraHops, army, targetIso3)`，返回 `{ violations, checkedNations }`。可选第 5 参 `targetIso3`（DP-6 裁决 (a)）：传入时，只检查该目标是否在严格连通的陆路 BFS 内，等价于原 875-886 行 `strictContiguousLandBfs(...).has(target)` 加上海岛与陆块分量判定，违规时 `violations = 1`；
    - `syncGeoToWorld` 及 World 初始化把 `totalUsurpations`、`customBlocsCreated`、`totalCoups`、`totalStrikes` 镜像到公开 `world` 顶层，与 `world.blocRank1Changes` 同构，只读（DP-6）；
    - 新增导出 `countVassalCycles(world)`，返回 `number`；
    - 二者从 `sim_headless.mjs:410-538`（`getLandComponents`、`strictContiguousLandBfs`、`countVassalCycles`）与 `972-1008`（`auditOverseasArmyContiguity`）整体迁入；
    - `getLandComponents()` 不含 per-World geo 参数，按 Spec 01 的判定规则属于无状态导出，因此一并导出，供 headless 的 1027 行和 875 行使用。
  - `scripts/sim_headless.mjs`（DP-6）：
    - 删除迁出的 4 个函数；
    - 1234、1239、1316 行改为调用 World 函数，年度与每 25 年的调用频率不变；
    - 目标搜索（837-910）改为调用 T11 的 `reachabilityFor`/`legalTargetsFor` 记录，并保持与基线完全等价（PMF-2）：
      - 先按**原始可达集**锁定单一 `domain`（army 或 navy），海陆域之间不回退；
      - 在该域的候选中，用记录上的基础指标做 archetype 原有的过滤（`status`、`powerScore` 差距、`sameBlocOrVassal`、`createsCycle` 等），按原规则选出唯一目标；
      - 政变（901-928）同样先按 `score` 选出目标，再调用一次 `previewStrategicAction`。不得改成"从 `check.ok` 为真的候选中挑选"；
      - 候选的遍历顺序与原 `for` 循环一致（按 geo 索引升序），保证同分时的选择相同；
    - 875-886 行的逐次打击 oracle 改为调用 `auditArmyContiguity(world, iso3, extraHops, st.army, bestTarget.iso3)`，计数规则不变（DP-6 裁决 (a)）；
    - 820、1341 行改读公开 `vassalCount`；
    - 1180-1188 行的 `gn.status` 改读公开 `status`；
    - 1347-1349 行改读 `singularityHolders`；
    - 1396-1400 行改读公开 `world` 顶层的 `blocRank1Changes`、`totalUsurpations`、`customBlocsCreated`、`totalCoups`、`totalStrikes`（DP-6 已批准）。
  - `js/engine/auto_agent.js:595-635`（`autoStrategicAction` 第 6 步，PMF-2）：
    - 595 行的 `gs.vassalsOf[pIdx]` 计数改读公开 `vassalCount`；
    - 600 行的 `getMilitaryReachable` 改为调用 `reachabilityFor`。`useNavy` 判定仍按 601-602 行的原规则：比较 `st.navy`/`st.army` 与两个可达集是否为空，锁定单一 `mode` 与 `pool`，不回退；
    - 607-624 行的过滤（`status`、`hasNukes`、`isPlayer && year <= 2026`、`isSameBlocOrVassal`、`wouldCreateCycle`、`powerScore` 阈值）改用 `legalTargetsFor` 记录上的同名基础指标，最小 `powerScore` 的选择规则与遍历顺序不变；
    - 627-628 行改为先对选出的唯一目标调用一次 `previewStrategicAction`，再调用 `executeStrategicAction`。
  - `tests/world_and_peers.test.mjs`：新增以下用例：
    - `auditArmyContiguity`/`countVassalCycles` 在初始 World 上返回 0；
    - 对一个已知跨海的目标调用 `auditArmyContiguity(…, targetIso3)`，返回 `violations === 1`；
    - 4 个世界级计数器出现在 `Object.keys(world)` 中，并与 `stepWorldYear` 之后的内部值一致（经由公开数据断言）。

**TDD**：

1. **Red**：写入上述 World interface 用例，此时失败。
2. **Green**：
   - 迁入审计函数，补上计数器镜像；
   - 替换 headless 的调用点和残余读取；
   - 迁移 `auto_agent.js:595-635`。
3. **Refactor**：
   - 执行 `grep -n "geoState\|\bgs\b" scripts/sim_headless.mjs js/engine/auto_agent.js`。只允许剩下 T13 负责的 `getWorldCtx` 与 `singularityStarArk`（`sim_headless.mjs` 773、778、1346 行；`auto_agent.js` 506-512 行）；
   - 删除两个文件中失去用途的 geopolitics import（`getMilitaryReachable`、`isSameBlocOrVassal`、`wouldCreateCycle` 等）。

**验证命令**：

```bash
node --test tests/world_and_peers.test.mjs tests/events_runner.test.mjs tests/sim.test.mjs
# V-BASE, V-GUARD, V-H9（审计计数与目标选择必须字节一致）, V-SMOKE
```

**验收标准**：

- [ ] 审计函数由 World 提供，headless 的 gate 不变，逐次打击 oracle 改由 `auditArmyContiguity(…, targetIso3)` 计数，gate 零删减（US-11、DP-6）。
- [ ] `auto_agent.js:595-635` 已不读 geo，T13 删除 `world.geoState` 后不会崩溃（PMF-2）。
- [ ] V-H9 输出 `H9 OK`。这是目标选择等价（单一 `domain`、先选后预判）的最终判据。

---

### T13 · [01-F] World 封口（contract）：删除隐藏属性与 `singularityStarArk` 镜像

- **Wave**：2
- **Blocked by**：T12
- **并行性**：无，它是 Wave 2 的收尾。
- **交付**：
  - `Object.keys(world)` 中不再有 `geoState`、`_nationList`、`_rng`、`getWorldCtx`、`singularityStarArk`；
  - **Singularity** 持有者只保留 `world.singularityHolders` 一个公开字段；
  - 守卫 #2、#6 上线。

**文件清单**：

- 修改：
  - `js/engine/world_sim.js`：
    - 删除 `createWorldState` 中的 `world.geoState =`、两处 `defineProperty`（747、753）和 `world.getWorldCtx =`（760）；
    - 删除所有顶层 `world.singularityStarArk` 镜像写入；
    - `getWorldCtx` 删除 `singularityStarArk` 字段（565）；
    - 取消导出 `syncGeoToWorld`、`releaseSingularityIfHeld`；
    - 1181 行的懒初始化分支改为只在 `WeakMap` 上操作。
  - `world.getWorldCtx` 属性调用点的机械替换（Spec 01，漏改不会报错，所以必须逐处核对）：
    - 写成 `typeof … === 'function' ? … : <最小 ctx>` 的位置，改为 `isWorld(world) ? getWorldCtx(world, iso3) : <原最小 ctx 不变>`：
      - `js/ui/render.js:2287,2742,3132,4332,4682`
      - `js/ui/hud_fx.js:1011`
      - `js/ui/poster.js:255`
      - `js/engine/chronicle_review.js:1392`
    - 直接调用的位置，改为 `getWorldCtx(world, iso3)`：
      - `js/main.js:1407,1628,1765`
      - `scripts/sim_headless.mjs:1136,1243,1319`
  - `singularityStarArk` 写入点改为写 `singularityHolders.starArk`，并删除对 geo 的写入：
    - `js/engine/auto_agent.js:506-512`
    - `js/main.js:976-982`
    - `js/engine/card_draft.js:483-485`
    - `js/engine/event_runner.js:1092-1102`
    - `js/engine/sim.js:1917`（按 DP-2）
    - `scripts/sim_headless.mjs:773,778`
  - 读取点改读 `singularityHolders.starArk`：
    - `scripts/sim_headless.mjs:1346`
    - `js/engine/sim.js:1473,1481`（DP-2）
  - `js/engine/sim.js:1895`：`starArkTarget = worldRef`；1517 行删除 `|| worldRef?.geoState`（DP-5）。
  - `js/engine/event_runner.js:1156,1184,1188`：删除 geo 回退与写入（DP-5）。
  - `js/engine/peers.js:5`：注释措辞中去掉 `world.geoState`（DP-5）。
  - 测试改写（Spec Testing Decisions 的完整清单）：
    - `world.getWorldCtx(...)` 调用点：
      - `tests/cabinet_advisor.test.mjs:2005`
      - `tests/chronicle_review.test.mjs:804,811`
      - `tests/i18n_and_ui_core.test.mjs:2705`
      - `tests/loop_controller.test.mjs:493,638,2745`（565 行已在 T09 处理）
      - `tests/sim.test.mjs:905,997`
      - `tests/world_and_peers.test.mjs` 65-416 段的全部调用
    - `tests/i18n_m3.test.mjs:308-318,506`：注入假 `getWorldCtx` 的夹具改为用 `createWorldState` 构造真实 World。
    - 顶层 `singularityStarArk` 改为 `singularityHolders.starArk`：
      - `tests/sim.test.mjs:909`
      - `tests/card_draft.test.mjs:781-808`
      - `tests/chronicle_review.test.mjs:999-1001,1188`
      - `tests/geopolitics.test.mjs:180,773,781` **不改**（那里是 geo 内部对象）。
    - 取消导出 `releaseSingularityIfHeld` 的后续处理：
      - `tests/world_and_peers.test.mjs:22-23,244-247`：改为通过 World 函数制造"持有者倒台"的状态，原 216-234 的用例改为断言 `singularityHolders`；
      - `tests/loop_controller.test.mjs:12`：删除对 `releaseSingularityIfHeld` 的 import。
    - 直接读写 `world.geoState` 的断言，改为经由 World 函数或公开数据断言：
      - `tests/loop_controller.test.mjs`（3 处）
      - `tests/chronicle_review.test.mjs`（4 处）
      - `tests/i18n_and_ui_core.test.mjs`（2705 处，3258 已在 T11 处理）
      - `tests/cabinet_advisor.test.mjs`（2 处）
      - `tests/world_and_peers.test.mjs`（5 处）
    - `tests/world_and_peers.test.mjs`：新增断言，`Object.keys(world)` 不含上述 5 个属性名。
    - `tests/architecture_guards.test.mjs`：追加守卫 #2 与 #6：
      - #2 的允许清单按 Spec 原文；
      - #6 的例外清单为 `geopolitics.js`、`world_sim.js`、`victory.js`，外加 `sim.js`（DP-2 已批准）。

**TDD**：

1. **Red**：
   - 追加守卫 #2、#6 与 `Object.keys(world)` 断言，此时失败，并列出全部残留位置；
   - 把守卫的失败输出当作待办清单，逐项消除。
2. **Green**：
   - 删除属性与镜像；
   - 按上面的清单机械替换生产代码，然后改写测试。
3. **Refactor**：
   - 删除失去用途的 import，例如 `main.js:44` 的 `getWorldCtx` 若已改为直接调用则保留，否则删除；
   - 执行 `grep -rn "geoState" js scripts tests`，结果必须严格落在守卫 #2 的允许清单内。

**验证命令**：

```bash
node --test tests/architecture_guards.test.mjs tests/world_and_peers.test.mjs tests/loop_controller.test.mjs tests/i18n_m3.test.mjs tests/card_draft.test.mjs tests/chronicle_review.test.mjs tests/sim.test.mjs tests/cabinet_advisor.test.mjs tests/i18n_and_ui_core.test.mjs
grep -rn "world.getWorldCtx\|\.getWorldCtx(" js scripts tests   # 必须无输出
# V-BASE, V-GUARD（#1 #2 #3 #5 #6）, V-H9, V-SMOKE
```

**验收标准**：

- [ ] `world` 对象上没有 `geoState`、`_nationList`、`_rng`、`getWorldCtx`、`singularityStarArk`（US-1、US-3、H2）。
- [ ] 守卫 #2、#6 为绿（S6 #2、#6；#6 含 DP-2 批准的 `sim.js` 例外）。
- [ ] Spec 列出的全部 `getWorldCtx` 调用点都已改写，HUD 预报、民意网格、海报相关测试全绿。
- [ ] World 的测试只经由 World 函数或公开数据断言（US-12、S1）。
- [ ] V-H9 输出 `H9 OK`。

### Wave 2 闸门

- V-BASE 全绿；
- V-GUARD 中 #1、#2、#3、#5、#6 为绿；
- V-H9 输出 `H9 OK`；
- H1 为空；
- DP-1 带来的 UI 胜利快照差异（如有）已在 PR 中列出。

---

## 6. Wave 3 · 统一主循环（02）

Wave 3 是唯一允许出现可归因数值变化（D1–D3）的 Wave。

- **T14–T17**：要求 `sim_headless` 的输出仍与 Wave 2 的基线字节一致。原因是 headless 在 T18 之前不切换，而 T15 的 D1 只影响 `GameController`。
- **T18**：产出差异归因与新基线。

### T14 · [02-A] 14 组 archetype profile 迁为纯数据

- **Wave**：3
- **Blocked by**：T13（Wave 2 闸门）
- **并行性**：可与 T15 并行；T17 依赖本票。
- **交付**：
  - 11 组核心与 3 组对照 archetype profile 以纯数据形式放在 `js/data/` 下；
  - `sim/` 保持只读；
  - headless 输出不变。

**文件清单**：

- 新增：`js/data/agent_profiles.js`，内容是 `sim_headless.mjs:112-393` 中的 `AGENT_PROFILES`（纯数据部分）与 `CORE_BUILD_IDS`、`CONTROL_BUILD_IDS`、`HIGH_RISK_BUILD_IDS`、`STEADY_BUILD_IDS`，零 import（守卫 #1）。
- 修改：`scripts/sim_headless.mjs`：删除 112-393 段，改为从 `../js/data/agent_profiles.js` import。若外部有调用方依赖 `sim_headless` 的这几个导出，用 `export { … } from` 再导出（执行前先 `grep -rn "CORE_BUILD_IDS\|AGENT_PROFILES" js scripts tests` 确认）。
- 修改：`tests/rules_data.test.mjs`：新增断言，profile 共 14 组，其中 `isControl` 3 组，并且 ID 集合与 `sim/agents.py` 一致（只读解析 `sim/agents.py` 中的 ID 字面量，不修改 `sim/`）。

**TDD**：

1. **Red**：写入 profile 数量与 ID 对齐的断言，此时 import 失败。
2. **Green**：迁移数据，headless 改为 import。
3. **Refactor**：确认 `agent_profiles.js` 中没有函数值。如果原 profile 含函数，只迁移数据字段，函数部分留给 T17 迁入 `auto_agent`。

**验证命令**：

```bash
node --test tests/rules_data.test.mjs tests/architecture_guards.test.mjs
# V-BASE, V-H9（仍与 Wave 2 基线字节一致）, V-SMOKE
```

**验收标准**：

- [ ] 14 组 profile 以纯数据形式存在，与 `sim/agents.py` 对齐（US-20、H1）。
- [ ] V-H9 输出 `H9 OK`。

---

### T15 · [02-B] Session 核心：**Year Turn**、D1 独立 RNG、loop-parity

- **Wave**：3
- **Blocked by**：T13
- **并行性**：可与 T14、T17 并行。T16 依赖本票。
- **交付**：
  - `GameController` 通过 `beginYear`/`resolveYearChoice` 推进年份，自己只负责计时、暂停与渲染；
  - **Year Turn** 顺序只有一个真源；
  - `GameController` 的自动模式使用 D1 独立 RNG；
  - loop-parity 测试证明 UI 层不再携带领域逻辑。

**文件清单**：

- 新增：
  - `js/engine/session.js`（DP-11），导出：
    - `createSession({ playerIso3, seed, withPeers, enableEvents, classroomMode })`。初始种子的消费顺序必须与 `main.js:551-563` 一致（PMF-4）：
      - `rootRng = makeRng(seed >>> 0)`。`GameController` 传入的 `this._baseSeed` 已经是 `>>> 0` 之后的值（`main.js:290`），所以结果相同；
      - ① 第 1 个种子 → `createWorldState(playerIso3, makeRng(rootRng.int(1, 0x7FFFFFFF)), { classroomMode })`；
      - ② 第 2 个种子 → `createCountryState(…)`，随后同步初始的 `st.blocId`/`st.overlordIso3`（取自 `world.nations[playerIso3]`，对应 `main.js:558-561`）；
      - ③ 仅当 `withPeers: true` 时，才消费第 3 个种子调用 `createPeers(playerIso3, world, makeRng(rootRng.int(1, 0x7FFFFFFF)), 4)`；`withPeers: false` 时不消费，Peer 名单为空；
    - `beginYear(session)` → `TurnOutcome`
    - `resolveYearChoice(session, optionKey)`：只在 `phase === 'choice'` 时合法，否则抛错
    - `yearRngSeed(session, year)`
    - `AUTO_AGENT_SALT`
  - Session 持有 World、`st`、**Peer** 名单、快照 Map 与 `selfStack`。年度顺序严格按 Spec 02 的 1–10 步，原样搬运 `main.advanceOneYear`（1584-1776）、`_collectPeerWorldLogs`（1420-1540）、`_captureWorldSnapshots`（1541-1558）、`_applyEventResolution`/`resolveEventChoice`（1324-1377）中的领域部分。
  - `facts` 承载世界日志与 highlight；`cues` 承载 `_setLastAction` 中的领域部分。
  - 依赖方向：Session 只 import World、`sim`、`peers`、`event_runner`，不 import `auto_agent`。
  - `tests/session.test.mjs`：S2。
- 修改：
  - `js/main.js`：
    - `startGame`（537）改为调用 `createSession`；
    - `advanceOneYear`、`stepToChoice`（1777）、`resolveEventChoice` 改为委托 Session；
    - 自动模式（约 1597、1606 行）改为 `const autoRng = makeRng((yearRngSeed(session, year) ^ AUTO_AGENT_SALT) >>> 0)`，不再与年度结算共用 `stepRng`（D1）；
    - 计时、暂停、`pendingReflectYear`、渲染、**Overlay** 留在 `GameController`。
  - `tests/loop_controller.test.mjs`：新增 loop-parity 用例。若有用例断言旧的私有方法（例如 `_collectPeerWorldLogs`），改为经由 Session 或 `GameController` 的公开行为断言（R7）。

**TDD**：

1. **Red**：
   - `tests/session.test.mjs`，此时全部失败：
     - `beginYear` 的返回值在 `choice`、`resolved`、`ended` 三种 phase 之间正确转移；
     - 在非 `choice` 阶段调用 `resolveYearChoice` 会抛错；
     - 5 年快照存在；
     - `withPeers: false` 时 **Peer** 名单为空；
     - 同一 `seed` 下，`createSession({ withPeers: true })` 得到的初始 `snapshotWorld(world)` 与 `st` 和 `GameController.startGame` 严格相等，并且 `st.blocId`/`st.overlordIso3` 已经同步（PMF-4 的种子顺序）。
   - loop-parity：对 3 个 seed，比较两种运行到 2100 年的终局 `snapshotWorld(world)` 与玩家 `st`，要求严格相等：
     - (a) `GameController` 配 fake `timerApi`、即时步进、`autoMode = true`；
     - (b) 直接驱动 Session：每年先用 D1 的 `autoRng` 调用 `autoMaintainPolicies(session.st, session.world, 'balanced', autoRng)`，再调用 `beginYear`，遇到 `choice` 时用 `chooseAutoOption(…, 'balanced', autoRng)` 选择并调用 `resolveYearChoice`。`auto_agent` 只作用于 `session.st`/`session.world`，不依赖 Session（PMF-4）。
2. **Green**：
   - 新建 `session.js`，原样搬运年度顺序；
   - `GameController` 改为委托 Session；
   - 引入 D1。
3. **Refactor**：
   - 删除 `main.js` 中被搬走的私有方法；
   - 执行 `grep -nE "from './(peers|auto_agent|session)\.js'" js/engine/world_sim.js`，必须无输出（US-19）。

**验证命令**：

```bash
node --test tests/session.test.mjs tests/loop_controller.test.mjs tests/world_and_peers.test.mjs
# V-BASE, V-GUARD, V-H9（headless 尚未切换，仍须与 Wave 2 基线字节一致）, V-SMOKE
```

**验收标准**：

- [ ] `beginYear` 与 `resolveYearChoice` 的 phase 语义用例为绿（US-14、US-15）。
- [ ] 快照由 Session 统一捕获（US-18）。
- [ ] loop-parity 在 3 个 seed 上严格相等（US-22、S3）。
- [ ] World 不 import `peers`、`auto_agent` 或 Session（US-19）。
- [ ] D1 只影响 `GameController` 的自动模式，V-H9 仍输出 `H9 OK`。

---

### T16 · [02-C] Session 年中函数与 **Peer** 接管

- **Wave**：3
- **Blocked by**：T15
- **并行性**：可与 T17 并行（文件隔离）。
- **交付**：
  - 玩家在年中切换政策、抽卡、执行战略行动、处理 **Bloc** 抉择时都不推进年份；
  - 接管与退出接管的行为保持不变。

**文件清单**：

- 修改：
  - `js/engine/session.js`：新增以下年中函数：
    - `switchPolicy(session, slot, value)`
    - `openDraft(session, pillar)`、`rerollDraft(session, pillar)`、`pickDraft(session, cardId, opts)`：内部使用 `draftContextFor`；`activateCard` 完成 `star_ark` 时写 `singularityHolders.starArk`
    - `resolveBlocFounder(session, choice)`
    - `executeAction(session, actionId, payload)`：调用 `world_sim.executeStrategicAction`，并接管 T10 中留在 `main.js` 的 `st.historyLog.push` 与 `refreshRankings` 加排名回写（PMF-3），相对顺序与 `main.js:1239-1259` 一致
    - `takeoverPeer(session, iso3, year)`、`exitPeerTakeover(session)`
    - `setClassroomMode(session, enabled)`
  - `js/main.js`：以下方法改为委托 Session，只保留 UI 侧的暂停、弹层与渲染：
    - `switchPolicy`（803）
    - `openDraftModal`/`pickDraftCard`/`rerollDraft`（886、935、1045）中的领域部分
    - `resolveBlocFounderChoice`（1100）
    - `executeStrategicAction`（1206）
    - `experiencePeer`/`exitExperience`（1900、2003）
    - `setClassroomMode`（512-516）
    - `spendBlackMoney`（1279）不在 Spec 的 Session interface 中，**保持不变**。
  - `tests/session.test.mjs`：新增"年中函数不推进年份"与"`takeoverPeer`/`exitPeerTakeover` 往返"的用例。
  - `tests/loop_controller.test.mjs`：现有的接管、抽卡、政策用例必须保持绿色，不改断言。

**TDD**：

1. **Red**：写入年中函数不改变 `session.world.year` 与 `st.year` 的用例，以及接管往返后恢复原 `st` 与 World 快照的用例，此时失败。
2. **Green**：实现上述函数，`GameController` 改为委托。
3. **Refactor**：
   - 删除 `main.js` 中被搬走的领域代码；
   - 确认 `main.js` 中不再直接调用 `stepCountryYear`、`stepWorldYear`、`claimSingularityBonus` 等领域函数。

**验证命令**：

```bash
node --test tests/session.test.mjs tests/loop_controller.test.mjs tests/i18n_and_ui_core.test.mjs
# V-BASE, V-GUARD, V-H9（仍与 Wave 2 基线字节一致）, V-SMOKE
```

**验收标准**：

- [ ] 年中函数不推进年份（US-16）。
- [ ] 接管与退出接管的行为不变，现有 `loop_controller` 用例全绿（US-17）。
- [ ] `setClassroomMode` 不再由 `GameController` 直接改写 `st` 或 World。

---

### T17 · [02-D] `auto_agent` 接受 profile，吸收 archetype 决策逻辑

- **Wave**：3
- **Blocked by**：T13；T14（需要 profile 数据）
- **并行性**：可与 T15、T16 并行（只改 `auto_agent.js` 与测试）。
- **交付**：
  - `auto_agent` 的 4 个导出接受 profile 对象，可以驱动抽卡、战略、政策与事件选择；
  - 字符串策略保持现有行为。

**文件清单**：

- 修改：
  - `js/engine/auto_agent.js`：
    - `chooseAutoOption`、`autoDraftCard`、`autoStrategicAction`、`autoMaintainPolicies` 的 `strategy` 参数也接受 profile 对象；
    - 把 `sim_headless.mjs:539-970` 中 `scoreCardForArchetype`（547）与 `stepArchetypeTurn` 的决策逻辑迁入 `auto_agent` 内部，作为私有函数；
    - pivot 判定不迁入（DP-12）。
  - `tests/events_runner.test.mjs`：
    - 新增 profile 路径用例：对每个 `CORE_BUILD_IDS` profile 跑 10 年无异常，且至少发生一次抽卡；
    - 新增字符串策略回归用例：`'balanced'` 与改造前的行为一致，用固定 seed 记录 `st` 快照并断言相等。
- 不改：`sim_headless.mjs`（T18 才切换，所以本票期间 archetype 逻辑会暂时同时存在两份，T18 删除旧的一份）。

**TDD**：

1. **Red**：
   - 先写字符串策略的特征快照用例，此时为绿，用来锁定现有行为；
   - 再写 profile 路径用例，此时失败。
2. **Green**：迁入决策逻辑，扩展 `strategy` 参数的分派。
3. **Refactor**：确认 profile 路径与字符串路径共用已有的辅助函数，没有新增 `opts` 开关。

**验证命令**：

```bash
node --test tests/events_runner.test.mjs tests/sim.test.mjs tests/i18n_and_ui_core.test.mjs
# V-BASE, V-GUARD, V-H9（headless 尚未切换，仍须字节一致）, V-SMOKE
```

**验收标准**：

- [ ] profile 对象可以驱动 4 个导出（US-21 的前半部分）。
- [ ] 字符串策略的特征快照不变。
- [ ] V-H9 输出 `H9 OK`。

---

### T18 · [02-E] `sim_headless` 改为驱动 Session（D1–D3 归因 + 新基线）

- **Wave**：3
- **Blocked by**：T14、T16、T17（T15 经由 T16 传递）
- **并行性**：无，它是 Wave 3 的收尾。
- **交付**：
  - 无头模拟与玩家跑的是同一个 **Year Turn**；
  - `stepArchetypeTurn` 与手写的年度循环被删除；
  - 报告与基线的每一处差异都归因到 D1、D2 或 D3；
  - 产出新基线。

**文件清单**：

- 修改：`scripts/sim_headless.mjs`：
  - `runSimulatedGame`（1017 起）改为：
    - `createSession({ playerIso3: iso3, seed, withPeers, enableEvents, classroomMode: false })`；
    - 每年依次执行：
      1. 用 D1 的 `autoRng` 对 `(session.st, session.world, profileOrStrategy, autoRng)` 调用 `auto_agent` 的年前动作。`auto_agent` 直接作用于 `st` 与 World，**不**反向依赖 Session（PMF-4，与 T15 的 loop-parity 驱动方式一致）；
      2. `beginYear`；
      3. 若返回 `choice`，用自动选择结果调用 `resolveYearChoice`。
  - 删除 `stepArchetypeTurn`（596-970）、`scoreCardForArchetype`（547）与手写循环（1116 起）。
  - `--driver archetypes` 使用 profile 对象；`--driver auto_agent` 使用字符串策略（`AUTO_AGENT_CORE_STRATEGIES`）。
  - pivot 保留在驱动方（DP-12）。
  - 审计计数沿用 `st` 前后差值的做法（DP-12）。
  - 逐次陆军打击 oracle（DP-6 裁决 (a)）：在 `inspectWorldLog` 中捕获到玩家的 `bloc_vassal_strike` 且 `mode === 'army'` 时，调用 `auditArmyContiguity(session.world, iso3, extraHops, st.army, targetIso3)`，并按原规则累加 `audit.crossSeaArmyHops`，gate 零删减。
  - 报告聚合、gate、CLI 参数与输出格式都不变。
- 不改：`package.json`、`sim/**`。

**TDD**：

1. **Red**：在 `tests/session.test.mjs` 中新增用例：`runSimulatedGame({ iso3: 'USA', seed: 1, … })` 的终局 `st` 与"直接用 `createSession` 加同一组 profile 驱动"的结果严格相等。此时失败，因为 headless 仍在用旧循环。
2. **Green**：headless 改为驱动 Session，删除旧循环。
3. **Refactor**：删除 headless 中失去用途的 import，例如 `stepCountryYear`、`stepWorldYear`、`getWorldGeo` 等，以 `grep` 的结果为准。

**验证命令**：

```bash
node --test tests/session.test.mjs
npm run sim:headless -- --mode quick --workers 1; echo "exit=$?"                  # 退出码必须为 0（allPass）
npm run sim:headless -- --mode quick --workers 1 --json /tmp/w2100-after-w3.json
node -e '
const fs = require("fs");
const a = JSON.parse(fs.readFileSync("/tmp/w2100-baseline.json", "utf8"));
const b = JSON.parse(fs.readFileSync("/tmp/w2100-after-w3.json", "utf8"));
console.log("passCount", a.passCount, "->", b.passCount, "| allPass", b.allPass);'
# 生成逐字段 diff，在 PR 中逐条归因到 D1/D2/D3
cp /tmp/w2100-after-w3.json /tmp/w2100-baseline-w3.json                         # 归因完成后成为新基线
# V-BASE, V-GUARD, V-SMOKE
```

**验收标准**：

- [ ] 无头模拟与 `GameController` 走同一个 Session 年度顺序（US-13、US-21）。
- [ ] `stepArchetypeTurn` 与手写年度循环已删除，`runToEnd` 没有被引入（Spec 02"不建"）。
- [ ] headless 退出码为 0，且 `passCount` 不低于 T00 的记录（Spec Verification Commands）。
- [ ] 与旧基线的每一处差异都在 PR 中归因到 D1、D2 或 D3。无法归因的差异视为回归（H9）。
- [ ] 已产出 `/tmp/w2100-baseline-w3.json`，供 Wave 4 使用。

### Wave 3 闸门

- V-BASE 全绿；
- V-GUARD 全绿；
- headless 的 `allPass` 为真，`passCount` 不低于基线；
- D1–D3 的归因清单已附在 PR 中；
- 新基线已就位；
- H1 为空。

---

## 7. Wave 4 · 表现层收束（05）

本 Wave 的所有 Ticket 执行 V-H9 时都使用 `H9_BASE=/tmp/w2100-baseline-w3.json`，要求字节一致。

### T19 · [05-A] **Overlay** module 与暂停簿记收口

- **Wave**：4
- **Blocked by**：T18（Wave 3 闸门）
- **并行性**：可与 T21 并行；与 T20 串行（同改 `render.js`）。
- **交付**：
  - 打开任意 **Overlay** 都会自动暂停，全部关闭后恢复到打开前的状态；
  - 在政策弹层与顾问弹层之间切换时，游戏不会闪一下恢复运行；
  - 重置时同时清掉 **Overlay** 打开态与暂停原因。

**文件清单**：

- 新增：`js/ui/overlay_hud.js`（DP-11），导出 `createOverlayHud({ acquire, release, clear })`，返回 `{ open(id, opts), close(id, opts), reset(), isOpen(id) }`。
  - id 集合：`draft-modal`、`bloc-founder`、`strategic-drawer`、`world-map`、`policy-popover`、`advisor-popover`。
  - 互斥表：`policy-popover` ⟷ `advisor-popover`。`open` 先 acquire 新 id，再以 `{ silent: true }` 关闭互斥对象。
  - `open`、`close` 返回 adapter 的布尔值；`reset` 清空打开集合并调用 `clear`，不调用 `release`。
- 修改：
  - `js/main.js`：
    - 构造 `this.overlay = createOverlayHud({ acquire: acquireAutoPause, release: releaseAutoPause, clear: clearAutoPauseReasons })`；
    - 以下位置全部改为调用 `overlay.open`/`overlay.close`（DP-10），其中 `close*` 方法继续使用返回值（1090、1136、1173）：
      - 906、1023、1027、1090、1136、1161、1173
      - 2085、2090、2094（`world-map`）
      - 2281-2282
    - 2204-2205 的 action 映射改为 `onOverlayOpen`/`onOverlayClose`；
    - 9 处 `clearAutoPauseReasons()`（465、497、540、666、771、1561、1806、1982、2008）改为 `overlay.reset()`；
    - **PMF-5**：在 `setSpeed`（666）、`stepToChoice`（1806）、`experiencePeer`（1982）、`exitExperience`（2008）调用 `overlay.reset()` 的同一处，同步执行 `this.draftModal = null; this.pendingBlocFounder = null; this.strategicDrawer = null;`，保证 `draftModal !== null ⇔ isOpen('draft-modal')`、`strategicDrawer !== null ⇔ isOpen('strategic-drawer')` 成立。其中 `experiencePeer`/`exitExperience` 原本已有这 3 行（1979-1981、2033-2035），只需确认它们与 `reset()` 相邻；`setSpeed`、`stepToChoice` 需要补上；
    - `getViewModel`（430）暴露只读的 `overlayOpen: (id) => this.overlay.isOpen(id)`，供 `render.js` 判断弹层的本地打开态是否已被重置；
    - `draft-modal` → `bloc-founder` 的交接（1023/1027）按"先占后放"处理。
  - `js/ui/render.js`：15 处 `actions.onAutoPauseAcquire/Release`（3154、3160、3166、3184、3190、3196、3276、3589、3632、3634、3690、3717、3722、3736、3741）改为 `actions.onOverlayOpen/onOverlayClose`。3154-3160、3184-3190 的互斥顺序交给 `overlay.open` 处理，本地的手动 release 删除。**PMF-5**：重绘或重置时，若 policy/advisor popover 的本地打开态为真，且 `typeof vm.overlayOpen === 'function' && !vm.overlayOpen(id)`，就静默收起本地打开态，不调用 `onOverlayClose`。`overlayOpen` 是可选契约：只有控制器注入了它并返回 `false` 时才收起；不含该字段的独立 `renderApp` 夹具（如 `tests/i18n_and_ui_core.test.mjs:1805-1818`）保持现状，不抛 `TypeError`，也不误收起 `activePolicyMenu`。只改事件绑定与这一处状态判定，模板零改动（R4）。
  - 测试：
    - `tests/loop_controller.test.mjs`：现有 19 处 `onAutoPause*`/`clearAutoPauseReasons` 断言改为经由 **Overlay** 行为断言（R7），并新增 Overlay 用例；
    - `tests/i18n_and_ui_core.test.mjs`：现有 10 处夹具中的 `onAutoPauseAcquire/Release` 改为 `onOverlayOpen/onOverlayClose`。其中 2504 处的互斥夹具（用例 2504-2541）不能只在裸 spy 上改属性名：须用 `createOverlayHud({ acquire, release, clear })` 包装写入 `callLog` 的记录器，再把 `onOverlayOpen/onOverlayClose` 接到它的 `open/close`，以匹配删除 `render.js:3160,3190` 本地手动 release 后、由 **Overlay** module 负责互斥的真实行为。

**TDD**：

1. **Red**：
   - 以测试记录器作为 adapter：
     - `open('policy-popover')` 之后 `open('advisor-popover')`，记录到的序列中 acquire(advisor) 必须早于 release(policy, `{ silent: true }`)；
     - `close` 返回 `release` 的布尔值；
     - `reset()` 只调用 `clear`，不调用 `release`。
   - `GameController` 集成：
     - 弹层切换期间 `paused` 始终为 `true`；
     - 先打开抽卡弹层、战略抽屉与政策 popover，再分别调用 `setSpeed`、`stepToChoice`、`experiencePeer`、`exitExperience`。每次调用之后，所有 id 的 `isOpen` 都为 `false`，且 `draftModal === null`、`pendingBlocFounder === null`、`strategicDrawer === null`；重绘后的 DOM 中不再有展开的 popover（PMF-5）。
2. **Green**：实现 module，替换全部调用点。
3. **Refactor**：
   - 执行 `grep -rn "onAutoPause\|clearAutoPauseReasons()" js`，只允许剩下 `main.js` 中 `clearAutoPauseReasons` 的定义（693）以及传给 `createOverlayHud` 的那一处；
   - 引用计数与"恢复到打开前状态"的逻辑仍由 `GameController` 负责，不搬家。

**验证命令**：

```bash
node --test tests/loop_controller.test.mjs tests/i18n_and_ui_core.test.mjs
# V-BASE, V-GUARD, V-H9（H9_BASE=/tmp/w2100-baseline-w3.json）, V-SMOKE
```

**验收标准**：

- [ ] 记录器用例与集成用例全绿（US-31、US-32、US-34、S3）。
- [ ] 暂停的映射与互斥只在 `overlay_hud.js` 中描述一次（US-33）。
- [ ] 没有引入 `OverlayPort`、`DomPort`、`subscribe`（R1、R2）。
- [ ] V-H9 输出 `H9 OK`。

---

### T20 · [05-B] HUD 派生值共享，时代判定统一走 `resolveEraTheme`

- **Wave**：4
- **Blocked by**：T19（同改 `render.js`）
- **并行性**：可与 T21 并行。
- **交付**：
  - `renderGameScreen` 与 `patchGameScreen` 共享同一份 HUD 派生值；
  - 时代与核冬阈值只在 `era_themes` 中写一次；
  - 渲染输出不变。

**文件清单**：

- 修改：
  - `js/ui/render.js`：
    - 新增一个私有函数（不导出），一次性计算两条路径中逐字重复的派生值：`year`、`nuclearWinter`、`eraNum`、`eraKey`、`eraSpriteKey`、`regimeKey`、`worldCtx` 等，即 2274-2290 段与 4320-4333 段的交集；
    - `renderGameScreen` 与 `patchGameScreen` 都改为调用它；
    - 时代与核冬判定改为调用 `resolveEraTheme(year, nuclearWinter)`，消除 2281-2283、3973、4328-4330 三处的重复；
    - R5：`escapeHtml`（179）改为从 `../data/contracts.js` import。若 `contracts.js` 中还没有 `escapeHtml`，由本票逐字迁入 `render.js:179` 的实现；
    - 模板零改动（R4）。
  - `js/ui/world_map.js`：
    - 717、722、729、739、758 行的 `>= 20` 改为 `>= NUCLEAR_WINTER_THEME_THRESHOLD`（DP-10）；
    - R5：`escapeHtml`（73）改为 import 共享实现。
  - `js/data/contracts.js`：按需新增 `escapeHtml`。
  - 测试：`tests/i18n_and_ui_core.test.mjs`：新增特征用例，对年份 2000/2026/2059/2060 × 核冬 0/19/20 共 12 组 vm，断言 `renderGameScreen` 的 HTML，以及 `patchGameScreen` 之后的 DOM 与改造前严格相等。

**实现陷阱**：`resolveEraTheme` 在核冬 ≥ 20 时返回 `'era-nuclear'`，丢失了年代编号，但 `eraNum` 在核冬期间仍然会被使用。所以 `eraNum` 必须由 `resolveEraTheme(year, 0)` 派生，核冬标志由 `resolveEraTheme(year, nuclearWinter) === 'era-nuclear'` 派生。

**TDD**：

1. **Red**：先写 12 组特征用例并记录改造前的输出（此时为绿，用来锁定行为）。再写守卫式断言：`render.js` 中不出现字面量 `< 2026 ? 1` 与 `nuclearWinter >= 20`，此时失败。
2. **Green**：实现共享派生函数，替换 3 处时代判定和 5 处地图阈值。
3. **Refactor**：删除两条路径中重复的局部变量；R5 的 `escapeHtml` 替换后，确认 3 个文件的输出逐字不变。

**验证命令**：

```bash
node --test tests/i18n_and_ui_core.test.mjs tests/loop_controller.test.mjs
grep -n "nuclearWinter >= 20\|< 2026 ? 1" js/ui/render.js js/ui/world_map.js   # 必须无输出
# V-BASE, V-GUARD, V-H9（H9_BASE=/tmp/w2100-baseline-w3.json）, V-SMOKE
```

**验收标准**：

- [ ] 阈值 `2026`/`2060`/`20` 只在 `era_themes.js` 中出现（US-35）。
- [ ] 两条渲染路径共用一份派生值，12 组特征用例严格相等（US-36、R4）。
- [ ] `escapeHtml` 只在 `render.js`、`world_map.js`（以及 T21 的 `hud_fx.js`）中改为共享实现，其余 5 份未动（Spec 05、R5）。
- [ ] V-H9 输出 `H9 OK`。

---

### T21 · [05-C] `hud_fx` 计时器改走 timing 注入通道

- **Wave**：4
- **Blocked by**：T18（Wave 3 闸门）
- **并行性**：可与 T19、T20 并行（只改 `hud_fx.js` 及其测试，在守卫文件中追加 #4）。
- **交付**：
  - `hud_fx` 的 22 处计时调用全部经由 `state` 上的注入函数；
  - 测试改用 fake 计时器，确定且快速。

**文件清单**：

- 修改：
  - `js/ui/hud_fx.js`：
    - `applyTimingOpts`（188-193）沿用 `rafFn`/`cancelRafFn` 的命名风格，新增 `opts.setTimeout` → `state.setTimeoutFn`、`opts.clearTimeout` → `state.clearTimeoutFn`；
    - 创建 `state` 时设置默认值 `(…a) => globalThis.setTimeout(…a)` 与 `(…a) => globalThis.clearTimeout(…a)`。**不得**直接存放未绑定的 `setTimeout` 引用，否则以 `state.setTimeoutFn(…)` 调用时，浏览器会因 `this` 不是 `window` 而抛出 Illegal invocation；
    - 22 处裸调用全部改为 `state.setTimeoutFn(…)`/`state.clearTimeoutFn(…)`；
    - R5：`escapeHtml`（71）改为 import 共享实现（若 T20 尚未合入，则由本票迁入 `contracts.js`；两票谁后合入谁 rebase）。`clamp`（65）仅在逐字等价时替换。
  - `tests/hud_fx.test.mjs`：893 行的 `await new Promise((r) => setTimeout(r, 20))` 改为向 `applyTimingOpts` 注入 fake 计时器，然后手动推进。
  - `tests/architecture_guards.test.mjs`：追加守卫 #4，`js/ui/hud_fx.js` 中匹配 `/(?<![\w.$])(?:setTimeout|clearTimeout)\(/g` 的次数为 0。

**TDD**：

1. **Red**：
   - 追加守卫 #4，此时失败，计数为 22；
   - 把 893 行的用例改为 fake 计时器版本，此时失败，因为注入通道还没有接上。
2. **Green**：扩展 `applyTimingOpts`，替换 22 处调用。
3. **Refactor**：确认 `hud_fx.test.mjs` 中不再有真实的 `setTimeout` 等待。

**验证命令**：

```bash
node --test tests/hud_fx.test.mjs tests/architecture_guards.test.mjs tests/fx_bridge.test.mjs
# V-BASE, V-GUARD（#1–#6 全部）, V-H9（H9_BASE=/tmp/w2100-baseline-w3.json）, V-SMOKE
```

**验收标准**：

- [ ] 守卫 #4 为绿，22 处调用一处不漏（H5、S6 #4）。
- [ ] `tests/hud_fx.test.mjs` 用 fake 计时器驱动，不再有真实等待（US-37、S4）。
- [ ] V-H9 输出 `H9 OK`。

### Wave 4 闸门

- V-BASE 全绿；
- V-GUARD 中 #1–#6 全部为绿；
- 以 `/tmp/w2100-baseline-w3.json` 为基线的 V-H9 输出 `H9 OK`；
- H1 为空。

---

## 8. Final Verification

### T22 · 全量验收

- **Wave**：Final
- **Blocked by**：T20、T21（经由它们传递覆盖 T00–T21）
- **并行性**：无。
- **交付**：
  - 全部测试、校验、无头基线与架构守卫都为绿；
  - 每条 Spec 验收项都有证据。

**文件清单**：

- 修改：无
- 新增：无
- 删除：无

这一票只验证，不改代码。发现问题时退回对应 Ticket 修复。

**验证命令**：

```bash
# 1. 全量测试与校验
npm test
npm run validate:m1

# 2. H1：sim/ 零改动
git diff --stat 9474a11 -- sim/                                   # 必须无输出

# 3. 全部架构守卫（S6 #1–#6）
node --test tests/architecture_guards.test.mjs

# 4. 无头基线对比（以 Wave 3 新基线为准）
H9_BASE=/tmp/w2100-baseline-w3.json   # 然后执行 V-H9
npm run sim:headless -- --mode quick --workers 1; echo "exit=$?"  # 退出码必须为 0
# V-SMOKE

# 5. 关键残留扫描（应全部无输出，或只命中守卫允许的文件）
grep -rn "geoState" js scripts tests | grep -vE "js/engine/(world_sim|geopolitics|sim|victory)\.js|tests/(geopolitics|victory|architecture_guards)\.test\.mjs"
grep -rn "singularityStarArk" js scripts | grep -vE "js/engine/(geopolitics|world_sim|victory|sim)\.js"
grep -rn "estimateAnnualTrends\|stepArchetypeTurn\|computeReachabilitySets\|UBI_POLICY_COST\|cloneWorldSnapshot\|onAutoPauseAcquire" js scripts tests
grep -n "match" js/data/endings.js
git diff --stat 9474a11 -- js/i18n/locales/ index.html            # 必须无输出（H2、Spec 07 不改 index.html）
```

**验收标准**：

- [ ] `npm test` 与 `npm run validate:m1` 全绿。测试数只因 R7 的迁移或删除而变化，并已在各 PR 中说明。
- [ ] H1：`sim/` 零改动。
- [ ] S6 守卫 #1–#6 全绿，其中 #6 含 DP-2 批准的 `sim.js` 例外。
- [ ] H9：以 Wave 3 新基线为准字节一致；headless 退出码为 0，`passCount` 不低于 T00 的记录。
- [ ] H2：29 个 **Epithet** ID（含 `annexed`）与 13 个 locale 目录的全部键保持不变。
- [ ] §9 覆盖矩阵中的每一项都能指向已合入的 Ticket 与通过的测试。
- [ ] 实现与 §2 中 12 条已裁决的决策点及 PMF-1…PMF-5 一致。

---

## 9. 覆盖矩阵

### 9.1 User Story → Ticket

| US | Ticket | US | Ticket | US | Ticket |
|---|---|---|---|---|---|
| 1 | T13 | 17 | T16 | 33 | T19 |
| 2 | T11 | 18 | T15 | 34 | T19 |
| 3 | T13 | 19 | T15 | 35 | T20 |
| 4 | T08 | 20 | T14 | 36 | T20 |
| 5 | T11 | 21 | T17, T18 | 37 | T21 |
| 6 | T11 | 22 | T15 | 38 | T05 |
| 7 | T10 | 23 | T04 | 39 | T05 |
| 8 | T09 | 24 | T04, T09 | 40 | T06 |
| 9 | T10 | 25 | T04 | 41 | T06 |
| 10 | T10 | 26 | T04 | 42 | T01 |
| 11 | T12 | 27 | T04 | 43 | T01 |
| 12 | T08–T13 | 28 | T07 | 44 | T03 |
| 13 | T18 | 29 | T07 | 45 | T03 |
| 14 | T15 | 30 | T07 | 46 | T02 |
| 15 | T15 | 31 | T19 | | |
| 16 | T16 | 32 | T19 | | |

### 9.2 Hazards 与 Seams → Ticket

| 项 | Ticket |
|---|---|
| H1 `sim/` 只读 | 全部 Ticket（V-BASE），T22 |
| H2 `geoState` 内部化与 i18n 键保全 | T08、T13；T05 与 T22 检查 locale 零改动 |
| H3 UBI 门槛活代码 | T05 |
| H4 history 回退值 30 | T02 |
| H5 `hud_fx` 的 22 处计时调用 | T21 |
| H6 `sharp` 传递加载 | T01 |
| H7 3 处层级倒挂 | T04（2 处）、T06（1 处）+ 守卫 #1 |
| H8 `swiss`/`swissFund` 语义不变 | T07、T15（不碰 `sim.js:464`） |
| H9 无头基线 | T00 建立基线；Wave 1/2/4 每票字节一致；T18 归因并产出新基线 |
| S1 World interface | T08–T13 |
| S2 Session interface | T15、T16、T18 |
| S3 `GameController` 的 `timerApi` | T15、T19 |
| S4 `hud_fx` 的 `applyTimingOpts` | T21 |
| S5 `sim:headless` CLI | T00、各 Ticket 的 V-H9、T18 |
| S6 #1 层级纯净 | T06 |
| S6 #2 `geoState` 封口 | T13 |
| S6 #3 `sharp` 闭包 | T01 |
| S6 #4 `hud_fx` 裸计时器 | T21 |
| S6 #5 `endings.js` 无 `match` | T04 |
| S6 #6 `singularityStarArk` | T13 |
| D1 / D2 / D3 | T15（D1，`GameController` 侧）、T18（D1–D3，headless 侧） |

### 9.3 明确不建（Spec Seams / Out of Scope，复核用）

以下各项在所有 Ticket 中都**不得**出现：

- `OverlayPort`、`DomPort`
- World、Session、HUD 的 `subscribe`
- `query(lens)`
- `includeAttribution`
- `previewCabinetAction`
- `runToEnd`
- `era_themes` 的存储注入或 `matchMedia` 注入
- i18n 的 `{ loader, onLoadError }` 注入
- `normalizeSwissDeltas`
- 拆分 `validate_events.mjs`
- 合并 `geoState` 与 `world.nations`
- 每个 World 函数自动刷新排名
