# World 2100 · 百年治国模拟器

> **World 2100 · Century Statecraft Simulator** —— 一款零构建、零运行时依赖的纯原生 HTML5 / ES Modules 网页策略模拟游戏。选择全球 **193 个联合国会员国**之一，以冷幽默讽刺史书体掌舵 2000–2100 年的百年国运。

## 核心特性

- **193 国真实起点与百年推演**：仅收录 193 个联合国会员国（排除非会员实体），内置 1995–2026 年历史数据序列与 6 大洲国情档案；2000–2026 年锁定真实人口/GDP 走势且零吞并，2026 年后进入全自由演化。
- **两层节奏门控与三栏交互（`one-in-8b` 风格）**：桌面端采用纯逻辑 RTL 三栏布局（内阁与指标 / 编年史流与内联预算外交条 / 世界局势与可折叠政策抽屉）；普通年份自动推进并将轻事件静默写入带增量徽章的环境编年史，`stepToChoice` 以 `40ms/年` 流畅步进至下一重大抉择（全百年存活局均值约 `29.9` 次弹窗，`P10 27 / P90 33`）。
- **5,476 条去重事件与严格双选项权衡**：
  - 扩充至 `7 × 20 = 140` 种事件子类型；基于 `cul_choice_engine` 确定性展开引擎（**506 条手写高光/史实事件 + 255 套骨架 × 22 文化圈 / 6 资源标签 = 4,970 条展开事件**），共 **5,476 条**去重事件，采用运行时懒插值与 LRU-256 缓存。
  - 所有交互事件严格提供 **2 个可点击选项**（零置灰按钮，带条件/政治点/黑金门槛项自动配备保底选项），并通过 11 维向量校验保证严格相对权衡（`max(A-B) >= 1.5 && max(B-A) >= 1.5`，`|S(A)-S(B)| <= 6.0`），杜绝明显送分题。
- **深度因果与双榜竞争**：
  - 8 项宏观指标（经济、幸福、自由度、稳定度、科技、军力、声望、生态）、归一化国库与可恢复破产机制、`swissFund` 离岸黑金隔离与秘密账本泄密风险。
  - 追赶式 GDP 增长与 `1.6×` 人均上限，区分「国富民强榜」与「综合国力榜」两条路线；支持科技奇点全球独占加成。
  - `InertiaQueue` 滞后效果队列与历史归因、2025/2050/2075 阶段复盘，以及 2026 年起对陪跑国的一键接管与亡前快照回溯。
- **官员与国民心情系统**：16 种表情状态，6 位内阁官员 `3:4` 炭灰双像素相框立绘动态叠加心情徽章，国民整体情绪以 `10×10` 汉密尔顿网格呈现。
- **详细百年结算与纪念海报**：结算画面提供 **193 国 7 维度可排序/筛选/搜索详细排名表**（含 `±5` 名快速定位与百年排名变化 `rankDelta`）、**6 段式动态百年史书综述与 S–D 评级**（22 档判词）、29 个瀑布式结局、三视角媒体短评、课堂/合家欢降权开关，以及 **`1080×1440` 结局纪念海报 PNG** 导出。
- **v6 16-bit JRPG 像素美术与可选特效**：全量重绘 **140 张 `1024×576`（16:9）**三层叙事像素事件插画（`manifest.json` 全量 140 键，`avg 291.7 KB / max 398.2 KB`）与 **24 张 `480×640`（3:4）**炭灰底分域内阁官员半身像素立绘（`avg 112.9 KB / max 154.3 KB`），搭配 1 张 `1600×900` 无国界模糊卡通世界底图、5 组精灵图集（64 枚图标/表情 + 10 枚 UI 九宫格元素），并最小化提取 6 组 `pixelfx` 像素特效（支持顶栏一键关闭及 `prefers-reduced-motion`）。
- **全 13 语种动态懒加载与 RTL 适配**：支持 `zh-CN`、`en`、`zh-TW`、`es`、`pt`、`fr`、`ja`、`ko`、`de`、`hi`、`id`、`ar`（现代标准阿拉伯语 RTL + BiDi 数字隔离）、`ru`；共校验 **`71,188` 条展开事件**（`13 × 5,476`）、`619` UI 键与 `119` 综述键，全语言包仅 `12M`，支持局内热切换与多文字海报排版。

## 快速运行（直接游玩）

运行时为纯静态原生 HTML / CSS / ESM，**无需打包，也无需安装 `npm` 依赖**。

> 由于浏览器安全策略会阻止 `file://` 协议下的 ES Modules 导入与 JSON 图集 `fetch()`，请使用任意本地 HTTP 静态服务器启动。

```bash
# 1. 克隆仓库
git clone https://github.com/dfbb/World2100.git
cd World2100

# 2. 启动本地静态服务（任选其一）
python3 -m http.server 8080
# 或使用 Node.js 临时静态服务器
npx --yes serve -l 8080 .
```

启动后在现代浏览器（Chrome / Edge / Firefox / Safari）中访问：

```text
http://localhost:8080
```

## 开发与校验安装

仅在运行自动化测试、资源/多语言门禁、蒙特卡洛平衡压测或重新打包美术资产时，才需要安装开发依赖（`package.json` 仅包含 `flag-icons` 和 `sharp` 两个 `devDependencies`）。

**环境要求**：Node.js（当前已验证版本 `v24.22.3`，支持原生 `node --test` 与 ES Modules）。

```bash
npm install
```

### 常用校验与测试命令

```bash
# 运行全部单元测试（28 个测试文件，428 条用例）
npm test

# M1 双语（zh-CN / en）事件、双选项平衡与文案基线校验
npm run validate:m1

# v6 全量事件与像素美术终态校验（193 国旗、5,476 事件、24 张 480×640 炭灰官员图、140 张 1024×576 事件图、SHA-256 与 8×8 aHash 去重）
node scripts/validate_events.mjs --stage v6

# 离线 sharp 像素资产量化审计（尺寸、体积、炭灰角点不透明度、亮度/白边与 8×8 aHash）
node scripts/audit_art_v6.mjs --only officials
node scripts/audit_art_v6.mjs --only events

# M3 全 13 语种文案、文化/资源包、255 骨架、71,188 展开事件、占位符与 13×193 国名校验
node scripts/validate_i18n.mjs --stage m3

# 按需增量校验指定语种（示例）
node scripts/validate_i18n.mjs --langs zh-TW,ja,ar

# 无头蒙特卡洛平衡与节奏压测（2,229 局普通模式，9 项量化门禁含 Gate 9 弹窗密度）
npm run sim:headless
```

## 离线数据与美术管线脚本

`scripts/` 下的脚本仅用于开发期离线构建，不参与浏览器运行时：

| 文件 | 用途 |
| :--- | :--- |
| `scripts/fetch_flags.mjs` | 从 `flag-icons` 本地化提取 193 个联合国会员国 SVG 国旗至 `assets/flags/` |
| `scripts/fetch_world2000.mjs` | 抓取 1995–2026 历史宏观指标与 2000 年起点映射数据 |
| `scripts/audit_country_gaps.mjs` | 审计各国缺失指标与国情档案清单 |
| `scripts/merge_country_dossiers.mjs` | 合并 6 大洲调研档案至 `js/data/countries_193.js` |
| `scripts/art_prompts_v6.json` | v6 通用模板生成的 24 张官员立绘 + 140 张事件插画完整提示词清单 |
| `scripts/art_prompts.json` | 初版世界底图与 5 组精灵图集提示词清单 |
| `scripts/codex_imagegen.sh` | 基于本地 `codex exec` 内置 `$imagegen` 的单图/批量断点续跑生图脚本（支持并发、魔数校验与限流检测） |
| `scripts/pack_atlas.mjs` | 基于 `sharp` 的 3:4 炭灰相框立绘（`charcoal-frame` / 兼容旧 `chroma-key`）、16:9 降序质量级联无抖动像素横幅压缩、`manifest.json` 写入与精灵图集打包 |
| `scripts/audit_art_v6.mjs` | 基于 `sharp` 的 v6 像素资产离线量化审计（角点不透明度、亮度对比、白边、SHA-256 与 8×8 aHash） |
| `scripts/validate_events.mjs` | 事件逻辑、11 维双选项平衡、合规边界与资产门禁（支持 `--stage m1\|m2\|p2\|v6` 与 `--only`） |
| `scripts/validate_i18n.mjs` | 多语言键齐性、文化/资源包与骨架全量展开去重、占位符、禁用城市名与 193 国名校验（支持 `--stage m1\|m3` 与 `--langs`） |
| `scripts/sim_headless.mjs` | 9 项平衡、结局可达性与弹窗节奏蒙特卡洛压测脚本 |

> 原始生图素材目录 `assets/raw/`、第三方参考目录 `3rd/` 与依赖目录 `node_modules/` 均已配置在 `.gitignore` 中，不会提交到仓库。

## 目录结构

```text
World2100/
├── index.html                  # 单页入口（含内联 SVG favicon）
├── GLOSSARY.md                 # 核心领域术语表（World / Session / Peer / Overlay 等）
├── css/                        # 纯逻辑 RTL 兼容三栏与像素相框样式（main / dq-theme / newspaper）
├── js/
│   ├── main.js                 # GameController 主循环、计时与暂停锁、屏幕切换、存储、反思提示与 DOM 启动（领域推进委托给 session.js）
│   ├── rng.js                  # 确定性伪随机数生成器（含状态捕获/恢复）
│   ├── data/                   # 193 国数据、历史序列、共享零 I/O 契约（contracts）、代理画像（agent_profiles）、派系/科技/因果/结局元数据、506 手写事件与 255 骨架展开引擎
│   ├── engine/                 # 核心纯逻辑引擎（session / sim / world_sim / geopolitics / victory / card_draft / peers / mood / event_runner / chronicle_review / auto_agent）
│   ├── i18n/                   # 懒插值 LRU-256 国际化运行时与 13 语种模块化语言包（locales/<lang>/，12M）
│   ├── ui/                     # 三栏界面、Overlay 互斥协调（overlay_hud）、图集与 manifest 映射、内阁顾问、报纸、心情视图、地图、海报与 fx_bridge
│   └── vendor/pixelfx/         # 精简提取的 6 组像素特效核心子集（18 个文件）
├── assets/
│   ├── flags/                  # 193 枚本地化 SVG 国旗
│   ├── events/                 # 140 张 1024×576（16:9）16-bit 像素事件插画 PNG + manifest.json（41M）
│   ├── map/                    # 1 张 1600×900 无国界模糊世界底图 PNG
│   ├── officials/              # 24 张 480×640（3:4）炭灰底 16-bit 像素官员立绘 PNG（2.8M）
│   └── atlases/                # 5 对精灵图集 PNG + JSON 坐标清单
├── scripts/                    # 离线抓数、生图、打包、审计、校验与压测脚本
├── tests/                      # 28 个 Node 原生单元测试套件（428 条用例，含 S6 架构守卫与 loop-parity）
└── docs/                       # 调研数据、架构决策记录（docs/adr/）与完整设计规格/实施计划
```

## 设计文档与合规原则

- 严格遵守：**仅限 193 个联合国会员国**、**无国界线模糊地图（零疆域争端）**、**零真实在世政治人物姓名与肖像**、**零种族/性别歧视**，极端题材统一以讽刺史书体脱敏表达。
- v6 全面重构规格见 [`docs/superpowers/specs/2026-12-03-world2100-v6-overhaul-design.md`](docs/superpowers/specs/2026-12-03-world2100-v6-overhaul-design.md)，初版设计文档见 [`docs/superpowers/specs/2026-12-03-world2100-design.md`](docs/superpowers/specs/2026-12-03-world2100-design.md)，各阶段实施计划位于 `docs/superpowers/plans/`。

## 第三方许可声明

- **`js/vendor/pixelfx/`**：最小化抽取自开源像素特效库，采用 MIT License，详见 [`js/vendor/pixelfx/LICENSE`](js/vendor/pixelfx/LICENSE) 与 [`js/vendor/pixelfx/NOTICE.md`](js/vendor/pixelfx/NOTICE.md)。
- **`flag-icons` / `sharp`**：仅作为 `devDependencies` 用于离线提取国旗与打包图集，浏览器运行期零引用。
